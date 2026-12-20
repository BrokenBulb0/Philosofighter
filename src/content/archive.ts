// Text pairs follow [English, Spanish]. Record order and move slots follow the roster.
// The four named techniques precede the ultimate. Narrative material is original.
// See docs/SOURCES.md for provenance, uncertainties and reading guides.
export type Pair = [string, string]

export type Entry = {
  dates: string
  school: Pair
  bio: Pair
  works: Pair
  concept: Pair
  link: Pair
  icon: Pair
  moves: Pair[]
  sources: string[]
}

export const archive: Entry[] = [
  // 1. Sócrates
  {
    dates: '469-399 BCE',
    school: ['Socratic inquiry', 'Examen socrático'],
    bio: [
      'An Athenian who questioned his fellow citizens about virtue. Tried for impiety and corrupting the young, he was sentenced to death in 399 BCE.',
      'Ateniense que interrogaba a sus conciudadanos sobre la virtud. Lo condenaron a muerte en 399 a. C. por impiedad y por corromper a los jóvenes.',
    ],
    works: [
      "He left no writings. Read Plato's Apology, Theaetetus and Phaedo alongside Xenophon's Memorabilia.",
      'No dejó escritos. Se puede leer la Apología, el Teeteto y el Fedón de Platón junto con los Recuerdos de Sócrates de Jenofonte.',
    ],
    concept: [
      'If courage is standing firm, can a retreat ever be brave? A single counterexample can force a speaker to rethink a definition.',
      'Si el valor consiste en resistir, ¿puede ser valiente una retirada? Un solo contraejemplo puede obligar a revisar una definición.',
    ],
    link: [
      'Plato wrote him into dialogues. Xenophon defended his memory. Aristophanes turned him into a comic target. Their portraits diverge.',
      'Platón lo hizo personaje de diálogos. Jenofonte defendió su memoria. Aristófanes lo convirtió en blanco de la comedia. Sus retratos difieren.',
    ],
    icon: [
      'Ancient accounts liken him to a satyr with a snub nose. Later sculptors gave him the bearing of a sage.',
      'Fuentes antiguas lo comparan con un sátiro de nariz chata. Escultores posteriores le dieron porte de sabio.',
    ],
    moves: [
      [
        'An answer becomes the premise of the next question. The counter uses the opening you gave it.',
        'Tu respuesta da pie a otra pregunta. El contraataque aprovecha la apertura que tú le diste.',
      ],
      [
        'A feint plays on the gap between professed ignorance and a sharp line of questioning.',
        'La finta explota la distancia entre declararse ignorante y preguntar con agudeza.',
      ],
      [
        'Aporia is a dead end in an argument. Here it arrests a move mid-thought.',
        'La aporía es un callejón sin salida en el argumento. Aquí deja un golpe a medio pensar.',
      ],
      [
        'In the Theaetetus the questioner helps others give birth to ideas. Pressure delivers a reply.',
        'En el Teeteto, quien pregunta ayuda a dar a luz ideas. La presión del rival alumbra la réplica.',
      ],
      [
        "The cup recalls Plato's account of the execution. The retaliation belongs to the arena.",
        'La copa remite a la ejecución narrada por Platón. La represalia pertenece al juego.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/socrates/',
      'https://plato.stanford.edu/entries/plato-theaetetus/',
      'https://museum.classics.cam.ac.uk/collections/casts/socrates',
    ],
  },
  // 2. Platón
  {
    dates: 'c. 429-347 BCE',
    school: ['Academy', 'Academia'],
    bio: [
      'An Athenian writer who founded the Academy. His dialogues stage arguments over knowledge, desire and how a city should be governed.',
      'Escritor ateniense que fundó la Academia. Sus diálogos escenifican debates sobre el saber, el deseo y el gobierno de la ciudad.',
    ],
    works: ['Republic, Symposium, Phaedo, Parmenides.', 'República, Banquete, Fedón, Parménides.'],
    concept: [
      'A pair of sticks may look equal from here and unequal up close. What is the equality by which we judge both appearances? The Phaedo asks about that standard.',
      'Dos palos pueden parecer iguales de lejos y desiguales de cerca. ¿Qué igualdad sirve para juzgar ambas apariencias? El Fedón pregunta por ese criterio.',
    ],
    link: [
      "His Socrates defends the Forms in several dialogues. In Parmenides, an older thinker puts a young Socrates' account to the test.",
      'Su Sócrates defiende las Formas en varios diálogos. En el Parménides, un pensador mayor pone a prueba la versión de un joven Sócrates.',
    ],
    icon: [
      'The Cambridge cast reproduces a Roman portrait on a pillar. Similar heads suggest a shared Greek model, now lost.',
      'El vaciado de Cambridge reproduce un retrato romano sobre un pilar. Varias cabezas semejantes sugieren un modelo griego común, hoy perdido.',
    ],
    moves: [
      [
        'Prisoners take shadows for reality. In this cave even a shadow can hurt.',
        'Los presos toman sombras por realidades. En esta cueva una sombra también hiere.',
      ],
      [
        'Geometry lends a visible outline to Forms such as equality that the eyes alone cannot grasp.',
        'La geometría da contorno visible a Formas como la igualdad, que la vista sola no capta.',
      ],
      [
        "A shift in viewpoint echoes the prisoner's painful turn toward the light.",
        'El cambio de perspectiva evoca el penoso giro del cautivo hacia la luz.',
      ],
      [
        'A barrier imagines the protection of a city entrusted to rulers trained in philosophy.',
        'La barrera imagina la protección de una ciudad confiada a gobernantes formados en filosofía.',
      ],
      [
        'The ascent recasts education as a change in what the soul can see. Can you bear the sun?',
        'El ascenso muestra la educación como un cambio en la mirada del alma. ¿Soportarás el sol?',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/plato/',
      'https://plato.stanford.edu/entries/plato-ethics-politics/',
      'https://museum.classics.cam.ac.uk/collections/casts/plato',
    ],
  },
  // 3. Aristóteles
  {
    dates: '384-322 BCE',
    school: ['Lyceum', 'Liceo'],
    bio: [
      'Born in Stagira, he studied in Athens and observed marine life on Lesbos. At the Lyceum he pursued questions from logic to animal anatomy.',
      'Nació en Estagira, estudió en Atenas y observó la vida marina en Lesbos. En el Liceo investigó cuestiones que iban de la lógica a la anatomía animal.',
    ],
    works: [
      'Nicomachean Ethics, Physics, Metaphysics, Parts of Animals.',
      'Ética a Nicómaco, Física, Metafísica, Partes de los animales.',
    ],
    concept: [
      'Courage can lie between cowardice and rashness. Finding the right response depends on the danger, the person and the moment.',
      'El valor puede hallarse entre cobardía y temeridad. La respuesta apropiada depende del peligro, de la persona y del momento.',
    ],
    link: [
      "He spent years at Plato's Academy, then questioned how separate Forms could explain change in the things around us.",
      'Pasó años en la Academia de Platón. Luego cuestionó cómo unas Formas separadas podrían explicar los cambios de las cosas que nos rodean.',
    ],
    icon: [
      "A Roman marble head in Vienna gives him a short beard and wavy hair. Its Greek model and the sculptor's identity remain uncertain.",
      'Una cabeza romana de mármol en Viena lo muestra con barba corta y pelo ondulado. Su modelo griego y la identidad del escultor siguen en duda.',
    ],
    moves: [
      [
        'The precise strike seeks the mean suited to this encounter. Arithmetic alone cannot decide it.',
        'El golpe busca el término medio adecuado para este duelo. La aritmética por sí sola no basta.',
      ],
      [
        'Four impacts ask about matter, form, source of change and end. Why this statue? Why here?',
        'Cuatro golpes preguntan por materia, forma, origen del cambio y fin. ¿Por qué esta estatua?',
      ],
      [
        'The projectile jokes about a mover that can set other things in motion while remaining still.',
        'El disparo juega con un motor que mueve otras cosas sin moverse él mismo.',
      ],
      [
        'Repeated practice turns a well-timed choice into a stable habit of action.',
        'La práctica repetida convierte una decisión oportuna en una disposición estable a actuar.',
      ],
      [
        "A capacity finds its exercise, like a musician actually playing. The fighter's power takes form.",
        'Una capacidad se ejerce, como cuando el músico toca. El poder del luchador toma forma.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/aristotle/',
      'https://plato.stanford.edu/entries/aristotle-ethics/',
      'https://plato.stanford.edu/entries/aristotle-metaphysics/',
      'https://resources.metmuseum.org/resources/metpublications/pdf/Pergamon_and_the_Hellenistic_Kingdoms_of_the_Ancient_World.pdf#page=133',
    ],
  },
  // 4. Diógenes de Sinope
  {
    dates: 'c. 404-323 BCE',
    school: ['Cynicism', 'Cinismo'],
    bio: [
      'An exile from Sinope, remembered in stories set in Athens and Corinth. His poverty and public provocations tested how much a good life requires.',
      'Exiliado de Sinope, protagoniza relatos ambientados en Atenas y Corinto. Su pobreza y sus provocaciones ponían a prueba cuánto exige una vida buena.',
    ],
    works: [
      'His authorship is disputed. Read Diogenes Laertius, Lives of Eminent Philosophers, book VI.',
      'Se discute si escribió. Véase Diógenes Laercio, Vidas de los filósofos ilustres, libro VI.',
    ],
    concept: [
      'Imagine losing your home and rank. How much freedom could you recover by training yourself to need less? Cynic practice put this question in the street.',
      'Imagina perder tu casa y tu rango. ¿Cuánta libertad recobrarías si aprendieras a necesitar menos? La práctica cínica llevó esa pregunta a la calle.',
    ],
    link: [
      'Anecdotes pit him against Plato. His way of life also takes the Socratic scrutiny of convention to startling lengths.',
      'Las anécdotas lo enfrentan a Platón. Su manera de vivir lleva el examen socrático de las convenciones hasta consecuencias insólitas.',
    ],
    icon: [
      'In 1860 Gérôme painted him among dogs by a clay jar. The dogs recall a Greek word for doglike, the root of Cynic.',
      'En 1860 Gérôme lo pintó entre perros junto a una tinaja. Los perros recuerdan la raíz griega de cínico, asociada a lo canino.',
    ],
    moves: [
      [
        'The rolling barrel is a stage prop. Ancient tradition gives him a large pottery jar as shelter.',
        'El barril rodante es utilería. La tradición antigua le atribuye una gran tinaja como refugio.',
      ],
      [
        'A lamp at noon searches for a human worthy of the name. What will it reveal about a feint?',
        'Una lámpara a mediodía busca a alguien digno de llamarse humano. ¿Qué revelará de una finta?',
      ],
      [
        'The low kick gives leverage to someone the city looks down on.',
        'La patada baja da ventaja a alguien a quien la ciudad mira por encima del hombro.',
      ],
      [
        'A risky taunt asks who gets to decide what counts as shameful.',
        'Una burla arriesgada pregunta quién decide qué da vergüenza.',
      ],
      [
        'In a famous anecdote all he asks of Alexander is to stop blocking his sunlight.',
        'Según una anécdota célebre, solo pide a Alejandro que deje de taparle el sol.',
      ],
    ],
    sources: [
      'https://iep.utm.edu/diogenes-of-sinope/',
      'https://art.thewalters.org/object/37.131/',
      'https://art.thewalters.org/object/48.1493/',
    ],
  },
  // 5. René Descartes
  {
    dates: '1596-1650',
    school: ['Rationalism', 'Racionalismo'],
    bio: [
      'A French philosopher and mathematician who worked for years in the Dutch Republic. He joined algebra to geometry and investigated optics.',
      'Filósofo y matemático francés que trabajó durante años en las Provincias Unidas. Relacionó álgebra y geometría e investigó la óptica.',
    ],
    works: [
      'Discourse on the Method, Geometry, Meditations on First Philosophy, Passions of the Soul.',
      'Discurso del método, Geometría, Meditaciones metafísicas, Las pasiones del alma.',
    ],
    concept: [
      'Suppose every sight and sound deceives me. While I entertain that possibility, I cannot doubt that I exist as the one thinking it.',
      'Supongamos que me engaña cuanto veo y oigo. Mientras considero esa posibilidad, no puedo dudar de que existo como quien la piensa.',
    ],
    link: [
      'Elisabeth of Bohemia pressed him on a problem. How can a mind without spatial extension set a body in motion?',
      'Isabel de Bohemia insistió en una dificultad. ¿Cómo podría una mente sin extensión espacial poner un cuerpo en movimiento?',
    ],
    icon: [
      'The Louvre lists its famous portrait as a copy after a lost work by Frans Hals. Even the original image raises a question of certainty.',
      'El Louvre cataloga su famoso retrato como copia de una obra perdida de Frans Hals. Hasta su imagen plantea un problema de certeza.',
    ],
    moves: [
      [
        'The shot starts from a first certainty. Even the act of doubting requires a thinker.',
        'El disparo nace de una certeza primera. Incluso dudar requiere a alguien que piense.',
      ],
      [
        'The split stages a real distinction Descartes draws between thinking and extended things.',
        'La división escenifica la distinción real entre cosa pensante y cosa extensa.',
      ],
      [
        'The feint suspends commitment, much as methodical doubt holds back assent.',
        'La finta demora la decisión, como la duda metódica suspende el asentimiento.',
      ],
      [
        'The decoy embodies a thought experiment. Could a cunning deceiver fool even a mathematician?',
        'El señuelo encarna un experimento mental. ¿Podría un genio maligno engañar hasta a un matemático?',
      ],
      [
        'A grid links the certainty of the cogito to a different achievement, analytic geometry.',
        'La cuadrícula enlaza la certeza del cogito con otro logro, la geometría analítica.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/descartes/',
      'https://plato.stanford.edu/entries/elisabeth-bohemia/',
      'https://collections.louvre.fr/en/ark%3A/53355/cl010062106',
    ],
  },
  // 6. Baruch Spinoza
  {
    dates: '1632-1677',
    school: ['Rationalism', 'Racionalismo'],
    bio: [
      "Raised in Amsterdam's Portuguese Jewish community, he was expelled from it in 1656. He ground lenses and spent his last years in The Hague.",
      'Creció en la comunidad judía portuguesa de Ámsterdam, que lo expulsó en 1656. Pulía lentes y pasó sus últimos años en La Haya.',
    ],
    works: [
      "Ethics, Theological-Political Treatise, Descartes' Principles of Philosophy.",
      'Ética, Tratado teológico-político, Principios de filosofía de Descartes.',
    ],
    concept: [
      'One substance, God or Nature, expresses itself in many ways. Our minds and bodies are finite ways in which that one reality exists.',
      'Una sustancia, Dios o la Naturaleza, se expresa de muchas maneras. Nuestras mentes y cuerpos son modos finitos de existir de esa misma realidad.',
    ],
    link: [
      "He explained Descartes' principles to readers, then developed an account of thought and extension as attributes of one substance.",
      'Expuso los principios de Descartes y desarrolló una teoría del pensamiento y la extensión como atributos de una sola sustancia.',
    ],
    icon: [
      "Arendzen's etching, used in an 1882 edition, bears witness to a later portrait tradition. The lens grinder's trade is independently documented.",
      'El grabado de Arendzen, usado en una edición de 1882, pertenece a una tradición tardía. El oficio de pulidor de lentes se conoce por otras fuentes.',
    ],
    moves: [
      [
        'The chain links propositions in the Ethics, where demonstrations build on previous results.',
        'La cadena enlaza proposiciones de la Ética, cuyas demostraciones se apoyan en pasos anteriores.',
      ],
      [
        'A natural force evokes the identity of God and Nature. Nothing acts from outside nature.',
        'Una fuerza natural evoca la identidad de Dios y la Naturaleza. Nada actúa desde fuera de ella.',
      ],
      [
        'Temporary resistance evokes the striving of each thing to persist in its being.',
        'La resistencia temporal evoca el esfuerzo de cada cosa por perseverar en su ser.',
      ],
      [
        'The trap gives spatial form to the way a conclusion follows from its premises.',
        'La trampa dibuja en el espacio cómo se sigue una conclusión de sus premisas.',
      ],
      [
        'The arena shows its unity. The two rivals were modes of the same substance all along.',
        'La arena revela su unidad. Ambos rivales eran desde el principio modos de una misma sustancia.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/spinoza/',
      'https://spinozahuis.nl/en/permanent-exhibition/',
      'https://www.rijksmuseum.nl/en/collection/object/Portret-van-Spinoza--b9dd0dda2ce3829991a09932a9e3a03e',
    ],
  },
  // 7. David Hume
  {
    dates: '1711-1776',
    school: ['Empiricism', 'Empirismo'],
    bio: [
      'Edinburgh philosopher, essayist and historian of the Scottish Enlightenment. He sought to study human nature through experience and observation.',
      'Filósofo, ensayista e historiador de Edimburgo, figura de la Ilustración escocesa. Quiso estudiar la naturaleza humana mediante la experiencia y la observación.',
    ],
    works: [
      'A Treatise of Human Nature, An Enquiry Concerning Human Understanding, The History of England.',
      'Tratado de la naturaleza humana, Investigación sobre el entendimiento humano, Historia de Inglaterra.',
    ],
    concept: [
      'After a hundred sparks have lit a fire, we expect the next to do the same. Habit explains our confidence. Can any proof guarantee that next flame?',
      'Tras ver cien chispas encender el fuego esperamos que la siguiente haga lo mismo. La costumbre explica nuestra confianza. ¿Puede alguna prueba garantizar esa llama?',
    ],
    link: [
      'Kant understood Hume as challenging the necessity of causal relations. His answer became part of the critical project.',
      'Kant leyó a Hume como un desafío a la necesidad de las relaciones causales. Su respuesta pasó a formar parte del proyecto crítico.',
    ],
    icon: [
      "In Allan Ramsay's portrait he wears an embroidered waistcoat and a fashionable turban. The usual formal wig is missing.",
      'En el retrato de Allan Ramsay lleva chaleco bordado y turbante a la moda. Ha dejado de lado su peluca formal.',
    ],
    moves: [
      [
        'The counter takes its cue from what has actually been observed.',
        'La réplica toma como indicio lo observado en el duelo.',
      ],
      [
        'A delayed blow disturbs the timing you expected. Hume questioned how we infer necessity.',
        'Un golpe tardío altera el ritmo previsto. Hume preguntó cómo inferimos la necesidad.',
      ],
      [
        'Repetition trains the mind to expect another blow. Can that expectation itself be exploited?',
        'La repetición acostumbra a esperar otro golpe. ¿Se puede aprovechar esa expectativa?',
      ],
      [
        'Afterimages turn a succession of perceptions into the appearance of a single self.',
        'Imágenes residuales convierten una sucesión de percepciones en la apariencia de un yo único.',
      ],
      [
        'The next attack breaks a familiar pattern. Past regularity alone supplies no logical guarantee.',
        'El ataque rompe una pauta conocida. La regularidad pasada por sí sola no ofrece garantía lógica.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/hume/',
      'https://plato.stanford.edu/entries/induction-problem/',
      'https://plato.stanford.edu/entries/kant-hume-causality/',
      'https://www.nationalgalleries.org/art-and-artists/60610/david-hume-1711-1776-historian-and-philosopher',
    ],
  },
  // 8. Immanuel Kant
  {
    dates: '1724-1804',
    school: ['Critical philosophy', 'Filosofía crítica'],
    bio: [
      'A professor in Königsberg, Prussia, he asked about the limits of knowledge, the authority of moral duties and the possibility of freedom.',
      'Profesor en Königsberg, Prusia, investigó los límites del saber, la autoridad de los deberes morales y la posibilidad de la libertad.',
    ],
    works: [
      'Critique of Pure Reason, Groundwork of the Metaphysics of Morals, Critique of Practical Reason.',
      'Crítica de la razón pura, Fundamentación de la metafísica de las costumbres, Crítica de la razón práctica.',
    ],
    concept: [
      'Before making a false promise, ask if you could will its rule for everyone. If no one could trust a promise, would this trick still work?',
      'Antes de prometer en falso, pregúntate si podrías querer esa regla para todos. Si nadie pudiera confiar en una promesa, ¿seguiría funcionando el engaño?',
    ],
    link: [
      'In response to Hume, Kant argued that a causal rule helps make experience of an objective sequence of events possible.',
      'Frente a Hume, Kant defendió que una regla causal hace posible experimentar una sucesión objetiva de acontecimientos.',
    ],
    icon: [
      'Mainz researchers catalogue two versions of a portrait by Döbler from around 1791. The watch in this game is a comic prop.',
      'Investigadores de Maguncia catalogan dos versiones de un retrato de Döbler de hacia 1791. El reloj del juego es un recurso cómico.',
    ],
    moves: [
      [
        'The strike evokes a demand that holds regardless of what one happens to want.',
        'El golpe evoca una exigencia que rige al margen de nuestros deseos del momento.',
      ],
      [
        'The barrier tests a rule. Could I will that anyone in my situation act on that maxim?',
        'La barrera pone a prueba una regla. ¿Podría querer que cualquiera en mi situación siga esa máxima?',
      ],
      [
        'An evasion plays with the limit of sensible knowledge. A noumenon is no secret location.',
        'La evasión juega con el límite del saber sensible. El noúmeno no es un lugar secreto.',
      ],
      [
        'A considered response stands for acting on a principle one can justify.',
        'La réplica meditada representa el acto de seguir un principio que se puede justificar.',
      ],
      [
        'The enclosure visualizes the conditions that make experience possible. Its walls are fiction.',
        'La jaula hace visibles las condiciones de la experiencia posible. Sus muros son ficticios.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/kant/',
      'https://plato.stanford.edu/entries/kant-moral/',
      'https://plato.stanford.edu/entries/kant-hume-causality/',
      'https://www.kant.uni-mainz.de/ikonographie/gemaelde.html',
    ],
  },
  // 9. Jean-Jacques Rousseau
  {
    dates: '1712-1778',
    school: ['Social contract', 'Contrato social'],
    bio: [
      'Born in Geneva, he wrote about music, education and politics. He examined how the social pursuit of esteem can foster dependence and inequality.',
      'Nació en Ginebra y escribió sobre música, educación y política. Estudió cómo la búsqueda de estima social puede alimentar la dependencia y la desigualdad.',
    ],
    works: [
      'Discourse on Inequality, The Social Contract, Emile, Confessions.',
      'Discurso sobre la desigualdad, El contrato social, Emilio, Confesiones.',
    ],
    concept: [
      'Can citizens obey a law and remain free? Rousseau asks what it would take to live under laws one helps prescribe for the common good.',
      '¿Pueden los ciudadanos obedecer una ley y seguir siendo libres? Rousseau pregunta qué exigiría vivir bajo leyes que ayudamos a darnos por el bien común.',
    ],
    link: [
      'Hume hosted Rousseau in Britain. Kant read him closely, drawing on his concerns with freedom and human dignity.',
      'Hume acogió a Rousseau en Gran Bretaña. Kant lo leyó con atención y retomó su interés por la libertad y la dignidad humana.',
    ],
    icon: [
      'Ramsay painted him in an Armenian outfit with a fur hat and fur trim. The portrait was a gift for Hume.',
      'Ramsay lo pintó con indumentaria armenia, gorro de piel y chaqueta ribeteada de piel. El retrato era un regalo para Hume.',
    ],
    moves: [
      [
        'The rush borrows a misleading label. Rousseau used the state of nature as a conjecture.',
        'La carga toma un rótulo equívoco. Rousseau empleó el estado de naturaleza como conjetura.',
      ],
      [
        'The hold binds two bodies. A legitimate pact raises the harder question of shared freedom.',
        'El agarre vincula dos cuerpos. El pacto legítimo plantea un reto mayor, la libertad compartida.',
      ],
      [
        'A wave pictures the common interest. Adding private wishes can give a different result.',
        'La onda representa el interés común. Sumar voluntades privadas puede dar otro resultado.',
      ],
      [
        'Stepping away asks which needs remain when the hunger for approval loosens its grip.',
        'Al tomar distancia cabe preguntar qué queda de nuestras necesidades si dejamos de buscar aprobación.',
      ],
      [
        'Chains recall the opening of The Social Contract and its puzzle of legitimate authority.',
        'Las cadenas evocan el inicio de El contrato social y su problema de la autoridad legítima.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/rousseau/',
      'https://plato.stanford.edu/entries/kant/',
      'https://academic.oup.com/california-scholarship-online/book/28577/chapter-abstract/231383300',
      'https://www.nationalgalleries.org/art-and-artists/5337/jean-jacques-rousseau-1712-1778',
    ],
  },
  // 10. G. W. F. Hegel
  {
    dates: '1770-1831',
    school: ['German idealism', 'Idealismo alemán'],
    bio: [
      'A philosopher from Stuttgart who taught in Jena, Heidelberg and Berlin. He asked how freedom becomes concrete in social life and institutions.',
      'Filósofo de Stuttgart que enseñó en Jena, Heidelberg y Berlín. Investigó cómo se concreta la libertad en la vida social y las instituciones.',
    ],
    works: [
      'Phenomenology of Spirit, Science of Logic, Elements of the Philosophy of Right.',
      'Fenomenología del espíritu, Ciencia de la lógica, Principios de la filosofía del derecho.',
    ],
    concept: [
      'Can I force someone to recognize me as free? If I deny that person freedom, their recognition loses the independence I want it to have.',
      '¿Puedo obligar a alguien a reconocerme como libre? Si le niego su libertad, su reconocimiento pierde la independencia que deseo que tenga.',
    ],
    link: [
      "Marx drew on Hegel's account of historical change and challenged its idealist commitments, turning to the material conditions of production.",
      'Marx retomó el análisis hegeliano del cambio histórico y cuestionó sus compromisos idealistas al estudiar las condiciones materiales de producción.',
    ],
    icon: [
      'Jakob Schlesinger portrayed him at 61 in Berlin. The close view concentrates attention on his face in the last year of his life.',
      'Jakob Schlesinger lo retrató a los 61 años en Berlín. El encuadre cercano concentra la atención en el rostro en su último año de vida.',
    ],
    moves: [
      [
        'Each blow brings out a limit of the previous one. No fixed three-step formula is required.',
        'Cada golpe revela un límite del anterior. No hay una receta fija de tres pasos.',
      ],
      [
        'A counter turns a specific weakness into the starting point for a new move.',
        'La réplica transforma una carencia concreta en el punto de partida de otro movimiento.',
      ],
      [
        'Sublation cancels a move while preserving something of it in the next technique.',
        'La superación cancela una acción y conserva algo de ella en la técnica siguiente.',
      ],
      [
        'Who depends on whom? The grip stages the puzzle of recognition in lordship and bondage.',
        '¿Quién depende de quién? El agarre escenifica el problema del reconocimiento entre señor y siervo.',
      ],
      [
        'Art, religion and philosophy become stages of a spectacle of spirit coming to know itself.',
        'Arte, religión y filosofía se vuelven escenas de un espectáculo del espíritu que se conoce.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/hegel/',
      'https://plato.stanford.edu/entries/hegel-dialectics/',
      'https://plato.stanford.edu/entries/recognition/',
      'https://search.smb.museum/object/obj-963803',
    ],
  },
  // 11. Karl Marx
  {
    dates: '1818-1883',
    school: ['Historical materialism', 'Materialismo histórico'],
    bio: [
      'Born in Trier, Marx worked as a journalist, organizer and critic of political economy. Exile took him to London, where he studied industrial capitalism.',
      'Nacido en Tréveris, fue periodista, organizador y crítico de la economía política. El exilio lo llevó a Londres, donde estudió el capitalismo industrial.',
    ],
    works: [
      'Capital, volume I, The Eighteenth Brumaire of Louis Bonaparte, Communist Manifesto with Engels.',
      'El capital, tomo I, El dieciocho brumario de Luis Bonaparte, Manifiesto comunista con Engels.',
    ],
    concept: [
      'Who owns the mill? Who sells their capacity to work? For Marx, labor can create more value in a day than the value of the labor power bought for it.',
      '¿De quién es la fábrica? ¿Quién vende su fuerza de trabajo? Según Marx, una jornada puede crear más valor del que vale la fuerza de trabajo contratada.',
    ],
    link: [
      'He and Engels wrote the Manifesto together. Their critique of the Young Hegelians starts from people producing the means of life.',
      'Escribió el Manifiesto con Engels. Su crítica de los jóvenes hegelianos parte de las personas que producen sus medios de vida.',
    ],
    icon: [
      'In London around 1870, John Mayall made a photographic portrait of Marx. The famous bearded face once fit on a visiting card.',
      'En Londres, hacia 1870, John Mayall fotografió a Marx en pequeño formato. El célebre rostro barbado cabía en una tarjeta de visita.',
    ],
    moves: [
      [
        'A fist compresses the collective upheaval of social relations into one dramatic instant.',
        'El puño condensa la transformación colectiva de las relaciones sociales en un instante dramático.',
      ],
      [
        'The grip pictures a struggle over control of work, its conditions and its products.',
        'El agarre representa la lucha por controlar el trabajo, sus condiciones y sus productos.',
      ],
      [
        'The meter transfer asks who controls the means of production. Logos is a game resource.',
        'El trasvase pregunta quién controla los medios de producción. Logos es un recurso del juego.',
      ],
      [
        'The advance draws force from how people produce and reproduce their material lives.',
        'El avance toma impulso de cómo las personas producen y reproducen su vida material.',
      ],
      [
        "The crowd answers the Manifesto's closing appeal to workers across national borders.",
        'La multitud responde al llamado final del Manifiesto a los trabajadores de todos los países.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/marx/',
      'https://www.marxists.org/archive/marx/works/1848/communist-manifesto/ch04.htm',
      'https://www.npg.org.uk/collections/search/portrait/mw75680/Karl-Marx',
    ],
  },
  // 12. Friedrich Nietzsche
  {
    dates: '1844-1900',
    school: ['Genealogy', 'Genealogía'],
    bio: [
      'A philologist at Basel who became a critic of European morality. Poor health led him to leave his chair. He spent several summers in Sils Maria.',
      'Filólogo en Basilea y crítico de la moral europea. La mala salud lo llevó a dejar su cátedra. Pasó varios veranos en Sils Maria.',
    ],
    works: [
      'The Gay Science, Thus Spoke Zarathustra, Beyond Good and Evil, On the Genealogy of Morality.',
      'La gaya ciencia, Así habló Zaratustra, Más allá del bien y del mal, La genealogía de la moral.',
    ],
    concept: [
      'How did a value come to seem obvious? Genealogy asks what conflicts and ways of life shaped it. The question of what those values are worth remains open.',
      '¿Cómo llegó un valor a parecer obvio? La genealogía indaga qué conflictos y modos de vida le dieron forma. Queda por preguntar cuánto valen esos valores.',
    ],
    link: [
      'He admired Schopenhauer early on. Later he asked whether suffering could be affirmed along with life, challenging the ideal of denying the will.',
      'Al principio admiró a Schopenhauer. Luego preguntó si era posible afirmar la vida con su sufrimiento y discutió el ideal de negar la voluntad.',
    ],
    icon: [
      'Curt Stoeving used a photograph for his 1894 painting in Naumburg. The Alpine fighter is an invention drawn from the books.',
      'Curt Stoeving usó una fotografía para su cuadro de 1894 en Naumburgo. El combatiente alpino es una invención inspirada en los libros.',
    ],
    moves: [
      [
        'Charging evokes power as overcoming resistance, one disputed reading of the will to power.',
        'La carga evoca el poder como superación de resistencias, una lectura debatida de la voluntad de poder.',
      ],
      [
        'The downward blow stages a crisis of faith in the foundations of European values.',
        'El golpe descendente escenifica una crisis de fe en los fundamentos de los valores europeos.',
      ],
      [
        'A move returns. Could you affirm every moment of your life if it came back exactly as it was?',
        'Vuelve un golpe. ¿Afirmarías cada instante de tu vida si se repitiera tal como fue?',
      ],
      [
        'The approach crosses a familiar dividing line and asks who drew it, and why.',
        'La entrada cruza una línea divisoria familiar y pregunta quién la trazó y por qué.',
      ],
      [
        "The storm imagines Zarathustra's descent from the mountains to address a crowd.",
        'La tormenta imagina el descenso de Zaratustra de las montañas para hablar a la multitud.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/nietzsche/',
      'https://plato.stanford.edu/entries/nietzsche-life-works/',
      'https://www.gutenberg.org/files/1998/1998-h/1998-h.htm',
      'https://www.klassik-stiftung.de/startseite/digital/sammlungshighlights/das-frueheste-nietzsche-gemaelde/',
    ],
  },
  // 13. Arthur Schopenhauer
  {
    dates: '1788-1860',
    school: ['Philosophical pessimism', 'Pesimismo filosófico'],
    bio: [
      'Born in Danzig, he developed his philosophy in dialogue with Kant and with Indian texts in translation. Frankfurt became his home for decades.',
      'Nacido en Danzig, elaboró su filosofía en diálogo con Kant y con traducciones de textos indios. Vivió décadas en Fráncfort.',
    ],
    works: [
      'The World as Will and Representation, On the Basis of Morality, Parerga and Paralipomena.',
      'El mundo como voluntad y representación, Sobre el fundamento de la moral, Parerga y paralipómena.',
    ],
    concept: [
      'Wanting hurts. Getting what we want can leave us bored. Schopenhauer found a pause in that cycle in the contemplation of art.',
      'Desear duele. Obtener lo deseado puede dejarnos aburridos. Schopenhauer encontró un respiro dentro de ese ciclo en la contemplación del arte.',
    ],
    link: [
      "He reworked Kant's distinction between appearances and things in themselves. His account of willing changed the course of Nietzsche's early thought.",
      'Reelaboró la distinción kantiana entre fenómenos y cosas en sí. Su concepción de la voluntad marcó el pensamiento temprano de Nietzsche.',
    ],
    icon: [
      'Carl Friedrich Mylius photographed him in 1858. A Frankfurt caricature later showed the philosopher with one of his poodles.',
      'Carl Friedrich Mylius lo fotografió en 1858. Una caricatura de Fráncfort lo mostró después junto a uno de sus caniches.',
    ],
    moves: [
      [
        'The dark force evokes a striving with no final purpose and no need of a conscious plan.',
        'La fuerza oscura evoca un afán sin fin último, que puede obrar sin un plan consciente.',
      ],
      [
        'The decoy asks what it means for the world to appear to a subject. Appearance need not be error.',
        'El doble pregunta qué significa que el mundo aparezca a un sujeto. Aparecer no supone engaño.',
      ],
      [
        'A moment of restraint hints at the far more radical ideal of relinquishing willing.',
        'Un instante de contención sugiere el ideal mucho más radical de renunciar al querer.',
      ],
      [
        'The swinging attack traces the oscillation between frustrated desire and boredom.',
        'El ataque oscilante traza el vaivén entre el deseo frustrado y el aburrimiento.',
      ],
      [
        'An immense presence imagines one will manifesting itself in rival bodies.',
        'Una presencia inmensa imagina una misma voluntad que se manifiesta en cuerpos rivales.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/schopenhauer/',
      'https://newsroom.staedelmuseum.de/system/files_force/field/file/2025/st_presse_frankfurt_forever_fotografien_von_carl_friedrich_mylius_biografie_wand-labeltexte.pdf#page=3',
      'https://frankfurt.de/service-und-rathaus/presse/texte-und-kampagnen/features/ein-urbanes-hundeleben',
    ],
  },
  // 14. Søren Kierkegaard
  {
    dates: '1813-1855',
    school: ['Christian thought', 'Pensamiento cristiano'],
    bio: [
      'A Danish writer in Copenhagen who published religious reflections under his name and explored conflicting ways of life through invented authors.',
      'Escritor danés de Copenhague que publicó reflexiones religiosas con su nombre y exploró modos de vida en conflicto mediante autores ficticios.',
    ],
    works: [
      'Either/Or, Fear and Trembling, The Concept of Anxiety, The Sickness unto Death.',
      'O lo uno o lo otro, Temor y temblor, El concepto de la angustia, La enfermedad mortal.',
    ],
    concept: [
      'Looking over an edge, I fear the fall and discover that I could jump. Anxiety reveals the unsettling possibility of choosing.',
      'Al asomarme al borde temo caer y descubro que también podría saltar. La angustia revela la inquietante posibilidad de elegir.',
    ],
    link: [
      'He challenged Danish followers of Hegel. His relation to Hegel himself includes creative debts as well as objections.',
      'Cuestionó a los seguidores daneses de Hegel. Con el propio Hegel mantuvo tanto deudas creativas como desacuerdos.',
    ],
    icon: [
      'The University of Copenhagen presents a sketch from 1840 by Niels Christian Kierkegaard, a member of his extended family.',
      'La Universidad de Copenhague presenta un dibujo de 1840 de Niels Christian Kierkegaard, un miembro de su familia extensa.',
    ],
    moves: [
      [
        'The jump borrows an image of commitment under uncertainty. A landing offers no proof of faith.',
        'El salto toma la imagen del compromiso incierto. Aterrizar no demuestra la fe.',
      ],
      [
        'Two paths recall the aesthetic and ethical voices in Either/Or. You have to act on a choice.',
        'Dos rutas evocan las voces estética y ética de O lo uno o lo otro. Hay que decidir y actuar.',
      ],
      [
        "The hesitation evokes the narrator's difficulty in understanding Abraham's faith.",
        'La vacilación evoca la dificultad del narrador para comprender la fe de Abraham.',
      ],
      [
        'Pressure makes the freedom to act feel dizzying. Now several futures are possible.',
        'La presión provoca el vértigo de poder actuar. Ahora hay varios futuros posibles.',
      ],
      [
        'The knight returns to ordinary life after an extraordinary commitment. Watch the landing.',
        'El caballero vuelve a la vida cotidiana tras un compromiso extraordinario. Observa la caída.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/kierkegaard/',
      'https://teol.ku.dk/skc/english/about-soeren-kierkegaard/',
    ],
  },
  // 15. Confucio
  {
    dates: 'trad. 551-479 BCE',
    school: ['Ru tradition', 'Tradición ru'],
    bio: [
      'Master Kong was a teacher associated with Lu in the late Spring and Autumn period. Later generations collected accounts of his conversations and conduct.',
      'El maestro Kong fue un educador vinculado a Lu a finales del período de Primaveras y Otoños. Generaciones posteriores reunieron relatos de sus charlas y su conducta.',
    ],
    works: [
      'Analects, a layered collection of sayings and dialogues transmitted by followers.',
      'Analectas, colección de dichos y diálogos de distintas épocas transmitidos por sus seguidores.',
    ],
    concept: [
      'Ritual can train attention to others. How much respect does a bow express if the person who bows feels none? Humanity gives the gesture its force.',
      'El rito puede educar la atención a otros. ¿Qué respeto expresa una reverencia si quien se inclina no siente ninguno? La humanidad da fuerza al gesto.',
    ],
    link: [
      'Mencius developed a case for benevolent government. Stories of a meeting between Confucius and Laozi belong to later tradition.',
      'Mencio desarrolló una defensa del gobierno benevolente. Los relatos del encuentro de Confucio con Lao-Tsé pertenecen a una tradición posterior.',
    ],
    icon: [
      "A Japanese hanging scroll by Kano Tan'yu, around 1658, shows how an image of the master traveled across cultures and centuries.",
      "Un rollo japonés de Kano Tan'yu de hacia 1658 muestra cómo la imagen del maestro atravesó culturas y siglos.",
    ],
    moves: [
      [
        'Harmony allows different voices to sound together. The wave makes that coordination visible.',
        'La armonía permite que suenen juntas voces distintas. La onda hace visible esa coordinación.',
      ],
      [
        'Five movements recall a set of human relations articulated in the later Mencius.',
        'Cinco movimientos evocan relaciones humanas formuladas en un texto posterior, el Mencio.',
      ],
      [
        'A practiced guard draws on ritual as a way of cultivating attention and self-command.',
        'La guardia ensayada evoca el rito como práctica de atención y dominio de sí.',
      ],
      [
        'A misplaced move prompts a correction. Do words and titles match the way people act?',
        'Un gesto fuera de lugar exige corrección. ¿Concuerdan palabras y títulos con la conducta?',
      ],
      [
        'The ceremony borrows a Zhou idea about the right to rule and how a dynasty might lose it.',
        'La ceremonia retoma una idea de los Zhou sobre el derecho a gobernar y cómo se puede perder.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/confucius/',
      'https://iep.utm.edu/chinese-philosophy-overview-of-topics/',
      'https://scholarworks.iu.edu/iuswrrest/api/core/bitstreams/d1f62d31-9082-41d0-999f-4c3efa0c8857/content#page=81',
      'https://plato.stanford.edu/entries/chinese-social-political/',
      'https://www.metmuseum.org/art/collection/search/916536',
    ],
  },
  // 16. Lao-Tsé
  {
    dates: '?',
    school: ['Daoism', 'Daoísmo'],
    bio: [
      'Laozi means Old Master. The identity and even the existence of a single author behind this name remain disputed. Early manuscripts preserve different forms of the text.',
      'Laozi significa Viejo Maestro. Se discuten la identidad e incluso la existencia de un autor único bajo ese nombre. Varios manuscritos tempranos transmiten versiones distintas.',
    ],
    works: [
      'Daodejing, also called Laozi. Its formation and dating remain subjects of research.',
      'Daodejing, también llamado Laozi. La formación y la fecha del texto siguen en estudio.',
    ],
    concept: [
      'A pot holds water because of its empty space. A path through conflict may open when we stop forcing an outcome. Wu wei can name this art of unforced action.',
      'Una vasija contiene agua gracias a su espacio vacío. En un conflicto, dejar de forzar el resultado puede abrir un camino. Wu wei puede nombrar ese arte de obrar sin forzar.',
    ],
    link: [
      'A traditional account has Confucius seek advice from Laozi on ritual. The encounter is a literary frame for disagreement about how to live.',
      'Según una tradición, Confucio acudió a Lao-Tsé para consultar sobre el rito. El encuentro sirve de marco literario al debate sobre cómo vivir.',
    ],
    icon: [
      'A late Ming bronze by Xue Mingyang shows the legendary departure of the old master to the west on an ox.',
      'Un bronce de finales de la dinastía Ming, obra de Xue Mingyang, representa el viaje legendario del viejo maestro hacia el oeste a lomos de un buey.',
    ],
    moves: [
      [
        'A counter lets the opponent supply the force. Wu wei can allow effective action without forcing.',
        'La réplica deja que el rival aporte la fuerza. Wu wei admite actuar con eficacia sin forzar.',
      ],
      [
        'Water seeks low places and wears down what resists. Yielding can change the outcome.',
        'El agua busca lugares bajos y desgasta lo que se resiste. Ceder puede cambiar el resultado.',
      ],
      [
        'The paired strike evokes yin and yang in chapter 42, forces brought into harmony.',
        'El doble golpe evoca el yin y el yang del capítulo 42, fuerzas que se armonizan.',
      ],
      [
        'An empty vessel makes room for use. Here an absence leaves the enemy striking air.',
        'El vacío de la vasija permite usarla. Aquí una ausencia deja al rival golpeando el aire.',
      ],
      [
        'A circle evokes return. Can a fixed name capture a path that keeps unfolding?',
        'Un círculo evoca el retorno. ¿Puede un nombre fijo captar un camino que sigue desplegándose?',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/laozi/',
      'https://www.gutenberg.org/files/216/216-h/216-h.htm',
      'https://www.metmuseum.org/art/collection/search/815070',
    ],
  },
  // 17. Jean-Paul Sartre
  {
    dates: '1905-1980',
    school: ['Existentialism', 'Existencialismo'],
    bio: [
      'A French philosopher, playwright and novelist. After the Second World War his public lectures and political commitments helped bring existentialism into the street.',
      'Filósofo, dramaturgo y novelista francés. Tras la Segunda Guerra Mundial, sus conferencias y compromisos políticos llevaron el existencialismo a la calle.',
    ],
    works: [
      'Being and Nothingness, Nausea, No Exit, Existentialism Is a Humanism.',
      'El ser y la nada, La náusea, A puerta cerrada, El existencialismo es un humanismo.',
    ],
    concept: [
      'A waiter can act as if his role exhausts who he is. For Sartre, bad faith can hide our freedom from us, even as we exercise it in a particular situation.',
      'Un camarero puede actuar como si su papel agotara lo que es. Para Sartre, la mala fe puede ocultarnos la libertad que ya ejercemos en una situación concreta.',
    ],
    link: [
      "Beauvoir and Sartre read each other's work and collaborated on Les Temps Modernes. Their dispute in the arena is fiction.",
      'Beauvoir y Sartre leían los escritos del otro y colaboraron en Les Temps Modernes. Su disputa en la arena es ficción.',
    ],
    icon: [
      'In a 1939 Paris photograph, Gisèle Freund captured his profile with a pipe and books. It is a portrait of the writer at work.',
      'En una fotografía de París de 1939, Gisèle Freund captó su perfil con pipa y libros. Es un retrato del escritor en su entorno de trabajo.',
    ],
    moves: [
      [
        'A change of stance refuses to let one pose define the fighter. Freedom still has a situation.',
        'Cambiar de postura impide que una pose defina al luchador. La libertad sigue estando situada.',
      ],
      [
        'The feint deceives the rival. In bad faith the person deceived can be oneself.',
        'La finta engaña al rival. En la mala fe podemos engañarnos a nosotros mismos.',
      ],
      [
        'A gap recalls the café where the absence of an expected friend becomes strikingly present.',
        'El vacío evoca el café donde se hace patente la ausencia de un amigo esperado.',
      ],
      [
        "Suddenly someone sees you. What is it like to become an object in another person's world?",
        'Alguien te ve de pronto. ¿Cómo se siente ser objeto en el mundo de otra persona?',
      ],
      [
        'Even delaying a decision can be a choice with consequences. The branches keep coming.',
        'Hasta aplazar una decisión puede ser una elección con consecuencias. Las opciones se multiplican.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/sartre/',
      'https://plato.stanford.edu/entries/beauvoir/',
      'https://www.centrepompidou.fr/fr/ressources/oeuvre/cez79p',
    ],
  },
  // 18. Simone de Beauvoir
  {
    dates: '1908-1986',
    school: ['Feminist existentialism', 'Feminismo existencial'],
    bio: [
      'A French philosopher, novelist and feminist active in postwar public life. Her essays, fiction and memoirs study freedom through lived experience.',
      'Filósofa, novelista y feminista francesa activa en la vida pública de posguerra. Sus ensayos, novelas y memorias estudian la libertad desde la experiencia vivida.',
    ],
    works: [
      'The Second Sex, The Ethics of Ambiguity, She Came to Stay, The Coming of Age.',
      'El segundo sexo, Para una moral de la ambigüedad, La invitada, La vejez.',
    ],
    concept: [
      'Who gets to launch a project, and whose time is spent making it possible? Oppression can close off real futures while assigning people a supposedly natural role.',
      '¿Quién emprende un proyecto y quién dedica su tiempo a hacerlo posible? La opresión puede cerrar futuros reales al asignar un papel supuestamente natural.',
    ],
    link: [
      'Her account of woman as Other reworks questions of recognition found in Hegel. She gave existential ethics a distinctive account of our responsibility to others.',
      'Su análisis de la mujer como Otra retoma el problema hegeliano del reconocimiento. Desarrolló una ética existencial de la responsabilidad hacia los demás.',
    ],
    icon: [
      'Gisèle Freund photographed Beauvoir writing in Paris in 1954. Her profile survives in a black and white print at the Centre Pompidou.',
      'Gisèle Freund fotografió a Beauvoir escribiendo en París en 1954. El Centro Pompidou conserva su perfil en una copia en blanco y negro.',
    ],
    moves: [
      [
        'The sequence responds to the social process that makes woman the Other against a male norm.',
        'La serie responde al proceso social que hace de la mujer la Otra frente a una norma masculina.',
      ],
      [
        'The rising strike pictures a project that opens possibilities beyond the present situation.',
        'El ascenso representa un proyecto que abre posibilidades más allá de la situación presente.',
      ],
      [
        'The escape resists being confined to repetition. Everyday care itself is not the enemy.',
        'La salida resiste el encierro en la repetición. El cuidado cotidiano tiene valor propio.',
      ],
      [
        'Each branch tests how one freedom can act while taking the freedom of others seriously.',
        'Cada ruta plantea cómo actuar libremente tomando en serio la libertad de los demás.',
      ],
      [
        'Becoming takes time. The change stages the social shaping of a life and the power to contest it.',
        'Llegar a ser lleva tiempo. El cambio muestra cómo la sociedad forma una vida y cómo impugnar ese molde.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/beauvoir/',
      'https://plato.stanford.edu/entries/recognition/',
      'https://www.centrepompidou.fr/fr/ressources/oeuvre/cAbB7aE',
    ],
  },
  // 19. Michel Foucault
  {
    dates: '1926-1984',
    school: ['Genealogy', 'Genealogía'],
    bio: [
      'A French philosopher and historian who held the chair of History of Systems of Thought at the Collège de France. He studied hospitals, prisons and sexuality.',
      'Filósofo e historiador francés, titular de la cátedra de Historia de los sistemas de pensamiento en el Colegio de Francia. Estudió hospitales, cárceles y sexualidad.',
    ],
    works: [
      'The Archaeology of Knowledge, Discipline and Punish, The History of Sexuality.',
      'La arqueología del saber, Vigilar y castigar, Historia de la sexualidad.',
    ],
    concept: [
      'An exam records what you can do. It also ranks you, compares you to a norm and changes how you prepare. Knowledge and power operate together in that small ritual.',
      'Un examen registra lo que sabes hacer. También te clasifica, te compara con una norma y cambia cómo te preparas. En ese pequeño rito operan juntos saber y poder.',
    ],
    link: [
      "He read Jeremy Bentham's prison design as a model for disciplinary techniques. He also adapted Nietzsche's genealogical approach to history.",
      'Interpretó el diseño carcelario de Jeremy Bentham como modelo de técnicas disciplinarias. También adaptó la genealogía de Nietzsche al estudio histórico.',
    ],
    icon: [
      'A Collège de France conference poster shows a black and white photograph of a bald man in glasses with his face resting on his hand.',
      'Un cartel del Colegio de Francia lo muestra en una fotografía en blanco y negro, calvo, con gafas y la cara apoyada en una mano.',
    ],
    moves: [
      [
        "A trap evokes Bentham's design. Merely being open to observation can change conduct.",
        'La trampa evoca el diseño de Bentham. La mera posibilidad de ser observado cambia conductas.',
      ],
      [
        'The response picks out a deviation. Discipline works through detailed norms and correction.',
        'La réplica detecta una desviación. La disciplina opera mediante normas detalladas y correcciones.',
      ],
      [
        'A shot makes power and knowledge travel together. Think of a file that can decide your future.',
        'El disparo une saber y poder. Piensa en un expediente capaz de decidir tu futuro.',
      ],
      [
        'Mapped space stands for the historical rules that shape what can be said and known.',
        'El espacio delimitado representa reglas históricas que dan forma a lo decible y lo cognoscible.',
      ],
      [
        'The arena becomes an observation system. Schools and factories can also train bodies this way.',
        'La arena se vuelve un sistema de observación. Escuelas y fábricas también pueden formar así los cuerpos.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/foucault/',
      'https://www.college-de-france.fr/sites/default/files/media/document/2026-05/fassin_2025-2026_colloque_5_juin_programme.pdf#page=1',
    ],
  },
  // 20. Slavoj Žižek
  {
    dates: '1949-',
    school: ['Ideology critique', 'Crítica de la ideología'],
    bio: [
      'A Slovenian philosopher and cultural critic who brings psychoanalysis and German idealism into debates on politics, popular cinema and everyday habits.',
      'Filósofo y crítico cultural esloveno que lleva el psicoanálisis y el idealismo alemán a debates sobre política, cine popular y hábitos cotidianos.',
    ],
    works: [
      'The Sublime Object of Ideology, The Parallax View. He also presents films directed by Sophie Fiennes.',
      'El sublime objeto de la ideología, Visión de paralaje. También presenta películas dirigidas por Sophie Fiennes.',
    ],
    concept: [
      'We may laugh at an advertising promise and still arrange our lives around it. For Žižek, ironic distance can help an ideology keep working.',
      'Podemos reírnos de una promesa publicitaria y aun así organizar nuestra vida en torno a ella. Para Žižek, la distancia irónica puede sostener una ideología.',
    ],
    link: [
      "He reads Hegel through Lacan and revisits Marx's critique of ideology. The link he proposes between them remains contested.",
      'Lee a Hegel a través de Lacan y vuelve a la crítica de la ideología de Marx. El vínculo que propone entre ellos sigue en discusión.',
    ],
    icon: [
      "In Sophie Fiennes' film on cinema, Žižek appears inside settings from films he analyzes. That staging inspired the choice of a movie theater.",
      'En la película de Sophie Fiennes sobre cine, Žižek aparece en escenarios de las películas que analiza. Esa puesta en escena inspiró la elección de un cine.',
    ],
    moves: [
      [
        'The interruption asks what keeps a practice going even when we doubt its official story.',
        'La interrupción pregunta qué sostiene una práctica cuando dudamos de su versión oficial.',
      ],
      [
        'One scene, two incompatible viewpoints. The punch arrives from the other angle.',
        'Una escena, dos perspectivas incompatibles. El golpe llega desde el otro ángulo.',
      ],
      [
        'The distortion hints at what resists being fully captured in a symbolic order.',
        'La distorsión sugiere lo que se resiste a quedar plenamente inscrito en un orden simbólico.',
      ],
      [
        'A digression opens another branch, then makes the first example look different.',
        'Una digresión abre otra ruta y cambia nuestra manera de ver el primer ejemplo.',
      ],
      [
        'The screen opens onto the fantasies that help organize what we take for reality.',
        'La pantalla se abre a las fantasías que ayudan a organizar lo que tomamos por realidad.',
      ],
    ],
    sources: [
      'https://iep.utm.edu/zizek/',
      'https://iep.utm.edu/filmcont/',
      'https://mitpress.mit.edu/9780262512688/the-parallax-view/',
      'https://filmsandfestivals.britishcouncil.org/projects/the-perverts-guide-to-cinema',
    ],
  },
  // 21. Friedrich Engels
  {
    dates: '1820-1895',
    school: ['Socialism', 'Socialismo'],
    bio: [
      "A socialist writer from Barmen who worked in his family's cotton business in Manchester. He studied the housing, health and struggles of industrial workers.",
      'Escritor socialista de Barmen que trabajó en la empresa algodonera familiar en Mánchester. Estudió la vivienda, la salud y las luchas de la clase obrera industrial.',
    ],
    works: [
      'The Condition of the Working Class in England, The Housing Question, Anti-Dühring, Communist Manifesto with Marx.',
      'La situación de la clase obrera en Inglaterra, Contribución al problema de la vivienda, Anti-Dühring, Manifiesto comunista con Marx.',
    ],
    concept: [
      'If a city clears a crowded block, where do its tenants go? Engels argued that rebuilding one district can push the housing problem into the next.',
      'Si una ciudad derriba una manzana hacinada, ¿adónde van sus inquilinos? Engels sostuvo que reconstruir un barrio puede trasladar el problema de la vivienda al siguiente.',
    ],
    link: [
      "A collaborator with projects of his own, he edited the unfinished manuscripts of Marx's Capital for publication as volumes II and III.",
      'Colaborador con proyectos propios, editó manuscritos inacabados de El capital de Marx para publicarlos como tomos II y III.',
    ],
    icon: [
      'The German Historical Museum records a London photograph from 1889. It shows Engels late in life, decades after his first Manchester investigations.',
      'El Museo Histórico Alemán registra una foto londinense de 1889. Muestra a Engels ya mayor, décadas después de sus primeras investigaciones en Mánchester.',
    ],
    moves: [
      [
        'The heavy advance borrows its rhythm from the factory shifts Engels studied.',
        'El avance pesado toma su ritmo de los turnos de fábrica que estudió Engels.',
      ],
      [
        'A second impact evokes a joint text refined by two writers, each bringing a different strength.',
        'Un segundo golpe evoca un texto en equipo al que cada autor aportó una capacidad distinta.',
      ],
      [
        'Space runs short. The trap turns insecure housing into a question of where to stand.',
        'Falta espacio. La trampa convierte la precariedad de la vivienda en la pregunta de dónde ponerse.',
      ],
      [
        'A shared defense pictures the strength workers can find in organizing together.',
        'La defensa compartida representa la fuerza que pueden hallar los trabajadores al organizarse.',
      ],
      [
        'A coordinated wave imagines solidarity across borders. Its move name is a game invention.',
        'Una oleada coordinada imagina la solidaridad entre países. El nombre de la técnica es del juego.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/engels/',
      'https://www.dhm.de/lemo/biografie/friedrich-engels',
      'https://www.marxists.org/archive/marx/works/1872/housing-question/',
      'https://www.dhm.de/lemo/bestand/objekt/friedrich-engels-1889',
    ],
  },
  // 22. Pitágoras
  {
    dates: 'c. 570-490 BCE',
    school: ['Pythagoreanism', 'Pitagorismo'],
    bio: [
      'From Samos, he settled in Croton in southern Italy. Early sources remember a distinctive way of life, ritual practices and teachings about the fate of souls.',
      'De Samos pasó a Crotona, en el sur de Italia. Las fuentes tempranas recuerdan una forma de vida distintiva, prácticas rituales y enseñanzas sobre el destino de las almas.',
    ],
    works: [
      'No secure writings survive. Read the early testimony of Xenophanes and later reports in Diogenes Laertius, book VIII.',
      'No hay escritos seguros de su mano. Véanse el testimonio temprano de Jenófanes y los relatos posteriores de Diógenes Laercio, libro VIII.',
    ],
    concept: [
      'Pluck a string, then halve its vibrating length without changing its tension. An octave sounds. Pythagorean traditions explored such links between ratio and harmony.',
      'Pulsa una cuerda y reduce a la mitad el tramo que vibra sin cambiar la tensión. Suena una octava. Las tradiciones pitagóricas exploraron esos nexos entre proporción y armonía.',
    ],
    link: [
      'Heraclitus doubted that collecting so much learning brought wisdom. Later Pythagoreans developed mathematical theories difficult to trace to the founder.',
      'Heráclito dudaba de que acumular tanto saber diera sabiduría. Pitagóricos posteriores desarrollaron teorías matemáticas difíciles de atribuir al fundador.',
    ],
    icon: [
      'Raphael gave Pythagoras a lesson on a musical interval in The School of Athens. The Renaissance scene imagines an ancient teacher.',
      'Rafael pintó a Pitágoras explicando un intervalo musical en La escuela de Atenas. La escena renacentista imagina al maestro antiguo.',
    ],
    moves: [
      [
        'The triangle evokes the tetractys, ten points in rows of one, two, three and four.',
        'El triángulo evoca la tetraktys, diez puntos en filas de uno, dos, tres y cuatro.',
      ],
      [
        "Two hits borrow the octave's ratio, two to one. The interval gives the technique its name.",
        'Dos golpes toman la proporción de la octava, dos a uno. El intervalo da nombre a la técnica.',
      ],
      [
        'A sudden change of place evokes the teaching that a soul can pass from one body to another.',
        'El traslado evoca la doctrina según la cual un alma puede pasar de un cuerpo a otro.',
      ],
      [
        'The barrier imagines the stability of a consonance expressed by a simple ratio.',
        'La barrera imagina la estabilidad de una consonancia expresada por una proporción simple.',
      ],
      [
        'The orbits play out a later image of cosmic harmony, the music of the spheres.',
        'Las órbitas escenifican una imagen posterior de la armonía cósmica, la música de las esferas.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/pythagoras/',
      'https://www.cs.uky.edu/~raphael/sol/sol-entries/tau/394',
      'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/scuola-di-atene.html',
    ],
  },
  // 23. Heráclito
  {
    dates: 'fl. c. 500 BCE',
    school: ['Ionian thought', 'Pensamiento jonio'],
    bio: [
      'A thinker from Ephesus on the Ionian coast during Persian rule. His compact, often riddling statements survive through quotations in the work of others.',
      'Pensador de Éfeso, en la costa jonia bajo dominio persa. Sus frases breves y a menudo enigmáticas se conservan en citas transmitidas por otros autores.',
    ],
    works: [
      'Fragments of a work traditionally called On Nature, including B12, B30, B51 and B90 in the Diels-Kranz edition.',
      'Fragmentos de una obra conocida como Sobre la naturaleza. Véanse B12, B30, B51 y B90 en la edición de Diels y Kranz.',
    ],
    concept: [
      'The waters change. Why do we still call this the same river? One reading suggests that it remains a river precisely by flowing.',
      'Las aguas cambian. ¿Por qué seguimos hablando del mismo río? Según una lectura, el río sigue siendo río precisamente porque fluye.',
    ],
    link: [
      'Plato associated him with flux. The familiar opposition to Parmenides makes a dramatic pairing, but direct debate between the two remains uncertain.',
      'Platón lo asoció al flujo. Su conocida oposición a Parménides sirve al drama, aunque el debate directo entre ambos es incierto.',
    ],
    icon: [
      'Raphael pictured him writing on a stone block with the features of Michelangelo. The likeness belongs to Renaissance Rome.',
      'Rafael lo pintó escribiendo sobre un bloque de piedra con rasgos de Miguel Ángel. El parecido pertenece a la Roma renacentista.',
    ],
    moves: [
      [
        'The spark recalls a fire that kindles and dies down in measures, in fragment B30.',
        'La chispa evoca el fuego que se enciende y apaga según medidas en el fragmento B30.',
      ],
      [
        'A step into a changing current asks what stays the same as the water passes.',
        'El paso en la corriente cambiante pregunta qué permanece mientras pasa el agua.',
      ],
      [
        'Opposing forces hold a bow or lyre in working tension. The counter draws on that balance.',
        'Fuerzas opuestas mantienen tensos el arco y la lira. La réplica se nutre de ese equilibrio.',
      ],
      [
        'The move trades one form for another, recalling the exchange of fire and things in B90.',
        'La acción cambia de forma y recuerda el intercambio entre el fuego y las cosas de B90.',
      ],
      [
        'Flames change shape while keeping a rhythm. How might order live within transformation?',
        'Las llamas cambian de forma y guardan un ritmo. ¿Cómo puede vivir el orden en la transformación?',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/heraclitus/',
      'https://faculty.washington.edu/smcohen/320/heracli.htm',
      'https://users.manchester.edu/Facstaff/SSNaragon/Online/texts/316/Presocratics/Heraclitus.pdf#page=8',
      'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/scuola-di-atene.html',
    ],
  },
]

archive.push(
  {
    dates: 'fl. c. 475 BCE',
    school: ['Eleatic school', 'Escuela eleática'],
    bio: [
      'Parmenides of Elea wrote a philosophical poem in Greek hexameters in southern Italy. Later authors preserved only parts of it.',
      'Parménides de Elea compuso un poema filosófico en hexámetros griegos en el sur de Italia. Autores posteriores conservaron solo partes de él.',
    ],
    works: [
      'A poem traditionally called On Nature. The original title is unknown.',
      'Un poema tradicionalmente llamado Sobre la naturaleza. No conocemos el título original.',
    ],
    concept: [
      "A goddess distinguishes ways of inquiry. What is cannot simply arise from what is not. How this argument relates to the poem's cosmology is disputed.",
      'Una diosa distingue vías de investigación. Lo que es no puede surgir sin más de lo que no es. Se discute cómo se relaciona el argumento con la cosmología del poema.',
    ],
    link: [
      'Plato dramatizes a meeting with a young Socrates. The encounter with Heraclitus here is an invention.',
      'Platón dramatiza un encuentro con un Sócrates joven. El duelo con Heráclito en el juego es una invención.',
    ],
    icon: [
      'A head linked to an inscribed herm at Velia resembles a portrait type of Metrodorus. It dates centuries after Parmenides.',
      'Una cabeza asociada a un herma inscrito en Velia recuerda al tipo de retrato de Metrodoro. Es de siglos después de Parménides.',
    ],
    moves: [
      [
        'The planted stance takes its cue from the signs of being in fragment 8.',
        'La postura firme evoca los signos del ser en el fragmento 8.',
      ],
      [
        'The barrier closes a path the poem calls impassable.',
        'La barrera cierra una vía que el poema declara intransitable.',
      ],
      [
        'A feint tests reliance on appearances. The status of mortal opinion remains contested.',
        'Una finta prueba la confianza en las apariencias. El valor de la opinión mortal sigue en debate.',
      ],
      [
        'A still guard plays on the account of immobility.',
        'La guardia quieta juega con la descripción de la inmovilidad.',
      ],
      [
        'The ring echoes the comparison to a well-rounded sphere.',
        'El círculo recuerda la comparación con una esfera bien redonda.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/parmenides/',
      'https://www.treccani.it/enciclopedia/parmenide_%28Enciclopedia-dell%27-Arte-Antica%29/',
    ],
  },
  {
    dates: '1469-1527',
    school: ['Political thought', 'Pensamiento político'],
    bio: [
      'A Florentine republican official and diplomat, Machiavelli lost office when the Medici returned in 1512. His later work reflects on both princes and republics.',
      'Funcionario y diplomático de la república florentina, Maquiavelo perdió su cargo con el retorno de los Médici en 1512. Su obra posterior examina principados y repúblicas.',
    ],
    works: [
      'The Prince, Discourses on Livy, The Art of War, Florentine Histories and the comedy Mandragola.',
      'El príncipe, Discursos sobre la primera década de Tito Livio, Del arte de la guerra, Historias florentinas y la comedia La mandrágora.',
    ],
    concept: [
      'Political ability includes adapting to changing circumstances. The Discourses also ask how conflict can protect republican liberty.',
      'La capacidad política incluye adaptarse a circunstancias cambiantes. Los Discursos preguntan además cómo el conflicto puede proteger la libertad republicana.',
    ],
    link: [
      "He reworks Livy's Roman history. Readers dispute how to reconcile the Discourses with The Prince.",
      'Reinterpreta la historia romana de Tito Livio. Los lectores discrepan sobre cómo conciliar los Discursos con El príncipe.',
    ],
    icon: [
      'Santi di Tito was born after Machiavelli died. His late sixteenth-century portrait in Florence shaped the familiar image.',
      'Santi di Tito nació después de la muerte de Maquiavelo. Su retrato florentino de finales del siglo XVI dio forma a la imagen conocida.',
    ],
    moves: [
      [
        'The fox in The Prince XVIII must recognize traps. Here it also sets them.',
        'El zorro de El príncipe XVIII debe reconocer las trampas. Aquí también las coloca.',
      ],
      [
        'The lion deters wolves. Force alone cannot spot the snare.',
        'El león intimida a los lobos. La fuerza por sí sola no detecta una trampa.',
      ],
      [
        'The decoy recalls the danger of depending on borrowed troops.',
        'El señuelo recuerda el peligro de depender de tropas ajenas.',
      ],
      [
        'A change of course dramatizes how circumstances test political skill.',
        'El cambio de rumbo dramatiza cómo las circunstancias ponen a prueba la habilidad política.',
      ],
      [
        'Changing institutions brings opponents and uncertain allies, as in The Prince VI.',
        'Cambiar instituciones atrae adversarios y aliados inciertos, como en El príncipe VI.',
      ],
    ],
    sources: [
      'https://plato.stanford.edu/entries/machiavelli/',
      'https://catalogo.beniculturali.it/detail/HistoricOrArtisticProperty/0900292681',
      'https://www.treccani.it/enciclopedia/iconografia_%28Enciclopedia-machiavelliana%29/',
    ],
  },
)
