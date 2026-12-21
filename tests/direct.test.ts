import { afterEach, expect, it, vi } from 'vitest'
import { EventEmitter } from 'node:events'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { Link } from '../src/net/client'
import { DirectSocket, directAddress } from '../src/net/direct'
import { type Channel, type Station, peerIntegrity } from '../src/net/peerjs'
import { inviteUrl, readInvite, sendInvite } from '../src/ui/invite'
import { checksum } from '../src/core/engine'
import { B } from '../src/core/buttons'
import { flush } from './network-harness'
import { Arcade } from '../src/ui/game'
import { Online } from '../src/ui/network'
import { silent } from '../src/audio/mixer'
import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'

const code = 'X3VKCY'
const base = 'https://brokenbulb0.github.io/Philosofighter/'
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
it('ships the verified local PeerJS distribution with its license', () => {
  const data = readFileSync('public/net/peerjs.min.js')
  expect('sha512-' + createHash('sha512').update(data).digest('base64')).toBe(peerIntegrity)
  expect(readFileSync('docs/PEERJS-LICENSES.txt', 'utf8')).toContain(peerIntegrity)
})
it('keeps room information in the fragment, without test options, seat tokens or passwords', () => {
  const url = inviteUrl(base + '?qa&foo=1#old', code, '')
  expect(url).toBe(base + '#room=' + code + '&direct=1')
  expect(readInvite(new URL(url))).toEqual({ code, server: '' })
  const address = 'wss://host.example/arena'
  expect(readInvite(new URL(inviteUrl(base, code, address)))).toEqual({ code, server: address })
  expect(inviteUrl(base, code, 'ws://insecure.example')).toBe('')
  expect(inviteUrl(base, code, 'wss://me:pass@host.example')).toBe('')
  expect(inviteUrl('file:///tmp/game.html', code, '')).toBe('')
  expect(readInvite(new URL(base + '#room=X3VKCY&relay=ws://host.example/arena'))).toBeUndefined()
  expect(readInvite(new URL(base + '#room=X3VKCY&relay=wss://host.example/?token=private'))).toBeUndefined()
  expect(readInvite(new URL(base + '#room=???&direct=1'))).toBeUndefined()
  expect(() => directAddress(true, '000000')).toThrow()
})
it('shares a link on phones, respects cancellation and offers copy and manual paths', async () => {
  const share = vi.fn().mockResolvedValue(undefined),
    writeText = vi.fn().mockResolvedValue(undefined)
  const url = inviteUrl(base, code, '')
  vi.stubGlobal('navigator', { share, clipboard: { writeText } })
  expect(await sendInvite(url, code, 1, true)).toBe('shared')
  expect(share.mock.calls[0][0]).toMatchObject({ url, title: 'PHILOSOFIGHTER · 1v1' })
  share.mockRejectedValueOnce({ name: 'AbortError' })
  expect(await sendInvite(url, code, 1, true)).toBe('cancel')
  expect(writeText).not.toHaveBeenCalled()
  share.mockRejectedValueOnce({ name: 'NotAllowedError' })
  expect(await sendInvite(url, code, 1, true)).toBe('copied')
  expect(writeText).toHaveBeenCalledWith(url)
  expect(await sendInvite('', code, 0, false)).toBe('copied')
  expect(writeText).toHaveBeenCalledWith(code)
  writeText.mockRejectedValueOnce(Error())
  const prompt = vi.fn()
  vi.stubGlobal('window', { prompt })
  expect(await sendInvite(url, code, 0, false)).toBe('manual')
  expect(prompt).toHaveBeenCalledWith('Copy your invitation', url)
})

// Test channels exercise the entire game protocol. No test transport is
// present in the shipped game. The browser test uses real RTCDataChannels.
class Stream extends EventEmitter implements Channel {
  open = false
  opposite?: Stream
  constructor(public label: string) {
    super()
  }
  send(value: string) {
    if (!this.open) throw Error('closed')
    queueMicrotask(() => this.opposite?.emit('data', value))
  }
  close() {
    if (!this.open) return
    this.open = false
    this.emit('close')
    const other = this.opposite
    if (other?.open) queueMicrotask(() => other.close())
  }
}
function lab() {
  let now = 1000
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  const stations = new Map<string, Device>()
  class Device extends EventEmitter implements Station {
    disconnected = false
    streams: Stream[] = []
    constructor(readonly id: string) {
      super()
      if (stations.has(id)) setImmediate(() => this.emit('error', { type: 'unavailable-id' }))
      else {
        stations.set(id, this)
        setImmediate(() => this.emit('open', id))
      }
    }
    destroy() {
      if (stations.get(this.id) === this) stations.delete(this.id)
      for (const s of this.streams) s.close()
      this.emit('close')
    }
    reconnect() {
      this.disconnected = false
      this.emit('open', this.id)
    }
    connect(id: string, opts: { label: string; serialization: 'raw'; reliable: boolean }) {
      const other = stations.get(id)
      const stream = new Stream(opts.label)
      this.streams.push(stream)
      if (!other) {
        queueMicrotask(() => this.emit('error', { type: 'peer-unavailable' }))
        return stream
      }
      const hostStream = new Stream(opts.label)
      stream.opposite = hostStream
      hostStream.opposite = stream
      other.streams.push(hostStream)
      queueMicrotask(() => {
        other.emit('connection', hostStream)
        hostStream.open = stream.open = true
        hostStream.emit('open')
        stream.emit('open')
      })
      return stream
    }
  }
  const dial = (url: string) => new DirectSocket(url, async (id) => new Device(id))
  const time = () => now
  const link = () => new Link(undefined, dial, time)
  return {
    link,
    dial,
    time,
    stations,
    tick: (ms = 17) => {
      now += ms
    },
  }
}
const choice = { id: 0, palette: 0 }
const settle = async () => {
  await flush()
  await flush()
  await flush()
}
it('never displays a direct room if the signalling service fails', async () => {
  const player = new Link(
    undefined,
    (url) =>
      new DirectSocket(url, async () => {
        throw Error()
      }),
  )
  player.open(directAddress(true, code), 'create', choice)
  expect(player.state).toBe('opening')
  await settle()
  expect(player.state).toBe('error')
  expect(player.why).toBe('signal')
  expect(player.code).toBe('')
})
it('blocks a third seat and handles a missing or closed direct invitation', async () => {
  const h = lab()
  const p = h.link(),
    q = h.link(),
    other = h.link()
  try {
    other.open(directAddress(false, code), 'join', choice, code)
    await settle()
    expect(other.why).toBe('missing')
    p.open(directAddress(true, code), 'create', choice)
    await settle()
    expect(p.code).toBe(code)
    other.open(directAddress(true, code), 'create', choice)
    await settle()
    expect(other.why).toBe('busy')
    q.open(directAddress(false, code), 'join', choice, code)
    await settle()
    other.open(directAddress(false, code), 'join', choice, code)
    await settle()
    expect(other.why).toBe('full')
    expect(p.state).toBe('playing')
    expect(q.state).toBe('playing')
  } finally {
    other.leave()
    p.leave()
    q.leave()
  }
  expect(h.stations.size).toBe(0)
})
it('connects two players from a shared link, holds while sending and supports input rollback, rejoin and rematch', async () => {
  const h = lab()
  const host = new Arcade(new Bank(async () => new Surface()), silent)
  const guest = new Arcade(new Bank(async () => new Surface()), silent)
  const p = (host.online = new Online(host, h.dial, h.time))
  p.address = ''
  p.menu()
  host.tap('ok')
  host.choose(10)
  host.tap('ok')
  const share = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { share })
  vi.stubGlobal('location', new URL(base))
  try {
    await settle()
    expect(p.link.state).toBe('waiting')
    host.tap('ok')
    await settle()
    const invitation = share.mock.calls[0][0].url
    expect(invitation).toContain('direct=1')
    p.link.focus(false)
    vi.stubGlobal('location', new URL(invitation))
    const q = (guest.online = new Online(guest, h.dial, h.time))
    expect(q.invitation).toBe(true)
    expect(h.stations.size).toBe(1)
    guest.tap('ok')
    expect(guest.screen).toBe('network')
    guest.tap('ok')
    guest.choose(1)
    guest.tap('ok')
    await settle()
    expect(q.link.state).toBe('interrupted')
    p.link.focus(true)
    await settle()
    expect(q.link.state).toBe('playing')
    expect(guest.bot).toBeUndefined()
    expect(host.bot).toBeUndefined()
    expect(p.link.seat).toBe(0)
    expect(q.link.seat).toBe(1)
    const advance = async (i: number) => {
      host.step(i % 42 === 0 ? B.HP : B.Right)
      guest.step()
      h.tick()
      await flush()
    }
    for (let n = 0; n < 172; n++) await advance(n)
    expect(p.link.latency).toBeGreaterThan(0)
    expect(q.link.timeline!.rollbacks).toBeGreaterThan(0)
    const frame = q.link.timeline!.confirmed.frame
    expect(frame).toBeGreaterThan(160)
    for (const device of h.stations.values()) if (device.id.startsWith('pf-guest')) device.streams[0].close()
    await settle()
    expect(p.link.state).toBe('interrupted')
    expect(q.link.state).toBe('reconnecting')
    h.tick(1000)
    guest.step()
    await settle()
    expect(q.link.timeline!.confirmed.frame).toBe(frame)
    expect(p.link.state).toBe('playing')
    for (let n = 0; n < 4300 && host.screen === 'fight'; n++) await advance(n)
    expect(p.link.state).toBe('finished')
    expect(q.link.state).toBe('finished')
    expect(checksum(p.link.timeline!.confirmed)).toBe(checksum(q.link.timeline!.confirmed))
    host.tap('ok')
    guest.tap('ok')
    await settle()
    expect(host.screen).toBe('fight')
    expect(guest.screen).toBe('fight')
    expect(p.link.timeline!.confirmed.frame).toBe(0)
    guest.tap('back')
    guest.tap('ok', 1)
    await settle()
    expect(p.link.why).toBe('departed')
  } finally {
    p.link.leave()
    guest.online.link.leave()
  }
  expect(h.stations.size).toBe(0)
}, 20000)
