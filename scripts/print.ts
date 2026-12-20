import sharp from 'sharp'
import { type Texture, texture } from '../src/art/pixels'
export async function png(frame: Texture, path: string, scale = 1) {
  const { data, w, h } = frame
  const out = sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), {
    raw: { width: w, height: h, channels: 4 },
  })
  if (scale !== 1) out.resize(w * scale, h * scale, { kernel: 'nearest' })
  await out.png({ compressionLevel: 9 }).toFile(path)
}
export async function readPng(path: string) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return texture(info.width, info.height, data)
}
