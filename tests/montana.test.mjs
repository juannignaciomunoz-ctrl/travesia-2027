import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/montana.js';
import { CERROS } from '../js/contenido.js';

const HOY = '2027-03-01';
test('Naismith y factor personal (con tiempo en movimiento)', () => {
  assert.equal(M.naismith(10, 600), 3);
  assert.equal(M.factor({ km: 10, desnivel: 600, minMov: 270, minTotal: 400 }), 1.5);
  assert.equal(M.factor({ km: 0, desnivel: 0, minTotal: 60 }), null);
});

test('escalera: 2 salidas buenas y recientes por nivel; el factor no bloquea', () => {
  assert.equal(M.nivelActual([], CERROS, [], HOY), 1);
  const a = { fecha: '2027-02-01', cerroId: 'mahuida-antena', esfuerzo: 4, molestia: 'ninguna', minTotal: 999 };
  const b = { ...a, cerroId: 'ramon-peumos' };
  assert.equal(M.nivelActual([a], CERROS, [], HOY), 1);
  assert.equal(M.nivelActual([a, b], CERROS, [], HOY), 2);
  assert.equal(M.nivelActual([a, { ...b, recuperacion: 'limitante' }], CERROS, [], HOY), 1);
  const viejas = [a, b].map(s => ({ ...s, fecha: '2026-01-01' }));
  assert.equal(M.nivelActual(viejas, CERROS, [], HOY), 1); // más de 6 meses
  assert.equal(M.nivelActual([], CERROS, [1, 2], HOY), 3);
  assert.equal(M.recomendado([], CERROS, [1], HOY).id, 'mahuida-guayacan'); // El Carbón ya está hecho
});

test('preparación: criterios objetivos y la caminata con mochila no cuenta como cerro', () => {
  const p0 = M.preparacion([], CERROS, { hoy: HOY });
  assert.ok(p0.sierra.every(i => !i.ok) && p0.circuitoO.every(i => !i.ok));
  const s = [
    { fecha: '2027-02-10', cerroId: null, km: 60, desnivel: 2400, altitud: 1200, dias: 3, mochilaKg: 13, esfuerzo: 6, molestia: 'leve', clima: 'lluvia' },
    { fecha: '2027-02-20', cerroId: 'carga', km: 8, desnivel: 0, mochilaKg: 15, esfuerzo: 5, molestia: 'ninguna' },
  ];
  const p = M.preparacion(s, CERROS, { hoy: HOY });
  assert.ok(p.circuitoO.every(i => i.ok));
  assert.ok(!p.sierra[1].ok); // pernocte bajo 2.000 m no sirve para la Sierra
  assert.equal(M.perfil(s).n, 1);
  assert.equal(M.perfil(s).mochila, 15);
});
