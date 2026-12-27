// app.js — interfaz: Sendero (mapa), Semana, Atlas y Mochila.
import * as L from './logic.js';
import * as D from './datos.js';
import * as DB from './db.js';
import * as X from './expedicion.js';
import * as C from './contenido.js';
import * as RT from './retos.js';
import * as M from './montana.js';
import * as K from './cartas.js';
import * as RP from './repaso.js';

const PLAN_EXTRA = Object.fromEntries(C.PLANES_EXTRA.map(p => [p.id, p]));
const planDe = id => D.PLAN_POR_ID[id] || PLAN_EXTRA[id];
const BLOQUES_TODOS = { ...D.BLOQUES, ...C.BLOQUES_EXTRA };
const PLANES_TODOS = [...D.PLANES, ...C.PLANES_EXTRA];

const raiz = document.getElementById('app');
let E = null; // estado persistido
const ui = {
  tab: 'sendero', pagina: null, segSemana: 'semana', semanaId: null, fecha: null, sheet: null,
  onb: { paso: 0, mano: 'derecha', aldea: null, marcarPrevias: true },
  pasoAmanezco: null, verOpcionales: false, notaAbierta: null, reentrada: false,
  sesionInicio: Date.now(), avisoSesion: false, prefillEntonces: '', nuevosHex: [], centrar: true,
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
const nombreAldea = id => { const p = planDe(id); return p ? `S${p.semana} · ${p.obra}` : '—'; };
const semanaActualId = () => ui.semanaId || L.semanaISO(hoy()).id;
const fechaRegistro = () => ui.fecha || hoy();
const reducirMovimiento = () => !!E?.perfil?.reducirEfectos || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

async function guardar() {
  try { await DB.guardarEstado(E); } catch (err) { toast('No se pudo guardar: ' + err.message); }
}
async function cambiar(fn) { fn(); await guardar(); render(); }

// El aviso vive fuera de #app: mostrarlo nunca redibuja la pantalla ni borra lo que se está escribiendo.
function toast(t, deshacer) {
  const el = document.getElementById('toast');
  el.innerHTML = `<span>${esc(t)}</span>${deshacer ? '<button class="toast-btn" type="button">Deshacer</button>' : ''}`;
  el.hidden = false;
  if (deshacer) el.querySelector('button').onclick = () => { el.hidden = true; deshacer(); };
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, deshacer ? 4500 : 3200);
}

function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const botonAyuda = clave => `<button class="btn-icono ayuda-btn" data-a="abrirSheet" data-tipo="ayuda" data-clave="${clave}" aria-label="Ayuda">❔</button>`;

function tarjetaEstaSemana(enHoja = false, soloEstudio = false) {
  const p = D.PLAN_POR_ID[E.perfil.aldeaActual];
  const f = hoy();
  const foco = D.FOCO_TRIMESTRE[L.trimestre(f)];
  const curso = (E.cursos || []).find(c => f >= c.inicio && f <= c.fin);
  const proximoCurso = (E.cursos || []).filter(c => c.inicio > f).sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  const escUso = ui.ultimaEscalera || 'club';
  const sociales = soloEstudio ? '' : Object.entries(D.ESCALERAS).filter(([k]) => k === escUso).map(([k, e]) => `<li><span class="ayuda-ic">🙋</span><div><strong>${esc(e.nombre)}</strong><p>${esc(e.peldanos[E.escaleras[k]?.peldano ?? 0])}</p></div></li>`).join('');
  return `<section class="${enHoja ? '' : 'tarjeta esta-semana'}">
    ${enHoja ? '' : '<h3>📌 Esta semana</h3>'}
    <ul class="ayuda">
      ${p && !E.perfil.temporadaSinLectura ? `<li><span class="ayuda-ic">📖</span><div><strong>Leer · semana ${p.semana}: ${esc(p.tema)}</strong><p>${esc(p.texto)}</p><p>🎬 ${esc(p.obra)}</p><p class="pregunta">${esc(p.preguntaBloque)}</p></div></li>` : ''}
      ${sociales}
      ${filaCurso(curso, proximoCurso)}
      ${filaLibre(3, '🏔️', 'Torres del Paine')}${filaIngles()}
      ${soloEstudio ? '' : filaLinkedin()}
      ${soloEstudio ? '' : `<li><span class="ayuda-ic">📌</span><div><strong>Para hoy (${D.NOMBRE_DIA[diaSemana(hoy())]})</strong><p>${esc(semanaTipo()[diaSemana(hoy())]?.ancla || '')} · y Duolingo</p></div></li>`}${soloEstudio ? '' : filaAyer()}${soloEstudio ? '' : E.siEntonces.filter(s => s.activo).map(s => `<li><span class="ayuda-ic">🔁</span><div><strong>Si ${esc(s.si)}</strong><p>entonces ${esc(s.entonces)}</p></div></li>`).join('')}
      ${soloEstudio ? '' : `<li><span class="ayuda-ic">🧭</span><div><strong>Foco · ${esc(foco.nombre.toLowerCase())}</strong><p>💼 ${esc(foco.trabajo)}</p><p>⛰️ ${esc(foco.montana)}</p><p>🤝 ${esc(foco.gente)}</p></div></li>`}
    </ul></section>`;
}

function filaLibre(plan, ic, nombre) {
  const p = C.PLANES_EXTRA.find(x => x.plan === plan && !E.aldeas[x.id]);
  return p ? `<li><span class="ayuda-ic">${ic}</span><div><strong>${esc(nombre)} · semana ${p.semana}: ${esc(p.tema)}</strong><p>${esc(p.obra)}</p><button class="btn chico-btn" data-a="verAldea" data-id="${p.id}">Ver</button></div></li>` : '';
}
function filaAyer() {
  const m = diaDe(L.sumarDias(hoy(), -1)).manana || {};
  const t = [m.importante ? '⭐ Hoy es un día importante: lo marcaste ayer. Que lo demás espere.' : '', m.cerro ? '⛰️ Hoy hay cerro: prepara la salida en ⛰️ Cerro › Voy a salir.' : ''].filter(Boolean);
  return t.map(s => `<li><span class="ayuda-ic">${s.slice(0, 2)}</span><div><p>${esc(s.slice(2).trim())}</p></div></li>`).join('');
}
const nivelIngles = () => { const h = E.ingles?.historial || []; return h.length ? h[h.length - 1].nivel : (E.ingles?.inicial ?? 104.5); };
const fmtNivel = n => n.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function ritmoIngles() {
  const h = [{ fecha: E.ingles.fechaInicial, nivel: E.ingles.inicial }, ...E.ingles.historial];
  const dias = h.length >= 2 ? L.diasEntre(h[0].fecha, h[h.length - 1].fecha) : 0;
  if (dias < 14) return ' · a tu ritmo habitual (+0,1 cada 2 días) llegarías a ' + fmtNivel(nivelIngles() + 1.5) + ' en un mes.';
  const porDia = (h[h.length - 1].nivel - h[0].nivel) / dias;
  return porDia > 0 ? ` · a tu ritmo llegarías a ${fmtNivel(nivelIngles() + porDia * 30)} en un mes.` : '';
}
function filaIngles() {
  return `<li><span class="ayuda-ic">🦉</span><div><strong>Inglés · Duolingo nivel ${fmtNivel(nivelIngles())}</strong><p>${ritmoIngles().replace(/^ · /, '')}</p></div></li>`;
}
function proximoModulo(curso) { return (curso?.modulos || []).find(m => !m.hecho); }
function filaCurso(curso, proximo) {
  if (curso) {
    const m = proximoModulo(curso);
    return `<li><span class="ayuda-ic">🎓</span><div><strong>${esc(curso.titulo)}</strong>${m ? `<p>Próximo: ${esc(m.titulo)}</p><button class="btn chico-btn" data-a="marcarModulo" data-c="${curso.id}" data-m="${m.id}">✓ Terminé este módulo</button>` : `<p>${curso.modulos?.length ? 'Todos los módulos listos 🎉' : 'Define los módulos en Mochila › Cursos'}</p>`}</div></li>`;
  }
  return proximo ? `<li><span class="ayuda-ic">🎓</span><div><strong>Cursos</strong><p>Empieza el ${esc(fmtDia(proximo.inicio))}: ${esc(proximo.titulo)}</p></div></li>` : '';
}
function filaLinkedin() {
  const p = (E.linkedin?.pasos || []).find(x => !x.hecho);
  return p ? `<li><span class="ayuda-ic">💼</span><div><strong>LinkedIn · próximo paso</strong><p>${esc(p.texto)}</p></div></li>` : '';
}

const cabeceraPagina = titulo => `<header class="barra-pagina"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h2>${esc(titulo)}</h2></header>`;

// ───────────────────────── expedición (control) ─────────────────────────
// Versión simplificada (§25): tu energía son pasos; caminas cuando quieras y quedas donde te detienes.
const esperar = ms => new Promise(r => setTimeout(r, reducirMovimiento() ? 0 : ms));

function expedicionVacia() {
  return {
    tramo: 1, tablero: null, pos: X.k(...X.INICIO), refugiosActivos: [], vistas: [], conocidas: [], gastado: 0,
    miradoresUsados: [], tramosHechos: [], inicioTramoFecha: hoy(), fragmentosRecogidos: [], primerPasoFecha: null,
    fuerzas: 10, agua: 0, comida: 0, pasosJornada: 0, ultimoRefugio: X.k(...X.INICIO), bitacora: [], insignias: [],
    descansoHasta: null, ultimaActividad: null, vivacArmado: null, dia: null,
  };
}
const criterio = () => (E.perfil.modoExpedicion || 'criterio') === 'criterio';
const suave = () => E.perfil.consecuencias === 'suaves';
const dano = n => (suave() ? Math.ceil(n / 2) : n);
const nivelOficio = () => X.nivelOficio(X.puntosOficio(E), X.salidasReales(E));
const eqPaso = () => (criterio() ? { ...equipoActivo(), carpa: true } : equipoActivo());
const enRefugio = pos => refugiosDelTramo().has(pos) || pos === X.k(...X.INICIO);
const INSIGNIAS = {
  buenVivac: { icono: '🏕️', nombre: 'Buen vivac', texto: 'Tu primer vivac de buena calidad.' },
  cumbreLimpia: { icono: '🗻', nombre: 'Cumbre limpia', texto: 'Llegaste a una meta con fuerzas y provisiones de sobra.' },
  leisteCielo: { icono: '⛈️', nombre: 'Leíste el cielo', texto: 'Con tormenta avanzaste sin pisar terreno expuesto.' },
  supisteVolver: { icono: '↩️', nombre: 'Supiste volver', texto: 'Volviste a un refugio con pocas fuerzas. Volver también es de montañista.' },
  corajeCalibrado: { icono: '🦁', nombre: 'Coraje calibrado', texto: 'Hiciste algo que sentías muy difícil y resultó más llevadero.' },
};
function darInsignia(id) {
  const x = exp();
  if (x.insignias.includes(id)) return;
  x.insignias.push(id);
  setTimeout(() => toast(`${INSIGNIAS[id].icono} Insignia: ${INSIGNIAS[id].nombre}`), 3400);
}
const exp = () => (E.expedicion ||= expedicionVacia());

function asegurarTablero() {
  const x = exp();
  if (x.tablero && !x.tablero.celdas[X.k(...X.META)]) {
    Object.assign(x, { tablero: null, pos: X.k(...X.INICIO), refugiosActivos: [], vistas: [], conocidas: [], ultimoRefugio: X.k(...X.INICIO), vivacArmado: null });
    x.energiaRegalo = (x.energiaRegalo || 0) + 10;
    setTimeout(() => toast('🗺️ Los tramos ahora son más largos: tu tramo actual se redibujó desde el inicio y te devolvimos 10 ⚡.'), 600);
  }
  if (!x.tablero) x.tablero = X.generarTramo(x.tramo, L.progreso(E).bioma.id);
  x.refugiosTotales = x.tablero.refugios.length;
  if (!x.vistas.length) revelar(x.pos);
  return x.tablero;
}

const energiaDisp = () => X.energiaDisponible(L.destellosTotales(E) + L.energiaCierres(E) + (exp().energiaRegalo || 0), exp().gastado);
const pesoMochila = () => (exp().agua || 0) + (exp().comida || 0);
const equipoPropio = () => Object.entries(X.progresoEquipo(E)).filter(([, v]) => v.tiene).map(([id]) => id);
const equipoActivo = () => Object.fromEntries(equipoPropio().map(id => [id, true]));
const climaHoy = () => X.clima(exp().tramo, hoy());
const primerPasoHoy = () => exp().primerPasoFecha !== hoy();

function manoCartas() {
  const pendR = (exp().recuerdosPendientes || []).filter(t => !E.mapa.campamentos.some(c => c.tramo === t));
  const recuerdo = pendR.length ? `<button class="btn ancho" data-a="abrirCampamento" data-t="${pendR[0]}">⛺ Elige tu recuerdo del campamento ${pendR[0]}</button>` : '';
  return recuerdo + manoCartasSolo();
}
function manoCartasSolo() {
  const cs = K.enMano(exp().cartas || []);
  if (!cs.length && !K.archivadas(exp().cartas || []).length) return '';
  return `<div class="mano-cartas" aria-label="Tus cartas">${cs.map(c => { const b = K.BENEFICIOS[c.beneficio]; return `<button class="carta-mini d-${c.dim} ${c.estado}" data-a="abrirSheet" data-tipo="carta" data-clave="${c.id}"><span class="cm-ic">${D.ICONO_DIM[c.dim] || '✨'}</span><span class="cm-txt">${c.estado === 'lista' ? `Usar ${b.icono}` : 'Misión'}</span></button>`; }).join('')}<span class="mano-ayuda">${cs.some(c => c.estado === 'lista') ? 'Tienes cartas listas: tócalas para usarlas.' : 'Cartas: se cumplen con lo que haces en la vida real.'}${K.archivadas(exp().cartas || []).length ? ` <button class="enlace" data-a="irMochila" data-p="recuerdos">Archivo (${K.archivadas(exp().cartas).length})</button>` : ''}</span></div>`;
}

function refugiosDelTramo() {
  const t = exp().tablero;
  return new Set([X.k(...X.INICIO), ...t.refugios.map(p => X.k(...p)), X.k(...X.META)]);
}

function revelar(key) {
  const x = exp();
  const radio = X.radioVision(equipoActivo(), climaHoy());
  x.vistas = [...new Set([...x.vistas, ...X.enRadio(X.dek(key), radio)])];
}

function faltaMeta() {
  const x = exp();
  const estrecho = !!equipoActivo().brujula || nivelOficio() >= 2;
  return X.rangoFalta(asegurarTablero(), X.dek(x.pos), X.META, eqPaso(), x.vistas, x.conocidas, climaHoy(), { estrecho });
}

function planificar(dest) {
  const x = exp();
  const t = x.tablero;
  const ruta = ui.ruta || [];
  const idx = ruta.indexOf(dest);
  if (idx >= 0) { ui.ruta = ruta.slice(0, idx + 1); return; }
  if (dest === x.pos) { ui.ruta = []; return; }
  const vistas = new Set(x.vistas);
  const eq = eqPaso();
  const cl = climaHoy();
  const desde = ruta.length ? ruta[ruta.length - 1] : x.pos;
  const opts = { conocidas: new Set(x.conocidas), clima: cl, permitida: n => vistas.has(n) };
  let camino = [];
  if (vistas.has(dest)) camino = X.ruta(t, X.dek(desde), X.dek(dest), eq, opts).camino;
  else {
    let mejor = null;
    for (const v of X.vecinos(...X.dek(dest)).map(p => X.k(...p)).filter(n => vistas.has(n))) {
      const r = v === desde ? { costo: 0, camino: [desde] } : X.ruta(t, X.dek(desde), X.dek(v), eq, opts);
      if (isFinite(r.costo) && (!mejor || r.costo < mejor.costo)) mejor = r;
    }
    if (mejor) camino = [...mejor.camino, dest];
  }
  if (camino.length < 2) { toast('No hay un camino conocido hasta ahí. Acércate primero para ver el terreno.'); return; }
  ui.ruta = [...ruta, ...camino.slice(1)];
}

function costoRuta() {
  const x = exp();
  const eq = eqPaso();
  const cl = climaHoy();
  const conocidas = new Set(x.conocidas);
  const crit = criterio();
  let total = 0; let incierto = false; let primero = primerPasoHoy(); let riesgos = 0; let pMax = 0;
  for (const key of ui.ruta || []) {
    if (!x.vistas.includes(key)) { incierto = true; primero = false; continue; }
    const terr = x.tablero.celdas[key];
    let c = X.costo(terr, eq, { conocido: conocidas.has(key), clima: cl });
    if (primero && eq.compania && terr !== 'rio' && terr !== 'grieta') c = 0;
    primero = false;
    if (crit) {
      c += X.costoExtra({ peso: pesoMochila(), fuerzas: x.fuerzas, cl, terreno: terr });
      const r = X.riesgoGolpe(cl, terr, nivelOficio());
      if (r.p > 0) { riesgos++; pMax = Math.max(pMax, r.p); }
    }
    total += c;
  }
  return { total, incierto, riesgos, pMax };
}

function recogerFragmento(key) {
  const x = exp();
  const id = `${x.tramo}:${key}`;
  if (!x.tablero.fragmentos.includes(key) || x.fragmentosRecogidos.includes(id)) return null;
  x.fragmentosRecogidos.push(id);
  const dim = L.repartirLuces(L.pesoDims(E, hoy()), 1)[0] || L.DIMS_PISTA[x.fragmentosRecogidos.length % L.DIMS_PISTA.length];
  const fragmentoId = L.elegirFragmento(D.FRAGMENTOS, dim, E.mapa.hexRevelados);
  const hexId = `x${x.tramo}-${key}`;
  E.mapa.hexRevelados.push({ hexId, tramo: x.tramo, dim, fragmentoId, fecha: hoy(), origen: 'expedicion' });
  x.cartas ||= [];
  x.cartas.push({ ...K.crearCarta({ id: L.uuid(), hexId, dim, fecha: hoy(), estado: K.hayEspacio(x.cartas) ? 'mano' : 'archivo' }), previas: diaDe(hoy()).acciones.map(y => y.id) });
  return hexId;
}

function resumenTramo(desde, hasta) {
  const c = {};
  for (const [f, d] of Object.entries(E.dias)) {
    if (f < desde || f > hasta) continue;
    for (const a of d.acciones || []) c[a.tipo] = (c[a.tipo] || 0) + 1;
  }
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tipo, n]) => `${D.FICHAS[tipo]?.icono || ''} ${n} × ${L.ACCIONES[tipo]?.nombre.toLowerCase() || tipo}`);
}

function completarTramo() {
  const x = exp();
  x.tramosHechos.push({ tramo: x.tramo, desde: x.inicioTramoFecha, hasta: hoy() });
  (x.recuerdosPendientes ||= []).push(x.tramo);
  ui.ruta = [];
  ui.sheet = { tipo: 'tramoCompleto', tramo: x.tramo, cumbre: x.tablero.cumbre, resumen: resumenTramo(x.inicioTramoFecha, hoy()) };
}

function nuevoTramo() {
  const x = exp();
  x.tramo++;
  Object.assign(x, { tablero: null, pos: X.k(...X.INICIO), refugiosActivos: [], vistas: [], conocidas: [], inicioTramoFecha: hoy(), fuerzas: 10, pasosJornada: 0, ultimoRefugio: X.k(...X.INICIO), vivacArmado: null, descansoHasta: null });
  asegurarTablero();
}

async function avanzar() {
  if (ui.animando || !ui.ruta?.length) return;
  const x = exp();
  const t = x.tablero;
  const refugios = refugiosDelTramo();
  const eq = eqPaso();
  const cl = climaHoy();
  const crit = criterio();
  if (crit && x.descansoHasta && hoy() < x.descansoHasta) { ui.ruta = []; toast('Estás recuperándote después de la evacuación. Mañana puedes volver a salir.'); render(); return; }
  ui.animando = true;
  let fragmento = null;
  if (!x.dia || x.dia.fecha !== hoy()) x.dia = { fecha: hoy(), pasos: 0, expuestas: 0 };
  while (ui.ruta.length) {
    const dest = ui.ruta[0];
    const terrDest = t.celdas[dest];
    const extra = crit && x.vistas.includes(dest) ? X.costoExtra({ peso: pesoMochila(), fuerzas: x.fuerzas, cl, terreno: terrDest }) : 0;
    const r = X.evaluarPaso(t, dest, { equipo: eq, conocidas: new Set(x.conocidas), cl, energia: Math.max(0, energiaDisp() - extra), primerPasoDelDia: primerPasoHoy() });
    if (!r.ok) {
      ui.ruta = [];
      revelar(dest);
      const T = X.TERRENOS[r.terreno];
      if (r.motivo === 'tormenta') toast(`⛈️ Con tormenta no se puede pisar ${T.nombre.toLowerCase()} ${T.icono}. Busca un desvío o vuelve mañana.`);
      else if (r.motivo === 'bloqueado') toast(`${T.icono} ${T.nombre}: no se puede cruzar${r.terreno === 'rio' ? ' sin ➰ cuerda' : r.terreno === 'grieta' ? ' sin ⛏️ piolet' : ''}. Te detuviste antes, sin gastar.`);
      else toast(`Ese paso cuesta ${r.costo} ⚡ y te quedan ${energiaDisp()}. Registra lo que hagas con ＋ para seguir.`);
      break;
    }
    ui.ruta.shift();
    x.gastado += r.costo + extra;
    x.pos = dest;
    x.primerPasoFecha = hoy();
    x.dia.pasos++;
    if (X.TERRENOS[terrDest].expuesta) x.dia.expuestas++;
    if (!x.conocidas.includes(dest)) x.conocidas.push(dest);
    revelar(dest);
    const frag = recogerFragmento(dest);
    fragmento = frag || fragmento;
    {
      const usa = terrDest === 'rio' && eq.cuerda ? '➰' : terrDest === 'grieta' && eq.piolet ? '⛏️' : terrDest === 'nieve' && eq.piolet ? '⛏️' : terrDest === 'pedrero' && eq.bastones ? '🥢' : null;
      if (usa) setTimeout(() => efectoVisual(dest, usa), 120);
      if (frag) setTimeout(() => efectoVisual(dest, '✨'), 200);
    }
    if (crit) {
      // agua: se rellena al pisar o pasar junto a un río
      if (terrDest === 'rio' || X.vecinos(...X.dek(dest)).some(p => t.celdas[X.k(...p)] === 'rio')) {
        if (x.agua < X.MAX_RACION) toast('💧 Rellenaste agua en el río.');
        x.agua = X.MAX_RACION;
      }
      // consumo por jornada de marcha
      if (!refugios.has(dest)) {
        x.pasosJornada = (x.pasosJornada || 0) + 1;
        if (x.pasosJornada % X.PASOS_POR_JORNADA === 0) {
          if (x.agua > 0) x.agua--; else { x.fuerzas -= dano(2); toast('💧 Sin agua: pierdes fuerzas.'); }
          if (x.comida > 0) x.comida--; else { x.fuerzas -= dano(1); toast('🍫 Sin comida: pierdes fuerzas.'); }
        }
      }
      // riesgo del clima en terreno expuesto
      const g = X.riesgoGolpe(cl, terrDest, nivelOficio());
      if (X.hayGolpe(hoy(), dest, g.p)) {
        x.fuerzas -= dano(g.dano);
        ui.ruta = [];
        ui.ofertaBitacora = 'golpe';
        toast(`${cl.tipo === 'tormenta' ? '⛈️' : '🌬️'} Un golpe de ${cl.tipo}: pierdes ${dano(g.dano)} de fuerzas y te detienes.`);
      }
      if (x.fuerzas <= 0) { evacuar(); ui.animando = false; await guardar(); render(); return; }
    }
    render();
    await esperar(240);
    if (refugios.has(dest) && !x.refugiosActivos.includes(dest)) setTimeout(() => efectoVisual(dest, 'estallido'), 150);
    const fuerzasLlegada = x.fuerzas;
    if (refugios.has(dest)) {
      if (crit && x.refugiosActivos.includes(dest) && x.fuerzas <= 4) darInsignia('supisteVolver');
      if (crit) { x.fuerzas = 10; x.pasosJornada = 0; }
      x.ultimoRefugio = dest;
    }
    if (refugios.has(dest) && !x.refugiosActivos.includes(dest)) {
      x.refugiosActivos.push(dest);
      if (dest === X.k(...X.META)) {
        if (crit && fuerzasLlegada >= 7 && pesoMochila() >= 1) darInsignia('cumbreLimpia');
        if (usar3D() && escena3d) { render(); await escena3d.toma(dest); } // toma de cámara alrededor de la meta (se salta tocando)
        completarTramo(); ui.animando = false; await guardar(); render(); return;
      }
      toast(crit ? '🏠 ¡Refugio! Recuperas fuerzas y puedes abastecerte.' : '🏠 ¡Refugio alcanzado! Vas bien encaminado.');
    }
  }
  if (crit && cl.tipo === 'tormenta' && x.dia.pasos >= 3 && x.dia.expuestas === 0) darInsignia('leisteCielo');
  ui.animando = false;
  if (fragmento && !ui.sheet) ui.sheet = { tipo: 'fragmento', id: fragmento };
  await guardar();
  render();
}

function retoActual() {
  const x = exp();
  if (x.retoBase?.tramo !== x.tramo) x.retoBase = { tramo: x.tramo, trimestre: L.trimestre(x.inicioTramoFecha || hoy()), ctx: { linkedinPendientes: (E.linkedin?.pasos || []).filter(p => !p.hecho).length, cursoVigente: cursoVigente(x.inicioTramoFecha || hoy()) } };
  const ctx = x.retoBase.ctx;
  const cambio = x.retoCambio?.tramo === x.tramo ? x.retoCambio : null;
  const pausa = x.retoPausa === x.tramo;
  return { ...RT.estadoReto(E, { tramo: x.tramo, trimestre: x.retoBase.trimestre, desde: x.inicioTramoFecha, ctx, cambio, pausa }), ctx, cambio, pausa };
}

// ── gráficos 3D (carga bajo demanda; si no hay WebGL, queda el tablero 2D) ──
let escena3d = null, cargando3d = null, sin3d = false;
function efectoVisual(key, emoji) {
  if (reducirMovimiento()) return;
  if (usar3D() && escena3d) { escena3d.efecto(key, emoji); return; }
  const s = document.createElement('span');
  s.className = 'flotante'; s.textContent = emoji === 'estallido' ? '✨' : emoji;
  document.body.appendChild(s); setTimeout(() => s.remove(), 1400);
}
const usar3D = () => !sin3d && (E.perfil.graficos || '3d') === '3d';
function datos3D() {
  const x = exp();
  const t = x.tablero;
  const cl = window.__climaDebug ? { tipo: window.__climaDebug } : climaHoy();
  const riesgo = criterio() && (cl.tipo === 'tormenta' || cl.tipo === 'viento')
    ? x.vistas.filter(k => X.riesgoGolpe(cl, t.celdas[k], nivelOficio()).p > 0) : [];
  return {
    celdas: t.celdas, bioma: L.progreso(E).bioma.id, vistas: x.vistas, conocidas: x.conocidas,
    refugios: t.refugios.map(p => X.k(...p)), activos: x.refugiosActivos, meta: X.k(...X.META), cumbre: t.cumbre,
    fragmentos: t.fragmentos.filter(f => !x.fragmentosRecogidos.includes(`${x.tramo}:${f}`)),
    pos: x.pos, ruta: ui.ruta || [], seleccion: ui.seleccion, clima: cl.tipo, riesgo, brujula: !!equipoActivo().brujula,
    hora: window.__horaDebug ?? (new Date().getHours() + new Date().getMinutes() / 60),
    estilo: E.perfil.escena || 'cordillera', verFps: !!E.perfil.verFps, reducir: !!E.perfil.reducirEfectos, sonido: !!E.perfil.sonido,
    vivac: x.vivacArmado?.pos === x.pos ? x.pos : null,
  };
}
async function montar3D() {
  const el = document.getElementById('lienzo3d');
  if (!el) return;
  try {
    if (!escena3d) {
      cargando3d ||= import('./escena3d.js');
      const mod = await cargando3d;
      if (!mod.soporta3D()) { sin3d = true; render(); return; }
      escena3d ||= mod.crearEscena({ onCelda: key => A.celda({ k: key }) });
    }
    const actual = document.getElementById('lienzo3d');
    if (!actual) return;
    escena3d.montar(actual);
    escena3d.actualizar(datos3D());
  } catch (err) { console.error(err); sin3d = true; render(); }
}

function evacuar() {
  const x = exp();
  Object.assign(x, { pos: x.ultimoRefugio || X.k(...X.INICIO), fuerzas: 5, agua: 0, comida: 0, pasosJornada: 0, vivacArmado: null, descansoHasta: L.sumarDias(hoy(), 1) });
  ui.ruta = [];
  ui.sheet = { tipo: 'evacuacion' };
}

// La noche fuera de un refugio se resuelve la siguiente vez que vuelves en otro día (solo una noche).
function resolverNoche() {
  const x = exp();
  const ultima = x.ultimaActividad;
  x.ultimaActividad = hoy();
  if (!criterio() || !ultima || ultima >= hoy() || enRefugio(x.pos)) { x.vivacArmado = null; return; }
  const armado = x.vivacArmado && x.vivacArmado.pos === x.pos;
  const cl = X.clima(x.tramo, ultima);
  let q = X.calidadVivac({ terreno: x.tablero.celdas[x.pos], cl, carpa: equipoActivo().carpa, nivel: nivelOficio(), comida: x.comida, agua: x.agua });
  if (q === null) q = -3;
  if (armado) q += 1;
  let r = X.resultadoVivac(q);
  if (r.tipo === 'bueno' && (x.agua < 1 || x.comida < 1)) r = X.resultadoVivac(1);
  if (r.tipo === 'bueno') { if (x.fuerzas < 7) x.fuerzas++; darInsignia('buenVivac'); }
  else x.fuerzas -= dano(-r.fuerzas);
  x.agua = Math.max(0, x.agua + r.agua);
  x.comida = Math.max(0, x.comida + r.comida);
  x.vivacArmado = null;
  ui.sheet = { tipo: 'noche', r, q, armado, clima: cl.tipo };
  if (r.tipo === 'malo') ui.ofertaBitacora = 'noche';
  if (x.fuerzas <= 0) evacuar();
}

async function alVolverAlMapa() {
  asegurarTablero();
  if (!ui.sheet) resolverNoche();
  if (!ui.sheet && !E.meta.tutorialSendero) ui.sheet = { tipo: 'tutorial', paso: 0 };
  await guardar();
  ui.centrar = true;
  render();
}

// ───────────────────────── primera apertura ─────────────────────────
function vistaOnboarding() {
  const o = ui.onb;
  if (o.paso === 0) return `
    <main class="pantalla centro onb">
      <div class="onb-arte" aria-hidden="true">🏔️</div>
      <h1>Travesía 2027</h1>
      <p class="grande">Un año de subida, a tu ritmo.<br>Nada de lo que descubras se pierde.</p>
      <button class="btn primario ancho" data-a="onbSig">Empezar</button>
    </main>`;
  if (o.paso === 1) return `
    <main class="pantalla centro onb">
      <div class="onb-arte" aria-hidden="true">✋</div>
      <h2>¿Con qué mano la usarás?</h2>
      <p class="suave">Por tu pulgar, mejor el índice de la otra mano.</p>
      <div class="pila">
        ${[['derecha', 'Mano derecha'], ['izquierda', 'Mano izquierda'], ['indice', 'Índice (recomendado)']].map(([v, t]) =>
          `<button class="btn ancho ${o.mano === v ? 'activo' : ''}" data-a="onbMano" data-v="${v}">${t}</button>`).join('')}
      </div>
      <button class="btn primario ancho pie" data-a="onbSig">Siguiente</button>
    </main>`;
  if (o.paso === 2) {
    const p = D.PLAN_POR_ID[o.aldea];
    return `
    <main class="pantalla centro onb">
      <div class="onb-arte" aria-hidden="true">📖</div>
      <h2>¿En qué aldea vas?</h2>
      <p class="suave">Cada aldea es una semana de tus planes de lectura.</p>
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
    <main class="pantalla centro onb">
      <div class="onb-arte" aria-hidden="true">🧗</div>
      <h2>Así se juega</h2>
      <ol class="reglas">
        <li>Toca <strong>＋</strong> y marca lo que hiciste.</li>
        <li>Lo que haces en tu vida real te da <strong>⚡ para caminar</strong> por el Sendero.</li>
        <li>El domingo o el lunes cierras la semana y ganas <strong>⚡ extra</strong>.</li>
        <li>Nada se pierde. Descansar también cuenta.</li>
      </ol>
      ${previas ? `<button class="btn ancho ${o.marcarPrevias ? 'activo' : ''}" data-a="onbPrevias">${o.marcarPrevias ? '✓ ' : ''}Ya recorrí las ${previas} aldeas anteriores</button>` : ''}
      <button class="btn primario ancho pie" data-a="onbFin">A caminar</button>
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
  migrar();
}

function vistaReentrada() {
  const p = L.progreso(E);
  return `
    <main class="pantalla centro onb">
      <div class="onb-arte" aria-hidden="true">🏕️</div>
      <h1>Volver al sendero</h1>
      <p class="grande">Tu mapa está donde lo dejaste: ${fmtNum(p.altitud)} m.<br>Nada se movió y nada se perdió.</p>
      <div class="pila">
        <button class="btn ancho" data-a="abrirSheet" data-tipo="otroDia" data-desde="reentrada">Anotar algo de estos días</button>
        <button class="btn ancho" data-a="abrirSheet" data-tipo="reparar">Reparar algo</button>
        <button class="btn primario ancho" data-a="seguirCaminando">Seguir caminando</button>
      </div>
    </main>`;
}

// ───────────────────────── Sendero: tablero de la expedición ─────────────────────────
const R = 30;
const HW = Math.sqrt(3) * R;
const DY = 1.5 * R;
const ANCHO = HW * (X.COLS + 0.5) + 4;
const ALTO = DY * (X.FILAS - 1) + 2 * R + 8;
const centroCelda = (c, r) => [HW / 2 + 2 + c * HW + (r % 2 ? HW / 2 : 0), ALTO - (R + 4 + r * DY)];

function puntosHex(cx, cy) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 180 * (60 * i - 30);
    return `${(cx + (R - 1.5) * Math.cos(a)).toFixed(1)},${(cy + (R - 1.5) * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

function textoClima(cl) {
  return {
    despejado: '☀️ Hoy despejado',
    viento: '🌬️ Hoy viento: la cresta 🏔️ cuesta 1 ⚡ más',
    niebla: '🌫️ Hoy niebla: ves menos a tu alrededor',
    tormenta: criterio() ? '⛈️ Hoy tormenta: pisar cresta 🏔️ o nieve ❄️ es tu decisión (más caro y con riesgo)' : equipoActivo().carpa ? '⛈️ Hoy tormenta, pero tu ⛺ carpa te deja seguir' : '⛈️ Hoy tormenta: no se puede pisar cresta 🏔️ ni nieve ❄️',
  }[cl.tipo];
}

function vistaTablero() {
  const x = exp();
  const t = asegurarTablero();
  const vistas = new Set(x.vistas);
  const conocidas = new Set(x.conocidas);
  const eq = equipoActivo();
  const cl = climaHoy();
  const enRuta = new Map((ui.ruta || []).map((key, i) => [key, i + 1]));
  const refugios = new Set(t.refugios.map(p => X.k(...p)));
  const meta = X.k(...X.META);
  const inicio = X.k(...X.INICIO);
  const frag = new Set(t.fragmentos.filter(f => !x.fragmentosRecogidos.includes(`${x.tramo}:${f}`)));
  let svg = '';
  for (let r = 0; r < X.FILAS; r++) {
    for (let c = 0; c < X.COLS; c++) {
      const key = X.k(c, r);
      const [cx, cy] = centroCelda(c, r);
      const visto = vistas.has(key);
      const terr = t.celdas[key];
      let clase = visto ? `t-${terr}` : 'niebla';
      if (visto && conocidas.has(key)) clase += ' conocida';
      if (visto && cl.tipo === 'tormenta' && (criterio() || !eq.carpa) && X.TERRENOS[terr].expuesta) clase += criterio() ? ' riesgo' : ' cerrada';
      if (enRuta.has(key)) clase += ' en-ruta';
      if (ui.seleccion === key) clase += ' sel';
      let icono = '';
      let tenue = !visto;
      if (key === meta) { icono = t.cumbre ? '🗻' : '⛺'; tenue = false; }
      else if (key === inicio) icono = x.tramo === 1 ? '🚩' : '⛺';
      else if (refugios.has(key) && (visto || eq.brujula)) icono = '🏠';
      else if (frag.has(key) && (visto || eq.brujula)) icono = '✨';
      else if (visto) icono = X.TERRENOS[terr].icono;
      svg += `<g class="celda" data-a="celda" data-k="${key}"><polygon class="hx ${clase}" points="${puntosHex(cx, cy)}"/>`
        + (icono ? `<text class="ic ${tenue ? 'tenue' : ''}" x="${cx.toFixed(1)}" y="${cy.toFixed(1)}">${icono}</text>` : '')
        + (enRuta.has(key) ? `<circle class="turno-bg" cx="${(cx + 15).toFixed(1)}" cy="${(cy - 15).toFixed(1)}" r="9"/><text class="turno" x="${(cx + 15).toFixed(1)}" y="${(cy - 15).toFixed(1)}">${enRuta.get(key)}</text>` : '')
        + (x.refugiosActivos.includes(key) && key !== meta ? `<text class="ic mini" x="${(cx - 15).toFixed(1)}" y="${(cy - 15).toFixed(1)}">✅</text>` : '')
        + '</g>';
    }
  }
  const [px, py] = centroCelda(...X.dek(x.pos));
  svg += `<g class="yo" id="yo"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(R * 0.6).toFixed(1)}"/><text class="ic" x="${px.toFixed(1)}" y="${py.toFixed(1)}">🧗</text></g>`;
  return `<svg class="tablero" viewBox="0 0 ${ANCHO.toFixed(0)} ${ALTO.toFixed(0)}" width="100%" role="img" aria-label="Tramo ${x.tramo}">${svg}</svg>`;
}

function bandaCelda(key) {
  const x = exp();
  if (!x.vistas.includes(key)) return '🌫️ Niebla: sabrás qué hay al acercarte. Puedes trazar hasta aquí si está al lado de lo que ya ves.';
  const terr = x.tablero.celdas[key];
  const T = X.TERRENOS[terr];
  const c = X.costo(terr, eqPaso(), { conocido: x.conocidas.includes(key), clima: climaHoy() });
  const partes = [`${T.icono || '🟫'} ${T.nombre}${x.conocidas.includes(key) ? ' (ya pisada)' : ''}`];
  if (isFinite(c)) partes.push(`${c} ⚡`);
  else if (climaHoy().tipo === 'tormenta' && T.expuesta) partes.push('cerrada hoy por tormenta');
  else partes.push(terr === 'rio' ? 'necesitas ➰ cuerda' : terr === 'grieta' ? 'necesitas ⛏️ piolet' : 'no se puede pasar');
  if (T.expuesta) partes.push('expuesta');
  if (criterio()) {
    const g = X.riesgoGolpe(climaHoy(), terr, nivelOficio());
    if (g.p > 0) partes.push(`riesgo de golpe ${equipoActivo().radio ? Math.round(g.p * 100) + ' %' : X.etiquetaRiesgo(g.p)}`);
    if (!refugiosDelTramo().has(key)) partes.push(X.pronosticoVivac(X.calidadVivac({ terreno: terr, cl: climaHoy(), carpa: equipoActivo().carpa, nivel: nivelOficio(), comida: x.comida, agua: x.agua }), nivelOficio()).replace('.', '').replace(/^Probablemente/, 'Vivac aquí: probablemente').replace(/^Aquí no se puede armar un vivac/, 'Sin vivac posible'));
  }
  if (key === X.k(...X.META)) partes.push(x.tablero.cumbre ? 'la cumbre: meta del tramo' : 'el campamento: meta del tramo');
  else if (refugiosDelTramo().has(key)) partes.push('refugio');
  return partes.join(' · ');
}

function banners(f) {
  const out = [];
  const vistas = E.meta.tarjetasVistas || {};
  for (const t of L.tarjetasDelDia(f)) {
    if (vistas[`${f}:${t}`]) continue;
    if (t === 'semanaNueva') {
      const ant = L.semanaAnterior(L.semanaISO(f).id);
      const cerrada = E.semanas[ant]?.cerrada;
      out.push(`<div class="banner"><button class="banner-txt" data-a="irSemana" data-id="${cerrada ? L.semanaISO(f).id : ant}">📅 ${cerrada ? 'Semana nueva · elige tu menú' : 'Cierra la semana pasada y gana un 🔭 mirador'} ›</button><button class="btn-icono" data-a="verTarjeta" data-t="${t}" aria-label="Ocultar">✕</button></div>`);
    }
    if (t === 'cierreQuincenal') out.push(`<div class="banner"><button class="banner-txt" data-a="irProgreso">📝 Tu resumen quincenal está listo ›</button><button class="btn-icono" data-a="verTarjeta" data-t="${t}" aria-label="Ocultar">✕</button></div>`);
    if (t === 'trimestreNuevo') out.push(`<div class="banner"><button class="banner-txt" data-a="irProgreso">🧭 Trimestre nuevo · ${esc(D.FOCO_TRIMESTRE[L.trimestre(f)].nombre)} ›</button><button class="btn-icono" data-a="verTarjeta" data-t="${t}" aria-label="Ocultar">✕</button></div>`);
  }
  if (L.necesitaRecordatorioRespaldo(E.meta, f)) out.push(`<div class="banner"><button class="banner-txt" data-a="irPagina" data-p="respaldo">💾 Hace 14 días o más sin respaldo ›</button></div>`);
  return out.slice(0, 2).join('');
}

function tarjetaReto() {
  const x = exp();
  const r = retoActual();
  const enMeta = x.pos === X.k(...X.META);
  return `<button class="reto-pill ${r.cumplido ? 'ok' : ''}" data-a="abrirSheet" data-tipo="reto">
    🎯 <span><strong>Reto para cruzar el ⛺: ${r.hechas}/2</strong><small>${r.condiciones.map(c => `${c.def.icono} ${c.hecho}/${c.meta}`).join('  ·  ')}${enMeta ? (r.cumplido ? ' · ¡listo para cruzar!' : ' · estás en el campamento') : ''}</small></span> ›</button>`;
}

const textoFalta = f => (!isFinite(f.max) ? '?' : f.min === f.max ? `~${f.min}` : `${f.min}–${f.max}`);

function estadoCriterio() {
  const x = exp();
  const lleva = pesoMochila();
  return `<button class="estado-criterio" data-a="abrirSheet" data-tipo="queEs" data-clave="criterio">💪 Fuerzas <strong>${x.fuerzas}</strong>/10 · 💧 Agua <strong>${x.agua}</strong> · 🍫 Comida <strong>${x.comida}</strong> · ⚖️ ${lleva}/${X.PESO_PESADO}${enRefugio(x.pos) ? '' : ` · consumo en ${X.PASOS_POR_JORNADA - ((x.pasosJornada || 0) % X.PASOS_POR_JORNADA)} pasos`} <span class="que-es">¿qué es?</span></button>`;
}

function vistaSendero() {
  const x = exp();
  const t = asegurarTablero();
  const p = L.progreso(E);
  const disp = energiaDisp();
  const falta = faltaMeta();
  const titulo = t.cumbre ? `Cumbre ${X.nombreCumbre(x.tramo)}` : `Tramo ${x.tramo}`;
  const d = diaDe(hoy());
  const manana = equipoActivo().radio ? X.clima(x.tramo, L.sumarDias(hoy(), 1)).tipo : null;
  let panel;
  let bajo = '';
  if (ui.ruta?.length) {
    const cr = costoRuta();
    const alcanza = cr.total <= disp;
    panel = `<div class="panel">
      <p class="panel-estado"><span>Camino: <strong>${cr.total}${cr.incierto ? '+?' : ''} ⚡</strong></span><span>Tienes ${disp} ⚡</span></p>
      ${!alcanza ? `<p class="banda">No te alcanza para todo: caminarás hasta donde llegue tu energía.</p>` : ''}
      ${cr.riesgos ? `<p class="banda aviso-riesgo">⚠️ ${cr.riesgos} ${cr.riesgos === 1 ? 'casilla' : 'casillas'} con riesgo de golpe (${equipoActivo().radio ? Math.round(cr.pMax * 100) + ' %' : X.etiquetaRiesgo(cr.pMax)}). Es tu decisión.</p>` : ''}
      ${ui.seleccion ? `<p class="banda">${esc(bandaCelda(ui.seleccion))}</p>` : ''}
      <div class="fila3">
        <button class="btn" data-a="deshacerPaso">↩︎ Deshacer</button>
        <button class="btn" data-a="limpiarRuta">🗑 Limpiar</button>
        <button class="btn primario" data-a="avanzar" ${ui.animando ? 'disabled' : ''}>Caminar ▶</button>
      </div>
    </div>`;
  } else {
    let guia;
    if (!d.energia && disp === 0) guia = 'Empieza registrando tu día con ＋: cada cosa que hagas te da ⚡ para caminar.';
    else if (disp === 0) guia = 'Sin energía por ahora. Lo que registres con ＋ se vuelve ⚡ para caminar.';
    else if (falta.max <= disp) guia = `¡Te alcanza para llegar! Al ${t.cumbre ? '🗻' : '⛺'} faltan ${textoFalta(falta)} ⚡ y tienes ${disp}.`;
    else if (falta.min <= disp) guia = `Quizás te alcance: faltan ${textoFalta(falta)} ⚡ y tienes ${disp}. La niebla decide.`;
    else guia = `Toca una casilla para trazar tu camino. Al ${t.cumbre ? '🗻' : '⛺'} faltan ${textoFalta(falta)} ⚡ y tienes ${disp}.`;
    bajo = `<div class="bajo-tablero">
      <p class="pildora guia">${esc(guia)}</p>
      ${manoCartas()}
      ${ui.ofertaBitacora ? `<button class="btn ancho" data-a="abrirSheet" data-tipo="bitacora">📓 Anotar en la bitácora (suma oficio)</button>` : ''}
      ${criterio() ? (enRefugio(x.pos) ? `<button class="btn ancho" data-a="abrirSheet" data-tipo="abastecer">🎒 Abastecerte · 💧 ${x.agua} · 🍫 ${x.comida}</button>`
        : `<button class="btn ancho ${x.vivacArmado?.pos === x.pos ? 'activo' : ''}" data-a="armarVivac">${x.vivacArmado?.pos === x.pos ? '✓ Vivac armado aquí' : '⛺ Armar vivac aquí'} · ${esc(X.pronosticoVivac(X.calidadVivac({ terreno: t.celdas[x.pos], cl: climaHoy(), carpa: equipoActivo().carpa, nivel: nivelOficio(), comida: x.comida, agua: x.agua }) === null ? null : X.calidadVivac({ terreno: t.celdas[x.pos], cl: climaHoy(), carpa: equipoActivo().carpa, nivel: nivelOficio(), comida: x.comida, agua: x.agua }) + 1, nivelOficio()))}</button>`) : ''}
    </div>`;
    panel = `<div class="dock-col">
      ${ui.seleccion ? `<p class="pildora">${esc(bandaCelda(ui.seleccion))}</p>` : ''}
      <div class="dock-fila">
        <button class="dock-btn" data-a="abrirSheet" data-tipo="estaSemana">📌<span>Esta semana</span></button>
        <button class="fab" data-a="abrirRegistro" aria-label="Registrar lo de hoy">＋</button>
        <button class="dock-btn" data-a="abrirSheet" data-tipo="ayuda" data-clave="expedicion">❔<span>Cómo jugar</span></button>
      </div>
    </div>`;
  }
  return `
  <div class="hud" role="status">
    <button class="hud-item" data-a="abrirSheet" data-tipo="queEs" data-clave="altitud"><span class="hud-ic">⛰️</span><span class="hud-txt"><strong>${fmtNum(p.altitud)} m</strong><small>altitud</small></span></button>
    <button class="hud-item" data-a="abrirSheet" data-tipo="queEs" data-clave="energia"><span class="hud-ic">⚡</span><span class="hud-txt"><strong>${disp}</strong><small>marcha</small></span></button>
    <button class="hud-item hud-camp" data-a="abrirSheet" data-tipo="queEs" data-clave="falta"><span class="hud-ic">${t.cumbre ? '🗻' : '⛺'}</span><span class="hud-txt"><strong>${textoFalta(falta)} ⚡</strong><small>para llegar</small></span></button>
  </div>
  <main class="sendero ${ui.ruta?.length ? 'jugando' : ''}">
    ${ui.ruta?.length ? '' : banners(hoy())}
    <button class="parte compacta" data-a="abrirSheet" data-tipo="queEs" data-clave="criterio">${criterio() ? `💪${x.fuerzas} 💧${x.agua} 🍫${x.comida} · ` : ''}${esc(titulo)} · ${({ despejado: '☀️', viento: '🌬️', niebla: '🌫️', tormenta: '⛈️' })[climaHoy().tipo] || ''}${manana ? ` · 📻 ${({ despejado: '☀️', viento: '🌬️', niebla: '🌫️', tormenta: '⛈️' })[manana]}` : ''} <span class="que-es">ver</span></button>
    <div class="lienzo b-${p.bioma.id}">${usar3D() ? '<div id="lienzo3d" class="lienzo3d"><p class="suave centro-txt">Cargando la montaña…</p></div>' : vistaTablero()}${ui.sheet || !E.meta.configurado ? '' : `<div class="sobre-lienzo">${ui.completa ? '' : tarjetaReto()}</div>`}${usar3D() ? `<div class="botones-mapa">${E.perfil.sonido ? '<button class="btn-mapa" data-a="ajusteSonido" aria-label="Silenciar el sonido ambiente">🔇</button>' : ''}${ui.completa ? '<button class="btn-mapa" data-a="girarMapa" aria-label="Girar a horizontal o vertical">⟳</button>' : ''}<button class="btn-mapa" data-a="mapaCompleto" aria-label="${ui.completa ? 'Salir de pantalla completa' : 'Ver el mapa en pantalla completa'}">${ui.completa ? '✕' : '⛶'}</button></div>` : ''}</div>
    ${bajo}
  </main>
  <div class="dock">${panel}</div>`;
}

// ───────────────────────── hoja de registro ─────────────────────────
const FICHAS_ORDEN = ['fuerza', 'caminata', 'salida', 'aldea', 'duolingo', 'curso', 'postulacion', 'linkedin', 'conversacion', 'articulo', 'circuitoO', 'peldano', 'encuentro', 'orden', 'pausa'];
const cursoVigente = f => (E.cursos || []).some(c => f >= c.inicio && f <= c.fin);

function bloquesAmanezco(d) {
  const cuando = ui.fecha && ui.fecha !== hoy() ? 'ese día' : 'hoy';
  const tarde = !ui.fecha && new Date().getHours() >= 14;
  return {
    energia: `<p class="etiqueta">${tarde ? 'Tu energía al despertar hoy' : `¿Energía ${cuando}?`}</p><div class="fila5">${[['1', '😴'], ['2', '😐'], ['3', '🙂'], ['4', '😊'], ['5', '⚡']].map(([v, ic]) => `<button class="btn cuadrado energia ${d.energia === Number(v) ? 'activo' : ''}" data-a="amanezco" data-k="energia" data-v="${v}" aria-label="Energía ${v}"><span>${ic}</span><small>${v}</small></button>`).join('')}</div>`,
    mano: `<p class="etiqueta">Semáforo de la mano</p><div class="fila3">${[['verde', '🟢 Verde'], ['amarillo', '🟡 Amarillo'], ['rojo', '🔴 Rojo']].map(([v, t]) => `<button class="btn ${d.mano === v ? 'activo' : ''}" data-a="amanezco" data-k="mano" data-v="${v}">${t}</button>`).join('')}</div>`,
    sueno: `<p class="etiqueta">Anoche dormí</p><div class="fila4">${['<6', '6-7', '7-8', '>8'].map(v => `<button class="btn ${d.suenoHoras === v ? 'activo' : ''}" data-a="amanezco" data-k="suenoHoras" data-v="${v}">${esc(v)} h</button>`).join('')}</div>
      <p class="etiqueta">Me acosté <span class="suave">opcional · para ver tu regularidad</span></p><div class="chips">${[['antes23', 'antes de 23:00'], ['23a24', '23:00–00:00'], ['00a01', '00:00–01:00'], ['despues01', 'después de 01:00']].map(([v, t]) => `<button class="chip ${d.acostarme === v ? 'activo' : ''}" data-a="acostarme" data-v="${v}">${t}</button>`).join('')}</div>`,
  };
}

function bloqueAmanezco(f) {
  const d = diaDe(f);
  const b = bloquesAmanezco(d);
  if (ui.pasoAmanezco === 'todos') return `<div class="amanezco">${b.energia}${b.mano}${b.sueno}<button class="btn ancho" data-a="listoAmanezco">Listo</button></div>`;
  const paso = ['energia', 'mano', 'sueno'].find(k => !(k === 'energia' ? d.energia : k === 'mano' ? d.mano : d.suenoHoras) && !(d.saltados || []).includes(k));
  if (!paso) {
    const partes = [d.energia && `⚡ ${d.energia}`, d.mano && { verde: '🟢', amarillo: '🟡', rojo: '🔴' }[d.mano], d.suenoHoras && `🌙 ${d.suenoHoras} h`].filter(Boolean);
    return `<button class="resumen-amanezco" data-a="editarAmanezco">${partes.join('  ·  ') || 'Cómo amanezco'} <span class="suave">editar</span></button>`;
  }
  return `<div class="amanezco">${b[paso]}${paso !== 'energia' ? `<button class="enlace" data-a="saltarPaso" data-k="${paso}">Saltar</button>` : ''}</div>`;
}

function ficha(tipo, f) {
  if (tipo === 'circuitoO') return fichaCircuito(f);
  const def = L.ACCIONES[tipo];
  const fi = D.FICHAS[tipo];
  const d = diaDe(f);
  const n = d.acciones.filter(a => a.tipo === tipo).length;
  const lleno = !L.puedeAgregar(d, tipo);
  const menu = (E.semanas[L.semanaISO(f).id]?.menu || []).includes(tipo);
  const etiqueta = tipo === 'aldea' && E.perfil.aldeaActual ? `Lectura S${D.PLAN_POR_ID[E.perfil.aldeaActual]?.semana ?? ''}` : fi.corto;
  const accion = lleno && n ? 'quitarFicha' : def.subflujo ? 'abrirSheet' : 'agregar';
  return `<button class="ficha ${n ? 'hecha' : ''}" data-a="${accion}" data-tipo="${tipo}" aria-label="${esc(def.nombre)}${n ? `, registrado ${n}. Toca para quitar` : ''}">
    <span class="ficha-ic">${fi.icono}</span><span class="ficha-txt">${esc(etiqueta)}</span><span class="ficha-sub">${lleno && n ? 'toca para quitar' : esc(fi.sub)}</span>
    ${n ? `<span class="insignia">${def.tope > 1 ? n : '✓'}</span>` : `<span class="mas-destellos">+${def.destellos}⚡</span>`}</button>`;
}

function fichaCircuito(f) {
  const d = diaDe(f);
  const n = d.acciones.filter(a => a.tipo === 'pasoO' || a.tipo === 'ahorroO').length;
  const lleno = !L.puedeAgregar(d, 'pasoO');
  const fi = D.FICHAS.circuitoO;
  return `<button class="ficha ${n ? 'hecha' : ''}" data-a="abrirSheet" data-tipo="circuitoO" ${lleno ? 'disabled' : ''} aria-label="Circuito O${n ? `, registrado ${n}` : ''}">
    <span class="ficha-ic">${fi.icono}</span><span class="ficha-txt">${fi.corto}</span><span class="ficha-sub">${fi.sub}</span>
    ${n ? `<span class="insignia">${n}</span>` : '<span class="mas-destellos">+1⚡</span>'}</button>`;
}

function tresDiasAlgo(f) {
  return [0, 1, 2].every(i => ['algo', 'si'].includes(E.dias[L.sumarDias(f, -i)]?.dureza));
}

function bloqueNoche(f) {
  const d = diaDe(f);
  return `<h4 class="paso-titulo">3 · ¿Cómo estuvo tu día? <span class="suave">ánimo, no energía</span></h4>
    <div class="amanezco">
      <p class="etiqueta">Ánimo del día</p>
      <div class="fila5">${[['1', '😞'], ['2', '😕'], ['3', '😐'], ['4', '🙂'], ['5', '😄']].map(([v, ic]) => `<button class="btn cuadrado energia ${d.animo === Number(v) ? 'activo' : ''}" data-a="noche" data-k="animo" data-v="${v}" aria-label="Ánimo ${v}"><span>${ic}</span><small>${v}</small></button>`).join('')}</div>
      <p class="etiqueta">¿Hoy te dijiste algo que no le dirías a un amigo en tu situación?</p>
      <div class="fila3">${[['no', 'No'], ['algo', 'Algo parecido'], ['si', 'Sí']].map(([v, t]) => `<button class="btn ${d.dureza === v ? 'activo' : ''}" data-a="noche" data-k="dureza" data-v="${v}">${t}</button>`).join('')}</div>
      ${d.dureza === 'si' || tresDiasAlgo(f) ? '<button class="btn ancho" data-a="abrirSheet" data-tipo="reparar">🩹 ¿Lo reparamos? (3 preguntas y ahí termina)</button>' : ''}
      <input class="campo" data-campo="animoNota" data-f="${f}" value="${esc(d.animoNota || '')}" placeholder="¿Qué influyó? (opcional)">
    </div>`;
}

function vistaRegistro() {
  const f = fechaRegistro();
  const esHoy = f === hoy();
  const d = diaDe(f);
  const todas = FICHAS_ORDEN.filter(t => !(t === 'aldea' && E.perfil.temporadaSinLectura) && !(t === 'curso' && !cursoVigente(f)));
  const tocaTodo = hoyToca(f, todas);
  const toca = (d.energia && d.energia <= 2) ? tocaTodo.slice(0, 1) : tocaTodo; // con poca energía, solo lo mínimo
  const mias = fichasPrincipales(f, todas).filter(t => !toca.includes(t)).slice(0, toca.length ? 4 : 5);
  const resto = todas.filter(t => !mias.includes(t) && !toca.includes(t));
  const verMas = ui.masFichas || resto.some(t => d.acciones.some(a => a.tipo === t || (t === 'circuitoO' && ['pasoO', 'ahorroO'].includes(a.tipo))));
  const conNoche = !esHoy || new Date().getHours() >= 17;
  return `
    <div class="tarjeta-cab"><h3>${esHoy ? 'Hoy' : esc(fmtDia(f))}</h3>
      <span>${esHoy ? `<button class="enlace" data-a="abrirSheet" data-tipo="otroDia">Otro día</button>` : `<button class="enlace" data-a="volverHoy">Volver a hoy</button>`}${botonAyuda('registro')}</span></div>
    <h4 class="paso-titulo">1 · ${esHoy && new Date().getHours() < 14 ? '¿Cómo amaneces?' : '¿Cómo amaneciste?'}</h4>
    ${bloqueAmanezco(f)}
    <h4 class="paso-titulo">2 · ¿Qué hiciste ${esHoy ? 'hoy' : 'ese día'}? <span class="suave">toca lo que hiciste</span></h4>
    ${toca.length ? `<p class="etiqueta hoy-toca">📌 Para hoy · ${D.NOMBRE_DIA[diaSemana(f)]}: ${esc(semanaTipo()[diaSemana(f)]?.ancla || '')}${d.energia && d.energia <= 2 ? ' · con poca energía, solo lo mínimo o una pausa' : ''}</p><div class="fichas">${toca.map(t => ficha(t, f)).join('')}</div><p class="etiqueta">Tus otras fichas</p>` : ''}
    <div class="fichas">${mias.map(t => ficha(t, f)).join('')}</div>
    ${esHoy && RP.hayRepaso(E.repaso || [], f) ? '<button class="btn ancho repaso-hoy" data-a="abrirSheet" data-tipo="repaso">🧠 Repaso de hoy · dos ideas en voz alta</button>' : ''}
    ${verMas ? `<div class="fichas">${resto.map(t => ficha(t, f)).join('')}</div>` : `<button class="btn ancho" data-a="masFichas">＋ Más fichas (${resto.length})</button>`}
    <p class="suave">Tus fichas son las del menú de la semana o las que más usas. Cámbialas en Semana › menú.</p>
    <details class="mas-hoy" ${ui.masHoy ? 'open' : ''}><summary data-a="toggleMasHoy">Más: ${conNoche ? 'noche y ' : ''}para mañana</summary>
    ${conNoche ? bloqueNoche(f) : ''}
    <h4 class="paso-titulo">Para mañana <span class="suave">opcional</span></h4>
    <div class="fila2 manana">
      <button class="btn con-sub ${d.manana?.cerro ? 'activo' : ''}" data-a="manana" data-k="cerro">⛰️ Cerro mañana<small>hoy descansar cuenta</small></button>
      <button class="btn con-sub ${d.manana?.importante ? 'activo' : ''}" data-a="manana" data-k="importante">⭐ Día importante<small>dormir temprano</small></button>
    </div></details>
    ${d.acciones.length ? `<details class="registrado"><summary>Registrado: ${d.acciones.length}</summary><ul class="registro">${d.acciones.map(a => `<li><span>${esc(descAccion(a))}</span><button class="btn-icono" data-a="quitar" data-id="${a.id}" aria-label="Quitar ${esc(descAccion(a))}">✕</button></li>`).join('')}</ul></details>` : ''}
    <div class="fila2 pie-hoja">
      <button class="btn" data-a="abrirSheet" data-tipo="reparar">🩹 Reparar</button>
      <button class="btn primario" data-a="cerrarRegistro">Listo</button>
    </div>`;
}

// Hasta 5 fichas visibles: el menú de la semana o, si no hay, las más usadas en 14 días (§31.2).
function fichasPrincipales(f, todas) {
  const menu = (E.semanas[L.semanaISO(f).id]?.menu || []).filter(t => todas.includes(t));
  if (menu.length) return menu.slice(0, 5);
  const uso = {};
  for (let i = 0; i < 14; i++) for (const a of diaDe(L.sumarDias(f, -i)).acciones) { const t = ['pasoO', 'ahorroO'].includes(a.tipo) ? 'circuitoO' : a.tipo; uso[t] = (uso[t] || 0) + 1; }
  const usadas = Object.entries(uso).filter(([t]) => todas.includes(t)).sort((x, y) => y[1] - x[1]).map(([t]) => t);
  // Un espacio queda reservado para el foco del trimestre (que lo difícil no desaparezca por usarse poco).
  const foco = ({ 1: ['postulacion', 'conversacion'], 2: ['conversacion', 'peldano'], 3: ['postulacion', 'curso'], 4: ['salida', 'circuitoO'] })[L.trimestre(f)] || [];
  const focoFicha = foco.find(t => usadas.includes(t)) || foco.find(t => todas.includes(t));
  const base = [...new Set([...usadas, ...['fuerza', 'aldea', 'conversacion', 'peldano', 'pausa'].filter(t => todas.includes(t))])].filter(t => t !== focoFicha);
  return [...(focoFicha ? [focoFicha] : []), ...base].slice(0, 5);
}

function descAccion(a) {
  const def = L.ACCIONES[a.tipo];
  const ic = D.FICHAS[a.tipo]?.icono || '';
  if (a.tipo === 'ahorroO') return `💰 Ahorro O: ${fmtPeso(a.datos?.monto || 0)}`;
  if (a.tipo === 'pasoO') return `🏕️ Circuito O: ${({ equipo: 'equipo', reservas: 'reservas o trámites', info: 'me informé' })[a.datos?.que] || 'un paso'}`;
  if (a.tipo === 'peldano') { const e = D.ESCALERAS[a.datos?.escalera]; return `${ic} ${e?.nombre}: ${e?.peldanos[a.datos?.peldano] ?? ''}`; }
  if (a.tipo === 'aldea' && a.datos?.aldea) return `${ic} Aldea ${nombreAldea(a.datos.aldea)}`;
  return `${ic} ${def?.nombre || a.tipo}`;
}

// ───────────────────────── Semana y progreso ─────────────────────────
function vistaSemanaTab() {
  return `
  <main class="pantalla con-nav">
    <div class="segmentos" role="tablist">
      <button role="tab" class="${ui.segSemana === 'semana' ? 'activo' : ''}" data-a="seg" data-v="semana">📅 Cierre</button>
      <button role="tab" class="${ui.segSemana === 'progreso' ? 'activo' : ''}" data-a="seg" data-v="progreso">📈 Progreso</button>
    </div>
    ${ui.segSemana === 'semana' ? vistaCierre() : vistaProgreso()}
  </main>`;
}

const GLIFO = { avance: '●', algo: '◐', pausa: '☾' };

function vistaCierre() {
  const id = semanaActualId();
  const sem = E.semanas[id] || { dims: {}, notas: {} };
  const c = L.conteoSemana(E, id);
  const sug = L.sugerenciasSemana(c);
  const esFutura = L.diasDeSemanaId(id)[0] > hoy();
  const dias = L.diasDeSemanaId(id);
  const filas = L.DIMS.map(dm => {
    const actual = sem.dims?.[dm.id];
    const ctx = L.contextoDim(dm.id, c);
    const nota = sem.notas?.[dm.id] || '';
    return `<div class="dim">
      <div class="dim-cab"><strong><span aria-hidden="true">${D.ICONO_DIM[dm.id]}</span> ${esc(dm.nombre)}</strong><span class="suave">${esc(ctx)}</span></div>
      <div class="fila3">${Object.entries(L.ESTADOS_DIM).map(([k, v]) => `<button class="btn est est-${k} ${actual === k ? 'activo' : ''} ${sug[dm.id] === k && actual !== k ? 'sugerida' : ''}" data-a="marcarDim" data-dim="${dm.id}" data-v="${k}" aria-pressed="${actual === k}">${GLIFO[k]} ${k === 'pausa' ? 'Pausa' : v.nombre}${sug[dm.id] === k ? '<span class="sr"> (sugerido)</span>' : ''}</button>`).join('')}</div>
      ${ui.notaAbierta === dm.id || nota ? `<input class="campo" data-campo="nota" data-dim="${dm.id}" value="${esc(nota)}" placeholder="Nota (opcional)">` : `<button class="enlace chico" data-a="abrirNota" data-dim="${dm.id}">+ nota</button>`}
    </div>`;
  }).join('');
  const etiquetas = [['terreno', 'Terreno'], ['investigacion', 'Investigación'], ['personas', 'Personas'], ['otra', 'Otra']];
  const etiq = k => `<div class="chips">${etiquetas.map(([v, t]) => `<button class="chip ${sem[k]?.etiqueta === v ? 'hecho' : ''}" data-a="etiquetaEnergia" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const activos = E.siEntonces.filter(s => s.activo);
  const opcionales = `
    <section class="tarjeta">
      <h3>🏆 Logro de la semana <span class="suave">+10 m</span></h3>
      <input class="campo" data-campo="logro" value="${esc(sem.logro || '')}" placeholder="Un hecho tuyo">
      <h3>⚡ Me dio energía <span class="suave">+5 m con las dos</span></h3>
      <input class="campo" data-campo="energiaMas" value="${esc(sem.energiaMas?.texto || '')}" placeholder="Actividad">
      ${etiq('energiaMas')}
      <h3>😮 Me la quitó</h3>
      <input class="campo" data-campo="energiaMenos" value="${esc(sem.energiaMenos?.texto || '')}" placeholder="Actividad">
      ${etiq('energiaMenos')}
      <h3>🔍 ¿Notaste alguna de estas formas de hablarte? <span class="suave">opcional · sin puntaje</span></h3>
      <div class="chips">${D.PATRONES.map(p => `<button class="chip ${(sem.patrones || []).includes(p.id) ? 'hecho' : ''}" data-a="patron" data-id="${p.id}" title="${esc(p.ejemplo)}">${esc(p.nombre)}</button>`).join('')}</div>
      <details><summary>Ver ejemplos</summary><ul class="lista">${D.PATRONES.map(p => `<li><span><strong>${esc(p.nombre)}:</strong> ${esc(p.ejemplo)}</span></li>`).join('')}</ul></details>
      ${durezaSemana(id)}
      <h3>🍽️ Menú de esta semana <span class="suave">3 a 5</span></h3>
      <div class="chips">${FICHAS_ORDEN.map(t => `<button class="chip ${(sem.menu || []).includes(t) ? 'hecho' : ''}" data-a="menu" data-tipo="${t}">${D.FICHAS[t].icono} ${esc(D.FICHAS[t].corto)}</button>`).join('')}</div>
      <h3>🔁 Si-entonces</h3>
      ${activos.map(s => `<div class="dim"><p>Si ${esc(s.si)} → ${esc(s.entonces)}</p><p class="etiqueta">¿Te sirvió?</p>
        <div class="fila3">${[['si', 'Sí'], ['aMedias', 'A medias'], ['noLoUse', 'No lo usé']].map(([v, t]) => `<button class="btn ${s.utilidad?.find(u => u.semana === id)?.valor === v ? 'activo' : ''}" data-a="utilidadSi" data-id="${s.id}" data-v="${v}">${t}</button>`).join('')}</div></div>`).join('')}
      <button class="btn ancho" data-a="irPagina" data-p="siEntonces">${activos.length ? 'Cambiar' : 'Elegir'} si-entonces</button>
    </section>`;
  return `
    <div class="selector">
      <button class="btn cuadrado" data-a="semanaNav" data-d="-1" aria-label="Semana anterior">‹</button>
      <div class="selector-centro"><strong>Semana ${Number(id.split('-W')[1])}</strong><span class="suave">${esc(fmtDia(dias[0]))} – ${esc(fmtDia(dias[6]))}</span>
        <span class="metros-sem">${sem.cerrada ? `✓ cerrada · +${L.energiaSemana(sem)} ⚡` : `abierta · al cerrarla: +${L.energiaSemana({ ...sem, cerrada: true })} ⚡`}</span></div>
      <button class="btn cuadrado" data-a="semanaNav" data-d="1" aria-label="Semana siguiente" ${esFutura ? 'disabled' : ''}>›</button>
    </div>
    <div class="tarjeta-cab"><h3>¿Cómo te fue esta semana en cada área?</h3>${botonAyuda('semana')}</div>
    <p class="suave">● Avancé · ◐ Algo · ☾ Pausa elegida. El borde punteado es una sugerencia según lo que registraste.</p>
    ${filas}
    <button class="btn ancho" data-a="toggleOpcionales">${ui.verOpcionales ? 'Ocultar extras' : '＋ Logro, energía, menú y si-entonces'}</button>
    ${ui.verOpcionales ? opcionales : ''}
    <div class="pegado"><button class="btn primario ancho" data-a="cerrarSemana">${sem.cerrada ? 'Guardar cambios' : 'Cerrar semana'}</button></div>`;
}

function durezaSemana(id) {
  let n = 0;
  for (const f of L.diasDeSemanaId(id)) if (['algo', 'si', 'poco', 'bastante'].includes(E.dias[f]?.dureza)) n++;
  const sem = E.semanas[id] || {};
  return `${n ? `<p class="suave">Esta semana lo notaste ${n} ${n === 1 ? 'día' : 'días'}. Darte cuenta a tiempo es justamente el trabajo.</p>` : ''}
    <label class="etiqueta" for="tratoJusto">¿En qué momento te trataste con trato justo esta semana?</label>
    <input class="campo" data-campo="tratoJusto" id="tratoJusto" value="${esc(sem.tratoJusto || '')}" placeholder="Opcional">`;
}

function vistaProgreso() {
  const actual = L.semanaISO(hoy()).id;
  const ids = Array.from({ length: 12 }, (_, i) => L.semanaAnterior(actual, 11 - i));
  const foco = D.FOCO_TRIMESTRE[L.trimestre(hoy())];
  const p = L.progreso(E);
  const filas = L.DIMS.map(dm => `<div class="hm-etq">${D.ICONO_DIM[dm.id]} ${esc(dm.nombre)}</div>` + ids.map(id => {
    const e = E.semanas[id]?.dims?.[dm.id];
    return `<div class="hm-celda ${e ? 'hm-' + e : ''}" title="${esc(dm.nombre)} · ${id}: ${e ? L.ESTADOS_DIM[e].nombre : 'sin marcar'}">${e ? GLIFO[e] : ''}</div>`;
  }).join('')).join('');
  return `
    <div class="stats">
      <div class="stat"><span class="stat-n">${fmtNum(p.altitud)}</span><span class="stat-l">m de altitud</span></div>
      <div class="stat"><span class="stat-n">${p.semanasRegistradas}</span><span class="stat-l">semanas registradas</span></div>
      <div class="stat"><span class="stat-n">${E.mapa.hexRevelados.length}</span><span class="stat-l">casillas descubiertas</span></div>
    </div>
    ${p.proxima ? `<p class="suave centro-txt">Próxima cumbre: ${esc(p.proxima.nombre)} · faltan ${fmtNum(p.proxima.altitud - p.altitud)} m</p>` : ''}
    <h3>Últimas 12 semanas</h3>
    <div class="heatmap" role="img" aria-label="Estado de cada dimensión en las últimas 12 semanas">
      <div></div>${ids.map(id => `<div class="hm-col">${Number(id.split('-W')[1])}</div>`).join('')}
      ${filas}
    </div>
    <p class="leyenda"><span><span class="hm-celda hm-avance">●</span> Avancé</span><span><span class="hm-celda hm-algo">◐</span> Algo</span><span><span class="hm-celda hm-pausa">☾</span> Pausa</span><span><span class="hm-celda"></span> Sin marcar</span></p>
    <h3>🧭 Foco: ${esc(foco.nombre.toLowerCase())}</h3>
    <dl class="foco"><dt>💼 Trabajo</dt><dd>${esc(foco.trabajo)}</dd><dt>📖 Estudio</dt><dd>${esc(foco.estudio)}</dd><dt>⛰️ Montaña y deporte</dt><dd>${esc(foco.montana)}</dd><dt>🤝 Gente</dt><dd>${esc(foco.gente)}</dd></dl>
    <h3>📝 Resumen para tu consolidación <span class="suave">días 1 y 15</span></h3>
    <div class="fila2"><button class="btn" data-a="cierre" data-n="2">2 semanas</button><button class="btn" data-a="cierre" data-n="4">4 semanas</button></div>
    ${ui.textoCierre ? `<textarea class="campo alto" readonly>${esc(ui.textoCierre)}</textarea>
      <div class="fila2"><button class="btn" data-a="copiarCierre">Copiar</button><button class="btn" data-a="descargarCierre">Descargar .txt</button></div>` : ''}`;
}

// ───────────────────────── Atlas ─────────────────────────
function vistaAtlas() {
  const seg = ui.segAtlas || 'planes';
  const cab = `<div class="segmentos cuatro" role="tablist">
      ${[['planes', '📚 Planes'], ['cuaderno', '📓 Cuaderno'], ['pensar', '🧠 Pensar'], ['mirarme', '💭 Mirarme']].map(([k, t]) => `<button role="tab" class="${seg === k ? 'activo' : ''}" data-a="segAtlas" data-v="${k}">${t}</button>`).join('')}
    </div>`;
  if (seg === 'cuaderno') return `<main class="pantalla con-nav">${cab}${vistaCuaderno()}</main>`;
  if (seg === 'pensar') return `<main class="pantalla con-nav">${cab}${vistaPensar()}</main>`;
  if (seg === 'mirarme') return `<main class="pantalla con-nav">${cab}${vistaMirarme()}</main>`;
  return vistaPlanes(cab);
}

const COLOR_BLOQUE = { 'P1-B1': '#8e5a3c', 'P1-B2': '#3f6b8a', 'P1-B3': '#7a3f5c', 'P1-B4': '#3f7a5a', 'P1-B5': '#8a6d2f',
  'P2-B1': '#5a4a8a', 'P2-B2': '#8a3f3f', 'P2-B3': '#3f7a7a', 'P2-B4': '#6d7a3f', 'P2-B5': '#4a5a6d',
  'P3-B1': '#7a5a3f', 'P3-B2': '#3f6d5a', 'P3-B3': '#5a6d8a' };

function datosCielo() {
  const cons = Object.entries(BLOQUES_TODOS).filter(([bid]) => /^P[123]-/.test(bid)).map(([bid, b]) => ({
    id: bid, nombre: b.nombre,
    estrellas: PLANES_TODOS.filter(p => p.bloque === bid).map(p => ({ id: p.id, fecha: E.aldeas[p.id]?.fecha || null, estado: E.perfil.aldeaActual === p.id ? 'actual' : E.aldeas[p.id] ? 'vista' : 'pendiente' })),
  }));
  return { constelaciones: cons, hilos: (E.hilos || []).map(h => [h.a, h.b]) };
}
function cielo2D() {
  const d = datosCielo();
  return `<div class="cielo2d">${d.constelaciones.map(c => `<div class="c2d"><span class="c2d-nom">${esc(c.nombre)}</span><svg viewBox="0 0 ${c.estrellas.length * 24} 28" aria-hidden="true">${c.estrellas.map((e, i) => `${i ? `<line x1="${i * 24 - 12}" y1="${14 + ((i - 1) % 2 ? 5 : -5)}" x2="${i * 24 + 12}" y2="${14 + (i % 2 ? 5 : -5)}" class="${e.estado !== 'pendiente' && c.estrellas[i - 1].estado !== 'pendiente' ? 'on' : ''}"/>` : ''}<circle cx="${i * 24 + 12}" cy="${14 + (i % 2 ? 5 : -5)}" r="${e.estado === 'pendiente' ? 1.6 : 4}" class="${e.estado}" data-a="verAldea" data-id="${e.id}"/>`).join('')}</svg></div>`).join('')}</div>`;
}
let cielo = null, cargandoCielo = null;
async function montarCielo() {
  const el = document.getElementById('observatorio');
  if (!el) return;
  try {
    if (!cielo) {
      cargandoCielo ||= import('./observatorio.js');
      const mod = await cargandoCielo;
      cielo ||= mod.crearObservatorio({ onEstrella: id => A.verAldea({ id }), reducir: () => !!E.perfil.reducirEfectos });
    }
    const actual = document.getElementById('observatorio');
    if (!actual) return;
    cielo.montar(actual);
    cielo.actualizar(datosCielo());
  } catch (err) { console.error(err); sin3d = true; render(); }
}

function ensayo(n) {
  const hecho = E.ensayos?.[n];
  const tit = n === 1 ? 'Tu ensayo: libertad, voluntad y destino' : 'Tu ensayo: poder, territorio y comunidad';
  return `<button class="volumen-propio ${hecho ? 'hecho' : ''}" data-a="ensayoHecho" data-n="${n}">
    <span class="vol-ic">${hecho ? '📕' : '📖'}</span><span><strong>${tit}</strong><small>${hecho ? `Escrito el ${esc(fmtDia(hecho))}. Un libro tuyo en tu biblioteca.` : 'El volumen que escribes tú al final del plan. Tócalo cuando lo termines.'}</small></span></button>`;
}

function vistaPlanes(cab) {
  const todos = PLANES_TODOS.filter(p => p.plan <= 3);
  // hilo dorado: el camino recorrido en orden por los dos planes
  const estante = n => Object.entries(BLOQUES_TODOS).filter(([bid]) => bid.startsWith(`P${n}-`)).map(([bid, b]) => {
    const aldeas = todos.filter(p => p.bloque === bid);
    return `<section class="estante">
      <div class="tarjeta-cab"><h3>${esc(b.nombre)}</h3></div>
      <p class="pregunta">${esc(b.pregunta)}</p>
      <div class="repisa">${aldeas.map((p, i) => {
        const leido = !!E.aldeas[p.id];
        const enCurso = E.perfil.aldeaActual === p.id;
        const alto = 92 + ((p.semana * 37) % 5) * 7;
        return `<button class="libro ${leido ? 'leido' : ''} ${enCurso ? 'en-curso' : ''}" style="--c:${COLOR_BLOQUE[bid] || '#666'};height:${alto}px" data-a="verAldea" data-id="${p.id}" aria-label="Semana ${p.semana}: ${esc(p.tema)}${leido ? ', leído' : ''}">
          <span class="lomo-num">${p.semana}</span><span class="lomo-txt">${esc(p.tema)}</span></button>`;
      }).join('')}</div>
      <div class="tabla-estante"></div>
    </section>`;
  }).join('');
  return `
  <main class="pantalla con-nav atlas">
    ${cab}
    <div class="tarjeta-cab"><h2>📚 Tu biblioteca</h2>${botonAyuda('atlas')}</div>
    <section class="observatorio-marco">
      <div class="obs-cab"><span>OBSERVATORIO</span><span>GIRA CON EL DEDO</span></div>
      ${usar3D() ? '<div id="observatorio" class="observatorio"><p class="cargando3d">Abriendo el cielo…</p></div>' : cielo2D()}
      <p class="obs-pie">Cada semana que recorres enciende una estrella. Toca una estrella para abrirla.</p>
    </section>
    ${tarjetaEstaSemana(false, true)}
    <h2>Libertad, voluntad y destino</h2>
    ${estante(1)}
    ${ensayo(1)}
    <h2>Poder, territorio y comunidad</h2>
    ${estante(2)}
    ${ensayo(2)}
    <h2>🏔️ Torres del Paine <span class="suave">a tu ritmo</span></h2>
    ${estante(3)}
  </main>`;
}

// ───────────────────────── Cerros, bitácora objetiva y pieza (§29) ─────────────────────────
const fmtH = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
const fmtDec = n => String(Math.round(n * 10) / 10).replace('.', ',');
const numCampo = id => { const v = parseFloat((document.getElementById(id)?.value || '').replace(',', '.')); return Number.isFinite(v) ? v : null; };
const cerroPorId = id => C.CERROS.find(c => c.id === id);
const previosCerro = () => { const max = Math.max(0, ...C.CERROS.filter(c => c.hecho).map(c => c.nivel)); return Array.from({ length: Math.max(0, max - 1) }, (_, i) => i + 1); };
const nivelCerro = () => M.nivelActual(E.salidas, C.CERROS, previosCerro(), hoy());
const cerroHecho = c => !!c.hecho || E.salidas.some(s => s.cerroId === c.id);
const aprox = (c, k) => ((c.aprox || []).includes(k) ? '≈' : '');
const datosCerro = c => `${aprox(c, 'km')}${fmtDec(c.km)} km · +${aprox(c, 'desnivel')}${fmtNum(c.desnivel)} m · cumbre ${aprox(c, 'altitud')}${fmtNum(c.altitud)} m${c.dias ? ` · ${c.dias} días` : ''}`;

function chips(k, opciones, actual, multi = false) {
  return `<div class="chips">${opciones.map(([v, t]) => {
    const on = multi ? (actual || []).includes(String(v)) : actual != null && String(actual) === String(v);
    return `<button class="chip ${on ? 'activo' : ''}" data-a="${multi ? 'pickMulti' : 'pick'}" data-k="${k}" data-v="${v}">${multi ? (on ? '✅ ' : '⬜ ') : ''}${t}</button>`;
  }).join('')}</div>`;
}

function fichaCerro(c) {
  const fp = M.factorPersonal(E.salidas);
  const h = M.horasEstimadas(c, fp);
  return `<div class="cerro-ficha">
    <p><strong>${esc(c.nombre)}</strong> · ${esc(c.lugar)}<br><span class="suave">${datosCerro(c)} · ${esc(C.TECNICA[c.tecnica])}</span></p>
    <p>🚌 ${esc(c.acceso)}</p>
    <p>💧 ${typeof c.agua === 'number' ? `Lleva al menos ${fmtDec(c.agua)} L (estimación; con calor, más).` : `Agua: ${esc(c.agua)}.`}</p>
    <p>📅 ${esc(c.epoca)}</p>
    <p>⏱️ En movimiento, con ${fp ? `tu ritmo (${fmtDec(fp)} × Naismith)` : 'un ritmo inicial de 1,5 × Naismith'}: <strong>${fmtH(h)}</strong>${c.dias ? ' por día' : ''}, más descansos.${c.horas ? ` La fuente dice ${esc(c.horas)} h.` : ''}</p>
    ${c.nota ? `<p class="aviso-suave">${esc(c.nota)}</p>` : ''}
    <p class="suave"><a href="${esc(c.fuente)}" target="_blank" rel="noopener">Fuente</a> · ≈ = cifra estimada · confirma horarios antes de ir.</p>
  </div>`;
}

function listaPrep(titulo, items) {
  const medibles = items.filter(i => i.ok !== null);
  return `<section class="tarjeta"><div class="tarjeta-cab"><h3>${titulo}</h3><span class="suave">${medibles.filter(i => i.ok).length}/${medibles.length}</span></div>
    <ul class="checklist">${items.map(i => `<li class="${i.ok ? 'ok' : ''}"><span>${i.ok ? '✅' : i.ok === null ? '🧭' : '⬜'}</span><div>${esc(i.texto)}<small>${esc(i.actual)}</small></div></li>`).join('')}</ul></section>`;
}

function vistaMontana() {
  const n = nivelCerro();
  const rec = M.recomendado(E.salidas, C.CERROS, previosCerro(), hoy());
  const p = M.perfil(E.salidas);
  const prep = M.preparacion(E.salidas, C.CERROS, { hoy: hoy(), cursoInvernal: !!E.montana?.cursoInvernal?.hecho, pesoO: E.montana.pesoO });
  const pend = E.salidas.filter(s => !s.recuperacion && s.fecha < hoy());
  const niveles = [...new Set(C.CERROS.map(c => c.nivel))];
  return `<main class="pantalla con-nav">${cabeceraPagina('Cerros y preparación')}
    <section class="tarjeta destacada"><h3>⛰️ Nivel ${n} · ${C.NIVELES_CERRO[n]}</h3>
      <p class="suave">Subes de nivel con 2 salidas buenas de tu nivel en los últimos 6 meses: esfuerzo ≤ 7, sin molestia moderada y bien al día siguiente. La velocidad no cuenta.</p>
      ${rec ? `<p class="etiqueta">Próxima salida recomendada</p>${fichaCerro(rec)}<button class="btn primario ancho" data-a="abrirSheet" data-tipo="salidaPreparar" data-clave="${rec.id}">🧭 Preparar esta salida</button>` : ''}
    </section>
    ${pend.length ? `<section class="tarjeta"><h3>🌅 ¿Cómo amaneciste después?</h3><p class="suave">Un dato observable: cómo estabas a las 24 horas.</p>
      ${pend.map(s => `<p><strong>${esc(cerroPorId(s.cerroId)?.nombre || (s.cerroId === 'carga' ? 'Caminata con mochila' : 'Salida'))}</strong> · ${esc(fmtDia(s.fecha))}</p>
      <div class="chips">${[['lista', '💪 Listo para caminar'], ['rigidez', '🙂 Rigidez leve'], ['limitante', '🤕 Molestia que limita']].map(([v, t]) => `<button class="chip" data-a="recuperacion" data-id="${s.id}" data-v="${v}">${t}</button>`).join('')}</div>`).join('')}</section>` : ''}
    <section class="tarjeta"><h3>📏 Tus datos (máximos)</h3>
      <div class="cifras">
        <div><strong>${fmtNum(p.desnivel)} m</strong><small>desnivel en una salida</small></div>
        <div><strong>${fmtDec(p.km)} km</strong><small>distancia</small></div>
        <div><strong>${fmtNum(p.altitud)} m</strong><small>altitud</small></div>
        <div><strong>${fmtDec(p.mochila)} kg</strong><small>mochila</small></div>
        <div><strong>${p.dias}</strong><small>días seguidos</small></div>
        <div><strong>${p.factor ? fmtDec(p.factor) + '×' : '—'}</strong><small>tu ritmo / Naismith</small></div>
      </div>
      <p class="suave">Tu ritmo sirve para planificar horarios, no para competir: 1× es el tiempo teórico de Naismith (5 km por hora + 1 hora cada 600 m de subida), sin descansos.</p>
    </section>
    <h2>¿Estoy listo? <span class="suave">solo con hechos</span></h2>
    ${listaPrep('🧗 Cerro La Cruz', prep.laCruz)}
    ${listaPrep('🏔️ Sierra de Ramón integral', prep.sierra)}
    ${listaPrep('🏕️ Circuito O', prep.circuitoO)}
    <section class="tarjeta"><label class="etiqueta" for="pesoO">Peso de tu mochila del Circuito O (kg)</label>
      <p class="suave">Parte con 12 (estimación con carpa y comida). Cuando la pesques en una balanza, pon el peso real.</p>
      <div class="fila2"><input class="campo" id="pesoO" type="number" inputmode="decimal" step="0.5" value="${E.montana.pesoO}"><button class="btn" data-a="guardarPesoO">Guardar</button></div></section>
    <h2>Escalera de cerros <span class="suave">transporte público</span></h2>
    ${niveles.map(nv => `<section class="tarjeta ${nv > n + 1 ? 'apagada' : ''}"><h3>Nivel ${nv} · ${C.NIVELES_CERRO[nv]}</h3>
      ${C.CERROS.filter(c => c.nivel === nv).map(c => `<details class="cerro"><summary>${cerroHecho(c) ? '✅' : nv <= n ? '⛰️' : '🔒'} ${esc(c.nombre)} <span class="suave">${datosCerro(c)}</span></summary>${fichaCerro(c)}
        <button class="btn ancho" data-a="abrirSheet" data-tipo="salidaPreparar" data-clave="${c.id}">🧭 Preparar</button></details>`).join('')}</section>`).join('')}
    <h2>Bitácora de salidas</h2>
    ${E.salidas.length ? [...E.salidas].reverse().map(s => { const c = cerroPorId(s.cerroId); const f = M.factor(s); return `<details class="tarjeta"><summary>${esc(fmtDia(s.fecha))} · ${esc(c?.nombre || (s.cerroId === 'carga' ? '🎒 Caminata con mochila' : s.nombre || 'Salida'))}</summary>
      <p>${fmtDec(s.km || 0)} km · +${fmtNum(s.desnivel || 0)} m · ${fmtNum(s.altitud || 0)} m · ${s.dias || 1} día(s) · mochila ${fmtDec(s.mochilaKg || 0)} kg</p>
      <p>⏱️ ${s.minMov ? fmtH(s.minMov / 60) + ' en movimiento · ' : ''}${s.minTotal ? fmtH(s.minTotal / 60) + ' en total' : ''}${f ? ` · ritmo ${fmtDec(f)}×` : ''}</p>
      <p>💧 ${s.aguaL ? fmtDec(s.aguaL) + ' L, ' : ''}${esc({ sobro: 'sobró', justo: 'justo', falto: 'faltó' }[s.aguaAlcanzo] || '')} · clima ${esc(s.clima || '—')} · esfuerzo ${s.esfuerzo ?? '—'}/10 · molestia ${esc(s.molestia || '—')} · a las 24 h: ${esc(s.recuperacion || 'pendiente')}</p>
      ${s.funciono ? `<p><strong>Funcionó:</strong> ${esc(s.funciono)}</p>` : ''}${s.cambiaria ? `<p><strong>Cambiaría:</strong> ${esc(s.cambiaria)}</p>` : ''}${s.kitNota ? `<p><strong>Faltó o sobró:</strong> ${esc(s.kitNota)}</p>` : ''}
      <button class="enlace" data-a="borrarSalida" data-id="${s.id}">Borrar esta salida</button></details>`; }).join('') : '<p class="suave">Todavía no hay salidas anotadas. Toca ⛰️ Cerro en el registro al volver.</p>'}
  </main>`;
}

// Campamento base: la pieza
const ESTADOS_ZONA = { caos: '🌪️ Caos', transitable: '🚶 Transitable', ordenada: '✨ Ordenada' };
function faseActualPieza() {
  const pz = E.pieza;
  if (pz.aterrizajes.length < C.MISIONES_ORDEN.aterrizajes.length && !pz.saltarAterrizajes) return 'aterrizajes';
  if (pz.zonas.cama === 'caos') return 'rescate';
  if (C.ZONAS_PIEZA.some(z => (pz.zonas[z.id] || 'caos') === 'caos')) return 'zonas';
  return 'mantencion';
}
function misionSugerida(fase) {
  const lista = C.MISIONES_ORDEN[fase] || C.MISIONES_ORDEN.zonas;
  return lista[(E.pieza.misiones || 0) % lista.length];
}
const MOMENTOS_PIEZA = {
  llegar: 'Al llegar: deja la mochila y la ropa de calle en el gancho de la puerta, antes de sentarte.',
  noche: 'Al cambiarte de noche: lo sucio al canasto junto a la cama, lo que sirve al gancho. Nunca a la cama.',
  buscar: 'Al buscar qué ponerte: lo que descartas vuelve a la caja abierta, no a la cama.',
  ropaLimpia: 'Cuando llega ropa limpia: a la caja abierta sin doblar, el mismo día.',
};

// ───────────────────────── Etapa 3: estudio (DISENO_JUEGO.md §34) ─────────────────────────
const diaSemana = f => new Date(f + 'T12:00:00').getDay();
const semanaTipo = () => E.perfil.semanaTipo || D.SEMANA_TIPO;
// Fichas que "tocan" ese día según la semana tipo (más Duolingo, que va todos los días).
function hoyToca(f, todas) {
  const t = semanaTipo()[diaSemana(f)] || { fichas: [] };
  let lista = (t.fichas || []).filter(x => todas.includes(x));
  if ((t.fichas || []).includes('curso') && !todas.includes('curso') && todas.includes('aldea')) lista = ['aldea', ...lista]; // sin curso vigente: lectura
  return [...new Set([...lista, ...D.DIARIO])].filter(x => todas.includes(x));
}
const paginas = () => Object.entries(E.aldeas).filter(([, a]) => a?.cuaderno && (a.cuaderno.idea || a.cuaderno.donde || a.cuaderno.desacuerdo));
const autorDe = p => (p.texto || '').split(/[,;:«(]/)[0].trim() || p.tema;
function preguntasSugeridas(p) {
  return [
    `¿Cuál es la idea central de «${p.tema}»?`,
    `¿Dónde ves «${p.tema}» en Chile o en ${p.libre ? 'tu experiencia' : 'la obra de esa semana'}?`,
    `¿Qué le criticarías a ${autorDe(p)}?`,
  ];
}
function cuadernoDe(id) {
  const c = E.aldeas[id]?.cuaderno;
  if (!c) return '<p class="suave">Esta semana aún no tiene página en el cuaderno.</p>';
  return `<div class="pagina-cuaderno">${c.idea ? `<p><strong>Idea:</strong> ${esc(c.idea)}</p>` : ''}${c.donde ? `<p><strong>Dónde la veo:</strong> ${esc(c.donde)}</p>` : ''}${c.desacuerdo ? `<p><strong>No estoy de acuerdo:</strong> ${esc(c.desacuerdo)}</p>` : ''}${c.fuente ? `<p><strong>Fuente:</strong> ${esc(c.fuente)}</p>` : ''}${c.critico ? `<p><strong>Mejor crítico:</strong> ${esc(c.critico)}</p>` : ''}</div>`;
}
const nombreSemana = id => { const p = planDe(id); return p ? `P${p.plan}·S${p.semana} ${p.tema}` : id; };

function vistaCuaderno() {
  const pags = paginas().sort((a, b) => (b[1].cuaderno.fecha || '').localeCompare(a[1].cuaderno.fecha || ''));
  const cursos = E.cursos || [];
  const hilosOk = pags.length >= 3;
  return `<div class="tarjeta-cab"><h2>📓 Cuaderno</h2></div>
    <p class="suave">Todo lo que has estudiado en un lugar: páginas, cambios de opinión, conexiones, cursos e inglés. Es la base de tus dos ensayos.</p>
    <div class="fila2"><button class="btn" data-a="abrirSheet" data-tipo="cambio">🔄 Cambié de opinión</button>
      <button class="btn" data-a="abrirSheet" data-tipo="hilo">🧵 Conectar dos semanas</button></div>
    ${hilosOk && !(E.hilos || []).length ? '<p class="suave">Ya tienes 3 páginas: buen momento para buscar qué une dos semanas.</p>' : ''}
    ${RP.hayRepaso(E.repaso || [], hoy()) ? '<button class="btn primario ancho" data-a="abrirSheet" data-tipo="repaso">🧠 Repaso de hoy</button>' : ''}
    <h3>✍️ Hacia los ensayos</h3>
    ${[1, 2].map(n => { const fe = (E.ensayoFicha || {})[n] || {}; return `<details class="tarjeta"><summary>Ficha del ensayo ${n} ${n === 1 ? '(S24: Ymir, Eren y Mikasa)' : '(S22: tu caso chileno)'}</summary>
      ${n === 2 ? `<label class="mini">Caso chileno<input class="campo" data-campo="ensayo" data-n="${n}" data-k="caso" value="${esc(fe.caso || '')}"></label>` : ''}
      <label class="mini">Tres autores candidatos<input class="campo" data-campo="ensayo" data-n="${n}" data-k="autores" value="${esc(fe.autores || '')}" placeholder="Se pueden cambiar mientras lees"></label>
      <label class="mini">Tesis tentativa<textarea class="campo" rows="2" data-campo="ensayo" data-n="${n}" data-k="tesis">${esc(fe.tesis || '')}</textarea></label></details>`; }).join('')}
    ${Object.entries(BLOQUES_TODOS).filter(([bid]) => /^P[12]-/.test(bid) && PLANES_TODOS.some(p => p.bloque === bid && E.aldeas[p.id]?.cuaderno)).map(([bid, b]) => `<details class="tarjeta"><summary>Cierre de bloque · ${esc(b.nombre)}</summary><p class="pregunta">${esc(b.pregunta)}</p>
      <textarea class="campo" rows="4" data-campo="cierreBloque" data-b="${bid}" placeholder="Tu respuesta en 3 a 5 líneas (opcional)">${esc((E.cierresBloque || {})[bid] || '')}</textarea></details>`).join('')}
    <h3>Páginas</h3>
    ${pags.length ? pags.map(([id, a]) => `<details class="tarjeta"><summary>${esc(nombreSemana(id))} <span class="suave">· ${esc(fmtDia(a.cuaderno.fecha || hoy()))}</span></summary>${cuadernoDe(id)}
      <button class="enlace" data-a="verAldea" data-id="${id}">Abrir la semana</button></details>`).join('') : '<p class="suave">Abre una semana del Atlas y toca «📓 Escribir la página del cuaderno». Basta una línea por campo.</p>'}
    ${(E.cambios || []).length ? `<h3>🔄 Cambié de opinión</h3>${[...E.cambios].reverse().map(c => `<section class="tarjeta sello"><p><strong>Antes pensaba:</strong> ${esc(c.antes)}</p><p><strong>Ahora pienso:</strong> ${esc(c.ahora)}</p>${c.porque ? `<p><strong>Por qué:</strong> ${esc(c.porque)}</p>` : ''}<p class="suave">${esc(fmtDia(c.fecha))}${c.aldea ? ` · ${esc(nombreSemana(c.aldea))}` : ''}</p></section>`).join('')}` : ''}
    ${(E.hilos || []).length ? `<h3>🧵 Conexiones</h3><ul class="lista">${[...E.hilos].reverse().map(h => `<li><span><strong>${esc(nombreSemana(h.a))}</strong> ↔ <strong>${esc(nombreSemana(h.b))}</strong><br>${esc(h.texto)}</span></li>`).join('')}</ul>` : ''}
    <h3>🎓 Cursos</h3>
    ${cursos.length ? `<ul class="lista">${cursos.map(c => `<li><span>${esc(c.titulo)} <span class="suave">· ${c.modulos.filter(m => m.hecho).length} de ${c.modulos.length} módulos</span></span></li>`).join('')}</ul>` : '<p class="suave">Sin cursos todavía.</p>'}
    <button class="enlace" data-a="irMochila" data-p="cursos">Ir a Mochila › Cursos</button>
    <h3>🦉 Inglés</h3><p>Duolingo nivel ${fmtNivel(nivelIngles())}${ritmoIngles()}</p>
    <h3>📄 Torpedos para los ensayos</h3>
    <div class="fila2"><button class="btn" data-a="exportarTorpedo" data-plan="1">Ensayo 1 · plan 1</button><button class="btn" data-a="exportarTorpedo" data-plan="2">Ensayo 2 · ambos planes</button></div>
    <p class="suave">El torpedo junta tu ficha del ensayo, tus cierres de bloque, tus páginas, conexiones y cambios de opinión. El del ensayo 2 cruza los dos planes, como pide METAS.</p>`;
}

function vistaSemanaTipo() {
  const st = semanaTipo();
  return `<main class="pantalla con-nav">${cabeceraPagina('Semana tipo')}
    <p class="suave">Anclas por día, no horarios. En «Hoy» verás primero lo que toca ese día. Si no lo haces, no pasa nada: es una guía, no una deuda. Duolingo va todos los días.</p>
    ${[1, 2, 3, 4, 5, 6, 0].map(n => `<section class="tarjeta"><h3>${D.NOMBRE_DIA[n][0].toUpperCase() + D.NOMBRE_DIA[n].slice(1)}</h3>
      <p class="suave">${esc(st[n]?.ancla || '')}</p>
      <div class="chips">${FICHAS_ORDEN.map(t => `<button class="chip ${(st[n]?.fichas || []).includes(t) ? 'activo' : ''}" data-a="semanaTipoFicha" data-n="${n}" data-t="${t}">${D.FICHAS[t].icono} ${esc(D.FICHAS[t].corto)}</button>`).join('')}</div></section>`).join('')}
    <button class="enlace" data-a="semanaTipoReiniciar">Volver a la semana tipo original</button>
  </main>`;
}

// ───────────────────────── Etapa 4: Circuito O (DISENO_JUEGO.md §35.2) ─────────────────────────
function circuito() {
  const c = (E.circuito ||= {});
  c.presupuesto ||= C.CIRCUITO_O.presupuesto.map(p => ({ ...p }));
  c.equipo ||= C.CIRCUITO_O.equipo.flatMap(g => g.items.map(n => ({ nombre: n, cat: g.cat, tengo: false, costo: 0 })));
  c.reservas ||= C.CIRCUITO_O.reservas.map(n => ({ nombre: n, estado: 'pendiente' }));
  return c;
}
const ahorradoO = () => Object.values(E.dias).reduce((s, d) => s + (d.acciones || []).filter(x => x.tipo === 'ahorroO').reduce((t, x) => t + (x.datos?.monto || 0), 0), 0);
function vistaCircuito() {
  const c = circuito(), D0 = C.CIRCUITO_O;
  const total = c.presupuesto.reduce((s, p) => s + (Number(p.monto) || 0), 0);
  const meta = c.meta || total, ahorrado = ahorradoO();
  const pct = Math.min(100, Math.round((ahorrado / Math.max(1, meta)) * 100));
  const meses = Math.max(0, Math.round((new Date(D0.fechaViaje) - new Date(hoy())) / 2.63e9));
  const mes = f => { const [y, m] = f.split('-'); return ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(m) - 1] + ' ' + y; };
  const ahoraMes = hoy().slice(0, 7);
  return `<main class="pantalla con-nav">${cabeceraPagina('Circuito O')}
    <section class="tarjeta destacada"><h3>🏕️ ${esc(D0.ruta)}</h3><p class="suave">Faltan unos ${meses} meses. Datos de la temporada 2026-27: cambian cada año, verifícalos antes de pagar.</p></section>
    <section class="tarjeta"><h3>🗓️ Hitos <span class="suave">una guía, no plazos</span></h3><ul class="checklist">${D0.hitos.map(h => `<li><span>${h.fecha === ahoraMes ? '📍' : '·'}</span><div><strong>${mes(h.fecha)}</strong> · ${esc(h.texto)}</div></li>`).join('')}</ul></section>
    <section class="tarjeta"><h3>💰 Ahorro</h3>
      <p><strong>${fmtPeso(ahorrado)}</strong> de ${fmtPeso(meta)}</p>
      <div class="barra-item"><span style="width:${pct}%"></span></div>
      <div class="fila2"><button class="btn primario" data-a="abrirSheet" data-tipo="ahorroO">💰 Anotar ahorro</button>
        <label class="mini">Meta (CLP)<input class="campo" type="number" inputmode="numeric" data-campo="metaO" value="${meta}"></label></div>
      <p class="suave">Lo ahorrado suma tus registros de «💰 Ahorré plata para el viaje».</p></section>
    <section class="tarjeta"><h3>🧾 Presupuesto estimado <span class="suave">editable</span></h3>
      ${c.presupuesto.map((p, i) => `<div class="fila-pres"><div><strong>${esc(p.nombre)}</strong><small>${esc(p.nota || '')}</small></div><input class="campo" type="number" inputmode="numeric" data-campo="presO" data-i="${i}" value="${p.monto}"></div>`).join('')}
      <p><strong>Total del viaje: ${fmtPeso(total)}</strong></p>
      ${(() => { const falta = c.equipo.filter(q => !q.tengo).reduce((s, q) => s + (Number(q.costo) || 0), 0); return falta ? `<p class="suave">Más el equipo que te falta: ${fmtPeso(falta)} · en total ${fmtPeso(total + falta)}</p>` : ''; })()}
      ${c.meta && c.meta !== total ? `<button class="btn ancho" data-a="metaOTotal">Usar el total como meta</button>` : ''}</section>
    <section class="tarjeta"><h3>🎒 Equipo</h3><p class="suave">Marca lo que ya tienes. Pon un costo si te falta, para sumarlo al presupuesto.</p>
      ${c.equipo.map((q, i) => `${i === 0 || c.equipo[i - 1].cat !== q.cat ? `<p class="etiqueta">${esc(q.cat || '')}</p>` : ''}<div class="fila-pres"><button class="check ${q.tengo ? 'on' : ''}" data-a="equipoO" data-i="${i}" aria-pressed="${q.tengo}">${q.tengo ? '✓' : ''}</button><span class="crece">${esc(q.nombre)}</span>${q.tengo ? '' : `<input class="campo costo-eq" type="number" inputmode="numeric" placeholder="costo" data-campo="costoEqO" data-i="${i}" value="${q.costo || ''}">`}</div>`).join('')}
      <p class="suave">Te falta equipo por ${fmtPeso(c.equipo.filter(q => !q.tengo).reduce((s, q) => s + (Number(q.costo) || 0), 0))} (lo que hayas estimado).</p></section>
    <section class="tarjeta"><h3>🎫 Reservas</h3>
      ${c.reservas.map((r, i) => `<div class="fila-pres"><button class="check ${r.estado === 'reservado' ? 'on' : ''}" data-a="reservaO" data-i="${i}" aria-pressed="${r.estado === 'reservado'}">${r.estado === 'reservado' ? '✓' : ''}</button><span class="crece">${esc(r.nombre)}</span><small class="suave">${r.estado === 'reservado' ? 'reservado' : 'pendiente'}</small></div>`).join('')}
      ${D0.avisos.map(t => `<p class="aviso-suave">${esc(t)}</p>`).join('')}</section>
    <section class="tarjeta"><h3>🧭 Ensayo general · marzo de 2027</h3>
      <p><strong>${esc(D0.ensayo.nombre)}</strong></p><p>${esc(D0.ensayo.datos)}</p><p>🚌 ${esc(D0.ensayo.acceso)}</p><p class="suave">${esc(D0.ensayo.alternativa)}</p>
      <p class="suave">${D0.ensayo.fuentes.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">Fuente ${i + 1}</a>`).join(' · ')}</p>
      <p class="aviso-suave">Por decidir: confirma el destino del ensayo y si se puede pernoctar fuera del camping (los senderos largos son ida y vuelta en el día). Cuando lo hagas, anótalo en ⛰️ Cerro › Volví con los días y la mochila: cuenta para «¿Estoy listo?».</p></section>
    <button class="btn ancho" data-a="irPagina" data-p="montana">⛰️ ¿Estoy listo para el O? (datos de tus salidas)</button>
  </main>`;
}

// ───────────────────────── Mochila ─────────────────────────
function vistaMochila() {
  const grupos = [
    ['⛰️ Montaña', [['montana', '⛰️', 'Cerros y preparación'], ['circuito', '🏕️', 'Circuito O'], ['equipo', '🎒', 'Equipo'], ['bitacora', '📓', 'Bitácora y oficio'], ['recuerdos', '🃏', 'Cartas y recuerdos']]],
    ['🌱 Crecer', [['explorar', '🔎', 'Explorar caminos'], ['cursos', '🎓', 'Cursos'], ['linkedin', '💼', 'LinkedIn'], ['escaleras', '🧗', 'Escaleras'], ['siEntonces', '🔁', 'Si-entonces'], ['semanaTipo', '📅', 'Semana tipo']]],
    ['📖 Mi historia', [['logros', '🏆', 'Logros'], ['reparaciones', '🩹', 'Reparar']]],
    ['⚙️ Sistema', [['respaldo', '💾', 'Respaldo'], ['ajustes', '⚙️', 'Ajustes'], ['teoria', '🔬', 'Por qué funciona']]],
  ];
  return `
  <main class="pantalla con-nav">
    <div class="tarjeta-cab"><h2>🎒 Mochila</h2>${botonAyuda('mochila')}</div>
    ${grupos.map(([t, items]) => `<h3 class="grupo-mochila">${t}</h3><div class="mosaico">${items.map(([p, ic, n]) => `<button class="tesela" data-a="irPagina" data-p="${p}"><span class="tesela-ic">${ic}</span><span>${n}</span></button>`).join('')}</div>`).join('')}
  </main>`;
}

function vistaEquipo() {
  const prog = X.progresoEquipo(E);
  return `<main class="pantalla con-nav">${cabeceraPagina('Equipo')}
    <p class="suave">Se gana con lo que haces de verdad, se usa solo y no se pierde nunca.</p>
    ${Object.entries(X.EQUIPO).map(([id, it]) => {
      const p = prog[id];
      const pct = Math.min(100, Math.round(p.cuenta / it.meta * 100));
      const cuenta = id === 'carpa' ? fmtPeso(p.cuenta) + ' de ' + fmtPeso(it.meta) : `${p.cuenta} de ${it.meta}`;
      return `<section class="tarjeta item ${p.tiene ? 'tiene' : ''}"><div class="item-cab"><span class="item-ic">${it.icono}</span><div><strong>${esc(it.nombre)}</strong> ${p.tiene ? '✓' : ''}<p class="suave">${esc(it.efecto)}</p></div></div>
        ${p.tiene ? '' : `<div class="barra-item"><span style="width:${pct}%"></span></div><p class="suave">${esc(cuenta)} ${esc(it.requisito)}</p>`}</section>`;
    }).join('')}
  </main>`;
}

function vistaLinkedin() {
  const pasos = E.linkedin.pasos;
  return `<main class="pantalla con-nav">${cabeceraPagina('LinkedIn')}
    <p class="suave">Cada paso cuenta como avance de Trabajo. No se miden visitas ni reacciones: el logro es hacerlo.</p>
    <ul class="lista">${pasos.map(p => `<li><button class="check ${p.hecho ? 'on' : ''}" data-a="togglePasoLi" data-id="${p.id}" aria-pressed="${p.hecho}">${p.hecho ? '✓' : ''}</button><span class="crece">${esc(p.texto)}</span><button class="btn-icono" data-a="borrarPasoLi" data-id="${p.id}" aria-label="Borrar">✕</button></li>`).join('')}</ul>
    <div class="fila-campo"><input class="campo" id="nuevoPasoLi" placeholder="Agregar un paso"><button class="btn primario" data-a="agregarPasoLi" aria-label="Agregar">＋</button></div>
  </main>`;
}

function vistaCursos() {
  return `<main class="pantalla con-nav">${cabeceraPagina('Cursos')}
    <p class="suave">Se muestra el próximo módulo sin terminar, sin fechas obligatorias. La ficha 🎓 aparece en «Hoy» mientras el curso está vigente.</p>
    <details class="tarjeta"><summary>➕ Agregar un curso propio</summary>
      <label class="etiqueta" for="ncNombre">Nombre</label><input class="campo" id="ncNombre" placeholder="Ej.: Gestión por resultados">
      <label class="etiqueta" for="ncEntidad">Entidad (opcional)</label><input class="campo" id="ncEntidad" placeholder="Ej.: CEPAL">
      <div class="fila2"><label class="mini">Inicio<input class="campo" id="ncInicio" type="date" value="${hoy()}"></label><label class="mini">Término<input class="campo" id="ncFin" type="date" value="${L.sumarDias(hoy(), 90)}"></label></div>
      <label class="mini">Número de módulos<input class="campo" id="ncModulos" type="number" inputmode="numeric" min="0" max="40" value="6"></label>
      <button class="btn primario ancho" data-a="crearCurso">Agregar curso</button></details>
    ${(() => { const g = E.cursos.reduce((a, c) => a + (c.costo || 0), 0); return `<section class="tarjeta"><p><strong>💲 Presupuesto: ${fmtPeso(g)} de ${fmtPeso(200000)}</strong> · disponible ${fmtPeso(Math.max(0, 200000 - g))}</p><div class="barra-item"><span style="width:${Math.min(100, Math.round(g / 2000))}%"></span></div></section>`; })()}
    ${E.cursos.map(c => `<section class="tarjeta"><h3>🎓 ${esc(c.titulo)}</h3>
      <div class="fila2"><label class="mini">Inicio<input class="campo" type="date" data-campo="inicioCurso" data-c="${c.id}" value="${c.inicio}"></label><label class="mini">Término<input class="campo" type="date" data-campo="finCurso" data-c="${c.id}" value="${c.fin}"></label></div>
      <label class="etiqueta">Costo pagado</label><input class="campo" type="number" inputmode="numeric" min="0" data-campo="costoCurso" data-c="${c.id}" value="${c.costo || 0}">
      <div class="selector"><button class="btn cuadrado" data-a="modulos" data-c="${c.id}" data-d="-1" aria-label="Menos módulos">−</button>
        <div class="selector-centro"><strong>${c.modulos.length} módulos</strong><span class="suave">${c.modulos.filter(m => m.hecho).length} terminados</span></div>
        <button class="btn cuadrado" data-a="modulos" data-c="${c.id}" data-d="1" aria-label="Más módulos">＋</button></div>
      <ul class="lista">${c.modulos.map(m => `<li><button class="check ${m.hecho ? 'on' : ''}" data-a="marcarModulo" data-c="${c.id}" data-m="${m.id}" aria-pressed="${m.hecho}">${m.hecho ? '✓' : ''}</button><span class="crece">${esc(m.titulo)}</span></li>`).join('')}</ul>
      <button class="enlace" data-a="quitarCurso" data-c="${c.id}">Quitar este curso</button>
    </section>`).join('')}
  </main>`;
}

function vistaPensar() {
  const lista = [...C.PREGUNTAS_PENSAR, ...(E.preguntasPropias || [])];
  const base = L.diaNum(hoy());
  const q = lista[((base + (ui.otraPregunta || 0)) % lista.length + lista.length) % lista.length];
  const hechaHoy = !L.puedeAgregar(diaDe(hoy()), 'reflexion');
  const mias = [...(E.reflexiones || [])].reverse();
  return `
    <div class="tarjeta-cab"><h2>🧠 Pensar</h2>${botonAyuda('pensar')}</div>
    <section class="tarjeta pregunta-dia">
      <p class="etiqueta">${esc(q.tema || 'Tu pregunta')}</p>
      <p class="pregunta-txt">${esc(q.texto)}</p>
      ${q.metodo ? `<details><summary>🔧 Método para pensarla</summary><p>${esc(q.metodo)}</p></details>` : ''}
      <textarea class="campo" id="respPensar" placeholder="Tu respuesta (puedes dictarla con el micrófono del teclado)"></textarea>
      <div class="fila2"><button class="btn" data-a="otraPregunta">🔀 Otra pregunta</button><button class="btn primario" data-a="guardarPensar" data-id="${q.id}">Guardar${hechaHoy ? '' : ' · +2 ⚡'}</button></div>
    </section>
    <details class="tarjeta"><summary>➕ Agregar mi propia pregunta</summary>
      <textarea class="campo" id="nuevaPregunta" placeholder="Una pregunta que te incomode"></textarea>
      <button class="btn ancho" data-a="agregarPregunta">Agregar</button></details>
    <h3>Mis respuestas ${mias.length ? `<span class="suave">${mias.length}</span>` : ''}</h3>
    ${mias.length ? mias.slice(0, 20).map(r => { const p = lista.find(x => x.id === r.preguntaId); return `<details class="tarjeta"><summary>${esc(fmtDia(r.fecha))} · ${esc((p?.texto || r.pregunta || '').slice(0, 70))}…</summary><p class="pregunta">${esc(p?.texto || r.pregunta || '')}</p><p>${esc(r.texto)}</p><button class="btn chico-btn" data-a="repensar" data-id="${r.preguntaId}">🔁 Volver a pensarla</button></details>`; }).join('') : '<p class="suave">Todavía no hay respuestas.</p>'}`;
}

function seccionCoraje() {
  const lista = E.coraje || [];
  const pend = lista.filter(c => !c.hecho);
  const hechas = lista.filter(c => c.hecho);
  const prom = k => (hechas.reduce((a, c) => a + c[k], 0) / hechas.length).toFixed(1);
  return `<section class="tarjeta coraje"><h3>🦁 Decisiones de coraje</h3>
    <p class="suave">Algo que eres capaz de hacer pero no terminas de decidir por falta de confianza. No es arriesgarse a lo loco.</p>
    ${pend.map(c => `<div class="dim"><p>${esc(c.texto)} <span class="suave">· lo sientes ${c.sentido}/5</span></p><button class="btn chico-btn" data-a="corajeHecho" data-id="${c.id}">✓ Lo hice</button></div>`).join('')}
    ${hechas.length ? `<p>En ${hechas.length} ${hechas.length === 1 ? 'decisión hecha' : 'decisiones hechas'}: antes lo sentiste en promedio <strong>${prom('sentido')}</strong>/5 y en la práctica fue <strong>${prom('resultado')}</strong>/5. ¿Qué te dice eso?</p>` : ''}
    <details><summary>➕ Anotar una decisión</summary>
      <input class="campo" id="corajeTexto" placeholder="Ej.: proponerle una salida a alguien del club">
      <p class="etiqueta">¿Qué tan difícil lo sientes hoy?</p>
      <div class="fila5">${[1, 2, 3, 4, 5].map(v => `<button class="btn cuadrado ${ui.corajeSentido === v ? 'activo' : ''}" data-a="corajeSentido" data-v="${v}">${v}</button>`).join('')}</div>
      <button class="btn ancho" data-a="agregarCoraje">Anotar</button></details>
  </section>`;
}

function vistaMirarme() {
  const temas = [...C.TEMAS_INTROSPECCION, ...(E.temasPropios || [])];
  const abierto = ui.temaAbierto;
  const entradas = E.introspeccion || [];
  return `
    <div class="tarjeta-cab"><h2>💭 Mirarme</h2>${botonAyuda('mirarme')}</div>
    <p class="suave">🔒 Solo en tu teléfono. Sin puntaje ni análisis. Si una pregunta te deja peor, para ahí.</p>
    ${seccionCoraje()}
    ${temas.map(t => {
      const n = entradas.filter(e => e.temaId === t.id).length;
      if (abierto !== t.id) return `<button class="btn ancho izq tema-btn" data-a="abrirTema" data-id="${t.id}">${esc(t.nombre)} ${n ? `<span class="suave">· ${n}</span>` : ''} ›</button>`;
      const qi = ui.preguntaTema ?? 0;
      const preg = t.preguntas[qi % t.preguntas.length];
      const previas = entradas.filter(e => e.temaId === t.id).slice(-5).reverse();
      return `<section class="tarjeta"><div class="tarjeta-cab"><h3>${esc(t.nombre)}</h3><button class="btn-icono" data-a="abrirTema" data-id="" aria-label="Cerrar">✕</button></div>
        <p class="pregunta-txt">${esc(preg)}</p>
        <textarea class="campo" id="respMirarme" placeholder="Lo que aparezca. No hay respuesta correcta."></textarea>
        <div class="fila2"><button class="btn" data-a="otraPreguntaTema">🔀 Otra pregunta</button><button class="btn primario" data-a="guardarMirarme" data-id="${t.id}">Guardar</button></div>
        ${previas.map(e => `<details><summary>${esc(fmtDia(e.fecha))} · ${esc(e.pregunta.slice(0, 50))}…</summary><p>${esc(e.texto)}</p></details>`).join('')}
      </section>`;
    }).join('')}
    <details class="tarjeta"><summary>➕ Agregar un tema mío</summary>
      <input class="campo" id="temaNombre" placeholder="Nombre del tema">
      <textarea class="campo" id="temaPreguntas" placeholder="Tus preguntas, una por línea"></textarea>
      <button class="btn ancho" data-a="agregarTema">Agregar tema</button></details>`;
}

function vistaBitacora() {
  const x = exp();
  const pts = X.puntosOficio(E);
  const nv = nivelOficio();
  return `<main class="pantalla con-nav">${cabeceraPagina('Bitácora y oficio')}
    <section class="tarjeta"><h3>🧭 Oficio: ${X.NIVELES_OFICIO[nv]}</h3>
      <p class="suave">${pts} puntos · cada nivel son 6. Suman: salidas a cerro reales (×2), caminatas largas (×1), tramos completados y revisiones de la bitácora (máximo 6). Andinista exige además 4 salidas reales (llevas ${X.salidasReales(E)}).</p>
      <p class="suave">Más oficio = menos riesgo con tormenta, vivacs mejores y estimaciones más precisas.</p></section>
    <h3>Insignias</h3>
    <div class="mosaico">${Object.entries(INSIGNIAS).map(([id, i]) => `<div class="tesela ${x.insignias.includes(id) ? '' : 'apagada'}"><span class="tesela-ic">${i.icono}</span><span>${esc(i.nombre)}</span><span class="suave">${esc(i.texto)}</span></div>`).join('')}</div>
    <h3>Revisiones</h3>
    ${x.bitacora.length ? [...x.bitacora].reverse().map(b => `<details class="tarjeta"><summary>${esc(fmtDia(b.fecha))} · ${esc(b.motivo)}</summary><p><strong>Vi:</strong> ${esc(b.vi)}</p><p><strong>Decidí:</strong> ${esc(b.decidi)}</p><p><strong>Salió bien:</strong> ${esc(b.bien)}</p><p><strong>Haría distinto:</strong> ${esc(b.distinto)}</p></details>`).join('') : '<p class="suave">Todavía no hay revisiones.</p>'}
    <button class="btn ancho" data-a="abrirSheet" data-tipo="bitacora">📓 Nueva revisión</button>
  </main>`;
}

function vistaExplorar() {
  const ex = C.EXPLORAR;
  const tarjeta = (it, extra = '') => `<section class="tarjeta"><h3>${esc(it.titulo)}</h3>${it.donde ? `<p class="suave">${esc(it.donde)}</p>` : ''}${it.precio ? `<p class="precio">💲 ${esc(it.precio)} · 🗣️ ${esc(it.idioma)}</p>` : ''}${it.que ? `<p>${esc(it.que)}</p>` : ''}<p>💡 ${esc(it.por)}</p>${extra}</section>`;
  const yaEsta = t => E.cursos.some(c => c.titulo === t);
  return `<main class="pantalla con-nav">${cabeceraPagina('Explorar caminos')}
    <p class="suave">Elegidos por tu interés en reconocer patrones estructurales y trabajar en ellos. Presupuesto: hasta $200.000 en total. Verificados el 25-12-2026; varios dicen «disponible en 2026»: confirma que sigan abiertos.</p>
    <h3>🎓 Cursos (todos gratis)</h3>
    ${ex.cursos.map(c => tarjeta(c, `<div class="fila2"><a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">Ver curso ↗</a><button class="btn ${yaEsta(c.titulo) ? 'activo' : ''}" data-a="agregarCurso" data-t="${esc(c.titulo)}">${yaEsta(c.titulo) ? '✓ En mis cursos' : '＋ Mis cursos'}</button></div>`)).join('')}
    <h3>🧭 Caminos laborales</h3>
    ${ex.caminos.map(c => tarjeta(c, `<div class="fila2"><a class="btn" href="${esc(C.linkLinkedin(c.buscar))}" target="_blank" rel="noopener">Buscar en LinkedIn ↗</a>${c.url ? `<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">Sitio ↗</a>` : `<a class="btn" href="${esc(C.linkCoursera(c.titulo))}" target="_blank" rel="noopener">Cursos afines ↗</a>`}</div>`)).join('')}
    <h3>🔎 Portales de empleo</h3>
    <div class="pila">${ex.portales.map(p => `<a class="btn ancho" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.titulo)} ↗</a>`).join('')}</div>
  </main>`;
}

function vistaRecuerdos() {
  const cs = E.mapa.campamentos;
  return `<main class="pantalla con-nav">${cabeceraPagina('Cartas y recuerdos')}
    ${cs.length ? `<div class="mosaico">${cs.map(c => { const r = L.RECUERDOS.find(x => x.id === c.recuerdo); return `<div class="tesela"><span class="tesela-ic">${r?.icono}</span><span>${esc(r?.nombre)}</span><span class="suave">Campamento ${c.tramo}</span></div>`; }).join('')}</div>`
      : '<p class="vacio"><span>⛺</span>Al completar cada tramo del Sendero llegas a un campamento y eliges un recuerdo.</p>'}
    <h3>🃏 Tus cartas</h3>
    <p class="suave">Cada ✨ que descubres en el Sendero es una carta. Tienes hasta ${K.MANO_MAX} activas; el resto espera aquí, sin vencer. Al cumplir su misión en la vida real, la usas en la expedición.</p>
    ${(exp().cartas || []).length ? `<div class="mano-cartas archivo">${[...exp().cartas].reverse().map(c => `<button class="carta-mini d-${c.dim} ${c.estado}" data-a="abrirSheet" data-tipo="carta" data-clave="${c.id}"><span class="cm-ic">${D.ICONO_DIM[c.dim] || '✨'}</span><span class="cm-txt">${({ lista: 'Lista', archivo: 'Archivo', mano: 'Activa', usada: 'Usada' })[c.estado]}</span></button>`).join('')}</div>` : '<p class="suave">Todavía ninguna. Camina por el Sendero y toca los ✨.</p>'}
    ${E.mapa.hexRevelados.some(h => !(exp().cartas || []).some(c => c.hexId === h.hexId)) ? `<h3>Frases descubiertas antes de las cartas</h3><ul class="lista">${E.mapa.hexRevelados.filter(h => !(exp().cartas || []).some(c => c.hexId === h.hexId)).reverse().map(h => `<li><span>${D.ICONO_DIM[h.dim]} ${esc(D.FRAGMENTO_POR_ID[h.fragmentoId]?.texto || '')}</span></li>`).join('')}</ul>` : ''}
  </main>`;
}

function vistaAjustes() {
  const p = D.PLAN_POR_ID[E.perfil.aldeaActual];
  return `
  <main class="pantalla con-nav">${cabeceraPagina('Ajustes')}
    <section class="tarjeta">
      <h3>✋ Mano para usar</h3>
      <div class="fila3">${[['derecha', 'Derecha'], ['izquierda', 'Izquierda'], ['indice', 'Índice']].map(([v, t]) => `<button class="btn ${E.perfil.manoUso === v ? 'activo' : ''}" data-a="ajusteMano" data-v="${v}">${t}</button>`).join('')}</div>
    </section>
    <section class="tarjeta">
      <h3>📖 Aldea en curso</h3>
      <div class="selector">
        <button class="btn cuadrado" data-a="ajusteAldea" data-d="-1" aria-label="Aldea anterior">‹</button>
        <div class="selector-centro"><strong>Plan ${p.plan} · Semana ${p.semana}</strong><span>${esc(p.tema)}</span></div>
        <button class="btn cuadrado" data-a="ajusteAldea" data-d="1" aria-label="Aldea siguiente">›</button>
      </div>
      <button class="btn ancho ${E.perfil.temporadaSinLectura ? 'activo' : ''}" data-a="ajusteSinLectura">${E.perfil.temporadaSinLectura ? '✓ ' : ''}Temporada sin lectura</button>
    </section>
    <section class="tarjeta">
      <h3>🧗 Expedición</h3>
      <div class="fila2">${[['criterio', 'Criterio de montaña'], ['simple', 'Simple']].map(([v, t]) => `<button class="btn ${(E.perfil.modoExpedicion || 'criterio') === v ? 'activo' : ''}" data-a="ajusteModo" data-v="${v}">${t}</button>`).join('')}</div>
      <p class="suave">Criterio de montaña: fuerzas, agua y comida, vivac y riesgo de clima a tu decisión.</p>
      <div class="fila2">${[['realistas', 'Consecuencias realistas'], ['suaves', 'Consecuencias suaves']].map(([v, t]) => `<button class="btn ${(E.perfil.consecuencias || 'realistas') === v ? 'activo' : ''}" data-a="ajusteConsecuencias" data-v="${v}">${t}</button>`).join('')}</div>
    </section>
    <section class="tarjeta">
      <h3>🏔️ Gráficos</h3>
      <div class="fila2">${[['3d', '3D (montaña)'], ['2d', '2D ligero']].map(([v, t]) => `<button class="btn ${(E.perfil.graficos || '3d') === v ? 'activo' : ''}" data-a="ajusteGraficos" data-v="${v}">${t}</button>`).join('')}</div>
      ${(E.perfil.graficos || '3d') === '3d' ? `<p class="etiqueta">Escena 3D</p><div class="fila2">${[['cordillera', '🏔️ Cordillera (nueva)'], ['clasica', '🧩 Clásica']].map(([v, t]) => `<button class="btn ${(E.perfil.escena || 'cordillera') === v ? 'activo' : ''}" data-a="ajusteEscena" data-v="${v}">${t}</button>`).join('')}</div>
      <button class="btn ancho ${E.perfil.verFps ? 'activo' : ''}" data-a="ajusteFps">${E.perfil.verFps ? '✓ ' : ''}Mostrar cuadros por segundo (para medir en tu celular)</button>
      <p class="suave">Si tu celular no alcanza 30 cuadros por segundo, la escena baja la calidad sola.</p>
      <button class="btn ancho ${E.perfil.sonido ? 'activo' : ''}" data-a="ajusteSonido">${E.perfil.sonido ? '🔊 Sonido ambiente activado' : '🔈 Activar sonido ambiente (viento y río)'}</button>` : ''}
      <p class="suave">En 3D puedes girar la vista arrastrando con un dedo y acercar pellizcando. Si tu celular se calienta o va lento, usa 2D.${sin3d ? ' Este dispositivo no soporta 3D: se usa 2D.' : ''}</p>
    </section>
    <section class="tarjeta">
      <h3>🌗 Tema</h3>
      <div class="fila2">${[['sistema', 'Automático'], ['claro', '☀️ Claro'], ['oscuro', '🌙 Oscuro'], ['expediente-claro', '🗺️ Expediente claro'], ['expediente', '📡 Expediente oscuro']].map(([v, t]) => `<button class="btn ${(E.perfil.tema || 'sistema') === v ? 'activo' : ''}" data-a="ajusteTema" data-v="${v}">${t}</button>`).join('')}</div>
      <button class="btn ancho ${E.perfil.reducirEfectos ? 'activo' : ''}" data-a="ajusteEfectos">${E.perfil.reducirEfectos ? '✓ ' : ''}Reducir efectos (sin cinta, sin líneas de monitor, sin animaciones)</button>
    </section>
    <section class="tarjeta">
      <h3>🧪 Zona de pruebas</h3>
      <p class="suave">Para volver a probar. Piden confirmación. «Borrar lo de hoy» quita tus registros del día pero no deshace pasos caminados; «Reiniciar la expedición» solo reinicia el mapa: tus metas, logros, reflexiones y registros quedan intactos.</p>
      <button class="btn ancho" data-a="pruebaBorrarHoy">Borrar lo registrado hoy</button>
      <button class="btn ancho" data-a="pruebaReiniciarExp">Reiniciar la expedición</button>
    </section>
    <section class="tarjeta">
      <h3>🎙️ Dictado por voz</h3>
      <p class="suave">Usa el micrófono del teclado. En Gboard: Ajustes › Escritura por voz › Reconocimiento sin conexión, y descarga el español.</p>
    </section>
  </main>`;
}

function vistaRespaldo() {
  return `
  <main class="pantalla con-nav">${cabeceraPagina('Respaldo')}
    <p class="suave">Último respaldo: ${E.meta.ultimoRespaldo ? esc(fmtDia(E.meta.ultimoRespaldo)) : 'nunca'}.</p>
    <button class="btn primario ancho" data-a="exportar">💾 Descargar respaldo</button>
    <label class="btn ancho">📂 Importar respaldo<input type="file" accept="application/json,.json" data-campo="importar" hidden></label>
    ${ui.hayInstantanea ? `<button class="btn ancho" data-a="revertir">↩️ Volver al estado anterior a la última importación</button>` : ''}
    <h3>🧠 Exportar reflexiones</h3>
    <p class="suave">Un archivo de texto (.md) con tus respuestas de Pensar, para llevarlas a la memoria de tu proyecto.</p>
    <button class="btn ancho ${ui.incluirMirarme ? 'activo' : ''}" data-a="toggleMirarmeExport">${ui.incluirMirarme ? '✓ ' : ''}Incluir también Mirarme (privado)</button>
    <button class="btn primario ancho" data-a="exportarReflexiones">📝 Descargar reflexiones (.md)</button>
    <p class="suave">El Cierre en texto está en Semana › Progreso.</p>
  </main>`;
}

function vistaLogros() {
  const ls = [...E.logros].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  return `
  <main class="pantalla con-nav">${cabeceraPagina('Logros')}
    <div class="fila-campo"><input class="campo" id="nuevoLogro" placeholder="Nuevo logro"><button class="btn primario" data-a="agregarLogro" aria-label="Agregar logro">＋</button></div>
    <ul class="lista">${ls.map(l => `<li><span>🏆 ${esc(l.texto)}</span><span class="suave">${l.fecha ? esc(fmtDia(l.fecha)) : 'práctica'}</span></li>`).join('')}</ul>
  </main>`;
}

function vistaSiEntonces() {
  return `
  <main class="pantalla con-nav">${cabeceraPagina('Si-entonces')}
    <p class="suave">Hasta 2 activos. Se ven en el sendero.</p>
    ${E.siEntonces.map(s => `<div class="dim"><p>Si ${esc(s.si)} → ${esc(s.entonces)}</p>
      <div class="fila2"><button class="btn ${s.activo ? 'activo' : ''}" data-a="toggleSi" data-id="${s.id}">${s.activo ? '✓ Activo' : 'Activar'}</button>
      <button class="btn" data-a="borrarSi" data-id="${s.id}">Borrar</button></div></div>`).join('')}
    <section class="tarjeta">
      <label class="etiqueta" for="nuevoSi">Si…</label><input class="campo" id="nuevoSi" placeholder="situación concreta">
      <label class="etiqueta" for="nuevoEntonces">Entonces…</label><input class="campo" id="nuevoEntonces" placeholder="acción pequeña" value="${esc(ui.prefillEntonces)}">
      <button class="btn primario ancho" data-a="agregarSi">Agregar</button>
    </section>
  </main>`;
}

function vistaReparaciones() {
  return `
  <main class="pantalla con-nav">${cabeceraPagina('Reparar')}
    <button class="btn primario ancho" data-a="abrirSheet" data-tipo="reparar">🩹 Reparar algo</button>
    ${E.reparaciones.length ? [...E.reparaciones].reverse().map(r => `<section class="tarjeta"><p class="etiqueta">${esc(fmtDia(r.fecha))}</p>
      <p><strong>Qué pasó:</strong> ${esc(r.quePaso)}</p><p><strong>Qué reparo:</strong> ${esc(r.queReparo)}</p><p><strong>Qué hago distinto:</strong> ${esc(r.queHagoDistinto)}</p></section>`).join('') : ''}
  </main>`;
}

function vistaEscaleras() {
  return `
  <main class="pantalla con-nav">${cabeceraPagina('Escaleras')}
    ${Object.entries(D.ESCALERAS).map(([k, esc_]) => {
      const actual = E.escaleras[k]?.peldano ?? 0;
      const regs = L.registrosEscalera(E, k);
      const oferta = L.ofrecerSiguientePeldano(regs, actual) && actual < esc_.peldanos.length - 1;
      return `<section class="tarjeta"><h3>${esc(esc_.nombre)}</h3>
        <ol class="peldanos">${esc_.peldanos.map((t, i) => `<li class="${i === actual ? 'en-curso' : i < actual ? 'hecho' : ''}"><span class="pel-ic">${i < actual ? '✓' : i === actual ? '🧗' : '·'}</span> ${esc(t)}${i === actual ? ` <span class="suave">${regs.filter(r => r.peldano === i).length} intentos</span>` : ''}</li>`).join('')}</ol>
        ${oferta ? `<button class="btn primario ancho" data-a="subirPeldano" data-k="${k}">Este ya pesa poco · ver el siguiente</button>` : ''}
        ${actual > 0 ? `<button class="enlace chico" data-a="bajarPeldano" data-k="${k}">Volver al anterior</button>` : ''}
      </section>`;
    }).join('')}
  </main>`;
}

function vistaTeoria() {
  return `
  <main class="pantalla con-nav">${cabeceraPagina('Por qué funciona')}
    ${D.TEORIA.map(t => `<section class="tarjeta"><h3>${esc(t.titulo)}</h3><p>${esc(t.texto)}</p><p class="suave">${esc(t.ref)}</p></section>`).join('')}
  </main>`;
}

// ───────────────────────── hojas inferiores ─────────────────────────
function vistaSheet() {
  const s = ui.sheet;
  if (!s) return '';
  let cuerpo = '';
  if (s.tipo === 'registro') cuerpo = vistaRegistro();
  else if (s.tipo === 'fragmento' && !E.mapa.hexRevelados.find(x => x.hexId === s.id)) cuerpo = '';
  else if (s.tipo === 'peldano') {
    const esc_ = D.ESCALERAS[s.escalera];
    const actual = E.escaleras[s.escalera]?.peldano ?? 0;
    const bandas = k => `<div class="fila5">${L.BANDAS_ANSIEDAD.map(b => `<button class="btn cuadrado ${s[k] === b ? 'activo' : ''}" data-a="sheetSet" data-k="${k}" data-v="${b}">${b}</button>`).join('')}</div>`;
    cuerpo = `<h3>🙋 Ejercicio social</h3><p class="suave">Elige la escalera. El ejercicio que te toca aparece abajo.</p>
      <div class="fila3">${Object.entries(D.ESCALERAS).map(([k, e]) => `<button class="btn ${s.escalera === k ? 'activo' : ''}" data-a="sheetSet" data-k="escalera" data-v="${k}">${esc(e.nombre.split(' ')[0])}</button>`).join('')}</div>
      <p class="peldano-txt">${esc(esc_.peldanos[actual])}</p>
      <p class="etiqueta">Ansiedad antes</p>${bandas('antes')}
      <p class="etiqueta">Ansiedad máxima durante</p>${bandas('maxima')}
      <label class="etiqueta" for="comoMeHable">¿Cómo me hablé después? (opcional)</label>
      <textarea class="campo" id="comoMeHable"></textarea>
      <button class="btn primario ancho" data-a="guardarPeldano" ${s.antes && s.maxima ? '' : 'disabled'}>Guardar</button>`;
  } else if (s.tipo === 'duolingo') {
    const ing = E.ingles;
    cuerpo = `<h3>🦉 Inglés en Duolingo</h3><p class="suave">Nivel actual: <strong>${fmtNivel(nivelIngles())}</strong>${ritmoIngles()}</p>
      <label class="etiqueta" for="nivelIngles">Si cambió, anota tu nivel (opcional)</label>
      <input class="campo" id="nivelIngles" type="number" step="0.1" inputmode="decimal" placeholder="${fmtNivel(nivelIngles())}">
      <button class="btn primario ancho" data-a="guardarDuolingo">Practiqué hoy · +2 ⚡</button>`;
  } else if (s.tipo === 'salida') {
    const rec = M.recomendado(E.salidas, C.CERROS, previosCerro(), hoy());
    const plan = E.montana.plan;
    cuerpo = `<h3>⛰️ Salida a cerro</h3>
      <div class="pila">
        <button class="btn ancho izq con-sub" data-a="abrirSheet" data-tipo="salidaPreparar" data-clave="${plan?.cerroId || rec?.id || ''}">🧭 Voy a salir: preparar<small>chequeo antes de partir · 20 segundos</small></button>
        <button class="btn ancho izq con-sub ${plan ? 'activo' : ''}" data-a="abrirSheet" data-tipo="salidaAnotar" data-clave="${plan?.cerroId || ''}">📓 Volví: anotar la salida<small>datos medibles · 1 minuto · +2 ⚡</small></button>
        <button class="btn ancho izq con-sub" data-a="abrirSheet" data-tipo="salidaAnotar" data-clave="carga">🎒 Caminata con mochila<small>entreno de carga (sábado): cuenta como caminata larga</small></button>
      </div>
      ${rec ? `<p class="suave">Nivel ${nivelCerro()} · ${C.NIVELES_CERRO[nivelCerro()]}. Recomendado: <strong>${esc(rec.nombre)}</strong>.</p>` : ''}
      <button class="enlace" data-a="irPagina" data-p="montana">Ver escalera y si estoy listo para La Cruz, la Sierra o el O →</button>`;
  } else if (s.tipo === 'salidaPreparar') {
    s.cerro ||= s.clave || M.recomendado(E.salidas, C.CERROS, previosCerro(), hoy())?.id;
    const c = cerroPorId(s.cerro);
    const n = nivelCerro();
    const chk = s.chk || [];
    const listos = C.CHEQUEO_SALIDA.every((_, i) => chk.includes(String(i)));
    cuerpo = `<h3>🧭 Preparar salida</h3>
      <p class="etiqueta">Cerro</p>
      <div class="chips">${C.CERROS.filter(x => x.nivel <= n + 1).map(x => `<button class="chip ${x.id === s.cerro ? 'activo' : ''}" data-a="sheetSet" data-k="cerro" data-v="${x.id}">${x.nivel > n ? '🔸 ' : ''}${esc(x.nombre)}</button>`).join('')}</div>
      ${c && c.nivel > n ? '<p class="aviso-suave">🔸 Es del nivel siguiente: puedes ir, pero tu escalera aún no lo respalda.</p>' : ''}
      ${c ? fichaCerro(c) : ''}
      <p class="etiqueta">Chequeo antes de partir</p>
      ${chips('chk', C.CHEQUEO_SALIDA.map((t, i) => [i, t]), chk, true)}
      <p class="etiqueta">Kit</p>
      ${chips('kit', Object.entries(C.KITS).map(([k, v]) => [k, v.nombre]), s.kit || (c?.dias ? 'pernocte' : c?.nivel >= 3 ? 'largo' : 'ligero'))}
      <p class="suave">${esc(C.KITS[s.kit || (c?.dias ? 'pernocte' : c?.nivel >= 3 ? 'largo' : 'ligero')].items.join(' · '))}</p>
      ${listos ? '' : '<p class="aviso-suave">Si algo del chequeo no se puede cumplir, hoy no es el día de esta ruta. Elegir una más corta también es criterio.</p>'}
      <button class="btn primario ancho" data-a="guardarPlanSalida" ${listos && c ? '' : 'disabled'}>Listo para salir</button>`;
  } else if (s.tipo === 'salidaAnotar') {
    const carga = s.clave === 'carga';
    s.cerro ??= carga ? 'carga' : (s.clave || null);
    const c = cerroPorId(s.cerro);
    const n = nivelCerro();
    const val = (k, d = '') => (c && !carga ? c[k] ?? d : d);
    cuerpo = `<h3>${carga ? '🎒 Caminata con mochila' : '📓 Anotar salida'}</h3>
      <p class="suave">Solo hechos que se pueden medir. Lo obligatorio es el esfuerzo; el resto, lo que sepas.</p>
      ${carga ? '' : `<p class="etiqueta">Cerro</p><div class="chips">${C.CERROS.filter(x => x.nivel <= n + 1 || x.id === s.cerro).map(x => `<button class="chip ${x.id === s.cerro ? 'activo' : ''}" data-a="elegirCerroAnotar" data-v="${x.id}">${esc(x.nombre)}</button>`).join('')}<button class="chip ${s.cerro === 'otro' ? 'activo' : ''}" data-a="elegirCerroAnotar" data-v="otro">Otro</button></div>`}
      <div class="fila3">
        <label class="mini">km<input class="campo" id="sKm" inputmode="decimal" value="${val('km')}"></label>
        <label class="mini">desnivel + (m)<input class="campo" id="sDesnivel" inputmode="numeric" value="${val('desnivel', carga ? 0 : '')}"></label>
        <label class="mini">altitud máx. (m)<input class="campo" id="sAltitud" inputmode="numeric" value="${val('altitud')}"></label>
      </div>
      <div class="fila2">
        <label class="mini">horas en movimiento<input class="campo" id="sMov" inputmode="decimal" placeholder="ej. 3,5"></label>
        <label class="mini">horas en total<input class="campo" id="sTotal" inputmode="decimal" placeholder="con descansos"></label>
      </div>
      ${carga ? '' : `<p class="etiqueta">Días</p>${chips('dias', [[1, '1'], [2, '2'], [3, '3'], [4, '4+']], s.dias ?? (c?.dias || 1))}`}
      <p class="etiqueta">Mochila (kg)</p>${chips('mochila', [[3, '≈3'], [5, '5'], [8, '8'], [10, '10'], [12, '12'], [14, '14'], [16, '16+']], s.mochila)}
      <p class="etiqueta">Agua llevada y si alcanzó</p>${chips('aguaL', [[1, '1 L'], [1.5, '1,5'], [2, '2'], [3, '3'], [4, '4'], [5, '5+']], s.aguaL)}
      ${chips('aguaAlcanzo', [['sobro', 'Sobró'], ['justo', 'Justo'], ['falto', 'Faltó']], s.aguaAlcanzo)}
      <p class="etiqueta">Clima</p>${chips('clima', [['despejado', '☀️'], ['nubes', '⛅'], ['viento', '💨'], ['lluvia', '🌧️'], ['nieve', '❄️'], ['calor', '🥵']], s.clima)}
      ${carga ? '' : `<p class="etiqueta">Lo más técnico que pisaste</p>${chips('tecnica', Object.entries(C.TECNICA), s.tecnica ?? c?.tecnica)}`}
      <p class="etiqueta">Esfuerzo (Borg 0-10) <span class="suave">ideal: 30 min después de terminar</span></p>
      ${chips('esfuerzo', Array.from({ length: 11 }, (_, i) => [i, String(i)]), s.esfuerzo)}
      <p class="suave borg">0 nada · 3 moderado · 5 duro · 7 muy duro · 10 máximo</p>
      <p class="etiqueta">Molestias</p>${chips('molestia', [['ninguna', 'Ninguna'], ['leve', 'Leve'], ['moderada', 'Moderada']], s.molestia)}
      ${carga ? '' : `<p class="etiqueta">Cómo fuiste</p>${chips('solo', [['solo', 'Solo'], ['acompanado', 'Acompañado'], ['club', 'Con el club']], s.solo)}${chips('extras', [['gps', '🧭 Navegué con GPS sin señal']], s.extras, true)}`}
      <details class="notas"><summary>Notas (opcional, en casa)</summary>
        <label class="mini">Qué funcionó<input class="campo" id="sFunciono"></label>
        <label class="mini">Qué cambiaría<input class="campo" id="sCambiaria"></label>
        <label class="mini">Qué faltó o sobró del kit<input class="campo" id="sKit"></label>
      </details>
      <button class="btn primario ancho" data-a="guardarSalida" ${s.esfuerzo != null ? '' : 'disabled'}>Guardar · +${carga ? L.ACCIONES.caminata.destellos : L.ACCIONES.salida.destellos} ⚡</button>`;
  } else if (s.tipo === 'orden') {
    const pz = E.pieza;
    const fase = faseActualPieza();
    const iFase = C.FASES_PIEZA.findIndex(f => f.id === fase);
    const corriendo = ui.timerOrden && ui.timerOrden > Date.now();
    const terminado = ui.timerOrden && ui.timerOrden <= Date.now();
    cuerpo = `<h3>🧺 Campamento base: tu pieza</h3>
      <div class="fases">${C.FASES_PIEZA.map((f, i) => `<span class="fase ${i < iFase ? 'hecha' : i === iFase ? 'actual' : ''}">${i + 1}. ${esc(f.nombre)}</span>`).join('')}</div>
      <p class="suave">${esc(C.FASES_PIEZA[iFase].meta)}</p>
      ${fase === 'aterrizajes' ? `<p class="etiqueta">Antes de ordenar, que cada cosa tenga dónde caer</p>
        <div class="pila">${C.MISIONES_ORDEN.aterrizajes.map((t, i) => `<button class="btn ancho izq ${pz.aterrizajes.includes(i) ? 'activo' : ''}" data-a="aterrizaje" data-i="${i}">${pz.aterrizajes.includes(i) ? '✅' : '⬜'} ${esc(t)}</button>`).join('')}</div>
        <button class="enlace" data-a="saltarAterrizajes">Ya los tengo: saltar este paso</button>` : ''}
      <p class="etiqueta">Zonas <span class="suave">toca para cambiar su estado</span></p>
      <div class="zonas">${C.ZONAS_PIEZA.map(z => `<button class="zona z-${pz.zonas[z.id] || 'caos'}" data-a="zonaPieza" data-id="${z.id}"><span>${z.icono}</span><strong>${esc(z.nombre)}</strong><small>${ESTADOS_ZONA[pz.zonas[z.id] || 'caos']}</small></button>`).join('')}</div>
      <section class="mision">
        <p class="etiqueta">Misión de 10 minutos</p>
        <p class="mision-txt">${esc(misionSugerida(fase === 'aterrizajes' ? 'rescate' : fase))}</p>
        ${corriendo ? `<p class="reloj" id="relojOrden">10:00</p><button class="btn ancho" data-a="terminarOrden">Paro aquí (cuenta igual)</button>`
          : terminado ? `<p class="reloj">¡Tiempo!</p><p class="suave">Puedes parar aquí. Si quieres seguir, sigue: ya ganaste.</p><button class="btn primario ancho" data-a="terminarOrden">Registrar misión · +2 ⚡</button>`
          : `<button class="btn primario ancho" data-a="iniciarOrden" ${L.puedeAgregar(diaDe(fechaRegistro()), 'orden') ? '' : 'disabled'}>▶ Empezar 10 minutos</button>`}
        <p class="suave"><strong>Regla anti-30 %:</strong> no saques de un mueble más de lo que alcanzas a guardar en estos 10 minutos. Recorre siempre en este orden: ${C.ORDEN_RECORRIDO.map(esc).join(' → ')}.</p>
      </section>
      <p class="etiqueta">¿En qué momento cae la ropa a la cama?</p>
      ${chips('momento', [['llegar', 'Al llegar'], ['noche', 'Al cambiarme de noche'], ['buscar', 'Al buscar qué ponerme'], ['ropaLimpia', 'Cuando llega ropa limpia']], pz.momento)}
      ${pz.momento ? `<p class="si-entonces-sug">🔁 ${esc(MOMENTOS_PIEZA[pz.momento])}</p><button class="btn ancho" data-a="siEntoncesPieza">Guardarlo como si-entonces</button>` : ''}
      <p class="suave">Si después de varios intentos sigue costando igual, vale la pena conversarlo en terapia: a veces tiene que ver con funciones ejecutivas. Es una sugerencia, no un diagnóstico.</p>`;
  } else if (s.tipo === 'circuitoO') {
    cuerpo = `<h3>🏕️ Circuito O · ¿qué hiciste?</h3>
      <div class="pila">
        <button class="btn ancho izq" data-a="abrirSheet" data-tipo="ahorroO">💰 Ahorré plata para el viaje</button>
        <button class="btn ancho izq" data-a="irMochila" data-p="circuito">🏕️ Ver mi plan del Circuito O</button>
        <button class="btn ancho izq" data-a="pasoCircuito" data-v="equipo">🎒 Conseguí o preparé equipo</button>
        <button class="btn ancho izq" data-a="pasoCircuito" data-v="reservas">📅 Avancé en reservas o trámites</button>
        <button class="btn ancho izq" data-a="pasoCircuito" data-v="info">📚 Me informé de la ruta o del parque</button>
      </div>`;
  } else if (s.tipo === 'ahorroO') {
    cuerpo = `<h3>💰 Ahorro para el O</h3>
      <div class="fila2"><button class="btn" data-a="guardarAhorro" data-v="10000">+$10.000</button><button class="btn" data-a="guardarAhorro" data-v="30000">+$30.000</button></div>
      <div class="fila-campo"><input class="campo" id="montoOtro" type="number" inputmode="numeric" min="1" placeholder="Otro monto"><button class="btn primario" data-a="guardarAhorro" data-v="otro">OK</button></div>`;
  } else if (s.tipo === 'reparar') {
    cuerpo = s.listo ? `<div class="fragmento"><span class="frag-ic">🩹</span><h3>Listo. Esto ya está reparado.</h3></div>
      ${s.distinto ? `<button class="btn ancho" data-a="reparoASi">Convertirlo en un si-entonces</button>` : ''}
      <button class="btn primario ancho" data-a="cerrarSheet">Cerrar</button>` : `<h3>🩹 Reparar</h3>
      <p class="suave">Para cuando te estás hablando con dureza por algo. En vez de castigarte, respondes tres preguntas y el tema queda cerrado. No suma ni resta nada.</p>
      <label class="etiqueta" for="r1">Qué pasó</label><textarea class="campo" id="r1"></textarea>
      <label class="etiqueta" for="r2">Qué reparo</label><textarea class="campo" id="r2"></textarea>
      <label class="etiqueta" for="r3">Qué hago distinto</label><textarea class="campo" id="r3"></textarea>
      <button class="btn primario ancho" data-a="guardarReparo">Listo</button>`;
  } else if (s.tipo === 'otroDia') {
    const base = hoy();
    const n = s.desde === 'reentrada' && E.meta.ultimaAperturaPrevia ? Math.min(14, L.diasEntre(E.meta.ultimaAperturaPrevia, base)) : 7;
    const dias = Array.from({ length: Math.max(1, n) }, (_, i) => L.sumarDias(base, -(i + 1)));
    cuerpo = `<h3>¿Qué día anotas?</h3><div class="pila">${dias.map(f => `<button class="btn ancho" data-a="irDia" data-f="${f}">${esc(fmtDia(f))}${E.dias[f]?.acciones?.length ? ' · ✓' : ''}</button>`).join('')}</div>`;
  } else if (s.tipo === 'carta') {
    const c = (exp().cartas || []).find(x => x.id === s.clave);
    if (!c) cuerpo = '';
    else {
      const h = E.mapa.hexRevelados.find(x => x.hexId === c.hexId);
      const fr = D.FRAGMENTO_POR_ID[h?.fragmentoId];
      const m = K.MISIONES[c.dim] || K.MISIONES.estudio;
      const b = K.BENEFICIOS[c.beneficio];
      cuerpo = `<div class="carta-grande d-${c.dim} ${c.estado}">
        <p class="carta-cab"><span>CARTA · ${esc(D.TITULO_FRAGMENTO[c.dim] || '')}</span><span>${({ lista: 'LISTA', archivo: 'ARCHIVADA', mano: 'ACTIVA', usada: 'USADA' })[c.estado]}</span></p>
        <p class="carta-frase">${D.ICONO_DIM[c.dim] || '✨'} ${esc(fr?.texto || '')}</p>
        <p class="carta-et">MISIÓN EN LA VIDA REAL</p><p class="carta-mision">${esc(m.texto)}</p>
        <p class="carta-et">AL CUMPLIRLA</p><p class="carta-mision">${b.icono} ${esc(b.nombre)} <span class="suave">· ${esc(b.texto)}</span></p>
      </div>
      ${c.estado === 'lista'
        ? `<p class="suave">Cumpliste la misión. Úsala cuando te sirva: no vence.</p><button class="btn primario ancho" data-a="usarCarta" data-id="${c.id}">Usar: ${b.icono} ${esc(b.nombre)}</button>`
        : c.estado === 'archivo'
          ? `<p class="suave">Está guardada en tu archivo. Actívala cuando quieras trabajar esa misión (máximo ${K.MANO_MAX} activas).</p><button class="btn primario ancho" data-a="activarCarta" data-id="${c.id}" ${K.hayEspacio(exp().cartas) ? '' : 'disabled'}>${K.hayEspacio(exp().cartas) ? 'Activar esta carta' : `Ya tienes ${K.MANO_MAX} activas: archiva una`}</button>`
          : `<p class="suave">Se cumple sola cuando registres con ＋ algo que calce. No vence ni se pierde. Si hoy no te hace sentido, guárdala.</p><div class="fila2"><button class="btn" data-a="archivarCarta" data-id="${c.id}">Guardar en el archivo</button><button class="btn primario" data-a="cerrarSheet">Entendido</button></div>`}`;
    }
  } else if (s.tipo === 'fragmento') {
    const h = E.mapa.hexRevelados.find(x => x.hexId === s.id);
    const fr = D.FRAGMENTO_POR_ID[h?.fragmentoId];
    const c = (exp().cartas || []).find(x => x.hexId === s.id);
    const m = c && (K.MISIONES[c.dim] || K.MISIONES.estudio);
    const b = c && K.BENEFICIOS[c.beneficio];
    cuerpo = `<div class="carta-grande d-${h.dim} revelada">
        <p class="carta-cab"><span>✨ DESCUBRISTE UNA CARTA</span><span>${esc(D.TITULO_FRAGMENTO[h.dim] || '')}</span></p>
        <p class="carta-frase">${D.ICONO_DIM[h.dim]} ${esc(fr?.texto || '')}</p>
        ${c ? `<p class="carta-et">MISIÓN EN LA VIDA REAL</p><p class="carta-mision">${esc(m.texto)}</p>
        <p class="carta-et">AL CUMPLIRLA</p><p class="carta-mision">${b.icono} ${esc(b.nombre)} <span class="suave">· ${esc(b.texto)}</span></p>` : ''}
      </div>
      <p class="suave">${!c ? '' : c.estado !== 'archivo' ? 'Quedó activa, bajo el mapa. Se cumple sola cuando registres con ＋ algo que calce; después la usas cuando quieras. Nada vence.' : `Ya tienes ${K.MANO_MAX} cartas activas, así que esta se guardó en tu archivo (Mochila › Cartas). Actívala cuando quieras.`}</p>
      <button class="btn primario ancho" data-a="cerrarSheet">Seguir</button>`;
  } else if (s.tipo === 'niebla') {
    const dim = L.pistaHex(s.id);
    cuerpo = `<div class="fragmento"><span class="frag-ic niebla-ic">${D.ICONO_DIM[dim]}</span><p class="etiqueta">Niebla</p>
      <p class="frag-txt">Aquí hay una ${esc(D.TITULO_FRAGMENTO[dim].toLowerCase())}.</p>
      <p class="suave">Las luces despejan primero la niebla de lo que más has trabajado esta semana.</p></div>
      <button class="btn primario ancho" data-a="cerrarSheet">Entendido</button>`;
  } else if (s.tipo === 'campamento') {
    cuerpo = `<div class="fragmento"><span class="frag-ic">⛺</span><h3>Campamento ${s.tramo}</h3><p>Llegaste. Elige un recuerdo para tu mochila.</p></div>
      <div class="fila3">${L.opcionesRecuerdo(s.tramo).map(r => `<button class="btn recuerdo" data-a="elegirRecuerdo" data-t="${s.tramo}" data-r="${r.id}"><span class="frag-ic">${r.icono}</span><small>${esc(r.nombre)}</small></button>`).join('')}</div>`;
  } else if (s.tipo === 'aldea') {
    const p = planDe(s.id);
    const est = E.aldeas[s.id]?.estado;
    cuerpo = `<p class="etiqueta">Plan ${p.plan} · Semana ${p.semana}${est ? ` · ${est === 'previa' ? 'recorrida antes' : 'visitada'}` : ''}</p>
      <h3>${esc(p.tema)}</h3><p>📖 ${esc(p.texto)}</p><p>${p.libre ? '🎯' : '🎬'} ${esc(p.obra)}${p.libre ? '' : ' <span class="suave">· opcional: basta un capítulo, un resumen o saltarla</span>'}</p><p class="pregunta">${esc(p.preguntaBloque || BLOQUES_TODOS[p.bloque]?.pregunta || '')}</p>
      ${p.fuente ? `<p><a class="enlace-ext" href="${esc(p.fuente)}" target="_blank" rel="noopener">📎 Fuente</a></p>` : ''}
      <button class="btn ${E.aldeas[s.id] ? '' : 'primario'} ancho" data-a="toggleLibre" data-id="${s.id}">${E.aldeas[s.id] ? '↩︎ Marcar como pendiente' : '✓ La hice · +2 ⚡'}</button>
      ${p.libre ? '' : E.perfil.aldeaActual === s.id ? '<p class="suave">Es tu aldea en curso.</p>' : `<button class="btn ancho" data-a="fijarAldea" data-id="${s.id}">Fijar como aldea en curso</button>`}
      <div class="fila2"><button class="btn" data-a="abrirSheet" data-tipo="cuaderno" data-id="${s.id}">📓 ${E.aldeas[s.id]?.cuaderno ? 'Editar la página' : 'Escribir la página del cuaderno'}</button><button class="btn" data-a="abrirSheet" data-tipo="cambio" data-id="${s.id}">🔄 Cambié de opinión</button></div>
      ${E.aldeas[s.id]?.cuaderno ? cuadernoDe(s.id) : ''}`;
  } else if (s.tipo === 'cuaderno') {
    const p = planDe(s.id);
    const c = E.aldeas[s.id]?.cuaderno || {};
    const existentes = (E.repaso || []).filter(r => r.aldea === s.id).map(r => r.pregunta);
    const sug = existentes.length ? existentes : preguntasSugeridas(p).slice(0, 2);
    cuerpo = `<h3>📓 ${esc(p.tema)}</h3><p class="suave">Unos 5 minutos a la semana; una línea por campo basta. Escribe o dicta con el micrófono del teclado.</p>
      <label class="etiqueta" for="cIdea">Idea central</label><textarea class="campo" id="cIdea" rows="2">${esc(c.idea || '')}</textarea>
      <label class="etiqueta" for="cDonde">Dónde la veo (en la obra o en Chile)</label><textarea class="campo" id="cDonde" rows="2">${esc(c.donde || '')}</textarea>
      <label class="etiqueta" for="cDesac">En qué no estoy de acuerdo</label><textarea class="campo" id="cDesac" rows="2">${esc(c.desacuerdo || '')}</textarea>
      <details class="notas" ${c.fuente || c.critico ? 'open' : ''}><summary>Para el ensayo (opcional)</summary>
        <label class="etiqueta" for="cFuente">Cita, escena o fuente</label><input class="campo" id="cFuente" value="${esc(c.fuente || '')}" placeholder="Ej.: cap. 5; escena de Ymir en el camino">
        <label class="etiqueta" for="cCritico">Mejor crítico (lectura en espejo)</label><input class="campo" id="cCritico" value="${esc(c.critico || '')}" placeholder="¿Quién le respondería mejor a este autor?"></details>
      <p class="etiqueta">Preguntas para repasar <span class="suave">1 o 2 clave bastan · en voz alta a 1, 3 y 7 días, al mes y a los 3 meses · edítalas o bórralas</span></p>
      ${[0, 1, 2].map(i => `<input class="campo" id="cP${i}" value="${esc(sug[i] || '')}" ${existentes.length && sug[i] ? 'readonly' : ''} placeholder="Pregunta ${i + 1} (opcional)">`).join('')}
      <button class="btn primario ancho" data-a="guardarCuaderno" data-id="${s.id}">${E.aldeas[s.id]?.cuaderno ? 'Guardar cambios' : 'Guardar la página · +1 ⚡'}</button>`;
  } else if (s.tipo === 'repaso') {
    const it = (E.repaso || []).find(r => r.id === s.cola?.[s.i]);
    if (!it) {
      const quedan = RP.hayRepaso(E.repaso || [], hoy());
      cuerpo = `<h3>🧠 Listo</h3><p>${s.hechas || 0} ${s.hechas === 1 ? 'idea repasada' : 'ideas repasadas'}. Recordar ya es practicar.${s.hechas ? ' +1 ⚡ por la sesión de hoy.' : ''}</p>
        ${quedan && (s.hechas || 0) < RP.MAX_DIA ? '<button class="btn ancho" data-a="repasoUnaMas">Una más</button>' : ''}
        <button class="btn primario ancho" data-a="cerrarSheet">Terminar</button>`;
    } else {
      cuerpo = `<p class="etiqueta">Repaso de ideas</p><h3 class="pregunta-repaso">${esc(it.pregunta)}</h3>
        <p class="suave">Respóndela en voz alta, sin mirar. Después compara.</p>
        ${s.ver ? (it.aldea ? cuadernoDe(it.aldea) : `<div class="pagina-cuaderno"><p><strong>Tu conexión:</strong> ${esc(it.respuesta || '')}</p></div>${it.a ? cuadernoDe(it.a) : ''}${it.b ? cuadernoDe(it.b) : ''}`) + `
          <div class="fila3"><button class="btn" data-a="marcarRepaso" data-r="completa">✅ Salió completa</button><button class="btn" data-a="marcarRepaso" data-r="costo">🤏 Costó</button><button class="btn" data-a="marcarRepaso" data-r="escapo">🌫️ Se me escapó</button></div>
          <p class="suave">Completa: se aleja. Costó: vuelve antes. Se me escapó: vuelve mañana.</p><button class="enlace" data-a="jubilarRepaso">Esta pregunta ya no me sirve</button>`
        : '<button class="btn primario ancho" data-a="verCuadernoRepaso">Ver mi cuaderno</button>'}`;
    }
  } else if (s.tipo === 'cambio') {
    cuerpo = `<h3>🔄 Cambié de opinión</h3><p class="suave">Contra el sesgo de confirmación: anotar cuando una lectura te mueve. Lleva un sello en tu cuaderno.</p>
      <label class="etiqueta" for="cAntes">Antes pensaba…</label><textarea class="campo" id="cAntes" rows="2"></textarea>
      <label class="etiqueta" for="cAhora">Ahora pienso…</label><textarea class="campo" id="cAhora" rows="2"></textarea>
      <label class="etiqueta" for="cPorque">Por qué (opcional)</label><textarea class="campo" id="cPorque" rows="2"></textarea>
      <button class="btn primario ancho" data-a="guardarCambio" data-id="${s.id || ''}">Guardar con sello</button>`;
  } else if (s.tipo === 'hilo') {
    const pags = Object.entries(E.aldeas).filter(([id, v]) => v && planDe(id));
    cuerpo = `<h3>🧵 Conectar dos semanas</h3><p class="suave">Elige dos semanas con página y escribe en una frase qué las une. Así tu camino en el Observatorio muestra tus ideas conectadas.</p>
      <p class="etiqueta">Primera semana</p><div class="chips">${pags.map(([id]) => `<button class="chip ${s.a === id ? 'activo' : ''}" data-a="sheetSet" data-k="a" data-v="${id}">${esc(nombreSemana(id))}</button>`).join('')}</div>
      <p class="etiqueta">Segunda semana</p><div class="chips">${pags.filter(([id]) => id !== s.a).map(([id]) => `<button class="chip ${s.b === id ? 'activo' : ''}" data-a="sheetSet" data-k="b" data-v="${id}">${esc(nombreSemana(id))}</button>`).join('')}</div>
      <label class="etiqueta" for="hTexto">Qué las une (máximo 280 caracteres)</label><input class="campo" id="hTexto" maxlength="280" placeholder="Ej.: las dos dudan de que la libertad sea solo elegir">
      ${chips('hRepaso', [['si', '🧠 Volverla pregunta de repaso']], s.hRepaso, true)}
      <button class="btn primario ancho" data-a="guardarHilo" ${s.a && s.b ? '' : 'disabled'}>Guardar conexión</button>`;
  } else if (s.tipo === 'reto') {
    const x = exp();
    const r = retoActual();
    const enMeta = x.pos === X.k(...X.META) && x.refugiosActivos.includes(X.k(...X.META));
    const nivel = ['inicial', 'medio', 'alto', 'experto'][r.nivel];
    cuerpo = `<h3>🎯 Reto del tramo ${x.tramo} <span class="suave">· nivel ${nivel}</span></h3>
      <p class="suave">Para cruzar al tramo siguiente, crece en tu vida real. Cuenta lo que hagas desde que empezó este tramo (${esc(fmtDia(x.inicioTramoFecha))}). Cada 3 tramos el reto pide un poco más.</p>
      ${r.condiciones.map(c => `<section class="tarjeta cond ${c.ok ? 'ok' : ''}">
        <p><strong>${c.def.icono} ${esc(c.def.nombre)}</strong> <span class="suave">${c.hecho}/${c.meta}</span> ${c.ok ? '✅' : ''}</p>
        <div class="barra-item"><span style="width:${Math.min(100, Math.round(c.hecho / c.meta * 100))}%"></span></div>
        <p class="suave">💡 ${esc(c.def.por)}</p>
        ${c.ok ? '' : `<div class="fila2"><button class="btn" data-a="retoRegistrar" data-tipo="${c.def.registrar}">＋ Registrar</button>${!r.cambio && c.id !== 'pausa' ? `<button class="btn" data-a="abrirSheet" data-tipo="retoCambio" data-clave="${c.id}">🔄 Cambiar</button>` : '<span></span>'}</div>`}
      </section>`).join('')}
      ${r.condiciones.some(c => RT.AREAS[c.id]?.fisica) && !r.pausa ? '<button class="btn ancho" data-a="retoPausa">🌙 Esta semana es de pausa o salud</button><p class="suave">Cambia lo físico por pausas elegidas o noches de sueño registradas, sin culpa (reglas 2 y 8).</p>' : ''}
      ${enMeta && r.cumplido ? '<button class="btn primario ancho" data-a="abrirSheet" data-tipo="cruzar">⛺ Cruzar al tramo siguiente</button>' : ''}
      <button class="btn ancho" data-a="cerrarSheet">Volver al sendero</button>`;
  } else if (s.tipo === 'retoCambio') {
    const r = retoActual();
    const alts = RT.alternativas(r.condiciones.map(c => c.id), L.trimestre(hoy()), r.ctx);
    cuerpo = `<h3>🔄 Cambiar «${esc(RT.AREAS[s.clave].nombre)}»</h3><p class="suave">Una vez por tramo, si no calza con tu momento de vida. Elige otra condición del mismo nivel:</p>
      <div class="pila">${alts.map(a => `<button class="btn ancho izq" data-a="retoCambiar" data-de="${s.clave}" data-v="${a}">${RT.AREAS[a].icono} ${esc(RT.AREAS[a].nombre)}</button>`).join('')}</div>`;
  } else if (s.tipo === 'cruzar') {
    cuerpo = `<h3>⛺ Cruzar al tramo ${exp().tramo + 1}</h3>
      <label class="etiqueta" for="notaCruce">En una línea: ¿qué hiciste para cumplir este reto y qué te llevas?</label>
      <textarea class="campo" id="notaCruce" placeholder="Ej.: conversé con alguien de una fundación y me di cuenta de que…"></textarea>
      <button class="btn primario ancho" data-a="cruzarTramo">Cruzar</button>`;
  } else if (s.tipo === 'queEs') {
    const t = {
      altitud: ['⛰️ Altitud', 'Es tu altura en la montaña del Sendero: 50 m por cada tramo completado, y sube también cuando alcanzas un refugio. Cerrar la semana te da ⚡ extra para caminar.'],
      energia: ['⚡ Marcha', 'Es lo que usas para caminar en el tablero (distinto de tu energía al despertar). Sale de tu vida real: cada cosa que registras con ＋ da destellos, y cada destello es 1 ⚡. Cada paso gasta según el terreno.'],
      falta: ['⛺ Para llegar', 'Cuánta energía necesitas para llegar al campamento de arriba. Es un rango porque la niebla esconde el terreno: lo que ya viste cuenta exacto, lo que no, entre 1 y 3 por casilla. Se vuelve exacto a medida que descubres.'],
      criterio: ['💪 Fuerzas, 💧 agua y 🍫 comida', ''],
    }[s.clave];
    cuerpo = s.clave === 'criterio' ? `<p class="aviso-suave">${esc(textoClima(climaHoy()))}</p>${criterio() ? estadoCriterio() : ''}<h3>Tu cuerpo y tu mochila</h3>
      <ul class="ayuda">
        <li><span class="ayuda-ic">💪</span><div><strong>Fuerzas (0 a 10)</strong><p>Tu condición física en la expedición. Bajan por golpes de clima, malas noches o por andar sin agua o comida. Con 3 o menos cada paso cuesta 1 ⚡ más. Con 0 te evacúan. <strong>Se recuperan al llegar a un refugio 🏠.</strong></p></div></li>
        <li><span class="ayuda-ic">💧</span><div><strong>Agua (máximo 3)</strong><p><strong>Gratis</strong>: se rellena sola al pasar por un río 🌊 o junto a uno, y en los refugios (botón «Abastecerte»).</p></div></li>
        <li><span class="ayuda-ic">🍫</span><div><strong>Comida (máximo 3)</strong><p>Solo en refugios, el inicio y campamentos, con «🎒 Abastecerte». <strong>Cuesta 1 ⚡ por ración.</strong></p></div></li>
        <li><span class="ayuda-ic">🚶</span><div><strong>Consumo</strong><p>Cada 4 pasos fuera de un refugio gastas 1 💧 y 1 🍫. Sin agua pierdes 2 fuerzas; sin comida, 1. Con 5 raciones o más la mochila pesa: +1 ⚡ por paso.</p></div></li>
        <li><span class="ayuda-ic">🧭</span><div><strong>Oficio: ${X.NIVELES_OFICIO[nivelOficio()]}</strong><p>Tu experiencia. Sube con salidas reales a cerro, caminatas largas, tramos completados y la bitácora. Baja el riesgo y mejora tus vivacs.</p></div></li>
      </ul><button class="btn primario ancho" data-a="cerrarSheet">Entendido</button>`
      : `<h3>${t[0]}</h3><p>${t[1]}</p><button class="btn primario ancho" data-a="cerrarSheet">Entendido</button>`;
  } else if (s.tipo === 'tutorial') {
    const pasos = [
      ['🎯', 'Tu meta', 'Llegar al ⛺ de arriba del tablero. Un tramo dura varios días: no hay apuro.'],
      ['⚡', 'Tu marcha sale de tu vida', 'Toca ＋ y marca lo que hiciste de verdad. Cada cosa te da ⚡ de marcha para caminar.'],
      ['👆', 'Caminar', 'Toca una casilla: verás el camino y cuánto cuesta. Toca «Caminar ▶». Quedas donde te detienes.'],
      ['💪', 'Cuerpo y mochila', 'Llevas fuerzas, agua y comida. El agua se rellena en los ríos; la comida, en refugios (1 ⚡). Toca la línea 💪 cuando quieras para ver cómo funciona.'],
      ['🎯', 'El reto del campamento', 'Para cruzar al tramo siguiente tendrás que crecer en tu vida real: la tarjeta 🎯 te muestra qué hacer y lo registras ahí mismo. Cada 3 tramos pide un poco más.'],
    ];
    const i = s.paso || 0; const [ic, tt, tx] = pasos[i];
    cuerpo = `<div class="fragmento"><span class="frag-ic">${ic}</span><p class="etiqueta">Paso ${i + 1} de ${pasos.length}</p><h3>${tt}</h3><p>${tx}</p></div>
      <button class="btn primario ancho" data-a="tutorialSig" data-p="${i + 1}" data-fin="${i + 1 >= pasos.length}">${i + 1 >= pasos.length ? '¡A caminar!' : 'Siguiente'}</button>`;
  } else if (s.tipo === 'abastecer') {
    const x = exp();
    cuerpo = `<h3>🎒 Abastecerte</h3><p class="suave">El agua del refugio es gratis (y se rellena en los ríos). La comida cuesta 1 ⚡ por ración. Con 5 o más raciones la mochila pesa: +1 ⚡ por paso.</p>
      <div class="selector"><button class="btn cuadrado" data-a="racion" data-k="agua" data-d="-1">−</button><div class="selector-centro"><strong>💧 Agua: ${x.agua}/${X.MAX_RACION}</strong><span class="suave">gratis aquí</span></div><button class="btn cuadrado" data-a="racion" data-k="agua" data-d="1">＋</button></div>
      <div class="selector"><button class="btn cuadrado" data-a="racion" data-k="comida" data-d="-1">−</button><div class="selector-centro"><strong>🍫 Comida: ${x.comida}/${X.MAX_RACION}</strong><span class="suave">1 ⚡ cada una · tienes ${energiaDisp()} ⚡</span></div><button class="btn cuadrado" data-a="racion" data-k="comida" data-d="1">＋</button></div>
      <p class="${pesoMochila() >= X.PESO_PESADO ? 'aviso-riesgo' : 'suave'}">Peso: ${pesoMochila()} ${pesoMochila() >= X.PESO_PESADO ? '· ⚖️ pesada: +1 ⚡ por paso' : ''}</p>
      <p class="suave">Cada ${X.PASOS_POR_JORNADA} pasos fuera de un refugio consumes 1 💧 y 1 🍫.</p>
      <button class="btn primario ancho" data-a="cerrarSheet">Listo</button>`;
  } else if (s.tipo === 'noche') {
    const ic = { bueno: '🌌', duro: '🥶', malo: '🌧️' }[s.r.tipo];
    cuerpo = `<div class="fragmento"><span class="frag-ic">${ic}</span><h3>${esc(s.r.nombre)}</h3>
      <p>${s.armado ? 'Armaste el vivac con calma.' : 'Pasaste la noche donde quedaste, sin preparar el vivac.'} Clima de la noche: ${esc(s.clima)}.</p>
      <p>${s.r.tipo === 'bueno' ? 'Buen reparo y provisiones: despiertas con algo más de fuerza.' : s.r.tipo === 'duro' ? 'Dormiste poco y frío: −1 fuerza y −1 comida.' : 'Mala noche: −3 fuerzas, −1 agua y −1 comida.'}</p>
      ${estadoCriterio()}</div>
      ${s.r.tipo !== 'bueno' ? '<button class="btn ancho" data-a="abrirSheet" data-tipo="bitacora">📓 ¿Qué aprendiste? (bitácora)</button>' : ''}
      <button class="btn primario ancho" data-a="cerrarSheet">Seguir</button>`;
  } else if (s.tipo === 'evacuacion') {
    cuerpo = `<div class="fragmento"><span class="frag-ic">🚁</span><h3>Evacuación</h3>
      <p>Te quedaste sin fuerzas. Te ayudaron a bajar al último refugio: perdiste las provisiones que llevabas y hoy toca recuperarte. Lo que exploraste sigue en el mapa.</p>
      <p class="suave">Mañana puedes volver a salir.</p></div>
      <button class="btn ancho" data-a="abrirSheet" data-tipo="bitacora">📓 Revisar qué pasó (bitácora)</button>
      <button class="btn primario ancho" data-a="cerrarSheet">Entendido</button>`;
  } else if (s.tipo === 'bitacora') {
    cuerpo = `<h3>📓 Bitácora de criterio</h3><p class="suave">Como la revisión que hacen los equipos de montaña después de una salida. Suma oficio (1 por día).</p>
      ${[['b1', '¿Qué viste? (terreno, clima, tus fuerzas)'], ['b2', '¿Qué decidiste y por qué?'], ['b3', '¿Qué salió bien?'], ['b4', '¿Qué harías distinto?']].map(([id, t]) => `<label class="etiqueta" for="${id}">${t}</label><textarea class="campo" id="${id}"></textarea>`).join('')}
      <button class="btn primario ancho" data-a="guardarBitacora">Guardar</button>`;
  } else if (s.tipo === 'corajeHecho') {
    const c = (E.coraje || []).find(x => x.id === s.id);
    cuerpo = `<h3>🦁 ${esc(c.texto)}</h3><p>Antes lo sentiste ${c.sentido} de 5 de difícil. ¿Cómo fue en la práctica?</p>
      <div class="fila5">${[1, 2, 3, 4, 5].map(v => `<button class="btn cuadrado" data-a="corajeResultado" data-id="${c.id}" data-v="${v}">${v}</button>`).join('')}</div>
      <p class="suave">1 = mucho más fácil de lo que pensaba · 5 = tan difícil como lo sentía o más.</p>`;
  } else if (s.tipo === 'tramoCompleto') {
    cuerpo = `<div class="fragmento"><span class="frag-ic">${s.cumbre ? '🗻' : '⛺'}</span><h3>${s.cumbre ? 'Cumbre ' + esc(X.nombreCumbre(s.tramo)) : 'Campamento ' + s.tramo}</h3>
      <p>Este tramo lo subiste con:</p>${s.resumen.length ? `<ul class="resumen">${s.resumen.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : '<p class="suave">tu energía guardada</p>'}
      <p><strong>Elige un recuerdo para tu mochila:</strong></p></div>
      <div class="fila3">${L.opcionesRecuerdo(s.tramo).map(r => `<button class="btn recuerdo" data-a="elegirRecuerdo" data-t="${s.tramo}" data-r="${r.id}"><span class="frag-ic">${r.icono}</span><small>${esc(r.nombre)}</small></button>`).join('')}</div>`;
  } else if (s.tipo === 'linkedin') {
    const pend = E.linkedin.pasos.filter(p => !p.hecho);
    cuerpo = `<h3>💼 ¿Qué paso de LinkedIn hiciste?</h3>
      ${pend.length ? `<div class="pila">${pend.map(p => `<button class="btn ancho izq" data-a="pasoLinkedin" data-id="${p.id}">${esc(p.texto)}</button>`).join('')}</div>` : '<p>Todos los pasos están listos. Puedes agregar más en Mochila › LinkedIn.</p>'}`;
  } else if (s.tipo === 'ayuda') {
    const a = D.AYUDA[s.clave];
    cuerpo = `<h3>❔ ${esc(a.titulo)}</h3><ul class="ayuda">${a.items.map(([ic, t, x]) => `<li><span class="ayuda-ic">${ic}</span><div><strong>${esc(t)}</strong><p>${esc(x)}</p></div></li>`).join('')}</ul>
      <button class="btn primario ancho" data-a="cerrarSheet">Entendido</button>`;
  } else if (s.tipo === 'estaSemana') {
    cuerpo = `<h3>📌 Esta semana</h3>${tarjetaEstaSemana(true)}<button class="btn primario ancho" data-a="cerrarSheet">Listo</button>`;
  } else if (s.tipo === 'ofertaPeldano') {
    cuerpo = `<div class="fragmento"><span class="frag-ic">🙋</span><h3>Este peldaño ya pesa poco</h3><p>Tus 2 últimos intentos tuvieron ansiedad máxima de 3 o menos. ¿Ves el siguiente?</p></div>
      <div class="fila2"><button class="btn" data-a="cerrarSheet">Todavía no</button><button class="btn primario" data-a="subirPeldano" data-k="${s.escalera}">Ver el siguiente</button></div>`;
  } else if (s.tipo === 'confirmarImport') {
    cuerpo = `<h3>¿Reemplazar todo con el respaldo?</h3><p>Respaldo del ${esc(s.resumen)}. Antes se guarda una copia del estado actual.</p>
      <div class="fila2"><button class="btn" data-a="cerrarSheet">Cancelar</button><button class="btn primario" data-a="confirmarImport">Reemplazar</button></div>`;
  }
  const cerrar = s.tipo === 'registro' ? 'cerrarRegistro' : 'cerrarSheet';
  return `<div class="velo" data-a="${cerrar}"></div><section class="sheet sheet-${s.tipo}" role="dialog" aria-modal="true">
    <button class="btn-icono cerrar" data-a="${cerrar}" aria-label="Cerrar">✕</button>${cuerpo}</section>`;
}

// ───────────────────────── render ─────────────────────────
function nav() {
  const t = [['sendero', '🗺️', 'Sendero'], ['semana', '📅', 'Semana'], ['atlas', '✨', 'Atlas'], ['mochila', '🎒', 'Mochila']];
  const x = E.expedicion;
  const cl = x?.tramo ? X.clima(x.tramo, hoy()) : null;
  const lineaCinta = `TRAVESÍA 2027 ▸ TRAMO ${x?.tramo || 1} ▸ CLIMA: ${(cl?.tipo || 'despejado').toUpperCase()} ▸ COTA ${fmtNum(L.progreso(E).altitud || 600)} M ▸ LO REAL ES EL COMBUSTIBLE ▸ `;
  return `<div class="cinta" aria-hidden="true"><span>${esc(lineaCinta.repeat(3))}</span></div><nav class="nav">${t.map(([k, ic, n]) => `<button class="${ui.tab === k ? 'activo' : ''}" data-a="tab" data-t="${k}"><span class="nav-ic" aria-hidden="true">${ic}</span><span>${n}</span></button>`).join('')}</nav>`;
}

function render() {
  if (!E) return;
  if (E.expedicion?.cartas && K.actualizar(E.expedicion.cartas, E.dias) > 0) setTimeout(() => toast('✨ Cumpliste la misión de una carta: está lista para usar en el Sendero.'), 900);
  if (ui.sheet && ui.sheet.tipo !== 'registro') document.getElementById('toast').hidden = true;
  const mano = diaDe(hoy()).mano;
  document.body.classList.toggle('suave', mano === 'amarillo' || mano === 'rojo');
  document.body.classList.toggle('zurdo', E.perfil.manoUso === 'izquierda');
  document.documentElement.dataset.tema = E.perfil.tema || 'sistema';
  document.body.classList.toggle('sin-efectos', !!E.perfil.reducirEfectos);
  document.body.classList.toggle('mapa-completo', !!ui.completa && ui.tab === 'sendero' && !ui.pagina);
  try { localStorage.setItem('travesia-tema', E.perfil.tema || 'sistema'); } catch {}
  document.body.classList.toggle('en-sendero', E.meta.configurado && !ui.reentrada && ui.tab === 'sendero' && !ui.pagina);
  let html;
  if (!E.meta.configurado) html = vistaOnboarding() + vistaSheet();
  else if (ui.reentrada) html = vistaReentrada() + vistaSheet();
  else {
    const paginas = { circuito: vistaCircuito, semanaTipo: vistaSemanaTipo, montana: vistaMontana, bitacora: vistaBitacora, explorar: vistaExplorar, equipo: vistaEquipo, linkedin: vistaLinkedin, cursos: vistaCursos, ajustes: vistaAjustes, respaldo: vistaRespaldo, logros: vistaLogros, siEntonces: vistaSiEntonces, reparaciones: vistaReparaciones, escaleras: vistaEscaleras, teoria: vistaTeoria, recuerdos: vistaRecuerdos };
    const tabs = { sendero: vistaSendero, semana: vistaSemanaTab, atlas: vistaAtlas, mochila: vistaMochila };
    html = (ui.pagina ? paginas[ui.pagina]() : tabs[ui.tab]()) + nav() + vistaSheet();
  }
  const y = window.scrollY;
  const sheetY = document.querySelector('.sheet')?.scrollTop || 0;
  const borradores = {};
  raiz.querySelectorAll('textarea[id], input[id]:not([type=file]):not([type=checkbox]):not([type=radio])').forEach(el => { if (el.value && el.value !== el.defaultValue) borradores[el.id] = el.value; });
  const foco = document.activeElement?.id;
  raiz.innerHTML = html;
  for (const [id, v] of Object.entries(borradores)) { const el = document.getElementById(id); if (el && (!el.value || el.value === el.defaultValue)) el.value = v; }
  if (foco && borradores[foco]) document.getElementById(foco)?.focus();
  const sheet = document.querySelector('.sheet');
  if (sheet) sheet.scrollTop = sheetY;
  if (document.getElementById('lienzo3d')) montar3D();
  if (document.getElementById('observatorio')) montarCielo();
  if (ui.tab === 'sendero' && !ui.pagina && ui.centrar && usar3D()) { ui.centrar = false; window.scrollTo(0, 0); }
  else if (ui.tab === 'sendero' && !ui.pagina && ui.centrar && document.getElementById('yo')) {
    ui.centrar = false;
    const r = document.getElementById('yo').getBoundingClientRect();
    window.scrollTo(0, window.scrollY + r.top - window.innerHeight * 0.55);
  } else window.scrollTo(0, y);
  if (ui.nuevosHex.length) setTimeout(() => { ui.nuevosHex = []; }, 50);
}

// ───────────────────────── acciones ─────────────────────────
const A = {
  celda: d => {
    if (ui.animando) return;
    if (energiaDisp() > 0) planificar(d.k);
    ui.seleccion = d.k;
    render();
  },
  avanzar: () => avanzar(),
  retoRegistrar: d => {
    ui.fecha = null; ui.pasoAmanezco = null;
    const conHoja = ['peldano', 'circuitoO', 'duolingo', 'linkedin'];
    ui.sheet = conHoja.includes(d.tipo) ? { tipo: d.tipo, escalera: ui.ultimaEscalera || 'club', volverRegistro: true } : { tipo: 'registro' };
    render();
  },
  retoCambiar: async d => { const x = exp(); x.retoCambio = { tramo: x.tramo, de: d.de, a: d.v }; ui.sheet = { tipo: 'reto' }; await guardar(); render(); },
  retoPausa: async () => { exp().retoPausa = exp().tramo; ui.sheet = { tipo: 'reto' }; await guardar(); render(); toast('🌙 Semana de pausa: lo físico se cambió por cuidado.'); },
  cruzarTramo: async () => {
    const nota = document.getElementById('notaCruce')?.value.trim();
    if (!nota) { toast('Escribe una línea: es lo que hace que el reto cuente de verdad.'); return; }
    const x = exp();
    (x.retosHechos ||= []).push({ tramo: x.tramo, fecha: hoy(), nota });
    nuevoTramo(); ui.sheet = null; ui.centrar = true;
    await guardar(); render(); toast(`🧗 ¡Tramo ${x.tramo}! Nuevo reto a la vista.`);
  },
  tutorialSig: d => {
    if (d.fin === 'true') { E.meta.tutorialSendero = true; ui.sheet = null; guardar(); render(); return; }
    ui.sheet = { tipo: 'tutorial', paso: Number(d.p) }; render();
  },
  armarVivac: async () => {
    const x = exp();
    x.vivacArmado = x.vivacArmado?.pos === x.pos ? null : { pos: x.pos, fecha: hoy() };
    toast(x.vivacArmado ? '⛺ Vivac armado. La noche se resuelve la próxima vez que vuelvas otro día.' : 'Vivac desarmado.');
    await guardar(); render();
  },
  racion: async d => {
    const x = exp();
    const n = x[d.k] + Number(d.d);
    if (n < 0 || n > X.MAX_RACION) return;
    if (d.k === 'comida' && Number(d.d) > 0) { if (energiaDisp() < 1) { toast('No te alcanza la energía para más comida.'); return; } x.gastado += 1; }
    x[d.k] = n;
    await guardar(); render();
  },
  guardarBitacora: async () => {
    const v = id => document.getElementById(id)?.value.trim() || '';
    const e = { fecha: hoy(), motivo: ui.ofertaBitacora || 'libre', vi: v('b1'), decidi: v('b2'), bien: v('b3'), distinto: v('b4') };
    if (!e.vi && !e.decidi && !e.bien && !e.distinto) { A.cerrarSheet(); return; }
    exp().bitacora.push(e);
    ui.ofertaBitacora = null; ui.sheet = null;
    await guardar(); render(); toast('📓 Anotado. Tu oficio crece con la experiencia revisada.');
  },
  agregarCoraje: () => {
    const t = document.getElementById('corajeTexto')?.value.trim();
    if (!t || !ui.corajeSentido) { toast('Escribe la decisión y marca qué tan difícil la sientes.'); return; }
    cambiar(() => { (E.coraje ||= []).push({ id: L.uuid(), texto: t, sentido: ui.corajeSentido, fecha: hoy(), hecho: false }); ui.corajeSentido = null; });
  },
  corajeSentido: d => { ui.corajeSentido = Number(d.v); render(); },
  corajeHecho: d => { ui.sheet = { tipo: 'corajeHecho', id: d.id }; render(); },
  corajeResultado: d => {
    const f = hoy();
    const premio = L.puedeAgregar(diaDe(f), 'coraje');
    cambiar(() => {
      const c = E.coraje.find(x => x.id === d.id);
      Object.assign(c, { hecho: true, resultado: Number(d.v), fechaHecho: f });
      if (premio) diaMut(f).acciones.push({ id: L.uuid(), tipo: 'coraje' });
      if (c.sentido >= 4 && c.resultado <= 2) darInsignia('corajeCalibrado');
      ui.sheet = null;
    });
    toast(premio ? '🦁 Lo hiciste · +2 ⚡' : '🦁 Lo hiciste.');
  },
  ajusteModo: d => cambiar(() => { E.perfil.modoExpedicion = d.v; }),
  ajusteGraficos: d => cambiar(() => { E.perfil.graficos = d.v; }),
  ajusteEscena: d => cambiar(() => { E.perfil.escena = d.v; }),
  ajusteSonido: () => { const on = !E.perfil.sonido; escena3d?.sonido(on); cambiar(() => { E.perfil.sonido = on; }); },
  ajusteFps: () => cambiar(() => { E.perfil.verFps = !E.perfil.verFps; }),
  pruebaBorrarHoy: () => {
    if (!confirm('¿Borrar todo lo registrado hoy (energía, acciones, ánimo)?')) return;
    cambiar(() => { delete E.dias[hoy()]; });
    toast('Listo: el día de hoy quedó en blanco.');
  },
  pruebaReiniciarExp: () => {
    if (!confirm('¿Reiniciar la expedición desde el tramo 1? Tus registros reales no se tocan.')) return;
    const gastadoNuevo = 0;
    cambiar(() => { E.expedicion = expedicionVacia(); E.expedicion.gastado = gastadoNuevo; E.meta.tutorialSendero = false; ui.ruta = []; });
    toast('Expedición reiniciada.');
  },
  ajusteConsecuencias: d => cambiar(() => { E.perfil.consecuencias = d.v; }),
  segAtlas: d => { ui.segAtlas = d.v; window.scrollTo(0, 0); render(); },
  otraPregunta: () => { ui.otraPregunta = (ui.otraPregunta || 0) + 1; render(); },
  repensar: d => {
    const lista = [...C.PREGUNTAS_PENSAR, ...(E.preguntasPropias || [])];
    const i = lista.findIndex(x => x.id === d.id);
    ui.otraPregunta = i - (L.diaNum(hoy()) % lista.length);
    window.scrollTo(0, 0); render();
  },
  guardarPensar: d => {
    const t = document.getElementById('respPensar')?.value.trim();
    if (!t) { toast('Escribe tu respuesta primero.'); return; }
    const f = hoy();
    const premio = L.puedeAgregar(diaDe(f), 'reflexion');
    cambiar(() => {
      (E.reflexiones ||= []).push({ id: L.uuid(), preguntaId: d.id, texto: t, fecha: f });
      if (premio) diaMut(f).acciones.push({ id: L.uuid(), tipo: 'reflexion' });
    });
    toast(premio ? '🧠 Respuesta guardada · +2 ⚡' : '🧠 Respuesta guardada.');
  },
  agregarPregunta: () => {
    const t = document.getElementById('nuevaPregunta')?.value.trim();
    if (!t) return;
    cambiar(() => { (E.preguntasPropias ||= []).push({ id: L.uuid(), tema: 'Mía', texto: t }); });
    toast('Pregunta agregada.');
  },
  abrirTema: d => { ui.temaAbierto = d.id || null; ui.preguntaTema = 0; render(); },
  otraPreguntaTema: () => { ui.preguntaTema = (ui.preguntaTema || 0) + 1; render(); },
  guardarMirarme: d => {
    const t = document.getElementById('respMirarme')?.value.trim();
    if (!t) { toast('Escribe algo primero, aunque sea una línea.'); return; }
    const tema = [...C.TEMAS_INTROSPECCION, ...(E.temasPropios || [])].find(x => x.id === d.id);
    const pregunta = tema.preguntas[(ui.preguntaTema || 0) % tema.preguntas.length];
    const f = hoy();
    const premio = L.puedeAgregar(diaDe(f), 'introspeccion');
    cambiar(() => {
      (E.introspeccion ||= []).push({ id: L.uuid(), temaId: d.id, pregunta, texto: t, fecha: f });
      if (premio) diaMut(f).acciones.push({ id: L.uuid(), tipo: 'introspeccion' });
    });
    toast(premio ? '💭 Guardado · +2 ⚡' : '💭 Guardado.');
  },
  agregarTema: () => {
    const nombre = document.getElementById('temaNombre')?.value.trim();
    const preguntas = (document.getElementById('temaPreguntas')?.value || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (!nombre || !preguntas.length) { toast('Escribe el nombre y al menos una pregunta.'); return; }
    cambiar(() => { (E.temasPropios ||= []).push({ id: L.uuid(), nombre, preguntas }); });
    toast('Tema agregado.');
  },
  toggleLibre: d => {
    const f = hoy();
    cambiar(() => {
      if (E.aldeas[d.id]) {
        const fv = E.aldeas[d.id].fecha;
        delete E.aldeas[d.id];
        if (fv && E.dias[fv]) E.dias[fv].acciones = E.dias[fv].acciones.filter(x => !(x.tipo === 'aldea' && x.datos?.aldea === d.id));
      } else {
        E.aldeas[d.id] = { estado: 'visitada', fecha: f, posicionMetros: 0, cuaderno: null, criticos: [] };
        if (E.perfil.aldeaActual === d.id) { const sig = L.siguienteAldea(d.id); if (sig) E.perfil.aldeaActual = sig; }
        if (L.puedeAgregar(diaDe(f), 'aldea')) diaMut(f).acciones.push({ id: L.uuid(), tipo: 'aldea', datos: { aldea: d.id } });
      }
      ui.sheet = null;
    });
  },
  agregarCurso: d => {
    if (E.cursos.some(c => c.titulo === d.t)) return;
    const f = hoy();
    cambiar(() => { E.cursos.push({ id: L.uuid(), titulo: d.t, inicio: f, fin: L.sumarDias(f, 120), estado: 'enCurso', modulos: [] }); });
    toast('🎓 Agregado a Mochila › Cursos. Define sus módulos ahí.');
  },
  deshacerPaso: () => { ui.ruta?.pop(); render(); },
  limpiarRuta: () => { ui.ruta = []; ui.seleccion = null; render(); },
  guardarDuolingo: () => {
    const f = fechaRegistro();
    if (!L.puedeAgregar(diaDe(f), 'duolingo')) return;
    const v = parseFloat((document.getElementById('nivelIngles')?.value || '').replace(',', '.'));
    cambiar(() => {
      if (v && v > 0) E.ingles.historial.push({ fecha: f, nivel: v });
      diaMut(f).acciones.push({ id: L.uuid(), tipo: 'duolingo' });
      ui.sheet = { tipo: 'registro' };
    });
    toast('🦉 Inglés · +2 ⚡');
  },
  pasoCircuito: d => {
    const f = fechaRegistro();
    if (!L.puedeAgregar(diaDe(f), 'pasoO')) return;
    cambiar(() => { diaMut(f).acciones.push({ id: L.uuid(), tipo: 'pasoO', datos: { que: d.v } }); ui.sheet = { tipo: 'registro' }; });
    toast('🏕️ Paso del Circuito O · +1 ⚡');
  },
  pasoLinkedin: d => {
    const f = fechaRegistro();
    if (!L.puedeAgregar(diaDe(f), 'linkedin')) return;
    cambiar(() => {
      const p = E.linkedin.pasos.find(x => x.id === d.id); p.hecho = true; p.fecha = f;
      diaMut(f).acciones.push({ id: L.uuid(), tipo: 'linkedin', datos: { paso: d.id } });
      ui.sheet = { tipo: 'registro' };
    });
    toast('💼 Paso de LinkedIn · +2 ⚡');
  },
  togglePasoLi: d => cambiar(() => { const p = E.linkedin.pasos.find(x => x.id === d.id); p.hecho = !p.hecho; p.fecha = p.hecho ? hoy() : null; }),
  borrarPasoLi: d => cambiar(() => { E.linkedin.pasos = E.linkedin.pasos.filter(x => x.id !== d.id); }),
  agregarPasoLi: () => { const t = document.getElementById('nuevoPasoLi')?.value.trim(); if (t) cambiar(() => E.linkedin.pasos.push({ id: L.uuid(), texto: t, hecho: false, fecha: null })); },
  marcarModulo: d => cambiar(() => { const m = E.cursos.find(c => c.id === d.c)?.modulos.find(x => x.id === d.m); if (m) { m.hecho = !m.hecho; m.fecha = m.hecho ? hoy() : null; } }),
  modulos: d => cambiar(() => {
    const c = E.cursos.find(x => x.id === d.c);
    if (Number(d.d) > 0) c.modulos.push({ id: L.uuid(), titulo: `Módulo ${c.modulos.length + 1}`, hecho: false, fecha: null });
    else if (c.modulos.length && !c.modulos[c.modulos.length - 1].hecho) c.modulos.pop();
  }),
  onbSig: () => { ui.onb.paso++; render(); },
  onbMano: d => { ui.onb.mano = d.v; render(); },
  onbAldea: d => { const n = Number(d.d) > 0 ? L.siguienteAldea(ui.onb.aldea) : L.anteriorAldea(ui.onb.aldea); if (n) ui.onb.aldea = n; render(); },
  onbPrevias: () => { ui.onb.marcarPrevias = !ui.onb.marcarPrevias; render(); },
  onbFin: async () => { terminarOnboarding(); await guardar(); ui.centrar = true; ui.sheet = { tipo: 'registro' }; render(); },
  seguirCaminando: () => { ui.reentrada = false; ui.sheet = null; alVolverAlMapa(); },

  tab: d => {
    ui.tab = d.t; ui.pagina = null; ui.sheet = null;
    if (d.t === 'sendero') { alVolverAlMapa(); return; }
    window.scrollTo(0, 0); render();
  },
  seg: d => { ui.segSemana = d.v; render(); },
  irPagina: async d => {
    ui.pagina = d.p; ui.sheet = null; ui.reentrada = false;
    if (d.p === 'respaldo') ui.hayInstantanea = !!(await DB.leerInstantanea().catch(() => null));
    window.scrollTo(0, 0); render();
  },
  irProgreso: () => { ui.tab = 'semana'; ui.segSemana = 'progreso'; ui.pagina = null; window.scrollTo(0, 0); render(); },
  atras: () => { ui.pagina = null; window.scrollTo(0, 0); render(); },
  irSemana: d => { ui.tab = 'semana'; ui.segSemana = 'semana'; ui.pagina = null; ui.semanaId = d.id; ui.verOpcionales = false; ui.notaAbierta = null; ui.sheet = null; window.scrollTo(0, 0); render(); },
  semanaNav: d => { const id = semanaActualId(); ui.semanaId = Number(d.d) > 0 ? L.semanaSiguiente(id) : L.semanaAnterior(id); ui.notaAbierta = null; render(); },

  abrirRegistro: () => { ui.fecha = null; ui.pasoAmanezco = null; ui.sheet = { tipo: 'registro' }; render(); },
  cerrarRegistro: () => { ui.sheet = null; ui.fecha = null; ui.tab = 'sendero'; ui.pagina = null; alVolverAlMapa(); },
  volverHoy: () => { ui.fecha = null; ui.pasoAmanezco = null; ui.sheet = { tipo: 'registro' }; render(); },
  irDia: d => { ui.fecha = d.f; ui.reentrada = false; ui.pagina = null; ui.tab = 'sendero'; ui.pasoAmanezco = null; ui.sheet = { tipo: 'registro' }; render(); },

  amanezco: d => cambiar(() => {
    diaMut(fechaRegistro())[d.k] = d.k === 'energia' ? Number(d.v) : d.v;
    if (ui.pasoAmanezco !== 'todos') ui.pasoAmanezco = null;
  }),
  masFichas: () => { ui.masFichas = true; render(); },
  toggleMasHoy: (d, el) => { ui.masHoy = !el.parentElement.open; },
  acostarme: d => cambiar(() => { const dia = diaMut(fechaRegistro()); dia.acostarme = dia.acostarme === d.v ? undefined : d.v; }),
  listoAmanezco: () => { ui.pasoAmanezco = null; render(); },
  saltarPaso: d => cambiar(() => { const dia = diaMut(fechaRegistro()); dia.saltados = [...new Set([...(dia.saltados || []), d.k])]; }),
  editarAmanezco: () => { ui.pasoAmanezco = 'todos'; render(); },
  noche: d => cambiar(() => { const dia = diaMut(fechaRegistro()); const v = d.k === 'animo' ? Number(d.v) : d.v; dia[d.k] = dia[d.k] === v ? undefined : v; }),
  manana: d => cambiar(() => { const dia = diaMut(fechaRegistro()); dia.manana = { ...(dia.manana || {}), [d.k]: !dia.manana?.[d.k] }; }),

  agregar: (d, el) => {
    const f = fechaRegistro();
    if (!L.puedeAgregar(diaDe(f), d.tipo)) return;
    const a = { id: L.uuid(), tipo: d.tipo };
    let nuevaAldea = null;
    const registrar = () => {
      if (!L.puedeAgregar(diaDe(f), d.tipo)) return;
      if (d.tipo === 'aldea' && E.perfil.aldeaActual) {
        a.datos = { aldea: E.perfil.aldeaActual };
        const prev = E.aldeas[E.perfil.aldeaActual];
        if (!prev) nuevaAldea = E.perfil.aldeaActual;
        if (!prev || prev.estado === 'previa') E.aldeas[E.perfil.aldeaActual] = { estado: 'visitada', fecha: f, posicionMetros: L.progreso(E).metrosGanados, cuaderno: null, criticos: [] };
      }
      diaMut(f).acciones.push(a);
    };
    if (!reducirMovimiento()) el?.classList.add('pulso');
    setTimeout(() => cambiar(registrar), reducirMovimiento() ? 0 : 260);
    toast(`${D.FICHAS[d.tipo].icono} ${L.ACCIONES[d.tipo].nombre} · +${L.ACCIONES[d.tipo].destellos} ⚡`, () => cambiar(() => { const dia = diaMut(f); dia.acciones = dia.acciones.filter(x => x.id !== a.id); if (nuevaAldea) delete E.aldeas[nuevaAldea]; }));
  },
  mapaCompleto: () => {
    ui.completa = !ui.completa;
    if (ui.completa) document.documentElement.requestFullscreen?.().catch(() => {});
    else { try { screen.orientation?.unlock?.(); } catch {} if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); }
    window.scrollTo(0, 0);
    render();
  },
  girarMapa: async () => {
    const horizontal = !(screen.orientation?.type || '').startsWith('landscape');
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      await screen.orientation.lock(horizontal ? 'landscape' : 'portrait');
    } catch { toast('Tu celular no deja girar desde la app: activa la rotación automática y gira el teléfono.'); }
  },
  quitarFicha: d => {
    const f = fechaRegistro(), dia = diaMut(f);
    const i = dia.acciones.map(x => x.tipo).lastIndexOf(d.tipo);
    if (i < 0) return;
    const quitada = dia.acciones[i];
    cambiar(() => { dia.acciones.splice(i, 1); });
    toast(`Quitado: ${L.ACCIONES[d.tipo]?.nombre || d.tipo}`, () => cambiar(() => { diaMut(f).acciones.splice(i, 0, quitada); }));
  },
  quitar: d => cambiar(() => { const dia = diaMut(fechaRegistro()); dia.acciones = dia.acciones.filter(a => a.id !== d.id); }),

  abrirSheet: d => {
    if (d.tipo === 'repaso') { A.abrirRepaso(); return; }
    const conTope = { peldano: 'peldano', ahorroO: 'ahorroO', linkedin: 'linkedin', circuitoO: 'pasoO', duolingo: 'duolingo' }[d.tipo];
    if (conTope && !L.puedeAgregar(diaDe(fechaRegistro()), conTope)) return;
    const vieneDeRegistro = ['registro', 'circuitoO', 'salida'].includes(ui.sheet?.tipo);
    ui.sheet = { tipo: d.tipo, desde: d.desde, clave: d.clave, id: d.id, escalera: ui.ultimaEscalera || 'club', volverRegistro: vieneDeRegistro };
    render();
  },
  cerrarSheet: () => {
    const volver = ui.sheet?.volverRegistro;
    ui.sheet = volver ? { tipo: 'registro' } : null;
    if (!volver && ui.tab === 'sendero' && !ui.pagina && !ui.reentrada && E.meta.configurado) { alVolverAlMapa(); return; }
    render();
  },
  // §29: chips que no redibujan (para no perder lo escrito en los campos), salvo en hojas sin campos.
  ensayoHecho: d => {
    const n = d.n; const hecho = E.ensayos?.[n];
    if (hecho && !confirm('¿Desmarcar este ensayo?')) return;
    cambiar(() => { E.ensayos ||= {}; E.ensayos[n] = hecho ? null : hoy(); });
    if (!hecho) toast('📕 Tu ensayo quedó en la biblioteca.');
  },
  archivarCarta: d => { cambiar(() => { const c = exp().cartas.find(y => y.id === d.id); if (c && c.estado === 'mano') c.estado = 'archivo'; ui.sheet = null; }); toast('🗂️ Guardada en tu archivo (Mochila › Cartas).'); },
  activarCarta: d => { if (!K.hayEspacio(exp().cartas)) return; cambiar(() => { const c = exp().cartas.find(y => y.id === d.id); if (c && c.estado === 'archivo') { c.estado = 'mano'; c.activa = hoy(); c.previas = diaDe(hoy()).acciones.map(y => y.id); } ui.sheet = null; }); toast('✨ Carta activa: se cumple con lo que registres desde hoy.'); },
  irMochila: d => { ui.tab = 'mochila'; ui.pagina = d.p; ui.sheet = null; window.scrollTo(0, 0); render(); },
  usarCarta: d => {
    const x = exp();
    const c = (x.cartas || []).find(y => y.id === d.id);
    if (!c || c.estado !== 'lista') return;
    const b = K.BENEFICIOS[c.beneficio];
    cambiar(() => {
      if (c.beneficio === 'energia') x.energiaRegalo = (x.energiaRegalo || 0) + 1;
      else if (c.beneficio === 'fuerzas') x.fuerzas = Math.min(10, (x.fuerzas ?? 10) + 3);
      else if (c.beneficio === 'niebla') x.vistas = [...new Set([...x.vistas, ...X.enRadio(X.dek(x.pos), X.radioVision(equipoActivo(), climaHoy()) + 2)])];
      c.estado = 'usada'; c.usada = hoy();
      ui.sheet = null;
    });
    setTimeout(() => efectoVisual(x.pos, b.icono), 150);
    toast(`${b.icono} ${b.nombre}`);
  },
  pick: (d, el) => {
    const s = ui.sheet; if (!s) return;
    if (s.tipo === 'orden' && d.k === 'momento') { cambiar(() => { E.pieza.momento = d.v; }); return; }
    s[d.k] = d.v;
    if (s.tipo === 'salidaPreparar') { render(); return; }
    el.parentElement.querySelectorAll('.chip').forEach(b => b.classList.toggle('activo', b === el));
    if (d.k === 'esfuerzo') { const b = document.querySelector('[data-a="guardarSalida"]'); if (b) b.disabled = false; }
  },
  pickMulti: (d, el) => {
    const s = ui.sheet; if (!s) return;
    const arr = (s[d.k] ||= []);
    const i = arr.indexOf(d.v);
    if (i >= 0) arr.splice(i, 1); else arr.push(d.v);
    if (s.tipo === 'salidaPreparar') { render(); return; }
    el.classList.toggle('activo', i < 0);
    el.textContent = (i < 0 ? '✅ ' : '⬜ ') + el.textContent.replace(/^(✅|⬜) /, '');
  },
  elegirCerroAnotar: (d, el) => {
    const s = ui.sheet; s.cerro = d.v;
    el.parentElement.querySelectorAll('.chip').forEach(b => b.classList.toggle('activo', b === el));
    const c = cerroPorId(d.v);
    if (c) {
      for (const [id, k] of [['sKm', 'km'], ['sDesnivel', 'desnivel'], ['sAltitud', 'altitud']]) { const inp = document.getElementById(id); if (inp) inp.value = String(c[k]).replace('.', ','); }
      s.tecnica = c.tecnica; s.dias = c.dias || 1;
      for (const [k, v] of [['tecnica', c.tecnica], ['dias', c.dias || 1]]) document.querySelectorAll(`[data-a="pick"][data-k="${k}"]`).forEach(b => b.classList.toggle('activo', b.dataset.v === String(v)));
    }
  },
  guardarPlanSalida: () => {
    const s = ui.sheet;
    cambiar(() => { E.montana.plan = { cerroId: s.cerro, kit: s.kit || null, fecha: hoy() }; ui.sheet = null; });
    toast('🧭 Buena salida. Al volver, toca ⛰️ Cerro › Volví para anotarla.');
  },
  guardarSalida: () => {
    const s = ui.sheet;
    const carga = s.cerro === 'carga';
    const c = cerroPorId(s.cerro);
    const f = fechaRegistro();
    const val = id => document.getElementById(id)?.value.trim() || '';
    const mov = numCampo('sMov'), tot = numCampo('sTotal');
    const reg = {
      id: L.uuid(), fecha: f, cerroId: s.cerro === 'otro' ? null : s.cerro, nivel: c?.nivel ?? null,
      km: numCampo('sKm') || 0, desnivel: numCampo('sDesnivel') || 0, altitud: numCampo('sAltitud') || 0,
      dias: carga ? 1 : Number(s.dias ?? (c?.dias || 1)), minMov: mov ? Math.round(mov * 60) : null, minTotal: tot ? Math.round(tot * 60) : null,
      mochilaKg: s.mochila != null ? Number(s.mochila) : null, aguaL: s.aguaL != null ? Number(s.aguaL) : null, aguaAlcanzo: s.aguaAlcanzo || null,
      clima: s.clima || null, tecnica: carga ? null : (s.tecnica || c?.tecnica || null), esfuerzo: Number(s.esfuerzo), molestia: s.molestia || 'ninguna',
      solo: s.solo || null, gps: (s.extras || []).includes('gps'), recuperacion: null,
      funciono: val('sFunciono'), cambiaria: val('sCambiaria'), kitNota: val('sKit'), kit: E.montana.plan?.kit || null,
    };
    const tipo = carga ? 'caminata' : 'salida';
    const antes = nivelCerro();
    cambiar(() => {
      E.salidas.push(reg);
      if (L.puedeAgregar(diaDe(f), tipo)) diaMut(f).acciones.push({ id: L.uuid(), tipo });
      if (!carga) E.montana.plan = null;
      ui.sheet = { tipo: 'registro' };
    });
    const despues = nivelCerro();
    toast(despues > antes ? `⛰️ ¡Subiste al nivel ${despues} de la escalera: ${C.NIVELES_CERRO[despues]}!` : `${carga ? '🎒' : '⛰️'} Anotado · mañana cuéntame cómo amaneciste (Mochila › Cerros).`);
  },
  recuperacion: d => cambiar(() => { const s = E.salidas.find(x => x.id === d.id); if (s) s.recuperacion = d.v; }),
  borrarSalida: d => { if (!confirm('¿Borrar esta salida de la bitácora?')) return; cambiar(() => {
      const s = E.salidas.find(x => x.id === d.id);
      E.salidas = E.salidas.filter(x => x.id !== d.id);
      const dia = s && E.dias[s.fecha];
      const tipo = s?.cerroId === 'carga' ? 'caminata' : 'salida';
      if (dia && !E.salidas.some(x => x.fecha === s.fecha && (x.cerroId === 'carga') === (tipo === 'caminata'))) { const i = dia.acciones.findIndex(x => x.tipo === tipo); if (i >= 0) dia.acciones.splice(i, 1); }
    }); },
  guardarPesoO: () => { const v = numCampo('pesoO'); if (v && v > 0) { cambiar(() => { E.montana.pesoO = v; }); toast('🎒 Peso guardado.'); } },
  aterrizaje: d => cambiar(() => { const i = Number(d.i); const a = E.pieza.aterrizajes; const j = a.indexOf(i); if (j >= 0) a.splice(j, 1); else a.push(i); }),
  saltarAterrizajes: () => cambiar(() => { E.pieza.saltarAterrizajes = true; }),
  zonaPieza: d => cambiar(() => { const orden = ['caos', 'transitable', 'ordenada']; const z = E.pieza.zonas; z[d.id] = orden[(orden.indexOf(z[d.id] || 'caos') + 1) % 3]; }),
  iniciarOrden: () => {
    ui.timerOrden = Date.now() + 10 * 60 * 1000;
    clearInterval(ui.relojOrden);
    ui.relojOrden = setInterval(() => {
      const r = ui.timerOrden - Date.now();
      const el = document.getElementById('relojOrden');
      if (r <= 0) { clearInterval(ui.relojOrden); navigator.vibrate?.([200, 100, 200]); if (ui.sheet?.tipo === 'orden') render(); return; }
      if (el) el.textContent = `${Math.floor(r / 60000)}:${String(Math.floor(r / 1000) % 60).padStart(2, '0')}`;
    }, 500);
    render();
  },
  terminarOrden: () => {
    const f = fechaRegistro();
    clearInterval(ui.relojOrden); ui.timerOrden = null;
    if (!L.puedeAgregar(diaDe(f), 'orden')) { render(); return; }
    cambiar(() => { diaMut(f).acciones.push({ id: L.uuid(), tipo: 'orden' }); E.pieza.misiones = (E.pieza.misiones || 0) + 1; });
    toast('🧺 Misión de orden · +2 ⚡. Si una zona cambió de estado, márcala.');
  },
  siEntoncesPieza: () => { ui.prefillEntonces = MOMENTOS_PIEZA[E.pieza.momento] || ''; ui.sheet = null; ui.tab = 'mochila'; ui.pagina = 'siEntonces'; render(); },
  guardarCuaderno: d => {
    const f = hoy(), id = d.id;
    const val = x => document.getElementById(x)?.value.trim() || '';
    const nuevo = !E.aldeas[id]?.cuaderno;
    cambiar(() => {
      E.aldeas[id] ||= { estado: 'visitada', fecha: f, posicionMetros: 0, cuaderno: null, criticos: [] };
      E.aldeas[id].cuaderno = { idea: val('cIdea'), donde: val('cDonde'), desacuerdo: val('cDesac'), fuente: val('cFuente'), critico: val('cCritico'), fecha: E.aldeas[id].cuaderno?.fecha || f };
      E.repaso ||= [];
      const ya = new Set(E.repaso.filter(r => r.aldea === id).map(r => r.pregunta));
      for (const i of [0, 1, 2]) { const q = val('cP' + i); if (q && !ya.has(q)) E.repaso.push(RP.nueva({ id: L.uuid(), pregunta: q, aldea: id, hoy: f })); }
      if (nuevo && L.puedeAgregar(diaDe(f), 'cuaderno')) diaMut(f).acciones.push({ id: L.uuid(), tipo: 'cuaderno', datos: { aldea: id } });
      ui.sheet = null;
    });
    const muchas = RP.activas(E.repaso || []) >= 20;
    toast(muchas ? '📓 Guardada. Tienes varias ideas en repaso: puedes jubilar las que ya no te sirvan desde el repaso.' : nuevo ? '📓 Página guardada · +1 ⚡. Sus preguntas vuelven mañana para repasarlas.' : '📓 Página actualizada.');
  },
  abrirRepaso: () => {
    E.repaso = RP.repartir(E.repaso || [], hoy());
    ui.sheet = { tipo: 'repaso', cola: RP.colaHoy(E.repaso, hoy()).map(r => r.id), i: 0, ver: false, hechas: 0 };
    render();
  },
  verCuadernoRepaso: () => { ui.sheet.ver = true; render(); },
  marcarRepaso: d => {
    const s = ui.sheet, f = hoy();
    const id = s.cola[s.i];
    cambiar(() => {
      E.repaso = E.repaso.map(r => (r.id === id ? RP.marcar(r, d.r, f) : r));
      s.i++; s.ver = false; s.hechas = (s.hechas || 0) + 1;
      // +1 ⚡ por la sesión de repaso del día (no por pregunta: «una más» es por curiosidad)
      if (s.hechas >= Math.min(RP.POR_DIA, s.cola.length) && L.puedeAgregar(diaDe(f), 'repaso')) diaMut(f).acciones.push({ id: L.uuid(), tipo: 'repaso' });
    });
  },
  jubilarRepaso: () => { const s = ui.sheet, id = s.cola[s.i]; cambiar(() => { E.repaso = E.repaso.map(r => (r.id === id ? { ...r, archivada: true } : r)); s.i++; s.ver = false; }); toast('Pregunta jubilada: sigue en tu cuaderno.'); },
  repasoUnaMas: () => {
    const s = ui.sheet;
    const siguiente = RP.pendientes(E.repaso || [], hoy()).find(r => !s.cola.includes(r.id));
    if (!siguiente) return;
    s.cola.push(siguiente.id); render();
  },
  guardarCambio: d => {
    const f = hoy(), val = x => document.getElementById(x)?.value.trim() || '';
    if (!val('cAntes') || !val('cAhora')) { toast('Escribe qué pensabas antes y qué piensas ahora.'); return; }
    cambiar(() => {
      (E.cambios ||= []).push({ id: L.uuid(), antes: val('cAntes'), ahora: val('cAhora'), porque: val('cPorque'), aldea: d.id || null, fecha: f });
      ui.sheet = null;
    });
    toast('🔄 Cambio de opinión guardado, con su sello en el cuaderno.');
  },
  guardarHilo: () => {
    const s = ui.sheet, f = hoy();
    const texto = document.getElementById('hTexto')?.value.trim() || '';
    if (!texto) { toast('Escribe en una frase qué une las dos semanas.'); return; }
    cambiar(() => {
      (E.hilos ||= []).push({ id: L.uuid(), a: s.a, b: s.b, texto, fecha: f });
      if ((s.hRepaso || []).includes('si')) (E.repaso ||= []).push({ ...RP.nueva({ id: L.uuid(), pregunta: `¿Qué une «${planDe(s.a)?.tema}» con «${planDe(s.b)?.tema}»?`, origen: 'hilo', hoy: f }), respuesta: texto, a: s.a, b: s.b });
      ui.sheet = null;
    });
    toast('🧵 Conexión guardada: ya se ve en tu Observatorio.');
  },
  exportarTorpedo: d => {
    const plan = Number(d.plan);
    const titulo = plan === 1 ? 'Libertad, voluntad y destino' : 'Poder, territorio y comunidad';
    const lineas = [`# Torpedo · ensayo ${plan} · ${titulo}`, '', `Exportado el ${hoy()} desde Travesía 2027.`, ''];
    const fe = (E.ensayoFicha || {})[plan] || {};
    if (fe.caso || fe.autores || fe.tesis) lineas.push('## Ficha del ensayo', '', ...(fe.caso ? [`- Caso: ${fe.caso}`] : []), ...(fe.autores ? [`- Autores: ${fe.autores}`] : []), ...(fe.tesis ? [`- Tesis tentativa: ${fe.tesis}`] : []), '');
    const planes = plan === 2 ? ['P1-', 'P2-'] : ['P1-'];
    for (const [bid, b] of Object.entries(BLOQUES_TODOS).filter(([k]) => planes.some(x => k.startsWith(x)))) {
      const sem = PLANES_TODOS.filter(p => p.bloque === bid && E.aldeas[p.id]?.cuaderno);
      if (!sem.length) continue;
      lineas.push(`## ${b.nombre}`, '', `**Pregunta del bloque:** ${b.pregunta}`, '');
      if ((E.cierresBloque || {})[bid]) lineas.push(`**Mi cierre:** ${E.cierresBloque[bid]}`, '');
      for (const p of sem) { const c = E.aldeas[p.id].cuaderno; lineas.push(`### Plan ${p.plan} · semana ${p.semana}: ${p.tema}`, '', `- Idea: ${c.idea}`, `- Dónde la veo: ${c.donde}`, `- No estoy de acuerdo: ${c.desacuerdo}`, ...(c.fuente ? [`- Fuente: ${c.fuente}`] : []), ...(c.critico ? [`- Mejor crítico: ${c.critico}`] : []), ''); }
    }
    const delPlan = id => (plan === 2 ? [1, 2] : [1]).includes(planDe(id)?.plan);
    const hilos = (E.hilos || []).filter(h => delPlan(h.a) || delPlan(h.b));
    if (hilos.length) { lineas.push('## Conexiones', ''); for (const h of hilos) lineas.push(`- ${nombreSemana(h.a)} ↔ ${nombreSemana(h.b)}: ${h.texto}`); lineas.push(''); }
    const cambios = (E.cambios || []).filter(c => !c.aldea || delPlan(c.aldea));
    if (cambios.length) { lineas.push('## Cambié de opinión', ''); for (const c of cambios) lineas.push(`- Antes: ${c.antes} → Ahora: ${c.ahora}${c.porque ? ` (por qué: ${c.porque})` : ''}`); lineas.push(''); }
    descargar(`torpedo-plan-${plan}-${hoy()}.md`, lineas.join('\n'), 'text/markdown');
    toast('📄 Torpedo descargado.');
  },
  semanaTipoFicha: d => cambiar(() => {
    const st = (E.perfil.semanaTipo ||= JSON.parse(JSON.stringify(D.SEMANA_TIPO)));
    const dia = (st[d.n] ||= { ancla: '', fichas: [] });
    dia.fichas = dia.fichas.includes(d.t) ? dia.fichas.filter(x => x !== d.t) : [...dia.fichas, d.t];
  }),
  semanaTipoReiniciar: () => { if (confirm('¿Volver a la semana tipo original?')) cambiar(() => { delete E.perfil.semanaTipo; }); },
  crearCurso: () => {
    const val = x => document.getElementById(x)?.value.trim() || '';
    const titulo = val('ncNombre');
    if (!titulo) { toast('Escribe el nombre del curso.'); return; }
    const inicio = val('ncInicio') || hoy(), fin = val('ncFin') || L.sumarDias(inicio, 90);
    const n = Math.max(0, Math.min(40, Number(val('ncModulos')) || 0));
    cambiar(() => { E.cursos.push({ id: L.uuid(), titulo: val('ncEntidad') ? `${titulo} (${val('ncEntidad')})` : titulo, inicio, fin, estado: 'enCurso', costo: 0, modulos: Array.from({ length: n }, (_, i) => ({ id: L.uuid(), titulo: `Módulo ${i + 1}`, hecho: false, fecha: null })) }); });
    toast('🎓 Curso agregado. La ficha 🎓 aparece en «Hoy» mientras esté vigente.');
  },
  equipoO: d => cambiar(() => { const q = circuito().equipo[Number(d.i)]; q.tengo = !q.tengo; }),
  reservaO: d => cambiar(() => { const r = circuito().reservas[Number(d.i)]; r.estado = r.estado === 'reservado' ? 'pendiente' : 'reservado'; r.fecha = r.estado === 'reservado' ? hoy() : null; }),
  metaOTotal: () => cambiar(() => { const c = circuito(); c.meta = c.presupuesto.reduce((s, p) => s + (Number(p.monto) || 0), 0); }),
  quitarCurso: d => { if (!confirm('¿Quitar este curso? Se borran sus módulos.')) return; cambiar(() => { E.cursos = E.cursos.filter(c => c.id !== d.c); }); },
  sheetSet: d => { ui.sheet[d.k] = d.v; render(); },
  guardarPeldano: () => {
    const s = ui.sheet;
    const peldano = E.escaleras[s.escalera]?.peldano ?? 0;
    const como = document.getElementById('comoMeHable')?.value.trim() || '';
    cambiar(() => {
      diaMut(fechaRegistro()).acciones.push({ id: L.uuid(), tipo: 'peldano', datos: { escalera: s.escalera, peldano, ansiedadAntes: s.antes, ansiedadMaxima: s.maxima, comoMeHable: como } });
      ui.ultimaEscalera = s.escalera;
      const max = D.ESCALERAS[s.escalera].peldanos.length - 1;
      ui.sheet = L.ofrecerSiguientePeldano(L.registrosEscalera(E, s.escalera), peldano) && peldano < max ? { tipo: 'ofertaPeldano', escalera: s.escalera, volverRegistro: true } : { tipo: 'registro' };
    });
    toast('🙋 Ejercicio social registrado · +3 ⚡');
  },
  subirPeldano: d => cambiar(() => {
    const max = D.ESCALERAS[d.k].peldanos.length - 1;
    E.escaleras[d.k].peldano = Math.min(max, (E.escaleras[d.k].peldano ?? 0) + 1);
    ui.sheet = ui.sheet?.volverRegistro ? { tipo: 'registro' } : null;
  }),
  bajarPeldano: d => cambiar(() => { E.escaleras[d.k].peldano = Math.max(0, (E.escaleras[d.k].peldano ?? 0) - 1); }),
  guardarAhorro: d => {
    const monto = d.v === 'otro' ? Math.round(Number(document.getElementById('montoOtro')?.value)) : Number(d.v);
    if (!monto || monto <= 0) { toast('Escribe un monto mayor que cero.'); return; }
    cambiar(() => { diaMut(fechaRegistro()).acciones.push({ id: L.uuid(), tipo: 'ahorroO', datos: { monto } }); ui.sheet = { tipo: 'registro' }; });
    toast(`💰 ${fmtPeso(monto)} para el O · +1 ⚡`);
  },
  guardarReparo: () => {
    const v = id => document.getElementById(id)?.value.trim() || '';
    const r = { id: L.uuid(), fecha: hoy(), quePaso: v('r1'), queReparo: v('r2'), queHagoDistinto: v('r3') };
    if (!r.quePaso && !r.queReparo && !r.queHagoDistinto) { A.cerrarSheet(); return; }
    cambiar(() => { E.reparaciones.push(r); ui.sheet = { tipo: 'reparar', listo: true, distinto: r.queHagoDistinto, volverRegistro: ui.sheet?.volverRegistro }; });
  },
  reparoASi: () => { ui.prefillEntonces = ui.sheet.distinto; ui.sheet = null; ui.reentrada = false; ui.pagina = 'siEntonces'; render(); },

  verFragmento: d => { ui.sheet = { tipo: 'fragmento', id: d.id }; render(); },
  verNiebla: d => { ui.sheet = { tipo: 'niebla', id: d.id }; render(); },
  verAldea: d => { ui.sheet = { tipo: 'aldea', id: d.id }; render(); },
  fijarAldea: d => cambiar(() => { E.perfil.aldeaActual = d.id; ui.sheet = null; }),
  abrirCampamento: d => { ui.sheet = { tipo: 'campamento', tramo: Number(d.t) }; render(); },
  elegirRecuerdo: d => {
    cambiar(() => { E.mapa.campamentos.push({ tramo: Number(d.t), fecha: hoy(), recuerdo: d.r }); exp().recuerdosPendientes = (exp().recuerdosPendientes || []).filter(t => t !== Number(d.t)); ui.sheet = Number(d.t) === exp().tramo ? (retoActual().cumplido ? { tipo: 'cruzar' } : { tipo: 'reto' }) : null; ui.centrar = true; });
    toast(`${L.RECUERDOS.find(r => r.id === d.r).icono} Guardado en tu mochila.`);
  },
  verTarjeta: d => cambiar(() => { E.meta.tarjetasVistas = { ...(E.meta.tarjetasVistas || {}), [`${hoy()}:${d.t}`]: true }; }),

  marcarDim: d => cambiar(() => {
    const sem = semMut(semanaActualId());
    if (sem.dims[d.dim] === d.v) delete sem.dims[d.dim]; else sem.dims[d.dim] = d.v;
  }),
  abrirNota: d => { ui.notaAbierta = d.dim; render(); document.querySelector(`[data-campo="nota"][data-dim="${d.dim}"]`)?.focus(); },
  toggleOpcionales: () => { ui.verOpcionales = !ui.verOpcionales; render(); },
  etiquetaEnergia: d => cambiar(() => { const sem = semMut(semanaActualId()); sem[d.k] = { ...(sem[d.k] || { texto: '' }), etiqueta: sem[d.k]?.etiqueta === d.v ? null : d.v }; }),
  patron: d => cambiar(() => { const sem = semMut(semanaActualId()); const s = new Set(sem.patrones || []); s.has(d.id) ? s.delete(d.id) : s.add(d.id); sem.patrones = [...s]; }),
  menu: d => {
    const sem = semMut(semanaActualId());
    const m = new Set(sem.menu || []);
    if (m.has(d.tipo)) m.delete(d.tipo); else if (m.size >= 5) { toast('El menú tiene un máximo de 5.'); return; } else m.add(d.tipo);
    cambiar(() => { sem.menu = [...m]; });
  },
  utilidadSi: d => cambiar(() => {
    const id = semanaActualId();
    const s = E.siEntonces.find(x => x.id === d.id);
    s.utilidad = [...(s.utilidad || []).filter(u => u.semana !== id), { semana: id, valor: d.v }];
  }),
  cerrarSemana: async () => {
    const sem = semMut(semanaActualId());
    const eraCerrada = sem.cerrada;
    sem.cerrada = true; sem.modo = ui.verOpcionales ? 'completo' : (sem.modo || 'expres');
    const idSem = semanaActualId();
    const x = exp();
    let mirador = false;
    const semVacia = !Object.entries(E.dias).some(([f, dd]) => L.semanaISO(f).id === idSem && (dd.acciones || []).length);
    if (!x.miradoresUsados.includes(idSem) && !semVacia && idSem <= L.semanaISO(hoy()).id) {
      asegurarTablero();
      x.vistas = Object.keys(x.tablero.celdas);
      x.miradoresUsados.push(idSem);
      mirador = true;
    }
    await guardar();
    ui.tab = 'sendero'; ui.pagina = null;
    toast(eraCerrada ? 'Cambios guardados.' : `📅 Semana cerrada · +${L.energiaSemana(sem)} ⚡ para el Sendero${mirador ? ' · 🔭 mirador: ves todo el tramo' : ''}`);
    alVolverAlMapa();
  },

  ajusteMano: d => cambiar(() => { E.perfil.manoUso = d.v; }),
  ajusteTema: d => cambiar(() => { E.perfil.tema = d.v; }),
  ajusteEfectos: () => cambiar(() => { E.perfil.reducirEfectos = !E.perfil.reducirEfectos; }),
  ajusteAldea: d => cambiar(() => { const n = Number(d.d) > 0 ? L.siguienteAldea(E.perfil.aldeaActual) : L.anteriorAldea(E.perfil.aldeaActual); if (n) E.perfil.aldeaActual = n; }),
  ajusteSinLectura: () => cambiar(() => { E.perfil.temporadaSinLectura = !E.perfil.temporadaSinLectura; }),

  agregarLogro: () => {
    const t = document.getElementById('nuevoLogro')?.value.trim();
    if (!t) return;
    cambiar(() => { E.logros.push({ id: L.uuid(), fecha: hoy(), texto: t, dim: null }); });
    toast('🏆 Logro guardado.');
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
  copiarCierre: async () => { try { await navigator.clipboard.writeText(ui.textoCierre); toast('Cierre copiado.'); } catch { toast('No se pudo copiar; usa Descargar.'); } },
  descargarCierre: () => descargar(`cierre-${hoy()}.txt`, ui.textoCierre, 'text/plain;charset=utf-8'),
  toggleMirarmeExport: () => { ui.incluirMirarme = !ui.incluirMirarme; render(); },
  exportarReflexiones: () => {
    const lista = [...C.PREGUNTAS_PENSAR, ...(E.preguntasPropias || [])];
    const lineas = [`# Reflexiones de Travesía 2027`, '', `Exportado el ${hoy()}.`, '', '## Pensar', ''];
    for (const r of E.reflexiones || []) { const p = lista.find(x => x.id === r.preguntaId); lineas.push(`### ${r.fecha} · ${p?.tema || ''}`, '', `**Pregunta:** ${p?.texto || ''}`, '', r.texto, ''); }
    if (E.salidas.length) { lineas.push('## Salidas a cerro (datos)', '', '| Fecha | Ruta | km | +m | Altitud | Días | Mochila kg | Horas mov/total | Esfuerzo | Molestia | 24 h |', '|---|---|---|---|---|---|---|---|---|---|---|'); for (const s of E.salidas) lineas.push(`| ${s.fecha} | ${cerroPorId(s.cerroId)?.nombre || (s.cerroId === 'carga' ? 'Caminata con mochila' : 'Otra')} | ${s.km} | ${s.desnivel} | ${s.altitud} | ${s.dias} | ${s.mochilaKg ?? ''} | ${s.minMov ? (s.minMov / 60).toFixed(1) : ''}/${s.minTotal ? (s.minTotal / 60).toFixed(1) : ''} | ${s.esfuerzo} | ${s.molestia} | ${s.recuperacion || ''} |`); lineas.push(''); }
    if ((exp().bitacora || []).length) { lineas.push('## Bitácora de criterio', ''); for (const b of exp().bitacora) lineas.push(`### ${b.fecha} · ${b.motivo}`, '', `- Vi: ${b.vi}`, `- Decidí: ${b.decidi}`, `- Salió bien: ${b.bien}`, `- Haría distinto: ${b.distinto}`, ''); }
    for (const r of exp().retosHechos || []) lineas.push(`- Reto del tramo ${r.tramo} (${r.fecha}): ${r.nota}`);
    if (ui.incluirMirarme) {
      lineas.push('## Mirarme', '');
      const temas = [...C.TEMAS_INTROSPECCION, ...(E.temasPropios || [])];
      for (const e of E.introspeccion || []) lineas.push(`### ${e.fecha} · ${temas.find(t => t.id === e.temaId)?.nombre || ''}`, '', `**Pregunta:** ${e.pregunta}`, '', e.texto, '');
      for (const c of E.coraje || []) lineas.push(`- Coraje: ${c.texto} (antes ${c.sentido}/5${c.hecho ? `, en la práctica ${c.resultado}/5` : ', pendiente'})`);
    }
    descargar(`reflexiones-${hoy()}.md`, lineas.join('\n'), 'text/markdown;charset=utf-8');
    toast('📝 Reflexiones descargadas.');
  },
  exportar: () => {
    E.meta.exportadoEn = new Date().toISOString();
    E.meta.ultimoRespaldo = hoy();
    descargar(`travesia-respaldo-${hoy()}.json`, JSON.stringify(E, null, 2), 'application/json');
    cambiar(() => {});
    toast('💾 Respaldo descargado.');
  },
  confirmarImport: async () => {
    try {
      await DB.guardarInstantanea(E);
      E = ui.importPendiente; ui.importPendiente = null; ui.sheet = null; ui.pagina = null; ui.tab = 'sendero';
      await migrar(); await guardar(); render(); toast('Respaldo importado.');
    } catch (err) { toast('No se pudo importar: ' + err.message); }
  },
  revertir: async () => {
    const inst = await DB.leerInstantanea();
    if (!inst) return;
    E = inst.estado; await guardar(); ui.pagina = null; ui.tab = 'sendero'; render(); toast('Estado anterior restaurado.');
  },
};

// Solo para pruebas automáticas: http://localhost:8080/?debug
if (new URLSearchParams(location.search).has('debug')) window.__t = { A, ui, get E() { return E; }, render: () => render() };

raiz.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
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
  if (campo === 'metaO') { circuito().meta = Math.max(0, Number(el.value) || 0); await guardar(); render(); return; }
  if (campo === 'presO') { circuito().presupuesto[Number(el.dataset.i)].monto = Math.max(0, Number(el.value) || 0); await guardar(); render(); return; }
  if (campo === 'costoEqO') { circuito().equipo[Number(el.dataset.i)].costo = Math.max(0, Number(el.value) || 0); await guardar(); render(); return; }
  if (campo === 'ensayo') { ((E.ensayoFicha ||= {})[el.dataset.n] ||= {})[el.dataset.k] = el.value.trim(); await guardar(); return; }
  if (campo === 'cierreBloque') { (E.cierresBloque ||= {})[el.dataset.b] = el.value.trim(); await guardar(); return; }
  if (campo === 'inicioCurso' || campo === 'finCurso') { const c = E.cursos.find(x => x.id === el.dataset.c); if (c && el.value) c[campo === 'inicioCurso' ? 'inicio' : 'fin'] = el.value; await guardar(); render(); return; }
  if (campo === 'costoCurso') { const c = E.cursos.find(x => x.id === el.dataset.c); if (c) c.costo = Math.max(0, Number(el.value) || 0); await guardar(); render(); return; }
  if (campo === 'animoNota') { diaMut(el.dataset.f).animoNota = el.value.trim(); await guardar(); return; }
  const sem = semMut(semanaActualId());
  if (campo === 'nota') { if (el.value.trim()) sem.notas[el.dataset.dim] = el.value.trim(); else delete sem.notas[el.dataset.dim]; }
  if (campo === 'logro') sem.logro = el.value.trim();
  if (campo === 'tratoJusto') sem.tratoJusto = el.value.trim();
  if (campo === 'energiaMas' || campo === 'energiaMenos') sem[campo] = { ...(sem[campo] || {}), texto: el.value.trim() };
  await guardar();
});

// Aviso amable de sesión corta (solo en el sendero, una vez por sesión).
setInterval(() => {
  if (ui.avisoSesion || !E?.meta.configurado || ui.pagina || ui.sheet || ui.tab !== 'sendero') return;
  if (Date.now() - ui.sesionInicio > 3 * 60 * 1000) { ui.avisoSesion = true; toast('Ya está todo lo de hoy. El mapa te espera mañana.'); }
}, 15000);

// ───────────────────────── arranque ─────────────────────────
async function migrar() {
  E.expedicion ||= expedicionVacia();
  if (!E.expedicion.pos) E.expedicion.pos = E.expedicion.refugio || X.k(...X.INICIO);
  for (const [k, v] of Object.entries({ fuerzas: 10, agua: 0, comida: 0, pasosJornada: 0, bitacora: [], insignias: [], descansoHasta: null, ultimaActividad: null, vivacArmado: null, dia: null })) if (E.expedicion[k] === undefined) E.expedicion[k] = v;
  E.expedicion.ultimoRefugio ||= X.k(...X.INICIO);
  E.expedicion.cartas ||= [];
  E.repaso ||= []; E.cambios ||= []; E.hilos ||= [];
  // §31.7: la altitud que ya llevabas por cerrar semanas no baja con el progreso único.
  if (!E.perfil.progresoV31) { E.expedicion.metrosHeredados = Object.values(E.semanas || {}).reduce((s, w) => s + L.metrosSemana(w), 0); E.perfil.progresoV31 = true; }
  if (!E.perfil.temaV31) { if (!E.perfil.temaV30 || E.perfil.tema === 'expediente') E.perfil.tema = 'sistema'; E.perfil.temaV30 = true; E.perfil.temaV31 = true; }
  E.salidas ||= [];
  E.montana ||= { cursoInvernal: { hecho: false, fecha: null } };
  E.montana.pesoO ||= 12;
  E.montana.plan ??= null;
  E.pieza ||= { aterrizajes: [], zonas: {}, momento: null, misiones: 0, saltarAterrizajes: false };
  E.ingles ||= { inicial: 104.5, fechaInicial: '2026-12-25', historial: [] };
  E.linkedin ||= { pasos: D.LINKEDIN_PASOS.map(texto => ({ id: L.uuid(), texto, hecho: false, fecha: null })) };
  for (const c of E.cursos || []) c.modulos ||= Array.from({ length: c.id === 'curso-marco-logico' ? 13 : 0 }, (_, i) => ({ id: L.uuid(), titulo: `Semana ${i + 1}`, hecho: false, fecha: null }));
  E.mapa ||= { hexRevelados: [], campamentos: [], miradores: [], cumbresMapa: [] };
  E.mapa.hexRevelados ||= [];
  E.mapa.campamentos ||= [];
}

async function iniciar() {
  try { E = await DB.leerEstado(); } catch (err) { raiz.innerHTML = `<main class="pantalla"><p>No se pudo abrir el almacenamiento del navegador: ${esc(err.message)}</p></main>`; return; }
  const f = hoy();
  if (!E) { E = L.estadoVacio(f); ui.onb.aldea = L.aldeaPorCalendario(f) || 'P1-S01'; render(); }
  else {
    await migrar();
    if (E.meta.configurado) {
      ui.reentrada = L.necesitaReentrada(E.meta.ultimaApertura, f);
      E.meta.ultimaAperturaPrevia = E.meta.ultimaApertura;
      E.meta.ultimaApertura = f;
      await guardar();
    }
    if (ui.reentrada || !E.meta.configurado) render(); else alVolverAlMapa();
  }
  DB.pedirPersistencia();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && E) render(); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && ui.completa) { ui.completa = false; try { screen.orientation?.unlock?.(); } catch {} render(); } });
// Al salir de la app se guarda lo escrito en los campos que se guardan solos (data-campo).
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') document.activeElement?.dispatchEvent?.(new Event('change', { bubbles: true })); });

iniciar();
