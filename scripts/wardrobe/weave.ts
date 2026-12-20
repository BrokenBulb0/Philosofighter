import type { Brush } from '../figures'
import { add, mixPt, type Point } from '../choreo'
import { clips } from '../../src/art/atlas'

/** Local character coordinates. Fabric, accent, skin and hair each get one ramp.
 * Patterns are drawn at native resolution. The transparent cells leave the
 * joint underneath visible. One anchor moves the entire pattern with a limb. */
export type Pattern = ReturnType<typeof pattern>
export function pattern(grid: string, x?: number, y?: number) {
  const rows = grid.trim().split(/\s+/)
  const w = Math.max(...rows.map((row) => row.length))
  const ox = x ?? Math.floor(w / 2),
    oy = y ?? Math.floor(rows.length / 2)
  const dots: [number, number, number][] = []
  for (let v = 0; v < rows.length; v++)
    for (let u = 0; u < rows[v].length; u++) {
      const key = rows[v][u]
      if (key === '.') continue
      if (!/^[0-9A-V]$/.test(key)) throw Error('Unknown palette symbol ' + key)
      dots.push([u - ox, oy - v, parseInt(key, 32)])
    }
  return dots
}
export function stamp(b: Brush, origin: Point, dots: Pattern, back = false, flip = false) {
  for (const [x, y, n] of dots) b.mark(add(origin, flip ? -x : x, y), back ? shade[n] : n)
}
const shade = [
  0, 1, 1, 2, 3, 5, 5, 6, 7, 9, 9, 10, 11, 13, 12, 15, 16, 16, 17, 18, 20, 20, 21, 22, 24, 24, 25, 26, 28, 29,
  30, 31,
]
export const action = (b: Brush) =>
  ['invoke', 'channel', 'cast', 'summon', 'ultimate', 'super', 'win', 'intro', 'taunt'].includes(b.pose)
export const phase = (b: Brush) => (Math.PI * 2 * b.i) / clips[b.pose].count
export const wave = (b: Brush, offset = 0) => Math.sin(phase(b) + offset)
export const cap = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
export function gem(b: Brush, center: Point, r: number, metal = 9, core = 13) {
  b.rel(center, 0, -r, 0, 0, r, r, 0, 0, -r)
  b.rel(center, metal + 1, 1 - r, 0, 0, r - 1, r - 1, 0, 0, 1 - r)
  b.bar(add(center, 2 - r, 1), add(center, 0, r - 1), metal + 3)
  b.rel(center, core, 2 - r, 0, 0, r - 2, r - 2, 0, 0, 2 - r)
  b.mark(add(center, 0, r > 3 ? 1 : 0), 14)
}
// One curved strip between two anchors. The shadow is broader on the underside.
export function streamer(b: Brush, from: Point, end: Point, thick: number, n: number, bend = 0) {
  const mid = add(mixPt(from, end, 0.48), 0, bend)
  const kink = add(mixPt(from, end, 0.8), 0, -bend * 0.6)
  const a = add(mid, 0, -thick),
    z = add(kink, 0, -thick * 0.68)
  b.poly(0, from, mid, kink, end, add(z, 0, -2), add(a, 0, -1), add(from, 0, -thick - 2))
  b.poly(n, add(from, 0, -1), add(mid, 0, -1), add(kink, 0, -1), end, z, a, add(from, 0, -thick))
  b.poly(
    n + 1,
    add(from, 0, -1),
    add(mid, 0, -1),
    add(kink, 0, -1),
    end,
    add(z, 0, 1),
    add(a, 0, 2),
    add(from, 0, -thick + 1),
  )
  b.bar(add(from, 0, -1), add(mid, 0, -1), n + 3)
  b.bar(add(mid, 0, -1), add(kink, 0, -1), n + 2)
  b.bar(add(kink, 0, -1), end, n + 3)
}
export function beadline(b: Brush, from: Point, to: Point, beads: number, ramp: number, dip = 0) {
  const at = (k: number) => add(mixPt(from, to, k), 0, -4 * k * (1 - k) * dip)
  for (let j = 0; j < beads; j++) b.bar(at(j / beads), at((j + 1) / beads), ramp)
  for (let j = 0; j <= beads; j++) b.mark(at(j / beads), j % 2 ? ramp + 2 : ramp + 3)
}
export function plume(b: Brush, root: Point, end: Point, r: number, ramp: number, light = false) {
  const mid = mixPt(root, end, 0.42)
  const ax = end[0] - root[0],
    ay = end[1] - root[1],
    d = Math.hypot(ax, ay) || 1
  const offset = (p: Point, v: number) => add(p, (-ay / d) * v, (ax / d) * v)
  const low = offset(mid, -r),
    high = offset(mid, r)
  b.poly(0, offset(root, -r * 0.52), offset(low, -1), end, offset(high, 1), offset(root, r * 0.6))
  b.poly(ramp, offset(root, -r * 0.45), low, mixPt(end, mid, 0.08), high, offset(root, r * 0.5))
  b.poly(ramp + 1, root, low, mixPt(end, mid, 0.13), offset(mid, r * 0.53))
  b.poly(ramp + 2, root, offset(low, 1), mixPt(end, mid, 0.2), mid)
  b.bar(offset(root, -1), offset(mid, -1), ramp + 3)
  b.bar(offset(mid, -1), mixPt(end, mid, 0.18), ramp + 2)
  if (light) b.mark(offset(mid, -1), 14)
}
