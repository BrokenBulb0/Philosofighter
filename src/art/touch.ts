import { Surface } from './pixels'
import { text, width } from './font'
import { B } from '../core/buttons'
import type { Deck, Slot, TouchKey } from '../ui/touch-layout'

const navy = '#100d24',
  night = '#08061a',
  edge = '#3a2d54',
  ivory = '#fff1ca',
  gold = '#ffc85e',
  metal = '#695278'
const schemes = {
  steel: ['#2f2750', '#615184', '#15122f', '#ebe4ff'],
  blue: ['#1a536a', '#55cfd1', '#132d48', '#b9fff1'],
  rose: ['#91234c', '#ef6273', '#480f34', '#ffefd9'],
  amber: ['#904019', '#ffad47', '#511d28', '#fff2ba'],
  iris: ['#533283', '#a16cde', '#281447', '#f4deff'],
  off: ['#201b37', '#504566', '#130f29', '#b9aacc'],
  held: ['#f9bd53', '#fff5af', '#bd4934', '#260f2d'],
}
function plate(s: Surface, x: number, y: number, w: number, h: number, cut: number, c: string) {
  if (w <= 0 || h <= 0) return
  const n = Math.max(0, Math.min(cut, Math.floor(Math.min(w, h) / 2)))
  s.rect(x, y + n, w, h - 2 * n, c)
  for (let j = 0; j < n; j++) {
    const d = n - j
    s.rect(x + d, y + j, w - d * 2, 1, c)
    s.rect(x + d, y + h - 1 - j, w - d * 2, 1, c)
  }
}
function ribbon(s: Surface, center: number, y: number, span: number, label: string) {
  const start = width(label, true, 2) / 2 + 12
  for (const dir of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const d = start + 8 * j
      if (span > d + 6)
        s.line(center + dir * d, y + 4 * j, center + dir * (span - 4 * j), y + 4 * j, j === 0 ? metal : edge)
    }
    s.diamond(center + dir * (start - 6), y + 4, 2, gold)
  }
  text(s, label, center, y - 1, gold, 'center', 2, true)
}
function paintBackground(s: Surface, d: Deck) {
  const { w, h, game: g } = d
  s.clear(navy)
  const x = g.x,
    y = g.y
  for (let j = 0; j < h; j += 4) {
    for (let i = j % 8; i < w; i += 8) s.pixel(i, j, '#211938')
  }
  for (const dir of [-1, 1]) {
    const xx = dir === 1 ? 0 : w - 1
    for (const sign of [-1, 1]) {
      const yy = sign === 1 ? 0 : h - 1
      const size = Math.min(55, Math.floor(w * 0.11), Math.floor(h * 0.12))
      for (let j = 2; j <= 14; j += 4) {
        s.line(xx + dir * j, yy + sign * size, xx + dir * j, yy + sign * j, edge)
        s.line(xx + dir * j, yy + sign * j, xx + dir * size, yy + sign * j, edge)
      }
      s.diamond(xx + dir * 13, yy + sign * 13, 4, night)
      s.diamond(xx + dir * 13, yy + sign * 13, 2, metal)
    }
  }
  plate(s, x - 5, y - 5, g.w + 10, g.h + 10, 5, edge)
  plate(s, x - 3, y - 3, g.w + 6, g.h + 6, 3, night)
  s.frame(x - 1, y - 1, g.w + 2, g.h + 2, '#806286')
  for (const corner of [0, 1]) {
    const xx = corner ? x + g.w - 17 : x
    for (const yy of [y - 2, y + g.h]) s.rect(xx, yy, 17, 2, '#d48956')
  }
  if (y > 51) ribbon(s, w >> 1, (y >> 1) - 5, Math.min(175, w * 0.4), 'PHILOSOFIGHTER')
  if (d.playing) {
    const mid = d.slots.find((t) => t.key.mask === B.Guard)!
    const cx = mid.x + (mid.w >> 1),
      cy = mid.y + (mid.h >> 1)
    const rad = Math.floor(mid.w * 1.47)
    s.ellipse(cx, cy, rad, rad, metal)
    s.ellipse(cx, cy, rad - 2, rad - 2, night)
    s.ellipse(cx, cy, rad - 6, rad - 6, '#272041', false)
    const above = cy - rad - 20
    if (above > 3 && (d.side || above > g.y + g.h + 3)) {
      const name = d.lang ? 'MOVER' : 'MOVE'
      ribbon(s, cx, above, Math.floor(mid.w * 1.42), name)
    }
    const below = cy + rad + 11
    if (below + 12 < (d.side ? h : d.slots.find((t) => t.key.label === 'DASH')!.y)) {
      text(s, '◆ ' + (d.lang ? 'GUARDIA' : 'GUARD'), cx, below, '#83e1de', 'center', 2, true)
    }
  }
  const bottom = Math.max(...d.slots.map((slot) => slot.y + slot.h))
  if (!d.side && h - bottom > 54) {
    for (let n = -3; n <= 3; n++) {
      const cx = Math.round(w * 0.5) + n * 13
      const cy = Math.round((bottom + h) / 2)
      s.line(cx - 5, cy + 6, cx + 5, cy - 4, metal)
      s.line(cx - 4, cy + 5, cx + 6, cy - 5, night)
      s.line(cx - 3, cy + 5, cx + 6, cy - 4, night)
    }
  }
}
function colors(slot: Slot, held: boolean, logos: number) {
  const k = slot.key
  if (held) return schemes.held
  if (k.cost && k.cost > logos) return schemes.off
  if (k.cost || k.mask === B.Art || (k.menu === 'ok' && k.group === 'navKeys')) return schemes.amber
  if (k.mask & (B.LP | B.MP | B.HP) || k.menu === 'back') return schemes.rose
  if (k.mask & (B.LK | B.MK | B.HK) || k.mask === B.Guard) return schemes.blue
  if (k.mask & (B.Grab | B.Read)) return schemes.iris
  return schemes.steel
}
export function touchName(key: TouchKey, lang: number) {
  return key.description[lang] + (key.cost ? ' · ' + key.cost + ' Logos' : '')
}
function drawButton(s: Surface, slot: Slot, pressed: boolean, logos: number, lang: number) {
  const { key: k } = slot
  const [surface, rim, base, fg] = colors(slot, pressed, logos)
  const pad = k.group === 'arrows'
  const striking = k.group === 'punches'
  const diag = pad && (k.mask & 3) !== 0 && (k.mask & 12) !== 0
  let label = k.label
  if (label === 'BACK') label = slot.w < 50 ? '<' : lang ? 'ATRÁS' : 'BACK'
  const x = slot.x + 2,
    y = slot.y + 2,
    w = slot.w - 4,
    h = slot.h - 4
  const cx = x + (w >> 1),
    cy = y + (h >> 1)
  const drop = pressed ? 1 : Math.min(5, Math.floor(h / 9))
  const travel = pressed ? 3 : 0
  const cut = Math.max(2, Math.floor(Math.min(w, h) * (striking ? 0.27 : pad ? 0.16 : 0.14)))
  if (diag && !pressed) {
    const xx = cx + (k.mask & B.Left ? 4 : -4)
    const yy = cy + (k.mask & B.Up ? 5 : -5)
    s.rect(xx - 7, yy - 8, 15, 16, night)
    text(s, k.label, xx, yy - 7, '#a595c6', 'center', 2)
    return
  }
  plate(s, x, y, w, h, cut, night)
  plate(s, x + 1, y + 1 + travel, w - 2, h - 2 - travel, cut - 1, base)
  plate(s, x + 1, y + 1 + travel, w - 2, h - drop - 2 - travel, cut - 1, rim)
  plate(s, x + 3, y + 4 + travel, w - 6, h - drop - 6 - travel, cut - 2, surface)
  if (!pressed && w > 27 && h > 30) {
    s.rect(x + cut, y + 2, Math.ceil((w - cut * 2) * 0.36), 2, striking && !k.cost ? ivory : rim)
    if (k.cost && logos >= k.cost) s.rect(cx - 5, y + h - 4, 10, 2, gold)
  }
  const mid = cy + travel - 2
  if (label === 'FULL') {
    for (const right of [false, true])
      for (const bottom of [false, true]) {
        const xx = cx + (right ? 9 : -9),
          yy = mid + (bottom ? 8 : -8)
        s.rect(xx - (right ? 6 : 0), yy, 8, 2, fg)
        s.rect(xx, yy - (bottom ? 6 : 0), 2, 8, fg)
      }
    return
  }
  if (label === 'II') {
    s.rect(cx - 7, mid - 7, 5, 15, fg)
    s.rect(cx + 2, mid - 7, 5, 15, fg)
    return
  }
  const price = !!k.cost && h >= 39
  let scale = pad ? 3 : 2
  if (h < 30 && pad) scale = 2
  const compact = width(label, false, scale) > w - 9 || h < 32
  if (width(label, compact, scale) > w - 5) scale = 1
  const top = mid - Math.floor(((compact ? 5 : 7) * scale) / 2) - (price ? 4 : 0)
  if (!pressed) text(s, label, cx, top + 2, base, 'center', scale, compact)
  text(s, label, cx, top, fg, 'center', scale, compact)
  if (price) text(s, String(k.cost), cx, mid + 5, fg, 'center', h >= 46 ? 2 : 1, true)
}
export function deckArt(
  d: Deck,
  held: ReadonlySet<TouchKey>,
  logos: number,
  background?: Surface,
  s = new Surface(d.w, d.h),
) {
  if (background) s.data.set(background.data)
  else paintBackground(s, d)
  for (const slot of d.slots) drawButton(s, slot, held.has(slot.key), logos, d.lang)
  return s
}
export function deckBase(d: Deck) {
  const s = new Surface(d.w, d.h)
  paintBackground(s, d)
  return s
}
