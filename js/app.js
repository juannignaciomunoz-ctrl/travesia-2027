// app.js — interfaz: Sendero (mapa), Semana, Atlas y Mochila.
import * as L from './logic.js';
import * as D from './datos.js';
import * as DB from './db.js';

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
const nombreAldea = id => { const p = D.PLAN_POR_ID[id]; return p ? `S${p.semana} · ${p.obra}` : '—'; };
const semanaActualId = () => ui.semanaId || L.semanaISO(hoy()).id;
const fechaRegistro = () => ui.fecha || hoy();
const reducirMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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

function tarjetaEstaSemana(enHoja = false) {
  const p = D.PLAN_POR_ID[E.perfil.aldeaActual];
  const f = hoy();
  const foco = D.FOCO_TRIMESTRE[L.trimestre(f)];
  const curso = (E.cursos || []).find(c => f >= c.inicio && f <= c.fin);
  const proximoCurso = (E.cursos || []).filter(c => c.inicio > f).sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  const sociales = Object.entries(D.ESCALERAS).map(([k, e]) => `<li><span class="ayuda-ic">🙋</span><div><strong>${esc(e.nombre)}</strong><p>${esc(e.peldanos[E.escaleras[k]?.peldano ?? 0])}</p></div></li>`).join('');
  return `<section class="${enHoja ? '' : 'tarjeta esta-semana'}">
    ${enHoja ? '' : '<h3>📌 Esta semana</h3>'}
    <ul class="ayuda">
      ${p && !E.perfil.temporadaSinLectura ? `<li><span class="ayuda-ic">📖</span><div><strong>Leer · semana ${p.semana}: ${esc(p.tema)}</strong><p>${esc(p.texto)}</p><p>🎬 ${esc(p.obra)}</p><p class="pregunta">${esc(p.preguntaBloque)}</p></div></li>` : ''}
      ${sociales}
      <li><span class="ayuda-ic">🎓</span><div><strong>Cursos</strong><p>${curso ? esc(curso.titulo) : proximoCurso ? `Empieza el ${esc(fmtDia(proximoCurso.inicio))}: ${esc(proximoCurso.titulo)}` : 'Ninguno por ahora'}</p></div></li>
      <li><span class="ayuda-ic">🧭</span><div><strong>Foco · ${esc(foco.nombre.toLowerCase())}</strong><p>💼 ${esc(foco.trabajo)}</p><p>⛰️ ${esc(foco.montana)}</p><p>🤝 ${esc(foco.gente)}</p></div></li>
    </ul></section>`;
}

const cabeceraPagina = titulo => `<header class="barra-pagina"><button class="btn-icono" data-a="atras" aria-label="Volver">←</button><h2>${esc(titulo)}</h2></header>`;

// ───────────────────────── luces y campamentos ─────────────────────────
function colocarLuces() {
  const p = L.progreso(E);
  const fila = L.filaActual(p.metrosGanados);
  const nuevos = [];
  const n = Math.max(0, L.lucesDisponibles(E));
  const reparto = L.repartirLuces(L.pesoDims(E, hoy()), n);
  for (const dimPref of reparto) {
    const id = L.elegirHex(E, hoy(), p.tramo, fila, dimPref);
    if (!id) break;
    const dim = L.pistaHex(id);
    const fragmentoId = L.elegirFragmento(D.FRAGMENTOS, dim, E.mapa.hexRevelados);
    E.mapa.hexRevelados.push({ hexId: id, tramo: L.parseHex(id).tramo, dim, fragmentoId, fecha: hoy(), origen: 'luz' });
    nuevos.push(id);
  }
  return nuevos;
}

async function alVolverAlMapa() {
  const nuevos = colocarLuces();
  if (nuevos.length) {
    ui.nuevosHex = nuevos;
    await guardar();
    toast(nuevos.length === 1 ? '✦ Se despejó una casilla. Tócala para ver qué hay.' : `✦ Se despejaron ${nuevos.length} casillas. Toca una para ver qué hay.`);
  }
  const pend = L.campamentosPendientes(E);
  if (pend.length && !ui.sheet) ui.sheet = { tipo: 'campamento', tramo: pend[0] };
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
        <li>Cada 3 <strong>✦ destellos</strong> forman una luz que despeja una casilla del mapa.</li>
        <li>El domingo o el lunes cierras la semana y <strong>subes metros</strong>.</li>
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

// ───────────────────────── Sendero (mapa) ─────────────────────────
const R = 30;                       // radio del hexágono
const HW = Math.sqrt(3) * R;        // ancho
const DY = 1.5 * R;                 // alto de fila
const ANCHO_MAPA = HW * 6.5 + 4;

function puntosHex(cx, cy) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 180 * (60 * i - 30);
    return `${(cx + (R - 1.5) * Math.cos(a)).toFixed(1)},${(cy + (R - 1.5) * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

function vistaMapaSVG(p) {
  const tramos = p.tramo + 1; // el siguiente se ve con niebla, como desde un mirador
  const filasTot = tramos * L.FILAS_TRAMO;
  const alto = filasTot * DY + R + 8;
  const centro = (t, r, c) => {
    const g = (t - 1) * L.FILAS_TRAMO + r;
    return [R * 0.9 + c * HW + (g % 2 ? HW / 2 : 0), alto - (g * DY + R + 4)];
  };
  const revelados = new Map(E.mapa.hexRevelados.map(h => [h.hexId, h]));
  const filaYo = L.filaActual(p.metrosGanados);
  const proy = Math.min(L.FILAS_TRAMO - 1, L.filaActual(p.metrosGanados + L.metrosProyectados(E, hoy())));
  const campamentos = new Map(E.mapa.campamentos.map(c => [c.tramo, c]));
  const nuevos = new Set(ui.nuevosHex);
  let celdas = '';
  let senda = '';
  for (let t = 1; t <= tramos; t++) {
    const bioma = L.BIOMAS.slice().reverse().find(b => (t - 1) * L.METROS_POR_TRAMO >= b.desde).id;
    for (let r = 0; r < L.FILAS_TRAMO; r++) {
      for (let c = 0; c < L.COLS_TRAMO; c++) {
        const [cx, cy] = centro(t, r, c);
        const id = L.hexId(t, r, c);
        if (c === L.colSenda(t, r)) {
          const pasado = t < p.tramo || (t === p.tramo && r <= filaYo);
          const enProy = t === p.tramo && r > filaYo && r <= proy;
          senda += `<polygon class="hx senda ${pasado ? 'pisada' : ''} ${enProy ? 'proy' : ''}" points="${puntosHex(cx, cy)}"/>`;
          if (r === L.FILAS_TRAMO - 1) {
            const camp = campamentos.get(t);
            const rec = camp && L.RECUERDOS.find(x => x.id === camp.recuerdo);
            senda += `<text class="ic" x="${cx}" y="${cy}">⛺</text>${rec ? `<text class="ic chico" x="${cx + 17}" y="${cy - 15}">${rec.icono}</text>` : ''}`;
          }
          continue;
        }
        const h = revelados.get(id);
        if (h) {
          celdas += `<g class="hxg ${nuevos.has(id) ? 'nuevo' : ''}" data-a="verFragmento" data-id="${id}" role="button" aria-label="Fragmento: ${esc(D.TITULO_FRAGMENTO[h.dim])}">
            <polygon class="hx revelado d-${h.dim}" points="${puntosHex(cx, cy)}"/><text class="ic" x="${cx}" y="${cy}">${D.ICONO_DIM[h.dim]}</text>
            ${nuevos.has(id) ? `<polygon class="hx niebla sale" points="${puntosHex(cx, cy)}"/>` : ''}</g>`;
        } else {
          const pista = L.pistaHex(id);
          celdas += `<g class="hxg" data-a="verNiebla" data-id="${id}" role="button" aria-label="Niebla">
            <polygon class="hx niebla b-${bioma}" points="${puntosHex(cx, cy)}"/><text class="ic pista" x="${cx}" y="${cy}">${D.ICONO_DIM[pista]}</text></g>`;
        }
      }
    }
  }
  // Aldeas visitadas: casita junto a la senda donde estabas al visitarla
  let marcas = '';
  for (const [aid, a] of Object.entries(E.aldeas).filter(([, a]) => a.estado !== 'previa')) {
    const m = a.posicionMetros || 0;
    const t = Math.floor(m / L.METROS_POR_TRAMO) + 1;
    const r = L.filaActual(m);
    const [cx, cy] = centro(t, r, L.colSenda(t, r));
    marcas += `<text class="ic chico marca" x="${cx - 18}" y="${cy + 15}" data-a="verAldea" data-id="${aid}">🏠</text>`;
  }
  if (Object.values(E.aldeas).some(a => a.estado === 'previa')) {
    const [cx, cy] = centro(1, 0, L.colSenda(1, 0));
    marcas += `<text class="ic chico" x="${cx + 19}" y="${cy + 15}">🏘️</text>`;
  }
  const [mx, my] = centro(p.tramo, filaYo, L.colSenda(p.tramo, filaYo));
  const yo = `<g class="yo" id="yo"><circle cx="${mx}" cy="${my}" r="${R * 0.64}"/><text class="ic" x="${mx}" y="${my}">🧗</text></g>`;
  return `<svg class="mapa" viewBox="0 0 ${ANCHO_MAPA.toFixed(0)} ${alto.toFixed(0)}" width="100%" role="img" aria-label="Mapa de la travesía">
    ${senda}${celdas}${marcas}${yo}</svg>`;
}

function banners(f) {
  const out = [];
  const vistas = E.meta.tarjetasVistas || {};
  for (const t of L.tarjetasDelDia(f)) {
    if (vistas[`${f}:${t}`]) continue;
    if (t === 'semanaNueva') {
      const ant = L.semanaAnterior(L.semanaISO(f).id);
      const cerrada = E.semanas[ant]?.cerrada;
      out.push(`<div class="banner"><button class="banner-txt" data-a="irSemana" data-id="${cerrada ? L.semanaISO(f).id : ant}">📅 ${cerrada ? 'Semana nueva · elige tu menú' : 'Cierra la semana pasada · 30 s'} ›</button><button class="btn-icono" data-a="verTarjeta" data-t="${t}" aria-label="Ocultar">✕</button></div>`);
    }
    if (t === 'cierreQuincenal') out.push(`<div class="banner"><button class="banner-txt" data-a="irProgreso">📝 Cierre quincenal listo para exportar ›</button><button class="btn-icono" data-a="verTarjeta" data-t="${t}" aria-label="Ocultar">✕</button></div>`);
    if (t === 'trimestreNuevo') out.push(`<div class="banner"><button class="banner-txt" data-a="irProgreso">🧭 Trimestre nuevo · ${esc(D.FOCO_TRIMESTRE[L.trimestre(f)].nombre)} ›</button><button class="btn-icono" data-a="verTarjeta" data-t="${t}" aria-label="Ocultar">✕</button></div>`);
  }
  if (L.necesitaRecordatorioRespaldo(E.meta, f)) out.push(`<div class="banner"><button class="banner-txt" data-a="irPagina" data-p="respaldo">💾 Hace 14 días o más sin respaldo ›</button></div>`);
  const pend = L.campamentosPendientes(E);
  if (pend.length) out.push(`<div class="banner"><button class="banner-txt" data-a="abrirCampamento" data-t="${pend[0]}">⛺ Llegaste a un campamento · elige tu recuerdo ›</button></div>`);
  return out.slice(0, 2).join('');
}

function vistaSendero() {
  const f = hoy();
  const p = L.progreso(E);
  const lin = L.linterna(E);
  const d = diaDe(f);
  const avance = (p.metrosGanados % L.METROS_POR_TRAMO) / L.METROS_POR_TRAMO;
  const si = E.siEntonces.find(s => s.activo);
  let pista;
  if (!d.energia) pista = '¿Cómo amaneces? Toca ＋';
  else if (d.mano === 'amarillo' || d.mano === 'rojo') pista = 'Mano sensible: revisa agarre y bastones.';
  else if (d.manana?.importante) pista = 'Mañana es importante: ¿cierras temprano hoy?';
  else pista = L.sugerenciaEnergia(d.energia);
  return `
  <div class="hud" role="status">
    <div class="hud-item"><span class="hud-ic">⛰️</span><strong>${fmtNum(p.altitud)} m</strong></div>
    <div class="hud-item" aria-label="${lin.resto} de 3 destellos para la próxima luz"><span class="hud-ic destello">✦</span>
      <span class="puntos">${[0, 1, 2].map(i => `<i class="${i < lin.resto ? 'on' : ''}"></i>`).join('')}</span></div>
    <div class="hud-item hud-camp" aria-label="Faltan ${p.alCampamento} metros para el campamento"><span class="hud-ic">⛺</span><span class="barra"><span style="width:${Math.round(avance * 100)}%"></span></span><span class="hud-num">${p.alCampamento} m</span></div>
  </div>
  <main class="sendero">
    ${banners(f)}
    <div class="lienzo b-${p.bioma.id}">${vistaMapaSVG(p)}</div>
  </main>
  <div class="dock">
    ${pista ? `<p class="pildora">${esc(pista)}</p>` : ''}
    ${si && d.energia ? `<p class="pildora si">Si ${esc(si.si)} → ${esc(si.entonces)}</p>` : ''}
    <div class="dock-fila">
      <button class="dock-btn" data-a="abrirSheet" data-tipo="estaSemana">📌<span>Esta semana</span></button>
      <button class="fab" data-a="abrirRegistro" aria-label="Registrar lo de hoy">＋</button>
      <button class="dock-btn" data-a="abrirSheet" data-tipo="ayuda" data-clave="sendero">❔<span>Ayuda</span></button>
    </div>
  </div>`;
}

// ───────────────────────── hoja de registro ─────────────────────────
const FICHAS_ORDEN = ['fuerza', 'caminata', 'aldea', 'curso', 'postulacion', 'conversacion', 'articulo', 'pasoO', 'ahorroO', 'peldano', 'pausa'];
const cursoVigente = f => (E.cursos || []).some(c => f >= c.inicio && f <= c.fin);

function bloquesAmanezco(d) {
  const cuando = ui.fecha && ui.fecha !== hoy() ? 'ese día' : 'hoy';
  return {
    energia: `<p class="etiqueta">¿Energía ${cuando}?</p><div class="fila5">${[['1', '😴'], ['2', '😐'], ['3', '🙂'], ['4', '😊'], ['5', '⚡']].map(([v, ic]) => `<button class="btn cuadrado energia ${d.energia === Number(v) ? 'activo' : ''}" data-a="amanezco" data-k="energia" data-v="${v}" aria-label="Energía ${v}"><span>${ic}</span><small>${v}</small></button>`).join('')}</div>`,
    mano: `<p class="etiqueta">Semáforo de la mano</p><div class="fila3">${[['verde', '🟢 Verde'], ['amarillo', '🟡 Amarillo'], ['rojo', '🔴 Rojo']].map(([v, t]) => `<button class="btn ${d.mano === v ? 'activo' : ''}" data-a="amanezco" data-k="mano" data-v="${v}">${t}</button>`).join('')}</div>`,
    sueno: `<p class="etiqueta">Anoche dormí</p><div class="fila4">${['<6', '6-7', '7-8', '>8'].map(v => `<button class="btn ${d.suenoHoras === v ? 'activo' : ''}" data-a="amanezco" data-k="suenoHoras" data-v="${v}">${esc(v)} h</button>`).join('')}</div>`,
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
  const def = L.ACCIONES[tipo];
  const fi = D.FICHAS[tipo];
  const d = diaDe(f);
  const n = d.acciones.filter(a => a.tipo === tipo).length;
  const lleno = !L.puedeAgregar(d, tipo);
  const menu = (E.semanas[L.semanaISO(f).id]?.menu || []).includes(tipo);
  const etiqueta = tipo === 'aldea' && E.perfil.aldeaActual ? `Lectura S${D.PLAN_POR_ID[E.perfil.aldeaActual]?.semana ?? ''}` : fi.corto;
  return `<button class="ficha ${n ? 'hecha' : ''} ${menu ? 'menu' : ''}" data-a="${def.subflujo ? 'abrirSheet' : 'agregar'}" data-tipo="${tipo}" ${lleno ? 'disabled' : ''} aria-label="${esc(def.nombre)}${n ? `, registrado ${n}` : ''}">
    <span class="ficha-ic">${fi.icono}</span><span class="ficha-txt">${esc(etiqueta)}</span><span class="ficha-sub">${esc(fi.sub)}</span>
    ${n ? `<span class="insignia">${def.tope > 1 ? n : '✓'}</span>` : `<span class="mas-destellos">+${def.destellos}✦</span>`}</button>`;
}

function vistaRegistro() {
  const f = fechaRegistro();
  const esHoy = f === hoy();
  const d = diaDe(f);
  const fichas = FICHAS_ORDEN.filter(t => !(t === 'aldea' && E.perfil.temporadaSinLectura) && !(t === 'curso' && !cursoVigente(f)));
  return `
    <div class="tarjeta-cab"><h3>${esHoy ? 'Hoy' : esc(fmtDia(f))}</h3>
      <span>${esHoy ? `<button class="enlace" data-a="abrirSheet" data-tipo="otroDia">Otro día</button>` : `<button class="enlace" data-a="volverHoy">Volver a hoy</button>`}${botonAyuda('registro')}</span></div>
    <h4 class="paso-titulo">1 · ¿Cómo amaneces?</h4>
    ${bloqueAmanezco(f)}
    <h4 class="paso-titulo">2 · ¿Qué hiciste ${esHoy ? 'hoy' : 'ese día'}? <span class="suave">toca lo que hiciste</span></h4>
    <div class="fichas">${fichas.map(t => ficha(t, f)).join('')}</div>
    <h4 class="paso-titulo">3 · Para mañana <span class="suave">opcional</span></h4>
    <div class="fila2 manana">
      <button class="btn con-sub ${d.manana?.cerro ? 'activo' : ''}" data-a="manana" data-k="cerro">⛰️ Cerro mañana<small>hoy descansar cuenta</small></button>
      <button class="btn con-sub ${d.manana?.importante ? 'activo' : ''}" data-a="manana" data-k="importante">⭐ Día importante<small>dormir temprano</small></button>
    </div>
    ${d.acciones.length ? `<details class="registrado"><summary>Registrado: ${d.acciones.length}</summary><ul class="registro">${d.acciones.map(a => `<li><span>${esc(descAccion(a))}</span><button class="btn-icono" data-a="quitar" data-id="${a.id}" aria-label="Quitar ${esc(descAccion(a))}">✕</button></li>`).join('')}</ul></details>` : ''}
    <div class="fila2 pie-hoja">
      <button class="btn" data-a="abrirSheet" data-tipo="reparar">🩹 Reparar</button>
      <button class="btn primario" data-a="cerrarRegistro">Listo</button>
    </div>`;
}

function descAccion(a) {
  const def = L.ACCIONES[a.tipo];
  const ic = D.FICHAS[a.tipo]?.icono || '';
  if (a.tipo === 'ahorroO') return `${ic} Ahorro O: ${fmtPeso(a.datos?.monto || 0)}`;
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
        <span class="metros-sem">${sem.cerrada ? '✓ cerrada' : 'abierta'} · ${L.metrosSemana(sem)} m</span></div>
      <button class="btn cuadrado" data-a="semanaNav" data-d="1" aria-label="Semana siguiente" ${esFutura ? 'disabled' : ''}>›</button>
    </div>
    <div class="tarjeta-cab"><h3>¿Cómo te fue esta semana en cada área?</h3>${botonAyuda('semana')}</div>
    <p class="suave">● Avancé · ◐ Algo · ☾ Pausa elegida. El borde punteado es una sugerencia según lo que registraste.</p>
    ${filas}
    <button class="btn ancho" data-a="toggleOpcionales">${ui.verOpcionales ? 'Ocultar extras' : '＋ Logro, energía, menú y si-entonces'}</button>
    ${ui.verOpcionales ? opcionales : ''}
    <div class="pegado"><button class="btn primario ancho" data-a="cerrarSemana">${sem.cerrada ? 'Guardar cambios' : 'Cerrar semana'}</button></div>`;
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
  const plan = n => Object.entries(D.BLOQUES).filter(([bid]) => bid.startsWith(`P${n}`)).map(([bid, b]) => {
    const aldeas = D.PLANES.filter(p => p.bloque === bid);
    const hechas = aldeas.filter(p => E.aldeas[p.id]).length;
    return `<section class="constelacion">
      <div class="tarjeta-cab"><h3>${esc(b.nombre)}</h3><span class="suave">${hechas}/${aldeas.length}</span></div>
      <p class="pregunta">${esc(b.pregunta)}</p>
      <div class="estrellas">${aldeas.map(p => {
        const enCurso = E.perfil.aldeaActual === p.id;
        return `<button class="estrella ${E.aldeas[p.id] ? 'vista' : ''} ${enCurso ? 'en-curso' : ''}" data-a="verAldea" data-id="${p.id}" aria-label="Semana ${p.semana}: ${esc(p.tema)}">${p.semana}</button>`;
      }).join('')}</div>
    </section>`;
  }).join('');
  return `
  <main class="pantalla con-nav atlas">
    <div class="tarjeta-cab"><h2>✨ Atlas</h2>${botonAyuda('atlas')}</div>
    ${tarjetaEstaSemana()}
    <h2>Libertad, voluntad y destino</h2>
    ${plan(1)}
    <h2>Poder, territorio y comunidad</h2>
    ${plan(2)}
  </main>`;
}

// ───────────────────────── Mochila ─────────────────────────
function vistaMochila() {
  const items = [
    ['logros', '🏆', 'Logros'], ['escaleras', '🧗', 'Escaleras'], ['siEntonces', '🔁', 'Si-entonces'],
    ['reparaciones', '🩹', 'Reparar'], ['recuerdos', '🧭', 'Recuerdos'], ['respaldo', '💾', 'Respaldo'],
    ['ajustes', '⚙️', 'Ajustes'], ['teoria', '🔬', 'Por qué funciona'],
  ];
  return `
  <main class="pantalla con-nav">
    <div class="tarjeta-cab"><h2>🎒 Mochila</h2>${botonAyuda('mochila')}</div>
    <div class="mosaico">${items.map(([p, ic, t]) => `<button class="tesela" data-a="irPagina" data-p="${p}"><span class="tesela-ic">${ic}</span><span>${t}</span></button>`).join('')}</div>
  </main>`;
}

function vistaRecuerdos() {
  const cs = E.mapa.campamentos;
  return `<main class="pantalla con-nav">${cabeceraPagina('Recuerdos')}
    ${cs.length ? `<div class="mosaico">${cs.map(c => { const r = L.RECUERDOS.find(x => x.id === c.recuerdo); return `<div class="tesela"><span class="tesela-ic">${r?.icono}</span><span>${esc(r?.nombre)}</span><span class="suave">Campamento ${c.tramo}</span></div>`; }).join('')}</div>`
      : '<p class="vacio"><span>⛺</span>Cada 150 m llegas a un campamento y eliges un recuerdo.</p>'}
    <h3>Casillas descubiertas</h3>
    ${E.mapa.hexRevelados.length ? `<ul class="lista">${[...E.mapa.hexRevelados].reverse().map(h => `<li><span>${D.ICONO_DIM[h.dim]} ${esc(D.FRAGMENTO_POR_ID[h.fragmentoId]?.texto || '')}</span></li>`).join('')}</ul>` : '<p class="suave">Todavía ninguna. Registra algo con ＋.</p>'}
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
  } else if (s.tipo === 'ahorroO') {
    cuerpo = `<h3>💰 Ahorro para el O</h3>
      <div class="fila2"><button class="btn" data-a="guardarAhorro" data-v="10000">+$10.000</button><button class="btn" data-a="guardarAhorro" data-v="30000">+$30.000</button></div>
      <div class="fila-campo"><input class="campo" id="montoOtro" type="number" inputmode="numeric" min="1" placeholder="Otro monto"><button class="btn primario" data-a="guardarAhorro" data-v="otro">OK</button></div>`;
  } else if (s.tipo === 'reparar') {
    cuerpo = s.listo ? `<div class="fragmento"><span class="frag-ic">🩹</span><h3>Listo. Esto ya está reparado.</h3></div>
      ${s.distinto ? `<button class="btn ancho" data-a="reparoASi">Convertirlo en un si-entonces</button>` : ''}
      <button class="btn primario ancho" data-a="cerrarSheet">Cerrar</button>` : `<h3>🩹 Reparar</h3>
      <label class="etiqueta" for="r1">Qué pasó</label><textarea class="campo" id="r1"></textarea>
      <label class="etiqueta" for="r2">Qué reparo</label><textarea class="campo" id="r2"></textarea>
      <label class="etiqueta" for="r3">Qué hago distinto</label><textarea class="campo" id="r3"></textarea>
      <button class="btn primario ancho" data-a="guardarReparo">Listo</button>`;
  } else if (s.tipo === 'otroDia') {
    const base = hoy();
    const n = s.desde === 'reentrada' && E.meta.ultimaAperturaPrevia ? Math.min(14, L.diasEntre(E.meta.ultimaAperturaPrevia, base)) : 7;
    const dias = Array.from({ length: Math.max(1, n) }, (_, i) => L.sumarDias(base, -(i + 1)));
    cuerpo = `<h3>¿Qué día anotas?</h3><div class="pila">${dias.map(f => `<button class="btn ancho" data-a="irDia" data-f="${f}">${esc(fmtDia(f))}${E.dias[f]?.acciones?.length ? ' · ✓' : ''}</button>`).join('')}</div>`;
  } else if (s.tipo === 'fragmento') {
    const h = E.mapa.hexRevelados.find(x => x.hexId === s.id);
    const fr = D.FRAGMENTO_POR_ID[h?.fragmentoId];
    cuerpo = `<div class="fragmento d-${h.dim}"><span class="frag-ic">${D.ICONO_DIM[h.dim]}</span><p class="etiqueta">${esc(D.TITULO_FRAGMENTO[h.dim])}</p>
      <p class="frag-txt">${esc(fr?.texto || '')}</p><p class="suave">Descubierta el ${esc(fmtDia(h.fecha))}</p></div>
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
    const p = D.PLAN_POR_ID[s.id];
    const est = E.aldeas[s.id]?.estado;
    cuerpo = `<p class="etiqueta">Plan ${p.plan} · Semana ${p.semana}${est ? ` · ${est === 'previa' ? 'recorrida antes' : 'visitada'}` : ''}</p>
      <h3>${esc(p.tema)}</h3><p>📖 ${esc(p.texto)}</p><p>🎬 ${esc(p.obra)}</p><p class="pregunta">${esc(p.preguntaBloque)}</p>
      ${E.perfil.aldeaActual === s.id ? '<p class="suave">Es tu aldea en curso.</p>' : `<button class="btn primario ancho" data-a="fijarAldea" data-id="${s.id}">Fijar como aldea en curso</button>`}`;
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
  return `<nav class="nav">${t.map(([k, ic, n]) => `<button class="${ui.tab === k ? 'activo' : ''}" data-a="tab" data-t="${k}"><span class="nav-ic" aria-hidden="true">${ic}</span><span>${n}</span></button>`).join('')}</nav>`;
}

function render() {
  if (!E) return;
  if (ui.sheet && ui.sheet.tipo !== 'registro') document.getElementById('toast').hidden = true;
  const mano = diaDe(hoy()).mano;
  document.body.classList.toggle('suave', mano === 'amarillo' || mano === 'rojo');
  document.body.classList.toggle('zurdo', E.perfil.manoUso === 'izquierda');
  document.body.classList.toggle('en-sendero', E.meta.configurado && !ui.reentrada && ui.tab === 'sendero' && !ui.pagina);
  let html;
  if (!E.meta.configurado) html = vistaOnboarding() + vistaSheet();
  else if (ui.reentrada) html = vistaReentrada() + vistaSheet();
  else {
    const paginas = { ajustes: vistaAjustes, respaldo: vistaRespaldo, logros: vistaLogros, siEntonces: vistaSiEntonces, reparaciones: vistaReparaciones, escaleras: vistaEscaleras, teoria: vistaTeoria, recuerdos: vistaRecuerdos };
    const tabs = { sendero: vistaSendero, semana: vistaSemanaTab, atlas: vistaAtlas, mochila: vistaMochila };
    html = (ui.pagina ? paginas[ui.pagina]() : tabs[ui.tab]()) + nav() + vistaSheet();
  }
  const y = window.scrollY;
  const sheetY = document.querySelector('.sheet')?.scrollTop || 0;
  raiz.innerHTML = html;
  const sheet = document.querySelector('.sheet');
  if (sheet) sheet.scrollTop = sheetY;
  if (ui.tab === 'sendero' && !ui.pagina && ui.centrar && document.getElementById('yo')) {
    ui.centrar = false;
    const r = document.getElementById('yo').getBoundingClientRect();
    window.scrollTo(0, window.scrollY + r.top - window.innerHeight * 0.55);
  } else window.scrollTo(0, y);
  if (ui.nuevosHex.length) setTimeout(() => { ui.nuevosHex = []; }, 50);
}

// ───────────────────────── acciones ─────────────────────────
const A = {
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
  listoAmanezco: () => { ui.pasoAmanezco = null; render(); },
  saltarPaso: d => cambiar(() => { const dia = diaMut(fechaRegistro()); dia.saltados = [...new Set([...(dia.saltados || []), d.k])]; }),
  editarAmanezco: () => { ui.pasoAmanezco = 'todos'; render(); },
  manana: d => cambiar(() => { const dia = diaMut(fechaRegistro()); dia.manana = { ...(dia.manana || {}), [d.k]: !dia.manana?.[d.k] }; }),

  agregar: (d, el) => {
    const f = fechaRegistro();
    if (!L.puedeAgregar(diaDe(f), d.tipo)) return;
    const a = { id: L.uuid(), tipo: d.tipo };
    const registrar = () => {
      if (d.tipo === 'aldea' && E.perfil.aldeaActual) {
        a.datos = { aldea: E.perfil.aldeaActual };
        const prev = E.aldeas[E.perfil.aldeaActual];
        if (!prev || prev.estado === 'previa') E.aldeas[E.perfil.aldeaActual] = { estado: 'visitada', fecha: f, posicionMetros: L.progreso(E).metrosGanados, cuaderno: null, criticos: [] };
      }
      diaMut(f).acciones.push(a);
    };
    if (!reducirMovimiento()) el?.classList.add('pulso');
    setTimeout(() => cambiar(registrar), reducirMovimiento() ? 0 : 260);
    toast(`${D.FICHAS[d.tipo].icono} ${L.ACCIONES[d.tipo].nombre} · +${L.ACCIONES[d.tipo].destellos} ✦`, () => cambiar(() => { const dia = diaMut(f); dia.acciones = dia.acciones.filter(x => x.id !== a.id); }));
  },
  quitar: d => cambiar(() => { const dia = diaMut(fechaRegistro()); dia.acciones = dia.acciones.filter(a => a.id !== d.id); }),

  abrirSheet: d => {
    if ((d.tipo === 'peldano' || d.tipo === 'ahorroO') && !L.puedeAgregar(diaDe(fechaRegistro()), d.tipo)) return;
    ui.sheet = { tipo: d.tipo, desde: d.desde, clave: d.clave, escalera: ui.ultimaEscalera || 'club', volverRegistro: ui.sheet?.tipo === 'registro' };
    render();
  },
  cerrarSheet: () => {
    const volver = ui.sheet?.volverRegistro;
    ui.sheet = volver ? { tipo: 'registro' } : null;
    if (!volver && ui.tab === 'sendero' && !ui.pagina && !ui.reentrada && E.meta.configurado) { alVolverAlMapa(); return; }
    render();
  },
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
    toast('🙋 Ejercicio social registrado · +3 ✦');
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
    toast(`💰 ${fmtPeso(monto)} para el O · +1 ✦`);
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
    cambiar(() => { E.mapa.campamentos.push({ tramo: Number(d.t), fecha: hoy(), recuerdo: d.r }); ui.sheet = null; });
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
    await guardar();
    ui.tab = 'sendero'; ui.pagina = null;
    toast(eraCerrada ? 'Cambios guardados.' : `📅 Semana cerrada · subes ${L.metrosSemana(sem)} m`);
    alVolverAlMapa();
  },

  ajusteMano: d => cambiar(() => { E.perfil.manoUso = d.v; }),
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
  const sem = semMut(semanaActualId());
  if (campo === 'nota') { if (el.value.trim()) sem.notas[el.dataset.dim] = el.value.trim(); else delete sem.notas[el.dataset.dim]; }
  if (campo === 'logro') sem.logro = el.value.trim();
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

iniciar();
