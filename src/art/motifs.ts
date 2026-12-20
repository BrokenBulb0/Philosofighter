import { type Surface, ink } from './pixels'
import { star, ring } from './arena'
import { type Game, type Unit, px, other, technique } from '../core/state'
import { visualTick } from './atlas'
import { M } from '../core/moves'
import { school } from '../content/roster'
import { gold, aqua, ivory, dark, red } from './hud'
import { text } from './font'
import type { Bank } from './bank'

const { cos, sin, round, PI } = Math
const blue = '#423c86',
  rust = '#842b48',
  lavender = '#c3a0f7',
  shadow = '#170e34'

// Miniatures are drawn where the hand actually releases the technique. The
// same objects occur in the command book, so players can study the warning.
function page(s: Surface, x: number, y: number, c: string) {
  const d = 1
  s.poly([x - 6, y - 6, x + 4, y - 8 * d, x + 6, y + 5, x - 4, y + 7 * d], dark)
  s.poly([x - 5, y - 5, x + 3, y - 6 * d, x + 5, y + 4, x - 3, y + 6 * d], c)
  for (let j = -2; j < 4; j += 3) s.line(x - 3, y + j, x + 2, y + j - d, shadow)
  s.line(x - 4, y - 5, x + 3, y - 6, ivory)
}
function marker(s: Surface, x: number, y: number, c: string, label = '?') {
  s.ellipse(x, y, 8, 8, dark)
  s.ellipse(x, y, 8, 8, c, false)
  s.poly([x - 6, y + 5, x - 9, y + 10, x - 1, y + 7], c)
  text(s, label, x, y - 3, ivory, 'center')
}
function bolt(s: Surface, x: number, y: number, d: number, r: number, c: string) {
  const shape = (l: number) => [
    x + d * r * 0.4,
    y - r,
    x - d * (r * 0.7 + l),
    y + 2,
    x + d,
    y + 1,
    x - d * r * 0.51,
    y + r,
    x + d * (r * 0.68 + l),
    y - 3,
    x,
    y - 2,
  ]
  s.poly(shape(2), shadow)
  s.poly(shape(0), c)
  s.line(x + d * r * 0.4, y - r, x - d * r * 0.55, y, ivory)
  s.line(x + d * r * 0.4, y - 2, x - d * r * 0.51, y + r, ivory)
}
function leaf(s: Surface, x: number, y: number, c: string, d: number) {
  s.poly([x, y + 4, x - d, y, x + d * 2, y - 3, x + d * 9, y - 5, x + d * 6, y + 1, x + d * 3, y + 4], c)
  s.line(x - 2 * d, y + 5, x + 5 * d, y - 2, ivory)
}
function clock(s: Surface, x: number, y: number, r: number, t: number, c: string) {
  s.ellipse(x, y, r + 1, r + 1, dark)
  s.ellipse(x, y, r, r, c, false)
  for (let n = 0; n < 12; n++) {
    const a = (n * PI) / 6
    s.pixel(x + cos(a) * (r - 2), y + sin(a) * (r - 2), n % 3 ? c : ivory)
  }
  s.line(x, y, x - Math.floor(r * 0.48), y - 2, gold)
  s.line(x, y, x + cos(t) * r * 0.81, y + sin(t) * r * 0.81, ivory)
  s.diamond(x, y, 1, c)
}
function split(s: Surface, u: number, v: number, d: number, c: string, r: number) {
  for (const side of [-1, 1]) {
    s.line(u, v, u + r * d, v + side * r, c)
    s.line(u + d * r, v + side * r, u + d * r, v + side * (r - 5), ivory)
    s.line(u + d * r, v + side * r, u + d * (r - 5), v + side * r, ivory)
  }
}
function eye(s: Surface, x: number, y: number, w: number, c: string) {
  s.poly(
    [x - w, y, x - 2, y - w * 0.48, x + 2, y - w * 0.48, x + w, y, x + 2, y + w * 0.48, x - 2, y + w * 0.48],
    c,
  )
  s.ellipse(x, y, w * 0.31, w * 0.4, dark)
  s.pixel(x + 1, y - 1, ivory)
}
function chain(s: Surface, x: number, y: number, n: number, d: number, c: string, broken = false) {
  for (let j = 0; j < n; j++) {
    const gap = broken && j >= n / 2 ? 6 : 0
    const xx = x + d * (j * 6 + gap),
      yy = y + (j % 2 ? 1 : 0) + (gap ? -4 : 0)
    s.ellipse(xx, yy, 4, j % 2 ? 1 : 3, dark, false)
    s.ellipse(xx, yy - 1, 4, j % 2 ? 1 : 3, c, false)
    s.pixel(xx - d, yy - 3, ivory)
  }
  if (broken) star(s, x + d * (3 * n - 1), y - 2, 4, ivory)
}
function arc(s: Surface, x: number, y: number, rx: number, ry: number, a: number, z: number, c: string) {
  let u = x + rx * cos(a),
    v = y + ry * sin(a)
  for (let j = 1; j < 17; j++) {
    const w = a + ((z - a) * j) / 16,
      h = x + rx * cos(w),
      k = y + ry * sin(w)
    s.line(u, v, h, k, c)
    u = h
    v = k
  }
}
function feather(s: Surface, x: number, y: number, d: number, c: string) {
  s.poly([x, y, x + 2 * d, y - 9, x + 11 * d, y - 14, x + 9 * d, y - 8, x + 5 * d, y - 7, x + 7 * d, y - 6], c)
  s.line(x - d * 3, y + 4, x + d * 8, y - 10, ivory)
}
function frame(s: Surface, u: number, v: number, d: number, c: string) {
  s.rect(u - 11, v - 7, 22, 14, dark)
  s.frame(u - 11, v - 7, 22, 14, c)
  for (let n = 0; n < 5; n++) for (const side of [-1, 1]) s.rect(u - 9 + n * 4, v + side * 5, 2, 1, ivory)
  s.poly([u - 4 * d, v - 3, u + 4 * d, v, u - 4 * d, v + 3], c)
}
function axis(s: Surface, u: number, v: number, r: number, c: string) {
  s.line(u - r, v, u + r, v, c)
  s.line(u, v - r, u, v + r, c)
  for (let j = -r + 3; j < r; j += 4) {
    s.line(u + j, v - 1, u + j, v + 1, c)
    s.line(u - 1, v + j, u + 1, v + j, c)
  }
  s.line(u + r, v, u + r - 3, v - 3, ivory)
  s.line(u, v - r, u + 3, v - r + 3, ivory)
}
function gear(s: Surface, x: number, y: number, r: number, angle: number, c: string) {
  s.ellipse(x, y, r, r, dark)
  s.ellipse(x, y, r - 1, r - 1, c, false)
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * PI) / 4
    s.rect(x + cos(a) * r - 1, y + sin(a) * r - 1, 3, 3, c)
    if (i % 2) s.line(x, y, x + cos(a) * r, y + sin(a) * r, c)
  }
  s.diamond(x, y, 2, ivory)
}
function body(
  s: Surface,
  bank: Bank,
  p: Unit,
  x: number,
  y: number,
  pose: string,
  index: number,
  c: string,
  reverse = false,
) {
  bank.draw(s, p.id, pose, index, x, y, p.face < 0 !== reverse, 0, ink(c), 126)
}
function ripple(s: Surface, x: number, y: number, d: number, c: string, r: number) {
  for (let i = 0; i < 3; i++) {
    const w = r - i * 3
    if (w > 1) arc(s, x + i * 6 * d, y, w * d, w * 0.69, -2.1, 2.1, i === 0 ? ivory : c)
  }
}
function cylinder(s: Surface, x: number, y: number, t: number, d: number) {
  // Foreshortened staves and two bands make the roll readable in silhouette.
  const r = 17
  for (const dist of [-10, -6, 0]) {
    const xx = x + dist * d
    s.ellipse(xx, y, r + 1, r + 1, dark)
    s.ellipse(xx, y, r, r, dist === 0 ? '#8a402a' : '#b46035')
    for (let j = 0; j < 10; j++) {
      const a = t * d * 0.32 + (j * PI) / 5
      const u = xx + cos(a) * r,
        v = y + sin(a) * r
      if (dist === 0) s.line(xx, y, u, v, j % 2 ? '#682338' : '#9f5530')
      else s.line(u, v, u + 6 * d, v, '#723436')
    }
    s.ellipse(xx, y, r - 1, r - 1, dist ? '#392c53' : gold, false)
  }
  s.ellipse(x, y, 11, 11, '#cf7941')
  s.ellipse(x, y, 10, 10, '#6f2c29', false)
  s.ellipse(x, y, 7, 7, dark)
  s.rect(x - 4, y - 1, 2, 2, ivory)
  s.rect(x + 2, y - 1, 2, 2, ivory)
}

/** Onset, contact and follow-through have discrete silhouettes. The only clock
 * for the move itself is the resolved simulation tick, including hitstop. */
export function signature(s: Surface, g: Game, p: Unit, x: number, y: number, bank: Bank, safe: boolean) {
  if (p.act !== 'attack' && p.act !== 'throwing') return
  const m = technique(p),
    d = p.face,
    t = visualTick(p),
    c = school(p.id).tint
  const k = p.move - M.S1
  if (p.move === M.Fork) {
    split(s, x + d * 20, y - 13, d, c, 9)
    if (p.id === 19) frame(s, x + d * 29, y - 16, d, c)
    return
  }
  const superArt = p.move === M.Super
  if (!superArt && (k < 0 || k > 3)) return
  const end = m.start + (m.hits - 1) * m.period + m.active
  const age = t - m.start,
    beat = age < 0 ? 0 : Math.min(m.hits - 1, Math.floor(age / (m.period || m.active)))
  if (t >= end + 6) return
  const charge = Math.min(1, (t + 1) / Math.max(1, m.start))
  const live = age >= 0 && t < end
  const e = live ? 1 : t < end ? charge : 1 - (t - end) / 6
  const distance = superArt
    ? 20 + (e * (m.reach - 21) * (beat + 1)) / m.hits
    : 20 + Math.min(18, Math.max(0, m.reach - 21)) * charge
  const u = x + round(d * distance),
    v = y - (p.low ? 15 : m.level === 'overhead' ? 43 : 34)
  const r = round(5 + 9 * e)
  const a = (safe ? 0 : t) * 0.21
  const z = x + px(g.players[other(p.side)].x - p.x)
  if (superArt) {
    if (g.freeze > 0) {
      for (let j = 0; j < 5; j++) {
        const theta = j * PI * 0.4 + a
        const len = 31 + g.freeze
        star(s, x + cos(theta) * len, y - 32 + sin(theta) * len, 2, j % 2 ? c : ivory)
      }
    } else if (live) {
      s.line(x + 14 * d, v, u, v, c)
      ripple(s, u - 5 * d, v, d, c, r + beat * 2)
    }
  }
  // Choose one signature to accompany the super. A paid super retains its own
  // rhythm without modifying the underlying four techniques.
  const slot = superArt
    ? [0, 1, 1, 1, 0, 0, 2, 0, 2, 0, 0, 0, 3, 0, 1, 2, 2, 2, 0, 1, 1, 1, 0, 0, 1, 0][p.id]
    : k
  const hold = m.kind === 'counter' || m.kind === 'ward'
  if (hold && live) {
    const center = x + d * 15
    arc(s, center, y - 31, 12 * d, 29, -1.38, 1.38, c)
    s.diamond(center + d * 12, y - 31, 2, ivory)
  }
  switch (p.id) {
    case 0:
      if (slot === 0 || slot === 3) {
        if (hold && t >= end) break
        marker(s, x + 21 * d, y - 55, c, slot === 3 ? '!?' : '?')
        if (slot === 3) {
          arc(s, x + d * 12, y - 30, d * 14, 17, 1, 5, c)
          arc(s, x + d * 12, y - 30, d * 18, 21, 1, 5, ivory)
        }
      } else if (slot === 1) {
        if (age < 0) {
          body(s, bank, p, x + 12 * d, y, 'mp', 2, c)
          marker(s, x + d * 33, y - 54, c, '?')
        } else ripple(s, u, v, d, c, r)
      } else {
        for (const side of [-1, 1]) {
          const xx = u + (r - 5) * side
          s.line(xx, v - 11, xx, v + 11, c)
          s.line(xx, v - 11, xx - side * 5, v - 11, ivory)
          s.line(xx, v + 11, xx - side * 5, v + 11, ivory)
        }
        if (live) marker(s, u, v, c, '...')
      }
      break
    case 1:
      if (slot === 0) {
        s.ellipse(z, 149, 4 + r, 3, c, false)
        s.line(x + 13 * d, y - 13, x + 27 * d, y - 3, c)
      } else if (slot === 1) {
        ring(s, u, v, r, 3, a, c)
        ring(s, u, v, r * 0.65, 4, -a, ivory)
      } else if (slot === 2) {
        body(s, bank, p, x - d * 21, y, 'shift', 2, shadow)
        s.ellipse(x - d * 12, y - 2, 23, 3, c, false)
      } else {
        for (let j = -1; j <= 1; j++) {
          const xx = x + 20 * d,
            yy = y - 32 + 16 * j
          ring(s, xx, yy, 9, 6, 0, c)
          if (live) s.diamond(xx, yy, 4, ivory, false)
        }
      }
      break
    case 2:
      if (slot === 0) {
        const xx = x + 40 * d
        s.line(xx - 10, v, xx + 10, v, c)
        s.line(xx, v - 6, xx, v + 6, ivory)
        for (const side of [-1, 1]) s.ellipse(xx + side * 9, v + 4, 4, 1, gold)
        if (Math.abs(Math.abs(z - x) - 40) <= 6) star(s, xx, v, 5, ivory)
      } else if (slot === 1) {
        for (let j = 0; j < 4; j++) {
          const xx = u + r * cos((j * PI) / 2),
            yy = v + r * sin((j * PI) / 2)
          s.diamond(xx, yy, j === beat ? 5 : 3, j === beat ? ivory : c, j <= beat)
        }
        ring(s, u, v, r, 4, 0, c)
      } else if (slot === 2) {
        s.ellipse(u, v, 3, 3, ivory)
        s.ellipse(u, v, r, 5, c, false)
      } else {
        s.line(u, v - r, u, v + r, c)
        s.line(u - 10, v, u + 10, v, ivory)
      }
      break
    case 3:
      if (slot === 0 && t > 2 && t < end + 2) cylinder(s, x + 6 * d, y - 18, t, d)
      else if (slot === 1) {
        const spread = round(23 * e),
          to = x + d * 74,
          at = x + d * 25
        const yy = y - 27
        s.poly([at, yy, to, yy - spread, to, yy + spread], gold, false)
        for (let j = -3; j <= 3; j++)
          s.line(at + d * 5, yy, to, j * spread * 0.25 + yy, j === 0 ? ivory : '#d78b37')
        star(s, at, yy, 5, ivory)
      } else if (slot === 2)
        for (let j = 0; j < 5; j++) s.rect(x + d * (28 + j * 5), y - 3 - j * j * 0.5, 3, 2, gold)
      else if (slot === 3) marker(s, x + d * 22, y - 44, c, '?!')
      break
    case 4:
      if (slot === 0) axis(s, u, v, r, c)
      if (slot === 1) {
        body(s, bank, p, x + (beat ? 18 : -9) * d, y - 6, 'hp', 3, c)
        s.line(u - r, v - r, u + r, v + r, ivory)
        s.line(u - r, v + r, u + r, v - r, c)
      }
      if (slot === 2) {
        marker(s, x + 20 * d, y - 53, c)
        s.line(x + 17 * d, y - 12, x + 30 * d, y - 47, ivory)
      }
      if (slot === 3) {
        eye(s, x + 27 * d, y - 47, r, red)
        body(s, bank, p, x + 32 * d, y, 'read', 1, c, true)
      }
      break
    case 5:
      if (slot === 0) chain(s, x + d * 19, v, round(9 * e), d, c)
      if (slot === 1) {
        for (let j = 0; j < 3; j++) leaf(s, z + (j - 1) * 9, 148 - 6 * j, c, j === 1 ? -1 : 1)
      }
      if (slot === 2) {
        s.ellipse(x, y - 30, r + 4, r * 2, c, false)
        s.ellipse(x, y - 30, r, 2 * r - 2, aqua, false)
      }
      if (slot === 3) {
        ring(s, u, v, r, 6, a * 0.23, c)
        ring(s, u, v, r - 3, 3, -a * 0.23, ivory)
      }
      break
    case 6:
      if (slot === 0) {
        eye(s, x + d * 26, v, r, c)
        s.diamond(u, v, 10, c, false)
      }
      if (slot === 1) {
        s.ellipse(u, v, r, 5, ivory, false)
        if (age < 0) s.ellipse(u - 18 * d, v - 6, r - 4, r - 4, c)
      }
      if (slot === 2)
        for (let j = 0; j < 3; j++)
          arc(s, u - d * j * 7, v, 9 * d, 12, a + j, a + j + 4, beat === j ? ivory : c)
      if (slot === 3)
        for (let j = 0; j < 3; j++) s.ellipse(x + (12 + j * 11) * d, y - 33 + sin(a + j) * 12, 5, 5, c, false)
      break
    case 7:
      if (slot === 0) clock(s, u, v, r, a, c)
      if (slot === 1)
        for (let j = 0; j < 5; j++)
          s.line(x + d * (17 + j * 2), y - 7 - j * 2, x + d * (17 + j * 2), y - 52 + j * 2, j % 2 ? c : ivory)
      if (slot === 2) {
        clock(s, x - d * 18, y - 38, 9, -a, c)
        s.line(x - d * 29, y - 18, x + 18 * d, y - 18, c)
      }
      if (slot === 3) clock(s, x + 23 * d, y - 43, 15, PI * 1.5, c)
      break
    case 8:
      if (slot === 0 || slot === 3)
        for (let j = 0; j < 4; j++)
          leaf(s, x + (slot === 3 ? 1 : -1) * d * (9 + j * 6), y - 26 + sin(a + j) * 13, c, j % 2 ? -1 : 1)
      if (slot === 1) {
        page(s, u, v, ivory)
        s.diamond(u + 2, v + 3, 3, red)
        chain(s, x + d * 12, v + 6, 4, d, gold)
      }
      if (slot === 2)
        for (let j = 0; j < 3; j++)
          s.ellipse(x + d * (25 + j * 14), v, 7, 8 + r + j * 3, j === 0 ? ivory : c, false)
      break
    case 9:
      if (slot === 0) ring(s, u, v, r, 3 + beat, a * 0.4, c)
      if (slot === 1) {
        s.line(u - r, v - r, u + r, v + r, c)
        s.line(u - r, v + r, u + r, v - r, ivory)
      }
      if (slot === 2) {
        ring(s, u, v, r, 3, 0, c)
        ring(s, u, v, r, 3, PI, ivory)
      }
      if (slot === 3) {
        chain(s, x + d * 15, y - 43, 4, d, c)
        chain(s, x + d * 15, y - 23, 4, d, gold)
      }
      break
    case 10:
      if (slot === 0) {
        const q = x + d * (20 + charge * 16)
        s.poly([x - 21 * d, y - 44, x - 28 * d, y - 66, q, y - 43, q, y - 32], rust)
        s.poly([x - 24 * d, y - 61, q, y - 43, q, y - 37, x - 9 * d, y - 47], red)
        if (live) gear(s, q, v, 12, a, ivory)
      } else if (slot === 1) chain(s, x + d * 15, v, 5, d, c, live)
      else if (slot === 2) {
        const far = x + d * Math.min(49, Math.abs(z - x))
        for (let j = 0; j < 4; j++) {
          const travel = Math.min(1, Math.max(0, (age - j + 5) * 0.12))
          s.diamond(far + (x - far) * travel, v + sin(a + j) * 9, 3, j % 2 ? gold : ivory)
        }
      } else {
        gear(s, x - 11 * d, y - 14, 11, a, c)
        gear(s, x - 26 * d, y - 19, 7, -a, gold)
      }
      break
    case 11:
      if (p.reprise || slot === 2) {
        arc(s, x, y - 32, 23, 27, a, a + 5.8, c)
        body(s, bank, p, x - 15 * d, y, 'rush', 2, c)
      }
      if (slot === 0) {
        const power = Math.min(20, 6 + p.charge * 0.54)
        bolt(s, u, v, d, power, lavender)
        if (p.charge > 0) ring(s, u, v, power + 2, 7, a, c)
      } else if (slot === 1) {
        bolt(s, u, y - 11, d, 21, ivory)
        s.line(u, y - 45, u, y - 16, c)
      } else if (slot === 3) {
        s.line(x - 29 * d, y - 3, u, y - 8, c)
        bolt(s, x + d * 25, y - 12, d, 8, gold)
      }
      break
    case 12:
      if (slot === 0) {
        s.ellipse(u, v, r, r, shadow)
        arc(s, u, v, r, r, a, a + 5, c)
      }
      if (slot === 1) {
        body(s, bank, p, x + 30 * d, y, 'idle', 2, c, true)
        s.line(x + 17 * d, y - 4, x + 17 * d, y - 62, c)
      }
      if (slot === 2)
        for (let j = 0; j < 3; j++) arc(s, x, y - 33, 14 + j * 4, 14 + j * 4, a + j, a + j + PI, c)
      if (slot === 3) {
        const q = x + d * (beat ? 51 : 30),
          at = x + 42 * d
        s.line(at, y - 72, q, v + 6, ivory)
        s.diamond(q, v + 6, 8, c)
        s.diamond(q, v + 6, 4, shadow)
      }
      break
    case 13:
      if (slot === 0) {
        for (let j = 0; j < 4; j++)
          s.line(x - d * (5 + j * 6), y - 6 - j * 4, x - d * (6 + j * 7), y - 28 - j * 4, j % 2 ? ivory : c)
      }
      if (slot === 1) split(s, x + d * 20, v, d, c, r)
      if (slot === 2) for (const side of [-1, 1]) s.line(x + side * 17, y - 53, x + side * 21, y - 12, c)
      if (slot === 3) {
        arc(s, u, v, r, 2 * r, -2, 2, c)
        bolt(s, u, v, d, 8, ivory)
      }
      break
    case 14:
      if (slot === 0) {
        for (let j = 0; j < 3; j++) s.ellipse(u, v, r + j * 4, 5 + j * 2, c, false)
      }
      if (slot === 1)
        for (let j = 0; j < 5; j++)
          s.diamond(u + (j - 2) * 7, v + Math.abs(j - 2) * 6 - 9, 3, beat === j ? ivory : c, j <= beat)
      if (slot === 2) {
        s.line(x + d * 22, y - 48, x + d * 22, y - 18, gold)
        ring(s, x + d * 22, v, 9, 4, PI / 4, c)
      }
      if (slot === 3) {
        page(s, u, v, c)
        feather(s, u - 3, v, d, ivory)
      }
      break
    case 15:
      if (slot === 0) {
        arc(s, u, v, r + 3, r + 3, a, a + 5, c)
        s.ellipse(u, v, 3, 3, ivory)
      }
      if (slot === 1)
        for (let j = 0; j < 7; j++) s.ellipse(x - j * d * 6, y - 4 - j * 2, 7, 4, j % 2 ? ivory : c, false)
      if (slot === 2) ripple(s, u, v, beat ? -d : d, c, r)
      if (slot === 3) {
        s.ellipse(x, y - 2, 23, 3, c, false)
        arc(s, x, y - 29, 24, 28, 1.8, 4.6, ivory)
      }
      break
    case 16:
      if (slot === 0) {
        split(s, x + d * 17, y - 31, d, c, r)
        star(s, u, y - (p.posture ? 43 : 21), 3, ivory)
      }
      if (slot === 1) {
        body(s, bank, p, x + 21 * d, y, 'guard', 1, c, true)
        eye(s, u, y - 57, 8, c)
      }
      if (slot === 2) {
        s.ellipse(u, v, r, r + 3, dark)
        arc(s, u, v, r, r + 3, a, a + 5, c)
      }
      if (slot === 3) eye(s, u, v, r, c)
      break
    case 17:
      if (slot === 0)
        for (let j = 0; j < 3; j++) {
          const xx = u - 9 * d * j
          arc(s, xx, v, r * d, 13, -1.2, 1.2, j === beat ? ivory : c)
        }
      if (slot === 1) {
        chain(s, x - 22, y - 29, 7, 1, c, live)
        s.line(x + d * 19, y - 73, x + d * 19, y - 31, ivory)
      }
      if (slot === 2) chain(s, x - d * 17, v, 7, d, c, true)
      if (slot === 3) {
        split(s, x + d * 17, v, d, c, r)
        feather(s, u, v, d, ivory)
      }
      break
    case 18:
      if (slot === 0) {
        eye(s, x + d * 77, 121, 12, c)
        s.line(x + d * 77, 133, x + d * 77, 149, c)
      }
      if (slot === 1) {
        for (let j = 0; j < 4; j++)
          s.line(x + d * (17 + j * 4), y - 56, x + d * (17 + j * 4), y - 16, j % 2 ? blue : c)
      }
      if (slot === 2) {
        eye(s, u, v, r, c)
        arc(s, u, v, 13, 13, -2, 2, ivory)
      }
      if (slot === 3) for (let j = 0; j < 4; j++) s.ellipse(z, 147 - 5 * j, r - j, 2, c, false)
      break
    case 19:
      if (slot === 0) {
        frame(s, u, v, d, c)
        s.line(u - 9, v + 9, u + 9, v - 9, red)
      }
      if (slot === 1) {
        for (const side of [-1, 1]) frame(s, x + side * 18, y - 39, d, side === 1 ? c : aqua)
      }
      if (slot === 2) {
        for (let j = -3; j <= 3; j++) s.rect(u - 9 + sin(a + j) * 5, v + j * 3, 18, 2, j % 2 ? c : ivory)
      }
      if (slot === 3) marker(s, u, v, c, '...')
      break
    case 20:
      if (slot === 0) gear(s, u, v, r, a, c)
      if (slot === 1 || slot === 3) {
        body(s, bank, p, x - 17 * d, y, slot === 3 ? 'read' : 'mp', 2, red)
        page(s, u, v, gold)
      }
      if (slot === 2) {
        const at = x + d * 44
        s.poly([at - 12, 146, at - 12, 133, at, 123, at + 12, 133, at + 12, 146], c, false)
      }
      break
    case 21:
      if (slot === 0) {
        for (let j = 0; j < 4; j++)
          for (let z = 0; z <= j; z++) s.diamond(u + z * 6 - j * 3, v + j * 5 - 8, 1 + (j % 2), c)
      }
      if (slot === 1) {
        s.ellipse(u, v, 6, 6, ivory, false)
        s.ellipse(u, v, 12, 12, c, false)
      }
      if (slot === 2) {
        for (let j = 0; j < 3; j++) ring(s, x - 8 * j * d, v, 10 + j * 3, 3, a * 0.2, c)
      }
      if (slot === 3) {
        ring(s, u, v, r, 3, PI * 0.5, c)
        s.line(u - r, v, u + r, v, ivory)
      }
      break
    case 22:
      if (slot === 0) {
        for (let j = 0; j < 3; j++)
          s.poly([u - 6 + j * 4, v + 4, u + j * 4, v - 9 - j * 2, u + 2 + j * 4, v + 4], j === 1 ? gold : red)
      }
      if (slot === 1) for (let j = 0; j < 4; j++) arc(s, x - j * d * 9, y - 6, 9, 6, 3, 6, j % 2 ? aqua : c)
      if (slot === 2) {
        arc(s, u, v, r * d, r * 1.55, -PI * 0.5, PI * 0.5, c)
        s.line(u, v - 21, u, v + 21, ivory)
      }
      if (slot === 3) {
        arc(s, u, v, r, r, a, a + PI, red)
        arc(s, u, v, r, r, a + PI, a + 2 * PI, aqua)
      }
      break
    case 23:
      if (slot === 0) {
        s.line(x + d * 14, v, u, v, ivory)
        ring(s, u, v, r, 6, 0, c)
      }
      if (slot === 1) {
        for (let j = 0; j < 3; j++) s.rect(x + d * 23 - 3 + j * 3, y - 54, 2, 46, j === 1 ? ivory : c)
      }
      if (slot === 2) {
        body(s, bank, p, x + 28 * d, y, 'read', 1, c)
        s.ellipse(u, 148, 18, 2, c, false)
      }
      if (slot === 3) {
        s.ellipse(x, y - 2, 27, 3, c, false)
        ring(s, x, y - 32, 28, 8, 0, c)
      }
      break
    case 24:
      if (slot === 0) {
        s.ellipse(x + d * 62, 145, 14, 3, c, false)
        s.diamond(x + d * 62, 133, 4, red)
      }
      if (slot === 1) {
        for (let j = 0; j < 3; j++) s.line(u + r * d, v - 13 + j * 6, u - r * d, v + j * 6, j % 2 ? ivory : c)
      }
      if (slot === 2) {
        page(s, u, v, ivory)
        s.diamond(u, v + 2, 3, red)
        ripple(s, u, v, d, c, r)
      }
      if (slot === 3) {
        s.ellipse(x + 15 * d, v, r, r, gold, false)
        ring(s, x + 15 * d, v, r - 2, 5, a, c)
      }
      break
    case 25:
      if (slot === 0) {
        s.ellipse(u, v, r, r, dark)
        ring(s, u, v, r, 6, a, c)
      }
      if (slot === 1) {
        arc(s, x + 19 * d, v, r, 23, a, a + PI, c)
        arc(s, x + 19 * d, v, r, 23, a + PI, a + 6, ivory)
      }
      if (slot === 2) {
        body(s, bank, p, x - d * 21, y, 'shift', 2, shadow)
        eye(s, x - d * 17, y - 42, 13, c)
      }
      if (slot === 3) {
        s.ellipse(z, 129, r, r, dark)
        arc(s, z, 129, r, r, a, a + PI, c)
      }
      break
  }
}
