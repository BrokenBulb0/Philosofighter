import { it, expect, describe } from 'vitest'
import { Link } from '../src/net/client'
import { Timeline } from '../src/net/timeline'
import { match, type Duo } from '../src/core/state'
import { step, checksum } from '../src/core/engine'
import { B } from '../src/core/buttons'
import { type Confirm, predictionWindow, checkedEndpoint } from '../src/net/protocol'
import { harness, flush } from './network-harness'

const addr = 'ws://localhost:8787/arena'
const any = { id: 11, palette: 2 }
const buttons = (n: number) => (n % 41 === 0 ? B.HP : B.Right)
async function pair(casual = false) {
  const h = harness()
  const one = new Link(undefined, h.dial, h.now),
    two = new Link(undefined, h.dial, h.now)
  one.open(addr, casual ? 'casual' : 'create', any)
  await flush()
  expect(one.state).toBe(casual ? 'casual' : 'waiting')
  two.open(addr, casual ? 'casual' : 'join', any, casual ? '' : one.code)
  await flush()
  await flush()
  expect(one.seat).toBe(0)
  expect(two.seat).toBe(1)
  expect(one.state).toBe('playing')
  expect(two.state).toBe('playing')
  expect(one.game!.config.palette).toEqual([2, 3])
  async function run(n: number) {
    for (let i = 0; i < n; i++) {
      h.skip()
      one.tick(buttons(i))
      two.tick()
      await flush()
      if (one.state === 'finished') break
    }
  }
  return { h, one, two, run }
}
describe('WebSocket room and rollback', () => {
  it('replays late remote input deterministically with variable delays and simultaneous moves', () => {
    const g = match({ ids: [17, 23], immediate: true })
    const a = new Timeline(g, 0),
      b = new Timeline(g, 1)
    const q: Confirm[] = []
    function commit() {
      const packet = q.shift()!
      if (!a.commit(packet) || !b.commit(packet)) throw Error('Divergence on ' + packet.frame)
    }
    for (let f = 1; f <= 1200 && g.phase !== 'end'; f++) {
      const inputs: Duo<number> = [
        buttons(f),
        f % 54 === 0 ? B.MK : f % 21 === 0 ? B.Down | B.HP : f % 51 < 8 ? B.Guard : B.Left,
      ]
      if (!a.push(inputs[0]) || !b.push(inputs[1])) throw Error('prediction window')
      step(g, ...inputs)
      q.push({ t: 'frame', epoch: 1, frame: f, inputs, check: f % 37 === 0 ? checksum(g) : undefined })
      const lag = 1 + ((f * 317) % 9)
      while (q.length > lag) commit()
    }
    while (q.length) commit()
    expect(a.display).toEqual(g)
    expect(b.display).toEqual(g)
    expect(a.rollbacks).toBeGreaterThan(10)
    expect(b.replayed).toBeGreaterThan(5)
    expect(a.depth).toBe(0)
  })
  it('caps speculation and requests recovery after a checksum disagreement', () => {
    const t = new Timeline(match(), 0)
    for (let n = 0; n < predictionWindow; n++) expect(t.push(0)).toBeDefined()
    expect(t.push(B.LP)).toBeUndefined()
    expect(t.commit({ t: 'frame', epoch: 1, inputs: [0, 0], frame: 1, check: 0 })).toBe(false)
  })
  it('plays a private set through real frames, then requires consent from both seats to rematch', async () => {
    const { h, one, two, run } = await pair()
    await run(4000)
    expect(one.state).toBe('finished')
    expect(one.game).toEqual(two.game)
    expect(one.game!.result).toBe(0)
    expect(two.timeline!.rollbacks).toBeGreaterThan(0)
    expect(one.latency).toBeGreaterThanOrEqual(0)
    one.again()
    await flush()
    expect(two.rematches).toEqual([true, false])
    expect(two.state).toBe('finished')
    two.again()
    await flush()
    await flush()
    expect(two.state).toBe('playing')
    expect(two.game!.frame).toBe(0)
    expect(one.game!.config.stage).toBe(11)
    one.leave()
    await flush()
    expect(two.state).toBe('error')
    expect(h.relay.stats).toEqual({ rooms: 0, players: 0, playing: 0 })
  }, 15000)
  it('restores both peers to the last verified frame after a disconnected stream and focus loss', async () => {
    const { h, one, two, run } = await pair(true)
    await run(246)
    const f = one.timeline!.confirmed.frame
    h.links[1].terminate()
    await flush()
    await flush()
    expect(one.state).toBe('interrupted')
    expect(two.state).toBe('reconnecting')
    h.skip(1100)
    two.tick()
    await flush()
    await flush()
    expect(two.state).toBe('playing')
    expect(two.game!.frame).toBe(f)
    expect(two.game).toEqual(one.game)
    await run(10)
    one.focus(false)
    await flush()
    expect(two.state).toBe('interrupted')
    one.focus(true)
    await flush()
    await flush()
    expect(one.state).toBe('playing')
    expect(one.game).toEqual(two.game)
    one.leave()
    two.leave()
  })
  it('holds private invitations while the host is in another tab and starts on return', async () => {
    const h = harness(),
      one = new Link(undefined, h.dial, h.now),
      two = new Link(undefined, h.dial, h.now)
    one.open(addr, 'create', any)
    await flush()
    one.focus(false)
    await flush()
    h.skip(42_000)
    two.open(addr, 'join', any, one.code)
    await flush()
    await flush()
    expect(two.state).toBe('interrupted')
    expect(two.game).toBeUndefined()
    expect(h.relay.stats.rooms).toBe(1)
    one.focus(true)
    one.tick()
    await flush()
    await flush()
    expect(one.state).toBe('playing')
    expect(two.state).toBe('playing')
    expect(one.timeline!.confirmed.frame).toBe(0)
    one.leave()
    two.leave()
  })
  it('rejects a third seat and expires abandoned games', async () => {
    const { h, one, two } = await pair()
    const third = new Link(undefined, h.dial, h.now)
    third.open(addr, 'join', any, one.code)
    await flush()
    expect(third.why).toBe('full')
    one.focus(false)
    await flush()
    h.skip(31_000)
    await flush()
    expect(h.relay.stats.rooms).toBe(0)
    one.leave()
    two.leave()
  })
  it('rejects malformed endpoints and invalid room identifiers', async () => {
    expect(checkedEndpoint('https://example.test', true)).toBe('')
    expect(checkedEndpoint(addr, true)).toBe('')
    expect(checkedEndpoint('wss://example.test', true)).toBe('wss://example.test/arena')
    const h = harness(),
      c = new Link(undefined, h.dial, h.now)
    c.open(addr, 'join', any, '000')
    expect(c.why).toBe('invalid')
    c.open(addr, 'join', any, 'CDEFGH')
    await flush()
    expect(c.why).toBe('missing')
    c.open(addr, 'create', { id: 99, palette: 0 })
    await flush()
    expect(c.why).toBe('invalid')
    expect(h.relay.stats.rooms).toBe(0)
  })
})
