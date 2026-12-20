import { it, expect, vi, afterEach } from 'vitest'
import { B } from '../src/core/buttons'
import { M, moves } from '../src/core/moves'
import { step } from '../src/core/engine'
import { match, hitbox, U } from '../src/core/state'
import { animation, visualTick, clips } from '../src/art/atlas'
import { Arcade } from '../src/ui/game'
import {
  commands,
  padDefault,
  controllerInput,
  PadChords,
  laptopKeys,
  initialKeys,
  defaultOptions,
  readDisk,
} from '../src/ui/options'
import { Controller } from '../src/ui/input'
import { silent } from '../src/audio/mixer'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'

const game = () => new Arcade(new Bank(async () => new Surface()), silent)
const trigger = (...ids: number[]) => ids.reduce((v, i) => v | (1 << i), 0)
afterEach(() => vi.unstubAllGlobals())
it('turns a simultaneous chord into just the intended command', () => {
  for (const [a, b, expected] of [
    [6, 7, B.Guard],
    [2, 3, B.Super],
    [4, 5, B.Ult],
    [4, 7, B.Ex | B.Art],
  ]) {
    const chord = new PadChords()
    expect(chord.sample(trigger(a, b, 15), padDefault)).toBe(expected | B.Right)
    expect(chord.sample(trigger(a), padDefault)).toBe(0)
    expect(chord.sample(trigger(a), padDefault)).toBe(0)
    chord.sample(0, padDefault)
    expect(chord.sample(trigger(a), padDefault)).toBe(commands[padDefault.indexOf(a)])
  }
  const custom = padDefault.slice()
  custom[18] = 16
  expect(controllerInput(trigger(16), custom)).toBe(B.Guard)
})
it('keeps the second pad in seat two when the first pad is unplugged and replaced', () => {
  const pad = (id: string, btn: number) => ({
    connected: true,
    id,
    axes: [0, 0],
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === btn })),
  })
  const list: [ReturnType<typeof pad> | null, ReturnType<typeof pad>] = [pad('A', 0), pad('B', 1)]
  const dom = {
    addEventListener() {},
    classList: { toggle() {} },
    appendChild() {},
    style: {},
    dataset: {},
    offsetHeight: 0,
  }
  vi.stubGlobal('navigator', { getGamepads: () => list })
  vi.stubGlobal('window', { ...dom, innerWidth: 960, innerHeight: 540 })
  vi.stubGlobal('document', { ...dom, body: dom, getElementById: () => dom, createElement: () => ({ ...dom }) })
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('getComputedStyle', () => ({
    paddingLeft: '0',
    paddingRight: '0',
    paddingTop: '0',
    paddingBottom: '0',
  }))
  const a = game()
  const input = new Controller(a, dom as unknown as HTMLCanvasElement, () => {})
  a.mode = 'versus'
  a.screen = 'fight'
  expect(input.sample()).toEqual([B.LP, B.LK])
  list[0] = null
  input.sample()
  expect(a.screen).toBe('pause')
  a.tap('back')
  expect(input.sample()).toEqual([0, B.LK])
  list[0] = pad('C', 4)
  expect(input.sample()).toEqual([B.HP, B.LK])
})
it('prevents accidental cross-player bindings and supports the laptop profile', () => {
  const a = game()
  a.go('keys')
  a.tap('right')
  a.tap('color')
  expect(a.options.keys[1]).toEqual(laptopKeys)
  a.tap('ok', 4)
  a.bind('KeyJ')
  expect(a.options.keys[1]).toEqual(laptopKeys)
  expect(a.binding).toBe(4)
  a.bind('KeyZ')
  expect(a.options.keys[1][4]).toBe('KeyZ')
  a.tap('reset')
  expect(a.options.keys[1]).toEqual(initialKeys[1])
  a.tap('right')
  a.tap('ok', 18)
  a.bindPad(9)
  expect(a.binding).toBe(-1)
  expect(a.options.pad[18]).toBe(-1)
  a.tap('ok', 18)
  a.bindPad(6)
  expect(a.options.pad).toEqual(padDefault)
  expect(a.binding).toBe(18)
  a.bindPad(16)
  expect(a.options.pad[18]).toBe(16)
})
it('sanitizes saved controls, accessibility and progress', () => {
  const opts = defaultOptions()
  opts.pad[5] = 1
  opts.keys[0][3] = 'ArrowDown'
  opts.contrast = true
  opts.reads = false
  opts.music = 500
  vi.stubGlobal('localStorage', {
    getItem: () => JSON.stringify({ opts, save: { unlocked: [23, 23, -1, 43], arena: 55, wins: 9 } }),
  })
  const { opts: loaded, save } = readDisk('es-MX')
  expect(loaded.keys).toEqual(initialKeys)
  expect(loaded.pad).toEqual(padDefault)
  expect(loaded.contrast).toBe(true)
  expect(loaded.reads).toBe(false)
  expect(loaded.music).toBe(5)
  expect(save.unlocked).toEqual([23])
  expect(save.arena).toBe(26)
  expect(save.wins).toBe(9)
})
it('renders the held guard before contact, then aligns damage, attack frame and overlay', () => {
  const g = match({ immediate: true })
  const [a, b] = g.players
  b.x = a.x + 32 * U
  step(g, B.Guard)
  expect(animation(a).pose).toBe('guard')
  step(g, B.Guard | B.Down)
  expect(animation(a).pose).toBe('lowguard')
  step(g, B.LP)
  const move = moves(a.id)[M.LP]
  for (let i = 0; i < move.start; i++) {
    expect(hitbox(a, visualTick(a))).toBeNull()
    step(g)
  }
  expect(g.stop).toBeGreaterThan(0)
  expect(animation(a).frame).toBe(clips.lp.impact)
  const visual = hitbox(a, visualTick(a))
  expect(visual).toBeTruthy()
  step(g)
  expect(hitbox(a, visualTick(a))).toEqual(visual)
})
it('requires a real art before each Eternal Recurrence and never spends the EX cost twice', () => {
  const g = match({ ids: [11, 0], immediate: true, lesson: true }),
    p = g.players[0]
  const echo = B.Art | B.Left
  step(g, echo)
  expect(p.act).not.toBe('attack')
  step(g)
  step(g, B.Art)
  for (let i = 0; i < 45; i++) step(g)
  expect(p.lastArt).toBe(M.S1)
  step(g, echo | B.Ex)
  expect(p.ex).toBe(true)
  expect(p.logos).toBe(100)
  expect(p.move).toBe(M.S1)
  for (let i = 0; i < 45; i++) step(g)
  step(g, echo)
  expect(p.act).not.toBe('attack')
})
