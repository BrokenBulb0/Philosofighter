#!/bin/zsh
set -eu
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/opt/local/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! command -v gh >/dev/null || ! command -v git >/dev/null; then
  echo "Esta publicación requiere Node 20.19 o superior, Git y GitHub CLI en tu Mac."
  exit 1
fi
if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>20||a===20&&b>=19?0:1)'; then
  echo "Actualiza Node a la versión 22 LTS o superior."
  exit 1
fi
echo "Destino de publicación · https://github.com/BrokenBulb0/Philosofighter"
echo "Se sustituirán los archivos del repositorio conservando el historial."
if node scripts/publish.mjs --interactive; then
  status_code=0
else
  status_code=1
fi
if [[ -t 0 && -t 1 ]]; then
  echo "Pulsa Intro para cerrar esta ventana."
  read -r || true
fi
exit "$status_code"
