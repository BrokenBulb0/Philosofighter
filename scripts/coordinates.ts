/** Preserve the editable rectangles in atlas.json. For the browser, store each
 * school separately as 2x uint16 offsets, 2x uint8 sizes and 2x int8 pivots. */
export function packCoordinates(sheets: number[][][]) {
  return sheets.map((regions) => {
    const bytes = Buffer.alloc(regions.length * 8)
    for (const [i, [x, y, w, h, ax, ay]] of regions.entries()) {
      if (![x, y, w, h, ax, ay].every(Number.isInteger) || w < 1 || h < 1)
        throw Error('Invalid atlas rectangle ' + i)
      const at = i * 8
      bytes.writeUInt16LE(x, at)
      bytes.writeUInt16LE(y, at + 2)
      bytes.writeUInt8(w, at + 4)
      bytes.writeUInt8(h, at + 5)
      bytes.writeInt8(ax, at + 6)
      bytes.writeInt8(ay, at + 7)
    }
    return bytes.toString('base64')
  })
}
