import { type Texture, Surface } from './pixels'
import dyes from '../assets/dyes.json'
import { tile } from './atlas'
import { preparePlane } from './planes'
import { coordinates } from './coordinates'
export type FetchImage = (path: string) => Promise<Texture>
export const root = 'art/'
/** Source textures are evicted once they fall out of the match and character selection. */
export class Bank {
  images = new Map<string, Texture>()
  private pending = new Map<string, Promise<void>>()
  private recent: number[] = []
  private remaps = new Map<string, Texture>()
  private stages: number[] = []
  private loaders = 0
  private queue: (() => void)[] = []
  constructor(private load: FetchImage) {}
  private keep(path: string) {
    const [kind, id] = path.split('/')
    return kind === 'spirits'
      ? this.recent.includes(Number(id))
      : kind === 'stages'
        ? this.stages.includes(Number(id.split('-')[0]))
        : true
  }
  private async decode(path: string) {
    if (this.loaders >= 4) await new Promise<void>((resolve) => this.queue.push(resolve))
    else this.loaders++
    try {
      if (!this.keep(path)) return
      const image = await this.load(root + path + '.png')
      if (this.keep(path)) {
        if (path.startsWith('stages/')) preparePlane(image)
        this.images.set(path, image)
      }
    } finally {
      // Pass the slot to the next request. Old selections queued behind the
      // current arena are skipped before allocating a bitmap.
      const next = this.queue.shift()
      if (next) next()
      else this.loaders--
    }
  }
  ensure(path: string) {
    if (this.images.has(path)) return Promise.resolve()
    const old = this.pending.get(path)
    if (old) return old
    const job = this.decode(path).finally(() => this.pending.delete(path))
    this.pending.set(path, job)
    return job
  }
  async basics() {
    await Promise.all(['eclipse', 'portraits', 'panoramas'].map((p) => this.ensure(p)))
  }
  async sprite(id: number) {
    this.recent = this.recent.filter((n) => n !== id).concat(id)
    while (this.recent.length > 4) {
      const gone = this.recent.shift()
      this.images.delete('spirits/' + gone)
    }
    await this.ensure('spirits/' + id)
  }
  async stage(id: number) {
    this.stages = this.stages.filter((n) => n !== id).concat(id)
    while (this.stages.length > 3) {
      const gone = this.stages.shift()
      for (let i = 0; i < 3; i++) this.images.delete('stages/' + gone + '-' + i)
    }
    await Promise.all([0, 1, 2].map((i) => this.ensure('stages/' + id + '-' + i)))
  }
  async fight(a: number, b: number, stage: number) {
    await Promise.all([this.sprite(a), this.sprite(b), this.stage(stage)])
  }
  get(name: string) {
    return this.images.get(name)
  }
  draw(
    s: Surface,
    id: number,
    pose: string,
    frame: number,
    x: number,
    y: number,
    flip = false,
    alt = 0,
    mask = 0,
    alpha = 255,
  ) {
    let img = this.get('spirits/' + id)
    if (!img) return
    const n = tile(pose, frame).id * 8,
      r = coordinates(id)
    let sx = r[n] | (r[n + 1] << 8),
      sy = r[n + 2] | (r[n + 3] << 8)
    const w = r[n + 4],
      h = r[n + 5],
      ax = (r[n + 6] << 24) >> 24,
      ay = (r[n + 7] << 24) >> 24
    if (alt && !mask) {
      const key = [id, sx, sy, alt].join('-')
      const cached = this.remaps.get(key)
      if (cached) img = cached
      else {
        const tmp = new Surface(w, h)
        tmp.blit(img, 0, 0, sx, sy, w, h)
        const [from, to] = [dyes[id][0], dyes[id][alt]]
        for (let j = 0; j < tmp.data.length; j++) {
          const n = tmp.data[j]
          if (n) {
            const slot = from.indexOf(n)
            if (slot >= 0) tmp.data[j] = to[slot]
          }
        }
        if (this.remaps.size >= 160) this.remaps.delete(this.remaps.keys().next().value!)
        this.remaps.set(key, tmp)
        img = tmp
      }
      sx = sy = 0
    }
    s.blit(img, x - (flip ? w - 1 - ax : ax), y - ay, sx, sy, w, h, flip, mask, alpha)
  }
  portrait(s: Surface, id: number, x: number, y: number, size: number, flip = false) {
    const img = this.get('portraits')
    if (img && id !== 25) s.scaled(img, x, y, size, size, (id % 5) * 48, Math.floor(id / 5) * 48, 48, 48, flip)
    else {
      s.rect(x, y, size, size, '#100920')
      s.diamond(x + (size >> 1), y + (size >> 1), size >> 2, '#9768dd', false)
      s.ellipse(x + (size >> 1), y + (size >> 1), size * 0.2, size * 0.06, '#fffadd')
    }
  }
}
