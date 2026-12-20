import sharp from 'sharp'
const all = await Promise.all(
  [...Array(27).keys()].map(async (id) => ({
    input: await sharp('preview/' + id + '.png')
      .resize(320, 180, { kernel: 'nearest' })
      .png()
      .toBuffer(),
    left: (id % 3) * 324,
    top: Math.floor(id / 3) * 184,
  })),
)
await sharp({ create: { width: 968, height: 1652, channels: 4, background: '#080622' } })
  .composite(all)
  .png()
  .toFile('artifacts/stage-grid.png')
