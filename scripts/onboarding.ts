/** Mechanical probes, not estimates of player ability.
 * The two walking scripts face the visible opponent every 18 ticks.
 * They never defend, combo, read the AI or adapt to a specific school. */
import { mkdirSync, writeFileSync } from 'node:fs'
import { Bot, ranks } from '../src/core/bot'
import { B } from '../src/core/buttons'
import { step } from '../src/core/engine'
import { match, type Side } from '../src/core/state'
import { schools } from '../src/content/roster'

const probes = ['idle', 'walk and heavy every 36 ticks', 'walk and alternate medium and sweep every 36 ticks']
const results = []
for (const [level, rank] of ranks.entries())
  for (const [strategy, label] of probes.entries()) {
    let wins = 0,
      draws = 0,
      seconds = 0,
      harm = 0,
      secondsToFirstDamage = 0,
      rounds = 0
    for (const { id } of schools)
      for (const seat of [0, 1] as Side[])
        for (let i = 0; i < 2; i++) {
          const rival = (id + 7 + 10 * i) % schools.length
          const seed = 1 + 131 * id + 607 * rival + i * 7919
          const foe = new Bot((1 - seat) as Side, level, seed * 13 + 51)
          const g = match({ ids: seat ? [rival, id] : [id, rival], goal: 1, immediate: true })
          const p = g.players[seat]
          let keys = 0,
            first = -1
          while (g.phase === 'fight' && g.frame < 9800) {
            if (strategy && g.frame % 18 === 0) keys = p.face === 1 ? B.Right : B.Left
            const press =
              strategy && g.frame % 36 === 0
                ? strategy === 1
                  ? B.HP
                  : g.frame % 72 === 0
                    ? B.MP
                    : B.Down | B.HK
                : 0
            const bot = foe.read(g)
            if (seat) step(g, bot, keys | press)
            else step(g, keys | press, bot)
            if (first < 0 && p.hp < p.max) first = g.frame
          }
          if (g.phase !== 'ko') throw Error('Stalled ' + label + ' ' + rank + ' ' + seed)
          if (g.result === seat) wins++
          else if (g.result < 0) draws++
          seconds += g.frame / 60
          harm += p.damage
          secondsToFirstDamage += (first < 0 ? g.frame : first) / 60
          rounds++
        }
    const mean = (n: number) => Math.round((n * 100) / rounds) / 100
    results.push({
      rank,
      probe: label,
      rounds,
      wins,
      draws,
      meanSeconds: mean(seconds),
      meanHarm: mean(harm),
      firstDamageOrEnd: mean(secondsToFirstDamage),
    })
  }
console.table(results)
mkdirSync('artifacts', { recursive: true })
writeFileSync('artifacts/onboarding.json', JSON.stringify(results, null, 2) + '\n')
