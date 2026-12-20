/** Held inputs on one simulation tick. Never serialize raw keycodes. */
export enum B {
  Left = 1,
  Right = 2,
  Up = 4,
  Down = 8,
  LP = 16,
  MP = 32,
  HP = 64,
  LK = 128,
  MK = 256,
  HK = 512,
  Art = 1024,
  Grab = 2048,
  Read = 4096,
  Super = 8192,
  Ult = 16384,
  Taunt = 32768,
  Ex = 65536,
  Dash = 131072,
  Guard = 262144,
}
export const BUTTON_MASK = (1 << 19) - 1
export const strikes = [B.LP, B.MP, B.HP, B.LK, B.MK, B.HK]
export const punches = B.LP | B.MP | B.HP,
  kicks = B.LK | B.MK | B.HK
export const horizontal = (key: number) => Number(!!(key & B.Right)) - Number(!!(key & B.Left))
export function relativeDir(key: number, face: number) {
  const y = key & B.Down ? -3 : key & B.Up ? 3 : 0
  return 5 + horizontal(key) * face + y
}
export function numpad(history: number[], now: number, route: number[], period = 14) {
  let i = route.length - 1
  for (let j = history.length - 2; j >= 0 && now - history[j + 1] <= period; j -= 2) {
    const d = history[j]
    if (d === route[i]) {
      if (--i < 0) return true
    } else if (d !== 5 && d !== route[i + 1]) return false
  }
  return false
}
export function pushDirection(history: number[], now: number, key: number, face: number) {
  const dir = relativeDir(key, face)
  if (history.at(-2) === dir) return
  if (history.length >= 24) history.splice(0, 2)
  history.push(dir, now)
}
