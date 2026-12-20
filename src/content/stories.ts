import { school, type Pair } from './roster'

/** Original fiction spoken by the vessels. No dialogue is a historical quotation. */
export interface Script {
  paths: [number, number]
  guardian: number
  challenge: Pair
  reply: Pair
  ending: Pair
}
export const stories: Script[] = []
function script(a: number, b: number, guardian: number, challenge: Pair, reply: Pair, ending: Pair) {
  stories.push({ paths: [a, b], guardian, challenge, reply, ending })
}
// These encounters are written in the same order as the school IDs.
script(
  3,
  7,
  23,
  [
    'If the wisest should rule, who will examine the wisest?',
    'Si debe gobernar el más sabio, ¿quién examinará al sabio?',
  ],
  [
    'I built a school to outlast you. You have turned up for the exam.',
    'Fundé una escuela que te sobreviviera. Y te presentas al examen.',
  ],
  [
    'The Student found a verdict waiting on the throne. He added a question mark. The court is still in session.',
    'El discípulo halló un veredicto en el trono. Le añadió signos de interrogación. El tribunal sigue en sesión.',
  ],
)
script(
  4,
  18,
  21,
  [
    'How can a city be just if we have no measure of justice?',
    '¿Cómo será justa una ciudad si carecemos de una medida de la justicia?',
  ],
  [
    'Come down to the street. We have a dispute between two neighbours.',
    'Baja a la calle. Tenemos una disputa entre dos vecinos.',
  ],
  [
    'The Geometer saw a perfect city beyond the gate. Remembering those still chained below, she took the stairs back down.',
    'La geómetra vio una ciudad perfecta tras la puerta. Recordó a los encadenados y volvió a bajar la escalera.',
  ],
)
script(
  14,
  5,
  21,
  [
    'Show me a horse that has never eaten grass or stumbled.',
    'Enséñame un caballo que jamás haya comido hierba ni tropezado.',
  ],
  [
    'First explain how you recognise a horse in this patch of shadow.',
    'Primero explica cómo reconoces un caballo en esta sombra.',
  ],
  [
    'The Tutor carried the crown to the garden. By spring its metal had become a set of tools and the school had grown a new wing.',
    'El tutor llevó la corona al jardín. En primavera su metal era un juego de herramientas y la escuela tenía un ala nueva.',
  ],
)
script(
  8,
  10,
  24,
  [
    'I have a lamp, a free afternoon and a city full of experts. Where is one honest man?',
    'Tengo una lámpara, una tarde libre y una ciudad de expertos. ¿Dónde hay un hombre honesto?',
  ],
  ['What would an honest answer look like?', '¿Qué aspecto tendría una respuesta honesta?'],
  [
    'The Stray asked for one small amendment to the universe. The throne moved three feet to the left. Sunlight fell on the steps.',
    'El errante pidió un pequeño cambio en el universo. El trono se movió un metro a la izquierda. El sol bañó las gradas.',
  ],
)
script(
  6,
  19,
  21,
  [
    'Suppose this entire contest is a dream. Who feels the bruise?',
    'Supón que este combate es un sueño. ¿Quién siente el moretón?',
  ],
  [
    'Do you need two substances to explain one aching jaw?',
    '¿Necesitas dos sustancias para explicar una sola mandíbula dolorida?',
  ],
  [
    'The Scribe drew a point at the centre of the dark. She doubted the paper, the ink and the hand. The doubt held. A world grew around it.',
    'La escriba dibujó un punto en la oscuridad. Dudó del papel, de la tinta y de la mano. La duda persistió. A su alrededor creció un mundo.',
  ],
)
script(
  15,
  12,
  23,
  ['Can a will be free if it cannot see what moves it?', '¿Es libre una voluntad que ignora lo que la mueve?'],
  ['Can a lens see the hand that polishes it?', '¿Puede una lente ver la mano que la pule?'],
  [
    'The lens maker fitted the final piece into the sky. Every fighter could see the causes of the next blow. Some lowered their guard.',
    'El óptico encajó la última pieza en el cielo. Cada rival pudo ver las causas del siguiente golpe. Algunos bajaron la guardia.',
  ],
)
script(
  4,
  2,
  24,
  [
    'The bell rang before every fight. Does it have the power to start one?',
    'La campana sonó antes de cada duelo. ¿Tiene el poder de iniciarlo?',
  ],
  ['Without a rule, could you tell what happened first?', 'Sin una regla, ¿sabrías qué ocurrió primero?'],
  [
    'The Host kept a precise record of a thousand dawns. On the next morning he drew the curtains and waited, smiling.',
    'El anfitrión registró con precisión mil amaneceres. A la mañana siguiente abrió las cortinas y esperó sonriendo.',
  ],
)
script(
  0,
  14,
  23,
  [
    'What makes this a sequence of blows, rather than a heap of sensations?',
    '¿Qué hace de esto una secuencia de golpes y no un montón de sensaciones?',
  ],
  ['One more blow may help us form a habit.', 'Quizás otro golpe nos ayude a formar un hábito.'],
  [
    'The Scholar checked the time. A law that excused only its author lay on the throne. The verdict took less than a second.',
    'La erudita miró la hora. En el trono yacía una ley que eximía solo a su autor. El veredicto tardó menos de un segundo.',
  ],
)
script(
  1,
  17,
  24,
  [
    'Who gave the first owner the right to fence off this square?',
    '¿Quién dio al primer dueño derecho a cercar esta plaza?',
  ],
  [
    'The fence was firewood by the time you finished asking.',
    'Cuando acabaste la pregunta, la cerca ya era leña.',
  ],
  [
    'The Botanist broke the seal on the charter. It passed from hand to hand until everyone had made a mark. Only then did the gate open.',
    'La botánica rompió el sello de la carta. Pasó de mano en mano hasta que todos dejaron una marca. Solo entonces se abrió la puerta.',
  ],
)
script(
  23,
  4,
  20,
  [
    'You claim to have set my thought on its feet. What holds up the ground?',
    'Dices haber puesto mi pensamiento de pie. ¿Qué sostiene el suelo?',
  ],
  ['Start with the hands that laid these stones.', 'Empieza por las manos que pusieron estas piedras.'],
  [
    'The Dean took both sides of the last dispute into the mirror. A third face looked back, carrying the scars of both.',
    'El decano llevó las dos partes del último litigio al espejo. Una tercera cara le devolvió la mirada con las cicatrices de ambas.',
  ],
)
script(
  24,
  8,
  20,
  [
    'Before we debate the spirit of this place, who built it, and who got paid?',
    'Antes de debatir el espíritu del lugar, ¿quién lo construyó y quién cobró?',
  ],
  ['Even a worker must be recognised by another.', 'También el obrero necesita el reconocimiento de otro.'],
  [
    'The Printer traced every coin in the prize to a shift in the foundry. The next tournament opened with a vote over the working day.',
    'La tipógrafa rastreó cada moneda del premio hasta un turno de fundición. El siguiente torneo empezó votando la jornada laboral.',
  ],
)
script(
  7,
  13,
  22,
  [
    'Would you choose this blow again, down to the last splinter?',
    '¿Elegirías otra vez este golpe, hasta la última astilla?',
  ],
  [
    'A second helping of pain proves only that you are hungry.',
    'Una segunda ración de dolor solo prueba que tienes hambre.',
  ],
  [
    'The Climber leaned over the abyss. Far below, another tournament began. With a laugh, the victor signed up again.',
    'El alpinista se asomó al abismo. Allá abajo empezaba otro torneo. Con una carcajada, el vencedor volvió a inscribirse.',
  ],
)
script(
  5,
  15,
  23,
  [
    'After every victory comes the need for another. Does that sound like freedom?',
    'Tras cada victoria surge la necesidad de otra. ¿Eso te parece libertad?',
  ],
  ['Ask the mountain whether it regrets the climb.', 'Pregunta a la montaña si lamenta la subida.'],
  [
    'The Recluse placed a saucer of water beside the throne. A small dog drank, lay down and slept. For a while, wanting fell quiet.',
    'La solitaria puso un plato de agua junto al trono. Un perro bebió, se tumbó y durmió. Por un rato cesó el deseo.',
  ],
)
script(
  6,
  16,
  22,
  [
    'A map of every road still leaves the first step to me.',
    'Aunque tenga un mapa de todos los caminos, el primer paso me toca a mí.',
  ],
  ['And who is allowed to walk those roads?', '¿Y a quién se le permite recorrer esos caminos?'],
  [
    'The Pilgrim found a bridge with one missing stone. The crowd held its breath. A foot reached out before certainty could arrive.',
    'El peregrino encontró un puente al que faltaba una piedra. La multitud contuvo el aliento. Un pie avanzó antes de que llegara la certeza.',
  ],
)

script(
  7,
  1,
  21,
  [
    'A bow can express respect before either of us speaks.',
    'Una reverencia puede expresar respeto antes de que hablemos.',
  ],
  [
    'The river bows to every stone without learning a single rite.',
    'El río se inclina ante cada piedra sin aprender un solo rito.',
  ],
  [
    'The Teacher bowed to the last opponent. One by one, the spectators rose. For the first time the bell followed their rhythm.',
    'El maestro saludó al último rival. Uno a uno, los espectadores se alzaron. Por primera vez la campana siguió su ritmo.',
  ],
)
script(
  8,
  5,
  22,
  [
    'Water has entered the cracks in your rules. Will you push it back?',
    'El agua ha entrado por las grietas de tus reglas. ¿Vas a empujarla?',
  ],
  ['A cup gives water its place at the table.', 'La taza le da al agua un lugar en la mesa.'],
  [
    'The Hermit left the throne empty. Rain gathered in its hollow and fed a garden without a gardener.',
    'La ermitaña dejó vacío el trono. La lluvia se acumuló en el hueco y alimentó un jardín sin jardinero.',
  ],
)
script(
  13,
  4,
  24,
  [
    'Even silence is a choice. Who will answer for yours?',
    'Incluso el silencio es una elección. ¿Quién responderá por el tuyo?',
  ],
  [
    'Some voices must cross a locked door to reach you. Where is your key?',
    'Algunas voces deben atravesar una puerta cerrada para llegar a ti. ¿Dónde está tu llave?',
  ],
  [
    'The Writer found a blank page under the crown. No instructions arrived. At dawn, the ink was still wet.',
    'La escritora halló una hoja en blanco bajo la corona. Las instrucciones jamás llegaron. Al alba la tinta seguía fresca.',
  ],
)
script(
  18,
  8,
  20,
  [
    'You call us free. Whose work made your freedom possible?',
    'Nos llamas libres. ¿De quién fue el trabajo que hizo posible tu libertad?',
  ],
  [
    'I am responsible even for what I do with that debt.',
    'Soy responsable incluso de lo que haga con esa deuda.',
  ],
  [
    'The Rebel dismantled the pedestal, stone by stone. What remained was a staircase wide enough for two.',
    'La rebelde desmontó el pedestal piedra a piedra. Quedó una escalera con sitio para dos.',
  ],
)
script(
  7,
  1,
  24,
  ['Who decided which bodies belong in this ring?', '¿Quién decidió qué cuerpos tienen lugar en esta arena?'],
  [
    'And why do we buy tickets for the privilege of being watched?',
    '¿Y por qué compramos entradas para tener el privilegio de ser vigilados?',
  ],
  [
    'The Archivist opened the tower. It was empty. The spectators kept watching one another, then, slowly, rearranged the seats.',
    'El archivero abrió la torre. Estaba vacía. Los espectadores siguieron vigilándose unos a otros y luego, despacio, movieron las butacas.',
  ],
)
script(
  16,
  6,
  20,
  [
    'A small digression. Who benefits when we call this a fair fight?',
    'Una pequeña digresión. ¿A quién le conviene llamar justo a este combate?',
  ],
  [
    'Look at the seating chart. Then tell me who can see the referee.',
    'Mira el plano de las butacas. Luego dime quién puede ver al árbitro.',
  ],
  [
    'The Editor cut the closing credits. Behind them was a second audience, furiously applauding the first. And so on.',
    'El montador cortó los créditos finales. Detrás había un segundo público que aplaudía al primero con furia. Y así sucesivamente.',
  ],
)
script(
  8,
  9,
  24,
  [
    'I have the figures from the mills. Where shall we put the first blow?',
    'Traigo las cifras de las fábricas. ¿Dónde damos el primer golpe?',
  ],
  [
    'On the ledger. We have a long night of writing ahead.',
    'En el libro de cuentas. Nos espera una noche larga de escritura.',
  ],
  [
    'The Foreman opened the gates of the mill. At the next meeting there were a thousand authors and only one spare pen.',
    'El capataz abrió las puertas de la fábrica. En la siguiente reunión hubo mil autores y una sola pluma de sobra.',
  ],
)
script(
  1,
  14,
  23,
  ['Can you hear the ratio between these two strings?', '¿Oyes la proporción entre estas dos cuerdas?'],
  [
    'First let me weigh the bronze that keeps them taut.',
    'Primero déjame pesar el bronce que las mantiene tensas.',
  ],
  [
    'The Lyrist struck the final interval. The stars changed key together. Somewhere a student began to count the rests.',
    'La música tocó el último intervalo. Las estrellas cambiaron juntas de tonalidad. En algún lugar un alumno empezó a contar los silencios.',
  ],
)
script(
  15,
  11,
  21,
  ['Strike the same spark twice. I dare you.', 'Saca dos veces la misma chispa. Si puedes.'],
  ['How do you name it twice if nothing stays?', '¿Cómo la nombras dos veces si nada permanece?'],
  [
    'The Runner carried the fire to the river. Steam rose into rain, and the first round began differently.',
    'El corredor llevó la llama al río. El vapor se volvió lluvia y la primera ronda empezó de otra manera.',
  ],
)
script(
  5,
  2,
  21,
  [
    'What is cannot step into what is not. Where would it put its foot?',
    'Lo que es no puede pisar lo que no es. ¿Dónde pondría el pie?',
  ],
  ['Watch the current. Your reflection has already left.', 'Mira la corriente. Tu reflejo ya se ha marchado.'],
  [
    'The Sage held the gate still. Past and future folded into one unbroken instant. The bell hung forever on the verge of sound.',
    'El sabio sostuvo la puerta inmóvil. Pasado y futuro se plegaron en un solo instante. La campana quedó para siempre a punto de sonar.',
  ],
)
script(
  19,
  18,
  20,
  [
    'How long can a promise hold a city when fortune changes sides?',
    '¿Cuánto protege una promesa a una ciudad cuando la fortuna cambia de bando?',
  ],
  ['It depends on who made that promise, and to whom.', 'Depende de quién la hizo y a quién.'],
  [
    'The Envoy issued one order. Open the gates before the crowd breaks them. By sunrise everyone remembered a peaceful transition.',
    'La emisaria dio una orden. Abrir las puertas antes de que cedieran. Al amanecer todo el mundo recordaba una transición pacífica.',
  ],
)
script(
  12,
  19,
  22,
  [
    'All these words. What will remain when the last echo dies?',
    'Cuántas palabras. ¿Qué quedará cuando muera el último eco?',
  ],
  ['Is that a question? Then we have already begun.', '¿Eso es una pregunta? Entonces ya hemos empezado.'],
  [
    'Null swallowed every meaning in the Agora. One small word survived, scratched into the steps. Again.',
    'Nulo devoró todos los sentidos del Ágora. Una palabra diminuta sobrevivió, grabada en las gradas. Otra.',
  ],
)

export function pathForSchool(id: number) {
  const story = stories[id]
  // When Null itself plays, the final is a mirror battle.
  return [...story.paths, school(id).rival, story.guardian, 25]
}

export const prologue: Pair = [
  'Outside time, the Agora has given ideas bodies. The victor will write a single law for every world. The bell rings. Something in the dark answers.',
  'Fuera del tiempo, el Ágora ha dado cuerpo a las ideas. Quien venza escribirá una sola ley para todos los mundos. Suena la campana. Algo responde en la oscuridad.',
]
export const invitation: Pair = [
  'The council has vanished. At the far end of the Agora there is a silence that even the gods have forgotten how to break.',
  'El consejo ha desaparecido. Al fondo del Ágora hay un silencio que hasta los dioses han olvidado romper.',
]
export function exchanges(left: number, right: number): [Pair, Pair] {
  const a = stories[left],
    b = stories[right]
  if (school(left).rival === right) return [a.challenge, a.reply]
  if (school(right).rival === left) return [b.reply, b.challenge]
  if (left === right)
    return [
      ['Which one of us is the copy?', '¿Quién de los dos es la copia?'],
      ['Ask me after the bell.', 'Pregúntamelo tras la campana.'],
    ]
  if (right === 25) return [a.challenge, b.challenge]
  return [a.challenge, b.challenge]
}
