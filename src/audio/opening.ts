// The title choreography and offline score renderer use one musical clock.
export const openingBpm = 112
export const openingBars = [
  [1, 8],
  [41, 48],
  [53, 64],
] as const
export const openingSeconds =
  (openingBars.reduce((n, [start, end]) => n + end - start + 1, 0) * 240) / openingBpm
