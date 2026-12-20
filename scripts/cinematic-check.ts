import { mkdirSync } from 'node:fs'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { CombatView, defaults } from '../src/art/combat'
import { png, readPng } from './print'
import { match, U } from '../src/core/state'
import { step } from '../src/core/engine'
import { B } from '../src/core/buttons'
import { clips } from '../src/art/atlas'
import { Arcade } from '../src/ui/game'
import { silent } from '../src/audio/mixer'
import { draw } from '../src/ui/draw'

mkdirSync('artifacts', { recursive: true })
const bank = new Bank((p) => readPng('public/' + p)),
  sheet = new Surface(968, 1100),
  poses = new Surface(9 * 111, 6 * 98),
  s = new Surface()
await bank.basics()
poses.clear('#37274c')
for (const [j, id] of [0, 1, 10, 11, 12, 25].entries()) {
  const foe = id === 25 ? 0 : 25
  await bank.fight(id, foe, id)
  const g = match({ ids: [id, foe], stage: id, immediate: true }),
    view = new CombatView(bank)
  g.players[0].logos = 100
  g.players[0].x = 153 * U
  g.players[1].x = 224 * U
  for (let n = 0; n < 96; n++) {
    step(g, n ? 0 : B.Ult)
    view.sync(g)
    const i = [11, 47, 87].indexOf(n)
    if (i >= 0) {
      view.render(s, g, defaults)
      sheet.blit(s, i * 324, j * 184)
    }
  }
  for (let n = 0; n < clips.invoke.count; n++) bank.draw(poses, id, 'invoke', n, n * 111 + 54, j * 98 + 91)
}
await png(sheet, 'artifacts/cinema.png')
await png(poses, 'artifacts/gestures.png')
const training = new Surface(968, 364)
const app = new Arcade(bank, silent)
app.options.lang = 1
app.mode = 'training'
app.choices = [0, 1]
await app.prepare()
app.lab.setDrill(app.game!, 3, true)
app.boxes = app.data = false
app.go('lab', 8)
app.age = 9
draw(s, app)
training.blit(s, 0, 0)
app.go('fight')
let n = 1
for (let i = 0; i < 80 && n < 6; i++) {
  app.step()
  if (i === 0 || app.game!.events.some((e) => e.amount > 0)) {
    draw(s, app)
    training.blit(s, (n % 3) * 324, Math.floor(n / 3) * 184)
    n++
  }
}
await png(training, 'artifacts/lessons.png')
