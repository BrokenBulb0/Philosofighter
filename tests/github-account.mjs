import assert from 'node:assert/strict'
import { withAccount, workflowDenied } from '../scripts/github-account.mjs'

const owner = { login: 'BrokenBulb0', id: 600 }
const second = { login: 'another-profile', id: 801 }
const offline = () => {
  throw Error('error connecting to api.github.com')
}
const expired = () => {
  throw Error('Bad credentials (HTTP 401)')
}
function fixture(account, overrides = {}) {
  const log = []
  const data = {
    allowLogin: true,
    envOverride: false,
    info() {},
    api(path) {
      assert.equal(path, 'user')
      if (typeof account === 'function') return account()
      return account
    },
    switchTo(user) {
      log.push('select ' + user)
      account = user === owner.login ? owner : second
    },
    login() {
      log.push('login')
      account = owner
    },
    refresh() {
      log.push('refresh')
    },
    ...overrides,
  }
  const use = (
    work = () => {
      log.push('publish')
    },
  ) => withAccount(data, work)
  return { use, log }
}
{
  const { use, log } = fixture(owner)
  await use(({ user, guard, repair }) => {
    assert.equal(user.login, owner.login)
    guard()
    repair()
  })
  assert.deepEqual(log, ['refresh'])
}
for (const allowLogin of [true, false]) {
  const { use, log } = fixture(offline, { allowLogin })
  await assert.rejects(() => use(), /connecting/)
  assert.deepEqual(log, [])
}
{
  const { use, log } = fixture(expired, {
    switchTo() {
      throw Error('no accounts configured for github.com')
    },
  })
  await use()
  assert.deepEqual(log, ['login', 'publish'])
}
{
  const { use, log } = fixture(second)
  await use()
  assert.deepEqual(log, ['select BrokenBulb0', 'publish', 'select another-profile'])
}
{
  const { use, log } = fixture(second)
  await assert.rejects(
    () =>
      use(async () => {
        throw Error('remote failure')
      }),
    /remote failure/,
  )
  assert.deepEqual(log, ['select BrokenBulb0', 'select another-profile'])
}
for (const option of [{ allowLogin: false }, { envOverride: true }]) {
  const { use, log } = fixture(second, option)
  await assert.rejects(() => use(), /se requiere BrokenBulb0/)
  assert.deepEqual(log, [])
  const missing = fixture(expired, option)
  await assert.rejects(() => missing.use(), /401/)
  assert.deepEqual(missing.log, [])
}
{
  const { use, log } = fixture(second, { switchTo() {}, login() {} })
  await assert.rejects(() => use(), /se requiere BrokenBulb0/)
  assert.deepEqual(log, [])
}
{
  let i = 0
  const { use, log } = fixture(() => (++i === 1 ? owner : second))
  await assert.rejects(() => use(({ guard }) => guard()), /se requiere BrokenBulb0/)
  assert.deepEqual(log, [])
}
assert.ok(
  workflowDenied(
    Error(
      "refusing to allow an OAuth App to create or update workflow .github/workflows/pages.yml without 'workflow' scope",
    ),
  ),
)
assert.ok(!workflowDenied(Error('Could not resolve host: github.com')))
assert.ok(!workflowDenied(Error('non-fast-forward')))
console.log(
  'Account fixtures OK · DNS, expired session, account restoration, changed identity, non-interactive credentials and scope errors',
)
