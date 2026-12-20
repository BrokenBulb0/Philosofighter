import { it, describe, expect } from 'vitest'
import { schools } from '../src/content/roster'
import { stages } from '../src/content/stages'
import { archive } from '../src/content/archive'
import { existsSync } from 'node:fs'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { match, U } from '../src/core/state'
import { step } from '../src/core/engine'
import { M, moves } from '../src/core/moves'
import { B } from '../src/core/buttons'

describe('full roster', () => {
  it('provides a stage per style, three layers, 25 documents, 26 sprites and a neutral arena', () => {
    expect(stages.length).toBe(27)
    expect(archive.length).toBe(25)
    expect(schools.length).toBe(26)
    for (const s of schools) {
      expect(s.moves).toHaveLength(5)
      expect(existsSync('public/art/spirits/' + s.id + '.png')).toBeTruthy()
      if (s.id !== 25) expect(archive[s.id].moves).toHaveLength(5)
    }
    for (const stage of stages)
      for (let j = 0; j < 3; j++)
        expect(existsSync('public/art/stages/' + stage.id + '-' + j + '.png')).toBeTruthy()
  })
  it('uses the full beat count for each ultimate from point blank, without draining twice', () => {
    for (const s of schools) {
      const g = match({ ids: [s.id, 1], immediate: true })
      const [p, q] = g.players
      const m = moves(s.id)[M.Ult]
      p.logos = 100
      q.x = p.x + 32 * U
      const hits = []
      for (let i = 0; i < 209; i++) {
        hits.push(...step(g, B.Ult).filter((e) => e.id === 'heavy'))
        if (i === 0) expect(p.logos).toBe(0)
      }
      expect(hits.length, s.full).toBe(m.hits)
      expect(p.damage, s.full).toBeGreaterThan(262)
      expect(p.damage, s.full).toBeLessThan(391)
      expect(q.hp, s.full).toBe(q.max - p.damage)
    }
  })
  it('grants phase transitions only in the arcade encounter', () => {
    for (const boss of [true, false]) {
      const g = match({ ids: [1, 25], immediate: true, boss })
      const p = g.players[1]
      p.hp = Math.floor(p.max * 0.6)
      step(g)
      expect(p.phase).toBe(+boss)
      for (let j = 0; j < 45; j++) step(g)
      p.hp = Math.floor(p.max * 0.3)
      step(g)
      expect(p.phase).toBe(2 * Number(boss))
      expect(p.inv > 0).toBe(boss)
    }
  })
  it('bounds concurrent decodes and ignores stale selections', async () => {
    let pending = 0,
      max = 0
    const bank = new Bank(async (path) => {
      pending++
      max = Math.max(max, pending)
      await new Promise((r) => setTimeout(r, path.includes('0') ? 12 : 1))
      pending--
      return new Surface(1, 1)
    })
    await Promise.all([
      ...schools.map((c) => bank.sprite(c.id)),
      ...stages.map((c) => bank.stage(c.id)),
      bank.fight(3, 0, 9),
    ])
    expect(max).toBeLessThanOrEqual(4)
    expect(bank.get('spirits/0')).toBeDefined()
    expect(bank.get('spirits/3')).toBeDefined()
    for (let i = 0; i < 3; i++) expect(bank.get('stages/9-' + i)).toBeDefined()
    expect(bank.images.size).toBeLessThanOrEqual(4 + 3 * 3)
  })
})
