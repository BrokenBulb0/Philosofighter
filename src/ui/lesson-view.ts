import type { Surface } from '../art/pixels'
import { gold, aqua, ivory, dark, red, muted } from '../art/hud'
import { text, tiny, width, paragraph, trim, wrap } from '../art/font'
import { completeMask, completedLessons, lessons } from '../content/lessons'
import { camera } from '../core/engine'
import { GROUND } from '../core/state'
import type { Arcade } from './game'
import { binding, keycap } from './bindings'
import { scene, heading, footer, ribbon, menuList } from './common'
import { panorama } from './front'
import { clips } from '../art/atlas'
import { star } from '../art/arena'

export function classroomView(s: Surface, a: Arcade) {
  scene(s, a, 176)
  heading(s, a.label('academy') + '   ' + completedLessons(a.save.lessons) + ' / ' + lessons.length)
  for (const [j, lesson] of lessons.entries()) {
    const x = j < 8 ? 8 : 164,
      y = 26 + (j % 8) * 12,
      active = j === a.cursor
    const unlocked = a.save.lessons & (1 << j)
    s.rect(x - 1, y - 2, 150, 11, active ? '#872244' : dark)
    s.diamond(x + 5, y + 3, 3, unlocked ? aqua : active ? gold : '#5d476e', !!unlocked || active)
    tiny(s, String(j + 1).padStart(2, '0'), x + 13, y + 1, unlocked ? aqua : muted)
    const label = lesson.name[a.l]
    text(s, label, x + 30, y, active ? gold : ivory, 'left', 1, width(label) > 117)
    a.zone(x - 2, y - 2, 151, 12, () => {
      if (a.cursor === j) a.tap('ok')
      else a.cursor = j
    })
  }
  const task = lessons[a.cursor]
  s.rect(8, 121, 305, 41, dark)
  ribbon(s, 16, 122, 288, '#865571')
  const prompt = task.keys.map((k) => binding(a, k)).join('  >  ')
  text(s, trim(prompt, 283), 160, 128, aqua, 'center')
  paragraph(s, task.hint[a.l], 160, 141, 289, ivory, 'center', true, 9)
  footer(s, a, undefined, keycap(a, 'ok') + a.t('  PRACTICE', '  PRACTICAR'))
  tiny(s, a.t('← →  COLUMN', '← →  COLUMNA'), 160, 171, gold, 'center')
  a.zone(8, 120, 304, 43, () => a.tap('ok'))
}

function advice(a: Arcade) {
  const q = a.academy
  const goal = q.data.goal
  if (goal === 'combo')
    return a.t(
      'Press the next punch during the impact flash.',
      'Pulsa el siguiente puño al ver el destello del golpe.',
    )
  if (goal === 'stand')
    return a.t('Stand tall. Keep guard held through the jump.', 'De pie. Mantén el bloqueo durante el salto.')
  if (goal === 'duck')
    return a.t(
      'Hold both down and guard until the sweep lands.',
      'Mantén abajo y bloqueo hasta recibir el barrido.',
    )
  if (q.window) {
    if (!q.received)
      return a.t('Wait for gold. Try again in slow motion.', 'Espera a la marca dorada. Prueba a cámara lenta.')
    return q.received - 1 < q.window[0]
      ? a.t('Too early. Wait for the golden mark.', 'Muy pronto. Espera a la marca dorada.')
      : a.t('A little sooner. Aim for the golden mark.', 'Un poco antes. Apunta a la marca dorada.')
  }
  if (goal === 'jab')
    return a.t('Get within arm’s reach before punching.', 'Acércate a distancia de puño antes de golpear.')
  return a.t('Try again. Check the buttons below.', 'Repite con los botones indicados abajo.')
}

export function teach(s: Surface, a: Arcade) {
  const q = a.academy,
    g = a.game!,
    task = q.data
  if (g.freeze) return
  const hint = q.done ? a.t('Well done!', '¡Lo lograste!') : q.feedback ? advice(a) : task.hint[a.l]
  const lines = wrap(hint, 277, true)
  s.rect(19, 31, 282, 15 + lines.length * 8, dark)
  const label = q.lesson + 1 + '/' + lessons.length + '   ' + task.name[a.l]
  const shade = q.done ? aqua : q.feedback ? red : gold
  tiny(s, label, 160, 34, shade, 'center')
  for (const [j, line] of lines.entries()) tiny(s, line, 160, 43 + 8 * j, ivory, 'center')
  if (task.goal === 'leap') {
    const x = 180 - camera(g)
    s.line(x, GROUND, x, GROUND - 14, gold)
    s.poly([x, GROUND - 14, x + 8, GROUND - 11, x, GROUND - 8], red)
  }
  if (q.window && !q.feedback && !q.done) {
    const [start, end] = q.window,
      x = 109,
      y = 46 + lines.length * 8,
      k = Math.min(100, g.tick)
    s.rect(x - 2, y, 105, 11, dark)
    s.rect(x, y + 3, 101, 3, '#70405e')
    s.rect(x + start, y + 2, end - start + 1, 5, gold)
    s.diamond(x + k, y + 4, 3, g.tick >= start && g.tick <= end ? aqua : ivory)
    if (q.slow) {
      s.rect(x + 104, y, 43, 11, dark)
      tiny(s, a.t('SLOW', 'LENTO'), x + 109, y + 2, aqua)
    }
  }
  s.rect(110, 158, 100, 21, dark)
  const keys = task.keys.map((k) => binding(a, k))
  const steps = Math.max(0, q.progress)
  if (q.done) tiny(s, a.t('CLEARED', 'SUPERADA'), 160, 161, aqua, 'center')
  else if (keys.length === 1) tiny(s, trim(keys[0], 96, true), 160, 161, ivory, 'center')
  else {
    const span = 96 / keys.length
    for (const [i, label] of keys.entries()) {
      const x = Math.round(112 + span * (i + 0.5))
      tiny(s, trim(label, span - 6, true), x, 161, i < steps ? aqua : i === steps ? gold : muted, 'center')
      if (i < keys.length - 1) tiny(s, '>', Math.round(x + span / 2), 161, ivory, 'center')
    }
  }
  tiny(
    s,
    q.done ? a.t('NEXT', 'SIGUE') : keycap(a, 'reset') + a.t('   RETRY', '   REINTENTAR'),
    160,
    170,
    muted,
    'center',
  )
  if (!q.done) a.zone(110, 158, 100, 22, () => a.tap('reset'))
}

export function graduationView(s: Surface, a: Arcade) {
  const cleared = a.save.lessons === completeMask
  scene(s, a, 158)
  heading(s, cleared ? a.t('Academy complete', 'Academia superada') : a.label('academy'))
  panorama(s, a, 0, 11, 33, 126, 100)
  s.frame(10, 32, 128, 102, gold)
  a.bank.draw(s, 0, 'win', Math.min(clips.win.count - 1, Math.floor(a.age / 8)), 74, 121)
  star(s, 101, 57, Math.round(1 + Math.sin(a.clock / 7)), gold)
  text(s, completedLessons(a.save.lessons) + ' / ' + lessons.length, 227, 39, gold, 'center', 2)
  tiny(s, a.t('LESSONS CLEARED', 'LECCIONES SUPERADAS'), 227, 62, ivory, 'center')
  menuList(s, a, [cleared ? 'cpu' : 'continue', 'classroom', 'menu'], 83, 16, 227, 151)
  footer(s, a)
}
