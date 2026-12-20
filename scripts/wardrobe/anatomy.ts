import { type Brush, type Ramp, tip } from '../figures'
import { mixPt, add, type Point } from '../choreo'
import { pattern, stamp } from './weave'
const fist = pattern(
  `
..0CCC0.
.0CBABC0
0CC9BBBC
AB9CBAAA
9ABA9BB9
.9AA9A90
..09990.`,
  3,
  3,
)
const large = pattern(
  `
...000000.
..0CBCBCC0
.0CBCACABC
0CCCAABABA
BBA9CBCBBA
AA9ABB9A99
9AAA9BBAA0
.99AAA990.
..09990...`,
  4,
  4,
)
const palm = pattern(
  `
...0..0...
..0C0.C0.C
0.0B00B0C0
C0.BBABC0.
.BABCCBA.C
.AABCBABC0
..ABBBAA0.
..9A9990..
...990....`,
  4,
  5,
)
const thought = pattern(
  `
.........0C0
.......0CB0.
.0C0.0CB0...
.0BBCBA0....
0CBBA9BB0...
0AB9BAC0....
09BAAA0.....
.09990......`,
  3,
  5,
)
const offer = pattern(
  `
.........0C
...0.C00CA0
...C.0CBA0.
..0B0A9ABBC
0ABBCCA990.
.9AAABA0...
..09990....`,
  3,
  4,
)
const bare = pattern(
  `
..9AA99.....
..9BBA9.....
..ABBB9.....
..ABBCBA990.
.9ABBCBCBBC9
.9AAAAA9A9A9
..999999999.`,
  4,
  3,
)
const boot = pattern(
  `
..OPQPP0....
..OQRQP0....
..OPQQP0....
.OPQPRQQQPP0
.OPQPQQRRQQP
.OPPPPPPPPP0
.00O0000000.`,
  4,
  3,
)
const flat = pattern(
  `
..12LL1....
..1LMN1....
.0LLMMLKK0.
.0KKKLLMMM0
.KLLLLLLLKK
.000000000.`,
  4,
  3,
)
const soft = pattern(
  `
..KLMMK0.....
..KLLMK0.....
..KKLLKK0....
.0LLLKKLLLL0.
.KKKKLLLLMMMK
.KLLKKKKKKKK0
.00K00000000.`,
  4,
  3,
)
const sandal = pattern(
  `
..9AB990....
..QPPP90....
..ACBBP0....
.OPCBABCQQB0
.OPQBCCPQBBB
.OOQPPQQPPQP
.00000000000`,
  4,
  3,
)

export function hand(b: Brush, q: Point, back: boolean) {
  const { f, id, pose } = b
  const mind = pose === 'idle' || pose === 'taunt' || pose === 'intro' || pose === 'win'
  const index = !back && mind && [0, 4, 9, 19].includes(id)
  const opened = f.open || (mind && [1, 2, 5, 8, 13, 14, 15, 16, 21, 24].includes(id))
  const open = opened && !['hit', 'lowhit'].includes(pose) && (id !== 10 || pose === 'grab')
  const glyph = index ? thought : open ? (mind || pose === 'cast' ? offer : palm) : b.heavy ? large : fist
  stamp(b, q, glyph, back, back && f.rearFist[0] < f.chest[0] - 8 && open)
}

/** All seams run perpendicular to the limb as it changes direction. */
function fold(b: Brush, from: Point, to: Point, t: number, w: number, dark: number, light: number) {
  const p = mixPt(from, to, t),
    [dx, dy] = tip(from, to, w)
  b.bar(add(p, -dx, -dy), add(p, dx, dy), dark)
  const side = dy > 0 ? 1 : -1
  b.bar(p, add(p, side * dx, side * dy), light)
}
export function arm(b: Brush, back: boolean) {
  const { wide: w, heavy, f } = b
  const base = add(f.chest, (back ? 0.64 : -0.72) * w, -1)
  const q = back ? f.fist : f.rearFist
  const span = Math.hypot(q[0] - base[0], q[1] - base[1])
  const elbow =
    back && f.elbow ? f.elbow : add(mixPt(base, q, 0.49), back ? 1 : -4, -Math.max(2, 11 - span * 0.24))
  const r = Math.max(2.6, w * 0.39)
  const { sleeve, cut } = b.b
  const color: Ramp = sleeve === 'rolled' ? 20 : 1
  const short = sleeve === 'bare' || sleeve === 'short'
  const cloth = !short
  const muscle = r + (heavy ? 0.6 : 0)
  b.volume(base, elbow, muscle + 0.22, r, short ? 9 : color, back)
  // The sleeve cap is attached to the humerus and follows the bend.
  if (cloth || sleeve === 'short') {
    const seam = sleeve === 'short' ? 0.49 : 0.93
    const stop = mixPt(base, elbow, seam)
    const cap = r + (cut === 'doublet' || cut === 'silk' || cut === 'apron' ? 1.65 : 0.95)
    b.dot(base, cap, cap, back ? color : color + 1)
    b.dot(add(base, 0.4, 0.85), cap - 0.7, cap - 0.75, back ? color + 1 : color + 2)
    b.volume(base, stop, cap, r + 0.4, color, back)
    b.bar(add(base, -0.45 * cap, 0.8 * cap), add(base, 0.45 * cap, 0.8 * cap), back ? color + 2 : color + 3)
    if (sleeve !== 'wide') {
      fold(b, base, stop, 0.69, r * 0.81, color, color + 1)
      fold(b, base, stop, 0.88, r * 0.93, color + 1, color + (back ? 1 : 2))
    }
    if (cut === 'doublet') {
      for (const n of [-1, 1]) {
        const [dx, dy] = tip(base, stop, n * r * 0.62)
        b.bar(add(base, dx, dy), add(stop, dx * 0.75, dy * 0.75), n === 1 ? 8 : 6)
      }
    }
    if (sleeve === 'rolled') {
      fold(b, base, stop, 1, r + 1, 21, 22)
      fold(b, base, stop, 0.88, r + 1, 22, back ? 22 : 23)
    }
  } else {
    b.dot(base, r, r, back ? 9 : 10)
    b.dot(add(base, 0.5, 0.8), r - 0.4, r - 0.7, back ? 10 : 11)
    b.bar(add(base, -0.55 * r, r * 0.63), add(base, 1, r * 0.7), back ? 11 : 12)
  }
  const bareArm = short || sleeve === 'rolled'
  b.dot(elbow, r, r, back ? (bareArm ? 9 : color) : bareArm ? 10 : color + 1)
  const wrist = mixPt(elbow, q, 0.88)
  b.volume(elbow, wrist, r + 0.3, r * 0.64, bareArm ? 9 : color, back)
  if (sleeve === 'wide') {
    const low = add(elbow, -2, Math.max(-elbow[1] + 1, -12 - f.cloak))
    const out = add(wrist, 0, Math.max(-wrist[1] + 1, -8))
    b.poly(1, add(elbow, -r, 1), low, out, wrist, elbow)
    b.poly(back ? 2 : 3, add(elbow, -r * 0.75, -1), add(low, 1, 2), add(out, -1, 2), wrist)
    b.bar(low, out, 6)
    b.bar(add(low, 0, 1), add(out, 0, 1), back ? 7 : 8)
    b.bar(add(out, -1, 0), add(wrist, -1, 0), 7)
  } else if (!bareArm) {
    const cuff = cut === 'silk' || cut === 'doublet' || cut === 'tailcoat'
    fold(b, elbow, wrist, 0.35, r * 0.7, 1, 2)
    fold(b, elbow, wrist, 0.75, r * 0.9, 2, 3)
    if (cuff) fold(b, elbow, wrist, 0.9, r * 0.88, 21, back ? 22 : 23)
  } else if ([0, 2, 8, 10, 17, 20, 22].includes(b.id)) {
    fold(b, elbow, wrist, 0.63, r * 0.87, 5, back ? 6 : 7)
    fold(b, elbow, wrist, 0.79, r * 0.83, 6, back ? 7 : 8)
  }
  hand(b, q, back)
}

export function leg(b: Brush, back: boolean) {
  const { hip, foot, rearFoot, knee, fall } = b.f
  const { id } = b,
    { cut } = b.b
  const ankle = back ? rearFoot : foot,
    base = add(hip, (back ? -1 : 1) * b.wide * 0.44, 0)
  const mid = back
    ? add(mixPt(base, ankle, 0.47), fall ? 0 : -2, fall ? 2 : 1)
    : (knee ?? add(mixPt(base, ankle, 0.5), 5, 1))
  const naked = cut === 'drape' || cut === 'rags'
  const dark = id === 17 || id === 8 || id === 20 || id === 19
  const wide = id === 17 || cut === 'tunic' || cut === 'apron'
  const thick = b.wide * (wide ? 0.59 : 0.51) + (wide ? 0.4 : 0)
  const pants: Ramp = naked ? 9 : dark ? 20 : 1
  const sock: Ramp = naked ? 9 : cut === 'silk' || cut === 'doublet' ? 20 : dark ? 20 : 1
  b.volume(base, mid, thick + 1, thick, pants, back)
  const lower = mixPt(mid, ankle, 0.18)
  if (!naked) {
    fold(b, base, mid, 0.66, thick * 0.68, pants, pants + 1)
    fold(b, base, mid, 0.87, thick * 0.91, pants + 1, pants + (back ? 1 : 2))
  }
  b.dot(mid, thick, thick * 0.82, pants + (back ? 0 : 1))
  b.dot(add(mid, 1, 0.6), thick - 0.9, thick * 0.6, pants + (back ? 1 : 2))
  b.bar(add(mid, 0, thick * 0.55), add(mid, thick * 0.85, 1), pants + (back ? 2 : 3))
  b.volume(lower, ankle, thick * (wide ? 0.98 : 0.86), thick * (wide ? 0.88 : 0.53), sock, back)
  if (naked && id !== 3 && id !== 22) {
    for (const k of [0.42, 0.69, 0.86]) fold(b, mid, ankle, k, thick * (0.9 - k * 0.33), 24, back ? 25 : 26)
  } else if ((cut === 'tailcoat' || cut === 'hike' || id === 24) && !fall) {
    b.volume(mixPt(mid, ankle, 0.31), ankle, thick * 0.85, thick * 0.65, 24, back)
    fold(b, mid, ankle, 0.29, thick, 24, 26)
  } else if (wide || dark) {
    fold(b, mid, ankle, 0.77, thick * 0.9, sock, sock + 1)
    fold(b, mid, ankle, 0.9, thick * 0.85, sock + 1, sock + 2)
  }
  const shoe = naked
    ? id === 3 || id === 22
      ? bare
      : sandal
    : cut === 'tunic'
      ? flat
      : cut === 'apron' || cut === 'hike' || id === 24 || id === 20
        ? boot
        : soft
  if (!back && ankle[1] > mid[1] + 5) {
    for (const [x, y, n] of shoe) b.mark(add(ankle, -y, x), n)
  } else stamp(b, ankle, shoe, back, back && ankle[0] < -4)
}
