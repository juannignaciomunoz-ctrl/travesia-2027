// contenido.js — planes nuevos, preguntas para pensar e introspección, y caminos para explorar.
// Los datos de Torres del Paine, cursos y portales se verificaron en sus fuentes el 25-12-2026 (URL en cada ítem).
// Las ofertas, precios y fechas de cursos cambian: la app siempre muestra «revisa la página».

// ───────────────────────── Plan 3 · Torres del Paine ─────────────────────────
const CONAF = 'https://www.conaf.cl/parques/parque-nacional-torres-del-paine/';
const MEMORIA = 'https://parquetorresdelpaine.cl/wp-content/uploads/2023/04/Lamina_MEMORIA-1.pdf';
const GUIA = 'https://parquetorresdelpaine.cl/wp-content/uploads/2023/04/Guia-de-Conocimiento-y-Buenas-Practicas-para-el-turismo-en-el-PN-Torres-del-Paine-1.pdf';

export const BLOQUES_EXTRA = {
  'P3-B1': { nombre: 'Territorio y gente', pregunta: '¿De quién es un territorio que muchos pueblos y oficios han recorrido?' },
  'P3-B2': { nombre: 'Roca, hielo y vida', pregunta: '¿Qué fuerzas, lentas y rápidas, hicieron este paisaje y lo siguen cambiando?' },
  'P3-B3': { nombre: 'Cuidar lo que se visita', pregunta: '¿Cómo se visita un lugar sin desgastarlo?' },
  'P4-B1': { nombre: 'Escuchar', pregunta: '¿Qué entiendo cuando no entiendo todas las palabras?' },
  'P4-B2': { nombre: 'Leer y escribir mi área', pregunta: '¿Puedo explicar en inglés lo que hago como psicólogo?' },
  'P4-B3': { nombre: 'Hablar', pregunta: '¿Qué me frena al hablar en otro idioma, y qué me ayuda?' },
};

export const PLAN_NOMBRES = {
  1: 'Libertad, voluntad y destino', 2: 'Poder, territorio y comunidad',
  3: 'Torres del Paine', 4: 'Inglés',
};

const sem = (plan, bloque, semana, tema, texto, obra, fuente) => ({
  id: `P${plan}-S${String(semana).padStart(2, '0')}`, plan, bloque, semana, tema, autores: [], texto, obra, fuente, libre: true,
});

export const PLANES_EXTRA = [
  sem(3, 'P3-B1', 1, 'El nombre y el lugar',
    '«Paine» viene del mapudungun y los aónikenk lo usaban para el azul y el celeste: al macizo le decían Carrón Payne, «montaña azul». El parque se creó el 13 de mayo de 1959 (DS 383) en la provincia de Última Esperanza.',
    'Busca el parque en un mapa: ubica el macizo, el lago Grey y la ruta del O. Las fuentes oficiales dan superficies distintas (170.974, 181.414 y 227.298 ha): ¿por qué podría ser?', GUIA),
  sem(3, 'P3-B1', 2, 'Aónikenk y kawésqar',
    'Los primeros habitantes fueron grupos nómades que formaron la cultura aónikenk o tehuelche (del 11.000 AP hasta cerca de 1930). En la reserva de la biosfera también se reconoce a los kawésqar, navegantes de los canales australes.',
    'Lee la lámina de memoria histórica del parque y anota qué cambió para los aónikenk con la llegada de la ganadería.', MEMORIA),
  sem(3, 'P3-B1', 3, 'Colonos, baqueanos y exploradores',
    'Desde 1870 llegan colonos y ganadería. Las exploraciones parten con baqueanos como Santiago Zamora; la primera expedición científica la hizo en 1877 el teniente chileno Juan Tomás Rogers.',
    '¿Quién cuenta la historia de un lugar? Compara cómo aparecen los baqueanos y los exploradores en las fuentes.', MEMORIA),
  sem(3, 'P3-B2', 4, 'Granito sobre sedimento',
    'Las torres son granito: un lacolito que se intruyó hace unos 12,5 millones de años (Mioceno) bajo rocas sedimentarias más antiguas, que hoy son la «cresta oscura» de los Cuernos. El hielo y la erosión lo dejaron a la vista.',
    'Mira una foto de los Cuernos del Paine y distingue la roca clara (granito) de la oscura (sedimentaria).', 'https://plannacionalgeologia.sernageomin.cl/geologia-torres-paine/'),
  sem(3, 'P3-B2', 5, 'El hielo que retrocede',
    'El glaciar Grey baja del Campo de Hielo Patagónico Sur. Entre 1949 y 2004 perdió 7,4 km² de superficie. Gran parte de las morrenas que rodean los lagos se depositó entre hace 14.100 y 12.500 años.',
    'Busca fotos del glaciar Grey de distintas décadas. ¿Qué cambia y qué no puedes saber solo mirando?', 'https://repositorio.uchile.cl/bitstream/handle/2250/186656/cambios-del-area-del-glaciar-grey.pdf?sequence=1'),
  sem(3, 'P3-B2', 6, 'Puma, guanaco, huemul y cóndor',
    'CONAF registra 126 especies de aves (ñandú, cóndor, flamenco chileno, carpintero) y unas 25 de mamíferos, entre ellas el puma, el guanaco y el huemul, este último escaso y esquivo. El puma es un factor importante de muerte de guanacos en el parque.',
    'Elige un animal y averigua cómo lo afecta el turismo. ¿Qué harías distinto al caminar el O?', CONAF),
  sem(3, 'P3-B3', 7, 'Fuego y reserva de la biosfera',
    'La UNESCO declaró el parque reserva de la biosfera el 28 de abril de 1978. Tres grandes incendios (1985, 2005 y 2011-2012) se originaron por descuidos de visitantes; el de 2011-2012 comenzó el 27 de diciembre cerca del lago Grey y quemó más de 17.600 ha.',
    'Lee las reglas vigentes de fuego y campamentos de CONAF. ¿Qué regla te habría parecido exagerada antes de esta semana?', 'https://bibliogrd.senapred.gob.cl/bitstream/handle/1671/6403/Incendio%20Forestal%20Torres%20del%20Paine%202011.pdf?isAllowed=y&sequence=1'),
  sem(3, 'P3-B3', 8, 'Mi circuito, con otros ojos',
    'Repasa tus páginas del plan: nombre, pueblos, roca, hielo, fauna y fuego.',
    'Escribe una página: qué quieres mirar en cada tramo del O (Serón, Dickson, Los Perros, el paso, Grey, el Francés) con lo que aprendiste.', null),
  sem(4, 'P4-B1', 1, 'Un episodio al día',
    '6 Minute English (BBC Learning English): episodios cortos con transcripción, nivel intermedio.',
    'Escucha 3 episodios esta semana sin mirar el texto; después léelo y anota 5 palabras nuevas.', 'https://www.bbc.co.uk/learningenglish/podcasts'),
  sem(4, 'P4-B1', 2, 'Historias para nivel B1',
    'Series de audio gratuitas del British Council para nivel intermedio (por ejemplo, «Writing home»).',
    'Escucha 2 episodios y resume cada uno en voz alta, en inglés, en 1 minuto.', 'https://learnenglish.britishcouncil.org/free-resources/general/audio-series'),
  sem(4, 'P4-B1', 3, 'Noticias en inglés',
    '«Learning English from the News» (BBC): noticias reales explicadas.',
    'Elige una noticia sobre Chile o Sudamérica y explica en inglés qué pasó y qué opinas.', 'https://www.bbclearningenglish.org/'),
  sem(4, 'P4-B2', 4, 'Mi profesión en inglés',
    'Vocabulario de tu área: organizational development, job profile, competency framework, community intervention, homelessness, fieldwork.',
    'Escribe 5 oraciones sobre tu práctica usando esas palabras (Diccionario de Competencias = competency dictionary).', null),
  sem(4, 'P4-B2', 5, 'Leer un abstract',
    'Busca un artículo en inglés sobre personas en situación de calle o sobre desarrollo organizacional.',
    'Lee solo el abstract dos veces; explica en español y luego en inglés de qué trata.', null),
  sem(4, 'P4-B2', 6, 'Mi pitch de 60 segundos',
    'Quién eres, qué hiciste y qué buscas, en inglés.',
    'Escríbelo, grábate leyéndolo y escúchate una vez (sin juzgarte: solo una cosa a mejorar).', null),
  sem(4, 'P4-B3', 7, 'Pensar en voz alta',
    'Elige una pregunta de tus planes de lectura (libertad o poder).',
    'Responde en voz alta en inglés durante 2 minutos, aunque te equivoques.', null),
  sem(4, 'P4-B3', 8, 'Una conversación',
    'Busca una oportunidad real: un intercambio de idiomas, un video con alguien o un mochilero en el sendero (escalera «Viaje»).',
    'Ten una conversación corta en inglés y anota después cómo te hablaste.', null),
];

// ───────────────────────── Pensar: preguntas muy difíciles ─────────────────────────
// Cada una trae un «método» breve: una herramienta de pensamiento para responderla mejor.
export const PREGUNTAS_PENSAR = [
  { id: 'pc01', tema: 'Libertad', texto: 'Si conocieras todas las causas de tu próxima decisión, ¿seguiría siendo tuya? Defiende el sí y luego el no con el mismo rigor.', metodo: 'Steelman: formula la mejor versión del argumento contrario antes de rebatirlo.' },
  { id: 'pc02', tema: 'Libertad', texto: '¿Es más libre quien elige entre muchas opciones o quien quiere lo que quiere querer (Frankfurt)? Da un caso donde las dos respuestas choquen.', metodo: 'Busca un contraejemplo que rompa tu primera respuesta.' },
  { id: 'pc03', tema: 'Poder', texto: '¿Qué tendría que pasar para que dejes de creer que la obediencia (Milgram) se explica más por la situación que por el carácter?', metodo: 'Falsabilidad: define qué evidencia te haría cambiar de opinión.' },
  { id: 'pc04', tema: 'Poder', texto: 'Elige un problema de tu comuna. Explícalo primero como fallas individuales y luego como un patrón estructural. ¿Qué explicación te deja hacer algo distinto el lunes?', metodo: 'Niveles de análisis: individuo, grupo, organización, sistema.' },
  { id: 'pc05', tema: 'Estructuras', texto: 'Un programa social «funciona» según su informe. ¿Qué tres cosas necesitarías saber para creerlo?', metodo: 'Contrafactual: ¿qué habría pasado sin el programa?' },
  { id: 'pc06', tema: 'Estructuras', texto: 'Piensa en una regla de tu última organización que nadie cuestionaba. ¿A quién beneficiaba, a quién le costaba y quién la podía cambiar?', metodo: 'Mapa de actores: intereses, poder y costos.' },
  { id: 'pc07', tema: 'Estructuras', texto: '¿Por qué un sistema puede producir resultados que nadie dentro de él quiere? Da un ejemplo con personas en situación de calle.', metodo: 'Ciclos de retroalimentación: dibuja qué refuerza qué.' },
  { id: 'pc08', tema: 'Evidencia', texto: 'Leíste una noticia que confirma justo lo que ya pensabas. ¿Qué harías distinto si confirmara lo contrario?', metodo: 'Sesgo de confirmación: aplica el mismo estándar a lo que te gusta y a lo que no.' },
  { id: 'pc09', tema: 'Evidencia', texto: '«El 80 % de los participantes mejoró». ¿Qué falta para que ese dato signifique algo?', metodo: 'Tasa base y grupo de comparación.' },
  { id: 'pc10', tema: 'Evidencia', texto: 'Dos fuentes oficiales dan cifras distintas sobre lo mismo. ¿Cómo decides sin elegir la que te conviene?', metodo: 'Pregunta qué midió cada una, cuándo y con qué definición.' },
  { id: 'pc11', tema: 'Ética', texto: '¿Cuándo ayudar a una comunidad se convierte en decidir por ella? Pon el límite con un ejemplo concreto.', metodo: 'Distingue fines y medios: ¿quién define el problema?' },
  { id: 'pc12', tema: 'Ética', texto: 'Si una intervención mejora indicadores pero la comunidad no la quiere, ¿se debe seguir? Responde desde Kant y desde un utilitarista.', metodo: 'Cambia de marco ético y observa qué cambia en tu respuesta.' },
  { id: 'pc13', tema: 'Mirada propia', texto: '¿En qué tema importante estás más seguro de tener razón? Escribe el mejor argumento de quien piensa lo contrario.', metodo: 'Lectura en espejo, como en tus planes.' },
  { id: 'pc14', tema: 'Mirada propia', texto: '¿Qué creías hace cinco años que hoy te parece ingenuo? ¿Qué creencia actual podría correr la misma suerte?', metodo: 'Humildad epistémica: tu yo futuro como crítico.' },
  { id: 'pc15', tema: 'Estructuras', texto: 'Una organización tiene alta rotación. Propón tres explicaciones que no culpen a las personas que se van, y cómo distinguirías entre ellas.', metodo: 'Hipótesis rivales y qué dato las separa.' },
  { id: 'pc16', tema: 'Poder', texto: '¿Un algoritmo puede tener ideología? Argumenta con un ejemplo de redes sociales y otro de selección de personal.', metodo: 'Busca dónde se esconden las decisiones humanas en un sistema «neutral».' },
  { id: 'pc17', tema: 'Libertad', texto: 'Eren, Mikasa y tú: ¿qué distingue elegir de reaccionar? Describe una decisión tuya de esta semana con esa lente.', metodo: 'Del concepto al caso: aplica la teoría a algo propio y concreto.' },
  { id: 'pc18', tema: 'Evidencia', texto: '¿Qué es más probable: que tu intuición sobre alguien sea correcta o que te estés dejando llevar por una primera impresión? ¿Cómo lo pondrías a prueba?', metodo: 'Convierte la intuición en una hipótesis comprobable.' },
  { id: 'pc19', tema: 'Ética', texto: '¿Es justo que tu tesina sobre personas en situación de calle te dé un beneficio profesional? ¿Qué le debes a quienes participaron?', metodo: 'Reciprocidad: quién da, quién recibe y quién decide.' },
  { id: 'pc20', tema: 'Estructuras', texto: '¿Qué tienen en común un campamento, una organización con mala gestión y una montaña con turismo masivo? Busca un patrón que se repita.', metodo: 'Analogía estructural: compara relaciones, no apariencias.' },
  { id: 'pc21', tema: 'Mirada propia', texto: 'Si tu peor crítico describiera tu forma de pensar, ¿qué diría que tiene razón y qué sería injusto?', metodo: 'Separa la crítica útil del ruido.' },
  { id: 'pc22', tema: 'Poder', texto: 'Cuando el Estado no está, ¿quién pone las reglas en un territorio que conoces? ¿Es eso mejor, peor o solo distinto?', metodo: 'Evita juzgar antes de describir.' },
];

// ───────────────────────── Mirarme: introspección ─────────────────────────
// Temas iniciales tomados de METAS.md; Juan agrega los suyos en la app. Sin puntajes ni análisis.
export const TEMAS_INTROSPECCION = [
  { id: 'it-autocritica', nombre: 'La voz autocrítica', preguntas: [
    '¿Qué frase te dijiste hoy que no le dirías a un amigo?',
    '¿De quién aprendiste esa forma de hablarte?',
    '¿Qué intenta protegerte esa voz cuando aparece?',
    'Si esa voz tuviera razón en algo, ¿en qué sería? ¿Y en qué exagera?',
  ] },
  { id: 'it-mirada', nombre: 'El peso de la mirada externa', preguntas: [
    '¿En qué momento de esta semana actuaste pensando en cómo te verían?',
    '¿Qué harías distinto si nadie fuera a enterarse?',
    '¿Qué opinión ajena te sigue pesando, y qué sabes tú que esa persona no sabe?',
    '¿Cómo te hablaste después de exponerte?',
  ] },
  { id: 'it-visible', nombre: 'Ser la cara visible', preguntas: [
    '¿Qué logro tuyo te cuesta mostrar, y por qué?',
    '¿Qué es lo peor que imaginas si te ven equivocarte? ¿Qué tan probable es?',
    '¿Cuándo te sentiste orgulloso de algo sin que nadie lo supiera?',
  ] },
  { id: 'it-curiosidad', nombre: 'Curiosidad u obligación', preguntas: [
    '¿Qué hiciste esta semana por curiosidad y qué por obligación? ¿Cómo se sintió cada uno en el cuerpo?',
    '¿Qué obligación podrías convertir en una pregunta que te interese?',
    '¿Qué dejaste de hacer cuando se volvió un deber?',
  ] },
  { id: 'it-descanso', nombre: 'Descanso y ansiedad', preguntas: [
    '¿Qué te quita el sueño antes de los días importantes?',
    '¿Qué necesitas para darte permiso de descansar sin culpa?',
    '¿Cómo distingues una pausa elegida de una evitación?',
  ] },
];

// ───────────────────────── Explorar: cursos y caminos laborales ─────────────────────────
// Ligados a tu interés: reconocer patrones estructurales, desmenuzarlos y trabajar en ellos.
export const EXPLORAR = {
  cursos: [
    { titulo: 'Practising systems thinking in practice (STiP)', donde: 'OpenLearn · Open University · gratis · 10 h · avanzado', por: 'Mirar situaciones complejas como sistemas: la base de lo que describes.', url: 'https://www.open.edu/openlearn/science-maths-technology/practising-systems-thinking-practice-stip' },
    { titulo: 'Systems Thinking Basics', donde: 'Coursera · inscripción gratuita (certificado pagado)', por: 'Mapear elementos, conexiones y ciclos de retroalimentación.', url: 'https://www.coursera.org/learn/systems-thinking-basics' },
    { titulo: 'Developing a Systems Mindset', donde: 'Coursera · University of Colorado Boulder · 3 módulos', por: 'Pensamiento sistémico aplicado a comunidades.', url: 'https://www.coursera.org/learn/systems-mindset' },
    { titulo: 'Systems Change Masterclass', donde: 'Ashoka · a tu ritmo · también en español', por: 'Diseñar estrategias de cambio sistémico para iniciativas sociales.', url: 'https://community.ashoka.org/en/learn/systems-change-masterclass' },
    { titulo: 'Participatory Community Facilitator', donde: 'IN.PACT · gratis · a tu ritmo · en español', por: 'Facilitar procesos participativos y cocreación con comunidades.', url: 'https://www.inpact-community.eu/es/course' },
    { titulo: 'Evaluating Social Programs (J-PAL)', donde: 'MITx Online', por: 'Saber si un programa social realmente funciona: teoría de cambio y evaluación.', url: 'https://mitxonline.mit.edu/courses/course-v1:MITxT+JPAL101x' },
    { titulo: 'Measuring Social Impact: evaluation methods', donde: 'UTS Open · gratis', por: 'Marcos y herramientas de evaluación en lenguaje simple.', url: 'https://open.uts.edu.au/faculty/business/measuring-social-impact-part-2---evaluation-methods' },
  ],
  diplomados: [
    { titulo: 'Diplomado en Gestión del Cambio e Innovación Organizacional', donde: 'U. de Chile · FACSO', por: 'Desarrollo organizacional con mirada de cambio.', url: 'https://facso.uchile.cl/psicologia/postgrado--postitulo-y-eduacion-continua/diplomados-de-postitulo/gestion-del-cambio-e-innovacion-organizacional' },
    { titulo: 'Diplomado en Desarrollo Organizacional', donde: 'UC · Escuela de Psicología · 3 meses', por: 'Diseñar, gestionar y evaluar intervenciones en organizaciones.', url: 'https://psicologia.uc.cl/diplomado/diplomado-en-desarrollo-organizacional' },
    { titulo: 'Diplomado en Análisis de redes organizacionales y ecosistemas', donde: 'UC · Educación Continua', por: 'Ver patrones de relaciones, liderazgos y actores clave: muy afín a lo estructural.', url: 'https://educacioncontinua.uc.cl/programas/diplomado-en-analisis-de-redes-organizacionales-y-ecosistemas' },
    { titulo: 'Curso Análisis de Redes Sociales para ciencias sociales', donde: 'UC · Educación Continua · con R', por: 'Herramienta metodológica para mapear estructuras sociales.', url: 'https://educacioncontinua.uc.cl/programas/analisis-de-redes-sociales-para-la-investigacion-en-ciencias-sociales' },
    { titulo: 'Diplomado en Metodologías de Intervención Socio-Comunitarias', donde: 'PUCV · Formación Continua', por: 'Diseñar, implementar y evaluar intervención territorial.', url: 'https://formacioncontinuapucv.cl/programas/diplomado-en-metodologias-de-intervencion-socio-comunitarias-5' },
    { titulo: 'Diplomado en Evaluación Participativa de Programas Sociales', donde: 'UDD · Psicología', por: 'Evaluar programas con la comunidad, no solo sobre ella.', url: 'https://psicologia.udd.cl/files/2023/08/brochure-diplomado-en-evaluacion-participativa-de-programas-sociales-231024.pdf' },
  ],
  caminos: [
    { titulo: 'Intervención con personas en situación de calle', que: 'Diagnóstico psicosocial, acompañamiento y trabajo en red (Programa Calle, Vivienda Primero, municipios).', buscar: 'psicólogo programa calle', por: 'Conecta con tu tesina y tu meta del plan de invierno.' },
    { titulo: 'Servicio País', que: 'Un año en comunas aisladas levantando proyectos con la comunidad.', buscar: 'Servicio País profesional', por: 'Terreno puro: sirve para tu decisión de junio.', url: 'https://www.serviciopais.cl/' },
    { titulo: 'Investigación social y encuestas', que: 'Trabajo de campo, coordinación de encuestas y análisis de datos sociales (ministerios, centros de estudio).', buscar: 'investigación social encuestas psicólogo', por: 'El lado «investigar» de tu decisión: ver patrones en datos.' },
    { titulo: 'Desarrollo organizacional', que: 'Diagnóstico, cambio y diseño de procesos en organizaciones (lo que ya hiciste en tu práctica).', buscar: 'analista desarrollo organizacional', por: 'Tu plan B con experiencia demostrable.' },
    { titulo: 'Programas comunitarios municipales', que: 'DIDECO, salud mental comunitaria, redes de apoyo y cuidados.', buscar: 'psicólogo comunitario municipalidad', por: 'Territorio con institución detrás: punto medio entre terreno y gestión.' },
  ],
  portales: [
    { titulo: 'Empleos Públicos', url: 'https://empleospublicos.cl/' },
    { titulo: 'Servicio País · postulaciones', url: 'https://serviciopais.cl/postulaciones-abiertas/' },
    { titulo: 'Pegas con Sentido', url: 'https://www.pegasconsentido.cl/ofertas-laborales' },
  ],
};

export const linkLinkedin = q => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=Chile`;
export const linkCoursera = q => `https://www.coursera.org/search?query=${encodeURIComponent(q)}`;
