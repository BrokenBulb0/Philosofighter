import { type Game, type Side, action, event, resetRound, px, clamp } from './state'
import { input, update } from './control'
import { collide } from './resolve'

function adjudicate(g: Game) {
  const [a, b] = g.players
  const diff = a.hp * b.max - b.hp * a.max
  if (!g.config.lesson && (!a.hp || !b.hp || (g.config.seconds > 0 && !g.time))) {
    g.result = diff === 0 ? -1 : diff > 0 ? 0 : 1
    g.phase = 'ko'
    g.countdown = 114
    g.shots.length = 0
    const winner = g.result === 1 ? b : a
    if (g.result !== -1) g.wins[g.result as Side]++
    event(g, g.result === -1 ? 'draw' : g.time ? 'ko' : 'time', winner)
    if (g.result !== -1 && winner.flawless) event(g, 'flawless', winner)
    g.stop = 0
  }
}
function ceremony(g: Game) {
  for (const p of g.players) p.t++
  if (g.phase === 'intro') {
    if (g.countdown === 110) event(g, 'round', g.players[0], g.round)
    if (g.countdown === 32) event(g, 'bell', g.players[0])
    if (--g.countdown <= 0) {
      g.phase = 'fight'
      for (const p of g.players) action(p, 'idle')
    }
  } else if (g.phase === 'ko') {
    if (g.countdown === 102) {
      for (const p of g.players) {
        action(p, p.side === g.result ? 'win' : 'lose')
        p.y = p.vx = p.vy = 0
      }
    }
    if (--g.countdown <= 0) {
      if (Math.max(...g.wins) >= g.config.goal) g.phase = 'end'
      else {
        g.round++
        resetRound(g)
      }
    }
  }
}
/** One fixed 1/60s frame. The game owns the returned buffer until the next call. */
export function step(g: Game, one = 0, two = 0) {
  g.frame++
  g.events.length = 0
  if (g.phase !== 'fight') {
    ceremony(g)
    return g.events
  }
  input(g, g.players[0], one)
  input(g, g.players[1], two)
  if (g.freeze > 0) {
    g.freeze--
    return g.events
  }
  if (g.stop > 0) {
    g.stop--
    return g.events
  }
  g.tick++
  if (!g.config.lesson && g.config.seconds > 0) g.time = Math.max(0, g.time - 1)
  for (const p of g.players) update(g, p)
  collide(g)
  for (const p of g.players) {
    p.t++
    if (g.config.boss && p.side === 1 && p.id === 25) {
      const phase = p.hp * 3 <= p.max ? 2 : p.hp * 3 <= 2 * p.max ? 1 : 0
      if (phase > p.phase && p.hp) {
        p.phase = phase
        p.logos = Math.min(100, p.logos + 35)
        p.inv = 20
        action(p, 'rise', 14)
        p.y = p.vy = p.vx = 0
        p.fall = false
        g.freeze = 26
        event(g, 'phase', p, phase)
      }
    }
  }
  adjudicate(g)
  return g.events
}
export function camera(g: Game) {
  return clamp(Math.round((px(g.players[0].x) + px(g.players[1].x)) / 2) - 160, 0, 64)
}
export function skip(g: Game) {
  if (g.phase === 'intro' || g.phase === 'ko') g.countdown = 1
}
export const snapshot = (g: Game): Game => structuredClone(g)
export function checksum(g: Game) {
  const s = JSON.stringify(g)
  let v = 2166136261
  for (let j = 0; j < s.length; j++) v = Math.imul(v ^ s.charCodeAt(j), 16777619)
  return v >>> 0
}
