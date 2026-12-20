// Groups of four specials, then a super and a finale. Each offset falls on
// a sample at 22050 Hz. Short silence at the cut avoids clicks after resampling.
export const cueMillis = [0, 320, 640, 960, 1280, 1800, 2600] as const
export function cueRange(slot: number): [number, number] {
  const a = cueMillis[slot],
    b = cueMillis[slot + 1]
  if (a === undefined || b === undefined) throw Error('Unknown special cue ' + slot)
  return [a / 1000, (b - a) / 1000]
}
