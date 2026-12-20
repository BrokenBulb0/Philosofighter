import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { WebSocketServer } from 'ws'
import { Relay } from './relay'
import { attach } from './socket'
const types: Record<string, string> = {
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}
export function createArena(origins: string[] = [], root = resolve('dist')) {
  const relay = new Relay()
  const sockets = new WebSocketServer({ noServer: true, perMessageDeflate: false, maxPayload: 1024 })
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405).end()
      return
    }
    try {
      const url = new URL(req.url || '/', 'http://localhost')
      if (url.pathname === '/health') {
        res
          .writeHead(200, { 'Content-Type': types['.json'], 'Cache-Control': 'no-store' })
          .end(JSON.stringify({ ok: true, ...relay.stats }))
        return
      }
      const path = resolve(
        root,
        '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)),
      )
      const mime = types[extname(path)]
      if (!path.startsWith(root + sep) || !mime) throw new Error()
      const info = await stat(path)
      if (!info.isFile()) throw new Error()
      res.writeHead(200, { 'Content-Type': mime, 'Content-Length': info.size, 'Cache-Control': 'no-cache' })
      if (req.method === 'HEAD') {
        res.end()
        return
      }
      createReadStream(path)
        .on('error', () => res.destroy())
        .pipe(res)
    } catch {
      res.writeHead(404).end('Not found')
    }
  })
  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/arena' || (origins.length && !origins.includes(req.headers.origin || ''))) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
      socket.destroy()
      return
    }
    sockets.handleUpgrade(req, socket, head, (ws) => attach(relay, ws))
  })
  const cleanup = setInterval(() => relay.maintain(), 1000)
  cleanup.unref()
  function close() {
    clearInterval(cleanup)
    for (const peer of sockets.clients) peer.terminate()
    sockets.close()
    server.close()
  }
  return { server, relay, close }
}
