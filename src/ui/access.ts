import { settingsRows } from './settings'
import type { Arcade } from './game'
import { mainItems } from './model'
import { school } from '../content/roster'
import { stage } from '../content/stages'
import { lessons } from '../content/lessons'
import { summaries } from './front'
import { levels } from '../core/difficulty'
import { rankNotes } from '../content/ranks'
import { binding } from './bindings'

// Announce navigational changes. Never push frame counters or animated
// decoration into the live region.
export function announcement(a: Arcade) {
  const screen = a.screen,
    l = a.l
  switch (screen) {
    case 'title':
      return (
        (a.exhibition.active ? 'CPU versus CPU. ' : '') +
        'PHILOSOFIGHTER. ' +
        a.t(
          'Press Enter to start. Press M to listen to Mozart’s Dies irae.',
          'Pulsa Intro para empezar. Pulsa M para escuchar el Dies irae de Mozart.',
        ) +
        (a.listening ? ' Mozart. Requiem K. 626. Dies irae.' : '')
      )
    case 'settings': {
      const [option, value] = settingsRows(a)[a.cursor]
      return [a.label('settings'), option, value === '>' || value === '<' ? '' : value]
        .filter((v) => v !== '')
        .join('. ')
    }
    case 'transfer':
      return a.transfer!.message
    case 'menu': {
      const item = mainItems[a.cursor]
      return a.label(item) + '. ' + summaries[item][l]
    }
    case 'difficulty':
      return [a.label(screen), levels[a.cursor].name[l], rankNotes[a.cursor][l]].join('. ')
    case 'stage':
      return a.label('stage') + '. ' + stage(a.stage).title[l]
    case 'select':
      return [a.sideLabel, a.active.name[l], a.active.vessel[l], a.active.style[l], a.active.passive[l]].join(
        '. ',
      )
    case 'moves':
      return a.study
        ? a.study.move.name +
            '. ' +
            a.study.tip +
            ' ' +
            a.t(
              'Arrows left and right to choose. Up and down step through frames.',
              'Izquierda y derecha para cambiar. Arriba y abajo para examinar cuadros.',
            )
        : a.label('moves') + ' ' + (a.page + 1) + '. ' + a.t('C for a replay.', 'C para ver una técnica.')
    case 'classroom': {
      const v = lessons[a.cursor]
      return [v.name[l], v.hint[l], v.keys.map((m) => binding(a, m)).join(', ')].join('. ')
    }
    case 'fight': {
      if (a.mode === 'academy') {
        const q = a.academy
        return q.done
          ? a.t('Success', 'Superada')
          : [q.data.name[l], q.data.hint[l], q.data.keys.map((k) => binding(a, k)).join(', ')].join('. ')
      }
      const g = a.game!
      const fighter = (i: number) => school(g.players[i].id).name[l]
      if (g.phase === 'ko')
        return g.result === -1 ? a.t('Draw', 'Empate') : a.t('Round to ', 'Ronda para ') + fighter(g.result)
      return a.t('Round ', 'Ronda ') + g.round + '. ' + fighter(0) + ' versus ' + fighter(1)
    }
    case 'pause':
      return a.label('pause') + '. ' + a.label(a.pauseItems()[a.cursor])
    case 'story':
      return a.run.lines[a.run.dialogue]?.body[l] || a.label(screen)
    case 'book':
      return (
        school(a.cursor).name[l] +
        '. ' +
        (a.save.known.includes(a.cursor) ? a.t('Open', 'Disponible') : a.t('Locked', 'Bloqueado'))
      )
    case 'secrets':
      return school(20 + a.cursor).name[l]
    default:
      return a.label(screen)
  }
}
