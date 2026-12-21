/** Smoke-test the actual standalone JavaScript and embedded PNG/WAV payloads.
 * A minimal host supplies a clock, input events and RGBA surfaces, not a browser. */
import { readFileSync, mkdirSync } from 'node:fs'
import vm from 'node:vm'
import { strict as assert } from 'node:assert'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'
// Simulate a case-sensitive project path, even on case-insensitive macOS.
const pages = process.argv.includes('--pages')
const upload = process.argv.includes('--upload')
const dir = upload ? 'release/github-pages/' : 'dist/'
const home = new URL('https://brokenbulb0.github.io/Philosofighter/')
const served = new Set(readdirSync(dir, { recursive: true }).map((file) => file.replaceAll('\\', '/')))
const accessed = new Set()
function request(uri) {
  const url = new URL(uri, home)
  assert.equal(url.origin, home.origin, 'asset left the Pages site')
  assert.ok(url.pathname.startsWith(home.pathname), 'asset left the project subdirectory: ' + url)
  const key = decodeURIComponent(url.pathname.slice(home.pathname.length)) || 'index.html'
  assert.ok(served.has(key), 'incorrect filename or casing in dist: ' + key)
  accessed.add(key)
  return readFileSync(dir + key)
}
function readAsset(uri, mime) {
  if (pages || (upload && !uri.startsWith('data:'))) return request(uri)
  assert.ok(
    uri?.startsWith('data:' + mime + ';base64,'),
    'external asset in standalone ' + String(uri).slice(0, 44),
  )
  return Buffer.from(uri.split(',')[1], 'base64')
}
function scripts() {
  if (!pages) {
    const html = upload ? request(home).toString() : readFileSync('release/PHILOSOFIGHTER.html', 'utf8')
    const source = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1])
    assert.equal(source.length, 2)
    assert.ok(html.includes('Michelle Bu and Eric Zhang'))
    const peer = JSON.parse(source[0].replace('window.PHILO_FILES=', ''))['net/peerjs.min.js']
    assert.ok(readAsset(peer, 'application/javascript').equals(readFileSync('public/net/peerjs.min.js')))
    if (upload) {
      const map = JSON.parse(source[0].replace('window.PHILO_FILES=', ''))
      const assets = JSON.parse(readFileSync('ASSET_MANIFEST.json', 'utf8')).files.filter(
        (a) => a.file.startsWith('public/') && /\.(png|wav)$/.test(a.file),
      )
      for (const { file, sha256 } of assets) {
        const key = file.slice('public/'.length)
        const bytes = readAsset(map[key], key.endsWith('.wav') ? 'audio/wav' : 'image/png')
        assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, key)
      }
      assert.equal(accessed.size, served.size)
      assert.ok(accessed.size <= 100)
      console.log(
        'Verified all ' +
          assets.length +
          ' game assets in ' +
          accessed.size +
          ' files for manual GitHub upload',
      )
      accessed.clear()
    }
    return source
  }
  const html = request(home).toString()
  const script = html.match(/<script[^>]+src="([^"]+)"/)?.[1]
  assert.ok(script)
  for (const match of html.matchAll(/<link[^>]+href="([^"]+)"/g)) request(match[1])
  const art = JSON.parse(readFileSync('ASSET_MANIFEST.json', 'utf8')).files.filter((a) =>
    a.file.startsWith('public/'),
  )
  for (const { file, sha256 } of art) {
    const path = file.slice('public/'.length)
    assert.equal(
      createHash('sha256')
        .update(request('./' + path))
        .digest('hex'),
      sha256,
      path,
    )
  }
  console.log('GitHub Pages path check · ' + art.length + ' local assets verified under ' + home.pathname)
  accessed.clear()
  return [request(script).toString()]
}
const source = scripts()
mkdirSync('artifacts', { recursive: true })
const errors = [],
  elements = {},
  played = new Set(),
  images = new Set()
let canvasPixels,
  clock = 1,
  callback
const opened = new Set()
const intro = readFileSync('public/audio/music/menu.wav')
class Host {
  handlers = {}
  style = {}
  classList = { add() {}, remove() {}, toggle() {} }
  dataset = {}
  relList = { supports: () => true }
  children = []
  setPointerCapture() {}
  setAttribute(k, v) {
    this[k] = v
  }
  appendChild(child) {
    child.parentElement = this
    this.children.push(child)
  }
  remove() {}
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 320, height: 180 }
  }
  getContext(kind) {
    if (kind !== '2d') return null
    let buffer
    return {
      drawImage: (img) => {
        buffer = img.data
      },
      getImageData: () => ({ data: buffer }),
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: (im) => {
        if (this.id === 'deck') this.rgba = im.data
        else canvasPixels = im.data
      },
    }
  }
  addEventListener(name, fn) {
    ;(this.handlers[name] ??= []).push(fn)
  }
  dispatch(name, extra = {}) {
    for (const f of this.handlers[name] || []) f({ preventDefault() {}, ...extra })
  }
}
class Image {
  async decode() {
    const data = readAsset(this.src, 'image/png')
    const result = await sharp(data).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    this.naturalWidth = result.info.width
    this.naturalHeight = result.info.height
    this.data = new Uint8ClampedArray(result.data)
    images.add(data.length)
  }
}
class AudioNode {
  gain = this
  threshold = this
  ratio = this
  knee = this
  connect(n) {
    return n
  }
  disconnect() {}
  stop() {}
  start() {
    played.add(this.buffer?.duration)
    if (this.buffer?.mozart && this.loop) opened.add(this)
  }
  setValueAtTime() {}
  linearRampToValueAtTime() {}
  cancelScheduledValues() {}
  setTargetAtTime() {}
}
class Context {
  state = 'suspended'
  get currentTime() {
    return clock / 1000
  }
  createDynamicsCompressor() {
    return new AudioNode()
  }
  createGain() {
    return new AudioNode()
  }
  createBufferSource() {
    return new AudioNode()
  }
  async resume() {
    this.state = 'running'
  }
  async suspend() {
    this.state = 'suspended'
  }
  async decodeAudioData(buf) {
    const b = Buffer.from(buf)
    assert.equal(b.toString('ascii', 0, 4), 'RIFF')
    return { duration: b.readUInt32LE(40) / 44100, mozart: b.equals(intro) }
  }
}
let over
const document = Object.assign(new Host(), {
  elementFromPoint: () => over,
  createElement: () => new Host(),
  querySelectorAll: () => [],
  querySelector: () => (elements.screen ??= new Host()),
  body: new Host(),
  documentElement: new Host(),
  getElementById: (k) => (elements[k] ??= Object.assign(new Host(), { id: k })),
})
const pads = []
const target = Object.assign(new Host(), {
  document,
  Image,
  atob,
  AudioContext: Context,
  innerWidth: 960,
  innerHeight: 540,
  localStorage: { getItem: () => null, setItem() {} },
  matchMedia: () => ({ matches: false }),
  navigator: { language: 'es', getGamepads: () => pads },
  location:
    pages || upload
      ? new URL('?qa&canvas=2d', home)
      : { search: '?qa&canvas=2d', protocol: 'file:', href: 'file:///release/PHILOSOFIGHTER.html' },
  console: {
    ...console,
    error: (...args) => {
      errors.push(args)
      console.error(...args)
    },
  },
  performance: { now: () => clock },
  getComputedStyle: () => ({ paddingLeft: '0', paddingRight: '0', paddingTop: '0', paddingBottom: '0' }),
  requestAnimationFrame: (fn) => {
    callback = fn
  },
  URLSearchParams,
  URL,
  structuredClone,
  queueMicrotask,
  setTimeout,
  clearTimeout,
  fetch: async (url) => {
    const buf = readAsset(url, 'audio/wav')
    return {
      ok: true,
      arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
    }
  },
})
target.window = target
const ctx = vm.createContext(target)
for (const file of source) vm.runInContext(file, ctx)
async function until(fn) {
  for (let i = 0; i < 400 && !fn() && !errors.length; i++) await new Promise((done) => setTimeout(done, 10))
  assert.equal(errors.length, 0)
  assert.ok(fn(), 'timed out: ' + fn)
}
await until(() => !!target.__philo && !!callback)
const state = () => target.__philo()
function run(n = 1) {
  for (let j = 0; j < n; j++) callback((clock += 1000 / 60 + 0.00001))
}
const push = (code, t = 3) => {
  document.dispatch('keydown', { code })
  run(t)
  document.dispatch('keyup', { code })
  run()
}
async function picture(name) {
  await sharp(Buffer.from(canvasPixels), { raw: { width: 320, height: 180, channels: 4 } })
    .resize(960, 540, { kernel: 'nearest' })
    .png()
    .toFile('artifacts/' + (pages ? 'pages-' : upload ? 'upload-' : 'pack-') + name + '.png')
}
const is = (name) => assert.equal(state().screen, name)
run(20)
is('title')
await picture('title')
assert.equal(state().overture, undefined)
push('KeyM')
is('title')
await until(() => state().overture !== undefined)
assert.equal(opened.size, 1, 'the original Mozart WAV is queued for continuous playback')
assert.equal([...opened][0].buffer.duration, 60)
assert.equal(state().listening, true)
run(24)
await picture('overture')
assert.ok(state().overture >= 0.39)
push('Enter')
is('menu')
assert.equal(state().listening, false)
assert.equal(opened.size, 1, 'keep the same music across title and menu')
push('F2')
is('moves')
push('ArrowDown')
push('Escape')
is('menu')
push('Enter')
is('difficulty')
assert.equal(state().cursor, 2)
push('ArrowUp')
push('ArrowUp')
push('ArrowUp')
assert.equal(state().cursor, 6)
run(12)
await picture('difficulty')
push('ArrowDown')
push('ArrowDown')
push('ArrowDown')
push('Enter')
is('select')
assert.equal(state().mode, 'cpu')
push('Enter')
push('Enter')
is('stage')
push('Enter')
await until(() => state().screen === 'versus')
push('F2')
is('moves')
push('ArrowRight')
push('KeyC')
assert.equal(state().study, 0)
await until(() => state().studying)
run(30)
push('Enter')
const playhead = state().playhead
run(25)
assert.equal(state().playhead, playhead)
push('ArrowUp')
assert.equal(state().playhead, playhead + 1)
push('ArrowDown')
assert.equal(state().playhead, playhead)
await picture('study')
push('ArrowLeft')
assert.equal(state().study, 5)
push('Escape')
assert.equal(state().study, undefined)
push('Escape')
is('versus')
push('Enter')
is('fight')
run(125)
assert.equal(state().phase, 'fight')
push('KeyD', 24)
for (let i = 0; i < 5; i++) {
  push('KeyL')
  run(18)
}
const g = state()
assert.ok(g.hp[0] < 1015 || g.hp[1] < 940)
await picture('combat')
target.dispatch('blur')
is('pause')
const start = state().frame
run(35)
assert.equal(state().frame, start)
target.dispatch('focus')
push('Escape')
is('fight')
run(5)
assert.ok(state().frame > start)
pads.push({
  connected: true,
  id: 'Pad A',
  buttons: Array.from({ length: 16 }, () => ({ value: 0 })),
  axes: [0, 0],
})
run(1)
pads.length = 0
run(1)
is('pause')
pads.push({ connected: true, id: 'Pad B', buttons: [{ pressed: true }], axes: [0, 0] })
run(1)
is('fight')
// Change from the controller to a real multi-contact input sequence on the
// compiled build. We supply DOM events and the CSS geometry, not a browser.
target.navigator.maxTouchPoints = 5
target.innerWidth = 390
target.innerHeight = 780
target.dispatch('resize')
run(2)
assert.equal(elements.deck.rgba.length, 390 * 780 * 4)
assert.equal(elements.arrows.children[5].hidden, false)
assert.equal(elements.navKeys.children[0].hidden, true)
assert.equal(elements.punches.children[7]['aria-label'], 'Arte potenciado · 25 Logos')
assert.equal(elements.arrows.children.length, 9)
assert.equal(elements.punches.children.length, 12)
const right = elements.arrows.children[5],
  art = elements.punches.children[3]
pads[0].buttons[0].pressed = false
right.dispatch('pointerdown', { pointerId: 4 })
run(2)
assert.equal(state().keys[0], 2)
over = elements.arrows.children[8]
right.dispatch('pointermove', { pointerId: 4 })
art.dispatch('pointerdown', { pointerId: 7 })
run(2)
assert.equal(state().keys[0], 2 | 8 | 1024)
right.dispatch('pointercancel', { pointerId: 4 })
run()
assert.equal(state().keys[0], 1024)
art.dispatch('lostpointercapture', { pointerId: 7 })
run()
assert.equal(state().keys[0], 0)
const ex = elements.punches.children[7]
ex.dispatch('pointerdown', { pointerId: 8 })
ex.dispatch('pointerup', { pointerId: 8 })
ex.dispatch('lostpointercapture', { pointerId: 8 })
run()
assert.equal(state().keys[0], 1024 | 65536, 'one tap sends an empowered art')
run()
assert.equal(state().keys[0], 0)
right.dispatch('pointerdown', { pointerId: 5 })
over = undefined
right.dispatch('pointermove', { pointerId: 5, clientX: 1000, clientY: 1200 })
run()
assert.equal(state().keys[0], 0, 'moving outside releases the direction')
right.dispatch('pointerup', { pointerId: 5 })
right.dispatch('pointerdown', { pointerId: 6 })
art.dispatch('pointerdown', { pointerId: 7 })
run()
assert.equal(state().keys[0], 2 | 1024)
target.innerWidth = 844
target.innerHeight = 390
target.dispatch('resize')
run()
assert.equal(state().keys[0], 0, 'rotation clears contacts')
assert.equal(elements.deck.rgba.length, 844 * 390 * 4)
assert.ok(parseInt(elements.screen.style.left) > 120)
elements.middle.children[0].dispatch('pointerdown', { pointerId: 2 })
is('pause')
run(6)
assert.equal(elements.arrows.children[5].hidden, true)
assert.equal(elements.navKeys.children[9].hidden, false)
elements.navKeys.children[9].dispatch('pointerdown', { pointerId: 9, pointerType: 'touch' })
elements.navKeys.children[9].dispatch('pointerup', { pointerId: 9, pointerType: 'touch' })
is('fight')
target.navigator.maxTouchPoints = 0
target.innerWidth = 960
target.innerHeight = 540
target.dispatch('resize')
run(2)
push('Escape')
is('pause')
elements.screen.dispatch('pointerdown', { clientX: 163, clientY: 64, button: 0 })
is('fight')
console.log('Phone controller: slide, two fingers, EX tap, cancel, rotation, pause and touch navigation OK')
push('Escape')
is('pause')
push('ArrowUp')
push('Enter')
is('menu')
push('ArrowDown', 23)
assert.equal(state().cursor, 2, 'menu repeat cadence')
push('ArrowDown')
push('ArrowDown')
push('Enter')
is('classroom')
run(12)
await picture('academy')
push('Enter')
await until(() => state().screen === 'fight')
assert.equal(state().mode, 'academy')
push('KeyD', 34)
push('KeyJ')
run(19)
assert.equal(state().lessons, 1)
run(57)
assert.equal(state().lesson, 1)
await until(() => state().screen === 'fight')
push('Escape')
is('pause')
push('ArrowUp')
push('ArrowUp')
push('Enter')
is('settings')
push('ArrowUp')
push('ArrowUp')
push('Enter')
is('transfer')
let copied = ''
target.navigator.clipboard = {
  writeText: async (code) => {
    copied = code
  },
}
push('Enter')
await until(() => copied.startsWith('PF1-'))
const originalPassword = copied
// Carried from a second profile with lesson two and a guardian unlocked.
target.prompt = () => 'PF1-00120-00R0R-00000-00000-00000-0-1-5WX'
push('ArrowDown')
push('Enter')
assert.equal(state().lessons, 1)
run(14)
await picture('transfer')
push('Enter')
assert.equal(state().lessons, 3)
push('Enter')
await until(() => copied !== originalPassword)
push('Escape')
is('settings')
await until(() => played.size >= 2)
assert.equal(errors.length, 0)
if (pages) {
  for (const asset of [
    'art/portraits.png',
    'audio/music/menu.wav',
    'audio/dragon/debate.wav',
    'audio/arts/0.wav',
    'audio/arts/11.wav',
  ])
    assert.ok(accessed.has(asset), 'missing runtime request for ' + asset)
  console.log('Project-relative runtime requests', accessed.size)
}
console.log(
  pages ? 'Pages local bundle OK' : upload ? 'Local upload bundle OK' : 'Packaged game smoke OK',
  JSON.stringify({
    clock: Math.round(clock),
    hp: g.hp,
    images: images.size,
    buffers: played.size,
    backend: 'Node host / RGBA',
  }),
)
