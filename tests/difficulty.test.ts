import { it, expect, afterEach, vi } from 'vitest'
import { Arcade } from '../src/ui/game'
import { readDisk, persist, defaultOptions, fresh } from '../src/ui/options'
import { levels, opponentLevel } from '../src/core/difficulty'
import { Bot } from '../src/core/bot'
import { match } from '../src/core/state'
import { rankNotes } from '../src/content/ranks'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { wrap } from '../src/art/font'
import { draw } from '../src/ui/draw'
import { silent } from '../src/audio/mixer'
import { mainItems } from '../src/ui/model'
afterEach(() => {
  vi.unstubAllGlobals()
})
it('migrates all five saved AI choices, then round-trips all seven without shifting them again', () => {
  let stored = ''
  vi.stubGlobal('localStorage', {
    getItem: () => stored,
    setItem: (_: string, v: string) => {
      stored = v
    },
  })
  for (let i = 0; i < 5; i++) {
    stored = JSON.stringify({ opts: { difficulty: i }, save: { wins: 17 } })
    const { opts, save } = readDisk('es')
    expect(opts.difficulty).toBe(i + 1)
    expect(save.wins).toBe(17)
    persist(opts, save)
    expect(readDisk('es').opts.difficulty).toBe(i + 1)
  }
  for (const [i, level] of levels.entries()) {
    persist({ ...defaultOptions(), difficulty: i }, fresh())
    expect(readDisk('es').opts.difficulty).toBe(i)
    const g = match({ ids: [1, 0], immediate: true })
    const bot = new Bot(1, i)
    for (let f = 0; f < level.reaction; f++) expect(bot.read(g)).toBe(0)
    for (const line of rankNotes[i]) expect(wrap(line, 154, true).length).toBeLessThanOrEqual(3)
  }
  expect(levels).toHaveLength(7)
  expect(opponentLevel(2, 4)).toBe(2)
  expect(opponentLevel(2, 5)).toBe(3)
  expect(opponentLevel(5, 50)).toBe(6)
})
it('previews a level before a solo fight, confirms with touch, and applies changes during pause', async () => {
  const a = new Arcade(new Bank(async () => new Surface()), silent)
  const s = new Surface()
  for (const mode of ['cpu', 'arcade', 'survival'] as const) {
    a.go('menu')
    a.tap('ok', mainItems.indexOf(mode))
    expect(a.screen).toBe('difficulty')
    a.tap('up')
    a.tap('back')
    expect(a.screen).toBe('menu')
    expect(a.options.difficulty).toBe(2)
  }
  a.tap('ok', mainItems.indexOf('cpu'))
  draw(s, a)
  a.point(36, 151)
  expect(a.cursor).toBe(6)
  draw(s, a)
  a.point(182, 45)
  expect(a.screen).toBe('select')
  expect(a.options.difficulty).toBe(6)
  await a.prepare()
  expect(a.bot?.level).toBe(6)
  const hp = a.game!.players.map((p) => p.hp)
  a.go('pause')
  a.changeSetting(1, 1)
  expect(a.bot?.level).toBe(0)
  expect(a.game!.players.map((p) => p.hp)).toEqual(hp)
})
it('keeps local versus and network matchmaking free from CPU difficulty steps', () => {
  const a = new Arcade(new Bank(async () => new Surface()), silent)
  a.go('menu')
  a.tap('ok', mainItems.indexOf('versus'))
  expect(a.screen).toBe('select')
  a.go('menu')
  a.tap('ok', mainItems.indexOf('online'))
  expect(a.screen).toBe('network')
})
