import type { Build } from './choreo'
// Original fictional students of each school. Colors, silhouette, carriage and
// garment proportions live here. No historical portraits enter this pipeline.
export type Cut =
  | 'drape'
  | 'rags'
  | 'doublet'
  | 'apron'
  | 'silk'
  | 'gown'
  | 'tailcoat'
  | 'hike'
  | 'tunic'
  | 'jacket'
  | 'void'
export interface Costume extends Build {
  fabric: string
  accent: string
  skin: string
  hair: string
  cut: Cut
  length: number
  sleeve: 'bare' | 'short' | 'rolled' | 'long' | 'wide'
  hem: number
  waist: number
}
export const fabrics = {
  blue: '141736 293876 426bd1 9cd5ff',
  ice: '182345 33538b 7ba5e7 c8ecff',
  red: '381331 852047 dc3741 ff8b54',
  rust: '36192a 83402d cb743c ffae63',
  sun: '502037 a24923 ed9331 ffe696',
  leaf: '143039 246551 6ea442 d8e77f',
  jade: '0f223a 09505d 209383 7ceacc',
  bone: '3e2945 8d6171 d4ada2 ffeec4',
  ash: '18172e 363453 686882 b8b9cb',
  pink: '410f3f 932768 de5880 ffad98',
  violet: '231438 4a2264 8a52ad dfa4e7',
  teal: '111d39 1c4267 387d9c 86e2e1',
  indigo: '15132c 322561 6752a8 a6a8fa',
  white: '36254b 736894 c7c2de fffbdc',
  fire: '481729 a22735 f65524 ffb653',
  wine: '301131 672343 a8465e fb916a',
  bronze: '341329 763726 ae5d3b ec975e',
  olive: '48172b 8f3e2d d27543 ffbf7b',
  warm: '572037 af4b32 e78855 ffd291',
  rose: '61213c b65443 f3966f ffe1b4',
  deep: '300f29 652436 9f4c38 de8458',
  umber: '3c1429 783135 bd5739 f2975e',
  ebony: '120d25 291831 543244 995346',
  coffee: '201027 491d2a 823a37 d37443',
  raven: '0e0b22 231731 403051 685287',
  chestnut: '301125 681f2a a33b25 f27a34',
  flax: '4b1d30 98432d e88834 ffda80',
  snow: '372543 725471 b6a5ae ffeed0',
  pearl: '211733 523e61 a48caa ffe0be',
  midnight: '0d071c 140d27 231642 422961',
}
type Swatch = keyof typeof fabrics
export const costumes: Record<number, Costume> = {}
function dress(
  id: number,
  look: [Cut, Costume['sleeve'], number, number, number],
  colors: [Swatch, Swatch, Swatch, Swatch],
  body: [number, number, number, number, number, number, number, number, number, number],
) {
  const [cut, sleeve, length, hem, waist] = look
  const [h, lean, stance, bulk, x, y, u, v, lift, gait] = body
  const [fabric, accent, skin, hair] = colors.map((n) => fabrics[n])
  costumes[id] = {
    h,
    lean,
    stance,
    bulk,
    guard: [x, y],
    off: [u, v],
    lift,
    gait,
    fabric,
    accent,
    skin,
    hair,
    cut,
    length,
    hem,
    waist,
    sleeve,
  }
}
// Numbered for stable replays. Hem & waist are half-widths in native pixels.
dress(
  0,
  ['drape', 'bare', 12, 14, 7],
  ['white', 'sun', 'olive', 'ebony'],
  [54, 3, 14, 9, 22, 37, 1, 31, 0, 0.96],
)
dress(
  1,
  ['drape', 'short', 23, 14, 6],
  ['indigo', 'jade', 'umber', 'raven'],
  [57, 0, 9, 7, 22, 39, -7, 26, 2, 0.73],
)
dress(
  2,
  ['drape', 'short', 16, 15, 7],
  ['red', 'bone', 'warm', 'flax'],
  [56, 2, 13, 9, 20, 42, -3, 34, 0, 1.04],
)
dress(
  3,
  ['rags', 'bare', 11, 16, 7],
  ['rust', 'leaf', 'bronze', 'coffee'],
  [49, 9, 15, 8, 19, 24, -11, 22, 0, 1.34],
)
dress(
  4,
  ['doublet', 'long', 8, 11, 6],
  ['indigo', 'white', 'rose', 'chestnut'],
  [56, -1, 13, 8, 26, 34, -7, 45, 0, 1.03],
)
dress(
  5,
  ['apron', 'rolled', 15, 13, 7],
  ['teal', 'jade', 'olive', 'ebony'],
  [55, 0, 10, 8, 20, 32, -12, 36, 0, 0.83],
)
dress(
  6,
  ['silk', 'long', 16, 15, 10],
  ['wine', 'sun', 'deep', 'pearl'],
  [54, -3, 14, 10, 21, 45, -9, 27, 0, 1.12],
)
dress(7, ['silk', 'long', 22, 17, 7], ['ice', 'wine', 'rose', 'snow'], [57, 0, 9, 8, 14, 48, -3, 36, 0, 0.82])
dress(
  8,
  ['hike', 'rolled', 5, 11, 7],
  ['leaf', 'rust', 'warm', 'coffee'],
  [54, 5, 16, 8, 25, 38, -7, 29, 0, 1.28],
)
dress(
  9,
  ['tailcoat', 'long', 11, 14, 7],
  ['indigo', 'red', 'warm', 'ebony'],
  [56, 2, 13, 8, 23, 33, -10, 40, 0, 1.03],
)
dress(
  10,
  ['apron', 'rolled', 13, 15, 10],
  ['ash', 'red', 'bronze', 'raven'],
  [59, 4, 16, 12, 25, 35, -4, 28, 0, 0.94],
)
dress(
  11,
  ['tailcoat', 'long', 6, 12, 6],
  ['violet', 'red', 'rose', 'raven'],
  [52, 7, 18, 8, 22, 29, -7, 34, 0, 1.21],
)
dress(
  12,
  ['gown', 'long', 22, 18, 7],
  ['ash', 'violet', 'rose', 'flax'],
  [55, -4, 13, 9, 20, 35, -12, 22, 0, 0.87],
)
dress(
  13,
  ['tailcoat', 'long', 8, 10, 6],
  ['blue', 'bone', 'deep', 'ebony'],
  [58, 3, 12, 7, 18, 44, -7, 36, 0, 1.22],
)
dress(14, ['tunic', 'wide', 21, 15, 7], ['jade', 'red', 'warm', 'ebony'], [56, 0, 12, 8, 25, 43, 1, 28, 0, 0.9])
dress(
  15,
  ['tunic', 'wide', 23, 13, 6],
  ['teal', 'ice', 'olive', 'pearl'],
  [50, -2, 9, 7, 17, 27, -14, 31, 4, 0.66],
)
dress(
  16,
  ['jacket', 'long', 4, 10, 7],
  ['ash', 'jade', 'olive', 'ebony'],
  [56, 4, 12, 8, 21, 36, 3, 39, 0, 1.01],
)
dress(
  17,
  ['jacket', 'rolled', 3, 8, 6],
  ['red', 'sun', 'deep', 'raven'],
  [52, 5, 17, 7, 24, 36, -6, 40, 0, 1.37],
)
dress(
  18,
  ['gown', 'long', 16, 12, 6],
  ['teal', 'ice', 'umber', 'coffee'],
  [56, 0, 10, 7, 19, 43, -16, 35, 0, 0.76],
)
dress(
  19,
  ['jacket', 'rolled', 4, 13, 8],
  ['wine', 'sun', 'warm', 'chestnut'],
  [51, 7, 14, 10, 16, 40, -8, 32, 0, 1.09],
)
dress(
  20,
  ['jacket', 'rolled', 3, 12, 9],
  ['teal', 'fire', 'olive', 'snow'],
  [55, 6, 15, 11, 23, 40, -9, 26, 0, 1.05],
)
dress(
  21,
  ['drape', 'bare', 20, 13, 6],
  ['indigo', 'sun', 'bronze', 'coffee'],
  [53, 1, 9, 7, 23, 39, -13, 33, 2, 0.72],
)
dress(
  22,
  ['drape', 'bare', 9, 12, 7],
  ['rust', 'fire', 'olive', 'chestnut'],
  [54, 6, 16, 9, 22, 31, -8, 41, 0, 1.26],
)
dress(
  23,
  ['drape', 'short', 16, 16, 11],
  ['violet', 'bone', 'deep', 'snow'],
  [60, -1, 17, 12, 19, 46, -3, 40, 0, 0.72],
)
dress(
  24,
  ['doublet', 'long', 11, 13, 7],
  ['wine', 'red', 'rose', 'ebony'],
  [54, 4, 14, 8, 23, 40, -5, 25, 0, 1.14],
)
dress(
  25,
  ['void', 'wide', 24, 14, 6],
  ['midnight', 'violet', 'midnight', 'midnight'],
  [52, 2, 12, 10, 28, 42, -20, 40, 7, 0.79],
)
