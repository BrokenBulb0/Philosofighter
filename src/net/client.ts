import type { Game, Side } from '../core/state'
import {
  type Intent,
  type ClientMessage,
  type Choice,
  type ServerMessage,
  type Problem,
  protocol,
  codePattern,
  grace,
} from './protocol'
import { Timeline } from './timeline'
import { browserDial, directPrefix } from './direct'

export type NetState =
  | 'idle'
  | 'opening'
  | 'waiting'
  | 'casual'
  | 'loading'
  | 'playing'
  | 'error'
  | 'interrupted'
  | 'reconnecting'
  | 'finished'
export type Socket = Pick<
  WebSocket,
  'send' | 'close' | 'onmessage' | 'onopen' | 'onerror' | 'onclose' | 'readyState'
>
export type Dial = (url: string) => Socket
export interface NetHooks {
  preload: (state: Game) => Promise<void>
  start: (state: Game, side: Side) => void
  frame: (state: Game) => void
  finish: (state: Game) => void
  change: (state: NetState) => void
}
const empty: NetHooks = {
  preload: async () => {},
  start: () => {},
  frame: () => {},
  finish: () => {},
  change: () => {},
}

export class Link {
  private socket?: Socket
  private token = ''
  private action: Intent = 'create'
  private selection: Choice = { id: 0, palette: 0 }
  private nextPing = 0
  private lastMessage = 0
  private retryUntil = 0
  private lastRetry = 0
  private epoch = 0
  private active = true
  private resetting = false
  private rejected = false
  private reconnecting = false
  address = ''
  state: NetState = 'idle'
  code = ''
  seat: Side = 0
  latency = -1
  why: Problem = 'offline'
  rematches = [false, false]
  timeline?: Timeline
  get game() {
    return this.timeline?.display
  }
  get isCasual() {
    return this.action === 'casual'
  }
  get connected() {
    return this.socket?.readyState === 1
  }
  constructor(
    private hooks: NetHooks = empty,
    private dial: Dial = browserDial,
    private now = () => performance.now(),
  ) {}
  private change(state: NetState) {
    this.state = state
    this.hooks.change(state)
  }
  private send(m: ClientMessage) {
    if (this.connected) this.socket!.send(JSON.stringify(m))
  }
  open(address: string, action: Intent, choice: Choice, code = '') {
    this.leave()
    this.action = action
    this.selection = choice
    this.address = address
    this.code = code
    this.rejected = false
    this.active = true
    this.rematches = [false, false]
    if (action === 'join' && !codePattern.test(code)) {
      this.fail('invalid')
      return
    }
    this.connect()
  }
  private connect() {
    this.reconnecting = !!this.token
    this.change(this.reconnecting ? 'reconnecting' : 'opening')
    const time = this.now()
    this.lastMessage = this.lastRetry = time
    this.nextPing = time + 800
    let ws: Socket
    try {
      ws = this.socket = this.dial(this.address)
    } catch {
      this.fail('unsupported')
      return
    }
    ws.onopen = () => {
      if (ws !== this.socket) return
      this.send({
        t: 'hello',
        protocol,
        code: this.code,
        action: this.token ? 'resume' : this.action,
        choice: this.selection,
        token: this.token || undefined,
      })
    }
    ws.onmessage = (e) => {
      if (ws !== this.socket) return
      this.lastMessage = this.now()
      try {
        if (typeof e.data !== 'string' || e.data.length > 64 * 1024) throw Error()
        this.receive(JSON.parse(e.data))
      } catch {
        this.fail('invalid')
      }
    }
    ws.onerror = () => {}
    ws.onclose = () => {
      if (ws === this.socket) this.lost()
    }
  }
  private lost() {
    const ws = this.socket
    this.socket = undefined
    if (ws && ws.readyState < 2) ws.close()
    if (this.rejected) return
    if (!this.token) {
      this.fail('offline')
      return
    }
    if (!this.retryUntil) this.retryUntil = this.now() + grace - 1000
    this.change('reconnecting')
  }
  private fail(why: Problem) {
    this.rejected = true
    this.why = why
    this.token = ''
    this.retryUntil = 0
    const ws = this.socket
    this.socket = undefined
    if (ws && ws.readyState < 2) ws.close()
    this.change('error')
  }
  private receive(m: ServerMessage) {
    switch (m.t) {
      case 'seat':
        if (!codePattern.test(m.code) || (m.side !== 0 && m.side !== 1) || !m.token) {
          this.fail('invalid')
          break
        }
        this.seat = m.side
        this.code = m.code
        this.token = m.token
        this.retryUntil = 0
        this.change(m.casual ? 'casual' : 'waiting')
        this.send({ t: 'ping', sent: this.now() })
        if (!this.active) this.send({ t: 'away' })
        break
      case 'state': {
        const epoch = m.epoch
        this.epoch = epoch
        this.resetting = false
        this.rematches = [false, false]
        this.change('loading')
        this.timeline = new Timeline(m.game, this.seat)
        const ws = this.socket
        this.hooks
          .preload(m.game)
          .then(() => {
            if (this.epoch === epoch && this.socket === ws && this.state === 'loading')
              this.send({ t: 'ready', epoch })
          })
          .catch(() => {
            if (this.epoch === epoch && this.socket === ws) this.fail('assets')
          })
        break
      }
      case 'start':
        if (m.epoch !== this.epoch || !this.timeline) break
        if (this.timeline.confirmed.phase === 'end') {
          this.change('finished')
          this.hooks.finish(this.timeline.confirmed)
        } else {
          this.change('playing')
          this.hooks.start(this.timeline.display, this.seat)
        }
        break
      case 'frame': {
        const timeline = this.timeline
        if (!timeline || this.resetting || m.epoch !== this.epoch || this.state !== 'playing') return
        if (!timeline.commit(m)) {
          this.resetting = true
          this.send({ t: 'sync', epoch: this.epoch })
          return
        }
        const state = timeline.confirmed
        this.hooks.frame(state)
        if (state.phase === 'end') {
          this.change('finished')
          this.hooks.finish(state)
        }
        break
      }
      case 'again':
        this.rematches[m.side] = true
        break
      case 'pause':
        this.change('interrupted')
        break
      case 'pong':
        this.latency = Math.max(0, Math.round(this.now() - m.sent))
        break
      case 'problem':
        if (this.reconnecting && m.why === 'busy' && this.retryUntil) {
          this.lost()
          break
        }
        this.fail(m.why)
        break
      default:
        this.fail('invalid')
    }
  }
  tick(buttons = 0) {
    if (this.state === 'idle' || this.state === 'error') return
    const time = this.now()
    if (this.state === 'reconnecting' && this.retryUntil && time > this.retryUntil) {
      this.fail('expired')
      return
    }
    if (!this.socket && this.state === 'reconnecting' && time - this.lastRetry >= 800) {
      this.connect()
      return
    }
    const connecting = this.address.startsWith(directPrefix) && this.socket?.readyState === 0
    if (this.socket && time - this.lastMessage > (connecting ? 20000 : 9000)) {
      this.lost()
      return
    }
    if (this.connected && this.token && time >= this.nextPing) {
      this.nextPing = time + 2000
      this.send({ t: 'ping', sent: time })
    }
    if (this.state === 'playing' && this.active && !this.resetting) {
      const packet = this.timeline?.push(buttons)
      if (packet) this.send({ t: 'input', epoch: this.epoch, ...packet })
    }
  }
  focus(active: boolean) {
    if (this.active === active) return
    this.active = active
    if (active) this.lastMessage = this.now()
    if (this.token) this.send({ t: active ? 'back' : 'away' })
  }
  again() {
    if (this.state === 'finished' && !this.rematches[this.seat]) this.send({ t: 'again', epoch: this.epoch })
  }
  leave() {
    this.rejected = true
    if (this.connected) this.send({ t: 'leave' })
    const socket = this.socket
    this.socket = undefined
    if (socket && socket.readyState < 2) socket.close()
    this.token = this.code = ''
    this.latency = -1
    this.retryUntil = this.epoch = 0
    this.timeline = undefined
    this.resetting = false
    this.state = 'idle'
  }
}
