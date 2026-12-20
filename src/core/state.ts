import { school } from '../content/roster'
import { M, moves, activeIndex } from './moves'
export const U = 16,
  WIDTH = 384,
  GROUND = 151,
  MIN_X = 16 * U,
  MAX_X = (WIDTH - 16) * U,
  RANGE = 274 * U
export const ticks = (n: number) => Math.floor(n * 60)
export const px = (n: number) => Math.round(n / U)
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
export type Side = 0 | 1
export const other = (side: Side) => (1 - side) as Side
export type Duo<T> = [T, T]
export type Action =
  | 'idle'
  | 'walk'
  | 'retreat'
  | 'crouch'
  | 'dash'
  | 'backdash'
  | 'start'
  | 'air'
  | 'land'
  | 'attack'
  | 'hit'
  | 'block'
  | 'down'
  | 'rise'
  | 'grabbed'
  | 'throwing'
  | 'win'
  | 'lose'
  | 'intro'
export type Phase = 'intro' | 'fight' | 'ko' | 'end'
export interface Config {
  ids: Duo<number>
  stage: number
  goal: number
  seconds: number
  health: Duo<number>
  lesson: boolean
  immediate: boolean
  boss: boolean
  palette: Duo<number>
  reads: boolean
}
export interface Shot {
  side: Side
  move: number
  x: number
  y: number
  r: number
  vx: number
  delay: number
  life: number
  ex: boolean
  trap: boolean
}
export interface Fx {
  id: string
  side: Side
  x: number
  y: number
  amount: number
  frame: number
  move: number
  dir?: number
}
export interface Box {
  x: number
  y: number
  w: number
  h: number
}
export interface Unit {
  id: number
  side: Side
  hp: number
  max: number
  logos: number
  reads: number
  face: number
  x: number
  y: number
  vx: number
  vy: number
  act: Action
  t: number
  ttl: number
  key: number
  edge: number
  dirs: number[]
  buffer: number
  bufferLife: number
  boosted: boolean
  guardAge: number
  techAge: number
  low: boolean
  movement: number
  dashAge: number
  move: M
  last: M
  lastArt: M
  ex: boolean
  used: number
  hit: boolean
  contact: boolean
  since: number
  armor: number
  inv: number
  throwSafe: number
  silence: number
  buff: number
  buffAge: number
  posture: number
  illusion: number
  stun: number
  juggle: number
  fall: boolean
  bounce: number
  chain: number
  chainDamage: number
  maxChain: number
  damage: number
  previous: number
  repeat: number
  lastHit: number
  lastGuard: number
  lastSeen: number
  variety: number[]
  charge: number
  reprise: boolean
  prepared: boolean
  reply: number
  momentum: number
  reversal: number
  phase: number
  flawless: boolean
}
export interface Game {
  config: Config
  players: Duo<Unit>
  frame: number
  tick: number
  round: number
  wins: Duo<number>
  result: number
  phase: Phase
  countdown: number
  time: number
  stop: number
  freeze: number
  slow: number
  events: Fx[]
  shots: Shot[]
}
export function fighter(id: number, side: Side): Unit {
  const max = school(id).hp
  return {
    id,
    side,
    hp: max,
    max,
    logos: 0,
    reads: 0,
    face: side ? -1 : 1,
    x: (side ? 256 : 128) * U,
    y: 0,
    vx: 0,
    vy: 0,
    act: 'idle',
    t: 0,
    ttl: 0,
    key: 0,
    edge: 0,
    dirs: [],
    buffer: -1,
    bufferLife: 0,
    boosted: false,
    guardAge: 99,
    techAge: 99,
    low: false,
    movement: 0,
    dashAge: 99,
    move: 0,
    last: M.LP,
    lastArt: M.LP,
    ex: false,
    used: 0,
    hit: false,
    contact: false,
    since: 0,
    armor: 0,
    inv: 0,
    throwSafe: 0,
    silence: 0,
    buff: 0,
    buffAge: 0,
    posture: 0,
    illusion: 0,
    stun: 0,
    juggle: 0,
    fall: false,
    bounce: 0,
    chain: 0,
    chainDamage: 0,
    maxChain: 0,
    damage: 0,
    previous: -1,
    repeat: 0,
    lastHit: -999,
    lastGuard: -999,
    lastSeen: -1,
    variety: [],
    charge: 0,
    reprise: false,
    prepared: false,
    reply: 0,
    momentum: 0,
    reversal: 0,
    phase: 0,
    flawless: true,
  }
}
export function match(config: Partial<Config> = {}): Game {
  const c: Config = {
    ids: [0, 1],
    stage: 0,
    goal: 2,
    seconds: 90,
    health: [100, 100],
    lesson: false,
    immediate: false,
    boss: false,
    palette: [0, 0],
    reads: true,
    ...config,
  }
  const g: Game = {
    config: c,
    players: [fighter(c.ids[0], 0), fighter(c.ids[1], 1)],
    frame: 0,
    tick: 0,
    round: 1,
    wins: [0, 0],
    result: -1,
    phase: 'fight',
    countdown: 0,
    time: c.seconds * 60,
    stop: 0,
    freeze: 0,
    slow: 0,
    events: [],
    shots: [],
  }
  resetRound(g)
  return g
}
export function resetRound(g: Game) {
  const c = g.config
  for (const side of [0, 1] as const) {
    const p = fighter(c.ids[side], side)
    if (c.boss && side === 1 && p.id === 25) p.max += 300
    p.hp = Math.max(1, Math.round((p.max * c.health[side]) / 100))
    p.logos = c.lesson ? 100 : Math.min(50, g.players[side].logos)
    if (!c.immediate) p.act = 'intro'
    g.players[side] = p
  }
  g.phase = c.immediate ? 'fight' : 'intro'
  g.countdown = c.immediate ? 0 : 111
  g.time = c.seconds * 60
  g.result = -1
  g.stop = g.freeze = g.slow = 0
  g.shots.length = 0
}
export const technique = (p: Unit) => moves(p.id)[p.move]
export const ready = (p: Unit) =>
  p.act === 'idle' || p.act === 'crouch' || p.act === 'walk' || p.act === 'retreat'
export const grounded = (p: Unit) => p.y <= 0 && p.vy <= 0
export const vulnerable = (p: Unit) =>
  p.inv <= 0 && p.act !== 'down' && p.act !== 'grabbed' && p.act !== 'throwing' && p.act !== 'rise'
export const isActive = (p: Unit, t = p.t) => p.act === 'attack' && activeIndex(technique(p), t) >= 0
export function hurt(p: Unit): Box {
  const s = school(p.id),
    r = s.radius * U
  const h = p.act === 'down' ? 14 : p.low ? 32 : p.y > 0 ? s.height - 12 : s.height
  const shift = p.act === 'attack' && p.move === M.HP ? 3 * p.face * U : 0
  return { x: p.x - r + shift, y: p.y, w: r * 2, h: h * U }
}
export function push(p: Unit): Box {
  const r = school(p.id).radius * U
  return { x: p.x - r, y: p.y, w: r * 2, h: U * (p.low ? 28 : 43) }
}
export function hitbox(p: Unit, t = p.t): Box | null {
  const m = technique(p)
  if (!isActive(p, t) || !['strike', 'throw', 'echo'].includes(m.kind)) return null
  const behind = p.move >= M.JLP && p.move <= M.JHK ? 16 : 2
  const reach = m.reach + (p.ex ? 5 : 0)
  return {
    x: p.x - (p.face === 1 ? behind : reach) * U,
    y: p.y + m.bottom * U,
    w: (reach + behind) * U,
    h: (m.top - m.bottom) * U,
  }
}
export const shotbox = (o: Shot): Box => ({ x: o.x - o.r, y: o.y - o.r, w: 2 * o.r, h: 2 * o.r })
export const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
export function event(
  g: Game,
  id: string,
  p: Unit,
  amount = 0,
  x = p.x,
  y = p.y + 28 * U,
  move = p.move,
  dir = p.face,
) {
  g.events.push({ id, side: p.side, x: px(x), y: px(y), amount, frame: g.frame, move, dir })
}
export function meter(p: Unit, amount: number) {
  p.logos = clamp(p.logos + amount, 0, 100)
}
export function action(p: Unit, act: Action, ttl = 0) {
  p.act = act
  p.t = 0
  p.ttl = ttl
  p.low = act === 'crouch'
  if (act !== 'attack') p.armor = 0
}
export function chargeRead(g: Game, p: Unit) {
  if (g.config.reads) p.reads = Math.min(3, p.reads + 1)
}
