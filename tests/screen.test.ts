import { expect, it, vi } from 'vitest'
import type { Page } from 'playwright-core'
import { runInNewContext } from 'node:vm'
import { screen } from './screen'

// Playwright serializes the callback. Its only local data is the argument
// supplied by the Node runner, never a variable in the outer scope.
it('passes the requested screen from the runner into the browser context', async () => {
  const waitForFunction = vi.fn(async (callback: (arg: string) => boolean, arg: string) => {
    const run = (current?: string) =>
      runInNewContext('(' + callback.toString() + ')(value)', {
        window: current ? { __philo: () => ({ screen: current }) } : {},
        value: arg,
      })
    expect(run()).toBe(false)
    expect(run('title')).toBe(false)
    expect(run('fight')).toBe(true)
  })
  await screen({ waitForFunction } as unknown as Page, 'fight')
  expect(waitForFunction).toHaveBeenCalledWith(expect.any(Function), 'fight')
})
