import { delay, hz, master, pulse, sampleRate, samples, shiftRegister, TAU, tri } from './chip'

const ms = (duration: number) => samples(duration / 1000)
type Wave = 'tri' | 'pulse' | 'thin' | 'noise' | 'sin'

// Frequencies slide geometrically. A short onset preserves a sharp transient
// without having to begin a sample with a full-amplitude step.
export class Sound {
  pcm: Float32Array
  noise: () => number
  constructor(duration: number, seed: number) {
    this.pcm = new Float32Array(ms(duration))
    this.noise = shiftRegister(seed)
  }

  part(
    at: number,
    duration: number,
    kind: Wave,
    start: number,
    end: number,
    level: number,
    decay = 4,
    rise = 0.7,
  ) {
    const offset = ms(at)
    const length = Math.min(ms(duration), this.pcm.length - offset)
    let step = start / sampleRate
    const slide = (end / start) ** (1 / length)
    const attack = Math.max(1, ms(rise))
    const fall = Math.exp(-decay / length)
    const release = Math.min(ms(4), Math.max(1, length >> 3))
    let phase = kind === 'tri' ? 0.25 : 0
    let value = this.noise()
    for (let n = 0; n < length; n++) {
      if (kind === 'tri') value = tri(phase)
      else if (kind === 'sin') value = Math.sin(TAU * phase)
      else if (kind !== 'noise') value = pulse(phase, step, kind === 'thin' ? 0.125 : 0.25)
      this.pcm[offset + n] += value * level * Math.min(1, n / attack, (length - n) / release)
      step *= slide
      level *= fall
      phase += step
      if (phase >= 1) {
        phase--
        if (kind === 'noise') value = this.noise()
      }
    }
  }

  // Short, front-loaded impact. The high crack and the body have separate envelopes.
  impact(at: number, duration: number, size: number, level = 1) {
    this.part(at, 17, 'noise', 19200, 2800, 0.58 * level, 2.7)
    this.part(at + 1, duration * 0.33, 'noise', 4700 / size, 390, 0.45 * level, 3)
    this.part(at + 2, duration * 0.28, 'tri', 480 / size, 83 / size, 0.44 * level, 2.8)
    this.part(at + 3, duration * 0.96, 'sin', 163 / size, 50 / size, 0.97 * level, 4.5)
  }

  metal(at: number, duration: number, pitch: number, level: number) {
    this.part(at, duration * 0.32, 'noise', 13000, 1900, 0.56 * level, 5.4)
    for (const [ratio, gain] of [
      [1, 0.79],
      [1.47, 0.37],
      [2.19, 0.22],
      [3.06, 0.1],
    ])
      this.part(at, duration, 'sin', pitch * ratio, pitch * ratio * 0.98, level * gain, 6.2)
  }

  arpeggio(at: number, step: number, keys: number[], level = 0.54, kind: Wave = 'pulse') {
    keys.forEach((key, i) => this.part(at + i * step, step * 0.94, kind, hz(key), hz(key), level, 0.94))
  }
}

type Recipe = [number, (f: Sound) => void, number?]
const recipes: Record<string, Recipe> = {
  move: [
    58,
    (f) => {
      f.arpeggio(0, 25, [74, 81], 0.35)
      f.part(2, 51, 'tri', 213, 157, 0.55)
    },
    0.52,
  ],
  select: [
    192,
    (f) => {
      f.arpeggio(0, 38, [74, 77, 81, 86], 0.5)
      f.part(0, 130, 'tri', 147, 294, 0.64, 1.8)
      f.metal(109, 83, 1174, 0.48)
    },
  ],
  cancel: [
    148,
    (f) => {
      f.arpeggio(0, 44, [69, 65, 61], 0.43)
      f.part(0, 143, 'tri', 241, 68, 0.69, 2.8)
    },
    0.68,
  ],
  light: [
    85,
    (f) => {
      f.impact(0, 81, 0.68)
      f.part(6, 45, 'thin', 269, 108, 0.13)
    },
    0.77,
  ],
  punch: [
    151,
    (f) => {
      f.impact(0, 143, 1)
      f.impact(21, 82, 0.79, 0.31)
      f.part(6, 127, 'noise', 1400, 195, 0.3, 5)
    },
  ],
  kick: [
    188,
    (f) => {
      f.part(0, 96, 'noise', 1850, 14800, 0.38, 2.3, 5)
      f.impact(7, 176, 1.12)
      f.part(15, 74, 'tri', 347, 109, 0.32)
      f.part(16, 137, 'noise', 6900, 890, 0.35, 3.7)
    },
  ],
  heavy: [
    273,
    (f) => {
      f.impact(0, 264, 1.35)
      f.impact(25, 149, 0.87, 0.56)
      f.part(9, 197, 'noise', 6500, 347, 0.45)
      f.part(6, 170, 'pulse', 114, 48, 0.26)
      f.part(74, 182, 'sin', 67, 42, 0.25)
    },
    0.98,
  ],
  block: [
    133,
    (f) => {
      f.impact(0, 119, 0.82, 0.5)
      f.metal(1, 123, 443, 0.68)
      f.part(7, 113, 'noise', 7700, 1124, 0.32)
    },
  ],
  perfect: [
    384,
    (f) => {
      f.metal(0, 334, 1174, 0.73)
      f.metal(24, 360, 1760, 0.31)
      f.part(0, 153, 'tri', 337, 104, 0.6)
      f.arpeggio(15, 32, [74, 81, 86, 93], 0.17, 'thin')
    },
  ],
  counter: [
    368,
    (f) => {
      f.impact(0, 222, 1.11)
      f.metal(4, 292, 786, 0.47)
      f.part(28, 287, 'pulse', 198, 1570, 0.27, 2.9)
      f.part(35, 291, 'noise', 14400, 1150, 0.49, 4.4)
    },
  ],
  jump: [
    178,
    (f) => {
      f.part(0, 153, 'tri', 116, 440, 0.82, 2.1)
      f.part(0, 175, 'noise', 660, 7300, 0.27, 3.9)
      f.part(29, 119, 'thin', 309, 650, 0.067, 2.6)
    },
    0.55,
  ],
  dash: [
    138,
    (f) => {
      f.part(0, 135, 'noise', 2300, 14700, 0.57, 3.5, 8)
      f.part(9, 124, 'noise', 9400, 1700, 0.4, 3.1, 10)
      f.part(7, 103, 'tri', 224, 62, 0.47)
    },
    0.66,
  ],
  land: [
    118,
    (f) => {
      f.impact(0, 116, 1.24, 0.61)
      f.part(16, 83, 'noise', 1833, 418, 0.35)
    },
    0.51,
  ],
  throw: [
    364,
    (f) => {
      f.impact(0, 123, 0.97)
      f.part(23, 264, 'noise', 892, 7500, 0.39, 1, 71)
      f.part(34, 290, 'tri', 98, 442, 0.53, 2.9, 17)
      f.part(142, 217, 'tri', 336, 61, 0.48)
      f.part(152, 193, 'noise', 8850, 830, 0.4)
    },
  ],
  tech: [
    254,
    (f) => {
      f.metal(0, 172, 678, 0.5)
      f.part(0, 117, 'pulse', 369, 91, 0.37)
      f.part(64, 178, 'thin', 309, 1200, 0.29)
      f.part(53, 157, 'noise', 10240, 2800, 0.44)
      f.part(0, 141, 'tri', 213, 72, 0.64)
    },
  ],
  shot: [
    292,
    (f) => {
      f.part(0, 261, 'pulse', 924, 123, 0.48, 3)
      f.part(19, 255, 'thin', 1320, 175, 0.23, 3.7)
      f.part(0, 235, 'noise', 8700, 1900, 0.47)
      f.part(0, 241, 'tri', 216, 73, 0.69)
    },
  ],
  special: [
    416,
    (f) => {
      f.arpeggio(0, 27, [50, 57, 62, 65, 69, 74], 0.23, 'thin')
      f.part(1, 318, 'tri', 128, 51, 0.83)
      f.part(6, 336, 'noise', 1450, 13620, 0.47, 1.9, 26)
      f.part(128, 286, 'pulse', 646, 125, 0.36)
      f.metal(139, 250, 875, 0.31)
    },
  ],
  super: [
    729,
    (f) => {
      f.metal(0, 339, 623, 0.46)
      f.part(0, 386, 'tri', 83, 292, 0.65, 1.1)
      f.arpeggio(0, 29, [50, 57, 62, 65, 69, 74, 77, 81, 86], 0.29)
      f.part(0, 286, 'noise', 630, 17500, 0.53, 0.36, 193)
      f.impact(287, 412, 1.38)
      f.part(289, 433, 'thin', 1250, 78, 0.27)
      f.part(323, 391, 'noise', 10800, 143, 0.46)
    },
  ],
  ultimate: [
    1270,
    (f) => {
      f.metal(0, 470, 1046, 0.53)
      f.part(0, 603, 'tri', 42, 138, 0.72, 0.54, 82)
      f.part(0, 600, 'noise', 211, 14660, 0.55, 0.22, 379)
      f.arpeggio(61, 34, [44, 45, 56, 57, 68, 69, 80, 81], 0.27)
      f.arpeggio(333, 32, [82, 81, 82, 81, 82, 81, 82, 81], 0.24, 'thin')
      f.impact(653, 558, 1.4)
      f.part(653, 607, 'noise', 19810, 170, 0.71, 5.2)
      f.part(670, 560, 'pulse', 449, 45, 0.36, 3.9)
      f.metal(655, 607, 585, 0.47)
      delay(f.pcm, [
        [0.091, 0.21],
        [0.164, 0.11],
      ])
    },
    0.97,
  ],
  ko: [
    1090,
    (f) => {
      f.impact(0, 698, 1.37)
      f.part(0, 965, 'tri', 97, 36, 0.7)
      f.part(17, 768, 'noise', 16400, 216, 0.58, 5.3)
      f.part(3, 648, 'pulse', 292, 55, 0.3)
      f.metal(7, 742, 406, 0.45)
      delay(f.pcm, [
        [0.144, 0.28],
        [0.295, 0.17],
      ])
    },
  ],
  flawless: [
    1230,
    (f) => {
      f.arpeggio(0, 56, [62, 66, 69, 74, 78, 81, 86], 0.42)
      f.arpeggio(88, 56, [50, 54, 57, 62, 66, 69, 74], 0.51, 'tri')
      f.metal(396, 817, 1174, 0.72)
      f.part(395, 800, 'tri', 294, 294, 0.67, 4.2)
      delay(f.pcm, [[0.086, 0.17]])
    },
  ],
  countdown: [
    144,
    (f) => {
      f.part(0, 117, 'pulse', 880, 880, 0.36, 2.8)
      f.part(0, 140, 'tri', 220, 219, 0.61)
    },
    0.62,
  ],
  round: [
    499,
    (f) => {
      f.arpeggio(0, 86, [50, 57, 62], 0.36)
      f.part(0, 473, 'tri', 147, 146, 0.72)
      f.metal(169, 324, 587, 0.41)
    },
  ],
  bell: [
    885,
    (f) => {
      f.metal(0, 880, 718, 0.7)
      f.metal(11, 668, 1428, 0.26)
      f.part(0, 135, 'tri', 172, 98, 0.34)
    },
    0.72,
  ],
  unlock: [
    1124,
    (f) => {
      f.arpeggio(0, 71, [62, 69, 74, 77, 81, 82, 81, 86], 0.39, 'pulse')
      f.arpeggio(0, 142, [50, 57, 58, 57], 0.55, 'tri')
      f.metal(498, 615, 1174, 0.48)
      delay(f.pcm, [[0.079, 0.13]])
    },
  ],
  taunt: [
    281,
    (f) => {
      f.arpeggio(0, 54, [67, 72, 71, 67], 0.34, 'thin')
      f.part(0, 196, 'tri', 171, 149, 0.59)
      f.part(185, 87, 'pulse', 356, 290, 0.19)
    },
    0.59,
  ],
  grab: [
    136,
    (f) => {
      f.part(0, 110, 'noise', 450, 5500, 0.37, 1.4, 8)
      f.impact(11, 116, 0.67, 0.72)
      f.part(26, 90, 'tri', 294, 83, 0.57, 2.9)
    },
    0.78,
  ],
  clash: [
    291,
    (f) => {
      f.metal(0, 203, 1478, 0.46)
      f.metal(4, 209, 2093, 0.43)
      f.part(11, 263, 'noise', 12400, 780, 0.6, 4.4)
      f.part(4, 135, 'thin', 1396, 349, 0.2, 4.8)
    },
  ],
  armor: [
    193,
    (f) => {
      f.impact(0, 140, 1.08, 0.48)
      f.metal(4, 188, 294, 0.57)
      f.metal(11, 151, 440, 0.42)
    },
  ],
  focus: [
    254,
    (f) => {
      f.part(0, 236, 'tri', 147, 587, 0.62)
      f.arpeggio(12, 38, [62, 69, 72, 76, 81], 0.42, 'thin')
      f.metal(146, 104, 1760, 0.23)
    },
    0.56,
  ],
  phase: [
    1173,
    (f) => {
      f.impact(0, 425, 1.63, 0.76)
      f.part(0, 925, 'noise', 1577, 97, 0.55, 2.6)
      f.part(57, 956, 'tri', 342, 38, 0.74, 1.7, 56)
      f.arpeggio(95, 83, [69, 63, 62, 57, 51, 50, 45, 39, 38], 0.31)
      f.metal(425, 737, 294, 0.49)
    },
  ],
  fall: [
    314,
    (f) => {
      f.impact(0, 268, 1.49)
      f.impact(68, 139, 0.93, 0.42)
      f.part(8, 223, 'noise', 2110, 161, 0.4)
      f.part(69, 239, 'noise', 8190, 2223, 0.19)
    },
  ],
}

const loops = ['wind', 'fire', 'rain', 'water', 'crowd', 'machinery']
export const effects: string[] = [...Object.keys(recipes), ...loops]

function ambience(id: string, seed: number) {
  // Asymmetric beds keep incidental sounds off the metronome. Render an
  // extra half-second, then splice the tail over the attack at equal power.
  const seconds = id === 'machinery' ? 8 : id === 'crowd' ? 9.73 : 7.31
  const count = samples(seconds)
  const overlap = samples(0.5)
  const f = new Sound(seconds * 1000 + 500, seed)
  const pcm = f.pcm
  let low = 0,
    high = 0,
    mid = 0,
    slow = 0
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < pcm.length; i++) {
    const t = i / sampleRate,
      noise = 2 * rand() - 1
    low += 0.046 * (noise - low)
    mid += 0.22 * (noise - mid)
    high += 0.69 * (noise - high)
    slow += 0.007 * (low - slow)
    if (id === 'wind') {
      const gust = 0.56 + 0.22 * Math.sin(1.5 * t) + 0.16 * Math.sin(3.8 * t)
      pcm[i] = gust * (low * 2.1 + mid * 0.12 + slow * Math.sin(692 * t + 6 * Math.sin(3.7 * t)))
    } else if (id === 'fire') {
      pcm[i] = (0.64 + 0.22 * Math.sin(3.14 * t)) * (0.34 * mid + 0.086 * high + 0.71 * low)
    } else if (id === 'rain') {
      pcm[i] = (0.82 + 0.11 * Math.cos(3.34 * t)) * (0.28 * high + mid * 0.17 + slow)
    } else if (id === 'water') {
      pcm[i] = (0.55 + 0.28 * Math.sin(1.7 * t) + 0.14 * Math.sin(2.4 * t)) * (low + 0.33 * mid + 0.06 * high)
    } else if (id === 'crowd') {
      pcm[i] =
        (0.43 + 0.19 * Math.cos(2.8 * t) + 0.08 * Math.sin(1.2 * t)) * (0.83 * mid + 0.4 * low + 0.05 * high)
    } else {
      const revolutions = Math.sin(t * TAU * 2)
      pcm[i] =
        0.084 * Math.sin(t * TAU * 58) +
        0.055 * Math.sin(t * TAU * 116 + revolutions) +
        (0.23 + 0.07 * revolutions) * mid +
        0.13 * low
    }
  }
  if (id === 'machinery') {
    for (let at = 0; at < seconds * 1000 + 500; at += 500) {
      f.impact(at, 208, 1.26, 0.32)
      f.metal(at + 210, 120, 226, 0.22)
      f.part(at + 225, 234, 'noise', 7490, 2670, 0.096, 2.2, 23)
    }
  } else if (id === 'crowd') {
    for (let i = 0; i < 164; i++) {
      const pitch = 88 + 172 * rand(),
        duration = 93 + 386 * rand(),
        at = rand() * seconds * 1000
      for (let harmonic = 1; harmonic <= 4; harmonic++) {
        f.part(
          at,
          duration,
          'sin',
          pitch * harmonic,
          pitch * harmonic * (0.87 + rand() * 0.27),
          0.061 / harmonic,
          1.5,
          duration * 0.3,
        )
      }
    }
  } else if (id !== 'wind') {
    const drops = id === 'fire' ? 185 : id === 'rain' ? 887 : 94
    for (let i = 0; i < drops; i++) {
      const at = rand() * seconds * 1000
      if (id === 'water') {
        const start = 237 + rand() * 706
        f.part(at, 31 + 58 * rand(), 'sin', start, 2.39 * start, 0.039 + 0.087 * rand(), 3.8, 3)
      } else if (id === 'rain') {
        f.part(at, 6 + rand() * 27, 'noise', 3100 + 14200 * rand(), 1630, rand() * 0.22)
      } else {
        f.part(at, 9 + rand() * 31, 'noise', 2710 + rand() * 16274, 880, rand() * 0.51)
        f.part(at, 14, 'sin', 692, 57, 0.13)
      }
    }
  }
  for (let i = 0; i < overlap; i++) {
    const angle = (i / overlap) * TAU * 0.25
    pcm[i] = pcm[i] * Math.sin(angle) + pcm[count + i] * Math.cos(angle)
  }
  return master(pcm.slice(0, count), 0.35, 0.061, 0.71, 0.5)
}

/** Render a fresh effect or ambience buffer. Unknown ids get a single silent frame. */
export function sfx(id: string): Float32Array {
  const index = effects.indexOf(id)
  if (index < 0) return new Float32Array(1)
  const seed = 423 + 823 * index
  if (loops.includes(id)) return ambience(id, seed)
  const [duration, render, peak] = recipes[id]
  const f = new Sound(duration, seed)
  render(f)
  return master(f.pcm, peak ?? 0.9, 0.23, 0.81, 0.4)
}
