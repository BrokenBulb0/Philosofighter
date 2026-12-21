import type { Duo, Game, Side } from '../core/state'
export const protocol = 'agora-4'
export const predictionWindow = 10
export const checksumPeriod = 120
export const grace = 30_000
export const codePattern = /^[A-HJ-NP-Z2-9]{6}$/
export type Intent = 'create' | 'join' | 'casual'
export type Choice = { id: number; palette: number }
export type Hello = {
  t: 'hello'
  protocol: string
  action: Intent | 'resume'
  choice: Choice
  code: string
  token?: string
}
export type ClientMessage =
  | Hello
  | { t: 'ready' | 'sync' | 'again'; epoch: number }
  | { t: 'leave' | 'away' | 'back' }
  | { t: 'ping'; sent: number }
  | { t: 'input'; epoch: number; frame: number; buttons: number }

export type Confirm = { t: 'frame'; epoch: number; frame: number; inputs: Duo<number>; check?: number }
export type Problem =
  | 'invalid'
  | 'version'
  | 'missing'
  | 'busy'
  | 'expired'
  | 'server'
  | 'departed'
  | 'sync'
  | 'full'
  | 'offline'
  | 'direct'
  | 'signal'
  | 'unsupported'
  | 'assets'
export type ServerMessage =
  | { t: 'seat'; code: string; token: string; side: Side; casual: boolean }
  | { t: 'state'; epoch: number; game: Game }
  | { t: 'start'; epoch: number }
  | Confirm
  | { t: 'pause' }
  | { t: 'again'; side: Side }
  | { t: 'problem'; why: Problem }
  | { t: 'pong'; sent: number }
export function isChoice(value: unknown): value is Choice {
  if (!value || typeof value !== 'object') return false
  const c = value as Choice
  return (
    Number.isInteger(c.id) &&
    c.id >= 0 &&
    c.id <= 25 &&
    Number.isInteger(c.palette) &&
    c.palette >= 0 &&
    c.palette < 4
  )
}
export const codeFrom = (v: string) => v.trim().toUpperCase()
export function checkedEndpoint(value: string, secure: boolean) {
  try {
    const url = new URL(value)
    if (url.username || url.password || url.hash || url.search) return ''
    if (url.protocol !== 'wss:' && (url.protocol !== 'ws:' || secure)) return ''
    if (url.pathname === '/') url.pathname = '/arena'
    if (url.href.length > 260) return ''
    return url.toString()
  } catch {
    return ''
  }
}
