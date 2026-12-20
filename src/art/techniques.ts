import { type Bank } from './bank'
import { type Surface, ink } from './pixels'
import { ring, star } from './arena'
import { gold, ivory, aqua, dark, red } from './hud'
import { type Game, type Unit, type Shot, px, GROUND, other } from '../core/state'
import { moves } from '../core/moves'
import { school } from '../content/roster'

const { sin, cos, PI, round } = Math
const purple = '#7d508e',
  rust = '#953c58',
  deep = '#271741'

function vision(s: Surface, x: number, y: number, r: number, c: string, t: number) {
  s.poly(
    [
      x - r,
      y,
      x - r * 0.42,
      y - r * 0.4,
      x + r * 0.42,
      y - r * 0.4,
      x + r,
      y,
      x + r * 0.42,
      y + r * 0.4,
      x - r * 0.42,
      y + r * 0.4,
    ],
    c,
  )
  s.ellipse(x + sin(t / 10) * r * 0.37, y, r * 0.31, r * 0.36, dark)
  s.pixel(x + sin(t / 10) * r * 0.37 + 1, y - 1, ivory)
}
function links(s: Surface, x: number, y: number, w: number, d: number, c: string, t: number) {
  for (let j = 0; j < w; j += 6) {
    s.ellipse(x + j * d, y + round(sin(j / 8 + t / 4) * 3), 4, 2 + (j % 12 ? 0 : 1), c, false)
  }
}
function yinYang(s: Surface, x: number, y: number, r: number, a: number, col: string) {
  s.ellipse(x, y, r, r, col)
  const pts = [x, y]
  for (let i = 0; i <= 20; i++) {
    const b = (PI * i) / 20 + a
    pts.push(x + r * cos(b), y + r * sin(b))
  }
  s.poly(pts, dark)
  for (const side of [-1, 1]) {
    const u = x + side * (r / 2) * cos(a),
      v = y + side * (r / 2) * sin(a)
    s.ellipse(u, v, r / 2, r / 2, side === 1 ? dark : col)
    s.ellipse(u, v, r / 8, r / 8, side === 1 ? col : dark)
  }
  s.ellipse(x, y, r, r, ivory, false)
}
function burst(s: Surface, x: number, y: number, n: number, r: number, c: string, a: number) {
  for (let j = 0; j < n; j++) {
    const b = (j * 2 * PI) / n + a
    s.line(x + r * 0.5 * cos(b), y + r * 0.5 * sin(b), x + r * cos(b), y + r * sin(b), j % 4 ? c : ivory)
  }
}
function pentagram(s: Surface, x: number, y: number, r: number, c: string, a: number) {
  const pts = []
  for (let j = 0; j < 5; j++) pts.push(x + cos(a + (4 * j * PI) / 5) * r, y + sin(a + (4 * j * PI) / 5) * r)
  s.poly(pts, c, false)
  s.ellipse(x, y, r, r, c, false)
}
function comet(s: Surface, x: number, y: number, r: number, c: string, t: number, d: number) {
  for (let i = 0; i < 6; i++) {
    const h = round(r * (0.32 + 0.64 * sin(i * 0.7)))
    s.poly(
      [x, y - h, x - d * (r * 2.3 + sin(t / 4 + i) * 9), y + sin(i * 3 + t / 6) * r, x - r * d * 0.7, y + h],
      i % 2 ? rust : c,
    )
  }
  s.ellipse(x, y, r, r, c)
  s.ellipse(x, y, r - 3, r - 3, ivory)
}
export function shotArt(s: Surface, g: Game, o: Shot, x: number, y: number, r: number, bank: Bank) {
  const p = g.players[o.side],
    m = moves(p.id)[o.move],
    c = school(p.id).tint,
    t = g.frame,
    dir = Math.sign(o.vx)
  if (o.trap) {
    const cy = GROUND - 15
    s.ellipse(x, GROUND - 1, r, 3, c, false)
    if (o.delay > 0) {
      const gap = Math.min(15, o.delay)
      s.diamond(x - gap, GROUND - 5, 3, c, false)
      s.diamond(x + gap, GROUND - 5, 3, c, false)
      return
    }
    switch (m.effect) {
      case 'shadow':
        bank.draw(s, p.id, 'cmp', o.life > 7 ? 1 : 2, x - p.face * 4, GROUND, p.face < 0, 0, ink(deep), 226)
        s.line(x - 13, cy + 8, x + 13, cy + 8, c)
        s.ellipse(x, GROUND - 2, r, 4, c, false)
        break
      case 'vine':
      case 'lattice':
        for (let i = -2; i <= 2; i++) {
          const u = x + 5 * i,
            h = 12 + 7 * sin(t / 8 + i)
          s.line(u - 3, GROUND - 1, u + 2, cy - h, c)
          if (m.effect === 'lattice') s.line(u + 7, GROUND - 1, u - 4, cy - h, aqua)
          else s.poly([u, cy - h + 9, u + 6, cy - h, u + 7, cy - h + 5], c)
        }
        break
      case 'eye':
      case 'layer':
        vision(s, x, cy + sin(t / 8) * 4, 14, c, t)
        if (m.effect === 'layer') s.ellipse(x, cy, 17, 17, aqua, false)
        break
      case 'snare':
        s.ellipse(x, cy, 13, 13, c, false)
        for (const d of [-1, 1])
          s.poly([x + 14 * d, cy, x + d * 12, cy - 14, x + d * 9, cy - 9, x + 8 * d, cy - 12, x + 6 * d, cy], c)
        break
      default:
        for (let i = -2; i <= 2; i++)
          s.poly(
            [x + 6 * i - 3, GROUND - 2, x + 6 * i, cy - 16 + sin(t / 9 + i) * 5, x + 6 * i + 3, GROUND - 2],
            i % 2 ? rust : c,
          )
    }
    return
  }
  if (o.ex) burst(s, x, y, 7, r + 5, ivory, t / 8)
  switch (m.effect) {
    case 'form':
      ring(s, x, y, r + 2, o.ex ? 6 : 4, t * 0.12, c)
      ring(s, x, y, r, 3, -t * 0.14, ivory)
      s.diamond(x, y, 3, c)
      break
    case 'arms':
      s.rect(x - 6, y - 4, 13, 9, ivory)
      s.frame(x - 6, y - 4, 13, 9, rust)
      s.diamond(x, y, 3, red)
      break
    case 'watch':
    case 'look':
      vision(s, x, y, r + 3, c, t)
      break
    case 'grid':
      s.frame(x - r, y - r, r * 2 + 1, r * 2 + 1, c)
      s.line(x - 2 * r, y, x + r * 2, y, aqua)
      s.line(x, y - r * 2, x, y + r * 2, aqua)
      ring(s, x, y, r, 4, t / 7, ivory)
      break
    case 'flame':
      comet(s, x, y, r, c, t, dir)
      break
    case 'void':
    case 'gloom':
      s.ellipse(x, y, r, r, dark)
      s.ellipse(x, y, r, r, c, false)
      ring(s, x, y, r + 2, 5, t / 7, c)
      s.diamond(x, y, 3, purple)
      break
    case 'harmony':
      yinYang(s, x, y, r, t / 12, c)
      break
    case 'triangle':
      pentagram(s, x, y, r + 2, c, t / 17)
      break
    case 'real':
      for (let j = -2; j <= 2; j++)
        s.rect(x - r + sin(t / 3 + j * 1.4) * 5, y + 3 * j, 2 * r, 2, j % 2 ? c : purple)
      s.diamond(x, y, 4, ivory, false)
      break
    default:
      for (let j = 3; j > 0; j--) ring(s, x - j * dir * 6, y, r - j, 4, t * 0.22, purple)
      s.diamond(x, y, r + 1, dark)
      ring(s, x, y, r + 1, 4, t * 0.22, c)
      ring(s, x, y, r - 1, 3, -t * 0.17, ivory)
      s.diamond(x, y, 3, c)
  }
}

/** Individual finish motifs, drawn behind the players and their collision effects. */
export function finale(s: Surface, g: Game, p: Unit, cam: number, safe: boolean) {
  const t = g.frame,
    x = px(p.x) - cam,
    d = p.face,
    q = g.players[other(p.side)],
    z = px(q.x) - cam,
    c = school(p.id).tint
  const time = safe ? 0 : t,
    rise = Math.min(1, p.t / 13),
    e = Math.round(rise * 35)
  const orbits = (cx: number, cy: number, n: number, r: number) => {
    for (let j = 0; j < n; j++) {
      const a = t / 51 + (j * PI * 2) / n
      s.ellipse(cx + cos(a) * r, cy + sin(a) * r, 8, 8, j % 2 ? purple : c)
      star(s, cx + cos(a) * r, cy + sin(a) * r, 4, ivory)
    }
  }
  switch (p.id) {
    case 2: {
      // Two concentric circles lock at the centre of a solar disc.
      s.ellipse(160, 81, 53, 53, '#b36542')
      s.ellipse(160, 81, 44, 44, '#7a3654')
      s.ellipse(160, 81, 26, 26, c)
      s.ellipse(160, 81, 17, 17, ivory)
      burst(s, 160, 81, 32, 69, c, t / 112)
      ring(s, 160, 81, 57, 8, -t / 111, ivory)
      break
    }
    case 3: {
      const u = x + 85 * d
      s.ellipse(u, 82, 41 + e, 41 + e, '#ba5940')
      s.ellipse(u, 82, 37 + e, 37 + e, c)
      s.ellipse(u, 82, 27 + e, 27 + e, ivory)
      burst(s, u, 82, 26, 94, gold, t / 84)
      const end = u - 25 * d + (1 - rise) * 50 * d
      s.poly([end - 19, 60, end - 7, 71, end, 56, end + 8, 71, end + 19, 60, end + 14, 85, end - 14, 85], rust)
      s.diamond(end, 75, 4, gold)
      break
    }
    case 4: {
      for (let j = -19; j < 20; j++) {
        const a = z + j * 16,
          b = 100 + j * 16
        s.line(a, 23, a, 162, j === 0 ? ivory : '#48578b')
        s.line(0, b, 320, b, j === 0 ? ivory : '#48578b')
      }
      for (let j = 0; j < 310; j += 4) {
        s.line(j, 87 + sin(t / 26 + j / 19) * 42, j + 3, 87 + sin(t / 26 + (j + 3) / 19) * 42, c)
      }
      ring(s, z, 100, 27 + e, 4, t / 28, c)
      break
    }
    case 5: {
      for (let j = 0; j < 8; j++) {
        const a = t / 61 + (j * PI) / 4,
          u = 160 + cos(a) * 69,
          v = 89 + sin(a) * 49
        s.ellipse(u, v, 31, 31, '#327580', false)
        s.line(160, 89, u, v, c)
        ring(s, u, v, 14, 6, t / 34, c)
      }
      s.ellipse(160, 89, 22, 22, '#327580')
      ring(s, 160, 89, 21, 6, t / 22, ivory)
      break
    }
    case 6: {
      for (let j = 0; j < 8; j++) {
        const u = 26 + j * 39,
          v = 87 + (j < 6 ? sin(t / 35 + j) * 4 : cos(t / 19 + j * 2) * 39)
        s.ellipse(u, v, 13, 13, j === 6 ? rust : purple)
        s.ellipse(u, v, 13, 13, c, false)
        if (j !== 6) s.line(u - 6, v, u + 6, v, ivory)
        else s.diamond(u, v, 8, ivory)
        if (j < 5) s.line(u + 14, v, u + 25, v, c)
      }
      break
    }
    case 7: {
      const r = 64 - e * 0.55
      for (const k of [-1, 1]) {
        s.frame(z - r + 10 * k, 81 - r + 9 * k, r * 2, r * 2, c)
        for (const j of [-1, 1]) s.line(z + j * r - 10, 81 + k * r - 9, z + j * r + 10, 81 + k * r + 9, ivory)
      }
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6
        s.line(z + cos(a) * 58, 81 + sin(a) * 58, z + cos(a) * 64, 81 + sin(a) * 64, purple)
      }
      s.line(z, 81, z + sin(t / 15) * 33, 81 - cos(t / 15) * 33, gold)
      break
    }
    case 8: {
      for (let j = 0; j < 5; j++) {
        const cy = 43 + j * 22
        links(s, 0, cy, Math.max(0, z - e), 1, c, t + j)
        links(s, 320, cy, Math.max(0, 320 - z - e), -1, c, t + j)
        if (e > 8) for (const dir of [-1, 1]) star(s, z + dir * e, cy + sin(t / 7 + j) * 6, 4, ivory)
      }
      break
    }
    case 9: {
      for (let j = 0; j < 3; j++) {
        const u = 160 + (j - 1) * (77 - e * 2),
          a = (t / 34) * (j === 0 ? -1 : 1)
        ring(s, u, 87, 57, 3 + j, a, j === 0 ? gold : j === 1 ? ivory : c)
        ring(s, u, 87, 48, 3 + j, -a, shade(j))
      }
      break
    }
    case 12: {
      // A faceless giant caught in the swing of a pendulum.
      const mid = round(z * 0.45 + 88),
        a = sin(t / 20) * 0.77,
        px = mid + sin(a) * 92,
        py = 25 + cos(a) * 92
      s.ellipse(mid, 90, 79, 60, purple, false)
      for (let i = 0; i < 19; i++) {
        const b = (i * PI) / 18
        s.line(mid + 71 * cos(b), 91 - 55 * sin(b), mid + 77 * cos(b), 91 - 59 * sin(b), c)
      }
      for (const side of [-1, 1]) {
        const f = side
        s.poly(
          [mid, 33, mid + 32 * f, 44, mid + 40 * f, 75, mid + 84 * f, 103, mid + 121 * f, 158, mid, 158],
          '#120826',
        )
        for (let i = 0; i < 6; i++) {
          const k = 4 + i * 5,
            v = 44 + 5 * i + sin(t / 18 + i) * 3
          s.poly(
            [mid + f * k, v, mid + f * (k + 9), v + 6, mid + f * (k * 3 + 11), 149, mid + f * (k + 13), 100],
            i % 2 ? '#231337' : '#39204f',
          )
          s.line(mid + f * k, v, mid + f * (k + 9), v + 6, purple)
        }
        s.line(mid + f * 30, 87, mid + f * 72, 108, c)
      }
      s.poly([mid - 20, 62, mid, 44, mid + 20, 62, mid, 104], '#08041b')
      vision(s, mid, 70, 17, c, t)
      s.line(mid, 25, px, py, gold)
      s.diamond(px, py, 12, purple)
      s.diamond(px, py, 9, gold, false)
      s.diamond(px, py, 4, ivory)
      break
    }
    case 13: {
      const lift = round(85 * sin(PI * Math.min(1, p.t / 33)))
      for (let j = -7; j < 8; j++) s.line(z + j * 8, 19, z + j * 5, 151, j % 3 ? purple : c)
      s.diamond(z, 112 - lift, 17, c, false)
      burst(s, z, 112 - lift, 12, 34, ivory, t / 21)
      if (p.t > 27) for (let j = 0; j < 4; j++) s.ellipse(z, 137, 26 + j * 19, j * 3 + 2, c, false)
      break
    }
    case 14: {
      for (let j = 0; j < 5; j++) {
        const u = z + (j - 2) * 40,
          v = 44 + Math.abs(j - 2) * 13
        s.line(u, 24, u, v, c)
        s.ellipse(u, v + 15, 12, 17, '#ae3644')
        s.ellipse(u, v + 15, 7, 16, gold)
        s.rect(u - 6, v - 1, 13, 3, c)
        s.rect(u - 6, v + 30, 13, 3, c)
        s.rect(u - 1, v + 33, 3, 6 + sin(t / 13 + j) * 3, red)
      }
      s.line(z, 22, z, 149, ivory)
      burst(s, z, 99, 24, 63, c, time / 42)
      break
    }
    case 15:
      yinYang(s, 160, 89, 58, t / 32, c)
      orbits(160, 89, 8, 66)
      break
    case 16: {
      for (let i = 0; i < 7; i++) {
        const a = i * 24 + 19,
          jump = Math.min(6, Math.floor(p.t / 6)),
          col = jump === i ? ivory : '#375869'
        s.line(x, 104, 160, a, col)
        s.line(160, a, z, 104, col)
        s.diamond(160, a, 5, c, false)
      }
      vision(s, 160, 88, 24, c, t)
      break
    }
    case 17: {
      for (const section of [-1, 1])
        for (let j = 0; j < 9; j++) {
          const dx = section * (37 + j * 6 + 2 * e),
            y = 34 + j * 11 + sin(t / 24 + j) * 7
          s.poly([x, 125, x + dx, y, x + dx - section * 28, y + 26], j % 2 ? rust : '#bb5340')
          s.line(x + dx, y, x + dx - section * 28, y + 26, c)
        }
      burst(s, x, 104, 32, 68, gold, -t / 70)
      break
    }
    case 18: {
      for (let j = 0; j < 10; j++) s.rect(j * 37 + ((t >> 1) % 11), 27, 2, 130, '#427979')
      for (let j = 0; j < 9; j++) vision(s, 14 + j * 37, 52 + Math.abs(j - 4) * 8, 13, c, t)
      vision(s, z, 84, 47, c, t)
      s.ellipse(z, 84, 52, 52, c, false)
      break
    }
    case 19: {
      for (let j = 0; j < 9; j++) {
        const y = 27 + j * 15
        for (const b of [-1, 1])
          s.rect(z + b * e + sin(t / 5 + j) * 12 - 60, y, 120, 12, b === 1 ? '#65305a' : '#2b455f')
        s.rect(z - 20 + cos(j * 3 + t / 7) * 10, y, 35, 2, c)
      }
      for (let j = 0; j < 2; j++) {
        const y = 31 + j * 118
        s.rect(0, y, 320, 8, dark)
        for (let i = 0; i < 28; i++) s.rect(i * 13 - (t % 13), y + 2, 7, 4, purple)
      }
      break
    }
    case 20: {
      for (let i = 0; i < 2; i++) {
        const u = x + (i ? 58 : -39) * d
        for (let j = 0; j < 10; j++)
          ring(s, u, 95, j * 4 + 6, 8, (t / 60) * (i ? 1 : -1) + j / 8, j % 2 ? rust : c)
        s.line(u, 95, z, 99, c)
      }
      break
    }
    case 21: {
      for (let j = 0; j < 5; j++) s.line(0, 56 + j * 12, 320, 56 + j * 12, purple)
      pentagram(s, 160, 87, 59, c, t / 69)
      orbits(160, 87, 8, 59)
      pentagram(s, 160, 87, 22, ivory, -t / 44)
      break
    }
    case 22: {
      for (let j = 0; j < 16; j++) {
        const u = 6 + 21 * j,
          h = 47 + 25 * sin(t / 9 + j)
        s.poly([u - 22, 160, u, 151 - h, u + 12, 111, u + 18, 79 - h * 0.6, u + 27, 160], rust)
        s.poly([u, 160, u + 14, 138 - h, u + 25, 160], c)
      }
      comet(s, z, 71, 20, gold, t, d)
      break
    }
    case 23: {
      for (let i = 0; i < 4; i++) s.ellipse(160, 92, 51 + i * 4, 51 + i * 4, i % 2 ? c : purple, false)
      s.poly([146, 33, 174, 33, 186, 151, 134, 151], '#583961')
      s.poly([146, 33, 174, 33, 186, 151, 134, 151], c, false)
      s.diamond(160, 78, 12, ivory, false)
      s.line(160, 33, 160, 150, c)
      break
    }
    case 24: {
      for (let j = 0; j < 10; j++) {
        const u = 4 + 33 * j
        s.line(u, 28, z + (j - 5) * 3, 99, j % 2 ? purple : c)
        s.diamond(u, 32, 4, gold)
      }
      s.poly([z - 24, 64, z - 51, 34, z - 31, 82, z, 105, z + 31, 82, z + 51, 34, z + 24, 64], rust)
      for (const b of [-1, 1]) s.line(z + b * 22, 73, z + b * 6, 81, gold)
      break
    }
    case 25: {
      s.ellipse(z, 83, 48 + e, 48 + e, '#040215')
      ring(s, z, 83, 50 + e, 23, t / 71, c)
      ring(s, z, 83, 54 + e, 12, -t / 82, purple)
      for (let j = 0; j < 26; j++) {
        const a = j * 2.4 - t / 23,
          len = 22 + ((j * 33 + t) % 104)
        s.diamond(z + cos(a) * len, 83 + sin(a) * len, 2, j % 2 ? c : purple)
      }
      break
    }
  }
}
function shade(i: number) {
  return [rust, purple, aqua][i]
}

/** Workers enter from the foreground in two ranks. Heads, collars, caps, bent
 * sleeves, hand silhouettes and banners are pixel clusters in three ink ramps. */
export function procession(s: Surface, t: number, dir: number, rise: number) {
  const dye = ['#361c3c', '#601f3a', '#ae3b46', '#ff8a52']
  for (const side of [-1, 1]) {
    const pole = 160 + side * 105,
      top = 33 + rise * 0.8
    s.rect(pole, top - 4, 2, 136 - top, dye[2])
    s.diamond(pole + 1, top - 6, 2, dye[3])
    for (let i = 0; i < 51; i++) {
      const x = pole + side * i - 1,
        y = top + sin(i / 12 - t / 13) * 3 + 2
      s.rect(x, y, 1, 28 - i / 8, dye[1])
      s.rect(x, y, 1, 2, dye[2])
      if ((i + 6) % 16 < 6) s.rect(x, y + 3, 1, 19, dye[0])
      s.pixel(x, y + 26 - i / 8, dye[2])
    }
  }
  for (let layer = 0; layer < 2; layer++) {
    const sep = layer ? 22 : 15
    for (let j = -1; j < 24; j++) {
      const x = round(j * sep + (layer ? 9 : 3) + dir * ((t / (layer ? 4 : 6)) % sep))
      if (x > 335 || x < -15) continue
      const beat = sin(t / 8 + j * 5),
        y = round(88 + layer * 19 + rise + ((j * 7) % 11) + beat * 3)
      const k = layer ? 0 : 1,
        fill = dye[k],
        shade = dye[k + 1],
        rim = dye[k + 2]
      const hand = j % 2 ? 1 : -1,
        lift = j % 4 ? round(9 + beat * 6) : 0,
        a = x + hand * 9,
        h = y - lift
      // Sleeve, knuckles and thumb
      s.poly(
        [x, y + 9, x + hand * 9, y + 5, a + hand * 2, h, a + hand * 6, h + 1, x + hand * 13, y + 14, x, y + 21],
        fill,
      )
      s.line(a + hand * 5, h, x + hand * 11, y + 9, rim)
      s.poly(
        [
          a,
          h + 1,
          a,
          h - 3,
          a + hand * 2,
          h - 6,
          a + hand * 7,
          h - 5,
          a + hand * 7,
          h - 2,
          a + hand * 5,
          h + 2,
        ],
        shade,
      )
      s.line(a + hand * 2, h - 6, a + hand * 6, h - 6, rim)
      s.pixel(a + hand, h - 3, rim)
      // Raglan coat with a turned collar
      s.poly(
        [x - 11, y + 18, x - 7, y + 8, x - 2, y + 5, x + 6, y + 7, x + 10, y + 19, x + 9, 155, x - 9, 155],
        fill,
      )
      s.line(x - 9, y + 14, x - 5, y + 8, rim)
      s.line(x - 6, y + 8, x, y + 15, shade)
      s.line(x + 4, y + 7, x + 1, y + 14, shade)
      s.line(x + 1, y + 14, x, y + 30, shade)
      s.ellipse(x, y, 5, 7, fill)
      s.line(x - 5, y - 1, x - 4, y + 3, shade)
      s.rect(x + 3 * dir - 1, y - 2, 2, 1, rim)
      s.pixel(x + 5 * dir, y + 1, rim)
      if (j % 3) {
        s.poly([x - 6, y - 3, x - 4, y - 7, x + 2, y - 9, x + 6, y - 5, x + 5, y - 3], fill)
        s.line(x - 4, y - 7, x + 1, y - 9, rim)
        s.line(x - 5 * dir, y - 3, x + 7 * dir, y - 4, shade)
      } else {
        s.line(x - 4, y - 5, x, y - 7, rim)
        s.line(x, y - 7, x + 3, y - 6, rim)
        s.rect(x - 4, y + 2, 4, 4, fill)
      }
    }
  }
}
