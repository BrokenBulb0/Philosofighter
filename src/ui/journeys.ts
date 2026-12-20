import { type Game, type Side } from '../core/state'
import { school } from '../content/roster'
import { archive } from '../content/archive'
import type { Arcade } from './game'
import { Run, Bracket, addOnce, awards } from './progress'
import { cycle, type Key } from './model'
import { comboNames } from '../content/combos'
import { Lab, dummyModes, labItems } from './training'

export function tournament(a: Arcade) {
  a.go('bracket')
  if (a.cup.winner) return
  const [p, q] = a.cup.pair
  a.choices = [p.id, q.id]
  a.palettes = [p.palette, q.palette]
  a.stage = a.cup.field.length === 2 ? 26 : q.id
  a.load(a.bank.fight(p.id, q.id, a.stage))
}
export function chapter(a: Arcade) {
  const run = a.run
  if (run.done) {
    a.go('ending')
    a.sound.theme('victory')
    a.load(a.bank.sprite(run.hero))
    return
  }
  const opponent = run.scene()
  a.choices = [run.hero, opponent]
  a.palettes = [run.color, 0]
  a.stage = opponent
  a.go('story')
  a.sound.theme('select')
  a.load(a.bank.stage(a.stage))
}
export function survivor(a: Arcade) {
  const run = a.run,
    foe = run.survivor()
  a.choices = [run.hero, foe]
  a.palettes = [run.color, 0]
  a.stage = foe
  void a.prepare()
}
export function pickFighter(a: Arcade, seed: number) {
  const id = a.choices[0],
    color = a.palettes[0]
  switch (a.mode) {
    case 'tournament':
      a.cup.enter(id, color)
      if (a.cup.entrants.length === a.cup.size) tournament(a)
      else {
        a.palettes[0] = 0
        a.choose(a.cursor + 1)
      }
      return
    case 'arcade':
    case 'survival':
      a.run = new Run(id, color, seed)
      if (a.mode === 'arcade') chapter(a)
      else survivor(a)
      return
    case 'trials':
      a.choices[1] = school(id).rival
      a.palettes[1] = 0
      a.stage = id
      a.go('trial')
      a.load(a.bank.stage(id))
      return
  }
  if (!a.pick) {
    a.pick = 1
    const index = a.roster.findIndex((c) => c.id === a.choices[1])
    a.choose(index < 0 ? 0 : index)
  } else {
    if (a.mode === 'training') a.lab = new Lab()
    a.stage = a.choices[1]
    a.go('stage', a.stage)
  }
}
export function backSelect(a: Arcade) {
  if (a.mode === 'tournament') {
    if (a.cup.entrants.length > 0) {
      const previous = a.cup.entrants.pop()!
      a.palettes[0] = previous.palette
      a.choose(a.roster.findIndex((s) => s.id === previous.id))
    } else a.go('cup')
  } else if (a.pick === 0 && ['cpu', 'arcade', 'survival'].includes(a.mode))
    a.go('difficulty', a.options.difficulty)
  else if (a.pick === 0) a.go('menu')
  else {
    a.pick = 0
    a.go(
      'select',
      a.roster.findIndex((s) => s.id === a.choices[0]),
    )
  }
}
export function resultItems(a: Arcade): string[] {
  switch (a.mode) {
    case 'arcade':
      if (a.game?.result === 0) return [a.run.done ? 'ending' : 'next', 'menu']
      return a.run.credits > 0 ? ['continue', 'menu'] : ['select', 'menu']
    case 'survival':
      return a.game?.result === 0 ? ['continue', 'menu'] : ['select', 'menu']
    case 'tournament':
      return ['bracket']
    default:
      return ['again', 'select', 'menu']
  }
}
export function finishSet(a: Arcade, g: Game) {
  const victory = a.mode === 'versus' || a.mode === 'tournament' || g.result === 0
  const extras: number[] = []
  if (victory) a.save.wins++
  if (a.perfect) extras.push(23)
  if (a.mode === 'arcade' && g.result === 0) {
    if (a.run.chapter === 3) extras.push(g.players[1].id)
    a.run.chapter++
    if (a.run.done) addOnce(a.save.crowns, a.run.hero)
  } else if (a.mode === 'survival' && g.result === 0) {
    a.run.survive(g)
    a.save.survival = Math.max(a.run.chapter, a.save.survival)
  } else if (a.mode === 'tournament') {
    a.cup.advance(g.result as Side)
    if (a.cup.winner) extras.push(24)
  }
  a.newFighters = awards(a.save, extras)
  if (a.newFighters.length) a.sound.fx('unlock')
  a.store()
  a.sound.atmosphere()
  a.sound.theme(victory ? 'victory' : 'over')
  a.sound.call(victory ? 'victory' : 'over')
  a.go('finish')
}
export function resultAction(a: Arcade, action: string) {
  switch (action) {
    case 'again':
      void a.prepare()
      break
    case 'select':
      a.startSelect(a.mode)
      break
    case 'next':
    case 'ending':
      chapter(a)
      break
    case 'continue':
      if (a.mode === 'arcade' && a.run.credits > 0) {
        a.run.credits--
        void a.prepare()
      }
      if (a.mode === 'survival') survivor(a)
      break
    case 'bracket':
      tournament(a)
      break
    default:
      a.go('menu')
  }
}
export function trialEnd(a: Arcade) {
  if (a.trial.complete) {
    addOnce(a.save.trials, a.choices[0])
    a.newFighters = awards(a.save)
    if (a.newFighters.length) a.sound.fx('unlock')
    a.store()
  }
  a.sound.atmosphere()
  a.sound.theme(a.trial.complete ? 'victory' : 'over')
  a.sound.call(a.trial.complete ? 'victory' : 'over')
  a.go('trialEnd')
}

function labControl(a: Arcade, value: string, dir: number) {
  const lab = a.lab
  if (lab.drill && ['dummy', 'position', 'meter'].includes(value)) lab.setDrill(a.game!, 0)
  switch (value) {
    case 'drill':
      lab.setDrill(a.game!, cycle(lab.drill + dir, comboNames.length))
      a.inputLog = []
      break
    case 'demo':
      lab.setDrill(a.game!, lab.drill || 1, true)
      a.inputLog = []
      a.go('fight')
      break
    case 'dummy':
      lab.dummy = cycle(lab.dummy + dir, dummyModes.length - (lab.tape.length ? 0 : 1))
      lab.at = 0
      lab.record = false
      break
    case 'position':
      lab.position = cycle(lab.position + dir, 4)
      lab.reset(a.game!)
      break
    case 'meter':
      lab.logos = cycle(lab.logos + dir, 3)
      lab.reset(a.game!)
      break
    case 'hitboxes':
      a.boxes = !a.boxes
      break
    case 'framedata':
      a.data = !a.data
      break
    case 'history':
      lab.history = !lab.history
      break
    case 'record':
      if (lab.record) lab.playback(a.game!)
      else lab.start(a.game!)
      a.inputLog = []
      a.go('fight')
      break
    case 'play':
      if (!lab.tape.length) {
        a.notify('Record a sequence first', 'Graba una secuencia primero')
        break
      }
      lab.playback(a.game!)
      a.inputLog = []
      a.go('fight')
      break
    case 'restart':
      lab.reset(a.game!)
      a.inputLog = []
      a.go('fight')
      break
    case 'resume':
      a.go('fight')
      break
  }
}
export const entryPages = 9
export function extraKey(a: Arcade, key: Key) {
  const ok = key === 'ok' || key === 'start',
    back = key === 'back'
  const dir = key === 'up' || key === 'left' ? -1 : key === 'right' || key === 'down' ? 1 : 0
  const hor = key === 'left' || key === 'right'
  const move = (n: number) => {
    a.cursor = cycle(a.cursor + dir, n)
  }
  switch (a.screen) {
    case 'cup':
      if (back) {
        a.go('menu')
        return
      }
      if (dir) move(2)
      if (ok) {
        a.cup = new Bracket(a.cursor ? 8 : 4)
        a.startSelect('tournament')
      }
      break
    case 'bracket':
      if (back) a.go('menu')
      else if (ok) {
        if (a.cup.winner) a.go('cup')
        else void a.prepare()
      }
      break
    case 'story':
      if (back) {
        a.go('menu')
        return
      }
      if (key === 'help' || key === 'reset') {
        void a.prepare()
        return
      }
      if (key === 'left') a.run.dialogue = Math.max(0, a.run.dialogue - 1)
      if (ok || key === 'right') {
        if (a.run.dialogue + 1 >= a.run.lines.length) void a.prepare()
        else {
          a.run.dialogue++
          a.age = 0
        }
      }
      break
    case 'ending':
      if (ok || back) a.go('menu')
      break
    case 'trial':
      if (back) a.startSelect('trials')
      else if (ok) void a.prepare()
      else if (key === 'help') {
        a.movingFrom = 'trial'
        a.go('moves')
      }
      break
    case 'trialEnd':
      if (back) {
        a.startSelect('trials')
        return
      }
      if (dir) move(3)
      if (ok) {
        if (a.cursor === 0) {
          if (a.trial.complete) {
            a.pick = 0
            a.choose(a.roster.findIndex((c) => c.id === a.choices[0]) + 1)
            pickFighter(a, 0)
          } else void a.prepare()
        } else if (a.cursor === 1) a.startSelect('trials')
        else a.go('menu')
      }
      break
    case 'lab':
      if (back) {
        a.go('pause')
        return
      }
      if (dir && !hor) move(labItems.length)
      if (hor || ok) labControl(a, labItems[a.cursor], dir || 1)
      break
    case 'book':
      if (back) {
        a.go('menu')
        return
      }
      if (dir) a.cursor = cycle(a.cursor + (hor ? 1 : 5) * dir, 25)
      if (key === 'help' || key === 'color') {
        a.showSecrets(0)
        break
      }
      if (ok) {
        if (!a.save.known.includes(a.cursor)) {
          a.notify('Face this school to open its file', 'Encuentra a esta escuela para leer su ficha')
          break
        }
        a.entry = a.cursor
        a.go('entry')
      }
      break
    case 'entry': {
      if (back) {
        a.go('book', a.entry)
        return
      }
      if (hor || (ok && a.page !== 8)) {
        a.page = cycle(a.page + (dir || 1), entryPages)
        a.cursor = 0
        return
      }
      const list = archive[a.entry].sources
      if (a.page === 8) {
        if (dir) move(list.length)
        if (ok) a.openSource(list[a.cursor])
      } else if (dir) {
        const known = a.save.known.filter((id) => !!archive[id]).sort((p, q) => p - q)
        a.entry = known[cycle(known.indexOf(a.entry) + dir, known.length)]
      }
      break
    }
    case 'secrets':
      if (back || ok)
        a.secretFromPick
          ? a.go(
              'select',
              a.roster.findIndex((c) => c.id === a.active.id),
            )
          : a.go('book', a.entry)
      else if (dir) move(6)
      break
  }
}
