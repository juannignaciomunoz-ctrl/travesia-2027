// cartas.js — cartas-misión (DISENO_JUEGO.md §30.1). Lo que descubres en el Sendero pide una acción real chica;
// al cumplirla, la carta queda lista para usar en la expedición. No vence ni castiga.
export const MANO_MAX = 3;

export const BENEFICIOS = {
  energia: { icono: '⚡', nombre: '+1 de marcha', texto: 'Suma 1 ⚡ para caminar hoy.' },
  niebla: { icono: '🔭', nombre: 'Despejar niebla', texto: 'Ves 2 casillas más alrededor tuyo.' },
  fuerzas: { icono: '💪', nombre: '+3 fuerzas', texto: 'Recuperas 3 fuerzas (máximo 10).' },
};

export const MISIONES = {
  deporte:   { texto: 'Una sesión de fuerza o una caminata, aunque sea corta', tipos: ['fuerza', 'caminata'], beneficio: 'energia' },
  montana:   { texto: 'Una caminata larga o una salida a cerro', tipos: ['salida', 'caminata'], beneficio: 'niebla' },
  circuitoO: { texto: 'Un paso del Circuito O: ahorro, equipo o información', tipos: ['pasoO', 'ahorroO'], beneficio: 'fuerzas' },
  estudio:   { texto: 'Leer de tu plan, un curso, Duolingo o una pregunta difícil', tipos: ['aldea', 'curso', 'duolingo', 'reflexion'], beneficio: 'energia' },
  social:    { texto: 'Un ejercicio social, una decisión de coraje o una conversación', tipos: ['peldano', 'coraje', 'conversacion', 'encuentro'], beneficio: 'fuerzas' },
  carrera:   { texto: 'Una conversación, un voluntariado o una postulación', tipos: ['conversacion', 'postulacion'], beneficio: 'niebla' },
  trabajo:   { texto: 'Un paso de LinkedIn o una postulación', tipos: ['linkedin', 'postulacion'], beneficio: 'niebla' },
  articulo:  { texto: 'Avanzar el artículo, aunque sea un párrafo', tipos: ['articulo'], beneficio: 'energia' },
  sueno:     { texto: 'Una pausa elegida o dormir 7 horas o más', tipos: ['pausa'], sueno: true, beneficio: 'fuerzas' },
};

// estado: 'mano' (activa, en curso) · 'archivo' (guardada, no cuenta) · 'lista' (cumplida, por usar) · 'usada'.
export function crearCarta({ id, hexId, dim, fecha, estado = 'mano' }) {
  const m = MISIONES[dim] || MISIONES.estudio;
  return { id, hexId, dim, fecha, beneficio: m.beneficio, estado };
}

// Lo que se ve bajo el mapa: activas y listas. Solo las activas ocupan cupo.
export const enMano = cartas => cartas.filter(c => c.estado === 'mano' || c.estado === 'lista');
export const activas = cartas => cartas.filter(c => c.estado === 'mano');
export const archivadas = cartas => cartas.filter(c => c.estado === 'archivo');
export const hayEspacio = cartas => activas(cartas).length < MANO_MAX;

// Se cumple con una acción que calce, registrada desde el día en que se activó (incluido).
// Cada acción cumple a lo más una carta. Devuelve la marca de la acción usada, o null.
export function cumplida(carta, dias, usadas = new Set()) {
  const m = MISIONES[carta.dim] || MISIONES.estudio;
  const desde = carta.activa || carta.fecha;
  for (const f of Object.keys(dias || {}).sort()) {
    if (f < desde) continue;
    const d = dias[f];
    for (const a of d.acciones || []) { const marca = a.id || `${f}:${a.tipo}`; if (m.tipos.includes(a.tipo) && !usadas.has(marca)) return marca; }
    if (m.sueno && ['7-8', '>8'].includes(String(d.suenoHoras)) && !usadas.has(`${f}:sueno`)) return `${f}:sueno`;
  }
  return null;
}

// Pasa a "lista" las cartas activas cumplidas. Devuelve cuántas cambiaron.
export function actualizar(cartas, dias) {
  const usadas = new Set(cartas.map(c => c.cumplidaCon).filter(Boolean));
  let n = 0;
  for (const c of cartas) {
    if (c.estado !== 'mano') continue;
    const marca = cumplida(c, dias, new Set([...usadas, ...(c.previas || [])]));
    if (marca) { c.estado = 'lista'; c.cumplidaCon = marca; usadas.add(marca); n++; }
  }
  return n;
}
