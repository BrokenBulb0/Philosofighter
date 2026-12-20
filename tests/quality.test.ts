import { it, expect, describe } from 'vitest'
import { match, U, type Game, action } from '../src/core/state'
import { step, checksum } from '../src/core/engine'
import { Bot, reaction } from '../src/core/bot'
import { M, moves } from '../src/core/moves'
import { B } from '../src/core/buttons'
import { schools } from '../src/content/roster'
import { animation, clips } from '../src/art/atlas'
import { Arcade } from '../src/ui/game'
import { silent } from '../src/audio/mixer'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'

import { mainItems } from '../src/ui/model'
function close(a = 0, b = 11, dist = 34) {
  const g = match({ ids: [a, b], immediate: true })
  g.players[1].x = g.players[0].x + dist * U
  return g
}
const run = (g: Game, n: number, a = 0, b = 0) => {
  const events = []
  for (let j = 0; j < n; j++) events.push(...step(g, a, b))
  return events
}
describe('timing and identity', () => {
  it('does not read pending or held keys on another fighter', () => {
    const a = close(),
      b = close()
    const left = new Bot(0, 4, 7),
      right = new Bot(0, 4, 7)
    for (let i = 0; i < 180; i++) {
      b.players[1].key = i * 27
      b.players[1].buffer = M.Ult
      expect(left.read(a)).toBe(right.read(b))
    }
    expect(reaction).toEqual([...reaction].sort((a, b) => b - a))
  })
  it('slips a high jab, trips a high guard, and jumps over a low', () => {
    let g = close()
    run(g, 9, B.LP, B.Down)
    expect(g.players[1].flawless).toBe(true)
    g = close()
    run(g, 20, B.Down | B.HK, B.Right)
    expect(g.players[1].fall).toBe(true)
    g = close()
    run(g, 18, B.Down | B.HK, B.Up)
    expect(g.players[1].flawless).toBe(true)
  })
  it('enables a reversal only in the wake-up window', () => {
    const g = close(),
      p = g.players[0]
    action(p, 'down', 3)
    run(g, 10)
    step(g, B.LP)
    const result = run(g, 7)
    expect(result.some((e) => e.id === 'reversal')).toBe(true)
    expect(p.move).toBe(M.LP)
  })
  it('makes a read useful without granting continuous armor', () => {
    const compute = (reads: boolean) => {
      const g = close()
      g.config.reads = reads
      for (let i = 0; i < 4; i++) {
        g.players[1].x = g.players[0].x + 32 * U
        run(g, 16, B.Art, B.MP)
        run(g, 47)
      }
      return g.players[0].damage
    }
    expect(compute(true)).toBeGreaterThan(compute(false))
  })
  it('consumes a prepared Form, links pressure into a reply and charges Power', () => {
    const g = close(1, 0, 90)
    run(g, 40, B.Art | B.Down)
    expect(g.players[0].prepared).toBe(true)
    step(g)
    step(g, B.Art | B.Right)
    expect(g.players[0].prepared).toBe(false)
    expect(g.players[0].ex).toBe(true)
    const h = close(0, 10)
    h.players[0].logos = 30
    run(h, 10, B.Guard, B.MP)
    expect(h.players[0].act).toBe('block')
    run(h, 3, B.Down | B.Art)
    expect(h.players[0].buffer).toBe(M.S4)
    run(h, 3)
    expect(h.players[0].move).toBe(M.S4)
    const k = close(11, 0, 44)
    run(k, 36, B.Art)
    expect(k.players[0].charge).toBe(26)
    expect(k.players[0].damage).toBeGreaterThan(125)
  })
  it('triggers every art and exposes real animation metadata', () => {
    for (const c of schools) {
      for (const [slot, key] of [B.Art, B.Art | B.Right, B.Art | B.Left, B.Art | B.Down].entries()) {
        const g = close(c.id, 0, 64),
          p = g.players[0]
        if (moves(c.id)[M.S1 + slot].kind === 'echo') {
          step(g, B.Art)
          run(g, 50)
        }
        step(g, key)
        expect(p.act).toBe('attack')
        const id = M.S1 + slot
        if (moves(c.id)[id].kind !== 'echo') expect(p.move).toBe(id)
        for (let j = 0; j < 84; j++) {
          step(g)
          const { pose, frame } = animation(p)
          expect(clips[pose]).toBeDefined()
          expect(frame).toBeLessThan(clips[pose].count)
        }
      }
    }
  })
  it('expires traps and caps repeated casts', () => {
    const g = close(1, 0, 136)
    run(g, 22, B.Art)
    expect(g.shots.length).toBe(1)
    run(g, 42, B.Right)
    expect(g.shots).toEqual([])
  })
  it('round timer uses health fractions, ends a set and stops damage', () => {
    const g = close(1, 10)
    g.config.goal = 1
    g.time = 2
    g.players[1].hp -= 4
    run(g, 3)
    expect(g.result).toBe(0)
    run(g, 119)
    expect(g.phase).toBe('end')
    const health = g.players.map((p) => p.hp)
    run(g, 36, B.HP, B.HP)
    expect(g.players.map((p) => p.hp)).toEqual(health)
  })
})
describe('arcade shell', () => {
  it('selects an opponent, loads a stage, plays a local round, pauses and retries', async () => {
    const bank = new Bank(async () => new Surface(320, 180))
    const a = new Arcade(bank, silent)
    await a.boot()
    a.tap('ok')
    a.tap('ok', mainItems.indexOf('versus'))
    a.tap('ok')
    a.tap('ok')
    expect(a.screen).toBe('stage')
    a.tap('right')
    await a.prepare()
    expect(a.screen).toBe('versus')
    a.tap('ok')
    a.tap('ok')
    a.step()
    expect(a.game!.phase).toBe('fight')
    a.tap('back')
    const n = checksum(a.game!)
    for (let j = 0; j < 60; j++) a.step()
    expect(checksum(a.game!)).toBe(n)
    a.tap('back')
    a.game!.players[1].hp = 0
    a.game!.config.goal = 1
    for (let j = 0; j < 119; j++) a.step()
    expect(a.screen).toBe('finish')
    await a.prepare()
    expect(a.game!.players[1].hp).toBeGreaterThan(800)
  })
})
