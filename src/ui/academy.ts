import { B } from '../core/buttons'
import { M } from '../core/moves'
import { match, U, type Game } from '../core/state'
import { lessons, timing, sparring, firstLesson } from '../content/lessons'
import type { Arcade } from './game'

export function classroom(a: Arcade, n = firstLesson(a.save.lessons)) {
  a.mode = 'academy'
  a.pick = 0
  a.choices = [0, 10]
  a.palettes = [0, 0]
  a.stage = 0
  a.boxes = a.data = false
  a.sound.atmosphere()
  a.sound.theme('select')
  a.go('classroom', n)
}
export class Academy {
  lesson = 0
  progress = 0
  done = 0
  feedback = 0
  attempts = 0
  remaining = 0
  pending = 0
  received = 0
  get data() {
    return lessons[this.lesson]
  }
  get window() {
    return timing[this.data.goal]
  }
  get slow() {
    return !!this.window && this.attempts > 0 && !this.done && !this.feedback
  }
  reset(g: Game, fresh = true) {
    Object.assign(g, match(g.config))
    const [p, q] = g.players
    if (fresh) this.attempts = 0
    const x = 192 - Math.floor(this.data.distance / 2)
    p.x = x * U
    q.x = (x + this.data.distance) * U
    p.logos = this.data.meter || 0
    q.logos = 0
    this.done = this.progress = this.feedback = this.remaining = this.pending = this.received = 0
  }
  input(g: Game, key: number): [number, number] | null {
    if (this.feedback && !--this.feedback) this.reset(g, false)
    if (this.done || this.feedback) return [0, 0]
    if (this.slow && g.tick >= 30) {
      // Sample brief taps throughout the slow-motion retry, without changing
      // the combat clock or the length of any collision window.
      this.pending |= key
      if (this.remaining > 0) {
        this.remaining--
        return null
      }
      this.remaining = this.attempts > 1 ? 2 : 1
      key = this.pending
      this.pending = 0
    }
    const flags = key & ~g.players[0].key
    if (flags & (B.Grab | B.Read | B.Guard | B.HP)) this.received = g.tick + 1
    return [key, sparring(this.data.goal, g.tick)]
  }
  private success(g: Game) {
    const [p, q] = g.players
    const events = g.events.filter((e) => e.side === 0)
    const hit = events.some((e) => e.amount > 0 && ['light', 'punch', 'kick', 'heavy', 'throw'].includes(e.id))
    const event = (name: string) => events.some((e) => e.id === name)
    switch (this.data.goal) {
      case 'jab':
        this.progress = Number(q.x - p.x <= 39 * U)
        return hit && p.move === M.LP
      case 'dash':
        return event('dash') && p.act === 'dash'
      case 'leap':
        return p.y > 0 && p.x >= 180 * U
      case 'sweep':
        return hit && p.move === M.CHK
      case 'stand':
      case 'duck':
        return event('block') || event('perfect')
      case 'read':
        return event('counter') && p.lastArt === M.LP && p.previous === M.Riposte
      case 'launch':
        return hit && p.move === M.CHP && q.y > 0
      case 'throw':
        return event('throw')
      case 'tech':
        return g.events.some((e) => e.id === 'tech')
      case 'combo':
        if (hit) {
          if (p.move === this.progress && q.chain === this.progress + 1) this.progress++
          else this.progress = -1
        }
        return this.progress === 3
      case 'art':
        return hit && p.move === M.S2
      case 'boost':
        return hit && p.move === M.S3 && p.ex
      case 'super':
        return hit && p.move === M.Super
      case 'ult':
        return hit && p.move === M.Ult
      case 'perfect':
        return event('perfect')
    }
  }
  tick(a: Arcade, g: Game) {
    if (this.done) {
      if (--this.done === 0) {
        if (this.lesson + 1 < lessons.length) {
          this.lesson++
          this.reset(g)
        } else {
          a.sound.theme('victory')
          a.sound.atmosphere()
          a.go('graduation')
        }
      }
      return
    }
    if (this.feedback) return
    if (this.success(g)) {
      a.save.lessons |= 1 << this.lesson
      a.store()
      a.sound.fx('focus')
      this.done = this.data.goal === 'ult' ? 142 : this.data.goal === 'super' ? 93 : 58
      return
    }
    const [p, q] = g.players,
      goal = this.data.goal
    const missed = this.window && g.tick > this.window[1] + 26
    const spent = this.data.meter && p.logos < this.data.meter && p.act !== 'attack'
    const failedChain = goal === 'combo' && (this.progress < 0 || (this.progress > 0 && !q.chain))
    const wrongHit = q.hp < q.max && goal !== 'combo'
    if (
      missed ||
      spent ||
      failedChain ||
      wrongHit ||
      p.hp < p.max ||
      (g.frame >= 540 && goal !== 'jab') ||
      g.frame >= 960
    ) {
      this.feedback = 50
      this.attempts++
      a.sound.fx('cancel')
    }
  }
}
