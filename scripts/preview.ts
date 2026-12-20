import { mkdirSync } from 'node:fs'
import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { Arcade } from '../src/ui/game'
import { type Screen } from '../src/ui/model'
import { silent } from '../src/audio/mixer'
import { png, readPng } from './print'
import { draw } from '../src/ui/draw'
mkdirSync('artifacts', { recursive: true })
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
const s = new Surface()
async function capture(screen: Screen, name = screen as string) {
  a.go(screen, screen === 'select' ? a.cursor : 0)
  a.age = 72
  a.clock = 240
  draw(s, a)
  await png(s, 'artifacts/' + name + '.png', 3)
}
await capture('title')
a.sound = { ...silent, overtureTime: 17.17 }
a.tap('help')
draw(s, a)
await png(s, 'artifacts/overture.png', 3)
a.sound = silent
await capture('menu')
a.startSelect('cpu')
await capture('select')
a.options.lang = 1
await capture('select', 'select-es')
await capture('moves')
await capture('settings')
await capture('keys')
a.stage = 26
await a.prepare()
await capture('stage')
await capture('versus')
for (let i = 0; i < 156; i++) a.step()
await capture('pause')
await capture('credits')
