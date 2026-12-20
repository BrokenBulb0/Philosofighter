import { describe, it, expect } from 'vitest'
import { Arcade } from '../src/ui/game'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { wrap, width } from '../src/art/font'
import { draw } from '../src/ui/draw'
import { silent } from '../src/audio/mixer'
import { mainItems, type Screen } from '../src/ui/model'
import { archive } from '../src/content/archive'
import { schools } from '../src/content/roster'
import { stories, prologue } from '../src/content/stories'
import { trials } from '../src/content/trials'
import { B } from '../src/core/buttons'
import { type Side, other } from '../src/core/state'

async function boot() {
  const a = new Arcade(new Bank(async () => new Surface(8, 8)), silent)
  await a.boot()
  a.options.rounds = 1
  a.tap('ok')
  return a
}
function drawNow(a: Arcade, which: Screen) {
  expect(a.screen).toBe(which)
  a.age = 20
  const frame = new Surface()
  draw(frame, a)
  expect(frame.data.some((c) => c)).toBeTruthy()
  expect(a.zones.length).toBeGreaterThan(0)
}
async function ready(a: Arcade) {
  await new Promise((resolve) => setTimeout(resolve, 0))
  if (a.screen === 'versus') a.tap('ok')
  if (a.screen === 'fight' && a.game?.phase === 'intro') {
    a.tap('ok')
    a.step()
  }
  drawNow(a, 'fight')
}
async function decide(a: Arcade, winner: Side = 0) {
  await ready(a)
  const g = a.game!
  g.players[other(winner)].hp = 0
  for (let i = 0; i < 118; i++) a.step()
  drawNow(a, 'finish')
}
describe('complete cabinet routes', () => {
  it('survives a loss, faces the secret and final encounters, and unlocks the epilogue', async () => {
    const a = await boot()
    a.tap('ok', mainItems.indexOf('arcade'))
    drawNow(a, 'difficulty')
    a.tap('ok')
    a.tap('ok')
    for (let n = 0; n < 5; n++) {
      drawNow(a, 'story')
      const count = a.run.lines.length
      for (let i = 0; i < count; i++) a.tap('ok')
      if (n === 1) {
        await decide(a, 1)
        a.tap('ok')
        expect(a.run.credits).toBe(1)
      }
      await decide(a)
      expect(a.run.chapter).toBe(n + 1)
      expect(a.game!.config.boss).toBe(n === 4)
      a.tap('ok')
    }
    drawNow(a, 'ending')
    expect(a.save.crowns).toContain(0)
    expect(a.save.unlocked).toContain(23)
    expect(a.save.unlocked).toContain(25)
    a.tap('ok')
    drawNow(a, 'menu')
  })
  it('gives survival a single round and carries limited health to the next arena', async () => {
    const a = await boot()
    a.tap('ok', mainItems.indexOf('survival'))
    drawNow(a, 'difficulty')
    a.tap('ok')
    a.tap('ok')
    await ready(a)
    expect(a.game!.config.goal).toBe(1)
    a.game!.players[0].hp = 300
    await decide(a)
    a.tap('ok')
    await ready(a)
    expect(a.game!.config.health[0]).toBe(48)
    expect(a.game!.players[0].hp).toBe(487)
    expect(a.save.survival).toBe(1)
    await decide(a, 1)
    a.tap('ok')
    drawNow(a, 'select')
  })
  it('finishes a local tournament through menu input and preserves the seat for identical schools', async () => {
    const a = await boot()
    a.tap('ok', mainItems.indexOf('tournament'))
    drawNow(a, 'cup')
    a.tap('ok')
    for (let i = 0; i < 4; i++) {
      a.choose(1)
      a.tap('ok')
    }
    for (let i = 0; i < 3; i++) {
      drawNow(a, 'bracket')
      a.tap('ok')
      await decide(a, 1)
      expect(new Set(a.game!.config.palette).size).toBe(2)
      a.tap('ok')
    }
    drawNow(a, 'bracket')
    expect(a.cup.winner?.seat).toBe(4)
    expect(a.save.unlocked).toContain(24)
    a.tap('ok')
    drawNow(a, 'cup')
  })
  it('supports challenge reset, instruction screens, passing and proceeding to another school', async () => {
    const a = await boot()
    a.tap('ok', mainItems.indexOf('trials'))
    a.choose(2)
    a.tap('ok')
    drawNow(a, 'trial')
    a.tap('help')
    drawNow(a, 'moves')
    a.tap('back')
    a.tap('ok')
    await ready(a)
    a.tap('reset')
    await ready(a)
    for (let j = 0; j < 25; j++) a.step(B.Art)
    drawNow(a, 'trialEnd')
    expect(a.save.trials).toEqual([2])
    a.tap('ok')
    drawNow(a, 'trial')
    expect(a.choices[0]).toBe(3)
  })
  it('opens every archive section, keeps sources actionable and respects locked entries', async () => {
    const a = await boot()
    a.tap('ok', mainItems.indexOf('book'))
    a.tap('ok', 5)
    drawNow(a, 'book')
    a.tap('color')
    drawNow(a, 'secrets')
    a.tap('back')
    a.tap('ok', 0)
    for (let j = 0; j < 8; j++) {
      drawNow(a, 'entry')
      a.tap('right')
    }
    let opened = ''
    a.openSource = (url) => {
      opened = url
    }
    a.tap('ok')
    expect(opened).toBe(archive[0].sources[0])
    a.tap('back')
    drawNow(a, 'book')
    a.tap('back')
    a.tap('ok', mainItems.indexOf('cpu'))
    drawNow(a, 'difficulty')
    a.tap('ok')
    a.tap('ok')
    a.choose(5)
    a.tap('ok')
    a.tap('ok')
    await ready(a)
    expect(a.save.known).toContain(5)
  })
  it('configures the laboratory, starts a tape, and resets the fighters', async () => {
    const a = await boot()
    a.tap('ok', mainItems.indexOf('training'))
    for (let i = 0; i < 3; i++) a.tap('ok')
    await ready(a)
    a.tap('back')
    a.tap('ok', 1)
    drawNow(a, 'lab')
    for (let j = 0; j < 4; j++) a.tap('right', j)
    a.tap('ok', 6)
    expect(a.lab.record).toBe(true)
    a.step(B.HK)
    for (let i = 0; i < 13; i++) a.step()
    a.tap('color')
    expect(a.lab.record).toBe(false)
    expect(a.lab.tape.length).toBe(14)
    a.step()
    expect(a.game!.players[1].key).toBe(B.HK)
    a.tap('reset')
    expect(a.game!.frame).toBe(0)
  })
  it('fits the story text and reference biographies in both editions', () => {
    for (let l = 0; l < 2; l++) {
      expect(wrap(prologue[l], 298).length).toBeLessThanOrEqual(4)
      for (const c of schools) {
        const story = stories[c.id]
        for (const line of [story.challenge, story.reply, story.ending])
          expect(wrap(line[l], 296).length, line[l]).toBeLessThanOrEqual(4)
        expect(width(trials[c.id].hint[l], true)).toBeLessThanOrEqual(260)
        expect(wrap(c.passive[l], 174, true).length).toBeLessThanOrEqual(3)
      }
      for (const r of archive) {
        expect(wrap(r.bio[l], 234, true).length, r.bio[l]).toBeLessThanOrEqual(5)
        expect(wrap(r.icon[l], 209).length).toBeLessThanOrEqual(6)
        for (const url of r.sources) expect(new URL(url).protocol).toBe('https:')
      }
    }
  })
})
