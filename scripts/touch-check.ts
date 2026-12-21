import { Arcade } from '../src/ui/game'
import { Surface } from '../src/art/pixels'
import { Bank } from '../src/art/bank'
import { silent } from '../src/audio/mixer'
import { deckLayout } from '../src/ui/touch-layout'
import { deckArt } from '../src/art/touch'
import { draw } from '../src/ui/draw'
import { match } from '../src/core/state'
import { step } from '../src/core/engine'
import { B } from '../src/core/buttons'
import { mkdirSync } from 'node:fs'
import { png, readPng } from './print'
import { CombatView } from '../src/art/combat'
import { mainItems } from '../src/ui/model'

mkdirSync('artifacts', { recursive: true })
const a = new Arcade(new Bank((path) => readPng('public/' + path)), silent)
a.options.lang = 1
a.device = 'touch'
await a.boot()
await a.bank.fight(0, 11, 11)
for (const playing of [false, true]) {
  const s = new Surface()
  if (playing) {
    a.game = match({ ids: [0, 11], stage: 11, immediate: true })
    a.game.players[0].logos = 66
    a.game.players[1].hp = 760
    a.combat = new CombatView(a.bank)
    a.go('fight')
    for (let i = 0; i < 46; i++) {
      step(a.game, i <= 30 ? B.Right : B.Guard, i === 26 ? B.Up | B.Left : i > 41 ? B.HK : B.Left)
      a.combat.sync(a.game)
    }
  } else a.go('menu', mainItems.indexOf('online'))
  a.age = 60
  draw(s, a)
  for (const [w, h] of [
    [390, 780],
    [844, 390],
    [320, 525],
    [667, 330],
    [560, 300],
    [932, 375],
    [1000, 750],
    [480, 302],
  ]) {
    const deck = deckLayout(w, h, playing, 1, true)
    const held = new Set(deck.slots.filter((slot) => slot.key.mask === B.Guard).map((slot) => slot.key))
    const out = deckArt(deck, held, 66)
    const g = deck.game
    for (let y = 0; y < g.h; y++)
      for (let x = 0; x < g.w; x++)
        out.pixel(g.x + x, g.y + y, s.at(Math.floor((x * 320) / g.w), Math.floor((y * 180) / g.h)))
    await png(out, 'artifacts/touch-' + (playing ? 'fight-' : 'menu-') + w + '.png')
  }
}

// Fixed invitation fixtures for checking both languages, never a live room.
import { drawInvitation, drawRoom } from '../src/ui/duel'
import { heading, scene } from '../src/ui/common'
for (const lang of [0, 1]) {
  a.options.lang = lang
  for (const incoming of [false, true]) {
    const s = new Surface()
    scene(s, a, 177)
    a.cursor = incoming ? 1 : 0
    a.zones = []
    if (incoming) drawInvitation(s, a, 'R3T2FG', '')
    else {
      heading(s, a.t('Private room', 'Sala privada'))
      drawRoom(s, a, 'R3T2FG', false, true)
    }
    await png(s, 'artifacts/touch-' + (incoming ? 'invite-' : 'share-') + lang + '.png', 3)
  }
}
