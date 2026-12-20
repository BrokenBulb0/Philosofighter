import type { Surface } from '../art/pixels'
import { text, tiny } from '../art/font'
import { gold, ivory, aqua, muted, dark } from '../art/hud'
import { scene, heading, menuList, footer, ribbon } from './common'
import { cycle, type Key } from './model'
import type { Arcade } from './game'
import { persist, type Save } from './options'
import { combinedProgress, password, parsePassword } from './password'
const totals = (save: Save) => [
  (save.lessons >>> 0).toString(2).replaceAll('0', '').length,
  save.trials.length,
  save.crowns.length,
  save.unlocked.length,
  save.known.length,
  save.survival,
]
const numberText = (v: number) => (v > 9999 ? '9999+' : String(v))

export class Transfer {
  private preview?: Save
  private code: string
  constructor(private a: Arcade) {
    this.code = password(a.save)
  }
  get items() {
    return this.preview ? ['merge', 'cancelTransfer'] : ['copyProgress', 'enterProgress', 'back']
  }
  get message() {
    const a = this.a
    const label = this.preview
      ? a.t(
          'Keep both sets of unlocks and the best records.',
          'Se unen los logros y se conservan los mejores récords.',
        )
      : this.code
    return [a.label('transfer'), label, a.label(this.items[a.cursor]), a.statusTime ? a.status : ''].join('. ')
  }
  private async copy() {
    const a = this.a
    try {
      await navigator.clipboard.writeText(this.code)
      if (a.screen === 'transfer' && a.transfer === this) a.notify('Password copied', 'Clave copiada')
    } catch {
      if (a.screen !== 'transfer' || a.transfer !== this) return
      if (typeof window !== 'undefined' && window.prompt)
        window.prompt(a.t('Copy this progress password', 'Copia esta clave de progreso'), this.code)
      else a.notify('Write down the password', 'Anota la clave de la pantalla')
    }
  }
  enter(input: string) {
    const a = this.a
    const progress = parsePassword(input)
    if (!progress) {
      a.notify('Invalid password. Check all groups.', 'Clave incorrecta. Revisa todos los grupos.')
      return
    }
    const next = combinedProgress(a.save, progress)
    if (password(next) === this.code) {
      a.notify('Already included in your save', 'Tu partida ya contiene este progreso')
      return
    }
    this.preview = next
    a.statusTime = 0
    a.cursor = 0
  }
  private close() {
    if (this.preview) {
      this.preview = undefined
      this.a.cursor = 1
    } else this.a.go('settings', 16)
  }
  handle(key: Key) {
    const a = this.a
    if (key === 'back') {
      this.close()
      return
    }
    if (key === 'up' || key === 'down' || key === 'right' || key === 'left') {
      a.cursor = cycle(a.cursor + (key === 'up' || key === 'left' ? -1 : 1), this.items.length)
      return
    }
    if (key !== 'ok' && key !== 'start') return
    switch (this.items[a.cursor]) {
      case 'copyProgress':
        void this.copy()
        break
      case 'enterProgress': {
        if (typeof window === 'undefined' || !window.prompt) {
          a.notify('Paste is unavailable', 'No se puede pegar aquí')
          return
        }
        const code = window.prompt(a.t('Paste your progress password', 'Pega tu clave de progreso'))
        if (code) this.enter(code)
        break
      }
      case 'merge': {
        if (!this.preview) return
        a.save = this.preview
        this.preview = undefined
        this.code = password(a.save)
        a.cursor = 0
        if (persist(a.options, a.save)) a.notify('Progress saved', 'Progreso guardado')
        else a.notify('Session only. Copy your new password.', 'Solo esta sesión. Copia la nueva clave.', 280)
        break
      }
      default:
        this.close()
    }
  }
  draw(s: Surface) {
    const a = this.a
    scene(s, a, 191)
    heading(s, this.preview ? a.t('Review progress', 'Revisar progreso') : a.label('transfer'))
    const labels = a.l
      ? ['Lecciones', 'Retos', 'Arcade', 'Secretos', 'Fichas', 'Racha']
      : ['Lessons', 'Trials', 'Arcade', 'Secrets', 'Archive', 'Streak']
    const before = totals(a.save),
      after = totals(this.preview ?? a.save)
    s.rect(18, 25, 284, 40, dark)
    ribbon(s, 18, 24, 284, '#986085')
    for (const [i, label] of labels.entries()) {
      const x = 26 + (i % 2) * 142,
        y = 30 + Math.floor(i / 2) * 11
      tiny(s, label, x, y, muted)
      const changed = before[i] !== after[i]
      const value = (changed ? numberText(before[i]) + ' → ' : '') + numberText(after[i])
      tiny(s, value, x + 124, y, changed ? gold : ivory, 'right')
    }
    if (this.preview) {
      const wins =
        a.t('Wins', 'Victorias') + '   ' + numberText(a.save.wins) + ' → ' + numberText(this.preview.wins)
      text(s, wins, 160, 70, gold, 'center')
      tiny(s, a.t('Keep both sets of unlocks.', 'Se unen los logros de ambos.'), 160, 84, ivory, 'center')
      tiny(
        s,
        a.t('Best totals stay. Controls stay local.', 'Se conservan los máximos y tus controles.'),
        160,
        95,
        ivory,
        'center',
      )
      menuList(s, a, this.items, 114, 15, 160, 178)
    } else {
      s.rect(18, 65, 284, 25, '#18102e')
      const parts = this.code.split('-')
      text(s, parts.slice(0, 6).join('-') + '-', 160, 70, aqua, 'center')
      text(s, parts.slice(6).join('-'), 160, 81, aqua, 'center')
      tiny(
        s,
        a.t('Move your progress to another browser', 'Lleva tu progreso a otro navegador'),
        160,
        95,
        ivory,
        'center',
      )
      menuList(s, a, this.items, 109, 13, 160, 178)
    }
    footer(s, a)
  }
}
