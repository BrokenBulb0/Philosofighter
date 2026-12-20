import type { Brush } from '../figures'
import { add } from '../choreo'
import { wave, pattern, stamp, phase, beadline, plume } from './weave'
const lantern = pattern(`
.....0V0.....
....0VRV0....
...0QRRRQ0...
..0UVVVVVU0..
.0PPQQQQQQP0.
.0Q0UVEVU0Q0.
.0R0VESEV0R0.
.0R0VESEV0R0.
.0Q0UVVVU0Q0.
.0Q0000000Q0.
.0RRUVVVURR0.
..0PPQQQPP0..`)
const watch = pattern(`
....UVU....
...0URU0...
..UVVVVVU..
.UVNN0NNVU.
.VNNN0NNNV.
UVNNN000NVU
.VNNNNNNNV.
.UVNNNNNVU.
..UVVVVVU..
...0UUU0...`)
const book = pattern(`
..00000000..
.0QVQQQQQV0.
.0RQPPPPPR0.
.0RQVVVUQR0.
.0RQPPPPQR0.
.0RQPPPPQR0.
.0RQQQQQQR0.
.0QLMNNNNQ0.
.0PPPQ7QQP0.
.....07.....`)
const cup = pattern(
  `
.CCCCCCCCC.
.788888877.
.077778860.
..0678760..
...06760...
....070....
....080....
....070....
..0788870..`,
  5,
  8,
)
const scroll = pattern(
  `
..0000000000..
.0NNNNNNNNNM0.
.0MMLMLMMMLL0.
0MLNNNNNNNML0.
0MLMLLLLNNML0.
0MLNNNNNNNML0.
0MLMLLLNNNML0.
0MLNNNNNNNML0.
0LMMLLMMMLL0..
.0NNNNNNNNL0..
..000000000...`,
  6,
  6,
)
export function accessories(b: Brush, front: boolean) {
  const { id, i, pose, f } = b
  if (f.fall) return
  const h = f.hip,
    p = f.fist,
    off = f.rearFist,
    w = wave(b)
  const idle = pose === 'idle',
    rest = idle || pose === 'intro' || pose === 'win' || pose === 'taunt'
  const o = f.chest,
    active =
      rest ||
      pose === 'invoke' ||
      pose === 'cast' ||
      pose === 'summon' ||
      [
        ['art2'],
        ['art1', 'art2'],
        ['art1', 'art4'],
        ['art2', 'art4'],
        ['art1', 'art2'],
        ['art1', 'art4'],
        ['art3'],
        ['art1', 'art2'],
        ['art3'],
        ['art1'],
        ['art3'],
        [],
        ['art4'],
        [],
        ['art3'],
        ['art3'],
        [],
        [],
        ['art4'],
        [],
        ['art2'],
        ['art1', 'art4'],
        ['art1'],
        [],
        ['art1'],
        [],
      ][id].includes(pose)
  if (!front) {
    if (id === 24) plume(b, add(o, -3, 13), add(o, -17 - f.wind * 0.5, 21 + f.cloak), 4, 20, true)
    if (id === 8 || id === 18) {
      const bag = add(h, -10, -1)
      b.rel(bag, 24, -6, 4, 4, 5, 5, -7, -6, -6)
      b.rel(bag, 26, -5, 2, 3, 4, 4, -6, -5, -5)
      b.bar(add(bag, -5, 0), add(bag, 4, 1), 25)
      b.mark(add(bag, -1, 0), 31)
      if (id === 8)
        for (let j = 0; j < 3; j++) plume(b, add(bag, -2, 4), add(bag, -8 + j * 4, 12 + w * 2 + j * 2), 2, 1)
    }
    if (id === 25) {
      for (let j = 0; j < 7; j++) {
        const a = phase(b) + (Math.PI * j * 2) / 7
        const center = add(o, Math.cos(a) * 24, Math.sin(a) * 18)
        b.rel(center, 5, -3, 0, 0, 7, 3, 0, 0, -4)
        b.rel(center, 7, -2, 1, 0, 5, 1, 0, 0, -3)
        b.mark(center, 13)
      }
    }
    return
  }
  if (id === 0 && pose === 'invoke') {
    stamp(b, add(p, 0, 2), cup)
    if (i === 5 || i === 6) b.bar(add(p, -5, 10), add(p, -7, 8), 8)
  }
  if (id === 1) {
    if (f.glow && !['hit', 'down', 'lowhit'].includes(pose)) {
      const u = add(p, 1, 11 + w)
      b.rel(u, 5, -5, 0, 0, 7, 5, 0, 0, -6)
      b.rel(u, 7, -4, 0, 0, 6, 4, 0, 0, -5)
      b.rel(u, 8, -4, 0, 0, 6, 0, -4)
      b.bar(add(u, -2, 0), add(u, 0, 4), 14)
    }
    if (rest) stamp(b, add(off, -4, 0), scroll)
  }
  if (id === 10) {
    if (pose === 'win' || pose === 'invoke' || pose === 'taunt' || pose === 'art3')
      stamp(b, add(off, -1, 3), scroll)
    if (h[1] > 13) {
      const pocket = add(h, -6, -3)
      b.rel(pocket, 1, -3, 0, 3, 0, 3, -5, -2, -5)
      b.rel(pocket, 2, -2, -1, 2, -1, 2, -4, -2, -4)
      b.bar(add(pocket, -1, -2), add(pocket, 1, -1), 7)
    }
  }
  if (id === 2 && active) {
    const at = add(p, 3, 4)
    b.bar(add(at, -8, -w), add(at, 8, w), 31)
    for (const d of [-1, 1]) {
      const s = add(at, d * 7, d * w)
      b.bar(s, add(s, -3, -6), 30)
      b.bar(s, add(s, 3, -6), 30)
      b.rel(s, 31, -4, -6, 4, -6, 1, -8, -2, -8)
    }
  }
  if (id === 3) {
    const hand = active ? p : off
    const lamp = add(hand, w * 2, -10)
    lamp[1] = Math.max(6, lamp[1])
    b.bar(hand, add(lamp, 0, 5), 30)
    stamp(b, lamp, lantern)
    b.mark(add(lamp, Math.round(w), 2), 14)
    if (active) b.mark(add(lamp, 7, 2 + w * 4), 31)
  }
  if (id === 4 && active) {
    const q = add(off, -3, 1)
    b.bar(q, add(q, -10, 15), 20)
    plume(b, add(q, -3, 4), add(q, -10, 16 + w), 3, 20)
    b.bar(q, add(q, 4, -5), 31)
  }
  if (id === 5 && active) {
    const q = add(p, 2, 8)
    b.bar(p, q, 24)
    b.dot(q, 6, 6, 24)
    b.dot(q, 5, 5, 30)
    b.dot(q, 4, 4, 6)
    b.dot(q, 3, 3, 7)
    b.bar(add(q, -2, 0), add(q, 0, 3), 14)
    b.mark(add(q, 2, 1), 13)
  }
  if (id === 6 && rest) {
    const q = add(p, 1, 6)
    b.rel(q, 20, -5, 1, 5, 1, 3, -4, -3, -4)
    b.rel(q, 23, -4, 1, 4, 1, 2, -3, -2, -3)
    b.dot(add(q, 4, -1), 2, 2, 22, false)
    b.bar(add(q, -3, 1), add(q, 3, 1), 25)
    b.mark(add(q, 1 + w, 4 + (i % 3)), 22)
  }
  if (id === 7) {
    if (
      (idle && i >= 4 && i <= 8) ||
      pose === 'taunt' ||
      pose === 'win' ||
      pose === 'invoke' ||
      pose === 'art2'
    ) {
      const q = add(p, 2, 1)
      beadline(b, add(h, 3, 1), q, 11, 24, 5)
      stamp(b, q, watch)
    } else if (h[1] > 13) {
      b.dot(add(h, 5, -3), 3, 3, 30)
      b.mark(add(h, 6, -2), 31)
    }
  }
  if (id === 8 || id === 18) {
    b.bar(add(o, 6, 0), add(h, -7, 2), 24)
    b.bar(add(o, 7, 0), add(h, -6, 2), 26)
  }
  if (id === 8 && active) {
    const stem = add(p, 2, 2)
    b.bar(stem, add(stem, 1, 10), 6)
    for (const d of [-1, 1]) plume(b, add(stem, 1, 2), add(stem, d * 6, 8 + w), 2, 1, true)
  }
  if (([9, 16, 18, 23].includes(id) && rest) || (id === 11 && pose === 'taunt')) stamp(b, add(off, -3, 1), book)
  if (id === 12) {
    const end = add(off, 6 * w, -13)
    end[1] = Math.max(5, end[1])
    beadline(b, off, end, 7, 24)
    b.dot(end, 2, 4, 30)
    b.mark(add(end, 0, 1), 31)
    if (pose === 'win') {
      const dog: [number, number] = [24, 5]
      b.dot(dog, 7, 4, 26)
      b.dot(add(dog, -2, 5), 5, 5, 23)
      b.dot(add(dog, -5, 5), 2, 4, 25)
      b.dot(add(dog, 2, 4), 3, 3, 23)
      b.mark(add(dog, 0, 6), 0)
      b.mark(add(dog, 5, 5), 0)
      for (const j of [-4, 3]) b.dot(add(dog, j, -3), 2, 1, 22)
      b.dot(add(dog, -8, 4 + w * 2), 2, 2, 23)
      b.bar(add(dog, -4, 1), add(dog, 3, 1), 7)
    }
  }
  if (id === 13 && rest) {
    const q = add(off, -1, -1),
      end = add(q, -6, -q[1] + 2)
    b.bar(q, end, 25)
    b.bar(add(q, 1, 0), add(end, 1, 0), 27)
    b.dot(q, 2, 2, 31)
  }
  if (id === 14 && active) {
    for (let j = 0; j < 6; j++) {
      b.bar(add(off, j - 5, 1), add(off, j * 2 - 9, 10 - j + w), j % 2 ? 26 : 27)
    }
    b.bar(add(off, -5, 2), add(off, 0, 2), 7)
  }
  if (id === 15) {
    const g = add(h, -7, 0)
    b.dot(g, 4, 4, 25)
    b.dot(add(g, 0, 1), 3, 2, 27)
    b.dot(add(g, 1, 4), 2, 2, 26)
    b.mark(add(g, 2, 5), 31)
    if (active) {
      const q = add(p, 2, 10 + 2 * w)
      b.dot(q, 6, 6, 8)
      b.dot(q, 5, 5, 1)
      b.rel(q, 8, -3, -1, 0, 3, 4, 2, 2, -3, -1, -4)
      b.dot(add(q, -1, 1), 2, 2, 1)
      b.mark(add(q, 1, -1), 1)
      b.mark(add(q, -1, 1), 14)
    }
  }
  if (id === 17) {
    for (let j = 0; j < 3; j++) b.bar(add(off, -3, -1 - j), add(off, 1, -1 - j), j === 2 ? 21 : 23)
    if (pose === 'win' || pose === 'invoke') beadline(b, p, add(p, -5, -10), 5, 20, 1)
  }
  if (id === 19) {
    const reel = add(h, -6, 1)
    b.dot(reel, 6, 6, 20)
    b.dot(reel, 5, 5, 21)
    b.dot(reel, 4, 4, 22)
    for (let j = 0; j < 5; j++)
      b.dot(add(reel, 3 * Math.cos(j * 1.26 + phase(b)), 3 * Math.sin(j * 1.26 + phase(b))), 1, 1, 20)
    b.mark(reel, 23)
  }
  if (id === 20) {
    for (const d of [-1, 1]) {
      b.bar(add(o, d * 6, 0), add(h, d * 4, 2), 24)
      b.mark(add(h, d * 4, 3), 31)
    }
    if (rest) stamp(b, add(off, -1, 2), scroll)
  }
  if (id === 21 && active) {
    const q = add(off, -6, 0)
    b.dot(add(q, 0, 3), 6, 6, 27, false)
    for (let j = -1; j < 2; j++) b.bar(add(q, j * 3, 0), add(q, j * 4, 9), 31)
    b.bar(add(q, -6, 8), add(q, 6, 8), 26)
    for (let j = 0; j < 4; j++) for (let k = 0; k <= j; k++) b.mark(add(p, k * 3 - j * 1.5, 15 - 3 * j + w), 13)
  }
  if (id === 22 && active) {
    for (let j = 0; j < 3; j++) {
      const point = add(p, j * 3 - 2, 5)
      b.rel(point, 7, -2, 0, 1, 6 + wave(b, j) * 3, 2, 0)
      b.mark(add(point, 0, 1), 8)
    }
  }
  if (id === 24 && active) {
    const letter = add(p, 3, 2)
    b.rel(letter, 22, -6, 3, 6, 3, 6, -4, -6, -4)
    b.rel(letter, 23, -6, 3, 6, 3, 0, -1)
    b.dot(letter, 1, 1, 7)
  }
  if (id === 25) {
    const core = add(o, 1, -6)
    b.dot(core, 6, 6, 0)
    b.dot(core, 6, 6, 6, false)
    b.dot(core, 5, 1, 13)
    b.dot(core, 1, 1, 14)
  }
}
