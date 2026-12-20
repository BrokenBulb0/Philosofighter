import { AX, AY, CELL, HEIGHT } from '../src/art/atlas'
import { Surface, ink } from '../src/art/pixels'
import { type Costume, costumes } from './costumes'
import { gesture, motionPose } from './gestures'
import { type Point, type Frame, add, mixPt } from './choreo'
import { school } from '../src/content/roster'
import { arm, leg, hand } from './wardrobe/anatomy'
import { head, hairBack } from './wardrobe/heads'
import { torso, tails } from './wardrobe/cloth'
import { accessories } from './wardrobe/props'

export type Ramp = 1 | 5 | 9 | 16 | 20 | 24
const xy = (p: Point): Point => [Math.round(AX + p[0]), Math.round(AY - p[1])]
export const tip = (a: Point, b: Point, d: number): Point => {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    m = Math.hypot(x, y) || 1
  return [(-d * y) / m, (d * x) / m]
}
// 0 contour, 1–4 clothes, 5–8 trim, 9–C skin, D power, E light, F deepest shadow.
// G–J hair, K–N linen, O–R leather, S eye white, T lip, U/V gold.
export function palette(id: number) {
  const c = costumes[id]
  return [
    '0a071c',
    ...[c.fabric, c.accent, c.skin].join(' ').split(' '),
    school(id).tint,
    'fffadd',
    '190f29',
    ...c.hair.split(' '),
    '2d2039',
    '635777',
    'c4b2bc',
    'fff1ce',
    '27152c',
    '552637',
    '8e4331',
    'c47639',
    'fff5e4',
    '9c3440',
    'd78134',
    'ffd76d',
  ].map(ink)
}
export class Brush {
  s = new Surface(CELL, HEIGHT)
  C: number[]
  b: Costume
  f: Frame
  wide: number
  heavy: boolean
  constructor(
    public id: number,
    public pose: string,
    public i: number,
  ) {
    this.b = costumes[id]
    this.f = gesture(id, this.b, pose, i)
    this.C = palette(id)
    this.wide = this.b.bulk
    this.heavy = this.wide >= 11
  }
  mark(p: Point, n: number) {
    this.s.pixel(...xy(p), this.C[n])
  }
  bar(a: Point, b: Point, n: number) {
    this.s.line(...xy(a), ...xy(b), this.C[n])
  }
  dot(a: Point, w: number, h: number, n: number, fill = true) {
    this.s.ellipse(...xy(a), w, h, this.C[n], fill)
  }
  poly(n: number, ...points: Point[]) {
    this.s.poly(points.flatMap(xy), this.C[n])
  }
  rel(o: Point, n: number, ...points: number[]) {
    const a: number[] = []
    for (let i = 0; i < points.length; i += 2) a.push(...xy(add(o, points[i], points[i + 1])))
    this.s.poly(a, this.C[n])
  }
  volume(a: Point, b: Point, r: number, t: number, n: Ramp, back: boolean) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1]
    const [x, y] = tip(a, b, dx - dy > 0 ? 1 : -1)
    const l = (k: number, w: number) => add(mixPt(a, b, k), w * x, w * y)
    this.poly(
      0,
      l(-0.06, -r * 0.75),
      l(0.21, -r - 1),
      l(1, -t - 1),
      l(1.06, 0),
      l(1, t + 1),
      l(0.24, r + 1),
      l(-0.08, r * 0.72),
    )
    this.poly(n, l(0, -r * 0.7), l(0.22, -r), l(0.98, -t), l(1, t), l(0.26, r), l(0, r * 0.7))
    this.poly(
      n + 1,
      l(0, 0),
      l(0.24, -r * 0.58),
      l(0.49, -r * 0.27),
      l(0.9, -t * 0.26),
      l(1, t),
      l(0.26, r),
      l(0, r * 0.65),
    )
    if (back) {
      this.bar(l(0.2, r * 0.85), l(0.48, r * 0.85), n + 2)
    } else {
      this.poly(
        n + 2,
        l(0.06, r * 0.33),
        l(0.21, r * 0.02),
        l(0.56, r * 0.33),
        l(0.82, t * 0.24),
        l(0.98, t),
        l(0.27, r),
        l(0, r * 0.72),
      )
      this.bar(l(0.18, r * 0.8), l(0.5, r * 0.84), n + 3)
    }
  }
  render() {
    const { f, pose } = this
    if (f.smear) this.motion()
    tails(this)
    hairBack(this)
    accessories(this, false)
    if (this.id !== 25 || f.fall || this.pose.endsWith('k')) {
      leg(this, true)
      leg(this, false)
    }
    arm(this, true)
    torso(this)
    arm(this, false)
    head(this)
    if (
      !f.fall &&
      (f.fist[0] > f.chest[0] + 6 ||
        ['guard', 'lowguard', 'read', 'grab', 'wrestle', 'throwing'].includes(pose))
    )
      hand(this, f.fist, false)
    accessories(this, true)
    const dst = this.s.data.slice(),
      w = this.s.w
    for (let j = w + 1; j < dst.length - w - 1; j++)
      if (
        !this.s.data[j] &&
        (this.s.data[j - w] || this.s.data[j - 1] || this.s.data[j + 1] || this.s.data[j + w])
      )
        dst[j] = this.C[0]
    this.s.data = dst
    return this.s
  }
  motion() {
    const f = this.f,
      pose = motionPose(this.id, this.pose)
    // Impact streaks trail along the arc of the striking limb. Rearward
    // steps have their own silhouette rather than a forward attack streak.
    if (pose === 'dash' || pose === 'backdash') {
      for (let k = 0; k < 3; k++) {
        const p = add(f.chest, 0, 3 - k * 8)
        this.rel(p, k === 1 ? 8 : 7, 0, -1, (pose === 'dash' ? -1 : 1) * (34 + k * 3), 2, 0, 1)
      }
      return
    }
    if (pose === 'chp') {
      for (const offset of [-1, 1]) {
        const p = add(f.fist, offset * 5, 0)
        this.rel(p, 7, -1, -1, 0, -13, -5, -25, -13, -32, -3, -26, 2, -13, 1, -1)
        this.bar(add(p, 0, -4), add(p, 1, -13), 8)
      }
      return
    }
    if (pose === 'hk') {
      this.rel(f.foot, 7, 1, -1, 0, -10, -5, -19, -12, -26, -5, -15, -3, -7)
      this.rel(f.foot, 8, -5, -4, -9, -14, -17, -21, -11, -13)
      this.bar(add(f.foot, -1, -6), add(f.foot, -3, -14), 14)
      return
    }
    const kick = pose.endsWith('k') || pose === 'slide' || pose === 'dive'
    const p = kick ? f.foot : f.fist
    const y = pose[0] === 'j' || pose === 'dive' ? 15 : pose === 'chk' || pose === 'slide' ? 5 : 0
    for (let j = -1; j <= 1; j++) {
      const off = (kick && p[1] < 9 ? j + 1 : j) * 4
      this.poly(
        j === 0 ? 8 : 7,
        add(p, -2, off + 1),
        add(p, -23 + j * 4, y + off + Math.abs(j) * 2),
        add(p, -3, off - 1),
      )
    }
  }
}
export function paint(id: number, pose: string, i: number) {
  return new Brush(id, pose, i).render()
}
