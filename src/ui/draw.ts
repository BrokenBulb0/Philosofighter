import { supers } from '../content/supers'
import { overture } from './overture'
import { binding, keycap } from './bindings'
import { B } from '../core/buttons'
import { menu, pick, arenaSelect, clash, difficulty } from './front'
import { modeScreen, fightExtras } from './modes'
import { Surface } from '../art/pixels'
import { gold, aqua, ivory, dark, red, muted, banner } from '../art/hud'
import { text, tiny, paragraph, trim } from '../art/font'

import { wordmark } from '../art/wordmark'
import { source } from '../audio/announcer'

import { settingsRows } from './settings'
import type { Arcade } from './game'

import { short, padName, commands } from './options'

import { scene, ribbon, heading, footer, idle, menuList } from './common'
function title(s: Surface, a: Arcade) {
  if (a.exhibition.render(s, a)) return
  scene(s, a)
  idle(s, a, 0, 59, 155, false, 0, true)
  idle(s, a, 11, 260, 155, true, 0, true)
  wordmark(s, a.clock, 36)
  s.poly([91, 89, 229, 89, 221, 101, 99, 101], '#1c0f31')
  ribbon(s, 104, 89, 112, '#da7352')
  text(s, 'Ideas are weapons.', 160, 92, ivory, 'center', 1, false, 2)
  const prompt = a.online.invitation ? a.t('1v1 invite', 'Reto 1v1') : a.t('Press start', 'Pulsa start')
  s.poly([106, 126, 214, 126, 207, 140, 113, 140], dark)
  text(s, prompt, 160, 130, a.clock % 86 < 59 ? gold : ivory, 'center', 1, false, 2)
  for (const dir of [-1, 1]) s.diamond(160 + dir * (44 + Math.round(Math.sin(a.clock / 9))), 133, 2, red)
  s.rect(122, 146, 76, 9, dark)
  tiny(
    s,
    a.device === 'pad'
      ? 'A  /  START'
      : a.device === 'touch'
        ? a.t('TAP  /  OK', 'TOCA  /  OK')
        : a.t('ENTER  /  TAP', 'ENTER  /  TOCA'),
    160,
    148,
    ivory,
    'center',
  )
  s.rect(124, 163, 72, 13, dark)
  tiny(s, a.l ? '←  ESPAÑOL  →' : '←  ENGLISH  →', 160, 167, aqua, 'center')
  overture(s, a)
  a.zone(114, 160, 92, 20, () => a.tap('color'))
  a.zone(0, 0, 320, 180, () => a.tap('ok'))
}
function settings(s: Surface, a: Arcade) {
  scene(s, a, 210)
  heading(s, a.t('Settings', 'Opciones'))
  const options = settingsRows(a)
  const start = a.cursor < 9 ? 0 : 9
  for (let j = start; j < Math.min(start + 9, options.length); j++) {
    const [name, value] = options[j]
    const y = 29 + (j - start) * 14,
      active = a.cursor === j
    if (active) s.rect(32, y - 3, 256, 13, '#75305b')
    text(s, String(name), 40, y, active ? gold : ivory)
    const edit = active && value !== '<' && value !== '>'
    text(s, edit ? '<  ' + value + '  >' : String(value), 280, y, active ? gold : aqua, 'right')
    a.zone(25, y - 3, 163, 13, () => a.tap('left', j))
    a.zone(188, y - 3, 105, 13, () => a.tap('right', j))
  }
  tiny(s, keycap(a, 'color') + '    ' + (start ? '2' : '1') + ' / 2   ↑ ↓', 160, 155, aqua, 'center')
  a.zone(24, 150, 269, 14, () => a.tap('color'))
  const selected = options[a.cursor][1]
  footer(s, a, undefined, selected === '<' || selected === '>' ? undefined : a.t('← →  CHANGE', '← →  CAMBIAR'))
}
const names = [
  [
    'Left',
    'Right',
    'Jump',
    'Crouch',
    'Light punch',
    'Mid punch',
    'Hard punch',
    'Light kick',
    'Mid kick',
    'Hard kick',
    'Art',
    'Throw',
    'Counter',
    'Super',
    'Ultimate',
    'Taunt',
    'Boost',
    'Dash',
    'Guard',
  ],
  [
    'Izq.',
    'Der.',
    'Salto',
    'Agacharse',
    'Puño leve',
    'Puño medio',
    'Puño duro',
    'Pie leve',
    'Pie medio',
    'Pie duro',
    'Arte',
    'Agarre',
    'Contra',
    'Súper',
    'Final',
    'Burla',
    'Potenciar',
    'Carrera',
    'Bloqueo',
  ],
]
function keys(s: Surface, a: Arcade) {
  const pad = a.keySide === 2
  scene(s, a, 215)
  heading(s, a.label('keys') + '    < ' + (pad ? a.t('Pad', 'Mando') : 'P' + (a.keySide + 1)) + ' >')
  a.zone(8, 0, 145, 19, () => a.tap('left'))
  a.zone(154, 0, 158, 19, () => a.tap('right'))
  names[a.l].forEach((n, i) => {
    const x = i < 10 ? 9 : 165,
      y = 26 + (i % 10) * 12
    const on = i === a.cursor
    if (on) s.rect(x - 3, y - 2, 146, 10, '#782647')
    tiny(s, n, x, y, on ? gold : ivory)
    tiny(
      s,
      a.binding === i
        ? '...'
        : trim(pad ? padName(a.options.pad[i], commands[i]) : short(a.options.keys[a.keySide][i]), 71, true),
      x + 140,
      y,
      aqua,
      'right',
    )
    a.zone(x, y - 2, 145, 11, () => a.tap('ok', i))
  })
  const help = a.keySide === 1 ? a.t('C  Laptop / Numpad   ', 'C  Portátil / Numérico   ') : ''
  tiny(
    s,
    a.binding >= 0
      ? pad
        ? a.t('Press a button', 'Pulsa un botón')
        : a.t('Press a key', 'Pulsa una tecla')
      : help + a.t('R  Reset     ← → Device', 'R  Restaurar     ← → Equipo'),
    160,
    153,
    gold,
    'center',
  )
  if (a.keySide === 1) a.zone(12, 148, 127, 16, () => a.tap('color'))
  a.zone(180, 148, 130, 16, () => a.tap('right'))
  footer(s, a, undefined, a.t('ENTER  REMAP', 'ENTER  ASIGNAR'))
}
function listMoves(s: Surface, a: Arcade) {
  if (a.study) {
    a.study.draw(s)
    return
  }
  scene(s, a, 220)
  const c = a.active,
    side = a.mode === 'versus' || a.mode === 'tournament' || a.mode === 'training' ? a.pick : 0
  heading(s, c.name[a.l] + '  /  ' + a.t('Techniques', 'Técnicas'))
  if (a.page >= 2) {
    const hints =
      a.page === 2
        ? [
            [
              a.t('Guard', 'Bloqueo'),
              a.t(
                'Hold back or GUARD. Crouch for lows. Stand against airborne strikes.',
                'Mantén atrás o GUARD. Agáchate ante bajas. Bloquea de pie los ataques aéreos.',
              ),
            ],
            [
              a.t('Perfect timing', 'Bloqueo perfecto'),
              a.t(
                'Guard in the last 4 frames. Three gold Reads enhance the next counter.',
                'Bloquea en los 4 últimos cuadros. Tres lecturas doradas potencian la próxima contra.',
              ),
            ],
            [
              a.t('Break a throw', 'Escape de agarre'),
              a.t(
                'Use throw as the opponent grabs you. A jump evades a ground throw.',
                'Pulsa agarre cuando te atrapen. Saltar evita los agarres de suelo.',
              ),
            ],
          ]
        : [
            [
              a.t('Combo route', 'Ruta de combo'),
              a.t(
                'On a hit, chain light > medium > heavy > art. Buffer the next input during the hit flash.',
                'Al acertar enlaza leve > medio > fuerte > arte. Marca el siguiente golpe durante el impacto.',
              ),
            ],
            [
              a.t('Alternate commands', 'Órdenes alternativas'),
              a.t(
                '↓ ↘ → plus punch or kick gives arts 1 or 2. ↓ ↙ ← gives 3 or 4. Two attack buttons boost an art.',
                '↓ ↘ → más puño o pie da artes 1 o 2. ↓ ↙ ← da 3 o 4. Dos botones de ataque potencian el arte.',
              ),
            ],
            [
              a.t('Launch', 'Eleva al rival'),
              a.t(
                'Crouch and heavy punch to stop jump-ins. A crouching heavy kick sweeps the legs.',
                'Usa un puño fuerte agachado para frenar saltos. La patada fuerte agachada barre las piernas.',
              ),
            ],
          ]
    for (let j = 0; j < 3; j++) {
      text(s, hints[j][0], 15, 27 + j * 42, gold)
      paragraph(s, hints[j][1], 15, 40 + j * 42, 288, ivory, 'left', true, 9)
    }
    tiny(s, a.page + 1 + ' / 4   ↑ ↓', 160, 155, aqua, 'center')
    footer(s, a, undefined, keycap(a, 'ok') + a.t('  CLOSE', '  CERRAR'))
    a.zone(30, 22, 260, 139, () => a.tap('down'))
    return
  }
  const left = binding(a, B.Art, side)
  const normal = [
    a.t('Movement', 'Movimiento'),
    a.t('Punches', 'Puños'),
    a.t('Kicks', 'Patadas'),
    a.t('Throw / escape', 'Agarre / escape'),
    a.t('Counter', 'Contraataque'),
    a.t('Guard', 'Bloquear'),
    a.t('Dash', 'Carrera'),
    a.t('Taunt', 'Burla'),
    a.t('Jump / crouch', 'Salto / bajar'),
  ]
  const bind = (...items: number[]) => items.map((i) => binding(a, commands[i], side)).join(' ')
  const lines =
    a.page === 0
      ? [...c.moves.slice(0, 4), 'EX   /  25', supers[c.id][0] + '   /  50', c.moves[4] + '   /  100']
      : normal
  const marks =
    a.page === 0
      ? [left, '→ + ' + left, '← + ' + left, '↓ + ' + left, binding(a, B.Ex | B.Art, side), bind(13), bind(14)]
      : [bind(0, 1), bind(4, 5, 6), bind(7, 8, 9), bind(11), bind(12), bind(18), bind(17), bind(15), bind(2, 3)]
  for (const [j, item] of lines.entries()) {
    const y = 27 + j * 14
    s.rect(13, y + 10, 294, 1, '#483355')
    text(s, trim(item, 206), 15, y, j === 6 && !a.page ? gold : ivory)
    text(s, trim(marks[j], 86), 305, y, aqua, 'right')
    if (!a.page && j !== 4) a.zone(10, y - 3, 300, 14, () => a.tap('color', j < 4 ? j : j - 1))
  }
  if (a.page === 0) paragraph(s, c.passive[a.l], 160, 131, 288, muted, 'center', true, 8)
  tiny(s, a.page + 1 + ' / 4  ↑ ↓', 13, 155, gold)
  tiny(s, a.t('Facing right', 'Mirando a la derecha'), 154, 155, muted, 'center')
  tiny(s, keycap(a, 'color') + a.t('  WATCH', '  VER ARTE'), 305, 155, aqua, 'right')
  a.zone(220, 148, 100, 16, () => a.tap('color'))
  footer(s, a, undefined, keycap(a, 'ok') + a.t('  CLOSE', '  CERRAR'))
  a.zone(40, 22, 240, 136, () => a.tap('down'))
}
export function draw(s: Surface, a: Arcade) {
  a.zones.length = 0
  const t = a.clock,
    screen = a.screen
  switch (screen) {
    case 'title':
      title(s, a)
      break
    case 'menu':
      menu(s, a)
      break
    case 'difficulty':
      difficulty(s, a)
      break
    case 'select':
      pick(s, a)
      break
    case 'stage':
      arenaSelect(s, a)
      break
    case 'versus':
      clash(s, a)
      break
    case 'settings':
      settings(s, a)
      break
    case 'transfer':
      a.transfer!.draw(s)
      break
    case 'keys':
      keys(s, a)
      break
    case 'moves':
      listMoves(s, a)
      break
    case 'fight':
    case 'pause': {
      if (!a.game) break
      a.combat.render(s, a.game, {
        lang: a.l,
        shake: a.options.shake,
        safe: a.options.safe,
        boxes: a.debug || a.boxes,
        data: a.debug || a.data,
        contrast: a.options.contrast,
      })
      fightExtras(s, a)
      if (a.mode === 'online') a.online.render(s)
      if (screen === 'pause') {
        s.veil(dark, 156)
        banner(s, a.t('PAUSE', 'PAUSA'), 31)
        menuList(s, a, a.pauseItems(), 61, 14, 160, 150)
        footer(s, a)
      } else a.zone(138, 0, 44, 35, () => a.tap('back'))
      break
    }
    case 'network':
    case 'lobby':
    case 'onlineExit':
      a.online.render(s)
      break
    default:
      modeScreen(s, a)
      break
    case 'credits':
      scene(s, a, 170)
      wordmark(s, t, 8)
      text(s, a.t('A game by', 'Un juego de') + '  BrokenBulb0', 160, 60, gold, 'center')
      tiny(s, 'W. A. MOZART  /  REQUIEM K. 626  /  DIES IRAE', 160, 75, ivory, 'center')
      text(s, 'VoiceBosch  /  SoundBiter', 160, 91, gold, 'center')
      tiny(s, 'Announcer Pack - Dragon  /  Freesound 730453', 160, 104, aqua, 'center')
      tiny(s, a.t('Edited takes', 'Tomas editadas') + '  /  CC BY 4.0', 160, 114, aqua, 'center')
      a.zone(36, 96, 248, 14, () => a.openSource(source.source))
      a.zone(36, 110, 248, 14, () => a.openSource(source.terms))
      tiny(
        s,
        a.t('Fictional debates in the Eternal Agora', 'Debates ficticios en el Ágora eterna'),
        160,
        134,
        muted,
        'center',
      )
      text(s, 'Ideas are weapons.', 160, 146, ivory, 'center')
      footer(s, a)
      break
    case 'loading':
    case 'error':
      scene(s, a, 173)
      banner(
        s,
        screen === 'error'
          ? a.t('Load failed', 'Error de carga')
          : a.t('Loading', 'Cargando') + '.'.repeat(1 + (Math.floor(t / 16) % 3)),
        76,
        1,
      )
      if (screen === 'error') footer(s, a, undefined, a.t('ENTER RETRY', 'ENTER REINTENTAR'))
      break
  }
  if (a.statusTime > 0) {
    s.rect(0, 150, 320, 13, dark)
    tiny(s, a.status, 160, 154, gold, 'center')
  }
  if (a.age < 7 && !a.options.safe && !['fight', 'pause', 'loading'].includes(screen))
    s.veil(dark, (7 - a.age) * 24)
}
