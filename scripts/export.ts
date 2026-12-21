import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { schools } from '../src/content/roster'
import { stages } from '../src/content/stages'
import { clips, CELL, HEIGHT, AX, AY, frames } from '../src/art/atlas'
import { moves, M, advantage, duration } from '../src/core/moves'
import { U } from '../src/core/state'
import { sequence, notation } from '../src/content/combos'
import { packCoordinates } from './coordinates'
import { tactics } from '../src/content/tactics'
import { cueMillis } from '../src/audio/cuepoints'
import { signals } from '../src/audio/signatures'
import { source, takes } from '../src/audio/announcer'
import { themes, effects, calls } from '../src/audio/score'

mkdirSync('docs', { recursive: true })
const output = (name: string, data: unknown) => writeFileSync(name, JSON.stringify(data, null, 2) + '\n')
function checksum(file: string) {
  const bytes = readFileSync(file)
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  let role = 'regions'
  const meta: Record<string, string | number> = {}
  if (file.endsWith('.png')) {
    if (bytes.toString('ascii', 1, 4) !== 'PNG') throw Error('Invalid PNG ' + file)
    meta.width = bytes.readUInt32BE(16)
    meta.height = bytes.readUInt32BE(20)
    role = file.startsWith('art/original/')
      ? 'original'
      : file.includes('spirits/')
        ? 'fighter'
        : file.includes('stages/')
          ? 'background'
          : 'interface'
  } else if (file.endsWith('.wav')) {
    if (
      bytes.toString('ascii', 0, 4) !== 'RIFF' ||
      bytes.toString('ascii', 8, 12) !== 'WAVE' ||
      bytes.readUInt32LE(40) !== bytes.length - 44
    )
      throw Error('Invalid WAVE ' + file)
    meta.sampleRate = bytes.readUInt32LE(24)
    meta.channels = bytes.readUInt16LE(22)
    meta.bits = bytes.readUInt16LE(34)
    meta.samples = (bytes.length - 44) / bytes.readUInt16LE(32)
    meta.seconds = +(meta.samples / meta.sampleRate).toFixed(3)
    role = file.includes('music/')
      ? 'score'
      : file.includes('fx/')
        ? 'sound'
        : file.includes('arts/')
          ? 'techniques'
          : 'announcer'
  } else if (file === 'public/net/peerjs.min.js') role = 'network'
  else if (file.endsWith('/atlas.json')) role = 'metadata'
  return { file, bytes: bytes.length, sha256, role, ...meta }
}
function assets(root: string) {
  return readdirSync(root, { recursive: true })
    .map((path) => root + '/' + String(path).replaceAll('\\', '/'))
    .filter((path) => /\.(png|json|wav)$/.test(path) || path === 'public/net/peerjs.min.js')
}
const raw = [...assets('art/original'), ...assets('public'), 'src/assets/regions.json', 'src/assets/dyes.json']
const files = raw.sort().map(checksum)
const byFile = new Set(raw)
const requireAsset = (file: string) => {
  if (!byFile.has('public/' + file)) throw Error('Missing asset ' + file)
}
requireAsset('net/peerjs.min.js')
for (const s of schools) {
  requireAsset('art/spirits/' + s.id + '.png')
  requireAsset('audio/arts/' + s.id + '.wav')
}
for (const s of stages) for (let j = 0; j < 3; j++) requireAsset('art/stages/' + s.id + '-' + j + '.png')
for (const id of themes) requireAsset('audio/music/' + id + '.wav')
for (const id of effects) requireAsset('audio/fx/' + id + '.wav')
for (const id of calls) requireAsset('audio/dragon/' + id + '.wav')
output('docs/VOICE.json', {
  ...source,
  clips: takes.map(([id, track, line, start, end]) => ({
    id,
    track,
    line,
    start,
    end,
    path: 'audio/dragon/' + id + '.wav',
  })),
})
for (const id of ['eclipse', 'portraits', 'panoramas', 'icon']) requireAsset('art/' + id + '.png')
const meta = JSON.parse(readFileSync('public/art/spirits/atlas.json', 'utf8'))
if (
  JSON.stringify(packCoordinates(meta.regions)) !== readFileSync('src/assets/regions.json', 'utf8').trim() ||
  meta.frames !== frames ||
  JSON.stringify(meta.clips) !== JSON.stringify(clips)
)
  throw Error('Rebuild the sprite sheets')
const counts: Record<string, number> = {}
for (const f of files) counts[f.role] = (counts[f.role] || 0) + 1
output('ASSET_MANIFEST.json', {
  title: 'PHILOSOFIGHTER',
  version: JSON.parse(readFileSync('package.json', 'utf8')).version,
  build: 'npm run assets',
  provenance: ['LICENSES.md', 'docs/SOURCES.md', 'docs/MUSIC.md', 'art/PROMPTS.md'],
  virtualScreen: [320, 180],
  baseCell: [CELL, HEIGHT],
  anchor: [AX, AY],
  clips: Object.keys(clips).length,
  framesPerSchool: frames,
  counts,
  sources: {
    original: 'art/PROMPTS.md',
    regions: ['scripts/sprites.ts', 'scripts/coordinates.ts'],
    metadata: 'scripts/sprites.ts',
    fighter: [
      'scripts/figures.ts',
      'scripts/costumes.ts',
      'scripts/choreo.ts',
      'scripts/gestures.ts',
      'scripts/wardrobe/anatomy.ts',
      'scripts/wardrobe/heads.ts',
      'scripts/wardrobe/weave.ts',
      'scripts/wardrobe/cloth.ts',
      'scripts/wardrobe/props.ts',
      'src/art/motifs.ts',
      'src/art/techniques.ts',
    ],
    background: ['scripts/stages.ts', 'src/art/arena.ts'],
    interface: [
      'scripts/icon.ts',
      'scripts/panoramas.ts',
      'scripts/sheets.ts',
      'src/art/font.ts',
      'src/art/wordmark.ts',
    ],
    score: ['src/audio/partitura.ts', 'src/audio/score.ts'],
    sound: 'src/audio/effects.ts',
    techniques: ['src/audio/cuepoints.ts', 'src/audio/signatures.ts'],
    announcer: ['docs/VOICE.json', 'scripts/voice-source.ts', 'src/audio/announcer.ts'],
  },
  files,
})
const columns = [
  'id',
  'school',
  'code',
  'name',
  'input',
  'kind',
  'level',
  'startup',
  'first_active_tick',
  'active_per_hit',
  'hits',
  'period',
  'recovery',
  'total',
  'damage_base',
  'startup_invuln',
  'armor',
  'reach_px',
  'advance_px',
  'bottom_px',
  'top_px',
  'stun',
  'blockstun',
  'hitstop',
  'adv_hit',
  'adv_block',
  'knockback',
  'launch',
  'projectile_speed',
  'priority',
  'logos',
  'pose',
  'effect',
  'note',
]
const rows = [columns.join(',')]
const instructions = ['LP', 'MP', 'HP', 'LK', 'MK', 'HK']
function key(id: M) {
  if (id < M.Throw) return (id < M.CLP ? '' : id < M.JLP ? 'Down + ' : 'Air + ') + instructions[id % 6]
  return [
    'Grab',
    'Counter',
    'Taunt',
    'ART',
    'Forward + ART',
    'Back + ART',
    'Down + ART',
    'SP',
    'ULT',
    'Counter trigger',
    'Grab follow-up',
    'Branch + kick',
  ][id - M.Throw]
}
const escapeCell = (cell: unknown) =>
  /[,"\n]/.test(String(cell)) ? '"' + String(cell).replaceAll('"', '""') + '"' : String(cell)
const roster = schools.map((s) => {
  const list = moves(s.id)
  const attackList = list.map((m, i) => {
    if (!clips[m.pose]) throw Error('Missing clip ' + m.pose)
    const active = m.kind === 'strike' && i !== M.Toss
    const note =
      m.kind === 'echo'
        ? 'uses last special once'
        : i === M.Riposte
          ? 'damage from counter'
          : i === M.Toss
            ? 'damage from grab'
            : i === M.Fork && !list.some((m) => m.effect === 'branch')
              ? 'reserved'
              : i >= M.JLP && i <= M.JHK
                ? 'landing dependent'
                : m.launch
                  ? 'knockdown on final hit'
                  : m.kind === 'shot' || m.kind === 'trap'
                    ? 'spawn timing only'
                    : m.effect === 'charge'
                      ? 'up to 26 extra ticks'
                      : ''
    const blanks = m.kind === 'echo'
    const stats = [
      m.start,
      m.start + 1,
      m.active,
      m.hits,
      m.period,
      m.recovery,
      duration(m),
      m.damage,
      m.inv,
      m.armor,
      m.reach,
      m.lunge,
      m.bottom,
      m.top,
      m.stun,
      m.block,
      m.stop,
    ]
    const data = [
      s.id,
      s.full,
      M[i],
      m.name,
      key(i),
      m.kind,
      m.level,
      ...(blanks ? stats.map(() => '') : stats),
      active && !m.launch ? advantage(m) : '',
      active ? advantage(m, true) : '',
      m.push,
      m.launch,
      m.speed,
      m.priority,
      m.cost,
      m.pose,
      m.effect,
      note,
    ]
    if (data.length !== columns.length) throw Error('Unexpected frame data columns')
    rows.push(data.map(escapeCell).join(','))
    return {
      id: i,
      code: M[i],
      input: key(i),
      ...m,
      ...(i >= M.S1 && i <= M.S4 ? { tactic: tactics[s.id][i - M.S1], clip: 'art' + (i - M.S1 + 1) } : {}),
    }
  })
  return {
    ...s,
    stage: s.id,
    audio: { theme: signals[s.id], bank: 'audio/arts/' + s.id + '.wav', cueMillis },
    sprite: 'art/spirits/' + s.id + '.png',
    unlockable: s.id >= 20,
    drills: [1, 2, 3, 4].map((n) => sequence(s.id, n).map(notation)),
    attackList,
  }
})
output('docs/ROSTER.json', { locales: ['en', 'es'], ticksPerSecond: 60, unitsPerPixel: U, schools: roster })
output('docs/STAGES.json', {
  locales: ['en', 'es'],
  layerSize: [384, 180],
  arenas: stages.map((s) => ({
    ...s,
    layers: [0, 1, 2].map((i) => 'art/stages/' + s.id + '-' + i + '.png'),
    ambient: 'audio/fx/' + s.air + '.wav',
  })),
})
writeFileSync('docs/FRAME_DATA.csv', rows.join('\n') + '\n')
console.log(
  files.length + ' verified assets / ' + (rows.length - 1) + ' frame data rows / ' + stages.length + ' arenas',
)
