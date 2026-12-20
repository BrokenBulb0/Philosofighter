import { Link, type Dial, type NetState } from '../net/client'
import { checkedEndpoint, codePattern, codeFrom, type Intent, type Problem } from '../net/protocol'
import { type Game, type Side } from '../core/state'
import { CombatView } from '../art/combat'
import { learn } from './progress'
import { stage } from '../content/stages'
import type { Arcade } from './game'
import { cycle, type Key } from './model'
import { type Pair, school } from '../content/roster'
import { type Surface } from '../art/pixels'
import { aqua, ivory, red, muted, gold, dark } from '../art/hud'
import { tiny, trim, paragraph, text } from '../art/font'
import { scene, footer, heading, menuList } from './common'

const messages: Record<Problem, Pair> = {
  invalid: ['Invalid room or server data.', 'Código o datos de sala incorrectos.'],
  version: ['Game versions differ. Refresh both games.', 'Versiones distintas. Actualiza las dos partidas.'],
  missing: ['Room not found. Check the six characters.', 'No existe la sala. Comprueba los seis caracteres.'],
  full: ['The room already has two players.', 'La sala ya tiene dos jugadores.'],
  busy: ['The host is temporarily unavailable.', 'El anfitrión está ausente.'],
  expired: ['This room has expired. Create a new one.', 'La sala ha caducado. Crea otra.'],
  server: ['Server at capacity. Try again later.', 'Servidor lleno. Inténtalo más tarde.'],
  departed: ['Your opponent has left the room.', 'Tu rival salió de la sala.'],
  sync: ['Unable to synchronise. Start a new match.', 'Sincronización perdida. Inicia una partida nueva.'],
  offline: [
    'Server unreachable. Check the address or your connection.',
    'Servidor inaccesible. Revisa la dirección o la conexión.',
  ],
  unsupported: ['This address does not support WebSocket.', 'Esta dirección no admite WebSocket.'],
  assets: ['The arena could not load. Try again.', 'No se pudo cargar la arena. Inténtalo de nuevo.'],
}
const titles: Record<NetState, Pair> = {
  idle: ['Online', 'En línea'],
  opening: ['Connecting', 'Conectando'],
  waiting: ['Private room', 'Sala privada'],
  casual: ['Casual queue', 'Cola casual'],
  loading: ['Loading arena', 'Cargando arena'],
  playing: ['Debate', 'Debate'],
  error: ['Connection closed', 'Conexión cerrada'],
  reconnecting: ['Reconnecting', 'Reconectando'],
  interrupted: ['Match on hold', 'Partida en espera'],
  finished: ['Set complete', 'Partida terminada'],
}
const onlineItems = ['create', 'join', 'casual', 'server', 'back']
const local = () => (typeof location === 'undefined' ? null : location)
function endpoint() {
  const origin = local(),
    secure = origin?.protocol === 'https:'
  try {
    const custom = checkedEndpoint(localStorage.getItem('agora.relay') || '', secure)
    if (custom) return custom
  } catch {}
  const configured = checkedEndpoint(import.meta.env?.VITE_ARENA_URL || '', secure)
  if (configured) return configured
  if (!origin || !origin.host || origin.hostname.endsWith('github.io') || origin.protocol === 'file:') return ''
  return checkedEndpoint((secure ? 'wss' : 'ws') + '://' + origin.host + '/arena', secure)
}
export function inviteUrl(base: string, code: string, endpoint: string) {
  if (!codePattern.test(code)) return ''
  const url = new URL(base)
  if (!['http:', 'https:'].includes(url.protocol)) return ''
  url.search = ''
  url.hash = new URLSearchParams({ room: code, relay: endpoint }).toString()
  return url.toString()
}
export class Online {
  link: Link
  address = endpoint()
  intent: Intent = 'create'
  code = ''
  invitation = false
  private appended = false
  constructor(
    private a: Arcade,
    dial?: Dial,
    clock?: () => number,
  ) {
    const hash = new URLSearchParams(local()?.hash?.slice(1) || '')
    const code = codeFrom(hash.get('room') || '')
    if (codePattern.test(code)) {
      this.invitation = true
      this.code = code
      const invited = checkedEndpoint(hash.get('relay') || '', local()?.protocol === 'https:')
      if (invited) this.address = invited
    }
    this.link = new Link(
      {
        preload: async (g) => {
          const [first, second] = g.config.ids
          if (!school(first) || !school(second) || !stage(g.config.stage)) throw Error('Bad match')
          a.sound.preload?.(first, second)
          await a.bank.fight(first, second, g.config.stage)
        },
        start: (g, side) => this.start(g, side),
        frame: (g) => {
          a.sound.update(g)
        },
        finish: (g) => this.finish(g),
        change: (state) => this.transition(state),
      },
      dial,
      clock,
    )
  }
  private start(g: Game, side: Side) {
    const a = this.a
    a.game = g
    a.mode = 'online'
    a.choices = [...g.config.ids]
    a.palettes = [...g.config.palette]
    a.stage = g.config.stage
    a.combat = new CombatView(a.bank)
    a.bot = undefined
    this.appended = false
    learn(a.save, g.config.ids)
    a.store()
    a.sound.theme('battle')
    a.sound.atmosphere(stage(a.stage).air)
    a.go('fight')
    a.notify('You are P' + (side + 1), 'Eres J' + (side + 1), 81)
  }
  private finish(g: Game) {
    const a = this.a
    a.game = g
    if (!this.appended) {
      this.appended = true
      const win = g.result === this.link.seat
      if (win) {
        a.save.wins++
        a.store()
      }
      a.sound.call(win ? 'victory' : 'over')
      a.sound.theme(win ? 'victory' : 'over')
    }
    a.sound.atmosphere()
    a.go('lobby')
  }
  private transition(state: NetState) {
    if (!['idle', 'finished', 'playing'].includes(state)) {
      if (state === 'error') this.a.sound.atmosphere()
      this.a.go('lobby')
    }
  }
  menu() {
    this.link.leave()
    const a = this.a
    a.game = undefined
    a.mode = 'online'
    a.sound.atmosphere()
    a.sound.theme('menu')
    a.go('network', this.invitation ? 1 : 0)
  }
  private configure() {
    if (typeof window === 'undefined' || !window.prompt) return
    const a = this.a,
      url = window.prompt(
        a.t(
          'WebSocket game server. Blank restores default.',
          'Servidor de juego WebSocket. Vacío restaura el inicial.',
        ),
        this.address || 'wss://',
      )
    if (url === null) return
    const clean = checkedEndpoint(url.trim(), local()?.protocol === 'https:')
    if (url.trim() && !clean) {
      a.notify('Enter a WSS address', 'Introduce una dirección WSS')
      return
    }
    try {
      if (clean) localStorage.setItem('agora.relay', clean)
      else localStorage.removeItem('agora.relay')
    } catch {}
    this.address = clean || endpoint()
  }
  join(action: Intent) {
    if (!this.address) {
      this.configure()
      return
    }
    const a = this.a
    if (action === 'join') {
      const current = this.code
      const value = this.invitation
        ? current
        : typeof window !== 'undefined'
          ? window.prompt(a.t('Private room code', 'Código de sala privada'), current)
          : current
      if (value === null) return
      this.code = codeFrom(value)
      if (!codePattern.test(this.code)) {
        a.notify('Use a six-character code', 'Código de seis caracteres')
        return
      }
    }
    this.intent = action
    this.invitation = false
    a.startSelect('online')
  }
  connect() {
    const a = this.a
    this.appended = false
    this.link.open(
      this.address,
      this.intent,
      { id: a.choices[0], palette: a.palettes[0] },
      this.intent === 'join' ? this.code : '',
    )
  }
  private async invite() {
    const a = this.a
    const url = inviteUrl(local()?.href || 'file:///', this.link.code, this.address)
    const info = url || this.link.code
    try {
      await navigator.clipboard.writeText(info)
      if (url) a.notify('Invitation link copied', 'Enlace de invitación copiado')
      else a.notify('Code copied', 'Código copiado')
    } catch {
      window.prompt(a.t('Copy this invitation', 'Copia esta invitación'), info)
    }
  }
  key(key: Key) {
    const a = this.a,
      l = this.link,
      ok = key === 'start' || key === 'ok'
    const dir = key === 'up' || key === 'left' ? -1 : key === 'down' || key === 'right' ? 1 : 0
    if (a.screen === 'network') {
      if (key === 'back') {
        a.go('menu')
        return
      }
      if (dir) a.cursor = cycle(a.cursor + dir, onlineItems.length)
      if (ok) {
        const item = onlineItems[a.cursor]
        if (item === 'back') a.go('menu')
        else if (item === 'server') this.configure()
        else this.join(item as Intent)
      }
    } else if (a.screen === 'lobby') {
      if (key === 'back') {
        this.menu()
        return
      }
      if (l.state === 'finished') {
        if (dir) a.cursor = 1 - a.cursor
        if (ok) {
          if (a.cursor === 1) this.menu()
          else l.again()
        }
      } else if (ok && l.state === 'error') this.menu()
      else if (ok && l.state === 'waiting') void this.invite()
    } else if (a.screen === 'onlineExit') {
      if (key === 'back') {
        a.go('fight')
        return
      }
      if (dir) a.cursor = 1 - a.cursor
      if (ok) {
        if (a.cursor === 0) a.go('fight')
        else this.menu()
      }
    }
  }
  tick(one: number) {
    this.link.tick(this.a.screen === 'fight' ? one : 0)
    if (this.link.state === 'playing' && this.link.game) this.a.game = this.link.game
  }
  render(s: Surface) {
    const a = this.a,
      l = this.link
    if (a.screen === 'fight') {
      s.rect(111, 161, 98, 15, dark)
      tiny(
        s,
        'P' +
          (l.seat + 1) +
          '  ' +
          (l.latency < 0 ? '--' : l.latency) +
          ' MS    ' +
          (l.timeline?.depth ?? 0) +
          ' F',
        160,
        166,
        aqua,
        'center',
      )
      if (a.debug) {
        s.rect(74, 50, 172, 11, dark)
        tiny(
          s,
          'RB ' +
            l.timeline?.rollbacks +
            '    SIM ' +
            l.timeline?.replayed +
            '    T ' +
            l.timeline?.confirmed.frame,
          160,
          53,
          gold,
          'center',
        )
      }
      return
    }
    if (a.screen === 'onlineExit') {
      if (a.game) a.combat.render(s, a.game, { lang: a.l, shake: 0, safe: true, data: false, boxes: false })
      s.veil(dark, 163)
      heading(s, a.t('Match still live', 'Partida en curso'))
      menuList(s, a, ['resume', 'quit'], 74, 17)
      footer(s, a)
      return
    }
    scene(s, a, 177)
    if (a.screen === 'network') {
      heading(s, a.label('online'))
      if (this.invitation) text(s, a.t('Invitation ', 'Invitación ') + this.code, 160, 27, gold, 'center')
      else
        tiny(s, a.t('TWO PLAYERS   /   REAL TIME', 'DOS JUGADORES   /   TIEMPO REAL'), 160, 30, ivory, 'center')
      menuList(s, a, onlineItems, 49, 14, 160, 165)
      s.rect(11, 128, 298, 32, dark)
      if (this.address) {
        tiny(s, a.t('SERVER', 'SERVIDOR'), 160, 133, muted, 'center')
        tiny(s, trim(this.address, 282, true), 160, 146, aqua, 'center')
      } else
        paragraph(
          s,
          a.t(
            'Add a WebSocket server to play. Local modes work offline.',
            'Agrega un servidor WebSocket para jugar. Los modos locales funcionan sin conexión.',
          ),
          160,
          135,
          276,
          gold,
          'center',
          true,
          10,
        )
      a.zone(11, 128, 298, 32, () => this.configure())
      footer(s, a)
      return
    }
    heading(s, titles[l.state][a.l])
    if (l.state === 'finished' && a.game) {
      const win = a.game.result === l.seat
      text(
        s,
        win ? a.t('Victory', 'Victoria') : a.t('Defeat', 'Derrota'),
        160,
        37,
        win ? gold : red,
        'center',
        2,
      )
      text(s, a.game.wins.join('  -  '), 160, 60, ivory, 'center')
      menuList(s, a, ['again', 'quit'], 89, 16)
      tiny(
        s,
        [0, 1].map((i) => 'P' + (i + 1) + ' ' + (l.rematches[i] ? 'OK' : '...')).join('    '),
        160,
        140,
        aqua,
        'center',
      )
      footer(s, a)
      return
    }
    if (l.state === 'error') {
      paragraph(s, (messages[l.why] || messages.invalid)[a.l], 160, 68, 255, ivory, 'center')
      footer(s, a, undefined, a.t('ENTER  RETURN', 'ENTER  VOLVER'))
      return
    }
    if (l.state === 'waiting') {
      text(s, l.code, 160, 45, gold, 'center', 3, false, 2)
      text(s, a.t('Waiting for a friend', 'Esperando a un amigo'), 160, 80, ivory, 'center')
      const label =
        local()?.protocol === 'file:'
          ? a.t('Copy code', 'Copiar código')
          : a.t('Copy invite link', 'Copiar enlace')
      s.rect(90, 104, 140, 20, '#79244b')
      text(s, label, 160, 111, ivory, 'center')
      a.zone(90, 104, 140, 20, () => void this.invite())
    } else {
      const body =
        l.state === 'casual'
          ? a.t('Searching for a second player', 'Buscando otro jugador')
          : l.state === 'interrupted'
            ? a.t('Waiting for both players', 'Esperando a ambos jugadores')
            : titles[l.state][a.l]
      text(s, body, 160, 73, ivory, 'center')
      for (let j = 0; j < 5; j++) s.diamond(136 + j * 12, 99, j === Math.floor(a.clock / 9) % 5 ? 3 : 1, gold)
    }
    if (l.latency >= 0) tiny(s, 'P' + (l.seat + 1) + '   ' + l.latency + ' MS', 160, 145, aqua, 'center')
    footer(
      s,
      a,
      a.t('ESC  LEAVE', 'ESC  SALIR'),
      l.state === 'waiting' ? a.t('ENTER  INVITE', 'ENTER  INVITAR') : ' ',
    )
  }
}
