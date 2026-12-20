import { Surface } from '../src/art/pixels'
import { stages } from '../src/content/stages'
import { png, readPng } from './print'

const w = 176,
  h = 96,
  cols = 6
const atlas = new Surface(cols * w, Math.ceil(stages.length / cols) * h)
const field = new Surface()
for (const { id } of stages) {
  field.clear('#0c081d')
  for (const layer of [0, 1, 2])
    field.blit(await readPng('public/art/stages/' + id + '-' + layer + '.png'), -32, 0)
  atlas.scaled(field, (id % cols) * w, Math.floor(id / cols) * h, w, h, 0, 5, 320, 175)
}
await png(atlas, 'public/art/panoramas.png')
