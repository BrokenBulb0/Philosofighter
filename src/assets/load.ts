declare global {
  interface Window {
    PHILO_FILES?: Record<string, string>
  }
}
export const pathFor = (name: string) => window.PHILO_FILES?.[name] || './' + name
export async function imageFor(path: string) {
  const img = new Image()
  img.src = pathFor(path)
  await img.decode()
  const el = document.createElement('canvas')
  el.width = img.naturalWidth
  el.height = img.naturalHeight
  const c = el.getContext('2d', { willReadFrequently: true })!
  c.imageSmoothingEnabled = false
  c.drawImage(img, 0, 0)
  const pixels = c.getImageData(0, 0, el.width, el.height)
  const result = {
    w: el.width,
    h: el.height,
    data: new Uint32Array(pixels.data.buffer, pixels.data.byteOffset, el.width * el.height),
  }
  el.width = el.height = 0
  return result
}
