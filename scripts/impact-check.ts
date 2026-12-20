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
  mosaic = new Surface(3 * 164, 4 * 114)
const punches = [
  [B.LP, 0, 0],
  [B.HK, 0, 0],
  [B.Down | B.HP, 0, 0],
  [B.HP, B.Guard, 0],
  [B.HP, B.Guard, 9],
  [B.HP, B.Read, 6],
  [B.Down | B.HK, 0, 0],
  [B.MK, 0, 0],
  [B.HP, 0, 0],
  [B.Grab, 0, 0],
  [B.Grab, B.Grab, 8],
  [B.Left | B.Art, 0, 0],
]
for (const [i, [one, two, at]] of punches.entries()) {
  const stage = [0, 11, 1][i % 3]
  await assets.fight(0, 11, stage)
  const g = match({ ids: [0, 11], stage, immediate: true }),
    screen = new CombatView(assets)
  g.players[0].x = 176 * U
  g.players[1].x = 208 * U
  g.players[0].logos = 58
  g.players[1].logos = 26
  let target = 80
  for (let j = 0; j <= target; j++) {
    step(g, one, j >= at ? two : 0)
    if (
      target === 80 &&
      g.events.some((e) =>
        ['light', 'kick', 'punch', 'heavy', 'throw', 'block', 'perfect', 'tech', 'counter'].includes(e.id),
      )
    )
      target = j + 2
    screen.render(s, g, defaults)
  }
  mosaic.blit(s, 164 * (i % 3), 114 * Math.floor(i / 3), 80, 51, 163, 113)
  if ([1, 4, 8].includes(i)) await png(s, 'artifacts/impact-' + i + '.png', 3)
}
await png(mosaic, 'artifacts/impacts.png', 2)
