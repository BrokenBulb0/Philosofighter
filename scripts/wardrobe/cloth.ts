import { type Brush, type Ramp } from '../figures'
import { add, mixPt, type Point } from '../choreo'
import { wave, cap, streamer, beadline, plume } from './weave'

/** Coattails, mantles and loose ribbons. The waist leads and the hem follows. */
export function tails(b: Brush) {
  const { id, f, b: c } = b
  if (f.fall) return
  const { chest: o, hip: h, cloak } = f
  const wind = cap(f.wind, -8, 13)
  const end = (x: number, y: number): Point => [Math.max(-55, x), Math.max(1, y)]
  const upper = add(o, -c.bulk * 0.55, 2),
    w = wave(b)
  if (c.cut === 'drape' || c.cut === 'tunic' || c.cut === 'gown' || c.cut === 'rags') {
    const rag = c.cut === 'rags'
    const left = end(h[0] - c.hem - 7 - wind, h[1] - c.length + cloak + wind * 0.36)
    const fold = end(upper[0] - 6 - wind * 0.38, upper[1] - 12 + cloak)
    const right = add(left, 11, 4 + w * 2)
    const light = id === 1 || id === 2 || id === 21 || id === 22 ? 5 : 1
    b.poly(0, upper, fold, left, right, h, o)
    b.poly(light, upper, add(fold, 1, 0), add(left, 1, 1), right, h, o)
    b.poly(light + 1, upper, add(fold, 1, 1), add(left, 2, 2), add(h, -6, -3))
    b.bar(add(fold, 1, 1), add(left, 2, 3), light + 2)
    b.bar(add(left, 2, 2), add(right, -2, 1), light === 1 ? 7 : 8)
    if (!rag) b.bar(add(left, 3, 4), add(right, -3, 3), light + 2)
    if (id === 0 || id === 21) streamer(b, upper, end(h[0] - 19 - wind, h[1] - 3 + cloak), 6, 1, w * 2)
  }
  if (c.cut === 'tailcoat' || c.cut === 'silk' || id === 24 || id === 18) {
    const length = id === 13 ? 27 : id === 11 ? 19 : 23
    for (let j = 0; j < 2; j++) {
      const at = add(h, -5 + j * 5, 5)
      const tip = end(h[0] - length + j * 8 - wind, h[1] - length * 0.83 - cloak + wind * 0.6)
      const fold = mixPt(tip, at, 0.5)
      b.poly(0, at, add(fold, -3, 4), tip, add(tip, 7, 1), add(h, 5, -5))
      b.poly(1, at, add(fold, -2, 3), add(tip, 1, 1), add(tip, 7, 2), add(h, 4, -4))
      b.poly(2, at, add(fold, -2, 2), add(tip, 2, 2), add(h, 0, -5))
      b.bar(add(fold, -1, 3), add(tip, 2, 3), 3)
      b.bar(add(tip, 2, 2), add(tip, 6, 3), j ? 7 : 3)
    }
  }
  if (id === 11 || id === 8 || id === 13 || id === 17 || id === 22) {
    const root = id === 17 ? add(o, -1, 9) : id === 22 ? add(h, -4, 0) : upper
    const long = id === 11 ? 29 : id === 13 ? 25 : 19
    const tip = end(root[0] - long - wind, root[1] + 5 * w + cloak + 4)
    streamer(b, root, add(tip, 6, -8), 4, 5, -2 + wave(b, 1.2) * 3)
    streamer(b, root, tip, id === 11 ? 7 : 5, 5, 3 + w * 2)
  }
  if (id === 25) {
    for (let j = 0; j < 9; j++) {
      const edge = add(h, (j - 4) * 5 + 7 * wave(b, j), -h[1] + 4 + wave(b, j) * 3)
      plume(b, add(o, j - 5, -2), edge, 6, j % 4 === 0 ? 5 : 1)
    }
  }
}

function lower(b: Brush) {
  const { b: c, f, id } = b
  const h = f.hip
  const wind = cap(f.wind, -8, 13)
  const middle = c.waist
  const n = c.cut === 'apron' && id === 5 ? 24 : 1
  const length = Math.max(2, Math.min(h[1] - 1, c.length))
  const speed = wind * 0.71
  const split = f.foot[1] > h[1] - 4 ? length * 0.6 : 0
  const edge = (k: number): Point =>
    add(
      h,
      k * c.hem - speed * (1 - k) * 0.55,
      Math.max(-h[1] + 1, -length + Math.abs(k) * 2 + (k > 0 ? split * k : k * f.cloak * 0.65)),
    )
  const a = edge(-1),
    m = edge(-0.14),
    tip = edge(1),
    slit = add(h, 3, -length * 0.48 + split * 0.44)
  const root = add(h, -middle, 2),
    end = add(h, middle, 1)
  b.poly(0, root, a, m, slit, tip, end)
  b.poly(n, root, add(a, 1, 1), add(m, 0, 1), slit, add(tip, -1, 1), end)
  b.poly(n + 2, add(h, -3, 0), add(a, 3, 2), add(m, 0, 2), add(slit, -1, 1), add(h, 3, 1))
  b.poly(n + 1, add(h, -1, 0), add(a, 6, 4), add(m, -2, 2))
  b.poly(n + 2, add(h, 4, 1), add(tip, -1, 2), add(slit, 1, 1))
  if (length > 8) {
    b.bar(add(a, 2, 2), add(m, 0, 2), 7)
    b.bar(add(slit, 1, 1), add(tip, -1, 1), 8)
    b.bar(add(m, -1, 3), add(h, 1, 0), n + 3)
    if (c.cut === 'rags') {
      for (let j = -3; j < 4; j++) {
        const q = edge(j / 4)
        b.rel(q, j % 2 ? 1 : 2, -2, 2, 0, -2, 2, 2)
        if (j % 2) b.mark(add(q, 0, 2), 4)
      }
    }
    if (id === 1 || id === 14 || id === 15 || id === 21) {
      b.bar(add(a, 3, 4), add(m, -2, 4), 6)
      for (let j = 0; j < 3; j++) b.mark(add(a, 4 + j * 3, 3), 8)
    }
  }
}
function neckline(b: Brush, center: Point, waist: Point, color: Ramp) {
  const a = add(center, -5, 3),
    z = add(center, 8, 1),
    end = add(waist, 2, 4)
  b.poly(color, a, add(center, 1, 1), z, end)
  b.poly(color + 2, a, add(center, 1, -2), z, add(end, 0, 1))
  b.bar(add(center, 1, -3), add(center, 6, 0), color + 3)
  b.bar(add(center, -4, 1), add(center, 1, -3), color + 1)
}
function jacket(b: Brush) {
  const { hip: h, chest: o } = b.f
  const cut = b.b.cut
  const r = b.b.waist
  const lapel = (n: number) => {
    const p = add(o, n * (b.wide - 1), 0)
    const end = add(h, 1 + n, 1)
    b.poly(1, p, add(o, 2 + n * 3, 3), end, add(h, n * r, 0))
    b.poly(n === 1 ? 3 : 2, add(p, 0, -1), add(o, 2 + n * 3, 2), end, add(h, n * r, -1))
    b.poly(1, add(o, n * 5, 2), add(o, 2 + n * 6, -5), add(o, 2 + n * 4, -5), end)
    b.poly(3, add(o, n * 5, 2), add(o, 2 + n * 6, -4), add(o, 2 + n * 4, -4), add(end, 0, 3))
    b.bar(add(o, 2 + n * 4, -4), add(end, 0, 3), n === 1 ? 4 : 3)
  }
  neckline(b, o, h, 20)
  b.poly(5, add(o, -2, -6), add(o, 2, -8), add(o, 6, -5), add(h, 5, -2), add(h, -3, 0))
  b.poly(7, add(o, 2, -8), add(o, 5, -6), add(h, 3, -1), add(h, 1, 0))
  lapel(-1)
  lapel(1)
  const vest = [6, 7, 9, 12, 13, 24].includes(b.id) || cut === 'doublet'
  for (let j = 0; j < 3; j++) b.mark(add(h, 1, j * 3 + 2), vest ? 31 : 22)
  if (vest) {
    b.rel(o, 21, -3, 1, 2, -1, 6, 2, 5, -4, 3, -4, 2, -9, -1, -5)
    b.rel(o, 23, -2, 1, 2, -2, 6, 1, 5, -3, 2, -4, 2, -7)
    b.bar(add(o, 0, -2), add(o, 4, -3), 22)
  }
  if (b.id === 11 || b.id === 13 || b.id === 16) {
    b.rel(o, 5, -8, 4, -2, 1, 7, 2, 6, -3, 1, -6, -6, -3)
    b.rel(o, 7, -7, 3, 0, 0, 7, 1, 5, -2, 1, -4, -6, -2)
    b.bar(add(o, -5, 1), add(o, 2, -2), 8)
  }
}
export function torso(b: Brush) {
  const { b: c, f, id } = b,
    { chest: o, hip: h } = f
  const w = c.waist
  b.volume(h, o, w, b.wide, 1, false)
  if (!f.fall) lower(b)
  switch (c.cut) {
    case 'drape':
    case 'tunic':
    case 'rags': {
      const bare = c.sleeve === 'bare'
      if (bare) {
        b.poly(9, add(o, -8, -1), add(o, 1, 4), add(o, 9, 0), add(h, 4, 5), add(h, -5, 6))
        b.poly(11, add(o, -6, 0), add(o, -1, 3), add(o, 9, 1), add(o, 5, -6), add(o, -1, -5))
        b.bar(add(o, 7, 1), add(o, 4, -2), 12)
      }
      const n = id === 3 ? 1 : id === 2 ? 5 : id === 22 ? 5 : 1
      const from = add(o, -5, 4),
        to = add(o, b.wide, -2)
      b.poly(n, add(from, -4, -3), from, to, add(h, 1, 1), add(h, -w, 3))
      b.poly(n + 2, add(from, -2, -3), from, add(to, -1, -1), add(h, -1, 4), add(h, -5, 6))
      b.poly(n + 1, add(from, -2, -4), add(to, -4, -1), add(h, -3, 6))
      b.bar(add(from, 1, -1), add(to, -1, 0), n + 3)
      b.bar(add(from, -2, -4), add(to, -3, -2), n + 2)
      if (c.cut === 'tunic') {
        neckline(b, o, h, 20)
        b.bar(add(o, -5, 1), add(h, 5, 3), 8)
        b.bar(add(o, 6, 1), add(h, -4, 1), 7)
        b.bar(add(o, 7, 1), add(h, -3, 1), 6)
      } else {
        b.bar(add(to, -1, -1), add(h, 0, 3), 8)
        b.bar(add(to, 0, -1), add(h, 1, 3), 6)
        b.dot(add(o, -5, 0), 2, 2, 5)
        b.mark(add(o, -5, 1), 8)
      }
      break
    }
    case 'apron': {
      b.rel(o, 21, -10, 0, -3, 4, 8, 2, 10, -6, 5, -15, -6, -13)
      b.rel(o, 23, -8, 1, -4, 2, 6, 2, 9, -6, 3, -12, -3, -11)
      b.bar(add(o, -5, 0), add(o, -1, -8), 22)
      b.bar(add(o, 7, 0), add(o, 5, -7), 22)
      const n = id === 5 ? 24 : 1
      b.poly(n, add(o, -6, -5), add(o, 6, -6), add(h, w, -1), add(h, -w, 0))
      b.poly(n + 2, add(o, -4, -6), add(o, 6, -6), add(h, w - 2, 1), add(h, -3, 0))
      for (const q of [-1, 1]) {
        b.bar(add(o, q * 6, 2), add(o, q * 5, -8), n)
        b.bar(add(o, q * 6 + 1, 2), add(o, q * 5 + 1, -7), n + 1)
        b.mark(add(o, q * 5 + 1, -7), 31)
      }
      b.bar(add(o, -3, -9), add(o, 4, -10), n + 1)
      if (id === 10) {
        b.rel(o, 5, -7, 3, -1, 0, 7, 2, 5, -2, 2, -7, -3, -2)
        b.rel(o, 7, -7, 3, 0, -1, 7, 1, 2, -5)
        b.mark(add(o, 3, -2), 8)
      }
      break
    }
    case 'void': {
      b.dot(o, 7, 9, 0)
      b.dot(add(o, 0, -6), 5, 4, 15)
      b.bar(add(o, -4, -5), add(o, 4, -5), 7)
      b.mark(add(o, 0, -5), 14)
      break
    }
    default:
      jacket(b)
  }
  if (c.cut === 'jacket' || c.cut === 'tailcoat' || c.cut === 'void') return
  b.rel(h, 24, -w - 1, 3, w + 1, 2, w, -2, -w, -2)
  b.bar(add(h, -w + 1, 2), add(h, w, 1), c.cut === 'apron' ? 26 : 7)
  b.bar(add(h, -w + 1, 1), add(h, w, 0), c.cut === 'apron' ? 25 : 6)
  if (c.cut === 'drape' || c.cut === 'tunic') {
    b.rel(h, 5, -4, 1, -1, -2, -4, -7, -5, -3, -8, -6, -6, 1)
    b.bar(add(h, -5, 1), add(h, -5, -3), 8)
  } else {
    b.bar(add(h, 2, 1), add(h, 2, -1), 31)
    b.mark(add(h, 3, 1), 30)
  }
  if (id === 7 || id === 6) beadline(b, add(h, -4, 1), add(h, 6, 0), 7, 24, 4)
}
