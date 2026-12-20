import { expect, it, afterEach } from 'vitest'
import { Duplex } from 'node:stream'
import { createArena } from '../server/http'
import { resolve } from 'node:path'
import { protocol } from '../src/net/protocol'

// Feed HTTP bytes into Node's own parser and the production upgrade handler.
// These tests do not listen on a port or depend on a network interface.
const apps: ReturnType<typeof createArena>[] = []
afterEach(() => {
  while (apps.length) apps.pop()!.close()
})
function service() {
  const app = createArena(['https://game.example'], resolve('public'))
  apps.push(app)
  return app
}
class Transport extends Duplex {
  bytes: Buffer[] = []
  _read() {}
  _write(buf: Buffer, _enc: string, next: () => void) {
    this.bytes.push(Buffer.from(buf))
    next()
  }
  get raw() {
    return Buffer.concat(this.bytes)
  }
  get headers() {
    return this.raw.toString('latin1').split('\r\n\r\n')[0]
  }
  get body() {
    return this.raw.subarray(this.raw.indexOf('\r\n\r\n') + 4)
  }
  async until(fn: () => boolean) {
    for (let i = 0; i < 100 && !fn(); i++) await new Promise((r) => setTimeout(r, 2))
    expect(fn(), this.headers.slice(0, 80)).toBe(true)
  }
}
function start(app: ReturnType<typeof service>, method: string, path: string, headers = ['Connection: close']) {
  const sock = new Transport()
  app.server.emit('connection', sock)
  sock.push(
    Buffer.from([method + ' ' + path + ' HTTP/1.1', 'Host: game.example', ...headers, '', ''].join('\r\n')),
  )
  return sock
}
it('serves health, handles HEAD and streams PNG pixels over HTTP/1.1', async () => {
  const app = service()
  const req = async (method: string, path: string) => {
    const s = start(app, method, path)
    await s.until(() => s.writableEnded)
    s.destroy()
    return s
  }
  const health = await req('GET', '/health')
  expect(health.headers).toContain('200 OK')
  expect(health.body.toString()).toContain('"players":0')
  const png = await req('GET', '/art/portraits.png?revision=2')
  expect(png.headers).toContain('image/png')
  expect(png.body.toString('ascii', 1, 4)).toBe('PNG')
  const head = await req('HEAD', '/art/portraits.png')
  expect(head.headers).toContain('Content-Length: ' + png.body.length)
  expect(head.body.length).toBe(0)
  expect((await req('GET', '/missing.png')).headers).toContain('404')
  expect((await req('POST', '/health')).headers).toContain('405')
})
it('upgrades an approved origin, accepts a masked hello and returns a real private seat', async () => {
  const app = service()
  const upgrade = (path: string, origin: string) =>
    start(app, 'GET', path, [
      'Upgrade: websocket',
      'Connection: Upgrade',
      'Origin: ' + origin,
      'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
      'Sec-WebSocket-Version: 13',
    ])
  for (const [path, origin] of [
    ['/other', 'https://game.example'],
    ['/arena', 'https://other.example'],
  ]) {
    const s = upgrade(path, origin)
    await s.until(() => s.raw.length > 0)
    expect(s.headers).toContain('403')
  }
  const t = upgrade('/arena', 'https://game.example')
  await t.until(() => t.raw.length > 0)
  expect(t.headers).toContain('101 Switching Protocols')
  expect(app.relay.stats.players).toBe(1)
  const msg = Buffer.from(
    JSON.stringify({ t: 'hello', protocol, code: '', action: 'create', choice: { id: 11, palette: 3 } }),
  )
  const mask = Buffer.from([3, 77, 129, 238])
  expect(msg.length).toBeLessThan(126)
  for (let i = 0; i < msg.length; i++) msg[i] ^= mask[i % 4]
  t.push(Buffer.concat([Buffer.from([0x81, 128 + msg.length]), mask, msg]))
  await t.until(() => t.body.length > 0)
  const offset = t.body[1] === 126 ? 4 : 2
  expect(t.body[0]).toBe(0x81)
  const data = JSON.parse(t.body.toString('utf8', offset))
  expect(data.t).toBe('seat')
  expect(data.side).toBe(0)
  expect(app.relay.stats.rooms).toBe(1)
  t.destroy()
})
