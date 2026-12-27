// datos.js — contenido estático tomado de METAS.md (20-12-2026).

const B = (id, plan, pregunta, semanas) => semanas.map(([semana, tema, autores, texto, obra]) => ({
  id: `P${plan}-S${String(semana).padStart(2, '0')}`, plan, bloque: id, semana, tema, autores, texto, obra, preguntaBloque: pregunta,
}));

export const BLOQUES = {
  'P1-B1': { nombre: 'Grecia', pregunta: '¿Hay libertad si el destino ya está escrito?' },
  'P1-B2': { nombre: 'Del libre albedrío a la autonomía', pregunta: 'Si todo tiene una causa, ¿qué significa que una acción sea mía?' },
  'P1-B3': { nombre: 'Siglo XIX', pregunta: '¿La libertad de Eren es afirmación o pura reacción?' },
  'P1-B4': { nombre: 'Siglo XX', pregunta: '¿Qué distingue la libertad de Eren de la de Mikasa?' },
  'P1-B5': { nombre: 'Cultivar humanos', pregunta: '¿Formar a alguien de élite lo hace más libre o más útil para otro?' },
  'P2-B1': { nombre: 'Poder y obediencia', pregunta: '¿Por qué la gente obedece, incluso a quien le hace daño?' },
  'P2-B2': { nombre: 'Extremismos', pregunta: '¿Qué necesita un movimiento extremista para crecer, y qué lo frena?' },
  'P2-B3': { nombre: 'Estado, recursos y territorio en Chile', pregunta: 'Cuando el Estado no está, ¿quién pone las reglas?' },
  'P2-B4': { nombre: 'Intervenir sin ser salvador', pregunta: '¿Cómo se trabaja con una comunidad sin convertirse en su Paul Atreides?' },
  'P2-B5': { nombre: 'El sistema global: personas como medios', pregunta: '¿Es inevitable que los sistemas usen a las personas, o se puede limitar su poder?' },
};

const q = id => BLOQUES[id].pregunta;

export const PLANES = [
  ...B('P1-B1', 1, q('P1-B1'), [
    [1, 'El destino trágico', ['Sófocles'], 'Sófocles, Edipo rey', 'Dark'],
    [2, 'Salir de la caverna', ['Platón'], 'Platón, República, libro VII', 'The Truman Show y Matrix'],
    [3, 'Educar a una élite', ['Platón'], 'Platón, República, libros II-III', 'The Promised Neverland (Grace Field)'],
    [4, 'Lo que depende de ti', ['Epicteto'], 'Epicteto, Enquiridión', 'Vinland Saga (temporada 2)'],
  ]),
  ...B('P1-B2', 1, q('P1-B2'), [
    [5, 'Libre albedrío y culpa', ['Agustín'], 'Agustín, Del libre albedrío, libro I', 'El séptimo sello'],
    [6, 'Miedo y murallas', ['Hobbes'], 'Hobbes, Leviatán, caps. 13-14', 'Death Note'],
    [7, 'Spinoza, la entrada', ['Deleuze'], 'Deleuze, Spinoza: filosofía práctica, caps. 1-2', 'Videos de Darin McNabb'],
    [8, 'Servidumbre y pasiones', ['Spinoza'], 'Spinoza, Ética, parte IV, y Carta 58', 'La llegada y «La historia de tu vida» (Ted Chiang)'],
    [9, 'Libertad y necesidad', ['Hume'], 'Hume, Investigación sobre el entendimiento humano, sección VIII', 'Minority Report'],
    [10, 'Atreverse a pensar', ['Rousseau', 'Kant'], 'Rousseau, El contrato social, libro I; Kant, «¿Qué es la Ilustración?»', 'Gattaca'],
  ]),
  ...B('P1-B3', 1, q('P1-B3'), [
    [11, 'Amo y esclavo', ['Hegel', 'Kojève'], 'Hegel vía Kojève (fragmento)', 'Code Geass'],
    [12, 'No elegimos lo que queremos', ['Schopenhauer'], 'Schopenhauer, Sobre la libertad de la voluntad', 'Berserk (Edad de Oro)'],
    [13, 'Libertad contra la razón', ['Dostoievski'], 'Dostoievski, Memorias del subsuelo, parte I', 'Taxi Driver'],
    [14, 'Libertad o seguridad', ['Dostoievski'], 'Dostoievski, «El Gran Inquisidor»', 'Psycho-Pass (temporada 1)'],
    [15, 'Fuerzas reactivas', ['Nietzsche'], 'Nietzsche, La genealogía de la moral, tratado I', 'Relectura de Shingeki hasta Marley'],
    [16, 'Camello, león, niño', ['Nietzsche'], 'Nietzsche, Zaratustra, «De las tres transformaciones»', '¿Quién es camello, león y niño en Shingeki?'],
  ]),
  ...B('P1-B4', 1, q('P1-B4'), [
    [17, 'Condenados a ser libres', ['Sartre'], 'Sartre, El existencialismo es un humanismo', 'Evangelion'],
    [18, 'El absurdo', ['Camus'], 'Camus, El extranjero y final de El mito de Sísifo', 'Perfect Days'],
    [19, 'Huir de la libertad', ['Fromm'], 'Fromm, El miedo a la libertad, caps. 5 y 7', 'El club de la pelea'],
    [20, 'Amar sin poseer', ['Fromm'], 'Fromm, El arte de amar', 'Her'],
    [21, 'Dos libertades y la persona', ['Berlin', 'Frankfurt'], 'Berlin, «Dos conceptos de libertad»; Frankfurt, «La libertad de la voluntad y el concepto de persona»', 'Monster'],
  ]),
  ...B('P1-B5', 1, q('P1-B5'), [
    [22, 'Criados para otros', ['Ishiguro'], 'Ishiguro, Nunca me abandones', 'The Promised Neverland (manga)'],
    [23, 'Educar para la libertad', ['Freire'], 'Freire, Pedagogía del oprimido, cap. 2', 'Un mundo feliz (opcional)'],
    [24, 'Relectura final', [], 'Shingeki no Kyojin, caps. 122-139', 'Ensayo: Ymir, Eren y Mikasa a la luz de tres autores'],
  ]),
  ...B('P2-B1', 2, q('P2-B1'), [
    [1, 'Tipos de dominación', ['Weber'], 'Weber, La política como vocación', 'Herbert, El Mesías de Dune'],
    [2, 'Obedecer a la autoridad', ['Milgram'], 'Milgram, Obediencia a la autoridad, caps. 1-2', 'Experimenter'],
    [3, 'La banalidad del mal', ['Arendt'], 'Arendt, Eichmann en Jerusalén (cap. 1 y epílogo)', 'La ola'],
    [4, 'El creyente total', ['Hoffer'], 'Hoffer, El verdadero creyente (primera parte)', 'Wild Wild Country'],
  ]),
  ...B('P2-B2', 2, q('P2-B2'), [
    [5, 'Qué hace el fascismo', ['Paxton'], 'Paxton, Anatomía del fascismo, caps. 1-2', 'La cinta blanca'],
    [6, 'De una idea a una red', ['Wright'], 'Wright, La torre elevada (caps. sobre Qutb)', 'The Looming Tower'],
    [7, 'Democracias que se apagan', ['Levitsky', 'Ziblatt'], 'Levitsky y Ziblatt, Cómo mueren las democracias, caps. 1-2', 'Comparar una noticia chilena en dos medios de líneas opuestas'],
    [8, 'Algoritmos e indignación', ['Fisher'], 'Fisher, Las redes del caos', 'El dilema de las redes'],
  ]),
  ...B('P2-B3', 2, q('P2-B3'), [
    [9, 'El recurso como maldición', ['Kinzer'], 'Kinzer, Todos los hombres del Sha', 'Persépolis'],
    [10, 'El Estado como protección armada', ['Tilly'], 'Tilly, «La guerra y la construcción del Estado como crimen organizado»', 'Ciudad de Dios'],
    [11, 'Pueblo mapuche y Estado', ['Bengoa'], 'Bengoa, Historia del pueblo mapuche', 'Comparar una noticia de la Macrozona Sur en dos medios'],
    [12, 'Zonas de sacrificio', [], 'Ficha del mapa del INDH y dos reportajes', 'Mi caso: ¿quién gana, quién pierde, quién decide?'],
    [13, 'Campamentos y calle', [], 'Catastro de campamentos y mi tesina releída', '¿Qué cambiaría hoy de mi tesina?'],
  ]),
  ...B('P2-B4', 2, q('P2-B4'), [
    [14, 'El mito del salvador', ['Mortenson', 'Krakauer'], 'Mortenson, Tres tazas de té, y Krakauer, Three Cups of Deceit', 'Comparar los dos relatos'],
    [15, 'Qué es la psicología comunitaria', ['Montero'], 'Montero, Introducción a la psicología comunitaria, caps. 1-2', 'En el voluntariado: ¿quién decidía y quién ejecutaba?'],
    [16, 'Psicología desde los oprimidos', ['Martín-Baró'], 'Martín-Baró, «Hacia una psicología de la liberación»', 'Machuca'],
    [17, 'Investigar con la comunidad', ['Fals Borda'], 'Fals Borda, Una sociología sentipensante (investigación acción participativa)', 'Cómo estudiaría mi caso junto a quienes lo viven'],
  ]),
  ...B('P2-B5', 2, q('P2-B5'), [
    [18, 'Personas como fines', ['Kant'], 'Kant, Fundamentación de la metafísica de las costumbres, cap. 2', 'Snowpiercer'],
    [19, 'El mercado separado de la sociedad', ['Polanyi'], 'Polanyi, La gran transformación, cap. 6', 'Parásitos'],
    [20, 'El Estado total', ['Arendt'], 'Arendt, Los orígenes del totalitarismo, «Ideología y terror»', 'China en espejo: reportaje de titular sobre el crédito social contra análisis especializado'],
    [21, 'Ni Estado ni mercado', ['Ostrom'], 'Ostrom, El gobierno de los bienes comunes, cap. 1', 'Buscar en mi caso una organización que administre algo común'],
    [22, 'Cierre', [], 'Relectura de los cuadernos', 'Ensayo de 3 a 5 páginas: mi caso chileno a la luz de tres autores de los dos planes'],
  ]),
];

export const PLAN_POR_ID = Object.fromEntries(PLANES.map(p => [p.id, p]));

export const CURSOS = [
  { id: 'curso-marco-logico', titulo: 'Formulación de proyectos con marco lógico', inicio: '2027-03-01', fin: '2027-05-31', estado: 'porEmpezar' },
  { id: 'curso-plous', titulo: 'Social Psychology (Scott Plous, Coursera)', inicio: '2027-06-01', fin: '2027-08-31', estado: 'porEmpezar' },
];

export const LOGROS_INICIALES = [
  { fecha: null, texto: 'Defensa de práctica: 43 de 44 puntos, sin preguntas de la comisión', dim: 'trabajo' },
  { fecha: null, texto: 'Supervisión en terreno: 7,0', dim: 'trabajo' },
  { fecha: '2026-11-11', texto: 'Diccionario de Competencias oficial', dim: 'trabajo' },
  { fecha: null, texto: 'Nueve perfiles de cargo firmados por la Directora General', dim: 'trabajo' },
  { fecha: null, texto: 'Protocolo de Reclutamiento y Selección oficial', dim: 'trabajo' },
  { fecha: null, texto: 'Ponderación de competencias con 20 personas, para 9 de 9 cargos', dim: 'trabajo' },
  { fecha: null, texto: 'Sistema de evaluación de desempeño en planillas, probado con casos', dim: 'trabajo' },
  { fecha: null, texto: 'Registro de jornada directiva: 15 registros analizados e informe enviado', dim: 'trabajo' },
  { fecha: null, texto: 'Talleres con directoras y reuniones individuales con las tres', dim: 'social' },
  { fecha: '2026-11-21', texto: 'Montaña: Cerro San Cristóbal (noviembre de 2026) y Cerro El Carbón (21-11-2026)', dim: 'montana' },
];
// METAS.md no fecha la mayoría de los logros de práctica: quedan sin fecha (no se inventa).

export const CUMBRES_REALES_INICIALES = [
  { nombre: 'Cerro San Cristóbal', fecha: '2026-11-01', precision: 'mes' },
  { nombre: 'Cerro El Carbón', fecha: '2026-11-21', precision: 'dia' },
];

export const SI_ENTONCES_PLANTILLAS = [
  { si: 'es martes o jueves y llego sin energía', entonces: 'hago 20 min de movilidad', dim: 'deporte' },
  { si: 'un texto pesa más de 2 días', entonces: 'leo el resumen y voy a la obra', dim: 'estudio' },
  { si: 'llego al club y me da ansiedad', entonces: 'saludo a una persona por su nombre y ahí puedo irme', dim: 'social' },
  { si: 'me quedo en blanco', entonces: 'miro el título y digo «lo central aquí es…»', dim: 'social' },
  { si: 'me hablo con dureza', entonces: 'abro Reparar', dim: 'sueno' },
];

export const ESCALERAS = {
  club: { nombre: 'Club de montañismo', peldanos: [
    'Saludar a dos personas por su nombre', 'Preguntar qué ruta han hecho', 'Ofrecer ayuda concreta',
    'Quedarme 10 minutos después', 'Proponer una salida a una persona', 'Organizar una salida grupal'] },
  trabajo: { nombre: 'Trabajo', peldanos: [
    'Saludar y decir mi nombre', 'Preguntar algo de la tarea', 'Comentar algo en la pausa',
    'Almorzar con alguien', 'Contar que estudié psicología organizacional', 'Preguntarle a una jefatura por el área de personas'] },
  viaje: { nombre: 'Viaje', peldanos: [
    'Saludar en el sendero', 'Preguntar de dónde viene alguien', 'Compartir un dato de la ruta',
    'Ofrecer algo', 'Caminar un tramo con otro mochilero', 'Cenar en grupo en el camping'] },
};

// Foco del trimestre (METAS.md §4)
export const FOCO_TRIMESTRE = {
  1: { nombre: 'Enero a marzo', trabajo: 'Part time o temporada en el sur; encuestador en terreno', estudio: 'Terminar el plan de libertad; curso de marco lógico desde marzo; corregir el artículo', montana: 'Fuerza 3 veces por semana; reconocer la Sierra de Ramón; ruta corta en el sur en marzo', gente: 'Volver al club; conversaciones informativas' },
  2: { nombre: 'Abril a junio', trabajo: 'Plan de invierno para personas en situación de calle; voluntariado', estudio: 'Bloques 1 y 2 del plan de poder', montana: 'Cerro La Cruz en otoño', gente: 'Quedarme a conversar; proponer una salida' },
  3: { nombre: 'Julio a septiembre', trabajo: 'Decisión de carrera y postulaciones', estudio: 'Bloques 3 a 5; curso de psicología social', montana: 'Curso de montaña invernal', gente: 'Organizar una salida grupal' },
  4: { nombre: 'Octubre a diciembre', trabajo: 'Servicio País si ya tengo el título', estudio: 'Ensayo final', montana: 'Sierra de Ramón integral; reservar el circuito O apenas abra la temporada 2027-28', gente: 'Revisar qué situaciones me pesan menos que en enero' },
};

export const TEORIA = [
  { titulo: 'Sin rachas que se rompen', texto: 'Formar un hábito tomó en promedio 66 días (rango 18-254), y fallar una oportunidad no afectó el proceso.', ref: 'Lally et al., 2010' },
  { titulo: 'Nada descubierto se pierde', texto: 'Las pérdidas pesan más que las ganancias equivalentes; por eso el juego nunca resta lo que ya lograste.', ref: 'Kahneman y Tversky, 1979' },
  { titulo: 'Volver es fácil', texto: 'Después de un tropiezo aparece el «qué más da»; las fechas de inicio (lunes, inicio de mes) facilitan retomar.', ref: 'Polivy y Herman, 1985; Dai, Milkman y Riis, 2014' },
  { titulo: 'Planes si-entonces', texto: 'Decidir de antemano «si pasa X, hago Y» tiene un efecto medio-grande en el logro de metas (d ≈ 0,65).', ref: 'Gollwitzer y Sheeran, 2006' },
  { titulo: 'Puntos que informan, no que pagan', texto: 'Las recompensas tangibles y esperadas pueden bajar la motivación intrínseca; la retroalimentación informativa no.', ref: 'Deci, Koestner y Ryan, 1999' },
  { titulo: 'Reparar en vez de castigar', texto: 'La autocompasión después de fallar aumentó la motivación para mejorar.', ref: 'Breines y Chen, 2012' },
  { titulo: 'Metas cercanas', texto: 'El esfuerzo aumenta al acercarse a la meta: por eso hay un campamento cada 150 m.', ref: 'Kivetz, Urminsky y Zheng, 2006' },
  { titulo: 'Repaso de ideas', texto: 'Recordar sin mirar y espaciar el repaso mejora la retención a largo plazo.', ref: 'Roediger y Karpicke, 2006; Cepeda et al., 2006' },
];

// ───────────────────────── Fragmentos que revela la niebla ─────────────────────────
// Todo sale de METAS.md (tus metas, reglas y planes). Los datos del circuito O se marcan «verificar».
export const ICONO_DIM = {
  deporte: '💪', estudio: '📖', montana: '⛰️', social: '🤝', carrera: '🧭',
  circuitoO: '🏕️', trabajo: '💼', sueno: '🌙', articulo: '✍️',
};

export const TITULO_FRAGMENTO = {
  deporte: 'Bitácora de fuerza', estudio: 'Idea del camino', montana: 'Hoja de montaña', social: 'Carta de campo',
  carrera: 'Cruce de caminos', circuitoO: 'Mapa del O', trabajo: 'Señal de trabajo', sueno: 'Contemplación', articulo: 'Página del artículo',
};

const f = (dim, textos) => textos.map((texto, i) => ({ id: `${dim}-${i + 1}`, dim, texto }));

export const FRAGMENTOS = {
  deporte: f('deporte', [
    'Fuerza martes, jueves y sábado con BodBot.',
    'El sábado crece de a poco: hacia 90-120 minutos, con más peso en la mochila.',
    'Viernes de descanso si el sábado hay cerro.',
    'Antes de cargar la mano con bastones, revisa el semáforo de rigidez.',
    'Una sesión corta también es una sesión.',
  ]),
  montana: f('montana', [
    'Verano: reconocer las cumbres de la Sierra de Ramón.',
    'Otoño: Cerro La Cruz, de día.',
    'Invierno: curso de montaña invernal. La integral invernal en solitario, solo después.',
    'Primavera: la Sierra de Ramón integral.',
    'Solo rutas y accesos legales y oficiales, con registro y alguien que conozca tu hoja de ruta.',
    'Nada nocturno ni de alto desnivel sin preparación previa.',
    'Ya pisaste El Carbón: 21-11-2026.',
  ]),
  circuitoO: f('circuitoO', [
    'Ruta B: fines de febrero de 2028. Reserva apenas abra la temporada 2027-28.',
    'Marzo de 2027: una ruta corta en el sur, para probar mochila y piernas.',
    'Itinerario de referencia: Central → Serón → Dickson → Los Perros.',
    'Itinerario de referencia: Paso John Gardner → Grey → Paine Grande.',
    'Itinerario de referencia: Valle del Francés y Cuernos → vuelta a Central. Unos 8 días.',
    'Reglas 2025-26 (verificar): máximo 100 personas al día y un solo sentido.',
    'Reglas 2025-26 (verificar): registro en la Guardería Coirón y todos los campamentos reservados antes de entrar.',
    'Entrada para residentes en Chile, temporada 2025-26: $14.200 (verificar).',
    'Señales de avance: ahorro, equipo listo, campamentos reservados y caminatas largas con mochila.',
  ]),
  estudio: f('estudio', [
    'Entender la idea y su propósito, no memorizar frases.',
    'Explica en voz alta antes de mirar. Después compara.',
    'Leer en espejo: por cada autor que te convence, busca a su mejor crítico.',
    'Registro «cambié de opinión»: el antídoto contra el sesgo de confirmación.',
    'El plan es un menú: si un texto pesa, usa un resumen y sigue.',
    'Una página por semana: la idea central, dónde la ves y en qué no estás de acuerdo.',
    '¿Hay libertad si el destino ya está escrito?',
    'Si todo tiene una causa, ¿qué significa que una acción sea mía?',
    '¿La libertad de Eren es afirmación o pura reacción?',
    '¿Qué distingue la libertad de Eren de la de Mikasa?',
    '¿Formar a alguien de élite lo hace más libre o más útil para otro?',
  ]),
  social: f('social', [
    'Club: saludar a dos personas por su nombre.',
    'Club: preguntar qué ruta han hecho.',
    'Club: quedarme 10 minutos después.',
    'Se sube un peldaño cuando el anterior pesa 3 de 10 o menos.',
    'Cuenta lo que hiciste y cómo te hablaste después, no cómo te evaluaron.',
    'Viaje: saludar en el sendero y preguntar de dónde viene alguien.',
    'Trabajo: saludar y decir tu nombre.',
  ]),
  carrera: f('carrera', [
    'Febrero: la primera conversación informativa.',
    'Meta: 3 conversaciones informativas y 1 voluntariado en terreno.',
    'Marzo a junio: voluntariado.',
    'Fines de junio: terreno, investigación o plan B (gestión de personas en empresa).',
    'La señal para decidir es tu registro semanal de energía.',
  ]),
  trabajo: f('trabajo', [
    'Enero: part time y postular como encuestador en terreno.',
    'Abril-mayo: postular a los equipos del plan de invierno para personas en situación de calle.',
    'Octubre: Servicio País, si ya tienes el título.',
    'Señal de avance: postulaciones enviadas por mes.',
  ]),
  articulo: f('articulo', [
    'Primera semana de enero: correo al profesor.',
    'Enero: las correcciones de la tesina.',
    'Meta: reenviar a una revista la tesina sobre personas en situación de calle, corregida.',
  ]),
  sueno: f('sueno', [
    'El descanso decidido no es fracaso.',
    'Con poco sueño sube la ansiedad: protege la noche antes de un día importante.',
    'Frente a la autocrítica: qué pasó, qué reparo y qué hago distinto. Y ahí termina.',
    'Defensa de práctica: 43 de 44 puntos, sin preguntas de la comisión.',
    'Diccionario de Competencias oficial desde el 11-11-2026.',
    'Nueve perfiles de cargo firmados por la Directora General.',
    'Supervisión en terreno: 7,0.',
  ]),
};

export const FRAGMENTO_POR_ID = Object.fromEntries(Object.values(FRAGMENTOS).flat().map(x => [x.id, x]));

// Íconos y nombres cortos para las fichas de registro
export const FICHAS = {
  fuerza: { icono: '🏋️', corto: 'Fuerza', sub: 'sesión BodBot' },
  caminata: { icono: '🥾', corto: 'Caminata', sub: 'larga, con mochila' },
  salida: { icono: '⛰️', corto: 'Cerro', sub: 'preparar o anotar salida' },
  orden: { icono: '🧺', corto: 'Orden', sub: 'misión de 10 min' },
  encuentro: { icono: '🤝', corto: 'Encuentro', sub: 'visita, junta o conversar' },
  cuaderno: { icono: '📓', corto: 'Cuaderno', sub: 'página de la semana' },
  repaso: { icono: '🧠', corto: 'Repaso', sub: 'idea en voz alta' },
  linkedin: { icono: '💼', corto: 'LinkedIn', sub: 'un paso del perfil' },
  aldea: { icono: '📖', corto: 'Lectura', sub: 'texto u obra del plan' },
  curso: { icono: '🎓', corto: 'Curso', sub: 'avancé un módulo' },
  postulacion: { icono: '✉️', corto: 'Postulé', sub: 'a un trabajo' },
  conversacion: { icono: '💬', corto: 'Conversé', sub: 'informativa o voluntariado' },
  articulo: { icono: '✍️', corto: 'Artículo', sub: 'avancé la tesina' },
  circuitoO: { icono: '🏕️', corto: 'Circuito O', sub: 'ahorro, equipo o reservas' },
  pasoO: { icono: '🏕️', corto: 'Circuito O', sub: 'equipo o reservas' },
  ahorroO: { icono: '💰', corto: 'Ahorro O', sub: 'plata para el viaje' },
  peldano: { icono: '🙋', corto: 'Social', sub: 'ejercicio de la escalera' },
  pausa: { icono: '🌙', corto: 'Pausa', sub: 'descanso elegido' },
  reflexion: { icono: '🧠', corto: 'Pensar', sub: 'pregunta difícil' },
  coraje: { icono: '🦁', corto: 'Coraje', sub: 'decisión de coraje' },
  duolingo: { icono: '🦉', corto: 'Duolingo', sub: 'práctica de inglés' },
  introspeccion: { icono: '💭', corto: 'Mirarme', sub: 'introspección' },
};

// Formas de hablarse que la terapia cognitiva describe como distorsiones (Beck, Rush, Shaw y Emery, 1979; Burns, 1980).
// «Me comparé con otros» es una adición propia de este proyecto (regla 7 de METAS.md).
export const PATRONES = [
  { id: 'todo-nada', nombre: 'Si no es perfecto, no vale', ejemplo: '«Si no me sale perfecto, no sirvió.»' },
  { id: 'descontar', nombre: 'Le quité mérito a lo que logré', ejemplo: '«Me fue bien, pero fue suerte.»' },
  { id: 'deberia', nombre: 'Me llené de «debería»', ejemplo: '«Debería estar más avanzado a esta altura.»' },
  { id: 'etiqueta', nombre: 'Me puse una etiqueta', ejemplo: '«Soy un desastre.»' },
  { id: 'catastrofe', nombre: 'Imaginé lo peor', ejemplo: '«Si me equivoco en la entrevista, se acaba todo.»' },
  { id: 'mente', nombre: 'Supuse lo que otros pensaban', ejemplo: '«Seguro pensaron que soy raro.»' },
  { id: 'comparar', nombre: 'Me comparé con otros', ejemplo: '«Los demás ya tienen trabajo y yo no.»' },
];

export const LINKEDIN_PASOS = [
  'Foto profesional',
  'Titular (qué haces y qué buscas)',
  'Extracto «Acerca de»',
  'Experiencia de la práctica con logros concretos (Diccionario de Competencias, 9 perfiles de cargo, Protocolo de Reclutamiento)',
  'Formación y tesina',
  'Aptitudes',
  'Publicar un aprendizaje de la práctica (opcional; después: ¿cómo me hablé?)',
];

// Ayuda «?» de cada pantalla: qué es, cómo se registra y qué da en el juego.
export const AYUDA = {
  sendero: { titulo: 'El sendero', items: [
    ['🧗', 'Tú', 'Subes caminando el Sendero con la ⚡ de tu vida real. Cerrar la semana te da ⚡ extra.'],
    ['⚡', 'Marcha', 'Lo que registras cada día te da ⚡ para caminar. Cerrar la semana da ⚡ extra.'],
    ['🌫️', 'Niebla', 'El ícono gris es una pista de lo que hay debajo. Tócala para saber más.'],
    ['⛺', 'Campamento', 'Al final de cada tramo (50 m de altura) llegas a uno y eliges un recuerdo para tu mochila.'],
    ['＋', 'Registrar', 'El botón naranja abre lo de hoy: cómo amaneces y qué hiciste.'],
    ['📌', 'Esta semana', 'Lo que toca leer, el ejercicio social y el foco del trimestre.'],
  ] },
  expedicion: { titulo: 'Cómo se juega', items: [
    ['🎯', 'La meta', 'Llegar al ⛺ de arriba del tablero. No hace falta en un día: un tramo dura varios días.'],
    ['⚡', 'Energía = pasos', 'Lo que registras con ＋ en tu vida real te da ⚡. Cada paso en el tablero gasta ⚡ según el terreno.'],
    ['👆', 'Caminar', 'Toca una casilla: se dibuja el camino más barato y ves cuánto cuesta. Toca Caminar ▶. Quedas donde te detienes, sin perder nada.'],
    ['⛺', 'Cuánto falta', 'Arriba ves cuánta ⚡ falta aproximadamente para llegar. Si no te alcanza, registra lo que hagas y sigue mañana.'],
    ['🌲', 'Terrenos', 'Senda 1 ⚡ · 🌲 pedrero 2 · 🏔️ cresta 2 · ❄️ nieve 3 · 🌊 río y 🕳️ grieta necesitan equipo · 🧱 roca no se pasa. Lo que ya pisaste cuesta 1.'],
    ['🌫️', 'Niebla', 'Solo ves cerca de ti. Lo que descubres queda visible. El ingenio está en encontrar el camino más barato.'],
    ['⛈️', 'Clima del día', 'Cada día trae su clima. Con tormenta, la cresta y la nieve cuestan más y pueden darte un golpe: tú decides si arriesgar, buscar un desvío o esperar.'],
    ['🎒', 'Equipo', 'Se gana con hábitos reales: 6 sesiones de fuerza = ➰ cuerda para cruzar ríos. Mira cuánto te falta en Mochila › Equipo.'],
    ['🏠', 'Refugios', 'Los refugios marcan el buen camino y ahí te abasteces.'],
    ['🃏', 'Los ✨ son cartas', 'Cada ✨ que pisas es una carta con una misión chica de la vida real (ej.: una sesión corta de fuerza). Se cumple sola cuando la registras con ＋ y luego la usas aquí: +1 ⚡, despejar niebla o +3 fuerzas. Hasta 3 activas; el resto espera en Mochila › Cartas. Nada vence.'],
    ['🔭', 'Mirador', 'Cada semana que cierras ves todo el tramo una vez.'],
    ['💪', 'Criterio de montaña', 'Desde el tramo 2: llevas fuerzas, agua y comida. El agua se rellena en los ríos; la comida se compra en refugios (1 ⚡). Cada 4 pasos fuera de refugio consumes 1 de cada una.'],
    ['⛈️', 'Riesgo a tu decisión', 'Con tormenta puedes pisar cresta y nieve, pero cuesta más y puede haber un golpe que te quita fuerzas. Con más oficio, menos riesgo.'],
    ['⛺', 'Vivac', 'Si terminas el día fuera de un refugio, duermes donde estás. Bosque, carpa, comida y agua hacen una buena noche; nieve o cresta con tormenta, una mala. «Armar vivac» suma preparación.'],
    ['🚁', 'Evacuación', 'Con 0 fuerzas vuelves al último refugio, pierdes las provisiones que llevabas y descansas hasta mañana. Lo explorado no se pierde, ni tus metros, ni tu equipo.'],
    ['📓', 'Oficio', 'Sube con salidas reales a cerro, caminatas, tramos completados y revisiones en la bitácora.'],
  ] },
  registro: { titulo: 'Registrar el día', items: [
    ['🙂', '¿Cómo amaneces?', 'Tu energía (1 a 5), la mano y cuánto dormiste. Sirve para sugerirte cuánto hacer hoy.'],
    ['🏋️', '¿Qué hiciste hoy?', 'Toca lo que hiciste de verdad. Cada ficha muestra los destellos que da. Si te equivocas, toca «Deshacer».'],
    ['🙋', 'Social', 'Un ejercicio de tu escalera social: eliges club, trabajo o viaje, y anotas la ansiedad antes y la máxima durante.'],
    ['⛰️', 'Cerro mañana', 'Si mañana subes un cerro, te recuerda que hoy descansar también cuenta.'],
    ['⭐', 'Día importante mañana', 'Te recuerda dormir temprano: con poco sueño sube la ansiedad.'],
    ['🏕️', 'Circuito O', 'Una sola ficha para tu viaje: ahorro, equipo, reservas o informarte.'],
    ['🩹', 'Reparar', 'Para cuando te hablas con dureza por algo: qué pasó, qué reparo y qué hago distinto. Y ahí termina; no suma ni resta.'],
  ] },
  semana: { titulo: 'Cierre de la semana', items: [
    ['📅', 'Qué es', 'Una vez por semana marcas cómo te fue en cada una de tus 9 áreas. Lo que hiciste ya quedó en lo diario: aquí solo dices cómo te fue.'],
    ['●', 'Avancé', 'Avanzaste en esa área. +10 m.'],
    ['◐', 'Algo', 'Hiciste algo, aunque sea poco. +6 m.'],
    ['☾', 'Pausa', 'Decidiste descansar de esa área. También cuenta: +3 m.'],
    ['⬚', 'Borde punteado', 'Es una sugerencia según lo que registraste. Nada viene marcado: tú decides.'],
    ['📝', 'Resumen', 'En Progreso está el texto para tu consolidación de los días 1 y 15.'],
  ] },
  pensar: { titulo: 'Pensar', items: [
    ['🧠', 'Qué es', 'Una pregunta difícil al día para afinar tu razonamiento y tu ojo crítico. No hay respuesta correcta: lo que cuenta es pensar con rigor.'],
    ['🔧', 'Método', 'Cada pregunta trae una herramienta de pensamiento (contraejemplo, contrafactual, steelman…). Úsala para responder.'],
    ['✍️', 'Respuesta', 'Escribe o dicta con el micrófono del teclado. Responder da +2 ⚡ una vez al día.'],
    ['🔁', 'Volver', 'Puedes releer tus respuestas y volver a pensar una pregunta tiempo después: ver cómo cambió tu mirada es parte del ejercicio.'],
  ] },
  mirarme: { titulo: 'Mirarme', items: [
    ['💭', 'Qué es', 'Preguntas para mirarte con calma sobre temas que trabajas (la voz autocrítica, la mirada externa, el descanso…).'],
    ['🔒', 'Privado', 'Queda solo en tu teléfono. Sin puntaje, sin análisis y sin juicio.'],
    ['➕', 'Tus temas', 'Agrega los temas de tu terapia con tus propias preguntas.'],
    ['🩹', 'Si duele', 'Si una pregunta te deja peor, para ahí. Puedes usar Reparar o simplemente cerrar.'],
  ] },
  atlas: { titulo: 'El Atlas', items: [
    ['✨', 'Constelaciones', 'Cada tarjeta es un bloque de tus planes de lectura; cada estrella, una semana.'],
    ['🟢', 'Estrella en curso', 'La semana que estás leyendo. Toca cualquier estrella para ver el texto y la obra, o fijarla como la actual.'],
    ['📖', 'Registrar lectura', 'En ＋ › Lectura marcas que avanzaste en la aldea en curso.'],
    ['🔜', 'Próximamente', 'Cuaderno de una página por semana, repaso de ideas e hilos entre autores.'],
  ] },
  mochila: { titulo: 'La mochila', items: [
    ['🎒', 'Equipo', 'Lo que ganas con hábitos reales para la expedición, y cuánto te falta para cada ítem.'],
    ['🧗', 'Escaleras', 'Tus ejercicios sociales en orden. Se registran con ＋ › Social.'],
    ['💼', 'LinkedIn', 'Tu lista de pasos. Se registran con ＋ › LinkedIn.'],
    ['🎓', 'Cursos', 'Módulos de cada curso. Marca el que terminas; la tarjeta Esta semana muestra el próximo.'],
    ['🔁', 'Si-entonces', 'Planes del tipo «si pasa X, hago Y». Activa hasta 2 y aparecen en tu tarjeta «📌 Esta semana».'],
    ['🧭', 'Recuerdos', 'Lo que juntaste en los campamentos y las casillas que descubriste.'],
    ['💾', 'Respaldo', 'Descarga un archivo con todos tus datos. Hazlo cada 2 semanas.'],
  ] },
};

// Semana tipo aprobada por Juan (DISENO_JUEGO.md §34.1). Anclas por día, sin horarios rígidos (regla 3).
// 0 = domingo … 6 = sábado. Duolingo va todos los días, después de almorzar.
export const SEMANA_TIPO = {
  1: { ancla: 'Trabajo: una postulación o un paso de LinkedIn', fichas: ['postulacion', 'linkedin', 'aldea'] },
  2: { ancla: 'Fuerza BodBot 18–20', fichas: ['fuerza'] },
  3: { ancla: 'Curso: un módulo', fichas: ['curso', 'encuentro'] },
  4: { ancla: 'Fuerza BodBot 18–20', fichas: ['fuerza', 'aldea'] },
  5: { ancla: 'Descanso si hay cerro mañana · 10 min de orden', fichas: ['orden', 'circuitoO'] },
  6: { ancla: 'Cerro o caminata con mochila (90–120 min)', fichas: ['salida', 'caminata'] },
  0: { ancla: 'Cerrar la semana y elegir el menú', fichas: ['pausa'] },
};
export const DIARIO = ['duolingo'];
export const NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
