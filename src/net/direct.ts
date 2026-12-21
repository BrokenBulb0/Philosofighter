import { type Channel, type Station, type StationFactory, browserStation } from './peerjs'
import { type Peer, Relay, roomCode } from './relay'
import type { Socket } from './client'
import { type Problem, codePattern, protocol } from './protocol'

export const directPrefix = 'pf-duel:'
const channelName = 'philosofighter-1v1'
const destination = (code: string) => 'philosofighter-' + protocol + '-' + code.toLowerCase()
export function directAddress(host: boolean, code = roomCode()) {
  if (!codePattern.test(code)) throw Error('Invalid room code')
  return directPrefix + (host ? 'create:' : 'join:') + code
}
export function browserDial(url: string): Socket {
  if (!url.startsWith(directPrefix)) return new WebSocket(url)
  if (typeof RTCPeerConnection === 'undefined') throw Error('WebRTC unavailable')
  return new DirectSocket(url)
}

// One browser runs the regular room authority and one connects via a data
// channel. Both always use Link and Timeline, with the same input rules and
// ten-frame prediction budget as on the dedicated WebSocket server.
export class DirectSocket implements Socket {
  readyState = 0
  onmessage: Socket['onmessage'] = null
  onclose: Socket['onclose'] = null
  onerror: Socket['onerror'] = null
  onopen: Socket['onopen'] = null
  private station?: Station
  private readonly host: boolean
  private readonly code: string
  private local?: Peer
  private relay?: Relay
  private remote?: Channel
  private peerLink?: Peer
  private maintenance?: ReturnType<typeof setInterval>
  private inviting?: ReturnType<typeof setTimeout>
  private retry?: ReturnType<typeof setTimeout>
  private lastPing = ''
  constructor(address: string, factory: StationFactory = browserStation) {
    const [prefix, role, code] = address.split(':')
    if (prefix + ':' !== directPrefix || !codePattern.test(code) || !['create', 'join'].includes(role))
      throw Error('Invalid invitation')
    this.host = role === 'create'
    this.code = code
    const id = this.host ? destination(code) : 'pf-guest-' + roomCode() + roomCode()
    this.inviting = setTimeout(() => this.failure(this.host ? 'signal' : 'direct'), 18000)
    void factory(id)
      .then((peer) => {
        if (this.readyState >= 2) {
          peer.destroy()
          return
        }
        this.station = peer
        peer.on('open', () => {
          clearTimeout(this.retry)
          if (this.readyState !== 0) return
          if (this.host) this.startRoom()
          else {
            try {
              this.join(
                peer.connect(destination(this.code), {
                  label: channelName,
                  serialization: 'raw',
                  reliable: true,
                }),
              )
            } catch {
              this.failure('direct')
            }
          }
        })
        peer.on('connection', (stream) => {
          if (!this.host || this.readyState !== 1 || stream.label !== channelName) {
            stream.close()
            return
          }
          this.accept(stream)
        })
        peer.on('close', () => {
          if (this.readyState < 2) this.failure('signal')
        })
        peer.on('disconnected', () => this.reconnectSignal())
        peer.on('error', (error) => {
          if (this.readyState >= 2) return
          if (error.type === 'peer-unavailable' && !this.host) {
            this.failure('missing')
            return
          }
          if (error.type === 'unavailable-id') {
            this.failure('busy')
            return
          }
          if (this.readyState === 1 && this.remote?.open) return
          if (this.host && this.readyState === 1 && error.type === 'webrtc') return
          if (this.readyState === 1 && peer.disconnected) this.reconnectSignal()
          else this.failure(error.type === 'webrtc' ? 'direct' : 'signal')
        })
      })
      .catch(() => this.failure('signal'))
  }
  private reconnectSignal() {
    if (this.readyState >= 2) return
    clearTimeout(this.retry)
    this.retry = setTimeout(() => {
      if (this.readyState >= 2 || !this.station?.disconnected) return
      try {
        this.station.reconnect()
      } catch {
        if (!this.remote?.open) this.failure('signal')
        else this.reconnectSignal()
      }
    }, 900)
  }
  private open() {
    if (this.readyState !== 0) return
    clearTimeout(this.inviting)
    this.readyState = 1
    this.onopen?.call(this as unknown as WebSocket, new Event('open'))
  }
  private deliver(data: string) {
    if (this.readyState >= 2) return
    this.onmessage?.call(this as unknown as WebSocket, { data } as MessageEvent)
  }
  private failure(why: Problem) {
    if (this.readyState >= 2) return
    this.deliver(JSON.stringify({ t: 'problem', why }))
    this.close()
  }
  private startRoom() {
    const relay = (this.relay = new Relay(Date.now, 5, this.code))
    this.local = {
      get bufferedAmount() {
        return 0
      },
      send: (data) => {
        if (data.startsWith('{"t":"pong"') && this.remote?.open) {
          // Measure a round trip to the other device, not the in-tab referee.
          this.lastPing = String(JSON.parse(data).sent)
          this.remote.send('?' + this.lastPing)
        } else queueMicrotask(() => this.deliver(data))
      },
      close: () => queueMicrotask(() => this.close()),
    }
    relay.connect(this.local)
    this.maintenance = setInterval(() => relay.maintain(), 1000)
    this.open()
  }
  private accept(stream: Channel) {
    const relay = this.relay!
    const endpoint: Peer = {
      get bufferedAmount() {
        return stream.dataChannel?.bufferedAmount ?? 0
      },
      send: (data) => {
        if (!stream.open) return
        if (data.startsWith('{"t":"seat"')) {
          this.remote = stream
          this.peerLink = endpoint
        }
        stream.send(data)
      },
      close: () => stream.close(),
    }
    const away = () => {
      if (this.peerLink === endpoint) {
        this.remote = undefined
        this.peerLink = undefined
      }
      relay.disconnect(endpoint)
    }
    stream.on('open', () => {
      if (this.readyState !== 1) return stream.close()
      relay.connect(endpoint)
    })
    stream.on('data', (data) => {
      if (typeof data !== 'string' || data.length > 1024) {
        stream.close()
        return
      }
      if (data.startsWith('!')) {
        if (this.remote === stream && this.lastPing && data.slice(1) === this.lastPing) {
          this.deliver(JSON.stringify({ t: 'pong', sent: Number(this.lastPing) }))
          this.lastPing = ''
        }
        return
      }
      relay.receive(endpoint, data)
    })
    stream.on('close', away)
    stream.on('error', () => {
      away()
      stream.close()
    })
  }
  private join(stream: Channel) {
    this.remote = stream
    stream.on('open', () => this.open())
    stream.on('data', (data) => {
      if (typeof data !== 'string' || data.length > 65536) return this.failure('invalid')
      if (data[0] === '?' && data.length <= 36) {
        if (stream.open) stream.send('!' + data.slice(1))
      } else this.deliver(data)
    })
    stream.on('close', () => this.close())
    stream.on('error', () => (this.readyState === 0 ? this.failure('direct') : this.close()))
  }
  send(data: string | Blob | ArrayBufferLike | ArrayBufferView) {
    if (typeof data !== 'string' || this.readyState !== 1) return
    if (this.host && this.local) this.relay!.receive(this.local, data)
    else if (this.remote?.open) {
      try {
        this.remote.send(data)
      } catch {
        this.close()
      }
    }
  }
  close() {
    if (this.readyState >= 2) return
    this.readyState = 3
    clearInterval(this.maintenance)
    clearTimeout(this.inviting)
    clearTimeout(this.retry)
    if (this.local) this.relay?.disconnect(this.local)
    this.station?.destroy()
    this.onclose?.call(this as unknown as WebSocket, new Event('close') as CloseEvent)
  }
}
