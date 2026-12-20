#!/bin/zsh
# Consultas de solo lectura. No cambia de cuenta ni publica archivos.
set -u
export PATH="/opt/homebrew/bin:/opt/local/bin:/usr/local/bin:$PATH"
function comprobar_acceso_philosofighter() {
  echo 'PHILOSOFIGHTER · Diagnóstico de GitHub en este Mac'
  echo 'Consulta la sesión de GitHub CLI, independiente de tu cuenta de OpenAI.'
  if ! command -v gh >/dev/null; then
    echo 'No se encontró GitHub CLI. Está disponible en https://cli.github.com/'
    return 1
  fi
  local local_login remote_login access
  local_login="$(gh config get user --host github.com 2>/dev/null)" || local_login=''
  if [[ -n "$local_login" ]]; then
    echo "Usuario configurado en este equipo · $local_login"
  fi
  if ! remote_login="$(gh api --method GET --hostname github.com user --jq '.login')"; then
    if ! curl -fsS --max-time 12 --output /dev/null https://api.github.com/; then
      echo 'También falló una consulta pública sin credenciales. Comprueba la conexión del equipo con api.github.com.'
    else
      echo 'La API pública está accesible. Revisa tu sesión con gh auth status --hostname github.com.'
    fi
    return 1
  fi
  echo "GitHub respondió con la cuenta · $remote_login"
  if [[ "${remote_login:l}" != 'brokenbulb0' ]]; then
    echo 'Para este juego se espera la cuenta BrokenBulb0. Revisa gh auth switch --hostname github.com --user BrokenBulb0.'
    return 1
  fi
  if ! access="$(gh api --method GET --hostname github.com repos/BrokenBulb0/Philosofighter --jq '[.full_name, .default_branch, (.permissions.push|tostring), (.has_pages|tostring)] | @tsv')"; then
    echo 'La cuenta está validada, pero falta comprobar el acceso al repositorio.'
    return 1
  fi
  local repo branch can_push has_pages
  IFS=$'\t' read -r repo branch can_push has_pages <<< "$access"
  echo "Repositorio · $repo · rama $branch"
  if [[ "$has_pages" = true ]]; then
    echo 'GitHub indica que Pages está activado.'
  else
    echo 'GitHub indica que Pages está desactivado.'
  fi
  if [[ "$can_push" = true ]]; then
    echo 'GitHub confirma el permiso de escritura del repositorio.'
    echo 'Publicar en GitHub.command comprueba por separado Actions, la rama y el sitio.'
    return 0
  fi
  echo 'El permiso de escritura del repositorio no está confirmado.'
  return 1
}
comprobar_acceso_philosofighter
status_code=$?
echo 'Fin de la comprobación. No se modificó ningún archivo remoto.'
if [[ -t 0 && -t 1 ]]; then
  echo 'Pulsa Intro para cerrar esta ventana.'
  read -r || true
fi
exit "$status_code"
