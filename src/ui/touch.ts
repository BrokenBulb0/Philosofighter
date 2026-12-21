import {
  type Box,
  deckLayout,
  directionAt,
  resourceBand,
  touchKeys,
  type TouchKey,
  type Deck,
} from './touch-layout'
import { deckArt, deckBase, touchName } from '../art/touch'
import { Surface } from '../art/pixels'
import type { Arcade } from './game'
import type { Key } from './model'

function place(el: HTMLElement, b: Box) {
  Object.assign(el.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' })
}
type Contact = { original: TouchKey; current?: TouchKey; onRelease?: () => void }
export class TouchDeck {
  private contacts = new Map<number, Contact>()
  private pending = new Map<number, number>()
  private buttons = new Map<TouchKey, HTMLButtonElement>()
  private visible = new Set<TouchKey>()
  private layout?: Deck
  private backdrop?: Surface
  private buffer?: Surface
  private surface?: ImageData
  private ctx?: CanvasRenderingContext2D
  private x = 0
  private y = 0
  private band = -1
  private panel = document.getElementById('touch')!
  private display = document.getElementById('deck')! as HTMLCanvasElement
  private matches = matchMedia('(any-pointer: coarse)')
  private seenTouch = false
  private wasFighting = false
  private wasScreen = ''
  private enabled = false
  constructor(
    private game: Arcade,
    private el: HTMLCanvasElement,
    private audio: () => void,
    private nav: (key: Key, source: string) => void,
    private release: (source: string) => void,
    private resize: () => void,
  ) {
    for (const key of touchKeys) {
      const button = document.createElement('button')
      button.tabIndex = -1
      button.type = 'button'
      button.textContent = key.label
      button.dataset.mask = String(key.mask)
      button.dataset.key = key.label
      button.hidden = true
      this.buttons.set(key, button)
      document.getElementById(key.group)!.appendChild(button)
      button.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return
        e.preventDefault()
        if (this.contacts.has(e.pointerId)) this.remove(e.pointerId, false)
        button.setPointerCapture(e.pointerId)
        this.audio()
        this.game.device = 'touch'
        const c: Contact = { original: key, current: key }
        this.contacts.set(e.pointerId, c)
        if (key.label === 'FULL') c.onRelease = () => this.full()
        else if (this.game.screen === 'fight' && key.mask) this.pending.set(e.pointerId, key.mask)
        else if (key.menu) {
          const run = () => this.nav(key.menu!, 'touch' + e.pointerId)
          // Web Share, clipboard and dialogs need a completed touch gesture.
          if (this.game.screen === 'lobby' || this.game.screen === 'network') c.onRelease = run
          else run()
        }
        this.paint()
      })
      if (key.group === 'arrows')
        button.addEventListener('pointermove', (e) => {
          const c = this.contacts.get(e.pointerId)
          if (!c || c.original !== key || this.game.screen !== 'fight') return
          const hit = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
          const next =
            hit?.parentElement?.id === 'arrows'
              ? touchKeys.find((item) => item.mask === Number(hit.dataset.mask) && item.group === 'arrows')
              : this.layout
                ? directionAt(this.layout.slots, e.clientX - this.x, e.clientY - this.y)
                : undefined
          if (c.current === next) return
          c.current = next
          if (this.pending.has(e.pointerId)) this.pending.set(e.pointerId, next?.mask ?? 0)
          this.paint()
        })
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
        button.addEventListener(type, (e) => {
          if (this.contacts.get(e.pointerId)?.original !== key) return
          this.remove(e.pointerId, type === 'pointerup')
        })
      }
      button.addEventListener('click', (e) => {
        if (e.detail !== 0 || !this.enabled || !this.visible.has(key)) return
        this.audio()
        this.game.device = 'touch'
        if (key.label === 'FULL') this.full()
        else if (this.game.screen === 'fight' && key.mask) this.pending.set(-1, key.mask)
        else if (key.menu) this.game.tap(key.menu)
      })
    }
    this.matches.addEventListener?.('change', this.resize)
    window.visualViewport?.addEventListener('resize', this.resize)
  }
  private full() {
    const result = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
    result?.catch(() => this.game.notify('Fullscreen unavailable', 'Pantalla completa no disponible'))
  }
  detect() {
    this.game.device = 'touch'
    if (!this.seenTouch) {
      this.seenTouch = true
      if (!this.enabled) this.resize()
    }
  }
  private remove(id: number, up: boolean) {
    const c = this.contacts.get(id)
    this.contacts.delete(id)
    if (up) c?.onRelease?.()
    else this.pending.delete(id)
    this.release('touch' + id)
    this.paint()
  }
  clear() {
    for (const id of this.contacts.keys()) this.release('touch' + id)
    this.contacts.clear()
    this.pending.clear()
    this.paint()
  }
  private progress() {
    const g = this.game
    return resourceBand(g.game?.players[g.mode === 'online' ? g.online.link.seat : 0].logos ?? 0)
  }
  private paint() {
    if (!this.layout || !this.surface || !this.ctx || !this.backdrop) return
    const pressed = new Set<TouchKey>()
    for (const c of this.contacts.values()) if (c.current) pressed.add(c.current)
    this.band = this.progress()
    deckArt(this.layout, pressed, this.band, this.backdrop, this.buffer)
    this.ctx.putImageData(this.surface, 0, 0)
  }
  arrange(w: number, h: number, x: number, y: number) {
    const o = this.game.options
    const on =
      o.touch === 1 ||
      (o.touch === 0 &&
        (this.seenTouch ||
          this.matches.matches ||
          matchMedia('(pointer:coarse)').matches ||
          navigator.maxTouchPoints > 0))
    const fighting = this.game.screen === 'fight'
    if (
      this.wasFighting !== fighting ||
      this.wasScreen !== this.game.screen ||
      (this.enabled && (!on || this.layout?.w !== Math.floor(w) || this.layout?.h !== Math.floor(h)))
    )
      this.clear()
    this.wasFighting = fighting
    this.wasScreen = this.game.screen
    this.enabled = on
    document.body.classList.toggle('touch', on)
    if (!on) {
      this.el.style.left = this.el.style.top = ''
      this.layout = this.backdrop = this.buffer = this.surface = undefined
      return false
    }
    if (this.game.age === 0 && this.game.screen === 'title') this.game.device = 'touch'
    this.x = x
    this.y = y
    const d = (this.layout = deckLayout(
      w,
      h,
      fighting,
      this.game.l,
      Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen),
      o.scale,
    ))
    const g = d.game
    place(this.el, { x: x + g.x, y: y + g.y, w: g.w, h: g.h })
    place(this.panel, { x, y, w: d.w, h: d.h })
    this.visible.clear()
    for (const button of this.buttons.values()) button.hidden = true
    for (const slot of d.slots) {
      const button = this.buttons.get(slot.key)!
      this.visible.add(slot.key)
      button.hidden = false
      const title = touchName(slot.key, d.lang)
      button.title = title
      button.setAttribute('aria-label', title)
      place(button, slot)
    }
    this.display.width = d.w
    this.display.height = d.h
    this.ctx = this.display.getContext('2d', { alpha: false })!
    this.surface = this.ctx.createImageData(d.w, d.h)
    this.buffer = new Surface(d.w, d.h)
    this.buffer.data = new Uint32Array(this.surface.data.buffer)
    this.backdrop = deckBase(d)
    this.paint()
    return true
  }
  sample() {
    if (this.enabled && this.progress() !== this.band) this.paint()
    let keys = 0
    if (this.game.screen === 'fight') {
      for (const contact of this.contacts.values()) keys |= contact.current?.mask ?? 0
      for (const mask of this.pending.values()) keys |= mask
    }
    this.pending.clear()
    return keys
  }
}
