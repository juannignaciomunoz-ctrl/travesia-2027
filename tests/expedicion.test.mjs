import test from 'node:test';
import assert from 'node:assert/strict';
import * as X from '../js/expedicion.js';

test('vecinos odd-r: 6 en el centro, menos en bordes', () => {
  assert.equal(X.vecinos(2, 3).length, 6);
  assert.equal(X.vecinos(0, 0).length, 2);
  assert.ok(X.vecinos(2, 2).some(([c, r]) => c === 1 && r === 1)); // fila par: arriba-izquierda
  assert.ok(X.vecinos(2, 3).some(([c, r]) => c === 3 && r === 2)); // fila impar: abajo-derecha
  for (const [c, r] of X.vecinos(3, 4)) assert.equal(X.distancia([3, 4], [c, r]), 1);
});

test('costos: equipo y sendero conocido nunca abren río ni grieta', () => {
  assert.equal(X.costo('rio', {}, { conocido: true }), Infinity);
  assert.equal(X.costo('rio', { cuerda: true }), 2);
  assert.equal(X.costo('grieta', {}, { conocido: true }), Infinity);
  assert.equal(X.costo('nieve', {}), 3);
  assert.equal(X.costo('nieve', { piolet: true }), 2);
  assert.equal(X.costo('nieve', {}, { conocido: true }), 1);
  assert.equal(X.costo('pedrero', { bastones: true }), 1);
  assert.equal(X.costo('cresta', {}, { clima: { tipo: 'viento' } }), 3);
  assert.equal(X.costo('roca', { cuerda: true, piolet: true }), Infinity);
});

test('generación: determinista y siempre jugable sin equipo, tramos 1 a 24', () => {
  for (let t = 1; t <= 24; t++) {
    const bioma = t < 6 ? 'precordillera' : t < 11 ? 'valle' : t < 16 ? 'alta' : 'estepa';
    const a = X.generarTramo(t, bioma);
    const b = X.generarTramo(t, bioma);
    assert.deepEqual(a.celdas, b.celdas);
    for (const [p, q] of X.segmentos(a)) {
      const r = X.ruta(a, p, q, {});
      assert.ok(isFinite(r.costo) && r.costo <= 12, `tramo ${t}: segmento ${p}→${q} cuesta ${r.costo}`);
    }
    assert.equal(a.fragmentos.length, 3);
    if (t === 1) assert.ok(!Object.values(a.celdas).some(x => ['rio', 'grieta', 'nieve', 'cresta'].includes(x)));
  }
});

test('clima del día: tramo 1 despejado; tormenta bloquea expuestos salvo con carpa', () => {
  assert.equal(X.clima(1, '2026-12-25').tipo, 'despejado');
  assert.deepEqual(X.clima(5, '2027-01-02'), X.clima(5, '2027-01-02'));
  const tipos = new Set(Array.from({ length: 60 }, (_, i) => X.clima(6, '2027-01-' + String(i % 28 + 1).padStart(2, '0') + i).tipo));
  assert.ok(tipos.has('tormenta') && tipos.has('despejado'));
  assert.equal(X.costo('nieve', {}, { clima: { tipo: 'tormenta' } }), Infinity);
  assert.equal(X.costo('cresta', { carpa: true }, { clima: { tipo: 'tormenta' } }), 2);
  assert.equal(X.costo('senda', {}, { clima: { tipo: 'tormenta' } }), 1);
});

test('paso: energía insuficiente, bloqueo por tormenta y compañía', () => {
  const t = { celdas: { '0,1': 'nieve', '1,1': 'senda', '2,1': 'rio' } };
  const base = { equipo: {}, conocidas: new Set(), cl: { tipo: 'despejado' }, energia: 10, primerPasoDelDia: false };
  assert.equal(X.evaluarPaso(t, '0,1', base).costo, 3);
  assert.equal(X.evaluarPaso(t, '0,1', { ...base, energia: 2 }).motivo, 'energia');
  assert.equal(X.evaluarPaso(t, '0,1', { ...base, cl: { tipo: 'tormenta' } }).motivo, 'tormenta');
  assert.equal(X.evaluarPaso(t, '2,1', base).motivo, 'bloqueado');
  assert.equal(X.evaluarPaso(t, '1,1', { ...base, equipo: { compania: true }, primerPasoDelDia: true }).costo, 0);
});

test('estimación hasta la meta: la niebla cuenta 2 por casilla', () => {
  const t = X.generarTramo(1);
  const est = X.estimarFalta(t, X.INICIO, X.META, {}, [], [], { tipo: 'despejado' });
  assert.ok(isFinite(est) && est >= 7 * 2 - 2);
});

test('equipo desde registros reales', () => {
  const e = { dias: {
    a: { suenoHoras: '7-8', acciones: [{ tipo: 'fuerza' }, { tipo: 'aldea', datos: { aldea: 'P1-S10' } }, { tipo: 'conversacion' }, { tipo: 'ahorroO', datos: { monto: 30000 } }] },
    b: { acciones: [{ tipo: 'aldea', datos: { aldea: 'P1-S10' } }, { tipo: 'ahorroO', datos: { monto: 20000 } }] },
  }, escaleras: { club: { peldano: 2 } } };
  const p = X.progresoEquipo(e);
  assert.equal(p.cuerda.cuenta, 1);
  assert.equal(p.brujula.cuenta, 1);
  assert.equal(p.radio.tiene, true);
  assert.equal(p.carpa.tiene, true);
  assert.equal(p.compania.tiene, true);
  assert.equal(p.frontal.tiene, false);
});

test('energía disponible nunca negativa', () => {
  assert.equal(X.energiaDisponible(5, 9), 0);
  assert.equal(X.energiaDisponible(9, 5), 4);
});
