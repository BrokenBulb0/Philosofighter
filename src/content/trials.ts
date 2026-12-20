import { type Pair } from './roster'
import { B } from '../core/buttons'
import { type Game, type Unit, px, U, technique } from '../core/state'
import { M } from '../core/moves'

type Check = (g: Game, p: Unit, d: Unit) => boolean
export interface Trial {
  title: Pair
  prompt: Pair
  hint: Pair
  gap: number
  attack: boolean
  clear: Check
}
export const trials: Trial[] = []
function test(title: Pair, prompt: Pair, hint: Pair, gap: number, attack: boolean, clear: Check) {
  trials.push({ title, prompt, hint, gap, attack, clear })
}
const event = (g: Game, id: string) => g.events.some((e) => e.id === id && e.side === 0)
const connected = (g: Game, p: Unit) =>
  p.lastHit === g.tick && g.events.some((e) => e.side === 0 && e.amount > 0)
const hit = (p: Unit, move: M) => p.variety.at(-1) === move
const counter = (g: Game) => event(g, 'counter')
test(
  ['The next question', 'La siguiente pregunta'],
  ['Turn their punch into a reply.', 'Convierte su golpe en una réplica.'],
  ['Use neutral ART as the fist draws back.', 'Usa ART sin dirección al ver el puño atrás.'],
  32,
  true,
  counter,
)
test(
  ['Behind the shadow', 'Tras la sombra'],
  ['Charge a barrier, then land an empowered Form.', 'Prepara la barrera y acierta con la Forma.'],
  ['↓ ART, wait for FORM, then → ART.', '↓ ART, espera FORMA, luego → ART.'],
  115,
  false,
  (g, p) => p.ex && hit(p, M.S2) && connected(g, p),
)
test(
  ['The mean', 'El término medio'],
  ['Find the ideal distance for Golden Mean Strike.', 'Busca la distancia justa para Golden Mean Strike.'],
  ['Stand at 34 to 46 pixels and press ART.', 'A 34-46 píxeles, pulsa ART.'],
  40,
  false,
  (g, p, d) => hit(p, M.S1) && connected(g, p) && Math.abs(Math.abs(px(p.x - d.x)) - 40) <= 6,
)
test(
  ['A public gesture', 'Un gesto público'],
  ['Finish a provocation in the open.', 'Termina una provocación al aire libre.'],
  ['↓ ART or the Taunt button.', '↓ ART o el botón de burla.'],
  94,
  false,
  (g, p) => event(g, 'focus') && technique(p).kind === 'taunt',
)
test(
  ['Methodical doubt', 'Duda metódica'],
  ['Perfect guard two strikes in a row.', 'Logra dos bloqueos perfectos seguidos.'],
  ['Tap GUARD just before each fist arrives.', 'Toca GUARD justo antes de cada golpe.'],
  31,
  true,
  (g) => event(g, 'focus') && event(g, 'perfect'),
)
test(
  ['Conatus', 'Conatus'],
  ['Resist a hit through Conatus.', 'Resiste un golpe mediante Conatus.'],
  ['Tap ← ART, then release both buttons.', 'Pulsa ← ART y suelta los dos botones.'],
  32,
  true,
  (g) => event(g, 'armor'),
)
test(
  ['The force of habit', 'La fuerza del hábito'],
  ['Guard the same attack twice.', 'Defiende dos veces el mismo golpe.'],
  ['Keep holding GUARD. Observe the repeat.', 'Mantén GUARD y observa la repetición.'],
  31,
  true,
  (g) => event(g, 'pattern'),
)
test(
  ['A precise second', 'Un segundo preciso'],
  ['Earn two Reads from one perfect guard.', 'Gana dos lecturas con un bloqueo perfecto.'],
  ['Tap GUARD just before the punch lands.', 'Toca GUARD justo antes del impacto.'],
  31,
  true,
  (g, p) => event(g, 'perfect') && p.reads >= 2,
)
test(
  ['Born to run', 'Nacido para correr'],
  ['Hit within 30 ticks after a dash.', 'Golpea en los 30 ticks tras una carrera.'],
  ['DASH forward, then ART.', 'DASH adelante y luego ART.'],
  82,
  false,
  (g, p) => connected(g, p) && event(g, 'focus'),
)
test(
  ['The third term', 'El tercer término'],
  ['Link three hits in a single combo.', 'Encadena tres golpes en un combo.'],
  ['Use ART at close range.', 'Usa ART desde cerca.'],
  31,
  false,
  (_g, p) => p.maxChain >= 3,
)
test(
  ['Change sides', 'Cambia de lado'],
  ['Reverse positions with Class Struggle.', 'Cambia posiciones con Class Struggle.'],
  ['→ ART at close range.', '→ ART desde cerca.'],
  28,
  false,
  (g, p, d) => event(g, 'throw') && p.x > d.x,
)
test(
  ['The summit', 'La cima'],
  ['Hold Will to Power to its maximum and hit.', 'Carga Will to Power al máximo y golpea.'],
  ['Hold ART until the blow comes out.', 'Mantén ART hasta que salga el golpe.'],
  49,
  false,
  (g, p) => hit(p, M.S1) && p.charge === 26 && connected(g, p),
)
test(
  ['Refusal', 'Renuncia'],
  ['Deny a blow with Denial of Desire.', 'Frena un golpe con Denial of Desire.'],
  ['Use ← ART just as the dummy starts.', 'Pulsa ← ART al arrancar el rival.'],
  30,
  true,
  (g, p) => p.move === M.S3 && p.act === 'attack' && event(g, 'perfect'),
)
test(
  ['No guarantee', 'Sin garantías'],
  ['Connect a Leap of Faith.', 'Conecta Leap of Faith.'],
  ['Press ART at medium range.', 'Pulsa ART a media distancia.'],
  74,
  false,
  (_, p) => hit(p, M.S1),
)
test(
  ['The five bonds', 'Los cinco vínculos'],
  ['Complete Five Relationships.', 'Completa Five Relationships.'],
  ['→ ART at close range. Land all five hits.', '→ ART desde cerca. Acierta los cinco golpes.'],
  30,
  false,
  (_, p) => p.maxChain >= 5,
)
test(
  ['Without forcing', 'Sin forzar'],
  ['Use the force of the incoming punch.', 'Utiliza la fuerza del golpe entrante.'],
  ['ART just before contact.', 'ART justo antes del impacto.'],
  31,
  true,
  (g, p) => counter(g) && p.lastArt === M.S1,
)
test(
  ['Choice', 'Elección'],
  ['Change stance, then connect a different art.', 'Cambia de postura y acierta con otro arte.'],
  ['ART, wait for II, then ← ART.', 'ART, espera II y luego ← ART.'],
  47,
  false,
  (g, p) => !!p.posture && hit(p, M.S3) && connected(g, p),
)
test(
  ['Room to act', 'Margen de acción'],
  ['Escape pressure using Breaking Immanence.', 'Huye de la presión con Breaking Immanence.'],
  ['Hold GUARD early. On block, tap ← ART.', 'Mantén GUARD. Al bloquear, toca ← ART.'],
  31,
  true,
  (g, p) => hit(p, M.S3) && p.ex && connected(g, p),
)
test(
  ['Field of vision', 'Campo de visión'],
  ['Place a Panopticon under the opponent.', 'Coloca Panopticon bajo el rival.'],
  ['At 77 pixels use neutral ART.', 'A 77 píxeles usa ART sin dirección.'],
  77,
  false,
  (_, p) => hit(p, M.S1) && p.reads > 0,
)
test(
  ['Another angle', 'Otro ángulo'],
  ['Strike from the far side with Parallax Punch.', 'Conecta Parallax Punch desde el otro lado.'],
  ['Inside 50 pixels, use → ART.', 'A menos de 50 píxeles pulsa → ART.'],
  37,
  false,
  (_, p, d) => p.x > d.x && hit(p, M.S2),
)
test(
  ['Joint work', 'Trabajo conjunto'],
  ['Connect both strikes of Joint Draft.', 'Acierta los dos golpes de Joint Draft.'],
  ['Use → ART within arm’s reach.', 'Usa → ART al alcance del brazo.'],
  29,
  false,
  (_, p) => p.maxChain >= 2 && hit(p, M.S2),
)
test(
  ['Count four', 'Cuenta cuatro'],
  ['Land four successful strikes.', 'Logra cuatro aciertos.'],
  ['Repeat → ART twice, with a brief pause.', 'Repite → ART dos veces, con una pausa.'],
  30,
  false,
  (_, p) => p.momentum >= 4,
)
test(
  ['Two currents', 'Dos corrientes'],
  ['Land two different attacks quickly.', 'Acierta dos ataques distintos con rapidez.'],
  ['Link a light punch into a medium one.', 'Enlaza un puño leve y uno medio.'],
  31,
  false,
  (_, p) => p.variety.length > 1 && p.variety.at(-2) !== p.variety.at(-1) && p.maxChain >= 2,
)
test(
  ['Hold still', 'Inmovilidad'],
  ['Guard a strike without stepping back.', 'Bloquea un golpe sin retroceder.'],
  ['Hold the GUARD button.', 'Mantén el botón GUARD.'],
  31,
  true,
  (g, p) => !!(p.key & B.Guard) && (event(g, 'block') || event(g, 'perfect')),
)
test(
  ['The snare', 'La trampa'],
  ['Land a trap more than 50 pixels away.', 'Acierta una trampa a más de 50 píxeles.'],
  ['Use ART just outside throwing range.', 'Usa ART apenas fuera del alcance del agarre.'],
  59,
  false,
  (_, p, d) => hit(p, M.S1) && Math.abs(p.x - d.x) > 50 * U,
)
test(
  ['Negative space', 'Espacio negativo'],
  ['Project a hole in the world and hit.', 'Proyecta un agujero en el mundo y acierta.'],
  ['Use ART from a distance.', 'Usa ART desde lejos.'],
  126,
  false,
  (_, p) => hit(p, M.S1),
)

export function trialSetup(g: Game) {
  const t = trials[g.players[0].id]
  g.players[0].x = (192 - Math.floor(t.gap / 2)) * U
  g.players[1].x = g.players[0].x + t.gap * U
}
/** The cue follows simulation time so hitstop never distorts the rhythm. */
export function cue(g: Game) {
  return (g.tick + 55) % 100
}
export function trialInput(g: Game) {
  const t = trials[g.players[0].id]
  if (!t.attack) return 0
  const [p, d] = g.players
  const gap = px(Math.abs(p.x - d.x))
  if (gap > 33) return d.x > p.x ? B.Left : B.Right
  return cue(g) === 0 ? B.MP : 0
}
