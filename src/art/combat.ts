import { spark } from './impact'
import { B } from '../core/buttons'
import { callout } from './callout'
import { signature } from './motifs'
import { shotArt, finale, procession } from './techniques'
import { Surface, ink } from './pixels'
import {
  type Game,
  type Unit,
  type Box,
  type Fx,
  px,
  hitbox,
  push,
  hurt,
  shotbox,
  technique,
  GROUND,
  isActive,
} from '../core/state'
import { M, advantage } from '../core/moves'
import { camera } from '../core/engine'
import { Bank } from './bank'
import { animation, visualTick } from './atlas'
import { school } from '../content/roster'
import { background, ring, star } from './arena'
import { hud, gold, ivory, aqua, red, dark, banner } from './hud'
import { tiny, trim, width } from './font'
export interface View {
  study?: boolean
  lang: number
  shake: number
  safe: boolean
  boxes: boolean
  data: boolean
  contrast?: boolean
}
export const defaults: View = { lang: 0, shake: 2, safe: false, boxes: false, data: false }
export class CombatView {
  trail = [0, 0]
  shake = 0
  costs = [
    { until: -1, cost: 0 },
    { until: -1, cost: 0 },
  ]
  events: Fx[] = []
  private last = -1
  private round = 0
  constructor(public bank: Bank) {}
  sync(g: Game) {
    if (this.last === g.frame && this.round === g.round) return
    if (this.last > g.frame || this.round !== g.round) {
      this.trail = g.players.map((p) => p.hp)
      this.round = g.round
      this.events.length = 0
      this.shake = 0
      for (const hint of this.costs) hint.until = -1
    }
    this.last = g.frame
    if (this.shake > 0) this.shake--
    while (this.events.length && g.frame - this.events[0].frame > 54) this.events.shift()
    for (const e of g.events) {
      this.events.push(e)
      if (['heavy', 'counter', 'throw', 'ultimate', 'ko', 'phase'].includes(e.id)) this.shake = 8
      if (['kick', 'punch', 'light', 'block', 'perfect'].includes(e.id)) this.shake = 4
    }
    for (const p of g.players) {
      const cost = p.edge & B.Ult ? 100 : p.edge & B.Super ? 50 : p.edge & B.Art && p.key & B.Ex ? 25 : 0
      if (
        cost > p.logos &&
        !(p.act === 'attack' && (p.move === M.Super || p.move === M.Ult || p.ex)) &&
        g.phase === 'fight'
      ) {
        const hint = this.costs[p.side]
        hint.cost = cost
        hint.until = g.frame + 48
      }
      this.trail[p.side] = Math.max(p.hp, this.trail[p.side] - (g.stop ? 0 : 6))
    }
  }
  render(s: Surface, g: Game, opts: View = defaults) {
    const { safe, lang } = opts
    this.sync(g)
    const cam = camera(g),
      dx = safe ? 0 : Math.round((Math.sin(g.frame * 2.1) * this.shake * opts.shake) / 5)
    const time = g.frame,
      assets = this.bank
    background(s, assets, g.config.stage, time, cam, dx, safe, g.players[1].phase)
    if (opts.contrast) s.veil('#08061e', 104)
    const ultimate = g.players.find((p) => p.act === 'attack' && p.move === M.Ult)
    if (ultimate) cinematic(s, g, ultimate, cam, safe)
    else if (g.freeze) s.veil(dark, 139)
    for (const p of g.players) {
      const x = px(p.x) - cam + dx
      s.ellipse(x, GROUND - 1, 21 - (px(p.y) >> 3), 3, '#190f2e')
      s.ellipse(x, GROUND - 2, 14 - (px(p.y) >> 3), 2, '#0a091a')
    }
    const draw = (p: Unit) => {
      const x = px(p.x) - cam + dx,
        y = GROUND - px(p.y)
      const { pose, frame } = animation(p, g.freeze)
      const flip = p.face < 0,
        color = school(p.id).tint
      const alt = g.config.palette[p.side]
      const hit = p.act === 'hit' && g.stop > 0,
        def =
          p.act === 'attack' && isActive(p, visualTick(p)) && ['counter', 'ward'].includes(technique(p).kind)
      if (
        p.illusion ||
        p.act === 'dash' ||
        (p.act === 'attack' && ['shift', 'rush'].includes(technique(p).pose))
      ) {
        const off = p.illusion ? 37 : 9
        for (let j = 2; j > 0; j--)
          assets.draw(s, p.id, pose, frame, x - p.face * j * off, y, flip, alt, ink(color), j === 1 ? 105 : 54)
      }
      if (def && p.move === M.Read) {
        const fx = x + p.face * 13
        s.ellipse(fx, y - 32, 11, 32, color, false)
        ring(s, fx, y - 32, 21, 4, time * 0.09, color)
      }
      if (opts.contrast) {
        const edge = ink(p.side === 0 ? aqua : '#ff895e')
        for (const [dx, dy] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ])
          assets.draw(s, p.id, pose, frame, x + dx, y + dy, flip, 0, edge)
      }
      if (p.act === 'attack' && p.ex)
        assets.draw(s, p.id, pose, frame, x - 2 * p.face, y - 1, flip, 0, ink(color))
      const atop = p.id === 3 && p.move === M.S1
      if (!atop) signature(s, g, p, x, y, assets, safe)
      assets.draw(
        s,
        p.id,
        pose,
        frame,
        x,
        y,
        flip,
        alt,
        hit && g.stop >= 7 && this.events.some((e) => e.side !== p.side && time - e.frame < 2) && !safe
          ? ink('#ffe9bb')
          : 0,
      )
      if (atop) signature(s, g, p, x, y, assets, safe)
      if (p.act === 'attack' && isActive(p, visualTick(p))) {
        const m = technique(p)
        if (p.move === M.Ult || p.move === M.Riposte) {
          const range = m.reach,
            center = y - 31
          for (let j = 0; j < 4; j++) {
            const cx = x + p.face * (21 + Math.round(((range - 21) * j) / 3))
            const cy = center + Math.sin(j + time * 0.23) * 13
            s.line(x + p.face * 16, center, cx, cy, color)
            star(s, cx, cy, j + 2, j % 2 ? color : ivory)
          }
        }
      }
    }
    const [a, b] = g.players
    if (a.act === 'attack') {
      draw(b)
      draw(a)
    } else {
      draw(a)
      draw(b)
    }
    for (const o of g.shots) {
      const x = px(o.x) - cam + dx,
        y = GROUND - px(o.y),
        r = px(o.r)
      shotArt(s, g, o, x, y, r, assets)
    }
    for (const e of this.events) this.effect(s, e, time, cam - dx, lang, safe)
    if (opts.boxes) {
      const box = (b: Box, c: string) =>
        s.frame(px(b.x) - cam + dx, GROUND - px(b.y + b.h), px(b.w), px(b.h), c)
      for (const p of g.players) {
        box(push(p), gold)
        box(hurt(p), p.inv ? '#bbbbff' : '#5ffca2')
        const h = hitbox(p, visualTick(p))
        if (h) box(h, red)
      }
      for (const o of g.shots) box(shotbox(o), red)
    }
    if (opts.study) return
    hud(s, assets, g, lang, this.trail, this.costs)
    if (g.phase === 'intro' || g.phase === 'ko') callout(s, g, lang, safe)
    else if (g.freeze && ultimate) {
      banner(s, technique(ultimate).name, 45, 1, school(ultimate.id).tint)
    }
    if (opts.data) {
      const p = g.players[0],
        m = technique(p)
      s.rect(44, 30, 232, 17, dark)
      const contact = m.kind === 'strike' && p.move !== M.Toss
      const result = contact
        ? '  HIT ' + (m.launch ? 'KD' : advantage(m)) + '  BLK ' + advantage(m, true)
        : '  ' + m.kind
      tiny(
        s,
        trim(m.name, 78, true) + '  ' + m.start + ' / ' + m.active + ' / ' + m.recovery + result,
        160,
        32,
        ivory,
        'center',
      )
      tiny(
        s,
        p.act +
          ' ' +
          p.t +
          '  ' +
          animation(p, g.freeze).pose +
          ' #' +
          animation(p, g.freeze).frame +
          '   DMG ' +
          b.chainDamage +
          '  MAX ' +
          a.maxChain +
          '  T ' +
          g.tick,
        160,
        40,
        aqua,
        'center',
      )
    }
  }
  effect(s: Surface, e: Fx, t: number, cam: number, lang: number, safe = false) {
    const age = t - e.frame,
      x = e.x - cam,
      y = GROUND - e.y
    if (age < 0) return
    const labels: Record<string, string> = {
      counter: lang ? 'CONTRADICCIÓN' : 'CONTRADICTION',
      perfect: lang ? 'JUSTO' : 'PERFECT',
      tech: lang ? 'ESCAPE' : 'TECH',
      punish: lang ? 'CASTIGO' : 'COUNTER',
      reversal: lang ? 'RÉPLICA' : 'REVERSAL',
      cross: lang ? 'CRUCE' : 'CROSS UP',
      pattern: lang ? 'PATRÓN' : 'PATTERN',
      armor: lang ? 'TENAZ' : 'BRACED',
    }
    if (labels[e.id] && age < 42) {
      const label = labels[e.id],
        l = e.side ? 309 - width(label, true) : 11
      s.rect(l - 2, 34, width(label, true) + 4, 9, dark)
      tiny(s, label, l, 36, age < 8 ? ivory : gold)
    }
    if (age > 14) return
    if (['jump', 'dash', 'land', 'fall'].includes(e.id)) {
      for (let j = 0; j < 9; j++)
        s.rect(
          x + (j - 4) * (2 + age * 0.43),
          GROUND - 2 - Math.sin((Math.PI * age) / 15) * (1 + (j % 4)) * 1.4,
          Math.ceil((15 - age) / 5),
          2,
          '#ad88a3',
        )
    }
    spark(s, e, x, y, age, safe)
  }
}
function cinematic(s: Surface, g: Game, p: Unit, cam: number, safe: boolean) {
  const t = g.frame,
    x = px(p.x) - cam,
    c = school(p.id).tint
  s.veil('#09051c', 172)
  if (p.id === 0) {
    s.ellipse(x, 85, 76, 76, '#573256', false)
    for (let j = 0; j < 12; j++)
      ring(s, x + Math.cos(j * 0.524) * 70, 85 + Math.sin(j * 0.524) * 70, 5, 3, t / 26, c)
    if (g.freeze) {
      const stem = x + 6 * p.face
      for (let j = 0; j < 9; j++)
        s.diamond(stem + Math.cos(t / 8 + j) * 21, 106 - ((t + 3 * j) % 36), 1, '#b5df8d')
    }
  } else if (p.id === 1) {
    for (let j = 0; j < 9; j++)
      ring(s, 160, 86, 7 + j * 11, 3 + (j % 4), t * 0.018 + j * 0.09, j % 2 ? c : '#6a68ad')
  } else if (p.id === 10) {
    procession(s, t, p.face, g.freeze * 1.6)
  } else if (p.id === 11) {
    for (let j = 0; j < 6; j++) {
      let u = j * 62
      for (let k = 0; k < 10; k++) {
        const v = u + Math.sin(k * 15 + j + (safe ? 0 : Math.floor(t / 5))) * 19
        s.line(u, k * 14, v, k * 14 + 14, k % 2 ? c : ivory)
        u = v
      }
    }
  } else finale(s, g, p, cam, safe)
}
