export type Kind =
  | 'strike'
  | 'shot'
  | 'counter'
  | 'throw'
  | 'ward'
  | 'trap'
  | 'shift'
  | 'feint'
  | 'heal'
  | 'taunt'
  | 'stance'
  | 'echo'
  | 'illusion'
  | 'armor'
  | 'reveal'
export type Level = 'high' | 'low' | 'mid' | 'overhead' | 'grab'
export enum M {
  LP,
  MP,
  HP,
  LK,
  MK,
  HK,
  CLP,
  CMP,
  CHP,
  CLK,
  CMK,
  CHK,
  JLP,
  JMP,
  JHP,
  JLK,
  JMK,
  JHK,
  Throw,
  Read,
  Taunt,
  S1,
  S2,
  S3,
  S4,
  Super,
  Ult,
  Riposte,
  Toss,
  Fork,
}
export interface Move {
  name: string
  kind: Kind
  level: Level
  pose: string
  start: number
  active: number
  recovery: number
  damage: number
  reach: number
  bottom: number
  top: number
  stun: number
  block: number
  stop: number
  push: number
  launch: number
  priority: number
  cost: number
  hits: number
  period: number
  speed: number
  lunge: number
  jump: number
  armor: number
  inv: number
  effect: string
}
type Patch = Partial<Move>
export function move(
  name: string,
  pose: string,
  start: number,
  active: number,
  recovery: number,
  damage: number,
  reach: number,
  extra: Patch = {},
): Move {
  return {
    name,
    pose,
    start,
    active,
    recovery,
    damage,
    reach,
    bottom: 17,
    top: 48,
    kind: 'strike',
    level: 'mid',
    stun: 17,
    block: 10,
    stop: 6,
    push: 3,
    launch: 0,
    priority: 4,
    cost: 0,
    hits: 1,
    period: 0,
    speed: 0,
    lunge: 0,
    jump: 0,
    armor: 0,
    inv: 0,
    effect: '',
    ...extra,
  }
}
export const duration = (m: Move) => m.start + m.active + m.recovery + (m.hits - 1) * m.period
// On contact, t advances for both fighters. The first frame of the last
// active window therefore costs one frame of hitstun as well as activity.
export const advantage = (m: Move, blocked = false) => (blocked ? m.block : m.stun) - m.active - m.recovery
export function activeIndex(m: Move, t: number) {
  const time = t - m.start
  if (time < 0 || time >= m.active + (m.hits - 1) * m.period) return -1
  if (m.hits === 1) return 0
  return time % m.period < m.active ? Math.floor(time / m.period) : -1
}
export const tech = {
  strike: (p: Patch = {}) => move('', 'hp', 10, 4, 16, 112, 44, p),
  multi: (hits: number, p: Patch = {}) =>
    move('', 'flurry', 8, 3, 18, Math.ceil(153 / hits), 43, {
      hits,
      period: 7,
      stun: 16,
      push: 1,
      lunge: 12,
      ...p,
    }),
  shot: (p: Patch = {}) => move('', 'cast', 14, 1, 23, 84, 14, { kind: 'shot', speed: 44, push: 5, ...p }),
  trap: (p: Patch = {}) => move('', 'cast', 17, 1, 24, 74, 12, { kind: 'trap', launch: 34, ...p }),
  counter: (p: Patch = {}) => move('', 'read', 2, 12, 23, 143, 52, { kind: 'counter', ...p }),
  shift: (p: Patch = {}) => move('', 'shift', 4, 12, 9, 0, 0, { kind: 'shift', lunge: 69, inv: 15, ...p }),
  ward: (p: Patch = {}) => move('', 'guard', 4, 22, 9, 0, 0, { kind: 'ward', ...p }),
  grip: (p: Patch = {}) =>
    move('', 'grab', 7, 3, 26, 168, 32, { kind: 'throw', level: 'grab', launch: 54, ...p }),
  rush: (p: Patch = {}) => move('', 'rush', 9, 7, 19, 114, 36, { lunge: 51, launch: 32, ...p }),
  bluff: (p: Patch = {}) => move('', 'feint', 6, 5, 10, 0, 0, { kind: 'illusion', inv: 7, ...p }),
}
