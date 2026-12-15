/**
 * @file StatesOfMatterEngine.ts
 * @description Motor determinista de M8 (Gases Ideales PV=nRT, Ley de Graham, Fuerzas
 * Intermoleculares/Puntos de Ebullición y Diagramas de Fases P–T interactivos).
 */

import { GAS_R_ATM } from '../../../data/chemistry/constants';
import type { CausalStep, ChemValidationResult } from '../core/types';

export type GasLawTopic = 'ideal_gas' | 'boyle_charles' | 'graham_effusion';

export interface GasLawChallenge {
  id: string;
  topic: GasLawTopic;
  title: string;
  prompt: string;
  formulaDisplay: string;
  expectedValue: number;
  celsiusTrapValue?: number;
  invertedGrahamValue?: number;
  unit: string;
  lawId: string;
  steps: CausalStep[];
}

export interface IntermolecularChallenge {
  id: string;
  prompt: string;
  speciesA: { formula: string; name: string; dominantImf: string; bpC: number };
  speciesB: { formula: string; name: string; dominantImf: string; bpC: number };
  higherBpFormula: string;
  explanation: string;
}

export type PhaseRegionId =
  | 'solid'
  | 'liquid'
  | 'gas'
  | 'supercritical'
  | 'triple_point'
  | 'critical_point';

export interface PhaseDiagramChallenge {
  id: string;
  targetRegion: PhaseRegionId;
  prompt: string;
  explanation: string;
}

/**
 * Genera retos procedurales de Gases Ideales (`PV=nRT`, Charles, Boyle) y Efusión de Graham,
 * precalculando valores trampa para detectar `celsius_instead_of_kelvin` o inversión en Graham.
 */
export function generateGasLawChallenge(seed: number): GasLawChallenge {
  const idx = Math.abs(Math.trunc(seed)) % 3;

  if (idx === 0) {
    // PV = nRT -> hallar V en litros
    const n = 2.0;
    const tempC = 27;
    const tempK = tempC + 273.15;
    const pressureAtm = 1.5;
    const expectedValue = Number(((n * GAS_R_ATM * tempK) / pressureAtm).toFixed(3));
    const celsiusTrapValue = Number(((n * GAS_R_ATM * tempC) / pressureAtm).toFixed(3));

    return {
      id: 'gas-ideal-1',
      topic: 'ideal_gas',
      title: 'Ecuación de Estado del Gas Ideal',
      prompt: `Calcula el volumen (en litros, L) ocupado por ${n.toFixed(1)} mol de gas ideal a T = ${tempC} °C y P = ${pressureAtm} atm (R = 0.08206 atm·L/mol·K).`,
      formulaDisplay: 'V = nRT / P',
      expectedValue,
      celsiusTrapValue,
      unit: 'L',
      lawId: 'ideal_gas_kelvin',
      steps: [
        {
          stepNumber: 1,
          action: 'Convertir temperatura a escala absoluta Kelvin',
          because: 'PV = nRT solo es lineal con la temperatura absoluta medida desde 0 K.',
          lawId: 'ideal_gas_kelvin',
          expression: `T = ${tempC} + 273.15 = ${tempK} K`,
        },
        {
          stepNumber: 2,
          action: 'Despejar volumen V = nRT / P',
          because: 'Las unidades atm, mol y K se cancelan dejando litros.',
          lawId: 'ideal_gas_kelvin',
          expression: `V = (${n} × 0.08206 × ${tempK}) / ${pressureAtm} = ${expectedValue} L`,
        },
      ],
    };
  }

  if (idx === 1) {
    // Ley de Charles: V1/T1 = V2/T2 -> hallar V2
    const v1 = 4.0;
    const t1C = 20;
    const t2C = 100;
    const t1K = t1C + 273.15;
    const t2K = t2C + 273.15;
    const expectedValue = Number(((v1 * t2K) / t1K).toFixed(3));
    const celsiusTrapValue = Number(((v1 * t2C) / t1C).toFixed(3));

    return {
      id: 'gas-charles-1',
      topic: 'boyle_charles',
      title: 'Ley de Charles (Presión Constante)',
      prompt: `Un globo contiene ${v1.toFixed(1)} L de aire a ${t1C} °C. Si se calienta a presión constante hasta ${t2C} °C, ¿cuál es el nuevo volumen (en L)?`,
      formulaDisplay: 'V₁ / T₁ = V₂ / T₂',
      expectedValue,
      celsiusTrapValue,
      unit: 'L',
      lawId: 'ideal_gas_kelvin',
      steps: [
        {
          stepNumber: 1,
          action: 'Transformar ambas temperaturas a Kelvin',
          because: 'Si dividieras entre °C obtendrías una falsa expansión de 5× (¡imposible!).',
          lawId: 'ideal_gas_kelvin',
          expression: `T₁ = ${t1K} K · T₂ = ${t2K} K`,
        },
        {
          stepNumber: 2,
          action: 'Despejar V₂ = V₁ · (T₂ / T₁)',
          because: 'El volumen crece en la misma proporción que T en Kelvin.',
          lawId: 'ideal_gas_kelvin',
          expression: `V₂ = 4.0 × (${t2K} / ${t1K}) = ${expectedValue} L`,
        },
      ],
    };
  }

  // Ley de Graham: r(H2) / r(O2) = sqrt(32 / 2) = 4
  return {
    id: 'gas-graham-1',
    topic: 'graham_effusion',
    title: 'Ley de Efusión de Graham',
    prompt: 'Calcula la razón de velocidades de efusión r(H₂) / r(O₂) a igual T y P (M(H₂) = 2.0 g/mol, M(O₂) = 32.0 g/mol).',
    formulaDisplay: 'r₁ / r₂ = √(M₂ / M₁)',
    expectedValue: 4.0,
    invertedGrahamValue: 0.25,
    unit: 'veces más rápido',
    lawId: 'graham_effusion_law',
    steps: [
      {
        stepNumber: 1,
        action: 'Sustituir masas molares en orden inverso bajo la raíz',
        because: 'El gas más liviano (H₂) efunde más rápido que el pesado (O₂).',
        lawId: 'graham_effusion_law',
        expression: 'r(H₂)/r(O₂) = √(32.0 / 2.0) = √16 = 4.0',
      },
    ],
  };
}

/**
 * Valida cálculos de gases con detección explícita de temperatura en Celsius (`celsius_instead_of_kelvin`)
 * y de inversión en Graham (`graham_inversion_error`).
 */
export function validateGasLawAnswer(
  challenge: GasLawChallenge,
  userValue: number
): ChemValidationResult {
  if (!Number.isFinite(userValue)) {
    return {
      isCorrect: false,
      errorTag: 'gas_calculation_error',
      verdictTitle: 'Ingresa un número válido',
      summary: 'Introduce un resultado numérico decimal.',
      steps: challenge.steps,
      appliedLawIds: [challenge.lawId],
    };
  }

  const tol = Math.max(Math.abs(challenge.expectedValue) * 0.025, 0.05);
  if (Math.abs(userValue - challenge.expectedValue) <= tol) {
    return {
      isCorrect: true,
      verdictTitle: `¡Resultado exacto (${challenge.expectedValue} ${challenge.unit})!`,
      summary: 'Aplicaste correctamente la ecuación de estado y sus unidades absolutas.',
      steps: challenge.steps,
      appliedLawIds: [challenge.lawId],
    };
  }

  if (
    challenge.celsiusTrapValue !== undefined &&
    Math.abs(userValue - challenge.celsiusTrapValue) <= Math.max(challenge.celsiusTrapValue * 0.05, 0.2)
  ) {
    return {
      isCorrect: false,
      errorTag: 'celsius_instead_of_kelvin',
      verdictTitle: '¡Trampa térmica! Usaste grados Celsius en lugar de Kelvin',
      summary: `El valor ${userValue} coincide exactamente con sustituir °C sin sumar 273.15. En gases ideales T siempre va en Kelvin (K).`,
      steps: challenge.steps,
      appliedLawIds: ['ideal_gas_kelvin'],
    };
  }

  if (
    challenge.invertedGrahamValue !== undefined &&
    Math.abs(userValue - challenge.invertedGrahamValue) <= 0.03
  ) {
    return {
      isCorrect: false,
      errorTag: 'graham_inversion_error',
      verdictTitle: 'Invertiste las masas molares en la Ley de Graham',
      summary: 'El gas más ligero (H₂) es más rápido; debes colocar M(O₂) en el numerador y M(H₂) en el denominador: √(32/2) = 4.',
      steps: challenge.steps,
      appliedLawIds: ['graham_effusion_law'],
    };
  }

  return {
    isCorrect: false,
    errorTag: 'gas_calculation_error',
    verdictTitle: `Se esperaba ${challenge.expectedValue} ${challenge.unit}`,
    summary: 'Verifica unidades (atm, L, mol, K) y despeje paso a paso.',
    steps: challenge.steps,
    appliedLawIds: [challenge.lawId],
  };
}

/** Retos comparativos de fuerzas intermoleculares y punto de ebullición. */
export function generateIntermolecularChallenge(seed: number): IntermolecularChallenge {
  const bank: readonly IntermolecularChallenge[] = [
    {
      id: 'imf-h2o-h2s',
      prompt: '¿Qué sustancia presenta MAYOR punto de ebullición normal?',
      speciesA: { formula: 'H2O', name: 'Agua', dominantImf: 'Puentes de hidrógeno', bpC: 100 },
      speciesB: { formula: 'H2S', name: 'Sulfuro de hidrógeno', dominantImf: 'Dipolo–dipolo', bpC: -60 },
      higherBpFormula: 'H2O',
      explanation: 'Aunque H₂S tiene mayor masa molar (34 vs 18), H₂O forma puentes de hidrógeno intensos (O–H), elevando su ebullición hasta 100 °C.',
    },
    {
      id: 'imf-nh3-ch4',
      prompt: '¿Qué compuesto requiere MÁS energía térmica para ebullir?',
      speciesA: { formula: 'CH4', name: 'Metano', dominantImf: 'Dispersión de London (apolar)', bpC: -161.5 },
      speciesB: { formula: 'NH3', name: 'Amoníaco', dominantImf: 'Puentes de hidrógeno', bpC: -33.3 },
      higherBpFormula: 'NH3',
      explanation: 'CH₄ es apolar (solo fuerzas de London), mientras NH₃ forma puentes de hidrógeno N–H y es polar.',
    },
    {
      id: 'imf-i2-f2',
      prompt: 'Entre dos halógenos apolares, ¿cuál tiene MAYOR punto de ebullición?',
      speciesA: { formula: 'F2', name: 'Flúor molecular', dominantImf: 'London débil (baja polarizabilidad)', bpC: -188 },
      speciesB: { formula: 'I2', name: 'Yodo molecular', dominantImf: 'London intenso (alta polarizabilidad)', bpC: 184 },
      higherBpFormula: 'I2',
      explanation: 'Al aumentar la masa molar y la nube electrónica (I₂ tiene 106 e⁻ frente a 18 e⁻ del F₂), las fuerzas de dispersión de London crecen drásticamente.',
    },
  ];
  return bank[Math.abs(Math.trunc(seed)) % bank.length];
}

/** Valida elección de fuerzas intermoleculares y punto de ebullición. */
export function validateIntermolecularChoice(
  challenge: IntermolecularChallenge,
  chosenFormula: string
): ChemValidationResult {
  const isOk = chosenFormula === challenge.higherBpFormula;
  return {
    isCorrect: isOk,
    errorTag: isOk ? undefined : 'imf_ranking_error',
    verdictTitle: isOk
      ? `¡Exacto! ${challenge.higherBpFormula} hierve a mayor temperatura`
      : `Error de jerarquía: hierve más alto ${challenge.higherBpFormula}`,
    summary: challenge.explanation,
    steps: [
      {
        stepNumber: 1,
        action: 'Comparar fuerza intermolecular dominante y polarizabilidad',
        because: challenge.explanation,
        lawId: 'intermolecular_boiling_point',
        expression: `${challenge.speciesA.formula} (${challenge.speciesA.bpC} °C) vs ${challenge.speciesB.formula} (${challenge.speciesB.bpC} °C)`,
      },
    ],
    appliedLawIds: ['intermolecular_boiling_point'],
  };
}

export const PHASE_DIAGRAM_CHALLENGES: readonly PhaseDiagramChallenge[] = [
  {
    id: 'pd-triple',
    targetRegion: 'triple_point',
    prompt: 'Haz clic sobre el PUNTO TRIPLE donde coexisten sólido, líquido y gas en equilibrio simultáneo.',
    explanation: 'En el punto triple convergen las tres curvas de equilibrio (fusión, vaporización y sublimación).',
  },
  {
    id: 'pd-critical',
    targetRegion: 'critical_point',
    prompt: 'Haz clic sobre el PUNTO CRÍTICO donde termina la curva líquido–vapor.',
    explanation: 'Por encima de Tc y Pc desaparece la frontera entre líquido y gas formando un fluido supercrítico.',
  },
  {
    id: 'pd-supercritical',
    targetRegion: 'supercritical',
    prompt: 'Selecciona la región de FLUIDO SUPERCRÍTICO (T > Tc y P > Pc).',
    explanation: 'Superando el punto crítico la sustancia combina densidad tipo líquido con difusividad tipo gas.',
  },
  {
    id: 'pd-solid',
    targetRegion: 'solid',
    prompt: 'Toca la región de fase SÓLIDA (alta presión y baja temperatura).',
    explanation: 'A bajas temperaturas y presiones moderadas/altas domina la red cristalina ordenada.',
  },
  {
    id: 'pd-liquid',
    targetRegion: 'liquid',
    prompt: 'Toca la región de fase LÍQUIDA estable.',
    explanation: 'Ubicada entre la curva de fusión y la de equilibrio líquido–vapor antes del punto crítico.',
  },
];

/** Valida el clic en el diagrama SVG P–T de fases. */
export function validatePhaseDiagramSelection(
  challenge: PhaseDiagramChallenge,
  clickedRegion: PhaseRegionId
): ChemValidationResult {
  const isOk = clickedRegion === challenge.targetRegion;
  return {
    isCorrect: isOk,
    errorTag: isOk ? undefined : 'phase_diagram_landmark_error',
    verdictTitle: isOk ? '¡Región o hito P–T identificado correctamente!' : 'Ubicación incorrecta en el diagrama P–T',
    summary: challenge.explanation,
    steps: [
      {
        stepNumber: 1,
        action: 'Interpretar ejes Presión (P) vs. Temperatura (T) y curvas de coexistencia',
        because: challenge.explanation,
        lawId: 'phase_diagram_triple_critical',
      },
    ],
    appliedLawIds: ['phase_diagram_triple_critical'],
  };
}
