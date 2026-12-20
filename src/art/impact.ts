import type { Surface } from './pixels'
import { M } from '../core/moves'
import type { Fx } from '../core/state'
import { gold, red, ivory, aqua, dark } from './hud'
import { ring, star } from './arena'

const { round, cos, sin } = Math
const warm = '#ff7736',
  cyan = '#3298dd'
const sparkNames = new Set([
  'light',
  'kick',
  'punch',
  'heavy',
  'throw',
  'counter',
  'clash',
  'tech',
  'perfect',
  'block',
])

export function spark(s: Surface, e: Fx, x: number, y: number, age: number, safe: boolean) {
  if (!sparkNames.has(e.id) || age < 0 || age >= 15) return
  const dir = e.dir ?? (e.side ? -1 : 1)
  const defense = e.id === 'block' || e.id === 'perfect'
  if (defense) {
    // A narrow shield at the blocking forearm. The extra diamond signals a
    // perfect guard without depending on hue or full-screen flashes.
    if (age < 10) {
      const n = age * 0.45,
        r = 13 + n,
        a = 7 + n * 0.5
      const curve = (k: number, c: string) => {
        const u = x + dir * k
        s.line(u + dir * a, y - r, u, y - r * 0.5, c)
        s.line(u, y - r * 0.5, u, y + r * 0.5, c)
        s.line(u, y + r * 0.5, u + dir * a, y + r, c)
      }
      curve(0, dark)
      curve(1, cyan)
      curve(2, aqua)
      if (age < 5) curve(3, safe ? aqua : ivory)
    }
    if (e.id === 'perfect') {
      const radius = 10 + age
      if (age < 11) ring(s, x, y, radius, 4, 0, gold)
      for (let j = 0; j < 4; j++)
        star(s, x + radius * cos(j * 1.571), y + radius * sin(j * 1.571), Math.max(0, 2 - (age >> 2)), aqua)
    }
    for (let j = 0; j < 5; j++) {
      const t = age * (1 + (j % 3) * 0.36) + 2
      s.line(
        x - dir * (t - 2),
        y + (j - 2) * t * 0.52,
        x - dir * (t + 2),
        y + (j - 2) * (t + 5) * 0.52,
        j % 2 ? aqua : ivory,
      )
    }
    return
  }
  if (e.id === 'tech' || e.id === 'counter' || e.id === 'clash') {
    const col = e.id === 'counter' ? gold : aqua
    for (const d of [-1, 1]) {
      const pos = x + d * (2 + age * 1.55),
        size = 13 - age
      if (size > 0) {
        s.line(pos, y - size, pos - d * 6, y, col)
        s.line(pos - d * 6, y, pos, y + size, col)
        s.line(pos + d, y - size, pos - d * 5, y, ivory)
      }
    }
    if (e.id === 'counter' && age < 11) ring(s, x, y, 7 + age * 1.8, 6, age * 0.04, red)
    if (age < 5) star(s, x, y, 7 - age, ivory)
    return
  }
  const heavy = e.id === 'heavy' || e.id === 'throw'
  const kick = e.id === 'kick' || (e.move < M.Throw && e.move % 6 >= 3)
  const upper = e.move === M.CHP
  const light = e.id === 'light',
    size = light ? 6 : heavy ? 13 : 9
  const duration = light ? 8 : heavy ? 15 : 12
  if (age >= duration) return
  const power = (safe ? 0.8 : 1) * (1 - age / duration)
  const color = e.move === M.Riposte ? red : gold
  if (age < 6) {
    const n = size * power
    if (kick) {
      const lift = e.move === M.HK ? -1 : 1
      for (const d of [-1, 1]) {
        const u = n * d
        s.poly(
          [
            x,
            y - 2,
            x + dir * u * 0.8,
            y + lift * u * 0.4,
            x + dir * u * 1.4,
            y + lift * u * 1.23,
            x + dir * u * 0.53,
            y + lift * u * 0.65,
            x - 3 * dir,
            y + 2,
          ],
          warm,
        )
        s.line(x, y, x + dir * u, y + lift * u * 0.75, ivory)
      }
    } else {
      for (const d of [-1, 1]) {
        const n1 = upper ? n * 0.56 : n * 1.38,
          n2 = upper ? n * 1.42 : n * 0.74
        s.poly([x - 2, y - 2, x + dir * (n1 + 2) * d, y - d * 3, x + 2, y + 2], warm)
        s.poly([x - 2, y + 2, x + (upper ? 2 : 5) * dir * d, y - n2 * d, x + 2, y - 2], color)
      }
    }
    s.diamond(x, y, Math.max(1, round(n * 0.51)), color)
    s.diamond(x, y, Math.max(1, round(n * 0.33)), safe ? color : ivory)
  }
  if (heavy && age < 8) {
    const radius = round(7 + age * 1.52)
    for (let j = 0; j < 8; j++) {
      const a = j * 0.785
      s.line(
        x + radius * cos(a),
        y + radius * sin(a),
        x + radius * cos(a + 0.39),
        y + radius * sin(a + 0.39),
        age < 4 ? gold : warm,
      )
    }
  }
  const count = light ? 5 : heavy ? 11 : 7
  for (let j = 0; j < count; j++) {
    const angle = j * 2.4 + e.frame / 3
    const dx = (cos(angle) + (upper ? 0.08 : 0.31)) * dir,
      dy = sin(angle) - (upper ? 0.65 : 0.15)
    const first = 3 + age * (1 + (j % 3)) * 0.59,
      last = first + power * size * (j % 2 ? 0.53 : 1.16)
    const gravity = age * age * 0.031
    s.line(
      x + dx * first,
      y + dy * first + gravity,
      x + dx * last,
      y + dy * last + gravity,
      j % 3 === 0 ? ivory : j % 2 ? color : warm,
    )
  }
}
