// montana.js — bitácora objetiva de salidas y preparación para metas (DISENO_JUEGO.md §29, corregido en §29.6).
// Una salida: { id, fecha, cerroId ('carga' = caminata con mochila), km, desnivel, altitud, dias, minMov, minTotal,
//   mochilaKg, aguaL, aguaAlcanzo ('sobro'|'justo'|'falto'), clima, esfuerzo (Borg CR10, 30 min después),
//   molestia ('ninguna'|'leve'|'moderada'), recuperacion ('lista'|'rigidez'|'limitante', a las 24 h), tecnica, solo, gps, lluvia }
export const naismith = (km, desnivel) => km / 5 + desnivel / 600; // horas en movimiento, sin descansos (Naismith, 1892)
const DIAS_RECIENTE = 183; // los criterios usan los últimos 6 meses

const ms = f => new Date(f + 'T12:00:00').getTime();
export const reciente = (s, hoy) => !hoy || (ms(hoy) - ms(s.fecha)) / 864e5 <= DIAS_RECIENTE;

// Factor personal: herramienta de planificación (no es filtro de nivel). Usa tiempo en movimiento si existe.
export function factor(s) {
  const n = naismith(s.km || 0, s.desnivel || 0);
  const min = s.minMov || s.minTotal;
  return n > 0 && min ? (min / 60) / n : null;
}
export function factorPersonal(salidas) {
  const f = salidas.filter(s => s.cerroId !== 'carga').slice(-3).map(factor).filter(Boolean);
  return f.length ? f.reduce((a, b) => a + b, 0) / f.length : null;
}
// Horas estimadas para una ruta con tu ritmo (por defecto 1,5 × Naismith si aún no hay datos).
export const horasEstimadas = (c, fp) => naismith(c.km, c.desnivel) * (fp || 1.5) * (c.dias ? 1 / c.dias : 1);

// Salida "buena": esfuerzo ≤ 7 y sin molestia moderada ni recuperación limitante.
export const esBuena = s => (s.esfuerzo ?? 10) <= 7 && s.molestia !== 'moderada' && s.recuperacion !== 'limitante';

export function perfil(salidas) {
  const max = (k, arr = salidas) => Math.max(0, ...arr.map(s => Number(s[k]) || 0));
  const cerros = salidas.filter(s => s.cerroId !== 'carga');
  return {
    n: cerros.length, desnivel: max('desnivel', cerros), km: max('km', cerros), mochila: max('mochilaKg'), altitud: max('altitud', cerros),
    dias: max('dias', cerros) || (cerros.length ? 1 : 0), factor: factorPersonal(salidas),
    tecnicas: new Set(cerros.map(s => s.tecnica).filter(Boolean)),
  };
}

// Un nivel se supera con 2 salidas buenas de ese nivel (o superior), recientes. previos = niveles ya hechos.
export function nivelSuperado(salidas, cerros, nivel, hoy) {
  const n = salidas.filter(s => { const c = cerros.find(x => x.id === s.cerroId); return c && c.nivel >= nivel && esBuena(s) && reciente(s, hoy); }).length;
  return n >= 2;
}
export function nivelActual(salidas, cerros, previos = [], hoy) {
  const tope = Math.max(...cerros.map(c => c.nivel));
  let n = 1;
  while (n < tope && (nivelSuperado(salidas, cerros, n, hoy) || previos.includes(n))) n++;
  return n;
}
export function recomendado(salidas, cerros, previos = [], hoy) {
  const n = nivelActual(salidas, cerros, previos, hoy);
  const hechos = new Set(salidas.map(s => s.cerroId));
  return cerros.find(c => c.nivel === n && !hechos.has(c.id) && !c.hecho) || cerros.find(c => c.nivel === n) || null;
}

// Criterios propios, derivados de los datos de cada ruta (no son una norma externa). Solo salidas recientes.
export function preparacion(todas, cerros, { cursoInvernal = false, hoy, pesoO = 12 } = {}) {
  const salidas = todas.filter(s => reciente(s, hoy));
  const buenas = salidas.filter(esBuena);
  const cerrosB = buenas.filter(s => s.cerroId !== 'carga');
  const tec = new Set(cerrosB.map(s => s.tecnica));
  const maxB = (k, arr = cerrosB) => Math.max(0, ...arr.map(s => Number(s[k]) || 0));
  const nivel = n => nivelSuperado(salidas, cerros, n, hoy);
  const item = (texto, ok, actual) => ({ texto, ok: ok === null ? null : !!ok, actual });
  const pernocte = cerrosB.filter(s => (s.dias || 1) >= 2);
  const pesadas = cerrosB.filter(s => (s.mochilaKg || 0) >= pesoO);
  return {
    laCruz: [
      item('Superar el nivel 4 (2 salidas buenas de ≥ 1.000 m)', nivel(4), `tu máximo bueno: ${maxB('desnivel')} m`),
      item('Experiencia en pedrero o pendiente fuerte (T2 o más)', tec.has('pedrero') || tec.has('gateo') || tec.has('expuesto'), [...tec].filter(Boolean).map(t => ({ sendero: 'T1', pedrero: 'T2', gateo: 'T3', expuesto: 'T4' })[t]).join(', ') || 'todavía sin salidas'),
      item('Ventana sin nieve ni hielo, y la primera vez acompañado', null, 'lo decides el día de la salida'),
    ],
    sierra: [
      item('Un día con ≥ 1.700 m de desnivel (La Cruz o Provincia)', maxB('desnivel') >= 1700, `tu máximo bueno: ${maxB('desnivel')} m`),
      item('2 días seguidos con noche sobre 2.000 m y ≥ 1.000 m de desnivel', pernocte.some(s => (s.altitud || 0) >= 2000 && (s.desnivel || 0) >= 1000), pernocte.length ? `${pernocte.length} salida(s) con pernocte` : 'todavía sin pernocte'),
      item('Mochila de pernocte con agua (≥ 13 kg) en una salida buena', maxB('mochilaKg', buenas) >= 13, `tu máximo: ${maxB('mochilaKg', buenas)} kg`),
      item('Navegaste con GPS sin señal en terreno', salidas.some(s => s.gps), salidas.some(s => s.gps) ? 'sí' : 'todavía no'),
      item('Curso invernal (solo si vas con nieve)', cursoInvernal, cursoInvernal ? 'hecho' : 'pendiente'),
    ],
    circuitoO: [
      item(`3 días seguidos con tu mochila real (≥ ${pesoO} kg)`, pesadas.some(s => (s.dias || 1) >= 3), `tu máximo: ${Math.max(0, ...pesadas.map(s => s.dias || 1))} día(s) con ≥ ${pesoO} kg`),
      item(`Un día de ≥ 18 km y ≥ 700 m con ≥ ${pesoO} kg (como el día del Paso John Gardner)`, pesadas.some(s => (s.km || 0) / (s.dias || 1) >= 18 && (s.desnivel || 0) / (s.dias || 1) >= 700), `tu máximo: ${maxB('km')} km / ${maxB('desnivel')} m`),
      item('Probaste tu equipo impermeable con lluvia o viento', salidas.some(s => s.lluvia || ['lluvia', 'viento', 'nieve'].includes(s.clima)), 'clima registrado'),
    ],
  };
}
