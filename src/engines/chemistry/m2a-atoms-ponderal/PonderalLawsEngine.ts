/**
 * @file PonderalLawsEngine.ts
 * @description Motor determinista para Leyes Ponderales clásicas (M2A):
 * Conservación de la masa (Lavoisier), Proporciones definidas (Proust) y
 * Proporciones múltiples en números enteros sencillos (Dalton).
 */

import type { CausalStep, ChemValidationResult } from '../core/types';

export interface PonderalChallenge {
  id: string;
  lawId: 'lavoisier_conservation' | 'proust_definite_proportions' | 'dalton_multiple_proportions';
  title: string;
  prompt: string;
  expectedValue: number;
  unit: string;
  steps: CausalStep[];
}

/**
 * Verifica Conservación de la Masa de Lavoisier y devuelve el déficit o exceso entre reactivos y productos.
 */
export function verifyLavoisier(
  reactantMassesG: readonly number[],
  productMassesG: readonly number[]
): { reactantSum: number; productSum: number; differenceG: number; isConserved: boolean } {
  const reactantSum = reactantMassesG.reduce((a, b) => a + b, 0);
  const productSum = productMassesG.reduce((a, b) => a + b, 0);
  const differenceG = Number((reactantSum - productSum).toFixed(4));
  return {
    reactantSum: Number(reactantSum.toFixed(4)),
    productSum: Number(productSum.toFixed(4)),
    differenceG,
    isConserved: Math.abs(differenceG) <= 0.01,
  };
}

/**
 * Comprueba si dos muestras obedecen la Ley de Proporciones Definidas de Proust (tolerancia ±1.5%).
 */
export function verifyProust(
  sample1: { massA: number; massB: number },
  sample2: { massA: number; massB: number }
): { ratio1: number; ratio2: number; sameCompound: boolean } {
  const ratio1 = sample1.massA / sample1.massB;
  const ratio2 = sample2.massA / sample2.massB;
  const relDiff = Math.abs(ratio1 - ratio2) / Math.max(ratio1, ratio2);
  return {
    ratio1: Number(ratio1.toFixed(4)),
    ratio2: Number(ratio2.toFixed(4)),
    sameCompound: relDiff <= 0.015,
  };
}

/**
 * Calcula la razón entera sencilla de Dalton entre las masas de B combinadas por cada gramo de A
 * en dos compuestos distintos formados por los mismos elementos.
 */
export function verifyDalton(
  compound1: { massA: number; massB: number },
  compound2: { massA: number; massB: number }
): { bPerA1: number; bPerA2: number; ratioLargerToSmaller: number; smallIntegerPair: [number, number] } {
  const bPerA1 = compound1.massB / compound1.massA;
  const bPerA2 = compound2.massB / compound2.massA;
  const rawRatio = Math.max(bPerA1, bPerA2) / Math.min(bPerA1, bPerA2);

  // Buscar fracción entera sencilla n/d con d en [1..4]
  let bestPair: [number, number] = [Math.round(rawRatio), 1];
  let bestErr = Number.POSITIVE_INFINITY;
  for (let d = 1; d <= 4; d++) {
    const n = Math.round(rawRatio * d);
    const err = Math.abs(rawRatio - n / d);
    if (err < bestErr && err < 0.03) {
      bestErr = err;
      bestPair = [n, d];
    }
  }

  return {
    bPerA1: Number(bPerA1.toFixed(4)),
    bPerA2: Number(bPerA2.toFixed(4)),
    ratioLargerToSmaller: Number(rawRatio.toFixed(3)),
    smallIntegerPair: bestPair,
  };
}

/**
 * Genera retos numéricos procedurales de Lavoisier, Proust y Dalton.
 */
export function generatePonderalChallenge(seed: number): PonderalChallenge {
  const idx = Math.abs(Math.trunc(seed)) % 3;

  if (idx === 0) {
    // Lavoisier: CaCO3 -> CaO + CO2
    const caco3 = 50.0;
    const cao = 28.0;
    const co2 = 22.0;
    return {
      id: 'pond-lavoisier-1',
      lawId: 'lavoisier_conservation',
      title: 'Conservación de la Masa (Lavoisier)',
      prompt: `Al calentar ${caco3.toFixed(1)} g de CaCO₃ en recipiente cerrado se producen ${cao.toFixed(1)} g de CaO sólido y gas CO₂. ¿Cuántos gramos de CO₂ se formaron?`,
      expectedValue: co2,
      unit: 'g',
      steps: [
        {
          stepNumber: 1,
          action: 'Aplicar balance global de masa: masa reactivos = masa productos',
          because: 'Ningún átomo se destruye durante la descomposición térmica en recipiente cerrado.',
          lawId: 'lavoisier_conservation',
          expression: `${caco3.toFixed(1)} g = ${cao.toFixed(1)} g + m(CO₂)`,
        },
        {
          stepNumber: 2,
          action: 'Despejar masa del producto gaseoso',
          because: 'Restamos la masa del sólido residual de la masa inicial.',
          lawId: 'lavoisier_conservation',
          expression: `m(CO₂) = 50.0 − 28.0 = 22.0 g`,
        },
      ],
    };
  }

  if (idx === 1) {
    // Proust: agua constante 1:8 en masa H:O
    return {
      id: 'pond-proust-1',
      lawId: 'proust_definite_proportions',
      title: 'Proporciones Definidas (Proust)',
      prompt: 'En el agua pura (H₂O) reaccionan 1.00 g de H con 8.00 g de O. Si haces reaccionar completamente 3.50 g de H para formar agua pura, ¿cuántos gramos de oxígeno (O) se combinan?',
      expectedValue: 28.0,
      unit: 'g',
      steps: [
        {
          stepNumber: 1,
          action: 'Determinar la razón fija en masa O / H en el compuesto puro',
          because: 'Proust establece que un compuesto puro conserva exactamente la misma proporción másica sin importar la muestra.',
          lawId: 'proust_definite_proportions',
          expression: 'Razón O / H = 8.00 g O / 1.00 g H = 8.00',
        },
        {
          stepNumber: 2,
          action: 'Escalar proporcionalmente para 3.50 g de H',
          because: 'Multiplicamos la nueva masa de hidrógeno por la razón fija 8.00.',
          lawId: 'proust_definite_proportions',
          expression: 'm(O) = 3.50 × 8.00 = 28.0 g',
        },
      ],
    };
  }

  // Dalton: CO vs CO2
  return {
    id: 'pond-dalton-1',
    lawId: 'dalton_multiple_proportions',
    title: 'Proporciones Múltiples (Dalton)',
    prompt: 'En CO se combinan 1.33 g de O por cada 1.00 g de C; en CO₂ se combinan 2.66 g de O por cada 1.00 g de C. ¿Cuál es el cociente entero (mayor / menor) entre las masas de oxígeno?',
    expectedValue: 2,
    unit: '(adimensional)',
    steps: [
      {
        stepNumber: 1,
        action: 'Comparar masas de O combinadas con una masa fija de 1.00 g de C',
        because: 'Al fijar la masa del primer elemento en 1.00 g en ambos óxidos, las masas de oxígeno comparan directamente el número de átomos.',
        lawId: 'dalton_multiple_proportions',
        expression: '2.66 g O (CO₂) / 1.33 g O (CO) = 2',
      },
    ],
  };
}

/**
 * Valida la respuesta numérica a un reto de leyes ponderales (tolerancia ±1.5%).
 */
export function validatePonderalAnswer(
  challenge: PonderalChallenge,
  userValue: number
): ChemValidationResult {
  if (!Number.isFinite(userValue)) {
    return {
      isCorrect: false,
      errorTag: 'ponderal_law_confusion',
      verdictTitle: 'Ingresa un valor numérico válido',
      summary: 'Introduce un número decimal para validar el cálculo ponderal.',
      steps: challenge.steps,
      appliedLawIds: [challenge.lawId],
    };
  }

  const tol = Math.max(Math.abs(challenge.expectedValue) * 0.015, 0.02);
  if (Math.abs(userValue - challenge.expectedValue) <= tol) {
    return {
      isCorrect: true,
      verdictTitle: `¡Ley ponderal verificada (${challenge.expectedValue} ${challenge.unit})!`,
      summary: 'Aplicaste correctamente la conservación y proporcionalidad másica.',
      steps: challenge.steps,
      appliedLawIds: [challenge.lawId],
    };
  }

  return {
    isCorrect: false,
    errorTag: 'ponderal_law_confusion',
    verdictTitle: `Se esperaba ${challenge.expectedValue} ${challenge.unit}`,
    summary: 'Revisa qué magnitud permanece constante según la ley ponderal aplicada en el problema.',
    steps: challenge.steps,
    appliedLawIds: [challenge.lawId],
  };
}
