import { type Arcade } from './game'
import { type Key, cycle } from './model'
import { match, U, type Game } from '../core/state'
import { step, snapshot } from '../core/engine'
import { B } from '../core/buttons'
import { M, moves, duration } from '../core/moves'
import { school } from '../content/roster'
import { tactics } from '../content/tactics'
import { CombatView } from '../art/combat'
import type { Surface } from '../art/pixels'
import { gold, aqua, dark, ivory, muted } from '../art/hud'
import { text, paragraph, tiny, trim } from '../art/font'
import { binding, keycap } from './bindings'
import { visualTick } from '../art/atlas'

export const studyKeys = [B.Art, B.Right | B.Art, B.Left | B.Art, B.Down | B.Art, B.Super, B.Ult]
const inputAt = 18
/** Practice recordings use the normal resolver. A separate state and clock
 * let a player rewind through hitstop without modifying the paused match. */
export function recordArt(id: number, slot: number, rival: number, stage: number, alt = 0) {
  const kind = M.S1 + slot,
    m = moves(id)[kind]
  const projectile = m.effect === 'arms'
  const lantern = m.kind === 'reveal'
  const sidestep = m.kind === 'shift'
  const guard = m.kind === 'counter' || m.kind === 'ward' || m.kind === 'armor'
  const versus = projectile ? 1 : lantern ? 18 : rival
  const g = match({
    ids: [id, versus],
    immediate: true,
    lesson: true,
    stage,
    palette: [alt, id === versus ? (alt + 1) % 4 : 0],
  })
  const [p, q] = g.players
  const dist = projectile
    ? 80
    : lantern
      ? 112
      : guard || sidestep
        ? 29
        : m.kind === 'throw'
          ? 25
          : m.kind === 'shot'
            ? 104
            : m.kind === 'trap'
              ? m.effect === 'eye'
                ? 77
                : m.effect === 'housing'
                  ? 44
                  : m.effect === 'lattice'
                    ? 57
                    : 62
              : m.kind === 'shift'
                ? 42
                : m.effect === 'mean'
                  ? 40
                  : m.effect === 'parallax'
                    ? 38
                    : m.level === 'low'
                      ? 34
                      : Math.min(84, Math.max(29, m.reach - 4) + Math.max(0, Math.floor(m.lunge * 0.48)))
  p.x = (186 - Math.floor(dist / 2)) * U
  q.x = p.x + dist * U
  const tape: Game[] = []
  const echo = m.kind === 'echo'
  const when = echo ? 77 : projectile ? inputAt + 3 : inputAt
  const incoming = when + m.start + Math.min(3, m.active - 1) - moves(versus)[M.MP].start
  // Time a geometric projection to reach the envoy in the middle of
  // Borrowed Arms. The lantern catches an already deployed Panopticon.
  const retort = moves(1)[M.S2]
  const castAt = when + m.start + 2 - retort.start - Math.ceil(((dist - 18 - 33) * U) / retort.speed) + 1
  const frames = Math.min(252, when + duration(m) + (m.cost ? m.hits * 10 + 64 : 68))
  // Seed only the opponent's meter. Even the preceding art required for
  // Eternal Recurrence is played through a real command.
  q.logos = 50
  for (let i = 0; i < frames; i++) {
    const one =
      i === when
        ? studyKeys[slot]
        : echo && i === inputAt
          ? B.Art
          : m.effect === 'charge' && i > when && i < when + m.start - 1 + 26
            ? B.Art
            : 0
    const two =
      (guard || sidestep) && i === incoming
        ? B.MP
        : projectile && i === castAt
          ? B.Art | B.Left
          : lantern && i === 1
            ? B.Art
            : 0
    step(g, one, two)
    tape.push(snapshot(g))
  }
  return tape
}
export class Study {
  tape: Game[] = []
  index = 0
  age = 0
  slow = false
  paused = false
  loaded = false
  failed = false
  slot = 0
  view: CombatView
  readonly id: number
  constructor(
    private a: Arcade,
    slot = 0,
  ) {
    this.id = a.active.id
    this.view = new CombatView(a.bank)
    this.select(slot)
  }
  get g() {
    return this.tape[this.index]
  }
  get move() {
    return moves(this.id)[M.S1 + this.slot]
  }
  get tip() {
    const a = this.a,
      m = this.move
    if (this.slot < 4) return tactics[this.id][this.slot][a.l]
    const cost =
      m.cost +
      ' Logos  /  ' +
      m.hits +
      a.t(m.hits === 1 ? ' strike' : ' strikes', m.hits === 1 ? ' impacto' : ' impactos')
    const height =
      m.level === 'overhead'
        ? a.t('Block standing.', 'Bloquea de pie.')
        : a.t('Guard the whole sequence.', 'Cubre toda la secuencia.')
    return cost + '  /  ' + height
  }
  select(slot: number) {
    const a = this.a
    this.slot = cycle(slot, 6)
    this.index = 0
    this.age = 0
    this.paused = false
    this.loaded = false
    this.failed = false
    this.view = new CombatView(a.bank)
    const rival = a.choices[1 - a.pick]
    const stage = a.game?.config.stage ?? this.id
    const tape = (this.tape = recordArt(this.id, this.slot, rival, stage, a.palettes[a.pick]))
    const [one, two] = tape[0].config.ids
    a.sound.preload?.(one, two)
    void a.bank
      .fight(one, two, stage)
      .then(() => {
        if (this.tape === tape) this.loaded = true
      })
      .catch(() => {
        if (this.tape === tape) this.failed = true
      })
  }
  seek(frame: number) {
    const to = cycle(frame, this.tape.length)
    // Recreate visible trails and impact sparks when walking back through
    // hitstop. This path is silent and independent of the live match.
    const reset = to < this.index || to - this.index > 54
    if (reset) this.view = new CombatView(this.a.bank)
    const from = reset ? Math.max(0, to - 54) : this.index
    for (let i = from; i <= to; i++) this.view.sync(this.tape[i])
    this.index = to
  }
  tick() {
    if (!this.loaded || this.paused || (this.slow && ++this.age % 2)) return
    this.seek(this.index + 1)
    for (const e of this.g.events) {
      if (['special', 'super', 'ultimate'].includes(e.id))
        this.a.sound.cast?.(this.g.players[e.side].id, e.move - M.S1)
      if (
        [
          'heavy',
          'counter',
          'block',
          'perfect',
          'grab',
          'shot',
          'ultimate',
          'super',
          'clash',
          'throw',
          'focus',
          'armor',
        ].includes(e.id)
      )
        this.a.sound.fx(e.id)
    }
  }
  handle(key: Key) {
    if (key === 'back') {
      this.a.study = undefined
      return
    }
    if (key === 'ok' || key === 'start') this.paused = !this.paused
    if (key === 'color') this.slow = !this.slow
    if (key === 'reset') this.select(this.slot)
    if (key === 'left' || key === 'right') {
      this.select(this.slot + (key === 'left' ? -1 : 1))
      return
    }
    if (key === 'up' || key === 'down') {
      this.paused = true
      this.seek(this.index + (key === 'up' ? 1 : -1))
    }
  }
  draw(s: Surface) {
    const a = this.a,
      g = this.g,
      p = g.players[0],
      m = this.move,
      slot = this.slot,
      c = school(this.id)
    const side = a.pick && ['versus', 'tournament', 'training'].includes(a.mode) ? 1 : 0
    if (this.loaded)
      this.view.render(s, g, {
        study: true,
        lang: a.l,
        safe: a.options.safe,
        contrast: a.options.contrast,
        shake: 0,
        boxes: a.debug,
        data: false,
      })
    else {
      s.clear(dark)
      text(
        s,
        this.failed ? a.t('Load error  /  R retry', 'Error  /  R reintentar') : a.label('loading'),
        160,
        87,
        this.failed ? gold : ivory,
        'center',
      )
    }
    s.rect(0, 0, 320, 43, dark)
    s.rect(0, 0, 3, 43, c.tint)
    tiny(s, slot + 1 + '/6', 8, 7, aqua)
    text(s, trim(m.name, 207), 30, 6, gold)
    text(s, trim(binding(a, studyKeys[slot], side), 67), 312, 6, aqua, 'right')
    paragraph(s, this.tip, 9, 19, 302, ivory, 'left', true, 8)
    const total = duration(m),
      window = m.active + (m.hits - 1) * m.period
    const marks = [m.start, window, m.recovery]
    let previous = 0
    for (const [j, n] of marks.entries()) {
      const w = Math.round((n * 302) / total)
      s.rect(9 + previous, 38, w - 1, 2, ['#68537f', c.tint, '#35365f'][j])
      previous += w
    }
    if (p.act === 'attack')
      s.rect(8 + Math.min(302, Math.floor((visualTick(p) * 302) / total)), 36, 2, 6, ivory)
    s.rect(0, 152, 320, 28, dark)
    const count = m.hits > 1 ? 'x' + m.hits : ''
    const label =
      a.t('START ', 'INICIO ') +
      m.start +
      a.t('  ACTIVE ', '  ACTIVO ') +
      m.active +
      count +
      a.t('  END ', '  SALIDA ') +
      m.recovery
    tiny(s, label, 7, 156, muted)
    tiny(
      s,
      (this.slow ? '0.5X' : '1X') + '   F ' + (this.index + 1) + ' / ' + this.tape.length,
      313,
      156,
      aqua,
      'right',
    )
    s.rect(0, 164, 320, 1, '#70435d')
    tiny(s, keycap(a, 'back') + a.t('  BACK', '  VOLVER'), 7, 170, ivory)
    tiny(s, a.t('← →  ART', '← →  ARTE'), 92, 170, gold, 'center')
    tiny(s, a.t('↓ ↑  FRAME', '↓ ↑  CUADRO'), 166, 170, aqua, 'center')
    tiny(s, keycap(a, 'color') + '  0.5X', 227, 170, ivory, 'center')
    tiny(
      s,
      keycap(a, 'ok') + (this.paused ? a.t(' PLAY', ' SEGUIR') : a.t(' PAUSE', ' PAUSA')),
      313,
      170,
      gold,
      'right',
    )
    for (const [x, w, key] of [
      [0, 55, 'back'],
      [55, 36, 'left'],
      [91, 37, 'right'],
      [128, 37, 'down'],
      [165, 37, 'up'],
      [202, 50, 'color'],
      [252, 68, 'ok'],
    ] as const) {
      a.zone(x, 164, w, 16, () => a.tap(key))
    }
    a.zone(0, 0, 70, 152, () => a.tap('left'))
    a.zone(250, 0, 70, 152, () => a.tap('right'))
    a.zone(70, 0, 180, 152, () => a.tap('ok'))
  }
}
