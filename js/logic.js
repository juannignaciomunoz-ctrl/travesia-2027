// logic.js — reglas puras del juego (sin DOM ni almacenamiento).
// Todo lo derivado (metros, destellos, sugerencias) se calcula desde los registros.

// ───────────────────────── Fechas (siempre locales, AAAA-MM-DD) ─────────────────────────

export function hoyISO(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Convierte 'AAAA-MM-DD' a número de días desde la época (UTC, sin horario de verano).
export function diaNum(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

export function numADia(n) {
  const d = new Date(n * 86400000);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function sumarDias(iso, n) {
  return numADia(diaNum(iso) + n);
}

export function diasEntre(a, b) {
  return diaNum(b) - diaNum(a);
}

// 0 = lunes … 6 = domingo
export function diaSemana(iso) {
  // 1970-01-01 fue jueves (índice 3)
  return ((diaNum(iso) % 7) + 7 + 3) % 7;
}

// Semana ISO 8601: { anio, semana, id: 'AAAA-Www' }
export function semanaISO(iso) {
  const n = diaNum(iso);
  const dow = diaSemana(iso); // 0 lunes
  const jueves = n - dow + 3;
  const anio = Number(numADia(jueves).slice(0, 4));
  const primerEnero = diaNum(`${anio}-01-01`);
  const semana = Math.floor((jueves - primerEnero) / 7) + 1;
  return { anio, semana, id: `${anio}-W${String(semana).padStart(2, '0')}` };
}

export function lunesDeSemana(iso) {
  return sumarDias(iso, -diaSemana(iso));
}

// Días (lunes→domingo) de una semana ISO dada por su id 'AAAA-Www'
export function diasDeSemanaId(id) {
  const [a, w] = id.split('-W').map(Number);
  // el 4 de enero siempre está en la semana 1
  const cuatro = `${a}-01-04`;
  const lunes1 = lunesDeSemana(cuatro);
  const lunes = sumarDias(lunes1, (w - 1) * 7);
  return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
}

export function semanaAnterior(id, k = 1) {
  return semanaISO(sumarDias(diasDeSemanaId(id)[0], -7 * k)).id;
}

export function semanaSiguiente(id) {
  return semanaISO(sumarDias(diasDeSemanaId(id)[0], 7)).id;
}

export function trimestre(iso) {
  return Math.floor((Number(iso.slice(5, 7)) - 1) / 3) + 1;
}

// ───────────────────────── Planes de lectura ─────────────────────────

export const INICIO_PLAN1 = '2026-10-18';
export const SEMANAS_PLAN1 = 24;
export const SEMANAS_PLAN2 = 22;

export function inicioPlan2Por(perfil) {
  return perfil?.inicioPlan2 || sumarDias(perfil?.inicioPlan || INICIO_PLAN1, SEMANAS_PLAN1 * 7);
}

// Aldea que el calendario propone para una fecha (solo valor inicial; manda lo que fije Juan).
export function aldeaPorCalendario(iso, perfil = {}) {
  const ini1 = perfil.inicioPlan || INICIO_PLAN1;
  const d1 = diasEntre(ini1, iso);
  if (d1 < 0) return 'P1-S01';
  const s1 = Math.floor(d1 / 7) + 1;
  if (s1 <= SEMANAS_PLAN1) return `P1-S${String(s1).padStart(2, '0')}`;
  const d2 = diasEntre(inicioPlan2Por(perfil), iso);
  const s2 = Math.max(1, Math.floor(d2 / 7) + 1);
  if (s2 <= SEMANAS_PLAN2) return `P2-S${String(s2).padStart(2, '0')}`;
  return null;
}

export function siguienteAldea(id) {
  const [p, s] = id.split('-S');
  const n = Number(s) + 1;
  if (p === 'P1' && n > SEMANAS_PLAN1) return 'P2-S01';
  if (p === 'P2' && n > SEMANAS_PLAN2) return null;
  return `${p}-S${String(n).padStart(2, '0')}`;
}

export function anteriorAldea(id) {
  const [p, s] = id.split('-S');
  const n = Number(s) - 1;
  if (n < 1) return p === 'P2' ? `P1-S${SEMANAS_PLAN1}` : null;
  return `${p}-S${String(n).padStart(2, '0')}`;
}

// Todas las aldeas anteriores a una dada (para marcarlas como «previa»)
export function aldeasPrevias(id) {
  const out = [];
  let a = anteriorAldea(id);
  while (a) { out.unshift(a); a = anteriorAldea(a); }
  return out;
}

// ───────────────────────── Dimensiones ─────────────────────────

export const DIMS = [
  { id: 'carrera', nombre: 'Carrera' },
  { id: 'trabajo', nombre: 'Trabajo' },
  { id: 'articulo', nombre: 'Artículo' },
  { id: 'estudio', nombre: 'Estudio' },
  { id: 'montana', nombre: 'Montaña' },
  { id: 'circuitoO', nombre: 'Circuito O' },
  { id: 'deporte', nombre: 'Deporte' },
  { id: 'sueno', nombre: 'Sueño y descanso' },
  { id: 'social', nombre: 'Social' },
];

export const ESTADOS_DIM = {
  avance: { nombre: 'Avancé', metros: 10 },
  algo: { nombre: 'Algo', metros: 6 },
  pausa: { nombre: 'Pausa elegida', metros: 3 },
};

// ───────────────────────── Acciones y destellos ─────────────────────────
// tope = máximo de registros por día dentro del grupo (los grupos comparten tope).

export const ACCIONES = {
  fuerza:       { nombre: 'Fuerza', dim: 'deporte', destellos: 2, grupo: 'fuerza', tope: 1, fisica: true },
  caminata:     { nombre: 'Caminata larga', dim: 'deporte', destellos: 3, grupo: 'caminata', tope: 1, fisica: true },
  salida:       { nombre: 'Salida a cerro', dim: 'montana', destellos: 2, grupo: 'salida', tope: 1, fisica: true, subflujo: true },
  linkedin:     { nombre: 'Paso de LinkedIn', dim: 'trabajo', destellos: 2, grupo: 'linkedin', tope: 2, subflujo: true },
  reflexion:    { nombre: 'Pregunta difícil', dim: 'estudio', destellos: 2, grupo: 'reflexion', tope: 1 },
  introspeccion:{ nombre: 'Introspección', dim: 'social', destellos: 2, grupo: 'introspeccion', tope: 1 },
  duolingo:     { nombre: 'Inglés en Duolingo', dim: 'estudio', destellos: 2, grupo: 'duolingo', tope: 1, subflujo: true },
  coraje:       { nombre: 'Decisión de coraje', dim: 'social', destellos: 2, grupo: 'coraje', tope: 2 },
  aldea:        { nombre: 'Aldea', dim: 'estudio', destellos: 2, grupo: 'visita', tope: 1 },
  curso:        { nombre: 'Curso', dim: 'estudio', destellos: 2, grupo: 'visita', tope: 1 },
  postulacion:  { nombre: 'Postulación', dim: 'trabajo', destellos: 2, grupo: 'carrera', tope: 3 },
  conversacion: { nombre: 'Conversación o voluntariado', corto: 'Conversación', dim: 'carrera', destellos: 2, grupo: 'carrera', tope: 3 },
  articulo:     { nombre: 'Artículo', dim: 'articulo', destellos: 2, grupo: 'articulo', tope: 2 },
  pasoO:        { nombre: 'Paso del O', dim: 'circuitoO', destellos: 1, grupo: 'O', tope: 3 },
  ahorroO:      { nombre: 'Ahorro O', dim: 'circuitoO', destellos: 1, grupo: 'O', tope: 3, subflujo: true },
  peldano:      { nombre: 'Peldaño', dim: 'social', destellos: 3, grupo: 'peldano', tope: 2, subflujo: true },
  cuaderno:     { nombre: 'Página del cuaderno', dim: 'estudio', destellos: 1, grupo: 'cuaderno', tope: 1 },
  repaso:       { nombre: 'Sesión de repaso', dim: 'estudio', destellos: 1, grupo: 'repaso', tope: 1 },
  encuentro:    { nombre: 'Encuentro con alguien', dim: 'social', destellos: 1, grupo: 'encuentro', tope: 2 },
  pausa:        { nombre: 'Pausa elegida', dim: null, destellos: 1, grupo: 'pausa', tope: 1 },
  orden:        { nombre: 'Misión de orden (10 min)', dim: null, destellos: 2, grupo: 'orden', tope: 2, subflujo: true },
};

export const TOPE_FISICO_DIARIO = 5;
export const DESTELLOS_POR_LUZ = 3;

export function cuentaGrupo(dia, grupo) {
  return (dia?.acciones || []).filter(a => ACCIONES[a.tipo]?.grupo === grupo).length;
}

export function puedeAgregar(dia, tipo) {
  const def = ACCIONES[tipo];
  if (!def) return false;
  return cuentaGrupo(dia, def.grupo) < def.tope;
}

// Destellos de un día, respetando topes de grupo y el tope físico combinado.
export function destellosDia(dia) {
  if (!dia) return 0;
  let total = 0;
  if (dia.energia) total += 1;
  if (dia.suenoHoras) total += 1;
  const usados = {};
  let fisico = 0;
  for (const a of dia.acciones || []) {
    const def = ACCIONES[a.tipo];
    if (!def) continue;
    usados[def.grupo] = (usados[def.grupo] || 0) + 1;
    if (usados[def.grupo] > def.tope) continue;
    if (def.fisica) {
      const cabe = Math.max(0, Math.min(def.destellos, TOPE_FISICO_DIARIO - fisico));
      fisico += cabe;
      total += cabe;
    } else {
      total += def.destellos;
    }
  }
  return total;
}

export function destellosTotales(estado) {
  return Object.values(estado.dias || {}).reduce((s, d) => s + destellosDia(d), 0);
}

export function linterna(estado) {
  const t = destellosTotales(estado);
  return { destellos: t, luces: Math.floor(t / DESTELLOS_POR_LUZ), resto: t % DESTELLOS_POR_LUZ };
}

// ───────────────────────── Metros y altitud ─────────────────────────

export function metrosSemana(sem) {
  if (!sem) return 0;
  let m = 0;
  for (const d of DIMS) {
    const e = sem.dims?.[d.id];
    if (e && ESTADOS_DIM[e]) m += ESTADOS_DIM[e].metros;
  }
  if (sem.logro && sem.logro.trim()) m += 10;
  if (sem.energiaMas?.texto?.trim() && sem.energiaMenos?.texto?.trim()) m += 5;
  return m;
}

export function semanaRegistrada(sem) {
  return !!sem && DIMS.some(d => sem.dims?.[d.id]);
}

export const ALTITUD_BASE = 600;
export const METROS_POR_TRAMO = 50; // §31.7: ~2 tramos por semana ≈ 100 m; La Cruz hacia el otoño, el Aconcagua como horizonte largo

export const CUMBRES_MAPA = [
  { id: 'san-cristobal', nombre: 'San Cristóbal', altitud: 880 },
  { id: 'el-carbon', nombre: 'El Carbón', altitud: 1370 },
  { id: 'la-cruz', nombre: 'La Cruz', altitud: 2552 },
  { id: 'aconcagua', nombre: 'Aconcagua', altitud: 6961 },
];

export const BIOMAS = [
  { id: 'precordillera', nombre: 'Precordillera', desde: 0 },
  { id: 'valle', nombre: 'Valle', desde: 750 },
  { id: 'alta', nombre: 'Alta montaña', desde: 1500 },
  { id: 'estepa', nombre: 'Estepa patagónica', desde: 2250 },
];

// Un solo progreso (§31.3): la altitud la da el Sendero. 150 m por tramo completado más lo avanzado
// dentro del tramo (cada refugio alcanzado es una parte del tramo). Cerrar la semana da ⚡, no metros.
export function progreso(estado) {
  const x = estado.expedicion || {};
  const hechos = (x.tramosHechos || []).length;
  const partes = (x.refugiosTotales || 3) + 1;
  const activos = (x.refugiosActivos || []).length;
  const dentro = Math.min(partes - 1, activos);
  const metrosGanados = (x.metrosHeredados || 0) + hechos * METROS_POR_TRAMO + Math.round((dentro / partes) * METROS_POR_TRAMO);
  const altitud = ALTITUD_BASE + metrosGanados;
  const tramo = hechos + 1;
  const alCampamento = METROS_POR_TRAMO - (metrosGanados % METROS_POR_TRAMO);
  const bioma = [...BIOMAS].reverse().find(b => metrosGanados >= b.desde);
  const alcanzadas = CUMBRES_MAPA.filter(c => altitud >= c.altitud);
  const proxima = CUMBRES_MAPA.find(c => altitud < c.altitud) || null;
  const semanasRegistradas = Object.values(estado.semanas || {}).filter(semanaRegistrada).length;
  return { metrosGanados, altitud, tramo, alCampamento, bioma, alcanzadas, proxima, semanasRegistradas };
}

// ⚡ por cerrar la semana (§31.7): fija, no depende de si marcaste Avancé o Pausa (no tienta inflar; descansar cuenta igual).
// +6 por revisar las áreas, +2 por anotar un logro, +2 por responder qué te dio y quitó energía.
export function energiaSemana(sem) {
  if (!sem?.cerrada || !semanaRegistrada(sem)) return 0;
  return 6 + (sem.logro?.trim() ? 2 : 0) + (sem.energiaMas?.texto?.trim() && sem.energiaMenos?.texto?.trim() ? 2 : 0);
}
export function energiaCierres(estado) {
  return Object.values(estado.semanas || {}).reduce((s, w) => s + energiaSemana(w), 0);
}

// ───────────────────────── Sugerencias del cierre semanal ─────────────────────────

export function conteoSemana(estado, semanaId) {
  const c = { sueno: 0, energia: 0 };
  for (const dia of diasDeSemanaId(semanaId)) {
    const d = estado.dias?.[dia];
    if (!d) continue;
    if (d.suenoHoras) c.sueno++;
    if (d.energia) c.energia++;
    for (const a of d.acciones || []) c[a.tipo] = (c[a.tipo] || 0) + 1;
  }
  return c;
}

// Devuelve { dimId: 'avance' | 'algo' } solo cuando hay base en los registros. Nunca sugiere «pausa».
export function sugerenciasSemana(c) {
  const n = k => c[k] || 0;
  const s = {};
  const fis = n('fuerza') + n('caminata') + n('salida');
  if (fis >= 3) s.deporte = 'avance'; else if (fis >= 1) s.deporte = 'algo';
  if (n('salida') >= 1) s.montana = 'avance';
  else if (n('preparar') + n('caminata') >= 1) s.montana = 'algo';
  if (n('cuaderno') >= 1) s.estudio = 'avance';
  else if (n('aldea') + n('curso') + n('reflexion') + n('duolingo') >= 1 || n('repaso') >= 3) s.estudio = 'algo';
  const o = n('pasoO') + n('ahorroO');
  if (o >= 2) s.circuitoO = 'avance'; else if (o === 1) s.circuitoO = 'algo';
  if (n('conversacion') >= 1) s.carrera = 'avance';
  const trab = n('postulacion') + n('linkedin');
  if (trab >= 2) s.trabajo = 'avance'; else if (trab === 1) s.trabajo = 'algo';
  if (n('articuloHito') >= 1) s.articulo = 'avance'; else if (n('articulo') >= 1) s.articulo = 'algo';
  if (n('sueno') >= 5) s.sueno = 'algo';
  if (n('peldano') + n('coraje') >= 1) s.social = 'avance'; else if (n('introspeccion') >= 1) s.social = 'algo';
  return s;
}

// Texto de contexto bajo cada dimensión en el cierre semanal
export function contextoDim(dimId, c) {
  const n = k => c[k] || 0;
  const partes = [];
  const add = (k, etiqueta) => { if (n(k)) partes.push(`${etiqueta} ×${n(k)}`); };
  switch (dimId) {
    case 'deporte': add('fuerza', 'fuerza'); add('caminata', 'caminata larga'); break;
    case 'montana': add('caminata', 'caminata larga'); add('salida', 'salida'); break;
    case 'estudio': add('aldea', 'aldea'); add('curso', 'curso'); add('duolingo', 'Duolingo'); add('reflexion', 'pregunta difícil'); break;
    case 'circuitoO': add('pasoO', 'paso'); add('ahorroO', 'ahorro'); break;
    case 'carrera': add('conversacion', 'conversación/voluntariado'); break;
    case 'trabajo': add('postulacion', 'postulación'); add('linkedin', 'LinkedIn'); break;
    case 'articulo': add('articulo', 'acción'); break;
    case 'sueno': add('sueno', 'noches registradas'); add('pausa', 'pausa elegida'); break;
    case 'social': add('peldano', 'peldaño'); add('introspeccion', 'introspección'); break;
  }
  return partes.join(' · ');
}

// ───────────────────────── Energía, reentrada y tarjetas ─────────────────────────

export function sugerenciaEnergia(energia) {
  if (!energia) return null;
  if (energia <= 2) return 'Día liviano. Una cosa pequeña del menú, o una pausa elegida. Ambas cuentan.';
  if (energia === 3) return 'Una o dos cosas del menú.';
  return 'Lo que te dé curiosidad del menú.';
}

export const DIAS_REENTRADA = 4;

export function necesitaReentrada(ultimaApertura, hoy) {
  return !!ultimaApertura && diasEntre(ultimaApertura, hoy) >= DIAS_REENTRADA;
}

export function tarjetasDelDia(hoy) {
  const t = [];
  const dia = Number(hoy.slice(8, 10));
  const mes = Number(hoy.slice(5, 7));
  if (diaSemana(hoy) === 0) t.push('semanaNueva');
  if (dia === 1 || dia === 15) t.push('cierreQuincenal');
  if (dia === 1 && [1, 4, 7, 10].includes(mes)) t.push('trimestreNuevo');
  return t;
}

export function necesitaRecordatorioRespaldo(meta, hoy) {
  const base = meta?.ultimoRespaldo || meta?.creado;
  return !!base && diasEntre(base, hoy) >= 14;
}

// ───────────────────────── Escalera social ─────────────────────────

export const BANDAS_ANSIEDAD = ['0-1', '2-3', '4-5', '6-7', '8-10'];

export function bandaBaja(banda) {
  return banda === '0-1' || banda === '2-3';
}

// Se ofrece el peldaño siguiente cuando los 2 últimos registros del peldaño actual
// tienen ansiedad máxima durante ≤ 3 (decisión de Juan, 20-12-2026).
export function ofrecerSiguientePeldano(registros, peldanoActual) {
  const delPeldano = registros.filter(r => r.peldano === peldanoActual);
  if (delPeldano.length < 2) return false;
  const ult = delPeldano.slice(-2);
  return ult.every(r => bandaBaja(r.ansiedadMaxima));
}

// Registros de peldaño derivados de las acciones del día (fuente única)
export function registrosEscalera(estado, escalera) {
  const out = [];
  for (const fecha of Object.keys(estado.dias || {}).sort()) {
    for (const a of estado.dias[fecha].acciones || []) {
      if (a.tipo === 'peldano' && a.datos?.escalera === escalera) out.push({ fecha, ...a.datos, id: a.id });
    }
  }
  return out;
}

// ───────────────────────── Cierre (texto para la consolidación quincenal) ─────────────────────────

export function textoCierre(estado, hoy, nSemanas = 2) {
  const actual = semanaISO(hoy).id;
  const ids = [];
  for (let k = nSemanas - 1; k >= 0; k--) ids.push(semanaAnterior(actual, k));
  const lineas = [];
  lineas.push(`Cierre · semanas ${ids[0]} a ${ids[ids.length - 1]} · generado ${hoy}`);
  for (const d of DIMS) {
    const estados = ids.map(id => {
      const e = estado.semanas?.[id]?.dims?.[d.id];
      return e ? ESTADOS_DIM[e].nombre : 'sin marcar';
    });
    const notas = ids.map(id => estado.semanas?.[id]?.notas?.[d.id]).filter(Boolean);
    lineas.push(`- ${d.nombre}: ${estados.join(', ')}.${notas.length ? ' ' + notas.join(' / ') : ''}`);
  }
  const logros = ids.map(id => estado.semanas?.[id]?.logro).filter(x => x && x.trim());
  const mas = ids.map(id => estado.semanas?.[id]?.energiaMas?.texto).filter(x => x && x.trim());
  const menos = ids.map(id => estado.semanas?.[id]?.energiaMenos?.texto).filter(x => x && x.trim());
  lineas.push(`- Logros: ${logros.length ? logros.join('; ') : '—'}`);
  lineas.push(`- Me dio energía: ${mas.length ? mas.join('; ') : '—'}`);
  lineas.push(`- Me quitó energía: ${menos.length ? menos.join('; ') : '—'}`);
  const p = progreso(estado);
  lineas.push(`- Semanas registradas en total y altitud: ${p.semanasRegistradas} ${p.semanasRegistradas === 1 ? 'semana' : 'semanas'} · ${p.altitud.toLocaleString('es-CL')} m`);
  return lineas.join('\n');
}

// ───────────────────────── Estado inicial ─────────────────────────

export function uuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export const VERSION_ESTADO = 3;

export function estadoVacio(hoy) {
  return {
    meta: {
      version: VERSION_ESTADO, appVersion: '0.3.0', creado: hoy,
      migracionesAplicadas: [], exportadoEn: null, ultimoRespaldo: null,
      ultimaApertura: null, configurado: false, tarjetasVistas: {},
    },
    perfil: {
      manoUso: 'derecha', modoLuz: 'automatico', temporadaSinLectura: false,
      notificaciones: { activas: false, hora: '09:00' },
      inicioPlan: INICIO_PLAN1, inicioPlan2: null, aldeaActual: null,
    },
    dias: {}, semanas: {},
    mapa: { hexRevelados: [], campamentos: [], miradores: [], cumbresMapa: [] },
    aldeas: {}, cursos: [], casoChileno: { elegido: null, fuente: null, fecha: null },
    nodos: [], hilos: [], constelaciones: {}, preguntas: [],
    siEntonces: [], woop: [],
    escaleras: { club: { peldano: 0 }, trabajo: { peldano: 0 }, viaje: { peldano: 0 } },
    circuitoO: {
      ruta: 'B', decision: { fecha: '2026-12-20', motivo: 'Fines de febrero de 2028; ruta corta en el sur en marzo de 2027' },
      ahorro: { meta: 0 }, equipo: [], reservas: [], registroCoiron: false,
      rutaCortaSur: { aplica: true, fecha: '2027-03-01', precision: 'mes', hecha: false }, caminatasLargas: [],
    },
    salidas: [], montana: { cursoInvernal: { hecho: false, fecha: null } }, cumbresReales: [],
    carrera: { conversaciones: [], voluntariado: [], postulaciones: [], hitosTrabajo: [], decisionJunio: { fecha: null, camino: null, motivo: '' }, preguntasAnio: [] },
    articulo: { correoProfesor: null, versionCorregida: null, envio: null },
    logros: [], reparaciones: [],
  };
}

// Valida lo mínimo de un respaldo antes de importarlo.
export function validarRespaldo(obj) {
  if (!obj || typeof obj !== 'object') return 'El archivo no es un respaldo válido.';
  if (!obj.meta || typeof obj.meta.version !== 'number') return 'Falta la versión del respaldo.';
  if (obj.meta.version > VERSION_ESTADO) return 'El respaldo es de una versión más nueva de la app.';
  if (typeof obj.dias !== 'object' || typeof obj.semanas !== 'object') return 'Al respaldo le faltan los registros.';
  return null;
}

// ───────────────────────── Mapa: hexágonos, pistas, luces (etapa 2) ─────────────────────────
// Cada tramo: 6 filas × 6 columnas. Una casilla por fila es la senda (siempre visible);
// las otras 30 tienen niebla con una pista (la dimensión de lo que esconden).

export const FILAS_TRAMO = 6;
export const COLS_TRAMO = 6;
export const METROS_POR_FILA = METROS_POR_TRAMO / FILAS_TRAMO; // 25
export const DIMS_PISTA = ['deporte', 'estudio', 'montana', 'social', 'carrera', 'circuitoO', 'trabajo', 'sueno', 'articulo'];

// Columna de la senda en cada fila: zigzag suave, continuo entre tramos.
export function colSenda(tramo, fila) {
  const k = (tramo - 1) * FILAS_TRAMO + fila;
  return [2, 3, 3, 2, 2, 3][k % 6];
}

export function hexId(tramo, fila, col) { return `t${tramo}-r${fila}-c${col}`; }

export function parseHex(id) {
  const [, t, r, c] = id.match(/^t(\d+)-r(\d+)-c(\d+)$/).map(Number);
  return { tramo: t, fila: r, col: c };
}

function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function pistaHex(id) { return DIMS_PISTA[hash(id) % DIMS_PISTA.length]; }

export function hexesNiebla(tramo) {
  const out = [];
  for (let r = 0; r < FILAS_TRAMO; r++) for (let c = 0; c < COLS_TRAMO; c++) if (c !== colSenda(tramo, r)) out.push(hexId(tramo, r, c));
  return out;
}

export function lucesDisponibles(estado) {
  return linterna(estado).luces - (estado.mapa?.hexRevelados || []).filter(h => h.origen !== 'mirador').length;
}

// Peso de cada dimensión en lo registrado durante los últimos 7 días (para elegir qué despejar).
export function pesoDims(estado, hoy) {
  const peso = {};
  for (let i = 0; i < 7; i++) {
    const d = estado.dias?.[sumarDias(hoy, -i)];
    if (!d) continue;
    for (const a of d.acciones || []) {
      const dim = ACCIONES[a.tipo]?.dim || (a.tipo === 'pausa' ? 'sueno' : null);
      if (dim) peso[dim] = (peso[dim] || 0) + (ACCIONES[a.tipo]?.destellos || 1);
    }
    if (d.suenoHoras) peso.sueno = (peso.sueno || 0) + 1;
  }
  return peso;
}

// Distancia aproximada entre dos casillas (filas pesan más que columnas).
function distancia(a, b) { return Math.abs((a.tramo * FILAS_TRAMO + a.fila) - (b.tramo * FILAS_TRAMO + b.fila)) * 1.2 + Math.abs(a.col - b.col); }

// Elige la próxima casilla a despejar: tramo actual → siguiente (mirador) → anteriores.
// Dentro del tramo prefiere la pista de la dimensión más trabajada y la casilla más cercana a ti.
export function elegirHex(estado, hoy, tramoActual, filaActual, dimPreferida = null) {
  const revelados = new Set((estado.mapa?.hexRevelados || []).map(h => h.hexId));
  const orden = [tramoActual, tramoActual + 1];
  for (let t = tramoActual - 1; t >= 1; t--) orden.push(t);
  const peso = pesoDims(estado, hoy);
  const dimsOrden = Object.keys(peso).sort((a, b) => peso[b] - peso[a]);
  if (dimPreferida) dimsOrden.unshift(dimPreferida);
  const yo = { tramo: tramoActual, fila: filaActual, col: colSenda(tramoActual, filaActual) };
  // Si la dimensión preferida no tiene casillas en el tramo actual, se busca en el siguiente (mirador) antes de cambiar de dimensión.
  if (dimPreferida) {
    for (const t of [tramoActual, tramoActual + 1]) {
      const c = hexesNiebla(t).filter(id => !revelados.has(id) && pistaHex(id) === dimPreferida)
        .sort((x, y) => distancia(parseHex(x), yo) - distancia(parseHex(y), yo));
      if (c.length) return c[0];
    }
  }
  for (const t of orden) {
    const libres = hexesNiebla(t).filter(id => !revelados.has(id));
    if (!libres.length) continue;
    const cerca = (x, y) => distancia(parseHex(x), yo) - distancia(parseHex(y), yo);
    for (const dim of dimsOrden) {
      const conPista = libres.filter(id => pistaHex(id) === dim).sort(cerca);
      if (conPista.length) return conPista[0];
    }
    return libres.sort(cerca)[0];
  }
  return null;
}

// Fragmento siguiente para una dimensión: el primero del banco que aún no se ha revelado; luego repite en ciclo.
export function elegirFragmento(banco, dim, revelados) {
  const lista = banco[dim] || [];
  if (!lista.length) return null;
  const usados = new Set(revelados.map(h => h.fragmentoId));
  const nuevo = lista.find(f => !usados.has(f.id));
  if (nuevo) return nuevo.id;
  const veces = revelados.filter(h => h.dim === dim).length;
  return lista[veces % lista.length].id;
}

// Reparte n luces entre dimensiones en proporción a lo trabajado (no todas a la mayor).
export function repartirLuces(peso, n) {
  const asignadas = {};
  const out = [];
  const dims = Object.keys(peso);
  if (!dims.length) return Array(n).fill(null);
  for (let i = 0; i < n; i++) {
    const dim = dims.reduce((mejor, d) => (peso[d] / (1 + (asignadas[d] || 0)) > peso[mejor] / (1 + (asignadas[mejor] || 0)) ? d : mejor), dims[0]);
    asignadas[dim] = (asignadas[dim] || 0) + 1;
    out.push(dim);
  }
  return out;
}

export function filaActual(metrosGanados) {
  return Math.floor((metrosGanados % METROS_POR_TRAMO) / METROS_POR_FILA);
}

// Metros que sumaría la semana en curso si se aceptaran las sugerencias (para la línea punteada).
export function metrosProyectados(estado, hoy) {
  const id = semanaISO(hoy).id;
  const sem = estado.semanas?.[id] || { dims: {} };
  const sug = sugerenciasSemana(conteoSemana(estado, id));
  let m = 0;
  for (const d of DIMS) if (!sem.dims?.[d.id] && sug[d.id]) m += ESTADOS_DIM[sug[d.id]].metros;
  return m;
}

export const RECUERDOS = [
  { id: 'brujula', nombre: 'Brújula', icono: '🧭' }, { id: 'termo', nombre: 'Termo', icono: '☕' },
  { id: 'piolet', nombre: 'Piolet', icono: '⛏️' }, { id: 'mapa', nombre: 'Mapa doblado', icono: '🗺️' },
  { id: 'linterna', nombre: 'Linterna frontal', icono: '🔦' }, { id: 'panuelo', nombre: 'Pañuelo', icono: '🧣' },
  { id: 'cuaderno', nombre: 'Cuaderno de campo', icono: '📓' }, { id: 'baston', nombre: 'Bastón', icono: '🥢' },
  { id: 'piedra', nombre: 'Piedra de cumbre', icono: '🗻' }, { id: 'pluma', nombre: 'Pluma de cóndor', icono: '🦅' },
  { id: 'estrella', nombre: 'Carta de estrellas', icono: '✨' }, { id: 'hoja', nombre: 'Hoja de lenga', icono: '🍂' },
];

export function opcionesRecuerdo(tramo) {
  const n = RECUERDOS.length;
  const a = hash('camp' + tramo) % n;
  return [RECUERDOS[a], RECUERDOS[(a + 4) % n], RECUERDOS[(a + 8) % n]];
}

// Campamentos alcanzados que todavía no tienen recuerdo elegido.
export function campamentosPendientes(estado) {
  const p = progreso(estado);
  const hechos = new Set((estado.mapa?.campamentos || []).map(c => c.tramo));
  const out = [];
  for (let t = 1; t < p.tramo; t++) if (!hechos.has(t)) out.push(t);
  return out;
}
