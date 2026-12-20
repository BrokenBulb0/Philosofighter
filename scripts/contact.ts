import { paint } from './figures'
import { schools } from '../src/content/roster'
import { Surface } from '../src/art/pixels'
import { png } from './print'
import { mkdirSync } from 'node:fs'
import { clips, AY, AX } from '../src/art/atlas'
mkdirSync('artifacts', { recursive: true })
const ids = process.argv.slice(2).map(Number)
const list = ids.length ? ids : schools.map((s) => s.id)
const poses = ['idle', 'walk', 'crouch', 'hp', 'hk', 'chp', 'jmp', 'cast', 'win']
const sheet = new Surface(117 * poses.length, 108 * list.length)
sheet.clear('#39284e')
list.forEach((id, j) => {
  poses.forEach((pose, k) => {
    const i = clips[pose].impact >= 0 ? clips[pose].impact : clips[pose].count - 1
    const x = k * 117 + 53,
      y = j * 108 + 95
    sheet.rect(x - 53, y + 1, 117, 1, '#986580')
    sheet.ellipse(x, y - 1, 22, 3, '#1c1431')
    sheet.blit(paint(id, pose, i), x - AX, y - AY)
  })
})
await png(sheet, 'artifacts/contact.png', list.length > 6 ? 1 : 2)
