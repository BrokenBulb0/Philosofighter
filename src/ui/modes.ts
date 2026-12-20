import { binding, keycap } from './bindings'
import { B } from '../core/buttons'
import { classroomView, teach, graduationView } from './lesson-view'
import { type Surface } from '../art/pixels'
import { gold, aqua, ivory, dark, red, muted, banner } from '../art/hud'
import { paragraph, tiny, trim, text, wrap } from '../art/font'
import { background } from '../art/arena'
import { clips } from '../art/atlas'
import { school } from '../content/roster'
import { stories } from '../content/stories'
import { trials, cue } from '../content/trials'
import { stage } from '../content/stages'
import { px } from '../core/state'
import { type Arcade } from './game'
import { scene, ribbon, heading, footer, idle, menuList } from './common'
import { resultItems } from './journeys'
import { type Slot } from './progress'
import { comboNames, notation } from '../content/combos'
import { labItems, dummyModes, distances, meterModes, maxRecording } from './training'
import { journal, entry, secretPage } from './journal'

function rewards(s: Surface, a: Arcade, y: number) {
  if (!a.newFighters.length) return
  const id = a.newFighters[Math.floor(a.age / 75) % a.newFighters.length]
  s.rect(0, y - 3, 320, 14, dark)
  text(s, a.label('unlocked') + '   ' + school(id).name[a.l], 160, y, gold, 'center')
}
function story(s: Surface, a: Arcade) {
  const run = a.run,
    index = run.dialogue,
    line = run.lines[index]
  background(s, a.bank, a.stage, a.clock, 32, 0, a.options.safe)
  s.veil(dark, 87)
  heading(s, a.label('chapter') + ' ' + (run.chapter + 1) + '   /   ' + stage(a.stage).title[a.l])
  const flip = line.speaker === a.choices[1] && line.speaker !== a.choices[0]
  const ally = line.speaker < 0 ? undefined : school(line.speaker)
  if (ally) {
    const x = flip ? 236 : 14
    s.rect(x - 2, 24, 74, 74, dark)
    s.frame(x - 1, 25, 72, 72, ally.tint)
    a.bank.portrait(s, ally.id, x, 26, 70, flip)
    const u = flip ? 116 : 204
    s.rect(u - 94, 46, 188, 26, dark)
    text(s, ally.vessel[a.l], u, 50, ally.tint, 'center')
    tiny(s, ally.name[a.l] + '  /  ' + ally.doctrine[a.l], u, 63, ivory, 'center')
  } else {
    banner(s, a.t('THE AGORA', 'EL ÁGORA'), 50, 2)
  }
  s.rect(0, 99, 320, 66, dark)
  ribbon(s, 8, 99, 304, ally?.tint || gold)
  const lines = wrap(line.body[a.l], 298)
  for (let j = 0; j < lines.length; j++) text(s, lines[j], 160, 106 + j * 11, ivory, 'center')
  tiny(s, a.t('FICTION', 'FICCIÓN') + '   ' + (index + 1) + '/' + run.lines.length, 15, 154, muted)
  tiny(s, a.t('/   SKIP SCENE', '/   SALTAR ESCENA'), 305, 154, aqua, 'right')
  footer(s, a, a.t('ESC  EXIT', 'ESC  SALIR'), a.t('ENTER  NEXT', 'ENTER  SIGUE'))
  a.zone(196, 149, 124, 15, () => a.tap('help'))
  a.zone(0, 20, 320, 144, () => a.tap('ok'))
}
function ending(s: Surface, a: Arcade) {
  scene(s, a, 99)
  const id = a.run.hero,
    c = school(id),
    t = a.age
  heading(s, a.label('ending') + '   /   ' + c.name[a.l])
  a.bank.draw(s, id, 'win', Math.min(clips.win.count - 1, Math.floor(t / 9)), 160, 100, false, a.run.color)
  s.rect(0, 102, 320, 63, dark)
  ribbon(s, 10, 103, 300, c.tint)
  const lines = wrap(stories[id].ending[a.l], 296)
  for (let j = 0; j < lines.length; j++) text(s, lines[j], 160, 112 + j * 11, ivory, 'center')
  tiny(s, a.t('FICTION', 'FICCIÓN'), 160, 155, muted, 'center')
  footer(s, a, a.t('ESC  MENU', 'ESC  MENÚ'), a.t('ENTER  MENU', 'ENTER  MENÚ'))
  a.zone(0, 0, 320, 164, () => a.tap('ok'))
}
function cup(s: Surface, a: Arcade) {
  scene(s, a, 119)
  heading(s, a.label('tournament'))
  idle(s, a, 0, 56, 143)
  idle(s, a, 11, 266, 143, true)
  text(s, a.t('LOCAL CUP', 'COPA LOCAL'), 160, 36, gold, 'center', 2)
  menuList(s, a, ['cup4', 'cup8'], 77, 17)
  s.rect(12, 130, 296, 29, dark)
  paragraph(
    s,
    a.t(
      'Single elimination. Pass the two controls to the players shown before each match.',
      'Eliminación directa. Antes de cada duelo pasa los dos controles a los jugadores indicados.',
    ),
    160,
    137,
    282,
    ivory,
    'center',
    true,
    9,
  )
  footer(s, a)
}
function bracket(s: Surface, a: Arcade) {
  scene(s, a, 186)
  const cup = a.cup,
    win = cup.winner
  heading(
    s,
    a.label('tournament') +
      '   /   ' +
      (win
        ? a.t('Champion', 'Campeón')
        : cup.field.length === 2
          ? a.label('final')
          : cup.field.length === 4
            ? a.t('Semifinal', 'Semifinal')
            : a.t('Quarterfinal', 'Cuartos')),
  )
  if (win) {
    const c = school(win.id)
    a.bank.draw(
      s,
      win.id,
      'win',
      Math.min(clips.win.count - 1, Math.floor(a.age / 8)),
      160,
      107,
      false,
      win.palette,
    )
    text(s, 'P' + win.seat + '   ' + c.name[a.l], 160, 119, gold, 'center')
    tiny(s, c.vessel[a.l], 160, 137, c.tint, 'center')
    footer(s, a, undefined, a.t('ENTER  NEW CUP', 'ENTER  OTRA COPA'))
    a.zone(0, 0, 320, 165, () => a.tap('ok'))
    return
  }
  const pair = cup.pair
  // A compact tree leaves space for the assignment of keyboard / gamepad sides.
  const sections = cup.size === 8 ? 4 : 3,
    gap = cup.size === 8 ? 43 : 63
  for (let j = 0; j < sections; j++) {
    const count = cup.size >> j,
      h = 128 / count,
      x = 8 + j * gap
    for (let k = 0; k < count; k++) {
      const y = 25 + h * (k + 0.5),
        who: Slot | undefined = cup.rounds[j]?.[k]
      const focus = who && pair.includes(who) && j === cup.rounds.length - 2
      const color = focus ? (who === pair[0] ? aqua : red) : who ? ivory : muted
      if (j !== sections - 1) {
        const ny = y + ((k % 2 ? -1 : 1) * h) / 2
        s.line(x + 21, y, x + gap - 13, y, '#7a4a73')
        s.line(x + gap - 13, y, x + gap - 13, ny, '#7a4a73')
        s.line(x + gap - 13, ny, x + gap, ny, '#7a4a73')
      }
      s.rect(x, y - 6, 23, 12, dark)
      s.frame(x, y - 6, 23, 12, focus ? color : '#674168')
      tiny(s, who ? 'P' + who.seat : '?', x + 11, y - 2, color, 'center')
    }
  }
  s.rect(169, 24, 1, 133, '#734474')
  tiny(s, a.t('NOW PLAYING', 'SIGUIENTE DUELO'), 241, 25, gold, 'center')
  for (const [j, p] of pair.entries()) {
    const y = 43 + j * 56,
      col = j ? red : aqua
    a.bank.portrait(s, p.id, 177, y, 34, !!j)
    s.frame(176, y - 1, 36, 36, col)
    text(s, 'P' + p.seat, 219, y + 2, col)
    tiny(s, school(p.id).name[a.l], 219, y + 15, ivory)
    tiny(s, a.t('CONTROL ', 'MANDO ') + (j + 1), 219, y + 26, muted)
  }
  tiny(s, trim(stage(a.stage).title[a.l], 131, true), 241, 148, gold, 'center')
  footer(s, a, undefined, a.t('ENTER  FIGHT', 'ENTER  LUCHAR'))
  a.zone(0, 0, 320, 164, () => a.tap('ok'))
}
function trial(s: Surface, a: Arcade) {
  background(s, a.bank, a.stage, a.clock, 32, 0, a.options.safe)
  s.veil(dark, 153)
  const id = a.choices[0],
    data = trials[id],
    c = school(id)
  heading(s, a.label('trial') + '   /   ' + c.name[a.l])
  idle(s, a, id, 59, 112, false, a.palettes[0])
  s.rect(104, 33, 209, 72, dark)
  ribbon(s, 110, 34, 195, c.tint)
  text(s, data.title[a.l], 208, 44, c.tint, 'center')
  paragraph(s, data.prompt[a.l], 208, 61, 189, ivory, 'center')
  s.rect(8, 114, 304, 45, dark)
  tiny(s, a.t('30 SECONDS  /  INFINITE LOGOS', '30 SEGUNDOS  /  LOGOS INFINITOS'), 160, 121, gold, 'center')
  paragraph(s, data.hint[a.l], 160, 135, 293, ivory, 'center')
  footer(s, a, undefined, a.t('ENTER  START', 'ENTER  EMPEZAR'))
  tiny(s, '/  ' + a.label('moves'), 160, 171, aqua, 'center')
  a.zone(105, 165, 109, 15, () => a.tap('help'))
  a.zone(0, 0, 320, 164, () => a.tap('ok'))
}
function trialEnd(s: Surface, a: Arcade) {
  scene(s, a, 183)
  heading(s, a.label('trials'))
  const pass = a.trial.complete
  const c = school(a.choices[0])
  text(
    s,
    pass ? a.t('Trial clear', 'Superada') : a.t('Time up', 'Tiempo'),
    160,
    35,
    pass ? gold : red,
    'center',
    2,
  )
  tiny(
    s,
    c.name[a.l] + '   /   ' + trials[c.id].title[a.l] + '   /   ' + a.save.trials.length + ' / 26',
    160,
    59,
    c.tint,
    'center',
  )
  menuList(s, a, [pass ? 'next' : 'retry', 'select', 'menu'], 81, 16)
  rewards(s, a, 148)
  footer(s, a)
}

function laboratory(s: Surface, a: Arcade) {
  scene(s, a, 217)
  heading(s, a.label('lab'))
  const lab = a.lab
  const yes = (b: boolean) => (b ? a.t('On', 'Sí') : a.t('Off', 'No'))
  const values = [
    dummyModes[lab.dummy][a.l],
    distances[lab.position][a.l],
    meterModes[lab.logos][a.l],
    yes(a.boxes),
    yes(a.data),
    yes(lab.history),
    lab.record ? a.t('Stop', 'Detener') : a.t('10 s max', 'Máx 10 s'),
    (lab.tape.length / 60).toFixed(1) + ' s',
    comboNames[lab.drill][a.l],
    '>',
    'R',
    '>',
  ]
  for (let i = 0; i < labItems.length; i++) {
    const y = 23 + i * 11,
      active = a.cursor === i,
      cycle = i < 3 || labItems[i] === 'drill'
    if (active) s.rect(18, y - 2, 284, 11, '#782647')
    text(s, a.label(labItems[i]), 25, y, active ? gold : ivory)
    text(s, (cycle ? '< ' : '') + values[i] + (cycle ? ' >' : ''), 295, y, active ? gold : aqua, 'right')
    a.zone(17, y - 2, 150, 11, () => a.tap('left', i))
    a.zone(168, y - 2, 134, 11, () => a.tap('right', i))
  }
  tiny(
    s,
    lab.drill
      ? lab.route.map(notation).join('  >  ')
      : a.t('When recording, P1 controls the dummy.', 'Al grabar, J1 controla al rival.'),
    160,
    156,
    gold,
    'center',
  )
  footer(s, a, undefined, a.t('← →  CHANGE', '← →  CAMBIAR'))
}
export function fightExtras(s: Surface, a: Arcade) {
  const g = a.game!
  if (a.mode === 'academy') teach(s, a)
  else if (a.mode === 'training') {
    const lab = a.lab
    if (lab.history)
      for (const [i, key] of a.inputLog.entries()) {
        s.rect(4, 72 + i * 9, 37, 8, dark)
        tiny(s, trim(key, 34, true), 6, 74 + i * 9, i === 0 ? aqua : muted)
      }
    s.rect(110, 158, 100, 22, dark)
    const tag = lab.record
      ? 'REC ' + lab.tape.length + '/' + maxRecording
      : dummyModes[lab.dummy][a.l] + '  ' + lab.chain + 'x ' + lab.damage
    tiny(s, tag, 160, 161, lab.record ? red : ivory, 'center')
    tiny(
      s,
      lab.drill ? 'R ' + a.t('RESET', 'REINICIAR') : a.t('F2 BOXES / F3 DATA', 'F2 CAJAS / F3 DATOS'),
      160,
      170,
      gold,
      'center',
    )
    if (lab.drill) {
      const y = a.data ? 51 : 34
      s.rect(48, y - 3, 224, 16, dark)
      const tag = lab.demo
        ? a.t('DEMO', 'EJEMPLO')
        : lab.feedback === 1
          ? a.t('CLEAR', 'HECHO')
          : lab.feedback === -1
            ? a.t('RETRY', 'REPITE')
            : a.t('REPS ', 'SERIES ') + lab.repetitions
      tiny(s, tag, 53, y + 2, lab.feedback < 0 ? red : gold)
      lab.route.forEach((move, i) => {
        const x = 117 + i * 41
        if (i === lab.progress && lab.feedback === 0) s.frame(x - 17, y - 2, 35, 13, gold)
        tiny(s, notation(move), x, y + 2, i < lab.progress ? aqua : i === lab.progress ? gold : ivory, 'center')
        if (i < lab.route.length - 1) tiny(s, '>', x + 21, y + 2, muted, 'center')
      })
    }
    a.zone(110, 158, 100, 22, () => a.go('lab'))
  } else if (a.mode === 'trials') {
    const data = trials[a.choices[0]],
      read = cue(g)
    s.rect(110, 160, 100, 17, dark)
    tiny(
      s,
      Math.ceil(a.trial.remaining / 60) + ' S    ' + Math.abs(px(g.players[0].x - g.players[1].x)) + ' PX',
      160,
      162,
      gold,
      'center',
    )
    tiny(s, a.t('R  RESET', 'R  REINICIAR'), 160, 170, muted, 'center')
    a.zone(110, 160, 100, 17, () => a.tap('reset'))
    s.rect(27, 33, 266, 12, dark)
    tiny(s, trim(data.hint[a.l], 260, true), 160, 37, ivory, 'center')
    if (data.attack) {
      const t = (100 - read) % 100
      s.rect(116, 45, 88, 12, dark)
      tiny(
        s,
        t > 87 || !t ? a.t('PUNCH', 'GOLPE') : a.t('ATTACK IN ', 'GOLPE EN ') + t,
        160,
        47,
        t < 10 || t > 87 ? red : gold,
        'center',
      )
      s.rect(119, 54, (100 - t) * 0.82, 1, aqua)
    }
  } else if (a.mode === 'survival' || a.mode === 'arcade') {
    s.rect(110, 160, 100, 16, dark)
    const title =
      a.mode === 'arcade'
        ? a.label('chapter') + ' ' + (a.run.chapter + 1) + '/5'
        : a.t('STREAK ', 'RACHA ') + a.run.chapter
    tiny(s, title, 160, 165, gold, 'center')
  }
  if (a.mode === 'cpu' && !a.save.wins && g.round === 1 && !a.debug && g.phase !== 'ko' && !g.freeze) {
    // Leave both meters visible and teach one decision at a time.
    const bind = (key: number) => binding(a, key)
    const p = g.players[0]
    const move = bind(B.Left) + ' ' + bind(B.Right) + a.t(' MOVE', ' MOVER')
    const guard = bind(B.Guard) + a.t(' GUARD', ' BLOQUEO')
    const intro = g.phase === 'intro' || g.tick < 135
    const command =
      p.logos === 100
        ? bind(B.Ult) + ' ULT'
        : p.logos >= 50
          ? bind(B.Super) + a.t(' SUPER', ' SÚPER')
          : p.maxChain
            ? bind(B.Art) + a.t(' ART', ' ARTE')
            : bind(B.LP) + a.t(' PUNCH', ' PUÑO')
    const row1 = intro ? move : command
    const row2 = intro
      ? bind(B.LP) + a.t(' PUNCH', ' PUÑO') + '  ' + bind(B.LK) + a.t(' KICK', ' PIE')
      : g.tick < 315
        ? guard
        : keycap(a, 'help') + a.t('  MOVES', '  TÉCNICAS')
    s.rect(110, 159, 100, 18, dark)
    tiny(s, trim(row1, 96, true), 160, 161, ivory, 'center')
    tiny(s, trim(row2, 96, true), 160, 170, aqua, 'center')
    a.zone(110, 157, 100, 23, () => a.tap('help'))
  }
  if (a.debug) {
    s.rect(106, 172, 107, 8, dark)
    tiny(s, a.fps + ' FPS  ' + a.bank.images.size + ' TEX', 160, 174, gold, 'center')
  }
}
export function victory(s: Surface, a: Arcade) {
  scene(s, a, 130)
  const g = a.game!,
    r = g.result,
    p = g.players[r],
    victory = a.mode === 'versus' || a.mode === 'tournament' || r === 0
  heading(s, victory ? a.t('Intellectual victory', 'Victoria intelectual') : a.t('Debate lost', 'Derrota'))
  const c = school(p.id),
    f = Math.min(clips.win.count - 1, Math.floor(a.age / 6))
  a.bank.draw(s, p.id, 'win', f, 68, 112, false, g.config.palette[r])
  text(s, c.name[a.l], 69, 121, c.tint, 'center')
  tiny(s, a.t('BEST COMBO ', 'MEJOR COMBO ') + p.maxChain, 68, 135, muted, 'center')
  text(s, g.wins.join(' - '), 215, 32, ivory, 'center', 2)
  const line =
    a.mode === 'survival'
      ? a.t('STREAK ', 'RACHA ') +
        a.run.chapter +
        '    ' +
        (victory ? 'VIT ' + a.run.reserve + '%' : a.t('BEST ', 'RÉCORD ') + a.save.survival)
      : a.mode === 'arcade'
        ? victory
          ? a.t('CHAPTER ', 'CAPÍTULO ') + a.run.chapter + ' / 5'
          : a.t('CREDITS ', 'CRÉDITOS ') + a.run.credits
        : a.mode === 'tournament'
          ? a.t('WINNER', 'GANADOR') + '  P' + a.cup.last?.seat
          : a.t('WINNER ', 'GANADOR ') + 'P' + (r + 1)
  tiny(s, line, 215, 57, gold, 'center')
  menuList(s, a, resultItems(a), 77, 16, 215, 148)
  rewards(s, a, 149)
  footer(s, a)
}
export function modeScreen(s: Surface, a: Arcade) {
  switch (a.screen) {
    case 'classroom':
      classroomView(s, a)
      break
    case 'graduation':
      graduationView(s, a)
      break
    case 'book':
      journal(s, a)
      break
    case 'entry':
      entry(s, a)
      break
    case 'secrets':
      secretPage(s, a)
      break
    case 'story':
      story(s, a)
      break
    case 'ending':
      ending(s, a)
      break
    case 'cup':
      cup(s, a)
      break
    case 'bracket':
      bracket(s, a)
      break
    case 'trial':
      trial(s, a)
      break
    case 'trialEnd':
      trialEnd(s, a)
      break
    case 'lab':
      laboratory(s, a)
      break
    case 'finish':
      victory(s, a)
      break
  }
}
