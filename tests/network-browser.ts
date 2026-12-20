import { chromium, type Browser, type Page } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { createArena } from '../server/http'
import { mainItems } from '../src/ui/model'
import { inviteUrl } from '../src/ui/network'

mkdirSync('artifacts', { recursive: true })
const service = createArena()
const browsers: Browser[] = []
const errors: string[] = []
type Debug = {
  screen: string
  room: string
  online: string
  confirmed: number
  side: number
  mode: string
  phase: string
  hp: number[]
}
const wait = async (page: Page, screen: string) => {
  await page.waitForFunction((s) => (window as any).__philo?.().screen === s, screen)
}
const view = (page: Page): Promise<Debug> => page.evaluate(() => (window as any).__philo())
const tap = async (page: Page, key = 'Enter') => {
  await page.keyboard.press(key)
  await page.waitForTimeout(60)
}
async function open(url: string) {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PF_BROWSER || undefined,
    timeout: 25000,
  })
  browsers.push(browser)
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, locale: 'es-ES' })
  page.setDefaultTimeout(25000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (!r.ok()) errors.push(String(r.status()) + ' ' + r.url())
  })
  await page.goto(url)
  await wait(page, 'title')
  return page
}
try {
  service.server.listen(0, '127.0.0.1')
  await once(service.server, 'listening')
  const info = service.server.address()
  assert.ok(info && typeof info === 'object')
  const host = '127.0.0.1:' + info.port
  const origin = 'http://' + host + '/'
  const address = 'ws://' + host + '/arena'
  const p = await open(origin + '?qa&canvas=2d')
  await p.evaluate((value) => localStorage.setItem('agora.relay', value), address)
  await p.reload()
  await wait(p, 'title')
  await tap(p)
  await wait(p, 'menu')
  for (let i = 0; i < mainItems.indexOf('online'); i++) await tap(p, 'ArrowDown')
  await tap(p)
  await wait(p, 'network')
  await tap(p)
  await wait(p, 'select')
  await tap(p)
  await p.waitForFunction(() => (window as any).__philo().online === 'waiting')
  const code = (await view(p)).room
  const invite = new URL(inviteUrl(origin, code, address))
  invite.search = '?qa&canvas=2d'
  const q = await open(invite.href)
  await tap(q)
  await wait(q, 'network')
  await tap(q)
  await wait(q, 'select')
  await tap(q, 'ArrowRight')
  await tap(q)
  await Promise.all([wait(q, 'fight'), wait(p, 'fight')])
  assert.equal((await view(q)).side, 1)
  await p.waitForFunction(() => (window as any).__philo().phase === 'fight')
  await p.keyboard.down('KeyD')
  await p.waitForFunction(() => {
    const { pos } = (window as any).__philo()
    return Math.abs(pos[1][0] - pos[0][0]) <= 35 * 16
  })
  await p.keyboard.up('KeyD')
  for (let i = 0; i < 4; i++) {
    await tap(p, 'KeyL')
    await p.waitForTimeout(515)
  }
  await q.waitForFunction(() => (window as any).__philo().hp[1] < 986)
  assert.ok((await view(p)).confirmed > 120)
  await p.screenshot({ path: 'artifacts/web-online-host.png' })
  await q.screenshot({ path: 'artifacts/web-online-guest.png' })
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await q.waitForFunction(() => (window as any).__philo().online === 'interrupted')
  await p.evaluate(() => window.dispatchEvent(new Event('focus')))
  await Promise.all([wait(q, 'fight'), wait(p, 'fight')])
  const n = (await view(p)).confirmed
  await q.waitForFunction((frame) => (window as any).__philo().confirmed > frame + 10, n)
  await tap(q, 'Escape')
  await wait(q, 'onlineExit')
  await tap(q, 'ArrowDown')
  await tap(q)
  await p.waitForFunction(() => (window as any).__philo().online === 'error')
  assert.deepEqual(errors, [])
  console.log('HTTP / two Chromium clients / invitation / confirmed inputs / focus recovery OK')
} finally {
  for (const b of browsers) await b.close()
  service.close()
}
