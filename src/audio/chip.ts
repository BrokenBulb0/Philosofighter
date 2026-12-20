// Monophonic voices accumulate into one offline mix. No AudioContext or wall-clock state.
export const sampleRate = 22_050
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
export const TAU = 2 * Math.PI
export const samples = (seconds: number) => Math.round(seconds * sampleRate)

// Average the on-time over this sample, including a possible phase wrap.
// Subtracting the pulse width removes the DC bias of a narrow duty cycle.
export function pulse(phase: number, step: number, duty: number) {
  const on = Math.max(0, Math.min(duty, phase + step) - phase) + Math.max(0, phase + step - 1)
  return (on / step - duty) * (duty === 0.125 ? 2.46 : duty === 0.25 ? 2.14 : 1.9)
}

// 32 sequencer positions, each using a four-bit amplitude.
export function tri(phase: number) {
  const position = (phase * 32) | 0
  return ((position > 15 ? 31 - position : position) - 7.5) / 7.5
}

export function shiftRegister(seed: number) {
  let state = seed & 0x7fff || 1
  return () => {
    state = (state >>> 1) | (((state ^ (state >>> 1)) & 1) << 14)
    return (state & 1) * 2 - 1
  }
}

// Offline mix only. Trim DC, tame the treble, preserve transients and leave
// headroom for simultaneous hits and commentary. Fade is inside the sample.
export function master(
  pcm: Float32Array,
  ceiling: number,
  target: number,
  tone = 0.72,
  fadeMs = 2,
  soft = false,
) {
  let lp = 0,
    dc = 0,
    peak = 0,
    energy = 0
  const edge = Math.max(1, samples(fadeMs / 1000))
  for (let i = 0; i < pcm.length; i++) {
    dc += 0.006 * (pcm[i] - dc)
    lp += tone * (pcm[i] - dc - lp)
    const value = lp * Math.min(1, i / edge, (pcm.length - 1 - i) / edge)
    pcm[i] = value
    peak = Math.max(peak, Math.abs(value))
    energy += value * value
  }
  const normalize = target / (Math.sqrt(energy / pcm.length) || 1)
  const gain = Math.min(ceiling / (peak || 1), normalize)
  if (soft && gain < normalize) {
    const knee = ceiling * 0.72,
      width = ceiling - knee
    for (let i = 0; i < pcm.length; i++) {
      const value = pcm[i] * normalize,
        excess = Math.abs(value) - knee
      pcm[i] = excess > 0 ? Math.sign(value) * (knee + (width * excess) / (width + excess)) : value
    }
  } else {
    for (let i = 0; i < pcm.length; i++) pcm[i] *= gain
  }
  return pcm
}

export function delay(pcm: Float32Array, taps: readonly [number, number][], circular = false) {
  const dry = pcm.slice()
  for (const [seconds, level] of taps) {
    const offset = Math.min(samples(seconds), dry.length)
    if (circular) for (let i = 0; i < offset; i++) pcm[i] += dry[dry.length - offset + i] * level
    for (let i = offset; i < pcm.length; i++) pcm[i] += dry[i - offset] * level
  }
}
