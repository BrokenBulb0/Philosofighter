import { type Surface } from '../art/pixels'
import { gold, aqua, ivory, dark, muted } from '../art/hud'
import { paragraph, tiny, trim, text } from '../art/font'
import { school } from '../content/roster'
import { archive } from '../content/archive'
import { moves, M, advantage } from '../core/moves'
import { type Arcade } from './game'
import { secrets } from './progress'
import { scene, ribbon, heading, footer } from './common'
import { entryPages } from './journeys'

export function journal(s: Surface, a: Arcade) {
  scene(s, a, 201)
  const n = a.cursor,
    c = school(n),
    unlocked = a.save.known.includes(n)
  heading(s, a.label('book') + '   ' + a.save.known.length + '/25')
  for (let id = 0; id < 25; id++) {
    const x = 12 + (id % 5) * 26,
      y = 26 + Math.floor(id / 5) * 26
    const open = a.save.known.includes(id)
    a.bank.portrait(s, id, x, y, 23)
    if (!open) {
      s.veil(dark, 188, x, y, 23, 23)
      s.frame(x + 8, y + 9, 7, 6, muted)
      s.frame(x + 9, y + 6, 5, 4, muted)
    }
    s.frame(x - 1, y - 1, 25, 25, id === n ? gold : open ? '#966681' : '#4f335f')
    if (id === n) s.frame(x - 2, y - 2, 27, 27, ivory)
    if (a.save.crowns.includes(id)) s.diamond(x + 3, y + 3, 2, gold)
    a.zone(x - 1, y - 1, 26, 26, () => {
      if (a.cursor === id) a.tap('ok')
      else a.cursor = id
    })
  }
  s.frame(202, 24, 58, 58, c.tint)
  a.bank.portrait(s, n, 203, 25, 56)
  if (!unlocked) s.veil(dark, 119, 203, 25, 56, 56)
  text(s, c.name[a.l], 231, 89, c.tint, 'center')
  tiny(s, archive[n].dates, 231, 102, muted, 'center')
  paragraph(
    s,
    unlocked
      ? archive[n].school[a.l]
      : a.t('Meet this school in a duel to unlock.', 'Encuentra esta escuela en un duelo para abrir.'),
    231,
    115,
    150,
    unlocked ? ivory : muted,
    'center',
    true,
    9,
  )
  ribbon(s, 161, 139, 139, '#8b4d74')
  tiny(
    s,
    unlocked ? a.t('ENTER  READ', 'ENTER  LEER') : a.t('SEALED', 'CERRADO'),
    231,
    148,
    unlocked ? aqua : gold,
    'center',
  )
  a.zone(151, 25, 162, 130, () => a.tap('ok'))
  footer(s, a, undefined, a.t('ENTER  READ', 'ENTER  LEER'))
  tiny(s, 'C  ' + a.label('secrets'), 160, 171, aqua, 'center')
  a.zone(101, 166, 118, 14, () => a.tap('color'))
}
const domainLabel = (src: string) => {
  const url = new URL(src)
  const base = url.hostname.replace('www.', '')
  const resource =
    url.pathname.split('/').filter(Boolean).at(-1)?.replaceAll('-', ' ').replaceAll('_', ' ') || ''
  return base + ' / ' + resource
}
export function entry(s: Surface, a: Arcade) {
  scene(s, a, 229)
  const id = a.entry,
    c = school(id),
    item = archive[id],
    l = a.l
  heading(s, c.full)
  const page = a.page
  const title = [
    a.t('Life', 'Vida'),
    a.t('Ideas', 'Ideas'),
    a.t('Iconography', 'Iconografía'),
    ...c.moves,
    a.t('Sources', 'Fuentes'),
  ][page]
  text(s, trim(title, 241), 160, 27, c.tint, 'center')
  ribbon(s, 15, 38, 290, '#724566')
  const body = (str: string, y: number, x = 16, w = 288, small = false) =>
    paragraph(s, str, x, y, w, ivory, 'left', small, small ? 9 : 11)
  if (page === 0) {
    s.frame(15, 46, 52, 52, c.tint)
    a.bank.portrait(s, id, 16, 47, 50)
    tiny(s, item.dates, 74, 46, gold)
    body(item.bio[l], 57, 74, 234, true)
    tiny(s, a.t('READING', 'LECTURAS'), 16, 107, aqua)
    body(item.works[l], 117)
  } else if (page === 1) {
    tiny(s, item.school[l], 16, 47, gold)
    body(item.concept[l], 57)
    tiny(s, a.t('CONNECTIONS', 'RELACIONES'), 16, 104, aqua)
    body(item.link[l], 115)
  } else if (page === 2) {
    s.frame(15, 46, 69, 69, c.tint)
    a.bank.portrait(s, id, 16, 47, 67)
    body(item.icon[l], 48, 94, 209)
    tiny(s, a.t('ORIGINAL INTERPRETATION', 'INTERPRETACIÓN ORIGINAL'), 16, 122, gold)
    body(
      a.t(
        'The portrait imagines a historical figure. The fighter embodies an idea.',
        'El retrato imagina una figura histórica. El luchador encarna una idea.',
      ),
      133,
      16,
      288,
      true,
    )
  } else if (page === 8) {
    tiny(
      s,
      a.t('SELECT A REFERENCE TO OPEN IN YOUR BROWSER', 'ELIGE UNA REFERENCIA PARA ABRIRLA EN EL NAVEGADOR'),
      16,
      46,
      gold,
    )
    for (const [i, src] of item.sources.entries()) {
      const y = 59 + i * 18
      if (i === a.cursor) s.rect(13, y - 3, 294, 14, '#642652')
      text(s, i + 1 + '. ' + trim(domainLabel(src), 263), 18, y, i === a.cursor ? gold : ivory)
      a.zone(14, y - 3, 292, 15, () => a.tap('ok', i))
    }
  } else {
    const index = page - 3,
      m = moves(id)[index === 4 ? M.Ult : M.S1 + index]
    tiny(s, a.t('ARENA FICTION', 'FICCIÓN DEL ÁGORA'), 16, 48, gold)
    body(item.moves[index][l], 60)
    const required = ['ART', '→ ART', '← ART', '↓ ART', 'ULT'][index]
    const stat =
      m.kind === 'echo'
        ? a.t('Last art x1', 'Último arte x1')
        : m.damage
          ? m.damage + (m.hits > 1 ? ' x ' + m.hits : '') + ' DMG'
          : a.t('Utility', 'Apoyo')
    ribbon(s, 16, 103, 289, '#774877')
    text(s, required + '   ' + (m.cost || 0) + ' LOGOS', 16, 112, aqua)
    text(s, stat, 302, 112, ivory, 'right')
    if (m.kind === 'echo') {
      tiny(
        s,
        a.t(
          'Uses the last art timing. Store a new one to repeat.',
          'Usa los tiempos del arte anterior. Haz otro para repetir.',
        ),
        16,
        140,
        gold,
      )
    } else {
      tiny(s, a.t('START   ACTIVE   RECOVERY', 'INICIO   ACTIVO   RECUPERACIÓN'), 16, 128, muted)
      tiny(
        s,
        m.start + '     ' + m.active + (m.hits > 1 ? 'x' + m.hits : '') + '      ' + m.recovery,
        16,
        140,
        ivory,
      )
      if (m.kind === 'strike')
        tiny(
          s,
          'HIT ' + (m.launch ? 'KD' : advantage(m)) + '  BLK ' + advantage(m, true),
          302,
          140,
          gold,
          'right',
        )
    }
  }
  for (const d of [-1, 1]) {
    text(s, d < 0 ? '←' : '→', 160 + d * 137, 27, gold, 'center')
    a.zone(d < 0 ? 0 : 290, 18, 30, 25, () => a.tap(d < 0 ? 'left' : 'right'))
    a.zone(d < 0 ? 110 : 168, 151, 42, 29, () => a.tap(d < 0 ? 'left' : 'right'))
  }
  for (let i = 0; i < entryPages; i++)
    s.diamond(120 + i * 10, 159, i === page ? 2 : 1, i === page ? gold : muted)
  footer(s, a, undefined, page === 8 ? a.t('ENTER  OPEN', 'ENTER  ABRIR') : a.t('ENTER  NEXT', 'ENTER  SIGUE'))
  tiny(s, '←  ' + (page + 1) + ' / ' + entryPages + '  →', 160, 171, gold, 'center')
}
export function secretPage(s: Surface, a: Arcade) {
  scene(s, a, 208)
  heading(s, a.label('secrets'))
  for (let i = 0; i < 6; i++) {
    const x = 21 + i * 48,
      y = 35,
      id = 20 + i
    a.bank.portrait(s, id, x, y, 38)
    const open = a.save.unlocked.includes(id)
    if (!open) s.veil(dark, 150, x, y, 38, 38)
    s.frame(x - 1, y - 1, 40, 40, i === a.cursor ? gold : open ? aqua : muted)
    tiny(s, open ? 'OK' : '?', x + 19, 79, open ? aqua : muted, 'center')
    a.zone(x - 2, y - 4, 46, 56, () => {
      a.cursor = i
    })
  }
  const id = 20 + a.cursor,
    champ = school(id)
  text(s, champ.name[a.l], 160, 95, champ.tint, 'center')
  paragraph(
    s,
    a.save.unlocked.includes(id)
      ? a.t('Unlocked. Select this fighter in any mode.', 'Desbloqueado. Ya puedes elegirlo en cualquier modo.')
      : secrets[a.cursor][a.l],
    160,
    111,
    281,
    ivory,
    'center',
  )
  tiny(
    s,
    a.t('TRIALS', 'PRUEBAS') +
      ' ' +
      a.save.trials.length +
      '/26    ' +
      a.t('SURVIVAL', 'RÉCORD') +
      ' ' +
      a.save.survival +
      '    ARCADE ' +
      a.save.crowns.length +
      '/26',
    160,
    151,
    aqua,
    'center',
  )
  footer(s, a, undefined, a.t('ENTER  CLOSE', 'ENTER  VOLVER'))
}
