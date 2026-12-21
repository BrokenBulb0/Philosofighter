import { drawInvitation, drawRoom } from './duel'
import { directAddress } from '../net/direct'
import { readInvite, inviteUrl, sendInvite } from './invite'
export { inviteUrl } from './invite'
import { keycap } from './bindings'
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
  direct: [
    'Direct connection failed. Try another network or a WebSocket server.',
    'Falló la conexión directa. Prueba otra red o un servidor WebSocket.',
  ],
  signal: [
    'Could not reach PeerJS. Check your connection and try again.',
    'No se pudo conectar a PeerJS. Revisa tu conexión y vuelve a intentar.',
  ],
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
  unsupported: [
    'This browser cannot open this type of connection.',
    'Este navegador no admite este tipo de conexión.',
  ],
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
const nativeShare = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'
const local = () => (typeof location === 'undefined' ? null : location)
function endpoint() {
  const origin = local(),
    secure = origin?.protocol === 'https:'
  try {
    const preferred = localStorage.getItem('agora.relay') || ''
    if (preferred === 'direct') return ''
    const custom = checkedEndpoint(preferred, secure)
    if (custom) return custom
  } catch {}
  const configured = checkedEndpoint(import.meta.env?.VITE_ARENA_URL || '', secure)
  if (configured) return configured
  if (!origin || !origin.host || origin.hostname.endsWith('github.io') || origin.protocol === 'file:') return ''
  return checkedEndpoint((secure ? 'wss' : 'ws') + '://' + origin.host + '/arena', secure)
}
export class Online {
  link: Link
  address = endpoint()
  intent: Intent = 'create'
  code = ''
  invitation = false
  private appended = false
  get description() {
    const l = this.link
    return (l.state === 'error' ? messages[l.why] || messages.invalid : titles[l.state])[this.a.l]
  }
  constructor(
    private a: Arcade,
    dial?: Dial,
    clock?: () => number,
  ) {
    const invitation = readInvite(local())
    if (invitation) {
      this.invitation = true
      this.code = invitation.code
      this.address = invitation.server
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
          'Enter a WebSocket URL, DIRECT for private 1v1, or blank for default.',
          'Dirección WebSocket o DIRECT para 1v1. Vacío restaura el valor inicial.',
        ),
        this.address || 'wss://',
      )
    if (url === null) return
    const clean =
      url.trim().toLowerCase() === 'direct'
        ? 'direct'
        : checkedEndpoint(url.trim(), local()?.protocol === 'https:')
    if (url.trim() && !clean) {
      a.notify('Enter a WSS address', 'Introduce una dirección WSS')
      return
    }
    try {
      if (clean) localStorage.setItem('agora.relay', clean)
      else localStorage.removeItem('agora.relay')
    } catch {}
    this.address = clean === 'direct' ? '' : clean || endpoint()
  }
  join(action: Intent) {
    if (!this.address && action === 'casual') {
      this.a.notify('Casual requires a server', 'Casual requiere servidor')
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
    this.consumeInvitation()
    a.startSelect('online')
  }
  connect() {
    const a = this.a
    this.appended = false
    if (!this.address && !globalThis.crypto?.getRandomValues) {
      a.notify('WebRTC unavailable', 'WebRTC no disponible')
      return
    }
    const address =
      this.address || (this.intent === 'create' ? directAddress(true) : directAddress(false, this.code))
    this.link.open(
      address,
      this.intent,
      { id: a.choices[0], palette: a.palettes[0] },
      this.intent === 'join' ? this.code : '',
    )
  }
  private consumeInvitation() {
    if (!this.invitation) return
    this.invitation = false
    try {
      history.replaceState(null, '', location.pathname + location.search)
    } catch {}
  }
  private async invite(share: boolean) {
    const l = this.link
    if (l.state !== 'waiting' || l.seat !== 0 || l.isCasual) return
    const code = l.code
    const url = inviteUrl(local()?.href || 'file:///', code, this.address)
    const result = await sendInvite(url, code, this.a.l, share)
    if (l.code !== code || l.state !== 'waiting') return
    if (result === 'copied')
      this.a.notify(url ? 'Link copied' : 'Code copied', url ? 'Enlace copiado' : 'Código copiado')
  }
  key(key: Key) {
    const a = this.a,
      l = this.link,
      ok = key === 'start' || key === 'ok'
    const dir = key === 'up' || key === 'left' ? -1 : key === 'down' || key === 'right' ? 1 : 0
    if (a.screen === 'network') {
      if (this.invitation) {
        if (dir) a.cursor = a.cursor === 1 ? 0 : 1
        if (key === 'back' || (ok && a.cursor !== 1)) {
          this.consumeInvitation()
          this.address = endpoint()
          this.code = ''
          this.menu()
        } else if (ok) this.join('join')
        return
      }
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
      else if (l.state === 'waiting') {
        if (dir && nativeShare()) a.cursor = 1 - a.cursor
        if (ok || key === 'color') void this.invite(ok && a.cursor === 0)
      }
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
      if (this.invitation) {
        drawInvitation(s, a, this.code, this.address)
        return
      }
      heading(s, a.label('online'))
      tiny(
        s,
        a.t('CHOOSE YOUR FIGHTER AND SHARE A LINK', 'ELIGE LUCHADOR Y COMPARTE UN ENLACE'),
        160,
        29,
        ivory,
        'center',
      )
      menuList(s, a, onlineItems, 46, 15, 160, 191)
      s.rect(11, 128, 298, 33, dark)
      if (this.address) {
        tiny(s, a.t('ROOM SERVER', 'SERVIDOR DE SALAS'), 160, 133, muted, 'center')
        tiny(s, trim(this.address, 282, true), 160, 146, aqua, 'center')
      } else if (a.cursor === 2 || a.cursor === 3) {
        tiny(s, a.t('OPTIONAL SERVER', 'SERVIDOR OPCIONAL'), 160, 133, gold, 'center')
        tiny(
          s,
          a.t('CASUAL MATCHES NEED A WEBSOCKET SERVER', 'EL MODO CASUAL NECESITA UN SERVIDOR WEBSOCKET'),
          160,
          146,
          ivory,
          'center',
        )
      } else {
        tiny(s, 'WEBRTC  /  PEERJS', 160, 133, aqua, 'center')
        tiny(
          s,
          a.t('PLAY WITH FRIENDS. YOUR RIVAL MAY SEE YOUR IP.', 'JUEGA CON AMIGOS. TU RIVAL PUEDE VER TU IP.'),
          160,
          146,
          ivory,
          'center',
        )
      }
      a.zone(11, 128, 298, 33, () => this.configure())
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
      footer(s, a, undefined, keycap(a, 'ok') + a.t('  RETURN', '  VOLVER'))
      return
    }
    if (l.state === 'waiting' && l.seat === 0 && !l.isCasual) {
      drawRoom(s, a, l.code, local()?.protocol === 'file:', nativeShare())
      return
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
    footer(s, a, keycap(a, 'back') + a.t('  LEAVE', '  SALIR'), ' ')
  }
}
