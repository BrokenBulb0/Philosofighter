import { describe, it, expect } from 'vitest'
import { match, U, type Game } from '../src/core/state'
import { step, snapshot, checksum } from '../src/core/engine'
import { M, moves, duration, activeIndex } from '../src/core/moves'
import { B } from '../src/core/buttons'
import { schools } from '../src/content/roster'

function duel(one = 0, two = 1, distance = 31) {
  const g = match({ ids: [one, two], immediate: true })
  g.players[1].x = g.players[0].x + distance * U
  return g
}
function advance(g: Game, frames: number, a = 0, b = 0) {
  const out = []
  for (let j = 0; j < frames; j++) out.push(...step(g, a, b))
  return out
}
describe('fixed frame combat', () => {
  it('starts exactly after startup and hits once', () => {
    const g = duel(),
      [a, b] = g.players
    advance(g, 4, B.LP)
    expect(b.hp).toBe(b.max)
    expect(advance(g, 1, B.LP)[0].id).toBe('light')
    expect(b.hp).toBe(b.max - 37)
    expect(g.stop).toBe(4)
    const age = a.t
    advance(g, 4)
    expect(a.t).toBe(age)
    advance(g, 60)
    expect(b.hp).toBe(b.max - 37)
  })
  it('makes simultaneous KO symmetrical', () => {
    const g = duel()
    g.players.forEach((p) => (p.hp = 1))
    advance(g, 5, B.LP, B.LP)
    expect(g.players.map((p) => p.hp)).toEqual([0, 0])
    expect(g.result).toBe(-1)
    expect(g.phase).toBe('ko')
    advance(g, 114)
    expect(g.round).toBe(2)
    expect(g.wins).toEqual([0, 0])
  })
  it('resolves double taps and quarter circles', () => {
    const g = duel(1, 0, 105),
      a = g.players[0]
    for (const k of [B.Right, 0, B.Right]) step(g, k)
    expect(a.act).toBe('dash')
    advance(g, 18)
    for (const k of [B.Down, B.Down | B.Right, B.Right | B.LK]) step(g, k)
    expect(a.move).toBe(M.S2)
    expect(advance(g, 60).some((e) => e.id === 'shot')).toBe(true)
    expect(g.players[1].hp).toBeLessThan(g.players[1].max)
  })
  it('recognizes high, low and last-moment defense', () => {
    let g = duel()
    advance(g, 12, B.Down | B.MK, B.Right)
    expect(g.players[1].act).toBe('hit')
    g = duel()
    advance(g, 12, B.Down | B.MK, B.Right | B.Down)
    expect(g.players[1].act).toBe('block')
    g = duel()
    advance(g, 6, B.MP)
    const events = advance(g, 2, 0, B.Right)
    expect(events.map((e) => e.id)).toContain('perfect')
    expect(g.players[1].reads).toBe(1)
  })
  it('techs delayed grab and punishes holding block', () => {
    let g = duel(10, 1, 27)
    advance(g, 9, B.Grab, B.Right)
    expect(g.players[1].act).toBe('grabbed')
    expect(step(g, 0, B.Grab).map((e) => e.id)).toContain('tech')
    expect(g.players[1].flawless).toBe(true)
    g = duel(10, 1, 27)
    advance(g, 24, B.Art | B.Right, B.Right)
    expect(g.players[1].hp).toBeLessThan(g.players[1].max - 160)
  })
  it('counter opens a timed riposte', () => {
    const g = duel()
    const events = advance(g, 35, B.Read, B.MP)
    expect(events.some((e) => e.id === 'counter')).toBe(true)
    expect(g.players[0].flawless).toBe(true)
    expect(g.players[1].flawless).toBe(false)
  })
  it('cancels on contact and scales the second blow', () => {
    const g = duel()
    advance(g, 5, B.LP)
    step(g, B.MP)
    advance(g, 12)
    expect(g.players[1].chain).toBe(2)
    expect(g.players[1].chainDamage).toBe(37 + 56)
    const f = duel(0, 1, 128)
    advance(f, 5, B.LP)
    advance(f, 2, B.MP)
    expect(f.players[0].move).toBe(M.LP)
  })
  it('spends Logos only when available', () => {
    const g = duel()
    step(g, B.Ult)
    expect(g.players[0].act).toBe('idle')
    advance(g, 10)
    g.players[0].logos = 100
    step(g, B.Ult)
    expect(g.players[0].logos).toBe(0)
    const out = advance(g, 126)
    expect(out.filter((e) => e.id === 'heavy').length).toBe(7)
  })
  it('replays the same inputs identically after restoring a snapshot', () => {
    const g = duel(11, 10, 60)
    const play = (f: Game) => {
      for (let j = 0; j < 600; j++) step(f, j % 13 === 0 ? B.LK : B.Right, j % 37 === 0 ? B.MP : B.Left)
    }
    play(g)
    const h = snapshot(g)
    play(g)
    play(h)
    expect(checksum(g)).toBe(checksum(h))
    expect(g).toEqual(h)
  })
  it('describes all active windows exactly', () => {
    for (const s of schools)
      for (const m of moves(s.id)) {
        const slots = Array.from({ length: duration(m) }, (_, t) => activeIndex(m, t)).filter((i) => i >= 0)
        expect(slots.length).toBe(m.hits * m.active)
      }
  })
})
