import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/repaso.js';

const HOY = '2027-01-10';
test('repaso: escalones 1 → 3 → 7 → 30 → asentada', () => {
  let it = R.nueva({ id: 'a', pregunta: '¿Qué critica Polanyi del mercado?', hoy: HOY });
  assert.equal(it.proxima, '2027-01-11');
  it = R.marcar(it, 'completa', '2027-01-11'); assert.equal(it.escalon, 1); assert.equal(it.proxima, '2027-01-14');
  it = R.marcar(it, 'completa', '2027-01-14'); assert.equal(it.proxima, '2027-01-21');
  it = R.marcar(it, 'completa', '2027-01-21'); assert.equal(it.proxima, '2027-02-20');
  it = R.marcar(it, 'completa', '2027-02-20'); assert.equal(it.escalon, R.ASENTADA); assert.equal(it.proxima, '2027-05-21');
  assert.equal(R.pendientes([it], '2027-05-21').length, 1); // repaso final a los 90 días
  it = R.marcar(it, 'completa', '2027-05-21'); assert.ok(it.final);
  assert.equal(R.pendientes([it], '2027-12-31').length, 0);
});

test('repaso: «Costó» dos veces acorta 7 → 3 → 1; «Se me escapó» vuelve a 1 día', () => {
  let it = { ...R.nueva({ id: 'b', pregunta: 'x', hoy: HOY }), escalon: 2, ultimoIntervalo: 7 };
  it = R.marcar(it, 'costo', HOY); assert.equal(it.ultimoIntervalo, 3); assert.equal(it.escalon, 2);
  it = R.marcar(it, 'costo', HOY); assert.equal(it.ultimoIntervalo, 1);
  it = R.marcar(it, 'costo', HOY); assert.equal(it.ultimoIntervalo, 1); // mínimo 1 día
  it = R.marcar({ ...it, escalon: 3, ultimoIntervalo: 30 }, 'escapo', HOY); assert.equal(it.escalon, 0); assert.equal(it.proxima, '2027-01-11');
});

test('repaso: cola de 2 (hasta 5) y reparto silencioso sobre 6', () => {
  const items = Array.from({ length: 9 }, (_, i) => ({ ...R.nueva({ id: 'q' + i, pregunta: 'p' + i, hoy: '2027-01-01' }), proxima: '2027-01-0' + (1 + (i % 5)) }));
  assert.equal(R.colaHoy(items, HOY).length, 2);
  assert.equal(R.colaHoy(items, HOY, 9).length, 5);
  const rep = R.repartir(items, HOY);
  assert.equal(R.pendientes(rep, HOY).length, 6);
  assert.deepEqual(rep.filter(i => i.proxima > HOY).map(i => i.proxima).sort(), ['2027-01-11', '2027-01-11', '2027-01-12']);
  // con agenda previa, los sobrantes buscan días con espacio
  const conAgenda = [...items, { ...R.nueva({ id: 'z1', pregunta: 'z', hoy: HOY }), proxima: '2027-01-11' }, { ...R.nueva({ id: 'z2', pregunta: 'z', hoy: HOY }), proxima: '2027-01-11' }];
  const rep2 = R.repartir(conAgenda, HOY);
  assert.ok(rep2.filter(i => i.proxima === '2027-01-11').length <= 2);
});

test('repaso: después de «Costó», completa repite el intervalo del escalón antes de subir', () => {
  let it = { ...R.nueva({ id: 'c', pregunta: 'x', hoy: HOY }), escalon: 3, ultimoIntervalo: 30 };
  it = R.marcar(it, 'costo', HOY); assert.equal(it.ultimoIntervalo, 15);
  it = R.marcar(it, 'completa', '2027-01-25'); assert.equal(it.escalon, 3); assert.equal(it.ultimoIntervalo, 30); // no se asienta con 15 días
  it = R.marcar(it, 'completa', '2027-02-24'); assert.equal(it.escalon, R.ASENTADA);
});
