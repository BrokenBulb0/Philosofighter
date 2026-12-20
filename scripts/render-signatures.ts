import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { background } from '../src/art/arena'
import { stages } from '../src/content/stages'
import { readPng } from './print'
import { step } from '../src/core/engine'
import { CombatView, defaults } from '../src/art/combat'
import { match } from '../src/core/state'
import { B } from '../src/core/buttons'
const s = new Surface(),
  bank = new Bank((path) => readPng('public/' + path))
const rows: string[] = []
const save = () => rows.push(createHash('sha256').update(new Uint8Array(s.data.buffer)).digest('hex'))
await bank.basics()
for (const { id } of stages) {
  const a = id % 26,
    b = (a + 7) % 26
  await bank.fight(a, b, id)
  for (const [j, cam] of [0, 1, 9, 31, 32, 33, 47, 62, 63, 64].entries()) {
    background(s, bank, id, j * 17, cam, [3, 0, -3][j % 3], j % 2 === 1, j % 3)
    save()
  }
  const g = match({ immediate: true, lesson: true, ids: [a, b], stage: id, palette: [a % 4, (a + 1) % 4] })
  const view = new CombatView(bank)
  for (let n = 0; n < 109; n++) {
    step(g, n === 0 ? B.Ult : 0, n === 59 ? B.Art : 0)
    view.sync(g)
    if (n % 9 === 0) {
      view.render(s, g, { ...defaults, boxes: n % 4 === 1, contrast: n % 3 === 0 && n % 2 === 1, lang: id % 2 })
      save()
    }
  }
}
mkdirSync('artifacts/profiles', { recursive: true })
const filename = process.argv[2] || 'images'
writeFileSync('artifacts/profiles/' + filename + '.txt', rows.join('\n') + '\n')
console.log(filename, rows.length, 'image signatures')
