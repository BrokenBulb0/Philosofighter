import { openingBpm, openingBars } from './opening'
import { delay, hz, master, pulse, sampleRate, samples, shiftRegister, TAU, tri } from './chip'
import { irae, lament, triumph, type Measure } from './partitura'

export { sampleRate }
export { effects, sfx } from './effects'
export { calls } from './announcer'

export type Theme = 'menu' | 'select' | 'battle' | 'final' | 'boss' | 'victory' | 'over'
export const themes: Theme[] = ['menu', 'select', 'battle', 'final', 'boss', 'victory', 'over']

type Setting = {
  bars: readonly Measure[]
  bpm: number
  accel?: number
  // Duty, sustain and release articulation of the first pulse.
  duty: number
  hold: number
  gate: number
  // Two accompaniment levels, then the amount of room return.
  inner: number
  drums: number
  room: number
  patterns: string[]
}
const span = (from: number, through: number) => irae.slice(from - 1, through)
const settings: Record<Theme, Setting> = {
  menu: {
    bars: openingBars.flatMap(([a, b]) => span(a, b)),
    bpm: openingBpm,
    duty: 0.5,
    hold: 0.73,
    gate: 0.98,
    inner: 0.54,
    drums: 0.46,
    room: 0.22,
    patterns: ['K.......t.......', '....t.t.t.t.t.t.', 'K...x...t...x...', 'K.....t.t...t.tt'],
  },
  select: {
    bars: [...span(53, 56), ...span(1, 8), ...span(57, 64)],
    bpm: 186,
    duty: 0.25,
    hold: 0.46,
    gate: 0.8,
    inner: 0.72,
    drums: 0.9,
    room: 0.075,
    patterns: ['K.x.S.xk..K.S.x.', 'K.xkS..xK..kS.xo', 'K.x.S..k..K.S.xx', 'K.k.S.xk..k.S.ss'],
  },
  battle: {
    bars: irae,
    bpm: 178,
    duty: 0.25,
    hold: 0.72,
    gate: 0.93,
    inner: 0.68,
    drums: 1,
    room: 0.1,
    patterns: ['K.x.S.x.K.k.S.ox', 'K.xkS.x.K..kS.x.', 'K.x.S.xkK.x.S.xx', 'K.x.S.s.K.k.S.ss'],
  },
  final: {
    bars: [...span(1, 40), ...span(53, 56)],
    bpm: 192,
    accel: 24,
    duty: 0.125,
    hold: 0.77,
    gate: 0.94,
    inner: 0.72,
    drums: 1.12,
    room: 0.065,
    patterns: ['K.xkS.KxK.xkS.x.', 'K.k.SxK.K.k.S.ox', 'K.x.SkK.K.x.SxK.', 'K.xkS.K.KkS.Ssst'],
  },
  boss: {
    bars: [...span(41, 56), ...span(1, 8), ...span(37, 40), ...span(57, 64)],
    bpm: 139,
    duty: 0.5,
    hold: 0.85,
    gate: 0.96,
    inner: 0.56,
    drums: 1.13,
    room: 0.17,
    patterns: ['K.....t.S...t...', 'K..k..t.S..s..t.', 'K.....K.S...t.t.', 'K...ttK.S.s.t.tt'],
  },
  victory: {
    bars: triumph,
    bpm: 166,
    duty: 0.25,
    hold: 0.62,
    gate: 0.87,
    inner: 0.68,
    drums: 0.89,
    room: 0.12,
    patterns: ['K.x.S.x.K.x.S.x.', 'K..kS.x.K..kS.xx', 'K.x.K.x.S.s.S.ss', 'K...ttK.S..sSsst'],
  },
  over: {
    bars: lament,
    bpm: 76,
    duty: 0.5,
    hold: 0.4,
    gate: 0.96,
    inner: 0.39,
    drums: 0.23,
    room: 0.24,
    patterns: ['t...............', '........t.......', 'K...............', '................'],
  },
}

const degrees: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
function midi(token: string) {
  const key = degrees[token[0]]
  const alter = token[1] === '#' ? 1 : token[1] === 'b' ? -1 : 0
  return key + alter + (1 + Number(token.at(-1))) * 12
}

// All boundaries are absolute sample positions, rounded independently.
// No held note overlaps the next event on the same channel.
function note(
  pcm: Float32Array,
  start: number,
  end: number,
  pitch: number,
  level: number,
  duty: number,
  sustain: number,
  gate: number,
  bend = 0,
) {
  const frames = Math.floor((end - start) * gate)
  const length = Math.min(frames, pcm.length - start)
  const attack = Math.min(65, Math.round(length * 0.06))
  const release = Math.min(duty ? 168 : 86, Math.round(length * 0.14))
  const step = hz(pitch) / sampleRate
  const vibrato = duty && frames > 4550
  let phase = duty ? 0 : 0.25
  let amplitude = 1 - sustain,
    scoop = bend
  for (let n = 0; n < length; n++) {
    const wobble =
      vibrato && n > 2700
        ? 0.005 * Math.min(1, (n - 2700) / 1500) * Math.sin(n * ((TAU * 5.6) / sampleRate))
        : 0
    const increment = step * (1 + scoop + wobble)
    const wave = duty ? pulse(phase, increment, duty) : tri(phase)
    const env = (sustain + amplitude) * Math.min(1, n / attack, (length - n) / release)
    pcm[start + n] += level * wave * env
    phase += increment
    if (phase >= 1) phase--
    amplitude *= 0.9987
    scoop *= 0.991
  }
}

// Clocking the noise register more slowly shifts energy toward the drum body.
// [initial rate in Hz, ending rate, decay length in s, relative volume]
const kit: Record<string, [number, number, number, number]> = {
  K: [8800, 430, 0.033, 0.82],
  k: [6000, 550, 0.024, 0.53],
  t: [3100, 680, 0.042, 0.57],
  S: [18200, 7400, 0.038, 0.89],
  s: [15000, 6000, 0.029, 0.49],
  x: [20200, 19500, 0.011, 0.29],
  o: [20900, 18400, 0.033, 0.36],
}

function drum(pcm: Float32Array, at: number, end: number, id: string, gain: number, random: () => number) {
  const [from, to, time, level] = kit[id]
  const high = id === 'x' || id === 'o'
  const decay = Math.exp(-1 / (time * sampleRate))
  let energy = level * gain,
    change = (from - to) / sampleRate,
    acc = 1,
    wave = 0,
    last = 0,
    low = 0
  for (let i = at; i < end; i++) {
    if (acc >= 1) {
      wave = random()
      acc--
    }
    acc += to / sampleRate + change
    change *= 0.991
    low += (wave - low) * 0.36
    const filtered = high ? 0.7 * (wave - last) : id === 'S' || id === 's' ? wave - 0.54 * low : low
    pcm[i] += energy * filtered * Math.min(1, (end - i) / 44)
    energy *= decay
    last = wave
  }
}

/** Render an original score arrangement to a fresh mono buffer. Render once off the game loop. */
export function music(theme: Theme): Float32Array {
  const cfg = settings[theme]
  const oneshot = theme === 'over' || theme === 'victory'
  const dates = [0]
  for (let i = 0; i < cfg.bars.length; i++) {
    const bpm = cfg.bpm + ((cfg.accel ?? 0) * i) / (cfg.bars.length - 1)
    dates.push(dates[i] + 240 / bpm)
  }
  const pcm = new Float32Array(samples(dates[dates.length - 1]))
  const random = shiftRegister(3977)
  for (let i = 0; i < cfg.bars.length; i++) {
    const bar = cfg.bars[i]
    const measure = irae.indexOf(bar) + 1
    const when = (beat: number) => samples(dates[i] + ((dates[i + 1] - dates[i]) * beat) / 8)
    const last = oneshot && i === cfg.bars.length - 1
    const shiver = measure >= 41 && measure <= 49
    const roll = measure === 8 || measure === 29 || measure === 40 || measure === 52
    const rhythm = last
      ? 'K...............'
      : roll && theme !== 'menu'
        ? 'K.ttS.x.K.t.Ssss'
        : shiver && (theme === 'menu' || theme === 'battle')
          ? 't...x...t...x...'
          : cfg.patterns[i % cfg.patterns.length]
    const rising = [9, 12, 15, 30, 33, 36, 39, 49, 51, 67].includes(measure)
    const dynamic = rising ? 1.09 : shiver ? 0.83 : 1
    for (let ch = 0; ch < 3; ch++) {
      let beat = 0
      for (const cell of bar[ch].split(' ')) {
        const [key, count] = cell.split(':')
        const duration = count ? Number(count) : 1
        const time = beat
        beat += duration
        if (key === '-') continue
        const pitch = midi(key)
        if (!Number.isFinite(pitch)) throw new Error('Unknown score pitch ' + key)
        const emphasis = time % 4 === 0 ? 1 : time % 2 === 0 ? 0.93 : 0.84
        const start = when(time),
          end = when(beat)
        if (ch === 0) {
          const weight = 0.3 * emphasis * dynamic
          const low = theme === 'boss' && pitch >= 68 && (i < 24 || i % 2 === 0)
          const tone = pitch - (low ? 12 : 0)
          const duty = theme === 'battle' && measure > 29 && measure < 41 ? 0.5 : cfg.duty
          if (theme === 'select' && duration >= 2) {
            // Each call ends with a syncopated octave answer.
            const split = when(beat - 0.65)
            note(pcm, start, split, tone, weight, duty, cfg.hold, 0.86, -0.035)
            note(pcm, split, end, tone - 12, weight * 0.72, 0.125, 0.54, 0.7)
          } else if (theme === 'final' && duration >= 4) {
            const split = when(beat - 1)
            note(pcm, start, split, tone, weight, duty, cfg.hold, 0.94, 0.065)
            note(pcm, split, end, tone, weight * 0.86, 0.5, 0.49, 0.86)
          } else {
            note(pcm, start, end, tone, weight, duty, cfg.hold, cfg.gate, low ? -0.075 : 0.027)
          }
        } else if (ch === 1) {
          const offset = theme === 'select' && time % 2 === 0 ? 0.24 : 0
          const room = theme === 'menu' || theme === 'over'
          const level = 0.3 * cfg.inner * emphasis * dynamic
          const octave = (theme === 'boss' && pitch >= 67) || (theme === 'menu' && pitch >= 72) ? -12 : 0
          const strobe =
            (theme === 'battle' && duration === 1 && (measure < 4 || time % 2 === 1 || rising)) ||
            (theme === 'final' && duration === 1)
          if (strobe) {
            const split = when(time + 0.5)
            note(pcm, start, split, pitch, level, 0.25, 0.66, 0.88)
            note(pcm, split, end, pitch, level * 0.76, 0.125, 0.45, 0.84)
          } else if (theme === 'boss' && shiver && time % 2 === 0) {
            note(pcm, start, end, pitch + 1, level * 0.78, 0.125, 0.6, 0.83)
          } else {
            note(
              pcm,
              when(time + offset),
              end,
              pitch + octave,
              level,
              room ? 0.25 : 0.125,
              room ? 0.46 : 0.65,
              theme === 'select' ? 0.61 : room ? 0.96 : 0.84,
            )
          }
        } else {
          const kick = rhythm[time * 2] === 'K'
          const lift = theme === 'select' && time % 2 === 1 && pitch < 45
          const level = (theme === 'boss' ? 0.52 : theme === 'over' ? 0.37 : 0.46) * (kick ? 1.1 : emphasis)
          note(
            pcm,
            start,
            end,
            pitch + (lift ? 12 : 0),
            level,
            0,
            0.83,
            theme === 'select' ? 0.72 : 0.95,
            kick ? 1.65 : 0.036,
          )
        }
      }
      if (beat !== 8) throw new Error('Incomplete measure ' + (i + 1) + ' channel ' + ch)
    }
    for (let n = 0; n < 16; n++) {
      const id = rhythm[n]
      if (id === '.') continue
      let next = n + 1
      while (next < 16 && rhythm[next] === '.') next++
      drum(pcm, when(n / 2), when(next / 2), id, cfg.drums * dynamic * 0.42, random)
    }
  }
  delay(
    pcm,
    [
      [0.067, cfg.room * 0.56],
      [45 / cfg.bpm, cfg.room],
      [90 / cfg.bpm, cfg.room * 0.49],
    ],
    !oneshot,
  )
  const target = {
    menu: 0.167,
    select: 0.174,
    battle: 0.18,
    final: 0.183,
    boss: 0.18,
    victory: 0.175,
    over: 0.15,
  }
  return master(pcm, 0.82, target[theme], theme === 'over' ? 0.49 : 0.68, 2, true)
}
