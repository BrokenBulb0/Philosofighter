import { B, horizontal, numpad, punches, kicks, strikes, pushDirection } from './buttons'
import {
  type Unit,
  type Game,
  technique,
  action,
  event,
  grounded,
  meter,
  ready,
  clamp,
  other,
  MIN_X,
  MAX_X,
  U,
} from './state'
import { M, moves, duration, type Move } from './moves'
import { school } from '../content/roster'

const JUMP = 100,
  DASH = 101,
  BACK = 102
export function input(g: Game, p: Unit, k: number) {
  const pressed = k & ~p.key
  p.edge = pressed
  p.key = k
  pushDirection(p.dirs, g.frame, k, p.face)
  const dir = horizontal(k) * p.face
  if (dir === -1 || k & B.Guard)
    p.guardAge = pressed & (B.Guard | (p.face === 1 ? B.Left : B.Right)) ? 1 : Math.min(99, p.guardAge + 1)
  else p.guardAge = 0
  const grab = !!(pressed & B.Grab || (pressed & (B.LP | B.LK) && k & B.LP && k & B.LK))
  if (grab) p.techAge = 0
  else if (p.techAge < 99) p.techAge++
  let next = -1
  const attack = pressed & (punches | kicks),
    strike = strikes.findIndex((b) => b & pressed)
  let ex = !!(k & B.Ex) || !!(attack & (attack - 1))
  if (pressed & B.Ult) next = M.Ult
  else if (pressed & B.Super) next = M.Super
  else if (grab) next = M.Throw
  else if (pressed & B.Read) next = M.Read
  else if (pressed & B.Taunt) next = M.Taunt
  else if (pressed & B.Art) next = k & B.Down ? M.S4 : dir === 1 ? M.S2 : dir === -1 ? M.S3 : M.S1
  else if (attack) {
    const forward = numpad(p.dirs, g.frame, [2, 3, 6]),
      back = numpad(p.dirs, g.frame, [2, 1, 4])
    if (!p.y && (forward || back)) {
      const pk = attack & punches ? 0 : 1
      next = M.S1 + pk + (back ? 2 : 0)
      if (forward && numpad(p.dirs, g.frame, [2, 3, 6, 2, 3, 6], 27)) next = pk ? M.Ult : M.Super
      p.dirs.length = 0
    } else next = strike + (p.y || p.act === 'start' ? 12 : k & B.Down ? 6 : 0)
  } else if (pressed & B.Up && !(k & B.Down)) next = JUMP
  else if (pressed & B.Dash) next = dir < 0 ? BACK : DASH
  else if (pressed & (B.Left | B.Right)) {
    const d = dir > 0 ? 6 : 4
    if (numpad(p.dirs, g.frame, [d, 5, d], 11)) {
      next = dir > 0 ? DASH : BACK
      p.dirs.length = 0
    }
  }
  if (next >= 0) {
    p.buffer = next
    p.bufferLife = 7
    p.boosted = ex
  }
}
export function cancelable(p: Unit, next: number) {
  if (p.act !== 'attack' || !p.contact || next >= JUMP || !grounded(p)) return false
  const a = technique(p),
    b = moves(p.id)[next]
  if (!b || p.since > 8 || next === M.Throw || next === M.Taunt || next === M.Read || b.kind === 'throw')
    return false
  if (a.effect === 'sublate' && p.hit && next !== p.move && special(next)) return true
  return b.priority > a.priority && p.move !== M.Riposte && (p.hit || a.priority < 4)
}
export function startMove(g: Game, p: Unit, id: M, boost = false) {
  const list = moves(p.id)
  const echo = list[id].kind === 'echo'
  if (echo) {
    if (!special(p.lastArt) || list[p.lastArt].kind === 'echo') return false
    id = p.lastArt
  }
  const m = list[id]
  const ex = !echo && special(id) && boost && p.logos >= 25
  if (m.cost > p.logos || (p.silence && (special(id) || m.cost))) return false
  if (p.id === 17 && id === M.S3 && (p.act === 'block' || p.reversal || g.tick - p.lastGuard < 15)) meter(p, 9)

  const projectile = m.kind === 'shot' || m.kind === 'trap'
  if (projectile && g.shots.some((s) => s.side === p.side && s.trap === (m.kind === 'trap'))) return false
  if (p.reversal > 0) {
    event(g, 'reversal', p)
    p.inv = Math.max(p.inv, 3)
  }
  if (m.cost || ex) meter(p, -(ex ? 25 : m.cost))
  p.last = id
  if (special(id)) p.lastArt = echo ? M.LP : id
  p.repeat = p.previous === id ? p.repeat + 1 : 0
  p.previous = id
  p.move = id
  p.used = 0
  p.hit = p.contact = false
  p.since = 0
  p.charge = 0
  p.reprise = echo
  p.ex = ex || echo || (projectile && p.prepared)
  if (projectile) p.prepared = false
  p.armor = m.armor + (ex && m.kind === 'strike' ? 1 : 0)
  action(p, 'attack', duration(m))
  p.low = (id >= M.CLP && id <= M.CHK) || id === M.Fork || m.pose === 'slide' || m.pose === 'cmk'
  p.inv = Math.max(p.inv, m.inv + (ex ? 2 : 0))
  if (!p.y) p.vx = 0
  if (m.jump) p.vy = m.jump
  if (m.cost) {
    g.freeze = m.cost === 100 ? 27 : 14
    event(g, m.cost === 100 ? 'ultimate' : 'super', p)
  } else if (special(id)) event(g, 'special', p, Number(p.ex), p.x, p.y + 28 * U, echo ? M.S3 : id)
  else if (id === M.Taunt) event(g, 'taunt', p)
  return true
}
export const special = (id: number) => id >= M.S1 && id <= M.S4
export const canMove = (p: Unit) => ready(p) || (p.act === 'dash' && p.t >= 6)
function command(g: Game, p: Unit) {
  const id = p.buffer
  if (id < 0) return false
  const breakout =
    p.act === 'block' &&
    ((p.id === 0 && id === M.S4) || (p.id === 17 && id === M.S3)) &&
    p.logos >= 25 &&
    p.t >= 3
  const air = p.act === 'air' && p.y > 0
  if (!breakout && !air && !canMove(p) && !cancelable(p, id)) return false
  if (air && (id < M.JLP || id > M.JHK)) return false
  if (id >= M.JLP && id <= M.JHK && !air) return false
  const dir = horizontal(p.key)
  if (id === JUMP) {
    action(p, 'start', 3)
    p.vx = dir * (school(p.id).speed + 12)
  } else if (id === DASH || id === BACK) {
    action(p, id === DASH ? 'dash' : 'backdash', id === DASH ? 12 : 16)
    if (id === BACK) p.inv = 5
    p.dashAge = 0
    event(g, 'dash', p)
  } else if (!startMove(g, p, id, p.boosted || breakout)) return false
  p.buffer = -1
  p.bufferLife = 0
  return true
}
function finish(g: Game, p: Unit) {
  switch (p.act) {
    case 'start':
      action(p, 'air')
      p.vy = school(p.id).lift
      event(g, 'jump', p)
      return
    case 'down':
      action(p, 'rise', 10)
      p.throwSafe = 19
      p.inv = 11
      p.fall = false
      return
    case 'rise':
      p.reversal = 4
      p.throwSafe = 8
      break
    case 'block':
    case 'hit':
      if (p.fall || (p.y > 0 && p.act === 'hit')) return
      p.reversal = 3
      p.throwSafe = 5
      break
    case 'attack':
      if (technique(p).effect === 'prepare') {
        p.prepared = true
        event(g, 'focus', p)
      }
      break
    case 'grabbed':
    case 'throwing':
      return
  }
  if (grounded(p)) {
    p.vx = 0
    action(p, 'idle')
  } else action(p, 'air')
}
function spawn(g: Game, p: Unit, m: Move) {
  const target = g.players[other(p.side)]
  const trap = m.kind === 'trap',
    shadow = ['shadow', 'vine', 'layer'].includes(m.effect)
  const speed = m.speed + (p.ex ? 13 : 0)
  const dist = m.effect === 'eye' ? 77 : m.effect === 'housing' ? 44 : m.effect === 'lattice' ? 57 : 62
  const x = shadow ? target.x : clamp(p.x + p.face * (trap ? dist : 18) * U, MIN_X, MAX_X)
  g.shots.push({
    side: p.side,
    move: p.move,
    x,
    y: U * (trap ? 14 : 29),
    r: (trap ? 16 : p.ex ? 10 : 7) * U,
    vx: trap ? 0 : p.face * speed,
    delay: shadow ? 13 : trap ? 10 : 0,
    life: shadow ? 25 : trap ? 245 : 144,
    ex: p.ex,
    trap,
  })
  event(g, 'shot', p)
}
function perform(g: Game, p: Unit) {
  const m = technique(p)
  if (m.effect === 'branch' && p.t < m.start && p.buffer >= M.LK && p.buffer <= M.CHK && p.buffer % 6 >= 3) {
    p.move = M.Fork
    p.t = 0
    p.ttl = duration(technique(p))
    p.low = true
    p.buffer = -1
    p.inv = Math.max(p.inv, technique(p).inv)
    if (p.id === 19) p.illusion = 21
    event(g, 'special', p)
    return
  }
  if (m.effect === 'parallax' && p.t === 3) {
    p.illusion = 35
    p.momentum = g.tick
    p.inv = 7
    const foe = g.players[other(p.side)]
    if (Math.abs(foe.x - p.x) < 50 * U && foe.x + p.face * 25 * U > MIN_X && foe.x + p.face * 25 * U < MAX_X) {
      p.x = foe.x + p.face * 25 * U
      p.face *= -1
    }
  }
  if (m.effect === 'charge' && p.t === m.start - 1 && p.key & B.Art && p.charge < 26) {
    // Hold the wind-up in place. Reapplying the preceding frame's lunge
    // pushed both fighters across the arena for as long as ART was held.
    p.charge++
    if (p.charge === 26) event(g, 'focus', p)
    p.t--
    return
  }
  if (p.t === m.start) {
    if (m.kind === 'shot' || m.kind === 'trap') spawn(g, p, m)
    if (m.kind === 'illusion' || m.effect === 'bundle' || m.effect === 'parallax') p.illusion = 89
    if (m.kind === 'stance') p.posture ^= 1
    if (m.kind === 'armor') {
      p.buff = 1
      p.buffAge = 156
    }
    if (m.kind === 'reveal') {
      const enemy = g.players[other(p.side)]
      enemy.illusion = 0
      enemy.silence = 45
      // The lantern clears only traps inside its forward cone.
      for (const shot of g.shots) {
        const gap = (shot.x - p.x) * p.face
        if (shot.trap && shot.side !== p.side && gap >= 0 && gap <= 74 * U) {
          shot.life = 0
          event(g, 'clash', p, 0, shot.x, shot.y)
        }
      }
    }
  }
  if (p.t === m.start + m.active - 1 && m.kind === 'taunt') {
    meter(p, p.id === 3 ? 29 : 9)
    event(g, 'focus', p)
    if (m.effect === 'mock') meter(g.players[other(p.side)], -8)
  }
  if (m.lunge && (!p.contact || m.kind === 'shift')) {
    const start = m.kind === 'shift' ? m.start : 0
    const length = m.kind === 'shift' ? m.active : m.start + Math.min(4, m.active)
    const t = p.t - start
    if (t >= 0 && t < length) {
      const d = m.lunge * U * p.face
      p.x += Math.trunc(((t + 1) * d) / length) - Math.trunc((t * d) / length)
    }
  }
}
function gravity(g: Game, p: Unit) {
  if (!grounded(p)) {
    p.y += p.vy
    p.vy -= 4
    p.x += p.vx
    if (p.y <= 0) {
      p.y = p.vy = p.vx = 0
      if (p.fall || p.act === 'hit') {
        action(p, 'down', 25)
        event(g, 'fall', p)
      } else if (p.act !== 'attack' || (p.move >= M.JLP && p.move <= M.JHK)) {
        action(p, 'land', 4)
        event(g, 'land', p)
      }
    }
  } else if (p.vx) {
    p.x += p.vx
    p.vx = Math.trunc((p.vx * 3) / 4)
  }
}
export function update(g: Game, p: Unit) {
  const foe = g.players[other(p.side)]
  if (p.inv > 0) p.inv--
  if (p.throwSafe > 0) p.throwSafe--
  if (p.silence > 0) p.silence--
  if (p.buffAge > 0 && --p.buffAge === 0) p.buff = 0
  if (p.illusion > 0) p.illusion--
  if (p.reversal > 0) p.reversal--
  if (p.dashAge < 180) p.dashAge++
  if (p.contact) p.since++
  if (p.ttl > 0 && p.t >= p.ttl) finish(g, p)
  if (ready(p) || p.act === 'rise' || p.act === 'land') p.face = p.x <= foe.x ? 1 : -1
  if (p.act === 'grabbed' || p.act === 'throwing') return
  if (p.act !== 'hit' && p.act !== 'down' && p.act !== 'rise') {
    p.juggle = 0
    p.stun = 0
    if (p.chain) {
      p.chain = p.chainDamage = 0
    }
  }
  command(g, p)
  if (p.bufferLife > 0 && --p.bufferLife === 0) p.buffer = -1
  const dir = horizontal(p.key),
    s = school(p.id),
    stride = s.speed - (p.posture ? 4 : 0) + p.phase * 2
  if (ready(p)) {
    const stance = p.key & B.Down ? 'crouch' : dir ? (dir === p.face ? 'walk' : 'retreat') : 'idle'
    if (stance !== p.act) action(p, stance)
    if (!p.low && dir && !(p.key & B.Guard)) p.x += dir * (dir === p.face ? stride : Math.floor(stride * 0.72))
    p.movement = dir ? Math.min(99, p.movement + 1) : 0
  } else if (p.act === 'dash' || p.act === 'backdash') {
    const front = p.act === 'dash'
    p.x += p.face * (front ? 1 : -1) * Math.max(0, Math.round((s.speed + 59) * (1 - p.t / (front ? 16 : 12))))
  } else if (p.act === 'attack') perform(g, p)
  if (p.act !== 'start') gravity(g, p)
  p.x = clamp(p.x, MIN_X, MAX_X)
}
