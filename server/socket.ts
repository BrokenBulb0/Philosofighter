import { WebSocket } from 'ws'
import { Relay } from './relay'
/** The same adapter is used on TCP sockets and on the in-process frame tests. */
export function attach(relay: Relay, ws: WebSocket) {
  relay.connect(ws)
  ws.on('message', (raw, binary) => {
    if (binary) {
      ws.close(1003)
      return
    }
    relay.receive(ws, raw.toString())
  })
  ws.on('error', () => {
    relay.disconnect(ws)
    ws.terminate()
  })
  ws.on('close', () => relay.disconnect(ws))
}
