import { Academy } from './academy'
import { Run, Bracket } from './progress'
import { Lab, Challenge } from './training'
import type { Duo, Game } from '../core/state'
import { school, schools, type Pair } from '../content/roster'
import type { Bank } from '../art/bank'
import type { Sound } from '../audio/mixer'
import type { Options, Save } from './options'
import type { CombatView } from '../art/combat'
export type Screen =
  | 'difficulty'
  | 'classroom'
  | 'graduation'
  | 'title'
  | 'menu'
  | 'select'
  | 'stage'
  | 'versus'
  | 'fight'
  | 'pause'
  | 'finish'
  | 'moves'
  | 'settings'
  | 'transfer'
  | 'keys'
  | 'loading'
  | 'credits'
  | 'error'
  | 'story'
  | 'ending'
  | 'cup'
  | 'bracket'
  | 'book'
  | 'entry'
  | 'secrets'
  | 'lab'
  | 'trial'
  | 'trialEnd'
  | 'network'
  | 'lobby'
  | 'onlineExit'
export type Mode =
  | 'academy'
  | 'arcade'
  | 'versus'
  | 'cpu'
  | 'training'
  | 'tournament'
  | 'survival'
  | 'trials'
  | 'online'
export type Key =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'ok'
  | 'back'
  | 'color'
  | 'help'
  | 'reset'
  | 'start'
  | 'more'
export const labels: Record<string, Pair> = {
  difficulty: ['Difficulty', 'Dificultad'],
  online: ['Online 1v1', '1v1 en línea'],
  network: ['Online', 'En línea'],
  lobby: ['Online room', 'Sala en línea'],
  onlineExit: ['Leave room', 'Salir de sala'],
  create: ['Invite a friend', 'Invitar a un amigo'],
  join: ['Enter a code', 'Ingresar código'],
  acceptDuel: ['Accept 1v1', 'Aceptar 1v1'],
  dismissDuel: ['Decline', 'Rechazar'],
  casual: ['Casual match', 'Partida casual'],
  server: ['Server address', 'Servidor'],
  classroom: ['Choose lesson', 'Elige una lección'],
  graduation: ['Academy results', 'Resultados de la academia'],
  academy: ['Academy', 'Academia'],
  cpu: ['Quick fight', 'Duelo rápido'],
  versus: ['Local versus', 'Versus local'],
  training: ['Training', 'Práctica'],
  settings: ['Settings', 'Opciones'],
  transfer: ['Transfer progress', 'Transferir progreso'],
  enterProgress: ['Enter password', 'Introducir clave'],
  copyProgress: ['Copy password', 'Copiar clave'],
  merge: ['Merge progress', 'Unir progreso'],
  cancelTransfer: ['Cancel', 'Cancelar'],
  credits: ['Credits', 'Créditos'],
  arcade: ['Arcade', 'Arcade'],
  moves: ['Move list', 'Técnicas'],
  resume: ['Resume', 'Continuar'],
  menu: ['Main menu', 'Menú principal'],
  again: ['Rematch', 'Revancha'],
  select: ['Fighters', 'Luchadores'],
  tournament: ['Tournament', 'Torneo'],
  book: ['Philosopedia', 'Filosopedia'],
  survival: ['Survival', 'Supervivencia'],
  trials: ['Philosophy trials', 'Retos filosóficos'],
  continue: ['Continue', 'Continuar'],
  next: ['Next', 'Siguiente'],
  restart: ['Reset position', 'Reiniciar posición'],
  lab: ['Training setup', 'Configurar práctica'],
  secrets: ['Secret fighters', 'Luchadores secretos'],
  cup4: ['4 entrants', '4 participantes'],
  cup8: ['8 entrants', '8 participantes'],
  drill: ['Combo drill', 'Practicar combo'],
  demo: ['Watch combo', 'Ver combo'],
  dummy: ['Dummy', 'Rival'],
  position: ['Position', 'Posición'],
  meter: ['Logos', 'Logos'],
  hitboxes: ['Collision boxes', 'Cajas de colisión'],
  framedata: ['Frame data', 'Fotogramas'],
  history: ['Input history', 'Historial de órdenes'],
  record: ['Record dummy', 'Grabar rival'],
  play: ['Play recording', 'Reproducir'],
  abort: ['End run', 'Terminar'],
  final: ['Final', 'Final'],
  ending: ['Epilogue', 'Epílogo'],
  start: ['Begin', 'Empezar'],
  quit: ['Quit', 'Abandonar'],
  fight: ['Debate', 'Debate'],
  title: ['Start', 'Inicio'],
  stage: ['Stage', 'Escenario'],
  trial: ['Trial', 'Prueba'],
  trialEnd: ['Result', 'Resultado'],
  story: ['Story', 'Historia'],
  finish: ['Result', 'Resultado'],
  entry: ['Archive', 'Archivo'],
  bracket: ['Bracket', 'Cuadro'],
  cup: ['Tournament', 'Torneo'],
  pause: ['Pause', 'Pausa'],
  loading: ['Loading', 'Cargando'],
  chapter: ['Chapter', 'Capítulo'],
  unlocked: ['Unlocked', 'Desbloqueado'],
  error: ['Error', 'Error'],
  retry: ['Retry', 'Reintentar'],
  keys: ['Controls', 'Controles'],
  back: ['Back', 'Volver'],
  exit: ['Exit', 'Salir'],
}
export const mainItems = [
  'cpu',
  'arcade',
  'versus',
  'online',
  'academy',
  'training',
  'survival',
  'trials',
  'tournament',
  'book',
  'settings',
  'credits',
] as const
export const cycle = (n: number, len: number) => ((n % len) + len) % len
export interface Zone {
  x: number
  y: number
  w: number
  h: number
  fn: () => void
}
export class Model {
  screen: Screen = 'title'
  mode: Mode = 'cpu'
  age = 0
  clock = 0
  cursor = 0
  page = 0
  choices: Duo<number> = [0, 11]
  palettes: Duo<number> = [0, 0]
  pick = 0
  stage = 26
  game?: Game
  run = new Run(0, 0)
  cup = new Bracket()
  lab = new Lab()
  trial = new Challenge()
  academy = new Academy()
  device: 'keys' | 'pad' | 'touch' = 'keys'
  entry = 0
  newFighters: number[] = []
  perfect = false
  get sideLabel() {
    if (this.mode === 'tournament') return 'P' + (this.cup.entrants.length + 1)
    if (!this.pick) return 'P1'
    return this.mode === 'cpu' ? 'CPU' : this.mode === 'training' ? this.t('DUMMY', 'RIVAL') : 'P2'
  }
  movingFrom: Screen = 'menu'
  fromSettings: Screen = 'menu'
  keySide = 0
  binding = -1
  boxes = false
  data = false
  debug = false
  fps = 0
  zones: Zone[] = []
  status = ''
  statusTime = 0
  inputLog: string[] = []
  constructor(
    public bank: Bank,
    public sound: Sound,
    public options: Options,
    public save: Save,
    public combat: CombatView,
  ) {}
  get roster() {
    return schools.filter((s) => s.id < 20 || this.save.unlocked.includes(s.id))
  }
  get l() {
    return this.options.lang
  }
  t(a: string, b: string) {
    return this.l ? b : a
  }
  label(key: string) {
    return labels[key]?.[this.l] || key
  }
  get active() {
    return school(this.choices[this.pick])
  }
  zone(x: number, y: number, w: number, h: number, fn: () => void) {
    this.zones.push({ x, y, w, h, fn })
  }
}
