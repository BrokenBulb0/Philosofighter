import sharp from 'sharp'
import { existsSync, mkdirSync } from 'node:fs'
import { Surface, texture } from '../src/art/pixels'
import { png } from './print'
mkdirSync('public/art', { recursive: true })
await sharp('art/original/eclipse.png')
  .resize(320, 180, { kernel: 'nearest' })
  .png({ palette: true, colours: 42, dither: 0 })
  .toFile('public/art/eclipse.png')
const order = [
  [0, 1, 10, 11],
  [2, 3, 4, 5],
  [6, 7, 8, 9],
  [12, 13, 14, 15],
  [16, 17, 18, 19],
  [20, 21, 22, 23],
  [24],
]
const atlas = new Surface(5 * 48, 5 * 48)
for (const [i, ids] of order.entries()) {
  const path = 'art/original/codex' + i + '.png'
  if (!existsSync(path)) throw Error('Missing portrait source ' + path)
  const w = ids.length === 1 ? 48 : 96
  const px = await sharp(path).resize(w, w, { kernel: 'nearest' }).ensureAlpha().raw().toBuffer()
  const square = texture(w, w, px)
  for (const [tile, n] of ids.entries())
    atlas.blit(square, (n % 5) * 48, Math.floor(n / 5) * 48, (tile % 2) * 48, (tile >> 1) * 48, 48, 48)
}
await png(atlas, 'public/art/portraits.png')
