import { describe, it, expect } from 'vitest'
import { Surface, mix, rgb } from '../src/art/pixels'
import { plane, preparePlane } from '../src/art/planes'

describe('identical pixels on fast stage paths', () => {
  it('skips transparent gaps, including clipped runs and the 127/128 alpha threshold', () => {
    const tile = new Surface(53, 11)
    for (let i = 0; i < tile.data.length; i++) {
      const a = [255, 128, 127, 0, 240][((i * 19) % 131) % 5]
      tile.data[i] = rgb(i % 256, (i * 7) % 256, (i * 3) % 256, a)
    }
    tile.rect(0, 0, tile.w, 1, 'abcdef')
    tile.rect(0, 2, tile.w, 1, 0)
    tile.rect(4, 4, 40, 3, 'ffbb33')
    expect(preparePlane(tile)).toBe(preparePlane(tile))
    for (const [w, h] of [
      [23, 15],
      [72, 6],
      [53, 11],
      [1, 1],
    ])
      for (const left of [-79, -22, -1, 0, 4, 17, 29, 30, 31, 52, 53, 75]) {
        const actual = new Surface(w, h),
          ref = new Surface(w, h)
        actual.clear('173541')
        ref.clear('173541')
        plane(actual, tile, left)
        ref.blit(tile, -left, 0)
        expect(actual.data).toEqual(ref.data)
      }
  })
  it('keeps integer blending exact over all channel values, even with a warm table or clipped region', () => {
    const s = new Surface(256, 6),
      target = new Surface(256, 6)
    for (const c of [rgb(255, 0, 57), rgb(9, 11, 209), rgb(0, 0, 0)])
      for (const n of [0, 1, 127, 128, 254, 255]) {
        for (let j = 0; j < s.data.length; j++)
          s.data[j] = target.data[j] = rgb(j & 255, 255 - (j & 255), (j * 17) & 255, j & 255)
        for (const [x, y, w, h] of [
          [-12, 1, 224, 4],
          [105, -1, 211, 5],
          [0, 5, 256, 12],
        ]) {
          s.veil(c, n, x, y, w, h)
          for (let i = 0; i < target.data.length; i++) {
            const a = i % 256,
              b = i >> 8
            if (a >= x && a < x + w && b >= y && b < y + h) target.data[i] = mix(target.data[i], c, n)
          }
        }
        expect(s.data).toEqual(target.data)
      }
  })
})
