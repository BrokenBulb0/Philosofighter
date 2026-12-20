import { paint } from './figures'
import { Surface } from '../src/art/pixels'
import { png } from './print'
import { mkdirSync } from 'node:fs'
import { clips, AX, AY } from '../src/art/atlas'
import { school, schools } from '../src/content/roster'
import { tiny } from '../src/art/font'
const out = 'artifacts/' + (process.argv[2] || 'atelier')
mkdirSync(out, { recursive: true })
const subset = process.argv.slice(3).map(Number)
const ids = subset.length ? subset : schools.map((s) => s.id).sort((a, b) => a - b)
const cols = Math.min(ids.length, 5),
  rows = Math.ceil(ids.length / cols)
const gallery = new Surface(cols * 92, rows * 99)
gallery.clear('#120d26')
for (const [j, id] of ids.entries()) {
  const x = (j % cols) * 92 + 44,
    y = Math.floor(j / cols) * 99 + 82
  gallery.rect(x - 43, y - 81, 90, 97, '#33254d')
  gallery.ellipse(x, y, 27, 3, '#17112b')
  gallery.blit(paint(id, 'idle', 1), x - AX, y - AY)
  tiny(gallery, school(id).vessel[0], x, y + 6, school(id).tint, 'center')
}
await png(gallery, out + '/roster.png', ids.length > 8 ? 3 : 4)
if (subset.length) {
  const poses = ['idle', 'walk', 'guard', 'crouch', 'hp', 'hk', 'summon', 'win']
  const sheet = new Surface(102 * poses.length, 104 * ids.length)
  sheet.clear('#312545')
  for (const [j, id] of ids.entries())
    for (const [k, pose] of poses.entries()) {
      const key = clips[pose].impact >= 0 ? clips[pose].impact : clips[pose].count - 1
      const x = k * 102 + 47,
        y = j * 104 + 92
      sheet.ellipse(x, y, 26, 3, '#171125')
      sheet.blit(paint(id, pose, key), x - AX, y - AY)
    }
  await png(sheet, out + '/poses.png', 2)
}
