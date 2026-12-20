import { it, expect } from 'vitest'
import { Arcade } from '../src/ui/game'
import { silent } from '../src/audio/mixer'
import { Bank } from '../src/art/bank'
import { Surface } from '../src/art/pixels'
import { draw } from '../src/ui/draw'
import { mainItems } from '../src/ui/model'
import { summaries } from '../src/ui/front'
import { width, wrap } from '../src/art/font'
import { schools } from '../src/content/roster'
import { lessons } from '../src/content/lessons'
import { stages } from '../src/content/stages'
const make = () => new Arcade(new Bank(async () => new Surface(1, 1)), silent)
it('keeps the copy legible at native size in both languages', () => {
  const a = make()
  for (const l of [0, 1]) {
    a.options.lang = l
    for (const mode of mainItems) {
      expect(wrap(summaries[mode][l], 170, true).length, mode).toBeLessThanOrEqual(3)
      expect(width(a.label(mode), true), mode).toBeLessThanOrEqual(106)
    }
    for (const c of schools) {
      expect(width(c.name[l], false, 2), c.full).toBeLessThanOrEqual(144)
      expect(width('P1  ' + c.name[l], true), c.full).toBeLessThanOrEqual(81)
      expect(width(c.vessel[l] + '  /  ' + c.style[l], true), c.full).toBeLessThanOrEqual(143)
      expect(wrap(c.passive[l], 174, true).length, c.full).toBeLessThanOrEqual(3)
    }
    for (const task of lessons) expect(wrap(task.hint[l], 277, true).length).toBeLessThanOrEqual(2)
    for (const stage of stages) expect(width(stage.title[l])).toBeLessThanOrEqual(220)
  }
})
it('returns to the same selection after inspecting each locked school', () => {
  const a = make(),
    s = new Surface()
  a.startSelect('versus')
  a.choose(12)
  a.tap('ok')
  a.choose(8)
  for (let i = 0; i < 6; i++) {
    draw(s, a)
    expect(a.point(17 + 20 * i, 130)).toBe(true)
    expect([a.screen, a.cursor]).toEqual(['secrets', i])
    a.tap('back')
    expect([a.screen, a.cursor, a.pick, ...a.choices]).toEqual(['select', 8, 1, 12, 8])
  }
  a.save.unlocked = [21, 25]
  a.choose(19)
  a.tap('down')
  expect(a.active.id).toBe(25)
  a.tap('up')
  expect(a.active.id).toBe(19)
  a.tap('down')
  a.tap('left')
  expect(a.active.id).toBe(21)
})
it('supports stage shortcuts, wraps preview rail and never rerolls the same arena', () => {
  const a = make(),
    s = new Surface()
  a.stage = 26
  a.go('stage', 26)
  draw(s, a)
  a.point(205, 141)
  expect(a.stage).toBe(0)
  a.tap('up')
  expect(a.stage).toBe(22)
  for (let i = 0; i < 120; i++) {
    const previous = a.stage
    a.clock++
    a.tap('color')
    expect(a.stage).not.toBe(previous)
    expect(a.stage).toBe(a.cursor)
  }
})
it('changes difficulty inline without changing the selected mode', () => {
  const a = make()
  a.go('menu')
  a.tap('left')
  expect(a.options.difficulty).toBe(1)
  a.tap('left')
  expect(a.options.difficulty).toBe(0)
  a.tap('left')
  expect(a.options.difficulty).toBe(6)
  a.tap('ok')
  expect(a.mode).toBe('cpu')
  expect(a.screen).toBe('difficulty')
  a.tap('down')
  expect(a.cursor).toBe(0)
  a.tap('ok')
  expect(a.options.difficulty).toBe(0)
  expect(a.screen).toBe('select')
  a.tap('back')
  expect(a.screen).toBe('difficulty')
  a.tap('back')
  expect(a.screen).toBe('menu')
})

it('plays an idle CPU exhibition without modifying competitive progress or network state', async () => {
  const a = make()
  await a.boot()
  const before = JSON.stringify([a.save, a.stage, a.choices, a.palettes])
  const advance = async () => {
    for (let j = 0; j < 1270; j++) a.step()
    await new Promise((resolve) => setImmediate(resolve))
    for (let j = 0; j < 300; j++) a.step()
  }
  await advance()
  expect(a.exhibition.active).toBe(true)
  draw(new Surface(), a)
  a.point(93, 75)
  expect(a.screen).toBe('menu')
  expect(a.exhibition.active).toBe(false)
  expect(a.online.link.state).toBe('idle')
  expect(JSON.stringify([a.save, a.stage, a.choices, a.palettes])).toBe(before)
  a.go('title')
  a.options.safe = true
  await advance()
  expect(a.exhibition.active).toBe(false)
  a.options.safe = false
  a.online.invitation = true
  await advance()
  expect(a.exhibition.active).toBe(false)
})
it('keeps the entire Mozart opening on the title if requested, including muted profiles', async () => {
  const a = make(),
    s = new Surface(),
    preview: boolean[] = []
  a.sound = { ...silent, preview: (b) => preview.push(b) }
  a.options.music = 0
  await a.boot()
  draw(s, a)
  expect(a.point(24, 166)).toBe(true)
  expect(a.listening).toBe(true)
  for (let j = 0; j < 4000; j++) a.step()
  expect(a.exhibition.active).toBe(false)
  expect(a.options.music).toBe(0)
  a.tap('ok')
  expect(a.screen).toBe('menu')
  expect(preview).toEqual([true, false])
  expect(a.options.music).toBe(0)
})
