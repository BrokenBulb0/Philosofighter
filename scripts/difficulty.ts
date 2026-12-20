import { mkdirSync, writeFileSync } from 'node:fs'
import { Bot, ranks, reaction } from '../src/core/bot'
import { step } from '../src/core/engine'
import { match, type Side } from '../src/core/state'
import { schools } from '../src/content/roster'

// All challengers receive the same opponents and seeds on both sides.
const vsLevel = ranks.indexOf('Master')
const n = Number(process.argv[2] || 2)
const offsets = [0, 3, 7, 13, 19, 23]
const reports = ranks.map((rank, level) => {
  let wins = 0,
    losses = 0,
    ties = 0,
    damage = 0,
    total = 0
  for (const c of schools)
    for (const offset of offsets)
      for (const seat of [0, 1] as Side[])
        for (let i = 1; i <= n; i++) {
          const other = (c.id + offset) % schools.length
          const seed = 1 + 131 * c.id + 607 * other + i * 7919
          const player = new Bot(seat, level, seed),
            foe = new Bot((1 - seat) as Side, vsLevel, seed * 13 + 51)
          const g = match({ ids: seat ? [other, c.id] : [c.id, other], goal: 1, immediate: true })
          while (g.phase === 'fight' && g.frame < 9800) {
            const a = player.read(g),
              b = foe.read(g)
            if (seat) step(g, b, a)
            else step(g, a, b)
          }
          if (g.phase !== 'ko') throw Error('Stalled ' + rank + ' ' + seed)
          if (g.result === seat) wins++
          else if (g.result < 0) ties++
          else losses++
          damage += g.players[seat].damage
          total++
        }
  return {
    rank,
    level,
    reaction: reaction[level],
    total,
    wins,
    losses,
    ties,
    winPct: +((wins * 100) / total).toFixed(2),
    averageDamage: Math.round(damage / total),
  }
})
console.table(reports)
mkdirSync('artifacts', { recursive: true })
writeFileSync(
  'artifacts/difficulty.json',
  JSON.stringify({ vs: ranks[vsLevel], seeds: n, offsets, reports }, null, 2) + '\n',
)
