import { Bot } from '../src/core/bot'
import { step } from '../src/core/engine'
import { match } from '../src/core/state'
import { moves } from '../src/core/moves'
import { school } from '../src/content/roster'
let ids = process.argv.slice(2).map(Number)
if (!ids.length) ids = [0, 1, 10, 11]
for (const a of ids) {
  const tally: Record<string, { used: number; hits: number; dmg: number }> = {}
  const counters: Record<string, number> = {}
  const table = (id: number) => (tally[moves(a)[id].name] ??= { used: 0, hits: 0, dmg: 0 })
  for (const b of ids)
    if (a !== b)
      for (let j = 0; j < 16; j++) {
        const g = match({ ids: [a, b], immediate: true, goal: 1 })
        const one = new Bot(0, 2, 11 + j * 6871),
          two = new Bot(1, 2, 479 + j * 871)
        const p = g.players[0]
        while (g.phase === 'fight' && g.frame < 9800) {
          const buf = step(g, one.read(g), two.read(g))
          if (p.act === 'attack' && p.t === 1 && !g.stop && !g.freeze) table(p.move).used++
          for (const e of buf)
            if (e.side === 0) {
              if (['punch', 'kick', 'heavy', 'throw', 'light'].includes(e.id)) {
                table(e.move).hits++
                table(e.move).dmg += e.amount
              } else counters[e.id] = (counters[e.id] || 0) + 1
            }
        }
      }
  console.log(school(a).full, counters)
  console.table(
    Object.fromEntries(
      Object.entries(tally)
        .sort(([, a], [, b]) => b.dmg - a.dmg)
        .slice(0, 10),
    ),
  )
}
