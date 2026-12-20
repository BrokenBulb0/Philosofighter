import { move, tech, type Move } from '../core/technique'
const { strike, multi, shot, trap, counter, shift, ward, grip, rush, bluff } = tech
export function special(id: number): Move[] {
  switch (id) {
    case 0:
      return [
        counter({ start: 1, active: 15, damage: 151, effect: 'method' }),
        strike({ pose: 'feint', start: 15, lunge: 17, level: 'overhead', damage: 118 }),
        strike({ pose: 'cast', start: 5, reach: 49, damage: 65, stun: 24, recovery: 21, effect: 'silence' }),
        counter({ start: 0, active: 8, recovery: 29, damage: 121, effect: 'pressure' }),
      ]
    case 1:
      return [
        trap({ effect: 'shadow', pose: 'summon', start: 16, damage: 93, recovery: 17 }),
        shot({ effect: 'form', speed: 54, damage: 91, recovery: 17 }),
        shift({ effect: 'warp', lunge: 82, inv: 14 }),
        ward({ effect: 'prepare' }),
      ]
    case 10:
      return [
        strike({
          start: 17,
          active: 6,
          recovery: 23,
          damage: 153,
          push: 7,
          armor: 1,
          lunge: 10,
          stop: 12,
          launch: 39,
        }),
        grip({ damage: 159, reach: 32, stop: 11, pose: 'wrestle' }),
        strike({ pose: 'cast', effect: 'steal', reach: 49, damage: 76 }),
        rush({ lunge: 47, damage: 101, start: 16, recovery: 24 }),
      ]
    case 11:
      return [
        strike({ pose: 'rush', lunge: 29, start: 8, damage: 97, effect: 'charge' }),
        strike({
          pose: 'dive',
          start: 19,
          active: 9,
          level: 'overhead',
          bottom: -30,
          jump: 48,
          lunge: 36,
          damage: 135,
          launch: 32,
        }),
        strike({ kind: 'echo', pose: 'flurry', effect: 'repeat' }),
        rush({ start: 7, lunge: 54, damage: 86, pose: 'slide', level: 'low', bottom: 1, top: 20 }),
      ]
    case 2:
      return [
        strike({ start: 7, damage: 99, reach: 41, effect: 'mean' }),
        multi(4, { lunge: 11, damage: 39 }),
        shot({ speed: 50, reach: 10, damage: 89, pose: 'summon', recovery: 19 }),
        ward({ start: 2, active: 11, recovery: 10, effect: 'virtue' }),
      ]
    case 3:
      return [
        rush({ effect: 'barrel', pose: 'slide', lunge: 61, damage: 102, recovery: 18, top: 28, bottom: 1 }),
        strike({ kind: 'reveal', pose: 'summon', start: 8, active: 15, damage: 0, reach: 0, recovery: 9 }),
        strike({ level: 'low', start: 6, reach: 45, damage: 77, pose: 'cmk', bottom: 1, top: 17 }),
        strike({
          kind: 'taunt',
          pose: 'taunt',
          start: 7,
          active: 15,
          recovery: 18,
          damage: 0,
          reach: 0,
          effect: 'mock',
        }),
      ]
    case 4:
      return [
        shot({ speed: 59, damage: 75, start: 11, effect: 'grid', recovery: 21 }),
        multi(2, { period: 12, damage: 65, reach: 52, recovery: 19, effect: 'divide' }),
        shift({ lunge: -39, start: 2, active: 10, inv: 11, pose: 'feint' }),
        bluff({ effect: 'mirror', recovery: 7 }),
      ]
    case 5:
      return [
        strike({ start: 15, reach: 72, pose: 'cast', damage: 92, effect: 'chain' }),
        trap({ pose: 'summon', effect: 'vine', damage: 92 }),
        strike({ kind: 'armor', start: 8, active: 5, pose: 'guard', recovery: 12, damage: 0 }),
        trap({ start: 12, damage: 73, effect: 'lattice' }),
      ]
    case 6:
      return [
        counter({ damage: 127, effect: 'evidence', active: 13 }),
        strike({
          start: 18,
          pose: 'feint',
          level: 'overhead',
          damage: 125,
          stun: 24,
          lunge: 16,
          effect: 'delay',
        }),
        multi(3, { period: 8, damage: 49, lunge: 20, reach: 46, start: 7 }),
        shift({ pose: 'shift', lunge: -43, inv: 14, effect: 'bundle' }),
      ]
    case 7:
      return [
        strike({ start: 6, recovery: 16, reach: 47, damage: 112, effect: 'punish' }),
        ward({ start: 3, active: 25, recovery: 12, effect: 'law' }),
        shift({ lunge: 57, start: 3, inv: 16 }),
        counter({ start: 1, damage: 154, active: 10 }),
      ]
    case 8:
      return [
        rush({ start: 8, lunge: 62, damage: 107, pose: 'rush' }),
        grip({ reach: 29, start: 6, damage: 144 }),
        strike({ reach: 59, damage: 85, pose: 'cast', push: 7, bottom: 0, top: 53, effect: 'wave' }),
        shift({ lunge: -49, jump: 36, inv: 12 }),
      ]
    case 9:
      return [
        multi(3, { damage: 48, lunge: 13, effect: 'dialectic' }),
        counter({ damage: 138, active: 12 }),
        strike({ pose: 'shift', start: 5, damage: 60, stun: 22, reach: 40, lunge: 22, effect: 'sublate' }),
        grip({ damage: 146, reach: 28, pose: 'wrestle' }),
      ]
    case 12:
      return [
        shot({ speed: 39, damage: 100, start: 15, effect: 'gloom', recovery: 21 }),
        bluff({ effect: 'mirror', inv: 10 }),
        ward({ active: 18, effect: 'denial' }),
        multi(2, { damage: 71, pose: 'hk', reach: 55, period: 14, start: 11, effect: 'swing' }),
      ]
    case 13:
      return [
        strike({
          start: 22,
          active: 10,
          pose: 'dive',
          level: 'overhead',
          jump: 62,
          lunge: 55,
          bottom: -37,
          top: 21,
          damage: 152,
          launch: 45,
          recovery: 27,
        }),
        strike({ pose: 'feint', start: 13, damage: 103, effect: 'branch', level: 'overhead', lunge: 9 }),
        bluff({ pose: 'read', start: 4, inv: 8, recovery: 8, effect: 'tremble' }),
        rush({ start: 8, damage: 113, lunge: 38, recovery: 15, block: 15, launch: 0 }),
      ]
    case 14:
      return [
        shot({ speed: 42, damage: 79, effect: 'harmony' }),
        multi(5, { damage: 34, period: 6, start: 9 }),
        ward({ start: 2, active: 14, effect: 'ritual' }),
        strike({ pose: 'mp', damage: 96, start: 6, reach: 44, effect: 'punish' }),
      ]
    case 15:
      return [
        counter({ active: 13, start: 1, damage: 120, effect: 'force' }),
        shift({ lunge: 73, inv: 15, active: 14, recovery: 7, effect: 'water' }),
        multi(2, { period: 9, damage: 70, pose: 'cast', reach: 51, effect: 'dual' }),
        shift({ start: 1, lunge: -35, active: 9, inv: 12, recovery: 8, pose: 'feint' }),
      ]
    case 16:
      return [
        strike({ kind: 'stance', pose: 'read', start: 5, active: 5, recovery: 8, damage: 0 }),
        bluff({ effect: 'badfaith' }),
        strike({ pose: 'summon', reach: 58, start: 12, damage: 106, launch: 45, effect: 'void' }),
        shot({ start: 13, damage: 78, speed: 44, block: 15, recovery: 17, effect: 'look' }),
      ]
    case 17:
      return [
        multi(3, { damage: 43, start: 7, lunge: 17 }),
        strike({
          start: 7,
          damage: 113,
          inv: 5,
          launch: 69,
          top: 85,
          bottom: 4,
          reach: 31,
          pose: 'chp',
          recovery: 20,
        }),
        rush({ start: 8, damage: 87, inv: 8, lunge: 35, recovery: 23, effect: 'escape' }),
        strike({ pose: 'feint', start: 11, level: 'overhead', damage: 97, effect: 'branch', lunge: 14 }),
      ]
    case 18:
      return [
        trap({ start: 13, effect: 'eye', damage: 78 }),
        counter({ damage: 134 }),
        shot({ start: 14, speed: 47, effect: 'watch', damage: 83 }),
        trap({ start: 20, damage: 84, effect: 'layer', pose: 'summon' }),
      ]
    case 19:
      return [
        strike({ start: 5, damage: 67, pose: 'lp', stun: 23, reach: 40, effect: 'silence' }),
        strike({ pose: 'feint', start: 17, lunge: 40, damage: 110, effect: 'parallax' }),
        shot({ speed: 45, damage: 80, effect: 'real' }),
        multi(2, { period: 9, start: 12, damage: 67, effect: 'branch', level: 'overhead' }),
      ]
    case 20:
      return [
        rush({ lunge: 46, start: 12, damage: 108 }),
        multi(2, { period: 14, damage: 77, reach: 44, effect: 'ally' }),
        trap({ start: 16, effect: 'housing', damage: 75 }),
        counter({ damage: 134, effect: 'ally' }),
      ]
    case 21:
      return [
        shot({ effect: 'triangle', speed: 50 }),
        multi(2, { period: 8, damage: 72 }),
        shift({ lunge: 76, inv: 14, effect: 'number' }),
        ward({ start: 4, active: 20, effect: 'ratio' }),
      ]
    case 22:
      return [
        shot({ effect: 'flame', start: 12, damage: 79, speed: 54 }),
        rush({ lunge: 55, start: 8, damage: 100, effect: 'river' }),
        counter({ damage: 129, effect: 'bow' }),
        multi(2, { damage: 67, period: 10, effect: 'exchange' }),
      ]
    case 23:
      return [
        strike({ start: 14, damage: 127, armor: 1, reach: 51, push: 6, launch: 43, lunge: 11 }),
        ward({ start: 3, active: 22, effect: 'law' }),
        bluff({ start: 5, inv: 8, effect: 'opinion' }),
        counter({ active: 14, damage: 146 }),
      ]
    case 24:
      return [
        trap({ effect: 'snare', start: 13, damage: 79 }),
        rush({ lunge: 54, damage: 106 }),
        bluff({ pose: 'cast', effect: 'arms', inv: 6, damage: 78, stun: 15, push: 4 }),
        shift({ start: 2, lunge: -47, active: 11, inv: 13 }),
      ]
    case 25:
      return [
        shot({ effect: 'void', speed: 42, damage: 89 }),
        grip({ reach: 31, start: 7, damage: 146 }),
        shift({ lunge: 83, inv: 14, effect: 'warp' }),
        trap({ start: 16, damage: 80, effect: 'shadow' }),
      ]
    default:
      throw Error('No special moves for ' + id)
  }
}
// Startup, number of beats, spacing, per-beat base damage, reach, lunge, launch.
// A longer string trades raw power for more chances to catch a changing guard.
type Rhythm = [number, number, number, number, number, number, number]
const finishers: Rhythm[] = [
  [13, 7, 7, 54, 74, 33, 65],
  [18, 5, 9, 72, 124, 0, 55],
  [12, 4, 10, 88, 71, 33, 66],
  [16, 3, 12, 114, 86, 37, 70],
  [12, 6, 7, 61, 106, 0, 59],
  [16, 8, 6, 48, 108, 0, 40],
  [12, 3, 13, 112, 67, 30, 57],
  [11, 4, 9, 88, 69, 26, 58],
  [14, 6, 6, 61, 65, 45, 54],
  [13, 3, 14, 117, 72, 29, 68],
  [16, 5, 8, 75, 62, 34, 65],
  [11, 9, 5, 43, 65, 45, 60],
  [17, 2, 16, 168, 113, 0, 70],
  [22, 2, 12, 173, 67, 53, 66],
  [15, 5, 8, 71, 77, 30, 60],
  [13, 8, 6, 47, 79, 27, 50],
  [12, 4, 10, 87, 78, 21, 59],
  [11, 8, 6, 47, 63, 46, 69],
  [15, 6, 7, 61, 117, 0, 57],
  [14, 5, 9, 71, 83, 30, 43],
  [13, 4, 11, 88, 70, 32, 65],
  [16, 8, 6, 47, 114, 0, 49],
  [13, 6, 6, 61, 72, 38, 56],
  [17, 1, 0, 330, 64, 30, 70],
  [13, 4, 9, 86, 104, 0, 52],
  [16, 7, 7, 53, 110, 0, 66],
]
export function finisher(id: number, name: string) {
  const [start, hits, period, damage, reach, lunge, launch] = finishers[id]
  return move(name, 'ultimate', start, hits === 1 ? 6 : 4, 34, damage, reach, {
    priority: 6,
    hits,
    period,
    inv: Math.min(16, start + 1),
    launch,
    stun: 20,
    push: 1,
    lunge,
    cost: 100,
    stop: hits === 1 ? 14 : hits <= 3 ? 9 : 6,
    top: 75,
    bottom: id === 13 ? -30 : 0,
    jump: id === 13 ? 58 : 0,
    level: id === 13 ? 'overhead' : 'mid',
    effect: [
      'hemlock',
      'forms',
      'potential',
      'sun',
      'gridworld',
      'substance',
      'induction',
      'categories',
      'chains',
      'absolute',
      'crowd',
      'storm',
      'will',
      'faith',
      'mandate',
      'circle',
      'freedom',
      'becoming',
      'discipline',
      'film',
      'union',
      'spheres',
      'fire',
      'unity',
      'orders',
      'nothing',
    ][id],
  })
}
