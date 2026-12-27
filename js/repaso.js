// repaso.js — repaso espaciado de ideas (DISENO_JUEGO.md §6.6 y §34.3). Lógica pura, sin interfaz.
// Escalones: 0 → 1 día · 1 → 3 · 2 → 7 · 3 → 30 · 4 = asentada (repaso opcional a los 90 días).
export const INTERVALOS = [1, 3, 7, 30];
export const ASENTADA = 4;
export const POR_DIA = 2, MAX_DIA = 5, UMBRAL_REPARTO = 6;

const sumar = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export function nueva({ id, pregunta, aldea = null, origen = 'cuaderno', hoy }) {
  return { id, pregunta, aldea, origen, escalon: 0, proxima: sumar(hoy, 1), ultimoIntervalo: 1, historial: [], creada: hoy };
}

// resultado: 'completa' | 'costo' | 'escapo'
export function marcar(item, resultado, hoy) {
  const it = { ...item, historial: [...(item.historial || []), { fecha: hoy, resultado }] };
  if (resultado === 'completa') {
    if (it.escalon >= ASENTADA) { it.final = true; return it; } // repaso final de los 90 días: queda en el cuaderno
    if (it.repetir) {
      // después de un «Costó», una respuesta completa repite el intervalo completo del mismo escalón antes de subir
      it.repetir = false;
      const dias = INTERVALOS[it.escalon];
      it.ultimoIntervalo = dias; it.proxima = sumar(hoy, dias);
    } else {
      it.escalon = Math.min(ASENTADA, it.escalon + 1);
      const dias = it.escalon >= ASENTADA ? 90 : INTERVALOS[it.escalon];
      it.ultimoIntervalo = dias; it.proxima = sumar(hoy, dias);
    }
  } else if (resultado === 'costo') {
    const dias = Math.max(1, Math.floor((it.ultimoIntervalo || 1) / 2));
    it.ultimoIntervalo = dias; it.proxima = sumar(hoy, dias); it.repetir = true;
  } else {
    it.escalon = 0; it.ultimoIntervalo = 1; it.proxima = sumar(hoy, 1); it.repetir = false;
  }
  return it;
}

// Primero los escalones bajos (el olvido es más rápido al principio), luego las más atrasadas.
export const pendientes = (items, hoy) => items.filter(i => !i.archivada && !i.final && i.proxima <= hoy)
  .sort((a, b) => a.escalon - b.escalon || a.proxima.localeCompare(b.proxima));
export const activas = items => items.filter(i => !i.archivada && !i.final && i.escalon < ASENTADA).length;

// Redistribución silenciosa: si hay más de 6 pendientes, las que pasan de la 6ª se reprograman de a 2 por día.
// Devuelve una copia de los items con las fechas ajustadas (el escalón no cambia).
export function repartir(items, hoy) {
  const pend = pendientes(items, hoy);
  if (pend.length <= UMBRAL_REPARTO) return items;
  // cupo diario: cada sobrante va al primer día siguiente con menos de 2 preguntas ya agendadas
  const agenda = new Map();
  for (const it of items) if (!it.archivada && !it.final && it.proxima > hoy) agenda.set(it.proxima, (agenda.get(it.proxima) || 0) + 1);
  const mover = new Map();
  for (const it of pend.slice(UMBRAL_REPARTO)) {
    let k = 1; while ((agenda.get(sumar(hoy, k)) || 0) >= POR_DIA) k++;
    const f = sumar(hoy, k); agenda.set(f, (agenda.get(f) || 0) + 1); mover.set(it.id, f);
  }
  return items.map(it => (mover.has(it.id) ? { ...it, proxima: mover.get(it.id) } : it));
}

// Cola de hoy: hasta `cuantas` preguntas (2 por defecto, "una más" hasta 5). Nunca se muestra su tamaño total.
export const colaHoy = (items, hoy, cuantas = POR_DIA) => pendientes(items, hoy).slice(0, Math.min(MAX_DIA, cuantas));
export const hayRepaso = (items, hoy) => pendientes(items, hoy).length > 0;
