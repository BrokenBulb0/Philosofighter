import { Surface } from './pixels'
import { plane } from './planes'
import type { Bank } from './bank'
import { stage } from '../content/stages'
export function star(s: Surface, x: number, y: number, r: number, color: string) {
  s.rect(x - r, y, 2 * r + 1, 1, color)
  s.rect(x, y - r, 1, 2 * r + 1, color)
  s.pixel(x, y, '#fff8df')
}
export function ring(s: Surface, x: number, y: number, r: number, n: number, angle: number, col: string) {
  for (let k = 0; k < n; k++) {
    const start = angle + (2 * Math.PI * k) / n,
      end = angle + (2 * Math.PI * (k + 1)) / n
    s.line(x + Math.cos(start) * r, y + Math.sin(start) * r, x + Math.cos(end) * r, y + Math.sin(end) * r, col)
  }
}
function flame(s: Surface, x: number, y: number, t: number) {
  for (let j = 0; j < 5; j++) {
    const l = (j * 7 + (t >> 2)) % 11
    const dx = Math.round(4 * Math.sin(t * 0.09 + j * 4))
    s.rect(x + dx, y - l, 1, Math.max(1, 5 - l / 2), j % 2 ? '#fc944f' : '#fff4ba')
  }
  for (let i = 0; i < 5; i++) s.pixel(x + Math.sin(t / 17 + i * 2) * 5, y - ((t / 4 + 7 * i) % 27), '#ffa96b')
}

/** Weather never enters the combat state. Locations are in the 384 pixel stage plane. */
function livingLayer(
  s: Surface,
  id: number,
  layer: number,
  t: number,
  off: number,
  phase: number,
  safe: boolean,
) {
  const glow = stage(id).color
  if (layer === 0) {
    if ([5, 7, 8, 9, 12, 13, 17, 20, 22, 24].includes(id)) {
      for (let j = 0; j < 21; j++) {
        const x = ((j * 61 + Math.floor(t / ((j % 4) + 5))) % 389) - off
        const y = 115 + ((j * 7) % 23)
        s.rect(x, y, 2 + ((j * 21 + Math.floor(t / 9)) % 8), 1, j % 5 ? '#785469' : glow)
      }
    }
    if (id === 15) {
      for (let j = 0; j < 4; j++) {
        const x = ((72 * j + Math.floor(t / 10)) % 480) - off - 52
        s.rect(x, 67 + 9 * j, 31 + 13 * j, 1, '#96c9c2')
        s.rect(x + 13, 69 + 9 * j, 12 + 13 * j, 1, '#b0d8ba')
      }
    }
    if (id === 18) {
      for (let j = 0; j < 4; j++) {
        const x = 26 + j * 97 + ((Math.floor(t / 141) * 37) % 67) - off
        s.pixel(x, 52 + ((j * 47) % 60), glow)
        s.pixel(x + 2, 52 + ((j * 47) % 60), glow)
      }
    }
    if (id === 19) {
      const x = 88 - off
      s.rect(x, 38, 209, 69, '#894348')
      s.ellipse(191 - off, 73, 29, 29, '#b46b4d')
      s.ellipse(191 - off, 73, 22, 22, '#663340', false)
      s.line(x, 73, x + 208, 73, '#663340')
      s.line(191 - off, 39, 191 - off, 105, '#663340')
      const a = (t * Math.PI) / 36
      s.line(191 - off, 73, 191 - off + Math.sin(a) * 29, 73 - Math.cos(a) * 29, '#633043')
      const digits = [
        '111101101101111',
        '010110010010111',
        '111001111100111',
        '111001111001111',
        '101101111001001',
        '111100111001111',
        '111100111101111',
        '111001010010010',
        '111101111101111',
        '111101111001111',
      ]
      const glyph = digits[9 - (Math.floor(t / 72) % 10)]
      for (let j = 0; j < glyph.length; j++)
        if (glyph[j] === '1') s.rect(184 - off + (j % 3) * 5, 61 + Math.floor(j / 3) * 5, 5, 5, '#27132f')
      for (let j = 0; j < 17; j++)
        s.rect(
          x + ((j * 67 + (t >> 2) * 41) % 208),
          38 + ((j * 51 + (t >> 2) * 12) % 60),
          1,
          2 + (j % 7),
          '#64343f',
        )
    }
    if (id === 25) {
      const x = 192 - off,
        y = 76
      const r = 34 + phase * 13 + Math.round(Math.sin(t / 40) * 2)
      s.ellipse(x, y, r, r, '#060419')
      for (let j = 0; j < 3 + phase; j++)
        ring(
          s,
          x,
          y,
          r + j * 6,
          5 + j,
          (t / (68 - j * 5)) * (j % 2 ? 1 : -1),
          j === 0 ? glow : phase > 0 ? '#8b3585' : '#432260',
        )
      if (phase > 0) {
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4 + t * 0.003,
            l = ((t / 4 + i * 33) % 88) + r
          const dx = Math.cos(a),
            dy = Math.sin(a)
          s.line(
            x + dx * l,
            y + dy * l,
            x + dx * (l + 6 * phase),
            y + dy * (l + 6 * phase),
            i % 4 ? '#723673' : glow,
          )
        }
      }
      if (phase > 1) {
        const ey = 76,
          ex = x + Math.sin(t / 36) * 19
        s.ellipse(x, ey, 39, 13, '#9e205e')
        s.ellipse(x, ey, 36, 10, '#ff9370')
        s.ellipse(ex, ey, 8, 10, '#2d052d')
        s.ellipse(ex + 3, ey - 3, 2, 2, '#ffdef8')
      }
    }
    if ([9, 11].includes(id) && !safe && t % 469 < 10) {
      let x = (id === 9 ? 164 : 275) - off
      for (let k = 0; k < 10; k++) {
        const dx = Math.sin(k * 7.71 + Math.floor(t / 469)) * 12
        s.line(x, k * 8, x + dx, k * 8 + 8, '#eefcff')
        if (k === 3 || k === 6) s.line(x, k * 8, x - 14 - dx, k * 8 + 12, '#c8bdfb')
        x += dx
      }
    }
    if ([0, 2, 3, 6, 8, 14, 15, 17, 24].includes(id)) {
      for (let j = 0; j < 3; j++) {
        const x = ((t / 3 + 27 * j) % 504) - 64 - off,
          y = 44 + Math.sin(t / 61 + j) * 4 + j * 4
        const dy = 1 + Math.round(2 * Math.sin(t / 6 + j))
        s.line(x - 2, y - dy, x, y, '#241c36')
        s.line(x, y, x + 3, y - dy, '#241c36')
      }
    }
  }
  if (layer !== 1) return
  switch (id) {
    case 0:
    case 2:
    case 3:
    case 10:
    case 14:
    case 17:
    case 20:
    case 24: {
      for (const [j, x] of [110, 157, 230, 294].entries()) {
        const y = 130 + Math.round(3 * Math.sin(t / 14 + j * 17))
        s.ellipse(x - off, y - 6, 2, 3, '#211630')
        s.ellipse(x - off, y + 5, 4, 8, '#211630')
        s.line(x - off - 2, y - 7, x - off - 2, y - 6, '#77455c')
        s.line(x - off, y, x + 5 - off, y - 4 + Math.round(4 * Math.sin(t / 10 + j)), '#211630')
      }
      break
    }
    case 4:
      for (const x of [156, 230]) {
        const h = Math.round(Math.sin(t / 6 + x))
        s.ellipse(x - off, 107 - h, 1, 3 + h, '#ffe1a2')
        s.pixel(x + h - off, 103 - h, '#ffaf50')
      }
      break
    case 5:
      for (const x of [59, 90, 288, 319]) if ((t + x) % 124 < 14) star(s, x - 4 - off, 72 + (x % 9), 2, glow)
      break
    case 16:
      for (const x of [78, 203, 313]) {
        for (let j = 0; j < 5; j++) {
          const h = (t / 4 + j * 3) % 12
          s.pixel(x - off + Math.sin(h * 0.61), 110 - h, '#d79e88')
        }
      }
      break
    case 18: {
      const focus = 192 - off + Math.sin(t / 31) * 7
      s.ellipse(192 - off, 64, 11, 6, glow)
      s.ellipse(focus, 64, 4, 5, '#0f1828')
      s.pixel(focus - 1, 63, '#f0f4e3')
      break
    }
    case 22:
      for (const x of [115, 201, 238]) flame(s, x - off, 133, t + x)
      break
    case 23:
      for (const x of [119, 265]) flame(s, x - off, 95, t + x)
      break
  }
  if (id === 20) {
    for (const x of [75, 308])
      for (let k = 0; k < 10; k++) {
        const a = t * 0.012 + (k * Math.PI) / 5
        s.line(
          x - off + Math.cos(a) * 9,
          100 + Math.sin(a) * 9,
          x - off + Math.cos(a) * 34,
          100 + Math.sin(a) * 34,
          '#814147',
        )
      }
  }
}

export function background(
  s: Surface,
  assets: Bank,
  id: number,
  t: number,
  cam: number,
  shake = 0,
  safe = false,
  phase = 0,
) {
  const st = stage(id)
  s.clear('#0e0824')
  for (let j = 0; j < 3; j++) {
    const img = assets.get('stages/' + id + '-' + j)
    const off = Math.round(32 + (cam - 32) * [0.18, 0.52, 1][j]) - shake
    if (img) plane(s, img, off)
    livingLayer(s, id, j, t, off, phase, safe)
    if (id === 1 && j === 1) {
      const sway = Math.round(3 * Math.sin(t / 19))
      s.poly(
        [180 - off, 87, 188 - off + sway, 66, 191 - off + sway, 65, 196 - off + sway, 70, 200 - off, 87],
        '#613143',
      )
      s.ellipse(192 - off + sway, 63, 4, 5, '#613143')
      s.line(191 - off, 73, 203 - off + sway, 66, '#613143')
      flame(s, 283 - off, 109, t)
    }
    if (id === 0 && j === 2) for (const x of [79, 304]) flame(s, x - off, 91, t + x)
    if (id === 10 && j === 1) {
      for (const [x, y, r] of [
        [300, 96, 26],
        [73, 109, 19],
      ]) {
        for (let k = 0; k < 6; k++) {
          const a = t * 0.008 * (r === 26 ? 1 : -1) + (k * Math.PI) / 3
          s.line(
            x - off + Math.cos(a) * 7,
            y + Math.sin(a) * 7,
            x - off + Math.cos(a) * r,
            y + Math.sin(a) * r,
            '#4c3449',
          )
        }
      }
      for (const [x, y] of [
        [96, 49],
        [187, 63],
        [268, 51],
        [291, 38],
      ]) {
        for (let k = 0; k < 4; k++) {
          const h = (t / 6 + 9 * k) % 37
          s.ellipse(x - off + h / 2, y - 3 - h, 3 + h * 0.12, 4, '#4c3549')
        }
      }
    }
    if (id === 11 && j === 0) {
      for (let k = 0; k < 18; k++)
        s.rect(
          136 - off + ((t / 5 + k * 41) % 108),
          108 + ((k * 3) % 14),
          2 + (k % 6),
          1,
          k % 2 ? '#4e6894' : '#97a4dd',
        )
    }
  }
  const weather = st.weather
  if (weather === 'storm' && !safe && t % 469 < 5) s.veil('#bcd7ff', 50)
  if (phase) s.veil(phase === 1 ? '#601d8e' : '#b82257', phase === 1 ? 46 : 63)
  for (let j = 0; j < 32; j++) {
    const x = (j * 83 + 13) % 342,
      y = (j * 119 + 57) % 149
    if (weather === 'rain' || weather === 'storm') {
      const a = (x + 342 - ((t * 2) % 342)) % 342,
        b = (y + t * 4) % 155
      s.line(a, b, a - 1, b + 4, '#556591')
    } else if (weather === 'snow' || weather === 'leaf') {
      s.rect(
        (x + t * 0.4 + Math.sin(t / 50 + j) * 6) % 342,
        (y + t * ((j % 3) + 1) * 0.24) % 156,
        weather === 'snow' ? 1 : 2,
        1,
        j % 2 ? st.color : '#8c7aa7',
      )
    } else if (weather === 'stars') {
      if ((j * 13 + t) % 130 < 10) star(s, x, y, 1, st.color)
    } else if (j < 20) {
      const h = (y + t * ((j % 3) + 1) * 0.21) % 111
      s.pixel(x - 7 + Math.cos(t / 49 + j) * 8, 145 - h, j % 4 ? st.color : '#ffe6a6')
    }
  }
}
