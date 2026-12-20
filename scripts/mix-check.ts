import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { sampleRate, samples } from '../src/audio/chip'
import { encodeWave } from './wave'
import { defaultOptions } from '../src/ui/options'

// An edited listening sample using the same clips, nominal faders and
// music ducking as the game. Do not ship the raw third-party recording.
const output = 'release/PHILOSOFIGHTER-Dragon.wav'
const opt = defaultOptions(),
  mix = new Float32Array(samples(13.25))
const ducks = new Float32Array(mix.length).fill(1)
function place(path: string, at: number, limit = Infinity) {
  const data = readFileSync('public/audio/' + path + '.wav')
  const voice = path.startsWith('dragon/'),
    music = path.startsWith('music/')
  const gain = voice ? opt.voice * 0.094 : music ? opt.music * 0.061 : opt.fx * 0.086
  const src = new Int16Array(data.buffer, data.byteOffset + 44, (data.length - 44) / 2)
  const start = samples(at),
    n = Math.min(mix.length - start, src.length, samples(limit))
  if (voice)
    for (let i = 0; i < n + samples(0.5) && start + i < mix.length; i++) {
      const envelope = Math.min(
        1,
        Math.max(0, i / (0.02 * sampleRate)),
        Math.exp(-Math.max(0, i - n + samples(0.05)) / (sampleRate * 0.112)),
      )
      ducks[start + i] = Math.min(ducks[start + i], 1 - envelope * 0.49)
    }
  for (let i = 0; i < n; i++) {
    const level = music ? Math.min(1, i / samples(0.19), (n - 1 - i) / samples(0.32)) * ducks[start + i] : 1
    mix[start + i] += (src[i] / 32768) * gain * level
  }
}
place('dragon/choose', 0.41)
place('dragon/round1', 3.12)
place('dragon/debate', 4.42)
place('dragon/ko', 9.05)
place('dragon/victory', 10.95)
place('music/select', 0, 3.29)
place('music/battle', 3, 8.23)
place('music/victory', 10.91)
place('arts/11', 6.98, 0.32)
for (const [at, fx] of [
  [0.25, 'select'],
  [2.54, 'select'],
  [3.1, 'round'],
  [4.42, 'bell'],
  [5.51, 'dash'],
  [5.78, 'light'],
  [6.01, 'punch'],
  [6.33, 'heavy'],
  [7.22, 'perfect'],
  [8.19, 'super'],
  [8.61, 'heavy'],
  [9.05, 'ko'],
] as const)
  place('fx/' + fx, at)
for (let j = 0; j < mix.length; j++) mix[j] = 0.94 * Math.tanh(mix[j] * 1.38)
const { buf, level } = encodeWave(output, mix)
mkdirSync('release', { recursive: true })
writeFileSync(output, buf)
console.log(level)
