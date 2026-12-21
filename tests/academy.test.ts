import { describe, it, expect } from 'vitest'
import { Arcade } from '../src/ui/game'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { silent } from '../src/audio/mixer'
import { lessons, completeMask } from '../src/content/lessons'
import { commands } from '../src/ui/options'
import { binding } from '../src/ui/bindings'
import { classroom } from '../src/ui/academy'
import { mainItems } from '../src/ui/model'
import { B } from '../src/core/buttons'
import { draw } from '../src/ui/draw'
const newGame = () => new Arcade(new Bank(async () => new Surface(1, 1)), silent)
function answer(a: Arcade) {
  const g = a.game!,
    q = a.academy
  const t = g.tick
  switch (q.data.goal) {
    case 'jab':
      return t < 34 ? B.Right : t === 34 ? B.LP : 0
    case 'stand':
    case 'duck':
      return q.data.keys[0]
    case 'read':
      return t === 79 ? B.Read : 0
    case 'launch':
      return t === 58 ? B.Down | B.HP : 0
    case 'tech':
      return t === 92 ? B.Grab : 0
    case 'combo':
      return t === 0 ? B.LP : g.events.some((e) => e.amount) ? q.data.keys[q.progress] : 0
    case 'perfect':
      return t >= 82 ? B.Guard : 0
    default:
      return t === 0 ? q.data.keys[0] : 0
  }
}
describe('Academy', () => {
  it('certifies every task only through normal combat and carries progress to the result', async () => {
    const a = newGame()
    classroom(a, 0)
    draw(new Surface(), a)
    await a.prepare()
    for (let i = 0; i < lessons.length; i++) {
      const q = a.academy
      expect(q.lesson, lessons[i].goal).toBe(i)
      for (let t = 0; t < 215 && !q.done && !q.feedback; t++) a.step(answer(a))
      expect(q.done, lessons[i].goal).toBeGreaterThan(0)
      expect(a.save.lessons).toBe((1 << (i + 1)) - 1)
      while (q.done) a.step()
    }
    expect(a.screen).toBe('graduation')
    expect(a.save.lessons).toBe(completeMask)
    a.tap('ok')
    expect(a.screen).toBe('select')
    expect(a.mode).toBe('cpu')
  })
  it('does not give credit for the right input too early, then accepts short taps during slow motion', async () => {
    const a = newGame()
    classroom(a)
    a.academy.lesson = 6
    await a.prepare()
    for (let i = 0; i < 110; i++) a.step(i === 45 ? B.Read : 0)
    expect(a.save.lessons).toBe(0)
    expect(a.academy.feedback).toBeGreaterThan(0)
    while (a.academy.feedback) a.step()
    expect(a.academy.slow).toBe(true)
    let used = false
    for (let i = 0; i < 300 && !a.academy.done; i++) {
      const key = (!used && answer(a)) || 0
      if (key) used = true
      a.step(key)
    }
    expect(a.save.lessons).toBe(1 << 6)
  })
  it('restores a lesson after pause and respects current bindings', async () => {
    const a = newGame()
    a.save.lessons = 3
    a.go('menu')
    a.tap('ok', mainItems.indexOf('academy'))
    expect(a.cursor).toBe(2)
    a.tap('right')
    expect(a.cursor).toBe(10)
    a.options.keys[0][commands.indexOf(B.LP)] = 'KeyZ'
    expect(binding(a, B.LP)).toBe('Z')
    a.device = 'touch'
    expect(binding(a, B.LP)).toBe('LP')
    expect(binding(a, B.Art | B.Ex)).toBe('EX')
    a.device = 'pad'
    expect(binding(a, B.Ex | B.Art)).toBe('RT + LB')
    a.academy.lesson = 10
    await a.prepare()
    a.tap('back')
    a.tap('ok', 1)
    expect([a.screen, a.cursor]).toEqual(['classroom', 10])
  })
  it('stays in the same lesson when left idle', async () => {
    const a = newGame()
    classroom(a)
    for (let i = 0; i < lessons.length; i++) {
      a.academy.lesson = i
      await a.prepare()
      for (let n = 0; n < 1100; n++) a.step()
      expect(a.academy.lesson).toBe(i)
      expect(a.save.lessons).toBe(0)
    }
  })
})
