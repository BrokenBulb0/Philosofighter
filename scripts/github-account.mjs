import { spawnSync } from 'node:child_process'
import { command, slug } from './repository.mjs'
const accountName = slug.split('/')[0]
const sameAccount = (login) => typeof login === 'string' && login.toLowerCase() === accountName.toLowerCase()
export const networkProblem =
  /error connecting|connection refused|resolve host|could not resolve|no such host|network is unreachable|timed out|i\/o timeout|ENOTFOUND|EAI_AGAIN|SSL certificate|TLS handshake/i
const needsLogin =
  /HTTP 401|bad credentials|authentication required|gh auth login|not logged (in|into)|invalid token/i
const credentialEnv = () => Boolean(process.env.GH_TOKEN || process.env.GITHUB_TOKEN)

export function workflowDenied(error) {
  return (
    !networkProblem.test(error.message) &&
    /refusing to allow .+ (create|update).+workflow|without .+workflow.+scope|workflow.+(scope|permission)/i.test(
      error.message,
    )
  )
}

// Let GitHub CLI own the authorized browser flow, account storage and any
// prompts. Never read a token into this application or include one in a log.
function interactive(args) {
  const result = spawnSync('gh', args, { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error('GitHub CLI no completó la autorización.')
}
function select(login) {
  command('gh', ['auth', 'switch', '--hostname', 'github.com', '--user', login], undefined, { quiet: true })
}
function browserLogin() {
  const current = command('gh', ['config', 'get', 'git_protocol', '--host', 'github.com'], undefined, {
    ok: [0, 1],
    quiet: true,
  })
  const protocol = current.text === 'ssh' ? 'ssh' : 'https'
  interactive([
    'auth',
    'login',
    '--hostname',
    'github.com',
    '--web',
    '--git-protocol',
    protocol,
    '--skip-ssh-key',
    '--scopes',
    'workflow',
  ])
}

function identity(api) {
  const user = api('user')
  if (!user?.login || !Number.isSafeInteger(user.id) || user.id <= 0)
    throw Error('No se pudo validar la identidad con GitHub.')
  return user
}
function assertTarget(user) {
  if (!sameAccount(user.login))
    throw Error('GitHub confirmó ' + user.login + '. Para publicar se requiere ' + accountName + '.')
}

export async function withAccount(
  {
    api,
    allowLogin = false,
    switchTo = select,
    login = browserLogin,
    refresh = () => interactive(['auth', 'refresh', '--hostname', 'github.com', '--scopes', 'workflow']),
    envOverride = credentialEnv(),
    info = console.log,
  },
  work,
) {
  let previous
  let user
  const permitted = allowLogin && !envOverride
  try {
    try {
      user = identity(api)
    } catch (e) {
      if (networkProblem.test(e.message) || !permitted || !needsLogin.test(e.message)) throw e
    }
    if (!sameAccount(user?.login) && permitted) {
      previous = user?.login
      if (previous)
        info('Cuenta activa de GitHub · ' + previous + '. Comprobando la sesión de ' + accountName + '.')
      // A stored second account can be used without creating a new login.
      try {
        switchTo(accountName)
      } catch (e) {
        if (networkProblem.test(e.message)) throw e
        if (
          !/no accounts|not logged|not found|no matching|unknown user|authentication|no account|does not exist|not authenticated/i.test(
            e.message,
          )
        )
          throw e
      }
      try {
        user = identity(api)
      } catch (e) {
        if (networkProblem.test(e.message) || !needsLogin.test(e.message)) throw e
        user = undefined
      }
      if (!sameAccount(user?.login)) {
        info('Autoriza a GitHub CLI en el navegador con la cuenta ' + accountName + '.')
        login()
        user = identity(api)
      }
    }
    assertTarget(user)
    const guard = () => {
      const now = identity(api)
      assertTarget(now)
      if (now.id !== user.id) throw Error('La identidad activa cambió.')
    }
    const repair = permitted
      ? () => {
          guard()
          info('GitHub necesita autorizar el archivo de Actions. Revisa la solicitud de GitHub CLI.')
          refresh()
          guard()
        }
      : undefined
    return await work({ user, repair, guard })
  } finally {
    if (previous) {
      try {
        switchTo(previous)
        info('Se restauró la cuenta anterior de GitHub CLI · ' + previous)
      } catch {
        console.error(
          'No se pudo restaurar la cuenta local. Revisa gh auth switch --hostname github.com --user ' +
            previous,
        )
      }
    }
  }
}
