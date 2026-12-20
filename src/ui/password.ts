import { fresh, type Save } from './options'
import { awards } from './progress'

// The public check digits help spot typing mistakes in a save password.
// The only serialized information is the local player's game progress.
const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const groups = [
  ['unlocked', 20, 6],
  ['known', 0, 25],
  ['crowns', 0, 26],
  ['trials', 0, 26],
  ['gallery', 0, 26],
] as const
const digit = (n: number) => alphabet[n]
function numberCode(value: number) {
  let n = value,
    result = ''
  do {
    result = digit(n % 32) + result
    n = Math.floor(n / 32)
  } while (n > 0)
  return result
}
function readCode(code: string) {
  let n = 0
  for (const letter of code) {
    const value = alphabet.indexOf(letter)
    if (value < 0) return NaN
    n = n * 32 + value
  }
  return n
}
function check(body: string) {
  let sum = 71
  for (let i = 0; i < body.length; i++) sum = (sum * 37 + body.charCodeAt(i)) % 32749
  return numberCode(sum).padStart(3, '0')
}

export function password(save: Save) {
  let flags = BigInt(save.lessons & 65535)
  for (const [key, start, size] of groups) {
    let field = 0
    for (const entry of save[key]) if (entry >= start && entry < start + size) field |= 1 << (entry - start)
    flags = (flags << BigInt(size)) | BigInt(field)
  }
  let packed = ''
  for (let i = 0; i < 25; i++) {
    packed = digit(Number(flags & 31n)) + packed
    flags >>= 5n
  }
  const body = ['PF1', ...packed.match(/.{5}/g)!, numberCode(save.wins), numberCode(save.survival)].join('-')
  return body + '-' + check(body)
}

export function parsePassword(input: string): Save | undefined {
  if (input.length > 140) return
  const code = input.replace(/\s/g, '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1')
  const parts = code.split('-')
  if (
    parts.length !== 9 ||
    parts[0] !== 'PF1' ||
    parts.slice(1, 6).some((v) => v.length !== 5) ||
    parts[8].length !== 3
  )
    return
  if (check(parts.slice(0, -1).join('-')) !== parts[8]) return
  const save = fresh()
  save.wins = readCode(parts[6])
  save.survival = readCode(parts[7])
  if (!Number.isSafeInteger(save.wins) || !Number.isSafeInteger(save.survival)) return
  let flags = 0n
  for (const ch of parts.slice(1, 6).join('')) {
    const n = alphabet.indexOf(ch)
    if (n < 0) return
    flags = (flags << 5n) | BigInt(n)
  }
  for (const [key, start, size] of [...groups].reverse()) {
    save[key] = []
    for (let i = 0; i < size; i++) {
      if (flags & 1n) save[key].push(start + i)
      flags >>= 1n
    }
  }
  save.lessons = Number(flags)
  return password(save) === code ? save : undefined
}

export function combinedProgress(local: Save, from: Save): Save {
  const next = {
    ...local,
    lessons: local.lessons | from.lessons,
    wins: Math.max(local.wins, from.wins),
    survival: Math.max(local.survival, from.survival),
  }
  for (const [key] of groups) next[key] = [...new Set([...local[key], ...from[key]])]
  awards(next)
  return next
}
