/**
 * Pixel scenery for PHILOSOFIGHTER.
 * Each drawing has a 32px bleed on either side of the 320×180 field.
 * Coordinates are inclusive. Only the exporter knows about PNGs.
 */
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const W = 384,
  H = 180
const { floor, ceil, round, abs, min, max, sqrt, sin, cos, PI } = Math
type Color = number
const palette = (colors: string): Color[] =>
  colors
    .trim()
    .split(/\s+/)
    .map((c) => parseInt(c, 16))
let seed = 0
function roll(a: number, b: number) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + floor((seed / 4294967296) * (b - a + 1))
}
const chance = (n: number) => roll(1, 100) <= n

class Layer {
  pixels = Buffer.alloc(W * H * 4)
  dot(x: number, y: number, c: Color) {
    x = round(x)
    y = round(y)
    if (x < 0 || x >= W || y < 0 || y >= H) return
    this.pixels.writeUInt32BE(c < 0 ? 0 : c * 256 + 255, (y * W + x) * 4)
  }
  box(x1: number, y1: number, x2: number, y2: number, c: Color) {
    for (let y = max(0, round(y1)); y <= min(H - 1, round(y2)); y++)
      for (let x = max(0, round(x1)); x <= min(W - 1, round(x2)); x++) this.dot(x, y, c)
  }
  line(x: number, y: number, u: number, v: number, c: Color) {
    x = round(x)
    y = round(y)
    u = round(u)
    v = round(v)
    const dx = abs(u - x),
      sx = x < u ? 1 : -1,
      dy = -abs(v - y),
      sy = y < v ? 1 : -1
    let e = dx + dy
    for (;;) {
      this.dot(x, y, c)
      if (x === u && y === v) break
      const twice = 2 * e
      if (twice >= dy) {
        e += dy
        x += sx
      }
      if (twice <= dx) {
        e += dx
        y += sy
      }
    }
  }
  path(c: Color, ...coords: number[]) {
    for (let i = 2; i < coords.length; i += 2)
      this.line(coords[i - 2], coords[i - 1], coords[i], coords[i + 1], c)
  }
  poly(c: Color, ...coords: number[]) {
    let ymin = H,
      ymax = 0
    for (let i = 1; i < coords.length; i += 2) {
      ymin = min(ymin, coords[i])
      ymax = max(ymax, coords[i])
    }
    for (let y = max(0, ceil(ymin)); y < min(H, ymax); y++) {
      const xs: number[] = []
      for (let i = 0, j = coords.length - 2; i < coords.length; j = i, i += 2) {
        const x1 = coords[i],
          y1 = coords[i + 1],
          x2 = coords[j],
          y2 = coords[j + 1]
        if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1))
      }
      xs.sort((a, b) => a - b)
      for (let i = 1; i < xs.length; i += 2) this.box(ceil(xs[i - 1]), y, floor(xs[i]), y, c)
    }
    this.path(c, ...coords, coords[0], coords[1])
  }
  oval(x: number, y: number, rx: number, ry: number, c: Color) {
    for (let j = -ry; j <= ry; j++) {
      const dx = round(rx * sqrt(1 - (j * j) / (ry * ry)))
      this.box(x - dx, y + j, x + dx, y + j, c)
    }
  }
  ring(x: number, y: number, rx: number, ry: number, c: Color, width = 1) {
    const r = max(rx, ry)
    for (let i = 0; i < width; i++)
      for (let n = 0; n < 8 * r; n++)
        this.dot(x + (rx - i) * cos((n * PI) / (4 * r)), y + (ry - i) * sin((n * PI) / (4 * r)), c)
  }
  // Two- and four-pixel crosshatches in thin bands between flat colours.
  bands(colors: Color[], heights: number[], d = 2) {
    let top = 0
    colors.forEach((c, i) => {
      const bottom = heights[i] ?? H
      this.box(0, top, W - 1, bottom - 1, c)
      if (i > 0)
        for (let y = -d; y < d; y++)
          for (let x = 0; x < W; x++) {
            const level = [
              [0, 2],
              [3, 1],
            ][(y + d) & 1][x & 1]
            if (level < 2 + (2 * y) / d) this.dot(x, top + y, c)
            else this.dot(x, top + y, colors[i - 1])
          }
      top = bottom
    })
  }
}
type Scene = [Layer, Layer, Layer]
function stars(p: Layer, n: number, bottom: number, shades: Color[]) {
  for (let i = 0; i < n; i++) {
    const x = roll(0, W - 1),
      y = roll(0, bottom)
    if (chance(7)) {
      p.line(x - 1, y, x + 1, y, shades[0])
      p.line(x, y - 2, x, y + 2, shades[0])
      p.dot(x, y, shades.at(-1)!)
    } else p.dot(x, y, shades[roll(0, shades.length - 1)])
  }
}
function cloud(p: Layer, x: number, y: number, width: number, height: number, body: Color, rim: Color) {
  const count = max(3, round(width / height / 1.4))
  for (let i = 0; i < count; i++) {
    const dx = (i * width) / count
    const h = round((0.2 + 0.7 * sin((PI * i) / count)) * roll(height / 2, height))
    p.oval(x + dx, y - h / 2, max(2, ceil(width / count)), max(1, h), body)
  }
  p.box(x - 7, y, x + width, y + 1, body)
  p.line(x - 18, y + 2, x + width - 8, y + 2, rim)
  p.line(x + width * 0.35, y + 3, x + width + 6, y + 3, rim)
  p.line(x - 14, y - 1, x + width * 0.18, y - 1, body)
  p.line(x + width, y + 1, x + width + 12, y + 1, body)
}
// One ridge profile, recursively split into short broken edges.
function ridge(p: Layer, c: Color, base: number, rough: number, ...points: number[]) {
  const xs: number[] = []
  function split(x1: number, y1: number, x2: number, y2: number, r: number) {
    if (x2 - x1 <= 3) {
      xs.push(x1, y1)
      return
    }
    const mx = round((x1 + x2) / 2),
      my = round((y1 + y2) / 2) + roll(-r, r)
    split(x1, y1, mx, my, round(r * 0.55))
    split(mx, my, x2, y2, round(r * 0.55))
  }
  for (let i = 2; i < points.length; i += 2)
    split(points[i - 2], points[i - 1], points[i], points[i + 1], rough)
  xs.push(...points.slice(-2))
  p.poly(c, ...xs, xs.at(-2)!, base, xs[0], base)
}
function arch(p: Layer, x: number, y: number, r: number, c: Color, w = 1) {
  for (let i = 0; i < w; i++)
    for (let n = 0; n <= r * 4; n++)
      p.dot(x + (r - i) * cos((n * PI) / (4 * r)), y - (r - i) * sin((n * PI) / (4 * r)), c)
}
function chain(p: Layer, x: number, y: number, u: number, v: number, sag: number, dark: Color, light: Color) {
  const length = round(Math.hypot(u - x, v - y) / 5.5)
  let lastX = x,
    lastY = y
  for (let i = 1; i <= length; i++) {
    const t = i / length,
      xx = round(x + (u - x) * t),
      yy = round(y + (v - y) * t + sag * 4 * t * (1 - t))
    if (i % 2) {
      const nx = abs(yy - lastY) > abs(xx - lastX) ? 1 : 0,
        ny = 1 - nx
      for (const d of [-1, 1]) p.line(lastX + nx * d, lastY + ny * d, xx + nx * d, yy + ny * d, dark)
      p.dot(lastX - nx, lastY - ny, light)
    }
    if (!(i % 2)) p.line(lastX, lastY, xx, yy, dark)
    else {
      p.dot(lastX, lastY, dark)
      p.dot(xx, yy, dark)
      p.dot(lastX + (xx - lastX) * 0.24, lastY + (yy - lastY) * 0.24, dark)
      p.dot(lastX + (xx - lastX) * 0.8, lastY + (yy - lastY) * 0.8, dark)
    }
    p.dot(xx, yy, light)
    lastX = xx
    lastY = yy
  }
}
function spark(p: Layer, x: number, y: number, shades: Color[], radius: number) {
  for (let i = 0; i < shades.length; i++) {
    const r = max(1, round(radius * (1 - i / shades.length)))
    p.oval(x, y, r, r, shades[i])
  }
}
function pillar(
  p: Layer,
  x: number,
  y: number,
  h: number,
  r: number,
  colors: Color[],
  facing: number,
  broken = false,
) {
  const [ink, deep, dark, mid, edge, tip] = colors
  const end = y + h,
    cap = max(2, round(r * 0.44)),
    foot = max(2, round(r * 0.6))
  const line = (a: number, b: number, c: number, d: number, color: Color) =>
    p.line(x + a * facing, y + b, x + c * facing, y + d, color)
  p.poly(ink, x - r + 1, y + cap, x + r - 1, y + cap, x + r, end - foot, x - r, end - foot)
  for (let k = -r + 2; k < r; k++) {
    const t = (k + r) / (r * 2),
      step = r > 7 ? 5 : r > 4 ? 3 : 2
    const channel = (k + r) % step,
      shade = channel === 0 ? deep : channel === 1 ? mid : dark
    line(
      k * 0.86,
      cap,
      k,
      h - foot,
      t < 0.24 ? deep : t < 0.7 ? shade : channel === 0 ? dark : channel === 1 ? edge : mid,
    )
  }
  line(r - 1, cap, r, h - foot, edge)
  line(r, cap, r + 1, h - foot, mid)
  if (!broken) {
    for (let j = 0; j < cap; j++) {
      const w = r + ceil((cap - j) * 0.8)
      p.line(x - w, y + j, x + w, y + j, [ink, mid, dark, deep, dark, mid, ink, deep][j % 8])
      line(w - 2, j, w, j, j === 1 ? tip : edge)
    }
    p.line(x - r, y + cap, x + r, y + cap, ink)
    p.line(x - r, y + cap + 1, x + r, y + cap + 1, deep)
  }
  if (r >= 9) {
    for (let i = 0; i < 3; i++) {
      const b = roll(cap + 6, h - foot - 8),
        a = roll(-r + 2, r - 6)
      line(a, b, a + 3, b + 1, ink)
      line(a + 3, b + 1, a + 2, b + 3, ink)
      line(a + 2, b + 3, a + 6, b + 4, ink)
      line(a + 2, b + 4, a + 4, b + 5, mid)
    }
    for (let i = 0; i < h * 0.23; i++) {
      const a = roll(-r + 2, r - 2),
        b = roll(cap + 3, h - foot - 6)
      line(a, b, a, b + roll(0, 3), chance(35) ? mid : deep)
    }
  }
  for (let j = 0; j <= foot; j++) {
    const w = r + floor(j * 0.8)
    p.line(
      x - w,
      end - foot + j,
      x + w,
      end - foot + j,
      [ink, edge, dark, deep, ink, mid, dark, deep, deep, ink][j % 10],
    )
    line(w - 4, h - foot + j, w, h - foot + j, j % 3 ? mid : edge)
  }
}
function keyBorder(p: Layer, y: number, c: Color) {
  for (let x = 0; x < W; x += 12)
    p.path(c, x, y + 6, x + 8, y + 6, x + 8, y, x + 2, y, x + 2, y + 3, x + 5, y + 3, x + 5, y + 2)
  for (let x = 0; x < W; x += 12) p.path(c, x + 10, y, x + 10, y + 6, x + 13, y + 6)
}
function marble(p: Layer, colors: Color[], accent: Color) {
  const [ink, deep, dark, mid, face, top] = colors
  p.box(0, 140, W, 179, deep)
  p.box(0, 141, W, 160, mid)
  for (let row = 0; row < 4; row++) {
    const y = [141, 144, 148, 154, 161][row],
      b = [144, 148, 154, 161][row],
      width = [27, 35, 46, 60][row]
    p.line(0, y, W, y, dark)
    p.line(0, y + 1, W, y + 1, face)
    for (let x = 192 + ((row % 2) * width) / 2 - width * 8; x < W + width; x += width) {
      const d = round((x - 192) * 0.055)
      p.line(x, y, x + d, b - 1, dark)
      p.line(x + 1, y + 1, x + d + 1, b - 1, face)
      if (chance(60)) {
        p.line(x + width * 0.2, y + 1, x + width * 0.72, y + 1, mid)
        p.line(x + width * 0.35, y + 2, x + width * 0.55, y + 2, face)
      }
      if (chance(36)) p.line(x + width * 0.6, b - 1, x + width * 0.72, b - 1, dark)
    }
  }
  for (let i = 0; i < 145; i++) {
    const x = roll(0, W),
      y = roll(142, 160)
    p.line(x, y, x + roll(1, 5), y, chance(50) ? face : dark)
  }
  for (let x = roll(0, 20); x < W; x += roll(40, 81)) {
    const y = roll(143, 153)
    p.path(dark, x, y, x + 7, y + 1, x + 5, y + 2, x + 12, y + 4, x + 19, y + 4)
    p.line(x + 5, y + 3, x + 9, y + 4, face)
  }
  p.line(0, 140, W, 140, top)
  p.line(0, 161, W, 161, top)
  p.box(0, 162, W, 163, dark)
  p.line(0, 164, W, 164, ink)
  p.line(0, 166, W, 166, mid)
  p.line(0, 176, W, 176, mid)
  keyBorder(p, 168, accent)
}
function torchBowl(p: Layer, x: number, y: number, colors: Color[]) {
  const [ink, deep, dark, mid, edge, light] = colors
  p.poly(ink, x - 8, y, x + 8, y, x + 4, y + 6, x - 4, y + 6)
  p.box(x - 9, y, x + 9, y + 1, deep)
  p.line(x - 9, y, x + 9, y, edge)
  p.line(x - 6, y, x + 5, y, light)
  p.line(x - 6, y + 2, x + 6, y + 2, mid)
  p.line(x - 4, y + 3, x + 3, y + 3, dark)
  p.box(x - 5, y + 6, x + 5, y + 7, deep)
  p.line(x - 5, y + 6, x + 5, y + 6, mid)
  p.line(x - 2, y + 8, x + 2, y + 8, edge)
  p.dot(x, y + 9, light)
}
function flame(p: Layer, x: number, y: number, colors: Color[]) {
  const [red, orange, yellow, white] = colors
  p.poly(
    red,
    x - 6,
    y,
    x - 6,
    y - 5,
    x - 3,
    y - 3,
    x - 4,
    y - 8,
    x + 2,
    y - 15,
    x + 1,
    y - 9,
    x + 4,
    y - 6,
    x + 5,
    y - 9,
    x + 6,
    y - 5,
    x + 5,
    y,
  )
  p.poly(
    orange,
    x - 5,
    y,
    x - 4,
    y - 3,
    x - 2,
    y - 2,
    x - 2,
    y - 7,
    x + 1,
    y - 12,
    x,
    y - 6,
    x + 3,
    y - 4,
    x + 5,
    y - 5,
    x + 4,
    y,
  )
  p.poly(yellow, x - 3, y, x - 2, y - 3, x, y - 5, x + 1, y - 8, x + 1, y - 4, x + 3, y)
  p.poly(white, x - 2, y, x, y - 4, x + 2, y)
  p.dot(x - 4, y - 10, orange)
  p.dot(x + 3, y - 17, yellow)
}
function cypress(p: Layer, x: number, y: number, h: number, c: Color, edge: Color) {
  const r = max(1, h * 0.11)
  p.box(x - 1, y - h + 6, x + 1, y, c)
  for (let i = 0; i < h - 4; i++) {
    const w = round(r * sin(PI * (i / (h - 4)) ** 1.4)) + roll(0, 1)
    p.line(x - w, y - h + i, x + w, y - h + i, c)
    if (chance(65)) p.dot(x + w, y - h + i, edge)
    if (chance(25)) p.dot(x + w - 2, y - h + i, edge)
  }
}
function spectator(p: Layer, x: number, y: number, h: number, dir: number, colors: Color[], hat = false) {
  const [ink, dark, mid, rim] = colors
  const d = dir,
    r = max(2, round(h / 9)),
    t = y - h
  p.oval(x, t + r, r, r + 1, ink)
  p.line(x + d * r, t + r, x + d * r, t + r + 1, mid)
  p.dot(x + d * (r + 1), t + r + 1, rim)
  if (!hat && chance(47)) {
    p.path(dark, x - d * (r + 1), t + r, x - d * r, t, x, t - 1, x + d * r, t)
    if (chance(50)) p.oval(x - d * (r + 1), t + r + 2, 1, 3, ink)
    else p.line(x + d * r, t + 2 * r, x + d * (r - 1), t + 2 * r + 2, mid)
  }
  if (hat) {
    p.box(x - r - 1, t - 1, x + r + 1, t + 1, ink)
    p.line(x - 2, t - 2, x + 2, t - 2, dark)
    p.line(x, t + 1, x + d * (r + 2), t + 1, mid)
  }
  p.poly(
    ink,
    x - d * r,
    t + 2 * r,
    x - d * (r + 2),
    t + 2 * r + 3,
    x - d * 2 * r,
    y,
    x + d * (2 * r + 1),
    y,
    x + d * (r + 2),
    t + 2 * r + 4,
    x + d * (r - 1),
    t + 2 * r + 2,
  )
  p.line(x + d * r, t + 2 * r + 2, x + d * (r + 2), t + 2 * r + 4, mid)
  if (chance(60)) {
    p.path(dark, x - d * r, t + 2 * r + 2, x + d * r, t + 3 * r + 3, x + d * (r + 2), y - 1)
    p.line(x - d * r, t + 2 * r + 1, x + d * r, t + 3 * r + 2, mid)
    p.line(x - d * (r + 1), t + 2 * r + 3, x - d * r, y, dark)
  } else {
    p.line(x + d * r, t + 2 * r + 4, x - d * r, t + 4 * r + 4, dark)
    p.line(x + d * (r + 1), t + 2 * r + 6, x - d * (r - 1), t + 4 * r + 6, mid)
  }
  if (chance(35)) {
    const u = x + d * (r + 6),
      v = t + roll(0, 6)
    p.path(ink, x + d * r, t + 2 * r + 4, u, t + 3 * r, u + d * 2, v)
    p.path(ink, x + d * r, t + 2 * r + 5, u - d, t + 3 * r + 1, u + d, v + 1)
    p.oval(u + d * 2, v, 1, 1, ink)
    p.dot(u + d * 2, v - 1, mid)
  }
}
function athens([sky, city, stage]: Scene) {
  const [
    ink,
    navy,
    violet,
    plum,
    clay,
    rose,
    mauve,
    red,
    coral,
    peach,
    amber,
    honey,
    light,
    sun,
    lilac,
    slate,
    amethyst,
    lavender,
    wine,
    ruby,
    gold,
  ] = palette(
    '100e24 1d1533 302043 4b2b51 78405a ab4e64 ca5962 eb6254 f9815a ffa36a ffbf77 ffd079 ffe29a fff4c6 624478 392955 785583 a36b8f 4d1334 9e2749 de8350',
  )
  sky.bands([navy, slate, lilac, lavender, rose, mauve, coral, peach, amber], [10, 21, 33, 45, 56, 65, 78, 91])
  stars(sky, 54, 38, [lavender, peach, light])
  spark(sky, 166, 77, [mauve, red, coral, peach, amber, honey, light], 41)
  sky.oval(166, 77, 26, 26, sun)
  for (let k = 0; k < 240; k++) {
    const q = (k * PI) / 120,
      r = roll(40, 44)
    const a = round(166 + cos(q) * r),
      b = round(77 + sin(q) * r)
    if (b < 54 && (a + b) & 1) sky.dot(a, b, mauve)
  }
  for (const [x, y, w, h] of [
    [35, 35, 61, 10],
    [98, 44, 42, 5],
    [16, 49, 54, 4],
    [70, 58, 61, 7],
    [11, 69, 71, 6],
    [244, 26, 78, 7],
    [224, 37, 43, 4],
    [292, 43, 78, 8],
    [189, 50, 26, 4],
    [272, 56, 74, 8],
  ]) {
    cloud(sky, x, y, w, h, y < 42 ? lilac : rose, y < 42 ? mauve : peach)
  }
  for (const [x, y, w] of [
    [118, 60, 35],
    [130, 62, 32],
    [165, 70, 55],
    [111, 76, 48],
    [118, 78, 61],
    [185, 66, 32],
    [148, 87, 63],
  ])
    sky.line(x, y, x + w, y, amber)
  for (const [x, y, s] of [
    [137, 36, 2],
    [145, 42, 1],
    [123, 42, 2],
    [109, 35, 1],
    [117, 48, 1],
    [180, 37, 1],
  ]) {
    sky.path(violet, x - 2 * s, y - s, x, y, x + s, y - s, x + s * 2, y - s)
  }
  ridge(sky, rose, 117, 2, 0, 66, 70, 69, 112, 84, 134, 81, 163, 95, 220, 80, 265, 78, 316, 67, 383, 64)
  ridge(sky, clay, 120, 3, 0, 70, 58, 76, 92, 83, 130, 94, 155, 101, 193, 96, 220, 88, 288, 72, 383, 65)
  // Unreconstructed hilltop temple: bright west edge, portico in shadow.
  sky.poly(
    plum,
    184,
    99,
    210,
    87,
    214,
    81,
    225,
    80,
    227,
    74,
    239,
    71,
    301,
    71,
    312,
    77,
    329,
    80,
    357,
    103,
    357,
    115,
    184,
    115,
  )
  sky.poly(clay, 208, 90, 215, 83, 229, 80, 231, 76, 255, 75, 250, 78, 238, 80, 236, 86, 227, 86, 220, 90)
  sky.poly(rose, 223, 81, 230, 75, 243, 74, 237, 77, 231, 78)
  sky.poly(clay, 220, 48, 281, 48, 281, 69, 220, 69)
  sky.box(221, 52, 280, 66, rose)
  for (let x = 259; x <= 289; x += 5) {
    sky.box(x, 49, x + 2, 70, plum)
    sky.line(x, 50, x, 69, plum)
    sky.line(x - 1, 50, x + 3, 50, clay)
    sky.line(x - 1, 67, x + 3, 67, violet)
  }
  for (let x = 219; x <= 254; x += 5) {
    sky.box(x, 50, x + 3, 70, clay)
    sky.line(x, 49, x, 69, peach)
    sky.line(x + 3, 50, x + 3, 69, plum)
    sky.line(x - 1, 51, x + 3, 51, coral)
    sky.line(x - 1, 67, x + 3, 67, peach)
  }
  sky.box(216, 69, 289, 72, plum)
  sky.line(216, 69, 258, 69, coral)
  sky.line(214, 71, 256, 71, peach)
  sky.poly(violet, 215, 45, 238, 36, 270, 36, 293, 45, 293, 50, 215, 50)
  sky.poly(clay, 216, 45, 238, 36, 260, 45, 260, 49, 216, 49)
  sky.path(amber, 214, 45, 238, 35, 261, 45)
  sky.line(216, 46, 260, 46, peach)
  sky.line(239, 36, 271, 36, coral)
  sky.line(261, 45, 293, 45, rose)
  sky.line(261, 48, 292, 48, clay)
  for (let x = 219; x <= 259; x += 4) sky.line(x, 47, x, 48, coral)
  for (let x = 262; x <= 292; x += 5) sky.dot(x, 47, rose)
  sky.poly(plum, 223, 44, 238, 38, 252, 44)
  sky.path(coral, 229, 44, 233, 42, 235, 43, 238, 40, 240, 43, 243, 42, 247, 44)
  for (const x of [216, 238, 260, 292]) {
    const top = x === 238 ? 32 : 42
    sky.line(x, top + 2, x + 1, top, plum)
    sky.dot(x, top, peach)
  }
  for (const [x, h] of [
    [299, 25],
    [307, 18],
    [315, 22],
    [205, 13],
    [198, 10],
  ])
    cypress(sky, x, x < 218 ? 91 : 81, h, plum, clay)
  // Stacked roofs below the Acropolis.
  for (let n = 0; n < 3; n++) {
    const base = 104 + n * 7
    for (let x = -5; x < W; x += roll(11, 22)) {
      const w = roll(12, 26),
        y = base - roll(3, 10) - floor(abs(x - 170) * 0.06)
      const wall = [clay, plum, slate][n],
        shadow = [plum, slate, violet][n]
      sky.box(x, y, x + w, base, wall)
      sky.box(x + w * 0.54, y, x + w, base, shadow)
      sky.poly(shadow, x - 1, y, x + w * 0.36, y - 4, x + w * 0.72, y - 4, x + w + 1, y)
      sky.line(x - 1, y, x + w * 0.36, y - 4, n ? clay : coral)
      for (let i = x + 3; i < x + w; i += 5) sky.box(i, y + 3, i + 1, y + 5, chance(9) ? peach : shadow)
    }
  }
  city.box(0, 114, W - 1, 142, slate)
  for (const [x, h] of [
    [62, 53],
    [71, 66],
    [84, 50],
    [102, 39],
    [120, 29],
    [307, 50],
    [324, 56],
    [340, 46],
    [297, 39],
    [271, 33],
  ]) {
    cypress(city, x, 111, h, violet, lilac)
  }
  for (let x = 0; x < W; x += 18) {
    city.box(x, 98, x + 3, 121, violet)
    city.line(x, 99, x, 120, clay)
    city.box(x - 1, 98, x + 4, 100, plum)
  }
  city.box(0, 95, 118, 98, violet)
  city.box(267, 95, W, 98, violet)
  city.line(0, 95, 118, 95, clay)
  city.line(267, 95, W, 95, clay)
  city.box(121, 98, 263, 100, plum)
  city.line(121, 98, 263, 98, rose)
  city.box(0, 114, W, 116, plum)
  city.line(0, 114, W, 114, clay)
  city.box(0, 118, W, 132, violet)
  for (let x = 42; x < 350; x += roll(8, 15))
    spectator(city, x, 128, roll(16, 23), x < 192 ? 1 : -1, [navy, violet, slate, clay])
  for (let x = 58; x < 333; x += roll(12, 19))
    if (x < 141 || x > 224 || chance(38))
      spectator(city, x, 134, roll(21, 28), x < 192 ? 1 : -1, [ink, violet, plum, clay])
  city.box(0, 132, W, 144, navy)
  for (const y of [132, 136]) {
    city.line(0, y, W, y, plum)
    city.line(0, y + 1, W, y + 1, violet)
  }
  const stone = [ink, navy, violet, plum, clay, peach]
  for (const d of [1, -1]) {
    const x = d === 1 ? 48 : 335,
      u = x + d * 26
    pillar(stage, x, 0, 139, 17, stone, d)
    for (let y = 17; y < 124; y++) {
      const k = round((1.4 * y) / 124)
      stage.dot(x + d * (14 + k), y, clay)
      if (y > 80 && y < 104) stage.dot(x + d * (15 + k), y, chance(70) ? gold : rose)
      else if (y > 64 && y < 118) stage.dot(x + d * (15 + k), y, chance(50) ? rose : clay)
    }
    stage.box(u - 7, 0, u + 7, 49, wine)
    stage.poly(wine, u - 7, 47, u + 7, 47, u, 59)
    stage.poly(ruby, u - 4, 0, u + 3, 0, u + 6, 47, u, 56, u - 4, 47)
    for (const k of [-6, 6]) stage.line(u + k, 0, u + k, 47, gold)
    stage.path(gold, u - 6, 47, u, 56, u + 6, 47)
    stage.path(amber, u, 28, u - 4, 35, u, 42, u + 4, 35, u, 28)
    stage.line(u, 33, u, 37, peach)
    stage.dot(u, 46, amber)
    const bx = x + d * 31
    stage.line(x, 67, bx + 6 * d, 67, navy)
    stage.line(x, 66, bx + 6 * d, 66, clay)
    stage.line(x, 76, bx - 6 * d, 67, navy)
    chain(stage, bx, 68, bx - 7, 92, 0, navy, clay)
    chain(stage, bx, 68, bx + 7, 92, 0, navy, clay)
    flame(stage, bx, 93, [ruby, red, amber, sun])
    torchBowl(stage, bx, 94, stone)
    pillar(stage, x - d * 35, -2, 144, 13, [ink, navy, navy, slate, plum, clay], d)
  }
  marble(stage, [ink, navy, violet, slate, lilac, lavender], plum)
  for (let i = 0; i < 95; i++) {
    const x = 166 + roll(-64, 64) + roll(-22, 22),
      y = roll(141, 160)
    if ((x + y) % 2 === 1) stage.line(x, y, x + roll(1, 8), y, chance(85) ? amethyst : lavender)
  }
}
function shard(p: Layer, x: number, y: number, w: number, h: number, lean: number, shades: Color[]) {
  const [ink, dark, mid, light] = shades
  const a = x + lean,
    t = y - h,
    r = round(w * 0.5)
  p.poly(ink, x - r, y, x - r, y - h * 0.55, a, t, x + r, y - h * 0.69, x + r, y)
  p.poly(dark, x - r + 1, y - h * 0.55, a, t + Math.sign(h), x + r - 1, y - h * 0.69, x, y - h * 0.26)
  p.poly(mid, a, t + Math.sign(h), x + r - 1, y - h * 0.69, x, y - h * 0.26)
  p.line(a, t, x + r, y - h * 0.69, light)
  p.line(x + r, y - h * 0.69, x + r, y - h * 0.41, mid)
}
function grottoFloor(p: Layer, shades: Color[], reflection: [number, Color[]][]) {
  const [ink, deep, dark, mid, light, edge] = shades
  p.box(0, 140, W, H, deep)
  for (let x = -6; x < W; x += roll(13, 27)) {
    const top = roll(138, 141)
    p.poly(dark, x, 141, x + 4, top, x + 20, top, x + 27, 141, x + 23, 146, x, 146)
    p.line(x + 5, top, x + 18, top, mid)
  }
  for (const [top, height] of [
    [142, 4],
    [146, 7],
    [153, 9],
  ]) {
    for (let x = -28; x < W; ) {
      const w = roll(24, 58),
        r = x + w,
        y = top + height,
        c = chance(52) ? dark : mid
      p.poly(c, x + 4, top, x + w - 5, top, x + w + 4, y - 3, x + w - 3, y - 1, x + 3, y - 1, x - 3, y - 3)
      p.line(x + 3, top, r - 6, top, light)
      p.line(r - 5, top, r, y - 3, dark)
      for (let i = 0; i < w * 0.23; i++) {
        const a = roll(x + 4, r - 8),
          b = roll(top + 1, y - 1)
        p.line(a, b, a + roll(1, 6), b, chance(50) ? mid : dark)
      }
      if (height === 9) {
        const v = y + roll(8, 22)
        p.poly(ink, x - 4, y, x + 5, y + 6, x + 7, v, x + 9, y + 8, r - 3, y + 4, r + 2, v, r + 4, y - 1)
        p.poly(dark, x - 3, y, x + 4, y + 4, x + 6, v - 2, x + 7, y + 4, r - 5, y + 2, r - 2, y - 1)
        p.line(x + 1, y - 1, r - 3, y - 1, mid)
        p.line(x + 3, y - 2, x + 13, y - 2, light)
      }
      x += w + 2
    }
  }
  for (const [u, colors] of reflection) {
    for (let i = 0; i < 92; i++) {
      const y = roll(141, 159),
        x = u + roll(-33, 33) + roll(-15, 15),
        r = roll(0, 9)
      const c = colors[abs(x - u) > 20 ? 0 : chance(67) ? 1 : 2]
      p.line(x, y, x + r, y, c ?? edge)
    }
  }
}
function cave([wall, shadows, stage]: Scene) {
  const [
    ink,
    deep,
    navy,
    slate,
    blue,
    ice,
    sky,
    foam,
    purple,
    violet,
    plum,
    wine,
    rust,
    red,
    orange,
    gold,
    cream,
    white,
    rock,
    glow,
    lightblue,
  ] = palette(
    '090923 11112c 17193c 242952 234975 237ea0 4eb5c2 b2e8d3 302149 483055 653250 873947 a9494b ec553e ff873e ffb64c ffdb74 fff6c6 43294c 994454 386291',
  )
  // Sunlit exit through angular flint. The cool beam follows the slope into the room.
  wall.bands([blue, ice, sky, foam, white], [23, 40, 58, 66])
  wall.oval(95, 45, 16, 16, foam)
  wall.oval(95, 45, 12, 12, white)
  ridge(wall, sky, 97, 2, 38, 57, 74, 49, 89, 64, 106, 53, 127, 57, 155, 43, 160, 66)
  ridge(wall, ice, 112, 2, 48, 61, 65, 54, 89, 71, 116, 56, 138, 65, 166, 52)
  for (const [x, h] of [
    [63, 16],
    [73, 22],
    [80, 12],
    [120, 8],
    [128, 19],
    [131, 16],
  ])
    cypress(wall, x, 71, h, blue, ice)
  wall.poly(blue, 0, 41, 34, 70, 48, 65, 72, 61, 84, 68, 102, 74, 122, 64, 168, 65, 184, 92, 0, 92)
  wall.poly(slate, 0, 75, 72, 65, 108, 81, 128, 78, 164, 68, 180, 99, 352, 95, 383, 107, 383, 179, 0, 179)
  wall.poly(slate, 115, 0, 383, 0, 383, 120, 176, 105, 133, 68, 123, 44, 129, 33)
  wall.poly(purple, 122, 0, 383, 0, 383, 148, 167, 141, 153, 103, 145, 86, 144, 62, 134, 41, 134, 24)
  // Discontinuous bands of reflected light, following the facets of the wall.
  wall.poly(
    violet,
    165,
    21,
    249,
    11,
    285,
    14,
    333,
    35,
    368,
    112,
    344,
    145,
    174,
    140,
    162,
    112,
    150,
    78,
    159,
    61,
    155,
    48,
  )
  wall.poly(
    plum,
    182,
    37,
    215,
    28,
    248,
    32,
    286,
    28,
    325,
    51,
    341,
    92,
    333,
    139,
    190,
    133,
    163,
    104,
    160,
    74,
    174,
    58,
  )
  wall.poly(wine, 220, 43, 269, 37, 302, 53, 319, 52, 335, 99, 306, 140, 202, 126, 176, 103, 181, 66, 201, 57)
  wall.poly(glow, 208, 62, 247, 51, 259, 57, 294, 54, 312, 77, 330, 85, 319, 116, 240, 119, 201, 103, 188, 85)
  wall.poly(rust, 230, 73, 259, 62, 287, 67, 320, 84, 314, 110, 245, 114, 215, 90)
  wall.poly(red, 255, 86, 274, 75, 300, 78, 311, 104, 297, 126, 267, 120)
  for (const [x, y, c] of [
    [179, 36, violet],
    [211, 52, wine],
    [238, 25, plum],
    [280, 43, wine],
    [182, 76, plum],
    [233, 42, plum],
    [308, 65, wine],
    [230, 88, wine],
  ]) {
    wall.path(c, x, y, x + 5, y + 9, x + 3, y + 12, x + 8, y + 17)
    wall.line(x + 5, y + 9, x + 11, y + 10, c)
  }
  for (let i = 0; i < 190; i++) {
    const a = (roll(0, 360) * PI) / 180,
      r = roll(54, 78)
    const x = round(253 + 1.15 * r * cos(a)),
      y = round(98 + 0.8 * r * sin(a))
    if ((x + y) & 1 && x < 307) wall.dot(x, y, r > 70 ? plum : wine)
  }
  wall.poly(
    navy,
    0,
    0,
    383,
    0,
    383,
    20,
    331,
    31,
    311,
    24,
    260,
    27,
    227,
    16,
    187,
    31,
    157,
    24,
    147,
    50,
    132,
    36,
    124,
    27,
    119,
    33,
    100,
    23,
    83,
    26,
    81,
    40,
    68,
    45,
    57,
    85,
    0,
    109,
  )
  wall.path(blue, 64, 61, 69, 45, 81, 40, 83, 26, 100, 23, 119, 33, 124, 27, 132, 36, 143, 46)
  wall.poly(blue, 83, 65, 91, 63, 160, 118, 140, 118)
  wall.poly(lightblue, 80, 60, 87, 63, 130, 100, 117, 94)
  wall.poly(blue, 111, 61, 119, 57, 187, 101, 159, 98)
  wall.poly(ice, 107, 55, 112, 53, 151, 80, 146, 80)
  wall.poly(blue, 118, 44, 121, 42, 157, 60)
  wall.poly(sky, 98, 48, 105, 45, 135, 65, 131, 68)
  wall.line(93, 45, 126, 69, foam)
  wall.line(113, 44, 138, 54, sky)
  wall.poly(foam, 98, 48, 104, 45, 121, 56, 118, 59)
  wall.line(92, 52, 136, 85, sky)
  wall.line(91, 63, 155, 108, ice)
  wall.line(115, 46, 140, 62, ice)
  for (let i = 0; i < 72; i++) {
    const x = roll(88, 165),
      y = roll(52, 100)
    if (y > x * 0.64 - 22 && y < x * 0.64 + 24) wall.dot(x, y, chance(70) ? sky : foam)
  }
  // Staircase toward the cave mouth.
  for (let i = 0; i < 14; i++) {
    const x = 60 + i * 6,
      y = 74 + 4 * i
    wall.box(0, y, x + 24, y + 4, navy)
    wall.line(x - 18, y, x + 26, y, blue)
    wall.line(x + 7, y, x + 25, y, lightblue)
    wall.line(x + 24, y + 1, x + 24, y + 3, slate)
  }
  // The cast shadows are enlarged, impossible versions of the objects carried below.
  shadows.poly(
    rock,
    183,
    123,
    186,
    93,
    182,
    85,
    184,
    74,
    181,
    65,
    186,
    60,
    192,
    59,
    197,
    64,
    197,
    70,
    200,
    73,
    197,
    74,
    197,
    79,
    193,
    80,
    194,
    84,
    202,
    89,
    207,
    99,
    220,
    90,
    224,
    92,
    213,
    110,
    204,
    112,
    197,
    104,
    201,
    126,
  )
  shadows.path(rock, 195, 96, 208, 104, 219, 95)
  shadows.poly(rock, 217, 95, 220, 87, 219, 83, 222, 85, 225, 81, 230, 80, 230, 83, 225, 87, 224, 93)
  shadows.poly(
    plum,
    238,
    118,
    244,
    91,
    260,
    84,
    265,
    71,
    259,
    61,
    257,
    55,
    260,
    51,
    267,
    53,
    272,
    60,
    269,
    64,
    272,
    72,
    265,
    84,
    267,
    95,
    257,
    110,
  )
  shadows.poly(plum, 252, 88, 236, 69, 227, 68, 232, 65, 249, 68, 261, 77)
  // Winged image, halfway between a bird and a hand puppet.
  shadows.poly(
    rock,
    212,
    59,
    216,
    54,
    212,
    45,
    219,
    49,
    220,
    43,
    230,
    52,
    233,
    55,
    238,
    53,
    243,
    56,
    237,
    57,
    233,
    63,
    224,
    65,
    215,
    71,
    218,
    65,
    207,
    62,
  )
  shadows.dot(238, 55, wine)
  shadows.path(rock, 224, 65, 228, 81, 222, 97)
  shadows.line(228, 81, 229, 86, rock)
  shadows.poly(
    plum,
    303,
    125,
    284,
    96,
    281,
    72,
    278,
    63,
    283,
    59,
    284,
    53,
    288,
    57,
    290,
    52,
    294,
    57,
    291,
    67,
    295,
    83,
    302,
    96,
    313,
    123,
  )
  ridge(
    shadows,
    deep,
    156,
    2,
    0,
    94,
    86,
    113,
    118,
    124,
    162,
    124,
    214,
    121,
    239,
    117,
    293,
    119,
    351,
    94,
    383,
    80,
  )
  for (const x of [169, 205, 235]) {
    const y = x === 169 ? 110 : x === 205 ? 113 : 109
    shadows.oval(x, y - 6, 4, 5, deep)
    shadows.path(navy, x - 3, y - 4, x - 4, y - 9, x - 2, y - 11, x + 2, y - 11, x + 4, y - 9)
    shadows.poly(
      deep,
      x - 2,
      y - 4,
      x + 4,
      y - 3,
      x + 7,
      y + 1,
      x + 9,
      y + 8,
      x + 14,
      y + 5,
      x + 19,
      y + 8,
      x + 22,
      y + 15,
      x - 1,
      y + 15,
      x - 5,
      y + 9,
      x - 6,
      y + 1,
    )
    shadows.path(
      wine,
      x + 1,
      y - 10,
      x + 3,
      y - 9,
      x + 4,
      y - 6,
      x + 3,
      y - 3,
      x + 7,
      y,
      x + 9,
      y + 7,
      x + 14,
      y + 4,
      x + 18,
      y + 6,
    )
    shadows.path(rock, x - 5, y, x + 3, y - 1, x + 7, y + 4, x + 4, y + 10)
    shadows.path(ink, x - 4, y + 1, x - 2, y + 9, x + 11, y + 6, x + 15, y + 10)
    shadows.line(x - 4, y - 3, x + 3, y - 3, plum)
  }
  chain(shadows, 166, 107, 201, 110, 5, deep, plum)
  chain(shadows, 202, 110, 231, 106, 6, deep, plum)
  // A bed of coals with three separate flames.
  for (const [x, y] of [
    [274, 112],
    [284, 106],
    [291, 113],
  ])
    flame(shadows, x, y, [orange, gold, cream, white])
  shadows.poly(gold, 269, 114, 282, 100, 290, 105, 297, 114)
  shadows.poly(cream, 275, 114, 282, 103, 287, 106, 294, 114)
  shadows.poly(white, 280, 113, 283, 108, 289, 114)
  for (let x = 265; x < 302; x += 5) {
    const y = roll(114, 118)
    shadows.oval(x, y, 5, 3, ink)
    shadows.path(red, x - 4, y - 1, x - 2, y - 3, x + 3, y - 3)
    shadows.line(x - 2, y - 2, x + 1, y - 2, orange)
  }
  for (let i = 0; i < 44; i++) {
    const x = roll(118, 336),
      y = roll(10, 46)
    if (y > 31 && (x < 173 || x > 295)) continue
    const c = chance(50) ? plum : rock
    shadows.line(x, y, x + roll(0, 3), y - 1, c)
  }
  for (const [x, h] of [
    [0, 67],
    [29, 59],
    [56, 44],
    [78, 32],
    [103, 17],
    [132, 26],
    [154, 44],
    [174, 23],
    [191, 35],
    [218, 17],
    [239, 22],
    [270, 24],
    [299, 33],
    [316, 44],
    [348, 76],
    [376, 56],
  ]) {
    const colors = x < 170 ? [deep, navy, slate, blue] : [deep, purple, violet, plum]
    shard(shadows, x, -9, roll(17, 38), -h, roll(-7, 7), colors)
  }
  shadows.poly(
    deep,
    0,
    0,
    383,
    0,
    383,
    31,
    319,
    22,
    306,
    12,
    268,
    11,
    221,
    9,
    199,
    15,
    187,
    10,
    166,
    20,
    118,
    8,
    89,
    15,
    48,
    24,
    0,
    62,
  )
  for (const [x, h] of [
    [6, 112],
    [35, 68],
    [44, 95],
    [63, 58],
    [82, 32],
    [95, 43],
    [107, 22],
    [123, 13],
    [315, 34],
    [329, 26],
    [339, 72],
    [365, 83],
    [379, 106],
  ]) {
    const colors = x < 200 ? [ink, navy, slate, blue] : [ink, purple, rock, plum]
    shard(shadows, x, 137, roll(20, 40), h, roll(-7, 7), colors)
  }
  ridge(
    shadows,
    ink,
    152,
    3,
    0,
    100,
    58,
    120,
    99,
    126,
    139,
    131,
    179,
    134,
    228,
    127,
    256,
    131,
    296,
    128,
    342,
    110,
    383,
    82,
  )
  for (const [a, b, u, v] of [
    [-6, 68, 69, 1],
    [52, -2, 62, 75],
    [61, 75, 171, -2],
    [282, -2, 377, 8],
    [325, 0, 344, 79],
  ])
    chain(stage, a, b, u, v, a === 61 ? 23 : a === 282 ? 46 : 2, ink, a < 180 ? blue : plum)
  for (const [x, y, c] of [
    [62, 77, blue],
    [344, 82, plum],
  ]) {
    stage.ring(x, y, 5, 6, ink, 2)
    stage.ring(x, y, 4, 5, deep)
    stage.path(c, x - 5, y, x - 4, y + 3, x - 2, y + 5)
  }
  for (const [x, h] of [
    [2, 98],
    [37, 71],
    [49, 44],
    [74, 32],
    [115, 14],
    [153, 31],
    [180, 12],
    [286, 16],
    [319, 41],
    [351, 75],
    [383, 118],
  ]) {
    const shades = x < 180 ? [ink, deep, navy, slate] : [ink, deep, purple, violet]
    shard(stage, x, -5, roll(18, 37), -h, roll(-6, 6), shades)
  }
  for (const [x, h, w] of [
    [10, 140, 68],
    [20, 123, 37],
    [43, 78, 40],
    [66, 49, 30],
    [82, 25, 27],
    [310, 18, 28],
    [342, 53, 46],
    [360, 124, 26],
    [383, 179, 48],
  ]) {
    const colors = x < 200 ? [ink, deep, navy, slate] : [ink, deep, purple, violet]
    shard(stage, x, 143, w, h, roll(-12, 12), colors)
  }
  for (const [x, h, l] of [
    [51, 24, -11],
    [58, 34, 3],
    [65, 17, 8],
    [337, 32, -9],
    [342, 24, -1],
    [348, 44, 7],
  ]) {
    const colors = x < 200 ? [navy, blue, lightblue, sky] : [purple, plum, wine, red]
    shard(stage, x, 143, 10, h, l, colors)
  }
  grottoFloor(
    stage,
    [ink, deep, navy, slate, blue, lightblue],
    [
      [112, [blue, lightblue, ice]],
      [285, [rock, plum, rust]],
    ],
  )
}
function cog(p: Layer, x: number, y: number, r: number, shades: Color[], spokes = 8) {
  const [ink, mid, rim] = shades
  const teeth = spokes * 2
  for (let i = 0; i < teeth; i++) {
    const a = (PI * 2 * i) / teeth,
      dx = cos(a),
      dy = sin(a)
    const t = max(2, round(r * 0.15))
    const q = r + t * 0.63
    p.poly(
      ink,
      x + dx * r + dy * t * 0.55,
      y + dy * r - dx * t * 0.55,
      x + dx * q + dy * t * 0.55,
      y + dy * q - dx * t * 0.55,
      x + dx * q - dy * t * 0.55,
      y + dy * q + dx * t * 0.55,
      x + dx * r - dy * t * 0.55,
      y + dy * r + dx * t * 0.55,
    )
    if (dy < 0)
      p.line(
        x + dx * q + dy * t * 0.4,
        y + dy * q - dx * t * 0.4,
        x + dx * q - dy * t * 0.4,
        y + dy * q + dx * t * 0.4,
        mid,
      )
    if (!(i % 2)) {
      p.poly(
        ink,
        x + dy * t,
        y - dx * t,
        x + dx * (r - 1) + dy * t * 0.35,
        y + dy * (r - 1) - dx * t * 0.35,
        x + dx * (r - 1) - dy * t * 0.35,
        y + dy * (r - 1) + dx * t * 0.35,
        x - dy * t,
        y + dx * t,
      )
      p.line(x + dx * t + dy * t * 0.4, y + dy * t - dx * t * 0.4, x + dx * (r - t), y + dy * (r - t), mid)
    }
  }
  p.ring(x, y, r, r, ink, max(2, round(0.17 * r)))
  arch(p, x, y, r, mid)
  p.ring(x, y, r - 1, r - 1, mid)
  const inner = max(3, round(0.24 * r))
  p.oval(x, y, inner, inner, ink)
  p.ring(x, y, inner, inner, mid)
  p.ring(x, y, ceil(0.5 * inner), ceil(0.5 * inner), rim)
}
function smoke(p: Layer, x: number, y: number, dx: number, depth: number, shades: Color[]) {
  const [shadow, core, edge] = shades
  const lobes: number[][] = []
  let drift = 0
  for (let i = 0; i < depth; i++) {
    const r = round(i * 0.75) + roll(3, 6)
    drift += roll(-1, 1)
    const a = round(x + (i * dx + drift) * (i < 5 ? 0.7 : 1)),
      b = y - i * 3
    lobes.push([a, b, r], [a + roll(-5, 5), b + roll(-4, 4), r * 0.65])
  }
  for (const [a, b, r] of lobes) p.oval(a, b, ceil(r), ceil(0.74 * r), edge)
  for (const [a, b, r] of lobes) p.oval(a, b - 2, ceil(r), ceil(0.74 * r), core)
  for (const [a, b, r] of lobes) p.oval(a - 2, b - 2, ceil(0.8 * r), ceil(0.62 * r), shadow)
  for (const [a, b, r] of lobes) if (chance(35)) p.oval(a - 1, b - 2, ceil(0.5 * r), ceil(0.36 * r), core)
}
function london([sky, factory, stage]: Scene) {
  const [
    ink,
    soot,
    iron,
    steel,
    grey,
    rust,
    wood,
    brick,
    red,
    fire,
    orange,
    gold,
    cream,
    dust,
    fog,
    cloudy,
    haze,
    glint,
  ] = palette(
    '090e1c 121727 222333 30384a 4b5362 442331 653238 8d3d3a ae4739 db4a34 fa6a37 ff9c4a ffd17b b45e52 dc7055 593a45 84404a 7f6866',
  )
  sky.bands([iron, steel, cloudy, haze, dust, fog, orange, gold], [13, 28, 39, 48, 57, 69, 83])
  spark(sky, 228, 62, [red, fire, orange, gold], 33)
  sky.oval(228, 62, 22, 22, cream)
  for (const [x, y, w, h] of [
    [16, 32, 110, 8],
    [69, 44, 30, 3],
    [160, 36, 57, 6],
    [313, 32, 64, 12],
    [240, 42, 67, 6],
    [159, 53, 59, 4],
    [96, 59, 59, 3],
    [269, 52, 67, 5],
  ]) {
    cloud(sky, x, y, w, h, y < 40 ? cloudy : haze, y < 40 ? brick : fog)
  }
  for (const [x, y, w] of [
    [189, 47, 39],
    [237, 50, 64],
    [161, 61, 53],
    [167, 63, 72],
    [207, 70, 88],
    [222, 68, 42],
    [113, 65, 47],
  ])
    sky.line(x, y, x + w, y, y === 47 ? dust : orange)
  for (let x = 0; x < W; x += roll(7, 13)) {
    const y = roll(71, 85)
    sky.box(x, y, x + 14, 92, dust)
    sky.poly(dust, x, y, x + 7, y - 6, x + 14, y)
    sky.box(x + 2, y - roll(3, 11), x + 4, y, dust)
    if (chance(40)) sky.box(x + 9, y + 2, x + 10, y + 4, gold)
  }
  // The Palace of Westminster, with its spire still above the smoke.
  sky.box(77, 77, 191, 95, cloudy)
  for (let x = 84; x <= 183; x += 5) {
    sky.line(x, 72, x, 87, cloudy)
    sky.box(x - 1, 76, x + 1, 79, cloudy)
    sky.line(x + 2, 81, x + 2, 84, chance(33) ? red : wood)
  }
  for (const x of [89, 100, 111, 140, 155, 171, 182]) {
    const y = x === 100 ? 55 : 63
    sky.box(x - 3, y + 8, x + 3, 79, cloudy)
    sky.poly(cloudy, x - 3, y + 8, x, y, x + 3, y + 8)
    sky.line(x, y - 2, x, y + 4, cloudy)
    sky.line(x - 2, y + 11, x - 2, y + 16, haze)
  }
  const x = 139
  sky.box(x - 7, 54, x + 7, 89, iron)
  sky.box(x + 7, 54, x + 10, 86, wood)
  sky.box(x - 8, 50, x + 10, 54, iron)
  sky.box(x - 9, 49, x + 11, 50, iron)
  sky.poly(iron, x - 8, 48, x - 4, 39, x + 5, 39, x + 10, 48)
  sky.line(x + 5, 39, x + 10, 48, brick)
  sky.box(x - 3, 36, x + 4, 41, iron)
  sky.poly(iron, x - 3, 36, x, 25, x + 4, 36)
  sky.line(x, 21, x, 30, iron)
  sky.line(x - 2, 25, x + 2, 25, iron)
  for (const a of [-7, -4, 5, 9]) sky.line(x + a, 45, x + a, 52, iron)
  for (const a of [-4, -2, 0, 2, 4]) sky.line(x + a, 51, x + a, 53, dust)
  sky.oval(x, 62, 5, 5, gold)
  sky.ring(x, 62, 5, 5, orange)
  sky.path(iron, x - 3, 60, x, 62, x + 2, 59)
  sky.box(x - 8, 69, x + 10, 70, soot)
  for (let i = -5; i <= 5; i += 3) sky.line(x + i, 72, x + i, 84, wood)
  sky.line(x + 9, 56, x + 9, 68, brick)
  sky.line(x + 9, 71, x + 9, 82, brick)
  // Viaduct and row of mills along the Thames.
  sky.box(0, 92, W, 134, cloudy)
  for (let i = 0; i < 260; i++) {
    const a = roll(0, W),
      b = roll(93, 130)
    sky.line(
      a,
      b,
      a + roll(2, 13),
      b,
      abs(a - 221) < 26 ? (chance(45) ? fog : brick) : chance(55) ? wood : haze,
    )
  }
  for (let a = 7; a < W; a += 41) {
    arch(sky, a, 104, 20, iron, 3)
    sky.box(a + 18, 94, a + 23, 105, iron)
    sky.box(a + 16, 101, a + 25, 105, iron)
  }
  sky.box(0, 83, W, 87, iron)
  sky.line(0, 82, W, 82, rust)
  for (let a = 4; a < W; a += 4) sky.line(a, 80, a, 83, iron)
  sky.line(0, 80, W, 80, iron)
  for (const [a, y, w] of [
    [16, 36, 8],
    [48, 41, 6],
    [68, 58, 5],
    [96, 49, 4],
    [187, 63, 3],
    [268, 51, 4],
    [291, 38, 7],
    [330, 34, 9],
    [362, 46, 8],
  ]) {
    smoke(factory, a, y - 3, a === 187 ? -1 : -3, roll(8, 17), [iron, steel, cloudy])
    factory.poly(iron, a - w - 2, 99, a - w, y, a + w, y, a + w + 2, 99)
    factory.box(a - w - 1, y, a + w + 1, y + 3, soot)
    factory.line(a - w - 1, y, a + w + 1, y, wood)
    const sign = a < 200 ? 1 : -1
    factory.line(a + sign * (w - 1), y + 4, a + sign * w, 86, brick)
    for (let b = y + 5; b < 89; b += 7) {
      factory.line(a - w, b, a + w, b, soot)
      factory.line(a - 2, b - 3, a, b - 3, steel)
    }
  }
  for (const [start, end, top] of [
    [-9, 123, 72],
    [249, 391, 70],
  ]) {
    for (let a = start; a < end; a += 30) {
      const y = top + roll(-8, 12)
      factory.box(a, y, a + 29, 132, soot)
      factory.poly(soot, a, y, a + 23, y - 14, a + 29, y)
      factory.line(a, y, a + 23, y - 14, iron)
      factory.line(a + 23, y - 14, a + 29, y, brick)
      factory.line(a, y + 1, a + 29, y + 1, rust)
      for (let b = y + 5; b < 116; b += 11) {
        for (let u = a + 3; u < a + 27; u += 6) {
          factory.box(u - 1, b - 1, u + 4, b + 7, iron)
          const lit = chance(44)
          factory.box(u, b, u + 3, b + 5, lit ? brick : rust)
          factory.box(u, b + 2, u + 3, b + 5, lit ? fire : wood)
          if (lit) factory.line(u, b + 5, u + 3, b + 5, orange)
          factory.line(u + 2, b, u + 2, b + 5, soot)
          factory.line(u, b + 3, u + 3, b + 3, soot)
        }
      }
    }
  }
  // Riveted catwalk, crankshafts, a line of workers and the furnace wheel.
  for (const [x, y] of [
    [0, 97],
    [230, 111],
  ]) {
    factory.box(x, y, x + 154, y + 3, iron)
    factory.line(x, y, x + 154, y, steel)
    for (let a = x; a < x + 155; a += 17) {
      factory.line(a, y - 6, a, y, soot)
      factory.path(iron, a, y + 4, a + 8, y + 13, a + 17, y + 4)
    }
    factory.line(x, y - 6, x + 154, y - 6, soot)
  }
  factory.box(0, 111, W, 142, steel)
  factory.box(0, 113, W, 115, soot)
  for (const a of [73, 86, 110, 125, 144, 156, 166, 190, 218, 244, 267, 279, 293]) {
    spectator(factory, a, 134, roll(20, 29), a < 192 ? 1 : -1, [ink, iron, steel, brick], true)
  }
  for (const a of [111, 155, 243]) {
    factory.line(a, 135, a + 1, 102, ink)
    factory.poly(brick, a, 102, a - 15, 98, a - 22, 101, a - 18, 107, a - 9, 106, a, 107)
    factory.line(a - 18, 101, a - 13, 99, red)
    factory.line(a - 8, 103, a - 2, 104, red)
    factory.path(fire, a, 102, a - 14, 98, a - 21, 101)
  }
  factory.box(0, 129, W, 149, ink)
  factory.line(0, 130, W, 130, iron)
  factory.line(0, 133, W, 133, iron)
  for (let i = 0; i < W; i += 12) factory.dot(i, 132, steel)
  cog(factory, 300, 96, 30, [ink, steel, brick])
  cog(factory, 334, 116, 11, [ink, iron, wood], 6)
  cog(factory, 73, 109, 22, [ink, steel, wood], 6)
  cog(factory, 44, 85, 13, [ink, iron, rust], 5)
  factory.box(260, 93, 300, 99, soot)
  factory.line(260, 94, 300, 94, steel)
  factory.oval(300, 96, 2, 2, wood)
  factory.dot(301, 95, gold)
  factory.path(wood, 271, 90, 273, 84, 278, 77, 284, 72)
  factory.path(wood, 54, 99, 59, 93, 64, 90)
  factory.line(39, 103, 74, 107, iron)
  factory.line(39, 104, 74, 108, soot)
  for (const [a, b, u, v, s] of [
    [28, 26, 189, -2, 36],
    [26, 8, 331, -5, 23],
    [263, -2, 351, 41, 18],
    [283, -2, 333, 60, 4],
  ])
    chain(stage, a, b, u, v, s, soot, steel)
  // Cast-iron trusses: framing kept outside the main playing area.
  for (const d of [-1, 1]) {
    const x = d === 1 ? 44 : 339,
      u = x + 38 * d
    stage.poly(ink, x, 70, x, 45, u + 21 * d, -1, u + 37 * d, -1)
    stage.line(x, 68, u + 34 * d, 0, iron)
    stage.line(x, 49, u + 19 * d, 0, steel)
    for (let k = 0; k < 6; k++) stage.dot(x + (9 + k * 10) * d, 54 - k * 9, steel)
    for (const a of [x - d * 33, x]) {
      stage.box(a - 8, 0, a + 8, 139, ink)
      stage.box(a - 5, 0, a + 5, 139, soot)
      stage.line(a + d * 7, 0, a + d * 7, 139, steel)
      stage.line(a - d * 6, 0, a - d * 6, 139, iron)
      for (let y = 5; y < 140; y += 29) {
        stage.box(a - 10, y, a + 10, y + 6, ink)
        stage.line(a - 10, y, a + 10, y, iron)
        for (const u of [-7, -1, 6]) {
          stage.box(a + u - 1, y + 2, a + u + 1, y + 4, soot)
          stage.line(a + u - 1, y + 2, a + u, y + 2, steel)
          stage.dot(a + u + 1, y + 3, iron)
        }
      }
    }
    const b = x + d * 21
    stage.line(b, 43, b, 61, ink)
    stage.box(b - 4, 60, b + 4, 70, ink)
    stage.box(b - 3, 62, b + 3, 68, fire)
    stage.box(b - 2, 64, b + 2, 67, gold)
    stage.line(b, 64, b, 67, cream)
    stage.line(b - 5, 60, b + 5, 60, steel)
    stage.line(b - 2, 62, b - 2, 68, wood)
    stage.line(b + 2, 62, b + 2, 68, wood)
    stage.poly(ink, b - 6, 60, b - 2, 57, b + 2, 57, b + 6, 60)
    stage.box(x - 14, 127, x + 14, 142, soot)
    stage.line(x - 14, 127, x + 14, 127, steel)
    stage.line(x - 14, 129, x + 14, 129, ink)
  }
  stage.box(0, 140, W, H, soot)
  stage.line(0, 140, W, 140, glint)
  stage.line(0, 141, W, 141, ink)
  stage.box(0, 142, W, 160, steel)
  for (const [y, b] of [
    [142, 148],
    [149, 160],
  ]) {
    stage.line(0, y, W, y, grey)
    stage.line(0, b, W, b, ink)
    for (let a = -(y % 2) * 25; a < W + 45; a += 45) {
      const dx = round(((a - 192) * (b - y)) / 117)
      stage.line(a, y, a + dx, b, ink)
      stage.line(a + 1, y, a + dx + 1, b - 1, grey)
      for (const d of [-3, 3]) {
        stage.dot(a + d, y + 1, glint)
        stage.line(a + d, y + 2, a + d + 1, y + 2, iron)
        stage.dot(a + dx + d, b - 3, glint)
        stage.line(a + dx + d, b - 2, a + dx + d + 1, b - 2, iron)
      }
      for (let i = 0; i < 8; i++) {
        const u = roll(a + 6, a + 38),
          v = roll(y + 1, b - 1)
        stage.line(u, v, u + roll(1, 4), v, chance(65) ? iron : grey)
      }
    }
  }
  for (const a of [67, 315, 224])
    for (let i = 0; i < 22; i++) {
      const u = a + roll(-13, 13),
        y = roll(143, 157)
      stage.line(u, y, u + roll(0, 5), y, chance(65) ? glint : wood)
    }
  stage.line(0, 161, W, 161, grey)
  stage.line(0, 164, W, 164, steel)
  for (let a = 0; a < W; a += 22) {
    stage.path(iron, a, 179, a + 11, 165, a + 22, 179)
    stage.line(a, 165, a, 179, ink)
    stage.box(a - 1, 168, a + 1, 170, iron)
    stage.dot(a - 1, 168, grey)
  }
}
function fir(p: Layer, x: number, y: number, h: number, lean: number, shades: Color[]) {
  const [ink, mid, rim] = shades
  const trunk = max(1, round(h * 0.027)),
    tip = y - h
  const trunkX = (j: number) => round(x + lean * (1 - j / h) ** 1.7)
  for (let i = 0; i <= h; i++) {
    const a = trunkX(i)
    p.line(a - round((i / h) * trunk), tip + i, a + round((i / h) * trunk), tip + i, ink)
  }
  for (let i = 2; i < h * 0.87; i += roll(2, max(3, round(h / 12)))) {
    const a = trunkX(i)
    for (const side of [-1, 1]) {
      const l = round(((i * 0.25 + 1) * roll(62, 123)) / 100),
        u = a + l * side
      const base = round(tip + i + roll(-1, 1)),
        v = round(base + (l * roll(42, 90)) / 100)
      p.poly(ink, a, base, u, v, a, base + round(0.13 * h))
      p.line(a, base, u, v, mid)
      if (h > 32) {
        for (let n = 0; n < l; n += roll(1, 3)) {
          const b = round(base + ((v - base) * n) / l),
            k = a + n * side
          p.line(k, b - 1, k + side * 2, b + roll(2, 5), ink)
          if (chance(33)) p.line(k, b - 1, k + side * 2, b, mid)
          if (chance(18)) p.dot(k, b - 1, rim)
        }
      }
    }
  }
}
function peak(p: Layer, x: number, y: number, w: number, h: number, shades: Color[], side = 1) {
  const [base, shadow, rock, mid, light, snow] = shades
  // Jagged shoulder and alternating exposed rock faces.
  const points = [
    -60, 100, -53, 86, -47, 81, -46, 75, -38, 70, -34, 65, -30, 65, -25, 51, -21, 49, -15, 34, -12, 31, -10, 21,
    -7, 20, -5, 13, -3, 12, 0, 0, 4, 6, 5, 14, 7, 12, 12, 28, 16, 33, 20, 46, 23, 43, 30, 62, 34, 65, 36, 70,
    41, 74, 43, 82, 53, 91, 60, 100,
  ]
  function coords(data: number[]) {
    return data.map((v, i) => (i % 2 ? round(y + (h * v) / 100) : round(x + (side * w * v) / 100)))
  }
  function face(color: Color, ...data: number[]) {
    p.poly(color, ...coords(data))
  }
  function cut(color: Color, ...data: number[]) {
    p.path(color, ...coords(data))
  }
  face(base, ...points)
  face(shadow, 0, 0, 6, 26, 8, 42, 18, 65, 26, 74, 36, 96, -42, 100, -34, 79, -20, 62, -12, 32, -7, 21)
  face(
    rock,
    0,
    0,
    -1,
    22,
    -8,
    39,
    -6,
    43,
    -18,
    62,
    -17,
    71,
    -40,
    95,
    -47,
    96,
    -36,
    75,
    -31,
    70,
    -28,
    61,
    -23,
    54,
    -15,
    36,
    -10,
    24,
  )
  face(
    mid,
    ...points.slice(2, 32),
    -5,
    23,
    -12,
    34,
    -12,
    44,
    -16,
    48,
    -25,
    63,
    -29,
    65,
    -34,
    75,
    -43,
    80,
    -50,
    91,
  )
  face(light, ...points.slice(10, 32), -3, 16, -7, 22, -10, 31, -20, 51, -24, 54, -28, 66)
  face(snow, 0, 0, -5, 15, -7, 20, -10, 21, -12, 31, -15, 34, -20, 48, -16, 44, -12, 33, -8, 27, -5, 17, -4, 19)
  face(mid, 0, 0, 4, 6, 5, 14, 7, 12, 12, 28, 16, 33, 14, 38, 9, 29, 9, 36, 5, 26, 4, 29, 2, 21, 0, 18)
  face(light, 0, 0, 4, 6, 5, 14, 7, 12, 9, 23, 6, 18, 3, 22, 3, 13, 0, 8)
  face(rock, 11, 32, 21, 54, 22, 65, 27, 74, 21, 72, 17, 60)
  face(mid, 23, 43, 30, 62, 31, 71, 26, 60, 25, 63)
  face(rock, -2, 28, 6, 48, 10, 56, 16, 71, 9, 63, 6, 65, 4, 55, -5, 40)
  face(mid, -1, 13, -1, 27, -4, 31, -9, 50, -7, 36)
  face(rock, -16, 63, -5, 53, -8, 63, -10, 68, -15, 79, -32, 93)
  face(mid, -5, 53, -11, 63, -12, 70, -21, 78, -17, 69)
  cut(light, -14, 36, -17, 49, -24, 59, -27, 70, -37, 79)
  cut(light, -2, 15, -7, 36, -11, 42)
  cut(rock, 5, 14, 9, 37, 16, 52, 13, 53, 21, 68)
  cut(mid, 11, 28, 21, 50, 19, 50, 23, 59)
  cut(shadow, -4, 27, -12, 54, -16, 57, -18, 66, -22, 69, -27, 80)
  for (let n = 0; n < w * 0.42; n++) {
    const b = roll(30, 88),
      a = roll(-floor(b * 0.34), floor(b * 0.25))
    cut(
      a < 0 ? (chance(35) ? light : rock) : chance(25) ? rock : base,
      a,
      b,
      a + (a < 0 ? -1 : 1) * roll(0, 3),
      b + roll(0, 5),
    )
  }
}
function alps([alpine, lake, stage]: Scene) {
  const [
    ink,
    deep,
    navy,
    indigo,
    slate,
    mist,
    violet,
    blue,
    azure,
    ice,
    snow,
    white,
    teal,
    pine,
    leaf,
    stone,
    lilac,
    light,
    gold,
  ] = palette(
    '080f21 101833 18264b 273967 30477a 4d6698 695998 4579a9 61a4cb 8bd5e2 c4f1ed f2fff5 12455a 113048 2b7581 465275 9382c3 c5aded ffc28a',
  )
  alpine.bands([deep, navy, indigo, slate, violet, lilac, light], [11, 23, 32, 44, 54, 65])
  stars(alpine, 61, 52, [mist, lilac, ice])
  spark(alpine, 125, 46, [mist, blue, azure, ice], 28)
  alpine.oval(125, 46, 18, 18, snow)
  alpine.oval(125, 46, 16, 16, white)
  for (const [a, b, r] of [
    [122, 40, 3],
    [116, 44, 3],
    [125, 51, 5],
    [128, 36, 2],
    [136, 47, 3],
  ])
    alpine.oval(a, b, r, r, snow)
  // High winds pull the clouds into streamers, leaving a gap above the summit.
  for (const [x, y, w, h] of [
    [6, 21, 90, 12],
    [60, 32, 52, 7],
    [1, 47, 91, 8],
    [149, 22, 49, 7],
    [247, 26, 97, 14],
    [289, 41, 71, 11],
    [196, 41, 54, 5],
    [66, 53, 60, 4],
    [99, 43, 31, 4],
    [227, 55, 56, 5],
    [320, 57, 68, 10],
  ]) {
    cloud(alpine, x, y, w, h, y <= 27 ? navy : y < 48 ? indigo : slate, y <= 27 ? slate : y < 48 ? mist : lilac)
  }
  for (const [a, b, w] of [
    [112, 34, 25],
    [105, 47, 51],
    [133, 53, 47],
    [191, 46, 75],
    [286, 30, 37],
  ])
    alpine.line(a, b, a + w, b, b === 47 ? ice : lilac)
  cloud(alpine, 210, 17, 74, 13, deep, indigo)
  cloud(alpine, 275, 28, 56, 11, navy, slate)
  alpine.path(ice, 275, 24, 263, 34, 268, 34, 254, 51, 258, 49, 246, 62)
  alpine.path(white, 275, 25, 265, 33, 269, 33, 256, 50, 259, 48, 247, 62)
  alpine.path(ice, 264, 40, 272, 38, 278, 42, 290, 40)
  alpine.path(light, 268, 35, 261, 37, 260, 40, 249, 45)
  alpine.path(azure, 272, 28, 281, 24, 286, 25, 297, 21)
  alpine.path(azure, 253, 53, 246, 56, 243, 60, 235, 63)
  const far = [mist, violet, mist, lilac, light, snow],
    medium = [slate, indigo, mist, blue, azure, ice]
  peak(alpine, 89, 45, 115, 60, far, -1)
  peak(alpine, 154, 55, 93, 51, far)
  peak(alpine, 267, 58, 129, 48, far)
  peak(alpine, 316, 40, 144, 68, medium, -1)
  ridge(
    alpine,
    slate,
    106,
    3,
    252,
    92,
    267,
    75,
    283,
    66,
    291,
    48,
    297,
    52,
    309,
    51,
    317,
    53,
    324,
    47,
    344,
    60,
    361,
    76,
  )
  alpine.poly(
    blue,
    271,
    78,
    282,
    67,
    288,
    50,
    294,
    47,
    298,
    51,
    306,
    52,
    303,
    53,
    293,
    51,
    292,
    59,
    286,
    59,
    281,
    74,
  )
  alpine.path(ice, 281, 68, 288, 50, 294, 47, 298, 51, 306, 52, 310, 47)
  alpine.path(mist, 293, 53, 290, 68, 284, 75, 280, 82)
  alpine.poly(indigo, 306, 58, 311, 64, 312, 76, 298, 91, 296, 86, 303, 74)
  alpine.poly(mist, 295, 53, 303, 56, 297, 68, 294, 71, 296, 62)
  alpine.path(blue, 312, 50, 316, 47, 323, 49, 320, 54, 324, 61)
  peak(alpine, 70, 53, 157, 65, medium, -1)
  ridge(alpine, indigo, 110, 2, 57, 63, 74, 48, 80, 53, 97, 55, 106, 70, 123, 82, 137, 84, 152, 94)
  alpine.poly(mist, 93, 53, 101, 57, 105, 67, 111, 68, 114, 76, 105, 71, 98, 64, 95, 66)
  alpine.path(blue, 78, 50, 84, 54, 91, 53, 96, 54, 101, 57, 105, 67, 111, 68, 114, 76, 121, 78)
  alpine.poly(slate, 81, 56, 90, 61, 105, 83, 94, 77, 86, 61)
  peak(alpine, 193, 29, 169, 92, [indigo, navy, slate, blue, ice, snow])
  alpine.poly(blue, 174, 59, 178, 46, 181, 44, 182, 39, 186, 37, 189, 39, 183, 53, 174, 65)
  alpine.path(snow, 171, 59, 176, 50, 178, 45, 181, 43, 182, 38, 186, 36, 188, 38)
  alpine.poly(ice, 170, 67, 176, 52, 180, 45, 179, 51, 182, 48, 174, 60)
  alpine.poly(slate, 200, 47, 208, 53, 215, 52, 220, 64, 225, 60, 238, 76, 236, 84, 217, 71, 218, 82)
  alpine.poly(mist, 203, 51, 213, 55, 219, 64, 214, 62, 209, 60, 208, 63)
  alpine.path(azure, 197, 43, 206, 50, 210, 54, 215, 52, 220, 63, 224, 60, 232, 71)
  alpine.path(blue, 198, 45, 207, 63, 205, 65, 209, 72, 214, 78, 219, 85)
  alpine.poly(blue, 173, 69, 173, 61, 181, 58, 178, 62, 179, 63, 170, 73, 163, 83)
  alpine.path(azure, 192, 34, 189, 48, 184, 56, 181, 65, 176, 69, 173, 75)
  alpine.path(mist, 192, 45, 193, 56, 196, 61, 196, 67, 200, 75, 198, 78)
  alpine.path(slate, 193, 45, 198, 55, 202, 70, 205, 73, 208, 86)
  alpine.path(blue, 156, 81, 162, 69, 166, 68, 178, 51)
  peak(alpine, 141, 70, 111, 44, [navy, navy, indigo, mist, blue, azure])
  peak(alpine, 249, 67, 98, 53, [navy, navy, indigo, mist, blue, azure], -1)
  ridge(
    alpine,
    navy,
    127,
    2,
    0,
    40,
    55,
    63,
    80,
    84,
    120,
    89,
    149,
    98,
    193,
    94,
    223,
    101,
    261,
    89,
    321,
    68,
    383,
    56,
  )
  ridge(alpine, pine, 123, 2, 0, 67, 55, 84, 117, 91, 155, 103, 202, 105, 246, 93, 267, 96, 383, 50)
  for (let x = 17; x < W; x += 2) {
    const y = 104 - abs(x - 186) * 0.05
    alpine.line(x, y, x, y - roll(2, 7), pine)
  }
  alpine.box(0, 105, W, 141, teal)
  alpine.line(0, 105, W, 105, blue)
  for (let i = 0; i < 420; i++) {
    const a = roll(40, 335),
      b = roll(106, 137)
    const c =
      abs(a - 139) < 21 ? (chance(50) ? blue : azure) : abs(a - 190) < 12 ? pine : chance(24) ? blue : leaf
    alpine.line(a, b, a + roll(0, 11), b, c)
  }
  // A warm pocket of light on the opposite shore.
  for (const [x, y, w] of [
    [234, 102, 7],
    [244, 101, 6],
    [256, 104, 5],
    [224, 104, 5],
  ]) {
    alpine.box(x - w, y - 5, x + w, y + 2, navy)
    alpine.poly(deep, x - w - 1, y - 5, x - 2, y - 10, x + w + 2, y - 5)
    alpine.line(x - w - 1, y - 5, x - 2, y - 10, mist)
    for (let a = x - w + 1; a < x + w; a += 4) alpine.line(a, y - 3, a, y - 2, chance(60) ? gold : stone)
  }
  alpine.box(243, 88, 247, 100, navy)
  alpine.poly(deep, 242, 89, 245, 79, 248, 89)
  alpine.line(245, 91, 245, 93, gold)
  alpine.line(242, 89, 245, 80, blue)
  for (let x = 224; x < 260; x += 3) if (chance(40)) alpine.dot(x, 107, gold)
  lake.poly(pine, 0, 72, 84, 88, 126, 108, 164, 111, 122, 116, 124, 119, 0, 132)
  lake.poly(deep, 383, 72, 315, 84, 280, 108, 250, 115, 296, 116, 318, 127, 383, 127)
  for (const [a, b, h] of [
    [40, 95, 59],
    [74, 95, 50],
    [83, 101, 32],
    [92, 104, 39],
    [102, 108, 31],
    [113, 109, 23],
    [130, 111, 16],
    [138, 112, 9],
    [268, 113, 17],
    [278, 113, 22],
    [284, 115, 19],
    [298, 111, 33],
    [321, 104, 44],
    [337, 103, 61],
    [357, 109, 87],
  ]) {
    fir(lake, a, b, h, -round(h * 0.07), [deep, pine, teal])
  }
  ridge(lake, deep, 150, 3, 0, 87, 54, 97, 87, 119, 156, 127, 229, 135, 279, 122, 302, 121, 383, 91)
  for (let a = 0; a < W; a += roll(1, 4)) {
    const y = round(133 - abs(a - 195) * 0.08)
    lake.line(a, y + 3, a + roll(-3, 3), y - roll(1, 7), pine)
  }
  // The wind-blown tree and a glacial erratic frame the lake.
  fir(stage, 46, 145, 125, 22, [ink, deep, pine])
  fir(stage, 31, 141, 87, -7, [ink, navy, teal])
  fir(stage, 80, 142, 54, 6, [ink, pine, teal])
  fir(stage, 106, 139, 24, 1, [ink, pine, teal])
  fir(stage, 352, 141, 119, 7, [ink, deep, pine])
  fir(stage, 323, 143, 85, 10, [ink, pine, teal])
  stage.poly(
    ink,
    274,
    144,
    281,
    129,
    293,
    123,
    301,
    107,
    304,
    105,
    306,
    97,
    315,
    90,
    322,
    93,
    343,
    120,
    367,
    129,
    371,
    144,
  )
  stage.poly(
    navy,
    274,
    143,
    282,
    129,
    294,
    123,
    302,
    107,
    306,
    104,
    309,
    96,
    316,
    91,
    310,
    111,
    305,
    118,
    300,
    135,
    292,
    139,
  )
  stage.poly(pine, 316, 91, 322, 93, 336, 119, 315, 108, 307, 118)
  stage.poly(deep, 326, 109, 345, 125, 344, 138, 319, 130)
  stage.path(blue, 277, 139, 281, 129, 294, 123, 301, 107, 305, 105, 306, 97, 315, 90, 322, 93)
  stage.path(teal, 289, 131, 298, 125, 299, 118, 307, 113)
  stage.path(azure, 304, 106, 308, 98, 315, 92)
  stage.path(teal, 296, 122, 300, 120, 302, 114)
  ridge(
    stage,
    ink,
    172,
    2,
    0,
    128,
    56,
    133,
    98,
    136,
    131,
    134,
    164,
    140,
    249,
    137,
    282,
    134,
    323,
    138,
    383,
    128,
  )
  for (let a = 0; a < W; a += roll(2, 4)) {
    const y = roll(137, 141)
    const h = abs(192 - a) > 70 ? roll(3, 11) : roll(2, 5)
    stage.line(a, y, a + roll(1, 4), y - h, pine)
    if (chance(27)) {
      stage.line(a + 1, y - 1, a + 3, y - h, teal)
      stage.dot(a + 3, y - h, chance(54) ? violet : lilac)
    }
  }
  grottoFloor(stage, [ink, deep, navy, indigo, slate, blue], [[158, [slate, mist, blue]]])
  for (let a = 0; a < W; a += roll(6, 22)) {
    const y = roll(138, 142)
    stage.line(a, y, a + 8, y, teal)
    stage.line(a + 4, y + 1, a + 10, y + 1, leaf)
    stage.line(a + 6, 159, a + 11, 159, pine)
    for (let i = 0; i < 6; i++) {
      const u = a + roll(0, 9)
      stage.line(u, 160, u - 1, 160 + roll(1, 8), chance(50) ? teal : pine)
      stage.dot(u, 159, leaf)
    }
  }
}
function starburst(p: Layer, x: number, y: number, r: number, c: Color, tip: Color) {
  p.poly(
    c,
    x - r,
    y,
    x - 1,
    y - 1,
    x,
    y - r * 1.5,
    x + 1,
    y - 1,
    x + r,
    y,
    x + 1,
    y + 1,
    x,
    y + r * 1.5,
    x - 1,
    y + 1,
  )
  p.dot(x, y, tip)
}
function eternal([sky, ruins, stage]: Scene) {
  const [
    ink,
    deep,
    night,
    dusk,
    amethyst,
    plum,
    iris,
    lilac,
    violet,
    orchid,
    pink,
    salmon,
    amber,
    gold,
    light,
    white,
    brass,
    copper,
    iron,
    cyan,
    mint,
  ] = palette(
    '080820 100d29 1d1743 312056 48286a 68326e 64499a 9471d8 453793 a55091 ed73a1 ff9d8f ffab57 ffd87d ffeab6 fffff0 9f5453 c97856 49436e 64b5e9 bbf7f6',
  )
  sky.bands(
    [ink, deep, night, dusk, amethyst, plum, orchid, pink, salmon, gold],
    [12, 22, 35, 48, 60, 69, 78, 87, 97],
    3,
  )
  for (const d of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const x = 192 + d * (34 + i * 11),
        u = x + d * roll(6, 24),
        t = roll(-34, 17),
        b = roll(52, 75)
      const c = chance(55) ? dusk : amethyst
      sky.poly(c, x, t, u, t, x + (192 - x) * 0.26, b)
    }
  }
  stars(sky, 219, 87, [iris, lilac, salmon, white])
  for (const [x, y, r] of [
    [98, 57, 3],
    [153, 36, 2],
    [244, 43, 3],
    [281, 25, 2],
    [264, 68, 1],
    [107, 21, 2],
    [141, 63, 1],
    [237, 71, 2],
  ]) {
    starburst(sky, x, y, r, lilac, white)
  }
  for (const [x, y, l] of [
    [72, 29, 19],
    [122, 46, 23],
    [148, 20, 14],
    [270, 55, 32],
    [231, 31, 20],
    [321, 53, 34],
  ]) {
    sky.line(x, y, x + l, y - l * 0.65, iris)
    sky.line(x, y, x + l * 0.4, y - l * 0.26, pink)
    sky.dot(x, y, white)
  }
  const x = 192,
    y = 58
  // An occultation framed by concentric rings and a broken astrolabe.
  spark(sky, x, y, [plum, orchid, pink, salmon, amber, gold], 31)
  for (let k = 0; k < 48; k++) {
    const a = (k * PI) / 24,
      dx = cos(a),
      dy = sin(a)
    const l = k % 6 === 0 ? 41 : k % 3 === 0 ? 34 : roll(23, 29)
    sky.line(x + dx * 18, y + dy * 18, x + dx * l, y + dy * l, k % 3 ? amber : gold)
    if (k % 6 === 0) sky.dot(x + dx * 44, y + dy * 44, light)
    if (k % 12 === 0) {
      sky.poly(
        amber,
        x + dx * 31,
        y + dy * 31,
        x + dx * 38 + dy * 2,
        y + dy * 38 - dx * 2,
        x + dx * 47,
        y + dy * 47,
        x + dx * 38 - dy * 2,
        y + dy * 38 + dx * 2,
      )
      sky.line(x + dx * 32, y + dy * 32, x + dx * 44, y + dy * 44, light)
    }
  }
  sky.ring(x, y, 36, 36, copper)
  sky.ring(x, y, 32, 32, gold)
  sky.ring(x, y, 26, 26, salmon)
  sky.ring(x, y, 24, 24, light)
  sky.ring(x, y, 59, 11, pink)
  sky.ring(x, y, 75, 7, orchid)
  sky.oval(x, y, 21, 21, white)
  sky.oval(x, y, 19, 19, amber)
  sky.oval(x, y, 18, 18, ink)
  sky.ring(x, y, 17, 17, night)
  sky.oval(x - 1, y + 2, 15, 15, deep)
  sky.oval(x - 1, y - 1, 16, 16, ink)
  for (let i = 0; i < 20; i++) {
    const a = roll(-14, 14),
      b = roll(-14, 14)
    if (a * a + b * b < 200) sky.dot(x + a, y + b, chance(60) ? dusk : iris)
  }
  starburst(sky, x + 13, y + 14, 5, light, white)
  for (const [a, b] of [
    [135, 55],
    [240, 52],
    [229, 67],
    [165, 68],
  ]) {
    sky.oval(a, b, 2, 2, gold)
    sky.dot(a - 1, b - 1, white)
    sky.dot(a, b + 1, copper)
  }
  // Floating fragments are silhouetted against the aurora.
  for (const [a, b, r] of [
    [83, 27, 5],
    [110, 61, 4],
    [140, 40, 4],
    [147, 74, 3],
    [128, 81, 5],
    [220, 26, 2],
    [248, 31, 4],
    [268, 59, 5],
    [288, 48, 2],
    [303, 72, 6],
  ]) {
    sky.poly(night, a - r, b - 1, a, b - r, a + r, b - 2, a + 1, b + r)
    sky.poly(iris, a - r, b - 1, a, b - r, a + r, b - 2, a, b)
    sky.line(a, b - r, a + r, b - 2, lilac)
  }
  for (let a = -12; a < W; a += roll(9, 17)) {
    const top = roll(90, 106) - round(abs(a - 192) * 0.09) + (abs(a - 192) < 35 ? 17 : 0)
    sky.box(a, top, a + 12, 122, plum)
    if (chance(60)) {
      sky.poly(plum, a, top, a + 6, top - 15, a + 12, top)
      sky.line(a + 6, top - 18, a + 6, top, plum)
    }
    for (let i = 0; i < 5; i++) sky.dot(a + roll(1, 10), top + roll(2, 15), orchid)
  }
  // From a classical portico and multi-storey pagoda to a cathedral and a modern skyline.
  for (let a = 75; a <= 124; a += 7) {
    sky.box(a, 76, a + 2, 115, dusk)
    sky.line(a + 3, 76, a + 3, 104, iris)
    sky.box(a - 1, 77, a + 3, 79, dusk)
  }
  sky.poly(night, 71, 73, 99, 62, 129, 73, 129, 76, 71, 76)
  sky.path(lilac, 71, 73, 99, 62, 129, 73)
  sky.line(71, 75, 128, 75, iris)
  sky.poly(dusk, 85, 72, 99, 66, 116, 72)
  sky.path(orchid, 90, 71, 99, 67, 110, 71)
  for (let i = 0; i < 4; i++) {
    const a = 143,
      b = 79 + i * 9,
      r = 8 + i * 3
    sky.box(a - r + 5, b, a + r - 5, b + 10, dusk)
    sky.poly(
      night,
      a - r - 2,
      b - 3,
      a - r + 3,
      b - 2,
      a,
      b - 7,
      a + r - 3,
      b - 2,
      a + r + 2,
      b - 3,
      a + r,
      b + 1,
      a - r,
      b + 1,
    )
    sky.path(iris, a - r - 2, b - 3, a - r + 2, b - 2, a, b - 7, a + r - 2, b - 2, a + r + 2, b - 3)
    sky.line(a - r + 2, b + 1, a + r - 2, b + 1, plum)
    for (let u = a - r + 7; u < a + r - 5; u += 4) sky.line(u, b + 2, u, b + 3, orchid)
  }
  sky.line(143, 65, 143, 79, night)
  sky.dot(143, 66, amber)
  for (const [a, b, w] of [
    [273, 66, 8],
    [287, 55, 5],
    [298, 78, 7],
    [310, 50, 6],
    [332, 64, 11],
  ]) {
    sky.box(a - w, b, a + w, 108, night)
    sky.line(a, b - 11, a, b, night)
    sky.line(a - w, b, a - w, 103, iris)
    sky.box(a - w + 2, b - 4, a + w - 2, b, dusk)
    for (let h = b + 2; h < 101; h += 4)
      for (let u = a - w + 2; u < a + w; u += 3) if (chance(50)) sky.dot(u, h, lilac)
  }
  sky.poly(dusk, 224, 90, 245, 76, 266, 90, 266, 116, 224, 116)
  sky.path(iris, 224, 90, 245, 76, 266, 90)
  sky.ring(245, 91, 5, 5, orchid)
  sky.ring(245, 91, 2, 2, pink)
  for (const a of [228, 262]) {
    sky.box(a - 5, 79, a + 5, 114, dusk)
    sky.poly(night, a - 5, 80, a, 64, a + 5, 80)
    sky.line(a, 60, a, 81, night)
    sky.line(a - 5, 79, a, 64, orchid)
    sky.line(a - 3, 82, a - 3, 94, iris)
    sky.line(a - 4, 81, a + 4, 81, lilac)
    for (const k of [-1, 2]) sky.line(a + k, 84, a + k, 89, plum)
  }
  sky.box(0, 106, W, 148, dusk)
  for (let i = 0; i < 130; i++) {
    const a = roll(0, W),
      b = roll(105, 127)
    sky.line(a, b, a + roll(0, 9), b, chance(50) ? amethyst : plum)
  }
  // Circular tiers and stair between the worlds.
  ruins.oval(192, 142, 172, 28, night)
  for (const r of [131, 155, 176]) {
    ruins.ring(192, 142, r, round(r * 0.176), amethyst)
    ruins.ring(192, 143, r, round(r * 0.176), iron)
  }
  for (let k = 0; k < 11; k++) {
    const y = 104 + 3 * k,
      r = 22 + 4 * k
    ruins.box(192 - r, y, 192 + r, y + 2, night)
    ruins.line(192 - r, y, 192 + r, y, k <= 1 ? iris : iron)
    ruins.line(192 - k * 1.6, y, 192 + k * 1.6, y, k <= 4 ? brass : amethyst)
    ruins.line(182 - r, y - 1, 192 - r, y - 1, dusk)
    ruins.line(192 + r, y - 1, 202 + r, y - 1, dusk)
    ruins.dot(192 - r, y, brass)
    ruins.dot(192 + r, y, brass)
  }
  for (const d of [-1, 1]) {
    for (let n = 0; n < 4; n++) {
      const a = 192 + d * (36 + 27 * n),
        y = 107 + 4 * n
      pillar(ruins, a, y - 7, 14, 4, [ink, deep, night, dusk, iris, orchid], -d)
      ruins.poly(iris, a - 3, y - 7, a, y - 16, a + 3, y - 7, a, y - 3)
      ruins.poly(dusk, a, y - 16, a + 3, y - 7, a, y - 3)
      ruins.path(lilac, a - 3, y - 7, a, y - 16, a + 3, y - 7)
      ruins.dot(a - 1, y - 9, pink)
    }
  }
  // Outer frame: the orbit is a proscenium, decorated with a gold and blue mosaic.
  for (let r = 113; r < 155; r++)
    arch(ruins, 192, 113, r, [deep, night, dusk, night, deep][min(4, floor((r - 113) / 6))])
  for (const [r, c] of [
    [113, brass],
    [114, copper],
    [119, amethyst],
    [121, iris],
    [122, deep],
    [129, amethyst],
    [131, copper],
    [139, dusk],
  ])
    arch(ruins, 192, 113, r, c)
  for (let i = 0; i <= 40; i++) {
    const a = (i * PI) / 40,
      dx = cos(a),
      dy = sin(a)
    ruins.line(192 + 115 * dx, 113 - 115 * dy, 192 + 132 * dx, 113 - 132 * dy, deep)
    const x = 192 + 126 * cos(a + PI / 80),
      y = 113 - 126 * sin(a + PI / 80)
    if (i % 2 === 0) starburst(ruins, x, y, 2, brass, gold)
  }
  stage.box(0, 0, 50, 139, deep)
  stage.box(334, 0, 383, 139, deep)
  for (const d of [1, -1]) {
    const a = 192 - d * 130,
      b = a + d * 31
    pillar(stage, a, -4, 143, 13, [ink, deep, night, dusk, iris, amber], d)
    stage.box(a - 15, 21, a + 15, 31, deep)
    for (let k = 0; k < 6; k++)
      stage.line(a - 16, 21 + k, a + 16, 21 + k, [night, brass, amethyst, dusk, iron, deep][k])
    for (let i = -2; i <= 2; i++) stage.dot(a + i * 6, 28, copper)
    chain(stage, a, 36, b, 60, 10, deep, brass)
    chain(stage, b, 60, b + d * 32, -4, 9, deep, brass)
    stage.line(b, 60, b, 68, copper)
    stage.ring(b, 73, 7, 7, brass)
    stage.ring(b, 73, 8, 8, deep)
    stage.poly(gold, b - 4, 73, b, 65, b + 4, 73, b, 81)
    stage.poly(cyan, b - 3, 73, b, 67, b + 3, 73, b, 79)
    stage.poly(violet, b - 3, 73, b, 73, b + 3, 73, b, 79)
    stage.line(b, 69, b, 74, mint)
    stage.line(b, 81, b, 85, copper)
    starburst(stage, b, 86, 1, gold, white)
    const u = a - d * 36
    pillar(stage, u, -7, 151, 16, [ink, deep, night, dusk, iron, brass], d)
    // Toothed wing inlays carved into each column.
    for (let j = 0; j < 6; j++) {
      const t = 41 + 6 * j
      stage.poly(amethyst, a - 7 * d, t, a + 5 * d, t + 8, a + 5 * d, t + 13, a - 7 * d, t + 4)
      stage.line(a - 6 * d, t + 1, a + 4 * d, t + 8, j % 2 ? brass : copper)
    }
    stage.path(brass, a - 6, 95, a, 104, a + 6, 95, a, 84, a - 6, 95)
    stage.path(iris, a - 3, 95, a, 100, a + 3, 95, a, 89, a - 3, 95)
    stage.dot(a, 95, gold)
    stage.path(iron, a - 7, 108, a, 115, a + 7, 108)
    stage.path(iron, a - 7, 113, a, 120, a + 7, 113)
  }
  marble(stage, [ink, deep, night, dusk, iron, iris], amethyst)
  for (const [r, c] of [
    [24, amethyst],
    [48, iris],
    [53, amethyst],
    [70, brass],
    [75, dusk],
    [92, iris],
    [98, brass],
    [133, iron],
  ]) {
    stage.ring(192, 150, r, round(r * 0.09), c)
  }
  for (const d of [-1, 1]) {
    stage.poly(amethyst, 192 + 54 * d, 150, 192 + 87 * d, 147, 192 + 115 * d, 150, 192 + 87 * d, 153)
    stage.path(
      brass,
      192 + 54 * d,
      150,
      192 + 87 * d,
      147,
      192 + 115 * d,
      150,
      192 + 87 * d,
      153,
      192 + 54 * d,
      150,
    )
    stage.line(192 + 80 * d, 150, 192 + 94 * d, 150, copper)
  }
  stage.path(copper, 146, 151, 192, 146, 238, 151, 192, 155, 146, 151)
  stage.line(178, 151, 206, 151, brass)
  stage.line(0, 162, W, 162, brass)
}

// Additional stages share construction tools. The landmarks, horizons, weather,
// stage lighting, audience and playfield materials are keyed per site.
const horizons: Record<number, string> = {
  2: '142740 295171 478384 82b38a f1d987 fff5ae 366462 284249 536c52 9da567',
  3: '452447 853753 ba4849 ef7354 f9ac6b ffe399 b6624d 65324a ab5944 ec985a',
  4: '15203d 253761 3d5582 6683ac 8ab3d7 c7eaf1 57405b 42253e 9b5239 fbb350',
  5: '10263c 174951 296770 57928a 8ac1a7 f7edac 31626a 274047 46757b b7daaf',
  6: '342744 57405b 884f66 ad686f df9069 f7d483 804d62 4c334f 815366 ca7a5a',
  7: '1c2548 334873 566790 7786a9 a2b5d0 ffecc7 556491 363555 7478a0 b2d1ed',
  8: '162d3c 21554f 438067 7a9253 c1c764 ffe292 507d59 284344 3e6c4c 92ad5e',
  9: '130e2d 24194a 4c326a 744784 916aa9 e5d7ff 4c3573 342150 72508f ab8ed4',
  12: '10172d 1c2943 2f4661 475573 597487 cdb28a 344062 222544 445771 648094',
  13: '0a0b30 141d45 26316d 384385 665885 b7e1ff 31386d 22234b 435291 7487b1',
  14: '351634 763450 b4454a e67350 f5a956 ffe296 a64446 5b273b 90344a eb715a',
  15: '21354c 2f5e73 5a94a3 8ac0bc caddc1 fbe7ba 59918b 2c535e 416c77 97bfb4',
  16: '210f30 522344 833458 ae555e de865a ffdb8e 874761 4b203c 8d4447 d48153',
  17: '371c49 65366a a3516b df7164 ffac68 ffe0a0 944564 573153 a75063 f19968',
  18: '0b1426 162634 214052 365b60 477272 96ddd7 285361 1c3141 39525b 769694',
  19: '180c26 33152f 572843 803944 a85443 ffb372 702d43 3f1c38 823344 ba6248',
  20: '291a34 4a283c 81433c b76548 e19452 fbc373 7a3e3b 452439 7b4943 bd8261',
  21: '100e35 27204c 4d356a 705186 a26c83 fde4aa 4f336b 322451 735186 b59ecc',
  22: '330f29 69122f a72b35 cf4437 f57937 ffd273 852839 48152c 8a3439 d65c39',
  23: '131336 272357 493869 6f5284 9c739d f6e0d1 594573 332752 625075 a790b5',
  24: '321635 68253b 974052 cc6047 ef9862 fdd088 9d4d4f 5f2c46 9c534f d9845d',
  25: '09091e 16102e 271941 492660 743584 ffaddf 4f2269 251337 623071 b85baf',
}
function extra(id: number, [sky, m, base]: Scene) {
  const hues = palette(horizons[id])
  const [top, lo, med, br, hot, sun, far, shade, facade, lip] = hues
  const [black, ink, deep, stone, mid, sparkle] = [0x0b0a1b, 0x18132b, 0x252139, shade, facade, lip]
  const wall = [black, ink, deep, stone, mid, sparkle],
    seats = [black, ink, stone, mid]
  const glow = [0xa3403c, 0xe2673c, 0xffb35b, 0xffe79c]
  const snow = id === 7,
    night = [7, 9, 12, 13, 18, 21, 23, 25].includes(id)
  const sx = (
    {
      2: 241,
      3: 175,
      4: 165,
      5: 188,
      6: 264,
      7: 260,
      8: 190,
      9: 240,
      12: 268,
      13: 221,
      14: 247,
      15: 126,
      16: 192,
      17: 147,
      18: 201,
      19: 197,
      20: 213,
      21: 192,
      22: 221,
      23: 192,
      24: 125,
      25: 192,
    } as Record<number, number>
  )[id]
  const sy = id === 13 ? 47 : id === 15 ? 52 : 65
  sky.bands([top, lo, med, br, hot], [27, 47, 69, 90, H], 3)
  if (night) stars(sky, 120, 84, [med, br, hot])
  if (id !== 25 && id !== 18 && id !== 9) {
    const radius = night ? 15 : 20
    sky.oval(sx, sy, radius + 1, radius + 1, hot)
    sky.oval(sx, sy, radius, radius, sun)
    if (id === 21 || id === 23) sky.oval(sx - 4, sy - 3, radius - 1, radius - 1, lo)
  }
  for (let j = 0; j < 7; j++) {
    const x = roll(-5, 330),
      y = roll(31, 77)
    cloud(sky, x, y, roll(19, 87), roll(3, 8), j % 2 ? lo : med, j % 2 ? med : br)
  }
  ridge(sky, far, 145, 5, 0, 91, 61, 81, 98, 90, 126, 78, 185, 99, 229, 88, 264, 92, 306, 72, 347, 79, 384, 72)
  ridge(sky, shade, 145, 4, 0, 89, 81, 103, 112, 98, 154, 105, 209, 100, 247, 94, 266, 96, 320, 86, 384, 93)
  const river = (y: number, water: Color, edge: Color, lit: Color) => {
    sky.box(0, y, W, 142, water)
    for (let i = 0; i < 125; i++) {
      const x = roll(0, W),
        v = roll(y + 1, 139)
      sky.line(x, v, x + roll(1, 14), v, chance(40) ? edge : shade)
    }
    for (let i = 0; i < 41; i++) {
      const v = roll(y + 1, 140),
        x = sx + roll(-18, 18)
      sky.line(x, v, x + roll(1, 11), v, chance(33) ? lit : edge)
    }
  }
  const house = (
    p: Layer,
    x: number,
    y: number,
    w: number,
    h: number,
    face: Color,
    shadow: Color,
    cap: Color,
    lit: Color,
    peak = true,
  ) => {
    const top = y - h,
      r = roll(4, 12)
    p.box(x, top, x + w, y, shadow)
    p.box(x + 2, top + 1, x + w - 2, y, face)
    p.line(x + w - 1, top, x + w - 1, y, cap)
    if (peak) {
      p.poly(shadow, x - 2, top, x + floor(w / 2), top - r, x + w + 2, top)
      p.line(x + floor(w / 2), top - r, x + w + 1, top, cap)
      if (w >= 17) p.box(x + 3, top - r, x + 5, top - 2, shadow)
    } else p.line(x - 1, top, x + w + 1, top, cap)
    for (let xx = x + 3; xx < x + w - 2; xx += 6)
      for (let yy = top + 4; yy < y - 6; yy += 9) {
        const c = chance(night ? 34 : 18) ? lit : shadow
        p.box(xx, yy, xx + 2, yy + 4, shadow)
        p.box(xx, yy, xx + 1, yy + 3, c)
        p.line(xx - 1, yy + 5, xx + 3, yy + 5, shadow)
      }
    if (snow) p.line(x - 1, top, x + w + 1, top, sun)
  }
  const town = (
    p: Layer,
    y: number,
    from: number,
    to: number,
    height: number,
    face: Color,
    shadow: Color,
    cap: Color,
  ) => {
    for (let x = from; x < to; ) {
      const w = roll(12, 24)
      house(p, x, y, w, roll(13, height), face, shadow, cap, sun)
      x += w
    }
  }
  const spire = (
    p: Layer,
    x: number,
    y: number,
    h: number,
    w: number,
    face: Color,
    shadow: Color,
    cap: Color,
  ) => {
    const b = y - h + 22
    p.box(x - w, b, x + w, y, shadow)
    p.box(x + 1, b, x + w - 2, y, face)
    p.line(x + w - 1, b, x + w - 1, y, cap)
    p.poly(shadow, x - w - 2, b, x - 2, b - 10, x, b - 26, x + 2, b - 10, x + w + 2, b)
    p.path(cap, x, b - 23, x + 2, b - 10, x + w + 2, b)
    p.line(x - w - 2, b + 2, x + w + 2, b + 2, cap)
    p.line(x, b - 29, x, b - 23, shadow)
    p.line(x - 2, b - 27, x + 2, b - 27, shadow)
    if (w > 5) {
      p.oval(x, b + 11, w - 2, w - 2, face)
      p.ring(x, b + 11, w - 3, w - 3, cap)
      p.line(x, b + 11, x - 2, b + 7, cap)
      p.line(x, b + 11, x + 3, b + 10, cap)
    }
    for (let i = 0; i < 3; i++) p.line(x - 4 + i * 4, b + 20, x - 4 + i * 4, b + 26, cap)
  }
  const lamp = (p: Layer, x: number, y: number, h: number) => {
    p.box(x - 2, y - h, x + 2, y, black)
    p.line(x + 1, y - h, x + 1, y, mid)
    p.box(x - 4, y - 5, x + 4, y, ink)
    const k = y - h - 5
    p.poly(black, x - 6, k - 5, x, k - 10, x + 6, k - 5, x + 4, k + 6, x - 4, k + 6)
    p.box(x - 4, k - 4, x + 4, k + 4, glow[1])
    p.box(x - 2, k - 4, x + 2, k + 3, glow[3])
    p.line(x, k - 4, x, k + 4, ink)
    p.line(x - 5, k + 5, x + 5, k + 5, lip)
  }
  const rail = (p: Layer, y: number, step = 14) => {
    p.box(0, y, 384, y + 3, ink)
    p.line(0, y, 384, y, mid)
    for (let x = 0; x < 384; x += step) {
      p.box(x, y + 1, x + 3, 141, ink)
      p.line(x + 3, y + 2, x + 3, 141, shade)
      if (x % (step * 4) === 0) {
        p.box(x - 2, y - 3, x + 5, 141, black)
        p.oval(x + 1, y - 5, 3, 3, stone)
      }
    }
  }
  const canopy = (p: Layer, x: number, y: number, r: number, a: Color, b: Color, c: Color) => {
    for (let j = 0; j < 16; j++) {
      const nx = x + roll(-r, r),
        ny = y + roll(-12, 10) + round(abs(x - nx) * 0.16),
        w = roll(6, 15)
      p.oval(nx, ny - 2, w, 6, c)
      p.oval(nx, ny, w + 1, 7, b)
      p.oval(nx, ny + 3, w, 5, a)
      for (let i = 0; i < 17; i++) {
        const u = nx + roll(-w, w),
          v = ny + roll(-6, 6)
        p.line(u, v, u + roll(0, 2), v, chance(15) ? c : b)
      }
    }
  }
  const tree = (p: Layer, x: number, y: number, h: number, w: number) => {
    const v = y - h
    p.poly(ink, x - w - 4, y, x - 4, v + 35, x - 8, v, x + 4, v, x + 3, y - 15, x + w + 6, y)
    p.path(shade, x + 2, v, x + 1, y - 19, x + 6, y)
    for (let i = 0; i < 6; i++) {
      const dx = roll(-32, 32),
        dy = roll(3, 24)
      p.poly(ink, x, v + 43, x + dx, v + dy, x + dx * 0.5, v + dy + 6, x, v + 30)
    }
    canopy(p, x, v, w * 4, ink, shade, facade)
  }
  const portico = (p: Layer, x: number, y: number, w: number, h: number) => {
    const left = x - w,
      right = x + w,
      top = y - h
    p.poly(ink, left - 5, top, x, top - 17, right + 5, top)
    p.poly(shade, left, top - 1, x, top - 14, right, top - 1)
    p.path(lip, left - 5, top - 1, x, top - 18, right + 5, top - 1)
    p.box(left - 4, top, right + 4, top + 7, ink)
    p.line(left - 3, top + 2, right + 3, top + 2, mid)
    for (let j = 0; j < 6; j++)
      pillar(
        p,
        left + 4 + round((j * (2 * w - 8)) / 5),
        top + 7,
        h - 7,
        min(5, floor(w / 8)),
        wall,
        j < 3 ? 1 : -1,
      )
    for (let j = 0; j < 3; j++) {
      p.box(left - j * 3, y + j * 3, right + j * 3, y + j * 3 + 2, ink)
      p.line(left - j * 3, y + j * 3, right + j * 3, y + j * 3, stone)
    }
  }
  const pagoda = (p: Layer, x: number, y: number, n: number, color: Color, rim: Color) => {
    for (let j = 0; j < n; j++) {
      const w = 34 - j * 5,
        b = y - j * 16
      p.box(x - w + 12, b - 14, x + w - 12, b, color)
      for (let k = x - w + 15; k < x + w - 12; k += 5) p.box(k, b - 11, k + 1, b - 6, rim)
      p.poly(
        color,
        x - w - 2,
        b - 19,
        x - w + 7,
        b - 16,
        x - 9,
        b - 22,
        x,
        b - 28,
        x + 9,
        b - 22,
        x + w - 7,
        b - 16,
        x + w + 2,
        b - 19,
        x + w - 5,
        b - 12,
        x - w + 5,
        b - 12,
      )
      p.path(
        rim,
        x - w - 2,
        b - 20,
        x - w + 7,
        b - 17,
        x - 9,
        b - 23,
        x,
        b - 29,
        x + 9,
        b - 23,
        x + w - 7,
        b - 17,
        x + w + 2,
        b - 20,
      )
      p.line(x - w + 3, b - 12, x + w - 3, b - 12, rim)
    }
    p.line(x, y - 16 * n - 11, x, y - 16 * n - 22, color)
  }
  const bridge = (p: Layer, y: number, shadow: Color, cap: Color) => {
    for (let x = 0; x < W + 45; x += 49) {
      arch(p, x, y, 25, shadow, 4)
      p.line(x - 25, y, x - 25, 139, shadow)
      p.line(x + 25, y, x + 25, 139, shadow)
      p.box(x - 26, y - 28, x + 26, y - 25, shadow)
      p.line(x - 26, y - 28, x + 26, y - 28, cap)
      p.line(x + 23, y - 28, x + 23, y, shadow)
      p.line(x + 22, y - 28, x + 22, y, shadow)
    }
  }
  const dome = (p: Layer, x: number, y: number, w: number, col: Color, edge: Color) => {
    p.box(x - w, y - 16, x + w, y, col)
    p.oval(x, y - 16, w, w, col)
    for (const sign of [-1, 1]) {
      p.path(edge, x, y - w - 16, x + sign * w * 0.5, y - w * 0.54 - 16, x + sign * w * 0.65, y - 17)
      p.path(edge, x, y - w - 16, x + sign * w * 0.8, y - w * 0.64 - 16, x + sign * w, y - 17)
    }
    p.box(x - 3, y - w - 23, x + 3, y - w - 16, col)
    p.line(x, y - w - 31, x, y - w - 19, col)
    p.line(x - w - 1, y - 16, x + w + 1, y - 16, edge)
    for (let j = x - w + 4; j < x + w; j += 6) p.line(j, y - 13, j, y - 9, edge)
  }
  const viewers = (n: number, hat = false) => {
    for (let j = 0; j < n; j++) {
      const x = roll(24, 361)
      spectator(m, x, 140, roll(13, 24), x < 192 ? 1 : -1, seats, hat)
    }
  }

  const bookcase = (x: number, w: number) => {
    m.box(x - 2, 13, x + w + 1, 140, black)
    for (let y = 24; y < 133; y += 19) {
      for (let xx = x + 3; xx < x + w - 5; ) {
        const a = roll(2, 5),
          b = roll(7, 16),
          c = [shade, deep, 0x653440, 0x683e36, 0x4e474b][roll(0, 4)]
        m.box(xx, y + 13 - b, xx + a - 1, y + 13, c)
        m.line(xx, y + 13 - b, xx + a - 2, y + 13 - b, facade)
        if (chance(55)) m.line(xx, y + 10, xx + a - 1, y + 10, facade)
        xx += a + 1
      }
      m.box(x - 1, y + 14, x + w, y + 16, shade)
      m.line(x - 1, y + 14, x + w, y + 14, facade)
    }
    for (const xx of [x - 2, x + w - 3]) {
      m.box(xx, 13, xx + 4, 140, ink)
      m.line(xx, 14, xx, 140, facade)
    }
  }
  const curtains = (p: Layer, x: number, y: number, w: number, dir: number) => {
    for (let i = 0; i < 7; i++) {
      const a = x + ((i - 1) * dir * w) / 7,
        b = x + ((i + 1) * dir * w) / 7
      const mark = x + dir * w * 0.24,
        k = y + 92 - i * 7
      p.poly(
        [0x37182d, 0x591832, 0x822039, 0xa72a36, 0x851d36, 0x4a1c38, 0x792138][i],
        a,
        y,
        b,
        y,
        mark + dir * i * 3,
        k,
        x + dir * i * 3,
        y + 135,
        x,
        y + 135,
        mark + dir * (i - 1) * 3,
        k,
      )
      p.line(b, y, mark + dir * i * 3, k, 0x5a1934)
    }
  }
  const vessels = (x: number, y: number, n: number) => {
    for (let j = 0; j < n; j++) {
      const a = x + j * 10,
        b = roll(13, 22),
        color = chance(45) ? 0x763241 : 0xa54835
      m.oval(a, y - b * 0.48, 6, floor(0.48 * b), ink)
      m.oval(a + 1, y - b * 0.48, 4, floor(0.42 * b), color)
      m.box(a - 3, y - b - 1, a + 3, y - b + 3, color)
      m.line(a - 4, y - b - 1, a + 4, y - b - 1, lip)
      m.line(a - 5, y - b * 0.5, a + 5, y - b * 0.5, ink)
      m.line(a - 4, y - b * 0.5 + 2, a + 4, y - b * 0.5 + 2, shade)
      m.line(a + 4, y - b * 0.5 - 3, a + 4, y - b * 0.5 - 2, lip)
    }
  }
  switch (id) {
    case 2: {
      for (let i = 0; i < 16; i++) cypress(sky, roll(18, 372), 107, roll(16, 40), shade, far)
      portico(sky, 154, 98, 57, 40)
      for (const x of [74, 87, 288, 310]) cypress(m, x, 136, roll(60, 98), ink, shade)
      for (let i = 0; i < 15; i++) canopy(m, 14 + i * 26, 128, 19, ink, shade, facade)
      for (const x of [42, 341]) tree(m, x, 141, 119, 11)
      m.box(0, 134, 384, 140, deep)
      m.line(0, 134, 384, 134, mid)
      for (const x of [69, 258, 302]) {
        m.box(x - 18, 125, x + 18, 127, shade)
        m.line(x - 17, 125, x + 18, 125, mid)
        m.box(x - 13, 128, x - 10, 136, ink)
        m.box(x + 10, 128, x + 13, 136, ink)
      }
      viewers(9)
      break
    }
    case 3: {
      portico(sky, 238, 96, 44, 29)
      for (const x of [98, 276, 297]) cypress(sky, x, 108, 41, shade, facade)
      town(sky, 123, 10, 387, 32, far, shade, lip)
      for (const x of [1, 91, 252, 344]) {
        house(m, x - 9, 141, 83, roll(49, 69), shade, ink, mid, lip, false)
        m.box(x - 6, 95, x + 75, 109, ink)
        for (let k = 0; k < 9; k++) {
          const y = 92 + abs(4 - k),
            xx = x - 9 + k * 10
          const c = k % 2 ? 0xc94735 : 0xde8051
          m.poly(c, xx + 6, y - 7, xx + 16, y - 7, xx + 10, y + 2, xx, y + 2)
          m.oval(xx + 5, y + 2, 5, 3, c)
          m.line(xx + 4, y - 5, xx, y + 1, mid)
        }
        for (const a of [x - 5, x + 71]) m.box(a, 98, a + 2, 141, ink)
        m.box(x + 5, 121, x + 54, 132, ink)
        m.line(x + 5, 121, x + 53, 121, mid)
        vessels(x + 13, 121, 4)
      }
      chain(m, 132, 48, 266, 61, 16, ink, shade)
      for (let j = 0; j < 10; j++) {
        const x = 138 + 13 * j,
          y = round(49 + j * 1.26 + 16 * sin((PI * (j + 0.5)) / 10))
        m.poly(j % 2 ? shade : mid, x, y, x + 8, y + 1, x + 5, y + 10)
      }
      viewers(12)
      vessels(52, 140, 5)
      vessels(294, 140, 4)
      break
    }
    case 4: {
      town(sky, 125, 4, 389, 50, med, lo, br)
      spire(sky, 241, 100, 57, 6, lo, top, med)
      m.box(0, 0, 129, 140, shade)
      m.box(267, 0, W, 140, shade)
      m.box(130, 0, 268, 28, shade)
      for (let x = 130; x < 270; x += 34) m.box(x, 28, x + 3, 124, ink)
      for (let y = 28; y < 127; y += 25) m.box(130, y, 268, y + 2, ink)
      m.box(108, 110, 298, 140, ink)
      m.line(116, 110, 297, 110, mid)
      bookcase(26, 72)
      bookcase(301, 70)
      for (const [x, d] of [
        [102, 1],
        [299, -1],
      ])
        curtains(m, x, 13, 76, d)
      m.box(141, 120, 242, 126, black)
      m.line(141, 120, 242, 120, facade)
      for (const x of [144, 235]) m.box(x, 126, x + 4, 139, black)
      m.oval(186, 106, 12, 12, shade)
      m.ring(186, 106, 13, 13, lip)
      m.ring(186, 106, 7, 12, mid)
      m.line(172, 99, 198, 112, lip)
      m.line(186, 119, 186, 120, facade)
      for (let i = 0; i < 4; i++) m.box(205 + i, 117 - i * 3, 226 - i, 118 - i * 3, i % 2 ? shade : mid)
      for (const x of [156, 230]) {
        m.box(x - 1, 110, x + 1, 119, lip)
        m.oval(x, 108, 1, 3, glow[3])
      }
      break
    }
    case 5: {
      town(sky, 112, 0, 385, 53, far, shade, lip)
      spire(sky, 149, 94, 58, 8, far, shade, lip)
      river(111, lo, facade, hot)
      bridge(m, 139, shade, facade)
      for (const x of [34, 126, 255, 341]) {
        m.box(x - 4, 0, x + 4, 137, ink)
        m.line(x + 3, 0, x + 3, 136, facade)
        m.line(x - 4, 70, x + 4, 70, mid)
      }
      m.box(0, 0, W, 25, ink)
      m.box(0, 26, W, 30, shade)
      for (let i = 0; i < 4; i++) m.line(0, 33 + i * 18, W, 33 + i * 18, shade)
      for (const x of [59, 90, 288, 319]) {
        const b = roll(60, 91),
          r = roll(11, 23)
        chain(m, x, 25, x, b - r, 0, ink, mid)
        m.oval(x, b, r, r, lo)
        m.ring(x, b, r, r, ink, 3)
        m.ring(x, b, r - 2, r - 2, lip)
        m.ring(x, b, r - 3, r - 3, facade)
        for (let n = 1; n < 6; n++) m.line(x - r + n + 4, b + 1, x + 2, b - r + 3 + n, n < 3 ? far : br)
        m.oval(x + 4, b + 7, 2, 1, hot)
      }
      m.box(0, 125, W, 140, ink)
      m.line(0, 125, W, 125, mid)
      for (const [x, r] of [
        [86, 24],
        [316, 27],
        [264, 12],
      ])
        cog(m, x, 117, r, [ink, shade, mid])
      for (const x of [134, 171, 210, 230]) {
        const h = roll(11, 23)
        m.box(x - 2, 123 - h, x + 2, 122, shade)
        m.oval(x, 120, 6, 5, shade)
        m.ring(x, 120, 6, 5, mid)
        m.line(x - 2, 123 - h, x - 2, 115, lip)
        m.line(x - 4, 123 - h, x + 3, 123 - h, mid)
      }
      break
    }
    case 6: {
      town(sky, 108, 0, 391, 35, far, shade, mid)
      ridge(
        sky,
        shade,
        142,
        3,
        0,
        69,
        27,
        77,
        98,
        68,
        144,
        74,
        159,
        93,
        195,
        115,
        238,
        102,
        266,
        110,
        310,
        99,
        386,
        89,
      )
      for (let x = 43; x < 130; x += 16) house(sky, x, 79, 16, roll(17, 27), facade, shade, lip, sun, false)
      spire(sky, 114, 74, 42, 7, mid, shade, lip)
      spire(sky, 231, 104, 50, 4, shade, ink, facade)
      town(m, 132, -8, 155, 44, shade, ink, mid)
      town(m, 134, 201, 390, 58, shade, ink, mid)
      house(m, 290, 124, 45, 51, mid, ink, lip, hot)
      spire(m, 311, 110, 86, 9, shade, ink, lip)
      bridge(m, 140, ink, shade)
      lamp(m, 64, 139, 57)
      lamp(m, 277, 139, 49)
      viewers(10, true)
      break
    }
    case 7: {
      for (let x = 0; x < 398; x += 8) fir(sky, x, 108, roll(18, 44), roll(-4, 3), [far, med, hot])
      town(sky, 119, 0, 389, 37, far, shade, lip)
      house(sky, 117, 103, 79, 40, facade, shade, lip, glow[2])
      spire(sky, 127, 102, 71, 10, facade, shade, lip)
      spire(sky, 190, 100, 57, 6, facade, shade, lip)
      river(114, far, lip, hot)
      for (let i = 0; i < 11; i++) {
        const x = roll(8, 351),
          w = roll(19, 47)
        sky.oval(x, roll(118, 140), w, 3, br)
      }
      for (const x of [27, 57, 78, 288, 306, 357]) fir(m, x, 140, roll(48, 122), roll(-7, 8), [ink, shade, lip])
      rail(m, 116)
      m.line(0, 115, W, 115, lip)
      lamp(m, 98, 139, 65)
      lamp(m, 284, 139, 65)
      for (let i = 0; i < 34; i++) {
        const x = roll(0, 390)
        m.oval(x, 140, roll(5, 19), roll(3, 8), br)
      }
      break
    }
    case 8: {
      peak(sky, 91, 25, 164, 91, [far, shade, med, br, lip, sun])
      peak(sky, 252, 38, 177, 75, [far, shade, med, br, lip, sun], -1)
      for (let i = 0; i < 52; i++) fir(sky, roll(0, 388), 111, roll(17, 53), roll(-5, 3), [shade, far, mid])
      river(111, lo, br, hot)
      for (let i = 0; i < 20; i++) {
        const x = roll(0, 380)
        if (abs(x - 198) > 52) fir(m, x, 142, roll(33, 77), roll(-6, 6), [ink, shade, mid])
      }
      for (const x of [48, 326]) {
        tree(m, x, 145, 125, 16)
        tree(m, x + 28, 144, 137, 8)
      }
      for (let j = 0; j < 10; j++) {
        const x = roll(0, W)
        if (abs(x - 203) > 53) canopy(m, x, 141, 17, ink, shade, mid)
      }
      break
    }

    case 9: {
      town(sky, 119, 0, 394, 41, far, shade, lip)
      dome(sky, 102, 94, 18, far, lip)
      spire(sky, 296, 97, 51, 7, far, shade, lip)
      river(119, lo, facade, hot)
      for (let j = 0; j < 6; j++) pillar(m, 119 + 29 * j, 66, 66, 7, wall, j < 3 ? 1 : -1)
      m.box(101, 53, 283, 65, ink)
      m.line(101, 53, 283, 53, lip)
      m.line(100, 62, 284, 62, mid)
      m.box(113, 49, 271, 52, shade)
      m.line(112, 48, 272, 48, mid)
      for (let x = 117; x < 274; x += 9) m.box(x, 56, x + 4, 60, shade)
      for (const x of [166, 182, 199, 215]) {
        m.oval(x, 41, 4, 6, ink)
        m.oval(x - 1, 35, 3, 3, ink)
        m.line(x, 42, x - 4, 49, ink)
        m.line(x, 42, x + 4, 49, ink)
        m.line(x, 31, x + 2, 35, lip)
      }
      m.line(192, 47, 192, 28, ink)
      m.ring(192, 31, 5, 5, ink)
      m.path(ink, 187, 31, 180, 26, 192, 29, 204, 26, 197, 31)
      rail(m, 129, 21)
      tree(m, 49, 140, 97, 10)
      tree(m, 341, 140, 110, 9)
      break
    }
    case 12: {
      town(sky, 114, -4, 396, 44, far, shade, mid)
      spire(sky, 217, 105, 79, 9, far, shade, mid)
      spire(sky, 111, 103, 57, 6, far, shade, lip)
      river(111, top, med, lip)
      bridge(m, 134, ink, facade)
      for (let x = 40; x < W; x += 54) lamp(m, x, 106, 20)
      rail(m, 123)
      lamp(m, 81, 141, 71)
      lamp(m, 318, 141, 61)
      tree(m, 40, 140, 111, 11)
      tree(m, 345, 141, 101, 9)
      break
    }
    case 13: {
      town(sky, 109, 0, 386, 44, med, lo, facade)
      spire(sky, 132, 101, 51, 5, med, lo, facade)
      dome(sky, 291, 100, 15, lo, facade)
      river(108, lo, med, lip)
      for (const [x, y, r] of [
        [65, 123, 66],
        [193, 115, 37],
        [275, 126, 76],
      ]) {
        const top = y - r
        m.poly(ink, x - 41, y - 13, x + 38, y - 11, x + 24, y, x - 28, y)
        m.line(x - 41, y - 14, x + 38, y - 12, mid)
        m.box(x - 1, top, x + 1, y - 10, ink)
        m.line(x + 1, top, x + 1, y - 10, facade)
        for (const d of [-1, 1]) {
          m.line(x, top, x + d * 33, y - 13, ink)
          m.poly(d === 1 ? shade : facade, x + d * 3, top + 9, x + d * 21, y - 20, x + d * 3, y - 24)
          m.line(x + d * 3, top + 9, x + d * 21, y - 20, d === 1 ? facade : lip)
        }
        m.poly(mid, x, top, x + 16, top + 4, x, top + 7)
        for (let j = -16; j < 21; j += 8) m.box(x + j, y - 8, x + j + 2, y - 7, hot)
      }
      for (let x = 28; x < 395; x += 54) {
        m.box(x - 4, 120, x + 3, 140, ink)
        m.line(x - 3, 119, x + 2, 119, facade)
        chain(m, x, 124, x + 53, 124, 8, ink, shade)
      }
      lamp(m, 110, 141, 42)
      lamp(m, 335, 141, 68)
      break
    }
    case 14: {
      pagoda(sky, 158, 105, 4, shade, lip)
      pagoda(sky, 280, 111, 2, far, lip)
      for (let j = 0; j < 12; j++) canopy(sky, j * 35, 111, 20, shade, far, br)
      m.box(0, 110, W, 141, shade)
      m.box(0, 107, W, 110, ink)
      for (let x = 0; x < 386; x += 6) {
        m.oval(x, 106, 3, 2, mid)
        m.line(x - 2, 109, x + 2, 109, black)
      }
      for (const x of [80, 302]) {
        m.box(x - 9, 39, x + 9, 140, ink)
        m.box(x - 6, 49, x + 6, 140, 0x7c2033)
        m.line(x - 4, 50, x - 4, 139, lip)
        m.box(x - 11, 129, x + 11, 139, ink)
        m.box(x - 21, 45, x + 21, 49, ink)
        m.line(x - 21, 46, x + 21, 46, mid)
        for (const d of [-1, 1]) {
          const a = x + 25 * d
          m.line(a, 38, a, 54, ink)
          m.oval(a, 62, 7, 9, 0xc4362c)
          m.oval(a, 62, 4, 8, 0xff7143)
          m.line(a, 55, a, 69, 0xffb757)
          m.line(a - 4, 53, a + 4, 53, ink)
          m.line(a - 4, 71, a + 4, 71, ink)
          m.box(a - 1, 72, a + 1, 77, lip)
        }
      }
      m.poly(ink, 24, 22, 80, 31, 119, 26, 191, 7, 248, 23, 303, 30, 360, 22, 342, 40, 42, 40)
      m.path(mid, 24, 21, 80, 30, 119, 25, 191, 6, 248, 22, 303, 29, 360, 21)
      m.line(46, 38, 340, 38, facade)
      m.box(78, 40, 304, 43, shade)
      viewers(13)
      break
    }
    case 15: {
      for (const [x, y, r] of [
        [50, 32, 45],
        [115, 64, 28],
        [186, 29, 27],
        [228, 51, 32],
        [347, 20, 47],
      ]) {
        sky.poly(
          far,
          x - r,
          133,
          x - 0.77 * r,
          89,
          x - 0.42 * r,
          y + 5,
          x - 2,
          y,
          x + 3,
          y + 4,
          x + 0.4 * r,
          y + 1,
          x + 0.8 * r,
          y + 46,
          x + r,
          132,
        )
        sky.poly(
          shade,
          x - 3,
          y,
          x + 2,
          y + 9,
          x + 0.4 * r,
          y + 2,
          x + 0.8 * r,
          y + 42,
          x + r,
          133,
          x - r * 0.55,
          133,
          x - r * 0.28,
          y + 45,
        )
        for (let k = 0; k < 8; k++) {
          const z = x + roll(-8, 8),
            a = y + roll(0, 36)
          sky.line(z, a, z - 3, a + roll(7, 30), med)
        }
        for (let k = 0; k < 3; k++) {
          const z = x + roll(-12, 12)
          sky.oval(z, y + roll(0, 3), 6, 2, lo)
        }
      }
      for (let i = 0; i < 9; i++) cloud(sky, roll(-23, 369), roll(82, 113), roll(40, 110), 7, br, hot)
      pagoda(m, 275, 102, 3, shade, lip)
      m.poly(ink, 209, 143, 234, 97, 277, 95, 315, 101, 365, 140)
      for (let j = 0; j < 11; j++)
        cloud(m, roll(-60, 357), roll(123, 142), roll(40, 120), roll(5, 12), facade, br)
      for (const x of [51, 82, 346]) fir(m, x, 143, roll(66, 132), x < 100 ? 12 : -14, [ink, shade, lip])
      break
    }
    case 16: {
      town(sky, 129, -1, 389, 52, far, shade, lip)
      dome(sky, 192, 106, 18, shade, lip)
      lamp(sky, 228, 132, 51)
      for (let x = 9; x < 387; x += 54) {
        m.box(x, 29, x + 4, 140, ink)
        m.line(x + 4, 29, x + 4, 140, mid)
      }
      m.box(0, 113, 384, 140, ink)
      m.line(0, 113, 384, 113, mid)
      for (let x = 0; x < W; x += 16) {
        const c = x % 32 === 0 ? 0x86263c : 0xbb614a
        m.box(x, 0, x + 15, 40, c)
        m.oval(x + 8, 40, 8, 6, c)
        m.line(x + 1, 39, x + 13, 39, lip)
      }
      for (const x of [87, 194, 304]) {
        for (const d of [-1, 1]) {
          const a = x + 23 * d
          m.box(a - 5, 112, a + 5, 129, shade)
          m.ring(a, 112, 5, 6, ink)
          m.line(a - 5, 119, a + 4, 119, mid)
          m.line(a - 5, 129, a - 7, 140, black)
          m.line(a + 4, 129, a + 6, 140, black)
          spectator(m, a, 130, roll(27, 32), -d, seats, true)
        }
        m.oval(x, 117, 18, 4, black)
        m.oval(x, 116, 17, 2, mid)
        m.box(x - 2, 118, x + 2, 138, black)
        m.line(x - 7, 138, x + 7, 138, shade)
        for (const a of [x - 9, x + 9]) {
          m.box(a - 2, 111, a + 2, 114, lip)
          m.line(a - 4, 115, a + 4, 115, hot)
          m.ring(a + 3, 112, 1, 1, hot)
        }
        m.line(x, 42, x, 65, black)
        m.oval(x, 69, 6, 4, lip)
        m.oval(x, 66, 9, 4, ink)
      }
      break
    }
    case 17: {
      town(sky, 111, 0, 385, 32, far, shade, lip)
      dome(sky, 91, 101, 12, shade, lip)
      const x = 228
      for (const d of [-1, 1]) {
        sky.poly(
          shade,
          x,
          20,
          x + d * 3,
          51,
          x + d * 12,
          80,
          x + d * 25,
          104,
          x + d * 15,
          104,
          x + d * 8,
          80,
          x + d * 2,
          58,
        )
        sky.path(lip, x + d * 1, 29, x + d * 5, 59, x + d * 13, 80, x + d * 25, 104)
        for (let j = 0; j < 6; j++) {
          const y = 60 + j * 6
          sky.path(shade, x - d * 5, y, x + d * (6 + j), y + 4, x - d * 5, y + 7)
        }
      }
      for (const [y, r] of [
        [47, 4],
        [70, 11],
        [84, 18],
      ]) {
        sky.box(x - r, y, x + r, y + 2, shade)
        sky.line(x - r, y, x + r, y, lip)
      }
      sky.line(x, 14, x, 33, ink)
      arch(sky, x, 105, 17, shade, 3)
      river(109, shade, facade, lip)
      bridge(m, 132, ink, mid)
      rail(m, 127)
      for (const x of [87, 302]) lamp(m, x, 139, 62)
      for (const x of [42, 347]) tree(m, x, 140, 109, 10)
      viewers(7, true)
      break
    }

    case 18: {
      sky.box(0, 0, 384, 140, top)
      for (let j = 0; j < 4; j++)
        for (let x = -10; x < 393; x += 23) {
          const dy = round(14 * (1 - ((x - 192) / 192) ** 2))
          const y = j * 31 + 7 + dy
          sky.box(x, y, x + 22, y + 29, shade)
          sky.box(x + 2, y + 3, x + 20, y + 26, ink)
          if (chance(30)) {
            sky.box(x + 3, y + 3, x + 19, y + 26, far)
            sky.oval(x + 9, y + 11, 3, 4, ink)
            sky.oval(x + 10, y + 22, 6, 8, ink)
            sky.line(x + 9, y + 10, x + 11, y + 10, lip)
          }
          for (let u = 3; u <= 20; u += 4) sky.line(x + u, y + 3, x + u, y + 26, top)
          sky.box(x, y + 27, x + 22, y + 30, top)
          sky.line(x, y + 27, x + 22, y + 27, mid)
        }
      m.box(171, 58, 213, 140, ink)
      m.box(175, 58, 208, 140, shade)
      m.oval(192, 48, 39, 9, ink)
      m.box(157, 47, 227, 80, ink)
      m.oval(192, 80, 40, 6, black)
      m.box(161, 52, 223, 76, mid)
      m.line(161, 53, 223, 53, lip)
      for (let x = 164; x < 224; x += 9) m.box(x, 51, x + 2, 78, ink)
      m.ring(192, 64, 14, 8, ink, 2)
      m.oval(192, 64, 7, 7, ink)
      m.oval(191, 63, 3, 3, sun)
      m.line(153, 46, 231, 46, mid)
      rail(m, 122, 8)
      for (const x of [59, 321]) {
        m.box(x - 3, 0, x + 3, 140, black)
        m.line(x - 2, 0, x - 2, 140, shade)
        chain(m, x, 11, 192, 41, 19, black, shade)
      }
      break
    }
    case 19: {
      sky.box(0, 0, W, 140, black)
      for (let j = 0; j < 5; j++) {
        sky.box(66 + j * 3, 18 + j * 3, 318 - j * 3, 115 - j * 3, j % 2 ? ink : shade)
      }
      sky.box(87, 38, 297, 107, facade)
      sky.oval(191, 73, 29, 29, lip)
      sky.ring(191, 73, 22, 22, shade)
      sky.ring(191, 73, 23, 23, mid)
      sky.line(94, 73, 294, 73, shade)
      sky.line(191, 40, 191, 103, shade)
      sky.poly(ink, 184, 61, 202, 61, 202, 66, 192, 85, 186, 85, 196, 66, 184, 66)
      for (let i = 0; i < 45; i++) {
        const x = roll(88, 292),
          y = roll(40, 100)
        sky.line(x, y, x, y + roll(1, 7), shade)
      }
      for (const x of [47, 337]) curtains(m, x, 6, 107, x < 192 ? 1 : -1)
      for (let j = 0; j < 3; j++)
        for (let x = 0; x < 407; x += 20) {
          const a = x + (j % 2) * 10,
            y = 111 + j * 12
          if (abs(a - 192) < 13 + j * 3) continue
          m.oval(a, y, 10, 6, black)
          m.box(a - 10, y, a + 10, y + 13, black)
          m.oval(a, y, 8, 4, j === 2 ? ink : shade)
          m.box(a - 8, y, a + 8, y + 10, j === 2 ? ink : shade)
          m.line(a - 5, y - 4, a + 4, y - 4, j === 2 ? shade : mid)
        }
      for (let i = 0; i < 4; i++) m.box(187 - i * 4, 116 + i * 7, 195 + i * 4, 117 + i * 7, lip)
      break
    }
    case 20: {
      town(sky, 112, 0, 400, 31, far, shade, lip)
      for (const x of [58, 85, 133, 296, 338]) {
        const y = roll(32, 66)
        sky.box(x - 5, y, x + 4, 100, shade)
        sky.line(x + 4, y, x + 4, 99, mid)
        sky.box(x - 7, y, x + 6, y + 4, shade)
        sky.line(x - 6, y + 4, x + 6, y + 4, lip)
        smoke(sky, x, y, 1.3, 9, [top, lo, med])
      }
      for (const x of [21, 87, 257, 324]) house(sky, x, 112, 68, 48, facade, shade, lip, sun, false)
      river(113, shade, mid, lip)
      for (const x of [75, 308]) {
        m.box(x - 4, 67, x + 5, 140, ink)
        cog(m, x, 100, 38, [ink, shade, facade], 10)
        m.ring(x, 100, 35, 35, ink, 2)
        m.box(x - 5, 97, x + 4, 104, black)
        m.line(x - 4, 98, x + 3, 98, mid)
      }
      bridge(m, 140, ink, shade)
      chain(m, 75, 65, 308, 65, 20, ink, shade)
      viewers(10, true)
      break
    }
    case 21: {
      for (let j = 0; j < 3; j++) sky.ring(192, 71, 38 + j * 6, 38 + j * 6, j === 2 ? mid : lip)
      const paths = []
      for (let j = 0; j <= 5; j++) {
        const a = (j * 4 * PI) / 5 - PI / 2
        paths.push(192 + cos(a) * 38, 71 + sin(a) * 38)
      }
      sky.path(sun, ...paths)
      for (let j = 0; j < 10; j++) {
        const x = roll(43, 341),
          y = roll(38, 97)
        if (abs(x - 192) > 54) starburst(sky, x, y, roll(2, 6), mid, lip)
      }
      for (const d of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          const x = 192 + d * (80 + j * 23)
          pillar(m, x, 24 + j * 5, 116 - j * 5, 7, wall, -d)
          if (j > 0) chain(m, x, 37 + j * 5, x - d * 23, 32 + j * 5, 11, mid, lip)
        }
        m.line(192 + d * 72, 24, 192 + d * 185, 48, lip)
      }
      for (let j = 0; j < 3; j++) m.line(0, 120 + j * 5, W, 120 + j * 5, mid)
      break
    }
    case 22: {
      peak(sky, 136, 29, 209, 83, [shade, far, med, facade, br, lip])
      for (let x = 0; x < 396; x += 11)
        shard(sky, x, 121, roll(11, 26), roll(17, 61), roll(-12, 12), [ink, shade, facade, lip])
      river(108, 0xb33d2d, 0xed6b31, 0xffda75)
      for (const x of [37, 74, 290, 342])
        shard(m, x, 144, 47, roll(50, 118), roll(-15, 15), [black, ink, shade, lip])
      for (let j = 0; j < 31; j++) {
        const x = roll(13, 368),
          y = roll(120, 141)
        m.oval(x, y, roll(8, 18), 3, shade)
        m.line(x - 6, y - 3, x + 7, y - 3, mid)
        if (chance(27)) flame(m, x, y - 5, glow)
      }
      break
    }
    case 23: {
      portico(sky, 192, 115, 53, 35)
      for (const d of [-1, 1]) {
        const x = 192 + d * 73
        for (let j = 0; j < 4; j++) pillar(m, x + j * d * 31, 29, 111, 12, wall, -d)
        m.box(x - 18, 0, x + 18, 30, ink)
        m.line(x - 18, 29, x + 18, 29, mid)
        m.line(x, 41, 192 + d * 25, 122, shade)
        m.line(x + 1, 41, 192 + d * 25 + 1, 122, facade)
        m.box(x - 14, 100, x + 14, 140, ink)
        torchBowl(m, x, 96, wall)
        flame(m, x, 96, [shade, facade, lip, sun])
      }
      m.box(88, 0, 295, 26, ink)
      m.line(88, 26, 295, 26, lip)
      keyBorder(m, 14, shade)
      break
    }
    case 24: {
      town(sky, 117, -3, 399, 39, far, shade, lip)
      house(sky, 175, 103, 59, 35, facade, shade, lip, hot, false)
      dome(sky, 203, 84, 27, 0xb64637, lip)
      house(sky, 159, 100, 17, 58, facade, shade, lip, hot, false)
      sky.poly(shade, 156, 41, 167, 33, 178, 41)
      for (const x of [95, 259, 294]) house(sky, x, 108, 16, roll(38, 53), facade, shade, lip, sun, false)
      river(113, shade, facade, hot)
      bridge(m, 134, ink, facade)
      for (const x of [30, 69, 308, 354]) {
        pillar(m, x, 6, 134, 10, wall, x < 192 ? 1 : -1)
        m.box(x - 10, 8, x + 10, 63, x < 192 ? 0x851d37 : 0x534063)
        m.poly(x < 192 ? 0x851d37 : 0x534063, x - 10, 62, x, 74, x + 10, 62)
        m.line(x - 8, 50, x + 8, 50, lip)
        m.oval(x, 42, 4, 6, lip)
      }
      rail(m, 127, 23)
      viewers(11, true)
      break
    }
    case 25: {
      sky.box(0, 0, W, 142, top)
      stars(sky, 230, 142, [med, br, hot, sun])
      for (let r = 85; r > 33; r -= 3) {
        const a = (r - 32) * 0.12
        for (let j = 0; j < 6; j++) {
          const x = 192 + cos(a + (j * PI) / 3) * r,
            y = 76 + sin(a + (j * PI) / 3) * r
          sky.line(
            x,
            y,
            192 + cos(a + (j * PI) / 3 + 0.8) * r,
            76 + sin(a + (j * PI) / 3 + 0.8) * r,
            r > 62 ? lo : med,
          )
        }
      }
      sky.oval(192, 76, 36, 36, shade)
      sky.oval(192, 76, 34, 34, black)
      sky.ring(192, 76, 35, 35, hot)
      sky.ring(192, 76, 37, 37, lip)
      for (const d of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const x = 192 + d * roll(74, 167),
            y = roll(52, 146)
          shard(m, x, y, roll(8, 27), roll(18, 50), -d * roll(3, 14), [black, lo, med, hot])
        }
      }
      for (let j = 0; j < 5; j++) m.ring(192, 136, 60 + j * 14, 5 + j * 3, j === 3 ? mid : med)
      break
    }
  }
  if ([8, 15, 22, 25].includes(id)) {
    grottoFloor(base, wall, [[192, [shade, facade, lip]]])
  } else {
    marble(base, wall, mid)
    if (![2, 3, 14, 21, 23, 24].includes(id)) {
      base.box(0, 166, W, 179, black)
      for (let x = -30; x < 390; x += 30) {
        base.box(x, 166, x + 28, 179, deep)
        base.line(x + 2, 166, x + 26, 166, shade)
        base.dot(x + 3, 169, mid)
        base.dot(x + 25, 169, mid)
      }
    }
    if ([4, 5, 13, 16, 19].includes(id)) {
      for (let j = 0; j < 4; j++) {
        const y = [141, 144, 148, 154, 161][j],
          b = [144, 148, 154, 161][j]
        for (let x = -1; x < 394; x += 25) {
          const a = x - 14 + j * 7,
            dx = round((a - 192) * 0.045)
          base.poly(
            id === 16 && ((x + 1) / 25 + j) % 2 === 0 ? facade : shade,
            a,
            y,
            a + 24,
            y,
            a + dx + 24,
            b - 1,
            a + dx,
            b - 1,
          )
          base.line(a, y, a + 24, y, deep)
          base.line(a, y, a + dx, b - 1, deep)
          if (id !== 16) base.line(a + roll(3, 9), y + 1, a + 23, y + 1, mid)
        }
      }
    }
    if (snow) {
      for (let i = 0; i < 48; i++) {
        const x = roll(0, W)
        base.oval(x, 141, roll(3, 12), roll(1, 3), lip)
      }
    }
  }
}

const scenes: Record<number, (s: Scene) => void> = { 0: athens, 1: cave, 10: london, 11: alps, 26: eternal }
for (const key of Object.keys(horizons)) {
  const id = Number(key)
  scenes[id] = (layers) => extra(id, layers)
}
const output = 'public/art/stages'
await mkdir(output, { recursive: true })
const preview = process.argv.includes('--preview')
if (preview) await mkdir('preview', { recursive: true })
const sheet = Buffer.alloc(preview ? 320 * 180 * 4 * Object.keys(scenes).length : 0)
let row = 0
for (const [key, draw] of Object.entries(scenes)) {
  seed = 11731 + Number(key) * 337
  const layers: Scene = [new Layer(), new Layer(), new Layer()]
  draw(layers)
  for (let i = 0; i < 3; i++) {
    const pixels = layers[i].pixels
    if (i !== 1) {
      const first = i === 0 ? 0 : 140 * W
      for (let b = first * 4 + 3; b < pixels.length; b += 4)
        if (pixels[b] !== 255) throw Error('Transparent sky or floor at ' + key + '-' + i)
    }
    await sharp(pixels, { raw: { width: W, height: H, channels: 4 } })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(output + '/' + key + '-' + i + '.png')
  }
  if (preview) {
    const scale = 3,
      screen = Buffer.alloc(320 * 180 * 4 * scale * scale)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < 320; x++) {
        const i = (y * W + x + 32) * 4
        let c = 0
        for (const layer of layers) if (layer.pixels[i + 3]) c = layer.pixels.readUInt32BE(i)
        sheet.writeUInt32BE(c, ((row * 180 + y) * 320 + x) * 4)
        for (let sy = 0; sy < scale; sy++)
          for (let sx = 0; sx < scale; sx++)
            screen.writeUInt32BE(c, ((y * scale + sy) * 320 * scale + x * scale + sx) * 4)
      }
    await sharp(screen, { raw: { width: 320 * scale, height: 180 * scale, channels: 4 } })
      .png()
      .toFile('preview/' + key + '.png')
  }
  row++
}
if (preview)
  await sharp(sheet, { raw: { width: 320, height: row * 180, channels: 4 } })
    .png()
    .toFile('preview/all.png')
console.log('Rendered ' + row + ' arenas in ' + output)
