import { createArena } from './http'
const port = Number(process.env.PORT || 8787),
  host = process.env.HOST || '127.0.0.1'
const origins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
const arena = createArena(origins)
arena.server.listen(port, host, () =>
  console.log('PHILOSOFIGHTER · http://' + host + ':' + port + ' · WebSocket /arena'),
)
process.once('SIGINT', arena.close)
process.once('SIGTERM', arena.close)
