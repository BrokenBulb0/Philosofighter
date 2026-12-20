import { Surface } from './pixels'
import { star } from './arena'
const letters: Record<string, number[]> = {
  P: [254, 255, 231, 231, 231, 231, 254, 252, 224, 224, 224, 224, 192],
  H: [231, 231, 231, 231, 231, 255, 255, 231, 231, 231, 231, 231, 231],
  I: [15, 15, 14, 14, 14, 14, 14, 14, 14, 14, 14, 15, 15],
  L: [224, 224, 224, 224, 224, 224, 224, 224, 224, 224, 225, 255, 255],
  O: [126, 255, 231, 231, 231, 231, 231, 231, 231, 231, 231, 255, 126],
  S: [127, 255, 224, 224, 224, 252, 126, 31, 7, 7, 7, 255, 254],
  F: [255, 255, 225, 224, 224, 254, 254, 224, 224, 224, 224, 224, 192],
  G: [126, 255, 231, 224, 224, 239, 239, 231, 231, 231, 231, 255, 127],
  T: [255, 255, 189, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60],
  E: [255, 255, 224, 224, 224, 254, 254, 224, 224, 224, 224, 255, 255],
  R: [254, 255, 231, 231, 231, 231, 254, 252, 238, 231, 231, 231, 231],
}
const logo = new Surface(286, 51)
const word = 'PHILOSOFIGHTER'
const dims = [...word].map((c) => (c === 'I' ? 4 : 8))
const w = dims.reduce((a, b) => a + b * 2 + 3, 0) - 3
const cores = new Surface(logo.w, logo.h)
let x0 = (logo.w - w) >> 1
for (const [k, ch] of [...word].entries()) {
  const mask = letters[ch],
    n = dims[k]
  const up = k === 0 || k === 7 || k === 13 ? 4 : 0
  const offset = Math.round(((k - 6.5) / 6.5) ** 2 * 5) - up
  for (let y = 0; y < 26 + up * 2; y++) {
    const row = Math.floor((y * 13) / (26 + up * 2))
    for (let x = 0; x < n * 2; x++) {
      if (!(mask[row] & (1 << (n - 1 - Math.floor(x / 2))))) continue
      const dx = x0 + x + Math.floor((18 - y) / 4)
      cores.pixel(dx, y + offset + 8, k < 7 ? 1 : 2)
    }
  }
  x0 += n * 2 + 3
}
const gold = ['#fff9cf', '#ffe99a', '#ffd260', '#ffbb42', '#e17b27', '#ae4320', '#ffbf43', '#ffdc77', '#ffe9a3']
const fire = ['#fff6ba', '#ffdc6a', '#ffb338', '#ff8131', '#f4492c', '#981937', '#cc243a', '#ff5032', '#ff8341']
for (const [r, dy, c] of [
  [3, 3, '#09051b'],
  [2, 2, '#98183b'],
  [1, 0, '#08041a'],
] as const) {
  for (let y = 0; y < cores.h; y++)
    for (let x = 0; x < cores.w; x++) if (cores.at(x, y)) logo.rect(x - r, y - r + dy, r * 2 + 1, 2 * r + 1, c)
}
for (let y = 0; y < cores.h; y++)
  for (let x = 0; x < cores.w; x++) {
    const key = cores.at(x, y)
    if (!key) continue
    const pal = key === 1 ? gold : fire
    let n = Math.min(8, Math.max(0, Math.floor((y - 8) / 3.1)))
    const top = !cores.at(x, y - 1),
      left = !cores.at(x - 1, y)
    const low = !cores.at(x, y + 1),
      right = !cores.at(x + 1, y)
    const color = top || left ? '#fffce1' : low || right ? (key === 1 ? '#9e4522' : '#941632') : pal[n]
    logo.pixel(x, y, color)
  }
export function crest(s: Surface, t: number) {
  s.scaled(logo, 72, -2, 176, 32)
  const gleam = t % 160
  if (gleam < 17) star(s, 111, 6, Math.round(Math.sin((gleam * Math.PI) / 17) * 3), '#ffefa2')
}
export function wordmark(s: Surface, t: number, y = 36) {
  s.blit(logo, 17, y)
  const gleam = t % 260
  if (gleam > 90) return
  for (let i = 0; i < logo.h; i++) {
    const left = gleam * 4 - Math.floor(i / 2)
    for (let j = 0; j < 5; j++) if (cores.at(left + j, i)) s.pixel(left + j + 17, y + i, '#fff9da')
  }
  if (gleam > 12 && gleam < 27)
    star(s, 83, y + 10, Math.round(Math.sin(((gleam - 12) * Math.PI) / 15) * 5), '#fff9cc')
}
