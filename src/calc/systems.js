// ASCE 7-05 Tabla 12.2-1 (edificios) y Tabla 15.4-2 (no-edificios no similares a edificios).
// lim: límite de altura de la Tabla 12.2-1 por categoría de diseño sísmico B–F:
//   'NL' sin límite, 'NP' no permitido, número = altura máxima hn en pies (ASCE 7-05 §12.2.1).
//   En la categoría A no hay límites (§11.7). Las excepciones de §12.2.5 se tratan en systemWarnings().

export const BUILDING_SYSTEMS = [
  // A. Muros de carga
  { id: 'A1', group: 'A. Muros de carga', label: 'Muros de cortante especiales de concreto reforzado', R: 5, Omega0: 2.5, Cd: 5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'A2', group: 'A. Muros de carga', label: 'Muros de cortante ordinarios de concreto reforzado', R: 4, Omega0: 2.5, Cd: 4, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
  { id: 'A9', group: 'A. Muros de carga', label: 'Muros de mampostería reforzada especiales', R: 5, Omega0: 2.5, Cd: 3.5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'A10', group: 'A. Muros de carga', label: 'Muros de mampostería reforzada intermedios', R: 3.5, Omega0: 2.5, Cd: 2.25, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
  { id: 'A11', group: 'A. Muros de carga', label: 'Muros de mampostería reforzada ordinarios', R: 2, Omega0: 2.5, Cd: 1.75, periodType: 'other', lim: { B: 'NL', C: 160, D: 'NP', E: 'NP', F: 'NP' } },
  // B. Sistemas de pórtico de edificación
  { id: 'B1', group: 'B. Pórtico de edificación', label: 'Pórticos de acero con arriostramiento excéntrico (conexiones a momento)', R: 8, Omega0: 2, Cd: 4, periodType: 'steelEBF', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'B2', group: 'B. Pórtico de edificación', label: 'Pórticos de acero con arriostramiento excéntrico (conexiones sin momento)', R: 7, Omega0: 2, Cd: 4, periodType: 'steelEBF', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'B3', group: 'B. Pórtico de edificación', label: 'Pórticos de acero especiales arriostrados concéntricamente', R: 6, Omega0: 2, Cd: 5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'B4', group: 'B. Pórtico de edificación', label: 'Pórticos de acero ordinarios arriostrados concéntricamente', R: 3.25, Omega0: 2, Cd: 3.25, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 35, E: 35, F: 'NP' } },
  { id: 'B5', group: 'B. Pórtico de edificación', label: 'Muros de cortante especiales de concreto reforzado', R: 6, Omega0: 2.5, Cd: 5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'B6', group: 'B. Pórtico de edificación', label: 'Muros de cortante ordinarios de concreto reforzado', R: 5, Omega0: 2.5, Cd: 4.5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
  { id: 'B25', group: 'B. Pórtico de edificación', label: 'Pórticos con riostras de pandeo restringido (BRBF), sin momento', R: 7, Omega0: 2, Cd: 5.5, periodType: 'steelEBF', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'B26', group: 'B. Pórtico de edificación', label: 'Pórticos con riostras de pandeo restringido (BRBF), con momento', R: 8, Omega0: 2.5, Cd: 5, periodType: 'steelEBF', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  { id: 'B27', group: 'B. Pórtico de edificación', label: 'Muros especiales de placa de acero', R: 7, Omega0: 2, Cd: 6, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 160, E: 160, F: 100 } },
  // C. Pórticos resistentes a momento
  { id: 'C1', group: 'C. Pórticos resistentes a momento', label: 'Pórticos especiales de acero resistentes a momento (SMF)', R: 8, Omega0: 3, Cd: 5.5, periodType: 'steelMRF', lim: { B: 'NL', C: 'NL', D: 'NL', E: 'NL', F: 'NL' } },
  { id: 'C2', group: 'C. Pórticos resistentes a momento', label: 'Pórticos especiales de acero con armaduras (STMF)', R: 7, Omega0: 3, Cd: 5.5, periodType: 'steelMRF', lim: { B: 'NL', C: 'NL', D: 160, E: 100, F: 'NP' } },
  { id: 'C3', group: 'C. Pórticos resistentes a momento', label: 'Pórticos intermedios de acero resistentes a momento (IMF)', R: 4.5, Omega0: 3, Cd: 4, periodType: 'steelMRF', lim: { B: 'NL', C: 'NL', D: 35, E: 'NP', F: 'NP' } },
  { id: 'C4', group: 'C. Pórticos resistentes a momento', label: 'Pórticos ordinarios de acero resistentes a momento (OMF)', R: 3.5, Omega0: 3, Cd: 3, periodType: 'steelMRF', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
  { id: 'C5', group: 'C. Pórticos resistentes a momento', label: 'Pórticos especiales de concreto reforzado resistentes a momento', R: 8, Omega0: 3, Cd: 5.5, periodType: 'concreteMRF', lim: { B: 'NL', C: 'NL', D: 'NL', E: 'NL', F: 'NL' } },
  { id: 'C6', group: 'C. Pórticos resistentes a momento', label: 'Pórticos intermedios de concreto reforzado resistentes a momento', R: 5, Omega0: 3, Cd: 4.5, periodType: 'concreteMRF', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
  { id: 'C7', group: 'C. Pórticos resistentes a momento', label: 'Pórticos ordinarios de concreto reforzado resistentes a momento', R: 3, Omega0: 3, Cd: 2.5, periodType: 'concreteMRF', lim: { B: 'NL', C: 'NP', D: 'NP', E: 'NP', F: 'NP' } },
  // D. Duales con pórticos especiales
  { id: 'D1', group: 'D. Duales con pórticos especiales', label: 'Dual: arriostramiento excéntrico de acero + SMF', R: 8, Omega0: 2.5, Cd: 4, periodType: 'steelEBF', lim: { B: 'NL', C: 'NL', D: 'NL', E: 'NL', F: 'NL' } },
  { id: 'D2', group: 'D. Duales con pórticos especiales', label: 'Dual: arriostramiento concéntrico especial de acero + SMF', R: 7, Omega0: 2.5, Cd: 5.5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 'NL', E: 'NL', F: 'NL' } },
  { id: 'D3', group: 'D. Duales con pórticos especiales', label: 'Dual: muros especiales de concreto reforzado + pórticos especiales', R: 7, Omega0: 2.5, Cd: 5.5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 'NL', E: 'NL', F: 'NL' } },
  { id: 'D4', group: 'D. Duales con pórticos especiales', label: 'Dual: muros ordinarios de concreto reforzado + pórticos especiales', R: 6, Omega0: 2.5, Cd: 5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
  // E. Duales con pórticos intermedios
  { id: 'E1', group: 'E. Duales con pórticos intermedios', label: 'Dual: arriostramiento concéntrico especial de acero + IMF', R: 6, Omega0: 2.5, Cd: 5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 35, E: 'NP', F: 'NP' } },
  { id: 'E2', group: 'E. Duales con pórticos intermedios', label: 'Dual: muros especiales de concreto reforzado + pórticos intermedios', R: 6.5, Omega0: 2.5, Cd: 5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 160, E: 100, F: 100 } },
  { id: 'E8', group: 'E. Duales con pórticos intermedios', label: 'Dual: muros ordinarios de concreto reforzado + pórticos intermedios', R: 5.5, Omega0: 2.5, Cd: 4.5, periodType: 'other', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
  // G. Columnas en voladizo
  { id: 'G1', group: 'G. Columnas en voladizo', label: 'Columnas en voladizo – pórticos especiales de acero', R: 2.5, Omega0: 1.25, Cd: 2.5, periodType: 'other', lim: { B: 35, C: 35, D: 35, E: 35, F: 35 } },
  { id: 'G3', group: 'G. Columnas en voladizo', label: 'Columnas en voladizo – pórticos ordinarios de acero', R: 1.25, Omega0: 1.25, Cd: 1.25, periodType: 'other', lim: { B: 35, C: 35, D: 'NP', E: 'NP', F: 'NP' } },
  { id: 'G4', group: 'G. Columnas en voladizo', label: 'Columnas en voladizo – pórticos especiales de concreto', R: 2.5, Omega0: 1.25, Cd: 2.5, periodType: 'other', lim: { B: 35, C: 35, D: 35, E: 35, F: 35 } },
  // H
  { id: 'H', group: 'H. Acero sin detallado sísmico', label: 'Sistemas de acero no detallados específicamente para resistencia sísmica', R: 3, Omega0: 3, Cd: 3, periodType: 'steelMRF', lim: { B: 'NL', C: 'NL', D: 'NP', E: 'NP', F: 'NP' } },
];

export const NONBUILDING_SYSTEMS = [
  { id: 'T1', group: 'Tanques elevados', label: 'Tanque elevado sobre patas arriostradas simétricamente', R: 3, Omega0: 2, Cd: 2.5 },
  { id: 'T2', group: 'Tanques elevados', label: 'Tanque elevado sobre patas no arriostradas o arriostradas asimétricamente', R: 2, Omega0: 2, Cd: 2.5 },
  { id: 'T3', group: 'Tanques elevados', label: 'Tanque sobre pedestal único – acero soldado', R: 2, Omega0: 2, Cd: 2 },
  { id: 'T4', group: 'Tanques elevados', label: 'Tanque sobre pedestal único – acero soldado con detallado especial', R: 3, Omega0: 2, Cd: 2 },
  { id: 'T5', group: 'Tanques elevados', label: 'Tanque sobre pedestal único – concreto reforzado o presforzado', R: 2, Omega0: 2, Cd: 2 },
  { id: 'G1', group: 'Tanques apoyados en el terreno', label: 'Tanque de fondo plano de acero o PRFV, anclado mecánicamente', R: 3, Omega0: 2, Cd: 2.5 },
  { id: 'G2', group: 'Tanques apoyados en el terreno', label: 'Tanque de fondo plano de acero o PRFV, autoanclado', R: 2.5, Omega0: 2, Cd: 2 },
  { id: 'G3', group: 'Tanques apoyados en el terreno', label: 'Tanque de concreto, base reforzada no deslizante', R: 2, Omega0: 2, Cd: 2 },
  { id: 'G4', group: 'Tanques apoyados en el terreno', label: 'Tanque de concreto, base flexible anclada', R: 3.25, Omega0: 2, Cd: 2 },
  { id: 'G5', group: 'Tanques apoyados en el terreno', label: 'Tanque de concreto, base flexible sin anclar ni restringir', R: 1.5, Omega0: 1.5, Cd: 1.5 },
  { id: 'G6', group: 'Tanques apoyados en el terreno', label: 'Otros tanques apoyados', R: 1.5, Omega0: 1.5, Cd: 1.5 },
  { id: 'S1', group: 'Torres y chimeneas', label: 'Torres de celosía (autosoportadas o atirantadas), chimeneas atirantadas', R: 3, Omega0: 2, Cd: 2.5 },
  { id: 'S2', group: 'Torres y chimeneas', label: 'Chimeneas, silos y pilas de concreto colado en sitio (muros continuos a la cimentación)', R: 3, Omega0: 1.75, Cd: 3 },
  { id: 'S3', group: 'Torres y chimeneas', label: 'Voladizos de masa distribuida de acero o concreto (chimeneas, silos, recipientes)', R: 3, Omega0: 2, Cd: 2.5 },
  { id: 'S4', group: 'Torres y chimeneas', label: 'Torre de telecomunicaciones – celosía de acero', R: 3, Omega0: 1.5, Cd: 3 },
  { id: 'S5', group: 'Torres y chimeneas', label: 'Torre de telecomunicaciones – poste de acero', R: 1.5, Omega0: 1.5, Cd: 1.5 },
  { id: 'S6', group: 'Torres y chimeneas', label: 'Torre de telecomunicaciones – poste de concreto', R: 1.5, Omega0: 1.5, Cd: 1.5 },
  { id: 'P1', group: 'Otros', label: 'Estructuras tipo péndulo invertido (excepto tanques elevados)', R: 2, Omega0: 2, Cd: 2 },
  { id: 'P2', group: 'Otros', label: 'Anuncios y vallas', R: 3.5, Omega0: 1.75, Cd: 3 },
  { id: 'P3', group: 'Otros', label: 'Otras estructuras autosoportadas no cubiertas', R: 1.25, Omega0: 2, Cd: 2.5 },
];

/**
 * Busca un sistema por id. Los tanques apoyados (Tabla 15.4-2) usan G1–G6, igual que las columnas
 * en voladizo de la Tabla 12.2-1: con scope = 'nonbuilding' se busca primero en la Tabla 15.4-2.
 */
export function findSystem(id, scope = 'building') {
  const b = BUILDING_SYSTEMS.find((s) => s.id === id);
  const n = NONBUILDING_SYSTEMS.find((s) => s.id === id);
  return scope === 'nonbuilding' ? n || b : b || n;
}

const FT = 0.3048;
const ftToM = (ft) => ft * FT;

/** Límite de la Tabla 12.2-1 para la categoría sdc: 'NL', 'NP' o la altura máxima en m. */
export function heightLimit(sys, sdc) {
  const v = sys?.lim?.[sdc];
  if (v === undefined || v === 'NL') return 'NL';
  if (v === 'NP') return 'NP';
  return ftToM(v);
}

/** Texto del límite para tablas: "NL", "NP" o "48.8 m (160 ft)". */
export function limitText(sys, sdc) {
  const v = sys?.lim?.[sdc];
  if (v === undefined || v === 'NL') return 'NL';
  if (v === 'NP') return 'NP';
  return `${ftToM(v).toFixed(1)} m (${v} ft)`;
}

// §12.2.5.6 y §12.2.5.7: pórticos de acero OMF/IMF de un piso en SDC D y E, hasta 65 ft,
// con carga muerta del techo (y de muros exteriores a más de 35 ft) de hasta 20 psf.
const ONE_STORY_EXC = { C3: '§12.2.5.7', C4: '§12.2.5.6' };
const EXC_H = ftToM(65);
const EXC_DL = 0.958; // kPa = 20 psf

/**
 * Advertencias del sistema para la categoría de diseño sísmico.
 * ctx: { hn: altura de la estructura (m), stories: n.º de pisos, roofDL: carga muerta del techo (kPa) }
 */
export function systemWarnings(sys, sdc, ctx = {}) {
  const w = [];
  if (!sys) return w;
  const lim = heightLimit(sys, sdc);
  const hn = +ctx.hn;
  const name = `"${sys.label}" (${sys.id})`;
  const exc = ONE_STORY_EXC[sys.id];
  const canExc = exc && (sdc === 'D' || sdc === 'E') && (lim === 'NP' || (Number.isFinite(lim) && hn > lim));
  if (canExc && +ctx.stories === 1) {
    if (hn <= EXC_H && +ctx.roofDL <= EXC_DL) {
      w.push(`${name} en Categoría de Diseño Sísmico ${sdc}: la Tabla 12.2-1 lo limita (${limitText(sys, sdc)}); se acepta sólo por la excepción de ${exc} para estructuras de un piso de hasta 19.8 m (65 ft) con carga muerta del techo ≤ 0.96 kPa (20 psf). Verificar además que los muros exteriores a más de 10.7 m (35 ft) tributarios al pórtico no superen 0.96 kPa.`);
    } else {
      w.push(`${name} no está permitido en Categoría de Diseño Sísmico ${sdc} (Tabla 12.2-1: ${limitText(sys, sdc)}). La excepción de ${exc} para un piso exige hn ≤ 19.8 m (65 ft) y carga muerta del techo ≤ 0.96 kPa (20 psf); aquí hn = ${hn.toFixed(1)} m y carga del techo = ${(+ctx.roofDL).toFixed(2)} kPa. Cambiar de sistema.`);
    }
    return w;
  }
  if (lim === 'NP') {
    w.push(`${name} no está permitido (NP) en Categoría de Diseño Sísmico ${sdc} según ASCE 7-05 Tabla 12.2-1${exc ? ` (salvo la excepción de ${exc} para estructuras de un piso)` : ''}. Cambiar de sistema.`);
  } else if (Number.isFinite(lim) && hn > lim + 1e-6) {
    w.push(`${name} excede el límite de altura en Categoría de Diseño Sísmico ${sdc}: hn = ${hn.toFixed(1)} m > ${limitText(sys, sdc)} (ASCE 7-05 Tabla 12.2-1 y §12.2.5.4). Cambiar de sistema o justificar con §12.2.5.4.`);
  }
  return w;
}
