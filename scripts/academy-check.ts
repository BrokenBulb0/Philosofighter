import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { Arcade } from '../src/ui/game'
import { silent } from '../src/audio/mixer'
import { png, readPng } from './print'
import { draw } from '../src/ui/draw'
import { classroom } from '../src/ui/academy'
import { mkdirSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
const s = new Surface()
a.options.lang = 1
a.save.lessons = 63
const reel = new Surface(960, 540)
async function shot(i: number, title: string) {
  a.age = 100
  draw(s, a)
  reel.blit(s, (i % 3) * 320, Math.floor(i / 3) * 180)
  await png(s, 'artifacts/academy-' + title + '.png', 3)
}
classroom(a)
await shot(0, 'menu')
for (const [idx, l, t] of [
  [1, 6, 72],
  [2, 6, 94],
  [3, 6, 233],
  [4, 10, 0],
  [5, 4, 71],
  [6, 12, 0],
  [7, 2, 4],
]) {
  a.academy.lesson = l
  await a.prepare()
  for (let j = 0; j < t; j++) a.step()
  await shot(idx, String(idx))
}
a.save.lessons = 65535
a.go('graduation')
await shot(8, 'graduation')
await png(reel, 'artifacts/academy-check.png')
