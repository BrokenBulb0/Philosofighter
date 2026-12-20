import { it, expect, describe } from 'vitest'
import { B } from '../src/core/buttons'
import { match, U } from '../src/core/state'
import { step } from '../src/core/engine'
import { cue, trials } from '../src/content/trials'
import { schools } from '../src/content/roster'
import { Lab, Challenge, maxRecording } from '../src/ui/training'
import { Bot } from '../src/core/bot'
import { Run, Bracket, awards } from '../src/ui/progress'
import { fresh } from '../src/ui/options'

const neutral = B.Art,
  forward = B.Art | B.Right,
  back = B.Art | B.Left,
  down = B.Art | B.Down
const inputs: ((t: number, q: number) => number)[] = [
  (_, q) => (q === 0 ? neutral : 0),
  (t) => (t === 0 ? down : t === 45 ? forward : 0),
  () => neutral,
  () => down,
  (_, q) => (q >= 5 && q < 12 ? B.Guard : 0),
  (t) => (t === 0 ? back : 0),
  () => B.Guard,
  (_, q) => (q >= 5 && q < 12 ? B.Guard : 0),
  (t) => (t === 0 ? B.Dash : t === 8 ? neutral : 0),
  () => neutral,
  () => forward,
  () => neutral,
  (_, q) => (q === 0 ? back : 0),
  () => neutral,
  () => forward,
  (_, q) => (q === 0 ? neutral : 0),
  (t) => (t === 0 ? neutral : t === 31 ? back : 0),
  (_, q) => B.Guard | (q === 9 ? back : 0),
  () => neutral,
  () => forward,
  () => forward,
  (t) => (t % 58 === 0 ? forward : 0),
  (t) => (t === 0 ? B.LP : t === 6 ? B.MP : 0),
  () => B.Guard,
  () => neutral,
  () => neutral,
]

describe('trials and progression', () => {
  for (const s of schools) {
    it('makes the ' + s.full + ' challenge solvable with ordinary inputs', () => {
      const g = match({ ids: [s.id, s.rival], immediate: true, lesson: true })
      const trial = new Challenge()
      trial.setup(g)
      for (let t = 0; t < 450 && !trial.complete; t++) {
        const one = inputs[s.id](t, cue(g))
        step(g, one, trial.input(g))
        trial.tick(g)
      }
      expect(trial.complete, trials[s.id].title[0]).toBe(true)
    })
  }
  it('runs the course without recycling an opponent and provides both survival and campaign progression', () => {
    for (const s of schools) {
      const run = new Run(s.id, 0)
      const chain = run.path
      expect(chain.length).toBe(5)
      expect(new Set(chain).size, s.full).toBe(5)
      expect(chain.includes(s.rival)).toBe(true)
      for (let i = 0; i < 5; i++) {
        expect(run.scene()).toBe(chain[i])
        expect(run.lines.length).toBeGreaterThan(1)
        run.chapter++
      }
      const survival = new Run(s.id, 0),
        names = []
      for (let i = 0; i < 25; i++) {
        names.push(survival.survivor())
        survival.chapter++
      }
      expect(new Set(names).size).toBe(25)
    }
    const save = fresh()
    save.survival = 5
    save.trials = [1, 2, 3]
    save.crowns = [0]
    expect(awards(save, [23, 24]).sort()).toEqual([20, 21, 22, 23, 24, 25])
    expect(awards(save)).toEqual([])
  })
  it('advances elimination brackets without duplicates or byes', () => {
    for (const n of [4, 8] as const) {
      const grid = new Bracket(n)
      for (let j = 0; j < n; j++) grid.enter(j, 0)
      for (let j = 1; j < n; j++) {
        expect(grid.winner).toBeUndefined()
        grid.advance(1)
      }
      expect(grid.winner?.seat).toBe(n)
      expect(grid.winner?.id).toBe(n - 1)
    }
  })
  it('records real inputs, rewinds the scene and loops the dummy', () => {
    const g = match({ immediate: true, lesson: true })
    const lab = new Lab(),
      bot = new Bot(1, 2)
    lab.position = 1
    lab.start(g)
    for (let i = 0; i < maxRecording; i++) {
      step(g, ...lab.sample(g, i % 50 === 0 ? B.HP : 0, 0, bot))
    }
    expect(lab.tape).toHaveLength(maxRecording)
    const pair = lab.sample(g, 0, 0, bot)
    expect(pair).toEqual([0, B.HP])
    expect(g.players[1].x - g.players[0].x).toBe(32 * U)
    expect(lab.record).toBe(false)
    for (let i = 0; i < 25; i++) step(g, ...(i === 0 ? pair : lab.sample(g, 0, 0, bot)))
    expect(g.players[0].hp).toBeLessThan(g.players[0].max)
  })
})
