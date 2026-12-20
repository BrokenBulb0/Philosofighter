import { it, expect } from 'vitest'
import { viewport } from '../src/ui/viewport'

it('keeps the full fight visible between touch controls and inside the viewport', () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [667, 375],
    [844, 390],
    [560, 325],
    [768, 1024],
    [1024, 768],
    [480, 300],
    [932, 430],
    [740, 360],
    [915, 412],
  ]) {
    const bar = Math.max(115, Math.min(198, Math.round(h * 0.26)))
    const game = viewport(w, h, bar, true, true)
    const { width, height, rail, bottom } = game
    expect(width + rail * 2).toBeLessThanOrEqual(w)
    expect(height + bottom).toBeLessThanOrEqual(h)
    expect(Math.abs(height - (width * 9) / 16)).toBeLessThanOrEqual(0.5)
    if (game.side) expect(rail).toBeGreaterThanOrEqual(114)
    expect(width).toBeGreaterThanOrEqual(320)
  }
})
it('uses integer scaling when available on desktop, observes the manual cap and fits small windows', () => {
  for (const [w, h, n, scale] of [
    [1440, 900, 0, 4],
    [1280, 720, 0, 4],
    [1920, 1080, 3, 3],
    [2560, 1440, 0, 8],
    [245, 148, 0, 245 / 320],
  ]) {
    const r = viewport(w, h, 0, false, true, n)
    expect(r.width).toBe(320 * scale)
    expect(r.rail).toBe(0)
  }
})
