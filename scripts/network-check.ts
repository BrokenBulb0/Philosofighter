import { harness, flush } from '../tests/network-harness'
import { Arcade } from '../src/ui/game'
import { Online } from '../src/ui/network'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { readPng, png } from './print'
import { draw } from '../src/ui/draw'
import { silent } from '../src/audio/mixer'
import { B } from '../src/core/buttons'
import { mkdirSync } from 'node:fs'

mkdirSync('artifacts', { recursive: true })
const h = harness()
const bank = new Bank((path) => readPng('public/' + path))
const a = new Arcade(bank, silent),
  b = new Arcade(bank, silent)
await a.boot()
await b.boot()
await bank.fight(11, 0, 26)
const s = new Surface(),
  sheet = new Surface(968, 548)
let count = 0
function shot() {
  a.age = 60
  draw(s, a)
  sheet.blit(s, (count % 3) * 324, Math.floor(count / 3) * 184)
  count++
}
a.options.lang = 1
for (const g of [a, b]) {
  g.online = new Online(g, h.dial, h.now)
  g.online.menu()
}
a.online.address = ''
shot()
a.online.address = b.online.address = 'wss://example.test/arena'
shot()
a.tap('ok')
a.choose(11)
a.tap('ok')
await flush()
shot()
b.online.invitation = true
b.online.code = a.online.link.code
b.tap('ok', 1)
b.choose(0)
b.tap('ok')
await flush()
await flush()
for (let i = 0; i < 4000 && a.online.link.state === 'playing'; i++) {
  a.step(i % 42 === 0 ? B.HP : B.Right)
  b.step()
  h.skip()
  await flush()
  if (i === 124) {
    shot()
    a.tap('back')
    shot()
    a.tap('back')
  }
  if (i === 181) {
    b.online.link.focus(false)
    await flush()
    shot()
    b.online.link.focus(true)
    await flush()
    await flush()
  }
}
shot()
a.tap('ok')
await flush()
shot()
b.online.link.leave()
await flush()
shot()
await png(sheet, 'artifacts/network.png')
