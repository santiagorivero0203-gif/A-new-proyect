/**
 * @file PeriodicTrendsEngine.ts
 * @description Motor determinista de tendencias periódicas para M4: ordenamiento de radio atómico,
 * 1ª Energía de Ionización (con inversiones Be > B y N > O), 2ª Energía de Ionización (saltos a
 * capa interna Na/K y comparativa Ca < Sc < Cu < Br < Kr), electronegatividad (con distinción
 * explícita de cátedra frente a propiedades atómicas aisladas) y matrices comparativas por parejas.
 */

import { getAtomicProperties } from '../../../data/chemistry/atomicProperties';
import { ELEMENTS_LIST } from '../../../lib/chemistry/NameSynthesizer';
import type { CausalStep, ChemValidationResult } from '../core/types';

export type PeriodicTrendProperty = 'atomic_radius' | 'ie1' | 'ie2' | 'electronegativity';

export interface PeriodicOrderingChallenge {
  id: string;
  property: PeriodicTrendProperty;
  propertyLabel: string;
  directionLabel: string;
  prompt: string;
  symbols: string[];
  expectedAscending: string[];
  hasInversionTrap: boolean;
  hasCoreJumpTrap: boolean;
  cautionNote?: string;
}

export interface PairwiseComparisonRow {
  pair: [string, string];
  property: PeriodicTrendProperty;
  propertyLabel: string;
  winnerSymbol: string;
  valuesText: string;
  lawId: string;
  reason: string;
}

const ELEMENT_BY_SYMBOL = new Map(ELEMENTS_LIST.map((e) => [e.symbol, e]));

function getPropertyNumericValue(symbol: string, property: PeriodicTrendProperty): number | null {
  const el = ELEMENT_BY_SYMBOL.get(symbol);
  if (!el) return null;
  const props = getAtomicProperties(el.atomicNumber);
  switch (property) {
    case 'atomic_radius':
      return props.atomicRadiusPm;
    case 'ie1':
      return props.ionizationEnergiesKj[0] ?? null;
    case 'ie2':
      return props.ionizationEnergiesKj[1] ?? null;
    case 'electronegativity':
      return el.electronegativity;
  }
}

function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 31 + i * 17) % (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Evitar que empiece ya resuelto si hay más de 1 elemento
  if (copy.length > 1 && copy.every((val, idx) => val === items[idx])) {
    [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
  }
  return copy;
}

/**
 * Genera retos deterministas de ordenamiento periódico en orden CRECIENTE (`menor → mayor`),
 * priorizando casos reales de 1er Parcial con inversiones y saltos de capa.
 */
export function generatePeriodicOrderingChallenge(
  seed: number,
  forcedProperty?: PeriodicTrendProperty
): PeriodicOrderingChallenge {
  const properties: readonly PeriodicTrendProperty[] = [
    'ie1',
    'ie2',
    'atomic_radius',
    'electronegativity',
  ];
  const idx = Math.abs(Math.trunc(seed));
  const property = forcedProperty ?? properties[idx % properties.length];

  interface CuratedSet {
    symbols: string[];
    prompt: string;
    hasInversionTrap: boolean;
    hasCoreJumpTrap: boolean;
    cautionNote?: string;
  }

  const setsByProperty: Record<PeriodicTrendProperty, CuratedSet[]> = {
    ie1: [
      {
        symbols: ['Be', 'B', 'C', 'N', 'O'],
        prompt: 'Ordena de MENOR a MAYOR 1ª Energía de Ionización (IE₁). ¡Cuidado con las inversiones de subnivel!',
        hasInversionTrap: true,
        hasCoreJumpTrap: false,
      },
      {
        symbols: ['Mg', 'Al', 'Si', 'P', 'S'],
        prompt: 'Ordena el Periodo 3 de MENOR a MAYOR IE₁ considerando el salto de s² a p¹ y de p³ a p⁴.',
        hasInversionTrap: true,
        hasCoreJumpTrap: false,
      },
      {
        symbols: ['K', 'Ca', 'Ga', 'As', 'Br'],
        prompt: 'Ordena de MENOR a MAYOR 1ª Energía de Ionización (IE₁).',
        hasInversionTrap: false,
        hasCoreJumpTrap: false,
      },
    ],
    ie2: [
      {
        symbols: ['Ca', 'Sc', 'Cu', 'Br', 'Kr'],
        prompt: 'Ordena de MENOR a MAYOR 2ª Energía de Ionización (IE₂). Analiza qué especie rompe capa llena.',
        hasInversionTrap: false,
        hasCoreJumpTrap: true,
      },
      {
        symbols: ['Na', 'Mg', 'Al', 'Si'],
        prompt: 'Ordena de MENOR a MAYOR 2ª Energía de Ionización (IE₂). Detecta qué ion ya tiene octeto de Ne.',
        hasInversionTrap: false,
        hasCoreJumpTrap: true,
      },
      {
        symbols: ['K', 'Ca', 'Ga', 'Ge'],
        prompt: 'Ordena de MENOR a MAYOR 2ª Energía de Ionización (IE₂).',
        hasInversionTrap: false,
        hasCoreJumpTrap: true,
      },
    ],
    atomic_radius: [
      {
        symbols: ['Li', 'Be', 'B', 'C', 'F'],
        prompt: 'Ordena de MENOR a MAYOR radio atómico aplicando carga nuclear efectiva (Zef).',
        hasInversionTrap: false,
        hasCoreJumpTrap: false,
      },
      {
        symbols: ['F', 'Cl', 'Br', 'I'],
        prompt: 'Ordena los halógenos de MENOR a MAYOR radio atómico.',
        hasInversionTrap: false,
        hasCoreJumpTrap: false,
      },
      {
        symbols: ['Na', 'Mg', 'Al', 'Cl'],
        prompt: 'Ordena de MENOR a MAYOR radio atómico en el Periodo 3.',
        hasInversionTrap: false,
        hasCoreJumpTrap: false,
      },
    ],
    electronegativity: [
      {
        symbols: ['Na', 'Mg', 'Al', 'Cl', 'F'],
        prompt: 'Ordena de MENOR a MAYOR electronegatividad de Pauling (tendencia en enlace químico).',
        hasInversionTrap: false,
        hasCoreJumpTrap: false,
        cautionNote: 'Distinción de cátedra: la electronegatividad mide atracción de electrones dentro de un enlace, no es una propiedad atómica aislada.',
      },
      {
        symbols: ['K', 'Ca', 'C', 'N', 'O'],
        prompt: 'Ordena de MENOR a MAYOR electronegatividad de Pauling.',
        hasInversionTrap: false,
        hasCoreJumpTrap: false,
        cautionNote: 'Recuerda: He, Ne y Ar no tienen electronegatividad convencional porque no forman enlaces estables.',
      },
    ],
  };

  const choices = setsByProperty[property];
  const chosen = choices[idx % choices.length];

  const expectedAscending = [...chosen.symbols].sort((a, b) => {
    const va = getPropertyNumericValue(a, property) ?? 0;
    const vb = getPropertyNumericValue(b, property) ?? 0;
    return va - vb;
  });

  const labels: Record<PeriodicTrendProperty, string> = {
    atomic_radius: 'Radio atómico (pm)',
    ie1: '1ª Energía de Ionización (IE₁, kJ/mol)',
    ie2: '2ª Energía de Ionización (IE₂, kJ/mol)',
    electronegativity: 'Electronegatividad de Pauling',
  };

  return {
    id: `porder-${property}-${idx}`,
    property,
    propertyLabel: labels[property],
    directionLabel: 'Menor → Mayor',
    prompt: chosen.prompt,
    symbols: deterministicShuffle(expectedAscending, idx + 3),
    expectedAscending,
    hasInversionTrap: chosen.hasInversionTrap,
    hasCoreJumpTrap: chosen.hasCoreJumpTrap,
    cautionNote: chosen.cautionNote,
  };
}

/**
 * Evalúa el orden ingresado por el usuario y diagnostica errores específicos (`ie1_anomaly_missed`,
 * `ie2_core_jump_missed`, `radius_trend_reversed`, `electronegativity_vs_ea_confusion`).
 */
export function validatePeriodicOrdering(
  challenge: PeriodicOrderingChallenge,
  userOrder: readonly string[]
): ChemValidationResult {
  const expected = challenge.expectedAscending;
  const isExact =
    userOrder.length === expected.length &&
    userOrder.every((sym, idx) => sym === expected[idx]);

  const valuesList = expected
    .map((sym) => `${sym} (${getPropertyNumericValue(sym, challenge.property) ?? '—'})`)
    .join(' < ');

  const mainLawId =
    challenge.property === 'atomic_radius'
      ? 'effective_nuclear_charge'
      : challenge.property === 'electronegativity'
      ? 'electronegativity_not_isolated_atomic'
      : 'ionization_energy_jumps';

  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Evaluar ${challenge.propertyLabel} en orden creciente`,
      because:
        challenge.property === 'ie1'
          ? 'A través de un periodo IE₁ aumenta con Zef, excepto en Grupo 2 > Grupo 13 (s² más estable que p¹ apantallado) y Grupo 15 > Grupo 16 (p³ semilleno sin repulsión de apareamiento).'
          : challenge.property === 'ie2'
          ? 'Arrancar un segundo electrón de una configuración de gas noble (como Na⁺ o K⁺) o de un subnivel cerrado requiere una energía drásticamente mayor.'
          : challenge.property === 'atomic_radius'
          ? 'En un mismo periodo mayor Zef contrae la nube electrónica; al bajar en un grupo aumenta el nivel principal n y el radio crece.'
          : 'La electronegatividad crece hacia arriba y a la derecha hasta el Flúor, midiendo atracción electrónica dentro de enlaces.',
      lawId: mainLawId,
      expression: valuesList,
    },
  ];

  if (isExact) {
    return {
      isCorrect: true,
      verdictTitle: `¡Ordenamiento correcto de ${challenge.propertyLabel}!`,
      summary: `Secuencia verificada: ${valuesList}.`,
      steps,
      appliedLawIds: [mainLawId],
    };
  }

  // Detección de inversión IE1 (Be > B o N > O)
  if (challenge.property === 'ie1' && challenge.hasInversionTrap) {
    const idxBe = userOrder.indexOf('Be');
    const idxB = userOrder.indexOf('B');
    const idxN = userOrder.indexOf('N');
    const idxO = userOrder.indexOf('O');
    const idxMg = userOrder.indexOf('Mg');
    const idxAl = userOrder.indexOf('Al');
    const idxP = userOrder.indexOf('P');
    const idxS = userOrder.indexOf('S');

    if (
      (idxBe !== -1 && idxB !== -1 && idxBe < idxB) ||
      (idxN !== -1 && idxO !== -1 && idxN < idxO) ||
      (idxMg !== -1 && idxAl !== -1 && idxMg < idxAl) ||
      (idxP !== -1 && idxS !== -1 && idxP < idxS)
    ) {
      return {
        isCorrect: false,
        errorTag: 'ie1_anomaly_missed',
        verdictTitle: 'Pasaste por alto la inversión cuántica de IE₁',
        summary: `Ordenaste linealmente por Z sin aplicar las inversiones reales (Be > B, N > O o Mg > Al, P > S). Orden real: ${valuesList}.`,
        steps,
        appliedLawIds: ['ionization_energy_jumps'],
      };
    }
  }

  // Detección de salto de capa en IE2
  if (challenge.property === 'ie2' && challenge.hasCoreJumpTrap) {
    return {
      isCorrect: false,
      errorTag: 'ie2_core_jump_missed',
      verdictTitle: 'Error al comparar las configuraciones de los iones M⁺ en IE₂',
      summary: `En IE₂ debes evaluar el electrón arrancado al catión monopositivo (especialmente saltos de gas noble o subnivel d¹⁰ lleno). Orden real: ${valuesList}.`,
      steps,
      appliedLawIds: ['ionization_energy_jumps', 'effective_nuclear_charge'],
    };
  }

  // Detección de orden invertido en radio
  if (challenge.property === 'atomic_radius') {
    const isReversed = userOrder.every((s, i) => s === expected[expected.length - 1 - i]);
    return {
      isCorrect: false,
      errorTag: 'radius_trend_reversed',
      verdictTitle: isReversed
        ? 'Invertiste la dirección del radio atómico'
        : 'Revisa el efecto de Zef y el nivel principal n en el radio',
      summary: `Orden correcto de menor a mayor: ${valuesList}.`,
      steps,
      appliedLawIds: ['effective_nuclear_charge'],
    };
  }

  return {
    isCorrect: false,
    errorTag:
      challenge.property === 'electronegativity'
        ? 'electronegativity_vs_ea_confusion'
        : 'trend_order_mismatch',
    verdictTitle: 'Orden periódico incorrecto',
    summary: `El orden real creciente es: ${valuesList}.`,
    steps,
    appliedLawIds: [mainLawId],
  };
}

/**
 * Construye filas comparativas por parejas para practicar propiedades atómicas en `PairwiseMatrix`.
 */
export function buildPairwiseComparisonMatrix(
  pairs: ReadonlyArray<[string, string]>,
  property: PeriodicTrendProperty
): PairwiseComparisonRow[] {
  const propLabelMap: Record<PeriodicTrendProperty, string> = {
    atomic_radius: 'Mayor radio atómico',
    ie1: 'Mayor IE₁',
    ie2: 'Mayor IE₂',
    electronegativity: 'Mayor electronegatividad',
  };

  return pairs.map(([a, b]) => {
    const va = getPropertyNumericValue(a, property) ?? 0;
    const vb = getPropertyNumericValue(b, property) ?? 0;
    const winnerSymbol = va >= vb ? a : b;
    const lawId =
      property === 'atomic_radius'
        ? 'effective_nuclear_charge'
        : property === 'electronegativity'
        ? 'electronegativity_not_isolated_atomic'
        : 'ionization_energy_jumps';

    let reason = `Comparación experimental: ${a} (${va}) vs ${b} (${vb}).`;
    if (property === 'ie1' && ((a === 'Be' && b === 'B') || (a === 'B' && b === 'Be'))) {
      reason = 'Be (899 kJ/mol, 2s²) > B (801 kJ/mol, 2p¹): el electrón 2p¹ del B sufre mayor apantallamiento y menor penetración que 2s².';
    } else if (property === 'ie1' && ((a === 'N' && b === 'O') || (a === 'O' && b === 'N'))) {
      reason = 'N (1402 kJ/mol, 2p³ semilleno) > O (1314 kJ/mol, 2p⁴): el 4º electrón en O se aparea en un orbital ocupado generando repulsión.';
    } else if (property === 'ie2' && (a === 'Na' || b === 'Na')) {
      reason = 'Na⁺ alcanza configuración de gas noble [Ne]: arrancarle un segundo electrón rompe una capa interna (IE₂ = 4562 kJ/mol).';
    }

    return {
      pair: [a, b],
      property,
      propertyLabel: propLabelMap[property],
      winnerSymbol,
      valuesText: `${a}: ${va} | ${b}: ${vb}`,
      lawId,
      reason,
    };
  });
}
