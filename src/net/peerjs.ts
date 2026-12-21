import { pathFor } from '../assets/load'

export const peerIntegrity =
  'sha512-XEKeWX+mI3Ov+tg2evDlVQFzVOIp4T8J3cNcCEPaEUGpxJV3eZaN8rHuvnFPvQpGJBHPmrozJDMpm2xcDvtmyQ=='
export interface Channel {
  readonly label: string
  readonly open: boolean
  readonly dataChannel?: { bufferedAmount: number }
  on(event: 'open' | 'close' | 'error', fn: () => void): unknown
  on(event: 'data', fn: (data: unknown) => void): unknown
  send(value: string): void
  close(): void
}
export interface Station {
  readonly disconnected: boolean
  on(event: 'open' | 'close' | 'disconnected', fn: () => void): unknown
  on(event: 'connection', fn: (stream: Channel) => void): unknown
  on(event: 'error', fn: (failure: { type: string }) => void): unknown
  connect(id: string, opts: { label: string; serialization: 'raw'; reliable: boolean }): Channel
  destroy(): void
  reconnect(): void
}
export type StationFactory = (id: string) => Promise<Station>
type Constructor = new (id: string, options: { secure: boolean; config: RTCConfiguration }) => Station
let installing: Promise<Constructor> | undefined
function loadPeer(): Promise<Constructor> {
  if (installing) return installing
  // The pinned client is a local file. Nothing in a solo or sofa game opens a network connection.
  installing = new Promise<Constructor>((resolve, reject) => {
    const tag = document.createElement('script')
    tag.src = pathFor('net/peerjs.min.js')
    if (!tag.src.startsWith('data:')) tag.integrity = peerIntegrity
    tag.onload = () => {
      const api = (window as Window & { peerjs?: { Peer: Constructor } }).peerjs
      if (api?.Peer) resolve(api.Peer)
      else reject(Error('PeerJS unavailable'))
      tag.remove()
    }
    tag.onerror = () => {
      tag.remove()
      reject(Error('PeerJS unavailable'))
    }
    document.head.appendChild(tag)
  }).catch((e) => {
    installing = undefined
    throw e
  })
  return installing
}

export const browserStation: StationFactory = async (id) => {
  const Peer = await loadPeer()
  // PeerServer handles signalling. Leave TURN and dedicated matchmaking to
  // hosts that have actually provisioned them. Never request camera or mic.
  const peer = new Peer(id, {
    secure: true,
    config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] },
  })
  return peer
}
