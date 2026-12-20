import { type Game, type Unit, meter, chargeRead, event, px, technique } from './state'
import { M, moves } from './moves'
import { B } from './buttons'
export function onGuard(g: Game, p: Unit, foe: Unit, id: number, perfect: boolean) {
  const gap = g.tick - p.lastGuard
  if (p.id === 0 && id === p.lastSeen && gap < 180) {
    meter(p, 8)
    chargeRead(g, p)
    event(g, 'pattern', p)
  }
  if (p.id === 4) {
    p.momentum = perfect ? p.momentum + 1 : 0
    if (p.momentum === 2) {
      meter(p, 14)
      p.momentum = 0
      event(g, 'focus', p)
    }
  }
  if (p.id === 6 && id === p.lastSeen && gap < 240) {
    meter(p, 9)
    event(g, 'pattern', p)
  }
  if (p.id === 7 && perfect) chargeRead(g, p)
  if (p.id === 12) meter(p, 3)
  if (p.id === 15 && g.tick - p.lastHit >= 45 && gap > 45) meter(p, 8)
  if (p.id === 23 && p.key & B.Guard) meter(p, 4)
  if (p.act === 'attack' && technique(p).kind === 'ward') {
    if (technique(p).effect === 'virtue' || technique(p).effect === 'ritual') meter(p, 5)
    if (technique(p).effect === 'denial') meter(foe, -4)
    if (technique(p).effect === 'law') p.throwSafe = 3
    if (technique(p).effect === 'ratio') p.prepared = true
  }
  p.lastGuard = g.tick
  p.lastSeen = id
}
export function onConnect(g: Game, p: Unit, d: Unit, id: number, combo: number) {
  const gap = g.tick - p.lastHit,
    recent = p.variety,
    move = moves(p.id)[id]
  switch (p.id) {
    case 2:
      if (p.lastHit < p.lastGuard && g.tick - p.lastGuard < 55) meter(p, 10)
      break
    case 8:
      if (p.dashAge < 30) {
        meter(p, 7)
        event(g, 'focus', p)
        p.dashAge = 99
      }
      break
    case 9:
      if (combo === 3) {
        chargeRead(g, p)
        meter(p, 6)
      }
      break
    case 10:
      if (gap < 60) meter(p, 4)
      break
    case 13:
      if (combo === 1 && (move.priority === 3 || id === M.S1 || (id >= M.JLP && id <= M.JHK))) meter(p, 8)
      break
    case 14:
      if (
        combo >= 3 &&
        move.priority === 3 &&
        recent.length >= 2 &&
        recent[recent.length - 2] % 3 === 0 &&
        recent[recent.length - 1] % 3 === 1
      )
        meter(p, 15)
      break
    case 16:
      if (recent.length >= 2 && new Set([id, ...recent.slice(-2)]).size === 3) meter(p, 7)
      break
    case 18:
      if (move.kind === 'trap') {
        meter(p, 8)
        chargeRead(g, p)
      }
      break
    case 19:
      if (p.momentum > 0 && g.tick - p.momentum < 80 && id !== M.S2) {
        meter(p, 8)
        p.momentum = 0
      }
      break
    case 20:
      if (combo === 2) meter(p, 6)
      break
    case 21:
      if (++p.momentum % 4 === 0) meter(p, 8)
      break
    case 22:
      if (gap < 120 && recent.at(-1) !== id) meter(p, 5)
      break
    case 24:
      if (move.kind === 'trap' && Math.abs(px(p.x - d.x)) > 50) meter(p, 8)
      break
    case 25:
      if (id === M.Riposte) meter(p, 8)
      break
  }
  p.lastHit = g.tick
  recent.push(id)
  if (recent.length > 5) recent.shift()
}
export function power(p: Unit) {
  if (p.id === 11 && p.hp * 3 < p.max) return 114
  if (p.id === 16 && p.posture) return 112
  return p.phase === 2 ? 112 : p.phase === 1 ? 105 : 100
}
