import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import { saveFailure } from '../scripts/failure.mjs'
import { workflowDenied } from '../scripts/github-account.mjs'
import {
  command,
  prepareSources,
  verifySources,
  permitted,
  publishTree,
  releaseFile,
} from '../scripts/repository.mjs'
const dir = mkdtempSync(join(tmpdir(), 'pf-repo-check-'))
const git = (at, ...a) =>
  command('git', ['-c', 'user.name=CI', '-c', 'user.email=ci@example.invalid', ...a], at, { quiet: true }).text
function initialize(name) {
  const path = join(dir, name)
  mkdirSync(path)
  git(path, 'init', '-q', '--initial-branch=trunk')
  return path
}
try {
  const badRun = { id: 50674693171, conclusion: 'failure' }
  const logfile = saveFailure(
    badRun,
    (name, args) => {
      assert.equal(name, 'gh')
      assert.deepEqual(args, [
        'run',
        'view',
        '50674693171',
        '--repo',
        'BrokenBulb0/Philosofighter',
        '--log-failed',
      ])
      return { text: '\x1b[32mFailed test\x1b[0m' }
    },
    dir,
  )
  assert.equal(readFileSync(logfile, 'utf8').trim(), 'Failed test')
  assert.equal(
    saveFailure(
      badRun,
      () => {
        throw Error('unavailable')
      },
      dir,
    ),
    undefined,
  )
  assert.equal(
    saveFailure(
      { ...badRun, conclusion: 'success' },
      () => {
        throw Error('never')
      },
      dir,
    ),
    undefined,
  )
  const url = join(dir, 'site.git')
  git(dir, 'init', '-q', '--bare', '--initial-branch=trunk', url)
  const previous = initialize('old'),
    fresh = initialize('new')
  writeFileSync(join(previous, 'legacy.txt'), 'Old site')
  git(previous, 'add', '.')
  git(previous, 'commit', '-qm', 'Old')
  git(previous, 'push', url, 'trunk')
  const base = git(previous, 'rev-parse', 'HEAD')
  for (const p of ['src', 'server', 'public/art', '.github/workflows'])
    mkdirSync(join(fresh, p), { recursive: true })
  for (const p of [
    'index.html',
    'src/main.ts',
    'package-lock.json',
    '.github/workflows/pages.yml',
    'public/art/portraits.png',
    'server/index.ts',
  ]) {
    writeFileSync(join(fresh, p), 'Verified file ' + p)
  }
  git(fresh, 'add', '.')
  prepareSources(fresh)
  writeFileSync(join(fresh, '.env'), 'must never be copied')
  assert.ok(
    !permitted('.openai/hosting.json') && !permitted('docs/../private.json') && !permitted('scripts/.env.ts'),
  )
  assert.equal(verifySources(fresh).length, 7)
  const options = { root: fresh, url, branch: 'trunk', author: 'CI', mail: 'ci@example.invalid' }
  const dry = publishTree({ ...options, prepareOnly: true })
  assert.equal(git(url, 'rev-parse', 'HEAD'), base)
  assert.ok(dry.changed)
  const first = publishTree(options)
  assert.equal(git(url, 'rev-parse', 'HEAD^'), base)
  assert.equal(git(url, 'rev-parse', 'HEAD'), first.head)
  const names = git(url, 'ls-tree', '-r', '--name-only', 'HEAD').split('\n')
  assert.equal(names.includes('legacy.txt'), false)
  assert.ok(names.includes('index.html') && names.includes(releaseFile) && !names.includes('.env'))
  const second = publishTree(options)
  assert.ok(!second.changed)
  writeFileSync(join(fresh, 'index.html'), 'Change')
  assert.throws(() => publishTree(options), /difiere/)
  prepareSources(fresh)
  if (process.platform !== 'win32') {
    // Emulate one rejected workflow update with a local bare test repository.
    const hook = join(url, 'hooks/pre-receive')
    const record = join(url, 'attempted-revision')
    git(url, 'config', 'core.hooksPath', join(url, 'hooks'))
    writeFileSync(
      hook,
      [
        '#!/bin/sh',
        'read previous candidate ref',
        'echo "$candidate" > attempted-revision',
        'echo "refusing to allow an OAuth App to create or update workflow without workflow scope" >&2',
        'exit 1',
      ].join('\n') + '\n',
      { mode: 0o755 },
    )
    let attempts = 0
    const recovered = publishTree({
      ...options,
      recoverPush(error) {
        if (!workflowDenied(error)) return false
        assert.equal(git(url, 'rev-parse', 'HEAD'), first.head)
        attempts++
        rmSync(hook)
        return true
      },
    })
    assert.equal(attempts, 1)
    assert.equal(readFileSync(record, 'utf8').trim(), recovered.head)
    assert.equal(git(url, 'rev-parse', 'HEAD^'), first.head)
    assert.equal(git(url, 'rev-parse', 'HEAD'), recovered.head)
    writeFileSync(join(fresh, 'index.html'), 'Another edit')
    prepareSources(fresh)
  }
  let race = ''
  assert.throws(() =>
    publishTree({
      ...options,
      beforePush() {
        const other = join(dir, 'second')
        git(dir, 'clone', '-q', url, other)
        writeFileSync(join(other, 'third-party.txt'), 'remote commit')
        git(other, 'add', '.')
        git(other, 'commit', '-qm', 'Another change')
        race = git(other, 'rev-parse', 'HEAD')
        git(other, 'push', 'origin', 'trunk')
      },
    }),
  )
  assert.ok(race)
  assert.equal(git(url, 'rev-parse', 'HEAD'), race)
  assert.equal(git(url, 'show', 'HEAD:third-party.txt'), 'remote commit')
  assert.ok(existsSync(join(previous, 'legacy.txt')))
  console.log(
    'Release rehearsal OK · preserved history, excluded secrets, detected tampering, rejected stale update',
  )
} finally {
  rmSync(dir, { recursive: true, force: true })
}
