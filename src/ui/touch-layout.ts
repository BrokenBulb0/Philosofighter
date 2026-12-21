import { B } from '../core/buttons'
import type { Key } from './model'

export type Group = 'arrows' | 'middle' | 'punches' | 'navKeys'
export type TouchKey = {
  group: Group
  label: string
  mask: number
  menu?: Key
  description: [string, string]
  cost?: number
}
type Definition = [string, number, Key | undefined, string, string, number?]
const definitions: Record<Group, Definition[]> = {
  arrows: [
    ['↖', B.Left | B.Up, 'left', 'Jump left', 'Saltar a izquierda'],
    ['↑', B.Up, 'up', 'Jump', 'Saltar'],
    ['↗', B.Right | B.Up, 'right', 'Jump right', 'Saltar a derecha'],
    ['←', B.Left, 'left', 'Move left', 'Mover a izquierda'],
    ['◆', B.Guard, 'ok', 'Hold to guard', 'Mantén para bloquear'],
    ['→', B.Right, 'right', 'Move right', 'Mover a derecha'],
    ['↙', B.Left | B.Down, 'left', 'Crouch left', 'Agacharse a izquierda'],
    ['↓', B.Down, 'down', 'Crouch', 'Agacharse'],
    ['↘', B.Right | B.Down, 'right', 'Crouch right', 'Agacharse a derecha'],
  ],
  punches: [
    ['LP', B.LP, undefined, 'Light punch', 'Puño ligero'],
    ['MP', B.MP, undefined, 'Medium punch', 'Puño medio'],
    ['HP', B.HP, undefined, 'Heavy punch', 'Puño fuerte'],
    ['ART', B.Art, undefined, 'Directional art', 'Arte direccional'],
    ['LK', B.LK, undefined, 'Light kick', 'Patada ligera'],
    ['MK', B.MK, undefined, 'Medium kick', 'Patada media'],
    ['HK', B.HK, undefined, 'Heavy kick', 'Patada fuerte'],
    ['EX', B.Art | B.Ex, undefined, 'Boosted art', 'Arte potenciado', 25],
    ['GR', B.Grab, undefined, 'Throw or escape', 'Agarrar o escapar'],
    ['CTR', B.Read, undefined, 'Counter', 'Contraataque'],
    ['SP', B.Super, undefined, 'Super', 'Súper', 50],
    ['ULT', B.Ult, undefined, 'Ultimate', 'Definitiva', 100],
  ],
  middle: [
    ['II', 0, 'back', 'Pause', 'Pausa'],
    ['DASH', B.Dash, undefined, 'Dash', 'Impulso'],
    ['T', B.Taunt, undefined, 'Taunt', 'Provocar'],
    ['FULL', 0, undefined, 'Toggle full screen', 'Pantalla completa'],
  ],
  navKeys: [
    ['←', 0, 'left', 'Left', 'Izquierda'],
    ['↑', 0, 'up', 'Up', 'Arriba'],
    ['↓', 0, 'down', 'Down', 'Abajo'],
    ['→', 0, 'right', 'Right', 'Derecha'],
    ['?', 0, 'help', 'Help', 'Ayuda'],
    ['C', 0, 'color', 'Change', 'Cambiar'],
    ['R', 0, 'reset', 'Reset', 'Reiniciar'],
    ['+', 0, 'more', 'More', 'Más'],
    ['BACK', 0, 'back', 'Back', 'Volver'],
    ['OK', 0, 'ok', 'Confirm', 'Confirmar'],
  ],
}
export const touchKeys = (Object.keys(definitions) as Group[]).flatMap((group) =>
  definitions[group].map(
    ([label, mask, menu, en, es, cost]): TouchKey => ({
      group,
      label,
      mask,
      menu,
      description: [en, es],
      cost,
    }),
  ),
)
export type Box = { x: number; y: number; w: number; h: number }
export type Slot = Box & { key: TouchKey }
export type Deck = {
  w: number
  h: number
  game: Box
  slots: Slot[]
  side: boolean
  playing: boolean
  lang: number
}
const byGroup = (group: Group) => touchKeys.filter((k) => k.group === group)
const arrows = byGroup('arrows'),
  actions = byGroup('punches'),
  utility = byGroup('middle'),
  menu = byGroup('navKeys')
const round = Math.round
export function deckLayout(
  width: number,
  height: number,
  playing: boolean,
  lang = 0,
  fullscreen = true,
  limit = 0,
): Deck {
  // Positions are CSS pixels inside the safe area. The same rectangles drive
  // drawing, HTML buttons, direction sliding and pointer capture.
  const w = Math.max(1, Math.floor(width)),
    h = Math.max(1, Math.floor(height)),
    landscape = w / h >= 1.24
  const slots: Slot[] = []
  const slot = (key: TouchKey, x: number, y: number, r: number, b: number) => {
    slots.push({ key, x: round(x), y: round(y), w: round(r) - round(x), h: round(b) - round(y) })
  }
  const row = (keys: TouchKey[], x: number, y: number, length: number, tall: number) => {
    keys.forEach((key, i) =>
      slot(key, x + (i * length) / keys.length, y, x + ((i + 1) * length) / keys.length, y + tall),
    )
  }
  function fit(maxW: number, maxH: number) {
    const span = Math.max(1, Math.floor(Math.min(maxW, (maxH * 16) / 9, (limit || 99) * 320)))
    return { x: round((w - span) / 2), y: 0, w: span, h: round((span * 9) / 16) }
  }
  if (!playing) {
    const two = w < 560 && h > 365
    const keys = fullscreen ? [...menu, utility[3]] : menu
    const unit = Math.min(two ? 62 : 55, Math.floor(h * (two ? 0.135 : 0.21)))
    const total = two ? unit * 2 : unit,
      gap = two ? Math.min(48, Math.max(15, round(h * 0.045))) : 6
    const game = fit(w - (two ? 8 : 4), h - total - gap - 10)
    game.y = Math.max(2, Math.floor((h - game.h - total - gap) / 2))
    const top = game.y + game.h + gap
    const span = Math.min(w - 8, (two ? 6 : keys.length) * 74)
    if (two) {
      row(keys.slice(0, 6), (w - span) / 2, top, span, unit)
      row(keys.slice(6), (w - span) / 2, top + unit, span, unit)
    } else row(keys, (w - span) / 2, top, span, unit)
    return { w, h, game, slots, side: false, playing, lang }
  }
  const side = landscape && w >= 460
  const controls = fullscreen
    ? [utility[1], utility[2], utility[0], utility[3]]
    : [utility[1], utility[2], utility[0]]
  const bar = Math.min(54, Math.floor(h * 0.17))
  const rail = side ? Math.min(214, Math.floor(Math.max(136, Math.min(w * 0.217, (w - 316) / 2)))) : 0
  const radius = Math.max(
    1,
    Math.floor(Math.min(side ? (rail - 9) / 3 : (w - 22) / 6, side ? (h - 18) / 4 : h * 0.089, 70)),
  )
  const bankH = radius * 4
  const gap = side ? 6 : Math.min(42, Math.max(12, round((h - 0.5625 * w - bar - bankH) * 0.18)))
  const game = side ? fit(w - 2 * rail, h - bar - 12) : fit(w - 8, h - bar - bankH - 2 * gap - 12)
  let bankTop, leftX, rightX
  if (side) {
    game.y = round((h - bar - 4 - game.h) * 0.5)
    bankTop = round((h - bankH) * 0.55)
    const span = Math.min(game.x, rail + 4)
    leftX = round((span - 3 * radius) / 2)
    rightX = w - leftX - 3 * radius
    const length = Math.min(game.w, controls.length * 78)
    row(controls, (w - length) / 2, game.y + game.h + 5, length, bar)
  } else {
    const extra = h - game.h - bankH - bar - 2 * gap
    game.y = Math.max(4, round(extra * 0.41))
    bankTop = game.y + game.h + gap
    leftX = Math.max(4, round((w - 6 * radius) * 0.29))
    rightX = w - leftX - 3 * radius
    const length = Math.min(w - 12, controls.length * 90)
    row(controls, (w - length) / 2, bankTop + bankH + gap, length, bar)
  }
  const y = bankTop + round(radius * 0.5)
  for (let i = 0; i < 3; i++) row(arrows.slice(i * 3, i * 3 + 3), leftX, y + i * radius, 3 * radius, radius)
  const order = [0, 1, 2, 4, 5, 6, 3, 7, 9, 8, 10, 11]
  for (let i = 0; i < 4; i++)
    row(
      order.slice(i * 3, i * 3 + 3).map((n) => actions[n]),
      rightX,
      bankTop + i * radius,
      3 * radius,
      radius,
    )
  return { w, h, game, slots, side, playing, lang }
}
export function resourceBand(logos: number) {
  return logos >= 100 ? 100 : logos >= 50 ? 50 : logos >= 25 ? 25 : 0
}
export function directionAt(slots: Slot[], x: number, y: number) {
  const mid = slots.find((s) => s.key.mask === B.Guard)
  if (!mid) return undefined
  // Keep the last row reachable when the thumb strays beyond the cross.
  const dx = (x - mid.x) / mid.w - 0.5,
    dy = (y - mid.y) / mid.h - 0.5
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 2.15) return undefined
  const horizontal = dx < -0.5 ? B.Left : dx > 0.5 ? B.Right : 0,
    vertical = dy < -0.5 ? B.Up : dy > 0.5 ? B.Down : 0
  return slots.find((s) => s.key.mask === (horizontal | vertical || B.Guard))?.key
}
