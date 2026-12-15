/**
 * @file RadiationBohrEngine.ts
 * @description Motor determinista de cálculos cuánticos para M3 (Planck, Efecto Fotoeléctrico,
 * Transiciones de Bohr en H, Dualidad de De Broglie e Incertidumbre de Heisenberg),
 * con detección de trampas de conversión de unidades (nm → m, g → kg, signo de emisión).
 */

import {
  ELECTRON_MASS_KG,
  EV_TO_J,
  HBAR_OVER_TWO,
  NM_TO_M,
  PLANCK_H,
  RYDBERG_RH_J,
  SPEED_OF_LIGHT_C,
} from '../../../data/chemistry/constants';
import type { CausalStep, ChemValidationResult } from '../core/types';

export type QuantumMathTopic =
  | 'photon_energy'
  | 'photoelectric'
  | 'bohr_transition'
  | 'de_broglie'
  | 'heisenberg';

export interface QuantumMathProblem {
  id: string;
  topic: QuantumMathTopic;
  title: string;
  prompt: string;
  formulaDisplay: string;
  expectedValue: number;
  unit: string;
  lawId: string;
  trapChecks: {
    nmFactorError?: boolean;
    kgFactorError?: boolean;
    signFlipError?: boolean;
  };
  steps: CausalStep[];
}

function formatSci(val: number): string {
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 0.01 && abs < 1000) return val.toPrecision(3);
  return val.toExponential(3);
}

/**
 * Genera de forma determinista un problema numérico de Teoría Cuántica (M3).
 */
export function generateQuantumMathProblem(
  seed: number,
  forcedTopic?: QuantumMathTopic
): QuantumMathProblem {
  const topics: readonly QuantumMathTopic[] = [
    'photon_energy',
    'photoelectric',
    'bohr_transition',
    'de_broglie',
    'heisenberg',
  ];
  const idx = Math.abs(Math.trunc(seed));
  const topic = forcedTopic ?? topics[idx % topics.length];

  if (topic === 'photon_energy') {
    const wavelengthsNm = [450, 520, 656, 380, 254];
    const nm = wavelengthsNm[idx % wavelengthsNm.length];
    const lambdaM = nm * NM_TO_M;
    const expectedValue = (PLANCK_H * SPEED_OF_LIGHT_C) / lambdaM;

    return {
      id: `qmath-photon-${idx}`,
      topic,
      title: 'Energía de un Fotón (Planck)',
      prompt: `Calcula la energía (en julios, J) de un único fotón cuya longitud de onda es λ = ${nm} nm.`,
      formulaDisplay: 'E = hc / λ',
      expectedValue,
      unit: 'J',
      lawId: 'planck_quantization',
      trapChecks: { nmFactorError: true },
      steps: [
        {
          stepNumber: 1,
          action: 'Convertir la longitud de onda de nanómetros a metros',
          because: 'c está en m/s y h en J·s; las unidades SI requieren metros obligatoriamente.',
          lawId: 'planck_quantization',
          expression: `λ = ${nm} nm × 10⁻⁹ m/nm = ${formatSci(lambdaM)} m`,
        },
        {
          stepNumber: 2,
          action: 'Aplicar E = hc / λ',
          because: 'La energía de cada fotón es inversamente proporcional a su longitud de onda.',
          lawId: 'planck_quantization',
          expression: `E = ${formatSci(expectedValue)} J`,
        },
      ],
    };
  }

  if (topic === 'photoelectric') {
    const nmList = [250, 300, 220, 280];
    const workEvList = [2.3, 2.1, 3.1, 2.5];
    const nm = nmList[idx % nmList.length];
    const workEv = workEvList[idx % workEvList.length];
    const photonJ = (PLANCK_H * SPEED_OF_LIGHT_C) / (nm * NM_TO_M);
    const workJ = workEv * EV_TO_J;
    const expectedValue = Math.max(0, photonJ - workJ);

    return {
      id: `qmath-photo-${idx}`,
      topic,
      title: 'Efecto Fotoeléctrico (Einstein)',
      prompt: `Un haz de luz de λ = ${nm} nm incide sobre un metal cuya función trabajo es W = ${workEv} eV. Calcula la energía cinética máxima (en J) del electrón expulsado.`,
      formulaDisplay: 'KEmax = hc/λ − W',
      expectedValue,
      unit: 'J',
      lawId: 'photoelectric_effect',
      trapChecks: { nmFactorError: true },
      steps: [
        {
          stepNumber: 1,
          action: 'Calcular la energía del fotón incidente en julios',
          because: `Convirtiendo λ = ${nm} nm a ${formatSci(nm * NM_TO_M)} m, obtenemos hν = hc/λ.`,
          lawId: 'planck_quantization',
          expression: `E_fotón = ${formatSci(photonJ)} J`,
        },
        {
          stepNumber: 2,
          action: 'Convertir W de eV a julios y restar',
          because: '1 eV = 1.602×10⁻¹⁹ J; el exceso energético tras vencer el umbral W se vuelve KEmax.',
          lawId: 'photoelectric_effect',
          expression: `KEmax = ${formatSci(photonJ)} − ${formatSci(workJ)} = ${formatSci(expectedValue)} J`,
        },
      ],
    };
  }

  if (topic === 'bohr_transition') {
    const pairs: Array<[number, number]> = [
      [4, 2],
      [3, 1],
      [5, 2],
      [2, 4],
      [1, 3],
    ];
    const [ni, nf] = pairs[idx % pairs.length];
    const expectedValue = RYDBERG_RH_J * (1 / (ni * ni) - 1 / (nf * nf));
    const isEmission = expectedValue < 0;

    return {
      id: `qmath-bohr-${idx}`,
      topic,
      title: 'Transición Electrónica de Bohr',
      prompt: `Calcula ΔE (con signo, en J) cuando el electrón del átomo de hidrógeno pasa de ni = ${ni} a nf = ${nf}.`,
      formulaDisplay: 'ΔE = RH · (1/ni² − 1/nf²)',
      expectedValue,
      unit: 'J',
      lawId: 'bohr_transitions',
      trapChecks: { signFlipError: true },
      steps: [
        {
          stepNumber: 1,
          action: `Sustituir ni = ${ni} y nf = ${nf} en la ecuación de Bohr`,
          because: isEmission
            ? 'Al caer a un nivel menor (nf < ni), el átomo emite energía: ΔE es negativo.'
            : 'Al subir a un nivel mayor (nf > ni), el átomo absorbe energía: ΔE es positivo.',
          lawId: 'bohr_transitions',
          expression: `ΔE = 2.180×10⁻¹⁸ · (1/${ni * ni} − 1/${nf * nf}) = ${formatSci(expectedValue)} J`,
        },
      ],
    };
  }

  if (topic === 'de_broglie') {
    const speeds = [2.0e6, 5.5e6, 1.2e7, 4.0e6];
    const v = speeds[idx % speeds.length];
    const expectedValue = PLANCK_H / (ELECTRON_MASS_KG * v);

    return {
      id: `qmath-broglie-${idx}`,
      topic,
      title: 'Longitud de Onda de De Broglie',
      prompt: `Calcula la longitud de onda de De Broglie (en metros) de un electrón (me = 9.109×10⁻³¹ kg) que se desplaza a v = ${formatSci(v)} m/s.`,
      formulaDisplay: 'λ = h / (m · v)',
      expectedValue,
      unit: 'm',
      lawId: 'de_broglie_duality',
      trapChecks: { kgFactorError: true },
      steps: [
        {
          stepNumber: 1,
          action: 'Verificar unidades SI de masa (kg) y rapidez (m/s)',
          because: '1 J = 1 kg·m²/s² exige que la masa esté expresada en kilogramos exactos.',
          lawId: 'de_broglie_duality',
          expression: `p = me · v = ${formatSci(ELECTRON_MASS_KG * v)} kg·m/s`,
        },
        {
          stepNumber: 2,
          action: 'Dividir la constante de Planck h entre el momento lineal',
          because: 'λ = h/(mv) relaciona la propiedad ondulatoria con el momento de partícula.',
          lawId: 'de_broglie_duality',
          expression: `λ = ${formatSci(expectedValue)} m`,
        },
      ],
    };
  }

  // Heisenberg
  const deltaVs = [1.0e5, 2.5e4, 5.0e5];
  const dv = deltaVs[idx % deltaVs.length];
  const deltaP = ELECTRON_MASS_KG * dv;
  const expectedValue = HBAR_OVER_TWO / deltaP;

  return {
    id: `qmath-heisen-${idx}`,
    topic: 'heisenberg',
    title: 'Incertidumbre de Heisenberg',
    prompt: `Si la incertidumbre en la velocidad de un electrón es Δv = ${formatSci(dv)} m/s, calcula la incertidumbre mínima en su posición Δx (en metros).`,
    formulaDisplay: 'Δx_min = h / (4π · me · Δv)',
    expectedValue,
    unit: 'm',
    lawId: 'heisenberg_uncertainty',
    trapChecks: { kgFactorError: true },
    steps: [
      {
        stepNumber: 1,
        action: 'Calcular la incertidumbre del momento lineal Δp = me · Δv',
        because: 'La relación de Heisenberg vincula Δx con Δp = m·Δv, no directamente con Δv.',
        lawId: 'heisenberg_uncertainty',
        expression: `Δp = ${formatSci(deltaP)} kg·m/s`,
      },
      {
        stepNumber: 2,
        action: 'Dividir h / (4π) entre Δp',
        because: 'Δx · Δp ≥ h / (4π) fija el límite cuántico mínimo de localización simultánea.',
        lawId: 'heisenberg_uncertainty',
        expression: `Δx_min = ${formatSci(expectedValue)} m`,
      },
    ],
  };
}

/**
 * Valida la respuesta numérica del estudiante (tolerancia relativa ±2.5%) y detecta trampas
 * específicas de conversión `nm → m`, `g → kg` o inversión de signo en Bohr.
 */
export function validateQuantumMathAnswer(
  problem: QuantumMathProblem,
  userValue: number
): ChemValidationResult {
  if (!Number.isFinite(userValue)) {
    return {
      isCorrect: false,
      errorTag: 'unit_conversion_error',
      verdictTitle: 'Valor numérico inválido',
      summary: 'Ingresa un número real válido (puedes usar notación científica como 4.41e-19).',
      steps: problem.steps,
      appliedLawIds: [problem.lawId],
    };
  }

  const expected = problem.expectedValue;
  const tol = Math.max(Math.abs(expected) * 0.025, 1e-35);

  if (Math.abs(userValue - expected) <= tol) {
    return {
      isCorrect: true,
      verdictTitle: '¡Cálculo cuántico verificado!',
      summary: `Resultado correcto: ${formatSci(expected)} ${problem.unit}.`,
      steps: problem.steps,
      appliedLawIds: [problem.lawId],
    };
  }

  // Trampa de signo en Bohr (opuesto exacto)
  if (
    problem.trapChecks.signFlipError &&
    Math.abs(userValue + expected) <= tol
  ) {
    return {
      isCorrect: false,
      errorTag: 'bohr_sign_error',
      verdictTitle: 'Signo invertido en la transición de Bohr',
      summary:
        expected < 0
          ? 'La magnitud coincide, pero el electrón desciende (nf < ni): es EMISIÓN, por lo que ΔE debe ser negativo.'
          : 'La magnitud coincide, pero el electrón asciende (nf > ni): es ABSORCIÓN, por lo que ΔE debe ser positivo.',
      steps: problem.steps,
      appliedLawIds: [problem.lawId],
    };
  }

  // Trampa nm -> m (factor 10^-9 o 10^+9)
  if (problem.trapChecks.nmFactorError) {
    const ratio = userValue / expected;
    if (
      Math.abs(ratio - 1e-9) < 1e-10 ||
      Math.abs(ratio - 1e9) < 2.5e7
    ) {
      return {
        isCorrect: false,
        errorTag: 'nm_to_m_error',
        verdictTitle: 'Trampa de unidades: olvidaste convertir nm a m',
        summary: 'Tu resultado difiere exactamente por 10⁹. Recuerda que 1 nm = 1×10⁻⁹ m antes de aplicar E = hc/λ.',
        steps: problem.steps,
        appliedLawIds: [problem.lawId],
      };
    }
  }

  // Trampa g -> kg (factor 10^-3 o 10^+3)
  if (problem.trapChecks.kgFactorError) {
    const ratio = userValue / expected;
    if (Math.abs(ratio - 1e3) < 30 || Math.abs(ratio - 1e-3) < 3e-5) {
      return {
        isCorrect: false,
        errorTag: 'g_to_kg_error',
        verdictTitle: 'Trampa de unidades: masa en gramos en lugar de kilogramos',
        summary: 'Tu respuesta difiere por un factor de 10³. En De Broglie/Heisenberg la masa siempre debe ir en kg.',
        steps: problem.steps,
        appliedLawIds: [problem.lawId],
      };
    }
  }

  return {
    isCorrect: false,
    errorTag: 'unit_conversion_error',
    verdictTitle: 'Revisa el despeje o las unidades SI',
    summary: `Se esperaba ${formatSci(expected)} ${problem.unit}, pero ingresaste ${formatSci(userValue)} ${problem.unit}.`,
    steps: problem.steps,
    appliedLawIds: [problem.lawId],
  };
}
