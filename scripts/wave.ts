import { sampleRate } from '../src/audio/chip'
export function encodeWave(path: string, pcm: Float32Array) {
  const size = pcm.length * 2,
    buf = Buffer.alloc(44 + size)
  buf.write('RIFF')
  buf.writeUInt32LE(36 + size, 4)
  buf.write('WAVEfmt ', 8)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(1, 22)
  buf.writeUInt32LE(sampleRate, 24)
  buf.writeUInt32LE(sampleRate * 2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(size, 40)
  let sq = 0,
    peak = 0
  for (let i = 0; i < pcm.length; i++) {
    const v = pcm[i]
    peak = Math.max(peak, Math.abs(v))
    sq += v * v
    buf.writeInt16LE(Math.round(v * 32767), 44 + 2 * i)
  }
  if (!Number.isFinite(sq) || !peak || peak >= 1 || pcm[0] || pcm.at(-1))
    throw Error('Invalid waveform ' + path)
  const level = [
    path,
    (pcm.length / sampleRate).toFixed(3),
    peak.toFixed(4),
    Math.sqrt(sq / pcm.length).toFixed(4),
  ].join(',')
  return { buf, level }
}
