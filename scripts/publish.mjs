import { command, verifySources, publishTree, slug } from './repository.mjs'
import { setTimeout as delay } from 'node:timers/promises'
import { verifySite } from './pages.mjs'
import { withAccount, workflowDenied, networkProblem } from './github-account.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { saveFailure } from './failure.mjs'

const repo = 'repos/' + slug
function api(path, args = [], allowMissing = false) {
  const r = command('gh', ['api', '--hostname', 'github.com', path, ...args], undefined, {
    ok: allowMissing ? [0, 1] : [0],
    quiet: true,
  })
  if (r.code !== 0) {
    if (/HTTP 404/.test(r.error)) return undefined
    throw Error(r.error || r.text)
  }
  return r.text ? JSON.parse(r.text) : null
}
function configure() {
  console.log('Comprobando la configuración de GitHub Pages…')
  const site = api(repo + '/pages', [], true)
  if (site?.build_type !== 'workflow') {
    api(repo + '/pages', ['--method', site ? 'PUT' : 'POST', '-f', 'build_type=workflow'])
  }
}
async function waitForRun(sha, branch, changed) {
  const path = repo + '/actions/workflows/pages.yml'
  const workflowRuns = () => api(path + '/runs?head_sha=' + sha + '&per_page=20', [], true)?.workflow_runs || []
  // A manual rerun may have the exact same SHA as a previous failed run.
  const previous = new Set(changed ? [] : workflowRuns().map((run) => run.id))
  if (!changed) api(path + '/dispatches', ['--method', 'POST', '-f', 'ref=' + branch])
  console.log('Esperando el flujo de GitHub Actions…')
  let run
  for (let i = 0; i < 60 && !run; i++) {
    await delay(3000)
    run = workflowRuns().find(
      (w) =>
        !previous.has(w.id) &&
        w.event === (changed ? 'push' : 'workflow_dispatch') &&
        w.head_sha === sha &&
        w.head_branch === branch,
    )
  }
  if (!run)
    throw Error('No se encontró una ejecución para ' + sha + '. Revisa https://github.com/' + slug + '/actions')
  console.log('GitHub Actions · ' + run.html_url)
  for (let i = 0; i < 240; i++) {
    if (run.status === 'completed') {
      if (run.conclusion !== 'success') {
        const log = saveFailure(run)
        if (log) console.error('El registro del fallo se guardó en ' + log)
        const failure = 'Actions terminó con ' + run.conclusion + '. Revisa ' + run.html_url
        const jobs = api(repo + '/actions/runs/' + run.id + '/jobs')?.jobs || []
        if (jobs.some((job) => job.name === 'publish' && job.conclusion === 'success')) return failure
        throw Error(failure)
      }
      return
    }
    if (!(i % 6)) console.log('GitHub Actions · ' + run.status)
    await delay(9000)
    run = api(repo + '/actions/runs/' + run.id)
  }
  throw Error('El flujo sigue pendiente. Consulta ' + run.html_url)
}
async function main() {
  if (
    process.argv.length > 2 &&
    (process.argv.length !== 3 || !['--preflight', '--interactive'].includes(process.argv[2]))
  )
    throw Error('Usa node scripts/publish.mjs [--preflight | --interactive]')
  console.log('PHILOSOFIGHTER · ' + slug)
  console.log('Archivos comprobados', verifySources().length)
  const allowLogin = Boolean(
    process.argv.includes('--interactive') && process.stdin.isTTY && process.stdout.isTTY,
  )
  return withAccount({ api, allowLogin }, async ({ user: account, repair, guard }) => {
    const meta = api(repo)
    if (
      meta.full_name.toLowerCase() !== slug.toLowerCase() ||
      meta.archived ||
      meta.private ||
      !meta.permissions?.push
    ) {
      throw Error('Revisa el destino, el estado público del repositorio y el acceso de escritura.')
    }
    const branch = meta.default_branch
    const check = process.argv.includes('--preflight')
    console.log('Cuenta y destino confirmados · ' + account.login + ' / ' + branch)
    console.log('Preparando el nuevo árbol en una copia temporal. Se conserva el historial.')
    const { base, head, changed } = publishTree({
      branch,
      author: account.login,
      mail: account.id + '+' + account.login + '@users.noreply.github.com',
      beforePush: () => {
        guard()
        configure()
      },
      recoverPush: (error) => {
        if (!repair || !workflowDenied(error)) return false
        repair()
        return true
      },
      prepareOnly: check,
    })
    console.log('Base ' + base + ' · entrega ' + head)
    if (check) {
      console.log('Se verificó el envío en seco. La rama remota sigue intacta.')
      return
    }
    const warning = await waitForRun(head, branch, changed)
    const pages = api(repo + '/pages')
    if (!pages?.html_url) throw Error('GitHub no devolvió una URL de Pages.')
    await verifySite(pages.html_url, head)
    console.log('Revisión y archivos verificados en ' + pages.html_url)
    if (warning)
      console.error('El sitio está publicado. Falló la validación posterior en navegador. ' + warning)
    const dir = new URL('../release/', import.meta.url)
    mkdirSync(dir, { recursive: true })
    writeFileSync(
      new URL('PUBLICACION.txt', dir),
      [pages.html_url, slug, head, new Date().toISOString(), ...(warning ? [warning] : [])].join('\n') + '\n',
    )
    if (allowLogin && process.platform === 'darwin') spawnSync('/usr/bin/open', [pages.html_url])
  })
}
main().catch((e) => {
  console.error('No se confirmó la publicación. ' + e.message)
  if (networkProblem.test(e.message)) {
    console.error(
      'El equipo necesita conexión a github.com y api.github.com. Puedes volver a ejecutar el publicador cuando haya conexión.',
    )
  } else if (/HTTP 401|not logged|gh auth login|authentication failed|bad credentials/i.test(e.message)) {
    console.error(
      'Inicia sesión como BrokenBulb0 con gh auth login --hostname github.com --web --git-protocol https --scopes workflow',
    )
  } else if (/workflow.*scope|scope.*workflow|workflow.*permission/i.test(e.message)) {
    console.error(
      'Autoriza la actualización de Actions con gh auth refresh -h github.com -s workflow y vuelve a ejecutar el publicador.',
    )
  }
  console.error('Consulta docs/DEPLOYMENT.md para ver las alternativas.')
  process.exitCode = 1
})
