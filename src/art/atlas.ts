import { B } from '../core/buttons'
import { type Unit, technique, ready } from '../core/state'
import { M } from '../core/moves'
export const CELL = 128,
  HEIGHT = 104,
  AX = 60,
  AY = 92,
  COLS = 16
export interface Animation {
  first: number
  count: number
  hold: number
  loop: boolean
  impact: number
}
export const clips: Record<string, Animation> = {}
export let frames = 0
function clip(key: string, count: number, hold = 4, loop = false, impact = -1) {
  clips[key] = { first: frames, count, hold, loop, impact }
  frames += count
}
clip('idle', 10, 7, true)
clip('walk', 8, 4, true)
clip('retreat', 8, 5, true)
clip('dash', 5, 3)
clip('backdash', 6, 3)
clip('crouch', 3, 3)
clip('start', 3, 1)
clip('ascend', 4, 4)
clip('apex', 2, 4)
clip('descend', 4, 4)
clip('land', 3, 2)
clip('guard', 3, 3)
clip('lowguard', 3, 3)
clip('hit', 5, 4)
clip('down', 5, 4)
clip('rise', 5, 2)
clip('intro', 8, 10)
clip('win', 9, 8)
clip('lose', 7, 7)
clip('grabbed', 3, 3)
clip('throwing', 5, 2)
for (const stance of ['', 'c', 'j'])
  for (const [i, name] of ['lp', 'mp', 'hp', 'lk', 'mk', 'hk'].entries()) {
    const w = i % 3
    clip(stance + name, [4, 6, 8][w] + Number(i > 2), 2, false, [1, 2, 3][w] + Number(i > 2))
  }
for (const [key, len, hit] of [
  ['read', 5, 1],
  ['grab', 6, 2],
  ['wrestle', 8, 3],
  ['throw', 8, 3],
  ['taunt', 9, 4],
  ['shift', 6, 2],
  ['feint', 8, 4],
  ['rush', 7, 2],
  ['slide', 8, 3],
  ['riposte', 6, 1],
  ['cast', 7, 3],
  ['summon', 8, 4],
  ['flurry', 7, 3],
  ['dive', 9, 4],
  ['super', 9, 3],
  ['ultimate', 12, 5],
] as const)
  clip(key, len, 3, false, hit)
clip('invoke', 9, 3)
clip('channel', 5, 3)
clip('lowhit', 5, 3)
clip('tumble', 7, 3)
// Independent, authored gesture tracks for each directional art.
clip('art1', 8, 3, false, 3)
clip('art2', 10, 3, false, 4)
clip('art3', 7, 3, false, 2)
clip('art4', 9, 3, false, 4)
export const ROWS = Math.ceil(frames / COLS)
// Simulation increments t after contact resolution. Use the just-resolved tick
// throughout the renderer, including the frame preceding a hit stop.
export const visualTick = (p: Unit) => Math.max(0, p.t - 1)
export function animation(p: Unit, freeze = 0) {
  let pose: string = p.act
  let t = visualTick(p)
  if (p.act === 'attack') {
    const m = technique(p)
    if (freeze > 0 && p.t <= 1 && (p.move === M.Ult || p.move === M.Super)) {
      const ult = p.move === M.Ult,
        total = ult ? 27 : 14
      const clip = ult ? 'invoke' : 'channel'
      return { pose: clip, frame: Math.max(0, Math.floor(((total - freeze) * clips[clip].count) / total)) }
    }
    pose = p.move >= M.S1 && p.move <= M.S4 ? 'art' + (1 + p.move - M.S1) : m.pose
    const c = clips[pose] || clips.hp
    if (c.impact < 0) return { pose, frame: Math.min(c.count - 1, Math.floor(t / c.hold)) }
    const end = m.start + (m.hits - 1) * m.period + m.active
    if (t < m.start) return { pose, frame: Math.floor((t * c.impact) / m.start) }
    if (t < end) {
      const local = m.hits > 1 ? (t - m.start) % m.period : t - m.start
      if (m.hits > 1 && local >= m.active) return { pose, frame: c.impact - 1 }
      return { pose, frame: c.impact + Math.floor((2 * local) / m.active) }
    }
    const left = c.count - c.impact - 2
    return { pose, frame: Math.min(c.count - 1, c.impact + 2 + Math.floor(((t - end) * left) / m.recovery)) }
  }
  if (p.act === 'hit') {
    if (p.fall)
      return {
        pose: 'tumble',
        frame:
          t < 2 ? 0 : p.vy > 33 ? 1 : p.vy > 11 ? 2 : p.vy >= -8 ? 3 : p.vy >= -24 ? 4 : p.vy >= -48 ? 5 : 6,
      }
    if (p.low) pose = 'lowhit'
  }
  if (p.act === 'air') {
    pose = p.vy > 13 ? 'ascend' : p.vy < -12 ? 'descend' : 'apex'
    if (pose === 'descend') t = Math.max(0, Math.floor((-p.vy - 12) / 4))
    if (pose === 'apex') t = Math.floor((13 - p.vy) / 4)
  }
  if (p.act === 'block' || (ready(p) && p.key & B.Guard)) pose = p.low ? 'lowguard' : 'guard'
  const c = clips[pose] || clips.idle
  const n = Math.floor(t / c.hold)
  return { pose, frame: c.loop ? n % c.count : Math.min(n, c.count - 1) }
}
export function tile(pose: string, frame: number) {
  const c = clips[pose] || clips.idle
  const id = c.first + Math.min(c.count - 1, Math.max(0, frame))
  return { id, x: (id % COLS) * CELL, y: Math.floor(id / COLS) * HEIGHT }
}
