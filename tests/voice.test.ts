import { it, expect, afterEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { match, type Game, event } from '../src/core/state'
import { step } from '../src/core/engine'
import { M } from '../src/core/moves'
import { Mixer } from '../src/audio/mixer'
import { takes, calls, source } from '../src/audio/announcer'
import { defaultOptions } from '../src/ui/options'
import { sampleRate } from '../src/audio/chip'

afterEach(() => {
  vi.unstubAllGlobals()
})
it('ships the selected licensed performances with headroom, matching cut lengths and no synthesized lines', () => {
  const files = new Set<string>()
  for (const [id, , , begin, end] of takes) {
    const buf = readFileSync('public/audio/dragon/' + id + '.wav')
    const pcm = new Int16Array(buf.buffer, buf.byteOffset + 44, (buf.byteLength - 44) / 2)
    expect(pcm.length).toBe(Math.round((end - begin) * sampleRate))
    if (
      id === 'round1' ||
      id === 'round2' ||
      id === 'round3' ||
      id === 'death' ||
      id === 'boss' ||
      id === 'final'
    )
      expect(pcm.length / sampleRate).toBeLessThan(78 / 60)
    let energy = 0
    for (const x of pcm) energy += (x / 32767) ** 2
    const rms = Math.sqrt(energy / pcm.length)
    expect(rms).toBeGreaterThan(0.135)
    expect(rms).toBeLessThan(0.165)
    files.add(id)
  }
  expect(files.size).toBe(15)
  expect(source.terms).toBe('https://creativecommons.org/licenses/by/4.0/')
  expect(source.credit).toContain('VoiceBosch')
  expect(JSON.parse(readFileSync('docs/VOICE.json', 'utf8')).clips.map((c: { id: string }) => c.id)).toEqual(
    calls,
  )
})
it('calls the opening, sudden death and boss rounds on the correct frames, then voices the actual result', () => {
  const mix = new Mixer(defaultOptions())
  const spoken: string[] = []
  mix.call = (id) => spoken.push(id)
  function intro(g: Game) {
    for (let i = 0; i < 111; i++) {
      step(g)
      mix.update(g)
    }
  }
  const g = match()
  intro(g)
  expect(spoken).toEqual(['round1', 'debate'])
  g.players[1].hp = 0
  step(g)
  mix.update(g)
  expect(spoken.at(-1)).toBe('knockout')
  const last = match()
  last.wins = [1, 1]
  last.round = 3
  intro(last)
  expect(spoken.slice(-2)).toEqual(['final', 'debate'])
  last.players[0].move = M.Ult
  last.players[1].hp = 0
  step(last)
  mix.update(last)
  expect(spoken.at(-1)).toBe('finish')
  const boss = match({ boss: true, ids: [11, 25] })
  intro(boss)
  expect(spoken.slice(-2)).toEqual(['boss', 'debate'])
  boss.events = []
  event(boss, 'counter', boss.players[0], 1)
  mix.update(boss)
  expect(spoken.at(-1)).toBe('vicious')
})
it('never queues a late call over a newer cue or changes the music slider while ducking', async () => {
  const buffers: string[] = [],
    ramps: number[] = []
  class Node {
    gain = this
    threshold = this
    ratio = this
    knee = this
    value = 0
    buffer?: { id: string }
    loop = false
    connect(n: Node) {
      return n
    }
    start() {
      buffers.push(this.buffer!.id)
    }
    stop() {}
    setValueAtTime() {}
    linearRampToValueAtTime() {}
    setTargetAtTime(v: number) {
      ramps.push(v)
    }
    cancelScheduledValues() {}
  }
  class Context {
    currentTime = 0
    state = 'running'
    createGain() {
      return new Node()
    }
    createBufferSource() {
      return new Node()
    }
    createDynamicsCompressor() {
      return new Node()
    }
    async decodeAudioData(id: string) {
      return { id, duration: 1.2 }
    }
  }
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  vi.stubGlobal('window', { AudioContext: Context })
  vi.stubGlobal('AudioContext', Context)
  vi.stubGlobal('fetch', async (id: string) => {
    if (id.includes('/choose')) await gate
    return { ok: true, arrayBuffer: () => id }
  })
  const opts = defaultOptions(),
    mix = new Mixer(opts)
  opts.lang = 1
  mix.prime()
  mix.call('choose')
  mix.call('round1')
  const flush = () => new Promise((resolve) => setImmediate(resolve))
  await flush()
  expect(buffers).toContain('./audio/dragon/round1.wav')
  expect(ramps).toContain(0.51)
  expect(ramps).toContain(1)
  expect(opts.music).toBe(5)
  release()
  await flush()
  expect(buffers).not.toContain('./audio/dragon/choose.wav')
  opts.voice = 0
  mix.call('ko')
  await flush()
  expect(buffers).not.toContain('./audio/dragon/ko.wav')
})
