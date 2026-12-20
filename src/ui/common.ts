import { keycap } from './bindings'
import { Surface, ink } from '../art/pixels'
import { gold, ivory, dark, red, muted } from '../art/hud'
import { text, tiny, width } from '../art/font'
import { star } from '../art/arena'

import { clips } from '../art/atlas'

import type { Arcade } from './game'

export function scene(s: Surface, a: Arcade, strength = 0) {
  const bg = a.bank.get('eclipse')
  if (bg) s.blit(bg, 0, 0)
  else s.clear(dark)
  for (let j = 0; j < 28; j++) {
    const t = (a.clock + j * 23) % 113
    if (t < 20) star(s, 46 + ((j * 79) % 221), 3 + ((j * 37) % 93), t < 8 ? 1 : 0, '#f3ce84')
  }
  for (let j = 0; j < 20; j++)
    s.pixel(
      30 + j * 13 + Math.sin(a.clock / 36 + j) * 4,
      154 - ((a.clock / 5 + j * 17) % 70),
      j % 2 ? gold : '#ff7f6c',
    )
  if (strength) s.veil(dark, strength)
}
export function ribbon(s: Surface, x: number, y: number, w: number, c = gold) {
  s.rect(x + 3, y, w - 6, 1, c)
  s.diamond(x + 1, y, 1, c)
  s.diamond(x + w - 2, y, 1, c)
}
export function heading(s: Surface, title: string) {
  s.rect(0, 0, 320, 19, dark)
  const w = width(title),
    l = 160 - Math.round(w / 2) - 15
  text(s, title, 160, 6, gold, 'center', 1, false, 1)
  ribbon(s, 8, 9, l - 5, '#986085')
  ribbon(s, 317 - l, 9, l - 5, '#986085')
}
export function footer(s: Surface, a: Arcade, left?: string, right?: string) {
  s.rect(0, 165, 320, 15, dark)
  s.rect(0, 165, 320, 1, '#674366')
  tiny(s, left || keycap(a, 'back') + a.t('  BACK', '  VOLVER'), 8, 171, muted)
  tiny(s, right || keycap(a, 'ok') + a.t('  CONFIRM', '  ACEPTAR'), 312, 171, ivory, 'right')
  a.zone(0, 165, 100, 15, () => a.tap('back'))
  a.zone(220, 165, 100, 15, () => a.tap('ok'))
}
export function idle(
  s: Surface,
  a: Arcade,
  id: number,
  x: number,
  y: number,
  flip = false,
  alt = 0,
  silhouette = false,
) {
  const frame = Math.floor((a.clock + (flip ? 17 : 0)) / clips.idle.hold) % clips.idle.count
  s.ellipse(x, y - 1, 21, 3, '#0b061c')
  if (silhouette) {
    a.bank.draw(s, id, 'idle', frame, x + (flip ? -1 : 1), y - 1, flip, 0, ink(flip ? '#dd8af9' : '#ffba74'))
    a.bank.draw(s, id, 'idle', frame, x, y, flip, 0, ink('#100c29'))
    a.bank.draw(s, id, 'idle', frame, x, y, flip, 0, 0, 144 + Math.round(16 * Math.sin(a.clock / 20)))
    const eye = y - (id === 0 ? 54 : 49) + Number(frame >= 3 && frame <= 7)
    for (let j = 0; j < 5; j++)
      s.pixel(x + (flip ? -1 : 1) * (19 + j * 4), eye + 17 - ((a.clock / 4 + 9 * j) % 43), j % 2 ? gold : red)
  } else a.bank.draw(s, id, 'idle', frame, x, y, flip, alt)
}
export function menuList(
  s: Surface,
  a: Arcade,
  items: readonly string[],
  y: number,
  line = 13,
  x = 160,
  w = 129,
) {
  const h = items.length * line
  s.rect(x - (w >> 1), y - 5, w, h + 8, dark)
  ribbon(s, x - (w >> 1), y - 5, w, '#b67273')
  ribbon(s, x - (w >> 1), y + h + 2, w, '#b67273')
  for (const [i, key] of items.entries()) {
    const on = i === a.cursor,
      top = y + i * line
    if (on) {
      s.poly(
        [
          x - w / 2 - 1,
          top - 1,
          x + w / 2 + 3,
          top - 1,
          x + w / 2 - 1,
          top + line - 2,
          x - w / 2 - 5,
          top + line - 2,
        ],
        '#8d2151',
      )
      s.diamond(x - w / 2 + 6, top + 4, 2, gold)
      s.diamond(x + w / 2 - 8, top + 4, 2, gold)
    }
    text(s, a.label(key), x, top + 1, on ? gold : ivory, 'center')
    a.zone(x - w / 2, top - 1, w, line, () => a.tap('ok', i))
  }
}
