import type { Pair } from './roster'
import { B } from '../core/buttons'
import { M, moves } from '../core/moves'
type Goal =
  | 'jab'
  | 'dash'
  | 'leap'
  | 'sweep'
  | 'stand'
  | 'duck'
  | 'read'
  | 'launch'
  | 'throw'
  | 'tech'
  | 'combo'
  | 'art'
  | 'boost'
  | 'super'
  | 'ult'
  | 'perfect'
export interface Lesson {
  goal: Goal
  name: Pair
  hint: Pair
  keys: number[]
  distance: number
  meter?: number
}
export const lessons: Lesson[] = [
  {
    goal: 'jab',
    name: ['Close the gap', 'Acércate'],
    hint: [
      'Walk right. Release the direction and land a light punch.',
      'Camina hacia la derecha. Suelta la dirección y conecta un puño leve.',
    ],
    keys: [B.Right, B.LP],
    distance: 81,
  },
  {
    goal: 'dash',
    name: ['Dash', 'Carrera'],
    hint: [
      'Dash forward. Two quick taps toward the opponent work too.',
      'Corre hacia tu rival. También puedes tocar dos veces hacia delante.',
    ],
    keys: [B.Dash],
    distance: 88,
  },
  {
    goal: 'leap',
    name: ['Jump forward', 'Salto hacia delante'],
    hint: [
      'Jump and move forward at the same time. Clear the mark.',
      'Salta hacia delante con ambas teclas a la vez. Pasa la marca.',
    ],
    keys: [B.Right | B.Up],
    distance: 128,
  },
  {
    goal: 'sweep',
    name: ['Sweep', 'Barrido'],
    hint: [
      'Hold down and use a heavy kick to knock your opponent down.',
      'Mantén abajo y usa una patada fuerte para derribar al rival.',
    ],
    keys: [B.Down | B.HK],
    distance: 42,
  },
  {
    goal: 'stand',
    name: ['High guard', 'Bloqueo alto'],
    hint: ['Stand and hold guard to block a jumping kick.', 'Bloquea de pie para detener la patada aérea.'],
    keys: [B.Guard],
    distance: 33,
  },
  {
    goal: 'duck',
    name: ['Low guard', 'Bloqueo bajo'],
    hint: [
      'Crouch with guard held to stop the sweep.',
      'Agáchate sin soltar el bloqueo para detener el barrido.',
    ],
    keys: [B.Down | B.Guard],
    distance: 37,
  },
  {
    goal: 'read',
    name: ['Counter', 'Contraataque'],
    hint: [
      'Tap counter just before impact, when the marker turns gold.',
      'Pulsa contraataque justo antes del golpe, al ver la marca dorada.',
    ],
    keys: [B.Read],
    distance: 34,
  },
  {
    goal: 'launch',
    name: ['Anti-air', 'Antiaéreo'],
    hint: [
      'Crouch and punch hard as the opponent jumps. Catch them in the air.',
      'Agáchate y golpea fuerte al ver el salto. Intercepta al rival en el aire.',
    ],
    keys: [B.Down | B.HP],
    distance: 31,
  },
  {
    goal: 'throw',
    name: ['Beat a guard', 'Rompe la guardia'],
    hint: [
      'You can throw a standing blocker at close range. Grab them.',
      'Un agarre vence al bloqueo de pie. Atrapa al rival de cerca.',
    ],
    keys: [B.Grab],
    distance: 28,
  },
  {
    goal: 'tech',
    name: ['Throw escape', 'Escape de agarre'],
    hint: [
      'When the opponent reaches for you, press throw to break free.',
      'Pulsa agarre cuando el rival intente atraparte para escapar.',
    ],
    keys: [B.Grab],
    distance: 28,
  },
  {
    goal: 'combo',
    name: ['Three hits', 'Tres golpes'],
    hint: [
      'Link light, medium and heavy punches. Press the next as each one hits.',
      'Enlaza puño leve, medio y fuerte. Pulsa el siguiente en cada impacto.',
    ],
    keys: [B.LP, B.MP, B.HP],
    distance: 27,
  },
  {
    goal: 'art',
    name: ['Irony Strike', 'Golpe de ironía'],
    hint: [
      'Hold forward and use Art. The direction selects the technique.',
      'Usa arte hacia delante. La dirección elige la técnica.',
    ],
    keys: [B.Right | B.Art],
    distance: 43,
  },
  {
    goal: 'boost',
    name: ['Boost an art', 'Arte potenciado'],
    hint: [
      'Spend 25 Logos. Hold boost and back as you use Art.',
      'Gasta 25 Logos. Mantén potenciar y atrás al ejecutar el arte.',
    ],
    keys: [B.Ex | B.Left | B.Art],
    distance: 35,
    meter: 25,
  },
  {
    goal: 'super',
    name: ['Super', 'Súper'],
    hint: [
      'Land a super for 50 Logos. Hits and guards refill your meter.',
      'Conecta un súper por 50 Logos. Golpes y bloqueos recargan la barra.',
    ],
    keys: [B.Super],
    distance: 45,
    meter: 50,
  },
  {
    goal: 'ult',
    name: ['Ultimate', 'Definitivo'],
    hint: [
      'Use a full Logos meter to unleash The Hemlock Verdict.',
      'Con Logos al máximo, ejecuta El veredicto de la cicuta.',
    ],
    keys: [B.Ult],
    distance: 50,
    meter: 100,
  },
  {
    goal: 'perfect',
    name: ['Perfect guard', 'Bloqueo perfecto'],
    hint: [
      'Guard in the final 4 ticks. Three golden Reads empower a counter.',
      'Bloquea en los 4 últimos cuadros. Tres lecturas doradas mejoran la contra.',
    ],
    keys: [B.Guard],
    distance: 37,
  },
]
export const completeMask = (1 << lessons.length) - 1
export const completedLessons = (mask: number) => lessons.filter((_, i) => mask & (1 << i)).length
export const firstLesson = (mask: number) =>
  Math.max(
    0,
    lessons.findIndex((_, i) => !(mask & (1 << i))),
  )

/** Opponent inputs in simulation ticks. Each timing exercise has a visible
 * gold interval. The player's strike still has to pass the real resolver. */
const punch = 72,
  jump = 48,
  grab = 83
const impact = punch + moves(10)[M.HP].start
export const timing: Partial<Record<Goal, [number, number]>> = {
  stand: [21, 74],
  duck: [29, 85],
  launch: [48, 72],
  tech: [grab, grab + 12],
  read: [impact - 9, impact - 2],
  perfect: [impact - 3, impact],
}
export function sparring(goal: Goal, t: number) {
  if (goal === 'throw') return B.Guard
  if (goal === 'tech') return t === grab ? B.Grab : 0
  if (goal === 'launch' || goal === 'stand') return t === jump ? B.Up : t === jump + 18 ? B.HK : 0
  if (goal === 'duck') return t === punch ? B.Down | B.HK : 0
  if (goal === 'read' || goal === 'perfect') return t === punch ? B.HP : 0
  return 0
}
