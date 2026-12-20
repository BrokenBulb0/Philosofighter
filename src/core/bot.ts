import { B } from './buttons'
import { type Game, type Side, type Unit, px, other, ready, technique } from './state'
import { M, moves, duration } from './moves'
import { school } from '../content/roster'

import { levels, reaction } from './difficulty'
export { ranks, reaction } from './difficulty'
interface Observation {
  x: number
  y: number
  act: Unit['act']
  move: M
  t: number
  remaining: number
  flags: number
  repeat: number
  projectile: number
  low: boolean
}
/** The opponent is reduced to visible pose and position. Neither keys nor buffered commands enter memory. */
function see(g: Game, p: Unit): Observation {
  const q = g.players[other(p.side)]
  const o = g.shots.find((o) => o.side === q.side)
  return {
    x: q.x,
    y: q.y,
    act: q.act,
    move: q.move,
    t: q.t,
    remaining: q.ttl - q.t,
    flags: q.inv,
    repeat: q.repeat,
    projectile: o ? Math.abs(px(o.x - p.x)) : 999,
    low: q.low,
  }
}
export class Bot {
  private memory: Observation[] = []
  private wait = 0
  private held = 0
  private round = 0
  private hold = 0
  private prevArt = -1
  private patience = 0
  private confirmed = false
  constructor(
    public side: Side,
    public level: number,
    private seed = 8797,
  ) {}
  private next() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  private choose(list: number[]) {
    return list[Math.floor(this.next() * list.length)]
  }
  private holdFor(keys: number, n: number, delay = 0) {
    this.wait = Math.max(0, n - 1) + delay
    this.hold = n - 1
    this.held = keys
    return keys
  }
  read(g: Game) {
    if (g.round !== this.round) {
      this.round = g.round
      this.wait = this.held = this.hold = 0
      this.memory.length = 0
      this.patience = 0
      this.prevArt = -1
      this.confirmed = false
    }
    if (g.phase !== 'fight') return 0
    const p = g.players[this.side],
      d = this.level
    this.memory.push(see(g, p))
    if (this.memory.length <= reaction[d]) return 0
    const q = this.memory.shift()!
    const f = p.face > 0 ? B.Right : B.Left,
      b = p.face > 0 ? B.Left : B.Right
    const data = school(p.id),
      self = moves(p.id),
      m = technique(p),
      opp = moves(g.players[other(p.side)].id)[q.move]
    const { skill, pause: late } = levels[d]
    const dist = Math.abs(px(q.x - p.x))
    const gap = () => late + Math.floor(this.next() * (late + 3))
    const keyFor = (n: number) => [B.Art, B.Art | f, B.Art | b, B.Art | B.Down][n - M.S1]
    const art = (n: number) => {
      this.prevArt = n
      return this.holdFor(
        keyFor(n) | (p.logos >= 25 && p.logos < 67 && this.next() < skill * 0.6 ? B.Ex : 0),
        p.id === 11 && n === M.S1 && dist > 45 ? 16 : 2,
        gap(),
      )
    }
    // Cancel decisions use contact feedback from our own strike and consume real input edges.
    if (!p.contact) this.confirmed = false
    if (p.act === 'attack' && p.contact && p.since <= 5 && !this.confirmed && m.priority < 5 && p.y === 0) {
      this.confirmed = true
      if (this.next() < skill && p.hit) {
        if (p.logos === 100 && dist < 70) return this.holdFor(B.Ult, 1, gap())
        if (p.logos >= 50 && dist < 54 && m.priority >= 3) return this.holdFor(B.Super, 1, gap())
        if (m.priority === 1) return this.holdFor(B.MP, 1, gap())
        if (m.priority === 2) return this.holdFor(B.HP, 1, gap())
        if (m.priority === 3) {
          const option = self.findIndex((a, i) => i >= M.S1 && i <= M.S4 && a.kind === 'strike' && a.start < 14)
          if (option > 0) return art(option)
        }
      }
    }
    if (this.wait > 0) {
      this.wait--
      return this.hold-- > 0 ? this.held : 0
    }
    if (p.act === 'grabbed')
      return d >= 5 && p.t >= reaction[d] && this.next() < (d === 6 ? 0.38 : 0.23)
        ? this.holdFor(B.Grab, 1, 18)
        : 0
    if (p.act === 'air' && dist < 56 && p.vy < 4) return this.holdFor(this.choose([B.HK, B.MK, B.HP]), 1, 16)
    if (!ready(p) && p.act !== 'block' && p.act !== 'dash') return 0
    const patient = [0, 7, 12, 15, 23].includes(p.id)
    const blockKey = p.id === 23 || p.id === 7 || p.id === 15 ? B.Guard : b
    const guardArt = self.findIndex((a, i) => i >= M.S1 && i <= M.S4 && a.kind === 'ward')
    const parry = self.findIndex((a, i) => i >= M.S1 && i <= M.S4 && a.kind === 'counter')
    if (this.patience > 0) this.patience--
    const danger =
      q.act === 'attack' && q.t < opp.start + opp.active + (opp.hits - 1) * opp.period && dist < opp.reach + 22
    const repeat = Math.min(0.19, q.repeat * 0.05)
    // At the introductory rank use clear single attacks and leave space
    // to practice a punish. Fast levels can spend a delayed observation
    // on a projectile-specific answer or a recovery punish instead.
    if (d === 0 && dist < 64 && this.next() < 0.62) {
      if (q.act === 'attack' && this.next() < 0.24) return this.holdFor(blockKey, 10, 17)
      if (dist > 44) return this.holdFor(f, 14, 13)
      return this.holdFor(this.choose([B.MP, B.HP, B.HK, B.MK, B.Down | B.HK]), 2, gap() + 12)
    }
    if (d === 6 && q.projectile < 65 && q.projectile > 19) {
      if (p.id === 0) return art(M.S3)
      if (p.id === 24 && q.projectile < 57) return art(M.S3)
      if (p.id === 3 && q.projectile > 27 && q.move === M.S1 && opp.kind === 'trap') return art(M.S2)
    }
    if (q.y > 130 && dist < 53 && this.next() < skill + 0.16) return this.holdFor(B.Down | B.HP, 2, gap())
    if ((danger || q.projectile < 45) && this.next() < skill + repeat + (data.aggression < 50 ? 0.17 : 0)) {
      if (opp.kind === 'throw' && danger) return this.holdFor(B.Up | b, 4, 6)
      if (q.projectile < 45 && this.next() < skill * 0.5) return this.holdFor(B.Up | f, 3, 13)
      if (guardArt > 0 && q.projectile < 43 && q.projectile > 9 && this.next() < skill) return art(guardArt)
      if (parry > 0 && dist < 56 && this.next() < (p.id === 0 ? 0.72 : 0.33) + repeat) return art(parry)
      if (dist < 52 && this.next() < skill * 0.16) return this.holdFor(B.Read, 1, 7)
      return this.holdFor(blockKey | (opp.level === 'low' ? B.Down : 0), 8 + Math.floor(this.next() * 7))
    }
    if (p.act === 'block') return this.holdFor(blockKey | (q.low ? B.Down : 0), 5)
    const recovery = q.act === 'attack' && q.t >= duration(opp) - opp.recovery && q.remaining > 5
    const rush = data.aggression / 100 + (p.hp < p.max / 4 ? 0.08 : 0) + (g.time < 700 ? 0.1 : 0)
    const specialSlots = [M.S1, M.S2, M.S3, M.S4]
    if (q.act === 'down' && dist > 50 && p.id === 3) return this.holdFor(B.Taunt, 3, 22)
    if (this.next() < (1 - skill) * 0.19) return this.holdFor(0, gap() + 4)
    const hitRange = 48 + (p.id === 10 ? 3 : 0)
    if (p.id === 16 && !p.posture && dist > 112 && q.projectile > 80) return art(M.S1)
    if (
      patient &&
      dist < 57 &&
      q.act !== 'hit' &&
      q.act !== 'down' &&
      !recovery &&
      !this.patience &&
      this.next() < 0.29 + repeat * skill
    ) {
      this.patience = 3
      if (parry > 0 && p.id !== 23 && this.next() < 0.4 + repeat) return art(parry)
      if (guardArt > 0 && dist > 40 && this.next() < 0.42) return art(guardArt)
      return this.holdFor(blockKey | (q.low ? B.Down : 0), 6 + Math.floor(this.next() * 7))
    }
    if (p.id === 3 && dist > 75 && this.next() < 0.07)
      return this.holdFor(this.choose([B.Taunt, b | B.Dash, B.Up | f]), 3, 10)
    if (p.id === 23 && dist > 44 && dist < 61 && this.next() < 0.56) return art(M.S1)
    if (p.id === 12 && dist > 46 && dist < 61 && this.next() < 0.33) return art(M.S4)
    if (p.id === 4 && dist > 43 && dist < 61 && this.next() < 0.31) return art(M.S2)
    if (p.id === 6 && dist >= 41 && dist <= 65 && this.next() < 0.31) return art(M.S3)
    if (p.id === 2 && dist >= 43 && dist <= 53 && this.next() < 0.3) return art(M.S1)
    if (p.id === 14 && dist >= 43 && dist <= 55 && this.next() < 0.29) return art(M.S4)
    if (p.id === 15 && dist >= 43 && dist <= 60 && this.next() < 0.31) return art(M.S3)
    if (p.id === 7 && dist >= 43 && dist <= 56 && this.next() < 0.27) return art(M.S1)
    if (d === 6 && recovery && dist < 58 && q.remaining > reaction[d] + 4) {
      const time = q.remaining - reaction[d]
      if (p.logos === 100 && self[M.Ult].start < time && self[M.Ult].reach >= dist)
        return this.holdFor(B.Ult, 2, 1)
      if (p.logos >= 50 && self[M.Super].start < time && self[M.Super].reach >= dist)
        return this.holdFor(B.Super, 2, 1)
      const punish = [M.HK, M.HP, M.MK, M.MP, M.LP].find(
        (n) => self[n].start < time && self[n].reach + 7 >= dist,
      )
      if (punish !== undefined) return this.holdFor(B.LP << punish, 1, 1)
    }
    if (dist < hitRange) {
      if (this.next() < (recovery ? 0.9 : skill * 0.42)) {
        if (p.logos >= 100) return this.holdFor(B.Ult, 2, gap())
        if (p.logos >= 50) return this.holdFor(B.Super, 2, gap())
      }
      if (recovery && this.next() < skill)
        return this.holdFor(dist > 35 ? B.HK : q.remaining > 10 ? B.HP : B.MP, 2, gap())
      const grip = specialSlots.find((n) => self[n].kind === 'throw')
      if (
        dist < (grip ? self[grip].reach : 24) + 7 &&
        this.next() < (grip ? 0.42 : 0.12) + (q.act === 'block' ? 0.29 : 0)
      )
        return grip ? art(grip) : this.holdFor(B.Grab, 2, gap())
      if (this.next() < 0.27) {
        const options = specialSlots.filter(
          (n) =>
            (self[n].kind === 'strike' || (self[n].kind === 'echo' && p.lastArt >= M.S1)) && n !== this.prevArt,
        )
        if (options.length) return art(this.choose(options))
      }
      if (this.next() < 0.28 * (1 - rush)) return this.holdFor(this.next() > 0.55 ? b : B.Down | b, 9 + gap())
      if (dist > 37) return this.holdFor(this.choose([B.HK, B.MK, B.MK | B.Down, B.HP]), 2, gap())
      return this.holdFor(
        this.choose([B.LP, B.MP, B.MP, B.HP, B.Down | B.LK, B.MK, B.Down | B.HK, B.HK]),
        2,
        gap(),
      )
    }
    const zone = data.range >= 70,
      arts = specialSlots.filter((n) => {
        const a = self[n]
        if (n === this.prevArt && this.next() < 0.74) return false
        if (a.kind === 'shot' || a.kind === 'trap') return !g.shots.some((o) => o.side === this.side)
        if (a.kind === 'ward') return p.id === 1 && dist > 117 && !p.prepared
        if (a.kind === 'shift' || a.kind === 'strike') return a.lunge > 16 && dist < a.reach + a.lunge + 18
        return a.kind === 'illusion' && dist > 94 && dist < 120 && !p.illusion && this.next() < 0.21
      })
    if (arts.length && this.next() < (zone ? 0.63 : 0.32)) return art(this.choose(arts))
    if (this.next() < 0.14 && dist < 135) return this.holdFor(f | B.Up, 4, 14)
    if (zone && dist < data.range - 16 && p.x > 29 * 16 && p.x < 355 * 16 && this.next() < 0.51)
      return this.holdFor(b, 8)
    if (this.next() < rush * 0.55 && dist > 78) return this.holdFor(f | B.Dash, 2, 8)
    return this.holdFor(f, Math.min(18, Math.ceil(dist / 6)), Math.floor(gap() / 4))
  }
}
