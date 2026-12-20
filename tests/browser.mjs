import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PF_BROWSER || undefined,
  timeout: 20000,
})
try {
  for (const backend of ['2d', 'webgl']) {
    const errors = []
    const tab = await browser.newPage({ viewport: { width: 960, height: 540 }, locale: 'es-ES' })
    tab.setDefaultTimeout(16000)
    tab.on('pageerror', (e) => errors.push(e.message))
    tab.on('response', (r) => {
      if (!r.ok()) errors.push(String(r.status()) + ' ' + r.url())
    })
    const root = new URL(process.env.PF_URL || pathToFileURL(resolve('release/PHILOSOFIGHTER.html')).href)
    if (process.env.PF_URL && !root.pathname.endsWith('/') && !root.pathname.endsWith('.html'))
      root.pathname += '/'
    root.searchParams.set('qa', '1')
    root.searchParams.set('canvas', backend)
    if (process.env.GITHUB_SHA) root.searchParams.set('pf', process.env.GITHUB_SHA)
    await tab.goto(root.href)
    const screen = (n) => tab.waitForFunction((name) => window.__philo?.().screen === name, name)
    const state = () => tab.evaluate(() => window.__philo())
    const tap = async (key) => {
      await tab.keyboard.press(key)
      await tab.waitForTimeout(65)
    }
    await screen('title')
    await tab.waitForTimeout(240)
    await tab.screenshot({ path: 'artifacts/browser-title-' + backend + '.png' })
    await tap('KeyM')
    await tab.waitForFunction(() => window.__philo().listening && window.__philo().overture > 0.12)
    assert.equal((await state()).screen, 'title')
    await tab.screenshot({ path: 'artifacts/browser-overture-' + backend + '.png' })
    await tap('Enter')
    await screen('menu')
    await tap('Enter')
    await screen('difficulty')
    await tap('ArrowUp')
    await tap('ArrowDown')
    await tap('Enter')
    await screen('select')
    await tap('Enter')
    await tap('Enter')
    await screen('stage')
    await tap('Enter')
    await screen('versus')
    await tap('F2')
    await screen('moves')
    await tap('KeyC')
    await tab.waitForFunction(() => window.__philo().studying && window.__philo().playhead > 12)
    await tap('Enter')
    const head = (await state()).playhead
    await tap('ArrowUp')
    assert.equal((await state()).playhead, head + 1)
    await tap('ArrowDown')
    assert.equal((await state()).playhead, head)
    await tap('ArrowLeft')
    assert.equal((await state()).study, 5)
    await tap('Escape')
    await tap('Escape')
    await screen('versus')
    await tap('Enter')
    await screen('fight')
    await tab.waitForFunction(() => window.__philo().phase === 'fight')
    const startFrame = (await state()).frame
    await tab.keyboard.down('KeyD')
    await tab.waitForFunction((f) => window.__philo().frame >= f + 42, startFrame)
    await tab.keyboard.up('KeyD')
    for (let i = 0; i < 5; i++) {
      await tap('KeyL')
      await tab.waitForTimeout(230)
    }
    await tab.screenshot({ path: 'artifacts/browser-fight-' + backend + '.png' })
    const r = await state()
    assert.ok(r.hp[0] < 1015 || r.hp[1] < 940, 'No impact')
    await tap('Escape')
    await screen('pause')
    const frame = (await state()).frame
    await tab.waitForTimeout(280)
    assert.equal((await state()).frame, frame)
    await tap('Escape')
    await screen('fight')
    await tab.waitForFunction((t) => window.__philo().frame > t + 3, frame)
    console.log('Browser', backend, await state())
    assert.deepEqual(errors, [])
    await tab.close()
  }
} finally {
  await browser.close()
}
