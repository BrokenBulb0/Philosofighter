/** Optional re-edit from a licensed 44.1 kHz stereo PCM master.
 * npm run audio reads the shipped excerpts and never requires the source pack. */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { takes } from '../src/audio/announcer'
import { sampleRate } from '../src/audio/chip'
import { encodeWave } from './wave'
const file = process.argv[2]
if (!file) throw Error('Pass an interleaved 44100 Hz stereo signed 16-bit raw PCM master')
const input = readFileSync(file)
if (input.length !== 4230144 * 4) throw Error('Expected the complete HQ preview before gapless trimming')
const stereo = new Int16Array(input.buffer, input.byteOffset, input.byteLength / 2)
const raw = new Float64Array(stereo.length / 2)
// A gentle low cut keeps the announcer clear of the music bass channel.
let dc = 0
const c = 1 - Math.exp((-2 * Math.PI * 46) / 44100)
for (let i = 0; i < raw.length; i++) {
  const x = (stereo[2 * i] + stereo[2 * i + 1]) / 65536
  dc += c * (x - dc)
  raw[i] = x - dc
}
// Windowed-sinc antialiasing before decimation by two.
const taps = Array.from({ length: 65 }, (_, n) => {
  const i = n - 32,
    w = 0.42 + 0.5 * Math.cos((Math.PI * i) / 32) + 0.08 * Math.cos((Math.PI * i) / 16)
  return w * (i === 0 ? 0.448 : Math.sin(Math.PI * i * 0.448) / (Math.PI * i))
})
mkdirSync('public/audio/dragon', { recursive: true })
for (const [name, , caption, begin, end] of takes) {
  const first = Math.round(begin * 44100)
  const pcm = new Float32Array(Math.round((end - begin) * sampleRate))
  let peak = 0,
    energy = 0
  for (let n = 0; n < pcm.length; n++) {
    let v = 0
    for (let k = 0; k < taps.length; k++) v += taps[k] * raw[first + n * 2 + k - 32]
    const edge = Math.min(1, n / (sampleRate * 0.005), (pcm.length - 1 - n) / (sampleRate * 0.066))
    v *= 0.5 - 0.5 * Math.cos(Math.PI * edge)
    pcm[n] = v
    peak = Math.max(peak, Math.abs(v))
    energy += v * v
  }
  const gain = Math.min(2.5 / peak, 0.152 / Math.sqrt(energy / pcm.length))
  if (!Number.isFinite(gain)) throw Error('Empty clip ' + caption)
  for (let i = 0; i < pcm.length; i++) {
    const v = pcm[i] * gain,
      excess = Math.abs(v) - 0.63
    pcm[i] = excess > 0 ? Math.sign(v) * (0.63 + (0.33 * excess) / (0.33 + excess)) : v
  }
  const { buf, level } = encodeWave(name, pcm)
  writeFileSync('public/audio/dragon/' + name + '.wav', buf)
  console.log(level)
}
