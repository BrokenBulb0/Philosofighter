import { viewport } from './viewport'
import { B } from '../core/buttons'
import type { Duo } from '../core/state'
import { commands, PadChords } from './options'
import type { Arcade } from './game'
import type { Key } from './model'
const menuKeys: Record<string, Key> = {
  KeyW: 'up',
  KeyA: 'left',
  KeyS: 'down',
  KeyD: 'right',
  ArrowDown: 'down',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowLeft: 'left',
  Escape: 'back',
  Backspace: 'back',
  Enter: 'ok',
  Space: 'ok',
  KeyJ: 'ok',
  KeyK: 'back',
  KeyC: 'color',
  KeyR: 'reset',
  Slash: 'help',
  F2: 'help',
  F3: 'more',
  NumpadEnter: 'ok',
}
const menuPads: Record<number, Key> = {
  0: 'ok',
  1: 'back',
  2: 'color',
  3: 'help',
  12: 'up',
  13: 'down',
  14: 'left',
  15: 'right',
  9: 'start',
  8: 'reset',
}
export class Controller {
  private repeat?: { key: Key; source: string; screen: string; age: number }
  private nav(key: Key, source: string) {
    this.a.tap(key)
    const screen = this.a.screen
    this.repeat =
      ['up', 'down', 'left', 'right'].includes(key) &&
      ['select', 'stage', 'menu', 'book', 'keys', 'classroom', 'settings'].includes(screen)
        ? { key, source, screen, age: 0 }
        : undefined
  }
  private releaseNav(source: string) {
    if (this.repeat?.source === source) this.repeat = undefined
  }
  private held = new Set<string>()
  private tapKeys = new Set<string>()
  private padKeys = [0, 0]
  private touch = new Map<number, number>()
  private touchTap = 0
  private padNames = ['', '']
  private touchVisible = false
  private chords = [new PadChords(), new PadChords()]
  private padSeats = [-1, -1]
  constructor(
    private a: Arcade,
    private el: HTMLCanvasElement,
    private sound: () => void,
  ) {
    const button = el
    const hit = (e: PointerEvent) => {
      const r = button.getBoundingClientRect()
      return [((e.clientX - r.left) * 320) / r.width, ((e.clientY - r.top) * 180) / r.height] as const
    }
    button.addEventListener('pointerdown', (e) => {
      this.sound()
      if (e.button !== 0) return
      if (e.pointerType === 'touch') a.device = 'touch'
      this.a.point(...hit(e))
    })
    // Touch browsers can grant audio activation on release instead of press.
    document.addEventListener('pointerup', () => this.sound())
    button.addEventListener('pointermove', (e) => {
      const [x, y] = hit(e)
      button.style.cursor = a.zones.some((z) => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h)
        ? 'pointer'
        : 'default'
    })
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      a.device = 'keys'
      this.sound()
      if (e.code === 'F11') {
        e.preventDefault()
        if (document.fullscreenElement) void document.exitFullscreen()
        else document.documentElement.requestFullscreen?.().catch(() => {})
        return
      }
      if (a.binding >= 0) {
        e.preventDefault()
        if (!e.repeat) a.bind(e.code)
        return
      }
      if (e.code === 'F1') {
        e.preventDefault()
        if (!e.repeat) a.debug = !a.debug
        return
      }
      const k = a.screen === 'title' && e.code === 'KeyM' ? 'help' : menuKeys[e.code],
        mapped = a.options.keys.some((keys) => keys.includes(e.code))
      if (!k && !mapped) return
      e.preventDefault()
      if (e.repeat) return
      if (a.screen === 'fight') {
        if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
          if (e.code !== 'Escape' && a.game?.phase === 'intro') a.tap('ok')
          else a.tap('back')
        } else if (k && !mapped) a.tap(k)
        else {
          this.held.add(e.code)
          this.tapKeys.add(e.code)
        }
      } else if (k) this.nav(k, e.code)
    })
    document.addEventListener('keyup', (e) => {
      this.held.delete(e.code)
      this.releaseNav(e.code)
    })
    const make = (parent: string, label: string, bit: number, menu: Key) => {
      const ctrl = document.createElement('button')
      ctrl.tabIndex = -1
      ctrl.type = 'button'
      ctrl.textContent = label
      if (bit >= B.Art) ctrl.dataset.act = 'true'
      ctrl.dataset.mask = String(bit)
      ctrl.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        ctrl.setPointerCapture(e.pointerId)
        this.sound()
        a.device = 'touch'
        ctrl.classList.add('held')
        if (a.screen !== 'fight' || !bit) this.nav(menu, 'touch' + e.pointerId)
        else {
          this.touch.set(e.pointerId, bit)
          this.touchTap |= bit
        }
      })
      if (parent === 'arrows')
        ctrl.addEventListener('pointermove', (e) => {
          if (!this.touch.has(e.pointerId)) return
          const hit = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
          const key = hit?.parentElement?.id === parent ? Number(hit.dataset.mask) || 0 : 0
          this.touch.set(e.pointerId, key)
          for (const child of ctrl.parentElement?.children ?? []) child.classList.toggle('held', child === hit)
        })
      const up = (e: PointerEvent) => {
        this.releaseNav('touch' + e.pointerId)
        this.touch.delete(e.pointerId)
        ctrl.classList.remove('held')
        if (parent === 'arrows')
          for (const child of ctrl.parentElement?.children ?? []) child.classList.remove('held')
      }
      for (const kind of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
        ctrl.addEventListener(kind, up)
      document.getElementById(parent)!.appendChild(ctrl)
    }
    const directions: [string, number, Key][] = [
      ['↖', B.Left | B.Up, 'left'],
      ['↑', B.Up, 'up'],
      ['↗', B.Right | B.Up, 'right'],
      ['←', B.Left, 'left'],
      ['◆', B.Guard, 'ok'],
      ['→', B.Right, 'right'],
      ['↙', B.Left | B.Down, 'left'],
      ['↓', B.Down, 'down'],
      ['↘', B.Right | B.Down, 'right'],
    ]
    const acts: [string, number, Key][] = [
      ['LP', B.LP, 'ok'],
      ['MP', B.MP, 'back'],
      ['HP', B.HP, 'color'],
      ['ART', B.Art, 'help'],
      ['LK', B.LK, 'ok'],
      ['MK', B.MK, 'back'],
      ['HK', B.HK, 'reset'],
      ['EX', B.Ex, 'more'],
      ['GR', B.Grab, 'reset'],
      ['CTR', B.Read, 'help'],
      ['SP', B.Super, 'ok'],
      ['ULT', B.Ult, 'ok'],
    ]
    for (const item of directions) make('arrows', ...item)
    for (const item of acts) make('punches', ...item)
    make('middle', 'II', 0, 'back')
    make('middle', 'DASH', B.Dash, 'color')
    make('middle', 'T', B.Taunt, 'help')
    document.addEventListener('contextmenu', (e) => e.preventDefault())
    window.addEventListener('resize', () => this.resize())
    this.resize()
  }
  clear() {
    this.repeat = undefined
    this.held.clear()
    this.tapKeys.clear()
    this.touchTap = 0
    this.touch.clear()
    this.padKeys = [0, 0]
    this.chords.forEach((chord) => chord.clear())
    for (const el of document.querySelectorAll('#touch button.held')) el.classList.remove('held')
  }
  resize() {
    const o = this.a.options
    this.touchVisible = o.touch === 1 || (o.touch === 0 && matchMedia('(pointer:coarse)').matches)
    document.body.classList.toggle('touch', this.touchVisible)
    const bar = document.getElementById('touch')!
    document.body.classList.toggle('rails', false)
    const reserve = this.touchVisible ? bar.offsetHeight : 0
    const style = getComputedStyle(document.body)
    const width = window.innerWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    const height = window.innerHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    const box = viewport(width, height, reserve, this.touchVisible, this.a.screen === 'fight', o.scale)
    document.body.classList.toggle('rails', box.side)
    if (box.side) document.body.style.setProperty('--rail', box.rail + 'px')
    this.el.style.width = box.width + 'px'
    this.el.style.height = box.height + 'px'
  }
  sample(): Duo<number> {
    const a = this.a,
      keys: Duo<number> = [0, 0]
    for (const side of [0, 1] as const) {
      a.options.keys[side].forEach((code, i) => {
        if (this.held.has(code) || this.tapKeys.has(code)) keys[side] |= commands[i]
      })
    }
    this.tapKeys.clear()
    for (const bit of this.touch.values()) keys[0] |= bit
    keys[0] |= this.touchTap
    this.touchTap = 0
    const pads = navigator.getGamepads?.() ?? []
    // Keep the surviving controller on its original side during hot plug.
    const connected = Array.from(pads)
      .map((pad, index) => (pad?.connected ? index : -1))
      .filter((index) => index !== -1)
    for (let i = 0; i < 2; i++) {
      if (!connected.includes(this.padSeats[i])) this.padSeats[i] = -1
    }
    for (const index of connected) {
      const empty = this.padSeats.indexOf(-1)
      if (empty >= 0 && !this.padSeats.includes(index)) this.padSeats[empty] = index
    }
    let menuArmed = true
    for (const side of [0, 1] as const) {
      const p = pads[this.padSeats[side]]
      if (!p) {
        if (this.repeat?.source.startsWith('pad' + side + ':')) this.repeat = undefined
        if (this.padNames[side]) {
          this.padNames[side] = ''
          this.padKeys[side] = 0
          this.chords[side].clear()
          a.notify('Pad disconnected', 'Mando desconectado')
          if (a.screen === 'fight') a.tap('back')
        }
        continue
      }
      if (!this.padNames[side]) a.notify('P' + (side + 1) + '  Gamepad', 'P' + (side + 1) + '  Mando')
      this.padNames[side] = p.id
      let flags = 0
      p.buttons.forEach((v, i) => {
        if (i < 31 && (v.pressed || v.value > 0.6)) flags |= 1 << i
      })
      if (p.axes[0] < -0.48) flags |= 1 << 14
      if (p.axes[0] > 0.48) flags |= 1 << 15
      if (p.axes[1] < -0.48) flags |= 1 << 12
      if (p.axes[1] > 0.48) flags |= 1 << 13
      const edge = flags & ~this.padKeys[side]
      this.padKeys[side] = flags
      if (
        this.repeat?.source.startsWith('pad' + side + ':') &&
        !(flags & (1 << Number(this.repeat.source.split(':')[1])))
      )
        this.repeat = undefined
      if (edge) {
        this.sound()
        if (!side) a.device = 'pad'
      }
      if (a.binding >= 0) {
        if (a.keySide === 2 && edge) a.bindPad(31 - Math.clz32(edge & -edge))
        else if (edge & (1 << 9)) a.binding = -1
        continue
      }
      if (a.screen === 'fight') {
        if (edge & (1 << 9)) a.tap('back')
        keys[side] |= this.chords[side].sample(flags, a.options.pad)
      } else if (menuArmed && edge) {
        for (const [n, k] of Object.entries(menuPads)) {
          if (edge & (1 << Number(n))) {
            this.nav(k, 'pad' + side + ':' + n)
            menuArmed = false
            break
          }
        }
      }
    }
    const r = this.repeat
    if (r) {
      if (a.screen !== r.screen || a.binding >= 0) this.repeat = undefined
      else if (++r.age >= 19 && (r.age - 19) % 5 === 0) a.tap(r.key)
    }
    return keys
  }
}
