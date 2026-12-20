import { Bot } from '../core/bot'
import { step } from '../core/engine'
import { match, type Game } from '../core/state'
import { CombatView } from '../art/combat'
import { dark, gold, ivory } from '../art/hud'
import { tiny } from '../art/font'
import type { Surface } from '../art/pixels'
import type { Arcade } from './game'

const pairs = [
  [0, 11, 11],
  [1, 10, 10],
  [3, 7, 7],
  [17, 16, 17],
  [14, 15, 15],
] as const
export const exhibitionWait = 24 * 60
/** A silent, explicitly labelled CPU exhibition. Never creates a room,
 * uses the active set, saves a result or changes the player's selections. */
export class Exhibition {
  private cursor = 0
  private view?: CombatView
  private state?: Game
  private bots?: [Bot, Bot]
  private ticket = 0
  private idle = 0
  private ready = false
  get active() {
    return !!this.state
  }
  cancel() {
    this.ticket++
    this.ready = false
    this.idle = 0
    this.state = undefined
    this.view = undefined
    this.bots = undefined
  }
  tick(a: Arcade) {
    if (a.options.safe || a.online.invitation) return
    if (this.state && this.bots) {
      const g = this.state
      step(g, this.bots[0].read(g), this.bots[1].read(g))
      this.view!.sync(g)
      if (g.phase === 'end' || g.frame > 60 * 30) {
        this.cancel()
        a.age = 0
      }
      return
    }
    this.idle++
    const [p, q, stage] = pairs[this.cursor % pairs.length]
    if (this.idle === exhibitionWait - 180) {
      const ticket = ++this.ticket
      // Keep the title actors resident even between successive exhibitions.
      void Promise.all([a.bank.sprite(0), a.bank.sprite(11), a.bank.fight(p, q, stage)])
        .then(() => {
          if (this.ticket === ticket) this.ready = true
        })
        .catch(() => {
          if (this.ticket === ticket) this.cancel()
        })
    }
    if (this.idle >= exhibitionWait && this.ready) {
      this.cursor++
      this.view = new CombatView(a.bank)
      this.state = match({ ids: [p, q], stage, goal: 1, seconds: 25, immediate: true })
      this.bots = [new Bot(0, 4, 1279 * this.cursor), new Bot(1, 4, 8513 * this.cursor)]
    }
  }
  render(s: Surface, a: Arcade) {
    if (!this.state || !this.view) return false
    const g = this.state
    this.view.render(s, g, {
      lang: a.l,
      shake: 0,
      safe: true,
      boxes: false,
      data: false,
      contrast: a.options.contrast,
    })
    s.rect(111, 158, 98, 20, dark)
    tiny(s, 'CPU   VS   CPU', 160, 161, ivory, 'center')
    tiny(s, a.t('PRESS START', 'PULSA START'), 160, 170, gold, 'center')
    if (g.frame < 16) s.veil(dark, Math.round((190 * (16 - g.frame)) / 16))
    a.zone(0, 0, 320, 180, () => a.tap('ok'))
    return true
  }
}
