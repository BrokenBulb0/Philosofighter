import { paint } from './figures'
import { clips, CELL, HEIGHT } from '../src/art/atlas'
import { schools } from '../src/content/roster'
const ids = process.argv.slice(2).map(Number)
const list = ids.length ? ids : schools.map((c) => c.id)
let bad = 0,
  all = 0
for (const id of list)
  for (const [name, c] of Object.entries(clips))
    for (let i = 0; i < c.count; i++) {
      const { data } = paint(id, name, i)
      const edge = []
      if (data.subarray(0, CELL).some(Boolean)) edge.push('top')
      if (data.subarray((HEIGHT - 1) * CELL).some(Boolean)) edge.push('bottom')
      for (let j = 0; j < HEIGHT; j++) {
        if (data[j * CELL]) edge.push('left')
        if (data[(j + 1) * CELL - 1]) edge.push('right')
      }
      if (edge.length) {
        if (++bad <= 35) console.error(id, name, i, [...new Set(edge)].join(' '))
      }
      all++
    }
console.log({ all, bad })
if (bad) process.exitCode = 1
