import { M } from '../core/moves'
import { B, strikes } from '../core/buttons'
import type { Pair } from './roster'

export const comboNames: Pair[] = [
  ['Free', 'Libre'],
  ['Hands', 'Puños'],
  ['Feet', 'Patadas'],
  ['School art', 'Arte propio'],
  ['Super finish', 'Cierre súper'],
]
const arts = [
  M.S3,
  M.S2,
  M.S2,
  M.S1,
  M.S2,
  M.S1,
  M.S3,
  M.S1,
  M.S1,
  M.S1,
  M.S4,
  M.S4,
  M.S4,
  M.S4,
  M.S2,
  M.S3,
  M.S3,
  M.S1,
  M.S3,
  M.S4,
  M.S2,
  M.S2,
  M.S2,
  M.S1,
  M.S2,
  M.S1,
]
// Projectile speed limits how much pushback can precede the art.
export function sequence(id: number, drill: number): M[] {
  switch (drill) {
    case 1:
      return [M.LP, M.MP, M.HP]
    case 2:
      return [M.LK, M.MK, M.HK]
    case 3: {
      const end = arts[id]
      if ([1, 18, 25].includes(id)) return [M.LP, M.HP, end]
      if (id === 7) return [M.LP, M.MP, end]
      return [M.LP, M.MP, M.HP, end]
    }
    case 4:
      return [M.LP, M.MP, M.HP, M.Super]
    default:
      return []
  }
}
export function comboKeys(id: M) {
  if (id <= M.HK) return strikes[id]
  if (id === M.Super) return B.Super
  return B.Art | [0, B.Right, B.Left, B.Down][id - M.S1]
}
export const notation = (id: M) =>
  id <= M.HK ? M[id] : id === M.Super ? 'SP' : ['ART', '→ ART', '← ART', '↓ ART'][id - M.S1]
