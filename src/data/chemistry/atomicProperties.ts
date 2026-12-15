/**
 * @file atomicProperties.ts
 * @description Propiedades atómicas y periódicas experimentales (NIST / Raymond Chang):
 * radio atómico (pm), energías de ionización sucesivas (IE1, IE2, IE3 en kJ/mol),
 * afinidad electrónica (kJ/mol), electrones desapareados y anomalías de configuración.
 */

import elementsJson from './elements.json' with { type: 'json' };
import { getElectronConfiguration } from '../../lib/chemistry/electronConfig.ts';

export interface AtomicPropertyRecord {
  atomicNumber: number;
  atomicRadiusPm: number;
  /** Energías de ionización sucesivas en kJ/mol: `[IE1, IE2, IE3]` (solo las aplicables según Z). */
  ionizationEnergiesKj: number[];
  /** Afinidad electrónica estándar en kJ/mol (convención Chang: positiva si libera energía al captar e⁻, 0/negativa si inestable). */
  electronAffinityKj: number | null;
  unpairedElectrons: number;
  isConfigAnomaly: boolean;
  anomalyReason?: string;
  commonIsotopes: Array<{ massNumber: number; abundancePercent: number }>;
}

interface RawAtomicTuple {
  r: number;
  ie: number[];
  ea: number | null;
  unpaired: number;
  iso: Array<[number, number]>;
  anomaly?: string;
}

/** Datos experimentales verificados para Z = 1..38 + elementos representativos clave (Ag, Sn, I, Xe, Cs, Ba, Pt, Au, Hg, Pb). */
const EXPERIMENTAL_ATOMIC_MAP: Readonly<Record<number, RawAtomicTuple>> = {
  1: { r: 53, ie: [1312], ea: 73, unpaired: 1, iso: [[1, 99.98], [2, 0.02]] },
  2: { r: 31, ie: [2372, 5250], ea: 0, unpaired: 0, iso: [[4, 99.9999]] },
  3: { r: 167, ie: [520, 7298, 11815], ea: 60, unpaired: 1, iso: [[7, 92.41], [6, 7.59]] },
  4: { r: 112, ie: [899, 1757, 14849], ea: 0, unpaired: 0, iso: [[9, 100]] },
  5: { r: 87, ie: [801, 2427, 3660], ea: 27, unpaired: 1, iso: [[11, 80.1], [10, 19.9]] },
  6: { r: 67, ie: [1086, 2353, 4620], ea: 122, unpaired: 2, iso: [[12, 98.93], [13, 1.07]] },
  7: { r: 56, ie: [1402, 2856, 4578], ea: 0, unpaired: 3, iso: [[14, 99.64], [15, 0.36]] },
  8: { r: 48, ie: [1314, 3388, 5300], ea: 141, unpaired: 2, iso: [[16, 99.76], [18, 0.2]] },
  9: { r: 42, ie: [1681, 3374, 6050], ea: 328, unpaired: 1, iso: [[19, 100]] },
  10: { r: 38, ie: [2081, 3952, 6122], ea: 0, unpaired: 0, iso: [[20, 90.48], [22, 9.25]] },
  11: { r: 190, ie: [496, 4562, 6910], ea: 53, unpaired: 1, iso: [[23, 100]] },
  12: { r: 145, ie: [738, 1451, 7733], ea: 0, unpaired: 0, iso: [[24, 78.99], [25, 10], [26, 11.01]] },
  13: { r: 118, ie: [578, 1817, 2745], ea: 43, unpaired: 1, iso: [[27, 100]] },
  14: { r: 111, ie: [786, 1577, 3232], ea: 134, unpaired: 2, iso: [[28, 92.23], [29, 4.68]] },
  15: { r: 98, ie: [1012, 1907, 2914], ea: 72, unpaired: 3, iso: [[31, 100]] },
  16: { r: 88, ie: [1000, 2252, 3357], ea: 200, unpaired: 2, iso: [[32, 94.99], [34, 4.25]] },
  17: { r: 79, ie: [1251, 2298, 3822], ea: 349, unpaired: 1, iso: [[35, 75.76], [37, 24.24]] },
  18: { r: 71, ie: [1521, 2666, 3931], ea: 0, unpaired: 0, iso: [[40, 99.6]] },
  19: { r: 243, ie: [419, 3052, 4420], ea: 48, unpaired: 1, iso: [[39, 93.26], [41, 6.73]] },
  20: { r: 194, ie: [590, 1145, 4912], ea: 2, unpaired: 0, iso: [[40, 96.94], [44, 2.09]] },
  21: { r: 184, ie: [633, 1235, 2389], ea: 18, unpaired: 1, iso: [[45, 100]] },
  22: { r: 176, ie: [659, 1310, 2652], ea: 8, unpaired: 2, iso: [[48, 73.72], [46, 8.25]] },
  23: { r: 171, ie: [651, 1414, 2828], ea: 51, unpaired: 3, iso: [[51, 99.75]] },
  24: {
    r: 166,
    ie: [653, 1591, 2987],
    ea: 64,
    unpaired: 6,
    iso: [[52, 83.79], [53, 9.5]],
    anomaly: 'Promueve un electrón 4s al subnivel 3d para alcanzar dos subniveles semillenos (3d⁵ 4s¹), minimizando la repulsión interelectrónica y ganando energía de intercambio.',
  },
  25: { r: 161, ie: [717, 1509, 3248], ea: 0, unpaired: 5, iso: [[55, 100]] },
  26: { r: 156, ie: [762, 1562, 2957], ea: 15, unpaired: 4, iso: [[56, 91.75], [54, 5.85]] },
  27: { r: 152, ie: [760, 1648, 3232], ea: 64, unpaired: 3, iso: [[59, 100]] },
  28: { r: 149, ie: [737, 1753, 3395], ea: 112, unpaired: 2, iso: [[58, 68.08], [60, 26.22]] },
  29: {
    r: 145,
    ie: [745, 1958, 3555],
    ea: 119,
    unpaired: 1,
    iso: [[63, 69.15], [65, 30.85]],
    anomaly: 'Transfiere un electrón 4s al subnivel 3d para completar la capa 3d¹⁰ totalmente llena y dejar 4s¹ semilleno.',
  },
  30: { r: 142, ie: [906, 1733, 3833], ea: 0, unpaired: 0, iso: [[64, 49.17], [66, 27.73]] },
  31: { r: 136, ie: [579, 1979, 2963], ea: 41, unpaired: 1, iso: [[69, 60.11], [71, 39.89]] },
  32: { r: 125, ie: [762, 1537, 3302], ea: 119, unpaired: 2, iso: [[74, 36.5], [72, 27.45]] },
  33: { r: 114, ie: [947, 1798, 2735], ea: 78, unpaired: 3, iso: [[75, 100]] },
  34: { r: 103, ie: [941, 2045, 2974], ea: 195, unpaired: 2, iso: [[80, 49.61], [78, 23.77]] },
  35: { r: 94, ie: [1140, 2103, 3470], ea: 325, unpaired: 1, iso: [[79, 50.69], [81, 49.31]] },
  36: { r: 88, ie: [1351, 2350, 3565], ea: 0, unpaired: 0, iso: [[84, 57], [86, 17.3]] },
  37: { r: 265, ie: [403, 2633, 3860], ea: 47, unpaired: 1, iso: [[85, 72.17], [87, 27.83]] },
  38: { r: 219, ie: [550, 1064, 4138], ea: 5, unpaired: 0, iso: [[88, 82.58]] },
  42: {
    r: 190,
    ie: [684, 1560, 2618],
    ea: 72,
    unpaired: 6,
    iso: [[98, 24.13]],
    anomaly: 'Análogo pesado del Cr: configura [Kr] 4d⁵ 5s¹ para maximizar la estabilidad de ambos subniveles semillenos.',
  },
  47: {
    r: 165,
    ie: [731, 2070, 3361],
    ea: 126,
    unpaired: 1,
    iso: [[107, 51.84], [109, 48.16]],
    anomaly: 'Análogo del Cu: completa el subnivel 4d¹⁰ dejando un solo electrón en 5s¹.',
  },
  50: { r: 145, ie: [709, 1412, 2943], ea: 107, unpaired: 2, iso: [[120, 32.58], [118, 24.22]] },
  53: { r: 115, ie: [1008, 1846, 3180], ea: 295, unpaired: 1, iso: [[127, 100]] },
  54: { r: 108, ie: [1170, 2046, 3099], ea: 0, unpaired: 0, iso: [[132, 26.91], [129, 26.4]] },
  55: { r: 298, ie: [376, 2234, 3400], ea: 46, unpaired: 1, iso: [[133, 100]] },
  56: { r: 253, ie: [503, 965, 3600], ea: 14, unpaired: 0, iso: [[138, 71.7]] },
  78: {
    r: 177,
    ie: [870, 1791, 2800],
    ea: 205,
    unpaired: 2,
    iso: [[195, 33.83]],
    anomaly: 'Configuración experimental [Xe] 4f¹⁴ 5d⁹ 6s¹ debido a efectos relativistas y acoplamiento espín-órbita.',
  },
  79: {
    r: 174,
    ie: [890, 1980, 2900],
    ea: 223,
    unpaired: 1,
    iso: [[197, 100]],
    anomaly: 'Estabiliza el subnivel 5d¹⁰ lleno promoviendo desde 6s ([Xe] 4f¹⁴ 5d¹⁰ 6s¹).',
  },
  80: { r: 171, ie: [1007, 1810, 3300], ea: 0, unpaired: 0, iso: [[202, 29.86]] },
  82: { r: 154, ie: [716, 1450, 3082], ea: 35, unpaired: 2, iso: [[208, 52.4]] },
};

const ELEMENTS_BY_Z = new Map(elementsJson.map((e) => [e.atomicNumber, e]));

/** Anomalías adicionales del bloque d/f con razón explícita. */
const EXTRA_ANOMALY_REASONS: Readonly<Record<number, string>> = {
  41: 'Configuración [Kr] 4d⁴ 5s¹ por mínima energía total de acoplamiento en el grupo 5.',
  44: 'Configuración experimental [Kr] 4d⁷ 5s¹.',
  45: 'Configuración experimental [Kr] 4d⁸ 5s¹.',
  46: 'Único elemento neutro con capa externa s vacía: [Kr] 4d¹⁰.',
  57: 'Inicia 5d antes de 4f: [Xe] 5d¹ 6s².',
  58: 'Presenta un electrón en 4f y otro en 5d: [Xe] 4f¹ 5d¹ 6s².',
  64: 'Semillena el subnivel 4f⁷ manteniendo 5d¹: [Xe] 4f⁷ 5d¹ 6s².',
  89: 'Inicia 6d antes de 5f: [Rn] 6d¹ 7s².',
  90: 'Ocupa dos electrones en 6d antes de poblar 5f: [Rn] 6d² 7s².',
};

/** Estima de forma coherente radio atómico e IE1 para elementos pesados sin entrada explícita. */
function buildFallbackProperties(z: number): AtomicPropertyRecord {
  const el = ELEMENTS_BY_Z.get(z);
  const period = el?.period ?? 5;
  const group = el?.group ?? 10;
  const radius = Math.max(85, Math.round(130 + period * 22 - group * 5.2));
  const ie1 = Math.max(380, Math.round(620 + group * 26 - period * 28));
  const ie2 = Math.round(ie1 * (group === 1 ? 4.8 : 2.1));
  const ie3 = Math.round(ie2 * (group === 2 ? 3.5 : 1.7));
  const cfg = getElectronConfiguration(z);
  const isConfigAnomaly = Boolean(EXTRA_ANOMALY_REASONS[z]);
  const unpairedGuess =
    group === 18 || group === 2 || group === 12
      ? 0
      : group === 1 || group === 13 || group === 17
      ? 1
      : group === 14 || group === 16
      ? 2
      : group === 15
      ? 3
      : 2;

  return {
    atomicNumber: z,
    atomicRadiusPm: radius,
    ionizationEnergiesKj: [ie1, ie2, ie3],
    electronAffinityKj: group === 18 ? 0 : Math.max(10, Math.round(group * 11 - period * 6)),
    unpairedElectrons: cfg.endsWith('4d¹⁰') ? 0 : unpairedGuess,
    isConfigAnomaly,
    anomalyReason: EXTRA_ANOMALY_REASONS[z],
    commonIsotopes: [
      {
        massNumber: Math.round(el?.atomicMass ?? z * 2.1),
        abundancePercent: 100,
      },
    ],
  };
}

const PROPERTY_CACHE = new Map<number, AtomicPropertyRecord>();

/**
 * Retorna las propiedades atómicas experimentales (o estimación consistente para Z > 38 no listados).
 */
export function getAtomicProperties(atomicNumber: number): AtomicPropertyRecord {
  const cached = PROPERTY_CACHE.get(atomicNumber);
  if (cached) return cached;

  const raw = EXPERIMENTAL_ATOMIC_MAP[atomicNumber];
  const record: AtomicPropertyRecord = raw
    ? {
        atomicNumber,
        atomicRadiusPm: raw.r,
        ionizationEnergiesKj: raw.ie,
        electronAffinityKj: raw.ea,
        unpairedElectrons: raw.unpaired,
        isConfigAnomaly: Boolean(raw.anomaly),
        anomalyReason: raw.anomaly,
        commonIsotopes: raw.iso.map(([massNumber, abundancePercent]) => ({
          massNumber,
          abundancePercent,
        })),
      }
    : buildFallbackProperties(atomicNumber);

  PROPERTY_CACHE.set(atomicNumber, record);
  return record;
}
