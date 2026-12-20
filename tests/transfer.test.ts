import { afterEach, expect, it, vi } from 'vitest'
import { fresh, readDisk } from '../src/ui/options'
import { password, parsePassword, combinedProgress } from '../src/ui/password'
import { Arcade } from '../src/ui/game'
import { Surface } from '../src/art/pixels'
import { silent } from '../src/audio/mixer'
import { Bank } from '../src/art/bank'
import { announcement } from '../src/ui/access'
import { draw } from '../src/ui/draw'

afterEach(() => vi.unstubAllGlobals())
const sample = {
  ...fresh(),
  wins: 81,
  survival: 28,
  lessons: 0x8020,
  crowns: [0, 25],
  gallery: [0, 18, 25],
  known: [0, 1, 10, 11, 14, 24],
  trials: [0, 14, 22, 25],
  unlocked: [20, 21, 24, 25],
}
function open() {
  const a = new Arcade(new Bank(async () => new Surface()), silent)
  a.options.lang = 1
  a.go('settings')
  a.tap('up')
  expect(a.cursor).toBe(17)
  a.tap('up')
  expect(announcement(a)).toContain('Transferir')
  a.tap('ok')
  expect(a.screen).toBe('transfer')
  return a
}

it('round trips every unlock and high bit, including the last archive entry and largest counters', () => {
  for (const wins of [0, 1, 31, 32, 1023, 1293, 1000001, 2 ** 34, Number.MAX_SAFE_INTEGER]) {
    const player = { ...sample, wins, survival: wins, lessons: 65535 }
    const code = password(player)
    expect(parsePassword(code)).toEqual(player)
    expect(
      parsePassword(code.toLowerCase().replaceAll('-', '-\n').replaceAll('0', 'o').replaceAll('1', 'l')),
    ).toEqual(player)
  }
  expect(parsePassword(password(fresh()))).toEqual(fresh())
  for (let i = 0; i < 26; i++) {
    const s = { ...fresh(), gallery: [i], crowns: [i], trials: [i], lessons: 1 << i % 16 }
    expect(parsePassword(password(s))).toEqual(s)
  }
})
it('rejects single-symbol errors and excessively long input', () => {
  const code = password(sample)
  for (let i = 0; i < code.length; i++) {
    const newLetter = code[i] === 'X' ? 'Y' : 'X'
    expect(parsePassword(code.slice(0, i) + newLetter + code.slice(i + 1))).toBeUndefined()
  }
  for (const v of ['', 'wrong prefix', code.slice(1), code + '0', code.replace('PF1', 'PF2'), code.repeat(300)])
    expect(parsePassword(v)).toBeUndefined()
})
it('unions achievements and applies new awards exactly once without lowering existing records', () => {
  const p = { ...fresh(), wins: 102, survival: 17, lessons: 2, arena: 7, trials: [4, 7] }
  const q = { ...fresh(), wins: 18, survival: 32, lessons: 6, arena: 3, trials: [4, 11] }
  const r = combinedProgress(p, q)
  expect(r).toMatchObject({ wins: 102, survival: 32, lessons: 6, arena: 7, trials: [4, 7, 11] })
  expect(r.unlocked).toEqual(expect.arrayContaining([20, 21, 22]))
  expect(combinedProgress(r, q)).toEqual(r)
  expect(p.trials).toHaveLength(2)
  expect(p.unlocked).toEqual([])
})
it('previews, cancels and confirms via real navigation while retaining the receiver’s local settings', async () => {
  let stored = '',
    copied = ''
  vi.stubGlobal('localStorage', {
    getItem: () => stored,
    setItem: (_: string, v: string) => {
      stored = v
    },
  })
  vi.stubGlobal('navigator', {
    clipboard: {
      writeText: async (value: string) => {
        copied = value
      },
    },
  })
  vi.stubGlobal('window', { prompt: () => password(sample) })
  const a = open()
  a.tap('ok')
  await Promise.resolve()
  expect(copied).toBe(password(fresh()))
  a.tap('down')
  a.tap('ok')
  expect(a.transfer?.items[0]).toBe('merge')
  expect(a.save.wins).toBe(0)
  expect(announcement(a)).toContain('Unir progreso')
  a.tap('back')
  expect(a.cursor).toBe(1)
  expect(a.save.wins).toBe(0)
  a.tap('ok')
  const s = new Surface()
  draw(s, a)
  a.point(153, 116)
  expect(a.save.wins).toBe(81)
  const { save, opts } = readDisk('en')
  expect(save).toEqual(a.save)
  expect(opts.lang).toBe(1)
  a.transfer!.enter(password(sample))
  expect(a.status).toContain('ya contiene')
  a.tap('back')
  expect(a.cursor).toBe(16)
  expect(a.statusTime).toBe(0)
})
it('allows manual copying without the clipboard, and retains progress in memory when storage is unavailable', async () => {
  const prompt = vi.fn()
  vi.stubGlobal('navigator', {})
  vi.stubGlobal('window', { prompt })
  vi.stubGlobal('localStorage', {
    setItem() {
      throw Error('Blocked')
    },
  })
  const a = open()
  a.tap('ok')
  await Promise.resolve()
  expect(prompt.mock.calls[0][1]).toBe(password(a.save))
  a.transfer!.enter('invalid')
  expect(a.status).toContain('incorrecta')
  expect(a.save.wins).toBe(0)
  a.transfer!.enter(password(sample))
  a.tap('ok')
  expect(a.status).toContain('Solo esta sesión')
  expect(a.save.wins).toBe(sample.wins)
  a.tap('ok')
  await Promise.resolve()
  expect(parsePassword(prompt.mock.calls[1][1])?.wins).toBe(sample.wins)
})
