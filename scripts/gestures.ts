import type { Costume } from './costumes'
import { clips } from '../src/art/atlas'
import { add, choreograph, mixPt, type Point } from './choreo'
import { special } from '../src/content/arsenal'

// Each row is one school, ordered neutral/forward/back/down. A target gives
// lead hand, free hand and sternum displacement at release. Legs and pelvis
// follow the base footwork. The impact key is matched to the move's first live tick.
type Key = [number, number, number, number, number, number]
const signs: [Key, Key, Key, Key][] = [
  [
    [21, 47, 6, 35, -2, 1],
    [40, 43, 2, 27, 7, -3],
    [34, 37, 12, 45, 3, 1],
    [17, 36, 13, 47, -4, -4],
  ],
  [
    [20, 16, 1, 49, 4, -6],
    [34, 31, 7, 43, 4, 0],
    [10, 49, -12, 27, -3, -2],
    [8, 55, 19, 36, 0, 3],
  ],
  [
    [38, 34, -8, 35, 6, 0],
    [39, 41, 2, 25, 7, -3],
    [30, 32, -4, 46, 1, 0],
    [13, 50, 12, 29, -3, -1],
  ],
  [
    [10, 18, -6, 23, -4, -6],
    [24, 37, -8, 25, 4, 1],
    [9, 26, -8, 13, -3, -3],
    [25, 29, -13, 23, 2, -2],
  ],
  [
    [30, 29, 0, 45, 3, -1],
    [38, 47, -11, 25, 4, -2],
    [5, 45, -14, 43, -7, -4],
    [20, 59, 14, 23, 1, 3],
  ],
  [
    [38, 33, -9, 44, 4, 0],
    [32, 15, -5, 49, 4, -8],
    [9, 47, 13, 35, 0, 2],
    [20, 26, 24, 50, 0, 1],
  ],
  [
    [15, 42, -1, 45, -4, -2],
    [40, 42, -1, 37, 4, -5],
    [37, 31, 10, 41, 5, 0],
    [2, 46, -16, 30, -8, 0],
  ],
  [
    [38, 37, 0, 39, 4, 0],
    [21, 45, 7, 26, -2, 2],
    [4, 54, -8, 30, -1, 1],
    [13, 47, 14, 38, -2, -2],
  ],
  [
    [35, 30, -15, 21, 9, -6],
    [25, 37, 22, 28, 6, -5],
    [31, 42, 22, 34, 4, 1],
    [12, 49, -16, 33, -7, 4],
  ],
  [
    [38, 45, 6, 22, 6, -4],
    [22, 33, 4, 46, -3, 0],
    [30, 29, -5, 45, 5, -5],
    [28, 32, 21, 44, 7, -4],
  ],
  [
    [43, 38, 3, 38, 9, -3],
    [31, 32, 25, 45, 6, -4],
    [33, 34, 16, 35, 6, -2],
    [33, 27, -16, 32, 10, -8],
  ],
  [
    [36, 37, -14, 30, 7, -5],
    [13, 55, -6, 37, 0, -6],
    [36, 33, 4, 41, 5, -3],
    [9, 22, -20, 11, -3, -6],
  ],
  [
    [30, 31, -10, 18, 0, -4],
    [15, 49, -19, 41, -5, 1],
    [6, 41, 1, 49, -4, 1],
    [11, 49, -9, 42, -7, 1],
  ],
  [
    [21, 29, -19, 54, 3, -5],
    [38, 47, -6, 21, 8, -4],
    [6, 47, 10, 44, -5, -2],
    [39, 29, -15, 42, 11, -7],
  ],
  [
    [31, 30, 8, 39, 3, 0],
    [38, 39, -1, 43, 5, 1],
    [18, 39, 12, 40, 0, 0],
    [40, 41, 3, 33, 5, 0],
  ],
  [
    [20, 34, 2, 45, -4, -3],
    [10, 18, -13, 35, -5, -9],
    [38, 34, 26, 36, 4, -2],
    [-4, 58, -12, 45, -7, 2],
  ],
  [
    [-6, 44, 19, 27, -4, 1],
    [12, 48, 19, 35, 0, -3],
    [37, 29, 4, 49, 6, -5],
    [19, 47, 9, 32, 1, 0],
  ],
  [
    [39, 43, 6, 37, 7, -2],
    [21, 66, -9, 36, 5, 8],
    [34, 39, -11, 33, 9, -6],
    [35, 48, -15, 27, 5, -1],
  ],
  [
    [24, 25, 4, 44, 4, -5],
    [20, 52, 5, 31, -2, 1],
    [31, 33, -14, 34, 3, 0],
    [24, 11, 9, 34, 4, -10],
  ],
  [
    [34, 37, -7, 48, 7, -3],
    [41, 35, -13, 36, 8, -1],
    [23, 29, 16, 48, 4, -4],
    [37, 49, 12, 27, 6, -2],
  ],
  [
    [34, 35, -9, 18, 9, -7],
    [38, 36, 2, 45, 4, -2],
    [27, 18, -9, 34, 6, -7],
    [18, 45, 1, 46, -3, 2],
  ],
  [
    [29, 32, 12, 40, 1, 0],
    [37, 39, -12, 32, 5, -2],
    [4, 57, -4, 25, -3, 1],
    [10, 43, 10, 30, 0, 2],
  ],
  [
    [31, 28, -7, 46, 5, -4],
    [37, 23, -20, 39, 11, -8],
    [22, 36, 2, 42, -5, 1],
    [41, 40, 0, 24, 6, 0],
  ],
  [
    [43, 37, -5, 37, 3, 1],
    [23, 49, 23, 31, -2, 0],
    [8, 38, -13, 37, -2, 0],
    [17, 43, 3, 38, 0, -3],
  ],
  [
    [28, 15, -12, 48, 5, -4],
    [36, 32, -14, 28, 9, -5],
    [30, 44, -15, 24, 2, 0],
    [8, 52, -16, 33, -8, -4],
  ],
  [
    [29, 31, 5, 23, 2, -3],
    [31, 39, 28, 32, 7, -2],
    [7, 57, -12, 55, 0, 5],
    [21, 14, -21, 14, -2, -6],
  ],
]
const catalog = signs.map((_, i) => special(i))
export function motionPose(id: number, pose: string) {
  return pose.startsWith('art') ? catalog[id][Number(pose.slice(3)) - 1].pose : pose
}
const clamp = (n: number, a: number, z: number) => Math.min(z, Math.max(a, n))
export function gesture(id: number, b: Costume, pose: string, i: number) {
  if (!pose.startsWith('art')) return choreograph(id, b, pose, i)
  const slot = Number(pose.slice(3)) - 1
  const m = catalog[id][slot],
    base = clips[m.pose],
    clip = clips[pose]
  const hit = clip.impact
  const prior = i < hit
  const t = prior ? i / hit : (i - hit) / (clip.count - hit - 1)
  const impact = base.impact < 0 ? base.count - 1 : base.impact
  const frame = Math.round(prior ? impact * t : impact + t * (base.count - 1 - impact))
  const f = choreograph(id, b, m.pose, frame)
  const idle = choreograph(id, b, 'idle', (id + slot) % 10)
  const [x, y, u, v, lean, sink] = signs[id][slot]
  const low = f.hip[1] < 17
  const prep = Math.sin(t * Math.PI)
  const press = prior ? Math.pow(t, 2) : 1 - t * t
  const weight = prior ? press : Math.cos(t * Math.PI * 0.5)
  const target = (a: Point, at: Point, z: Point, rise: number) => {
    const load = add(a, -4 - 2 * slot, rise)
    const into = mixPt(mixPt(a, load, prep), at, press)
    const out = mixPt(at, z, t * t)
    return prior ? into : add(out, prep * (slot % 2 ? 3 : -2), prep * rise * 0.45)
  }
  f.fist = target(idle.fist, [x, y], idle.fist, slot === 1 ? 10 : -8)
  f.rearFist = target(idle.rearFist, [u, v], idle.rearFist, slot === 2 ? -8 : 8)
  if (!low) {
    f.chest = mixPt(f.chest, add(idle.chest, lean, sink), weight * 0.9)
    f.hip = mixPt(f.hip, add(idle.hip, lean * 0.46, sink * 0.55), weight * 0.72)
  } else {
    f.fist[1] = Math.min(f.fist[1], f.chest[1] + 13)
    f.rearFist[1] = Math.min(f.rearFist[1], f.chest[1] + 11)
  }
  f.elbow = null
  f.wind = clamp(f.wind * 0.54 + (lean + slot) * weight, -8, 13)
  f.cloak += Math.sin(t * Math.PI * 2 + id) * 2
  f.tilt += clamp(lean * 0.26, -2, 2) * weight
  f.open = m.kind !== 'strike' || m.pose === 'cast' || m.pose === 'summon' || (id === 0 && slot !== 1)
  f.smear = m.kind === 'strike' && i === hit && !['cast', 'summon', 'shift', 'feint'].includes(m.pose)
  f.glow = 0
  return f
}
