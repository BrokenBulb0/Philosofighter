import { packCoordinates } from './coordinates'
import { paint, palette } from './figures'
import { fabrics } from './costumes'
import { ink } from '../src/art/pixels'
import { Surface } from '../src/art/pixels'
import { COLS, ROWS, CELL, HEIGHT, AX, AY, clips, frames, tile } from '../src/art/atlas'
import { schools } from '../src/content/roster'
import { png } from './print'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const path = 'public/art/spirits'
const grids = 'release/sheets'
for (const dir of [path, grids, 'src/assets']) mkdirSync(dir, { recursive: true })
const palettes: Record<number, number[]> = {}
const regions: number[][][] = []
const atlasWidth = 1024
let total = 0
type Part = { sprite: Surface; rect: number[] }
function crop(sprite: Surface) {
  let left = CELL,
    right = 0,
    top = HEIGHT,
    bottom = 0
  for (let i = 0; i < sprite.data.length; i++)
    if (sprite.data[i]) {
      const x = i % CELL,
        y = (i / CELL) | 0
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      if (y > bottom) bottom = y
    }
  if (!left || left === CELL || !top || right === CELL - 1 || bottom === HEIGHT - 1)
    throw Error('Empty or unpadded sprite')
  return [0, 0, right - left + 1, bottom - top + 1, AX - left, AY - top]
}
// Place the tallest remaining frame first. Identical frames share a texture
// rectangle, even though their timing and clip positions remain independent.
function pack(parts: Part[]) {
  parts.sort((a, b) => b.rect[3] - a.rect[3] || b.rect[2] - a.rect[2])
  const rows: { y: number; x: number; h: number }[] = []
  let height = 0
  for (const { rect: r } of parts) {
    let row = rows.find((row) => row.x + r[2] <= atlasWidth)
    if (!row) {
      row = { y: height, x: 0, h: r[3] }
      height += row.h
      rows.push(row)
    }
    r[0] = row.x
    r[1] = row.y
    row.x += r[2]
  }
  const destination = new Surface(atlasWidth, height)
  for (const {
    sprite,
    rect: [x, y, w, h, ax, ay],
  } of parts)
    destination.blit(sprite, x, y, AX - ax, AY - ay, w, h)
  return destination
}
for (const s of schools) {
  const grid = new Surface(COLS * CELL, ROWS * HEIGHT)
  const used = new Map<string, Part>()
  palettes[s.id] = palette(s.id)
  const rects = (regions[s.id] = [] as number[][])
  for (const [name, clip] of Object.entries(clips))
    for (let i = 0; i < clip.count; i++) {
      const { x, y } = tile(name, i)
      const sprite = paint(s.id, name, i)
      const digest = createHash('sha256').update(Buffer.from(sprite.data.buffer)).digest('hex')
      let part = used.get(digest)
      if (!part) {
        try {
          used.set(digest, (part = { sprite, rect: crop(sprite) }))
        } catch (e) {
          throw new Error('Check sprite padding at ' + [s.id, name, i].join('/'), { cause: e })
        }
      }
      rects.push(part.rect)
      grid.blit(sprite, x, y)
    }
  const packed = pack([...used.values()])
  total += packed.data.byteLength
  await png(packed, path + '/' + s.id + '.png')
  await png(grid, grids + '/' + s.id + '.png')
}
// Swaps touch the two fabric ramps only. Faces, hands, hair and props keep their natural colors.
const choices = [
  ['jade', 'sun'],
  ['wine', 'fire'],
  ['blue', 'white'],
  ['leaf', 'rust'],
  ['red', 'bone'],
  ['indigo', 'ice'],
  ['teal', 'pink'],
  ['white', 'violet'],
] as const
const dyes = schools.map((s) => {
  const from = palettes[s.id].slice(1, 9)
  const out = [from]
  for (let j = 0; j < choices.length && out.length < 4; j++) {
    const pair = choices[(s.id * 5 + j) % choices.length]
    const to = pair.flatMap((k) => fabrics[k].split(' ').map(ink))
    if (to[2] !== from[2] && to[6] !== from[6]) out.push(to)
  }
  return out
})
writeFileSync('src/assets/dyes.json', JSON.stringify(dyes) + '\n')
const atlas = {
  frames,
  dyes,
  fields: ['x', 'y', 'width', 'height', 'anchorX', 'anchorY'],
  clips,
  palettes,
  regions,
}
writeFileSync(path + '/atlas.json', JSON.stringify(atlas) + '\n')
writeFileSync(
  grids + '/grid.json',
  JSON.stringify(
    { frames, cols: COLS, width: CELL, height: HEIGHT, anchor: [AX, AY], clips, palettes },
    null,
    2,
  ) + '\n',
)
writeFileSync('src/assets/regions.json', JSON.stringify(packCoordinates(regions)) + '\n')
console.log(
  schools.length +
    ' spirits x ' +
    frames +
    ' discrete frames, ' +
    (total / 1048576).toFixed(1) +
    ' MiB total packed RGBA',
)
