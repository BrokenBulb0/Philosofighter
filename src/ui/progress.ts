import { type Duo, type Side, type Game } from '../core/state'
import { school, type Pair } from '../content/roster'
import { exchanges, invitation, pathForSchool, prologue, stories } from '../content/stories'
import type { Save } from './options'

export interface Line {
  speaker: number
  body: Pair
}
const wardens: Record<number, [Pair, Pair]> = {
  20: [
    [
      'Two authors. One manuscript. Whose name do you strike out?',
      'Dos autores y un manuscrito. ¿Qué nombre vas a tachar?',
    ],
    [
      'Leave room in the margin. Someone else is going to answer.',
      'Deja espacio en el margen. Alguien más va a responder.',
    ],
  ],
  21: [
    ['Four notes seal the gate. Can you hear the fifth?', 'Cuatro notas sellan la puerta. ¿Oyes la quinta?'],
    ['Listen to my footsteps.', 'Escucha mis pasos.'],
  ],
  22: [
    [
      'The arena has changed since you entered it. Have you?',
      'La arena ha cambiado desde que entraste. ¿Y tú?',
    ],
    ['Let the next exchange decide.', 'Que lo decida el siguiente intercambio.'],
  ],
  23: [
    ['No one passes here. The gate has never moved.', 'Aquí nadie pasa. La puerta nunca se ha movido.'],
    ['Then we will have to move the world around it.', 'Entonces tendremos que mover el mundo a su alrededor.'],
  ],
  24: [
    [
      'A signed truce. All I ask is that you lower your guard.',
      'Una tregua firmada. Solo pido que bajes la guardia.',
    ],
    [
      'You still have a knife in the hand that holds the pen.',
      'Aún llevas un cuchillo en la mano que sostiene la pluma.',
    ],
  ],
}
export const secrets: Pair[] = [
  [
    'Defeat Engels as Marx, or win three survival fights.',
    'Vence a Engels con Marx o gana tres duelos de supervivencia.',
  ],
  [
    'Defeat Pythagoras as Plato, or clear three different trials.',
    'Vence a Pitágoras con Platón o supera tres pruebas distintas.',
  ],
  [
    'Defeat Heraclitus as Nietzsche, or survive five fights.',
    'Vence a Heráclito con Nietzsche o sobrevive cinco duelos.',
  ],
  [
    'Defeat Parmenides as Socrates, or record a perfect round against the CPU.',
    'Vence a Parménides con Sócrates o gana una ronda perfecta contra la CPU.',
  ],
  [
    'Defeat Machiavelli as Diogenes, or finish a local cup.',
    'Vence a Maquiavelo con Diógenes o termina una copa local.',
  ],
  ['Win the final chapter of Arcade.', 'Gana el último capítulo de Arcade.'],
]
export function addOnce(items: number[], id: number) {
  if (items.includes(id)) return false
  items.push(id)
  return true
}
export function learn(save: Save, ids: number[]) {
  for (const id of ids) if (id >= 0 && id < 25) addOnce(save.known, id)
}
export function awards(save: Save, challenge: number[] = []) {
  const rewards = [...challenge]
  if (save.survival >= 3) rewards.push(20)
  if (save.trials.length >= 3) rewards.push(21)
  if (save.survival >= 5) rewards.push(22)
  if (save.crowns.length) rewards.push(25)
  const unlocked = rewards.filter((id) => id >= 20 && id <= 25 && addOnce(save.unlocked, id))
  learn(save, unlocked)
  return unlocked
}

export class Run {
  chapter = 0
  reserve = 100
  credits = 2
  lines: Line[] = []
  dialogue = 0
  path: number[]
  private seed: number
  constructor(
    public hero: number,
    public color: number,
    seed = 11249,
  ) {
    this.path = pathForSchool(hero)
    this.seed = seed
  }
  scene() {
    const index = this.chapter,
      h = this.hero,
      q = this.path[index]
    this.dialogue = 0
    switch (index) {
      case 0:
        this.lines = [
          { speaker: -1, body: prologue },
          { speaker: q, body: stories[q].challenge },
        ]
        break
      case 1:
        this.lines = [
          { speaker: q, body: stories[q].challenge },
          {
            speaker: h,
            body: [
              'I brought an answer. The Agora has given it teeth.',
              'Traje una respuesta. El Ágora le ha dado dientes.',
            ],
          },
        ]
        break
      case 2: {
        const lines = exchanges(h, q)
        this.lines = [
          { speaker: h, body: lines[0] },
          { speaker: q, body: lines[1] },
        ]
        break
      }
      case 3: {
        const pair = wardens[q]
        this.lines = [
          { speaker: q, body: pair[0] },
          { speaker: h, body: pair[1] },
        ]
        break
      }
      default:
        this.lines = [
          { speaker: -1, body: invitation },
          { speaker: 25, body: stories[25].challenge },
          { speaker: h, body: h === 25 ? ['Again.', 'Otra vez.'] : stories[h].challenge },
        ]
    }
    return q
  }
  get done() {
    return this.chapter >= this.path.length
  }
  survive(g: Game) {
    const p = g.players[0]
    this.reserve = Math.min(100, Math.ceil((100 * p.hp) / p.max) + 18)
    this.chapter++
  }
  survivor() {
    // A shuffled bag visits every base opponent before a repeat.
    if (this.chapter === 0 || this.chapter >= this.path.length) {
      const pack = Array.from({ length: 26 }, (_, i) => i).filter((n) => n !== this.hero)
      for (let i = pack.length - 1; i > 0; i--) {
        this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
        const j = this.seed % (i + 1)
        const a = pack[i]
        pack[i] = pack[j]
        pack[j] = a
      }
      if (this.chapter === 0) {
        const n = pack.indexOf(school(this.hero).rival)
        if (n > 0) {
          pack[n] = pack[0]
          pack[0] = school(this.hero).rival
        }
        this.path = []
      }
      this.path.push(...pack)
    }
    return this.path[this.chapter]
  }
}
export type Slot = { id: number; palette: number; seat: number }
export class Bracket {
  entrants: Slot[] = []
  rounds: Slot[][] = []
  last?: Slot
  bout = 0
  constructor(public size: 4 | 8 = 4) {}
  enter(id: number, palette: number) {
    if (this.entrants.length >= this.size) return
    this.entrants.push({ id, palette, seat: this.entrants.length + 1 })
    if (this.entrants.length === this.size) this.rounds = [this.entrants.slice(), []]
  }
  get field() {
    return this.rounds.at(-2) ?? []
  }
  get winners() {
    return this.rounds.at(-1) ?? []
  }
  get pair(): Duo<Slot> {
    return [this.field[this.bout * 2], this.field[this.bout * 2 + 1]]
  }
  get winner() {
    return this.field.length === 2 && this.winners.length === 1 ? this.winners[0] : undefined
  }
  advance(result: Side) {
    if (this.winner || !this.pair[result]) return
    this.last = this.pair[result]
    this.winners.push(this.last)
    this.bout++
    if (!this.winner && this.winners.length === this.field.length / 2) {
      this.rounds.push([])
      this.bout = 0
    }
  }
}
