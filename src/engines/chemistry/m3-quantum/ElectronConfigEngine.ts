/**
 * @file ElectronConfigEngine.ts
 * @description Motor determinista de configuraciones electrónicas, diagramas de orbitales
 * (Aufbau, Exclusión de Pauli, Máxima Multiplicidad de Hund), anomalías Cr/Cu/Mo/Ag/Au
 * e ionización de cationes del bloque d (pérdida prioritaria de electrones ns).
 */

import { getAtomicProperties } from '../../../data/chemistry/atomicProperties';
import { ELEMENTS_LIST } from '../../../lib/chemistry/NameSynthesizer';
import type { CausalStep, ChemValidationResult } from '../core/types';

export type SubshellLetter = 's' | 'p' | 'd' | 'f';
export type OrbitalBoxState = 'empty' | 'up' | 'down' | 'up_down' | 'up_up' | 'down_down';

export interface SubshellSpec {
  label: string;
  n: number;
  l: number;
  lLetter: SubshellLetter;
  capacity: number;
  boxCount: number;
}

export interface SubshellFill extends SubshellSpec {
  electrons: number;
}

export interface OrbitalSubshellState extends SubshellFill {
  boxes: OrbitalBoxState[];
}

export interface UserOrbitalSubshell {
  label: string;
  boxes: OrbitalBoxState[];
}

export interface VisibleSubshellDescriptor extends SubshellSpec {
  expectedElectrons: number;
  expectedBoxes: OrbitalBoxState[];
}

const MADELUNG_ORDER: readonly SubshellSpec[] = [
  { label: '1s', n: 1, l: 0, lLetter: 's', capacity: 2, boxCount: 1 },
  { label: '2s', n: 2, l: 0, lLetter: 's', capacity: 2, boxCount: 1 },
  { label: '2p', n: 2, l: 1, lLetter: 'p', capacity: 6, boxCount: 3 },
  { label: '3s', n: 3, l: 0, lLetter: 's', capacity: 2, boxCount: 1 },
  { label: '3p', n: 3, l: 1, lLetter: 'p', capacity: 6, boxCount: 3 },
  { label: '4s', n: 4, l: 0, lLetter: 's', capacity: 2, boxCount: 1 },
  { label: '3d', n: 3, l: 2, lLetter: 'd', capacity: 10, boxCount: 5 },
  { label: '4p', n: 4, l: 1, lLetter: 'p', capacity: 6, boxCount: 3 },
  { label: '5s', n: 5, l: 0, lLetter: 's', capacity: 2, boxCount: 1 },
  { label: '4d', n: 4, l: 2, lLetter: 'd', capacity: 10, boxCount: 5 },
  { label: '5p', n: 5, l: 1, lLetter: 'p', capacity: 6, boxCount: 3 },
  { label: '6s', n: 6, l: 0, lLetter: 's', capacity: 2, boxCount: 1 },
  { label: '4f', n: 4, l: 3, lLetter: 'f', capacity: 14, boxCount: 7 },
  { label: '5d', n: 5, l: 2, lLetter: 'd', capacity: 10, boxCount: 5 },
  { label: '6p', n: 6, l: 1, lLetter: 'p', capacity: 6, boxCount: 3 },
  { label: '7s', n: 7, l: 0, lLetter: 's', capacity: 2, boxCount: 1 },
  { label: '5f', n: 5, l: 3, lLetter: 'f', capacity: 14, boxCount: 7 },
  { label: '6d', n: 6, l: 2, lLetter: 'd', capacity: 10, boxCount: 5 },
  { label: '7p', n: 7, l: 1, lLetter: 'p', capacity: 6, boxCount: 3 },
];

const SPEC_BY_LABEL = new Map<string, SubshellSpec>(MADELUNG_ORDER.map((s) => [s.label, s]));

/** Ajustes experimentales IUPAC respecto al llenado Madelung neutro (subniveles que cambian). */
const NEUTRAL_ANOMALY_OVERRIDES: Readonly<Record<number, Readonly<Record<string, number>>>> = {
  24: { '4s': 1, '3d': 5 },
  29: { '4s': 1, '3d': 10 },
  41: { '5s': 1, '4d': 4 },
  42: { '5s': 1, '4d': 5 },
  44: { '5s': 1, '4d': 7 },
  45: { '5s': 1, '4d': 8 },
  46: { '5s': 0, '4d': 10 },
  47: { '5s': 1, '4d': 10 },
  57: { '4f': 0, '5d': 1 },
  58: { '4f': 1, '5d': 1 },
  64: { '4f': 7, '5d': 1 },
  78: { '6s': 1, '5d': 9 },
  79: { '6s': 1, '5d': 10 },
  89: { '5f': 0, '6d': 1 },
  90: { '5f': 0, '6d': 2 },
  91: { '5f': 2, '6d': 1 },
  92: { '5f': 3, '6d': 1 },
  93: { '5f': 4, '6d': 1 },
  96: { '5f': 7, '6d': 1 },
  103: { '6d': 0, '7p': 1 },
};

const NOBLE_CORES: ReadonlyArray<{ z: number; symbol: string; coreLabelCount: number }> = [
  { z: 86, symbol: '[Rn]', coreLabelCount: 15 },
  { z: 54, symbol: '[Xe]', coreLabelCount: 11 },
  { z: 36, symbol: '[Kr]', coreLabelCount: 8 },
  { z: 18, symbol: '[Ar]', coreLabelCount: 5 },
  { z: 10, symbol: '[Ne]', coreLabelCount: 3 },
  { z: 2, symbol: '[He]', coreLabelCount: 1 },
];

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
};

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

function getBoxElectronCount(state: OrbitalBoxState): number {
  switch (state) {
    case 'empty':
      return 0;
    case 'up':
    case 'down':
      return 1;
    case 'up_down':
    case 'up_up':
    case 'down_down':
      return 2;
  }
}

/** Construye los subniveles del átomo neutro en orden Madelung aplicando anomalías IUPAC. */
function buildNeutralSubshells(atomicNumber: number): SubshellFill[] {
  const counts = new Map<string, number>();
  let remaining = atomicNumber;

  for (const spec of MADELUNG_ORDER) {
    if (remaining <= 0) break;
    const put = Math.min(spec.capacity, remaining);
    counts.set(spec.label, put);
    remaining -= put;
  }

  const override = NEUTRAL_ANOMALY_OVERRIDES[atomicNumber];
  if (override) {
    for (const [label, count] of Object.entries(override)) {
      counts.set(label, count);
    }
  }

  const result: SubshellFill[] = [];
  for (const spec of MADELUNG_ORDER) {
    const eCount = counts.get(spec.label) ?? 0;
    if (eCount > 0) {
      result.push({ ...spec, electrons: eCount });
    }
  }
  return result;
}

/**
 * Calcula los subniveles ocupados de un átomo neutro o ion monoatómico (`charge` positivo para catión,
 * negativo para anión). En cationes de transición elimina primero los electrones de mayor `n` (`ns` antes de `(n-1)d`).
 */
export function getSubshellFillCounts(atomicNumber: number, charge = 0): SubshellFill[] {
  if (atomicNumber < 1 || atomicNumber > 118 || !Number.isInteger(atomicNumber)) {
    return [];
  }
  const totalElectrons = atomicNumber - charge;
  if (totalElectrons <= 0) return [];

  const neutral = buildNeutralSubshells(atomicNumber);
  if (charge === 0) return neutral;

  if (charge < 0) {
    // Anión: continúa llenando el siguiente subnivel disponible según Madelung.
    const counts = new Map<string, number>(neutral.map((s) => [s.label, s.electrons]));
    let toAdd = -charge;
    for (const spec of MADELUNG_ORDER) {
      if (toAdd <= 0) break;
      const current = counts.get(spec.label) ?? 0;
      const space = spec.capacity - current;
      if (space > 0) {
        const added = Math.min(space, toAdd);
        counts.set(spec.label, current + added);
        toAdd -= added;
      }
    }
    return MADELUNG_ORDER.filter((s) => (counts.get(s.label) ?? 0) > 0).map((s) => ({
      ...s,
      electrons: counts.get(s.label) ?? 0,
    }));
  }

  // Catión (charge > 0): remover electrones desde el mayor n primero, y a igual n el mayor l.
  const counts = new Map<string, number>(neutral.map((s) => [s.label, s.electrons]));
  const removalOrder = [...neutral].sort((a, b) => (b.n !== a.n ? b.n - a.n : b.l - a.l));

  let toRemove = charge;
  for (const sub of removalOrder) {
    if (toRemove <= 0) break;
    const current = counts.get(sub.label) ?? 0;
    if (current > 0) {
      const removed = Math.min(current, toRemove);
      counts.set(sub.label, current - removed);
      toRemove -= removed;
    }
  }

  return MADELUNG_ORDER.filter((s) => (counts.get(s.label) ?? 0) > 0).map((s) => ({
    ...s,
    electrons: counts.get(s.label) ?? 0,
  }));
}

/**
 * Formatea la configuración electrónica completa y condensada de cualquier especie atómica/iónica.
 */
export function formatSpeciesConfig(
  atomicNumber: number,
  charge = 0
): {
  symbolLabel: string;
  full: string;
  condensed: string;
  condensedAscii: string;
  valenceSubshells: SubshellFill[];
} {
  const el = ELEMENTS_LIST.find((e) => e.atomicNumber === atomicNumber);
  const baseSymbol = el?.symbol ?? `Z${atomicNumber}`;
  const chargeText =
    charge === 0
      ? ''
      : charge === 1
      ? '⁺'
      : charge === -1
      ? '⁻'
      : `${toSuperscript(Math.abs(charge))}${charge > 0 ? '⁺' : '⁻'}`;

  const fills = getSubshellFillCounts(atomicNumber, charge);
  const full = fills.map((s) => `${s.label}${toSuperscript(s.electrons)}`).join(' ');

  const totalElectrons = atomicNumber - charge;
  // Para especies con núcleo de gas noble estrictamente menor al total de electrones
  const core = NOBLE_CORES.find((c) => totalElectrons > c.z && atomicNumber >= c.z);
  let valenceSubshells = fills;

  if (core) {
    const coreLabels = new Set(MADELUNG_ORDER.slice(0, core.coreLabelCount).map((s) => s.label));
    const coreSpecsFull = MADELUNG_ORDER.slice(0, core.coreLabelCount).every((spec) => {
      const found = fills.find((f) => f.label === spec.label);
      return found && found.electrons === spec.capacity;
    });
    if (coreSpecsFull) {
      valenceSubshells = fills.filter((f) => !coreLabels.has(f.label));
    }
  }

  const valenceUni = valenceSubshells.map((s) => `${s.label}${toSuperscript(s.electrons)}`).join(' ');
  const valenceAscii = valenceSubshells.map((s) => `${s.label}${s.electrons}`).join(' ');

  const condensed = core && valenceSubshells !== fills ? `${core.symbol} ${valenceUni}` : full;
  const condensedAscii =
    core && valenceSubshells !== fills
      ? `${core.symbol} ${valenceAscii}`
      : fills.map((s) => `${s.label}${s.electrons}`).join(' ');

  return {
    symbolLabel: `${baseSymbol}${chargeText}`,
    full,
    condensed,
    condensedAscii,
    valenceSubshells,
  };
}

/**
 * Construye el estado esperado de las cajas orbitales aplicando la Regla de Hund.
 */
export function buildHundBoxes(boxCount: number, electrons: number): OrbitalBoxState[] {
  const boxes: OrbitalBoxState[] = Array.from({ length: boxCount }, () => 'empty');
  const firstPass = Math.min(electrons, boxCount);
  for (let i = 0; i < firstPass; i++) {
    boxes[i] = 'up';
  }
  const secondPass = Math.max(0, electrons - boxCount);
  for (let i = 0; i < Math.min(secondPass, boxCount); i++) {
    boxes[i] = 'up_down';
  }
  return boxes;
}

/**
 * Devuelve todos los subniveles ocupados con sus respectivas cajas orbitales esperadas.
 */
export function getExpectedOrbitalBoxes(atomicNumber: number, charge = 0): OrbitalSubshellState[] {
  const fills = getSubshellFillCounts(atomicNumber, charge);
  return fills.map((sub) => ({
    ...sub,
    boxes: buildHundBoxes(sub.boxCount, sub.electrons),
  }));
}

/**
 * Devuelve los subniveles visibles en el lienzo interactivo para una especie.
 * En cationes de transición 3d incluye `4s` con `expectedElectrons = 0` para evaluar la trampa de ionización.
 */
export function getVisibleSubshellsForSpecies(
  atomicNumber: number,
  charge = 0
): VisibleSubshellDescriptor[] {
  const neutralFills = buildNeutralSubshells(atomicNumber);
  const speciesFills = getSubshellFillCounts(atomicNumber, charge);
  const speciesMap = new Map<string, number>(speciesFills.map((f) => [f.label, f.electrons]));

  const visibleLabels = new Set<string>([
    ...neutralFills.map((s) => s.label),
    ...speciesFills.map((s) => s.label),
  ]);

  return MADELUNG_ORDER.filter((spec) => visibleLabels.has(spec.label)).map((spec) => {
    const expectedElectrons = speciesMap.get(spec.label) ?? 0;
    return {
      ...spec,
      expectedElectrons,
      expectedBoxes: buildHundBoxes(spec.boxCount, expectedElectrons),
    };
  });
}

function buildConfigDerivationSteps(atomicNumber: number, charge: number): CausalStep[] {
  const el = ELEMENTS_LIST.find((e) => e.atomicNumber === atomicNumber);
  const symbol = el?.symbol ?? `Z=${atomicNumber}`;
  const totalElectrons = atomicNumber - charge;
  const props = getAtomicProperties(atomicNumber);
  const formatted = formatSpeciesConfig(atomicNumber, charge);

  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Contar electrones totales de ${formatted.symbolLabel}`,
      because:
        charge === 0
          ? `Al ser un átomo neutro de ${symbol} (Z = ${atomicNumber}), posee ${totalElectrons} electrones.`
          : charge > 0
          ? `${symbol} neutro tiene ${atomicNumber} e⁻; al poseer carga +${charge}, perdió ${charge} e⁻ → quedan ${totalElectrons} e⁻.`
          : `${symbol} neutro tiene ${atomicNumber} e⁻; al poseer carga ${charge}, ganó ${Math.abs(charge)} e⁻ → hay ${totalElectrons} e⁻.`,
      lawId: 'aufbau_principle',
      expression: `${totalElectrons} e⁻`,
    },
  ];

  if (charge === 0 && props.isConfigAnomaly) {
    steps.push({
      stepNumber: 2,
      action: `Aplicar estabilización experimental de subnivel d/f en ${symbol}`,
      because:
        props.anomalyReason ??
        'La simetría semillena (d⁵) o completamente llena (d¹⁰) reduce la repulsión interelectrónica respecto a Aufbau ingenuo.',
      lawId: 'config_anomalies_cr_cu',
      expression: formatted.condensed,
    });
  } else if (charge > 0 && atomicNumber >= 21 && atomicNumber <= 30) {
    steps.push({
      stepNumber: 2,
      action: `Extraer electrones del nivel principal más externo (4s antes que 3d)`,
      because:
        'En metales de transición con 3d ocupado, los orbitales 4s tienen mayor energía radial externa y se ionizan primero.',
      lawId: 'transition_cation_4s_loss',
      expression: formatted.condensed,
    });
  } else {
    steps.push({
      stepNumber: 2,
      action: 'Distribuir por energía creciente siguiendo Aufbau, Pauli y Hund',
      because:
        'Se completan los subniveles en orden Moeller sin colocar espines paralelos en una misma caja ni aparear orbitales degenerados antes de llenarlos individualmente.',
      lawId: 'hund_rule',
      expression: formatted.condensed,
    });
  }

  return steps;
}

/**
 * Valida las cajas orbitales ingresadas por el usuario y detecta de forma causal:
 * `pauli_violation`, `electron_count_mismatch`, `transition_cation_4s_trap`,
 * `config_anomaly_missed`, `hund_violation` y `aufbau_violation`.
 */
export function validateOrbitalBoxes(
  atomicNumber: number,
  charge: number,
  userSubshells: readonly UserOrbitalSubshell[]
): ChemValidationResult {
  const expected = getVisibleSubshellsForSpecies(atomicNumber, charge);
  const expectedCounts = new Map(expected.map((s) => [s.label, s.expectedElectrons]));
  const totalExpected = atomicNumber - charge;
  const solutionSteps = buildConfigDerivationSteps(atomicNumber, charge);
  const formatted = formatSpeciesConfig(atomicNumber, charge);
  const props = getAtomicProperties(atomicNumber);

  // 1. Verificar Exclusión de Pauli (espines paralelos en la misma caja)
  for (const sub of userSubshells) {
    const spec = SPEC_BY_LABEL.get(sub.label);
    const hasParallelPair = sub.boxes.some((b) => b === 'up_up' || b === 'down_down');
    if (hasParallelPair || (spec && sub.boxes.length !== spec.boxCount)) {
      return {
        isCorrect: false,
        errorTag: 'pauli_violation',
        verdictTitle: 'Violación del Principio de Exclusión de Pauli',
        summary: `En el subnivel ${sub.label} colocaste dos electrones con espín paralelo en un mismo orbital.`,
        steps: solutionSteps,
        appliedLawIds: ['pauli_exclusion', 'aufbau_principle'],
      };
    }
  }

  // Calcular conteos totales y por subnivel del usuario
  const userCounts = new Map<string, number>();
  let totalUser = 0;
  for (const sub of userSubshells) {
    const count = sub.boxes.reduce((acc, box) => acc + getBoxElectronCount(box), 0);
    userCounts.set(sub.label, count);
    totalUser += count;
  }

  // 2. Conteo total de electrones
  if (totalUser !== totalExpected) {
    return {
      isCorrect: false,
      errorTag: 'electron_count_mismatch',
      verdictTitle: 'Conteo total de electrones incorrecto',
      summary: `${formatted.symbolLabel} requiere exactamente ${totalExpected} electrones, pero colocaste ${totalUser}.`,
      steps: solutionSteps,
      appliedLawIds: ['aufbau_principle'],
    };
  }

  // 3. Trampa de cationes de transición (dejar electrones en ns al ionizar bloque d)
  if (charge > 0) {
    const neutral = buildNeutralSubshells(atomicNumber);
    const pairs: Array<[string, string]> = [
      ['4s', '3d'],
      ['5s', '4d'],
      ['6s', '5d'],
    ];
    for (const [outerS, innerD] of pairs) {
      const neutralHadS = (neutral.find((n) => n.label === outerS)?.electrons ?? 0) > 0;
      const neutralHadD = (neutral.find((n) => n.label === innerD)?.electrons ?? 0) > 0;
      const expS = expectedCounts.get(outerS) ?? 0;
      const usrS = userCounts.get(outerS) ?? 0;
      if (neutralHadS && neutralHadD && usrS > expS) {
        return {
          isCorrect: false,
          errorTag: 'transition_cation_4s_trap',
          verdictTitle: `Trampa clásica de ionización: olvidaste vaciar ${outerS} primero`,
          summary: `En ${formatted.symbolLabel}, dejaste ${usrS} e⁻ en ${outerS} cuando debías extraer primero los electrones del nivel principal más externo (${outerS}) antes de tocar ${innerD}.`,
          steps: solutionSteps,
          appliedLawIds: ['transition_cation_4s_loss'],
        };
      }
    }
  }

  // 4. Anomalía Cr/Cu/Mo/Ag/Au en neutro
  if (charge === 0 && props.isConfigAnomaly) {
    const naivePairs: Array<[string, string]> = [
      ['4s', '3d'],
      ['5s', '4d'],
      ['6s', '5d'],
    ];
    for (const [sLab, dLab] of naivePairs) {
      const expS = expectedCounts.get(sLab);
      const expD = expectedCounts.get(dLab);
      const usrS = userCounts.get(sLab) ?? 0;
      const usrD = userCounts.get(dLab) ?? 0;
      if (expS !== undefined && expD !== undefined && usrS === 2 && usrD !== expD) {
        return {
          isCorrect: false,
          errorTag: 'config_anomaly_missed',
          verdictTitle: 'Anomalía de estabilidad semillena / llena omitida',
          summary: `Llenaste ${sLab}² ${dLab}${toSuperscript(usrD)} aplicando Aufbau mecánico, pero esta especie estabiliza ${sLab}${toSuperscript(expS)} ${dLab}${toSuperscript(expD)}.`,
          steps: solutionSteps,
          appliedLawIds: ['config_anomalies_cr_cu'],
        };
      }
    }
  }

  // 5. Regla de Hund (aparea mientras hay cajas vacías o usa espines opuestos en desapareados)
  for (const sub of userSubshells) {
    const hasPaired = sub.boxes.some((b) => b === 'up_down');
    const hasEmpty = sub.boxes.some((b) => b === 'empty');
    if (hasPaired && hasEmpty) {
      return {
        isCorrect: false,
        errorTag: 'hund_violation',
        verdictTitle: 'Violación de la Regla de Hund',
        summary: `En el subnivel ${sub.label} apareaste orbitales mientras otros orbitales degenerados seguían vacíos.`,
        steps: solutionSteps,
        appliedLawIds: ['hund_rule'],
      };
    }
    const singleSpins = new Set(sub.boxes.filter((b) => b === 'up' || b === 'down'));
    if (singleSpins.size > 1) {
      return {
        isCorrect: false,
        errorTag: 'hund_violation',
        verdictTitle: 'Espines paralelos requeridos por la Regla de Hund',
        summary: `En ${sub.label}, los electrones desapareados deben orientarse con espines paralelos entre sí.`,
        steps: solutionSteps,
        appliedLawIds: ['hund_rule'],
      };
    }
  }

  // 6. Distribución Aufbau general
  for (const exp of expected) {
    if ((userCounts.get(exp.label) ?? 0) !== exp.expectedElectrons) {
      return {
        isCorrect: false,
        errorTag: 'aufbau_violation',
        verdictTitle: 'Orden energético Aufbau incorrecto',
        summary: `El subnivel ${exp.label} debe contener ${exp.expectedElectrons} e⁻ en ${formatted.symbolLabel}, pero tiene ${userCounts.get(exp.label) ?? 0}.`,
        steps: solutionSteps,
        appliedLawIds: ['aufbau_principle'],
      };
    }
  }

  return {
    isCorrect: true,
    verdictTitle: `¡Diagrama orbital exacto para ${formatted.symbolLabel}!`,
    summary: `Configuración ${formatted.condensed} verificada cumpliendo Aufbau, Pauli y Hund.`,
    steps: solutionSteps,
    appliedLawIds: solutionSteps.map((s) => s.lawId),
  };
}

/**
 * Valida una configuración escrita por subniveles (superíndices inline por subnivel).
 */
export function validateSubshellConfig(
  atomicNumber: number,
  charge: number,
  userCountsInput: Readonly<Record<string, number>>
): ChemValidationResult {
  const expected = getVisibleSubshellsForSpecies(atomicNumber, charge);
  const asBoxes: UserOrbitalSubshell[] = expected.map((spec) => {
    const count = Math.max(0, Math.min(spec.capacity, Math.trunc(userCountsInput[spec.label] ?? 0)));
    return {
      label: spec.label,
      boxes: buildHundBoxes(spec.boxCount, count),
    };
  });
  return validateOrbitalBoxes(atomicNumber, charge, asBoxes);
}
