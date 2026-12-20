import { mkdirSync } from 'node:fs'
import { Arcade } from '../src/ui/game'
import { Bank } from '../src/art/bank'
import { silent } from '../src/audio/mixer'
import { Surface } from '../src/art/pixels'
import { draw } from '../src/ui/draw'
import { readPng, png } from './print'
import { tutors } from '../src/content/ranks'
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
const out = 'artifacts/levels'
mkdirSync(out, { recursive: true })
const s = new Surface()
for (const [i, id] of tutors.entries()) {
  a.mode = i === 3 ? 'survival' : i === 6 ? 'arcade' : 'cpu'
  a.go('difficulty', i)
  a.age = 95
  a.clock = 221
  await a.bank.sprite(id)
  for (let l = 0; l < 2; l++) {
    a.options.lang = l
    draw(s, a)
    await png(s, out + '/' + l + '-' + i + '.png', 3)
  }
}
for (const screen of ['credits', 'settings'] as const) {
  a.go(screen, 4)
  a.age = 95
  draw(s, a)
  await png(s, out + '/' + screen + '.png', 3)
}
