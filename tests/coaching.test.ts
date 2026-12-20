import { it, expect } from 'vitest'
import { Lab } from '../src/ui/training'
import { comboKeys, comboNames } from '../src/content/combos'
import { Bot } from '../src/core/bot'
import { match, U, ready } from '../src/core/state'
import { B, strikes } from '../src/core/buttons'
import { step } from '../src/core/engine'
import { advantage } from '../src/core/moves'
import { technique } from '../src/core/state'
import { schools } from '../src/content/roster'

it('shows the measured frame advantage on the first active frame', () => {
  for (const who of [0, 4, 11, 17, 25])
    for (const button of strikes)
      for (const guard of [0, B.Guard]) {
        const g = match({ ids: [who, 0], immediate: true, lesson: true }),
          [p, q] = g.players
        q.x = p.x + 28 * U
        for (let n = 0; n < 6; n++) step(g, 0, guard)
        step(g, button, guard)
        const m = technique(p)
        let a = 0,
          b = 0
        for (let j = 0; j < 65; j++) {
          step(g, 0, guard)
          if (ready(p) && p.contact && !a) a = g.tick
          if (ready(q) && p.contact && !b) b = g.tick
        }
        expect(a * b).toBeGreaterThan(0)
        expect(b - a, m.name + ' ' + who + ' ' + guard).toBe(advantage(m, !!guard))
      }
})
it('demonstrates four uninterrupted training routes with real commands for every matchup', () => {
  const bad: string[] = []
  for (const a of schools)
    for (const b of schools)
      for (let drill = 1; drill < comboNames.length; drill++) {
        const g = match({ ids: [a.id, b.id], lesson: true, immediate: true }),
          lab = new Lab(),
          bot = new Bot(1, 0)
        lab.setDrill(g, drill, true)
        while (!lab.feedback && g.frame < 150) {
          step(g, ...lab.sample(g, 0, 0, bot))
          lab.update(g)
        }
        if (lab.feedback !== 1 || g.players[1].chain < lab.route.length || lab.repetitions)
          bad.push([a.id, b.id, drill, lab.progress].join('-'))
      }
  expect(bad.length, bad.slice(0, 12).join(',')).toBe(0)
}, 30000)
it('credits manual timing, detects a dropped string and resets before the next attempt', () => {
  const g = match({ ids: [1, 5], lesson: true, immediate: true }),
    lab = new Lab(),
    bot = new Bot(1, 0)
  const tick = (key = 0) => {
    step(g, ...lab.sample(g, key, 0, bot))
    lab.update(g)
  }
  lab.setDrill(g, 3)
  tick(B.LP)
  for (let j = 0; j < 29; j++) tick()
  expect(lab.feedback).toBe(-1)
  while (lab.cooldown) tick()
  expect(lab.progress).toBe(0)
  for (const move of lab.route) {
    const progress = lab.progress
    tick(comboKeys(move))
    for (let j = 0; j < 40 && !lab.feedback && lab.progress === progress; j++) tick()
  }
  expect(lab.feedback).toBe(1)
  expect(lab.repetitions).toBe(1)
  lab.start(g)
  expect(lab.drill).toBe(0)
  expect(lab.record).toBe(true)
})
