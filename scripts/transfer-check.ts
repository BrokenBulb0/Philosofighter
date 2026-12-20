import { mkdirSync } from 'node:fs'
import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { silent } from '../src/audio/mixer'
import { Arcade } from '../src/ui/game'
import { fresh } from '../src/ui/options'
import { password } from '../src/ui/password'
import { draw } from '../src/ui/draw'
import { png, readPng } from './print'

mkdirSync('artifacts/transfer', { recursive: true })
const s = new Surface()
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
const before = { ...fresh(), wins: 8, survival: 2, lessons: 15, trials: [1, 2], crowns: [6], unlocked: [25] }
const added = {
  ...fresh(),
  wins: 7,
  survival: 7,
  lessons: 65535,
  trials: [8, 11, 12],
  known: [5, 8, 14, 16, 19],
  crowns: [1, 11],
}
for (const lang of [0, 1]) {
  a.options.lang = lang
  a.save = structuredClone(before)
  const picture = async (name: string) => {
    a.age = 54
    a.clock = 126
    draw(s, a)
    await png(s, 'artifacts/transfer/' + lang + '-' + name + '.png', 3)
  }
  a.go('settings', 16)
  await picture('menu')
  a.tap('ok')
  await picture('password')
  a.transfer!.enter(password(added))
  await picture('preview')
  a.tap('back')
  a.transfer!.enter('wrong code')
  await picture('error')
}
