// Validación de rangos de las entradas antes del cálculo.
// Devuelve la lista de errores; compute() se niega a calcular si hay alguno.

const blank = (v) => v === undefined || v === null || v === '';

/**
 * Comprueba un valor numérico. opts: { min, max, minExcl (min estricto), int, optional }.
 * Devuelve un mensaje de error o null.
 */
function check(label, v, { min, max, minExcl = false, int = false, optional = false, unit = '' }) {
  if (blank(v)) return optional ? null : `${label}: falta el valor.`;
  const x = +v;
  const u = unit ? ` ${unit}` : '';
  if (!Number.isFinite(x)) return `${label}: "${v}" no es un número.`;
  if (int && !Number.isInteger(x)) return `${label}: debe ser un número entero (se ingresó ${x}).`;
  if (min !== undefined && (minExcl ? x <= min : x < min)) {
    return `${label}: debe ser ${minExcl ? 'mayor que' : 'mayor o igual a'} ${min}${u} (se ingresó ${x}${u}).`;
  }
  if (max !== undefined && x > max) return `${label}: debe ser menor o igual a ${max}${u} (se ingresó ${x}${u}).`;
  return null;
}

function run(errs, prefix, obj, rules) {
  for (const [key, label, opts] of rules) {
    const e = check(`${prefix}${label}`, obj?.[key], opts);
    if (e) errs.push(e);
  }
}

const POS = (max, unit, extra = {}) => ({ min: 0, minExcl: true, max, unit, ...extra });
const NONNEG = (max, unit, extra = {}) => ({ min: 0, max, unit, ...extra });

function validateSite(site, errs) {
  run(errs, '', site, [
    ['Ss', 'Ss', NONNEG(4, 'g')],
    ['S1', 'S1', NONNEG(2, 'g')],
  ]);
}

function validateWind(w, errs) {
  run(errs, 'Viento – ', w, [
    ['Voverride', 'velocidad mayor justificada', POS(400, 'km/h', { optional: true })],
    ['beta', 'amortiguamiento β', NONNEG(0.2, '', { optional: true })],
  ]);
  const t = w.topo;
  if (t?.enabled) {
    run(errs, 'Topografía – ', t, [
      ['H', 'altura H del relieve', NONNEG(2000, 'm')],
      ['Lh', 'distancia Lh', NONNEG(20000, 'm')],
    ]);
    if (+t.H > 0 && !(+t.Lh > 0)) errs.push('Topografía – Lh debe ser mayor que 0 cuando H > 0.');
  }
}

const OPT_T = POS(10, 's', { optional: true });

const RULES = {
  edificio: (e, errs) => {
    run(errs, 'Edificio – ', e, [
      ['nStories', 'número de pisos', { min: 1, max: 120, int: true }],
      ['firstStoryHeight', 'altura del primer piso', POS(20, 'm')],
      ['storyHeight', 'altura de piso típico', POS(20, 'm')],
      ['Bx', 'dimensión Bx', POS(500, 'm')],
      ['By', 'dimensión By', POS(500, 'm')],
      ['wFloor', 'carga sísmica de piso', POS(100, 'kPa')],
      ['wRoof', 'carga sísmica de azotea', POS(100, 'kPa')],
      ['Tx', 'período Tx', OPT_T],
      ['Ty', 'período Ty', OPT_T],
      ['n1x', 'frecuencia n1 en X', POS(50, 'Hz', { optional: true })],
      ['n1y', 'frecuencia n1 en Y', POS(50, 'Hz', { optional: true })],
    ]);
  },
  nave: (n, errs) => {
    run(errs, 'Nave – ', n, [
      ['span', 'luz', POS(200, 'm')],
      ['length', 'longitud', POS(1000, 'm')],
      ['eaveHeight', 'altura de alero', POS(60, 'm')],
      ['roofSlope', 'pendiente del techo', NONNEG(60, '°')],
      ['frameSpacing', 'separación de marcos', POS(50, 'm')],
      ['wRoof', 'carga sísmica del techo', NONNEG(20, 'kPa')],
      ['wWalls', 'peso sísmico de muros', NONNEG(1e6, 'kN')],
      ['T', 'período T', OPT_T],
      ['n1', 'frecuencia n1', POS(50, 'Hz', { optional: true })],
    ]);
    if (+n.frameSpacing > +n.length) errs.push(`Nave – la separación de marcos (${+n.frameSpacing} m) no puede ser mayor que la longitud (${+n.length} m).`);
  },
  torre: (t, errs) => {
    run(errs, 'Torre – ', t, [
      ['H', 'altura H', POS(650, 'm')],
      ['bBase', 'ancho en la base', POS(100, 'm')],
      ['bTop', 'ancho en la cima', POS(100, 'm')],
      ['nSeg', 'número de segmentos', { min: 2, max: 200, int: true, optional: true }],
      ['wBase', 'peso por metro en la base', NONNEG(500, 'kN/m')],
      ['wTop', 'peso por metro en la cima', NONNEG(500, 'kN/m')],
    ]);
    if (t.kind === 'celosia') {
      run(errs, 'Torre – ', t, [
        ['epsBase', 'solidez ε en la base', POS(1)],
        ['epsTop', 'solidez ε en la cima', POS(1)],
      ]);
    }
    const H = +t.H;
    if (H > 0) {
      for (const [k, lbl] of [['bBase', 'en la base'], ['bTop', 'en la cima']]) {
        if (+t[k] > H) errs.push(`Torre – el ancho ${lbl} (${+t[k]} m) es mayor que la altura (${H} m).`);
      }
    }
    if (t.periodMethod === 'rayleigh') {
      run(errs, 'Torre – ', t, [['EIbase', 'EI en la base', POS(1e12, 'kN·m²')], ['EItop', 'EI en la cima', POS(1e12, 'kN·m²')]]);
    } else if (t.periodMethod === 'manual') {
      run(errs, 'Torre – ', t, [['T', 'período T', POS(10, 's')]]);
    }
    (t.appurtenances || []).forEach((a, i) => {
      const p = `Torre – accesorio ${i + 1} (${a.name || 'sin nombre'}): `;
      run(errs, p, a, [['z', 'altura z', NONNEG(H > 0 ? H : 650, 'm')], ['epa', 'Cf·A', NONNEG(1000, 'm²')], ['w', 'peso', NONNEG(1e5, 'kN')]]);
    });
  },
  tanque: (k, errs) => {
    run(errs, 'Tanque – ', k, [
      ['D', 'diámetro / lado', POS(100, 'm')],
      ['Ht', 'altura del recipiente', POS(100, 'm')],
      ['Hw', 'altura del agua', NONNEG(100, 'm')],
      ['Hs', 'altura del soporte', NONNEG(200, 'm')],
      ['Wshell', 'peso del recipiente', NONNEG(1e6, 'kN')],
      ['Wsupport', 'peso del soporte', NONNEG(1e6, 'kN')],
    ]);
    if (+k.Hw > +k.Ht) errs.push(`Tanque – la altura del agua (${+k.Hw} m) no puede superar la del recipiente (${+k.Ht} m).`);
    if (k.support === 'patas') run(errs, 'Tanque – ', k, [['nLegs', 'número de patas', { min: 0, max: 50, int: true }], ['dLeg', 'diámetro de pata', NONNEG(10, 'm')]]);
    if (k.support === 'pedestal') run(errs, 'Tanque – ', k, [['Dped', 'diámetro del pedestal', POS(100, 'm')]]);
    if (k.periodMethod === 'rigidez' && k.support !== 'apoyado') run(errs, 'Tanque – ', k, [['K', 'rigidez lateral K', POS(1e12, 'kN/m')]]);
    if (k.periodMethod === 'manual') run(errs, 'Tanque – ', k, [['T', 'período T', POS(10, 's')]]);
  },
  valla: (v, errs) => {
    run(errs, 'Valla – ', v, [
      ['B', 'ancho del anuncio', POS(100, 'm')],
      ['s', 'alto del anuncio', POS(50, 'm')],
      ['clearance', 'altura libre bajo el anuncio', NONNEG(100, 'm')],
      ['Wpanel', 'peso del anuncio', NONNEG(1e5, 'kN')],
    ]);
    if (v.panel === 'abierta') run(errs, 'Valla – ', v, [['eps', 'solidez ε', POS(1)]]);
    else run(errs, 'Valla – ', v, [['Lr', 'esquina de retorno', NONNEG(100, 'm', { optional: true })]]);
    if (v.soporte !== 'directa') {
      run(errs, 'Valla – ', v, [
        ['nPosts', 'número de postes', { min: 0, max: 20, int: true }],
        ['postD', 'ancho / diámetro del poste', POS(10, 'm')],
        ['wPost', 'peso por metro del poste', NONNEG(500, 'kN/m')],
      ]);
      if (v.periodMethod === 'rayleigh') run(errs, 'Valla – ', v, [['EIpost', 'EI del poste', POS(1e12, 'kN·m²')]]);
    }
    if (v.periodMethod === 'manual') run(errs, 'Valla – ', v, [['T', 'período T', POS(10, 's')]]);
    if (v.apoyo === 'azotea') {
      run(errs, 'Valla – edificio: ', v, [
        ['nStories', 'número de pisos', { min: 1, max: 120, int: true }],
        ['firstStoryHeight', 'altura del primer piso', POS(20, 'm')],
        ['storyHeight', 'altura de piso típico', POS(20, 'm')],
        ['Bx', 'dimensión Bx', POS(500, 'm')],
        ['By', 'dimensión By', POS(500, 'm')],
        ['ap', 'ap', POS(2.5)],
        ['Rp', 'Rp', POS(12)],
        ['Ip', 'Ip', { min: 1, max: 1.5 }],
      ]);
    }
  },
  generico: (g, errs) => {
    const vols = g.volumes || [];
    if (!vols.length) errs.push('Volumen genérico – agregue al menos un cuerpo.');
    if (g.periodMethod === 'manual') run(errs, 'Volumen genérico – ', g, [['T', 'período T', POS(10, 's')]]);
    vols.forEach((v, i) => {
      const p = `Volumen genérico – cuerpo ${i + 1} (${v.name || 'sin nombre'}): `;
      run(errs, p, v, [
        ['bx', v.shape === 'cyl' ? 'diámetro' : 'dimensión bx', POS(500, 'm')],
        ['h', 'altura', POS(650, 'm')],
        ['z0', 'cota de la base', NONNEG(650, 'm')],
        ['W', 'peso sísmico', NONNEG(1e7, 'kN')],
        ['nCols', 'número de columnas', { min: 0, max: 500, int: true, optional: true }],
        ['roofAngle', 'pendiente del techo', NONNEG(60, '°', { optional: true })],
        ['domeRise', 'flecha del domo', NONNEG(500, 'm', { optional: true })],
      ]);
      if (v.shape !== 'cyl') run(errs, p, v, [['by', 'dimensión by', POS(500, 'm')]]);
      if (v.tipo === 'abierto') run(errs, p, v, [['eps', 'solidez ε', POS(1)]]);
      if (+v.nCols > 0) run(errs, p, v, [['dCol', 'ancho de columna', POS(10, 'm')], ['wCol', 'peso por columna', NONNEG(1e5, 'kN')]]);
    });
  },
};

/** Lista de errores de rango del proyecto (vacía si todo es válido). */
export function validateProject(project) {
  const errs = [];
  validateSite(project.site || {}, errs);
  validateWind(project.wind || {}, errs);
  const rule = RULES[project.typology];
  if (rule) rule(project[project.typology] || {}, errs);
  return errs;
}

export class InputError extends Error {
  constructor(errors) {
    super(`Datos de entrada no válidos:\n- ${errors.join('\n- ')}`);
    this.name = 'InputError';
    this.errors = errors;
  }
}
