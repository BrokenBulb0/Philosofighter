import { type Game, type Side, other } from '../core/state'
import { snapshot, step, checksum } from '../core/engine'
import { BUTTON_MASK } from '../core/buttons'
import { type Confirm, predictionWindow } from './protocol'

type Frame = { buttons: number; guess: number }
/**
 * Only the server can commit a tick. Both peers are allowed to render up to ten
 * local ticks ahead. When a guess differs, rebuild the speculative suffix from
 * the most recent confirmed state. The audio bus consumes confirmed events only.
 */
export class Timeline {
  confirmed: Game
  display: Game
  private pending: Frame[] = []
  private last = 0
  rollbacks = 0
  replayed = 0
  private queued = 0
  get depth() {
    return this.pending.length
  }
  constructor(
    state: Game,
    public side: Side,
  ) {
    this.confirmed = snapshot(state)
    this.display = snapshot(state)
    this.last = this.confirmed.players[other(side)].key
  }
  push(input: number) {
    if (this.confirmed.phase === 'end') return
    // Retain taps while the prediction budget is exhausted.
    if (this.depth >= predictionWindow) {
      this.queued |= input
      return
    }
    const buttons = (input | this.queued) & BUTTON_MASK
    this.queued = 0
    const f = { buttons, guess: this.last }
    this.pending.push(f)
    this.predict(f)
    return { frame: this.display.frame, buttons }
  }
  private predict(f: Frame) {
    if (this.side === 0) step(this.display, f.buttons, f.guess)
    else step(this.display, f.guess, f.buttons)
  }
  commit(m: Confirm) {
    if (m.frame !== this.confirmed.frame + 1) return false
    const local = this.pending.shift()
    if (!local || local.buttons !== m.inputs[this.side]) return false
    step(this.confirmed, ...m.inputs)
    if (m.check !== undefined && checksum(this.confirmed) !== m.check) return false
    this.last = m.inputs[other(this.side)]
    if (local.guess !== this.last || this.confirmed.phase === 'end') {
      if (local.guess !== this.last) this.rollbacks++
      this.display = snapshot(this.confirmed)
      if (this.confirmed.phase === 'end') this.pending.length = 0
      for (const f of this.pending) {
        f.guess = this.last
        this.predict(f)
        this.replayed++
      }
    }
    return true
  }
}
