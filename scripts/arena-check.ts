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
  initial = new Surface(968, 1652),
  ult = new Surface(968, 1652)
for (let i = 0; i < 27; i++) {
  const a = i % 26,
    b = (i + 7) % 26
  await assets.fight(a, b, i)
  const game = match({ ids: [a, b], stage: i, immediate: true, palette: [0, 1 + (i % 3)] }),
    screen = new CombatView(assets)
  game.players[0].logos = 100
  game.players[1].logos = 26
  for (let j = 0; j < 19 + i * 2; j++) step(game)
  screen.render(s, game, defaults)
  const put = (o: Surface) => o.blit(s, (i % 3) * 324, Math.floor(i / 3) * 184)
  put(initial)
  game.players[0].x = 152 * U
  game.players[1].x = 232 * U
  for (let j = 0; j < 49; j++) {
    step(game, B.Ult)
    screen.sync(game)
  }
  screen.render(s, game, defaults)
  put(ult)
}
await png(initial, 'artifacts/fights.png')
await png(ult, 'artifacts/ultimates.png')
