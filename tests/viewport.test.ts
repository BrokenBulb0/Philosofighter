import { it, expect } from 'vitest'
import { viewport } from '../src/ui/viewport'
import { type Box, deckLayout, directionAt, resourceBand } from '../src/ui/touch-layout'
import { deckArt, deckBase } from '../src/art/touch'
import { B } from '../src/core/buttons'
const intersect = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

it('keeps the whole game and all buttons accessible with or without fullscreen', () => {
  let count = 0
  const sizes = [
    [320, 568],
    [320, 525],
    [390, 844],
    [375, 627],
    [667, 330],
    [844, 390],
    [560, 325],
    [768, 1024],
    [1024, 768],
    [480, 300],
    [932, 430],
    [740, 360],
    [915, 412],
    [430, 932],
    [375, 667],
    [844 - 94, 390 - 21],
    [812 - 88, 375 - 21],
  ]
  for (let i = 0; i < 150; i++) sizes.push([320 + ((813 * i) % 1019), 252 + ((53 * i) % 750)])
  for (const [w, h] of sizes)
    for (const play of [true, false])
      for (const full of [true, false])
        for (const cap of [0, 1, 3]) {
          const { game, slots } = deckLayout(w, h, play, 1, full, cap)
          const rects: Box[] = [game, ...slots]
          for (const [n, r] of rects.entries()) {
            if (r.x < 0 || r.y < 0 || r.w <= 0 || r.h <= 0 || r.x + r.w > w || r.y + r.h > h)
              throw Error('Offscreen ' + JSON.stringify([w, h, play, n, r]))
            const hit = rects.slice(0, n).find((v) => intersect(r, v))
            if (hit) throw Error('Overlap ' + JSON.stringify([w, h, r, hit]))
          }
          expect(slots.length).toBe((play ? 24 : 10) + Number(full))
          expect(Math.abs(game.h - (game.w * 9) / 16)).toBeLessThanOrEqual(0.5)
          count++
        }
  expect(count).toBe(2004)
})
it('uses large two-thumb targets and exposes every combat action on phones', () => {
  for (const [w, h] of [
    [390, 780],
    [320, 525],
    [667, 375],
    [844, 390],
    [750, 345],
    [932, 400],
  ]) {
    const d = deckLayout(w, h, true)
    expect(Math.min(...d.slots.map((v) => Math.min(v.w, v.h)))).toBeGreaterThanOrEqual(44)
    expect(d.slots.reduce((m, s) => m | s.key.mask, 0)).toBe((1 << 19) - 1)
    expect(d.slots.find((v) => v.key.label === 'EX')?.key.mask).toBe(B.Art | B.Ex)
    for (const t of d.slots.filter((v) => v.key.group === 'arrows')) {
      expect(directionAt(d.slots, t.x + t.w / 2, t.y + t.h / 2)).toBe(t.key)
    }
    expect(directionAt(d.slots, 10000, 10000)).toBeUndefined()
  }
})
it('changes key highlights only at the actual Logos thresholds and on contact', () => {
  expect([0, 24, 25, 49, 50, 99, 100].map(resourceBand)).toEqual([0, 0, 25, 25, 50, 50, 100])
  const d = deckLayout(844, 390, true),
    base = deckBase(d)
  const blank = deckArt(d, new Set(), 0, base)
  const zoom = deckArt(d, new Set(), 50, base)
  const pressed = deckArt(d, new Set([d.slots.find((v) => v.key.mask === B.HP)!.key]), 50, base)
  expect(zoom.data.some((value, i) => value !== blank.data[i])).toBe(true)
  expect(zoom.data.some((value, i) => value !== pressed.data[i])).toBe(true)
})
it('uses integer scaling when available on desktop, observes the manual cap and fits small windows', () => {
  for (const [w, h, n, scale] of [
    [1440, 900, 0, 4],
    [1280, 720, 0, 4],
    [1920, 1080, 3, 3],
    [2560, 1440, 0, 8],
    [245, 148, 0, 245 / 320],
  ]) {
    const r = viewport(w, h, n)
    expect(r.width).toBe(320 * scale)
  }
})
