import { mkdirSync } from 'node:fs'
import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { Arcade } from '../src/ui/game'
import { silent } from '../src/audio/mixer'
import { png, readPng } from './print'
import { draw } from '../src/ui/draw'
import { type Screen } from '../src/ui/model'
import { chapter, tournament } from '../src/ui/journeys'
import { Run, Bracket } from '../src/ui/progress'
import { B } from '../src/core/buttons'
mkdirSync('artifacts', { recursive: true })
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
const s = new Surface()
for (const lang of [0, 1]) {
  let count = 0
  const sheet = new Surface(968, 7 * 184)
  a.options.lang = lang
  async function capture(screen: Screen = a.screen, open = 0, page = 0) {
    if (a.screen !== screen) a.go(screen, open)
    else a.cursor = open
    a.page = page
    a.statusTime = 0
    a.age = 72
    a.clock = 247
    draw(s, a)
    const j = count++
    sheet.blit(s, (j % 3) * 324, Math.floor(j / 3) * 184)
  }
  a.save.unlocked = []
  a.choices = [0, 11]
  a.palettes = [0, 0]
  await a.bank.sprite(10)
  await capture('menu', 4)
  a.startSelect('arcade')
  await capture('select')
  a.run = new Run(0, 0)
  chapter(a)
  await a.bank.stage(a.stage)
  await capture()
  a.run.chapter = 2
  chapter(a)
  await a.bank.stage(a.stage)
  await capture()
  a.tap('ok')
  await capture()
  await capture('ending')
  await capture('cup')
  a.cup = new Bracket(8)
  a.mode = 'tournament'
  for (let j = 0; j < 8; j++) a.cup.enter(j, 0)
  a.cup.advance(1)
  tournament(a)
  await capture()
  a.choices = [0, 1]
  a.stage = 0
  a.mode = 'training'
  await a.prepare()
  a.lab.position = 1
  a.lab.reset(a.game!)
  a.data = true
  a.boxes = true
  for (let j = 0; j < 10; j++) a.step(j === 0 ? B.HP : 0)
  await capture()
  await capture('pause', 1)
  await capture('lab')
  a.startSelect('trials')
  a.choose(0)
  a.tap('ok')
  await a.bank.stage(a.stage)
  await capture()
  await a.prepare()
  for (let i = 0; i < 36; i++) a.step()
  await capture()
  a.trial.complete = true
  a.newFighters = [21]
  await capture('trialEnd')
  await capture('book', 0)
  a.entry = 17
  await capture('entry', 0, 0)
  await capture('entry', 0, 1)
  await capture('entry', 0, 7)
  await capture('entry', 0, 8)
  await capture('secrets', 3)
  a.save.unlocked = [20, 21, 22, 23, 24, 25]
  a.startSelect('cpu')
  a.choose(25)
  await a.bank.sprite(25)
  await capture('select', 25)
  await png(sheet, 'artifacts/modes-' + lang + '.png')
}
