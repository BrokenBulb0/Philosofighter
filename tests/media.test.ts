import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { animation, clips, frames } from '../src/art/atlas'
import { createHash } from 'node:crypto'
import { cueMillis, cueRange } from '../src/audio/cuepoints'
import { renderCues } from '../src/audio/signatures'
import { encodeWave } from '../scripts/wave'
import { coordinates } from '../src/art/coordinates'
import { packCoordinates } from '../scripts/coordinates'
import packed from '../src/assets/regions.json'
const regions: number[][][] = JSON.parse(readFileSync('public/art/spirits/atlas.json', 'utf8')).regions
import { B } from '../src/core/buttons'
import { match } from '../src/core/state'
import { step } from '../src/core/engine'
import { schools } from '../src/content/roster'
import { stages } from '../src/content/stages'
import { calls, sampleRate, effects, themes } from '../src/audio/score'
import { openingBpm, openingSeconds, openingBars } from '../src/audio/opening'
import { irae, lament, triumph } from '../src/audio/partitura'

it('uses every invocation frame while keeping the opposing clock fixed', () => {
  for (const { id } of schools)
    for (const [pose, key, time] of [
      ['invoke', B.Ult, 27],
      ['channel', B.Super, 14],
    ] as const) {
      const g = match({ ids: [id, 0], immediate: true, lesson: true }),
        [p, q] = g.players
      step(g, key)
      const set = new Set<number>()
      while (g.freeze) {
        const clip = animation(p, g.freeze)
        expect(clip.pose).toBe(pose)
        set.add(clip.frame)
        expect(g.tick).toBe(1)
        expect(q.t).toBe(1)
        step(g)
      }
      expect(g.frame).toBe(time + 1)
      expect(set.size).toBe(clips[pose].count)
    }
})
it('losslessly packs per-school lookup tables and rejects atlas overflow', () => {
  expect(packCoordinates(regions)).toEqual(packed)
  expect(() => packCoordinates([[[0, 0, 256, 10, 0, 0]]])).toThrow()
  for (const { id } of schools) {
    const data = Buffer.from(coordinates(id))
    for (let j = 0; j < frames; j++) {
      const k = j * 8
      const rect = [
        data.readUInt16LE(k),
        data.readUInt16LE(k + 2),
        data[k + 4],
        data[k + 5],
        data.readInt8(k + 6),
        data.readInt8(k + 7),
      ]
      if (!regions[id][j].every((n, i) => n === rect[i])) throw Error('Corrupted region ' + id + ' frame ' + j)
    }
  }
})
it('keeps each texture coordinate and anchor inside its packed sheet', () => {
  for (const { id } of schools) {
    const file = readFileSync('public/art/spirits/' + id + '.png')
    const width = file.readUInt32BE(16),
      height = file.readUInt32BE(20)
    expect(regions[id]).toHaveLength(frames)
    for (const [x, y, w, h, ax, ay] of regions[id]) {
      if (x < 0 || y < 0 || !w || !h || x + w > width || y + h > height || !Number.isFinite(ax + ay))
        throw Error('Invalid region ' + id + ' ' + x + ' ' + y)
    }
  }
})
it('ships all the required PCM themes, voices, effects and ambience without clipping', () => {
  const list = [
    ...themes.map((t) => 'music/' + t),
    ...calls.map((t) => 'dragon/' + t),
    ...effects.map((t) => 'fx/' + t),
    ...schools.map((t) => 'arts/' + t.id),
  ]
  expect(themes).toHaveLength(7)
  for (const s of stages) expect(effects).toContain(s.air)
  for (const name of list) {
    const data = readFileSync('public/audio/' + name + '.wav')
    expect(data.toString('ascii', 8, 16)).toBe('WAVEfmt ')
    expect(data.readUInt16LE(20)).toBe(1)
    expect(data.readUInt16LE(22)).toBe(1)
    expect(data.readUInt32LE(24)).toBe(sampleRate)
    expect(data.readUInt16LE(34)).toBe(16)
    expect(data.readUInt32LE(40)).toBe(data.length - 44)
    expect(data.readInt16LE(44)).toBe(0)
    expect(data.readInt16LE(data.length - 2)).toBe(0)
    const pcm = new Int16Array(data.buffer, data.byteOffset + 44, (data.byteLength - 44) / 2)
    let peak = 0
    for (let j = 0; j < pcm.length; j++) peak = Math.max(peak, Math.abs(pcm[j]))
    expect(peak, name).toBeGreaterThan(100)
    expect(peak, name).toBeLessThan(32767)
  }
})
it('scores whole measures on three tonal channels', () => {
  for (const bar of [...irae, ...triumph, ...lament]) {
    expect(bar).toHaveLength(3)
    for (const voice of bar) {
      expect(voice.split(' ').reduce((sum, n) => sum + Number(n.split(':')[1] || 1), 0)).toBe(8)
    }
  }
})
it('opens the 8-bit Dies irae on the invocation in D minor for a one-minute loop', () => {
  expect(openingBars[0]).toEqual([1, 8])
  expect(irae.slice(0, 4).map((bar) => bar[0])).toEqual([
    'D5:4 A4:4',
    'E5:2 A4:2 -:4',
    'E5:4 A4:4',
    'F5:2 D5:2 -:2 D5 D5',
  ])
  expect(openingSeconds).toBe(60)
  expect(openingBpm).toBe(112)
  expect(readFileSync('public/audio/music/menu.wav').readUInt32LE(40)).toBe(2 * sampleRate * openingSeconds)
})

it('decodes 156 distinct attack effects with a silent boundary between all six cues', () => {
  const seen = new Set<string>()
  for (const { id } of schools) {
    const path = 'public/audio/arts/' + id + '.wav',
      source = readFileSync(path)
    const data = encodeWave(path, renderCues(id)).buf
    expect(data.equals(source), path).toBe(true)
    for (let slot = 0; slot < 6; slot++) {
      const [from, len] = cueRange(slot)
      const start = 44 + Math.round(from * sampleRate) * 2
      const end = start + Math.round(len * sampleRate) * 2
      expect(end).toBe(44 + (cueMillis[slot + 1] * sampleRate) / 500)
      const raw = data.subarray(start, end)
      expect(raw.readInt16LE(0)).toBe(0)
      expect(raw.subarray(raw.length - 116).every((u) => u === 0)).toBe(true)
      seen.add(createHash('sha256').update(raw).digest('hex'))
    }
  }
  expect(seen.size).toBe(156)
}, 20000)
