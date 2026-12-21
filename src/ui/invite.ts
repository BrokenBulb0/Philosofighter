import { checkedEndpoint, codeFrom, codePattern } from '../net/protocol'

export type Invite = { code: string; server: string }
export function readInvite(input: Pick<Location, 'hash' | 'protocol'> | null): Invite | undefined {
  if (!input) return
  const hash = new URLSearchParams(input.hash?.slice(1) || '')
  const code = codeFrom(hash.get('room') || '')
  if (!codePattern.test(code)) return
  const relay = hash.get('relay')
  if (hash.get('direct') === '1' && !relay) return { code, server: '' }
  const server = checkedEndpoint(relay || '', input.protocol === 'https:')
  if (server) return { code, server }
}
export function inviteUrl(base: string, code: string, endpoint: string) {
  if (!codePattern.test(code)) return ''
  try {
    const url = new URL(base)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return ''
    const relay = checkedEndpoint(endpoint, url.protocol === 'https:')
    if (endpoint && !relay) return ''
    url.search = ''
    url.hash = new URLSearchParams(relay ? { room: code, relay } : { room: code, direct: '1' }).toString()
    return url.toString()
  } catch {
    return ''
  }
}
export type ShareResult = 'cancel' | 'shared' | 'copied' | 'manual'
export async function sendInvite(
  url: string,
  code: string,
  lang: number,
  share: boolean,
): Promise<ShareResult> {
  if (!codePattern.test(code)) return 'cancel'
  const value = url || code
  if (share && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const title = 'PHILOSOFIGHTER · 1v1'
    const text = lang
      ? 'Te reto a un 1v1 en PHILOSOFIGHTER. Sala ' + code
      : 'I challenge you to a 1v1 in PHILOSOFIGHTER. Room ' + code
    try {
      await navigator.share(url ? { title, text, url } : { title, text })
      return 'shared'
    } catch (error) {
      if ((error as { name?: string })?.name === 'AbortError') return 'cancel'
    }
  }
  try {
    await navigator.clipboard.writeText(value)
    return 'copied'
  } catch {
    if (typeof window !== 'undefined' && window.prompt)
      window.prompt(lang ? 'Copia tu invitación' : 'Copy your invitation', value)
    return 'manual'
  }
}
