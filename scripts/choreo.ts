import { clips } from '../src/art/atlas'
export type Point = [number, number]
export type Frame = {
  hip: Point
  chest: Point
  rearFoot: Point
  foot: Point
  fist: Point
  rearFist: Point
  tilt: number
  wind: number
  cloak: number
  open: boolean
  fall: boolean
  smear: boolean
  glow: number
  knee: Point | null
  elbow: Point | null
  turn: boolean
  angle: number
  arm: number
}
export type Build = {
  h: number
  lean: number
  stance: number
  bulk: number
  guard: Point
  off: Point
  lift: number
  gait: number
}
export function mixPt(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
export function add(p: Point, x: number, y: number): Point {
  return [p[0] + x, p[1] + y]
}
export const saturate = (n: number) => Math.max(0, Math.min(1, n))
/** Authored key poses in local pixels. Positive Y is up. Intermediate in-betweens get
 * rasterized once into the sheet, never interpolated or warped by the game. */
export function choreograph(id: number, b: Build, pose: string, i: number): Frame {
  if (pose === 'invoke' || pose === 'channel') return invocation(id, b, pose, i)
  const c = clips[pose],
    t = i / (c.count - 1),
    beat = (i / c.count) * Math.PI * 2
  const giant = b.bulk >= 11,
    agile = b.gait > 1.1,
    mystic = b.lift > 0
  const breath = Math.sin(beat),
    idle = pose === 'idle'
  const bob = idle ? Math.round(breath * (mystic ? 2 : 1.3)) : 0
  const h = b.h,
    lift = b.lift,
    stride = b.stance
  const hip: Point = [0, h * 0.48 + lift + bob * 0.5]
  const chest: Point = [b.lean, h * 0.79 + lift + bob]
  const f: Frame = {
    hip,
    chest,
    rearFoot: [-stride, 3 + lift],
    foot: [stride, 3 + lift],
    fist: add(b.guard, 0, bob + lift),
    rearFist: add(b.off, 0, Math.round(bob * 0.5) + lift),
    tilt: 0,
    wind: 0,
    cloak: 0,
    open: mystic,
    fall: false,
    smear: false,
    glow: 0,
    knee: null,
    elbow: null,
    turn: false,
    angle: 0,
    arm: 0,
  }
  const shift = (x: number, y: number, base = 0.5) => {
    f.chest = add(f.chest, x, y)
    f.hip = add(f.hip, x * base, y * 0.74)
    f.fist = add(f.fist, x, y)
    f.rearFist = add(f.rearFist, x, y)
  }
  function duck(n: number) {
    f.hip = mixPt(f.hip, [-3, 13], n)
    f.chest = mixPt(f.chest, [5, 24], n)
    f.rearFoot = mixPt(f.rearFoot, [-14, 3], n)
    f.foot = mixPt(f.foot, [13, 3], n)
    f.fist = mixPt(f.fist, [18, 22], n)
    f.rearFist = mixPt(f.rearFist, [-1, 17], n)
    f.tilt += n * 2
  }
  function leap(n: number) {
    f.foot = mixPt(f.foot, [11, 14], n)
    f.rearFoot = mixPt(f.rearFoot, [-14, 8], n)
    f.knee = mixPt([12, 18], [19, 31], n)
  }
  f.cloak = idle ? Math.round(Math.sin(beat - 1) * 2) : Math.round(Math.sin(beat + id))
  if (idle) {
    const sway = agile ? 2 : 1
    f.chest[0] += Math.cos(beat) * sway
    f.fist[0] += Math.sin(beat + 1.4) * sway
    f.rearFist[1] += Math.sin(beat + 2) * 2
    if (agile) f.wind = 2 + Math.cos(beat) * 2
    if (mystic) {
      f.foot[1] += bob
      f.rearFoot[1] += bob
      f.glow = 1
      f.fist[1] += Math.sin(beat + 1.2) * 2
    }
    if (id === 0 && i >= 6 && i <= 8) f.tilt = -1
    if (id === 10 && i > 6) f.wind = i - 6
  } else if (pose === 'walk' || pose === 'retreat') {
    const dir = pose === 'walk' ? 1 : -1,
      step = Math.cos(beat) * dir,
      swing = breath * dir
    const s = stride * b.gait
    shift(2 * dir, Math.abs(swing) * 2 - 1)
    f.foot = [5 + s * step, 3 + lift + Math.max(0, -swing) * (mystic ? 3 : 7)]
    f.rearFoot = [-5 - s * step, 3 + lift + Math.max(0, swing) * 6]
    f.fist = add(f.fist, -step * 4, swing * 3)
    f.rearFist = add(f.rearFist, step * 6, -swing * 3)
    f.wind = dir * 5
  } else if (pose === 'dash' || pose === 'backdash') {
    const dir = pose === 'dash' ? 1 : -1,
      run = Math.sin(t * Math.PI)
    shift(dir * (3 + run * 9), -5 - 6 * run)
    f.rearFoot = [-stride * dir - 9 * run * dir, 4 + lift + run * 4]
    f.foot = [stride * dir - 6 * dir * run, 3 + lift + run * 6]
    f.fist = add(f.fist, -dir * 13 * run, -7 * run)
    f.rearFist = add(f.rearFist, -dir * 15 * run, 3 * run)
    f.wind = 13 * run
    f.tilt = dir * run * 3
    f.smear = i === 2
  } else if (pose === 'crouch' || pose === 'start' || pose === 'land') {
    duck(pose === 'crouch' ? 0.5 + 0.5 * t : pose === 'start' ? [0.34, 0.78, 0.24][i] : [0.55, 0.39, 0.13][i])
    if (pose === 'start') f.wind = -6
  } else if (['ascend', 'descend', 'apex'].includes(pose)) {
    const n = pose === 'ascend' ? t : pose === 'apex' ? 1 : 1 - t
    leap(n)
    shift(-2 + n * 2, n * 2)
    f.rearFist = add(f.rearFist, -3, 10 * n)
    f.fist = add(f.fist, 3, 5 * n)
    f.wind = 9
    f.cloak = pose === 'ascend' ? -3 : 6
  } else if (pose === 'lowhit') {
    const k = [1, 0.86, 0.62, 0.46, 0.25][i]
    duck(1)
    shift(-9 * k, -2 * k, 0.23)
    f.tilt = -4 * k
    f.wind = -7 * k
    f.fist = add(f.fist, -5 * k, 5 * k)
    f.rearFist = add(f.rearFist, -11 * k, 6 * k)
    f.foot[0] += k * 3
  } else if (pose === 'tumble') {
    // Recoil from the pelvis first. Feet follow as the arc turns downward.
    const k = [0.32, 0.7, 0.9, 1, 0.88, 0.72, 0.6][i],
      drop = [0, 0, 1, 4, 7, 10, 14][i]
    f.hip = [-3 * k, 26 + lift - drop * 0.74]
    f.chest = [-18 * k, h * 0.76 + lift - drop - k * 7]
    f.fist = [9 - 14 * k, 34 + lift - drop + k * 7]
    f.rearFist = [-16 - 12 * k, 24 + lift - drop + k * 5]
    f.foot = [stride + 7 * k, 4 + lift + 18 * k + drop * 0.5]
    f.rearFoot = [-stride + 26 * k, 3 + lift + 9 * k + drop * 0.25]
    f.knee = [14 + 5 * k, 20 + 13 * k]
    f.tilt = -6 * k
    f.cloak = 5
    f.wind = -7 * k
    f.open = true
  } else if (pose === 'hit' || pose === 'grabbed') {
    const r = pose === 'hit' ? [1, 1, 0.75, 0.4, 0.18][i] : [0.5, 0.9, 1][i]
    shift(-r * 13, -r * 6, 0.27)
    f.tilt = -5 * r
    f.fist = add(f.fist, 5, -11 * r)
    f.rearFist = add(f.rearFist, -5 * r, -12 * r)
    f.wind = -8 * r
  } else if (pose === 'guard' || pose === 'lowguard' || pose === 'read') {
    const low = pose === 'lowguard'
    if (low) duck(1)
    const n = pose === 'read' ? [0.72, 1, 1, 0.65, 0.1][i] : [0.92, 1, 0.95][i]
    shift(-4 * n, -2 * n)
    f.fist = mixPt(f.fist, [14, low ? 29 : 49], n)
    f.rearFist = mixPt(f.rearFist, [9, low ? 23 : 42], n)
    f.elbow = [9, low ? 15 : 32]
    f.open = true
    f.glow = pose === 'read' && n === 1 ? 2 : 0
  } else if (['down', 'rise', 'lose'].includes(pose)) {
    const n = pose === 'rise' ? 1 - t : t
    if (n > 0.54) {
      f.fall = true
      const v = (1 - n) * 14
      f.hip = [-1, (giant ? 10 : 8) + v]
      f.chest = [-18, (giant ? 12 : 10) + v]
      f.tilt = -7
      f.fist = [-7, (giant ? 8 : 5) + v]
      f.rearFist = [-32, (giant ? 8 : 6) + v]
      f.rearFoot = [21, 5]
      f.foot = [26, 3]
      f.knee = [13, 8 + v]
      f.wind = -9
    } else {
      duck(n * 1.4)
      shift(-22 * n, -14 * n, 0.4)
      f.tilt = -7 * n
      f.fist = add(f.fist, 0, -9)
      f.rearFist = add(f.rearFist, -7, -9)
    }
  } else if (pose === 'win' || pose === 'intro' || pose === 'taunt') {
    const win = pose === 'win',
      taunt = pose === 'taunt'
    const k = win ? saturate(t * 2) : taunt ? Math.sin(t * Math.PI) : 1 - t
    shift((agile ? -4 : -2) * k, (win ? 3 : -3) * k)
    f.wind = k * 5
    f.open = true
    if (id === 0) {
      f.fist = mixPt(f.fist, win ? [15, 60] : taunt ? [8, 45] : [4, 30], k)
      f.rearFist = mixPt(f.rearFist, [-10, 27], k)
      f.tilt = k * (win ? -1 : 2)
    } else if (id === 1) {
      f.fist = mixPt(f.fist, [19, win ? 64 : 52], k)
      f.rearFist = mixPt(f.rearFist, [-21, 43], k)
      f.glow = k > 0.35 ? 2 : 0
    } else if (id === 10 || giant) {
      f.rearFist = mixPt(f.rearFist, win ? [-12, 71] : [0, 44], k)
      f.fist = mixPt(f.fist, win ? [24, 37] : [14, 42], k)
    } else {
      f.fist = mixPt(f.fist, win ? [16, 64] : [17, 52], k)
      f.rearFist = mixPt(f.rearFist, [-17, 34], k)
      f.tilt = win ? -4 * k : 2
    }
  } else {
    const hit = c.impact,
      snap = i === hit,
      after = i > hit
    const windup = after || snap ? 0 : Math.sin((((i + 1) / hit) * Math.PI) / 2)
    const power = snap ? 1 : after ? 1 - ((i - hit) / (c.count - hit)) ** 1.6 : 0
    const norm = /^[cj]?[lmh][pk]$/.test(pose),
      low = norm && pose[0] === 'c',
      jump = norm && pose[0] === 'j'
    if (low) duck(1)
    if (jump) leap(1)
    const heavy = pose.endsWith('hp') || pose.endsWith('hk'),
      mid = pose.endsWith('mp') || pose.endsWith('mk')
    const k = heavy ? 1 : mid ? 0.68 : 0.4
    f.smear = snap && (heavy || !norm)
    f.wind = power * 8 - windup * 4
    f.turn = power > 0.6
    if ((norm && pose.endsWith('k')) || ['slide', 'dive'].includes(pose)) {
      const slide = pose === 'slide' || low
      if (pose === 'slide') duck(1)
      const j = pose === 'dive' || jump
      const height = slide ? 6 : j ? 3 : heavy ? 48 : mid ? 31 : 20
      const dist = slide ? 43 : heavy ? 43 : mid ? 38 : 31
      f.knee = mixPt(add(f.hip, 13, windup * 11 - 3), [dist * 0.55, height * 0.58 + f.hip[1] * 0.5], power)
      f.foot = mixPt(add(f.foot, -5 * windup, windup * (slide ? 6 : 17)), [dist, height], power)
      if (slide) {
        f.chest = add(f.chest, -11 * power, -6 * power)
        f.hip = add(f.hip, 4 * power, -2)
      } else {
        f.chest = add(f.chest, -7 * power, -2 * power)
        f.hip[0] += 3 * power
      }
      f.fist = add(f.fist, -12 * power, 6 * windup)
      f.rearFist = add(f.rearFist, -10 * power, -9 * power)
      f.tilt = power * 3
    } else if (norm || ['rush', 'feint', 'flurry', 'riposte', 'super'].includes(pose)) {
      const upper = pose === 'chp',
        feint = pose === 'feint',
        rush = pose === 'rush'
      const x = norm ? (heavy ? 37 : mid ? 33 : 26) : pose === 'super' ? 49 : 41
      const y = upper ? 63 : low ? 21 : jump ? 11 : heavy ? 39 : mid ? 37 : 41
      if (feint && i === 1) f.fist = [27, 39]
      const lean = (rush ? 15 : 4 + 6 * k) * power
      shift(lean - 5 * windup * k, upper ? 10 * power : rush ? -9 * power : -4 * windup * k, 0.48)
      f.fist = mixPt(add(f.fist, -10 * k * windup, -6 * windup), [upper ? 21 : x, y], power)
      f.elbow = mixPt(
        add(f.chest, -7, -12),
        upper ? [18, 40] : [x * 0.67, y + (jump ? 11 : heavy ? 3 : 0)],
        power,
      )
      f.rearFist = add(f.rearFist, (mid ? 6 : 0) - power * 5, windup * 7 - 2)
      f.tilt = power * (rush ? 3 : 1)
      if (heavy && !jump && !low) f.foot[0] += 5 * power
    } else if (pose === 'shift') {
      shift(11 * power, -13 * power)
      f.rearFist = add(f.rearFist, -12 * power, 0)
      f.glow = 1
      f.wind = 12 * power
    } else if (['grab', 'wrestle', 'throw', 'throwing'].includes(pose)) {
      const toss = pose.startsWith('throw')
      const n = toss ? Math.sin(t * Math.PI) : power
      shift(8 * n, -7 * n)
      f.fist = mixPt(f.fist, [28, 32 + (toss ? Math.sin(t * Math.PI) * 24 : 0)], n)
      f.rearFist = mixPt(f.rearFist, [23, 43 + (toss ? Math.sin(t * Math.PI) * 18 : 0)], n)
      f.open = true
      f.wind = 7 * n
    } else {
      const ult = pose === 'ultimate',
        high = pose === 'summon'
      shift(power * 4 - windup * 3, -6 * windup)
      f.fist = mixPt(mixPt(f.fist, [7, ult ? 66 : 37], windup), [high ? 21 : 32, high ? 58 : 34], power)
      f.rearFist = mixPt(mixPt(f.rearFist, [6, ult ? 55 : 28], windup), [-16, ult ? 51 : 28], power)
      f.open = true
      f.glow = snap ? 3 : 1
      f.wind = 7 * power
    }
  }

  // A different center of gravity, lead hand, footwork and idle gesture for each school.
  if (!f.fall) {
    const swing = idle ? breath : Math.sin(t * Math.PI)
    const attack = c.impact >= 0 && pose !== 'taunt' && pose !== 'read'
    const extend = attack ? saturate(1 - Math.abs(i - c.impact) * 0.38) : 0
    const free = idle || pose === 'intro' || pose === 'taunt'
    const dance = pose === 'walk' || pose === 'retreat'
    const win = pose === 'win'
    const low = f.hip[1] < 18
    if (attack) {
      const side = b.gait - 1
      f.chest = add(f.chest, extend * (side * 13), extend * (b.lean - 2) * 0.53)
      f.rearFist = add(f.rearFist, extend * (b.off[0] * 0.43), extend * (b.off[1] - 32) * 0.83)
      f.rearFoot[0] -= extend * side * 8
      if (mystic) f.foot[1] += swing * 2
      if (giant) f.hip = add(f.hip, 2 * extend, -1 * extend)
    }
    switch (id) {
      case 0:
        if (free) {
          f.fist[1] += Math.max(0, -swing) * 4
          f.open = i >= 5
        }
        if (attack) f.rearFist = mixPt(f.rearFist, [3, 42], extend)
        break
      case 1:
        if (free) {
          f.rearFist[0] -= 3
          f.fist[0] -= Math.cos(beat) * 3
        }
        if (dance) {
          f.foot = [7, 6 + swing * 3]
          f.rearFoot = [-10, 7 - swing * 3]
        }
        break
      case 2:
        if (free) {
          f.rearFist[1] += 4 - swing * 3
          f.fist[1] -= 5 - swing * 3
        }
        if (attack && pose.endsWith('k')) f.tilt = -2 * extend
        break
      case 3:
        if (free) {
          f.tilt = 2 + swing * 2
          f.fist = add(f.fist, 3, 5 + swing * 2)
        }
        if (win) {
          duck(t * 0.89)
          f.fist = [21, 29 + Math.sin(t * 5) * 5]
        }
        if (dance) shift(2, -4 + Math.abs(breath) * 4)
        break
      case 4:
        if (free) {
          f.rearFist[0] += 4
          f.rearFist[1] += swing * 5
        }
        if (attack) f.rearFist = add(f.rearFist, -6 * extend, 8 * extend)
        break
      case 5:
        if (free || win) {
          f.fist = add(f.fist, -5, 6)
          f.rearFist = add(f.rearFist, 1, swing * 4)
        }
        if (attack) f.tilt -= extend
        break
      case 6:
        if (free) {
          f.tilt = -2
          f.fist[0] += 4 * swing
          f.rearFist[0] -= 3 * swing
        }
        if (attack) f.foot[0] += 5 * extend
        break
      case 7:
        if ((idle && i >= 4 && i <= 8) || pose === 'taunt') {
          f.fist = [13, 40]
          f.tilt = 3
          f.rearFist = [7, 37]
        }
        if (attack) f.tilt = 0
        break
      case 8:
        if (free) {
          f.chest[0] += 2 * swing
          f.foot[0] += 1
        }
        if (dance || attack) {
          f.wind += 4
          f.rearFist[0] -= 4
        }
        break
      case 9:
        if (free) {
          f.fist[1] += swing * 6
          f.rearFist[1] -= swing * 6
        }
        if (attack && !low) {
          f.rearFist = add(f.rearFist, 16 * extend, -7 * extend)
        }
        break
      case 10:
        if (free) {
          f.hip[1] -= 1
          f.chest[1] -= 1
          f.fist[0] -= Math.sin(beat) * 3
        }
        if (attack) f.rearFist = add(f.rearFist, -3 * extend, -4 * extend)
        break
      case 11:
        if (free) {
          f.tilt = 1 + swing
          f.wind += 5
          f.rearFist[0] -= swing * 2
        }
        break
      case 12:
        if (free) {
          f.tilt = 4
          f.fist = add(f.fist, -4, -5)
          f.rearFist[1] += 5 + swing
        }
        if (win) {
          duck(0.69 * t)
          f.fist = mixPt([12, 28], [23, 14 + Math.sin(t * 21) * 2], saturate(t * 2))
          f.open = true
        }
        break
      case 13:
        if (free) {
          f.foot[0] += 2
          f.chest[0] += swing * 2
          f.tilt -= 1
        }
        if (attack && pose.endsWith('p')) f.rearFoot[1] += extend * 5
        break
      case 14:
        if (free || win) {
          f.open = true
          f.rearFist = [-1, 33]
          f.fist[1] += 1 - swing
        }
        if (attack) f.rearFist = mixPt(f.rearFist, [0, 31], extend)
        break
      case 15:
        if (idle || dance) {
          f.chest = [-2, 45 + bob * 0.5]
          f.fist = [18, 31 + bob]
          f.rearFist = [-13, 35 - bob]
          f.foot = [7, 9 + bob]
          f.rearFoot = [-8, 9 + bob]
        }
        if (attack && pose.endsWith('p')) f.fist[1] += 4 * extend
        break
      case 16:
        if (free) {
          f.fist[1] -= 3 * swing
          f.rearFist[0] += 3 * swing
        }
        if (attack) f.rearFist = mixPt(f.rearFist, [-12, 42], extend)
        break
      case 17:
        if (free) {
          f.rearFist[1] += swing * 3
          f.chest[0] -= swing * 2
          f.wind -= 3
        }
        if (attack && !low) {
          f.chest[1] += extend * 4
          f.hip[1] += extend * 3
          f.rearFoot[1] += extend * 5
        }
        break
      case 18:
        if (free) {
          f.rearFist[0] -= 4
          f.rearFist[1] += swing * 3
          f.foot = [11, 3]
        }
        if (attack && !low) f.rearFist = add(f.rearFist, -2 * extend, 7 * extend)
        break
      case 19:
        if (free) {
          f.fist = i % 4 === 1 ? [13, 47] : [21, 34 + swing * 5]
          f.chest[0] += (i % 3) - 1
          f.tilt = i % 4 === 1 ? 2 : -1
        }
        if (attack) {
          f.wind += 5 * extend
          f.tilt -= 2 * extend
        }
        break
      case 20:
        if (free) {
          f.fist[1] -= swing * 4
          f.rearFist[1] += 9 + swing * 3
        }
        if (attack) f.hip[0] -= 3 * extend
        break
      case 21:
        if (free) {
          f.fist[1] += 2
          f.rearFist[0] -= 5
          f.tilt = 0
        }
        if (attack) f.rearFist = add(f.rearFist, 6 * extend, 4 * extend)
        break
      case 22:
        if (free) {
          f.tilt = 3 * swing
          f.fist[0] += 3 * swing
          f.rearFist[1] += swing * 4
        }
        if (attack) f.wind += 5 * extend
        break
      case 23:
        if (free) {
          f.chest = [0, 48]
          f.fist = [19, 43]
          f.rearFist = [1, 41]
        }
        if (attack) f.chest[0] -= 5 * extend
        break
      case 24:
        if (free) {
          f.tilt = -1 - swing
          f.rearFist = add(f.rearFist, -3, 5 + swing)
        }
        if (attack) f.rearFist = mixPt(f.rearFist, [1, 22], extend)
        break
      case 25:
        if (free || win) {
          f.fist[1] = 43 + breath * 7
          f.rearFist[1] = 43 - breath * 7
          f.wind = 9
          f.chest[1] += 4
        }
        if (attack) f.rearFist = add(f.rearFist, 6 * extend, 10 * extend)
        break
    }
  }
  return f
}

// Authored peak of each invocation: hand, off hand, torso offset, tilt and
// front-foot lift. Keys ease into the first attack cell before play resumes.
type Sign = [number, number, number, number, number, number, number, number]
const signs: Sign[] = [
  [13, 46, -14, 31, -4, -1, -2, 0], // Owl and hemlock
  [21, 54, -18, 55, -2, 4, 0, 5], // Two forms
  [24, 34, -19, 41, 1, -3, 2, 3],
  [29, 60, -9, 25, -3, -7, 5, 7],
  [22, 61, -16, 20, 0, 2, -4, 1],
  [9, 49, 3, 26, -3, 0, -1, 4],
  [26, 25, 1, 54, 5, -4, 4, 1],
  [14, 43, 7, 38, -2, -1, 3, 0],
  [26, 34, -21, 32, 1, -3, 2, 6],
  [22, 58, 6, 22, 3, 0, -2, 3],
  [19, 72, -7, 33, -6, 4, -4, 0], // Forge
  [26, 16, -18, 13, -8, 4, -6, 2], // Storm call
  [2, 23, 23, 61, 1, 0, 3, 0],
  [13, 19, -13, 21, 8, -13, 5, 4],
  [9, 45, 8, 41, -3, -7, 3, 0],
  [14, 51, -13, 25, -1, 1, 1, 5],
  [23, 39, -4, 55, 1, 2, -3, 0],
  [23, 60, -17, 59, 2, 3, 0, 4],
  [17, 44, 8, 42, 1, -5, 3, 1],
  [23, 19, -7, 52, -5, 1, 5, 2],
  [18, 28, -5, 57, -4, 2, 2, 3],
  [7, 57, 13, 51, -1, 3, -1, 6],
  [20, 53, -19, 31, 7, 3, -3, 4],
  [9, 35, 18, 41, -6, -6, 1, 0],
  [30, 22, -13, 44, 8, -4, 6, 3],
  [27, 50, -22, 46, 2, 4, -1, 9],
]
function invocation(id: number, b: Build, pose: 'invoke' | 'channel', i: number): Frame {
  const cast = pose === 'invoke'
  const first = choreograph(id, b, 'idle', 2)
  const finish = choreograph(id, b, cast ? 'ultimate' : 'super', 0)
  const n = i / (clips[pose].count - 1)
  const through = cast ? [0, 0.13, 0.38, 0.71, 0.92, 1, 1, 0.69, 0.27][i] : [0.22, 0.7, 1, 0.83, 0.35][i]
  const release = saturate((n - 0.56) / 0.44)
  const [a, y, c, u, dx, dy, tilt, foot] = signs[id]
  const hand: Point = cast ? [a, y] : [10 + b.lean * 0.6, 33 + (id % 4)]
  const back: Point = cast ? [c, u] : [3, 28 + (id % 5)]
  const tween = (a: Point, b: Point, peak: Point) => mixPt(mixPt(a, b, release), peak, through)
  const chest = tween(first.chest, finish.chest, add(first.chest, cast ? dx : -5, cast ? dy : -6))
  const result: Frame = {
    ...first,
    chest,
    hip: tween(first.hip, finish.hip, add(first.hip, dx * 0.4, cast ? dy * 0.58 : -4)),
    fist: tween(first.fist, finish.fist, hand),
    rearFist: tween(first.rearFist, finish.rearFist, back),
    foot: tween(first.foot, finish.foot, add(first.foot, cast ? -3 : 3, cast ? foot : 0)),
    rearFoot: tween(first.rearFoot, finish.rearFoot, add(first.rearFoot, -4, 0)),
    tilt: Math.round(through * tilt),
    cloak: Math.sin(n * Math.PI * 2 - 0.8) * 3,
    wind: Math.sin(n * Math.PI) * 8,
    open: cast && ![0, 7, 10, 20, 23].includes(id),
    glow: cast ? 2 : 1,
  }
  if (id === 0 && cast) {
    const points: Point[] = [
      [21, 33],
      [21, 35],
      [20, 39],
      [17, 43],
      [14, 46],
      [13, 47],
      [13, 47],
      [18, 42],
      [17, 44],
    ]
    result.fist = points[i]
  }
  if (id === 15 && cast) {
    const angle = n * Math.PI * 1.9
    result.fist = add(result.fist, Math.sin(angle) * 10, Math.cos(angle) * 11)
    result.rearFist = add(result.rearFist, -Math.sin(angle) * 12, -Math.cos(angle) * 11)
  }
  return result
}
