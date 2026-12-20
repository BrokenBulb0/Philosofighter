import { Surface } from './pixels'
import { width, text, tiny } from './font'
import { type Game } from '../core/state'
import { M } from '../core/moves'
import { school } from '../content/roster'
import { type Bank } from './bank'
export const gold = '#ffcb69',
  ivory = '#fff6d5',
  dark = '#0e0a22',
  aqua = '#72eeec',
  red = '#ff5b6d',
  muted = '#b4a5d8'
export function banner(s: Surface, str: string, y: number, scale = 2, color = ivory) {
  const size = width(str, false, scale)
  const x = 160 - (size >> 1),
    bot = y + 7 * scale
  s.poly([x - 10, y - 4, x + size + 13, y - 4, x + size + 6, bot + 4, x - 16, bot + 4], dark)
  s.rect(x - 9, y - 4, size + 22, 1, gold)
  s.rect(x - 15, bot + 4, size + 21, 1, '#af5262')
  text(s, str, 161, y + 2, '#ac344d', 'center', scale)
  text(s, str, 160, y, color, 'center', scale)
}
export interface CostHint {
  until: number
  cost: number
}
export function hud(s: Surface, assets: Bank, g: Game, lang: number, trail: number[], hints?: CostHint[]) {
  for (const p of g.players) {
    const flip = !!p.side,
      side = p.side
    const champ = school(p.id),
      x = flip ? 293 : 5,
      col = flip ? red : aqua
    s.rect(x - 1, 4, 24, 25, dark)
    s.frame(x - 1, 4, 24, 24, gold)
    assets.portrait(s, p.id, x, 5, 22, flip)
    const edge = flip ? 291 : 29,
      dir = flip ? -1 : 1
    const anchor = flip ? 'right' : 'left'
    const left = flip ? 183 : 29
    s.poly([edge, 4, edge + dir * 113, 4, edge + dir * 103, 18, edge, 18], dark)
    s.rect(left, 5, 108, 1, '#fed58a')
    s.rect(left, 7, 108, 8, '#431a39')
    const life = Math.floor((p.hp / p.max) * 108)
    const flash = Math.ceil((trail[side] / p.max) * 108)
    const fill = (n: number, y: number, h: number, c: string) =>
      s.rect(flip ? left + 108 - n : left, y, n, h, c)
    fill(flash, 7, 8, '#f85b4f')
    fill(life, 7, 8, life < 27 ? red : '#e69c34')
    fill(life, 8, 5, life < 27 ? '#ff8754' : '#ffdc65')
    fill(life, 7, 2, ivory)
    for (let k = 1; k < 9; k++) s.rect(left + k * 12, 13, 1, 2, '#7a3d38')
    const name = champ.name[lang]
    const w = width(name) + 6
    s.poly([edge, 16, edge + dir * (w + 5), 16, edge + dir * w, 27, edge, 27], dark)
    text(s, name, edge + 2 * dir, 19, col, anchor)
    for (let j = 0; j < g.config.goal; j++) {
      const mx = edge + (99 - j * 9) * dir
      s.diamond(mx, 22, 4, dark)
      s.diamond(mx, 22, 3, g.wins[side] > j ? gold : '#766084')
      if (g.wins[side] > j) s.pixel(mx, 21, ivory)
    }
    const meterX = flip ? 213 : 7
    s.poly([meterX - 3, 160, meterX + 103, 160, meterX + 100, 176, meterX - 4, 176], dark)
    tiny(s, 'LOGOS', flip ? 312 : 8, 162, col, anchor)
    tiny(s, p.logos === 100 ? 'MAX' : String(p.logos), flip ? 282 : 38, 162, ivory, anchor)
    const hint = hints?.[side],
      need = hint && hint.until >= g.frame && p.logos < hint.cost && g.phase === 'fight'
    const level = need
      ? String(hint.cost) + '!'
      : p.logos >= 100
        ? 'ULT'
        : p.logos >= 50
          ? 'SP'
          : p.logos >= 25
            ? 'EX'
            : ''
    if (level) {
      const x = flip ? 254 : 66
      const tint = need ? red : p.logos === 100 ? gold : col
      s.poly([x - 10, 161, x + 11, 161, x + 9, 167, x - 12, 167], tint)
      tiny(s, level, x, 162, dark, 'center')
    }
    for (let j = 0; j < 3; j++)
      if (g.config.reads) {
        const mx = flip ? 218 + j * 8 : 101 - j * 8
        s.diamond(mx, 164, 3, p.reads > j ? gold : '#514263', p.reads > j)
        if (p.reads === 3) s.diamond(mx, 164, 1, ivory)
      }
    s.rect(meterX, 169, 100, 5, '#3e2f55')
    const start = meterX + (flip ? 100 - p.logos : 0)
    s.rect(start, 169, p.logos, 5, col)
    s.rect(start, 169, p.logos, 1, ivory)
    s.rect(start, 173, p.logos, 1, flip ? '#bc3462' : '#1979ba')
    for (let j = 1; j < 4; j++) s.rect(meterX + j * 25, 169, 1, 5, dark)
    if (need) {
      const x = meterX + (flip ? 100 - hint.cost : hint.cost) - 1
      s.line(x, 169, x, 173, red)
      s.pixel(x, 169, ivory)
    }
    if (p.logos === 100) s.rect(meterX + ((g.frame >> 1) % 96), 169, 3, 5, ivory)
    const status = p.silence
      ? '...'
      : p.id === 11 && p.lastArt >= M.S1
        ? lang
          ? 'ECO'
          : 'ECHO'
        : p.prepared
          ? lang
            ? 'FORMA'
            : 'FORM'
          : p.buff
            ? lang
              ? 'CORAZA'
              : 'ARMOR'
            : p.posture
              ? 'II'
              : p.illusion
                ? lang
                  ? 'ECO'
                  : 'ECHO'
                : ''
    if (status) {
      const origin = flip ? 285 : x - 1
      s.rect(origin, 29, 32, 8, dark)
      tiny(s, status, origin + 2, 30, gold)
    }
    const foe = g.players[1 - side]
    if (foe.chain >= 2) {
      const cx = flip ? 307 : 13
      text(s, '' + foe.chain, cx + 1, 47, dark, anchor, 2)
      text(s, '' + foe.chain, cx, 46, ivory, anchor, 2)
      tiny(s, lang ? 'GOLPES' : 'HITS', cx + 1, 63, dark, anchor)
      tiny(s, lang ? 'GOLPES' : 'HITS', cx, 62, gold, anchor)
    }
  }
  s.poly([137, 4, 183, 4, 175, 23, 160, 30, 145, 23], dark)
  s.line(139, 5, 146, 22, gold)
  s.line(181, 5, 174, 22, gold)
  s.line(146, 22, 160, 28, '#9b5555')
  s.line(174, 22, 160, 28, '#9b5555')
  const sec = Math.ceil(g.time / 60)
  if (g.config.lesson) {
    s.ellipse(154, 14, 6, 5, ivory, false)
    s.ellipse(166, 14, 6, 5, ivory, false)
  } else text(s, String(sec).padStart(2, '0'), 160, 7, sec <= 10 ? red : ivory, 'center', 2)
}
