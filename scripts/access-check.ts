import { mkdirSync } from 'node:fs'
import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { Arcade } from '../src/ui/game'
import type { Screen } from '../src/ui/model'
import { silent } from '../src/audio/mixer'
import { png, readPng } from './print'
import { draw } from '../src/ui/draw'
import { B } from '../src/core/buttons'

mkdirSync('artifacts', { recursive: true })
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
for (const l of [0, 1]) {
  const s = new Surface(),
    sheet = new Surface(968, 4 * 184)
  a.options.lang = l
  a.options.contrast = true
  a.options.safe = true
  let i = 0
  const capture = (id: Screen, cursor = 0, page = 0) => {
    a.go(id, cursor)
    a.page = page
    a.age = 60
    a.clock = 296
    a.statusTime = 0
    draw(s, a)
    sheet.blit(s, (i % 3) * 324, Math.floor(i / 3) * 184)
    i++
  }
  a.choices = [11, 1]
  a.pick = 0
  await a.bank.sprite(11)
  capture('select', 11)
  capture('settings', 8)
  capture('settings', 14)
  for (const side of [0, 1, 2]) {
    a.keySide = side
    if (side === 1) {
      a.go('keys')
      a.tap('color')
    }
    capture('keys', 12)
  }
  for (let page = 0; page < 4; page++) capture('moves', 0, page)
  a.mode = 'training'
  a.stage = 11
  await a.prepare()
  a.lab.position = 1
  a.lab.reset(a.game!)
  for (let j = 0; j < 10; j++) a.step(j === 0 ? B.Art : 0, B.Guard)
  capture('fight')
  a.boxes = true
  a.data = true
  capture('fight')
  await png(sheet, 'artifacts/access-' + l + '.png')
}
