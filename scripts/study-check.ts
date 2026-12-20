import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { Arcade } from '../src/ui/game'
import { silent } from '../src/audio/mixer'
import { png, readPng } from './print'
import { draw } from '../src/ui/draw'
import { mkdirSync } from 'node:fs'
import { M } from '../src/core/moves'
import { visualTick } from '../src/art/atlas'
import { schools } from '../src/content/roster'
const dest = 'artifacts/study'
mkdirSync(dest, { recursive: true })
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
await a.boot()
a.options.lang = 1
const s = new Surface()
for (const c of schools) {
  const id = c.id
  const strip = new Surface(3 * 320, 2 * 180)
  for (let slot = 0; slot < 6; slot++) {
    a.choices = [id, id === 11 ? 0 : 11]
    a.go('moves')
    a.age = 50
    a.tap('color', slot)
    const r = a.study!
    await a.bank.fight(...r.g.config.ids, id)
    r.loaded = true
    const moment = r.tape.findIndex((g) => {
      const p = g.players[0],
        m = r.move
      if (m.kind === 'shot' || m.kind === 'trap')
        return g.shots.some((o) => o.side === 0 && (o.trap ? o.delay < 6 : Math.abs(o.x - p.x) > 48 * 16))
      if (m.kind === 'reveal' || m.effect === 'arms') return g.events.some((e) => e.id === 'clash')
      if (m.kind === 'throw') return g.events.some((e) => e.id === 'grab')
      if (m.kind === 'ward' || m.kind === 'counter')
        return g.events.some((e) => ['perfect', 'counter'].includes(e.id))
      if (m.kind === 'echo') return p.reprise && p.act === 'attack' && visualTick(p) >= 8
      return (
        !g.freeze &&
        p.act === 'attack' &&
        p.move === M.S1 + slot &&
        visualTick(p) >= m.start + Math.floor(m.active * 0.3)
      )
    })
    if (moment < 0) throw Error('Missing pose for ' + id + ' ' + slot)
    r.seek(moment)
    draw(s, a)
    strip.blit(s, (slot % 3) * 320, Math.floor(slot / 3) * 180)
    if ([0, 1, 3, 10, 11, 24].includes(id)) await png(s, dest + '/' + id + '-' + slot + '.png', 3)
  }
  await png(strip, dest + '/' + id + '.png')
}
