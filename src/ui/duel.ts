import type { Arcade } from './game'
import { Surface } from '../art/pixels'
import { text, tiny, width, trim } from '../art/font'
import { aqua, dark, gold, ivory, muted } from '../art/hud'
import { keycap } from './bindings'
import { footer, heading, idle, ribbon } from './common'

function roomDigits(s: Surface, a: Arcade, code: string, y: number) {
  for (const [i, ch] of [...code].entries()) {
    const x = 81 + 26 * i + (i > 2 ? 4 : 0)
    const bright = Math.floor(a.clock / 12) % 11 === i
    s.rect(x, y, 24, 32, dark)
    s.frame(x, y, 24, 32, bright ? gold : '#945372')
    s.rect(x + 2, y + 2, 20, 14, '#362047')
    s.rect(x + 2, y + 16, 20, 14, '#241630')
    s.rect(x + 3, y + 29, 18, 1, bright ? aqua : '#674366')
    text(s, ch, x + 12, y + 5, bright ? ivory : gold, 'center', 3)
  }
}
function option(s: Surface, a: Arcade, x: number, y: number, w: number, label: string, id: number) {
  const selected = a.cursor === id
  s.rect(x, y + 2, w, 23, dark)
  s.rect(x, y, w, 23, selected ? '#922347' : '#221833')
  s.frame(x, y, w, 23, selected ? '#ffad57' : '#875471')
  if (selected) {
    s.rect(x + 2, y + 2, w - 4, 1, '#e3615b')
    s.diamond(x + 7, y + 11, 2, gold)
    s.diamond(x + w - 8, y + 11, 2, gold)
  }
  text(s, label, x + (w >> 1), y + 8, selected ? gold : ivory, 'center', 1, width(label) > w - 20)
  a.zone(x, y - 2, w, 28, () => a.tap('ok', id))
}
export function drawInvitation(s: Surface, a: Arcade, code: string, endpoint: string) {
  heading(s, a.t('1v1 challenge', 'Reto 1v1'))
  tiny(s, a.t('AN INVITATION TO THE AGORA', 'UNA INVITACIÓN AL ÁGORA'), 160, 28, ivory, 'center')
  idle(s, a, 0, 36, 104, false, 0, true)
  idle(s, a, 11, 281, 104, true, 0, true)
  roomDigits(s, a, code, 44)
  tiny(s, endpoint ? trim(endpoint, 173, true) : 'WEBRTC  /  PEERJS', 160, 84, aqua, 'center')
  tiny(
    s,
    endpoint
      ? a.t('CHECK THE SERVER BEFORE JOINING', 'REVISA EL SERVIDOR ANTES DE ENTRAR')
      : a.t('YOUR RIVAL MAY SEE YOUR IP', 'TU RIVAL PUEDE VER TU IP'),
    160,
    97,
    muted,
    'center',
  )
  option(s, a, 30, 115, 126, a.label('acceptDuel'), 1)
  option(s, a, 165, 115, 125, a.label('dismissDuel'), 0)
  tiny(s, a.t('NEXT   /   CHOOSE YOUR FIGHTER', 'DESPUÉS   /   ELIGE TU LUCHADOR'), 160, 150, ivory, 'center')
  footer(s, a)
}
export function drawRoom(s: Surface, a: Arcade, code: string, local: boolean, sharing: boolean) {
  const subtitle = a.t('PRIVATE DUEL', 'DUELO PRIVADO') + '   /   1V1'
  tiny(s, subtitle, 160, 27, aqua, 'center')
  roomDigits(s, a, code, 40)
  if (a.bank.get('spirits/' + a.choices[0]) || [0, 11].includes(a.choices[0]))
    idle(s, a, a.choices[0], 37, 98, false)
  else idle(s, a, 0, 37, 98, false, 0, true)
  const t = Math.floor(a.clock / 10) % 6
  for (let i = 0; i < 3; i++) s.ellipse(280, 68, 15 + i * 4, 23 + i * 4, i === t ? '#da8d77' : '#51345f', false)
  text(s, '?', 281, 61, t % 2 ? aqua : ivory, 'center', 2)
  text(s, a.t('Waiting for a friend', 'Esperando a un amigo'), 160, 83, ivory, 'center')
  ribbon(s, 104, 98, 112, '#955373')
  const copy = local ? a.t('Copy code', 'Copiar código') : a.t('Copy link', 'Copiar enlace')
  if (sharing) {
    option(s, a, 30, 106, 126, a.t('Share', 'Compartir'), 0)
    option(s, a, 165, 106, 125, copy, 1)
  } else option(s, a, 87, 106, 146, copy, 0)
  tiny(s, a.t('KEEP THIS TAB OPEN', 'MANTÉN ESTA PESTAÑA ABIERTA'), 160, 140, gold, 'center')
  footer(s, a, keycap(a, 'back') + a.t('  LEAVE', '  SALIR'), keycap(a, 'ok') + a.t('  INVITE', '  INVITAR'))
}
