import { it, expect } from 'vitest'
import { harness, flush } from './network-harness'
import { Arcade } from '../src/ui/game'
import { Online, inviteUrl } from '../src/ui/network'
import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { silent } from '../src/audio/mixer'
import { mainItems } from '../src/ui/model'
import { draw } from '../src/ui/draw'
import { B } from '../src/core/buttons'
it('takes two complete clients from online menu through invitation to the same outcome without a bot', async () => {
  const h = harness()
  const create = async () => {
    const a = new Arcade(new Bank(async () => new Surface(1, 1)), silent)
    await a.boot()
    a.online = new Online(a, h.dial, h.now)
    a.online.address = 'wss://example.test/arena'
    a.tap('ok')
    a.tap('ok', mainItems.indexOf('online'))
    expect(a.screen).toBe('network')
    return a
  }
  const p = await create(),
    q = await create()
  p.tap('ok')
  p.choose(10)
  p.tap('ok')
  await flush()
  expect(p.screen).toBe('lobby')
  expect(p.online.link.state).toBe('waiting')
  const url = inviteUrl('https://host.test/game/?qa', p.online.link.code, p.online.address)
  expect(url).toContain('https://host.test/game/#room=')
  expect(url).not.toContain('token')
  expect(url).not.toContain('qa')
  q.online.code = p.online.link.code
  q.online.invitation = true
  q.tap('ok', 1)
  q.choose(1)
  q.tap('ok')
  await flush()
  await flush()
  expect(q.screen).toBe('fight')
  expect(p.screen).toBe('fight')
  expect(q.online.link.seat).toBe(1)
  expect(q.bot).toBeUndefined()
  q.tap('back')
  expect(q.screen).toBe('onlineExit')
  q.tap('back')
  expect(q.screen).toBe('fight')
  for (let n = 0; n < 4200 && p.screen === 'fight'; n++) {
    h.skip()
    p.step(n % 42 === 0 ? B.HP : B.Right)
    q.step(n === 77 ? B.Down : 0)
    await flush()
  }
  expect(p.screen).toBe('lobby')
  expect(p.online.link.state).toBe('finished')
  expect(p.game!.result).toBe(0)
  expect(p.game).toEqual(q.game)
  expect(p.save.wins).toBe(1)
  expect(q.save.wins).toBe(0)
  const s = new Surface()
  draw(s, q)
  expect(q.zones.length).toBeGreaterThan(2)
  p.tap('ok')
  q.tap('ok')
  await flush()
  await flush()
  expect(p.game!.frame).toBe(0)
  p.tap('back')
  p.tap('ok', 1)
  await flush()
  expect(q.online.link.why).toBe('departed')
  expect(h.relay.stats.rooms).toBe(0)
}, 20000)
