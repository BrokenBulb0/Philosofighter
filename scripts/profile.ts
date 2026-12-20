import { performance } from 'node:perf_hooks'
import { writeFileSync, mkdirSync } from 'node:fs'
import { match } from '../src/core/state'
import { step } from '../src/core/engine'
import { Bot } from '../src/core/bot'
import { Surface } from '../src/art/pixels'
import { CombatView, defaults } from '../src/art/combat'
import { Bank } from '../src/art/bank'
import { stages } from '../src/content/stages'
import { readPng } from './print'
import { B } from '../src/core/buttons'
const bank = new Bank((p) => readPng('public/' + p))
await bank.basics()
const s = new Surface(),
  timings: number[] = [],
  stepTimes: number[] = [],
  loadTimes: number[] = [],
  raster: number[] = []
const sample = Number(process.argv[2] || 480)
const perStage = []
let maxBytes = 0
for (const stage of stages) {
  const a = stage.id % 26,
    b = (a + 7) % 26,
    options = { ...defaults, contrast: !!(a % 2), lang: a % 2, boxes: a % 5 === 0, data: a % 5 === 0 }
  const at = performance.now()
  await bank.fight(a, b, stage.id)
  loadTimes.push(performance.now() - at)
  const g = match({ ids: [a, b], stage: stage.id, goal: 2, immediate: true, palette: [a % 4, (a + 1) % 4] }),
    one = new Bot(0, 3),
    two = new Bot(1, 3, 5)
  g.players[0].logos = 100
  const view = new CombatView(bank),
    set: number[] = []
  for (let i = 0; i < sample; i++) {
    const start = performance.now()
    step(g, i === 0 ? B.Ult : one.read(g), two.read(g))
    const sim = performance.now()
    view.render(s, g, options)
    const end = performance.now()
    timings.push(end - start)
    stepTimes.push(sim - start)
    set.push(end - start)
    raster.push(end - sim)
  }
  maxBytes = Math.max(
    maxBytes,
    [...bank.images.values()].reduce((n, img) => n + img.data.byteLength, 0),
  )
  perStage.push({
    stage: stage.id,
    ids: g.config.ids,
    palette: g.config.palette,
    contrast: options.contrast,
    debug: options.boxes,
    ...summary(set),
  })
}
function summary(n: number[]) {
  n.sort((l, r) => l - r)
  const f = (p: number) => +n[Math.floor(p * n.length)].toFixed(3)
  return {
    median: f(0.5),
    p95: f(0.95),
    p99: f(0.99),
    max: +n[n.length - 1].toFixed(3),
    over60HzBudget: n.filter((s) => s > 1000 / 60).length,
  }
}
const report = {
  environment: 'Node / sharp / RGBA. No browser or presentation layer.',
  runtime: process.version,
  platform: process.platform,
  arch: process.arch,
  frames: timings.length,
  unit: 'ms',
  bothBotsAndSimulation: summary(stepTimes),
  raster: summary(raster),
  includingRaster: summary(timings),
  loadStages: summary(loadTimes),
  peakSourceTextureBytes: maxBytes,
  textures: bank.images.size,
}
mkdirSync('artifacts', { recursive: true })
writeFileSync('artifacts/profile.json', JSON.stringify({ ...report, perStage }, null, 2) + '\n')
console.log(JSON.stringify(report, null, 2))
