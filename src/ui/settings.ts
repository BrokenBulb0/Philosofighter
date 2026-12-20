import { levels } from '../core/difficulty'
import type { Arcade } from './game'
export function settingsRows(a: Arcade) {
  const o = a.options
  const yes = (v: boolean) => (v ? a.t('On', 'Sí') : a.t('Off', 'No'))
  return [
    [a.t('Language', 'Idioma'), a.l ? 'Español' : 'English'],
    [a.t('CPU level', 'Nivel CPU'), levels[o.difficulty].name[a.l]],
    [a.t('Music', 'Música'), o.music],
    [a.t('Effects', 'Efectos'), o.fx],
    [a.t('Announcer (EN)', 'Locutor (EN)'), o.voice],
    [a.t('Shake', 'Vibración'), o.shake],
    [a.t('Scanlines', 'Líneas'), o.scan],
    ['CRT', yes(o.crt)],
    [a.t('Reduce flashes', 'Reducir destellos'), yes(o.safe)],
    [a.t('Scale', 'Escala'), o.scale ? o.scale + 'x' : 'Auto'],
    [a.t('Touch controls', 'Controles táctiles'), ['Auto', a.t('On', 'Sí'), a.t('Off', 'No')][o.touch]],
    [a.label('keys'), '>'],
    [a.t('Time', 'Tiempo'), o.time + ' s'],
    [a.t('Rounds to win', 'Rondas para ganar'), o.rounds],
    [a.t('High contrast', 'Alto contraste'), yes(o.contrast)],
    [a.t('Contradiction', 'Contradicción'), yes(o.reads)],
    [a.label('transfer'), '>'],
    [a.label('back'), '<'],
  ] as const
}
