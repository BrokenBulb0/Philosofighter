import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
for (const name of [
  'preview',
  'front-check',
  'showfight',
  'impact-check',
  'announce-check',
  'contact',
  'cinematic-check',
  'arena-check',
  'mode-check',
  'academy-check',
  'access-check',
  'network-check',
  'atelier',
  'study-check',
  'difficulty-check',
  'transfer-check',
]) {
  console.log(name)
  const result = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/' + name + '.ts'], {
    stdio: 'inherit',
  })
  if (result.status !== 0) throw Error('Failed to render ' + name)
}
