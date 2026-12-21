import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  lstatSync,
  realpathSync,
  chmodSync,
  mkdtempSync,
  rmSync,
} from 'node:fs'
import { join, dirname, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'

export const project = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const slug = 'BrokenBulb0/Philosofighter'
export const remote = 'https://github.com/' + slug + '.git'
export const releaseFile = 'RELEASE_FILES.json'
const directories =
  /^(?:art|docs|public|scripts|server|src|tests)\/[\p{L}0-9._ /-]+\.(?:md|mdx|csv|txt|json|ts|mjs|wav|png|svg|html|css)$/u
const rootFiles =
  /^(?:[A-Z_]+\.md|ASSET_MANIFEST\.json|index\.html|vite\.config\.ts|tsconfig\.json|package(?:-lock)?\.json|Dockerfile|\.dockerignore|\.gitignore|\.gitattributes|\.prettierrc\.json|\.github\/workflows\/pages\.yml|(?:Publicar en|Comprobar) GitHub\.command)$/
export function permitted(path) {
  return (
    (directories.test(path) || rootFiles.test(path) || path === 'public/net/peerjs.min.js') &&
    !path.split('/').some((v) => v === '..' || v === '.' || !v || v === '.git' || v.startsWith('.env'))
  )
}
const sha = (buf) => createHash('sha256').update(buf).digest('hex')

export function command(name, args, at = project, { ok = [0], quiet = false, env = {} } = {}) {
  const r = spawnSync(name, args, {
    cwd: at,
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GH_PROMPT_DISABLED: '1', ...env },
    maxBuffer: 12 * 1024 * 1024,
  })
  if (r.error) throw r.error
  if (!ok.includes(r.status)) {
    const reason = (r.stderr || r.stdout || '').trim()
    throw new Error(name + ' (' + r.status + ') ' + reason.slice(0, 1800))
  }
  if (!quiet && r.stderr && r.status === 0) process.stderr.write(r.stderr)
  return { text: r.stdout.trim(), code: r.status, error: r.stderr }
}
const git = (args, dir, opts) =>
  command(
    'git',
    ['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential', ...args],
    dir,
    opts,
  )
export function prepareSources(repo = project) {
  const tracked = command('git', ['ls-files', '-z'], repo)
    .text.split('\0')
    .filter((p) => p && p !== releaseFile)
  const files = {}
  for (const path of tracked.sort()) {
    if (!permitted(path)) throw Error('Excluye o revisa el archivo fuera de la lista de publicación ' + path)
    files[path] = sha(readFileSync(join(repo, path)))
  }
  writeFileSync(join(repo, releaseFile), JSON.stringify({ project: slug, files }, null, 2) + '\n')
  return Object.keys(files).length
}
export function verifySources(root = project) {
  root = realpathSync(root)
  const release = join(root, releaseFile)
  if (!lstatSync(release).isFile()) throw Error('Lista de publicación inválida')
  const data = JSON.parse(readFileSync(release, 'utf8'))
  if (data.project !== slug || !data.files) throw Error('Versión de otro proyecto')
  for (const required of [
    'index.html',
    'src/main.ts',
    'package-lock.json',
    '.github/workflows/pages.yml',
    'public/art/portraits.png',
    'server/index.ts',
  ]) {
    if (!data.files[required]) throw Error('Falta un archivo de la entrega ' + required)
  }
  const result = []
  for (const [path, digest] of Object.entries(data.files)) {
    if (!permitted(path)) throw Error('Ruta fuera de la lista de publicación ' + path)
    const file = join(root, path)
    if (
      !lstatSync(file).isFile() ||
      !realpathSync(file).startsWith(root + sep) ||
      sha(readFileSync(file)) !== digest
    ) {
      throw Error('La copia difiere de la compilación verificada en ' + path)
    }
    result.push(path)
  }
  return [...result, releaseFile]
}

/** Always stage in a fresh clone. The caller's source tree and the remote
 * history are never reset. A concurrent remote commit rejects the normal push. */
export function publishTree({
  root = project,
  url = remote,
  branch,
  author,
  mail,
  beforePush = () => {},
  prepareOnly = false,
  recoverPush,
}) {
  if (url !== remote && (!url.startsWith('/') || !lstatSync(url).isDirectory()))
    throw Error('Destino no autorizado')
  if (!branch || branch.startsWith('-')) throw Error('Rama no válida')
  const files = verifySources(root)
  const folder = mkdtempSync(join(tmpdir(), 'philosofighter-publish-'))
  try {
    const dir = join(folder, 'repo')
    git(['clone', '--quiet', '--branch', branch, '--single-branch', '--no-checkout', '--', url, dir], folder)
    const base = git(['rev-parse', 'HEAD'], dir).text
    git(['read-tree', '--empty'], dir)
    for (const path of files) {
      const to = join(dir, path)
      mkdirSync(dirname(to), { recursive: true })
      writeFileSync(to, readFileSync(join(root, path)), { flag: 'wx' })
      if (path.endsWith('.command')) chmodSync(to, 0o755)
    }
    git(['add', '--all', '--', '.'], dir)
    const actual = git(['ls-files', '-z'], dir).text.split('\0').filter(Boolean)
    if (actual.length !== files.length || !actual.every((p) => files.includes(p)))
      throw Error('El índice Git no coincide con el manifiesto')
    const changed = git(['diff', '--cached', '--quiet', 'HEAD'], dir, { ok: [0, 1] }).code === 1
    if (changed)
      git(
        [
          '-c',
          'user.name=' + author,
          '-c',
          'user.email=' + mail,
          'commit',
          '-q',
          '-m',
          'Publish PHILOSOFIGHTER · Ideas are weapons.',
        ],
        dir,
      )
    const head = git(['rev-parse', 'HEAD'], dir).text
    const target = 'HEAD:refs/heads/' + branch
    // A rejected workflow update can be retried once after an interactive
    // authorization. Keep the exact commit and parent from the first push.
    let recovered = false
    const push = (check = false) => {
      const send = () => git(['push', ...(check ? ['--dry-run'] : []), 'origin', target], dir, { quiet: check })
      try {
        send()
      } catch (error) {
        if (recovered || prepareOnly || !recoverPush || !recoverPush(error)) throw error
        recovered = true
        if (git(['ls-remote', 'origin', 'refs/heads/' + branch], dir).text.split(/\s+/)[0] !== base)
          throw Error('La rama remota cambió durante la autorización. Revisa los nuevos cambios.')
        send()
      }
    }
    if (changed) push(true)
    if (!prepareOnly) {
      beforePush({ head, base, changed })
      if (changed) push()
      if (git(['ls-remote', 'origin', 'refs/heads/' + branch], dir).text.split(/\s+/)[0] !== head)
        throw Error('No se confirmó la rama remota')
    }
    return { base, head, changed, files: actual.length }
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}
