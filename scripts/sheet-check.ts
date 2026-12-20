import { readPng } from './print'
import { clips, CELL, HEIGHT, AX, AY } from '../src/art/atlas'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { paint } from './figures'
import { schools } from '../src/content/roster'
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
const stats: Record<string, number> = {},
  empty: string[] = [],
  border: string[] = []
let seen = 0,
  unique = 0
const poses = new Map<string, Set<string>>()
const decoded = new Surface(CELL, HEIGHT)
const bank = new Bank((p) => readPng('public/' + p))
for (const c of schools) {
  await bank.sprite(c.id)
  const uniqueFrames = new Set<string>()
  for (const [pose, clip] of Object.entries(clips)) {
    const edge = [0, 0, 0, 0]
    for (let f = 0; f < clip.count; f++) {
      const name = c.id + ' ' + pose + ' ' + f
      decoded.clear()
      bank.draw(decoded, c.id, pose, f, AX, AY)
      const original = paint(c.id, pose, f)
      if (!Buffer.from(decoded.data.buffer).equals(Buffer.from(original.data.buffer)))
        throw Error('Packing altered ' + name)
      let solid = 0
      const pixels = decoded.data
      for (let y = 0; y < HEIGHT; y++) {
        const line = pixels.subarray(y * CELL, (y + 1) * CELL)
        for (let x = 0; x < CELL; x++) {
          if (!line[x]) continue
          solid++
          if (!x) edge[0]++
          if (!y) edge[1]++
          if (x === CELL - 1) edge[2]++
          if (y === HEIGHT - 1) edge[3]++
        }
      }
      if (!solid) empty.push(name)
      seen++
      const digest = createHash('sha256').update(Buffer.from(pixels.buffer)).digest('hex')
      uniqueFrames.add(digest)
      if (!poses.has(pose)) poses.set(pose, new Set())
      poses.get(pose)!.add(digest)
    }
    if (edge.some(Boolean)) border.push([c.id, pose, ...edge].join(','))
  }
  stats[c.full] = uniqueFrames.size
  unique += uniqueFrames.size
}
writeFileSync(
  'artifacts/sheet-audit.json',
  JSON.stringify(
    {
      seen,
      unique,
      stats,
      border,
      empty,
      poses: Object.fromEntries([...poses].map(([id, set]) => [id, set.size])),
    },
    null,
    2,
  ),
)
console.log({ seen, unique, empty: empty.length, edges: border.length })
if (empty.length || border.length) process.exitCode = 1
