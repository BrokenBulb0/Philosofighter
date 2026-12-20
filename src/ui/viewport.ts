// Dimensions in CSS pixels after safe-area insets. On small landscape
// phones two separate banks of buttons flank the entire fight canvas.
export function viewport(
  width: number,
  height: number,
  bar: number,
  touch: boolean,
  playing: boolean,
  limit = 0,
) {
  const w = Math.max(1, width),
    h = Math.max(1, height)
  const side = touch && playing && w >= 552 && w / h > 1.32 && h <= 560
  const rail = side ? Math.floor(Math.min(185, Math.max(114, w * 0.204))) : 0
  const bottom = side ? 56 : Math.max(0, Math.min(bar || 0, h - 1))
  const ratio = Math.min((w - 2 * rail) / 320, (h - bottom) / 180)
  // Whole-number scaling is preferred when space allows. On a phone,
  // filling the available width gives small labels and targets more room.
  const zoom = Math.min(limit || 99, ratio < 1 || (touch && ratio < 2.35) ? ratio : Math.floor(ratio))
  const px = Math.max(1, Math.floor(320 * zoom + 0.0001)),
    py = Math.max(1, Math.round((px * 9) / 16))
  return { side, rail, width: px, height: py, bottom }
}
