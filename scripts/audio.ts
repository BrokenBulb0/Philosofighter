import { renderCues } from '../src/audio/signatures'
import { schools } from '../src/content/roster'
import { readFileSync } from 'node:fs'
import { encodeWave } from './wave'
import { music, sfx, effects, calls, themes, sampleRate } from '../src/audio/score'
import { mkdirSync, writeFileSync } from 'node:fs'
const base = 'public/audio/'
for (const dir of ['music', 'fx', 'arts']) mkdirSync(base + dir, { recursive: true })
const log: string[] = []
function exportWav(path: string, pcm: Float32Array) {
  const { buf, level } = encodeWave(path, pcm)
  writeFileSync(base + path + '.wav', buf)
  log.push(level)
}
for (const theme of themes) exportWav('music/' + theme, music(theme))
for (const fx of effects) exportWav('fx/' + fx, sfx(fx))
for (const { id } of schools) exportWav('arts/' + id, renderCues(id))
for (const id of calls) {
  const path = 'dragon/' + id
  const src = readFileSync(base + path + '.wav')
  if (src.readUInt32LE(24) !== sampleRate || src.readUInt16LE(22) !== 1)
    throw Error('Invalid voice recording ' + path)
  const raw = new Int16Array(src.buffer, src.byteOffset + 44, (src.length - 44) / 2)
  const pcm = Float32Array.from(raw, (v) => v / 32767)
  const { buf, level } = encodeWave(path, pcm)
  if (!buf.equals(src)) throw Error('Voice metadata mismatch ' + id)
  log.push(level)
}
mkdirSync('docs', { recursive: true })
writeFileSync('docs/audio.csv', ['id,seconds,peak,rms', ...log].join('\n') + '\n')
console.log(log.length + ' audio files rendered and checked')
