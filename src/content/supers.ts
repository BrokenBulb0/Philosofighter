import { move } from '../core/technique'

/** Startup / hits / gap / force / reach / advance / launch.
 * At 50 Logos these are quicker commitments than the ultimate, with shorter recovery. */
type Super = [string, number, number, number, number, number, number, number]
export const supers: Super[] = [
  ['Final Question', 6, 3, 8, 64, 56, 22, 48],
  ['Divided Line', 10, 4, 6, 48, 89, 0, 51],
  ['First Principle', 8, 4, 6, 49, 61, 24, 58],
  ['Bare Necessity', 7, 2, 12, 90, 53, 35, 46],
  ['Clear and Distinct', 8, 2, 11, 90, 83, 0, 49],
  ['Parallel Orders', 10, 4, 7, 49, 87, 0, 47],
  ['Missing Shade', 8, 3, 6, 63, 61, 20, 54],
  ['Kingdom of Ends', 7, 2, 10, 92, 58, 22, 59],
  ['Civil Freedom', 9, 4, 6, 48, 57, 39, 55],
  ['Cunning of Reason', 8, 3, 8, 64, 60, 30, 54],
  ['Surplus Value', 9, 2, 12, 95, 52, 27, 66],
  ['Amor Fati', 6, 5, 5, 41, 50, 34, 53],
  ['The Veil', 11, 2, 14, 88, 94, 0, 45],
  ['The Instant', 9, 1, 0, 175, 62, 33, 64],
  ['Five Virtues', 8, 5, 5, 41, 60, 22, 52],
  ['The Uncarved Block', 7, 2, 10, 90, 63, 23, 49],
  ['No Alibi', 8, 3, 7, 64, 59, 27, 54],
  ['Open Future', 6, 5, 5, 40, 55, 32, 61],
  ['The Examination', 10, 4, 6, 48, 89, 0, 51],
  ['The Cut', 8, 3, 9, 64, 65, 27, 49],
  ['Two Signatures', 8, 2, 11, 93, 53, 28, 58],
  ['Perfect Fifth', 9, 5, 6, 40, 81, 0, 54],
  ['Opposing Currents', 7, 4, 5, 49, 57, 32, 49],
  ['Being Is', 11, 1, 0, 179, 56, 24, 69],
  ['Force and Fortune', 8, 2, 11, 90, 77, 14, 52],
  ['Vanishing Point', 9, 4, 6, 49, 84, 0, 59],
]
export function superMove(id: number) {
  const [name, start, hits, period, damage, reach, lunge, launch] = supers[id]
  return move(name, 'super', start, hits === 1 ? 5 : 3, 24, damage, reach, {
    priority: 5,
    hits,
    period,
    stun: 18,
    stop: hits <= 2 ? 10 : 6,
    inv: Math.min(start, 8),
    lunge,
    launch,
    push: 1,
    cost: 50,
    top: 64,
    bottom: 1,
    effect: 'super' + id,
  })
}
