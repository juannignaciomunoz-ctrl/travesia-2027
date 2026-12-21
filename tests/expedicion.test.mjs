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
      assert.ok(isFinite(r.costo) && r.costo <= X.AGUANTE_MAX, `tramo ${t}: segmento ${p}→${q} cuesta ${r.costo}`);
    }
    assert.equal(a.fragmentos.length, 3);
    if (t === 1) assert.ok(!Object.values(a.celdas).some(x => ['rio', 'grieta', 'nieve', 'cresta'].includes(x)));
  }
});

test('clima: tramo 1 despejado, cumbres con tormenta, pronóstico sin radio es un rango', () => {
  assert.equal(X.clima(1, 0).tipo, 'despejado');
  const c = X.clima(4, 0);
  assert.equal(c.tipo, 'tormenta');
  const p = X.pronostico(c, false);
  assert.equal(p.exacto, false);
  assert.ok(p.filas[0] <= c.filas[0] && p.filas[1] >= c.filas[1]);
  assert.deepEqual(X.clima(5, 2), X.clima(5, 2));
  assert.ok(X.enTormenta(c, [0, c.filas[0]], c.turno));
  assert.ok(!X.enTormenta(c, [0, c.filas[0]], c.turno - 1));
});

test('paso: tormenta en casilla expuesta falla; compañía hace gratis el primer paso', () => {
  const t = { celdas: { '0,1': 'nieve', '1,1': 'senda', '2,1': 'rio' } };
  const cl = { tipo: 'tormenta', filas: [1, 2], turno: 3 };
  const base = { equipo: {}, conocidas: new Set(), cl, aguante: 10, primerPaso: false };
  assert.equal(X.evaluarPaso(t, '0,1', { ...base, turno: 3 }).falla, true);
  assert.equal(X.evaluarPaso(t, '0,1', { ...base, turno: 2 }).falla, false);
  assert.equal(X.evaluarPaso(t, '1,1', { ...base, turno: 5 }).falla, false);
  assert.equal(X.evaluarPaso(t, '2,1', { ...base, turno: 1 }).motivo, 'bloqueado');
  assert.equal(X.evaluarPaso(t, '0,1', { ...base, turno: 1, aguante: 2 }).motivo, 'aguante');
  assert.equal(X.evaluarPaso(t, '0,1', { ...base, turno: 1, equipo: { compania: true }, primerPaso: true }).costo, 0);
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
  assert.equal(X.aguanteInicial(25), 10);
  assert.equal(X.aguanteInicial(4), 4);
});
