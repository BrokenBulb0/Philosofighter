import { announcement } from './ui/access'
import { Surface } from './art/pixels'
import { display } from './art/display'
import { Bank } from './art/bank'
import { imageFor } from './assets/load'
import { Mixer } from './audio/mixer'
import { readDisk } from './ui/options'
import { Controller } from './ui/input'
import { Arcade } from './ui/game'
import { draw } from './ui/draw'
import { checksum } from './core/engine'

async function run() {
  const el = document.querySelector('canvas')!
  const s = new Surface()
  const { opts, save } = readDisk(navigator.language)
  const audio = new Mixer(opts)
  const game = new Arcade(new Bank(imageFor), audio, opts, save)
  const paint = display(el, opts)
  const input = new Controller(game, el, () => audio.unlock())
  const sr = document.getElementById('state')!
  game.settingsChange = () => {
    audio.levels()
    input.resize()
    document.documentElement.lang = opts.lang ? 'es' : 'en'
    const guide = document.getElementById('guide')!
    guide.textContent = opts.lang
      ? 'Pulsa Intro para empezar. Flechas para navegar, Escape para pausar y F11 para pantalla completa. En selección, pulsa barra diagonal para consultar los controles de cada personaje.'
      : 'Enter to start. Arrows to navigate, Escape to pause and F11 for fullscreen. In character selection press slash for controls and techniques.'
  }
  game.settingsChange()
  await game.boot()
  audio.prime()
  document.getElementById('loading')?.remove()
  let stamp = performance.now(),
    rate = stamp,
    delta = 0,
    frames = 0,
    focused = true,
    previous = '',
    lastSpoken = ''
  const release = () => {
    input.clear()
    if (game.mode === 'online') game.online.link.focus(false)
    else if (game.screen === 'fight') game.tap('back')
    focused = false
    audio.focus(false)
    delta = 0
  }
  const resume = () => {
    stamp = performance.now()
    focused = true
    audio.focus(true)
    game.online.link.focus(true)
  }
  window.addEventListener('blur', release)
  window.addEventListener('focus', resume)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) release()
    else resume()
  })
  const loop = (now: number) => {
    const dt = Math.max(0, now - stamp)
    stamp = now
    delta += focused ? Math.min(dt, 100) : 0
    while (delta >= 1000 / 60) {
      game.step(...input.sample())
      delta -= 1000 / 60
    }
    frames++
    if (now - rate >= 1000) {
      game.fps = Math.round((frames * 1000) / (now - rate))
      rate = now
      frames = 0
    }
    if (game.screen !== previous) {
      el.dataset.screen = game.screen
      previous = game.screen
      document.body.classList.toggle('playing', game.screen === 'fight')
      input.resize()
    }
    const spoken = announcement(game)
    if (spoken !== lastSpoken) {
      sr.textContent = spoken
      lastSpoken = spoken
    }
    draw(s, game)
    paint(s)
    requestAnimationFrame(loop)
  }
  if (new URLSearchParams(location.search).has('qa')) {
    Object.defineProperty(window, '__philo', {
      value: () => ({
        screen: game.screen,
        age: game.age,
        study: game.study?.slot,
        playhead: game.study?.index,
        studying: game.study?.loaded,
        overture: audio.overtureTime,
        listening: game.listening,
        fps: game.fps,
        selection: game.choices,
        cursor: game.cursor,
        room: game.online.link.code,
        online: game.online.link.state,
        side: game.online.link.seat,
        latency: game.online.link.latency,
        confirmed: game.online.link.timeline?.confirmed.frame,
        mode: game.mode,
        lesson: game.academy.lesson,
        lessons: game.save.lessons,
        options: game.options,
        phase: game.game?.phase,
        frame: game.game?.frame,
        hp: game.game?.players.map((p) => p.hp),
        keys: game.game?.players.map((p) => p.key),
        pos: game.game?.players.map((p) => [p.x, p.y]),
        action: game.game?.players.map((p) => p.act),
        hash: game.game ? checksum(game.game) : 0,
      }),
    })
  }
  loop(performance.now())
}
run().catch((error) => {
  console.error(error)
  const msg = document.getElementById('loading')
  if (msg) msg.textContent = 'PHILOSOFIGHTER · ' + String(error)
})
