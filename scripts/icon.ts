import { Surface } from '../src/art/pixels'
import { png } from './print'
// Eclipse over an open book.
const icon = new Surface(32, 32)
icon.ellipse(16, 16, 15, 15, '#0c061f')
icon.ellipse(16, 16, 14, 14, '#b13649', false)
icon.ellipse(15, 13, 9, 9, '#ff982d')
icon.ellipse(15, 12, 8, 8, '#ffea9e')
icon.ellipse(17, 14, 8, 8, '#190e2b')
for (const d of [-1, 1]) {
  const x = 16 + d * 10
  icon.poly([16, 19, x, 15, x, 23, 16, 27], '#d34250')
  icon.poly([16, 18, x, 14, x, 21, 16, 25], '#ffdf89')
  icon.line(16 + d, 21, x - d, 18, '#b84e36')
  icon.line(16 + d, 23, x - d, 20, '#b84e36')
}
icon.line(16, 18, 16, 26, '#651f42')
await png(icon, 'public/art/icon.png')
