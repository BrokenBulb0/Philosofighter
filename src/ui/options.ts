import { B } from '../core/buttons'
import { levels } from '../core/difficulty'
import type { Duo } from '../core/state'
export const commands = [
  B.Left,
  B.Right,
  B.Up,
  B.Down,
  B.LP,
  B.MP,
  B.HP,
  B.LK,
  B.MK,
  B.HK,
  B.Art,
  B.Grab,
  B.Read,
  B.Super,
  B.Ult,
  B.Taunt,
  B.Ex,
  B.Dash,
  B.Guard,
]
export const padDefault = [14, 15, 12, 13, 0, 2, 4, 1, 3, 5, 7, 6, 10, -1, -1, 8, -1, 11, -1]
export const initialKeys: Duo<string[]> = [
  [
    'KeyA',
    'KeyD',
    'KeyW',
    'KeyS',
    'KeyJ',
    'KeyK',
    'KeyL',
    'KeyU',
    'KeyI',
    'KeyO',
    'KeyH',
    'KeyN',
    'KeyM',
    'KeyY',
    'KeyP',
    'KeyT',
    'ShiftLeft',
    'KeyG',
    'KeyF',
  ],
  [
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Numpad1',
    'Numpad2',
    'Numpad3',
    'Numpad4',
    'Numpad5',
    'Numpad6',
    'Numpad0',
    'Numpad7',
    'Numpad8',
    'Numpad9',
    'NumpadEnter',
    'NumpadDecimal',
    'ShiftRight',
    'NumpadAdd',
    'NumpadSubtract',
  ],
]
export const laptopKeys = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Digit1',
  'Digit2',
  'Digit3',
  'Digit4',
  'Digit5',
  'Digit6',
  'Digit7',
  'Digit8',
  'Digit9',
  'Digit0',
  'Minus',
  'Equal',
  'ShiftRight',
  'BracketLeft',
  'BracketRight',
]
export const reserved = [
  'Escape',
  'Enter',
  'Space',
  'F1',
  'F2',
  'F3',
  'F11',
  'KeyC',
  'KeyR',
  'Slash',
  'ControlLeft',
  'ControlRight',
  'MetaLeft',
  'MetaRight',
  'AltLeft',
  'AltRight',
]
export const short = (s: string) =>
  s
    .replace('Key', '')
    .replace('Numpad', 'N.')
    .replace('Digit', '')
    .replace('Arrow', '')
    .replace('ShiftLeft', 'L.SHIFT')
    .replace('ShiftRight', 'R.SHIFT')
    .replace('BracketLeft', '[')
    .replace('BracketRight', ']')
    .replace('Minus', '-')
    .replace('Equal', '=')
const padNames = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'START', 'L3', 'R3', '↑', '↓', '←', '→']
export function padName(id: number, command: number) {
  if (id >= 0) return padNames[id] || 'BTN ' + id
  const defaultCombo: Record<number, string> = {
    [B.Super]: 'MP + MK',
    [B.Ult]: 'HP + HK',
    [B.Guard]: 'GR + ART',
    [B.Ex]: 'HP + ART',
  }
  return defaultCombo[command] || '-'
}
export class PadChords {
  private consumed = 0
  sample(flags: number, map: number[]) {
    const current = controllerInput(flags, map)
    let mask = 0
    if (map[18] < 0 && current & B.Guard) mask = B.Grab | B.Art
    else if (map[14] < 0 && current & B.Ult) mask = B.HP | B.HK
    else if (map[13] < 0 && current & B.Super) mask = B.MP | B.MK
    else if (map[16] < 0 && current & B.Ex) mask = B.HP | B.Art
    // Releasing the second trigger one frame later must not cause a throw.
    this.consumed = (this.consumed & current) | mask
    return current & ~(this.consumed & ~mask)
  }
  clear() {
    this.consumed = 0
  }
}
export function controllerInput(flags: number, map: number[]) {
  let keys = 0
  for (let j = 0; j < map.length; j++) if (map[j] >= 0 && flags & (1 << map[j])) keys |= commands[j]
  // A chord is one command. Suppress its component attacks when using the
  // default combination so a held guard never triggers a throw or art.
  const both = (a: number, b: number) => !!(keys & a) && !!(keys & b)
  if (map[18] < 0 && both(B.Grab, B.Art)) keys = (keys & ~(B.Grab | B.Art)) | B.Guard
  else if (map[14] < 0 && both(B.HP, B.HK)) keys = (keys & ~(B.HP | B.HK)) | B.Ult
  else if (map[13] < 0 && both(B.MP, B.MK)) keys = (keys & ~(B.MP | B.MK)) | B.Super
  else if (map[16] < 0 && both(B.HP, B.Art)) keys = (keys & ~B.HP) | B.Ex
  return keys
}
export function defaultOptions() {
  return {
    music: 5,
    fx: 7,
    voice: 6,
    lang: 0,
    difficulty: 2,
    shake: 2,
    scan: 0,
    crt: false,
    safe: false,
    scale: 0,
    keys: structuredClone(initialKeys),
    pad: [...padDefault],
    contrast: false,
    touch: 0,
    rounds: 2,
    time: 90,
    reads: true,
  }
}
export type Options = ReturnType<typeof defaultOptions>
export function fresh() {
  return {
    unlocked: [] as number[],
    known: [0, 1, 10, 11],
    wins: 0,
    crowns: [] as number[],
    trials: [] as number[],
    survival: 0,
    gallery: [] as number[],
    arena: 26,
    lessons: 0,
  }
}
export type Save = ReturnType<typeof fresh>
export function readDisk(language: string) {
  const opts = defaultOptions(),
    save = fresh()
  opts.lang = Number(language.toLowerCase().startsWith('es'))
  if (typeof matchMedia === 'function') opts.safe = matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    const stored = JSON.parse(localStorage.getItem('agora.v1') || '{}')
    if (stored.opts) {
      const caps: Record<string, number> = {
        music: 10,
        fx: 10,
        voice: 10,
        lang: 1,
        difficulty: levels.length - 1,
        shake: 3,
        scan: 3,
        scale: 6,
        touch: 2,
      }
      for (const [key, val] of Object.entries(opts)) {
        const v = stored.opts[key]
        if (
          (typeof val === 'boolean' && typeof v === 'boolean') ||
          (Number.isInteger(v) && v >= 0 && v <= caps[key])
        )
          Object.assign(opts, { [key]: v })
      }
      // Before the extra two ranks the five original levels occupied 0..4.
      if (
        !stored.rankScale &&
        Number.isInteger(stored.opts.difficulty) &&
        stored.opts.difficulty >= 0 &&
        stored.opts.difficulty < 5
      )
        opts.difficulty = stored.opts.difficulty + 1
      if ([60, 90].includes(stored.opts.time)) opts.time = stored.opts.time
      if ([1, 2].includes(stored.opts.rounds)) opts.rounds = stored.opts.rounds
      const bindings = stored.opts.keys
      if (
        Array.isArray(bindings) &&
        bindings.length === 2 &&
        bindings.every(
          (k) =>
            Array.isArray(k) &&
            k.length === commands.length &&
            k.every(
              (v: unknown) => typeof v === 'string' && v.length > 0 && v.length <= 24 && !reserved.includes(v),
            ),
        ) &&
        new Set(bindings.flat()).size === commands.length * 2
      )
        opts.keys = stored.opts.keys
      const pad = stored.opts.pad
      if (
        Array.isArray(pad) &&
        pad.length === commands.length &&
        pad.every(
          (v: number, i: number) =>
            Number.isInteger(v) &&
            v >= -1 &&
            v <= 30 &&
            v !== 9 &&
            (v === -1 ? padDefault[i] === -1 : pad.indexOf(v) === i),
        )
      )
        opts.pad = pad
    }
    if (stored.save) {
      for (const [k, v] of Object.entries(save)) {
        const val = stored.save[k]
        if (Array.isArray(v) && Array.isArray(val)) {
          const valid = val.filter(
            (n) => Number.isInteger(n) && n >= (k === 'unlocked' ? 20 : 0) && n <= (k === 'known' ? 24 : 25),
          )
          Object.assign(save, { [k]: Array.from(new Set([...v, ...valid])) })
        }
        if (
          typeof v === 'number' &&
          Number.isSafeInteger(val) &&
          val >= 0 &&
          (k !== 'arena' || val <= 26) &&
          (k !== 'lessons' || val <= 65535)
        )
          Object.assign(save, { [k]: val })
      }
    }
  } catch {}
  return { opts, save }
}
export function persist(opts: Options, save: Save) {
  try {
    localStorage.setItem('agora.v1', JSON.stringify({ opts, save, rankScale: levels.length }))
    return true
  } catch {
    return false
  }
}
