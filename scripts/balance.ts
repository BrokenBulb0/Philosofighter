import { Bot, ranks } from '../src/core/bot'
import { step } from '../src/core/engine'
import { match } from '../src/core/state'
import { schools } from '../src/content/roster'
import { writeFileSync, mkdirSync } from 'node:fs'
const seeds = Number(process.argv[2] || 1)
const level = Number(process.argv[3] ?? 3)
if (!Number.isSafeInteger(seeds) || seeds < 1 || !Number.isInteger(level) || level < 0 || level >= ranks.length)
  throw Error('Usage: npm run balance -- <positive trials> <level 0..6>')
const rows = ['left,right,seed,winner,frames,hp1,hp2,combo1,combo2,timeout']
const tally: Record<string, number[]> = {}
const errors: string[] = []
for (const s of schools) tally[s.full] = [0, 0, 0, 0, 0]
const begin = performance.now()
let frames = 0,
  draw = 0,
  time = 0,
  longest = 0
for (const a of schools)
  for (const b of schools)
    for (let i = 0; i < seeds; i++) {
      const n = 1 + 7919 * i + Math.min(a.id, b.id) * 607 + Math.max(a.id, b.id) * 131
      const g = match({ ids: [a.id, b.id], goal: 1, immediate: true })
      const one = new Bot(0, level, n),
        two = new Bot(1, level, n * 13 + 51)
      while (g.phase === 'fight' && g.frame < 9800) {
        step(g, one.read(g), two.read(g))
        for (const p of g.players)
          if (
            !Number.isInteger(p.x + p.y + p.hp + p.vx + p.vy) ||
            p.hp < 0 ||
            p.hp > p.max ||
            p.y < 0 ||
            p.logos > 100 ||
            p.logos < 0 ||
            p.chain > 14 ||
            p.x > 368 * 16 ||
            p.x < 16 * 16
          ) {
            errors.push([a.id, b.id, n, g.frame, p.act, p.x, p.y, p.vx, p.vy].join(','))
            g.phase = 'end'
          }
      }
      if (g.phase !== 'ko')
        errors.push('stalled ' + a.id + ' ' + b.id + ' ' + n + ' ' + g.players.map((p) => p.act + ' ' + p.t))
      const [l, r] = g.players
      if (!g.time) time++
      if (g.result < 0) draw++
      frames += g.frame
      longest = Math.max(longest, l.maxChain, r.maxChain)
      rows.push([a.id, b.id, n, g.result, g.frame, l.hp, r.hp, l.maxChain, r.maxChain, +!g.time].join(','))
      for (const p of g.players) {
        const s = tally[(p.side ? b : a).full]
        s[p.side === g.result ? 0 : g.result < 0 ? 2 : 1]++
        s[3] += p.damage
        s[4] = Math.max(s[4], p.maxChain)
      }
    }
const ms = performance.now() - begin
mkdirSync('artifacts', { recursive: true })
writeFileSync('artifacts/balance.csv', rows.join('\n') + '\n')
const bySchool = Object.entries(tally).map(([name, [win, loss, tie, dmg, chain]]) => ({
  name,
  win,
  loss,
  tie,
  winRate: Math.round((1000 * win) / (win + loss + tie)) / 10,
  avgDamage: Math.round(dmg / (win + loss + tie)),
  chain,
}))
console.table(bySchool)
const report = {
  level,
  seeds,
  matches: rows.length - 1,
  frames,
  draw,
  timeouts: time,
  longest,
  averageSeconds: +(frames / (rows.length - 1) / 60).toFixed(3),
  errors: errors.length,
}
console.log(report, Math.round(ms) + ' ms')
writeFileSync('artifacts/balance-' + level + '.json', JSON.stringify({ ...report, bySchool }, null, 2) + '\n')
if (errors.length) {
  console.error(errors.slice(0, 18))
  process.exitCode = 1
}
