/** Packed ABGR on the supported little-endian targets. A pixel is always one texel. */
export type Color = number | string
const colors = new Map<string, number>()
export const rgb = (r: number, g: number, b: number, a = 255) => (r | (g << 8) | (b << 16) | (a << 24)) >>> 0
export function ink(c: Color) {
  if (typeof c === 'number') return c
  let n = colors.get(c)
  if (n === undefined) {
    const v = Number.parseInt(c.replace('#', ''), 16)
    n = rgb(v >>> 16, (v >>> 8) & 255, v & 255)
    colors.set(c, n)
  }
  return n
}
export function mix(a: number, b: number, n: number) {
  const r = (a & 255) * (255 - n) + (b & 255) * n
  const g = ((a >> 8) & 255) * (255 - n) + ((b >> 8) & 255) * n
  const bl = ((a >> 16) & 255) * (255 - n) + ((b >> 16) & 255) * n
  return rgb((r / 255) | 0, (g / 255) | 0, (bl / 255) | 0)
}
export type Texture = { w: number; h: number; data: Uint32Array }
export function texture(w: number, h: number, buf: Uint8Array) {
  return { w, h, data: new Uint32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)) }
}
// A veil has one target colour and alpha for all pixels. Lookup tables
// give the same integer truncation as mix() with three byte lookups.
const redBlend = new Uint32Array(256),
  greenBlend = new Uint32Array(256),
  blueBlend = new Uint32Array(256)
let lastAlpha = -1,
  lastColor = -1
function prepareBlend(col: number, n: number) {
  if (lastAlpha === n && lastColor === col) return
  lastAlpha = n
  lastColor = col
  const r = (col & 255) * n,
    g = ((col >>> 8) & 255) * n,
    b = ((col >>> 16) & 255) * n
  for (let i = 0; i < 256; i++) {
    const old = i * (255 - n)
    redBlend[i] = ((old + r) / 255) | 0 | 0xff000000
    greenBlend[i] = (((old + g) / 255) | 0) << 8
    blueBlend[i] = (((old + b) / 255) | 0) << 16
  }
}
export class Surface implements Texture {
  data: Uint32Array
  constructor(
    public w = 320,
    public h = 180,
  ) {
    this.data = new Uint32Array(w * h)
  }
  clear(c: Color = 0) {
    this.data.fill(ink(c))
  }
  pixel(x: number, y: number, c: Color) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[x + this.w * y] = ink(c)
  }
  at(x: number, y: number) {
    return x < 0 || x >= this.w || y < 0 || y >= this.h ? 0 : this.data[Math.round(x) + Math.round(y) * this.w]
  }
  rect(x: number, y: number, w: number, h: number, c: Color) {
    x = Math.round(x)
    y = Math.round(y)
    const l = Math.max(0, x),
      r = Math.min(this.w, x + Math.round(w)),
      end = Math.min(this.h, y + Math.round(h)),
      col = ink(c)
    if (l >= r) return
    for (let i = Math.max(0, y); i < end; i++) this.data.fill(col, i * this.w + l, i * this.w + r)
  }
  frame(x: number, y: number, w: number, h: number, c: Color) {
    this.rect(x, y, w, 1, c)
    this.rect(x, y + h - 1, w, 1, c)
    this.rect(x, y, 1, h, c)
    this.rect(x + w - 1, y, 1, h, c)
  }
  veil(c: Color, n: number, x = 0, y = 0, w = this.w, h = this.h) {
    prepareBlend(ink(c), n)
    const data = this.data,
      l = Math.max(0, x),
      right = Math.min(this.w, x + w)
    const bottom = Math.min(this.h, y + h)
    for (let r = Math.max(0, y); r < bottom; r++) {
      const end = r * this.w + right
      for (let j = r * this.w + l; j < end; j++) {
        const p = data[j]
        data[j] = redBlend[p & 255] | greenBlend[(p >>> 8) & 255] | blueBlend[(p >>> 16) & 255]
      }
    }
  }
  line(x: number, y: number, z: number, t: number, c: Color) {
    x = Math.round(x)
    y = Math.round(y)
    z = Math.round(z)
    t = Math.round(t)
    if (!Number.isFinite(x + y + z + t)) return
    const dx = Math.abs(z - x),
      sx = x < z ? 1 : -1,
      dy = -Math.abs(t - y),
      sy = y < t ? 1 : -1
    let err = dx + dy
    const col = ink(c)
    while (true) {
      this.pixel(x, y, col)
      if (x === z && y === t) break
      const e = 2 * err
      if (e >= dy) {
        err += dy
        x += sx
      }
      if (e <= dx) {
        err += dx
        y += sy
      }
    }
  }
  ellipse(x: number, y: number, rx: number, ry: number, c: Color, solid = true) {
    rx = Math.round(rx)
    ry = Math.round(ry)
    if (ry <= 0) {
      this.rect(x - rx, y, rx * 2 + 1, 1, c)
      return
    }
    if (!solid) {
      const n = Math.max(12, Math.ceil(Math.max(rx, ry) * 7))
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n
        this.pixel(x + rx * Math.cos(a), y + ry * Math.sin(a), c)
      }
    } else
      for (let j = -ry; j <= ry; j++) {
        const r = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2))
        this.rect(x - r, y + j, 2 * r + 1, 1, c)
      }
  }
  poly(points: number[], c: Color, solid = true) {
    if (points.length < 4) return
    let min = this.h,
      max = 0
    for (let j = 1; j < points.length; j += 2) {
      min = Math.min(min, points[j])
      max = Math.max(max, points[j])
      this.line(points[j - 1], points[j], points[(j + 1) % points.length], points[(j + 2) % points.length], c)
    }
    if (!solid) return
    const spans: number[] = []
    for (let y = Math.max(0, Math.ceil(min)); y < Math.min(this.h, max); y++) {
      spans.length = 0
      for (let j = 0, k = points.length - 2; j < points.length; k = j, j += 2) {
        const u = points[j + 1],
          v = points[k + 1]
        if ((u <= y && v > y) || (u > y && v <= y))
          spans.push(Math.round(points[j] + ((y - u) * (points[k] - points[j])) / (v - u)))
      }
      if (spans.length === 2) {
        this.rect(Math.min(spans[0], spans[1]), y, Math.abs(spans[1] - spans[0]) + 1, 1, c)
        continue
      }
      if (spans.length > 2) spans.sort((a, b) => a - b)
      for (let j = 0; j + 1 < spans.length; j += 2) this.rect(spans[j], y, spans[j + 1] - spans[j] + 1, 1, c)
    }
  }
  diamond(x: number, y: number, r: number, c: Color, solid = true) {
    for (let i = -r; i <= r; i++) {
      const k = r - Math.abs(i)
      if (solid) this.rect(x - k, y + i, k * 2 + 1, 1, c)
      else {
        this.pixel(x - k, y + i, c)
        this.pixel(x + k, y + i, c)
      }
    }
  }
  blit(
    img: Texture,
    x: number,
    y: number,
    sx = 0,
    sy = 0,
    sw = img.w,
    sh = img.h,
    flip = false,
    mask = 0,
    opacity = 255,
  ) {
    x = Math.round(x)
    y = Math.round(y)
    const end = Math.min(sh, this.h - y),
      start = Math.max(0, -x),
      last = Math.min(sw, this.w - x)
    for (let j = Math.max(0, -y); j < end; j++) {
      let src = (sy + j) * img.w + sx + (flip ? sw - 1 - start : start)
      let dst = (y + j) * this.w + x + start
      for (let i = start; i < last; i++, dst++, src += flip ? -1 : 1) {
        const col = img.data[src]
        if (col >>> 24 > 127)
          this.data[dst] = opacity >= 255 ? mask || col : mix(this.data[dst], mask || col, opacity)
      }
    }
  }
  scaled(
    img: Texture,
    x: number,
    y: number,
    w: number,
    h: number,
    sx = 0,
    sy = 0,
    sw = img.w,
    sh = img.h,
    flip = false,
  ) {
    x = Math.round(x)
    y = Math.round(y)
    for (let j = 0; j < h; j++) {
      const row = (sy + Math.floor((j * sh) / h)) * img.w + sx
      for (let i = 0; i < w; i++) {
        const n = Math.floor((i * sw) / w),
          v = img.data[row + (flip ? sw - 1 - n : n)]
        if (v >>> 24 > 127) this.pixel(x + i, y + j, v)
      }
    }
  }
}
