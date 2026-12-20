import encoded from '../assets/regions.json'
import { frames } from './atlas'

const decoded: Uint8Array[] = []
/** Decode only when a fighter first appears. The draw path uses the bytes
 * directly, without allocating a rectangle or touching unused sheets. */
export function coordinates(id: number) {
  const cached = decoded[id]
  if (cached) return cached
  const data = atob(encoded[id])
  if (data.length !== frames * 8) throw Error('Atlas mismatch for fighter ' + id)
  return (decoded[id] = Uint8Array.from(data, (c) => c.charCodeAt(0)))
}
