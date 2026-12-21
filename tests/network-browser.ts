import { screen as wait, checkPage, inspect as view } from './screen'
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
  checkPage(page, errors)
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
  await p.waitForFunction(() => window.__philo().online === 'waiting')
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
  await p.waitForFunction(() => window.__philo().phase === 'fight')
  await p.keyboard.down('KeyD')
  await p.waitForFunction(() => {
    const { pos } = window.__philo()
    return Math.abs(pos[1][0] - pos[0][0]) <= 35 * 16
  })
  await p.keyboard.up('KeyD')
  for (let i = 0; i < 4; i++) {
    await tap(p, 'KeyL')
    await p.waitForTimeout(515)
  }
  await q.waitForFunction(() => window.__philo().hp[1] < 986)
  assert.ok((await view(p)).confirmed > 120)
  await p.screenshot({ path: 'artifacts/web-online-host.png' })
  await q.screenshot({ path: 'artifacts/web-online-guest.png' })
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await q.waitForFunction(() => window.__philo().online === 'interrupted')
  await p.evaluate(() => window.dispatchEvent(new Event('focus')))
  await Promise.all([wait(q, 'fight'), wait(p, 'fight')])
  const n = (await view(p)).confirmed
  await q.waitForFunction((frame) => window.__philo().confirmed > frame + 10, n)
  await tap(q, 'Escape')
  await wait(q, 'onlineExit')
  await tap(q, 'ArrowDown')
  await tap(q)
  await p.waitForFunction(() => window.__philo().online === 'error')
  assert.deepEqual(errors, [])
  console.log('HTTP / two Chromium clients / invitation / confirmed inputs / focus recovery OK')
} finally {
  for (const b of browsers) await b.close()
  service.close()
}
