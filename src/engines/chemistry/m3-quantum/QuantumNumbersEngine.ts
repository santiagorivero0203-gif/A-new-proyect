/**
 * @file QuantumNumbersEngine.ts
 * @description Motor determinista de números cuánticos (n, l, ml, ms): validación matemática
 * de cuartetos válidos vs imposibles, conteo exacto bajo restricciones y determinación del
 * electrón diferenciador según la convención IUPAC / Chang.
 */

import { ELEMENTS_LIST } from '../../../lib/chemistry/NameSynthesizer';
import type { CausalStep, ChemValidationResult } from '../core/types';
import { getSubshellFillCounts } from './ElectronConfigEngine';

export interface QuantumTuple {
  n: number;
  l: number;
  ml: number;
  ms: number;
}

export interface QuantumConstraint {
  n: number;
  l?: number;
  ml?: number;
  ms?: number;
}

export interface QuantumTupleChallenge {
  id: string;
  mode: 'validate_impossible' | 'count_constraint' | 'differentiating_electron';
  prompt: string;
  tuple?: QuantumTuple;
  constraint?: QuantumConstraint;
  atomicNumber?: number;
  expectedValid?: boolean;
  expectedCount?: number;
  expectedTuple?: QuantumTuple;
}

const L_TO_LETTER: Readonly<Record<number, string>> = {
  0: 's',
  1: 'p',
  2: 'd',
  3: 'f',
  4: 'g',
};

/**
 * Valida matemáticamente un cuarteto de números cuánticos `(n, l, ml, ms)` e identifica
 * exactamente qué restricción física se viola en caso de ser imposible.
 */
export function validateQuantumTuple(
  n: number,
  l: number,
  ml: number,
  ms: number
): ChemValidationResult {
  if (!Number.isInteger(n) || n < 1) {
    return {
      isCorrect: false,
      errorTag: 'invalid_n',
      verdictTitle: 'Nivel principal (n) inválido',
      summary: `El número cuántico principal n = ${n} debe ser un entero positivo (n ≥ 1).`,
      steps: [
        {
          stepNumber: 1,
          action: 'Evaluar restricción del número cuántico principal n',
          because: 'Las capas electrónicas cuantizadas comienzan en n = 1, 2, 3, ...',
          lawId: 'pauli_exclusion',
          expression: 'n ∈ {1, 2, 3, ...}',
        },
      ],
      appliedLawIds: ['pauli_exclusion'],
    };
  }

  if (!Number.isInteger(l) || l < 0 || l >= n) {
    return {
      isCorrect: false,
      errorTag: 'invalid_l_for_n',
      verdictTitle: 'Subnivel angular (ℓ) incompatible con n',
      summary: `Para n = ${n}, ℓ solo puede tomar valores enteros desde 0 hasta n − 1 = ${n - 1}. El valor ℓ = ${l} es imposible.`,
      steps: [
        {
          stepNumber: 1,
          action: `Comprobar límite 0 ≤ ℓ ≤ n − 1 para n = ${n}`,
          because: `Un nivel n admite exactamente n subniveles (ℓ máxima = ${n - 1}). Por ejemplo, n = 2 solo tiene 2s (ℓ=0) y 2p (ℓ=1), nunca 2d (ℓ=2).`,
          lawId: 'pauli_exclusion',
          expression: `0 ≤ ℓ ≤ ${n - 1}`,
        },
      ],
      appliedLawIds: ['pauli_exclusion'],
    };
  }

  if (!Number.isInteger(ml) || ml < -l || ml > l) {
    return {
      isCorrect: false,
      errorTag: 'invalid_ml_for_l',
      verdictTitle: 'Número magnético (mℓ) fuera de rango',
      summary: `Para ℓ = ${l} (subnivel ${L_TO_LETTER[l] ?? '?'}), mℓ debe estar en [${-l}, +${l}]. El valor mℓ = ${ml} no existe.`,
      steps: [
        {
          stepNumber: 1,
          action: `Evaluar intervalo −ℓ ≤ mℓ ≤ +ℓ para ℓ = ${l}`,
          because: `Hay 2ℓ + 1 orbitales en el subnivel ${n}${L_TO_LETTER[l] ?? ''}, indexados de ${-l} a +${l}.`,
          lawId: 'pauli_exclusion',
          expression: `mℓ ∈ [${-l}, ..., +${l}]`,
        },
      ],
      appliedLawIds: ['pauli_exclusion'],
    };
  }

  if (ms !== 0.5 && ms !== -0.5) {
    return {
      isCorrect: false,
      errorTag: 'invalid_ms',
      verdictTitle: 'Espín magnético (ms) inválido',
      summary: `El espín de un electrón únicamente puede ser +1/2 o −1/2; recibiste ms = ${ms}.`,
      steps: [
        {
          stepNumber: 1,
          action: 'Comprobar cuantización binaria del espín electrónico',
          because: 'El electrón es una partícula de espín 1/2: solo admite dos proyecciones cuantizadas (+1/2 o −1/2).',
          lawId: 'pauli_exclusion',
          expression: 'ms ∈ {-1/2, +1/2}',
        },
      ],
      appliedLawIds: ['pauli_exclusion'],
    };
  }

  const orbitalName = `${n}${L_TO_LETTER[l] ?? `l${l}`}`;
  return {
    isCorrect: true,
    verdictTitle: `Cuarteto válido (${orbitalName})`,
    summary: `El estado (${n}, ${l}, ${ml >= 0 ? `+${ml}` : ml}, ${ms > 0 ? '+1/2' : '−1/2'}) describe correctamente a un electrón en un orbital ${orbitalName}.`,
    steps: [
      {
        stepNumber: 1,
        action: 'Verificar las cuatro reglas cuánticas simultáneamente',
        because: `n=${n} ≥ 1; 0 ≤ ℓ=${l} < ${n}; |mℓ|=${Math.abs(ml)} ≤ ${l}; y ms=${ms > 0 ? '+1/2' : '-1/2'}.`,
        lawId: 'pauli_exclusion',
        expression: `Orbital ${orbitalName}`,
      },
    ],
    appliedLawIds: ['pauli_exclusion'],
  };
}

/**
 * Enumera de forma exacta cuántos electrones en un átomo pueden compartir un subconjunto de
 * números cuánticos (por ejemplo `n = 4, mℓ = +1` → 6 electrones distribuidos en `4p`, `4d` y `4f`).
 */
export function countElectronsMatchingConstraint(constraint: QuantumConstraint): {
  count: number;
  subshells: string[];
  steps: CausalStep[];
} {
  const { n, l: filterL, ml: filterMl, ms: filterMs } = constraint;
  if (!Number.isInteger(n) || n < 1) {
    return { count: 0, subshells: [], steps: [] };
  }

  let count = 0;
  const subshellSet = new Set<string>();
  const lStart = filterL !== undefined ? filterL : 0;
  const lEnd = filterL !== undefined ? filterL : n - 1;

  for (let l = lStart; l <= lEnd; l++) {
    if (l < 0 || l >= n) continue;
    const mlStart = filterMl !== undefined ? filterMl : -l;
    const mlEnd = filterMl !== undefined ? filterMl : l;
    for (let ml = mlStart; ml <= mlEnd; ml++) {
      if (ml < -l || ml > l) continue;
      const msValues = filterMs !== undefined ? [filterMs] : [0.5, -0.5];
      for (const ms of msValues) {
        if (ms !== 0.5 && ms !== -0.5) continue;
        count += 1;
        subshellSet.add(`${n}${L_TO_LETTER[l] ?? `l${l}`}`);
      }
    }
  }

  const subshells = [...subshellSet];
  const mlText = filterMl !== undefined ? `, mℓ = ${filterMl >= 0 ? `+${filterMl}` : filterMl}` : '';
  const lText = filterL !== undefined ? `, ℓ = ${filterL}` : '';
  const msText = filterMs !== undefined ? `, ms = ${filterMs > 0 ? '+1/2' : '−1/2'}` : '';

  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Identificar subniveles compatibles en n = ${n}${lText}${mlText}${msText}`,
      because: `Para cada ℓ ∈ [0, ${n - 1}] cuyo intervalo [−ℓ, +ℓ] contenga la restricción, existe 1 orbital compatible.`,
      lawId: 'pauli_exclusion',
      expression: subshells.length > 0 ? `Subniveles: ${subshells.join(', ')}` : 'Sin subniveles compatibles',
    },
    {
      stepNumber: 2,
      action: 'Multiplicar por estados de espín permitidos según Pauli',
      because: `Cada orbital válido aloja ${filterMs !== undefined ? '1 electrón con ese espín fijado' : '2 electrones (+1/2 y −1/2)'} sin repetir el cuarteto.`,
      lawId: 'pauli_exclusion',
      expression: `Total = ${count} electrones`,
    },
  ];

  return { count, subshells, steps };
}

/**
 * Obtiene el cuarteto `(n, l, ml, ms)` del último electrón agregado (electrón diferenciador)
 * siguiendo el llenado `mℓ = -ℓ ... +ℓ` primero con `ms = +1/2` y luego `ms = -1/2`.
 */
export function getDifferentiatingElectronTuple(atomicNumber: number): QuantumTuple & {
  subshellLabel: string;
  steps: CausalStep[];
} {
  const fills = getSubshellFillCounts(atomicNumber, 0);
  const last = fills[fills.length - 1];
  const boxCount = last.boxCount;
  const eInLast = last.electrons;

  const isSecondSpin = eInLast > boxCount;
  const zeroBasedOrbitalIdx = isSecondSpin ? eInLast - boxCount - 1 : eInLast - 1;
  const ml = -last.l + zeroBasedOrbitalIdx;
  const ms = isSecondSpin ? -0.5 : 0.5;
  const el = ELEMENTS_LIST.find((e) => e.atomicNumber === atomicNumber);

  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Localizar el último subnivel ocupado de ${el?.symbol ?? `Z=${atomicNumber}`}`,
      because: `La configuración termina en ${last.label}${last.electrons} (n = ${last.n}, ℓ = ${last.l}).`,
      lawId: 'aufbau_principle',
      expression: `${last.label}${last.electrons}`,
    },
    {
      stepNumber: 2,
      action: 'Asignar mℓ y ms aplicando Regla de Hund',
      because: `Con ${boxCount} orbitales (mℓ de ${-last.l} a +${last.l}), el electrón #${eInLast} cae en mℓ = ${ml >= 0 ? `+${ml}` : ml} con espín ${ms > 0 ? '+1/2 (↑)' : '−1/2 (↓)'}.`,
      lawId: 'hund_rule',
      expression: `(${last.n}, ${last.l}, ${ml >= 0 ? `+${ml}` : ml}, ${ms > 0 ? '+1/2' : '−1/2'})`,
    },
  ];

  return { n: last.n, l: last.l, ml, ms, subshellLabel: last.label, steps };
}

/**
 * Genera retos deterministas para `QuantumTupleInline` variando entre validación de cuartetos
 * imposibles, conteo por restricciones y electrón diferenciador.
 */
export function generateQuantumTupleChallenge(seed: number): QuantumTupleChallenge {
  const idx = Math.abs(Math.trunc(seed));
  const variant = idx % 3;

  if (variant === 0) {
    const pool: Array<{ tuple: QuantumTuple; valid: boolean }> = [
      { tuple: { n: 2, l: 2, ml: 0, ms: 0.5 }, valid: false },
      { tuple: { n: 3, l: 2, ml: -1, ms: -0.5 }, valid: true },
      { tuple: { n: 4, l: 1, ml: 2, ms: 0.5 }, valid: false },
      { tuple: { n: 3, l: 1, ml: 0, ms: 1 }, valid: false },
      { tuple: { n: 4, l: 3, ml: -3, ms: 0.5 }, valid: true },
    ];
    const pick = pool[idx % pool.length];
    return {
      id: `qtuple-val-${idx}`,
      mode: 'validate_impossible',
      prompt: `¿Es físicamente posible el cuarteto (${pick.tuple.n}, ${pick.tuple.l}, ${pick.tuple.ml}, ${pick.tuple.ms > 0 ? '+1/2' : pick.tuple.ms === -0.5 ? '-1/2' : pick.tuple.ms}) en un átomo?`,
      tuple: pick.tuple,
      expectedValid: pick.valid,
    };
  }

  if (variant === 1) {
    const constraints: QuantumConstraint[] = [
      { n: 4, ml: 1 },
      { n: 3, ml: 0 },
      { n: 4, l: 2, ms: 0.5 },
      { n: 3, l: 1 },
      { n: 4, ml: -2 },
    ];
    const picked = constraints[idx % constraints.length];
    const computed = countElectronsMatchingConstraint(picked);
    const parts = [`n = ${picked.n}`];
    if (picked.l !== undefined) parts.push(`ℓ = ${picked.l}`);
    if (picked.ml !== undefined) parts.push(`mℓ = ${picked.ml >= 0 ? `+${picked.ml}` : picked.ml}`);
    if (picked.ms !== undefined) parts.push(`ms = ${picked.ms > 0 ? '+1/2' : '−1/2'}`);
    return {
      id: `qtuple-cnt-${idx}`,
      mode: 'count_constraint',
      prompt: `¿Cuántos electrones como máximo pueden tener ${parts.join(', ')} en un mismo átomo?`,
      constraint: picked,
      expectedCount: computed.count,
    };
  }

  const targetZs = [7, 8, 15, 17, 22, 26];
  const z = targetZs[idx % targetZs.length];
  const el = ELEMENTS_LIST.find((e) => e.atomicNumber === z);
  const diff = getDifferentiatingElectronTuple(z);
  return {
    id: `qtuple-diff-${idx}`,
    mode: 'differentiating_electron',
    prompt: `Determina los 4 números cuánticos (n, ℓ, mℓ, ms) del electrón diferenciador del ${el?.name ?? ''} (${el?.symbol ?? ''}, Z = ${z}).`,
    atomicNumber: z,
    expectedTuple: { n: diff.n, l: diff.l, ml: diff.ml, ms: diff.ms },
  };
}
