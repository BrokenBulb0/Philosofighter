import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { Arcade } from '../src/ui/game'
import { mainItems } from '../src/ui/model'
import { silent } from '../src/audio/mixer'
import { png, readPng } from './print'
import { draw } from '../src/ui/draw'
import { schools } from '../src/content/roster'
import { wrap, width } from '../src/art/font'
import { summaries } from '../src/ui/front'
import { mkdirSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
const s = new Surface()
a.go('menu')
for (const id of [0, 1, 10, 11]) await a.bank.sprite(id)
a.age = 72
a.clock = 240
for (const l of [0, 1]) {
  a.options.lang = l
  const shots = new Surface(960, 720)
  for (const [j, item] of mainItems.entries()) {
    a.cursor = j
    draw(s, a)
    shots.blit(s, (j % 3) * 320, Math.floor(j / 3) * 180)
    if (wrap(summaries[item][l], 170, true).length > 3) console.log('long summary', item, l)
  }
  await png(shots, 'artifacts/menu-' + l + '.png')
}
a.save.unlocked = [20, 21, 22, 23, 24, 25]
a.startSelect('cpu')
for (const l of [0, 1]) {
  a.options.lang = l
  const shots = new Surface(1280, 1260)
  for (const [j, c] of schools.entries()) {
    a.pick = j % 2
    a.choose(j)
    await a.bank.sprite(j)
    a.age = 72
    draw(s, a)
    shots.blit(s, (j % 4) * 320, Math.floor(j / 4) * 180)
    if (wrap(c.passive[l], 175, true).length > 3) console.log('long passive', c.id, l)
    if (width(c.vessel[l], true) > 85) console.log('long vessel', c.vessel[l])
  }
  await png(shots, 'artifacts/picks-' + l + '.png')
}
