import { type Side, type Game, type Duo, match } from '../core/state'
import { BUTTON_MASK } from '../core/buttons'
import { step, checksum } from '../core/engine'
import {
  type ClientMessage,
  type ServerMessage,
  type Confirm,
  type Problem,
  type Choice,
  type Hello,
  grace,
  protocol,
  predictionWindow,
  checksumPeriod,
  isChoice,
  codePattern,
} from './protocol'

export interface Peer {
  send(data: string): void
  close(code?: number): void
  readonly bufferedAmount: number
}
type Session = {
  peer: Peer
  seat?: Seat
  created: number
  received: number
  window: number
  packets: number
}
type Seat = {
  session?: Session
  room: Room
  choice: Choice
  side: Side
  token: string
  ready: boolean
  away: boolean
  stream: number[]
  rematch: boolean
  absentSince: number
}
type Room = {
  seats: Seat[]
  code: string
  casual: boolean
  game?: Game
  status: 'forming' | 'loading' | 'playing' | 'interrupted' | 'finished'
  epoch: number
  lastActivity: number
  set: number
  resets: number
}
const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n))
const token = () => Array.from(random(24), (v) => v.toString(16).padStart(2, '0')).join('')
export function roomCode() {
  return Array.from(random(6), (v) => letters[v & 31]).join('')
}

export class Relay {
  private clients = new Map<Peer, Session>()
  private rooms = new Map<string, Room>()
  get stats() {
    return {
      rooms: this.rooms.size,
      players: this.clients.size,
      playing: [...this.rooms.values()].filter((r) => r.status === 'playing').length,
    }
  }
  constructor(
    private now = Date.now,
    private capacity = 128,
    private onlyRoom?: string,
  ) {}
  connect(peer: Peer) {
    if (this.clients.size >= this.capacity) {
      peer.send(JSON.stringify({ t: 'problem', why: 'server' }))
      peer.close(1013)
      return
    }
    const t = this.now()
    this.clients.set(peer, { peer, created: t, received: t, window: t, packets: 0 })
  }
  private send(c: Session | undefined, message: ServerMessage) {
    if (!c || !this.clients.has(c.peer)) return
    if (c.peer.bufferedAmount > 128 * 1024) {
      this.drop(c, 'server')
      return
    }
    try {
      c.peer.send(JSON.stringify(message))
    } catch {
      this.disconnect(c.peer)
    }
  }
  private publish(room: Room, message: ServerMessage) {
    for (const seat of room.seats) this.send(seat.session, message)
  }
  private drop(c: Session, why: Problem) {
    if (!this.clients.has(c.peer)) return
    try {
      c.peer.send(JSON.stringify({ t: 'problem', why }))
    } catch {}
    this.disconnect(c.peer)
    c.peer.close(1008)
  }
  private end(room: Room, why: Problem) {
    this.rooms.delete(room.code)
    for (const seat of room.seats) {
      const c = seat.session
      if (!c) continue
      seat.session = undefined
      c.seat = undefined
      this.drop(c, why)
    }
  }
  disconnect(peer: Peer) {
    const c = this.clients.get(peer)
    this.clients.delete(peer)
    if (c?.seat?.session !== c || !c?.seat) return
    const seat = c.seat
    seat.session = undefined
    this.pause(seat)
  }
  private pause(seat: Seat) {
    if (!seat.absentSince) seat.absentSince = this.now()
    const room = seat.room
    if (room.game) {
      room.status = 'interrupted'
      this.publish(room, { t: 'pause' })
    }
  }
  private attach(c: Session, seat: Seat) {
    const room = seat.room
    c.seat = seat
    seat.session = c
    seat.absentSince = 0
    seat.away = false
    this.send(c, { t: 'seat', code: room.code, token: seat.token, side: seat.side, casual: room.casual })
  }
  private join(c: Session, m: Hello) {
    if (c.seat) return this.drop(c, 'invalid')
    if (m.protocol !== protocol) return this.drop(c, 'version')
    if (!isChoice(m.choice) || typeof m.code !== 'string') return this.drop(c, 'invalid')
    if (m.action === 'resume') {
      const room = this.rooms.get(m.code)
      const seat = room?.seats.find((s) => s.token === m.token)
      if (!seat || !room) return this.drop(c, 'expired')
      if (seat.session) {
        // The new stream has the private seat token, but the old TCP stream
        // may never have delivered a FIN. Only retire an inactive seat.
        const old = seat.session
        if (this.now() - old.received < 8000 && (!room.game || this.now() - room.lastActivity < 8000))
          return this.drop(c, 'busy')
        old.seat = undefined
        seat.session = undefined
        this.drop(old, 'expired')
      } else if (this.now() - seat.absentSince >= grace) return this.drop(c, 'expired')
      this.attach(c, seat)
      if (room.game) this.synchronize(room)
      return
    }
    let room: Room | undefined
    if (m.action === 'join') {
      if (!codePattern.test(m.code)) return this.drop(c, 'invalid')
      room = this.rooms.get(m.code)
      if (!room || room.casual) return this.drop(c, 'missing')
      if (room.seats.length !== 1) return this.drop(c, 'full')
      // The host may have left the tab to send the invitation. Hold the
      // match for them once the guest arrives instead of rejecting the link.
      if (!room.seats[0].session) return this.drop(c, 'busy')
    } else if (m.action === 'casual') {
      room = [...this.rooms.values()].find(
        (r) => r.casual && r.seats.length === 1 && r.seats[0].session && !r.seats[0].away,
      )
    } else if (m.action !== 'create') return this.drop(c, 'invalid')
    if (!room) {
      if (this.rooms.size >= this.capacity) return this.drop(c, 'server')
      if (this.onlyRoom && (this.rooms.size || m.action !== 'create')) return this.drop(c, 'full')
      let code = this.onlyRoom || roomCode()
      while (this.rooms.has(code)) code = roomCode()
      room = {
        seats: [],
        code,
        casual: m.action === 'casual',
        status: 'forming',
        lastActivity: this.now(),
        epoch: 0,
        set: 0,
        resets: 0,
      }
      this.rooms.set(code, room)
    }
    const seat: Seat = {
      room,
      choice: { id: m.choice.id, palette: m.choice.palette },
      side: room.seats.length as Side,
      token: token(),
      ready: false,
      away: false,
      stream: [],
      rematch: false,
      absentSince: 0,
    }
    room.seats.push(seat)
    this.attach(c, seat)
    if (room.seats.length === 2) this.begin(room)
  }
  private begin(room: Room) {
    const [p, q] = room.seats.map((s) => s.choice)
    for (const s of room.seats) {
      s.rematch = false
      if (s.away) s.absentSince = this.now()
    }
    const stage = [26, p.id, q.id][room.set++ % 3]
    room.game = match({
      ids: [p.id, q.id],
      palette: [p.palette, p.id === q.id && p.palette === q.palette ? (q.palette + 1) % 4 : q.palette],
      stage,
    })
    room.resets = 0
    this.synchronize(room)
  }
  private synchronize(room: Room) {
    if (!room.game) return
    if (room.seats.some((s) => !s.session || s.away)) {
      room.status = 'interrupted'
      this.publish(room, { t: 'pause' })
      return
    }
    for (const s of room.seats) {
      s.stream = []
      s.ready = false
    }
    room.status = 'loading'
    room.lastActivity = this.now()
    this.publish(room, { t: 'state', epoch: ++room.epoch, game: room.game })
  }
  private advance(room: Room) {
    const g = room.game!,
      [a, b] = room.seats
    if (!a.stream.length || !b.stream.length) return
    const inputs: Duo<number> = [a.stream.shift()!, b.stream.shift()!]
    step(g, ...inputs)
    room.lastActivity = this.now()
    const message: Confirm = { t: 'frame', epoch: room.epoch, frame: g.frame, inputs }
    if (g.frame % checksumPeriod === 0 || g.phase === 'end') message.check = checksum(g)
    if (g.phase === 'end') room.status = 'finished'
    this.publish(room, message)
  }

  receive(peer: Peer, raw: string) {
    const c = this.clients.get(peer)
    if (!c) return
    const now = this.now()
    if (now - c.window >= 1000) {
      c.packets = 0
      c.window = now
    }
    if (raw.length > 1024 || ++c.packets > 165) return this.drop(c, 'invalid')
    let m: ClientMessage
    try {
      m = JSON.parse(raw)
    } catch {
      return this.drop(c, 'invalid')
    }
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return this.drop(c, 'invalid')
    c.received = now
    if (m.t === 'hello') return this.join(c, m)
    const seat = c.seat
    if (!seat) return this.drop(c, 'invalid')
    const room = seat.room
    if (m.t === 'ping') {
      if (!Number.isFinite(m.sent)) return this.drop(c, 'invalid')
      return this.send(c, { t: 'pong', sent: m.sent })
    }
    if (m.t === 'leave') return this.end(room, 'departed')
    if (m.t === 'away') {
      seat.away = true
      return this.pause(seat)
    }
    if (m.t === 'back') {
      if (!seat.away) return
      seat.away = false
      seat.absentSince = 0
      this.synchronize(room)
      return
    }
    if (!('epoch' in m) || m.epoch !== room.epoch || !room.game) return
    if (m.t === 'sync') {
      if (++room.resets > 4) return this.end(room, 'sync')
      return this.synchronize(room)
    }
    if (m.t === 'ready' && room.status === 'loading') {
      seat.ready = true
      if (room.seats.every((s) => s.ready)) {
        room.status = room.game.phase === 'end' ? 'finished' : 'playing'
        room.lastActivity = now
        this.publish(room, { t: 'start', epoch: room.epoch })
        for (const s of room.seats) if (s.rematch) this.publish(room, { t: 'again', side: s.side })
      }
      return
    }
    if (m.t === 'again' && room.status === 'finished') {
      seat.rematch = true
      this.publish(room, { t: 'again', side: seat.side })
      if (room.seats.every((s) => s.rematch)) this.begin(room)
      return
    }
    if (m.t === 'input' && room.status === 'playing') {
      if (
        !Number.isInteger(m.buttons) ||
        m.buttons < 0 ||
        m.buttons > BUTTON_MASK ||
        seat.stream.length >= predictionWindow ||
        m.frame !== room.game.frame + seat.stream.length + 1
      )
        return this.drop(c, 'invalid')
      seat.stream.push(m.buttons)
      this.advance(room)
    }
  }
  maintain() {
    const now = this.now()
    for (const c of this.clients.values()) {
      if (!c.seat && now - c.created > 10_000) this.drop(c, 'expired')
      if (c.seat && now - c.received > 20_000 && !c.seat.away) {
        this.disconnect(c.peer)
        c.peer.close(1001)
      }
    }
    for (const room of this.rooms.values()) {
      const idle = now - room.lastActivity
      if (
        room.seats.some(
          (s) => ((s.away && room.status !== 'forming') || !s.session) && now - s.absentSince >= grace,
        ) ||
        (room.status === 'forming' && idle > 300_000) ||
        (room.status === 'loading' && idle > 50_000) ||
        (room.status === 'playing' && idle > grace) ||
        (room.status === 'finished' && idle > 90_000)
      )
        this.end(room, 'expired')
    }
  }
}
