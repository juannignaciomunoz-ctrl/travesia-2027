import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../js/cartas.js';

test('cartas: se cumplen con una acción que calce desde su fecha y no vencen', () => {
  const c = K.crearCarta({ id: 'a', hexId: 'x1', dim: 'deporte', fecha: '2026-12-26' });
  assert.equal(c.beneficio, 'energia');
  assert.equal(K.cumplida(c, { '2026-12-25': { acciones: [{ tipo: 'fuerza' }] } }), null); // antes de descubrirla
  assert.equal(K.cumplida(c, { '2026-12-26': { acciones: [{ tipo: 'aldea' }] } }), null);
  assert.ok(K.cumplida(c, { '2027-01-30': { acciones: [{ tipo: 'caminata' }] } })); // semanas después sigue valiendo
  const s = K.crearCarta({ id: 'b', hexId: 'x2', dim: 'sueno', fecha: '2026-12-26' });
  assert.ok(K.cumplida(s, { '2026-12-27': { acciones: [], suenoHoras: '7-8' } }));
});

test('cartas: mano máxima y actualizar', () => {
  const cs = ['a', 'b', 'c'].map(id => K.crearCarta({ id, hexId: id, dim: 'estudio', fecha: '2026-12-26' }));
  assert.equal(K.hayEspacio(cs), false);
  cs[0].estado = 'usada';
  assert.equal(K.hayEspacio(cs), true);
  // una sola acción cumple una sola carta
  assert.equal(K.actualizar(cs, { '2026-12-26': { acciones: [{ id: 'q', tipo: 'duolingo' }] } }), 1);
  assert.equal(cs[1].estado, 'lista');
  assert.equal(cs[2].estado, 'mano');
  // las listas y archivadas no ocupan cupo
  cs[2].estado = 'archivo';
  assert.equal(K.activas(cs).length, 0);
  assert.equal(K.enMano(cs).length, 1);
});

test('cartas: no cuentan lo registrado antes de descubrirlas ese mismo día', () => {
  const c = { ...K.crearCarta({ id: 'z', hexId: 'z', dim: 'deporte', fecha: '2026-12-26' }), previas: ['f1'] };
  const dias = { '2026-12-26': { acciones: [{ id: 'f1', tipo: 'fuerza' }] } };
  assert.equal(K.actualizar([c], dias), 0);
  dias['2026-12-26'].acciones.push({ id: 'f2', tipo: 'caminata' });
  assert.equal(K.actualizar([c], dias), 1);
});
