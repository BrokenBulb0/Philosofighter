import type { Surface, Texture } from './pixels'

/** Immutable stage art. Keep horizontal spans of solid pixels so parallax
 * skips transparent sky and never has to unpack alpha in the draw loop.
 * Entries vanish with the Bank's stage textures. */
const planes = new WeakMap<Texture, Uint32Array>()
export function preparePlane(img: Texture) {
  let cached = planes.get(img)
  if (cached) return cached
  const spans: number[] = []
  for (let y = 0; y < img.h; y++) {
    const start = y * img.w
    let x = 0
    while (x < img.w) {
      while (x < img.w && img.data[start + x] < 0x80000000) x++
      const first = x
      while (x < img.w && img.data[start + x] >= 0x80000000) x++
      if (x > first) spans.push(y, first, x)
    }
  }
  cached = new Uint32Array(spans)
  planes.set(img, cached)
  return cached
}

export function plane(s: Surface, img: Texture, left: number) {
  const segments = preparePlane(img)
  const from = img.data,
    to = s.data,
    right = left + s.w
  for (let n = 0; n < segments.length; n += 3) {
    const y = segments[n]
    if (y >= s.h) break
    const x = Math.max(left, segments[n + 1]),
      end = Math.min(right, segments[n + 2])
    let src = y * img.w + x,
      dst = y * s.w + x - left
    const bound = src + end - x
    // Avoid allocating a temporary typed array on every row.
    while (src + 8 <= bound) {
      to[dst] = from[src]
      to[dst + 1] = from[src + 1]
      to[dst + 2] = from[src + 2]
      to[dst + 3] = from[src + 3]
      to[dst + 4] = from[src + 4]
      to[dst + 5] = from[src + 5]
      to[dst + 6] = from[src + 6]
      to[dst + 7] = from[src + 7]
      src += 8
      dst += 8
    }
    while (src < bound) to[dst++] = from[src++]
  }
}
