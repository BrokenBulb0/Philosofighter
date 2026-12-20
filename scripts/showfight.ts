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
const s = new Surface()
for (const [n, a, b, d, k, f] of [
  [0, 0, 11, 98, 0, 24],
  [1, 1, 10, 116, B.Art | B.Right, 31],
  [10, 10, 0, 49, B.Art, 19],
  [11, 11, 1, 48, B.HK, 16],
  [26, 0, 1, 37, B.MP, 9],
]) {
  await assets.fight(a, b, n)
  const game = match({ ids: [a, b], stage: n, immediate: true }),
    screen = new CombatView(assets)
  game.players[0].x = (192 - d / 2) * U
  game.players[1].x = (192 + d / 2) * U
  game.players[0].logos = 57
  game.players[1].logos = 26
  for (let j = 0; j < f; j++) {
    step(game, k)
    screen.render(s, game, { ...defaults, boxes: n === 26, data: n === 26 })
  }
  await png(s, 'artifacts/fight-' + n + '.png', 3)
}
