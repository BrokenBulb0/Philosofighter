import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { setTimeout as pause } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const paths = [
  'art/portraits.png',
  'art/spirits/0.png',
  'audio/music/menu.wav',
  'audio/dragon/debate.wav',
  'net/peerjs.min.js',
]
const assets = JSON.parse(readFileSync(new URL('../ASSET_MANIFEST.json', import.meta.url), 'utf8')).files
const expected = new Map(assets.map((a) => [a.file.slice('public/'.length), a.sha256]))

/** Check the deployment the Pages API actually returned. An old, successful
 * run or a custom 404 returning HTTP 200 must never count as this release. */
export async function checkRevision(site, sha, request = fetch) {
  const base = new URL(site)
  base.pathname = base.pathname.replace(/\/?$/, '/')
  if (base.protocol !== 'https:' || base.username || base.password)
    throw Error('Se necesita una URL HTTPS de Pages')
  if (!/^[a-f0-9]{40}$/.test(sha)) throw Error('Falta la revisión de GitHub')
  async function get(path) {
    const url = new URL(path, base)
    url.searchParams.set('pf', sha)
    const res = await request(url, { cache: 'no-store', signal: AbortSignal.timeout(16000) })
    if (!res.ok) throw Error((path || 'index.html') + ' HTTP ' + res.status)
    return res
  }
  const revision = await (await get('release.json')).json()
  if (revision.sha !== sha) throw Error('Pages todavía muestra otra revisión')
  const html = await (await get('')).text()
  const js = html.match(/src="(\.\/assets\/index-[a-zA-Z0-9_-]+\.js)"/)?.[1]
  if (!js || !html.includes('PHILOSOFIGHTER') || !html.includes('<canvas')) throw Error('Portada incompleta')
  const script = await get(js)
  if (!/javascript/.test(script.headers.get('content-type') || '') || (await script.text()).length < 10000)
    throw Error('Falta el motor de juego')
  await Promise.all(
    paths.map(async (path) => {
      const response = await get(path)
      const hash = createHash('sha256')
        .update(new Uint8Array(await response.arrayBuffer()))
        .digest('hex')
      if (hash !== expected.get(path)) throw Error('Contenido incorrecto en ' + path)
    }),
  )
}
export async function verifySite(site, sha) {
  let failure
  for (let j = 0; j < 36; j++) {
    try {
      await checkRevision(site, sha)
      return
    } catch (e) {
      failure = e
    }
    if (!j || j % 6 === 5) console.log('Esperando a Pages · ' + failure.message)
    if (j < 35) await pause(5000)
  }
  throw Error('Todavía no se pudo verificar ' + site + ' · ' + failure.message)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , site, sha] = process.argv
  await verifySite(site, sha)
  console.log('Commit, JavaScript, portraits, sprite atlas, Mozart and announcer verified at ' + site)
}
