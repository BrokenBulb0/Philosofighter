import { join } from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { stripVTControlCharacters } from 'node:util'
import { command, project, slug } from './repository.mjs'

export function saveFailure(run, invoke = command, folder = join(project, 'artifacts')) {
  if (!Number.isSafeInteger(run.id) || run.id <= 0 || run.conclusion !== 'failure') return
  const id = String(run.id)
  const file = join(folder, 'gh-' + id + '.log')
  try {
    const log = invoke('gh', ['run', 'view', id, '--repo', slug, '--log-failed'], project, { quiet: true }).text
    if (!log) return
    const detail = stripVTControlCharacters(log)
      .split('\n')
      .slice(-140)
      .map((line) => line.slice(0, 1200))
      .join('\n')
    mkdirSync(folder, { recursive: true })
    writeFileSync(file, detail + '\n', { mode: 0o600 })
    return file
  } catch {
    return
  }
}
