// Pruebas de las fallas encontradas en las pruebas del 10 y 11 de diciembre de 2026 (FC-P05 … FC-P20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compute, defaultProject } from '../src/calc/typologies.js';
import { findSystem, heightLimit, limitText, systemWarnings, BUILDING_SYSTEMS } from '../src/calc/systems.js';
import { validateProject, InputError } from '../src/calc/validate.js';
import { lookupInPanama, countryAt } from '../src/calc/maplookup.js';

const grid = JSON.parse(readFileSync(new URL('../src/data/rep-maps/grid.json', import.meta.url)));
const basemap = JSON.parse(readFileSync(new URL('../src/data/basemap.json', import.meta.url)));

const project = (typology, over = {}) => {
  const p = defaultProject();
  p.typology = typology;
  Object.assign(p[typology], over);
  return p;
};
// Edificio de n pisos: primer piso h1 y típicos hs (hn = h1 + (n−1)·hs); sitio por defecto en SDC D.
const edificio = (n, h1, hs, sysX, sysY = sysX) => project('edificio', { nStories: n, firstStoryHeight: h1, storyHeight: hs, systemX: sysX, systemY: sysY });
const sysWarnings = (r) => r.warnings.filter((w) => w.includes('Tabla 12.2-1'));

// ---------------------------------------------------------------- FC-P05 / P06 / P16

test('Tabla 12.2-1: límites de altura y NP en SDC D (valores ASCE 7-05)', () => {
  const m = (id, sdc) => heightLimit(findSystem(id), sdc);
  assert.equal(m('C4', 'D'), 'NP'); // OMF de acero
  assert.ok(Math.abs(m('C3', 'D') - 10.668) < 1e-3); // IMF de acero: 35 ft
  assert.ok(Math.abs(m('A1', 'D') - 48.768) < 1e-3); // muros especiales de concreto: 160 ft
  assert.equal(m('G3', 'D'), 'NP');
  assert.ok(Math.abs(m('G4', 'D') - 10.668) < 1e-3);
  assert.ok(Math.abs(m('G4', 'B') - 10.668) < 1e-3); // columnas en voladizo: 35 ft en todas las categorías
  assert.equal(m('C5', 'D'), 'NL');
  assert.equal(m('C7', 'C'), 'NP');
  assert.equal(m('A1', 'A'), 'NL'); // sin límites en SDC A
  assert.equal(limitText(findSystem('A1'), 'F'), '30.5 m (100 ft)');
  for (const s of BUILDING_SYSTEMS) {
    for (const sdc of ['B', 'C', 'D', 'E', 'F']) {
      const v = s.lim?.[sdc];
      assert.ok(v === 'NL' || v === 'NP' || (typeof v === 'number' && v > 0), `${s.id} ${sdc}: ${v}`);
    }
  }
});

test('FC-P05: OMF e IMF de acero de 26.4 m en SDC D generan advertencia', () => {
  const r = compute(edificio(8, 4.0, 3.2, 'C4', 'C3')); // hn = 26.4 m
  assert.equal(r.seismic.params.sdc, 'D');
  assert.ok(Math.abs(r.H - 26.4) < 1e-9);
  const w = sysWarnings(r);
  assert.ok(w.some((x) => x.includes('(C4)') && x.includes('no está permitido')), w.join('\n'));
  assert.ok(w.some((x) => x.includes('(C3)') && x.includes('26.4 m > 10.7 m')), w.join('\n'));
});

test('FC-P06: muros especiales de concreto (A1) de 80.8 m exceden 48.8 m en SDC D', () => {
  const r = compute(edificio(25, 4.0, 3.2, 'A1')); // hn = 80.8 m
  const w = sysWarnings(r);
  assert.equal(w.length, 1, 'una sola advertencia aunque X e Y usen el mismo sistema');
  assert.match(w[0], /\(A1\) excede el límite de altura .* 80\.8 m > 48\.8 m \(160 ft\)/);
});

test('FC-P16: columnas en voladizo G3 (NP) y G4 (35 ft) a 26 m en SDC D', () => {
  const r = compute(edificio(8, 3.6, 3.2, 'G3', 'G4')); // hn = 26.0 m
  const w = sysWarnings(r);
  assert.ok(w.some((x) => x.includes('(G3)') && x.includes('no está permitido')), w.join('\n'));
  assert.ok(w.some((x) => x.includes('(G4)') && x.includes('26.0 m > 10.7 m')), w.join('\n'));
});

test('Sistemas permitidos y alturas dentro del límite no generan advertencia', () => {
  assert.deepEqual(sysWarnings(compute(edificio(25, 4.0, 3.2, 'C5'))), []); // SMF de concreto: NL
  assert.deepEqual(sysWarnings(compute(edificio(14, 4.0, 3.2, 'A1'))), []); // 45.6 m < 48.8 m
  const low = edificio(8, 4.0, 3.2, 'C4');
  Object.assign(low.site, { Ss: 0.3, S1: 0.1, siteClass: 'B' }); // SDC B: OMF sin límite
  const r = compute(low);
  assert.equal(r.seismic.params.sdc, 'B');
  assert.deepEqual(sysWarnings(r), []);
});

test('Nave de un piso con OMF: excepción §12.2.5.6 sólo con techo liviano y hn ≤ 19.8 m', () => {
  const ok = compute(project('nave')); // OMF, techo 0.35 kPa, cumbrera ≈ 10.6 m
  const w1 = sysWarnings(ok);
  assert.equal(w1.length, 1);
  assert.match(w1[0], /se acepta sólo por la excepción de §12\.2\.5\.6/);
  const heavy = compute(project('nave', { wRoof: 1.5 }));
  assert.match(sysWarnings(heavy)[0], /no está permitido .* excepción de §12\.2\.5\.6/);
  const tall = compute(project('nave', { eaveHeight: 22 }));
  assert.match(sysWarnings(tall)[0], /no está permitido/);
  // un edificio de varios pisos no puede usar la excepción
  assert.match(systemWarnings(findSystem('C4'), 'D', { hn: 9, stories: 3, roofDL: 0.3 })[0], /no está permitido \(NP\)/);
});

// ---------------------------------------------------------------- FC-P07 / P17

const rejects = (p, re) => {
  assert.throws(() => compute(p), (e) => {
    assert.ok(e instanceof InputError, e.message);
    assert.match(e.message, re);
    return true;
  });
};

test('FC-P07: número de pisos negativo, cero o no entero se rechaza (antes calculaba 1 piso)', () => {
  rejects(edificio(-3, 4, 3.2, 'C5'), /número de pisos: debe ser mayor o igual a 1 \(se ingresó -3\)/);
  rejects(edificio(0, 4, 3.2, 'C5'), /número de pisos/);
  rejects(edificio(2.5, 4, 3.2, 'C5'), /número de pisos: debe ser un número entero/);
  rejects(project('edificio', { storyHeight: -3 }), /altura de piso típico: debe ser mayor que 0 m/);
});

test('FC-P07: nave con dimensiones negativas se rechaza', () => {
  rejects(project('nave', { span: -30 }), /Nave – luz: debe ser mayor que 0 m/);
  rejects(project('nave', { length: -60, eaveHeight: -8 }), /longitud[\s\S]*altura de alero/);
  rejects(project('nave', { frameSpacing: 80, length: 60 }), /separación de marcos \(80 m\) no puede ser mayor que la longitud/);
});

test('FC-P17: torre con ancho, peso y altura absurdos se rechaza', () => {
  rejects(project('torre', { H: 5000 }), /Torre – altura H: debe ser menor o igual a 650 m/);
  rejects(project('torre', { bBase: 60, H: 40 }), /ancho en la base \(60 m\) es mayor que la altura \(40 m\)/);
  rejects(project('torre', { wBase: -2.5 }), /peso por metro en la base: debe ser mayor o igual a 0/);
  rejects(project('torre', { wTop: 1e5 }), /peso por metro en la cima: debe ser menor o igual a 500/);
  rejects(project('torre', { epsBase: 1.5 }), /solidez ε en la base/);
});

test('FC-P17: velocidad de viento negativa o absurda se rechaza', () => {
  const p = project('edificio');
  p.wind.Voverride = -120;
  rejects(p, /velocidad mayor justificada: debe ser mayor que 0 km\/h/);
  p.wind.Voverride = 900;
  rejects(p, /velocidad mayor justificada: debe ser menor o igual a 400 km\/h/);
  p.wind.Voverride = ''; // vacío = Tabla 4.1
  assert.doesNotThrow(() => compute(p));
});

test('Ss/S1 negativos o texto no numérico se rechazan; varios errores se informan juntos', () => {
  const p = project('edificio', { Bx: 'abc' });
  p.site.Ss = -1;
  const errs = validateProject(p);
  assert.ok(errs.some((e) => e.startsWith('Ss: debe ser mayor o igual a 0')), errs.join('\n'));
  assert.ok(errs.some((e) => e.includes('"abc" no es un número')), errs.join('\n'));
});

test('Los proyectos por defecto de todas las tipologías son válidos', () => {
  for (const t of ['edificio', 'nave', 'torre', 'tanque', 'valla', 'generico']) {
    assert.deepEqual(validateProject(project(t)), [], t);
  }
  const roof = project('valla', { apoyo: 'azotea' });
  assert.deepEqual(validateProject(roof), []);
});

test('FC-P07: punto fuera de Panamá (Costa Rica, Colombia) se marca como otro país', () => {
  assert.equal(countryAt(basemap, -79.52, 8.98).code, 'PA');
  assert.equal(lookupInPanama(grid, basemap, -79.52, 8.98).status, 'ok');
  const cr = lookupInPanama(grid, basemap, -82.86, 8.53); // lado costarricense de Paso Canoas
  assert.equal(cr.status, 'otroPais');
  assert.equal(cr.country, 'Costa Rica');
  assert.equal(lookupInPanama(grid, basemap, -77.3, 7.6).country, 'Colombia');
  assert.equal(lookupInPanama(grid, basemap, -84.08, 9.93), null); // San José: fuera de la grilla
  assert.notEqual(lookupInPanama(grid, basemap, -79.2, 8.5).status, 'otroPais'); // Golfo de Panamá
});

// ---------------------------------------------------------------- FC-P20

test('FC-P20: valla de azotea entrega Fp del componente (Cap. 13) como resultado sísmico', () => {
  const r = compute(project('valla', { apoyo: 'azotea' }));
  const c = r.seismic.component;
  assert.ok(c && c.Fp > 0);
  assert.deepEqual(Object.keys(r.seismic.directions), []);
  assert.ok(c.Fp >= c.Fmin - 1e-9 && c.Fp <= c.Fmax + 1e-9);
  assert.ok(Math.abs(c.levels.reduce((s, l) => s + l.F, 0) - c.Fp) < 1e-9);
});

// ---------------------------------------------------------------- hallazgo adicional

test('Tanques apoyados G1/G3/G4 usan R de la Tabla 15.4-2, no el de columnas en voladizo', () => {
  const R = (id) => compute(project('tanque', { support: 'apoyado', system: id })).seismic.directions.X;
  assert.equal(R('G1').system.label, 'Tanque de fondo plano de acero o PRFV, anclado mecánicamente');
  assert.equal(R('G1').system.R, 3);
  assert.equal(R('G3').system.R, 2);
  assert.equal(R('G4').system.R, 3.25);
  assert.equal(R('T1').system.id, 'G1'); // tanque sin patas con sistema de tanque elevado
  assert.equal(findSystem('G1').R, 2.5); // en edificios, G1 sigue siendo la columna en voladizo
});
