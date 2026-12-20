import { openingBpm, openingSeconds } from '../audio/opening'
import { dark, ivory, gold, aqua } from '../art/hud'
import { star } from '../art/arena'
import { tiny, width } from '../art/font'
import type { Surface } from '../art/pixels'
import type { Arcade } from './game'

const lines = [
  ['W. A. MOZART   /   K. 626', 'W. A. MOZART   /   K. 626'],
  ['REQUIEM   /   DIES IRAE', 'RÉQUIEM   /   DIES IRAE'],
  ['TIME HAS STOPPED', 'EL TIEMPO SE DETUVO'],
  ['THE AGORA AWAKENS', 'EL ÁGORA DESPIERTA'],
  ['THOUGHT BECOMES FLESH', 'LA IDEA COBRA FORMA'],
  ['ONE TRUTH WILL REMAIN', 'QUEDARÁ UNA VERDAD'],
  ['WHICH ONE IS YOURS?', '¿CUÁL ES LA TUYA?'],
]
/** All musical flourishes follow the audio clock, including after focus loss. */
export function overture(s: Surface, a: Arcade) {
  const elapsed = a.sound.overtureTime
  const beat = ((elapsed ?? 0) * openingBpm) / 60
  const step = Math.floor(beat),
    phase = beat - step
  const x = 6,
    y = 163
  const label = a.listening ? a.t('BACK', 'VOLVER') : 'DIES IRAE'
  const length = width(label, true)
  s.poly([x, y, x + length + 32, y, x + length + 28, y + 13, x, y + 13], dark)
  // Beamed eighth notes, then a separate key cap. In touch mode the whole plaque is active.
  s.rect(x + 5, y + 3, 6, 2, gold)
  for (const shift of [0, 5]) {
    s.rect(x + 5 + shift, y + 3, 1, 5, gold)
    s.rect(x + 3 + shift, y + 7, 3, 2, gold)
  }
  s.rect(x + 14, y + 2, 9, 9, aqua)
  tiny(s, a.device === 'pad' ? 'Y' : a.device === 'touch' ? '>' : 'M', x + 18, y + 4, dark, 'center')
  tiny(s, label, x + 26, y + 4, ivory)
  a.zone(0, 157, length + 44, 23, () => a.tap('help'))
  if (!a.listening) return
  const message =
    elapsed === undefined
      ? a.t('TAP FOR SOUND', 'TOCA PARA OÍR')
      : lines[Math.floor(beat / 16) % lines.length][a.l]
  const w = Math.max(width(message, true) + 16, 108)
  s.poly([160 - w / 2, 105, 160 + w / 2, 105, 160 + w / 2 - 4, 118, 160 - w / 2 + 4, 118], dark)
  tiny(s, message, 160, 109, gold, 'center')
  if (elapsed === undefined) return
  s.rect(113, 118, 94, 1, '#693052')
  s.rect(113, 118, Math.round((94 * elapsed) / openingSeconds), 1, gold)
  if (a.options.safe) return
  const n = step % 8,
    flare = Math.max(0, 1 - phase * 2.8)
  for (const side of [-1, 1]) {
    const u = 160 + side * (34 + n * 7)
    star(
      s,
      u,
      Math.round(26 - 11 * Math.sin((n * Math.PI) / 7)),
      Math.round(flare * (step % 4 === 0 ? 4 : 2)),
      gold,
    )
    star(s, 160 + side * 61, 111, Math.round(flare * 2), ivory)
  }
}
