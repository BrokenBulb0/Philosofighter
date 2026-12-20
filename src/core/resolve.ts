import { B, horizontal } from './buttons'
import {
  type Game,
  type Unit,
  type Shot,
  technique,
  action,
  event,
  grounded,
  meter,
  chargeRead,
  ready,
  clamp,
  other,
  MIN_X,
  MAX_X,
  RANGE,
  U,
  px,
  overlap,
  hitbox,
  hurt,
  push,
  shotbox,
  isActive,
  vulnerable,
} from './state'
import { type Move, M, moves, activeIndex } from './moves'
import { special, startMove } from './control'
import { school } from '../content/roster'
import { onConnect, onGuard, power } from './passives'

/** Gather both attack intents before resolving either one, so identical hits trade. */
type Response = 'tech' | 'grab' | 'counter' | 'guard' | 'perfect' | 'armor' | 'hit'
interface Intent {
  a: Unit
  d: Unit
  id: M
  m: Move
  index: number
  ex: boolean
  charge: number
  direction: number
  response: Response
  interrupted: boolean
  projectile: boolean
  cross: boolean
  contact?: [number, number]
}
const phasing = (p: Unit) =>
  p.act === 'attack' && technique(p).kind === 'shift' && p.t < technique(p).start + technique(p).active
export function separate(a: Unit, b: Unit) {
  const [l, r] = a.x <= b.x ? [a, b] : [b, a]
  if (r.x - l.x > RANGE) {
    l.x = clamp(Math.round((l.x + r.x - RANGE) / 2), MIN_X, MAX_X - RANGE)
    r.x = l.x + RANGE
  }
  if (
    phasing(l) ||
    phasing(r) ||
    l.act === 'grabbed' ||
    r.act === 'grabbed' ||
    l.act === 'down' ||
    r.act === 'down'
  )
    return
  const left = push(l),
    right = push(r)
  if (overlap(left, right)) {
    const gap = (left.w + right.w) / 2
    l.x = clamp(Math.floor((l.x + r.x - gap) / 2), MIN_X, MAX_X - gap)
    r.x = l.x + gap
  }
}
function decide(a: Unit, d: Unit, id: number, index: number, shot?: Shot): Intent | null {
  if (!vulnerable(d) || d.juggle >= 3 || d.chain >= 14) return null
  const m = moves(a.id)[id],
    dm = technique(d)
  const grab = m.kind === 'throw',
    counter = isActive(d) && dm.kind === 'counter',
    ward = isActive(d) && dm.kind === 'ward'
  const direction = shot?.vx ? Math.sign(shot.vx) : a.x < d.x ? 1 : -1
  const cross = !shot && direction !== a.face
  let response: Response = 'hit'
  if (grab) {
    if (!grounded(d) || d.throwSafe || d.act === 'block' || d.act === 'hit' || d.act === 'start') return null
    response = d.techAge <= 5 ? 'tech' : 'grab'
  } else if (counter) response = 'counter'
  else if (ward) response = 'perfect'
  else if (
    grounded(d) &&
    (ready(d) || d.act === 'block') &&
    (d.key & B.Guard || horizontal(d.key) === direction)
  ) {
    const low = !!(d.key & B.Down)
    if (m.level === 'low' ? low : m.level === 'overhead' ? !low : true) {
      response = d.guardAge > 0 && d.guardAge <= 4 ? 'perfect' : 'guard'
    }
  }
  if (response === 'hit' && (d.armor > 0 || d.buff === 1) && !m.cost) response = 'armor'
  // Resolve visual contact before hit reaction changes the defender's stance.
  // X follows the facing edge, Y stays inside the actual intersection.
  const body = hurt(d),
    attack = shot ? shotbox(shot) : hitbox(a)
  const base = body.y + (m.level === 'low' ? 10 : d.low ? 21 : id === M.HK ? 45 : id === M.LK ? 21 : 37) * U
  const x = body.x + Math.round(body.w * (direction > 0 ? 0.2 : 0.8))
  const contact: [number, number] = attack
    ? [
        clamp(x, Math.max(body.x, attack.x), Math.min(body.x + body.w, attack.x + attack.w)),
        clamp(shot?.y ?? base, Math.max(body.y, attack.y), Math.min(body.y + body.h, attack.y + attack.h)),
      ]
    : [x, base]
  return {
    a,
    d,
    id,
    index,
    m,
    contact,
    ex: shot ? shot.ex : a.ex,
    charge: shot ? 0 : a.charge,
    direction,
    response,
    interrupted: d.act === 'attack' && d.t < dm.start,
    projectile: !!shot,
    cross,
  }
}
function impact(g: Game, p: Unit, amount: number, what: string, i: Intent) {
  const [x, y] = i.contact ?? [i.d.x - i.direction * 7 * U, i.d.y + 28 * U]
  event(g, what, p, amount, x, y, i.id, i.direction)
}
function recoil(a: Unit, d: Unit, dir: number, force: number) {
  d.vx = dir * force * U
  if ((dir > 0 && d.x >= MAX_X - U) || (dir < 0 && d.x <= MIN_X + U)) a.vx = -dir * force * U
}
function tech(g: Game, p: Unit, d: Unit) {
  const dir = p.x < d.x ? 1 : -1
  for (const q of [p, d]) {
    action(q, 'land', 12)
    q.inv = 10
    q.throwSafe = 21
    q.techAge = 99
    q.buffer = -1
    q.y = q.vy = 0
    q.vx = (q === p ? -dir : dir) * 5 * U
    meter(q, 4)
  }
  g.stop = 6
  event(g, 'tech', d)
}
function take(g: Game, d: Unit, n: number) {
  d.hp = Math.max(g.config.lesson ? 1 : 0, d.hp - n)
  if (n) d.flawless = false
}
function damage(g: Game, i: Intent) {
  const { a, d, id, m, ex, index, interrupted: ch, direction: dir } = i
  const final = index + 1 >= m.hits
  const base = id === M.Riposte ? a.reply : m.damage
  const scale = Math.max(35, 100 - d.chain * (m.cost ? 5 : 8) - (d.id === 5 && d.chain ? 10 : 0))
  const timing =
    m.effect === 'mean' && Math.abs(px(a.x - d.x) - 40) <= 6
      ? 18
      : m.effect === 'punish' && d.act === 'attack' && d.t >= technique(d).start
        ? 25
        : 0
  const bonus = timing + (ex ? 122 : 100) + Math.floor((i.charge * 39) / 26) + (ch ? 15 : 0)
  const n = Math.max(1, Math.floor((base * school(a.id).power * scale * power(a) * bonus) / 1e8))
  take(g, d, n)
  a.damage += n
  if (i.response === 'armor' && d.hp > 0) {
    if (d.armor) d.armor--
    else d.buff = 0
    event(g, 'armor', d, n)
    g.stop = 4
    return
  }
  d.chain++
  d.chainDamage += n
  a.maxChain = Math.max(a.maxChain, d.chain)
  onConnect(g, a, d, id, d.chain)
  if (m.effect === 'steal') {
    const drain = Math.min(13, d.logos)
    meter(a, drain)
    meter(d, -drain)
  }
  if (m.effect === 'silence') d.silence = 48
  if (final && id === M.Ult) {
    switch (m.effect) {
      case 'potential':
      case 'substance':
      case 'unity':
        a.buff = 1
        a.buffAge = 192
        break
      case 'forms':
      case 'spheres':
        a.prepared = true
        break
      case 'hemlock':
      case 'categories':
      case 'mandate':
      case 'absolute':
        chargeRead(g, a)
        break
      case 'freedom':
        a.posture ^= 1
        break
      case 'discipline':
      case 'nothing':
      case 'orders':
        d.silence = 96
        break
      case 'induction':
      case 'film':
      case 'becoming':
        a.illusion = 137
        break
      case 'will':
      case 'chains':
        meter(d, -10)
        break
    }
  }
  if (m.effect === 'look') d.silence = 22
  // Complete sequences get a small reward. A dropped chain or a guard
  // interrupts the count before the final impact.
  if (final && d.chain >= m.hits) {
    if (a.id === 2 && id === M.S2 && m.hits === 4) {
      meter(a, 5)
      event(g, 'focus', a)
    }
    if (a.id === 14 && id === M.S2 && m.hits === 5) {
      chargeRead(g, a)
      event(g, 'focus', a)
    }
    if (a.id === 6 && id === M.S3 && m.hits === 3 && a.repeat) {
      meter(a, 6)
      event(g, 'pattern', a)
    }
  }
  if (d.id === 4) d.momentum = 0
  if (!m.cost) meter(a, ex ? 3 : Math.min(14, 4 + Math.floor(n / 13)))
  meter(d, Math.min(9, 2 + Math.floor(n / 21)))
  if (ch) {
    chargeRead(g, a)
    event(g, 'punish', a)
    meter(a, 6)
  }
  if (i.cross) event(g, 'cross', a)
  const airborne = d.y > 0
  const knock = final && (m.launch > 0 || d.chain >= 14 || d.hp === 0)
  d.stun = Math.max(6, m.stun + (ch ? 4 : 0) + (ex ? 2 : 0) - Math.max(0, d.chain - 4))
  d.fall = airborne || knock
  const wasLow = d.low
  action(d, 'hit', d.stun)
  // A grounded crouching target keeps its smaller hurtbox during hitstun.
  // Only a launcher overrides that posture before the next free input.
  d.low = wasLow && !d.fall
  d.face = -dir
  if (airborne) d.juggle++
  if (d.fall) d.vy = knock ? Math.max(27, m.launch) : Math.max(16, 32 - 6 * d.juggle)
  const force = final ? m.push : 1
  recoil(a, d, dir, force)
  if (d.fall) d.vx = Math.trunc(d.vx / 2)
  g.stop = Math.max(g.stop, m.stop + (ch ? 2 : 0))
  const sound =
    id === M.Toss
      ? 'throw'
      : m.priority >= 3
        ? 'heavy'
        : id % 6 >= 3
          ? 'kick'
          : m.priority === 1
            ? 'light'
            : 'punch'
  impact(g, a, n, sound, i)
}
function resolve(g: Game, i: Intent) {
  const { a, d, id, m, direction: dir, response: r } = i
  if (!i.projectile && a.act === 'attack' && a.move === id) {
    a.used |= 1 << i.index
    a.contact = true
    a.since = 0
    a.hit = r === 'hit'
  }
  if (r === 'tech') tech(g, a, d)
  else if (r === 'grab') {
    action(a, 'throwing', 9)
    action(d, 'grabbed', 9)
    d.face = -dir
    a.face = dir
    a.vx = a.vy = d.vx = d.vy = 0
    d.buffer = -1
    event(g, 'grab', a)
  } else if (r === 'counter') {
    const response = technique(d),
      charged = d.reads === 3
    if (charged) d.reads = 0
    else chargeRead(g, d)
    d.reply =
      response.damage +
      (response.effect === 'force' ? Math.min(49, Math.abs(a.vx) + m.push * 6) : 0) +
      (response.effect === 'evidence' && a.repeat ? 28 : 0) +
      (charged ? 48 : 0) +
      (response.effect === 'method' && a.repeat ? 20 : 0) +
      (d.ex ? 20 : 0)
    meter(d, 17)
    if (!i.projectile || Math.abs(a.x - d.x) < 65 * U) {
      d.face = -dir
      action(a, 'hit', 15)
      a.vx = 0
      if (a.y) a.fall = true
      startMove(g, d, M.Riposte)
    } else {
      action(d, 'idle')
      d.prepared = true
      meter(d, 8)
    }
    g.stop = 9
    impact(g, d, Number(charged), 'counter', i)
  } else if (r === 'guard' || r === 'perfect') {
    const perfect = r === 'perfect',
      ward = d.act === 'attack' && technique(d).kind === 'ward'
    const chip = perfect || m.priority < 4 ? 0 : Math.min(d.hp - 1, Math.ceil(m.damage * 0.1))
    if (chip > 0) take(g, d, chip)
    meter(d, perfect ? 10 : 4)
    if (!m.cost) meter(a, 2)
    if (perfect) chargeRead(g, d)
    onGuard(g, d, a, id, perfect)
    if (!ward) {
      action(d, 'block', perfect ? Math.max(2, m.block - 7) : m.block)
      d.low = !!(d.key & B.Down)
      d.face = -dir
      recoil(a, d, dir, perfect ? 1 : Math.max(2, m.push - 1))
    }
    g.stop = Math.max(g.stop, perfect ? 7 : Math.max(2, m.stop - 2))
    impact(g, d, chip, perfect ? 'perfect' : 'block', i)
  } else damage(g, i)
}
function release(g: Game, a: Unit, d: Unit) {
  if (d.techAge === 0 && a.t <= 7) {
    tech(g, a, d)
    return
  }
  const m = technique(a),
    boosted = a.ex
  d.x = clamp(a.x + a.face * 19 * U, MIN_X, MAX_X)
  if (a.t < a.ttl) return
  if (special(a.move)) {
    d.x = clamp(a.x - a.face * 21 * U, MIN_X, MAX_X)
    a.face *= -1
  }
  startMove(g, a, M.Toss)
  a.used = 1
  a.contact = a.hit = true
  damage(g, {
    a,
    d,
    id: M.Toss,
    m,
    index: 0,
    ex: boosted,
    charge: 0,
    direction: a.face,
    response: 'hit',
    interrupted: false,
    projectile: false,
    cross: false,
  })
  d.throwSafe = 30
}
export function collide(g: Game) {
  const [p, q] = g.players
  if (p.act === 'throwing') {
    release(g, p, q)
    return
  }
  if (q.act === 'throwing') {
    release(g, q, p)
    return
  }
  separate(p, q)
  const intents: Intent[] = []
  for (const a of g.players) {
    const d = g.players[other(a.side)]
    if (a.act !== 'attack') continue
    const idx = activeIndex(technique(a), a.t)
    if (idx < 0 || a.used & (1 << idx)) continue
    const box = hitbox(a)
    if (box && overlap(box, hurt(d))) {
      const i = decide(a, d, a.move, idx)
      if (i) intents.push(i)
    }
  }
  // Advance both sides before comparing positions. Otherwise a projectile
  // can survive a clash for one frame solely due to its array position.
  for (const o of g.shots) {
    o.x += o.vx
    o.life--
    if (moves(g.players[o.side].id)[o.move].effect === 'real') o.y += o.life % 20 < 10 ? 23 : -23
    if (o.x < -16 * U || o.x > 400 * U) o.life = 0
  }
  for (let j = 0; j < g.shots.length; j++) {
    const o = g.shots[j]
    if (o.trap || o.life <= 0) continue
    for (let k = 0; k < j; k++) {
      const b = g.shots[k]
      if (b.life > 0 && !b.trap && b.side !== o.side && overlap(shotbox(b), shotbox(o))) {
        b.life = o.life = 0
        event(g, 'clash', p, 0, Math.round((o.x + b.x) / 2), Math.round((o.y + b.y) / 2))
        break
      }
    }
  }
  for (let j = g.shots.length - 1; j >= 0; j--) {
    const o = g.shots[j]
    if (o.life <= 0) {
      g.shots.splice(j, 1)
      continue
    }
    const a = g.players[o.side],
      d = g.players[other(o.side)]
    const response = technique(d)
    const interrupt = d.id === 0 && d.move === M.S3 && isActive(d)
    const borrow = response.effect === 'arms' && isActive(d)
    if (!o.trap && o.life > 0 && (interrupt || borrow)) {
      const gap = (o.x - d.x) * d.face
      if (gap >= 0 && gap <= (borrow ? 33 : response.reach) * U && o.vx * d.face < 0) {
        event(g, 'clash', d, 0, o.x, o.y)
        // Aporia erases the premise. Borrowed Arms returns it as a new,
        // unboosted shot owned by the envoy, never a second persistent trap.
        if (borrow && !g.shots.some((q) => q.side === d.side && !q.trap)) {
          o.side = d.side
          o.move = M.S3
          o.vx = d.face * 47
          o.ex = false
          o.r = 7 * U
          o.life = 82
          meter(d, 4)
          event(g, 'shot', d)
          continue
        }
        g.shots.splice(j, 1)
        continue
      }
    }
    if (o.delay > 0) o.delay--
    else if (o.life > 0 && overlap(shotbox(o), hurt(d))) {
      const i = decide(a, d, o.move, 0, o)
      if (i) {
        intents.push(i)
        o.life = 0
      }
    }
    if (o.life <= 0) g.shots.splice(j, 1)
  }
  if (intents.length > 1 && intents.every((i) => i.m.kind === 'throw')) {
    tech(g, p, q)
    return
  }
  // A damaging strike beats an attempted grab. Counter/ward has precedence on simultaneous contacts.
  const clash = intents.some((i) => i.response === 'hit' || i.response === 'armor')
  for (const i of intents) {
    if (i.m.kind === 'throw' && clash) continue
    if (i.d.inv > 0 && i.d.act === 'attack' && i.d.move === M.Riposte) continue
    resolve(g, i)
  }
}
