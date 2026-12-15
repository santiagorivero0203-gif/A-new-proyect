/**
 * @file DimensionalEngine.ts
 * @description Motor determinista de Análisis Dimensional (cancelación visual de factores unitarios),
 * densidad como propiedad intensiva y conversión exacta de escalas de temperatura (°C, K, °F).
 */

import type { CausalStep, ChemValidationResult } from '../core/types';

export interface DimensionalFactor {
  id: string;
  numValue: number;
  numUnit: string;
  denValue: number;
  denUnit: string;
  label: string;
}

export interface DimensionalChallenge {
  id: string;
  title: string;
  prompt: string;
  startValue: number;
  startUnit: string;
  targetUnit: string;
  availableFactors: DimensionalFactor[];
  expectedFactorIds: string[];
  expectedValue: number;
  lawId: string;
  steps: CausalStep[];
}

/**
 * Convierte temperaturas entre Celsius (`C`), Kelvin (`K`) y Fahrenheit (`F`).
 */
export function convertTemperature(
  value: number,
  from: 'C' | 'K' | 'F',
  to: 'C' | 'K' | 'F'
): number {
  let celsius: number;
  if (from === 'C') celsius = value;
  else if (from === 'K') celsius = value - 273.15;
  else celsius = ((value - 32) * 5) / 9;

  if (to === 'C') return Number(celsius.toFixed(4));
  if (to === 'K') return Number((celsius + 273.15).toFixed(4));
  return Number(((celsius * 9) / 5 + 32).toFixed(4));
}

/**
 * Calcula la variable faltante en `ρ = m / V` (en g, mL y g/mL).
 */
export function computeDensity(params: {
  massG?: number;
  volumeMl?: number;
  densityGMl?: number;
}): { massG: number; volumeMl: number; densityGMl: number } {
  const { massG, volumeMl, densityGMl } = params;
  if (massG !== undefined && volumeMl !== undefined && volumeMl > 0) {
    return {
      massG,
      volumeMl,
      densityGMl: Number((massG / volumeMl).toFixed(4)),
    };
  }
  if (densityGMl !== undefined && volumeMl !== undefined) {
    return {
      massG: Number((densityGMl * volumeMl).toFixed(4)),
      volumeMl,
      densityGMl,
    };
  }
  if (massG !== undefined && densityGMl !== undefined && densityGMl > 0) {
    return {
      massG,
      volumeMl: Number((massG / densityGMl).toFixed(4)),
      densityGMl,
    };
  }
  return { massG: 0, volumeMl: 0, densityGMl: 0 };
}

/**
 * Genera retos deterministas de cadenas de conversión con factores trampa invertidos.
 */
export function generateDimensionalChallenge(seed: number): DimensionalChallenge {
  const idx = Math.abs(Math.trunc(seed)) % 3;

  if (idx === 0) {
    return {
      id: 'dim-density-kgm3',
      title: 'Conversión Compuesta de Densidad',
      prompt: 'Convierte la densidad del mercurio ρ = 13.6 g/cm³ a kg/m³ eligiendo los factores en la orientación correcta.',
      startValue: 13.6,
      startUnit: 'g/cm³',
      targetUnit: 'kg/m³',
      availableFactors: [
        { id: 'f_kg_g', numValue: 1, numUnit: 'kg', denValue: 1000, denUnit: 'g', label: '1 kg / 1000 g' },
        { id: 'f_g_kg_trap', numValue: 1000, numUnit: 'g', denValue: 1, denUnit: 'kg', label: '1000 g / 1 kg' },
        { id: 'f_cm3_m3', numValue: 1e6, numUnit: 'cm³', denValue: 1, denUnit: 'm³', label: '10⁶ cm³ / 1 m³' },
        { id: 'f_m3_cm3_trap', numValue: 1, numUnit: 'm³', denValue: 1e6, denUnit: 'cm³', label: '1 m³ / 10⁶ cm³' },
      ],
      expectedFactorIds: ['f_kg_g', 'f_cm3_m3'],
      expectedValue: 13600,
      lawId: 'dimensional_cancellation',
      steps: [
        {
          stepNumber: 1,
          action: 'Cancelar gramos (g) en el numerador convirtiendo a kilogramos (kg)',
          because: 'Colocamos 1000 g en el denominador y 1 kg arriba para cancelar la unidad g.',
          lawId: 'dimensional_cancellation',
          expression: '13.6 g/cm³ × (1 kg / 1000 g)',
        },
        {
          stepNumber: 2,
          action: 'Cancelar cm³ del denominador elevando al cubo (1 m = 100 cm → 1 m³ = 10⁶ cm³)',
          because: 'Al estar cm³ abajo en la magnitud original, el factor lleva 10⁶ cm³ arriba y 1 m³ abajo.',
          lawId: 'dimensional_cancellation',
          expression: '× (10⁶ cm³ / 1 m³) = 13 600 kg/m³',
        },
      ],
    };
  }

  if (idx === 1) {
    return {
      id: 'dim-nm-cm',
      title: 'Longitud de Onda: Nanómetros a Centímetros',
      prompt: 'Convierte una longitud de onda λ = 589 nm a centímetros (cm).',
      startValue: 589,
      startUnit: 'nm',
      targetUnit: 'cm',
      availableFactors: [
        { id: 'f_m_nm', numValue: 1e-9, numUnit: 'm', denValue: 1, denUnit: 'nm', label: '10⁻⁹ m / 1 nm' },
        { id: 'f_nm_m_trap', numValue: 1, numUnit: 'nm', denValue: 1e-9, denUnit: 'm', label: '1 nm / 10⁻⁹ m' },
        { id: 'f_cm_m', numValue: 100, numUnit: 'cm', denValue: 1, denUnit: 'm', label: '100 cm / 1 m' },
        { id: 'f_m_cm_trap', numValue: 1, numUnit: 'm', denValue: 100, denUnit: 'cm', label: '1 m / 100 cm' },
      ],
      expectedFactorIds: ['f_m_nm', 'f_cm_m'],
      expectedValue: 5.89e-5,
      lawId: 'dimensional_cancellation',
      steps: [
        {
          stepNumber: 1,
          action: 'Pasar de nanómetros (nm) a unidad base metro (m)',
          because: '1 nm equivale a 10⁻⁹ m; situamos nm en el denominador para cancelarlo.',
          lawId: 'dimensional_cancellation',
          expression: '589 nm × (10⁻⁹ m / 1 nm) = 5.89×10⁻⁷ m',
        },
        {
          stepNumber: 2,
          action: 'Convertir metros (m) a centímetros (cm)',
          because: 'Multiplicamos por 100 cm / 1 m para cancelar metros.',
          lawId: 'dimensional_cancellation',
          expression: '5.89×10⁻⁷ m × (100 cm / 1 m) = 5.89×10⁻⁵ cm',
        },
      ],
    };
  }

  return {
    id: 'dim-kmh-ms',
    title: 'Rapidez Molecular: km/h a m/s',
    prompt: 'Convierte una rapidez promedio de v = 1800 km/h a metros por segundo (m/s).',
    startValue: 1800,
    startUnit: 'km/h',
    targetUnit: 'm/s',
    availableFactors: [
      { id: 'f_m_km', numValue: 1000, numUnit: 'm', denValue: 1, denUnit: 'km', label: '1000 m / 1 km' },
      { id: 'f_km_m_trap', numValue: 1, numUnit: 'km', denValue: 1000, denUnit: 'm', label: '1 km / 1000 m' },
      { id: 'f_h_s', numValue: 1, numUnit: 'h', denValue: 3600, denUnit: 's', label: '1 h / 3600 s' },
      { id: 'f_s_h_trap', numValue: 3600, numUnit: 's', denValue: 1, denUnit: 'h', label: '3600 s / 1 h' },
    ],
    expectedFactorIds: ['f_m_km', 'f_h_s'],
    expectedValue: 500,
    lawId: 'dimensional_cancellation',
    steps: [
      {
        stepNumber: 1,
        action: 'Transformar kilómetros a metros',
        because: 'km está arriba → 1000 m / 1 km cancela km y deja metros en el numerador.',
        lawId: 'dimensional_cancellation',
        expression: '1800 km/h × (1000 m / 1 km)',
      },
      {
        stepNumber: 2,
        action: 'Transformar horas del denominador a segundos',
        because: 'h está en el denominador → colocamos 1 h arriba y 3600 s abajo.',
        lawId: 'dimensional_cancellation',
        expression: '× (1 h / 3600 s) = 500 m/s',
      },
    ],
  };
}

/**
 * Valida la cadena de factores seleccionada (orden independiente de conmutatividad entre factores,
 * detectando si alguno de los factores elegidos es una trampa invertida).
 */
export function validateDimensionalChain(
  challenge: DimensionalChallenge,
  chosenFactorIds: readonly string[]
): ChemValidationResult {
  const hasTrapFactor = chosenFactorIds.some((id) => id.endsWith('_trap'));
  if (hasTrapFactor) {
    return {
      isCorrect: false,
      errorTag: 'inverted_conversion_factor',
      verdictTitle: 'Factor de conversión invertido (no cancela la unidad)',
      summary: 'Al menos uno de los factores elegidos está al revés: en lugar de cancelar la unidad previa, la multiplica al cuadrado.',
      steps: challenge.steps,
      appliedLawIds: ['dimensional_cancellation'],
    };
  }

  const expectedSet = new Set(challenge.expectedFactorIds);
  const chosenSet = new Set(chosenFactorIds);
  const isOk =
    chosenFactorIds.length === challenge.expectedFactorIds.length &&
    expectedSet.size === chosenSet.size &&
    [...expectedSet].every((id) => chosenSet.has(id));

  if (isOk) {
    return {
      isCorrect: true,
      verdictTitle: `¡Cancelación dimensional exacta = ${challenge.expectedValue} ${challenge.targetUnit}!`,
      summary: `Todos los factores unitarios cancelaron correctamente las unidades intermedias hasta ${challenge.targetUnit}.`,
      steps: challenge.steps,
      appliedLawIds: ['dimensional_cancellation'],
    };
  }

  return {
    isCorrect: false,
    errorTag: 'inverted_conversion_factor',
    verdictTitle: 'Cadena de factores incompleta',
    summary: `Debes encadenar exactamente los ${challenge.expectedFactorIds.length} factores orientados para cancelar ${challenge.startUnit} hacia ${challenge.targetUnit}.`,
    steps: challenge.steps,
    appliedLawIds: ['dimensional_cancellation'],
  };
}
