import { superMove } from '../content/supers'
import { school } from '../content/roster'
import { special, finisher } from '../content/arsenal'
import { move, type Move } from './technique'
export * from './technique'
function normals(id: number) {
  const s = school(id)
  const list: Move[] = []
  const fast = s.speed >= 27 ? 1 : s.speed <= 19 ? -1 : 0
  const length = s.radius - 10
  for (let type = 0; type < 3; type++) {
    const low = type === 1,
      air = type === 2
    for (let i = 0; i < 6; i++) {
      const k = i > 2,
        w = i % 3,
        upper = low && i === 2,
        sweep = low && i === 5
      const name = ['Jab', 'Straight', 'Hook', 'Snap', 'Side', 'Roundhouse'][i]
      const power = [37, 61, 93, 40, 64, 98][i] - (low ? 3 : 0)
      list.push(
        move(
          (low ? 'Low ' : air ? 'Jump ' : '') + name,
          ['', 'c', 'j'][type] + ['lp', 'mp', 'hp', 'lk', 'mk', 'hk'][i],
          [4, 7, 11, 5, 8, 13][i] + (low ? 1 : 0) - (w > 0 ? fast : 0) - (air ? w : 0),
          [3, 3, 4][w] + (air ? 3 : 0),
          [7, 11, 17][w] + Number(k) + (sweep ? 4 : 0),
          power,
          [27, 35, 39, 33, 41, 46][i] + length - (upper ? 11 : 0) + (low && k ? 3 : 0),
          {
            priority: w + 1,
            level: air ? 'overhead' : low && k ? 'low' : i === 0 ? 'high' : 'mid',
            bottom: air ? -5 : low ? 2 : w === 0 && !k ? 36 : 13,
            top: air ? 31 : upper ? 81 : low ? (k ? 17 : 34) : k && w < 2 ? 38 : 57,
            stun: [13, 18, 22][w],
            block: [8, 11, 13][w],
            stop: [4, 6, 9][w],
            push: [2, 3, 5][w],
            launch: sweep ? 32 : upper ? 67 : 0,
            inv: upper ? 4 : 0,
            lunge: !air && i === 2 ? 6 : 0,
          },
        ),
      )
    }
  }
  list.push(
    move('Throw', 'grab', 5, 3, 22, 109, 24 + length, { kind: 'throw', level: 'grab', launch: 40 }),
    move('Contradiction', 'read', 2, 8, 24, 104, 42, { kind: 'counter' }),
    move('Taunt', 'taunt', 9, 22, 12, 0, 0, { kind: 'taunt' }),
  )
  return list
}
const cache = new Map<number, Move[]>()
export function moves(id: number) {
  if (cache.has(id)) return cache.get(id)!
  const s = school(id),
    list = normals(id)
  special(id).forEach((m, i) => list.push({ ...m, name: s.moves[i] }))
  list.push(
    superMove(id),
    finisher(id, s.moves[4]),
    move('Rebuttal', 'riposte', 2, 5, 14, 118, 66, {
      priority: 4,
      stun: 25,
      stop: 10,
      push: 6,
      inv: 10,
      top: 72,
      bottom: 0,
    }),
    move('Release', 'throw', 4, 2, 16, 110, 42, { priority: 4, inv: 15, launch: 53 }),
    id === 17
      ? move('Break Away', 'slide', 6, 4, 19, 84, 39, {
          priority: 4,
          level: 'low',
          bottom: 1,
          top: 16,
          stun: 15,
          launch: 38,
          lunge: 22,
          inv: 3,
          effect: 'other',
        })
      : id === 19
        ? move('Jump Cut', 'cmk', 11, 4, 14, 104, 50, {
            priority: 4,
            level: 'low',
            bottom: 1,
            top: 17,
            stun: 17,
            launch: 31,
            effect: 'other',
          })
        : move('Other Path', 'cmk', 7, 5, 17, 96, 48, {
            priority: 4,
            level: 'low',
            bottom: 1,
            top: 17,
            stun: 17,
            launch: 32,
            effect: 'other',
          }),
  )
  cache.set(id, list)
  return list
}
