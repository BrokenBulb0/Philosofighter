import { strict as assert } from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import { checkRevision } from '../scripts/pages.mjs'
assert.ok(existsSync('build/server/index.js'))
for (const folder of ['art', 'audio']) {
  assert.ok(existsSync('dist/' + folder))
  assert.ok(!existsSync('build/server/' + folder), 'Public assets must be stored once')
}
const url = 'https://brokenbulb0.github.io/Philosofighter'
const sha = '12'.repeat(20)
function mock(bad = '') {
  return async (uri) => {
    assert.equal(uri.origin, 'https://brokenbulb0.github.io')
    assert.ok(uri.pathname.startsWith('/Philosofighter/'))
    assert.equal(uri.searchParams.get('pf'), sha)
    const path = uri.pathname.slice('/Philosofighter/'.length) || 'index.html'
    if (path === 'release.json') return Response.json({ sha: bad === 'stale' ? '0'.repeat(40) : sha })
    if (bad === '404') return new Response('404', { status: 404 })
    if (bad === 'html' && path.endsWith('.js')) return new Response('<!DOCTYPE html>')
    if (bad === 'music' && path.endsWith('menu.wav')) return new Response('Damaged WAV')
    return new Response(readFileSync('dist/' + path), {
      headers: { 'Content-Type': path.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' },
    })
  }
}
await checkRevision(url, sha, mock())
await checkRevision(url + '/', sha, mock())
await assert.rejects(() => checkRevision(url, sha, mock('stale')), /otra revisión/)
await assert.rejects(() => checkRevision(url, sha, mock('404')), /HTTP 404/)
await assert.rejects(() => checkRevision(url, sha, mock('html')), /motor/)
await assert.rejects(() => checkRevision(url, sha, mock('music')), /menu.wav/)
console.log('Pages verifier OK · local fixtures, stale deployment, 404, wrong JS, corrupted WAV')
