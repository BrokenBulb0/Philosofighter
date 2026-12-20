import { it, expect } from 'vitest'
import { Arcade } from '../src/ui/game'
import { silent } from '../src/audio/mixer'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { match, hurt, hitbox, U } from '../src/core/state'
import { animation } from '../src/art/atlas'
import { step } from '../src/core/engine'
import { B } from '../src/core/buttons'
import { announcement } from '../src/ui/access'
import { CombatView } from '../src/art/combat'
import { mainItems } from '../src/ui/model'
import { spark } from '../src/art/impact'

const bank = () => new Bank(async () => new Surface(1, 1))
it('preserves a crouched hurtbox on the ground, then restores standing height', () => {
  const g = match({ immediate: true }),
    [p, q] = g.players
  q.x = p.x + 32 * U
  for (let j = 0; j < 10; j++) step(g, B.MP, B.Down)
  expect(q.hp).toBeLessThan(q.max)
  expect(q.low).toBe(true)
  expect(hurt(q).h).toBe(32 * U)
  expect(animation(q).pose).toBe('lowhit')
  for (let j = 0; j < 50; j++) step(g)
  expect(q.low).toBe(false)
  expect(hurt(q).h).toBeGreaterThan(32 * U)
})
it('enters an airborne reaction and returns to the ground before wake-up', () => {
  const g = match({ immediate: true }),
    [p, q] = g.players
  q.x = p.x + 32 * U
  const poses = new Set<string>()
  for (let j = 0; j < 117; j++) {
    step(g, j ? 0 : B.Down | B.HP)
    poses.add(animation(q).pose)
  }
  for (const pose of ['tumble', 'down', 'rise', 'idle']) expect(poses.has(pose), pose).toBe(true)
  expect(q.y).toBe(0)
})
it('marks contact within the active attack and renders distinct impacts at identical positions', () => {
  const g = match({ immediate: true }),
    [p, q] = g.players
  q.x = p.x + 32 * U
  while (!g.events.some((e) => e.id === 'kick') && g.frame < 30) step(g, B.Down | B.MK)
  const fx = g.events.find((e) => e.id === 'kick')!
  const box = hitbox(p, p.t - 1)!
  expect(fx.y * U).toBeGreaterThanOrEqual(box.y)
  expect(fx.y * U).toBeLessThanOrEqual(box.y + box.h)
  expect(fx.x * U).toBeGreaterThanOrEqual(box.x - U)
  expect(fx.x * U).toBeLessThanOrEqual(box.x + box.w + U)
  const results = new Set()
  for (const id of ['light', 'punch', 'kick', 'heavy', 'block', 'perfect', 'tech', 'counter']) {
    const s = new Surface(88, 88)
    spark(s, { ...fx, id, move: 0 }, 44, 44, 2, false)
    results.add(Buffer.from(s.data.buffer).toString('base64'))
  }
  expect(results.size).toBe(8)
})
it('only displays a missing Logos cost for a rejected command', () => {
  const g = match({ immediate: true }),
    v = new CombatView(bank())
  step(g, B.Ult)
  v.sync(g)
  expect(v.costs[0].cost).toBe(100)
  const alt = match({ immediate: true, lesson: true }),
    other = new CombatView(bank())
  step(alt, B.Ult)
  other.sync(alt)
  expect(other.costs[0].until).toBeLessThan(0)
})
it('announces menu choices and the current lesson without reading the animation clock', () => {
  const a = new Arcade(bank(), silent)
  a.options.lang = 1
  a.go('menu', mainItems.indexOf('academy'))
  expect(announcement(a)).toContain('Academia')
  a.tap('ok')
  expect(announcement(a)).toContain('Acércate')
  const same = announcement(a)
  a.step()
  expect(announcement(a)).toBe(same)
})
