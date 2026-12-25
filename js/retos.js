// retos.js — retos de campamento (DISENO_JUEGO.md §27, corregido en §27.4).
// Cada tramo pide 2 condiciones de la vida real, contadas DESDE QUE EMPEZÓ EL TRAMO, con un nivel que sube cada 3 tramos y tiene tope.

export const nivelReto = tramo => Math.min(3, Math.floor((tramo - 1) / 3));

// Áreas en orden de prioridad según el trimestre (foco de METAS.md §4).
const ORDEN_TRIMESTRE = {
  1: ['carrera', 'social', 'fuerza', 'linkedin', 'circuitoO', 'ingles', 'lectura', 'cursos', 'montana'],
  2: ['social', 'carrera', 'cursos', 'fuerza', 'montana', 'lectura', 'ingles', 'circuitoO', 'linkedin'],
  3: ['carrera', 'cursos', 'social', 'montana', 'fuerza', 'lectura', 'ingles', 'linkedin', 'circuitoO'],
  4: ['carrera', 'montana', 'circuitoO', 'social', 'lectura', 'fuerza', 'ingles', 'cursos', 'linkedin'],
};

// Definición de cada área: qué acciones cuentan, cuántas por nivel, y por qué importa (meta 2027).
export const AREAS = {
  social:    { icono: '🙋', nombre: 'Ejercicios sociales', tipos: ['peldano', 'coraje'], meta: [1, 2, 2, 3], registrar: 'peldano', por: 'Que la mirada de otros pese menos y ser la cara visible de tu trabajo.' },
  carrera:   { icono: '💬', nombre: 'Conversaciones, voluntariado o postulaciones', tipos: ['conversacion', 'postulacion'], meta: [1, 1, 2, 2], registrar: 'conversacion', por: 'Probar el trabajo territorial y decidir tu camino en junio.' },
  fuerza:    { icono: '🏋️', nombre: 'Sesiones físicas (fuerza, caminata larga o cerro)', tipos: ['fuerza', 'caminata', 'salida'], meta: [2, 3, 4, 4], registrar: 'fuerza', fisica: true, por: 'Llegar preparado a la Sierra de Ramón y al Circuito O.' },
  lectura:   { icono: '📖', nombre: 'Lecturas del plan o preguntas difíciles', tipos: ['aldea', 'reflexion'], meta: [1, 2, 2, 3], registrar: 'aldea', por: 'Recorrer tus planes y llegar a los dos ensayos.' },
  linkedin:  { icono: '💼', nombre: 'Pasos de LinkedIn', tipos: ['linkedin'], meta: [1, 1, 2, 2], registrar: 'linkedin', por: 'Que te encuentren para un trabajo cercano a tu área.' },
  circuitoO: { icono: '🏕️', nombre: 'Pasos del Circuito O (ahorro, equipo, reservas)', tipos: ['pasoO', 'ahorroO'], meta: [1, 1, 2, 2], registrar: 'circuitoO', por: 'Llegar listo a febrero de 2028: ahorro, equipo y reservas.' },
  ingles:    { icono: '🦉', nombre: 'Días de práctica en Duolingo', tipos: ['duolingo'], meta: [2, 3, 4, 5], registrar: 'duolingo', diasDistintos: true, por: 'Leer, escuchar y conversar en inglés (también para el curso de Plous).' },
  cursos:    { icono: '🎓', nombre: 'Sesiones de curso', tipos: ['curso'], meta: [1, 2, 2, 3], registrar: 'curso', por: 'Formarte en lo que te interesa: patrones estructurales y evaluación.' },
  montana:   { icono: '⛰️', nombre: 'Salidas a cerro o caminatas largas', tipos: ['salida', 'caminata'], meta: [1, 1, 1, 2], registrar: 'salida', fisica: true, por: 'Reconocer cumbres, ganar oficio real y prepararte para la integral.' },
};

// Alternativa para semanas de pausa o salud: reemplaza lo físico por cuidado.
export const AREA_PAUSA = { icono: '🌙', nombre: 'Pausas elegidas o noches de sueño registradas', tipos: ['pausa', '_sueno'], meta: [2, 2, 3, 3], registrar: 'pausa', por: 'El descanso decidido también cuenta (regla 2).' };

function disponible(area, ctx) {
  if (area === 'linkedin') return ctx.linkedinPendientes > 0;
  if (area === 'cursos') return ctx.cursoVigente;
  return true;
}

// Las 2 áreas del reto de un tramo (deterministas), saltando las que no aplican.
export function areasReto(tramo, trimestre, ctx, cambio = null) {
  const orden = ORDEN_TRIMESTRE[trimestre].filter(a => disponible(a, ctx));
  const i = ((tramo - 1) * 2) % orden.length;
  let par = [orden[i], orden[(i + 1) % orden.length]];
  if (cambio && par.includes(cambio.de) && orden.includes(cambio.a) && !par.includes(cambio.a)) par = par.map(a => (a === cambio.de ? cambio.a : a));
  return par;
}

// Alternativas para cambiar una condición: hasta 3 áreas disponibles que no están en el reto.
export function alternativas(par, trimestre, ctx) {
  return ORDEN_TRIMESTRE[trimestre].filter(a => disponible(a, ctx) && !par.includes(a)).slice(0, 3);
}

// Cuenta lo hecho desde que empezó el tramo.
export function contar(estado, defArea, desde) {
  const fechas = new Set();
  let n = 0;
  for (const [f, d] of Object.entries(estado.dias || {})) {
    if (f < desde) continue;
    for (const a of d.acciones || []) if (defArea.tipos.includes(a.tipo)) { n++; fechas.add(f); }
    if (defArea.tipos.includes('_sueno') && d.suenoHoras) { n++; fechas.add(f); }
  }
  return defArea.diasDistintos ? fechas.size : n;
}

// Estado completo del reto: condiciones con avance y si está cumplido.
export function estadoReto(estado, { tramo, trimestre, desde, ctx, cambio = null, pausa = false }) {
  const nivel = nivelReto(tramo);
  const par = areasReto(tramo, trimestre, ctx, cambio);
  const condiciones = par.map(id => {
    const def = pausa && AREAS[id].fisica ? AREA_PAUSA : AREAS[id];
    const meta = def.meta[nivel];
    const hecho = contar(estado, def, desde);
    return { id: pausa && AREAS[id].fisica ? 'pausa' : id, def, meta, hecho, ok: hecho >= meta };
  });
  return { nivel, condiciones, cumplido: condiciones.every(c => c.ok), hechas: condiciones.filter(c => c.ok).length };
}
