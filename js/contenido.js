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
  // Presupuesto de Juan: hasta $200.000 en total y solo cursos (25-12-2026). Todos estos son gratuitos.
  cursos: [
    { titulo: 'Gestión por resultados para la creación de valor público', donde: 'CEPAL / ILPES', precio: 'Gratis', idioma: 'Español', por: 'Incluye la metodología de marco lógico: definir problemas públicos y soluciones. Calza con tu curso de marzo.', url: 'https://www.cepal.org/es/cursos/gestion-resultados-la-creacion-valor-publico' },
    { titulo: 'Introducción a la evaluación de políticas públicas', donde: 'Laboratorio de Gobierno (Chile)', precio: 'Gratis', idioma: 'Español', por: 'Saber si un programa logra lo que promete: diseño de evaluación, medición y análisis.', url: 'https://escuela.innovadorespublicos.cl/courses/evaluacion-politicas-publicas' },
    { titulo: 'Monitoreo y evaluación de los programas públicos', donde: 'Academia BID · 18 h', precio: 'Gratis', idioma: 'Español', por: 'Primeros pasos en monitoreo y evaluación: ver cómo opera un programa por dentro.', url: 'https://cursos.iadb.org/es/temas/desarrollo-instituciones/rea-monitoreo-evaluacion-programas-publicos' },
    { titulo: 'Evaluación del impacto social', donde: 'BID', precio: 'Gratis', idioma: 'Español', por: 'Los elementos de una evaluación de impacto social en proyectos con comunidades.', url: 'https://knowledge.iadb.org/es/curso/evaluacion-del-impacto-social' },
    { titulo: 'Fases de un proyecto de innovación', donde: 'Laboratorio de Gobierno (Chile)', precio: 'Gratis', idioma: 'Español', por: 'Investigar con usuarios, prototipar y pilotear soluciones en el Estado.', url: 'https://escuela.innovadorespublicos.cl/courses/fases-de-un-proyecto-de-innovacion' },
    { titulo: 'Systems Change Masterclass', donde: 'Ashoka · a tu ritmo', precio: 'Gratis', idioma: 'Español', por: 'Diseñar estrategias de cambio sistémico para iniciativas sociales.', url: 'https://community.ashoka.org/en/learn/systems-change-masterclass' },
    { titulo: 'Participatory Community Facilitator', donde: 'IN.PACT · a tu ritmo', precio: 'Gratis', idioma: 'Español', por: 'Facilitar procesos participativos y cocreación con comunidades.', url: 'https://www.inpact-community.eu/es/course' },
    { titulo: 'Practising systems thinking in practice (STiP)', donde: 'OpenLearn · Open University · 10 h', precio: 'Gratis', idioma: 'Inglés (sirve de práctica)', por: 'Mirar situaciones complejas como sistemas: la base de lo que describes.', url: 'https://www.open.edu/openlearn/science-maths-technology/practising-systems-thinking-practice-stip' },
    { titulo: 'Social Psychology (Scott Plous)', donde: 'Coursera · ya está en tus metas (junio a agosto)', precio: 'Inscripción gratuita; certificado de pago opcional (revisa el precio)', idioma: 'Inglés', por: 'Cómo la situación y el grupo moldean la conducta.', url: 'https://www.coursera.org/search?query=social%20psychology%20plous' },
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

// ───────────────────────── Escalera de cerros de Santiago ─────────────────────────
// Solo accesos legales con transporte público. Verificado el 25-12-2026; horarios, tarifas y aperturas cambian.
// fisico F1-F7 (desnivel y duración) y tecnica T1-T4 son ejes separados (§29.6).
// aprox: true = cifra estimada, no publicada por la fuente.
const K1 = 'https://k1.cl/blogs/blog/donde-correr-en-santiago';
const VERANO = 'Todo el año. En verano parte temprano: calor fuerte después de mediodía.';
const SIN_NIEVE = 'Primavera a otoño. Con nieve o hielo, no (hasta el curso invernal).';
export const CERROS = [
  { id: 'mahuida-loma', nivel: 1, nombre: 'Loma Pelada', lugar: 'Parque Mahuida (La Reina)', km: 3, desnivel: 150, altitud: 1005, tecnica: 'sendero', aprox: ['desnivel'], acceso: 'Metro Fernando Castillo Velasco + micro D02 o colectivo. Entrada $1.000. Abre 8:00 a 19:00.', agua: 1, epoca: VERANO, fuente: K1 },
  { id: 'mahuida-antena', nivel: 1, nombre: 'La Antena', lugar: 'Parque Mahuida', km: 3.4, desnivel: 250, altitud: 1100, tecnica: 'sendero', aprox: ['desnivel'], acceso: 'Metro Fernando Castillo Velasco + D02.', agua: 1, epoca: VERANO, fuente: K1 },
  { id: 'ramon-peumos', nivel: 1, nombre: 'Los Peumos', lugar: 'Parque Aguas de Ramón', km: 6.5, desnivel: 270, altitud: 1100, tecnica: 'sendero', aprox: ['altitud'], acceso: 'Metro Plaza Egaña + micro D15 (paradero PD178). Entrada $3.450 en línea. Último ingreso a senderos 14:00.', agua: 1.5, epoca: VERANO, fuente: K1 },
  { id: 'mahuida-guayacan', nivel: 2, nombre: 'Quebrada Guayacán', lugar: 'Parque Mahuida', km: 5, desnivel: 550, altitud: 1400, tecnica: 'sendero', aprox: ['desnivel'], acceso: 'Metro Fernando Castillo Velasco + D02.', agua: 1.5, epoca: VERANO, fuente: K1 },
  { id: 'carbon', nivel: 2, nombre: 'Cerro El Carbón', lugar: 'Parquemet', km: 8, desnivel: 683, altitud: 1365, tecnica: 'sendero', acceso: 'Parquemet, acceso Bosque Santiago o rotonda La Pirámide (revisa la micro en la app de Red).', agua: 2, epoca: VERANO, horas: '4 a 4,5', fuente: 'https://parquemet.cl/lugares/sendero-cerro-el-carbon', hecho: '2026-11-21' },
  { id: 'salto-apoquindo', nivel: 3, nombre: 'Salto de Apoquindo', lugar: 'Parque Aguas de Ramón', km: 17.5, desnivel: 814, altitud: 1646, tecnica: 'pedrero', acceso: 'Metro Plaza Egaña + D15. A este sendero se entra solo hasta las 10:00. Calzado con agarre obligatorio.', agua: 2.5, epoca: VERANO, fuente: K1 },
  { id: 'alto-naranjo', nivel: 3, nombre: 'Alto del Naranjo', lugar: 'Desde Aguas de Ramón', km: 12, desnivel: 836, altitud: 1856, tecnica: 'sendero', aprox: ['km', 'desnivel'], acceso: 'Metro Plaza Egaña + D15 hasta Aguas de Ramón (último ingreso 14:00; ve temprano).', agua: 2.5, epoca: VERANO, fuente: 'https://asociacionparquecordillera.cl/red-de-parques/parque-natural-puente-nilhue', nota: 'PUNTO A REVISAR: el desnivel publicado (836 m) viene de la página de Puente Ñilhue; desde Aguas de Ramón la distancia y el desnivel pueden ser otros. Confírmalo en el parque antes de ir. Sin agua en la ruta.' },
  { id: 'morro-reina', nivel: 4, nombre: 'Morro La Reina', lugar: 'Parque Mahuida', km: 9, desnivel: 1040, altitud: 1870, tecnica: 'pedrero', aprox: ['km', 'desnivel'], acceso: 'Metro Fernando Castillo Velasco + D02.', agua: 2.5, epoca: VERANO, horas: '4 a 5', fuente: K1, nota: 'El parque la marca como dificultad alta.' },
  { id: 'la-cruz', nivel: 5, nombre: 'Cerro La Cruz', lugar: 'Desde Parque Mahuida', km: 12, desnivel: 1700, altitud: 2552, tecnica: 'expuesto', aprox: ['km'], acceso: 'Metro Fernando Castillo Velasco + D02.', agua: 3, epoca: SIN_NIEVE, horas: 'unas 5 de subida (más la bajada)', fuente: 'https://www.andeshandbook.org/montanismo/ruta/148/normal_desde_parque_mahuida', nota: 'Tramo de rocas expuesto de unos 450 m con gateo. La primera vez, mejor acompañado o con el club.' },
  { id: 'provincia', nivel: 5, nombre: 'Cerro Provincia', lugar: 'Por San Carlos de Apoquindo', km: 21.8, desnivel: 1829, altitud: 2736, tecnica: 'pedrero', acceso: 'Metro Los Dominicos + bus 421, C02 o C02c hasta el estadio (unos 600 m más a pie).', agua: 3.5, epoca: SIN_NIEVE, fuente: 'https://www.wikiexplora.com/Cerro_Provincia_por_San_Carlos_de_Apoquindo', nota: 'Técnicamente fácil, pero largo y sin agua.' },
  { id: 'provincia-domo', nivel: 6, nombre: 'Provincia con noche en el domo', lugar: 'Por San Carlos de Apoquindo', km: 21.8, desnivel: 1829, altitud: 2736, tecnica: 'pedrero', dias: 2, acceso: 'Igual que el Provincia. Para acampar en el domo hay que subir antes de las 13:00 en verano o de las 12:00 en invierno.', agua: 5, epoca: SIN_NIEVE, fuente: 'https://asociacionparquecordillera.cl/red-de-parques/parque-natural-puente-nilhue', nota: 'Tu primera noche en altura con mochila de pernocte. Confirma reglas de acampar antes de ir.' },
  { id: 'sierra-integral', nivel: 7, nombre: 'Sierra de Ramón integral', lugar: 'Puente Ñilhue → Las Vizcachas', km: 34, desnivel: 4260, altitud: 3253, tecnica: 'expuesto', dias: 3, acceso: 'PUNTO A REVISAR: Puente Ñilhue no tiene micro directa y la salida por Las Vizcachas puede cruzar predios privados. Confirma una entrada y salida legales antes de planificar.', agua: 'mucha: no hay agua en la arista', epoca: 'Primavera (tu meta). Invernal solo después del curso.', fuente: 'https://www.andeshandbook.org/senderismo/ruta/534/travesia_integral_de_la_sierra_de_ramon', nota: 'Sendero poco marcado: navegación con GPS sin señal.' },
];
export const NIVELES_CERRO = ['', 'Iniciación', 'Moderado', 'Exigente', 'Largo', 'Alta montaña cercana', 'Primera noche en altura', 'Travesía'];
export const TECNICA = { sendero: 'T1 · Sendero claro', pedrero: 'T2 · Pedrero o pendiente fuerte', gateo: 'T3 · Gateo con manos', expuesto: 'T4 · Tramo expuesto' };
export const CHEQUEO_SALIDA = ['Revisé el pronóstico de montaña (viento y lluvia o nieve)', 'Envié mi hoja de ruta con hora de aviso a alguien', 'Sé mi hora límite para dar la vuelta', 'Llevo el agua mínima de la ruta', 'Llevo frontal, capa y abrigo aunque esté despejado', 'Revisé que el parque esté abierto y su último ingreso'];
export const KITS = {
  ligero: { nombre: 'Día ligero', items: ['Agua', 'Comida', 'Cortaviento', 'Gorro y protector solar', 'Celular cargado'] },
  largo: { nombre: 'Día largo', items: ['Agua', 'Comida', 'Capa de lluvia', 'Abrigo', 'Gorro y protector solar', 'Frontal', 'Botiquín', 'Bastones', 'Mapa o GPS sin señal', 'Silbato'] },
  pernocte: { nombre: 'Pernocte', items: ['Todo lo del día largo', 'Carpa', 'Saco y colchoneta', 'Cocinilla y gas', 'Comida de la noche', 'Capa térmica extra'] },
};

// ───────────────────────── Campamento base: ordenar la pieza ─────────────────────────
export const ZONAS_PIEZA = [
  { id: 'cama', nombre: 'Cama', icono: '🛏️', por: 'Primero: dormir bien es la base de todo lo demás.' },
  { id: 'suelo', nombre: 'Suelo', icono: '🟫', por: 'Poder caminar sin pisar cosas.' },
  { id: 'medio-uso', nombre: 'Ropa a medio uso', icono: '🪑', por: 'Un solo lugar para lo que ya usaste pero no está sucio.' },
  { id: 'escritorio', nombre: 'Escritorio', icono: '🗂️', por: 'Un espacio para estudiar y escribir.' },
  { id: 'closet', nombre: 'Clóset', icono: '👕', por: 'Encontrar qué ponerte sin buscar.' },
];
export const MISIONES_ORDEN = {
  aterrizajes: ['Pon un basurero o bolsa de basura a la vista', 'Pon un canasto abierto (sin tapa) para la ropa sucia junto a la cama', 'Elige un gancho, perchero o silla para la ropa que sirve otra vez', 'Pon una caja abierta para guardar sin doblar (poleras, ropa interior)'],
  rescate: ['Saca toda la ropa de la cama y déjala en una sola pila en el suelo', 'Junta la ropa sucia en una bolsa o canasto', 'Saca basura, envases y platos de la pieza', 'Deja la cama lista para dormir (sábanas y almohada en su lugar)'],
  zonas: ['Recupera un metro cuadrado del suelo', 'Dobla o cuelga 10 prendas limpias', 'Despeja una esquina del escritorio', 'Separa 5 prendas que no usas para donar', 'Ordena un cajón o una repisa del clóset'],
  mantencion: ['Reset de 5 minutos: lo de hoy a su lugar', 'Repaso semanal de 20 minutos: suelo, escritorio y ropa'],
};
export const ORDEN_RECORRIDO = ['Basura', 'Loza y envases', 'Ropa sucia al canasto', 'Ropa que sirve otra vez al gancho', 'El resto a su zona'];
export const FASES_PIEZA = [
  { id: 'aterrizajes', nombre: 'Preparar aterrizajes', meta: 'Que cada cosa tenga dónde caer antes de ordenar.' },
  { id: 'rescate', nombre: 'Rescatar la cama', meta: 'Dormir en una cama libre.' },
  { id: 'zonas', nombre: 'Recuperar zonas', meta: 'Una zona a la vez, sin vaciar muebles.' },
  { id: 'mantencion', nombre: 'Mantener', meta: 'Lo de hoy a su lugar al sacártelo; 20 min a la semana.' },
];

// ───────────────────────── Circuito O, ruta B (DISENO_JUEGO.md §35.2) ─────────────────────────
// Datos de la temporada 2026-27, consultados el 26-12-2026. Cambian cada temporada: todo se marca «verificar».
export const CIRCUITO_O = {
  ruta: 'Ruta B · fines de febrero de 2028',
  fechaViaje: '2028-02-20',
  hitos: [
    { fecha: '2027-03', texto: 'Ensayo general: 3 días y 2 noches con carpa y mochila completa (ver abajo)' },
    { fecha: '2027-03', texto: 'Desde marzo, revisar cada semana si abrieron las reservas 2027-28 de Vértice y Las Torres, y reservar apenas abran' },
    { fecha: '2027-07', texto: 'Comprar los vuelos apenas estén confirmados todos los campamentos (antes que en temporada alta sube el precio)' },
    { fecha: '2027-10', texto: 'Equipo completo y probado con lluvia o viento' },
    { fecha: '2028-01', texto: 'Pase del parque y registro del O; copias impresas de todo' },
    { fecha: '2028-02', texto: 'Circuito O' },
  ],
  avisos: [
    'La temporada 2026-27 del O fue del 1 de noviembre al 31 de marzo, pero Dickson, Los Perros, Serón y Cuernos cerraron antes (27 a 30 de marzo).',
    'Los campamentos CONAF Torres, Paso e Italiano están cerrados de forma permanente (boletín oficial del parque 2026-27): de Los Perros a Grey se cruza el Paso John Gardner en un solo día. Verifica la hora límite de salida desde Los Perros.',
    'Sin reserva confirmada no se puede entrar a los circuitos. En 2026-27 el O pedía además registro previo en la app Booking Patagonia Safety Passport (BPSP) y registro en la Guardería Coirón: verifica las reglas vigentes de CONAF.',
  ],
  presupuesto: [
    { id: 'vuelo', nombre: 'Vuelo Santiago–Punta Arenas, ida y vuelta', monto: 140000, nota: 'Ida desde $58.990–80.990 según fecha (Google Flights, nov. 2026)' },
    { id: 'bodega', nombre: 'Equipaje en bodega, ida y vuelta', monto: 60000, nota: 'Bastones, estacas y cocinilla no van en cabina. Estimación: verificar' },
    { id: 'traslados', nombre: 'Traslados a aeropuertos y terminales', monto: 15000, nota: 'Estimación propia' },
    { id: 'busPuq', nombre: 'Bus Punta Arenas–Puerto Natales, ida y vuelta', monto: 25000, nota: 'Bus-Sur y Fernández, $9.800–15.000 por tramo' },
    { id: 'natales', nombre: 'Alojamiento en Puerto Natales (2 noches)', monto: 40000, nota: 'Estimación propia: hostal o camping' },
    { id: 'comidaCiudad', nombre: 'Comidas en tránsito (2 a 3 días)', monto: 20000, nota: 'Estimación propia' },
    { id: 'busParque', nombre: 'Bus Natales–Torres del Paine, ida y vuelta', monto: 35000, nota: 'Bus-Sur, temporada 2026-27' },
    { id: 'minibus', nombre: 'Minibús Laguna Amarga–Centro de Bienvenida (2 tramos)', monto: 10000, nota: '$5.000 por tramo, en efectivo' },
    { id: 'entrada', nombre: 'Entrada al parque', monto: 14200, nota: 'Tarifa residente según METAS: verificar ($48.500 es la tarifa adulto general en pasesparques.cl)' },
    { id: 'vertice', nombre: 'Camping Vértice: Dickson, Los Perros, Grey y Paine Grande (4 noches)', monto: 36000, nota: '$9.000 por noche para chilenos, sitio con carpa propia (Paine Grande ≈ US$13). Verificar 2027-28' },
    { id: 'torres', nombre: 'Camping Las Torres: Serón, Francés o Cuernos y Central (3 noches)', monto: 141000, nota: '≈ US$50 por noche en temporada alta, sitio con carpa propia; los equipados cuestan más. Sin tarifa chilena encontrada: verificar' },
    { id: 'comida', nombre: 'Comida 8 días y gas', monto: 70000, nota: 'Estimación propia. El gas se compra en Puerto Natales: no se puede volar con él' },
    { id: 'seguro', nombre: 'Seguro de viaje o rescate', monto: 0, nota: 'Por cotizar: FONASA o Isapre no cubren rescate de montaña ni pérdida de reservas' },
    { id: 'imprevistos', nombre: 'Imprevistos (15 %)', monto: 90000, nota: 'Por si el clima obliga a esperar un día, cambia un bus o hay que salir antes' },
  ],
  equipo: [
    { cat: 'Refugio y sueño', items: ['Carpa con varillas de aluminio, vientos extra y estacas en V', 'Saco de dormir con confort de 0 °C a −5 °C, en bolsa estanca', 'Colchoneta aislante (R ≥ 3)', 'Kit de reparación: cinta, férula de varilla, parche, cordín'] },
    { cat: 'Ropa y calzado', items: ['Botas impermeables ya amoldadas', 'Calcetines técnicos y un par seco solo para dormir', 'Polainas para el barro', 'Chaqueta impermeable con costuras selladas', 'Pantalón impermeable', 'Capa térmica, polar y chaqueta de abrigo liviana', 'Pantalón de secado rápido (sin algodón)', 'Gorro, cuello y guantes cortaviento'] },
    { cat: 'Cocina y agua', items: ['Cocinilla (gas en Puerto Natales)', 'Olla, jarro y cubierto', 'Encendedor y uno de respaldo', 'Botellas para 2 L', 'Pastillas o filtro para el agua'] },
    { cat: 'Seguridad y documentos', items: ['Mochila de 50 a 60 L con bolsa estanca interior', 'Bastones', 'Frontal y pilas de repuesto', 'Batería externa y mapa sin señal', 'Botiquín para 8 días (ampollas, venda, sales)', 'Manta térmica y silbato', 'Protector solar y lentes', 'Copias impresas de reservas, pase y cédula', 'Bolsa para la basura (no dejar rastro)'] },
  ],
  reservas: ['Serón (Las Torres)', 'Dickson (Vértice)', 'Los Perros (Vértice)', 'Grey (Vértice)', 'Paine Grande (Vértice)', 'Francés o Cuernos (Las Torres)', 'Central (Las Torres)', 'Pase del parque (pasesparques.cl)', 'Registro del O (en 2026-27: app BPSP + Guardería Coirón)', 'Vuelos', 'Buses Natales–Torres'],
  ensayo: {
    nombre: 'Reserva Nacional Altos de Lircay (Maule) · 3 días y 2 noches',
    datos: 'Campamento base en el camping Antahuara (CONAF, a 800 m de la administración) con la mochila completa. Día 2: El Enladrillado, 11 km y unas 9 h ida y vuelta hasta una meseta de roca de unos 2.200 m. Día 3: Laguna del Alto, 14 km y unas 8 h. Los senderos largos tienen hora límite de ingreso (11:00 en enero y febrero; 10:00 de marzo a diciembre, de martes a domingo).',
    acceso: 'Bus Santiago–Talca y micro rural desde el terminal rural de Talca a Vilches. Entrada en pasesparques.cl. Lleva 2 L de agua por persona al Enladrillado (roca expuesta al sol).',
    fuentes: ['https://www.conaf.cl/parques/reserva-nacional-altos-de-lircay', 'https://www.pasesparques.cl/es/undefined-undefined/reserva-nacional-altos-de-lircay-3441', 'https://www.andeshandbook.org/senderismo/ruta/780/el_enladrillado'],
    alternativa: 'Alternativa: Parque Nacional Huerquehue (Pucón), camping CONAF de 22 sitios sin reserva y sendero Los Lagos (10,8 km de ida, unos 700 m), bus desde Pucón. Cerro Castillo (Las Horquetas, 4 a 5 días, más de +2.000 m) queda como proyecto posterior, cuando la escalera de cerros lo respalde.',
  },
};
