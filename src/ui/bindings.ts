import { B } from '../core/buttons'
import { commands, padName, short } from './options'
import type { Arcade } from './game'

const touchLabels = [
  '←',
  '→',
  '↑',
  '↓',
  'LP',
  'MP',
  'HP',
  'LK',
  'MK',
  'HK',
  'ART',
  'GR',
  'CTR',
  'SP',
  'ULT',
  'T',
  'EX',
  'DASH',
  '◆',
]
export function binding(a: Arcade, mask: number, side = 0) {
  const labels = commands.map((cmd, i) => {
    if (!(cmd & mask)) return ''
    if (a.device === 'touch' && !side) {
      if (cmd === B.Art && mask & B.Ex) return ''
      return touchLabels[i]
    }
    if (a.device === 'pad') {
      const chords: Record<number, number[]> = {
        [B.Guard]: [11, 10],
        [B.Ult]: [6, 9],
        [B.Super]: [5, 8],
        [B.Ex]: [6, 10],
      }
      const pad = a.options.pad
      return pad[i] === -1 && chords[cmd]
        ? chords[cmd].map((j) => padName(pad[j], commands[j])).join(' + ')
        : padName(pad[i], cmd)
    }
    return short(a.options.keys[side][i])
  })
  return Array.from(new Set(labels.filter(Boolean).flatMap((s) => s.split(' + ')))).join(' + ')
}

export function keycap(a: Arcade, name: 'back' | 'ok' | 'help' | 'color' | 'reset' | 'skip') {
  const map = {
    keys: { back: 'ESC', ok: 'ENTER', help: 'F2', color: 'C', reset: 'R', skip: 'ENTER' },
    pad: { back: 'B', ok: 'A', help: 'Y', color: 'X', reset: 'VIEW', skip: 'A' },
    touch: { back: a.l ? 'ATRÁS' : 'BACK', ok: 'OK', help: '?', color: 'C', reset: 'R', skip: 'OK' },
  }
  return map[a.device][name]
}
