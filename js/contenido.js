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
    '«Paine» es una palabra del mapudungun que los aónikenk usaban para el azul y el celeste: al macizo le decían Carrón Payne, «montaña azul». El parque nació el 13 de mayo de 1959 (DS 383) como «Parque Nacional de Turismo Lago Grey», con solo 4.332 ha; en 1962 se amplió a 24.532 ha y tomó el nombre de Torres del Paine, y siguió creciendo hasta 1979.',
    'Busca el parque en un mapa: ubica el macizo, el lago Grey y la ruta del O. Hoy las fuentes oficiales dan superficies distintas (170.974, 181.414 y 227.298 ha): ¿qué podría explicar la diferencia?', MEMORIA),
  sem(3, 'P3-B1', 2, 'Aónikenk y kawésqar',
    'La presencia humana en la zona supera los 11.000 años antes del presente (AP). Grupos nómades terrestres llegaron a conformar la cultura aónikenk o tehuelche, cuyo modo de vida nómade en el territorio fue desplazado hacia 1930 por la ganadería; sus descendientes siguen vivos. Los kawésqar, navegantes de los canales australes, habitaron el oeste de la reserva.',
    'Lee la lámina de memoria histórica del parque y anota qué cambió para los aónikenk con la llegada de la ganadería.', MEMORIA),
  sem(3, 'P3-B1', 3, 'Colonos, baqueanos y exploradores',
    'La memoria histórica del parque sitúa la etapa de colonos y ganadería entre 1870 y 1979. Las exploraciones parten con baqueanos como Santiago Zamora; la primera expedición científica la hizo en 1877 el teniente chileno Juan Tomás Rogers.',
    '¿Quién cuenta la historia de un lugar? Compara cómo aparecen los baqueanos y los exploradores en las fuentes.', MEMORIA),
  sem(3, 'P3-B2', 4, 'Sedimento sobre granito',
    'Las torres son granito: un lacolito que se intruyó hace unos 12,5 millones de años (Mioceno) bajo rocas sedimentarias más antiguas. Esas rocas oscuras siguen encima del granito claro en la cima de los Cuernos; en las Torres, el hielo y la erosión retiraron ese techo y dejaron el granito a la vista.',
    'Mira una foto de los Cuernos del Paine y distingue la roca clara (granito) de la oscura (sedimentaria).', 'https://plannacionalgeologia.sernageomin.cl/geologia-torres-paine/'),
  sem(3, 'P3-B2', 5, 'El hielo que retrocede',
    'El glaciar Grey baja del Campo de Hielo Patagónico Sur. Un estudio midió que entre 1949 y 2004 perdió 7,4 km² de superficie, y el retroceso ha seguido. Las morrenas (lomas de roca que deja el hielo al retirarse) que rodean los lagos se depositaron en buena parte entre hace 14.100 y 12.500 años.',
    'Busca fotos del glaciar Grey de distintas décadas y un dato más reciente que el de 2004. ¿Qué cambia y qué no puedes saber solo mirando?', 'https://repositorio.uchile.cl/bitstream/handle/2250/186656/cambios-del-area-del-glaciar-grey.pdf?sequence=1'),
  sem(3, 'P3-B2', 6, 'Puma, guanaco, huemul y cóndor',
    'CONAF registra 126 especies de aves (ñandú, cóndor, flamenco chileno, carpintero negro) y unas 25 de mamíferos, entre ellas el puma, el guanaco y el huemul. El huemul está clasificado «En Peligro» en Chile (la última estimación nacional habla de unos 1.048 ejemplares). Puma y guanaco forman una relación depredador-presa que moldea dónde y cómo se mueven los rebaños.',
    'Elige un animal y averigua cómo lo afecta el turismo. ¿Qué harías distinto al caminar el O?', 'https://clasificacionespecies.mma.gob.cl/wp-content/uploads/2019/10/FICHA_Web_huemul.pdf'),
  sem(3, 'P3-B3', 7, 'Fuego y reserva de la biosfera',
    'La UNESCO declaró el parque reserva de la biosfera el 28 de abril de 1978. Tres grandes incendios (1985, 2005 y 2011-2012) se originaron por descuidos de visitantes; el de 2011-2012 comenzó el 27 de diciembre cerca del lago Grey y quemó más de 17.600 ha.',
    'Lee las reglas vigentes de fuego y campamentos de CONAF. Además del descuido individual, ¿qué factores estructurales (viento, sequedad, número de visitantes, capacidad de control) hacen que un fuego se vuelva enorme?', 'https://bibliogrd.senapred.gob.cl/bitstream/handle/1671/6403/Incendio%20Forestal%20Torres%20del%20Paine%202011.pdf?isAllowed=y&sequence=1'),
  sem(3, 'P3-B2', 8, 'Bosque, estepa y viento',
    'El parque mezcla ambientes distintos en poca distancia: bosques, matorrales, estepa y zonas de altura, con un viento patagónico que marca todo.',
    'Averigua qué ambientes vegetales reconoce CONAF en el parque y por qué el oeste es más húmedo que el este. Ubícalos en tu ruta del O.', CONAF),
  sem(3, 'P3-B3', 9, '¿Quién gobierna un parque?',
    'CONAF administra el parque, pero en el O conviven campamentos y servicios de distintos operadores, cupos diarios y miles de visitantes.',
    'Mapea los actores: Estado, operadores, guías, comunidad local, visitantes. ¿Es el parque un bien común en el sentido de Ostrom? ¿Qué reglas lo protegen y quién las hace cumplir?', CONAF),
  sem(3, 'P3-B3', 10, 'Mi circuito, con otros ojos',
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
    'Elige una noticia sobre Chile o Sudamérica y explica en inglés qué pasó y qué opinas.', 'https://www.bbc.co.uk/learningenglish/'),
  sem(4, 'P4-B2', 4, 'Mi profesión en inglés',
    'Vocabulario de tu área: organizational development, job profile, competency framework, community intervention, homelessness, fieldwork.',
    'Escribe 5 oraciones sobre tu práctica usando esas palabras (Diccionario de Competencias = competency dictionary).', null),
  sem(4, 'P4-B2', 5, 'Leer un abstract',
    'Busca un texto en inglés sobre algo que te apasione: personas en situación de calle, systems thinking o la guía «Leave No Trace» para tu viaje al O.',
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
  { id: 'pc03', tema: 'Poder', texto: 'Milgram explicó la obediencia por presión de la situación; Haslam y Reicher, por identificación con una causa que se cree valiosa. ¿Qué evidencia o experimento distinguiría una hipótesis de la otra?', metodo: 'Inferencia fuerte: diseña la observación en que las dos hipótesis predicen cosas distintas.' },
  { id: 'pc04', tema: 'Estructuras', texto: 'Elige un problema de tu comuna. Explícalo como fallas individuales y luego como un patrón estructural. ¿Dónde está el punto de palanca: la intervención pequeña que movería más el sistema?', metodo: 'Niveles de análisis y puntos de palanca (Donella Meadows).' },
  { id: 'pc05', tema: 'Evidencia', texto: 'Un programa laboral reporta 80 % de colocación entre quienes terminan. Abandonó el 60 % inicial y el equipo recibe bono por tasa de éxito. Desarma el dato y diseña un indicador que no se pueda «trampear».', metodo: 'Atrición, sesgo de supervivencia y ley de Goodhart: cuando una medida se vuelve meta, deja de medir bien.' },
  { id: 'pc06', tema: 'Estructuras', texto: 'Piensa en una regla de tu última organización que nadie cuestionaba. ¿A quién beneficiaba, a quién le costaba, quién podía cambiarla y qué función oculta podía estar cumpliendo?', metodo: 'Mapa de actores y valla de Chesterton: entiende para qué existe algo antes de quitarlo.' },
  { id: 'pc07', tema: 'Estructuras', texto: '¿Por qué un sistema puede producir resultados que nadie dentro de él quiere? Da un ejemplo con la atención a personas en situación de calle.', metodo: 'Incentivos y bucles: identifica qué optimiza cada actor y qué mantiene el equilibrio no deseado.' },
  { id: 'pc08', tema: 'Evidencia', texto: 'Las comunas con más programas sociales tienen más pobreza. ¿Los programas causan pobreza? Propón al menos tres explicaciones y qué dato las separaría.', metodo: 'Causalidad inversa, variable de confusión y falacia ecológica.' },
  { id: 'pc09', tema: 'Evidencia', texto: 'Un test de selección detecta al 90 % de los candidatos «de alto desempeño» y se equivoca con el 10 % de los demás. Si solo 1 de cada 20 postulantes es de alto desempeño, ¿qué probabilidad hay de que alguien que aprueba lo sea?', metodo: 'Razonamiento bayesiano: parte de la tasa base antes de mirar el resultado del test.' },
  { id: 'pc10', tema: 'Evidencia', texto: 'Un tratamiento mejora más que otro en hombres y en mujeres por separado, pero peor en el total. ¿Es posible? ¿Cuál elegirías y por qué?', metodo: 'Paradoja de Simpson: mira cómo se reparten los grupos antes de sumar.' },
  { id: 'pc11', tema: 'Ética', texto: '¿Cuándo ayudar a una comunidad se convierte en decidir por ella? Pon el límite con un ejemplo concreto.', metodo: 'Distingue fines y medios: ¿quién define el problema?' },
  { id: 'pc12', tema: 'Ética', texto: 'Una intervención mejora indicadores para la mayoría, pero una minoría vulnerable la rechaza. Construye un argumento utilitarista en contra de seguir y uno kantiano en que los deberes choquen.', metodo: 'Cambia de marco ético sin caricaturizarlo.' },
  { id: 'pc13', tema: 'Estructuras', texto: 'Tu intervención comunitaria funciona. ¿Cuáles serían sus efectos de segundo y tercer orden: qué cambia después de lo que cambia?', metodo: 'Consecuencias de orden superior: «¿y luego qué?» al menos dos veces.' },
  { id: 'pc14', tema: 'Mirada propia', texto: '¿Qué creías hace cinco años que hoy te parece ingenuo? ¿Qué creencia actual podría correr la misma suerte?', metodo: 'Humildad epistémica: tu yo futuro como crítico.' },
  { id: 'pc15', tema: 'Estructuras', texto: 'Una organización tiene alta rotación. Propón tres explicaciones que no culpen a las personas que se van, y cómo distinguirías entre ellas.', metodo: 'Hipótesis rivales y qué dato las separa.' },
  { id: 'pc16', tema: 'Poder', texto: '¿Un algoritmo puede tener ideología? Argumenta con un ejemplo de redes sociales y otro de selección de personal.', metodo: 'Busca dónde se esconden las decisiones humanas en un sistema «neutral».' },
  { id: 'pc17', tema: 'Evidencia', texto: 'Todos los libros de «organizaciones exitosas» muestran empresas que hicieron X. ¿Qué falta para concluir que X causa el éxito?', metodo: 'Sesgo de supervivencia: ¿cuántas hicieron X y fracasaron?' },
  { id: 'pc18', tema: 'Evidencia', texto: '¿En qué condiciones la intuición de un entrevistador supera a una pauta estructurada, y en cuáles falla sistemáticamente? Diseña una prueba para saber en cuál estás.', metodo: 'La intuición es fiable solo con entorno regular y retroalimentación rápida (Kahneman y Klein).' },
  { id: 'pc19', tema: 'Ética', texto: '¿Cómo empujan los incentivos académicos a una investigación «extractiva», y qué formas concretas de devolver resultados están al alcance de alguien recién egresado?', metodo: 'Reciprocidad estructural: quién da, quién recibe y quién decide.' },
  { id: 'pc20', tema: 'Estructuras', texto: '¿Qué tienen en común un campamento, una organización mal gestionada y una montaña con turismo masivo? Busca un patrón que se repita y señala dónde se rompe la analogía.', metodo: 'Analogía estructural: compara relaciones, no apariencias, y prueba sus límites.' },
  { id: 'pc21', tema: 'Mirada propia', texto: 'Elige una predicción que hiciste hace meses y que falló. ¿Qué variable no viste y cómo ajustarías tu modelo mental?', metodo: 'Calibración: aprender del error de predicción, no juzgarse por él.' },
  { id: 'pc22', tema: 'Poder', texto: 'Cuando el Estado no está, ¿quién pone las reglas en un territorio que conoces? Compáralo con la gobernanza de bienes comunes de Ostrom y la «protección armada» de Tilly.', metodo: 'Distingue legitimidad, eficacia y costo para los más vulnerables.' },
];

// ───────────────────────── Mirarme: introspección ─────────────────────────
// Temas iniciales tomados de METAS.md; Juan agrega los suyos en la app. Sin puntajes ni análisis.
export const TEMAS_INTROSPECCION = [
  { id: 'it-autocritica', nombre: 'La voz autocrítica', preguntas: [
    '¿Qué frase te dijiste hoy que no le dirías a un amigo? ¿Qué le responderías a ese amigo en cambio?',
    '¿En qué situación concreta apareció hoy esa voz? Si se repite, ¿quieres anotarla para llevarla a terapia?',
    '¿De qué intenta protegerte esa voz cuando aparece?',
    'Separa el hecho del juicio: ¿qué pasó concretamente, hay algo que reparar y qué harás distinto? Y ahí termina.',
  ] },
  { id: 'it-mirada', nombre: 'El peso de la mirada externa', preguntas: [
    '¿En qué momento de esta semana actuaste pensando en cómo te verían?',
    '¿Qué harías distinto si nadie fuera a enterarse?',
    '¿Qué decisión reciente tomaste desde tu propio criterio, aunque a otro le pudiera parecer rara?',
    '¿Cómo te hablaste después de exponerte?',
  ] },
  { id: 'it-visible', nombre: 'Ser la cara visible', preguntas: [
    '¿Qué logro tuyo te cuesta mostrar, y por qué?',
    '¿Qué es lo peor que imaginas si te ven equivocarte? ¿Qué tan probable es? Y si pasara, ¿cómo lo manejarías y qué harías después?',
    '¿Cuándo te sentiste orgulloso de algo sin que nadie lo supiera?',
  ] },
  { id: 'it-curiosidad', nombre: 'Curiosidad u obligación', preguntas: [
    '¿Qué hiciste esta semana por curiosidad y qué por obligación? ¿Cómo se sintió cada uno en el cuerpo?',
    '¿Qué obligación podrías convertir en una pregunta que te interese?',
    '¿Qué tema o actividad podrías recuperar solo por gusto, sin exigirte resultados?',
  ] },
  { id: 'it-descanso', nombre: 'Descanso y calma', preguntas: [
    'Antes de un día exigente, ¿qué ritual pequeño te ha ayudado a dormir mejor?',
    '¿Qué necesitas para darte permiso de descansar sin culpa?',
    'Después de una pausa, ¿qué señales en tu cuerpo o tu mente te muestran que sí descansaste?',
  ] },
  { id: 'it-decisiones', nombre: 'Elegir sin exigirme certezas', preguntas: [
    'Pensando en junio (terreno, investigación o empresa): ¿qué sabes hoy que no sabías hace un mes?',
    '¿Qué opción te da más energía cuando la imaginas un martes cualquiera, no en su mejor día?',
    'Si eligieras «mal», ¿qué podrías corregir después? ¿Qué decisión es realmente irreversible?',
  ] },
];

// ───────────────────────── Explorar: cursos y caminos laborales ─────────────────────────
// Ligados a tu interés: reconocer patrones estructurales, desmenuzarlos y trabajar en ellos.
export const EXPLORAR = {
  cursos: [
    { titulo: 'Practising systems thinking in practice (STiP)', donde: 'OpenLearn · Open University · gratis · inglés · 10 h · avanzado', por: 'Mirar situaciones complejas como sistemas: la base de lo que describes.', url: 'https://www.open.edu/openlearn/science-maths-technology/practising-systems-thinking-practice-stip' },
    { titulo: 'Systems Change Masterclass', donde: 'Ashoka · gratis · a tu ritmo · también en español', por: 'Diseñar estrategias de cambio sistémico para iniciativas sociales.', url: 'https://community.ashoka.org/en/learn/systems-change-masterclass' },
    { titulo: 'Participatory Community Facilitator', donde: 'IN.PACT · gratis · a tu ritmo · en español', por: 'Facilitar procesos participativos y cocreación con comunidades.', url: 'https://www.inpact-community.eu/es/course' },
    { titulo: 'Evaluating Social Programs (J-PAL)', donde: 'MITx Online · inglés · inscripción gratuita', por: 'Saber si un programa social realmente funciona: teoría de cambio y evaluación.', url: 'https://mitxonline.mit.edu/courses/course-v1:MITxT+JPAL101x' },
    { titulo: 'Social Psychology (Scott Plous)', donde: 'Coursera · ya está en tus metas (junio a agosto) · inglés', por: 'Cómo la situación y el grupo moldean la conducta: base para leer estructuras.', url: 'https://www.coursera.org/search?query=social%20psychology%20plous' },
    { titulo: 'Measuring Social Impact: evaluation methods', donde: 'UTS Open · gratis · inglés', por: 'Marcos y herramientas de evaluación en lenguaje simple.', url: 'https://open.uts.edu.au/faculty/business/measuring-social-impact-part-2---evaluation-methods' },
  ],
  diplomados: [ // pagados: horizonte para cuando tengas ingresos estables
    { titulo: 'Diplomado en Gestión del Cambio e Innovación Organizacional', donde: 'U. de Chile · FACSO', por: 'Desarrollo organizacional con mirada de cambio.', url: 'https://facso.uchile.cl/psicologia/postgrado--postitulo-y-eduacion-continua/diplomados-de-postitulo/gestion-del-cambio-e-innovacion-organizacional' },
    { titulo: 'Diplomado en Desarrollo Organizacional', donde: 'UC · Escuela de Psicología · 3 meses', por: 'Diseñar, gestionar y evaluar intervenciones en organizaciones.', url: 'https://psicologia.uc.cl/diplomado/diplomado-en-desarrollo-organizacional' },
    { titulo: 'Diplomado en Análisis de redes organizacionales y ecosistemas', donde: 'UC · Educación Continua', por: 'Ver patrones de relaciones, liderazgos y actores clave: muy afín a lo estructural.', url: 'https://educacioncontinua.uc.cl/programas/diplomado-en-analisis-de-redes-organizacionales-y-ecosistemas' },
    { titulo: 'Curso Análisis de Redes Sociales para ciencias sociales', donde: 'UC · Educación Continua · con R', por: 'Herramienta metodológica para mapear estructuras sociales.', url: 'https://educacioncontinua.uc.cl/programas/analisis-de-redes-sociales-para-la-investigacion-en-ciencias-sociales' },
    { titulo: 'Diplomado en Metodologías de Intervención Socio-Comunitarias', donde: 'PUCV · Formación Continua', por: 'Diseñar, implementar y evaluar intervención territorial.', url: 'https://formacioncontinuapucv.cl/programas/diplomado-en-metodologias-de-intervencion-socio-comunitarias-5' },
    { titulo: 'Diplomado en Evaluación Participativa de Programas Sociales', donde: 'UDD · Psicología · folleto 2023: confirma si sigue vigente', por: 'Evaluar programas con la comunidad, no solo sobre ella.', url: 'https://psicologia.udd.cl/files/2023/08/brochure-diplomado-en-evaluacion-participativa-de-programas-sociales-231024.pdf' },
  ],
  caminos: [
    { titulo: 'Intervención con personas en situación de calle', que: 'Diagnóstico psicosocial, acompañamiento y trabajo en red (Programa Calle, Vivienda Primero, municipios).', buscar: 'psicólogo programa calle', por: 'Conecta con tu tesina y tu meta del plan de invierno.' },
    { titulo: 'Servicio País', que: 'Un año en comunas aisladas levantando proyectos con la comunidad.', buscar: 'Servicio País profesional', por: 'Terreno puro: sirve para tu decisión de junio.', url: 'https://www.serviciopais.cl/' },
    { titulo: 'Investigación social y encuestas', que: 'Trabajo de campo, coordinación de encuestas y análisis de datos sociales (ministerios, centros de estudio).', buscar: 'investigación social encuestas psicólogo', por: 'El lado «investigar» de tu decisión: ver patrones en datos.' },
    { titulo: 'Desarrollo organizacional', que: 'Diagnóstico, cambio y diseño de procesos en organizaciones (lo que ya hiciste en tu práctica).', buscar: 'analista desarrollo organizacional', por: 'Tu plan B con experiencia demostrable.' },
    { titulo: 'Evaluación de programas y monitoreo (M&E)', que: 'Medir si los programas sociales logran lo que prometen, en fundaciones, centros de estudio y el Estado.', buscar: 'evaluación de programas sociales monitoreo', por: 'Desmenuzar cómo opera un programa y qué lo hace funcionar: tu interés en estado puro.' },
    { titulo: 'Innovación pública y diseño de servicios', que: 'Investigar con usuarios para rediseñar servicios públicos (por ejemplo, el Laboratorio de Gobierno).', buscar: 'innovación pública diseño de servicios investigación usuarios', por: 'Ver patrones en cómo la gente vive un servicio y cambiarlos.' },
    { titulo: 'Diseño organizacional y people analytics', que: 'Analizar datos y estructura de las organizaciones para resolver problemas de rotación, clima o procesos.', buscar: 'people analytics psicólogo', por: 'Lo estructural aplicado a organizaciones, con tu experiencia en competencias y perfiles.' },
    { titulo: 'Encuestador en terreno', que: 'Levantamiento de encuestas para organismos públicos y centros universitarios de estudio.', buscar: 'encuestador terreno', por: 'Tu meta de enero: entrada rápida al trabajo de campo.' },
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
