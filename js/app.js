// app.js — interfaz de la etapa 1: primera apertura, Hoy, cierre semanal, progreso y respaldo.
import * as L from './logic.js';
import * as D from './datos.js';
import * as DB from './db.js';

const raiz = document.getElementById('app');
let E = null; // estado persistido
const ui = {
  tab: 'hoy', pagina: null, fecha: null, semanaId: null, sheet: null, toast: null,
  onb: { paso: 0, mano: 'derecha', aldea: null, marcarPrevias: true },
  pasoAmanezco: null, verOpcionales: false, notaAbierta: null, reentrada: false,
  sesionInicio: Date.now(), avisoSesion: false, prefillEntonces: '',
};

// ───────────────────────── utilidades ─────────────────────────
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoy = () => L.hoyISO();
const fmtDia = iso => new Date(iso + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtNum = n => n.toLocaleString('es-CL');
const fmtPeso = n => '$' + fmtNum(n);
const diaDe = f => E.dias[f] || { acciones: [] };
const diaMut = f => (E.dias[f] ||= { acciones: [] });
const semMut = id => (E.semanas[id] ||= { cerrada: false, modo: null, dims: {}, notas: {}, logro: '', energiaMas: { texto: '', etiqueta: null }, energiaMenos: { texto: '', etiqueta: null }, menu: [] });
const nombreAldea = id => { const p = D.PLAN_POR_ID[id]; return p ? `S${p.semana} · ${p.obra}` : '—'; };
const etiquetaSemana = id => { const d = L.diasDeSemanaId(id); return `Semana ${Number(id.split('-W')[1])} · ${fmtDia(d[0])} – ${fmtDia(d[6])}`; };

async function guardar() {
  try { await DB.guardarEstado(E); } catch (err) { toast('No se pudo guardar: ' + err.message); }
}
// El aviso vive fuera de #app: mostrarlo nunca redibuja la pantalla ni borra lo que se está escribiendo.
function toast(t) {
  const el = document.getElementById('toast');
  el.textContent = t; el.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3200);
}
async function cambiar(fn) { fn(); await guardar(); render(); }

function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ───────────────────────── vistas: primera apertura ─────────────────────────
function vistaOnboarding() {
  const o = ui.onb;
  if (o.paso === 0) return `
    <main class="pantalla centro">
      <h1>Travesía 2027</h1>
      <p class="grande">Un año de subida, a tu ritmo. Nada de lo que descubras se pierde.</p>
      <p class="suave">Registrar toma menos de un minuto al día. Todo se guarda solo en este teléfono.</p>
      <button class="btn primario ancho" data-a="onbSig">Empezar</button>
    </main>`;
  if (o.paso === 1) return `
    <main class="pantalla">
      <h2>¿Con qué mano vas a usar la app?</h2>
      <p class="suave">Por tu pulgar, se recomienda el índice de la otra mano. Las acciones quedarán abajo y del lado cómodo.</p>
      <div class="pila">
        ${[['derecha', 'Mano derecha'], ['izquierda', 'Mano izquierda'], ['indice', 'Índice (recomendado)']].map(([v, t]) =>
          `<button class="btn ancho ${o.mano === v ? 'activo' : ''}" data-a="onbMano" data-v="${v}">${t}</button>`).join('')}
      </div>
      <button class="btn primario ancho pie" data-a="onbSig">Siguiente</button>
    </main>`;
  if (o.paso === 2) {
    const p = D.PLAN_POR_ID[o.aldea];
    return `
    <main class="pantalla">
      <h2>¿En qué aldea vas?</h2>
      <p class="suave">Cada aldea es una semana de tus planes de lectura. El calendario propone esta; elige la tuya.</p>
      <div class="selector">
        <button class="btn cuadrado" data-a="onbAldea" data-d="-1" aria-label="Aldea anterior">‹</button>
        <div class="selector-centro"><strong>Plan ${p.plan} · Semana ${p.semana}</strong><span>${esc(p.tema)}</span><span class="suave">${esc(p.obra)}</span></div>
        <button class="btn cuadrado" data-a="onbAldea" data-d="1" aria-label="Aldea siguiente">›</button>
      </div>
      <button class="btn primario ancho pie" data-a="onbSig">Siguiente</button>
    </main>`;
  }
  const previas = L.aldeasPrevias(o.aldea).length;
  return `
    <main class="pantalla">
      <h2>Lo que ya recorriste</h2>
      ${previas ? `<button class="btn ancho ${o.marcarPrevias ? 'activo' : ''}" data-a="onbPrevias">
        ${o.marcarPrevias ? '✓ ' : ''}Marcar las ${previas} aldeas anteriores como recorridas antes de la app</button>
        <p class="suave">Quedan en el valle de inicio del mapa. No suman puntos: son tu punto de partida.</p>` : ''}
      <p>También se cargan tus 10 logros, tus dos cumbres (San Cristóbal y El Carbón) y cinco planes si-entonces de ejemplo, que activas cuando quieras.</p>
      <button class="btn primario ancho pie" data-a="onbFin">Listo, a caminar</button>
    </main>`;
}

function terminarOnboarding() {
  const f = hoy();
  const o = ui.onb;
  E.perfil.manoUso = o.mano;
  E.perfil.aldeaActual = o.aldea;
  if (o.marcarPrevias) for (const id of L.aldeasPrevias(o.aldea)) E.aldeas[id] = { estado: 'previa', fecha: f, posicionMetros: 0, cuaderno: null, criticos: [] };
  E.logros = D.LOGROS_INICIALES.map(l => ({ id: L.uuid(), ...l }));
  E.cumbresReales = D.CUMBRES_REALES_INICIALES.map(c => ({ id: L.uuid(), ...c }));
  E.siEntonces = D.SI_ENTONCES_PLANTILLAS.map(s => ({ id: L.uuid(), ...s, activo: false, utilidad: [] }));
  E.cursos = D.CURSOS.map(c => ({ ...c }));
  E.meta.configurado = true;
  E.meta.ultimaApertura = f;
}

// ───────────────────────── vista: reentrada ─────────────────────────
function vistaReentrada() {
  const p = L.progreso(E);
  return `
    <main class="pantalla centro">
      <h1>Volver al sendero</h1>
      <p class="grande">Tu mapa está donde lo dejaste: ${fmtNum(p.altitud)} m. Nada se movió y nada se perdió.</p>
      <div class="pila">
        <button class="btn ancho" data-a="abrirSheet" data-tipo="otroDia" data-desde="reentrada">Anotar algo de estos días</button>
        <button class="btn ancho" data-a="abrirSheet" data-tipo="reparar">Reparar algo</button>
        <button class="btn primario ancho" data-a="seguirCaminando">Seguir caminando</button>
      </div>
    </main>`;
}

// ───────────────────────── vista: Hoy ─────────────────────────
const CHIPS_SIMPLES = ['fuerza', 'caminata', 'aldea', 'curso', 'postulacion', 'conversacion', 'articulo', 'pasoO', 'pausa'];
const CHIPS_SUBFLUJO = ['peldano', 'ahorroO'];

function cursoVigente(f) { return (E.cursos || []).some(c => f >= c.inicio && f <= c.fin); }

function chip(tipo, f) {
  const def = L.ACCIONES[tipo];
  const d = diaDe(f);
  const n = d.acciones.filter(a => a.tipo === tipo).length;
  const lleno = !L.puedeAgregar(d, tipo);
  const menu = (E.semanas[L.semanaISO(f).id]?.menu || []).includes(tipo);
  const marca = n ? (def.tope > 1 ? ` ×${n}` : ' ✓') : '';
  const nombre = tipo === 'aldea' && E.perfil.aldeaActual ? `Aldea S${D.PLAN_POR_ID[E.perfil.aldeaActual]?.semana ?? ''}` : (def.corto || def.nombre);
  return `<button class="chip ${n ? 'hecho' : ''} ${menu ? 'menu' : ''}" data-a="${def.subflujo ? 'abrirSheet' : 'agregar'}" data-tipo="${tipo}" ${lleno ? 'disabled aria-disabled="true"' : ''}>
    ${esc(nombre)}${def.subflujo ? ' ›' : ''}<span class="marca">${marca}</span></button>`;
}

function tarjetaAmanezco(f) {
  const d = diaDe(f);
  const pasos = ['energia', 'mano', 'sueno'];
  if (ui.pasoAmanezco === 'todos') return tarjetaAmanezcoCompleta(d);
  const paso = ui.pasoAmanezco ?? pasos.find(p => !(p === 'energia' ? d.energia : p === 'mano' ? d.mano : d.suenoHoras) && !(d.saltados || []).includes(p)) ?? null;
  if (!paso) {
    const partes = [];
    if (d.energia) partes.push(`Energía ${d.energia}`);
    if (d.mano) partes.push(`Mano ${d.mano}`);
    if (d.suenoHoras) partes.push(`${d.suenoHoras} h`);
    return `<button class="tarjeta plegada" data-a="editarAmanezco">${partes.join(' · ') || 'Cómo amanezco'} <span class="suave">· editar</span></button>`;
  }
  const bloque = bloquesAmanezco(d)[paso];
  return `<section class="tarjeta">
    <div class="tarjeta-cab"><h3>Cómo amanezco</h3>${paso !== 'energia' ? `<button class="enlace" data-a="saltarPaso" data-k="${paso}">Saltar</button>` : ''}</div>
    ${bloque}
  </section>`;
}

function tarjetaAmanezcoCompleta(d) {
  const b = bloquesAmanezco(d);
  return `<section class="tarjeta"><div class="tarjeta-cab"><h3>Cómo amanezco</h3></div>${b.energia}${b.mano}${b.sueno}
    <button class="btn ancho" data-a="listoAmanezco">Listo</button></section>`;
}

function bloquesAmanezco(d) {
  const cuando = ui.fecha && ui.fecha !== hoy() ? 'ese día' : 'hoy';
  return {
    energia: `<p class="etiqueta">¿Energía ${cuando}?</p><div class="fila5">${[1, 2, 3, 4, 5].map(v => `<button class="btn cuadrado ${d.energia === v ? 'activo' : ''}" data-a="amanezco" data-k="energia" data-v="${v}">${v}</button>`).join('')}</div>`,
    mano: `<p class="etiqueta">Semáforo de la mano</p><div class="fila3">${[['verde', 'Verde'], ['amarillo', 'Amarillo'], ['rojo', 'Rojo']].map(([v, t]) => `<button class="btn semaforo s-${v} ${d.mano === v ? 'activo' : ''}" data-a="amanezco" data-k="mano" data-v="${v}">${t}</button>`).join('')}</div>`,
    sueno: `<p class="etiqueta">Anoche dormí</p><div class="fila4">${['<6', '6-7', '7-8', '>8'].map(v => `<button class="btn ${d.suenoHoras === v ? 'activo' : ''}" data-a="amanezco" data-k="suenoHoras" data-v="${v}">${esc(v)} h</button>`).join('')}</div>`,
  };
}

function tarjetasTemporales(f) {
  if (f !== hoy()) return '';
  const vistas = E.meta.tarjetasVistas || {};
  const out = [];
  for (const t of L.tarjetasDelDia(f)) {
    if (vistas[`${f}:${t}`]) continue;
    if (t === 'semanaNueva') {
      const ant = L.semanaAnterior(L.semanaISO(f).id);
      const cerrada = E.semanas[ant]?.cerrada;
      out.push(`<section class="tarjeta aviso"><div class="tarjeta-cab"><h3>Semana nueva</h3><button class="enlace" data-a="verTarjeta" data-t="${t}" aria-label="Cerrar">✕</button></div>
        <p>${cerrada ? 'Un tramo nuevo. ¿Eliges el menú de esta semana?' : '¿Cerramos la semana pasada? El cierre exprés toma unos 30 segundos.'}</p>
        <button class="btn ancho" data-a="irSemana" data-id="${cerrada ? L.semanaISO(f).id : ant}">${cerrada ? 'Elegir menú' : 'Cerrar la semana pasada'}</button></section>`);
    }
    if (t === 'cierreQuincenal') out.push(`<section class="tarjeta aviso"><div class="tarjeta-cab"><h3>Cierre quincenal</h3><button class="enlace" data-a="verTarjeta" data-t="${t}" aria-label="Cerrar">✕</button></div>
      <p>Hoy toca tu consolidación. El resumen de las últimas semanas está listo.</p>
      <button class="btn ancho" data-a="irPagina" data-p="respaldo">Exportar Cierre</button></section>`);
    if (t === 'trimestreNuevo') out.push(`<section class="tarjeta aviso"><div class="tarjeta-cab"><h3>Trimestre nuevo</h3><button class="enlace" data-a="verTarjeta" data-t="${t}" aria-label="Cerrar">✕</button></div>
      <p>Cambia el foco: ${esc(D.FOCO_TRIMESTRE[L.trimestre(f)].nombre)}.</p>
      <button class="btn ancho" data-a="irPagina" data-p="progreso">Ver el foco del trimestre</button></section>`);
  }
  return out.join('');
}

function vistaHoy() {
  const f = ui.fecha || hoy();
  const esHoy = f === hoy();
  const d = diaDe(f);
  const p = L.progreso(E);
  const si = E.siEntonces.filter(s => s.activo);
  const sug = L.sugerenciaEnergia(d.energia);
  const avisos = [];
  if (d.mano === 'amarillo' || d.mano === 'rojo') avisos.push('Revisa agarre y bastones según tu semáforo.');
  if (d.manana?.importante) avisos.push('Con poco sueño sube la ansiedad. ¿Cierras temprano hoy?');
  if (d.manana?.cerro) avisos.push('Mañana hay cerro: hoy una pausa elegida también cuenta.');
  const chipsSimples = CHIPS_SIMPLES.filter(t => !(t === 'aldea' && E.perfil.temporadaSinLectura) && !(t === 'curso' && !cursoVigente(f)));
  const respaldo = esHoy && L.necesitaRecordatorioRespaldo(E.meta, f);
  return `
  <main class="pantalla con-nav">
    ${!esHoy ? `<div class="banda">Anotando el ${esc(fmtDia(f))} <button class="btn chico" data-a="volverHoy">Volver a hoy</button></div>` : ''}
    <header class="cabecera">
      <p class="pasivo"><strong>Tramo ${p.tramo} · ${fmtNum(p.altitud)} m</strong> · ${esc(fmtDia(f))}</p>
      ${!E.perfil.temporadaSinLectura && E.perfil.aldeaActual ? `<p class="pasivo">Aldea en curso: ${esc(nombreAldea(E.perfil.aldeaActual))}</p>` : ''}
      ${si.map(s => `<p class="pasivo si">Si ${esc(s.si)}, entonces ${esc(s.entonces)}.</p>`).join('')}
    </header>
    ${tarjetasTemporales(f)}
    ${tarjetaAmanezco(f)}
    ${sug ? `<p class="sugerencia">«${esc(sug)}»</p>` : ''}
    ${avisos.map(a => `<p class="sugerencia">${esc(a)}</p>`).join('')}
    <section class="tarjeta">
      <h3>Hecho ${esHoy ? 'hoy' : 'ese día'}</h3>
      <div class="chips">${chipsSimples.map(t => chip(t, f)).join('')}</div>
      <div class="chips">${CHIPS_SUBFLUJO.map(t => chip(t, f)).join('')}</div>
      ${d.acciones.length ? `<button class="enlace" data-a="toggleRegistro">${ui.verRegistro ? 'Ocultar lo registrado' : `Registrado: ${d.acciones.length} · ver o quitar ▸`}</button>` : ''}
      ${d.acciones.length && ui.verRegistro ? `<ul class="registro">${d.acciones.map(a => `<li><span>${esc(descAccion(a))}</span><button class="btn chico" data-a="quitar" data-id="${a.id}" aria-label="Quitar ${esc(descAccion(a))}">✕</button></li>`).join('')}</ul>` : ''}
      <p class="etiqueta">Mañana</p>
      <div class="fila2">
        <button class="btn ${d.manana?.cerro ? 'activo' : ''}" data-a="manana" data-k="cerro">Cerro mañana</button>
        <button class="btn ${d.manana?.importante ? 'activo' : ''}" data-a="manana" data-k="importante">Algo importante</button>
      </div>
      <button class="enlace" data-a="abrirSheet" data-tipo="otroDia">Anotar otro día</button>
    </section>
    ${respaldo ? `<button class="banda-respaldo" data-a="irPagina" data-p="respaldo">Hace 14 días o más sin respaldo · Respaldar ▸</button>` : ''}
    <div class="acciones-pie">
      <button class="btn grande" data-a="irSemana" data-id="${L.semanaISO(f).id}">Cierre de la semana</button>
      <button class="btn grande" data-a="abrirSheet" data-tipo="reparar">Reparar</button>
    </div>
  </main>`;
}

function descAccion(a) {
  const def = L.ACCIONES[a.tipo];
  if (a.tipo === 'ahorroO') return `Ahorro O: ${fmtPeso(a.datos?.monto || 0)}`;
  if (a.tipo === 'peldano') {
    const esc_ = D.ESCALERAS[a.datos?.escalera];
    return `Peldaño · ${esc_?.nombre}: ${esc_?.peldanos[a.datos?.peldano] ?? ''}`;
  }
  if (a.tipo === 'aldea' && a.datos?.aldea) return `Aldea: ${nombreAldea(a.datos.aldea)}`;
  return def?.nombre || a.tipo;
}

// ───────────────────────── vista: Semana ─────────────────────────
function vistaSemana() {
  const id = ui.semanaId || L.semanaISO(hoy()).id;
  const sem = E.semanas[id] || { dims: {}, notas: {} };
  const c = L.conteoSemana(E, id);
  const sug = L.sugerenciasSemana(c);
  const esFutura = L.diasDeSemanaId(id)[0] > hoy();
  const filas = L.DIMS.map(dm => {
    const actual = sem.dims?.[dm.id];
    const ctx = L.contextoDim(dm.id, c);
    const nota = sem.notas?.[dm.id] || '';
    return `<div class="dim">
      <div class="dim-cab"><strong>${esc(dm.nombre)}</strong><span class="suave">${esc(ctx)}</span></div>
      <div class="fila3">${Object.entries(L.ESTADOS_DIM).map(([k, v]) => `<button class="btn ${actual === k ? 'activo' : ''} ${sug[dm.id] === k && actual !== k ? 'sugerida' : ''}" data-a="marcarDim" data-dim="${dm.id}" data-v="${k}" aria-pressed="${actual === k}">${v.nombre}${sug[dm.id] === k ? '<span class="sr"> (sugerido)</span>' : ''}</button>`).join('')}</div>
      ${ui.notaAbierta === dm.id || nota
        ? `<input class="campo" data-campo="nota" data-dim="${dm.id}" value="${esc(nota)}" placeholder="Nota (opcional)">`
        : `<button class="enlace" data-a="abrirNota" data-dim="${dm.id}">+ nota</button>`}
    </div>`;
  }).join('');
  const m = L.metrosSemana(sem);
  const etiquetas = [['terreno', 'Terreno'], ['investigacion', 'Investigación'], ['personas', 'Gestión de personas'], ['otra', 'Otra']];
  const etiq = k => `<div class="chips">${etiquetas.map(([v, t]) => `<button class="chip ${sem[k]?.etiqueta === v ? 'hecho' : ''}" data-a="etiquetaEnergia" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const tiposMenu = [...CHIPS_SIMPLES, ...CHIPS_SUBFLUJO];
  const activos = E.siEntonces.filter(s => s.activo);
  const opcionales = `
    <section class="tarjeta">
      <h3>Logro de la semana</h3>
      <input class="campo" data-campo="logro" value="${esc(sem.logro || '')}" placeholder="Un hecho tuyo de esta semana">
      <h3>¿Qué actividad me dio más energía?</h3>
      <input class="campo" data-campo="energiaMas" value="${esc(sem.energiaMas?.texto || '')}" placeholder="Opcional">
      ${etiq('energiaMas')}
      <h3>¿Cuál me la quitó?</h3>
      <input class="campo" data-campo="energiaMenos" value="${esc(sem.energiaMenos?.texto || '')}" placeholder="Opcional">
      ${etiq('energiaMenos')}
      <h3>Menú de esta semana <span class="suave">(3 a 5)</span></h3>
      <div class="chips">${tiposMenu.map(t => `<button class="chip ${(sem.menu || []).includes(t) ? 'hecho' : ''}" data-a="menu" data-tipo="${t}">${esc(L.ACCIONES[t].nombre)}</button>`).join('')}</div>
      <h3>Si-entonces activos</h3>
      ${activos.length ? activos.map(s => `<div class="dim"><p>Si ${esc(s.si)}, entonces ${esc(s.entonces)}.</p><p class="etiqueta">¿Te sirvió?</p>
        <div class="fila3">${[['si', 'Sí'], ['aMedias', 'A medias'], ['noLoUse', 'No lo usé']].map(([v, t]) => `<button class="btn ${s.utilidad?.find(u => u.semana === id)?.valor === v ? 'activo' : ''}" data-a="utilidadSi" data-id="${s.id}" data-v="${v}">${t}</button>`).join('')}</div></div>`).join('') : '<p class="suave">Ninguno activo.</p>'}
      <button class="btn ancho" data-a="irPagina" data-p="siEntonces">Elegir si-entonces</button>
    </section>`;
  return `
  <main class="pantalla con-nav">
    <div class="selector">
      <button class="btn cuadrado" data-a="semanaNav" data-d="-1" aria-label="Semana anterior">‹</button>
      <div class="selector-centro"><strong>${esc(etiquetaSemana(id))}</strong><span class="suave">${sem.cerrada ? 'Cerrada' : 'Abierta'} · ${m} m</span></div>
      <button class="btn cuadrado" data-a="semanaNav" data-d="1" aria-label="Semana siguiente" ${esFutura ? 'disabled' : ''}>›</button>
    </div>
    <p class="suave">Las opciones con borde son una sugerencia según lo que registraste. Nada viene marcado: tú decides.</p>
    ${filas}
    <button class="enlace" data-a="toggleOpcionales">${ui.verOpcionales ? 'Ocultar' : 'Logro, energía, menú y si-entonces ▸'}</button>
    ${ui.verOpcionales ? opcionales : ''}
    <div class="acciones-pie">
      <button class="btn" data-a="irPagina" data-p="progreso">Progreso</button>
      <button class="btn primario" data-a="cerrarSemana">${sem.cerrada ? 'Guardar cambios' : ui.verOpcionales ? 'Cerrar semana' : 'Cierre exprés listo'}</button>
    </div>
  </main>`;
}

// ───────────────────────── vista: Progreso (foco + mapa de 12 semanas) ─────────────────────────
const GLIFO = { avance: '●', algo: '◐', pausa: '☾' };
function vistaProgreso() {
  const actual = L.semanaISO(hoy()).id;
  const ids = Array.from({ length: 12 }, (_, i) => L.semanaAnterior(actual, 11 - i));
  const foco = D.FOCO_TRIMESTRE[L.trimestre(hoy())];
  const p = L.progreso(E);
  const filas = L.DIMS.map(dm => `<div class="hm-etq">${esc(dm.nombre)}</div>` + ids.map(id => {
    const e = E.semanas[id]?.dims?.[dm.id];
    return `<div class="hm-celda ${e ? 'hm-' + e : ''}" title="${esc(dm.nombre)} · ${id}: ${e ? L.ESTADOS_DIM[e].nombre : 'sin marcar'}">${e ? GLIFO[e] : ''}</div>`;
  }).join('')).join('');
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Foco del trimestre</h2>
    <section class="tarjeta">
      <p class="etiqueta">${esc(foco.nombre)}</p>
      <dl class="foco"><dt>Trabajo</dt><dd>${esc(foco.trabajo)}</dd><dt>Estudio</dt><dd>${esc(foco.estudio)}</dd><dt>Montaña, viaje y deporte</dt><dd>${esc(foco.montana)}</dd><dt>Gente</dt><dd>${esc(foco.gente)}</dd></dl>
    </section>
    <h2>Últimas 12 semanas</h2>
    <div class="heatmap" role="img" aria-label="Estado de cada dimensión en las últimas 12 semanas">
      <div></div>${ids.map(id => `<div class="hm-col">${Number(id.split('-W')[1])}</div>`).join('')}
      ${filas}
    </div>
    <p class="leyenda"><span><span class="hm-celda hm-avance">●</span> Avancé</span><span><span class="hm-celda hm-algo">◐</span> Algo</span><span><span class="hm-celda hm-pausa">☾</span> Pausa elegida</span><span><span class="hm-celda"></span> Sin marcar</span></p>
    <p class="suave">Para ver o editar el detalle de una semana, usa Cierre de la semana y las flechas ‹ ›.</p>
    <section class="tarjeta"><p><strong>${p.semanasRegistradas}</strong> ${p.semanasRegistradas === 1 ? 'semana registrada' : 'semanas registradas'} en total.</p></section>
  </main>`;
}

// ───────────────────────── vista: Mapa (resumen hasta la etapa 2) ─────────────────────────
function vistaMapa() {
  const p = L.progreso(E);
  const lin = L.linterna(E);
  return `
  <main class="pantalla con-nav">
    <section class="tarjeta hero">
      <p class="etiqueta">Altitud</p>
      <p class="numero">${fmtNum(p.altitud)} m</p>
      <p>Tramo ${p.tramo} · ${esc(p.bioma.nombre)} · faltan ${p.alCampamento} m para el campamento</p>
      ${p.proxima ? `<p class="suave">Próxima cumbre: ${esc(p.proxima.nombre)} (${fmtNum(p.proxima.altitud)} m), faltan ${fmtNum(p.proxima.altitud - p.altitud)} m</p>` : ''}
      ${p.alcanzadas.length ? `<p class="suave">Cumbres del mapa: ${p.alcanzadas.map(c => esc(c.nombre)).join(', ')}</p>` : ''}
    </section>
    <section class="tarjeta">
      <p class="etiqueta">Linterna</p>
      <p><strong>${lin.luces}</strong> ${lin.luces === 1 ? 'luz' : 'luces'} guardadas · ${lin.destellos} destellos en total</p>
      <p class="suave">El mapa con niebla llega en la etapa 2. Las luces que juntes desde hoy quedan guardadas para despejarlo.</p>
    </section>
  </main>`;
}

// ───────────────────────── vista: Atlas (índice hasta la etapa 3) ─────────────────────────
function vistaAtlas() {
  const bloques = Object.entries(D.BLOQUES).map(([bid, b]) => {
    const aldeas = D.PLANES.filter(p => p.bloque === bid).map(p => {
      const est = E.aldeas[p.id]?.estado;
      const enCurso = E.perfil.aldeaActual === p.id;
      return `<li class="${enCurso ? 'en-curso' : ''}"><span>S${p.semana} · ${esc(p.tema)}</span><span class="suave">${enCurso ? 'en curso' : est === 'previa' ? 'recorrida' : ''}</span></li>`;
    }).join('');
    return `<section class="tarjeta"><p class="etiqueta">${esc(bid.replace('-B', ' · bloque '))} · ${esc(b.nombre)}</p><p class="suave">${esc(b.pregunta)}</p><ul class="lista">${aldeas}</ul></section>`;
  }).join('');
  return `
  <main class="pantalla con-nav">
    <h2>Atlas</h2>
    <p class="suave">Las aldeas con cuaderno, hilos, constelaciones y repaso llegan en la etapa 3. Tu aldea en curso se cambia en Más › Ajustes.</p>
    ${bloques}
  </main>`;
}

// ───────────────────────── vista: Más y subpáginas ─────────────────────────
function vistaMas() {
  const items = [
    ['progreso', 'Progreso y foco del trimestre'], ['escaleras', 'Escaleras sociales'], ['logros', 'Banco de logros'],
    ['siEntonces', 'Planes si-entonces'], ['reparaciones', 'Reparaciones'], ['respaldo', 'Respaldo y Cierre'],
    ['ajustes', 'Ajustes'], ['teoria', 'Por qué funciona'],
  ];
  return `
  <main class="pantalla con-nav">
    <h2>Más</h2>
    <div class="pila">${items.map(([p, t]) => `<button class="btn ancho izq" data-a="irPagina" data-p="${p}">${t} ›</button>`).join('')}</div>
    <p class="suave">Circuito O, montaña y expediente de carrera llegan en la etapa 4.</p>
  </main>`;
}

function vistaAjustes() {
  const a = E.perfil.aldeaActual;
  const p = D.PLAN_POR_ID[a];
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Ajustes</h2>
    <section class="tarjeta">
      <h3>Mano para usar</h3>
      <div class="fila3">${[['derecha', 'Derecha'], ['izquierda', 'Izquierda'], ['indice', 'Índice']].map(([v, t]) => `<button class="btn ${E.perfil.manoUso === v ? 'activo' : ''}" data-a="ajusteMano" data-v="${v}">${t}</button>`).join('')}</div>
    </section>
    <section class="tarjeta">
      <h3>Aldea en curso</h3>
      <div class="selector">
        <button class="btn cuadrado" data-a="ajusteAldea" data-d="-1" aria-label="Aldea anterior">‹</button>
        <div class="selector-centro"><strong>Plan ${p.plan} · Semana ${p.semana}</strong><span>${esc(p.tema)}</span><span class="suave">${esc(p.obra)}</span></div>
        <button class="btn cuadrado" data-a="ajusteAldea" data-d="1" aria-label="Aldea siguiente">›</button>
      </div>
      <button class="btn ancho ${E.perfil.temporadaSinLectura ? 'activo' : ''}" data-a="ajusteSinLectura">${E.perfil.temporadaSinLectura ? '✓ ' : ''}Temporada sin lectura</button>
      <p class="suave">Oculta la aldea en Hoy mientras está activa. No borra nada.</p>
    </section>
    <section class="tarjeta">
      <h3>Dictado por voz</h3>
      <p class="suave">Para escribir hablando, usa el micrófono del teclado del teléfono. En Gboard (Android) puedes descargar el español en Ajustes › Escritura por voz › Reconocimiento de voz sin conexión, para que funcione sin internet.</p>
    </section>
    <section class="tarjeta">
      <h3>Notificación diaria</h3>
      <p class="suave">Llega en la etapa 4 (opcional, desactivada por defecto).</p>
    </section>
  </main>`;
}

function vistaRespaldo() {
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Respaldo y Cierre</h2>
    <section class="tarjeta">
      <h3>Cierre para la consolidación</h3>
      <div class="fila2">
        <button class="btn" data-a="cierre" data-n="2">Últimas 2 semanas</button>
        <button class="btn" data-a="cierre" data-n="4">Últimas 4 semanas</button>
      </div>
      ${ui.textoCierre ? `<textarea class="campo alto" readonly>${esc(ui.textoCierre)}</textarea>
        <div class="fila2"><button class="btn" data-a="copiarCierre">Copiar</button><button class="btn" data-a="descargarCierre">Descargar .txt</button></div>` : ''}
    </section>
    <section class="tarjeta">
      <h3>Respaldo completo</h3>
      <p class="suave">Último respaldo: ${E.meta.ultimoRespaldo ? esc(fmtDia(E.meta.ultimoRespaldo)) : 'nunca'}.</p>
      <button class="btn primario ancho" data-a="exportar">Descargar respaldo (.json)</button>
      <label class="btn ancho">Importar respaldo<input type="file" accept="application/json,.json" data-campo="importar" hidden></label>
      <p class="suave">Antes de importar se guarda una copia del estado actual dentro de la app, para poder revertir.</p>
      ${ui.hayInstantanea ? `<button class="btn ancho" data-a="revertir">Revertir a la copia anterior a la última importación</button>` : ''}
    </section>
  </main>`;
}

function vistaLogros() {
  const ls = [...E.logros].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Banco de logros</h2>
    <p class="suave">Hechos tuyos, no frases motivacionales.</p>
    <section class="tarjeta">
      <input class="campo" id="nuevoLogro" placeholder="Nuevo logro">
      <button class="btn primario ancho" data-a="agregarLogro">Agregar</button>
    </section>
    <ul class="lista">${ls.map(l => `<li><span>${esc(l.texto)}</span><span class="suave">${l.fecha ? esc(fmtDia(l.fecha)) : 'práctica 2026'}</span></li>`).join('')}</ul>
  </main>`;
}

function vistaSiEntonces() {
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Planes si-entonces</h2>
    <p class="suave">Hasta 2 activos a la vez. Se ven en Hoy.</p>
    ${E.siEntonces.map(s => `<div class="dim"><p>Si ${esc(s.si)}, entonces ${esc(s.entonces)}.</p>
      <div class="fila2"><button class="btn ${s.activo ? 'activo' : ''}" data-a="toggleSi" data-id="${s.id}">${s.activo ? '✓ Activo' : 'Activar'}</button>
      <button class="btn" data-a="borrarSi" data-id="${s.id}">Borrar</button></div></div>`).join('')}
    <section class="tarjeta">
      <h3>Nuevo</h3>
      <label class="etiqueta" for="nuevoSi">Si…</label><input class="campo" id="nuevoSi" placeholder="situación concreta">
      <label class="etiqueta" for="nuevoEntonces">Entonces…</label><input class="campo" id="nuevoEntonces" placeholder="acción pequeña" value="${esc(ui.prefillEntonces)}">
      <button class="btn primario ancho" data-a="agregarSi">Agregar</button>
    </section>
  </main>`;
}

function vistaReparaciones() {
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Reparaciones</h2>
    ${E.reparaciones.length ? [...E.reparaciones].reverse().map(r => `<section class="tarjeta"><p class="etiqueta">${esc(fmtDia(r.fecha))}</p>
      <p><strong>Qué pasó:</strong> ${esc(r.quePaso)}</p><p><strong>Qué reparo:</strong> ${esc(r.queReparo)}</p><p><strong>Qué hago distinto:</strong> ${esc(r.queHagoDistinto)}</p></section>`).join('') : '<p class="suave">Todavía no hay reparaciones.</p>'}
  </main>`;
}

function vistaEscaleras() {
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Escaleras sociales</h2>
    <p class="suave">Se ofrece el siguiente peldaño cuando tus 2 últimos intentos del peldaño actual tuvieron ansiedad máxima de 3 o menos. Subir siempre es tu decisión.</p>
    ${Object.entries(D.ESCALERAS).map(([k, esc_]) => {
      const actual = E.escaleras[k]?.peldano ?? 0;
      const regs = L.registrosEscalera(E, k);
      const oferta = L.ofrecerSiguientePeldano(regs, actual) && actual < esc_.peldanos.length - 1;
      return `<section class="tarjeta"><h3>${esc(esc_.nombre)}</h3>
        <ol class="peldanos">${esc_.peldanos.map((t, i) => `<li class="${i === actual ? 'en-curso' : i < actual ? 'hecho' : ''}">${esc(t)}${i === actual ? ` <span class="suave">· ${regs.filter(r => r.peldano === i).length} intentos</span>` : ''}</li>`).join('')}</ol>
        ${oferta ? `<p>Este peldaño ya pesa poco. ¿Quieres ver el siguiente?</p><button class="btn primario ancho" data-a="subirPeldano" data-k="${k}">Ver el siguiente peldaño</button>` : ''}
        ${actual > 0 ? `<button class="enlace" data-a="bajarPeldano" data-k="${k}">Volver al peldaño anterior</button>` : ''}
      </section>`;
    }).join('')}
  </main>`;
}

function vistaTeoria() {
  return `
  <main class="pantalla con-nav">
    <button class="enlace" data-a="atras">‹ Volver</button>
    <h2>Por qué funciona</h2>
    ${D.TEORIA.map(t => `<section class="tarjeta"><h3>${esc(t.titulo)}</h3><p>${esc(t.texto)}</p><p class="suave">${esc(t.ref)}</p></section>`).join('')}
  </main>`;
}

// ───────────────────────── hojas inferiores ─────────────────────────
function vistaSheet() {
  const s = ui.sheet;
  if (!s) return '';
  let cuerpo = '';
  if (s.tipo === 'peldano') {
    const esc_ = D.ESCALERAS[s.escalera];
    const actual = E.escaleras[s.escalera]?.peldano ?? 0;
    const bandas = k => `<div class="fila5">${L.BANDAS_ANSIEDAD.map(b => `<button class="btn cuadrado ${s[k] === b ? 'activo' : ''}" data-a="sheetSet" data-k="${k}" data-v="${b}">${b}</button>`).join('')}</div>`;
    cuerpo = `<h3>Peldaño social</h3>
      <div class="fila3">${Object.entries(D.ESCALERAS).map(([k, e]) => `<button class="btn ${s.escalera === k ? 'activo' : ''}" data-a="sheetSet" data-k="escalera" data-v="${k}">${esc(e.nombre.split(' ')[0])}</button>`).join('')}</div>
      <p><strong>${esc(esc_.peldanos[actual])}</strong></p>
      <p class="etiqueta">Ansiedad antes (0 a 10)</p>${bandas('antes')}
      <p class="etiqueta">Ansiedad máxima durante</p>${bandas('maxima')}
      <label class="etiqueta" for="comoMeHable">¿Cómo me hablé después? (opcional)</label>
      <textarea class="campo" id="comoMeHable"></textarea>
      <button class="btn primario ancho" data-a="guardarPeldano" ${s.antes && s.maxima ? '' : 'disabled'}>Guardar</button>`;
  } else if (s.tipo === 'ahorroO') {
    cuerpo = `<h3>Ahorro para el Circuito O</h3>
      <div class="fila2"><button class="btn" data-a="guardarAhorro" data-v="10000">+$10.000</button><button class="btn" data-a="guardarAhorro" data-v="30000">+$30.000</button></div>
      <label class="etiqueta" for="montoOtro">Otro monto</label><input class="campo" id="montoOtro" type="number" inputmode="numeric" min="1">
      <button class="btn primario ancho" data-a="guardarAhorro" data-v="otro">Guardar otro monto</button>`;
  } else if (s.tipo === 'reparar') {
    cuerpo = s.listo ? `<h3>Listo. Esto ya está reparado.</h3>
      ${s.distinto ? `<button class="btn ancho" data-a="reparoASi">Convertir «qué hago distinto» en un si-entonces</button>` : ''}
      <button class="btn primario ancho" data-a="cerrarSheet">Cerrar</button>` : `<h3>Reparar</h3>
      <label class="etiqueta" for="r1">Qué pasó</label><textarea class="campo" id="r1"></textarea>
      <label class="etiqueta" for="r2">Qué reparo</label><textarea class="campo" id="r2"></textarea>
      <label class="etiqueta" for="r3">Qué hago distinto</label><textarea class="campo" id="r3"></textarea>
      <button class="btn primario ancho" data-a="guardarReparo">Listo</button>`;
  } else if (s.tipo === 'otroDia') {
    const base = hoy();
    const desde = s.desde === 'reentrada' && E.meta.ultimaAperturaPrevia ? Math.min(14, L.diasEntre(E.meta.ultimaAperturaPrevia, base)) : 7;
    const dias = Array.from({ length: Math.max(1, desde) }, (_, i) => L.sumarDias(base, -(i + 1)));
    cuerpo = `<h3>¿Qué día quieres anotar?</h3><div class="pila">${dias.map(f => `<button class="btn ancho" data-a="irDia" data-f="${f}">${esc(fmtDia(f))}${E.dias[f]?.acciones?.length ? ' · ✓' : ''}</button>`).join('')}</div>`;
  } else if (s.tipo === 'ofertaPeldano') {
    cuerpo = `<h3>Este peldaño ya pesa poco</h3><p>Tus 2 últimos intentos tuvieron ansiedad máxima de 3 o menos. ¿Quieres ver el siguiente?</p>
      <div class="fila2"><button class="btn" data-a="cerrarSheet">Todavía no</button><button class="btn primario" data-a="subirPeldano" data-k="${s.escalera}">Ver el siguiente</button></div>`;
  } else if (s.tipo === 'confirmarImport') {
    cuerpo = `<h3>¿Reemplazar todo con el respaldo?</h3><p>Respaldo del ${esc(s.resumen)}. Antes se guarda una copia del estado actual para poder revertir.</p>
      <div class="fila2"><button class="btn" data-a="cerrarSheet">Cancelar</button><button class="btn primario" data-a="confirmarImport">Reemplazar</button></div>`;
  }
  return `<div class="velo" data-a="cerrarSheet"></div><section class="sheet" role="dialog" aria-modal="true">
    <button class="enlace cerrar" data-a="cerrarSheet" aria-label="Cerrar">✕</button>${cuerpo}</section>`;
}

// ───────────────────────── render ─────────────────────────
function nav() {
  const t = [['hoy', 'Hoy'], ['mapa', 'Mapa'], ['atlas', 'Atlas'], ['mas', 'Más']];
  return `<nav class="nav">${t.map(([k, n]) => `<button class="${ui.tab === k ? 'activo' : ''}" data-a="tab" data-t="${k}">${n}</button>`).join('')}</nav>`;
}

function render() {
  if (!E) return;
  const hoyF = hoy();
  const mano = diaDe(hoyF).mano;
  document.body.classList.toggle('suave', mano === 'amarillo' || mano === 'rojo');
  document.body.classList.toggle('zurdo', E.perfil.manoUso === 'izquierda');
  let html;
  if (!E.meta.configurado) html = vistaOnboarding();
  else if (ui.reentrada) html = vistaReentrada() + vistaSheet();
  else {
    const paginas = { progreso: vistaProgreso, ajustes: vistaAjustes, respaldo: vistaRespaldo, logros: vistaLogros, siEntonces: vistaSiEntonces, reparaciones: vistaReparaciones, escaleras: vistaEscaleras, teoria: vistaTeoria, semana: vistaSemana };
    const tabs = { hoy: vistaHoy, mapa: vistaMapa, atlas: vistaAtlas, mas: vistaMas };
    html = (ui.pagina ? paginas[ui.pagina]() : tabs[ui.tab]()) + nav() + vistaSheet();
  }
  const y = window.scrollY;
  raiz.innerHTML = html;
  window.scrollTo(0, y);
}

// ───────────────────────── acciones ─────────────────────────
const A = {
  onbSig: () => { ui.onb.paso++; render(); },
  onbMano: d => { ui.onb.mano = d.v; render(); },
  onbAldea: d => {
    const n = Number(d.d) > 0 ? L.siguienteAldea(ui.onb.aldea) : L.anteriorAldea(ui.onb.aldea);
    if (n) ui.onb.aldea = n; render();
  },
  onbPrevias: () => { ui.onb.marcarPrevias = !ui.onb.marcarPrevias; render(); },
  onbFin: () => cambiar(terminarOnboarding),
  seguirCaminando: () => { ui.reentrada = false; ui.sheet = null; render(); },

  tab: d => { ui.tab = d.t; ui.pagina = null; ui.fecha = null; window.scrollTo(0, 0); render(); },
  irPagina: async d => {
    ui.pagina = d.p; ui.sheet = null; ui.reentrada = false;
    if (d.p === 'respaldo') ui.hayInstantanea = !!(await DB.leerInstantanea().catch(() => null));
    window.scrollTo(0, 0); render();
  },
  atras: () => { ui.pagina = null; window.scrollTo(0, 0); render(); },
  irSemana: d => { ui.pagina = 'semana'; ui.semanaId = d.id; ui.verOpcionales = false; ui.notaAbierta = null; window.scrollTo(0, 0); render(); },
  semanaNav: d => {
    const id = ui.semanaId || L.semanaISO(hoy()).id;
    ui.semanaId = Number(d.d) > 0 ? L.semanaSiguiente(id) : L.semanaAnterior(id);
    ui.notaAbierta = null; render();
  },
  volverHoy: () => { ui.fecha = null; ui.pasoAmanezco = null; render(); },
  irDia: d => { ui.fecha = d.f; ui.sheet = null; ui.reentrada = false; ui.pagina = null; ui.tab = 'hoy'; ui.pasoAmanezco = null; window.scrollTo(0, 0); render(); },

  amanezco: d => cambiar(() => {
    const dia = diaMut(ui.fecha || hoy());
    dia[d.k] = d.k === 'energia' ? Number(d.v) : d.v;
    if (ui.pasoAmanezco !== 'todos') ui.pasoAmanezco = null;
  }),
  listoAmanezco: () => { ui.pasoAmanezco = null; render(); },
  saltarPaso: d => cambiar(() => { const dia = diaMut(ui.fecha || hoy()); dia.saltados = [...new Set([...(dia.saltados || []), d.k])]; ui.pasoAmanezco = null; }),
  toggleRegistro: () => { ui.verRegistro = !ui.verRegistro; render(); },
  editarAmanezco: () => { ui.pasoAmanezco = 'todos'; render(); },
  manana: d => cambiar(() => { const dia = diaMut(ui.fecha || hoy()); dia.manana = { ...(dia.manana || {}), [d.k]: !dia.manana?.[d.k] }; }),

  agregar: d => {
    const f = ui.fecha || hoy();
    if (!L.puedeAgregar(diaDe(f), d.tipo)) return;
    cambiar(() => {
      const a = { id: L.uuid(), tipo: d.tipo };
      if (d.tipo === 'aldea' && E.perfil.aldeaActual) a.datos = { aldea: E.perfil.aldeaActual };
      diaMut(f).acciones.push(a);
    });
  },
  quitar: d => cambiar(() => { const dia = diaMut(ui.fecha || hoy()); dia.acciones = dia.acciones.filter(a => a.id !== d.id); }),

  abrirSheet: d => {
    if (d.tipo === 'peldano' || d.tipo === 'ahorroO') { if (!L.puedeAgregar(diaDe(ui.fecha || hoy()), d.tipo)) return; }
    const ultimaEscalera = ui.ultimaEscalera || 'club';
    ui.sheet = { tipo: d.tipo, desde: d.desde, escalera: ultimaEscalera };
    render();
  },
  cerrarSheet: () => { ui.sheet = null; render(); },
  sheetSet: d => { ui.sheet[d.k] = d.v; render(); },
  guardarPeldano: () => {
    const s = ui.sheet;
    const peldano = E.escaleras[s.escalera]?.peldano ?? 0;
    const como = document.getElementById('comoMeHable')?.value.trim() || '';
    cambiar(() => {
      diaMut(ui.fecha || hoy()).acciones.push({ id: L.uuid(), tipo: 'peldano', datos: { escalera: s.escalera, peldano, ansiedadAntes: s.antes, ansiedadMaxima: s.maxima, comoMeHable: como } });
      ui.ultimaEscalera = s.escalera;
      const regs = L.registrosEscalera(E, s.escalera);
      const max = D.ESCALERAS[s.escalera].peldanos.length - 1;
      ui.sheet = L.ofrecerSiguientePeldano(regs, peldano) && peldano < max ? { tipo: 'ofertaPeldano', escalera: s.escalera } : null;
      if (!ui.sheet) setTimeout(() => toast('Peldaño registrado.'));
    });
  },
  subirPeldano: d => cambiar(() => {
    const max = D.ESCALERAS[d.k].peldanos.length - 1;
    E.escaleras[d.k].peldano = Math.min(max, (E.escaleras[d.k].peldano ?? 0) + 1);
    ui.sheet = null;
  }),
  bajarPeldano: d => cambiar(() => { E.escaleras[d.k].peldano = Math.max(0, (E.escaleras[d.k].peldano ?? 0) - 1); }),
  guardarAhorro: d => {
    const monto = d.v === 'otro' ? Math.round(Number(document.getElementById('montoOtro')?.value)) : Number(d.v);
    if (!monto || monto <= 0) { toast('Escribe un monto mayor que cero.'); return; }
    cambiar(() => { diaMut(ui.fecha || hoy()).acciones.push({ id: L.uuid(), tipo: 'ahorroO', datos: { monto } }); ui.sheet = null; });
  },
  guardarReparo: () => {
    const v = id => document.getElementById(id)?.value.trim() || '';
    const r = { id: L.uuid(), fecha: hoy(), quePaso: v('r1'), queReparo: v('r2'), queHagoDistinto: v('r3') };
    if (!r.quePaso && !r.queReparo && !r.queHagoDistinto) { ui.sheet = null; render(); return; }
    cambiar(() => { E.reparaciones.push(r); ui.sheet = { tipo: 'reparar', listo: true, distinto: r.queHagoDistinto }; });
  },
  reparoASi: () => { ui.prefillEntonces = ui.sheet.distinto; ui.sheet = null; ui.reentrada = false; ui.pagina = 'siEntonces'; render(); },

  verTarjeta: d => cambiar(() => { E.meta.tarjetasVistas = { ...(E.meta.tarjetasVistas || {}), [`${hoy()}:${d.t}`]: true }; }),

  marcarDim: d => cambiar(() => {
    const sem = semMut(ui.semanaId || L.semanaISO(hoy()).id);
    sem.dims[d.dim] = sem.dims[d.dim] === d.v ? undefined : d.v;
    if (!sem.dims[d.dim]) delete sem.dims[d.dim];
  }),
  abrirNota: d => { ui.notaAbierta = d.dim; render(); document.querySelector(`[data-campo="nota"][data-dim="${d.dim}"]`)?.focus(); },
  toggleOpcionales: () => { ui.verOpcionales = !ui.verOpcionales; render(); },
  etiquetaEnergia: d => cambiar(() => { const sem = semMut(ui.semanaId || L.semanaISO(hoy()).id); sem[d.k] = { ...(sem[d.k] || { texto: '' }), etiqueta: sem[d.k]?.etiqueta === d.v ? null : d.v }; }),
  menu: d => {
    const sem = semMut(ui.semanaId || L.semanaISO(hoy()).id);
    const m = new Set(sem.menu || []);
    if (m.has(d.tipo)) m.delete(d.tipo); else if (m.size >= 5) { toast('El menú tiene un máximo de 5 ítems.'); return; } else m.add(d.tipo);
    cambiar(() => { sem.menu = [...m]; });
  },
  utilidadSi: d => cambiar(() => {
    const id = ui.semanaId || L.semanaISO(hoy()).id;
    const s = E.siEntonces.find(x => x.id === d.id);
    s.utilidad = [...(s.utilidad || []).filter(u => u.semana !== id), { semana: id, valor: d.v }];
  }),
  cerrarSemana: () => {
    const id = ui.semanaId || L.semanaISO(hoy()).id;
    const sem = semMut(id);
    const eraCerrada = sem.cerrada;
    cambiar(() => { sem.cerrada = true; sem.modo = ui.verOpcionales ? 'completo' : (sem.modo || 'expres'); ui.pagina = null; ui.tab = 'hoy'; });
    toast(eraCerrada ? 'Cambios guardados.' : `Semana cerrada: +${L.metrosSemana(sem)} m.`);
  },

  ajusteMano: d => cambiar(() => { E.perfil.manoUso = d.v; }),
  ajusteAldea: d => cambiar(() => { const n = Number(d.d) > 0 ? L.siguienteAldea(E.perfil.aldeaActual) : L.anteriorAldea(E.perfil.aldeaActual); if (n) E.perfil.aldeaActual = n; }),
  ajusteSinLectura: () => cambiar(() => { E.perfil.temporadaSinLectura = !E.perfil.temporadaSinLectura; }),

  agregarLogro: () => {
    const t = document.getElementById('nuevoLogro')?.value.trim();
    if (!t) return;
    cambiar(() => { E.logros.push({ id: L.uuid(), fecha: hoy(), texto: t, dim: null }); });
  },
  toggleSi: d => {
    const s = E.siEntonces.find(x => x.id === d.id);
    if (!s.activo && E.siEntonces.filter(x => x.activo).length >= 2) { toast('Máximo 2 activos. Desactiva uno primero.'); return; }
    cambiar(() => { s.activo = !s.activo; });
  },
  borrarSi: d => cambiar(() => { E.siEntonces = E.siEntonces.filter(x => x.id !== d.id); }),
  agregarSi: () => {
    const si = document.getElementById('nuevoSi')?.value.trim().replace(/^si\s+/i, '');
    const entonces = document.getElementById('nuevoEntonces')?.value.trim().replace(/^entonces\s+/i, '');
    if (!si || !entonces) { toast('Completa el «si» y el «entonces».'); return; }
    ui.prefillEntonces = '';
    cambiar(() => { E.siEntonces.push({ id: L.uuid(), si, entonces, dim: null, activo: false, utilidad: [] }); });
  },

  cierre: d => { ui.textoCierre = L.textoCierre(E, hoy(), Number(d.n)); render(); },
  copiarCierre: async () => {
    try { await navigator.clipboard.writeText(ui.textoCierre); toast('Cierre copiado.'); } catch { toast('No se pudo copiar; usa Descargar.'); }
  },
  descargarCierre: () => descargar(`cierre-${hoy()}.txt`, ui.textoCierre, 'text/plain;charset=utf-8'),
  exportar: () => {
    E.meta.exportadoEn = new Date().toISOString();
    E.meta.ultimoRespaldo = hoy();
    descargar(`travesia-respaldo-${hoy()}.json`, JSON.stringify(E, null, 2), 'application/json');
    cambiar(() => {});
    toast('Respaldo descargado.');
  },
  confirmarImport: async () => {
    try {
      await DB.guardarInstantanea(E);
      E = ui.importPendiente;
      ui.importPendiente = null; ui.sheet = null; ui.pagina = null; ui.tab = 'hoy';
      await guardar(); render(); toast('Respaldo importado.');
    } catch (err) { toast('No se pudo importar: ' + err.message); }
  },
  revertir: async () => {
    const inst = await DB.leerInstantanea();
    if (!inst) return;
    E = inst.estado; await guardar(); ui.pagina = null; ui.tab = 'hoy'; render(); toast('Estado anterior restaurado.');
  },
};

raiz.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  if (el.classList.contains('velo') && e.target !== el) return;
  A[el.dataset.a]?.(el.dataset, el);
});

// Campos de texto: se guardan al cambiar, sin redibujar mientras se escribe.
raiz.addEventListener('change', async e => {
  const el = e.target;
  const campo = el.dataset?.campo;
  if (!campo) return;
  if (campo === 'importar') {
    const archivo = el.files?.[0];
    if (!archivo) return;
    try {
      const obj = JSON.parse(await archivo.text());
      const error = L.validarRespaldo(obj);
      if (error) { toast(error); return; }
      ui.importPendiente = obj;
      ui.sheet = { tipo: 'confirmarImport', resumen: obj.meta.exportadoEn ? fmtDia(obj.meta.exportadoEn.slice(0, 10)) : 'fecha desconocida' };
      render();
    } catch { toast('El archivo no se pudo leer como respaldo.'); }
    return;
  }
  const sem = semMut(ui.semanaId || L.semanaISO(hoy()).id);
  if (campo === 'nota') { if (el.value.trim()) sem.notas[el.dataset.dim] = el.value.trim(); else delete sem.notas[el.dataset.dim]; }
  if (campo === 'logro') sem.logro = el.value.trim();
  if (campo === 'energiaMas' || campo === 'energiaMenos') sem[campo] = { ...(sem[campo] || {}), texto: el.value.trim() };
  await guardar();
});

// Aviso amable de sesión corta (solo en Hoy y Mapa, una vez por sesión).
setInterval(() => {
  if (ui.avisoSesion || !E?.meta.configurado || ui.pagina || ui.sheet || !['hoy', 'mapa'].includes(ui.tab)) return;
  if (Date.now() - ui.sesionInicio > 3 * 60 * 1000) { ui.avisoSesion = true; toast('Ya está todo lo de hoy. El mapa te espera mañana.'); }
}, 15000);

// ───────────────────────── arranque ─────────────────────────
async function iniciar() {
  try { E = await DB.leerEstado(); } catch (err) { raiz.innerHTML = `<main class="pantalla"><p>No se pudo abrir el almacenamiento del navegador: ${esc(err.message)}</p></main>`; return; }
  const f = hoy();
  if (!E) { E = L.estadoVacio(f); ui.onb.aldea = L.aldeaPorCalendario(f) || 'P1-S01'; }
  else if (E.meta.configurado) {
    ui.reentrada = L.necesitaReentrada(E.meta.ultimaApertura, f);
    E.meta.ultimaAperturaPrevia = E.meta.ultimaApertura;
    E.meta.ultimaApertura = f;
    await guardar();
  }
  render();
  DB.pedirPersistencia();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Si la app queda abierta después de medianoche, Hoy pasa al día nuevo al volver.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && E) render(); });

iniciar();
