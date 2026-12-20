import { WebSocket as WS } from 'ws'
import { Duplex } from 'node:stream'
import type { Dial, Socket } from '../src/net/client'
import { Relay } from '../server/relay'
import { attach } from '../server/socket'

/** Exercise actual RFC 6455 masks, fragmentation and close frames over a
 * duplex byte stream in environments that cannot bind a TCP listener. The
 * HTTP handshake is covered separately by network-tcp.ts. */
class Pipe extends Duplex {
  other?: Pipe
  _read() {}
  _write(chunk: Buffer, _encoding: string, done: (e?: Error) => void) {
    if (!this.other?.destroyed) this.other?.push(Buffer.from(chunk))
    done()
  }
  _final(done: () => void) {
    this.other?.push(null)
    done()
  }
  _destroy(e: Error | null, done: (e?: Error | null) => void) {
    if (this.other && !this.other.destroyed) this.other.destroy()
    done(e)
  }
}
type BareWS = WS & { _isServer: boolean; setSocket: (s: Duplex, h: Buffer, opts: object) => void }
function bare(server: boolean) {
  const C = WS as unknown as new (a: null, b: undefined, c: object) => BareWS
  const ws = new C(null, undefined, { autoPong: true, closeTimeout: 50 })
  ws._isServer = server
  return ws
}
export const flush = () => new Promise<void>((resolve) => setImmediate(resolve))
export function harness() {
  let clock = 100
  const relay = new Relay(() => clock)
  const links: WS[] = []
  const dial: Dial = () => {
    const a = new Pipe(),
      b = new Pipe()
    a.other = b
    b.other = a
    const client = bare(false),
      peer = bare(true)
    links.push(client)
    queueMicrotask(() => {
      const opts = { allowSynchronousEvents: true, maxPayload: 64 * 1024 }
      peer.setSocket(a, Buffer.alloc(0), opts)
      attach(relay, peer)
      client.setSocket(b, Buffer.alloc(0), opts)
    })
    return client as unknown as Socket
  }
  return {
    relay,
    links,
    dial,
    now: () => clock,
    skip: (ms = 17) => {
      clock += ms
      relay.maintain()
    },
  }
}
