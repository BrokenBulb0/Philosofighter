import { it, expect } from 'vitest'
import { M, moves } from '../src/core/moves'
import { B } from '../src/core/buttons'
import { step, checksum } from '../src/core/engine'
import { match, U, type Game, type Shot } from '../src/core/state'
import { schools } from '../src/content/roster'
import { tactics } from '../src/content/tactics'
import { recordArt, studyKeys } from '../src/ui/study'
import { Arcade } from '../src/ui/game'
import { draw } from '../src/ui/draw'
import { silent } from '../src/audio/mixer'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { palette } from '../scripts/figures'
import dyes from '../src/assets/dyes.json'

it('plays the 104 tactical examples, 26 supers and 26 finales through the actual input resolver', () => {
  let n = 0
  const names = new Set<string>()
  for (const { id } of schools)
    for (let slot = 0; slot < 6; slot++) {
      const m = moves(id)[M.S1 + slot]
      const reel = recordArt(id, slot, 11, id)
      const p = reel.at(-1)!.players[0]
      const log = reel.flatMap((g) => g.events.map((e) => e.id))
      const contact = (id: string) => expect(log, m.name).toContain(id)
      expect(
        reel.some(
          (g) =>
            g.players[0].act === 'attack' &&
            (m.kind === 'echo' ? g.players[0].reprise : g.players[0].move === M.S1 + slot),
        ),
        m.name,
      ).toBe(true)
      if (m.damage > 0) expect(p.damage, m.name).toBeGreaterThan(0)
      if (m.kind === 'counter') contact('counter')
      if (m.kind === 'ward') contact('perfect')
      if (m.kind === 'armor') contact('armor')
      if (m.kind === 'reveal' || m.effect === 'arms') contact('clash')
      if (m.kind === 'shift') {
        expect(p.hp, m.name).toBe(p.max)
        expect(Math.abs(p.x - reel[0].players[0].x)).toBeGreaterThan(20 * U)
      }
      if (slot < 4) {
        for (const text of tactics[id][slot]) expect(text.trim().length).toBeGreaterThan(10)
      } else {
        names.add(m.name)
        contact(slot === 4 ? 'super' : 'ultimate')
        expect(p.maxChain, m.name).toBe(m.hits)
        expect(p.damage, m.name).toBeGreaterThanOrEqual(slot === 4 ? 160 : 280)
        expect(p.damage, m.name).toBeLessThanOrEqual(slot === 4 ? 205 : 370)
      }
      n++
    }
  expect(names.size).toBe(52)
  expect(n).toBe(156)
}, 20000)

it('replays a strike once, with its own pose and timing, before a new art must be earned', () => {
  const tape = recordArt(11, 2, 1, 26)
  const g = tape.at(-1)!,
    p = g.players[0]
  const repeated = tape.find((a) => a.players[0].reprise)!.players[0]
  expect(repeated.move).toBe(M.S1)
  expect(repeated.ex).toBe(true)
  expect(p.damage).toBeGreaterThan(moves(11)[M.S1].damage * 2)
  expect(p.lastArt).toBe(M.LP)
  step(g, studyKeys[2])
  expect(p.act).not.toBe('attack')
})

function shot(g: Game, x: number, trap = false): Shot {
  return {
    side: 1,
    move: trap ? M.S1 : M.S2,
    x: g.players[0].x + x * U,
    y: (trap ? 14 : 29) * U,
    r: 7 * U,
    vx: trap ? 0 : -36,
    delay: 0,
    life: 120,
    ex: true,
    trap,
  }
}
it('Aporia extinguishes only incoming projectiles within its four active frames', () => {
  const g = match({ ids: [0, 1], immediate: true })
  g.shots.push(shot(g, 49), shot(g, 96))
  for (let t = 0; t < 10; t++) step(g, t ? 0 : studyKeys[2])
  expect(g.shots).toHaveLength(1)
  expect(g.shots[0].x - g.players[0].x).toBeGreaterThan(55 * U)
  expect(g.players[0].hp).toBe(g.players[0].max)
  for (let t = 0; t < 40; t++) step(g)
  expect(g.players[0].hp).toBeLessThan(g.players[0].max)
})
it('the lantern respects facing, allegiance and the 74px cone', () => {
  const g = match({ ids: [3, 18], immediate: true })
  const out = shot(g, 75, true),
    back = shot(g, -34, true),
    own = shot(g, 53, true)
  own.side = 0
  g.shots.push(out, back, own, shot(g, 74, true))
  g.players[1].illusion = 99
  let removed = false
  for (let t = 0; t < 12; t++) removed = step(g, t ? 0 : studyKeys[1]).some((e) => e.id === 'clash') || removed
  expect(removed).toBe(true)
  expect(g.shots).toEqual([out, back, own])
  expect(g.players[1].illusion).toBe(0)
  expect(g.players[1].silence).toBeGreaterThan(0)
})
it('the borrowed projectile changes owner and loses EX before the counterhit', () => {
  const tape = recordArt(24, 2, 2, 24),
    f = tape.find((g) => g.events.some((e) => e.id === 'clash'))!
  expect(f.shots).toHaveLength(1)
  expect(f.shots[0]).toMatchObject({ side: 0, move: M.S3, ex: false, trap: false })
  expect(f.shots[0].vx).toBeGreaterThan(0)
  const [p, q] = tape.at(-1)!.players
  expect(p.hp).toBe(p.max)
  expect(q.hp).toBeLessThan(q.max)
})
it('three branching specials accept a pre-impact kick as a low alternative', () => {
  for (const id of [13, 17, 19]) {
    const index = moves(id).findIndex((m) => m.effect === 'branch')
    const g = match({ ids: [id, 0], immediate: true })
    const [p, q] = g.players
    q.x = p.x + 30 * U
    step(g, studyKeys[index - M.S1])
    step(g, B.MK)
    expect(p.move).toBe(M.Fork)
    expect(p.low).toBe(true)
    for (let i = 0; i < 45; i++) step(g)
    expect(p.damage).toBeGreaterThan(0)
  }
})
it('reconstructs a paused impact identically when scrubbing forward and back without changing the live state', async () => {
  const a = new Arcade(new Bank(async () => new Surface(4, 4)), silent)
  a.choices = [3, 11]
  a.mode = 'versus'
  a.game = match({ ids: [3, 11], immediate: true })
  const before = checksum(a.game)
  a.movingFrom = 'pause'
  a.go('moves')
  a.age = 40
  a.tap('color', 1)
  const r = a.study!
  await a.bank.fight(...r.g.config.ids, r.g.config.stage)
  r.loaded = true
  r.seek(r.tape.findIndex((g) => g.events.some((e) => e.id === 'clash')) + 3)
  const s = new Surface()
  a.tap('ok')
  draw(s, a)
  const snapshot = s.data.slice()
  a.tap('down')
  const at = r.index
  a.step()
  a.step()
  expect(r.index).toBe(at)
  a.tap('up')
  draw(s, a)
  expect(Buffer.from(s.data.buffer).equals(Buffer.from(snapshot.buffer))).toBe(true)
  a.tap('ok')
  a.tap('color')
  a.step()
  a.step()
  expect(r.index).toBe(at + 2)
  a.tap('right')
  expect(r.slot).toBe(2)
  a.tap('left')
  a.tap('left')
  a.tap('left')
  expect(r.slot).toBe(5)
  a.tap('back')
  expect(a.study).toBeUndefined()
  a.tap('back')
  expect(a.screen).toBe('pause')
  expect(checksum(a.game)).toBe(before)
})
it('keeps the base skin and hair colours out of the cloth replacement table', () => {
  for (const { id } of schools.filter((s) => s.id !== 25)) {
    const set = palette(id)
    expect(dyes[id]).toHaveLength(4)
    expect(dyes[id][0]).toEqual(set.slice(1, 9))
    for (const n of [...set.slice(9, 13), ...set.slice(16, 20)])
      expect(dyes[id][0], String(id)).not.toContain(n)
  }
})

it('holds Will to Power in place, still advances its precise lunge and rewards the full hold', () => {
  const samples = []
  for (const duration of [0, 7, 16, 25, 26]) {
    const g = match({ ids: [11, 0], immediate: true }),
      p = g.players[0],
      q = g.players[1]
    const m = moves(11)[M.S1]
    const x = p.x
    q.x = p.x + 184 * U
    const fixed: number[] = []
    for (let i = 0; i < 85; i++) {
      step(g, i < m.start - 1 + duration ? B.Art : 0)
      if (p.act === 'attack' && p.charge > 0 && p.t === m.start - 1) fixed.push(p.x)
    }
    if (duration) expect(new Set(fixed).size).toBe(1)
    expect(p.x - x).toBe(m.lunge * U)
    const hit = match({ ids: [11, 0], immediate: true })
    hit.players[1].x = hit.players[0].x + 53 * U
    for (let i = 0; i < 75; i++) step(hit, i < m.start - 1 + duration ? B.Art : 0)
    expect(hit.players[0].charge).toBe(duration)
    samples.push(hit.players[0].damage)
  }
  expect(samples[0]).toBeGreaterThan(0)
  for (let i = 1; i < samples.length; i++) expect(samples[i]).toBeGreaterThan(samples[i - 1])
})
it('resolves approaching projectiles simultaneously in either spawn order', () => {
  for (const reverse of [true, false]) {
    const g = match({ ids: [1, 1], immediate: true })
    const a = shot(g, 55),
      b = shot(g, 74)
    a.side = 0
    a.vx = 54
    b.vx = -54
    g.shots.push(...(reverse ? [b, a] : [a, b]))
    const events = step(g)
    expect(g.shots).toHaveLength(0)
    expect(events.filter((e) => e.id === 'clash')).toHaveLength(1)
    expect(g.players.every((p) => p.hp === p.max)).toBe(true)
  }
})
