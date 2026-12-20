import { WebSocket } from 'ws'
import { createArena } from '../server/http'
import { Link, type Dial, type Socket } from '../src/net/client'
import { B } from '../src/core/buttons'
import { checksum } from '../src/core/engine'
import { once } from 'node:events'
import { setTimeout as pause } from 'node:timers/promises'
import assert from 'node:assert/strict'

const app = createArena()
const sockets: WebSocket[] = []
const dial: Dial = (address) => {
  const ws = new WebSocket(address)
  sockets.push(ws)
  return ws as unknown as Socket
}
const host = new Link(undefined, dial),
  guest = new Link(undefined, dial)
async function until(test: () => boolean, ms = 6500) {
  const until = performance.now() + ms
  while (!test() && performance.now() < until) {
    await pause(15)
    host.tick()
    guest.tick()
  }
  assert.ok(test(), 'Timed out ' + host.state + ' / ' + guest.state)
}
try {
  app.server.listen(0, '127.0.0.1')
  await once(app.server, 'listening')
  const info = app.server.address()
  assert.ok(info && typeof info !== 'string')
  const base = '127.0.0.1:' + info.port
  const url = 'ws://' + base + '/arena'
  const health = await fetch('http://' + base + '/health')
  assert.equal(health.status, 200)
  assert.equal((await health.json()).players, 0)
  assert.equal((await fetch('http://' + base + '/')).status, 200)
  host.open(url, 'create', { id: 3, palette: 0 })
  await until(() => host.state === 'waiting')
  guest.open(url, 'join', { id: 0, palette: 1 }, host.code)
  await until(() => host.state === 'playing' && guest.state === 'playing')
  async function tick(n: number) {
    for (let i = 0; i < n; i++) {
      host.tick(i % 43 === 0 ? B.HP : B.Right)
      guest.tick(i % 68 === 0 ? B.HK : 0)
      await pause(16)
    }
  }
  await tick(221)
  const before = host.timeline!.confirmed.frame
  assert.ok(before > 190)
  assert.ok(host.timeline!.rollbacks > 0)
  assert.ok(host.latency >= 0)
  sockets[1].terminate()
  await until(() => host.state === 'interrupted')
  await until(() => host.state === 'playing' && guest.state === 'playing')
  assert.ok(host.game!.frame >= before)
  await tick(124)
  for (let i = 0; i < 60 && host.timeline!.confirmed.frame !== guest.timeline!.confirmed.frame; i++)
    await pause(10)
  assert.equal(checksum(host.timeline!.confirmed), checksum(guest.timeline!.confirmed))
  console.log('TCP / HTTP / WebSocket OK', { before, after: host.timeline!.confirmed.frame, rtt: host.latency })
} finally {
  host.leave()
  guest.leave()
  for (const ws of sockets) ws.terminate()
  app.close()
}
