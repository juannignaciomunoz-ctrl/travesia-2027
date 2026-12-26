// expedicion.js — motor puro de la expedición (DISENO_JUEGO.md §21, versión simplificada §25).
// Tablero 6 × 8 en coordenadas odd-r (filas impares desplazadas a la derecha); fila 0 abajo.

export const COLS = 6;
export const FILAS = 12; // §31.4: tramos más largos
export const INICIO = [2, 0];
export const META = [3, 11];

export const TERRENOS = {
  senda:   { nombre: 'Senda', icono: '', expuesta: false },
  pedrero: { nombre: 'Bosque', icono: '🌲', expuesta: false },
  cresta:  { nombre: 'Cresta', icono: '🏔️', expuesta: true },
  nieve:   { nombre: 'Nieve', icono: '❄️', expuesta: true },
  rio:     { nombre: 'Río', icono: '🌊', expuesta: false },
  grieta:  { nombre: 'Grieta', icono: '🕳️', expuesta: false },
  roca:    { nombre: 'Roca', icono: '🧱', expuesta: false },
};

export const CUMBRES = ['San Cristóbal', 'El Carbón', 'La Cruz', 'Sierra de Ramón', 'Paso John Gardner'];
export const esCumbre = tramo => tramo % 4 === 0;
export const nombreCumbre = tramo => CUMBRES[(tramo / 4 - 1) % CUMBRES.length];

export const k = (c, r) => `${c},${r}`;
export const dek = s => s.split(',').map(Number);

// ───────── azar determinista ─────────
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function azar(semilla) {
  let a = hash(semilla);
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ───────── geometría ─────────
export function vecinos(c, r) {
  const d = r % 2 === 0
    ? [[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]]
    : [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]];
  return d.map(([dc, dr]) => [c + dc, r + dr]).filter(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < FILAS);
}

function aCubo(c, r) { const x = c - (r - (r & 1)) / 2; const z = r; return [x, -x - z, z]; }
export function distancia(a, b) {
  const [x1, y1, z1] = aCubo(...a); const [x2, y2, z2] = aCubo(...b);
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2), Math.abs(z1 - z2));
}

export function enRadio(pos, radio) {
  const out = [];
  for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++) if (distancia(pos, [c, r]) <= radio) out.push(k(c, r));
  return out;
}

// ───────── costos ─────────
// equipo: { cuerda, bastones, piolet, ... } (true = lo llevas en este intento)
export function costo(terreno, equipo = {}, { conocido = false, clima = null } = {}) {
  switch (terreno) {
    case 'roca': return Infinity;
    case 'rio': return equipo.cuerda ? 2 : Infinity;
    case 'grieta': return equipo.piolet ? 2 : Infinity;
    case 'senda': return 1;
    case 'pedrero': return conocido || equipo.bastones ? 1 : 2;
    case 'cresta': if (clima?.tipo === 'tormenta' && !equipo.carpa) return Infinity; return (conocido ? 1 : 2) + (clima?.tipo === 'viento' ? 1 : 0);
    case 'nieve': if (clima?.tipo === 'tormenta' && !equipo.carpa) return Infinity; return conocido ? 1 : equipo.piolet ? 2 : 3;
    default: return Infinity;
  }
}

// Dijkstra entre dos casillas. opciones.permitida(key) filtra casillas (p. ej. solo visibles).
export function ruta(tablero, desde, hasta, equipo = {}, opciones = {}) {
  const { conocidas = new Set(), clima = null, permitida = () => true, costoFn = null } = opciones;
  const inicio = k(...desde); const fin = k(...hasta);
  const dist = new Map([[inicio, 0]]); const previo = new Map();
  const pendientes = new Set([inicio]);
  while (pendientes.size) {
    let actual = null; let mejor = Infinity;
    for (const p of pendientes) if (dist.get(p) < mejor) { mejor = dist.get(p); actual = p; }
    pendientes.delete(actual);
    if (actual === fin) break;
    for (const [c, r] of vecinos(...dek(actual))) {
      const n = k(c, r);
      if (n !== fin && !permitida(n)) continue;
      const paso = costoFn ? costoFn(n) : costo(tablero.celdas[n], equipo, { conocido: conocidas.has(n), clima });
      if (!isFinite(paso)) continue;
      const nd = mejor + paso;
      if (nd < (dist.get(n) ?? Infinity)) { dist.set(n, nd); previo.set(n, actual); pendientes.add(n); }
    }
  }
  if (!dist.has(fin)) return { costo: Infinity, camino: [] };
  const camino = [];
  for (let p = fin; p; p = previo.get(p)) camino.unshift(p);
  return { costo: dist.get(fin), camino };
}

// ───────── generación ─────────
function pesos(tramo, bioma) {
  const w = { senda: 45, pedrero: 30, roca: 12, cresta: 0, nieve: 0 };
  if (tramo >= 3) {
    w.cresta = bioma === 'estepa' ? 14 : 8;
    w.nieve = bioma === 'alta' ? 16 : bioma === 'estepa' ? 4 : 7;
  }
  if (esCumbre(tramo)) { w.nieve += 8; w.cresta += 4; }
  return w;
}

function elegir(rnd, w) {
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  let x = rnd() * total;
  for (const [t, p] of Object.entries(w)) { if ((x -= p) < 0) return t; }
  return 'senda';
}

export function segmentos(tablero) {
  const puntos = [INICIO, ...tablero.refugios, META];
  return puntos.slice(0, -1).map((p, i) => [p, puntos[i + 1]]);
}

export function generarCandidato(tramo, bioma, intento) {
  const rnd = azar(`travesia-${tramo}-${intento}`);
  const celdas = {};
  const w = pesos(tramo, bioma);
  for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++) celdas[k(c, r)] = elegir(rnd, w);
  // Río con vado (desde el tramo 2)
  if (tramo >= 2 && rnd() < 0.75) {
    const fila = [2, 5, 7, 10][Math.floor(rnd() * 4)];
    const vado = Math.floor(rnd() * COLS);
    for (let c = 0; c < COLS; c++) celdas[k(c, fila)] = c === vado ? 'pedrero' : 'rio';
  }
  // Grietas (desde el tramo 3)
  if (tramo >= 3) {
    const n = 2 + Math.floor(rnd() * 3) + (esCumbre(tramo) ? 2 : 0);
    for (let i = 0; i < n; i++) celdas[k(Math.floor(rnd() * COLS), 1 + Math.floor(rnd() * (FILAS - 2)))] = 'grieta';
  }
  const refugios = [[Math.floor(rnd() * COLS), 3], [Math.floor(rnd() * COLS), 6], [Math.floor(rnd() * COLS), 9]];
  for (const p of [INICIO, META, ...refugios]) celdas[k(...p)] = 'senda';
  const libres = Object.keys(celdas).filter(x => !['roca', 'rio', 'grieta'].includes(celdas[x]) && ![INICIO, META, ...refugios].some(p => k(...p) === x));
  const fragmentos = [];
  while (fragmentos.length < 4 && libres.length) fragmentos.push(libres.splice(Math.floor(rnd() * libres.length), 1)[0]);
  return { tramo, bioma, celdas, refugios, fragmentos, cumbre: esCumbre(tramo), semilla: intento };
}

const SIN_EQUIPO = {};
const TODO_EQUIPO = { cuerda: true, bastones: true, piolet: true };

export function validar(t) {
  let total = 0; let hayAtajo = false;
  for (const [a, b] of segmentos(t)) {
    const sin = ruta(t, a, b, SIN_EQUIPO).costo;
    if (!isFinite(sin) || sin > 12) return false;
    total += sin;
    if (ruta(t, a, b, TODO_EQUIPO).costo <= sin * 0.75) hayAtajo = true;
  }
  if (total < 16 || total > 26) return false; // §31.7: costo parejo, sin tramos castigadores
  if (t.tramo >= 3 && !hayAtajo) return false;
  return true;
}

export function generarTramo(tramo, bioma = 'precordillera') {
  let ultimo = null;
  for (let i = 0; i < 50; i++) {
    const t = generarCandidato(tramo, bioma, i);
    if (validar(t)) return t;
    ultimo = t;
  }
  // Respaldo: abrir una senda recta para garantizar que se pueda jugar.
  for (let r = 0; r < FILAS; r++) ultimo.celdas[k(r < 6 ? 2 : 3, r)] = 'senda';
  return ultimo;
}

// ───────── clima del día ─────────
// Depende del tramo y de la fecha. Con tormenta, la cresta y la nieve no se pueden pisar ese día (salvo con carpa).
export function clima(tramo, fecha) {
  if (tramo === 1) return { tipo: 'despejado' };
  const x = azar(`clima-${tramo}-${fecha}`)();
  const t = esCumbre(tramo) ? 0.15 : 0;
  const tipo = x < 0.5 - t ? 'despejado' : x < 0.68 - t ? 'viento' : x < 0.82 - t ? 'niebla' : 'tormenta';
  return { tipo };
}

export function radioVision(equipo, cl) {
  return Math.max(1, (equipo.frontal ? 2 : 1) - (cl?.tipo === 'niebla' ? 1 : 0));
}

// ───────── equipo desde la vida real ─────────
export const EQUIPO = {
  cuerda:   { nombre: 'Cuerda', icono: '➰', requisito: 'sesiones de fuerza', meta: 6, efecto: 'Cruzas el río (2 ⚡).' },
  bastones: { nombre: 'Bastones', icono: '🥢', requisito: 'caminatas largas', meta: 3, efecto: 'El pedrero cuesta 1 ⚡.' },
  piolet:   { nombre: 'Piolet', icono: '⛏️', requisito: 'salidas a cerro', meta: 2, efecto: 'Cruzas grietas (2 ⚡) y la nieve cuesta 2.' },
  frontal:  { nombre: 'Frontal', icono: '🔦', requisito: 'noches de sueño registradas', meta: 7, efecto: 'Ves 2 casillas a tu alrededor.' },
  brujula:  { nombre: 'Brújula', icono: '🧭', requisito: 'aldeas distintas visitadas', meta: 3, efecto: 'Ves refugios y fragmentos a través de la niebla.' },
  radio:    { nombre: 'Radio', icono: '📻', requisito: 'conversaciones o voluntariados', meta: 1, efecto: 'Ves el clima de mañana.' },
  carpa:    { nombre: 'Carpa', icono: '⛺', requisito: 'pesos ahorrados para el O', meta: 50000, efecto: 'Puedes pisar cresta y nieve aunque haya tormenta.' },
  compania: { nombre: 'Compañía', icono: '🤝', requisito: 'peldaño social alcanzado', meta: 2, efecto: 'Tu primer paso de cada día es gratis.' },
};

// Cuenta solo acciones registradas (las aldeas «previas» no cuentan).
export function progresoEquipo(estado) {
  const c = { cuerda: 0, bastones: 0, piolet: 0, frontal: 0, brujula: 0, radio: 0, carpa: 0, compania: 0 };
  const aldeas = new Set();
  for (const d of Object.values(estado.dias || {})) {
    if (d.suenoHoras) c.frontal++;
    for (const a of d.acciones || []) {
      if (a.tipo === 'fuerza') c.cuerda++;
      if (a.tipo === 'caminata') c.bastones++;
      if (a.tipo === 'salida') c.piolet++;
      if (a.tipo === 'conversacion') c.radio++;
      if (a.tipo === 'ahorroO') c.carpa += a.datos?.monto || 0;
      if (a.tipo === 'aldea' && a.datos?.aldea) aldeas.add(a.datos.aldea);
    }
  }
  c.brujula = aldeas.size;
  c.compania = Math.max(0, ...Object.values(estado.escaleras || {}).map(e => e.peldano || 0));
  const out = {};
  for (const [id, def] of Object.entries(EQUIPO)) out[id] = { cuenta: c[id], meta: def.meta, tiene: c[id] >= def.meta };
  return out;
}

// ───────── energía y pasos ─────────
export function energiaDisponible(ganada, gastada) { return Math.max(0, ganada - gastada); }

// Evalúa un paso sin mutar: { ok, costo, motivo, terreno }
export function evaluarPaso(tablero, destino, { equipo, conocidas, cl, energia, primerPasoDelDia }) {
  const terreno = tablero.celdas[destino];
  let c = costo(terreno, equipo, { conocido: conocidas.has(destino), clima: cl });
  if (!isFinite(c)) return { ok: false, motivo: cl?.tipo === 'tormenta' && TERRENOS[terreno].expuesta ? 'tormenta' : 'bloqueado', terreno };
  if (primerPasoDelDia && equipo.compania && terreno !== 'rio' && terreno !== 'grieta') c = 0;
  if (c > energia) return { ok: false, motivo: 'energia', costo: c, terreno };
  return { ok: true, costo: c, terreno };
}

// Estimación de lo que falta hasta la meta: lo visible con su costo real; la niebla, 2 ⚡ por casilla.
export function estimarFalta(tablero, desde, hasta, equipo, vistas, conocidas, cl) {
  const vis = new Set(vistas);
  const t2 = { ...tablero, celdas: { ...tablero.celdas } };
  for (const key of Object.keys(t2.celdas)) if (!vis.has(key)) t2.celdas[key] = 'pedrero';
  return ruta(t2, desde, hasta, { ...equipo, bastones: false }, { conocidas: new Set(conocidas), clima: cl }).costo;
}

// ───────── Criterio de montaña (§26) ─────────
export const MAX_RACION = 3;
export const PESO_PESADO = 5;
export const PASOS_POR_JORNADA = 4;
export const NIVELES_OFICIO = ['Novato', 'Excursionista', 'Montañista', 'Andinista'];

// Rango de lo que falta: lo visible con su costo real; la niebla entre min y max por casilla.
export function rangoFalta(tablero, desde, hasta, equipo, vistas, conocidas, cl, { estrecho = false } = {}) {
  const vis = new Set(vistas); const con = new Set(conocidas);
  const [bajo, alto] = estrecho ? [1.5, 2.5] : [1, 3];
  const conFog = f => n => vis.has(n) ? costoVisible(tablero.celdas[n], equipo, con.has(n), cl) : f;
  const min = ruta(tablero, desde, hasta, equipo, { costoFn: conFog(bajo) }).costo;
  const max = ruta(tablero, desde, hasta, equipo, { costoFn: conFog(alto) }).costo;
  return { min: Math.round(min), max: Math.round(max) };
}

// Con tormenta, lo expuesto es transitable a tu criterio (+1 y con riesgo); el costo para planificar lo refleja.
export function costoVisible(terreno, equipo, conocido, cl) {
  const tormentaExp = cl?.tipo === 'tormenta' && TERRENOS[terreno]?.expuesta;
  const base = costo(terreno, { ...equipo, carpa: true }, { conocido, clima: cl?.tipo === 'tormenta' ? null : cl });
  return tormentaExp ? base + 1 : base;
}

export function riesgoGolpe(cl, terreno, nivel) {
  if (cl?.tipo === 'tormenta' && TERRENOS[terreno]?.expuesta) return { p: Math.max(15, 45 - 10 * nivel) / 100, dano: 3 };
  if (cl?.tipo === 'viento' && terreno === 'cresta') return { p: 0.15, dano: 2 };
  return { p: 0, dano: 0 };
}

// Determinista por fecha y casilla: recargar no cambia el resultado.
export function hayGolpe(fecha, key, p) { return p > 0 && azar(`golpe-${fecha}-${key}`)() < p; }

export function etiquetaRiesgo(p) { return p >= 0.35 ? 'alto' : p >= 0.2 ? 'medio' : p > 0 ? 'bajo' : 'ninguno'; }

export function costoExtra({ peso, fuerzas, cl, terreno }) {
  let x = 0;
  if (peso >= PESO_PESADO) x++;
  if (fuerzas <= 3) x++;
  if (cl?.tipo === 'tormenta' && TERRENOS[terreno]?.expuesta) x++;
  return x;
}

export function calidadVivac({ terreno, cl, carpa, nivel, comida, agua = 1, improvisado }) {
  const porTerreno = { pedrero: 2, senda: 0, cresta: -2, nieve: -3 };
  if (!(terreno in porTerreno)) return null; // río, grieta o roca: no se puede
  let q = porTerreno[terreno];
  if (cl?.tipo === 'tormenta') q -= 3; else if (cl?.tipo === 'viento') q -= 1;
  const expuestoEnTormenta = cl?.tipo === 'tormenta' && TERRENOS[terreno]?.expuesta;
  if (carpa && !expuestoEnTormenta) q += 3; // el terreno manda sobre el equipo
  q += nivel;
  q += comida > 0 ? 1 : -1;
  if (agua <= 0) q -= 1;
  if (improvisado) q -= 2;
  return q;
}

export function resultadoVivac(q) {
  if (q >= 3) return { tipo: 'bueno', nombre: 'Buen vivac', fuerzas: +1, agua: 0, comida: 0 };
  if (q >= 0) return { tipo: 'duro', nombre: 'Vivac duro', fuerzas: -1, agua: 0, comida: -1 };
  return { tipo: 'malo', nombre: 'Mala noche', fuerzas: -3, agua: -1, comida: -1 };
}

export function pronosticoVivac(q, nivel) {
  if (q === null) return 'Aquí no se puede armar un vivac.';
  const r = resultadoVivac(q);
  if (nivel >= 2) return `${r.nombre} (calidad ${q}).`;
  return q >= 3 ? 'Probablemente un buen vivac.' : q >= 0 ? 'Probablemente un vivac duro.' : 'Probablemente una mala noche.';
}

export function puntosOficio(estado) {
  let p = 0;
  for (const d of Object.values(estado.dias || {})) for (const a of d.acciones || []) {
    if (a.tipo === 'salida') p += 2;
    if (a.tipo === 'caminata') p += 1;
  }
  const x = estado.expedicion || {};
  p += (x.tramosHechos || []).length;
  p += Math.min(6, new Set((x.bitacora || []).map(b => b.fecha)).size);
  return p;
}
export function salidasReales(estado) {
  let n = 0;
  for (const d of Object.values(estado.dias || {})) for (const a of d.acciones || []) if (a.tipo === 'salida') n++;
  return n;
}
// El nivel 3 (Andinista) exige además 4 salidas reales.
export const nivelOficio = (puntos, salidas = 99) => Math.min(salidas >= 4 ? 3 : 2, Math.floor(puntos / 6));
