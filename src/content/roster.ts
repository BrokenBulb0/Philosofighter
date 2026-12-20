export type Pair = [string, string]
export interface School {
  id: number
  name: Pair
  full: string
  vessel: Pair
  epithet: string
  style: Pair
  doctrine: Pair
  passive: Pair
  moves: string[]
  rival: number
  level: number
  tint: string
  hp: number
  speed: number
  power: number
  radius: number
  height: number
  lift: number
  range: number
  aggression: number
}
export const schools: School[] = []
function add(
  id: number,
  name: Pair | string,
  full: string,
  vessel: Pair,
  epithet: string,
  style: Pair,
  doctrine: Pair,
  passive: Pair,
  moves: string[],
  rival: number,
  level: number,
  tint: string,
  stats: number[],
) {
  const [hp, speed, power, radius, height, lift, range, aggression] = stats
  schools.push({
    id,
    name: typeof name === 'string' ? [name, name] : name,
    full,
    vessel,
    epithet,
    style,
    doctrine,
    passive,
    moves,
    rival,
    level,
    tint,
    hp,
    speed,
    power,
    radius,
    height,
    lift,
    range,
    aggression,
  })
}
add(
  0,
  ['Socrates', 'Sócrates'],
  'Socrates',
  ['The Student', 'El discípulo'],
  'The Interrogator',
  ['Counter', 'Contraataque'],
  ['Elenchus', 'Refutación'],
  [
    'Block a repeated technique to earn extra Logos and a Read.',
    'Bloquea una técnica repetida para ganar Logos y una lectura.',
  ],
  ['Socratic Method', 'Irony Strike', 'Aporia', 'Maieutic Counter', 'The Hemlock Verdict'],
  1,
  2,
  '#ffd065',
  [1015, 23, 101, 11, 58, 80, 46, 41],
)
add(
  1,
  ['Plato', 'Platón'],
  'Plato',
  ['The Geometer', 'La geómetra'],
  'The Idealist',
  ['Zoner', 'Distancia'],
  ['Platonism', 'Platonismo'],
  [
    'A complete barrier prepares a faster, stronger projection.',
    'Terminar una barrera prepara una proyección más rápida y potente.',
  ],
  ['Cave Shadows', 'Theory of Forms', 'Allegory Shift', 'Philosopher King', 'Beyond the Cave'],
  2,
  2,
  '#68f6eb',
  [986, 21, 99, 10, 64, 83, 105, 51],
)
add(
  10,
  'Marx',
  'Karl Marx',
  ['The Printer', 'La tipógrafa'],
  'The Revolutionary',
  ['Grappler', 'Agarres'],
  ['Materialism', 'Materialismo'],
  [
    'Keep landing blows within one second to forge extra Logos.',
    'Acierta de nuevo en un segundo para forjar Logos adicionales.',
  ],
  ['Revolution Fist', 'Class Struggle', 'Seize the Means', 'Historical Materialism', 'Workers of the World'],
  9,
  1,
  '#ff6b53',
  [1070, 19, 104, 13, 63, 75, 28, 72],
)
add(
  11,
  'Nietzsche',
  'Friedrich Nietzsche',
  ['The Climber', 'El alpinista'],
  'The Übermensch',
  ['Rushdown', 'Presión'],
  ['Genealogy', 'Genealogía'],
  [
    'Deal 14% more damage below one third Vitality.',
    'Con menos de un tercio de Vitalidad infliges un 14% más de daño.',
  ],
  ['Will to Power', 'God Is Dead', 'Eternal Recurrence', 'Beyond Good and Evil', 'Thus Spoke Zarathustra'],
  12,
  2,
  '#f79aff',
  [940, 30, 102, 10, 57, 86, 39, 88],
)
add(
  2,
  ['Aristotle', 'Aristóteles'],
  'Aristotle',
  ['The Tutor', 'El tutor'],
  'The Golden Mean',
  ['Balanced', 'Equilibrio'],
  ['Peripatetic', 'Peripatética'],
  ['Strike soon after guarding for extra Logos.', 'Golpea poco después de defenderte para ganar Logos.'],
  ['Golden Mean Strike', 'Four Causes', 'Prime Mover', 'Virtuous Guard', 'Entelechy'],
  1,
  1,
  '#ffd974',
  [1010, 24, 100, 11, 60, 81, 52, 60],
)
add(
  3,
  ['Diogenes', 'Diógenes'],
  'Diogenes of Sinope',
  ['The Stray', 'El errante'],
  'The Cynic',
  ['Trickster', 'Engaño'],
  ['Cynicism', 'Cinismo'],
  ['An uninterrupted taunt earns 29 Logos.', 'Una burla sin interrupciones otorga 29 Logos.'],
  ['Barrel Roll', 'Lantern of Truth', "Beggar's Kick", 'Public Disgrace', 'Stand Out of My Sun'],
  0,
  2,
  '#ffc478',
  [984, 26, 98, 10, 54, 83, 51, 67],
)
add(
  4,
  'Descartes',
  'René Descartes',
  ['The Scribe', 'La escriba'],
  'The Rationalist',
  ['Technical', 'Técnica'],
  ['Rationalism', 'Racionalismo'],
  ['Two perfect guards in a row grant 14 Logos.', 'Dos bloqueos perfectos seguidos otorgan 14 Logos.'],
  ['Cogito Blast', 'Cartesian Divide', 'Methodic Doubt', 'Evil Demon', 'Cogito Ergo Sum'],
  5,
  3,
  '#83cbff',
  [980, 23, 100, 10, 59, 80, 79, 50],
)
add(
  5,
  'Spinoza',
  'Baruch Spinoza',
  ['Lens Maker', 'El óptico'],
  'The Substance',
  ['Control', 'Control'],
  ['Monism', 'Monismo'],
  ['Consecutive hits against you do less damage.', 'Recibes menos daño durante un combo enemigo.'],
  ['Ethics Chain', 'Deus Sive Natura', 'Conatus', 'Geometric Order', 'Infinite Substance'],
  4,
  2,
  '#80e8bd',
  [1020, 20, 98, 11, 62, 79, 73, 44],
)
add(
  6,
  'Hume',
  'David Hume',
  ['The Host', 'El anfitrión'],
  'The Skeptic',
  ['Evasion', 'Evasión'],
  ['Empiricism', 'Empirismo'],
  ['Answer a familiar attack with a guard to gain Logos.', 'Bloquea un ataque ya visto para ganar Logos.'],
  ['Empirical Evidence', 'Broken Causality', 'Habit Loop', 'Bundle Theory', 'The Problem of Induction'],
  7,
  2,
  '#ff919d',
  [977, 27, 98, 11, 57, 82, 46, 48],
)
add(
  7,
  'Kant',
  'Immanuel Kant',
  ['The Scholar', 'La erudita'],
  'The Legislator',
  ['Defense', 'Defensa'],
  ['Criticism', 'Criticismo'],
  ['Perfect guards earn a second Read.', 'Un bloqueo perfecto vale dos lecturas.'],
  ['Categorical Imperative', 'Universal Law', 'Noumenal Shift', 'Practical Reason', 'Critique of Pure Reason'],
  6,
  2,
  '#a9dbff',
  [1030, 21, 102, 11, 61, 78, 44, 39],
)
add(
  8,
  'Rousseau',
  'Jean-Jacques Rousseau',
  ['The Botanist', 'La botánica'],
  'The Natural Man',
  ['Mobile', 'Movilidad'],
  ['Political thought', 'Filosofía política'],
  [
    'After a dash, land a hit within 30 ticks for 7 Logos.',
    'Golpea antes de 30 ticks tras correr y gana 7 Logos.',
  ],
  ['Noble Savage', 'Social Contract', 'General Will', 'Return to Nature', 'Chains of Civilization'],
  3,
  1,
  '#b7f178',
  [965, 29, 98, 10, 60, 86, 39, 73],
)
add(
  9,
  'Hegel',
  'G. W. F. Hegel',
  ['The Dean', 'El decano'],
  'The Dialectician',
  ['Combo', 'Combos'],
  ['Idealism', 'Idealismo'],
  ['The third hit of a string earns a Read and Logos.', 'El tercer golpe seguido da una lectura y Logos.'],
  ['Dialectical Strike', 'Negation', 'Sublation', 'Master and Slave', 'Absolute Spirit'],
  10,
  3,
  '#be9cff',
  [989, 24, 99, 10, 61, 80, 42, 69],
)
add(
  12,
  'Schopenhauer',
  'Arthur Schopenhauer',
  ['The Recluse', 'La solitaria'],
  'The Pessimist',
  ['Attrition', 'Desgaste'],
  ['Will', 'Voluntad'],
  ['Gain 3 extra Logos for each successful block.', 'Cada bloqueo exitoso produce 3 Logos adicionales.'],
  ['Blind Will', 'World as Representation', 'Denial of Desire', 'Pendulum of Suffering', 'The World as Will'],
  11,
  2,
  '#b2a7e4',
  [1000, 21, 100, 11, 59, 79, 86, 48],
)
add(
  13,
  'Kierkegaard',
  'Søren Kierkegaard',
  ['The Pilgrim', 'El peregrino'],
  'The Knight of Faith',
  ['High risk', 'Alto riesgo'],
  ['Existence', 'Existencia'],
  ['Landing a leap or heavy starter earns 8 Logos.', 'Abre con un salto o golpe fuerte y gana 8 Logos.'],
  ['Leap of Faith', 'Either/Or', 'Fear and Trembling', 'Existential Anxiety', 'The Knight of Faith'],
  17,
  3,
  '#84afff',
  [935, 26, 104, 10, 60, 90, 46, 72],
)
add(
  14,
  ['Confucius', 'Confucio'],
  'Confucius',
  ['The Teacher', 'El maestro'],
  'The Harmonizer',
  ['Precision', 'Precisión'],
  ['Ru tradition', 'Tradición ru'],
  [
    'Chain light, medium and heavy in order for 15 Logos.',
    'Encadena leve, medio y fuerte para ganar 15 Logos.',
  ],
  ['Harmony Wave', 'Five Relationships', 'Ritual Guard', 'Rectification of Names', 'Mandate of Heaven'],
  15,
  2,
  '#a1f5de',
  [1005, 23, 100, 10, 60, 82, 59, 56],
)
add(
  15,
  ['Laozi', 'Lao-Tsé'],
  'Laozi',
  ['The Hermit', 'La ermitaña'],
  'The Way',
  ['Flow', 'Fluidez'],
  ['Daoism', 'Daoísmo'],
  ['Guard after 45 quiet ticks to earn 8 Logos.', 'Tras 45 ticks sin atacar, bloquea y gana 8 Logos.'],
  ['Wu Wei', 'Water Form', 'Yin-Yang Palm', 'Empty Vessel', 'The Nameless Tao'],
  14,
  3,
  '#91e7ff',
  [984, 25, 99, 10, 57, 83, 53, 37],
)
add(
  16,
  'Sartre',
  'Jean-Paul Sartre',
  ['The Writer', 'La escritora'],
  'The Existentialist',
  ['Adaptive', 'Adaptación'],
  ['Existentialism', 'Existencialismo'],
  ['Three different blows in succession grant 7 Logos.', 'Tres golpes distintos seguidos aportan 7 Logos.'],
  ['Radical Freedom', 'Bad Faith', 'Being and Nothingness', 'The Look', 'Condemned to Be Free'],
  17,
  3,
  '#7ee9c7',
  [993, 24, 98, 10, 60, 82, 57, 65],
)
add(
  17,
  'Beauvoir',
  'Simone de Beauvoir',
  ['The Rebel', 'La rebelde'],
  'The Liberator',
  ['Rushdown', 'Presión'],
  ['Existentialism', 'Existencialismo'],
  ['Breaking pressure with an escape earns Logos.', 'Escapar de la presión con una salida da Logos.'],
  ['The Second Sex', 'Transcendence', 'Breaking Immanence', 'Ethics of Ambiguity', 'Becoming'],
  16,
  2,
  '#ff937d',
  [948, 29, 98, 9, 56, 87, 37, 86],
)
add(
  18,
  'Foucault',
  'Michel Foucault',
  ['The Archivist', 'El archivero'],
  'The Disciplinarian',
  ['Traps', 'Trampas'],
  ['Genealogy', 'Genealogía'],
  ['Trap hits earn a Read and 8 extra Logos.', 'Las trampas dan una lectura y 8 Logos al acertar.'],
  [
    'Panopticon',
    'Discipline and Punish',
    'Power/Knowledge',
    'Archaeology of Knowledge',
    'The Disciplinary Society',
  ],
  19,
  3,
  '#95ddf9',
  [973, 22, 98, 10, 62, 80, 101, 49],
)
add(
  19,
  'Žižek',
  'Slavoj Žižek',
  ['The Editor', 'El montador'],
  'The Parallax',
  ['Trickster', 'Engaño'],
  ['Ideology critique', 'Crítica ideológica'],
  [
    'Follow a feint with a different move to earn Logos.',
    'Tras fingir, conecta otra técnica para ganar Logos.',
  ],
  ['Ideology Critique', 'Parallax Punch', 'Lacanian Real', 'And So On', "The Pervert's Guide"],
  18,
  3,
  '#ffad81',
  [981, 25, 99, 11, 56, 81, 61, 64],
)
add(
  20,
  'Engels',
  'Friedrich Engels',
  ['The Foreman', 'El capataz'],
  'The Collaborator',
  ['Pressure', 'Presión'],
  ['Socialism', 'Socialismo'],
  ['Link two hits for 6 extra Logos.', 'Enlaza dos golpes y gana 6 Logos.'],
  ['Mill Shift', 'Joint Draft', 'Housing Question', 'Class Alliance', 'United Front'],
  10,
  2,
  '#fcab66',
  [1035, 22, 102, 12, 60, 78, 49, 72],
)
add(
  21,
  ['Pythagoras', 'Pitágoras'],
  'Pythagoras',
  ['The Lyrist', 'La música'],
  'The Number',
  ['Patterns', 'Patrones'],
  ['Pythagoreanism', 'Pitagorismo'],
  ['Every fourth successful attack grants 8 Logos.', 'Cada cuarto acierto te da 8 Logos.'],
  ['Tetractys', 'Octave', 'Transmigration', 'Harmonic Ratio', 'Music of the Spheres'],
  2,
  2,
  '#f8e989',
  [973, 22, 98, 10, 60, 82, 86, 52],
)
add(
  22,
  ['Heraclitus', 'Heráclito'],
  'Heraclitus',
  ['The Runner', 'El corredor'],
  'The Flux',
  ['Rushdown', 'Presión'],
  ['Presocratic', 'Presocrática'],
  ['Switch your attacks to build a stream of Logos.', 'Cambia de ataque para ganar Logos.'],
  ['Kindled Fire', 'River Step', 'Bow and Lyre', 'Exchange', 'Everliving Fire'],
  23,
  2,
  '#ff8b54',
  [965, 28, 99, 10, 58, 84, 48, 78],
)
add(
  23,
  ['Parmenides', 'Parménides'],
  'Parmenides',
  ['The Sage', 'El sabio'],
  'The Immutable',
  ['Defense', 'Defensa'],
  ['Eleatic', 'Eleática'],
  ['Guard without retreating for bonus Logos.', 'Bloquea sin retroceder para ganar más Logos.'],
  ['Way of Truth', 'No Passage', 'Mortal Opinion', 'Unshaken', 'Unbroken Being'],
  22,
  2,
  '#ceb6ef',
  [1060, 18, 104, 13, 65, 76, 37, 38],
)
add(
  24,
  ['Machiavelli', 'Maquiavelo'],
  'Niccolò Machiavelli',
  ['The Envoy', 'La emisaria'],
  'The Prince',
  ['Tactics', 'Táctica'],
  ['Political thought', 'Filosofía política'],
  ['Earn 8 Logos when a trap triggers far away.', 'Gana 8 Logos si una trampa acierta a distancia.'],
  ['Fox Snare', 'Lion Strike', 'Borrowed Arms', 'Fortuna', 'New Orders'],
  8,
  3,
  '#ff879b',
  [986, 25, 99, 10, 59, 82, 75, 57],
)
add(
  25,
  ['The Void', 'El Vacío'],
  'The Void',
  ['Null', 'Nulo'],
  'The Last Silence',
  ['Anomaly', 'Anomalía'],
  ['Fiction', 'Ficción'],
  ['A clean counter feeds the silence.', 'Una réplica certera alimenta el silencio.'],
  ['Negative Space', 'Event Horizon', 'Nothing Remains', 'Eclipse', 'Zero Meaning'],
  0,
  3,
  '#df88ff',
  [1005, 23, 100, 11, 62, 81, 72, 59],
)
schools.sort((a, b) => a.id - b.id)
const index = new Map(schools.map((s) => [s.id, s]))
export function school(id: number) {
  const s = index.get(id)
  if (!s) throw Error('No school ' + id)
  return s
}
