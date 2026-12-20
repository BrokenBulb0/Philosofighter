import { pickFighter, backSelect, extraKey, finishSet, resultAction, resultItems, trialEnd } from './journeys'
import { Study } from './study'
import { Transfer } from './transfer'
import { classroom } from './academy'
import { Exhibition } from './exhibition'
import { lessons, firstLesson, completeMask } from '../content/lessons'
import { learn } from './progress'
import { Online } from './network'
import { type Game, type Config, match } from '../core/state'

import { step, skip } from '../core/engine'
import { Bot, ranks } from '../core/bot'
import { opponentLevel } from '../core/difficulty'
import { tutors } from '../content/ranks'
import { type Bank } from '../art/bank'
import { CombatView } from '../art/combat'
import { type Sound } from '../audio/mixer'
import { stage, stages } from '../content/stages'

import {
  commands,
  defaultOptions,
  fresh,
  persist,
  padDefault,
  laptopKeys,
  initialKeys,
  reserved,
} from './options'
import { Model, cycle, mainItems, type Key, type Screen, type Mode } from './model'

export class Arcade extends Model {
  study?: Study
  transfer?: Transfer
  exhibition = new Exhibition()
  listening = false
  bot?: Bot
  online: Online
  private pending = 0
  private target?: Config
  private lastKey = 0
  private menuIndex = 0
  private seed = 81223
  settingsChange = () => {}
  openSource = (url: string) => {
    if (/^https:\/\//.test(url) && typeof window !== 'undefined')
      window.open(url, '_blank', 'noopener,noreferrer')
  }
  constructor(bank: Bank, sound: Sound, opts = defaultOptions(), save = fresh()) {
    super(bank, sound, opts, save, new CombatView(bank))
    this.online = new Online(this)
    this.stage = stages.some((s) => s.id === save.arena) ? save.arena : 26
  }
  async boot() {
    await Promise.all([this.bank.basics(), this.bank.sprite(0), this.bank.sprite(11)])
    this.go('title')
  }
  go(screen: Screen, cursor = screen === 'menu' && this.screen !== 'title' ? this.menuIndex : 0) {
    if (this.screen === 'title') {
      this.exhibition.cancel()
      if (this.listening) this.sound.preview?.(false)
      this.listening = false
    }
    this.study = undefined
    if (this.screen === 'transfer' || screen === 'transfer') this.statusTime = 0
    this.transfer = screen === 'transfer' ? new Transfer(this) : undefined
    if (this.screen === 'menu' && screen !== 'menu') this.menuIndex = this.cursor
    this.age = 0
    this.cursor = cursor
    this.page = 0
    this.screen = screen
    this.zones.length = 0
    this.binding = -1
    if (screen === 'title' || screen === 'menu') {
      this.online.link.leave()
      this.sound.silence?.()
      this.sound.theme('menu')
      this.sound.atmosphere()
      this.game = undefined
      this.newFighters = []
      if (!this.roster.some((r) => r.id === this.choices[0])) this.choices[0] = 0
      if (!this.roster.some((r) => r.id === this.choices[1])) this.choices[1] = 11
      this.load(this.bank.sprite(0))
      this.load(this.bank.sprite(11))
      if (screen === 'menu') {
        this.load(this.bank.sprite(1))
        this.load(this.bank.sprite(10))
      }
    }
    if (screen === 'difficulty') {
      this.sound.silence?.()
      this.load(this.bank.sprite(tutors[cursor]))
    }
    if (screen === 'select') {
      this.sound.atmosphere()
      this.sound.theme('select')
      this.load(this.bank.sprite(this.active.id))
    }
    if (screen === 'stage') this.load(this.bank.stage(this.stage))
  }
  notify(en: string, es: string, n = 126) {
    this.status = this.t(en, es)
    this.statusTime = n
  }
  load(job: Promise<void>) {
    job.catch(() => {
      this.notify('Image could not load', 'No se pudo cargar la imagen')
    })
  }
  store() {
    persist(this.options, this.save)
    this.settingsChange()
  }
  startSelect(mode: Mode) {
    this.mode = mode
    this.pick = 0
    this.newFighters = []
    this.boxes = false
    this.data = false
    if (!this.roster.some((r) => r.id === this.choices[0])) this.choices[0] = 0
    this.go(
      'select',
      this.roster.findIndex((s) => s.id === this.choices[0]),
    )
    this.sound.call('choose')
  }
  choose(index: number) {
    const r = this.roster[cycle(index, this.roster.length)]
    this.choices[this.pick] = r.id
    this.cursor = this.roster.indexOf(r)
    this.load(this.bank.sprite(r.id))
  }
  async prepare(overrides: Partial<Config> = {}) {
    const ticket = ++this.pending
    const lesson = this.mode === 'training' || this.mode === 'trials' || this.mode === 'academy'
    const endurance = this.mode === 'survival',
      boss = this.mode === 'arcade' && this.run.chapter === 4
    this.newFighters = []
    this.perfect = false
    const [a, b] = this.choices,
      [ca, cb] = this.palettes
    const g = match({
      ids: [a, b],
      palette: [ca, a === b && ca === cb ? (cb + 1) % 4 : cb],
      stage: this.stage,
      goal: endurance ? 1 : this.options.rounds,
      seconds: this.options.time,
      lesson,
      immediate: lesson,
      boss,
      reads: this.mode === 'academy' || this.mode === 'trials' || this.options.reads,
      health: [endurance ? this.run.reserve : 100, 100],
      ...overrides,
    })
    this.target = g.config
    this.sound.preload?.(...g.config.ids)
    this.go('loading')
    try {
      await this.bank.fight(g.players[0].id, g.players[1].id, g.config.stage)
    } catch (e) {
      if (ticket === this.pending) {
        console.error(e)
        this.go('error')
      }
      return
    }
    if (ticket !== this.pending) return
    this.game = g
    this.combat = new CombatView(this.bank)
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    const level = opponentLevel(this.options.difficulty, endurance ? this.run.chapter : 0)
    this.bot = new Bot(1, level, this.seed)
    if (this.mode === 'training') this.lab.reset(g)
    if (this.mode === 'academy') this.academy.reset(g)
    if (this.mode === 'trials') this.trial.setup(g)
    if (!lesson) {
      learn(this.save, g.config.ids)
      this.store()
    }
    this.inputLog = []
    this.lastKey = 0
    this.go(lesson ? 'fight' : 'versus')
    this.sound.theme(g.config.boss ? 'boss' : 'battle')
    this.sound.atmosphere(stage(g.config.stage).air)
  }
  step(one = 0, two = 0) {
    this.age++
    this.clock++
    if (this.statusTime > 0) this.statusTime--
    if (this.screen === 'moves' && this.study) {
      this.study.tick()
      return
    }
    if (this.screen === 'title') {
      if (!this.listening) this.exhibition.tick(this)
      return
    }
    if (this.mode === 'online' && this.online.link.state !== 'idle') {
      this.online.tick(one)
      return
    }
    if (this.screen === 'versus' && this.age > 100) this.go('fight')
    if (this.screen !== 'fight' || !this.game) return
    const g = this.game
    if (this.mode === 'cpu' || this.mode === 'arcade' || this.mode === 'survival') two = this.bot!.read(g)
    if (this.mode === 'trials') two = this.trial.input(g)
    if (this.mode === 'academy') {
      const keys = this.academy.input(g, one)
      if (!keys) return
      one = keys[0]
      two = keys[1]
    }
    if (this.mode === 'training') {
      if (one !== this.lastKey && one) {
        const values = [
          '←',
          '→',
          '↑',
          '↓',
          'LP',
          'MP',
          'HP',
          'LK',
          'MK',
          'HK',
          'S',
          'G',
          'C',
          'SP',
          'U',
          'T',
          'EX',
          'D',
          'B',
        ]
        this.inputLog.unshift(values.filter((_, i) => one & (1 << i)).join(''))
        if (this.inputLog.length > 7) this.inputLog.pop()
      }
      this.lastKey = one
      const keys = this.lab.sample(g, one, two, this.bot!)
      one = keys[0]
      two = keys[1]
    }
    step(g, one, two)
    this.combat.sync(g)
    this.sound.update(g)
    if (this.mode === 'training') {
      const result = this.lab.feedback
      this.lab.update(g)
      if (!result && this.lab.feedback) this.sound.fx(this.lab.feedback > 0 ? 'focus' : 'cancel')
    }
    if (this.mode === 'academy') this.academy.tick(this, g)
    if (this.mode === 'trials' && this.trial.tick(g)) {
      trialEnd(this)
      return
    }
    if (
      (this.mode === 'cpu' || this.mode === 'arcade' || this.mode === 'survival') &&
      g.events.some((e) => e.id === 'flawless' && e.side === 0)
    )
      this.perfect = true
    if (g.phase === 'end') this.finish(g)
  }
  finish(g: Game) {
    finishSet(this, g)
  }
  changeSetting(i: number, dir: number) {
    const o = this.options
    switch (i) {
      case 0:
        o.lang = 1 - o.lang
        break
      case 1: {
        o.difficulty = cycle(o.difficulty + dir, ranks.length)
        if (this.bot && this.game && this.mode !== 'online')
          this.bot = new Bot(
            1,
            opponentLevel(o.difficulty, this.mode === 'survival' ? this.run.chapter : 0),
            this.seed + this.game.tick,
          )
        break
      }
      case 2:
        o.music = cycle(o.music + dir, 11)
        break
      case 3:
        o.fx = cycle(o.fx + dir, 11)
        break
      case 4:
        o.voice = cycle(o.voice + dir, 11)
        break
      case 5:
        o.shake = cycle(o.shake + dir, 4)
        break
      case 6:
        o.scan = cycle(o.scan + dir, 4)
        break
      case 7:
        o.crt = !o.crt
        break
      case 8:
        o.safe = !o.safe
        break
      case 9:
        o.scale = cycle(o.scale + dir, 7)
        break
      case 10:
        o.touch = cycle(o.touch + dir, 3)
        break
      case 11:
        this.keySide = 0
        this.go('keys')
        break
      case 12:
        o.time = o.time === 90 ? 60 : 90
        break
      case 13:
        o.rounds = o.rounds === 2 ? 1 : 2
        break
      case 14:
        o.contrast = !o.contrast
        break
      case 15:
        o.reads = !o.reads
        break
      case 16:
        this.go('transfer')
        break
      case 17:
        this.go(this.fromSettings)
        break
    }
    this.store()
    if (i === 4) {
      if (o.voice) this.sound.call('fury')
      else this.sound.silence?.()
    }
  }
  bindPad(pad: number) {
    if (this.binding < 0 || this.keySide !== 2) return
    if (pad !== 9 && pad >= 0 && pad < 31) {
      const map = this.options.pad,
        other = map.indexOf(pad)
      if (other >= 0 && map[this.binding] < 0 && padDefault[other] >= 0) {
        this.notify('Button in use', 'Botón en uso')
        return
      }
      if (other >= 0) map[other] = map[this.binding]
      map[this.binding] = pad
      this.store()
    }
    this.binding = -1
  }
  bind(code: string) {
    if (this.binding < 0) return
    if (this.keySide === 2) {
      if (code === 'Escape') this.binding = -1
      return
    }
    if (code !== 'Escape') {
      if (this.options.keys[1 - this.keySide].includes(code)) {
        this.notify('Other player key', 'Tecla del otro jugador')
        return
      }
      if (reserved.includes(code)) {
        this.notify('Reserved key', 'Tecla reservada')
        return
      }
      const v = this.options.keys[this.keySide],
        other = v.indexOf(code)
      if (other >= 0) v[other] = v[this.binding]
      v[this.binding] = code
      this.store()
    }
    this.binding = -1
  }
  secretFromPick = false
  showSecrets(index: number) {
    this.secretFromPick = this.screen === 'select'
    this.go('secrets', index)
  }
  tap(key: Key, index?: number) {
    if (index !== undefined) this.cursor = index
    const ok = key === 'ok' || key === 'start',
      back = key === 'back'
    const dir = key === 'up' || key === 'left' ? -1 : key === 'right' || key === 'down' ? 1 : 0
    const hor = key === 'left' || key === 'right'
    const nav = (length: number) => {
      this.cursor = cycle(this.cursor + dir, length)
    }
    if (this.screen === 'title' && (key === 'help' || (back && this.listening))) {
      this.exhibition.cancel()
      this.listening = !this.listening
      this.sound.preview?.(this.listening)
      return
    }
    if (this.screen === 'moves' && this.study) {
      this.study.handle(key)
      return
    }
    if (this.screen !== 'fight') this.sound.fx(ok ? 'select' : back ? 'cancel' : 'move')
    switch (this.screen) {
      case 'title':
        this.exhibition.cancel()
        if (hor || key === 'color') this.changeSetting(0, dir)
        else if (ok) {
          if (this.online.invitation) this.online.menu()
          else this.go('menu')
        }
        break
      case 'menu': {
        if (back) {
          this.go('title')
          break
        }
        if (key === 'help') {
          this.pick = 0
          this.movingFrom = 'menu'
          this.go('moves')
          this.page = 1
          break
        }
        if (hor && ['cpu', 'arcade', 'survival'].includes(mainItems[this.cursor])) this.changeSetting(1, dir)
        else if (dir) nav(mainItems.length)
        if (ok) {
          const choice = mainItems[this.cursor]
          if (choice === 'settings') {
            this.fromSettings = 'menu'
            this.go('settings')
          } else if (choice === 'cpu' || choice === 'arcade' || choice === 'survival') {
            this.mode = choice
            this.go('difficulty', this.options.difficulty)
          } else if (choice === 'academy') classroom(this)
          else if (choice === 'credits') this.go('credits')
          else if (choice === 'online') this.online.menu()
          else if (choice === 'book') this.go('book', this.entry)
          else if (choice === 'tournament') this.go('cup')
          else this.startSelect(choice)
        }
        break
      }
      case 'difficulty': {
        if (back) {
          this.go('menu')
          break
        }
        if (dir) nav(ranks.length)
        if (ok) {
          this.options.difficulty = this.cursor
          this.store()
          this.startSelect(this.mode)
        } else this.load(this.bank.sprite(tutors[this.cursor]))
        break
      }
      case 'classroom': {
        if (back) {
          this.go('menu', mainItems.indexOf('academy'))
          break
        }
        if (dir) this.cursor = cycle(this.cursor + dir * (hor ? 8 : 1), lessons.length)
        if (ok) {
          this.academy.lesson = this.cursor
          void this.prepare()
        }
        break
      }
      case 'graduation': {
        if (back) {
          this.go('menu')
          break
        }
        if (dir) nav(3)
        if (ok) {
          if (this.cursor === 2) this.go('menu')
          else if (this.cursor === 1) classroom(this)
          else if (this.save.lessons === completeMask) this.startSelect('cpu')
          else {
            this.academy.lesson = firstLesson(this.save.lessons)
            void this.prepare()
          }
        }
        break
      }
      case 'select': {
        if (back) {
          if (this.mode === 'online') this.online.menu()
          else backSelect(this)
          break
        }
        if (key === 'color') this.palettes[this.pick] = (this.palettes[this.pick] + 1) % 4
        if (key === 'help') {
          this.movingFrom = 'select'
          this.go('moves')
          break
        }
        if (hor || index !== undefined) this.choose(this.cursor + dir)
        else if (dir) {
          const id = this.active.id,
            items = this.roster
          const base = id < 20 ? id % 5 : Math.min(4, id - 20)
          const row = id < 20 ? Math.floor(id / 5) : 4
          const next = cycle(row + dir, items.length > 20 ? 5 : 4)
          if (next !== 4) this.choose(next * 5 + base)
          else {
            const target = 20 + Math.round((base * 5) / 4)
            const nearest = items
              .slice(20)
              .reduce((a, b) => (Math.abs(a.id - target) <= Math.abs(b.id - target) ? a : b))
            this.choose(items.indexOf(nearest))
          }
        }
        if (key === 'more') this.showSecrets(0)
        if (ok) {
          if (this.mode === 'online') this.online.connect()
          else pickFighter(this, this.seed)
        }
        break
      }
      case 'stage':
        if (back)
          this.go(
            'select',
            this.roster.findIndex((s) => s.id === this.active.id),
          )
        if (dir || index !== undefined || key === 'color') {
          const distance =
            key === 'color'
              ? 1 + ((this.clock * 71 + this.cursor * 13) % (stages.length - 1))
              : dir * (hor ? 1 : 5)
          this.cursor = cycle(this.cursor + distance, stages.length)
          this.stage = stages[this.cursor].id
          this.load(this.bank.stage(this.stage))
        }
        if (ok) {
          this.save.arena = this.stage
          this.store()
          void this.prepare()
        }
        break
      case 'loading':
        if (back) {
          this.pending++
          this.go('menu')
        }
        break
      case 'error':
        if (ok && this.target) void this.prepare(this.target)
        if (back) this.go('menu')
        break
      case 'versus':
        if (key === 'help') {
          this.pick = 0
          this.movingFrom = 'versus'
          this.go('moves')
        } else if (ok) this.go('fight')
        else if (back) this.go('menu')
        break
      case 'network':
      case 'lobby':
      case 'onlineExit':
        this.online.key(key)
        break
      case 'fight':
        if (this.mode === 'online') {
          if (key === 'start' || back) this.go('onlineExit')
          break
        }
        if (key === 'start' || back) this.go('pause')
        else if (key === 'help' && this.mode !== 'training') {
          this.pick = 0
          this.movingFrom = 'pause'
          this.go('moves')
        } else if (ok && this.game?.phase === 'intro') skip(this.game)
        else if (this.mode === 'training') {
          if (key === 'help') this.boxes = !this.boxes
          if (key === 'more') this.data = !this.data
          if (key === 'reset') {
            this.lab.reset(this.game!)
            this.inputLog = []
          }
          if (key === 'color') {
            if (this.lab.record) this.lab.playback(this.game!)
            else this.lab.start(this.game!)
            this.inputLog = []
          }
        } else if (this.mode === 'academy' && key === 'reset') this.academy.reset(this.game!)
        else if (this.mode === 'trials' && key === 'reset') {
          void this.prepare()
        }
        break
      case 'pause': {
        const items = this.pauseItems()
        if (back || key === 'start') this.go('fight')
        if (dir) nav(items.length)
        if (ok && key !== 'start') {
          switch (items[this.cursor]) {
            case 'resume':
              this.go('fight')
              break
            case 'lab':
              this.go('lab')
              break
            case 'classroom':
              classroom(this, this.academy.lesson)
              break
            case 'moves':
              this.pick = 0
              this.movingFrom = 'pause'
              this.go('moves')
              break
            case 'retry':
              void this.prepare()
              break
            case 'settings':
              this.fromSettings = 'pause'
              this.go('settings')
              break
            case 'select':
              this.startSelect(this.mode)
              break
            case 'menu':
              this.go('menu')
              break
          }
        }
        break
      }
      case 'finish': {
        const items = resultItems(this)
        if (dir) nav(items.length)
        if (back) resultAction(this, this.mode === 'tournament' ? 'bracket' : 'menu')
        if (ok) resultAction(this, items[this.cursor])
        break
      }
      case 'settings':
        if (back) this.go(this.fromSettings)
        else if (hor || ok) this.changeSetting(this.cursor, dir || 1)
        else if (key === 'color' || key === 'more') this.cursor = this.cursor < 9 ? 9 : 0
        else if (dir) nav(18)
        break
      case 'transfer':
        this.transfer!.handle(key)
        break
      case 'keys':
        if (back) {
          this.go('settings', 11)
          break
        }
        if (hor) this.keySide = cycle(this.keySide + dir, 3)
        else if (dir) nav(commands.length)
        if (ok) this.binding = this.cursor
        if (key === 'color' && this.keySide === 1) {
          const profile = this.options.keys[1][4] === 'Digit1' ? initialKeys[1] : laptopKeys
          if (profile.some((k) => this.options.keys[0].includes(k))) {
            this.notify('P1 key conflict', 'Tecla asignada a J1')
            break
          }
          this.options.keys[1] = [...profile]
          this.store()
        }
        if (key === 'reset') {
          if (this.keySide === 2) this.options.pad = [...padDefault]
          else {
            const map = initialKeys[this.keySide]
            if (map.some((k) => this.options.keys[1 - this.keySide].includes(k))) {
              this.notify('Other player key', 'Tecla del otro jugador')
              break
            }
            this.options.keys[this.keySide] = [...map]
          }
          this.store()
        }
        break
      case 'moves':
        if (key === 'color') {
          this.study = new Study(this, index ?? 0)
          break
        }
        if (back || ok)
          this.go(
            this.movingFrom,
            this.movingFrom === 'select'
              ? this.roster.findIndex((s) => s.id === this.active.id)
              : this.movingFrom === 'menu'
                ? this.menuIndex
                : 0,
          )
        else if (hor && (this.movingFrom === 'pause' || this.movingFrom === 'versus')) this.pick = 1 - this.pick
        else if (dir) this.page = cycle(this.page + dir, 4)
        break
      case 'credits':
        if (ok || back) this.go('menu')
        break
      default:
        extraKey(this, key)
        break
    }
  }
  pauseItems(): string[] {
    if (['arcade', 'survival', 'tournament'].includes(this.mode)) return ['resume', 'moves', 'settings', 'menu']
    if (this.mode === 'academy') return ['resume', 'classroom', 'retry', 'moves', 'settings', 'menu']
    if (this.mode === 'training') return ['resume', 'lab', 'moves', 'retry', 'settings', 'select', 'menu']
    return ['resume', 'moves', 'retry', 'settings', 'select', 'menu']
  }
  point(x: number, y: number) {
    const hit = this.zones.find((z) => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h)
    if (hit) {
      hit.fn()
      return true
    }
    return false
  }
}
