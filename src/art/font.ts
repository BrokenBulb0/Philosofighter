import { type Surface, type Color, ink } from './pixels'

// Agora Small, with compact numerals and capitals for secondary HUD labels.
// Row masks are authored against a 5×7 grid and then trimmed to optical widths.
const glyphs: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [7, 2, 2, 2, 2, 2, 7],
  J: [15, 1, 1, 1, 1, 17, 14],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 27, 17],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [2, 6, 2, 2, 2, 2, 7],
  2: [30, 1, 1, 14, 16, 16, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [14, 16, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
  '.': [0, 0, 0, 0, 0, 3, 3],
  ',': [0, 0, 0, 0, 0, 1, 2],
  ':': [0, 1, 1, 0, 1, 1, 0],
  ';': [0, 1, 1, 0, 0, 1, 2],
  '!': [1, 1, 1, 1, 1, 0, 1],
  '?': [14, 17, 1, 2, 4, 0, 4],
  '¿': [4, 0, 4, 8, 16, 17, 14],
  '¡': [1, 0, 1, 1, 1, 1, 1],
  "'": [1, 1, 2, 0, 0, 0, 0],
  '"': [5, 5, 0, 0, 0, 0, 0],
  '-': [0, 0, 0, 7, 0, 0, 0],
  '+': [0, 4, 4, 31, 4, 4, 0],
  '=': [0, 0, 15, 0, 15, 0, 0],
  '/': [1, 1, 2, 4, 8, 16, 16],
  '(': [1, 2, 4, 4, 4, 2, 1],
  ')': [4, 2, 1, 1, 1, 2, 4],
  '[': [7, 4, 4, 4, 4, 4, 7],
  ']': [7, 1, 1, 1, 1, 1, 7],
  '%': [25, 25, 2, 4, 8, 19, 19],
  '<': [0, 1, 2, 4, 2, 1, 0],
  '>': [0, 4, 2, 1, 2, 4, 0],
  '#': [10, 31, 10, 10, 31, 10, 0],
  '&': [12, 18, 20, 8, 21, 18, 13],
  '|': [1, 1, 1, 1, 1, 1, 1],
  '·': [0, 0, 0, 1, 0, 0, 0],
  '*': [0, 17, 10, 31, 10, 17, 0],
  _: [0, 0, 0, 0, 0, 0, 15],
  '~': [0, 0, 9, 21, 18, 0, 0],
  '→': [0, 4, 2, 31, 2, 4, 0],
  '←': [0, 4, 8, 31, 8, 4, 0],
  '↓': [4, 4, 4, 4, 21, 14, 4],
  '↑': [4, 14, 21, 4, 4, 4, 4],
  '↗': [31, 3, 5, 9, 17, 0, 0],
  '↖': [31, 24, 20, 18, 17, 0, 0],
  '↘': [0, 0, 17, 9, 5, 3, 31],
  '↙': [0, 0, 17, 18, 20, 24, 31],
  '◆': [0, 4, 14, 31, 14, 4, 0],
  '@': [14, 17, 23, 21, 23, 16, 14],
}
const mini: Record<string, number[]> = {
  '→': [4, 2, 31, 2, 4],
  '←': [4, 8, 31, 8, 4],
  '↓': [4, 4, 21, 14, 4],
  '↑': [4, 14, 21, 4, 4],
  '↘': [17, 9, 5, 3, 31],
  '↙': [17, 18, 20, 24, 31],
  '↗': [31, 3, 5, 9, 17],
  '↖': [31, 24, 20, 18, 17],
  A: [6, 9, 15, 9, 9],
  B: [14, 9, 14, 9, 14],
  C: [7, 8, 8, 8, 7],
  D: [14, 9, 9, 9, 14],
  E: [15, 8, 14, 8, 15],
  F: [15, 8, 14, 8, 8],
  G: [7, 8, 11, 9, 7],
  H: [9, 9, 15, 9, 9],
  I: [7, 2, 2, 2, 7],
  J: [7, 1, 1, 9, 6],
  K: [9, 10, 12, 10, 9],
  L: [8, 8, 8, 8, 15],
  M: [17, 27, 21, 17, 17],
  N: [9, 13, 15, 11, 9],
  O: [6, 9, 9, 9, 6],
  P: [14, 9, 14, 8, 8],
  Q: [6, 9, 9, 11, 7],
  R: [14, 9, 14, 10, 9],
  S: [7, 8, 6, 1, 14],
  T: [7, 2, 2, 2, 2],
  U: [9, 9, 9, 9, 6],
  V: [9, 9, 9, 6, 6],
  W: [17, 17, 21, 27, 17],
  X: [9, 9, 6, 9, 9],
  Y: [5, 5, 2, 2, 2],
  Z: [15, 1, 6, 8, 15],
  0: [6, 9, 9, 9, 6],
  1: [2, 6, 2, 2, 7],
  2: [14, 1, 6, 8, 15],
  3: [14, 1, 6, 1, 14],
  4: [9, 9, 15, 1, 1],
  5: [15, 8, 14, 1, 14],
  6: [7, 8, 14, 9, 6],
  7: [15, 1, 2, 4, 4],
  8: [6, 9, 6, 9, 6],
  9: [6, 9, 7, 1, 14],
}
type Glyph = { w: number; dots: number[] }
const normal = new Map<string, Glyph>(),
  small = new Map<string, Glyph>()
function build(char: string, compact: boolean): Glyph {
  const cache = compact ? small : normal
  let g = cache.get(char)
  if (g) return g
  const [key, accent] = char.normalize('NFD')
  const shape = (compact && mini[key]) || glyphs[key] || glyphs['?']
  const size = char === ' ' ? 3 : Math.ceil(Math.log2(Math.max(...shape) + 1))
  const width = compact && size === 5 && !mini[key] ? 4 : size
  const dots: number[] = []
  if (char !== ' ') {
    const rows = compact ? (mini[key] ? [0, 1, 2, 3, 4] : [0, 1, 3, 4, 6]) : [0, 1, 2, 3, 4, 5, 6]
    for (const [h, row] of rows.entries()) {
      for (let col = 0; col < width; col++) {
        let at = col
        if (width !== size) {
          if (col >= 2) at++
          if (col === 1 && !(shape[row] & 8) && shape[row] & 4) at = 2
          if (
            col === 2 &&
            (key === 'M' || key === 'W' || key === 'V' || key === 'Y' || key === 'X' || key === 'T') &&
            shape[row] & 4
          )
            at = 2
        }
        if (shape[row] & (1 << (size - 1 - at))) dots.push(col, h)
      }
    }
    if (accent) {
      if (accent === '\u0308') dots.push(0, -2, width - 1, -2)
      else if (accent === '\u0303' || accent === '\u030C') dots.push(0, -2, 1, -1, 2, -1, 3, -2)
      else dots.push(Math.min(width - 1, 2), -1, Math.min(width - 1, accent === '\u0300' ? 1 : 3), -2)
    }
  }
  g = { w: width, dots }
  cache.set(char, g)
  return g
}
export type Align = 'left' | 'center' | 'right'
const normalize = (str: string) =>
  str
    .toUpperCase()
    .replace(/[–—]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/Ø/g, 'O')
    .replace(/…/g, '...')
export function width(str: string, small = false, scale = 1, spacing = 1) {
  let w = 0
  for (const c of normalize(str)) w += build(c, small).w + spacing
  return Math.max(0, w - spacing) * scale
}
export function text(
  s: Surface,
  str: string,
  x: number,
  y: number,
  color: Color,
  align: Align = 'left',
  scale = 1,
  tiny = false,
  spacing = 1,
) {
  if (align !== 'left') x -= Math.round(width(str, tiny, scale, spacing) / (align === 'right' ? 1 : 2))
  const k = ink(color)
  for (const ch of normalize(str)) {
    const g = build(ch, tiny)
    for (let j = 0; j < g.dots.length; j += 2) {
      if (scale === 1) s.pixel(x + g.dots[j], y + g.dots[j + 1], k)
      else s.rect(x + g.dots[j] * scale, y + g.dots[j + 1] * scale, scale, scale, k)
    }
    x += scale * (g.w + spacing)
  }
}
export function tiny(s: Surface, str: string, x: number, y: number, c: Color, align: Align = 'left') {
  text(s, str, x, y, c, align, 1, true)
}
export function wrap(str: string, max: number, sm = false) {
  const lines: string[] = []
  let line = ''
  for (const word of str.split(' ')) {
    const next = (line ? line + ' ' : '') + word
    if (width(next, sm) > max && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}
export function paragraph(
  s: Surface,
  str: string,
  x: number,
  y: number,
  max: number,
  c: Color,
  align: Align = 'left',
  sm = false,
  leading = 11,
) {
  const lines = wrap(str, max, sm)
  for (const line of lines) {
    text(s, line, x, y, c, align, 1, sm)
    y += leading
  }
  return y
}
export function trim(str: string, w: number, sm = false) {
  if (width(str, sm) <= w) return str
  while (str && width(str + '..', sm) > w) str = str.slice(0, -1)
  return str + '..'
}
