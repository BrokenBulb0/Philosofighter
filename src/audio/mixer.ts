import { pathFor } from '../assets/load'
import type { Theme } from './score'
import { cueRange } from './cuepoints'
import { calls, type Call } from './announcer'
import type { Game } from '../core/state'
import { M } from '../core/moves'
import { stage } from '../content/stages'
type Channel = 'music' | 'fx' | 'voice'
export interface Levels {
  music: number
  fx: number
  voice: number
  lang: number
}
export interface Sound {
  /** Elapsed Web Audio seconds in the opening loop. Undefined if silent. */
  readonly overtureTime?: number
  preview?(enabled: boolean): void
  theme(id: Theme): void
  atmosphere(id?: string): void
  fx(id: string): void
  cast?(id: number, slot: number): void
  preload?(...ids: number[]): void
  call(id: Call): void
  silence?(): void
  update(g: Game): void
}
export const silent: Sound = { theme() {}, atmosphere() {}, fx() {}, call() {}, update() {} }
const impacts = new Set([
  'light',
  'punch',
  'kick',
  'heavy',
  'throw',
  'block',
  'perfect',
  'counter',
  'tech',
  'jump',
  'land',
  'dash',
  'shot',
  'special',
  'ultimate',
  'super',
  'ko',
  'flawless',
  'round',
  'bell',
  'taunt',
  'fall',
  'phase',
  'focus',
  'clash',
  'grab',
  'armor',
])
type Track = { source: AudioBufferSourceNode; bus: GainNode; start: number; id: string }
export class Mixer implements Sound {
  private ctx?: AudioContext
  private buses?: Record<Channel, GainNode>
  private cache = new Map<string, Promise<AudioBuffer>>()
  private music?: Track
  private ambience?: Track
  private announcer?: AudioBufferSourceNode
  private duck?: GainNode
  private song: Theme = 'menu'
  private air = ''
  private voiceToken = 0
  private sounds = 0
  private active = true
  private announcedTime = -1
  private initialized = false
  private scheduled = false
  private audition = false
  preview(enabled: boolean) {
    this.audition = enabled
    this.levels()
  }
  private get musicVolume() {
    return this.opts.music || (this.audition ? 5 : 0)
  }
  private pending = [0, 0]
  constructor(private opts: Levels) {}
  get overtureTime() {
    const c = this.ctx,
      m = this.music
    if (!m || !c || m.id !== 'menu' || this.song !== 'menu' || c.state !== 'running' || !this.musicVolume)
      return undefined
    return Math.max(0, c.currentTime - m.start) % m.source.buffer!.duration
  }
  /** Queue Mozart early. A suspended context starts at sample zero on activation. */
  prime() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      let c: AudioContext
      try {
        c = this.ctx = new AudioContext({ latencyHint: 'interactive' })
      } catch {
        return
      }
      const limit = c.createDynamicsCompressor()
      limit.threshold.value = -6
      limit.ratio.value = 8
      limit.knee.value = 4
      limit.connect(c.destination)
      const buses = (this.buses = { music: c.createGain(), voice: c.createGain(), fx: c.createGain() })
      this.duck = c.createGain()
      buses.music.connect(this.duck).connect(limit)
      buses.fx.connect(limit)
      buses.voice.connect(limit)
      this.levels(true)
    }
    if (!this.scheduled && this.musicVolume) {
      this.scheduled = true
      void this.loop(this.song, false)
    }
  }
  unlock() {
    this.prime()
    if (!this.ctx) return
    if (this.ctx.state !== 'running' && this.active) void this.ctx.resume().catch(() => {})
    if (!this.initialized) {
      this.initialized = true
      if (this.air) void this.loop(this.air, true)
      if (this.opts.voice) for (const id of calls) this.get('dragon/' + id).catch(() => {})
      for (const id of [
        'select',
        'move',
        'cancel',
        'light',
        'punch',
        'heavy',
        'block',
        'kick',
        'jump',
        'dash',
        'land',
        'special',
      ]) {
        this.get('fx/' + id).catch(() => {})
      }
    }
  }
  focus(active: boolean) {
    this.active = active
    if (this.ctx) (active ? this.ctx.resume() : this.ctx.suspend()).catch(() => {})
  }
  levels(first = false) {
    const b = this.buses
    if (!this.ctx || !b) return
    const time = this.ctx.currentTime
    for (const channel of ['music', 'voice', 'fx'] as const) {
      const level =
        (channel === 'music' ? this.musicVolume : this.opts[channel]) *
        { music: 0.061, fx: 0.086, voice: 0.094 }[channel]
      if (first) b[channel].gain.setValueAtTime(level, time)
      else b[channel].gain.setTargetAtTime(level, time, 0.02)
    }
    if (!first && !this.scheduled && this.musicVolume) this.prime()
  }
  private get(key: string) {
    const prev = this.cache.get(key)
    if (prev) return prev
    const promise = fetch(pathFor('audio/' + key + '.wav'))
      .then((res) => {
        if (!res.ok) throw Error('Missing sound ' + key)
        return res.arrayBuffer()
      })
      .then((file) => this.ctx!.decodeAudioData(file))
    this.cache.set(key, promise)
    promise.catch(() => this.cache.delete(key))
    return promise
  }
  theme(id: Theme) {
    if (id === this.song) return
    this.song = id
    if (this.ctx && this.scheduled) void this.loop(id, false)
  }
  atmosphere(id = '') {
    if (id === this.air) return
    this.air = id
    if (this.ctx) void this.loop(id, true)
  }
  private async loop(id: string, ambient: boolean) {
    const c = this.ctx!
    const lane = Number(ambient),
      ticket = ++this.pending[lane]
    const data = id ? await this.get((ambient ? 'fx/' : 'music/') + id).catch(() => undefined) : null
    if (ticket !== this.pending[lane] || (ambient ? this.air : this.song) !== id) return
    if (data === undefined) {
      if (!ambient) this.scheduled = false
      return
    }
    const prev = ambient ? this.ambience : this.music
    const now = c.currentTime
    if (prev) {
      prev.bus.gain.cancelScheduledValues(now)
      prev.bus.gain.setTargetAtTime(0, now, 0.045)
      prev.source.stop(now + 0.28)
    }
    if (!data) {
      if (ambient) this.ambience = undefined
      return
    }
    const source = c.createBufferSource(),
      bus = c.createGain()
    source.buffer = data
    source.loop = id !== 'over' && id !== 'victory'
    bus.gain.setValueAtTime(0, now)
    bus.gain.linearRampToValueAtTime(ambient ? 0.36 : 1, now + 0.19)
    source.connect(bus).connect(this.buses![ambient ? 'fx' : 'music'])
    source.onended = () => {
      source.disconnect()
      bus.disconnect()
    }
    source.start()
    const track = { source, bus, start: now, id }
    if (ambient) this.ambience = track
    else this.music = track
  }
  preload(...ids: number[]) {
    if (!this.ctx || !this.opts.fx) return
    for (const id of ids) this.get('arts/' + id).catch(() => {})
  }
  cast(id: number, slot: number) {
    if (slot >= 0 && slot <= 5) void this.one(String(id), 'fx', slot)
    else this.fx('special')
  }
  private async one(id: string, channel: 'voice' | 'fx', slot?: number) {
    if (!this.ctx || !this.active || !this.opts[channel] || this.sounds >= 24) return
    const token = channel === 'voice' ? ++this.voiceToken : 0
    const requested = this.ctx.currentTime
    const path = (slot !== undefined ? 'arts' : channel === 'fx' ? 'fx' : 'dragon') + '/' + id
    const buf = await this.get(path).catch(() => null)
    if (!buf && slot !== undefined && slot < 4) {
      this.fx('special')
      return
    }
    if (
      !buf ||
      !this.active ||
      !this.opts[channel] ||
      this.sounds >= 24 ||
      (token && token !== this.voiceToken)
    )
      return
    const now = this.ctx.currentTime
    if (now - requested > (token ? 0.38 : 0.16)) return
    if (channel === 'voice' && this.announcer) this.announcer.stop()
    const node = this.ctx.createBufferSource()
    node.buffer = buf
    node.connect(this.buses![channel])
    if (channel === 'voice') {
      this.announcer = node
      // A dedicated gain stage keeps momentary ducking independent of the
      // user's music setting and of crossfades between themes.
      const duck = this.duck!.gain
      duck.cancelScheduledValues(now)
      duck.setTargetAtTime(0.51, now, 0.018)
      duck.setTargetAtTime(1, now + Math.max(0.1, buf.duration - 0.05), 0.112)
    }
    this.sounds++
    node.onended = () => {
      this.sounds--
      node.disconnect()
      if (this.announcer === node) this.announcer = undefined
    }
    if (slot === undefined) node.start()
    else node.start(0, ...cueRange(slot))
  }
  fx(id: string) {
    void this.one(id, 'fx')
  }
  call(id: Call) {
    void this.one(id, 'voice')
  }
  silence() {
    this.voiceToken++
    this.announcer?.stop()
    this.announcer = undefined
    if (!this.ctx || !this.duck) return
    const now = this.ctx.currentTime
    this.duck.gain.cancelScheduledValues(now)
    this.duck.gain.setTargetAtTime(1, now, 0.08)
  }
  update(g: Game) {
    for (const e of g.events) {
      if (e.id === 'special' || e.id === 'ultimate' || e.id === 'super') {
        this.cast(g.players[e.side].id, e.move - M.S1)
        if (e.id !== 'special') this.fx(e.id)
      } else if (impacts.has(e.id)) this.fx(e.id)
      if (e.id === 'reversal' || e.id === 'pattern') this.fx('focus')
      if (e.id === 'round') {
        this.announcedTime = -1
        const final = g.wins.every((w) => w === g.config.goal - 1) && g.config.goal > 1
        const take: Call =
          final || g.round > 3
            ? g.config.boss
              ? 'death'
              : 'final'
            : g.config.boss && g.round === 1
              ? 'boss'
              : g.round === 1
                ? 'round1'
                : g.round === 2
                  ? 'round2'
                  : 'round3'
        this.call(take)
        this.theme(g.config.boss ? 'boss' : final ? 'final' : 'battle')
        this.atmosphere(stage(g.config.stage).air)
      }
      if (e.id === 'bell') this.call('debate')
      if (e.id === 'counter' && e.amount) this.call('vicious')
      if (e.id === 'ko') this.call(e.move === M.Ult ? 'finish' : g.players[e.side].flawless ? 'knockout' : 'ko')
    }
    if (
      g.phase === 'fight' &&
      g.time > 0 &&
      g.time <= 600 &&
      g.time % 60 === 0 &&
      g.time !== this.announcedTime
    ) {
      this.announcedTime = g.time
      this.fx('countdown')
    }
  }
}
