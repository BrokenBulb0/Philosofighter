import { keycap } from './bindings'
import { Surface, ink, type Color } from '../art/pixels'
import { gold, aqua, ivory, dark, red, muted } from '../art/hud'
import { text, tiny, width, trim, wrap } from '../art/font'
import { star, ring, background } from '../art/arena'
import { crest } from '../art/wordmark'
import { clips } from '../art/atlas'
import { school, type School, type Pair } from '../content/roster'
import { stages, stage } from '../content/stages'
import { levels } from '../core/difficulty'
import { rankNotes, tutors } from '../content/ranks'
import { completedLessons, lessons } from '../content/lessons'
import type { Arcade } from './game'
import { mainItems, cycle } from './model'
import { scene, ribbon, heading, footer, idle } from './common'

type Item = (typeof mainItems)[number]
const backdrops: Record<Item, number> = {
  cpu: 26,
  arcade: 25,
  versus: 10,
  online: 21,
  academy: 0,
  training: 14,
  survival: 11,
  trials: 1,
  tournament: 24,
  book: 2,
  settings: 5,
  credits: 17,
}
export const summaries: Record<Item, Pair> = {
  cpu: [
    'Pick your rival and arena for a duel against the CPU.',
    'Elige rival y escenario para un duelo contra la CPU.',
  ],
  arcade: [
    'Face your rival, break the seal and defeat the Void.',
    'Enfrenta a tu rival, rompe el sello y vence al Vacío.',
  ],
  versus: [
    'Challenge a friend on this device. Use two pads or share a keyboard.',
    'Reta a un amigo en este equipo con dos mandos o un solo teclado.',
  ],
  online: [
    'Invite a friend with a link or enter a private room code.',
    'Envía un enlace para un duelo o entra con el código de tu amigo.',
  ],
  academy: [
    'Learn to block, counter and land your first combo, step by step.',
    'Aprende a bloquear, contraatacar y hacer tu primer combo paso a paso.',
  ],
  training: [
    'Record a rival, inspect hitboxes or follow a combo demonstration.',
    'Graba a tu rival, mira las colisiones o sigue un combo de ejemplo.',
  ],
  survival: [
    'Face a new opponent after each win. Recover 18% between duels.',
    'Tras cada victoria recuperas un 18% de vida y llega un nuevo rival.',
  ],
  trials: [
    'Prove each doctrine in combat with a unique skill challenge.',
    'Pon a prueba cada doctrina con un reto de combate distinto.',
  ],
  tournament: [
    'Gather four or eight players. One loss and you are out.',
    'Reúne a cuatro u ocho personas. Una derrota y quedas fuera.',
  ],
  book: [
    'Explore the lives, works and ideas behind your moves.',
    'Explora las vidas, obras e ideas que inspiran tus técnicas.',
  ],
  settings: [
    'Tune the sound and screen, remap controls and set match rules.',
    'Ajusta sonido y pantalla, configura los controles y cambia las reglas.',
  ],
  credits: [
    'Discover the music and craft of the Eternal Agora.',
    'Descubre la música y el arte del Ágora eterna.',
  ],
}
export function panorama(s: Surface, a: Arcade, id: number, x: number, y: number, w = 176, h = 96) {
  const img = a.bank.get('panoramas')
  if (!img) return
  const sx = (id % 6) * 176,
    sy = Math.floor(id / 6) * 96
  if (w === 176 && h === 96) s.blit(img, x, y, sx, sy, 176, 96)
  else s.scaled(img, x, y, w, h, sx, sy, 176, 96)
}
function brackets(s: Surface, x: number, y: number, w: number, h: number, color: Color, length = 5) {
  for (const dx of [-1, 1])
    for (const dy of [-1, 1]) {
      const i = dx < 0 ? x : x + w - 1,
        j = dy < 0 ? y : y + h - 1
      s.line(i, j, i - dx * length, j, color)
      s.line(i, j, i, j - dy * length, color)
      s.pixel(i - dx, j - dy, color)
      s.pixel(i, j, ivory)
    }
}

function seal(s: Surface, x: number, y: number, t: number, r = 26, color = gold) {
  ring(s, x, y, r, 8, t / 100, color)
  ring(s, x, y, r - 4, 4, -t / 80, '#be6763')
  s.ellipse(x, y, r + 2, r + 2, '#b37770', false)
  for (let j = 0; j < 4; j++) {
    const angle = t / 100 + (j * Math.PI) / 2
    s.diamond(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 2, color)
  }
}

function emblem(s: Surface, a: Arcade, mode: Item, t: number) {
  const dx = 224,
    dy = 75
  const line = '#692448',
    copper = '#c86a3b'
  const plot = (pts: number[], c: string) => {
    const v = pts.map((n, i) => n + (i % 2 ? dy : dx))
    s.poly(v, c)
    s.poly(v, dark, false)
  }
  if (mode === 'tournament') {
    for (const d of [-1, 1]) {
      s.ellipse(dx + d * 17, dy - 9, 10, 12, dark, false)
      for (let k = 0; k < 3; k++) s.ellipse(dx + d * 17, dy - 9, 9 - k, 11 - k, k ? copper : gold, false)
    }
    plot(
      [-18, -20, 18, -20, 16, -3, 12, 4, 3, 10, 3, 16, 12, 20, -12, 20, -3, 16, -3, 10, -12, 4, -16, -3],
      copper,
    )
    s.poly([207, 56, 237, 56, 235, 70, 231, 77, 223, 82, 214, 78, 210, 72], gold)
    s.poly([210, 56, 215, 56, 217, 73, 214, 71], ivory)
    s.rect(205, 52, 39, 5, dark)
    s.rect(206, 53, 37, 3, gold)
    s.rect(206, 53, 37, 1, ivory)
    s.rect(210, 95, 29, 6, dark)
    s.rect(211, 96, 27, 2, copper)
    s.rect(215, 96, 15, 1, gold)
    s.diamond(dx, dy - 8, 7, line)
    s.diamond(dx, dy - 8, 5, red)
    s.diamond(dx, dy - 9, 2, ivory)
    star(s, 237, 53, 2 + Math.round(2 * Math.sin(t / 12)), gold)
  } else if (mode === 'settings') {
    plot(
      [
        -35, -13, -29, -18, -20, -18, -14, -13, 14, -13, 20, -18, 29, -18, 35, -13, 41, 12, 39, 20, 34, 23, 25,
        22, 15, 11, -15, 11, -25, 22, -34, 23, -39, 20, -41, 12,
      ],
      '#74619a',
    )
    plot(
      [
        -36, -6, -31, -14, -23, -16, -16, -10, 16, -10, 23, -16, 31, -14, 36, -6, 38, 11, 33, 16, 26, 16, 15, 6,
        -15, 6, -26, 16, -33, 16, -38, 11,
      ],
      '#302356',
    )
    s.rect(192, 71, 18, 7, dark)
    s.rect(198, 65, 7, 19, dark)
    s.rect(193, 72, 16, 4, muted)
    s.rect(199, 66, 4, 16, muted)
    for (let j = 0; j < 4; j++) {
      const x = 248 + [0, 7, 0, -7][j],
        y = 74 + [-7, 0, 7, 0][j]
      s.ellipse(x, y, 4, 4, dark)
      s.ellipse(x, y, 3, 3, [gold, red, aqua, '#e398ff'][j])
      if ((t >> 5) % 4 === j) star(s, x - 1, y - 1, 2, ivory)
    }
    s.rect(216, 74, 6, 2, gold)
    s.rect(226, 74, 6, 2, gold)
  } else if (mode === 'credits') {
    for (const d of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        s.rect(223 + d * (j * 5 + 2), 57, 1, 38, j === Math.floor(t / 18) % 3 ? ivory : gold)
      }
      plot(
        [
          0,
          25,
          15 * d,
          23,
          26 * d,
          14,
          28 * d,
          2,
          23 * d,
          -12,
          27 * d,
          -22,
          24 * d,
          -26,
          19 * d,
          -22,
          15 * d,
          -12,
          19 * d,
          2,
          16 * d,
          13,
          9 * d,
          16,
          0,
          16,
        ],
        copper,
      )
      s.line(224 + 25 * d, 52, 224 + 19 * d, 61, gold)
      s.line(224 + 19 * d, 61, 224 + 24 * d, 78, gold)
      s.line(224 + 24 * d, 78, 224 + 20 * d, 88, gold)
      s.line(224 + 20 * d, 88, 224 + 10 * d, 94, gold)
      s.diamond(224 + 24 * d, 50, 4, gold)
      s.diamond(224 + 24 * d, 50, 2, ivory)
    }
    s.rect(203, 56, 43, 3, gold)
    s.rect(203, 56, 43, 1, ivory)
    s.diamond(224, 96, 6, copper)
    s.diamond(224, 96, 4, gold)
    s.diamond(224, 96, 2, red)
  } else if (mode === 'book') {
    for (const [j, id] of [0, 1, 2].entries()) {
      const x = 159 + j * 45
      s.rect(x - 3, 50, 45, 47, dark)
      s.frame(x - 2, 51, 43, 45, copper)
      brackets(s, x - 3, 50, 45, 47, gold)
      a.bank.portrait(s, id, x, 54, 39)
    }
  }
}
// The menu always draws a real preview. Remote play is represented by a pair
// of gates, independent of any socket or the presence of other players.
function preview(s: Surface, a: Arcade, mode: Item) {
  const t = a.clock
  panorama(s, a, backdrops[mode], 136, 34)
  s.veil(dark, mode === 'settings' || mode === 'credits' || mode === 'tournament' ? 147 : 51, 136, 34, 176, 96)
  for (let j = 0; j < 12; j++)
    s.pixel(142 + ((j * 53) % 161), 116 - ((t / 5 + 35 * j) % 75), j % 3 ? gold : ivory)
  const actor = (id: number, x: number, flip = false, pose = 'idle', frame = -1) => {
    const f = frame < 0 ? Math.floor((t + (flip ? 17 : 0)) / clips[pose].hold) % clips[pose].count : frame
    s.ellipse(x, 113, 23, 3, dark)
    a.bank.draw(s, id, pose, f, x, 113, flip)
  }
  switch (mode) {
    case 'cpu':
      actor(0, 177)
      actor(11, 270, true)
      break
    case 'arcade':
      seal(s, 258, 75, t, 29, '#ee8adf')
      s.ellipse(258, 75, 21, 21, dark)
      s.ellipse(258, 75, 14, Math.min(6, Math.abs((t % 169) - 35)), ivory)
      s.diamond(258, 75, 6, '#bc4eb2')
      s.diamond(258, 75, 3, dark)
      actor(0, 181, false, 'intro', 6)
      break
    case 'versus':
      actor(10, 179)
      actor(1, 268, true)
      break
    case 'online':
      for (let i = 0; i < 2; i++) {
        const x = 178 + i * 92,
          c = i ? aqua : gold
        s.ellipse(x, 74, 20, 35, dark)
        s.ellipse(x, 74, 21, 36, c, false)
        s.ellipse(x, 74, 17, 32, '#9761a8', false)
        for (let j = 0; j < 5; j++) {
          const k = (t / 4 + j * 14) % 71
          s.pixel(x + Math.sin(k / 7) * 8, 98 - k * 0.7, c)
        }
        s.diamond(x, 74, 7, c, false)
      }
      s.line(178, 74, 270, 74, ivory)
      for (let j = 0; j < 4; j++) s.diamond(178 + (((t >> 1) + j * 23) % 92), 74, 2, j % 2 ? gold : aqua)
      break
    case 'academy':
      actor(0, 192, false, 'guard', 2)
      actor(10, 254, true, 'hp', 3)
      star(s, 211, 77, 3 + Math.round(Math.sin(t / 7) * 2), aqua)
      break
    case 'training':
      actor(11, 189, false, 'hk', 4)
      actor(0, 254, true, 'hit', 2)
      s.frame(172, 60, 30, 51, aqua)
      s.frame(204, 65, 43, 16, red)
      s.frame(241, 54, 29, 60, aqua)
      break
    case 'survival':
      for (let j = 0; j < 3; j++)
        a.bank.draw(
          s,
          [1, 10, 0][j],
          'idle',
          Math.floor(t / 7 + j) % 10,
          280 - j * 20,
          108,
          true,
          0,
          ink(j === 1 ? '#312353' : '#130d2e'),
        )
      actor(11, 177)
      break
    case 'trials':
      seal(s, 266, 75, t, 21, aqua)
      s.diamond(266, 75, 8, aqua)
      s.diamond(266, 75, 4, ivory)
      actor(1, 189, false, 'cast', 3)
      break
    default:
      emblem(s, a, mode, t)
  }
  let detail = ''
  switch (mode) {
    case 'cpu':
    case 'arcade':
    case 'survival':
      detail = '←  CPU   ' + levels[a.options.difficulty].name[a.l] + '  →'
      break
    case 'versus':
      detail = 'P1   VS   P2'
      break
    case 'online':
      detail = a.t('Invite / Join', 'Invitar / Entrar')
      break
    case 'academy':
      detail = completedLessons(a.save.lessons) + ' / ' + lessons.length + '   ' + a.t('Lessons', 'Lecciones')
      break
    case 'trials':
      detail = a.save.trials.length + ' / 26   ' + a.t('Cleared', 'Superadas')
      break
    case 'training':
      detail = a.t('Free practice', 'Práctica libre')
      break
    case 'tournament':
      detail = a.t('4 or 8 players', '4 u 8 jugadores')
      break
    case 'book':
      detail = a.save.known.length + ' / 25   ' + a.t('Open files', 'Fichas abiertas')
      break
    case 'settings':
      detail = a.t('Options / Controls', 'Opciones / Controles')
      break
    case 'credits':
      detail = 'BrokenBulb0'
      break
  }
  s.rect(136, 118, 176, 12, dark)
  tiny(s, detail, 224, 122, gold, 'center')
  s.frame(135, 33, 178, 98, '#a25b62')
  brackets(s, 134, 32, 180, 100, gold, 9)
  if (['cpu', 'arcade', 'survival'].includes(mode)) {
    a.zone(136, 116, 88, 15, () => a.tap('left'))
    a.zone(224, 116, 88, 15, () => a.tap('right'))
  }
  a.zone(136, 33, 176, 98, () => a.tap('ok'))
}

export function menu(s: Surface, a: Arcade) {
  scene(s, a, 130)
  crest(s, a.clock)
  s.rect(6, 33, 122, 127, dark)
  s.rect(8, 34, 1, 125, '#573251')
  for (const [i, key] of mainItems.entries()) {
    const on = i === a.cursor,
      y = 35 + i * 10 + Number(i >= 4) * 3 + Number(i >= 9) * 3
    if (i === 4 || i === 9) ribbon(s, 16, y - 3, 99, '#663c60')
    if (on) {
      s.poly([5, y - 1, 130, y - 1, 125, y + 8, 1, y + 8], '#902344')
      s.line(6, y - 1, 128, y - 1, '#dd5e4a')
      s.diamond(11, y + 4, 3, gold)
      s.diamond(11, y + 4, 1, ivory)
    } else s.diamond(11, y + 4, 1, i >= 4 && i < 9 ? '#956797' : '#b77579')
    const label = a.label(key)
    text(s, label, 19, y + 1, on ? gold : ivory, 'left', 1, width(label) > 106)
    a.zone(3, y - 1, 127, 10, () => a.tap('ok', i))
  }
  const mode = mainItems[a.cursor]
  preview(s, a, mode)
  s.rect(135, 133, 178, 28, dark)
  const lines = wrap(summaries[mode][a.l], 170, true)
  for (const [j, line] of lines.entries())
    tiny(s, line, 224, 136 + j * 8 + (3 - lines.length) * 4, ivory, 'center')
  footer(s, a)
  tiny(s, keycap(a, 'help') + a.t('  HOW TO PLAY', '  CÓMO JUGAR'), 160, 171, aqua, 'center')
  a.zone(102, 165, 116, 15, () => a.tap('help'))
}

function stats(s: Surface, a: Arcade, c: School, x: number, y: number) {
  const meters = [
    ['VIT', Math.round((c.hp - 790) / 55)],
    [a.t('SPD', 'VEL'), Math.round((c.speed - 13) / 3)],
    [a.t('PWR', 'POD'), Math.round((c.power - 84) / 4)],
  ] as const
  for (const [i, [name, n]] of meters.entries()) {
    tiny(s, name, x, y + i * 8, muted)
    for (let j = 0; j < 6; j++) s.rect(x + 19 + j * 6, y + i * 8, 5, 5, j < n ? c.tint : '#433458')
  }
}
export function pick(s: Surface, a: Arcade) {
  scene(s, a, 197)
  const c = a.active,
    id = c.id,
    side = a.pick,
    lang = a.l
  const focus = side ? red : aqua
  heading(s, a.t('Choose your philosopher', 'Elige tu filósofo'))
  const marker = side ? 'P1  ' + school(a.choices[0]).name[lang] : a.label(a.mode)
  s.rect(3, 4, 86, 11, dark)
  tiny(s, trim(marker, 81, true), 7, 7, side ? aqua : muted)
  s.rect(255, 4, 65, 11, dark)
  tiny(s, a.sideLabel + '   ' + (a.cursor + 1) + '/' + a.roster.length, 312, 7, focus, 'right')
  s.rect(5, 22, 126, 119, dark)
  const grid = a.roster
  for (let j = 0; j < 26; j++) {
    const secret = j >= 20,
      w = secret ? 20 : 24
    const x = secret ? 9 + 20 * (j - 20) : 9 + (j % 5) * 24
    const y = secret ? 123 : 25 + Math.floor(j / 5) * 24
    const i = secret ? grid.findIndex((r) => r.id === j) : j
    const n = w - 3
    s.frame(x - 1, y - 1, n + 2, n + 2, secret ? '#8e526a' : '#5b416e')
    if (i === -1) {
      const cx = x + 8,
        cy = y + 8
      s.diamond(cx, cy, 7, '#462848')
      s.diamond(cx, cy, 6, '#1c1335')
      s.frame(cx - 2, cy - 4, 5, 5, '#976b8c')
      s.rect(cx - 3, cy - 1, 7, 5, '#976b8c')
      s.rect(cx, cy, 1, 2, dark)
      a.zone(x - 1, y - 1, w, w, () => a.showSecrets(j - 20))
      continue
    }
    a.bank.portrait(s, j, x, y, n)
    if (j === a.choices[0] && side) {
      s.frame(x - 1, y - 1, n + 2, n + 2, aqua)
      s.rect(x, y + n - 7, 12, 7, dark)
      tiny(s, 'P1', x + 1, y + n - 6, aqua)
    }
    if (j === id) {
      s.frame(x - 1, y - 1, n + 2, n + 2, ivory)
      brackets(s, x - 2, y - 2, n + 4, n + 4, focus, 7)
      s.poly([x + n - 7, y + n, x + n, y + n - 7, x + n, y + n], focus)
    }
    if (a.mode === 'trials' && a.save.trials.includes(j)) s.diamond(x + 2, y + 3, 2, gold)
    a.zone(x - 1, y - 1, w, w, () => {
      if (j === a.active.id) a.tap('ok')
      else a.choose(i)
    })
  }
  s.rect(5, 142, 126, 21, dark)
  tiny(s, c.doctrine[lang], 68, 145, c.tint, 'center')
  tiny(s, c.style[lang] + '  ' + a.t('LV ', 'DIF ') + c.level + '/3', 68, 155, ivory, 'center')

  const cx = 225
  text(s, c.name[lang], cx + 1, 28, '#80244d', 'center', 2)
  text(s, c.name[lang], cx, 26, c.tint, 'center', 2)
  s.rect(136, 45, 178, 88, '#170f2a')
  panorama(s, a, id, 136, 45, 178, 88)
  s.veil(dark, 164, 136, 45, 178, 88)
  s.poly([136, 45, 214, 45, 203, 133, 136, 133], dark)
  s.frame(141, 46, 59, 59, '#915369')
  a.bank.portrait(s, id, 143, 48, 55)
  brackets(s, 140, 45, 61, 61, c.tint)
  stats(s, a, c, 143, 109)
  seal(s, 261, 84, a.clock, 32, '#915373')
  s.ellipse(260, 120, 36, 4, '#875166')
  s.ellipse(260, 120, 34, 3, '#2d1739')
  idle(s, a, id, 259, id === 25 ? 124 : 120, true, a.palettes[side])
  s.rect(208, 126, 106, 9, dark)
  tiny(s, c.vessel[lang], 261, 128, c.tint, 'center')
  for (let i = 0; i < 4; i++) s.diamond(307, 100 + i * 7, 2, i === a.palettes[side] ? ivory : '#875177')
  s.rect(136, 136, 178, 27, dark)
  const lines = wrap(c.passive[lang], 174, true)
  for (const [j, row] of lines.entries())
    tiny(s, row, cx, 139 + j * 8 + (3 - lines.length) * 4, ivory, 'center')
  a.zone(205, 45, 114, 89, () => a.tap('color'))
  a.zone(136, 45, 69, 89, () => a.tap('help'))
  footer(s, a)
  tiny(
    s,
    keycap(a, 'color') + ' COLOR  /  ' + keycap(a, 'help') + ' ' + a.t('MOVES', 'GOLPES'),
    160,
    171,
    aqua,
    'center',
  )
  a.zone(104, 165, 56, 15, () => a.tap('color'))
  a.zone(160, 165, 56, 15, () => a.tap('help'))
}

export function arenaSelect(s: Surface, a: Arcade) {
  background(s, a.bank, a.stage, a.clock, 32, 0, a.options.safe)
  heading(s, a.t('Choose arena', 'Elige escenario'))
  s.rect(0, 118, 320, 47, dark)
  ribbon(s, 19, 117, 282, gold)
  text(s, stage(a.stage).title[a.l], 160, 122, ivory, 'center')
  tiny(s, a.stage + 1 + ' / ' + stages.length, 311, 123, gold, 'right')
  for (const dir of [-1, 1]) {
    const x = 160 + dir * 142
    s.diamond(x, 74, 9, dark)
    s.diamond(x, 74, 9, gold, false)
    text(s, dir > 0 ? '>' : '<', x, 71, ivory, 'center')
  }
  for (let j = -3; j <= 3; j++) {
    const k = cycle(a.stage + j, stages.length)
    const x = 160 + j * 45 - (j ? 20 : 22),
      y = j ? 137 : 135,
      n = j ? 40 : 44,
      h = j ? 22 : 26
    s.frame(x - 1, y - 1, n + 2, h + 2, j ? '#82506c' : ivory)
    panorama(s, a, k, x, y, n, h)
    if (j) s.veil(dark, 20, x, y, n, h)
    else brackets(s, x - 2, y - 2, n + 4, h + 4, gold, 6)
    a.zone(x - 1, y - 1, n + 2, h + 2, () => (j ? a.tap('more', k) : a.tap('ok')))
  }
  a.zone(0, 20, 95, 111, () => a.tap('left'))
  a.zone(225, 20, 95, 111, () => a.tap('right'))
  a.zone(95, 20, 130, 111, () => a.tap('ok'))
  footer(s, a)
  tiny(s, '↑↓  5    ' + keycap(a, 'color') + '  ' + a.t('RANDOM', 'AZAR'), 160, 171, aqua, 'center')
  a.zone(104, 165, 44, 15, () => a.tap('down'))
  a.zone(148, 165, 69, 15, () => a.tap('color'))
}

const duelGlyph = new Surface(72, 50)
{
  const paths = [
    [5, 6, 15, 6, 15, 29, 27, 6, 37, 6, 17, 44, 7, 44],
    [
      46, 7, 67, 7, 62, 15, 47, 15, 44, 20, 58, 20, 61, 24, 52, 40, 47, 43, 23, 43, 28, 35, 44, 35, 47, 29, 33,
      29, 31, 25, 40, 11,
    ],
  ]
  for (const [dy, color] of [
    [3, dark],
    [2, '#ae2436'],
    [0, dark],
  ] as const)
    for (const path of paths)
      for (let y = -2; y <= 2; y++)
        for (let x = -2; x <= 2; x++)
          duelGlyph.poly(
            path.map((n, i) => n + (i % 2 ? y + dy : x)),
            color,
          )
  for (const path of paths) duelGlyph.poly(path, ivory)
  for (let y = 8; y < 45; y++) {
    const tones = [ivory, '#ffe583', '#ffc357', '#ff9344', '#ff6844', '#de294b', '#ff7647', '#ffb750']
    for (let x = 0; x < 72; x++)
      if (duelGlyph.at(x, y) === ink(ivory)) duelGlyph.pixel(x, y, tones[Math.floor((y - 8) / 5)])
  }
}
export function clash(s: Surface, a: Arcade) {
  const t = a.clock
  const img = a.bank.get('panoramas')
  if (img) panorama(s, a, a.stage, 0, 0, 320, 180)
  else scene(s, a)
  s.veil(dark, 126)
  for (let j = 0; j < 2; j++) {
    const c = school(a.choices[j]),
      x = j ? 246 : 74,
      d = j ? -1 : 1,
      edge = j ? 319 : 0
    const tint = j ? red : aqua
    const lo = j ? '#792348' : '#164074',
      hi = j ? '#bd2a4b' : '#15819b'
    const half = (v: number[]) => v.map((n, i) => (i % 2 ? n : edge + n * d))
    s.poly(half([0, 19, 155, 19, 125, 136, 0, 153]), lo)
    for (let i = 0; i < 15; i++) {
      const y = 21 + i * 8,
        len = 16 + ((i * 133 + (a.options.safe ? 0 : t * 3)) % 94)
      s.line(edge, y, edge + len * d, y, hi)
      if (i % 3 === 0) s.line(edge, y + 1, edge + (len + 4) * d, y + 1, hi)
    }
    s.poly(half([145, 19, 152, 19, 122, 136, 115, 136]), hi)
    s.line(edge + 155 * d, 19, edge + 125 * d, 136, tint)
    s.rect(x - 53, 21, 106, 105, dark)
    a.bank.portrait(s, c.id, x - 50, 24, 100, !!j)
    s.frame(x - 52, 22, 104, 104, hi)
    brackets(s, x - 53, 21, 106, 106, tint, 14)
    s.poly(half([0, 121, 159, 121, 148, 153, 0, 157]), dark)
    s.line(edge, 121, edge + d * 159, 121, tint)
    const name = c.name[a.l]
    const scale = width(name, false, 2) <= 144 ? 2 : 1
    text(s, name, x + 1, 126 + 1, lo, 'center', scale)
    text(s, name, x, 126, c.tint, 'center', scale)
    tiny(s, c.vessel[a.l] + '  /  ' + c.style[a.l], x, 145, ivory, 'center')
  }
  const points = [173, 18, 153, 66, 166, 60, 149, 101, 163, 95, 148, 158]
  for (let i = 2; i < points.length; i += 2)
    for (const [dx, col] of [
      [-2, red],
      [2, '#fb8842'],
      [-1, gold],
      [1, gold],
      [0, ivory],
    ] as const)
      s.line(points[i - 2] + dx, points[i - 1], points[i] + dx, points[i + 1], col)
  s.blit(duelGlyph, 124, 49)
  for (let i = 0; i < 18; i++) {
    const f = (t + 13 * i) % 53
    const dx = (i % 2 ? -1 : 1) * f * 0.72
    s.pixel(160 + dx, 75 + Math.cos(17 * i) * f, i % 3 ? gold : red)
  }
  if (!a.options.safe) star(s, 183, 58, Math.max(0, 3 - Math.abs(12 - (t % 46)) / 3), gold)
  heading(s, stage(a.stage).title[a.l])
  s.rect(0, 159, 320, 21, dark)
  s.rect(0, 159, 320, 1, '#694568')
  const progress = Math.min(160, Math.ceil((160 * a.age) / 101))
  s.rect(0, 159, progress, 1, aqua)
  s.rect(320 - progress, 159, progress, 1, red)
  tiny(s, keycap(a, 'skip') + a.t(' TO SKIP', ' PARA SALTAR'), 10, 168, muted)
  const rank = a.bot && ['cpu', 'arcade', 'survival'].includes(a.mode) ? levels[a.bot.level].name[a.l] : ''
  tiny(s, rank ? 'CPU  /  ' + rank : a.label(a.mode), 160, 168, gold, 'center')
  tiny(s, keycap(a, 'help') + a.t('  MOVES', '  TÉCNICAS'), 310, 168, aqua, 'right')
  a.zone(227, 155, 93, 25, () => a.tap('help'))
  a.zone(0, 0, 320, 180, () => a.tap('ok'))
}

/** Pick an opponent temperament before committing to a new solo run. */
export function difficulty(s: Surface, a: Arcade) {
  scene(s, a, 181)
  const n = a.cursor,
    l = a.l,
    r = levels[n],
    id = tutors[n]
  const colors = ['#90e6b5', aqua, '#7ac3fd', gold, '#ffa568', red, '#e99aff']
  const c = colors[n],
    t = a.options.safe ? 40 : a.clock
  heading(s, a.label(a.mode) + '  /  ' + a.label('difficulty'))
  for (let i = 0; i < levels.length; i++) {
    const y = 24 + i * 20,
      on = i === n
    if (on) {
      s.poly([4, y, 142, y, 135, y + 17, 4, y + 17], colors[i])
      s.poly([8, y + 1, 139, y + 1, 134, y + 16, 8, y + 16], '#67243d')
    } else s.rect(8, y + 16, 123, 1, '#42253e')
    tiny(s, '0' + (i + 1), 12, y + 6, on ? gold : muted)
    text(s, levels[i].name[l], 29, y + 5, on ? ivory : colors[i])
    for (let j = 0; j < 7; j++) {
      const h = 3 + j
      s.rect(103 + j * 4, y + 12 - h, 3, h, j <= i ? colors[i] : '#352742')
    }
    a.zone(4, y, 135, 19, () => a.tap(on ? 'ok' : 'color', i))
  }
  panorama(s, a, id, 146, 25, 164, 88)
  s.frame(145, 24, 166, 90, c)
  seal(s, 228, 68, t, 34, c)
  idle(s, a, id, 228, 107, false, 0)
  s.poly([147, 26, 179, 26, 174, 37, 147, 37], dark)
  tiny(s, n + 1 + ' / 7', 151, 29, ivory)
  brackets(s, 144, 23, 168, 92, c, 7)
  s.rect(147, 116, 162, 45, dark)
  const ms = Math.round((1000 * r.reaction) / 60)
  tiny(s, a.t('REACTION', 'REACCIÓN') + '  ' + ms + ' MS', 228, 120, c, 'center')
  const lines = wrap(rankNotes[n][l], 154, true)
  for (let i = 0; i < lines.length; i++) tiny(s, lines[i], 228, 131 + i * 9, ivory, 'center')
  a.zone(144, 23, 170, 138, () => a.tap('ok'))
  footer(s, a, undefined, keycap(a, 'ok') + a.t('  SELECT', '  ELEGIR'))
  tiny(s, a.t('↑ ↓  LEVEL', '↑ ↓  NIVEL'), 160, 171, aqua, 'center')
}
