import { Sound } from './effects'
import { delay, hz, master, samples } from './chip'
import { cueMillis } from './cuepoints'
import { moves, M } from '../core/moves'

// One interval pattern per school. Rhythm, articulation and instrumentation
// follow the prop or the idea behind the move. The paid techniques quote a
// longer version of the same phrase during the freeze.
const motifs = [
  [62, 69, 65, 74],
  [50, 57, 62, 69],
  [60, 64, 67, 72],
  [55, 50, 53, 48],
  [66, 78, 65, 77],
  [62, 64, 69, 71],
  [58, 60, 58, 63],
  [69, 62, 69, 62],
  [62, 65, 67, 74],
  [60, 66, 67, 72],
  [38, 45, 50, 53],
  [50, 57, 62, 65],
  [53, 52, 48, 46],
  [62, 72, 61, 74],
  [62, 64, 66, 69, 71],
  [57, 64, 69, 64],
  [65, 64, 58, 57],
  [57, 60, 64, 69],
  [59, 59, 66, 65],
  [60, 61, 67, 66],
  [45, 52, 50, 57],
  [50, 62, 69, 74],
  [55, 62, 68, 74],
  [50, 50, 57, 50],
  [62, 65, 61, 64],
  [50, 49, 43, 38],
]
export const signals = [
  'Question and response',
  'Crystal overtones',
  'Four wooden taps',
  'Jar and lantern',
  'Split plucked string',
  'Polished glass',
  'Delayed repetition',
  'Pocket watch',
  'Wind and leaves',
  'Opposed intervals',
  'Printing press',
  'Thunder and ascent',
  'Pendulum',
  'Chapel bell',
  'Five resonant chimes',
  'Water drops',
  'Typewriter',
  'Breaking links',
  'Watchtower siren',
  'Film projector',
  'Double shuttle',
  'Pure ratios',
  'Fire and lyre',
  'Held drone',
  'Quill and seal',
  'Falling harmonic',
]
export function renderCues(id: number) {
  const all = new Float32Array(samples(cueMillis[6] / 1000))
  for (let k = 0; k < 6; k++) {
    const length = cueMillis[k + 1] - cueMillis[k] - 6
    const f = new Sound(length, 1377 + id * 257 + k * 41)
    const m = moves(id)[M.S1 + k],
      paid = k >= 4,
      part = k % 4
    const melody = motifs[id],
      key = melody[part],
      fund = hz(key)
    const echo = (time: number, n: number, amp: number, offset = 0) =>
      f.part(time, n, 'tri', hz(key + offset), hz(key + offset), amp, 3.2, 2)
    const wind = (time: number, span: number, from: number, to: number, a = 0.3) =>
      f.part(time, span, 'noise', from, to, a, 1.84, 9)
    const bell = (time: number, ratio = 1, a = 0.65) =>
      f.metal(time, Math.min(length - time, 330), fund * ratio, a)
    const tap = (time: number, freq: number, gain = 0.55) => {
      f.part(time, 59, 'tri', freq, freq * 0.55, gain, 5)
      f.part(time, 23, 'noise', 8200, 860, gain * 0.54, 4)
    }
    const short = (time: number, n: number, tone: number, vol = 0.5) =>
      f.part(time, n, 'thin', tone, tone, vol, 2.4)
    // Shared low-frequency start cues tell a block apart from a forward burst.
    if (m.kind === 'counter' || m.kind === 'ward') {
      f.part(0, 102, 'tri', 682, 171, 0.4, 3)
      wind(6, 104, 13000, 470, 0.22)
    } else if (m.kind === 'throw') {
      f.impact(0, 91, 1.15, 0.48)
      wind(30, 112, 1250, 8400, 0.3)
    } else if (m.kind === 'shift' || m.kind === 'illusion' || m.kind === 'reveal') {
      wind(0, 215, 13700, 430, 0.28)
      f.part(34, 145, 'tri', 312, 73, 0.38, 3)
    } else if (m.kind === 'trap' || m.kind === 'shot') {
      f.part(1, 152, 'tri', 64, 277, 0.45, 1)
      wind(0, 174, 820, 6300, 0.27)
    } else {
      f.part(0, 133, 'tri', 184, 49, 0.61, 2)
      wind(0, 134, 1170, 11300, 0.29)
    }
    switch (id) {
      case 0:
        f.part(0, 108, 'pulse', fund * 0.58, fund, 0.35, 2)
        short(94 + part * 12, 91, fund * 1.5, 0.29)
        echo(126, 144, 0.51, 7)
        break
      case 1:
        for (const [i, n] of [1, 1.5, 2, 3].entries()) bell(5 + i * 36, n, part === 0 ? 0.19 : 0.34)
        if (!part) f.part(0, 265, 'tri', 120, 46, 0.65, 1.15)
        break
      case 2:
        for (let i = 0; i < (part === 1 ? 4 : 2); i++) tap(4 + i * 55, fund * (1 + i / 6), 0.71)
        echo(11, 194, 0.32)
        break
      case 3:
        if (part === 1) {
          bell(0, 4)
          bell(57, 5, 0.37)
          wind(68, 190, 380, 15712, 0.17)
        } else if (!part) for (let j = 0; j < 5; j++) tap(j * 55, 265 - j * 18, 0.77)
        else f.part(1, 185, 'pulse', fund * 1.1, part === 2 ? 65 : 146, 0.31, 2)
        break
      case 4:
        short(0, 182, fund * 0.5, 0.33)
        short(27, 193, fund * 0.502, 0.25)
        f.part(73, 171, 'tri', fund, part % 2 ? fund / 2 : fund * 2, 0.45, 2.1)
        break
      case 5:
        for (let j = 0; j < 3; j++)
          f.part(22 * j, 243, 'sin', fund * (2 + j), fund * (2 + j) * 1.006, 0.42 / (1 + j * 0.5), 3.2)
        if (!part) for (let j = 0; j < 5; j++) tap(j * 43, 1520 - j * 110, 0.31)
        break
      case 6:
        for (let i = 0; i < 3; i++) short([0, 64, part === 1 ? 191 : 128][i], 73, fund, 0.44 - i * 0.06)
        echo(51, 204, 0.37, -7)
        break
      case 7:
        for (let i = 0; i < 3; i++) {
          tap(i * 106, 1850 - (i % 2) * 690, 0.42)
          f.metal(i * 106, 57, (i + part) % 2 ? 1039 : 1580, 0.52)
        }
        if (part === 1) echo(8, 303, 0.28)
        break
      case 8:
        for (let i = 0; i < 7; i++) wind(i * 30, 93, 3200 + i * 1350, 960 + i * 247, 0.25)
        f.part(13, 231, 'tri', fund * 0.56, fund * 1.2, 0.41, 1.5, 18)
        break
      case 9:
        f.part(0, 117, 'pulse', fund / 2, fund, 0.28, 1.2)
        f.part(45, 110, 'pulse', fund * 1.5, fund, 0.23, 1.2)
        echo(114, 181, 0.52, 7)
        break
      case 10:
        f.impact(0, 107, 1.51, 0.58)
        f.metal(47, 128, 318 + 31 * part, 0.4)
        wind(70, 74, 7700, 1250, 0.63)
        tap(148, fund, 0.87)
        if (part === 2) for (let j = 0; j < 3; j++) f.metal(111 + j * 44, 99, 1198 - j * 169, 0.47)
        break
      case 11:
        if (part === 2) {
          // Recurrence repeats an identical interval half a beat later.
          for (const at of [0, 135]) {
            f.arpeggio(at, 36, [62, 69, 62], 0.52, 'pulse')
            f.part(at, 124, 'tri', 205, 90, 0.68, 2)
          }
        } else if (part === 3) {
          wind(0, 203, 560, 12800, 0.69)
          f.part(0, 135, 'pulse', 640, 90, 0.36, 1.52)
          tap(154, 104, 0.82)
        } else if (part === 1) {
          wind(0, 244, 13500, 244, 0.76)
          for (const [j, v] of [137, 79, 58].entries()) f.part(j * 52, 139, 'tri', v * 1.5, v, 0.71, 2.9)
          f.part(3, 202, 'thin', fund / 2, 46, 0.3, 1.72)
        } else {
          f.arpeggio(15, 43, melody, 0.46, 'thin')
          f.part(0, 258, 'tri', 61, 329, 0.72, 1.4)
          wind(0, 252, 480, 9700, 0.42)
        }
        break
      case 12:
        bell(0, 2, 0.35)
        bell(158, 1.5, 0.29)
        f.part(0, 284, 'tri', fund, fund * 0.42, 0.54, 1.76)
        break
      case 13:
        bell(0, 1, 0.62)
        bell(25, 1.498, 0.39)
        f.part(12, 198, 'thin', 113, part === 0 ? 1371 : fund, 0.25, 2.2)
        break
      case 14:
        for (let j = 0; j < 5; j++) f.metal(6 + j * 41, 129, hz(melody[(part + j) % 5]) * 1.52, 0.33)
        break
      case 15:
        for (let j = 0; j < 4; j++) {
          const x = fund * (1.15 + j * 0.24)
          f.part(46 * j, 103, 'sin', x * 0.52, x * 1.77, 0.52, 2.5, 6)
        }
        wind(31, 255, 5800, 682, 0.24)
        break
      case 16:
        for (let j = 0; j <= part; j++) tap(j * 40, 1423, 0.5)
        f.metal(43 * part + 34, 149, fund * 2, 0.42)
        break
      case 17:
        for (let j = 0; j < 4; j++) {
          f.metal(29 * j, 124, fund * (1 + j * 0.44), 0.39)
          wind(29 * j + 14, 58, 12570, 2030, 0.26)
        }
        if (part === 2) f.impact(96, 189, 1.17, 0.41)
        break
      case 18:
        f.part(0, 121, 'thin', fund, fund * 1.54, 0.33, 1)
        f.part(121, 125, 'thin', fund * 1.54, fund, 0.23, 2)
        if (!part) tap(0, 1100)
        break
      case 19:
        for (let j = 0; j < 6; j++) {
          tap(j * 37, 615 + (j % 2) * 361, 0.44)
          if (j === part || j === part + 2) short(j * 37, 34, fund * (1 + j / 3), 0.39)
        }
        break
      case 20:
        for (let j = 0; j < 2; j++) {
          f.impact(j * 125, 101, 1.5 - j * 0.4, 0.37)
          f.metal(j * 125 + 9, 135, fund * (3 + j), 0.41)
        }
        break
      case 21:
        for (const [i, ratio] of [1, 2, 3 / 2, 4 / 3].entries())
          f.part(i * 46, 148, 'tri', fund * ratio, fund * ratio, 0.59, 2.32)
        break
      case 22:
        for (let j = 0; j < 11; j++) wind(j * 19, 33, 15844, 1304 + 871 * (j % 3), 0.53)
        if (part === 2) f.arpeggio(3, 42, melody, 0.27)
        else f.part(9, 181, 'pulse', fund, 79, 0.33, 2)
        break
      case 23:
        f.part(0, 302, 'tri', fund, fund, 0.58, 1.43)
        f.part(0, 273, 'pulse', fund * 1.5, fund * 1.5, 0.27, 2.4)
        tap(7, 136)
        break
      case 24:
        wind(0, 77, 17500, 3700, 0.32)
        wind(47, 74, 2100, 13610, 0.33)
        if (part === 2) {
          short(27, 92, fund, 0.4)
          short(106, 96, fund * 2, 0.33)
        } else {
          tap(109, 317, 0.72)
          bell(111, 1.25, 0.37)
        }
        break
      case 25:
        f.part(0, 307, 'tri', fund, 32, 0.73, 0.96)
        f.part(9, 253, 'pulse', fund * 1.52, 41, 0.28, 1.86)
        wind(0, 249, 5680, 193, 0.36)
        break
    }
    if (paid) {
      f.arpeggio(
        108,
        k === 5 ? 77 : 54,
        k === 5 ? [...melody, ...melody.slice().reverse()] : melody,
        0.39,
        k === 5 ? 'thin' : 'pulse',
      )
      f.part(126, length - 127, 'tri', hz(melody[0]), 48, 0.46, 1.3, 60)
    }
    delay(f.pcm, [
      [0.058, 0.17],
      [0.097, 0.092],
    ])
    const level = paid ? 0.09 : 0.146
    const pcm = master(f.pcm, paid ? 0.58 : 0.79, level, 0.75, 0.85, true)
    all.set(pcm, samples(cueMillis[k] / 1000))
  }
  return all
}
