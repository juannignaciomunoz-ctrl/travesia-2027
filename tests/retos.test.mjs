import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/retos.js';

const ctx = { linkedinPendientes: 3, cursoVigente: false };

test('nivel del reto sube cada 3 tramos y tiene tope', () => {
  assert.deepEqual([1, 3, 4, 7, 10, 40].map(R.nivelReto), [0, 0, 1, 2, 3, 3]);
});

test('el reto tiene 2 áreas distintas y salta las que no aplican', () => {
  for (let t = 1; t <= 20; t++) for (const tri of [1, 2, 3, 4]) {
    const par = R.areasReto(t, tri, ctx);
    assert.equal(par.length, 2);
    assert.notEqual(par[0], par[1]);
    assert.ok(!par.includes('cursos'));
  }
  assert.ok(!R.areasReto(4, 1, { linkedinPendientes: 0, cursoVigente: false }).includes('linkedin'));
});

test('cambiar una condición usa una alternativa disponible', () => {
  const par = R.areasReto(1, 1, ctx);
  const alt = R.alternativas(par, 1, ctx);
  assert.ok(alt.length >= 1 && !alt.some(a => par.includes(a)));
  const nuevo = R.areasReto(1, 1, ctx, { de: par[0], a: alt[0] });
  assert.ok(nuevo.includes(alt[0]) && !nuevo.includes(par[0]));
});

test('cuenta solo desde que empezó el tramo y días distintos para Duolingo', () => {
  const e = { dias: {
    '2027-01-01': { acciones: [{ tipo: 'conversacion' }, { tipo: 'duolingo' }] },
    '2027-01-05': { acciones: [{ tipo: 'conversacion' }, { tipo: 'duolingo' }, { tipo: 'postulacion' }] },
    '2027-01-06': { suenoHoras: '7-8', acciones: [{ tipo: 'duolingo' }, { tipo: 'pausa' }] },
  } };
  assert.equal(R.contar(e, R.AREAS.carrera, '2027-01-03'), 2);
  assert.equal(R.contar(e, R.AREAS.ingles, '2027-01-01'), 3);
  assert.equal(R.contar(e, R.AREA_PAUSA, '2027-01-01'), 2);
});

test('estado del reto: cumplido, y modo pausa reemplaza lo físico', () => {
  const e = { dias: { '2027-01-05': { acciones: [{ tipo: 'conversacion' }, { tipo: 'peldano' }] } } };
  const r = R.estadoReto(e, { tramo: 1, trimestre: 1, desde: '2027-01-01', ctx });
  assert.deepEqual(r.condiciones.map(c => c.id), ['carrera', 'social']);
  assert.equal(r.cumplido, true);
  const r2 = R.estadoReto({ dias: {} }, { tramo: 2, trimestre: 1, desde: '2027-01-01', ctx, pausa: true });
  assert.ok(r2.condiciones.every(c => !R.AREAS[c.id]?.fisica));
});
