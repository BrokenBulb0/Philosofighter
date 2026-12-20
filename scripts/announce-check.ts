import { Bank } from '../src/art/bank'
import { CombatView, defaults } from '../src/art/combat'
import { Surface } from '../src/art/pixels'
import { match, U } from '../src/core/state'
import { step } from '../src/core/engine'
import { B } from '../src/core/buttons'
import { readPng, png } from './print'
import { mkdirSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
const assets = new Bank((path) => readPng('public/' + path))
await assets.basics()
const s = new Surface(),
  mosaic = new Surface(3 * 322, 3 * 182)
await assets.fight(0, 11, 0)
for (const [n, lang] of [0, 1, 1].entries()) {
  const g = match({ ids: [0, 11], stage: 0, goal: 2, health: [100, 9] }),
    v = new CombatView(assets)
  if (n === 1) {
    g.wins = [1, 1]
    g.round = 3
  }
  if (n === 2) {
    g.phase = 'fight'
    g.players[0].act = g.players[1].act = 'idle'
  }
  g.players[0].logos = [24, 75, 100][n]
  g.players[1].logos = 26
  g.players[0].x = 176 * U
  g.players[1].x = 208 * U
  const put = (j: number) => {
    v.render(s, g, { ...defaults, lang })
    mosaic.blit(s, 322 * (j % 3), 182 * Math.floor(j / 3))
  }
  let k = n * 3
  for (let i = 0; i < 225; i++) {
    if (g.phase === 'intro' && [65, 15].includes(g.countdown)) put(k++)
    if (g.phase === 'fight' && g.tick === 10 && n !== 2) put(k++)
    if (n === 2 && g.phase === 'ko' && [100, 65, 34].includes(g.countdown)) put(k++)
    step(g, g.phase === 'fight' && !g.tick ? (n === 1 ? B.Guard : B.Ult) : 0)
    v.sync(g)
    if (k === 3 * (n + 1)) break
  }
}
await png(mosaic, 'artifacts/announce.png')
