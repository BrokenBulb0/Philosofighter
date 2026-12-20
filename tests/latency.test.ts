import { it, expect } from 'vitest'
import { Relay, type Peer } from '../server/relay'
import { Link, type Socket, type Dial } from '../src/net/client'
import { predictionWindow } from '../src/net/protocol'
import { B } from '../src/core/buttons'
import { checksum } from '../src/core/engine'

// Deterministic ordered delivery with a virtual clock. The separate duplex
// suite checks WebSocket framing. These tests control transit and a missing FIN.
function delayed(half: number) {
  let tick = 0,
    issued = 0
  const now = () => 100 + (tick * 1000) / 60
  const relay = new Relay(now)
  const queue: { due: number; run: () => void }[] = []
  const cut = new Set<number>()
  const dial: Dial = () => {
    const n = issued++
    const clocks = [0, 0]
    function later(lane: number, run: () => void) {
      const lag = half + ((tick * 13 + n * 7 + lane * 3) % 3)
      clocks[lane] = Math.max(tick + lag, clocks[lane])
      queue.push({
        due: clocks[lane],
        run: () => {
          if (!cut.has(n)) run()
        },
      })
    }
    const peer: Peer = {
      bufferedAmount: 0,
      send(str) {
        later(1, () => client.onmessage?.call(client as WebSocket, { data: str } as MessageEvent))
      },
      close() {
        later(1, closed)
      },
    }
    function closed() {
      client.readyState = 3
      client.onclose?.call(client as WebSocket, {} as CloseEvent)
    }
    const client: Omit<Socket, 'readyState'> & { readyState: number } = {
      readyState: 0,
      onmessage: null,
      onclose: null,
      onerror: null,
      onopen: null,
      send(str) {
        later(0, () => relay.receive(peer, String(str)))
      },
      close() {
        client.readyState = 2
        later(0, () => {
          relay.disconnect(peer)
          closed()
        })
      },
    }
    later(0, () => {
      relay.connect(peer)
      client.readyState = 1
      client.onopen?.call(client as WebSocket, {} as Event)
    })
    return client as Socket
  }
  async function advance(n = 1) {
    for (let i = 0; i < n; i++) {
      tick++
      const due = queue.filter((p) => p.due <= tick)
      for (const entry of due) {
        queue.splice(queue.indexOf(entry), 1)
        entry.run()
      }
      if (tick % 30 === 0) relay.maintain()
      await Promise.resolve()
    }
  }
  const make = () => {
    const history = new Map<number, number>()
    const link = new Link(
      {
        preload: async () => {},
        change() {},
        start() {},
        finish() {},
        frame(g) {
          if (g.frame % 61 === 0) history.set(g.frame, checksum(g))
        },
      },
      dial,
      now,
    )
    return { link, history }
  }
  const left = make(),
    right = make()
  const a = left.link,
    b = right.link
  async function open() {
    a.open('ws://local/arena', 'create', { id: 12, palette: 2 })
    await advance(40)
    b.open('ws://local/arena', 'join', { id: 20, palette: 0 }, a.code)
    await advance(85)
    expect([a.state, b.state]).toEqual(['playing', 'playing'])
  }
  async function play(n: number) {
    for (let j = 0; j < n; j++) {
      a.tick(j % 37 === 0 ? B.MP : j % 83 === 0 ? B.Read : B.Right)
      b.tick(j % 44 === 0 ? B.HK : j % 63 === 0 ? B.Ult : j % 39 < 8 ? B.Guard : B.Left)
      await advance()
      if ((a.timeline?.depth || 0) > predictionWindow || (b.timeline?.depth || 0) > predictionWindow)
        throw Error('Window exceeded')
    }
  }
  return { a, b, advance, play, relay, open, cut, first: left.history, second: right.history }
}
it.each([1, 3, 7])(
  'reconciles an ordered connection with %i ticks of one-way lag plus variable delay',
  async (half) => {
    const h = delayed(half)
    await h.open()
    await h.play(1430)
    expect(h.a.timeline!.confirmed.frame).toBeGreaterThan(630)
    expect(h.a.timeline!.rollbacks).toBeGreaterThan(0)
    expect(h.b.timeline!.replayed).toBeGreaterThan(0)
    expect(h.a.latency).toBeGreaterThan(0)
    expect(h.first.size).toBeGreaterThan(9)
    for (const [frame, value] of h.first)
      if (frame <= h.b.timeline!.confirmed.frame) expect(h.second.get(frame), String(frame)).toBe(value)
    h.a.leave()
    h.b.leave()
    await h.advance(80)
    expect(h.relay.stats.players).toBe(0)
  },
)
it('restores authoritative play if a stale TCP connection never delivered a close handshake', async () => {
  const h = delayed(2)
  await h.open()
  await h.play(232)
  const old = h.b.timeline!.confirmed.frame
  h.cut.add(0)
  await h.play(900)
  expect(h.a.state).toBe('playing')
  expect(h.b.state).toBe('playing')
  expect(h.relay.stats).toEqual({ players: 2, rooms: 1, playing: 1 })
  expect(h.b.timeline!.confirmed.frame).toBeGreaterThan(old + 150)
  h.a.leave()
  h.b.leave()
  await h.advance(80)
})
