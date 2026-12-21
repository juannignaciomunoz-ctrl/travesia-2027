import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logic.js';
import { PLANES, PLAN_POR_ID } from '../js/datos.js';

test('semana ISO: 2026 tiene 53 semanas y 2026-W53 va del 28-12-2026 al 03-01-2027', () => {
  assert.equal(L.semanaISO('2026-12-28').id, '2026-W53');
  assert.equal(L.semanaISO('2027-01-03').id, '2026-W53');
  assert.equal(L.semanaISO('2027-01-04').id, '2027-W01');
  assert.equal(L.semanaISO('2026-12-21').id, '2026-W52');
  assert.equal(L.semanaISO('2026-01-01').id, '2026-W01');
  assert.deepEqual(L.diasDeSemanaId('2026-W53'), ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.equal(L.semanaSiguiente('2026-W53'), '2027-W01');
  assert.equal(L.semanaAnterior('2027-W01'), '2026-W53');
});

test('día de la semana: 20-12-2026 es domingo y 21-12-2026 es lunes', () => {
  assert.equal(L.diaSemana('2026-12-20'), 6);
  assert.equal(L.diaSemana('2026-12-21'), 0);
});

test('aldea por calendario: 20-12-2026 es la semana 10 del plan 1', () => {
  assert.equal(L.aldeaPorCalendario('2026-12-20'), 'P1-S10');
  assert.equal(L.aldeaPorCalendario('2026-10-18'), 'P1-S01');
  assert.equal(L.aldeaPorCalendario('2026-10-24'), 'P1-S01');
  assert.equal(L.aldeaPorCalendario('2026-10-25'), 'P1-S02');
  assert.equal(L.aldeaPorCalendario('2027-03-28'), 'P1-S24');
  assert.equal(L.aldeaPorCalendario('2027-04-04'), 'P2-S01');
});

test('planes: 24 + 22 semanas, ids únicos y aldeas previas', () => {
  assert.equal(PLANES.filter(p => p.plan === 1).length, 24);
  assert.equal(PLANES.filter(p => p.plan === 2).length, 22);
  assert.equal(Object.keys(PLAN_POR_ID).length, 46);
  assert.deepEqual(PLAN_POR_ID['P1-S10'].autores, ['Rousseau', 'Kant']);
  assert.equal(L.aldeasPrevias('P1-S10').length, 9);
  assert.equal(L.siguienteAldea('P1-S24'), 'P2-S01');
  assert.equal(L.anteriorAldea('P2-S01'), 'P1-S24');
  assert.equal(L.siguienteAldea('P2-S22'), null);
});

test('destellos: topes por grupo y tope físico combinado de 5', () => {
  const dia = {
    energia: 3, suenoHoras: '7-8',
    acciones: [
      { tipo: 'fuerza' }, { tipo: 'caminata' }, // 2 + 3 = 5 (físico)
      { tipo: 'aldea' }, { tipo: 'curso' },      // grupo visita tope 1 → solo 2
      { tipo: 'pausa' },                          // 1
    ],
  };
  assert.equal(L.destellosDia(dia), 1 + 1 + 5 + 2 + 1);
  assert.equal(L.puedeAgregar(dia, 'curso'), false);
  assert.equal(L.puedeAgregar(dia, 'postulacion'), true);
  const tres = { acciones: [{ tipo: 'postulacion' }, { tipo: 'conversacion' }, { tipo: 'postulacion' }] };
  assert.equal(L.puedeAgregar(tres, 'postulacion'), false);
  assert.equal(L.destellosDia(tres), 6);
});

test('metros semanales: ejemplo del diseño suma 75', () => {
  const sem = {
    dims: { carrera: 'avance', trabajo: 'algo', articulo: 'pausa', estudio: 'avance', montana: 'algo', circuitoO: 'algo', deporte: 'avance', sueno: 'algo', social: 'pausa' },
    logro: 'Correo al profesor enviado',
    energiaMas: { texto: 'Caminata' }, energiaMenos: { texto: 'Trámites' },
  };
  assert.equal(L.metrosSemana(sem), 75);
  assert.equal(L.metrosSemana({ dims: {}, energiaMas: { texto: 'x' } }), 0); // energía cuenta solo con las dos respuestas
});

test('progreso: 1.240 m ganados → altitud 1.840, tramo 9, dos cumbres', () => {
  const sem = { dims: Object.fromEntries(L.DIMS.map(d => [d.id, 'avance'])), logro: 'x', energiaMas: { texto: 'a' }, energiaMenos: { texto: 'b' } }; // 105
  const estado = { semanas: {} };
  for (let i = 0; i < 11; i++) estado.semanas['w' + i] = sem; // 1155
  estado.semanas.extra = { dims: { carrera: 'avance', trabajo: 'avance', articulo: 'avance', estudio: 'avance', montana: 'avance', circuitoO: 'avance', deporte: 'avance', sueno: 'avance', social: 'pausa' }, logro: '' }; // 83 → 1238
  estado.semanas.extra2 = { dims: { carrera: 'algo' } }; // 6 → 1244
  const p = L.progreso(estado);
  assert.equal(p.metrosGanados, 1244);
  assert.equal(p.altitud, 1844);
  assert.equal(p.tramo, 9);
  assert.deepEqual(p.alcanzadas.map(c => c.id), ['san-cristobal', 'el-carbon']);
  assert.equal(p.proxima.id, 'la-cruz');
  assert.equal(p.bioma.id, 'valle');
});

test('sugerencias del cierre: nunca sugiere pausa y respeta umbrales', () => {
  const s = L.sugerenciasSemana({ fuerza: 2, caminata: 1, postulacion: 1, ahorroO: 1, peldano: 1, sueno: 5 });
  assert.equal(s.deporte, 'avance');
  assert.equal(s.montana, 'algo');
  assert.equal(s.trabajo, 'algo');
  assert.equal(s.circuitoO, 'algo');
  assert.equal(s.social, 'avance');
  assert.equal(s.sueno, 'algo');
  assert.equal(s.carrera, undefined);
  assert.ok(!Object.values(s).includes('pausa'));
});

test('escalera: se ofrece el siguiente peldaño solo con 2 registros de ansiedad máxima ≤ 3', () => {
  assert.equal(L.ofrecerSiguientePeldano([{ peldano: 0, ansiedadMaxima: '2-3' }], 0), false);
  assert.equal(L.ofrecerSiguientePeldano([{ peldano: 0, ansiedadMaxima: '2-3' }, { peldano: 0, ansiedadMaxima: '4-5' }], 0), false);
  assert.equal(L.ofrecerSiguientePeldano([{ peldano: 0, ansiedadMaxima: '6-7' }, { peldano: 0, ansiedadMaxima: '2-3' }, { peldano: 0, ansiedadMaxima: '0-1' }], 0), true);
  assert.equal(L.ofrecerSiguientePeldano([{ peldano: 1, ansiedadMaxima: '0-1' }, { peldano: 1, ansiedadMaxima: '0-1' }], 0), false);
});

test('reentrada, tarjetas y respaldo', () => {
  assert.equal(L.necesitaReentrada('2026-12-16', '2026-12-20'), true);
  assert.equal(L.necesitaReentrada('2026-12-17', '2026-12-20'), false);
  assert.equal(L.necesitaReentrada(null, '2026-12-20'), false);
  assert.deepEqual(L.tarjetasDelDia('2027-01-01'), ['cierreQuincenal', 'trimestreNuevo']);
  assert.deepEqual(L.tarjetasDelDia('2026-12-21'), ['semanaNueva']);
  assert.equal(L.necesitaRecordatorioRespaldo({ creado: '2026-12-20', ultimoRespaldo: null }, '2027-01-03'), true);
  assert.equal(L.necesitaRecordatorioRespaldo({ creado: '2026-12-20', ultimoRespaldo: '2026-12-30' }, '2027-01-03'), false);
});

test('cierre en texto: formato de METAS §9', () => {
  const estado = L.estadoVacio('2026-12-20');
  estado.semanas['2026-W52'] = { dims: { deporte: 'avance' }, notas: { deporte: 'BodBot ×3' }, logro: 'Correo enviado', energiaMas: { texto: 'Cerro' }, energiaMenos: { texto: 'Trámites' } };
  const t = L.textoCierre(estado, '2026-12-27', 2);
  assert.match(t, /- Deporte: sin marcar, Avancé\. BodBot ×3/);
  assert.match(t, /- Logros: Correo enviado/);
  assert.match(t, /- Me dio energía: Cerro/);
  assert.match(t, /- Semanas registradas en total y altitud: 1 semana · 625 m/);
});

test('validar respaldo', () => {
  assert.equal(L.validarRespaldo(L.estadoVacio('2026-12-20')), null);
  assert.ok(L.validarRespaldo({}));
  assert.ok(L.validarRespaldo({ meta: { version: 99 }, dias: {}, semanas: {} }));
});
