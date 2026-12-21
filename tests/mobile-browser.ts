/** Local integration with the production PeerJS file and two actual WebRTC
 * peers. Only the discovery WebSocket and native share sheet are test doubles.
 * The game packets must go through the browsers' own RTCDataChannels. */
import { chromium, type Browser, type Page, type WebSocketRoute } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { screen, inspect, checkPage } from './screen'
import { mainItems } from '../src/ui/model'
import { B } from '../src/core/buttons'
import { readInvite } from '../src/ui/invite'

const site = (process.env.PF_URL || 'https://brokenbulb0.github.io/Philosofighter/').replace(/\/?$/, '/')
const root = resolve('dist')
const errors: string[] = []
const browsers: Browser[] = []
const pages: Page[] = []
const stations = new Map<string, WebSocketRoute>()
const packets = new Set<string>()
mkdirSync('artifacts', { recursive: true })
function discover(ws: WebSocketRoute) {
  const id = new URL(ws.url()).searchParams.get('id')
  if (!id || stations.has(id)) {
    ws.send('{"type":"ID-TAKEN"}')
    return
  }
  stations.set(id, ws)
  ws.onMessage((message) => {
    const data = JSON.parse(String(message))
    packets.add(data.type)
    if (data.type === 'HEARTBEAT') return
    const to = stations.get(data.dst)
    if (!to) {
      ws.send(JSON.stringify({ type: 'EXPIRE', src: data.dst }))
      return
    }
    to.send(JSON.stringify({ ...data, src: id }))
  })
  ws.onClose(() => stations.delete(id))
  ws.send('{"type":"OPEN"}')
}
async function mobile(url: string, portrait: boolean) {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.PF_BROWSER || undefined })
  browsers.push(browser)
  const page = await browser.newPage({
    locale: 'es-ES',
    isMobile: true,
    hasTouch: true,
    viewport: portrait ? { width: 390, height: 780 } : { width: 844, height: 390 },
  })
  pages.push(page)
  checkPage(page, errors)
  await page.routeWebSocket(/^wss:\/\/0\.peerjs\.com(?::443)?\//, discover)
  if (!process.env.PF_URL)
    await page.route('https://**/*', (route) => {
      const url = route.request().url()
      if (!url.startsWith(site)) return route.abort()
      const rel = decodeURIComponent(url.slice(site.length).split('?')[0]) || 'index.html'
      const path = resolve(root, rel)
      if (!path.startsWith(root + sep)) return route.abort()
      return route.fulfill({ path })
    })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async (data: ShareData) => {
        document.documentElement.dataset.sent = data.url
      },
    })
    localStorage.setItem('agora.relay', 'direct')
  })
  const start = new URL(url)
  start.search = '?qa=1&canvas=2d'
  if (process.env.GITHUB_SHA) start.searchParams.set('pf', process.env.GITHUB_SHA)
  await page.goto(start.href)
  await screen(page, 'title')
  await page.locator('#navKeys [data-key=OK]').tap()
  return page
}
const press = (p: Page, key: string) => p.locator('#navKeys button[data-key="' + key + '"]').tap()
async function center(page: Page, group: string, key: string, id: number) {
  const box = await page.locator('#' + group + ' button[data-key="' + key + '"]').boundingBox()
  assert.ok(box && box.width >= 44 && box.height >= 44, 'Hit target is too small: ' + key)
  return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2), id }
}
try {
  const p = await mobile(site, true)
  await screen(p, 'menu')
  for (let i = 0; i < mainItems.indexOf('online'); i++) await press(p, '↓')
  await press(p, 'OK')
  await screen(p, 'network')
  await press(p, 'OK')
  await screen(p, 'select')
  assert.equal(stations.size, 0)
  await press(p, 'OK')
  await p.waitForFunction(() => window.__philo().online === 'waiting')
  await press(p, 'OK')
  await p.waitForFunction(() => !!document.documentElement.dataset.sent)
  const invitation = await p.evaluate(() => document.documentElement.dataset.sent!)
  const sent = readInvite(new URL(invitation))
  assert.ok(sent && sent.server === '' && sent.code === (await inspect(p)).room)
  assert.ok(!invitation.includes('?qa'))
  await p.screenshot({ path: 'artifacts/phone-share.png' })
  const q = await mobile(invitation, false)
  await screen(q, 'network')
  assert.equal(stations.size, 1)
  await q.screenshot({ path: 'artifacts/phone-invited.png' })
  await press(q, 'OK')
  await screen(q, 'select')
  await press(q, '→')
  await press(q, 'OK')
  await Promise.all([screen(p, 'fight'), screen(q, 'fight')])
  await p.waitForFunction(() => window.__philo().phase === 'fight')
  assert.equal((await inspect(q)).side, 1)
  assert.ok(packets.has('OFFER') && packets.has('ANSWER'))
  await p.screenshot({ path: 'artifacts/phone-fight-portrait.png' })
  const session = await p.context().newCDPSession(p)
  const right = await center(p, 'arrows', '→', 0)
  const art = await center(p, 'punches', 'ART', 1)
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [right] })
  await p.waitForFunction(() => window.__philo().keys[0] === 2)
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [right, art] })
  await p.waitForFunction((mask) => window.__philo().keys[0] === mask, B.Right | B.Art)
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await p.waitForFunction(() => window.__philo().keys[0] === 0)
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForFunction(() => document.querySelector('#game')!.getBoundingClientRect().left > 100)
  await p.screenshot({ path: 'artifacts/phone-fight-landscape.png' })
  const before = (await inspect(p)).confirmed
  await q.waitForFunction((n) => window.__philo().confirmed > n + 22, before)
  await q.locator('#middle button[data-key=II]').tap()
  await screen(q, 'onlineExit')
  await press(q, '↓')
  await press(q, 'OK')
  await p.waitForFunction(
    () => window.__philo().online === 'error' || window.__philo().online === 'interrupted',
  )
  assert.deepEqual(errors, [])
  console.log('Two mobile Chromium sessions, WebRTC invitation, multi-touch, rotation, input and exit passed')
} catch (error) {
  for (const page of pages) {
    try {
      console.error('Last screen', await inspect(page))
      await page.screenshot({ path: 'artifacts/phone-failure-' + pages.indexOf(page) + '.png', timeout: 3000 })
    } catch {}
  }
  throw error
} finally {
  for (const browser of browsers) await browser.close()
}
