import type { Page } from 'playwright-core'
import type { Screen } from '../src/ui/model'

// Only present on the explicit ?qa route used by the smoke tests.
export type Inspection = {
  screen: Screen
  listening: boolean
  overture: number
  playhead: number
  study: number
  studying: boolean
  phase: string
  mode: string
  frame: number
  hp: [number, number]
  room: string
  online: string
  confirmed: number
  side: 0 | 1
  keys: [number, number]
  pos: [[number, number], [number, number]]
  cursor: number
  fps: number
  hash: number
}
declare global {
  interface Window {
    __philo(): Inspection
  }
}

export async function screen(page: Page, expected: Screen) {
  await page.waitForFunction((target) => window.__philo?.().screen === target, expected)
}

export const inspect = (page: Page) => page.evaluate(() => window.__philo())

export function checkPage(page: Page, errors: string[]) {
  page.setDefaultTimeout(25000)
  page.on('pageerror', (error) => {
    errors.push(error.message)
    console.error('Uncaught in game', error.message)
  })
  page.on('response', (response) => {
    if (!response.ok() && response.status() >= 400)
      errors.push(response.status() + ' ' + response.url().slice(0, 240))
  })
}
