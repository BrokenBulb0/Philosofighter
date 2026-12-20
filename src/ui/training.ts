import { sequence, comboKeys } from '../content/combos'
import { M } from '../core/moves'
import { B } from '../core/buttons'
import { match, type Game, U, px } from '../core/state'
import { Bot } from '../core/bot'
import { trialSetup, trialInput, trials } from '../content/trials'
import type { Pair } from '../content/roster'
export const dummyModes: Pair[] = [
  ['Player 2', 'Jugador 2'],
  ['Stand', 'Inmóvil'],
  ['High guard', 'Bloqueo alto'],
  ['Low guard', 'Bloqueo bajo'],
  ['Jump', 'Saltar'],
  ['Punch', 'Golpear'],
  ['CPU', 'CPU'],
  ['Playback', 'Reproducir'],
]
export const distances: Pair[] = [
  ['Centre', 'Centro'],
  ['Close', 'Cerca'],
  ['Full screen', 'Lejos'],
  ['Corner', 'Esquina'],
]
export const meterModes: Pair[] = [
  ['Unlimited', 'Ilimitado'],
  ['Normal', 'Normal'],
  ['Empty', 'Vacío'],
]
export const maxRecording = 600
export const labItems = [
  'dummy',
  'position',
  'meter',
  'hitboxes',
  'framedata',
  'history',
  'record',
  'play',
  'drill',
  'demo',
  'restart',
  'resume',
]
export class Lab {
  dummy = 0
  position = 0
  logos = 0
  history = true
  record = false
  tape: number[] = []
  at = 0
  damage = 0
  chain = 0
  clock = 0
  drill = 0
  route: M[] = []
  demo = false
  progress = 0
  repetitions = 0
  feedback = 0
  cooldown = 0
  setDrill(g: Game, n: number, watch = false) {
    this.drill = n
    this.demo = watch
    this.record = false
    this.route = sequence(g.players[0].id, n)
    this.repetitions = 0
    if (n) {
      this.position = 1
      this.logos = 0
      this.dummy = 1
    }
    this.reset(g)
  }
  reset(g: Game) {
    this.progress = this.feedback = this.cooldown = 0
    const init = match(g.config)
    Object.assign(g, init)
    this.damage = this.chain = this.clock = this.at = 0
    g.players.forEach((p, i) => {
      p.x =
        U *
        [
          [128, 256],
          [176, 208],
          [57, 327],
          [324, 360],
        ][this.position][i]
      if (this.drill) p.x = (i ? 205 : 178) * U
      if (this.logos) p.logos = 0
    })
  }
  start(g: Game) {
    if (this.drill) this.setDrill(g, 0)
    this.tape = []
    this.record = true
    this.reset(g)
  }
  playback(g: Game) {
    if (this.drill) this.setDrill(g, 0)
    this.record = false
    this.dummy = this.tape.length ? 7 : 1
    this.reset(g)
  }
  sample(g: Game, one: number, two: number, bot: Bot): [number, number] {
    if (this.drill) {
      if (this.cooldown > 0) {
        if (--this.cooldown === 0) {
          this.demo = false
          this.reset(g)
        }
        return [0, 0]
      }
      if (this.demo) {
        // Trigger on the first frame of contact with an ordinary input.
        // No position, timer or move state is injected into the sequence.
        return [
          !this.clock || g.events.some((e) => e.side === 0 && e.amount > 0)
            ? comboKeys(this.route[this.progress])
            : 0,
          0,
        ]
      }
      return [one, 0]
    }
    if (this.record) {
      if (this.tape.length < maxRecording) {
        this.tape.push(one)
        return [0, one]
      }
      this.playback(g)
    }
    switch (this.dummy) {
      case 1:
        return [one, 0]
      case 2:
        return [one, B.Guard]
      case 3:
        return [one, B.Down | B.Guard]
      case 4:
        return [one, g.players[1].act === 'idle' ? B.Up : 0]
      case 5: {
        const [p, q] = g.players
        return [
          one,
          Math.abs(px(p.x - q.x)) > 34 ? (p.x < q.x ? B.Left : B.Right) : g.tick % 47 === 0 ? B.MP : 0,
        ]
      }
      case 6:
        return [one, bot.read(g)]
      case 7:
        return [one, this.tape.length ? this.tape[this.at++ % this.tape.length] : 0]
      default:
        return [one, two]
    }
  }
  update(g: Game) {
    for (const p of g.players) {
      if (this.logos !== 1) p.logos = this.logos ? 0 : 100
      if (g.tick - g.players[0].lastHit > 105 && g.tick - g.players[1].lastHit > 105 && !p.chain) p.hp = p.max
    }
    const target = g.players[1]
    if (target.chain > 0) {
      this.damage = target.chainDamage
      this.chain = target.chain
    }
    if (this.drill && !this.cooldown) {
      const p = g.players[0]
      const hit = g.events.some(
        (e) => e.side === 0 && e.amount > 0 && ['light', 'heavy', 'punch', 'kick'].includes(e.id),
      )
      if (hit) {
        if (p.variety.at(-1) === this.route[this.progress] && target.chain === this.progress + 1) {
          if (++this.progress === this.route.length) {
            this.feedback = 1
            this.cooldown = 86
            if (!this.demo) this.repetitions++
          }
        } else {
          this.feedback = -1
          this.cooldown = 48
        }
      } else if ((this.progress > 0 && !target.chain) || (this.demo && this.clock > 180)) {
        this.feedback = -1
        this.cooldown = 48
      }
    }
    this.clock++
  }
}
export class Challenge {
  time = 0
  complete = false
  get remaining() {
    return Math.max(0, 30 * 60 - this.time)
  }
  setup(g: Game) {
    this.complete = false
    this.time = 0
    trialSetup(g)
  }
  input(g: Game) {
    return trialInput(g)
  }
  tick(g: Game) {
    this.time++
    const [p, d] = g.players
    if (trials[p.id].clear(g, p, d)) this.complete = true
    if (d.chain === 0 && g.tick - p.lastHit > 100) d.hp = d.max
    p.logos = 100
    return this.complete || this.remaining === 0
  }
}
