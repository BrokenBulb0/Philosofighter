// Without the mobile deck, prefer a whole number of pixels per texel.
export function viewport(width: number, height: number, limit = 0) {
  const ratio = Math.min(Math.max(1, width) / 320, Math.max(1, height) / 180)
  const zoom = Math.min(limit || 99, ratio < 1 ? ratio : Math.floor(ratio))
  const px = Math.max(1, Math.floor(320 * zoom + 0.0001))
  return { width: px, height: Math.max(1, Math.round((px * 9) / 16)) }
}
