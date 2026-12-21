import { readFileSync, readdirSync, writeFileSync, mkdirSync, statSync } from 'node:fs'
const root = 'dist/'
const page = readFileSync(root + 'index.html', 'utf8')
const tag = page.match(/<script[^>]+src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/)
if (!tag) throw Error('Missing Vite entry')
const js = readFileSync(root + tag[1], 'utf8').replace(/<\/script/gi, '<\\/script')
const files = {},
  upload = {}
const directory = 'release/github-pages/'
mkdirSync(directory, { recursive: true })
// One selection in the web uploader. Leave large banks and sheets lazy.
// Keep all original bytes, including the edited English voice recordings.
for (const name of readdirSync(root, { recursive: true }).sort()) {
  const path = name.replaceAll('\\', '/')
  const peer = path === 'net/peerjs.min.js'
  if (!peer && !/\.(wav|png)$/i.test(path)) continue
  const mime = peer ? 'application/javascript' : path.endsWith('.wav') ? 'audio/wav' : 'image/png'
  const bytes = readFileSync(root + name)
  files[path] = 'data:' + mime + ';base64,' + bytes.toString('base64')
  if (/^(audio\/(music|arts|fx)|art\/spirits)\//.test(path)) {
    const target = 'pf-' + path.replaceAll('/', '-')
    writeFileSync(directory + target, bytes)
    upload[path] = './' + target
  } else upload[path] = files[path]
}
function pack(path, map) {
  const html = page
    .replace('href="./art/icon.png"', 'href="' + files['art/icon.png'] + '"')
    .replace(tag[0], '')
    .replace(
      '</body>',
      () =>
        '<script>window.PHILO_FILES=' +
        JSON.stringify(map) +
        '</script><script type="module">' +
        js +
        '</script></body>',
    )
  writeFileSync(path, html)
  return (Buffer.byteLength(html) / 1048576).toFixed(1)
}
const size = pack('release/PHILOSOFIGHTER.html', files)
console.log('Standalone build · ' + Object.keys(files).length + ' embedded assets · ' + size + ' MiB')
const entry = pack(directory + 'index.html', upload)
const list = readdirSync(directory).filter((p) => p !== '.DS_Store')
const expected = new Set([
  'index.html',
  ...Object.values(upload)
    .filter((p) => p.startsWith('./'))
    .map((p) => p.slice(2)),
])
if (
  list.length > 100 ||
  expected.size !== list.length ||
  list.some((p) => !expected.has(p) || statSync(directory + p).size >= 25 * 1048576)
)
  throw Error(
    'Review the GitHub Pages folder before uploading it. Only its generated files should be included.',
  )
console.log('GitHub web upload · ' + list.length + ' flat files · ' + entry + ' MiB entry')
