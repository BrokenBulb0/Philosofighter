import { Surface, ink } from './pixels'
import { text, tiny, width } from './font'
import { dark, ivory, gold, aqua, red } from './hud'
import { star } from './arena'
import type { Game, Side } from '../core/state'
import { M } from '../core/moves'

// Short-lived announcements share a single scratch surface. Italics and the
// three-color face are rasterized in scanlines at native resolution.
const plate = new Surface(286, 34)
function stamp(s: Surface, label: string, x: number, y: number, scale: number, warm: boolean) {
  plate.clear()
  const w = width(label, false, scale),
    h = 7 * scale
  text(plate, label, 2, 0, ivory, 'left', scale)
  const tones = warm
    ? [ivory, '#ffe597', gold, '#ff9944', '#f24e3a', '#b71640', '#ff7846']
    : [ivory, ivory, '#ffe4a8', gold, '#ffb44f', '#ee843d', '#fff1a1']
  const offset = x - (w >> 1)
  for (let j = 0; j < h; j++) {
    const lean = Math.floor((h * 0.5 - j) / 4)
    s.blit(plate, offset + lean + 2, y + j + 3, 2, j, w, 1, false, ink('#982345'))
  }
  for (let j = 0; j < h; j++) {
    const lean = Math.floor((h * 0.5 - j) / 4)
    s.blit(plate, offset + lean, y + j, 2, j, w, 1, false, ink(tones[Math.floor(j / scale)]))
  }
}

export function callout(s: Surface, g: Game, l: number, safe: boolean) {
  const n = g.countdown,
    start = g.phase === 'intro',
    result = g.result
  const drawing = result < 0
  const champion = drawing ? null : g.players[result as Side]
  const final = g.config.goal > 1 && g.wins.every((n) => n === g.config.goal - 1)
  const opening = start && n > 32
  const finish = !start && n > 70
  const label = opening
    ? final
      ? l
        ? 'RONDA FINAL'
        : 'FINAL ROUND'
      : (l ? 'RONDA ' : 'ROUND ') + g.round
    : start
      ? l
        ? '¡DEBATE!'
        : 'DEBATE!'
      : drawing
        ? l
          ? 'EMPATE'
          : 'DRAW'
        : !g.time
          ? l
            ? 'TIEMPO'
            : 'TIME UP'
          : finish
            ? 'K.O.'
            : champion?.flawless
              ? l
                ? 'PERFECTO'
                : 'PERFECT'
              : l
                ? 'VICTORIA'
                : 'VICTORY'
  const elapsed = start ? (opening ? 111 - n : 32 - n) : finish ? 114 - n : 70 - n
  const offset = safe ? 0 : Math.max(0, 8 - elapsed) ** 2 * (opening ? -2 : 2)
  const x = 160 + offset,
    scale = Math.min(label === 'K.O.' ? 4 : opening ? 2 : 3, Math.floor(275 / width(label)))
  const w = width(label, false, scale),
    h = scale * 7
  const y = (start ? 70 : 59) - (h >> 1),
    lo = x - (w >> 1) - 16,
    hi = lo + w + 34
  const high = y - 6,
    bottom = y + h + 8
  const warm = !opening && (start || finish)
  if (!safe)
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const d = (elapsed * 5 + i * 49) % 190,
          span = ((i * 9) % 34) + 11
        s.rect(
          160 + dir * (d + w / 2 - 7) - (dir === 1 ? 0 : span),
          y + ((i * 13) % (h + 3)),
          span,
          i === 2 ? 2 : 1,
          dir > 0 ? red : aqua,
        )
      }
    }
  const c = warm ? red : gold
  s.poly([lo, high, hi + 9, high, hi - 5, bottom, lo - 12, bottom], dark)
  s.rect(lo, high, hi - lo + 10, 1, gold)
  s.rect(lo - 12, bottom, hi - lo + 8, 1, '#ac4651')
  for (let k = 0; k < 3; k++) {
    const left = lo - k * 6 - 4,
      right = hi + 12 + k * 6
    s.poly([left, high, left + 2, high, left - 10, bottom, left - 12, bottom], k === 1 ? dark : c)
    s.poly([right, high, right + 2, high, right - 12, bottom, right - 14, bottom], k === 1 ? dark : c)
  }
  stamp(s, label, x, y, scale, warm)
  if (!safe && elapsed > 7 && elapsed < 20)
    star(s, hi - 14, high, Math.max(0, 4 - Math.abs(elapsed - 13) / 1.5), gold)
  if (!start && !finish && champion) {
    const powered = champion.move === M.Ult
    const lead = powered
      ? l
        ? 'REMATE DIALÉCTICO'
        : 'DIALECTICAL FINISH'
      : (l ? 'RONDA PARA ' : 'ROUND TO ') + 'P' + (result + 1)
    const ww = width(lead, true)
    s.rect(x - (ww >> 1) - 6, bottom + 1, ww + 12, 11, dark)
    tiny(s, lead, x, bottom + 4, champion.side ? red : aqua, 'center')
  }
  if (start && n > 93) s.veil(dark, Math.floor(((n - 93) * 255) / 18))
  if (!start && n < 16) s.veil(dark, Math.floor((255 * (16 - n)) / 16))
}
