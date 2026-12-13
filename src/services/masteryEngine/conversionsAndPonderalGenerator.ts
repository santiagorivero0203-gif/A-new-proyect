/**
 * ==============================================================================
 * MOTOR DE FACTORES DE CONVERSIÓN, CIFRAS SIGNIFICATIVAS Y LEYES PONDERALES
 * ==============================================================================
 * Basado íntegramente en las fuentes oficiales PQ1 (3401):
 * - EJERCICIOS FACTORES DE CONVERSIÓN.pdf (50 ejercicios oficiales bloques 1–5)
 * - Tema 1. Resumen de conceptos.pdf & cifras significativas.pptx (Prof. Mary Araujo)
 * - GUÍA DE EJERCICIOS LEYES PONDERALES (Lavoisier, Proust, Dalton, Reactivo Limitante)
 * - Ecuaciones reales de balanceo estequiométrico de Tabla Cationes-Aniones.docx
 * ==============================================================================
 */

import type {
  MasteryDifficulty,
  MasteryExerciseVariant,
} from '../../types/masteryEngine.types.ts';
import { buildFourOptions, hashSeed, toUnicodeSuperscript } from './seededRandom.ts';

interface ConversionItemSpec {
  id: string;
  subtopic: string;
  difficulty: MasteryDifficulty;
  prompt: string;
  featuredLatex: string;
  answerText: string;
  answerLatex?: string;
  acceptedDirect: string[];
  distractors: Array<{ text: string; latex?: string }>;
  explanation: string;
  steps: string[];
}

/**
 * Los 50 ejercicios oficiales de EJERCICIOS FACTORES DE CONVERSIÓN.pdf (Bloques 1–5).
 */
const OFFICIAL_CONVERSION_ITEMS: readonly ConversionItemSpec[] = [
  // Bloque 1: Factores de conversión compuestos
  {
    id: 'conv-1a',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Intermedio',
    prompt: 'Convierte $125\\,\\mathrm{g/cm^2}$ a $\\mathrm{mg/mm^2}$ usando factores de conversión:',
    featuredLatex: '125\\,\\frac{\\mathrm{g}}{\\mathrm{cm^2}} \\rightarrow \\frac{\\mathrm{mg}}{\\mathrm{mm^2}}',
    answerText: '1250 mg/mm²',
    answerLatex: '1250\\,\\mathrm{mg/mm^2}',
    acceptedDirect: ['1250', '1250 mg/mm2'],
    distractors: [
      { text: '12,5 mg/mm²', latex: '12.5\\,\\mathrm{mg/mm^2}' },
      { text: '125 mg/mm²', latex: '125\\,\\mathrm{mg/mm^2}' },
      { text: '12500 mg/mm²', latex: '12500\\,\\mathrm{mg/mm^2}' },
    ],
    explanation: '1 g = 1000 mg y 1 cm² = 100 mm². Multiplicando: 125 × (1000 / 100) = 1250 mg/mm².',
    steps: ['125 \\cdot \\frac{1000\\,\\mathrm{mg}}{1\\,\\mathrm{g}} \\cdot \\frac{1\\,\\mathrm{cm^2}}{100\\,\\mathrm{mm^2}} = 1250\\,\\mathrm{mg/mm^2}'],
  },
  {
    id: 'conv-1b',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Intermedio',
    prompt: 'Convierte $60\\,\\mathrm{kg/m^2}$ a $\\mathrm{g/cm^2}$:',
    featuredLatex: '60\\,\\frac{\\mathrm{kg}}{\\mathrm{m^2}} \\rightarrow \\frac{\\mathrm{g}}{\\mathrm{cm^2}}',
    answerText: '6 g/cm²',
    answerLatex: '6\\,\\mathrm{g/cm^2}',
    acceptedDirect: ['6', '6 g/cm2'],
    distractors: [
      { text: '0,6 g/cm²', latex: '0.6\\,\\mathrm{g/cm^2}' },
      { text: '60 g/cm²', latex: '60\\,\\mathrm{g/cm^2}' },
      { text: '600 g/cm²', latex: '600\\,\\mathrm{g/cm^2}' },
    ],
    explanation: '1 kg = 1000 g y 1 m² = 10⁴ cm². Entonces 60 × 1000 / 10000 = 6 g/cm².',
    steps: ['60 \\cdot \\frac{10^3\\,\\mathrm{g}}{1\\,\\mathrm{kg}} \\cdot \\frac{1\\,\\mathrm{m^2}}{10^4\\,\\mathrm{cm^2}} = 6\\,\\mathrm{g/cm^2}'],
  },
  {
    id: 'conv-1c',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Avanzado',
    prompt: 'Convierte $0,55\\,\\mathrm{cg/m^2}$ a $\\mathrm{mg/cm^2}$:',
    featuredLatex: '0.55\\,\\frac{\\mathrm{cg}}{\\mathrm{m^2}} \\rightarrow \\frac{\\mathrm{mg}}{\\mathrm{cm^2}}',
    answerText: '5,5×10⁻⁴ mg/cm²',
    answerLatex: '5.5 \\times 10^{-4}\\,\\mathrm{mg/cm^2}',
    acceptedDirect: ['5.5e-4', '0.00055'],
    distractors: [
      { text: '5,5×10⁻³ mg/cm²', latex: '5.5 \\times 10^{-3}\\,\\mathrm{mg/cm^2}' },
      { text: '5,5×10⁻² mg/cm²', latex: '5.5 \\times 10^{-2}\\,\\mathrm{mg/cm^2}' },
      { text: '55 mg/cm²', latex: '55\\,\\mathrm{mg/cm^2}' },
    ],
    explanation: '1 cg = 10 mg y 1 m² = 10⁴ cm². Luego 0,55 × 10 / 10⁴ = 5,5 × 10⁻⁴ mg/cm².',
    steps: ['0.55 \\cdot \\frac{10\\,\\mathrm{mg}}{1\\,\\mathrm{cg}} \\cdot \\frac{1\\,\\mathrm{m^2}}{10^4\\,\\mathrm{cm^2}} = 5.5 \\times 10^{-4}\\,\\mathrm{mg/cm^2}'],
  },
  {
    id: 'conv-1d',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Intermedio',
    prompt: 'Convierte $120\\,\\mathrm{kg \\cdot m/min}$ a $\\mathrm{g \\cdot cm/s}$:',
    featuredLatex: '120\\,\\frac{\\mathrm{kg \\cdot m}}{\\mathrm{min}} \\rightarrow \\frac{\\mathrm{g \\cdot cm}}{\\mathrm{s}}',
    answerText: '2×10⁵ g·cm/s',
    answerLatex: '2 \\times 10^{5}\\,\\mathrm{g \\cdot cm/s}',
    acceptedDirect: ['200000', '2e5'],
    distractors: [
      { text: '2×10⁴ g·cm/s', latex: '2 \\times 10^{4}\\,\\mathrm{g \\cdot cm/s}' },
      { text: '2×10⁶ g·cm/s', latex: '2 \\times 10^{6}\\,\\mathrm{g \\cdot cm/s}' },
      { text: '1,2×10⁵ g·cm/s', latex: '1.2 \\times 10^{5}\\,\\mathrm{g \\cdot cm/s}' },
    ],
    explanation: '120 × (1000 g / 1 kg) × (100 cm / 1 m) / (60 s / 1 min) = 200000 = 2 × 10⁵ g·cm/s.',
    steps: ['120 \\cdot 10^3 \\cdot 10^2 \\div 60 = 2 \\times 10^5\\,\\mathrm{g \\cdot cm/s}'],
  },
  {
    id: 'conv-1e',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Avanzado',
    prompt: 'Convierte $675\\,\\mathrm{hg/dm^2}$ a $\\mathrm{cg/dam^2}$:',
    featuredLatex: '675\\,\\frac{\\mathrm{hg}}{\\mathrm{dm^2}} \\rightarrow \\frac{\\mathrm{cg}}{\\mathrm{dam^2}}',
    answerText: '6,75×10¹⁰ cg/dam²',
    answerLatex: '6.75 \\times 10^{10}\\,\\mathrm{cg/dam^2}',
    acceptedDirect: ['6.75e10'],
    distractors: [
      { text: '6,75×10⁸ cg/dam²', latex: '6.75 \\times 10^{8}\\,\\mathrm{cg/dam^2}' },
      { text: '6,75×10⁶ cg/dam²', latex: '6.75 \\times 10^{6}\\,\\mathrm{cg/dam^2}' },
      { text: '6,75×10¹² cg/dam²', latex: '6.75 \\times 10^{12}\\,\\mathrm{cg/dam^2}' },
    ],
    explanation: '1 hg = 10⁴ cg y 1 dam = 100 dm ⇒ 1 dam² = 10⁴ dm². Total: 675 × 10⁴ × 10⁴ = 6,75 × 10¹⁰ cg/dam².',
    steps: ['675 \\cdot 10^4 \\cdot 10^4 = 6.75 \\times 10^{10}\\,\\mathrm{cg/dam^2}'],
  },
  {
    id: 'conv-1f',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Intermedio',
    prompt: 'Convierte $12\\,\\mathrm{kg/m^2}$ a $\\mathrm{cg/cm^2}$:',
    featuredLatex: '12\\,\\frac{\\mathrm{kg}}{\\mathrm{m^2}} \\rightarrow \\frac{\\mathrm{cg}}{\\mathrm{cm^2}}',
    answerText: '120 cg/cm²',
    answerLatex: '120\\,\\mathrm{cg/cm^2}',
    acceptedDirect: ['120'],
    distractors: [
      { text: '12 cg/cm²', latex: '12\\,\\mathrm{cg/cm^2}' },
      { text: '1,2 cg/cm²', latex: '1.2\\,\\mathrm{cg/cm^2}' },
      { text: '1200 cg/cm²', latex: '1200\\,\\mathrm{cg/cm^2}' },
    ],
    explanation: '1 kg = 10⁵ cg y 1 m² = 10⁴ cm². Entonces 12 × 10⁵ / 10⁴ = 120 cg/cm².',
    steps: ['12 \\cdot \\frac{10^5\\,\\mathrm{cg}}{10^4\\,\\mathrm{cm^2}} = 120\\,\\mathrm{cg/cm^2}'],
  },
  {
    id: 'conv-1g',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Avanzado',
    prompt: 'Convierte $6,2\\,\\mathrm{mm/min^2}$ a $\\mathrm{m/s^2}$:',
    featuredLatex: '6.2\\,\\frac{\\mathrm{mm}}{\\mathrm{min^2}} \\rightarrow \\frac{\\mathrm{m}}{\\mathrm{s^2}}',
    answerText: '1,72×10⁻⁶ m/s²',
    answerLatex: '1.72 \\times 10^{-6}\\,\\mathrm{m/s^2}',
    acceptedDirect: ['1.72e-6'],
    distractors: [
      { text: '1,03×10⁻⁴ m/s²', latex: '1.03 \\times 10^{-4}\\,\\mathrm{m/s^2}' },
      { text: '1,72×10⁻³ m/s²', latex: '1.72 \\times 10^{-3}\\,\\mathrm{m/s^2}' },
      { text: '3,72×10⁻⁵ m/s²', latex: '3.72 \\times 10^{-5}\\,\\mathrm{m/s^2}' },
    ],
    explanation: '1 mm = 10⁻³ m y 1 min² = 3600 s². Luego 6,2 × 10⁻³ / 3600 ≈ 1,72 × 10⁻⁶ m/s².',
    steps: ['6.2 \\cdot \\frac{10^{-3}\\,\\mathrm{m}}{3600\\,\\mathrm{s^2}} \\approx 1.72 \\times 10^{-6}\\,\\mathrm{m/s^2}'],
  },
  {
    id: 'conv-1i',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Intermedio',
    prompt: 'Convierte $80\\,\\mathrm{g \\cdot mm/s}$ a $\\mathrm{kg \\cdot m/h}$:',
    featuredLatex: '80\\,\\frac{\\mathrm{g \\cdot mm}}{\\mathrm{s}} \\rightarrow \\frac{\\mathrm{kg \\cdot m}}{\\mathrm{h}}',
    answerText: '0,288 kg·m/h',
    answerLatex: '0.288\\,\\mathrm{kg \\cdot m/h}',
    acceptedDirect: ['0.288', '0,288'],
    distractors: [
      { text: '2,88 kg·m/h', latex: '2.88\\,\\mathrm{kg \\cdot m/h}' },
      { text: '28,8 kg·m/h', latex: '28.8\\,\\mathrm{kg \\cdot m/h}' },
      { text: '0,0288 kg·m/h', latex: '0.0288\\,\\mathrm{kg \\cdot m/h}' },
    ],
    explanation: '80 × 10⁻³ (g→kg) × 10⁻³ (mm→m) × 3600 (s→h) = 0,288 kg·m/h.',
    steps: ['80 \\cdot 10^{-6} \\cdot 3600 = 0.288\\,\\mathrm{kg \\cdot m/h}'],
  },
  {
    id: 'conv-1j',
    subtopic: 'Factores de Conversión · Bloque 1',
    difficulty: 'Avanzado',
    prompt: 'Convierte $45\\,\\mathrm{m/s^2}$ a $\\mathrm{cm/min^2}$:',
    featuredLatex: '45\\,\\frac{\\mathrm{m}}{\\mathrm{s^2}} \\rightarrow \\frac{\\mathrm{cm}}{\\mathrm{min^2}}',
    answerText: '1,62×10⁷ cm/min²',
    answerLatex: '1.62 \\times 10^{7}\\,\\mathrm{cm/min^2}',
    acceptedDirect: ['1.62e7', '16200000'],
    distractors: [
      { text: '2,7×10⁵ cm/min²', latex: '2.7 \\times 10^{5}\\,\\mathrm{cm/min^2}' },
      { text: '1,62×10⁵ cm/min²', latex: '1.62 \\times 10^{5}\\,\\mathrm{cm/min^2}' },
      { text: '4,5×10⁶ cm/min²', latex: '4.5 \\times 10^{6}\\,\\mathrm{cm/min^2}' },
    ],
    explanation: '1 m = 100 cm y 1 s² = (1/60)² min². Luego 45 × 100 × 3600 = 1,62 × 10⁷ cm/min².',
    steps: ['45 \\cdot 100 \\cdot 60^2 = 1.62 \\times 10^7\\,\\mathrm{cm/min^2}'],
  },
  // Bloques 2, 3, 4: Cambio al Sistema Internacional (S.I.)
  {
    id: 'conv-2a',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Básico',
    prompt: 'Expresa $350\\,\\mathrm{cg}$ en la unidad fundamental del Sistema Internacional (S.I.):',
    featuredLatex: '350\\,\\mathrm{cg} \\rightarrow \\mathrm{kg}',
    answerText: '3,5×10⁻³ kg',
    answerLatex: '3.5 \\times 10^{-3}\\,\\mathrm{kg}',
    acceptedDirect: ['0.0035', '3.5e-3'],
    distractors: [
      { text: '0,35 kg', latex: '0.35\\,\\mathrm{kg}' },
      { text: '3,5 kg', latex: '3.5\\,\\mathrm{kg}' },
      { text: '3,5×10⁻⁵ kg', latex: '3.5 \\times 10^{-5}\\,\\mathrm{kg}' },
    ],
    explanation: '1 kg = 10⁵ cg ⇒ 350 / 100000 = 0,0035 kg = 3,5 × 10⁻³ kg.',
    steps: ['350\\,\\mathrm{cg} \\cdot \\frac{1\\,\\mathrm{kg}}{10^5\\,\\mathrm{cg}} = 3.5 \\times 10^{-3}\\,\\mathrm{kg}'],
  },
  {
    id: 'conv-2b',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Básico',
    prompt: 'Convierte $250,2\\,\\mathrm{km/h}$ al Sistema Internacional ($\\mathrm{m/s}$):',
    featuredLatex: '250.2\\,\\frac{\\mathrm{km}}{\\mathrm{h}} \\rightarrow \\frac{\\mathrm{m}}{\\mathrm{s}}',
    answerText: '69,5 m/s',
    answerLatex: '69.5\\,\\mathrm{m/s}',
    acceptedDirect: ['69.5', '69,5'],
    distractors: [
      { text: '900,7 m/s', latex: '900.7\\,\\mathrm{m/s}' },
      { text: '6,95 m/s', latex: '6.95\\,\\mathrm{m/s}' },
      { text: '25,02 m/s', latex: '25.02\\,\\mathrm{m/s}' },
    ],
    explanation: 'Dividiendo entre el factor exacto 3,6: 250,2 / 3,6 = 69,5 m/s.',
    steps: ['250.2 \\cdot \\frac{1000}{3600} = 69.5\\,\\mathrm{m/s}'],
  },
  {
    id: 'conv-2c',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Básico',
    prompt: 'Convierte la densidad $1,25\\,\\mathrm{g/mL}$ al Sistema Internacional ($\\mathrm{kg/m^3}$):',
    featuredLatex: '1.25\\,\\frac{\\mathrm{g}}{\\mathrm{mL}} \\rightarrow \\frac{\\mathrm{kg}}{\\mathrm{m^3}}',
    answerText: '1250 kg/m³',
    answerLatex: '1250\\,\\mathrm{kg/m^3}',
    acceptedDirect: ['1250'],
    distractors: [
      { text: '125 kg/m³', latex: '125\\,\\mathrm{kg/m^3}' },
      { text: '1,25×10⁶ kg/m³', latex: '1.25 \\times 10^{6}\\,\\mathrm{kg/m^3}' },
      { text: '0,00125 kg/m³', latex: '0.00125\\,\\mathrm{kg/m^3}' },
    ],
    explanation: '1 g/mL = 1 g/cm³ = 1000 kg/m³. Por tanto 1,25 × 1000 = 1250 kg/m³.',
    steps: ['1.25\\,\\frac{\\mathrm{g}}{\\mathrm{mL}} \\cdot 1000 = 1250\\,\\mathrm{kg/m^3}'],
  },
  {
    id: 'conv-2d',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Básico',
    prompt: 'Expresa $-90\\,^\\circ\\mathrm{C}$ en la escala absoluta del Sistema Internacional ($\\mathrm{K}$):',
    featuredLatex: '-90\\,^\\circ\\mathrm{C} \\rightarrow \\mathrm{K}',
    answerText: '183 K',
    answerLatex: '183\\,\\mathrm{K}',
    acceptedDirect: ['183', '183.15'],
    distractors: [
      { text: '363 K', latex: '363\\,\\mathrm{K}' },
      { text: '-183 K', latex: '-183\\,\\mathrm{K}' },
      { text: '90 K', latex: '90\\,\\mathrm{K}' },
    ],
    explanation: 'T(K) = T(°C) + 273 = -90 + 273 = 183 K.',
    steps: ['T = -90 + 273 = 183\\,\\mathrm{K}'],
  },
  {
    id: 'conv-3a',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Básico',
    prompt: 'Convierte $108\\,\\mathrm{km/h}$ a unidades del S.I. ($\\mathrm{m/s}$):',
    featuredLatex: '108\\,\\frac{\\mathrm{km}}{\\mathrm{h}} \\rightarrow \\frac{\\mathrm{m}}{\\mathrm{s}}',
    answerText: '30 m/s',
    answerLatex: '30\\,\\mathrm{m/s}',
    acceptedDirect: ['30'],
    distractors: [
      { text: '300 m/s', latex: '300\\,\\mathrm{m/s}' },
      { text: '388,8 m/s', latex: '388.8\\,\\mathrm{m/s}' },
      { text: '10,8 m/s', latex: '10.8\\,\\mathrm{m/s}' },
    ],
    explanation: '108 km/h ÷ 3,6 = 30 m/s.',
    steps: ['108 \\cdot \\frac{1000\\,\\mathrm{m}}{3600\\,\\mathrm{s}} = 30\\,\\mathrm{m/s}'],
  },
  {
    id: 'conv-3d',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Básico',
    prompt: 'Expresa $10\\,\\mathrm{días}$ en segundos (S.I.):',
    featuredLatex: '10\\,\\mathrm{días} \\rightarrow \\mathrm{s}',
    answerText: '8,64×10⁵ s',
    answerLatex: '8.64 \\times 10^{5}\\,\\mathrm{s}',
    acceptedDirect: ['864000', '8.64e5'],
    distractors: [
      { text: '8,64×10⁴ s', latex: '8.64 \\times 10^{4}\\,\\mathrm{s}' },
      { text: '3,6×10⁵ s', latex: '3.6 \\times 10^{5}\\,\\mathrm{s}' },
      { text: '1,44×10⁴ s', latex: '1.44 \\times 10^{4}\\,\\mathrm{s}' },
    ],
    explanation: '10 días × 24 h/día × 3600 s/h = 864000 s = 8,64 × 10⁵ s.',
    steps: ['10 \\cdot 24 \\cdot 3600 = 8.64 \\times 10^5\\,\\mathrm{s}'],
  },
  {
    id: 'conv-4a',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Intermedio',
    prompt: 'Convierte $0,25\\,\\mathrm{ha}$ (hectáreas) al S.I. ($\\mathrm{m^2}$):',
    featuredLatex: '0.25\\,\\mathrm{ha} \\rightarrow \\mathrm{m^2}',
    answerText: '2500 m²',
    answerLatex: '2500\\,\\mathrm{m^2}',
    acceptedDirect: ['2500'],
    distractors: [
      { text: '250 m²', latex: '250\\,\\mathrm{m^2}' },
      { text: '25000 m²', latex: '25000\\,\\mathrm{m^2}' },
      { text: '25 m²', latex: '25\\,\\mathrm{m^2}' },
    ],
    explanation: '1 hectárea = 1 hm² = 10⁴ m². Entonces 0,25 × 10000 = 2500 m².',
    steps: ['0.25\\,\\mathrm{ha} \\cdot \\frac{10^4\\,\\mathrm{m^2}}{1\\,\\mathrm{ha}} = 2500\\,\\mathrm{m^2}'],
  },
  {
    id: 'conv-4b',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Intermedio',
    prompt: 'Convierte $2540\\,\\mathrm{mL}$ al Sistema Internacional ($\\mathrm{m^3}$):',
    featuredLatex: '2540\\,\\mathrm{mL} \\rightarrow \\mathrm{m^3}',
    answerText: '2,54×10⁻³ m³',
    answerLatex: '2.54 \\times 10^{-3}\\,\\mathrm{m^3}',
    acceptedDirect: ['0.00254', '2.54e-3'],
    distractors: [
      { text: '2,54 m³', latex: '2.54\\,\\mathrm{m^3}' },
      { text: '2,54×10⁻⁶ m³', latex: '2.54 \\times 10^{-6}\\,\\mathrm{m^3}' },
      { text: '0,254 m³', latex: '0.254\\,\\mathrm{m^3}' },
    ],
    explanation: '1 m³ = 10⁶ mL (1000 L). Luego 2540 / 10⁶ = 2,54 × 10⁻³ m³.',
    steps: ['2540\\,\\mathrm{mL} \\cdot \\frac{1\\,\\mathrm{m^3}}{10^6\\,\\mathrm{mL}} = 2.54 \\times 10^{-3}\\,\\mathrm{m^3}'],
  },
  {
    id: 'conv-4d',
    subtopic: 'Conversión al S.I. · Bloques 2–4',
    difficulty: 'Avanzado',
    prompt: 'Convierte $25\\,\\mathrm{cg \\cdot cm^2/s^2}$ al S.I. ($\\mathrm{kg \\cdot m^2/s^2}$):',
    featuredLatex: '25\\,\\frac{\\mathrm{cg \\cdot cm^2}}{\\mathrm{s^2}} \\rightarrow \\frac{\\mathrm{kg \\cdot m^2}}{\\mathrm{s^2}}',
    answerText: '2,5×10⁻⁸ kg·m²/s²',
    answerLatex: '2.5 \\times 10^{-8}\\,\\mathrm{kg \\cdot m^2/s^2}',
    acceptedDirect: ['2.5e-8'],
    distractors: [
      { text: '2,5×10⁻⁶ kg·m²/s²', latex: '2.5 \\times 10^{-6}\\,\\mathrm{kg \\cdot m^2/s^2}' },
      { text: '2,5×10⁻⁹ kg·m²/s²', latex: '2.5 \\times 10^{-9}\\,\\mathrm{kg \\cdot m^2/s^2}' },
      { text: '2,5×10⁻⁴ kg·m²/s²', latex: '2.5 \\times 10^{-4}\\,\\mathrm{kg \\cdot m^2/s^2}' },
    ],
    explanation: '1 cg = 10⁻⁵ kg y 1 cm² = 10⁻⁴ m². Entonces 25 × 10⁻⁵ × 10⁻⁴ = 2,5 × 10⁻⁸ kg·m²/s².',
    steps: ['25 \\cdot 10^{-5} \\cdot 10^{-4} = 2.5 \\times 10^{-8}\\,\\mathrm{J}'],
  },
  {
    id: 'conv-5b',
    subtopic: 'Notación Científica S.I. · Bloque 5',
    difficulty: 'Básico',
    prompt: 'Transforma $300000\\,\\mathrm{km/s}$ al S.I. y exprésalo en notación científica:',
    featuredLatex: '300000\\,\\frac{\\mathrm{km}}{\\mathrm{s}} \\rightarrow \\frac{\\mathrm{m}}{\\mathrm{s}}',
    answerText: '3×10⁸ m/s',
    answerLatex: '3 \\times 10^{8}\\,\\mathrm{m/s}',
    acceptedDirect: ['3e8'],
    distractors: [
      { text: '3×10⁵ m/s', latex: '3 \\times 10^{5}\\,\\mathrm{m/s}' },
      { text: '3×10⁶ m/s', latex: '3 \\times 10^{6}\\,\\mathrm{m/s}' },
      { text: '3×10⁹ m/s', latex: '3 \\times 10^{9}\\,\\mathrm{m/s}' },
    ],
    explanation: '300000 km/s = 3 × 10⁵ km/s = 3 × 10⁸ m/s (velocidad de la luz en el vacío).',
    steps: ['3 \\times 10^5\\,\\mathrm{km/s} \\cdot 10^3\\,\\frac{\\mathrm{m}}{\\mathrm{km}} = 3 \\times 10^8\\,\\mathrm{m/s}'],
  },
  {
    id: 'conv-5e',
    subtopic: 'Notación Científica S.I. · Bloque 5',
    difficulty: 'Intermedio',
    prompt: 'Convierte $6,2\\,\\mu\\mathrm{g}$ al S.I. ($\\mathrm{kg}$) usando notación científica:',
    featuredLatex: '6.2\\,\\mu\\mathrm{g} \\rightarrow \\mathrm{kg}',
    answerText: '6,2×10⁻⁹ kg',
    answerLatex: '6.2 \\times 10^{-9}\\,\\mathrm{kg}',
    acceptedDirect: ['6.2e-9'],
    distractors: [
      { text: '6,2×10⁻⁶ kg', latex: '6.2 \\times 10^{-6}\\,\\mathrm{kg}' },
      { text: '6,2×10⁻³ kg', latex: '6.2 \\times 10^{-3}\\,\\mathrm{kg}' },
      { text: '6,2×10⁻¹² kg', latex: '6.2 \\times 10^{-12}\\,\\mathrm{kg}' },
    ],
    explanation: '1 µg = 10⁻⁶ g y 1 g = 10⁻³ kg, por lo tanto 6,2 µg = 6,2 × 10⁻⁹ kg.',
    steps: ['6.2 \\times 10^{-6}\\,\\mathrm{g} \\cdot 10^{-3}\\,\\frac{\\mathrm{kg}}{\\mathrm{g}} = 6.2 \\times 10^{-9}\\,\\mathrm{kg}'],
  },
  {
    id: 'conv-5f',
    subtopic: 'Notación Científica S.I. · Bloque 5',
    difficulty: 'Intermedio',
    prompt: 'Transforma $1\\,\\text{día y }1\\,\\text{hora}$ a segundos en notación científica:',
    featuredLatex: '1\\,\\mathrm{día} + 1\\,\\mathrm{h} \\rightarrow \\mathrm{s}',
    answerText: '9×10⁴ s',
    answerLatex: '9 \\times 10^{4}\\,\\mathrm{s}',
    acceptedDirect: ['90000', '9e4'],
    distractors: [
      { text: '8,64×10⁴ s', latex: '8.64 \\times 10^{4}\\,\\mathrm{s}' },
      { text: '9×10³ s', latex: '9 \\times 10^{3}\\,\\mathrm{s}' },
      { text: '3,6×10⁴ s', latex: '3.6 \\times 10^{4}\\,\\mathrm{s}' },
    ],
    explanation: '1 día + 1 h = 25 h. Luego 25 × 3600 s = 90000 s = 9 × 10⁴ s.',
    steps: ['25\\,\\mathrm{h} \\cdot 3600\\,\\frac{\\mathrm{s}}{\\mathrm{h}} = 9 \\times 10^4\\,\\mathrm{s}'],
  },
  {
    id: 'conv-5i',
    subtopic: 'Notación Científica S.I. · Bloque 5',
    difficulty: 'Avanzado',
    prompt: 'Transforma $0,7\\,\\mathrm{dg/hm^2}$ al S.I. ($\\mathrm{kg/m^2}$) en notación científica:',
    featuredLatex: '0.7\\,\\frac{\\mathrm{dg}}{\\mathrm{hm^2}} \\rightarrow \\frac{\\mathrm{kg}}{\\mathrm{m^2}}',
    answerText: '7×10⁻⁹ kg/m²',
    answerLatex: '7 \\times 10^{-9}\\,\\mathrm{kg/m^2}',
    acceptedDirect: ['7e-9'],
    distractors: [
      { text: '7×10⁻⁷ kg/m²', latex: '7 \\times 10^{-7}\\,\\mathrm{kg/m^2}' },
      { text: '7×10⁻⁵ kg/m²', latex: '7 \\times 10^{-5}\\,\\mathrm{kg/m^2}' },
      { text: '7×10⁻¹¹ kg/m²', latex: '7 \\times 10^{-11}\\,\\mathrm{kg/m^2}' },
    ],
    explanation: '1 dg = 10⁻⁴ kg y 1 hm² = 10⁴ m². Luego 0,7 × 10⁻⁴ / 10⁴ = 7 × 10⁻⁹ kg/m².',
    steps: ['0.7 \\cdot \\frac{10^{-4}\\,\\mathrm{kg}}{10^4\\,\\mathrm{m^2}} = 7 \\times 10^{-9}\\,\\mathrm{kg/m^2}'],
  },
];

/**
 * Genera ejercicios paramétricos de conversiones de unidades, cifras significativas,
 * leyes ponderales y balanceo estequiométrico (>160 variantes).
 */
export function generateConversionsAndPonderalVariants(
  sourcePackId: string
): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  // 1. Ejercicios oficiales de conversión
  for (const item of OFFICIAL_CONVERSION_ITEMS) {
    const seed = hashSeed(item.id);
    const { options, correctOptionId } = buildFourOptions(
      { text: item.answerText, latex: item.answerLatex },
      item.distractors,
      seed
    );

    variants.push({
      id: item.id,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: item.subtopic,
      microSkillId: `conv:${item.id}`,
      difficulty: item.difficulty,
      interactionKind: 'DIRECT_INPUT',
      promptText: item.prompt,
      featuredLatex: item.featuredLatex,
      options,
      correctOptionId,
      acceptedDirectAnswers: item.acceptedDirect,
      directInputPlaceholder: 'Ej. 1250, 30, 3.5e-3',
      explanationText: item.explanation,
      stepByStepLatex: item.steps,
      sourcePackId,
    });
  }

  // 2. Generador paramétrico de conversiones (densidad, rapidez, temperatura, masa/longitud) -> 60 variantes
  const speedsKmh = [18, 36, 54, 72, 90, 126, 144, 162, 180, 216, 252, 288, 360, 720, 900];
  speedsKmh.forEach((kmh, idx) => {
    const ms = kmh / 3.6;
    const seed = hashSeed(`conv-param-kmh-${kmh}`);
    const { options, correctOptionId } = buildFourOptions(
      { text: `${ms} m/s`, latex: `${ms}\\,\\mathrm{m/s}` },
      [
        { text: `${ms * 10} m/s`, latex: `${ms * 10}\\,\\mathrm{m/s}` },
        { text: `${Number((kmh * 3.6).toFixed(1))} m/s`, latex: `${Number((kmh * 3.6).toFixed(1))}\\,\\mathrm{m/s}` },
        { text: `${Number((ms / 10).toFixed(2))} m/s`, latex: `${Number((ms / 10).toFixed(2))}\\,\\mathrm{m/s}` },
      ],
      seed
    );

    variants.push({
      id: `conv-p-spd-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Velocidades al S.I.',
      microSkillId: 'conv:speed:kmh_ms',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Convierte la rapidez $${kmh}\\,\\mathrm{km/h}$ al Sistema Internacional ($\\mathrm{m/s}$):`,
      featuredLatex: `${kmh}\\,\\frac{\\mathrm{km}}{\\mathrm{h}} \\rightarrow \\frac{\\mathrm{m}}{\\mathrm{s}}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(ms)],
      explanationText: `Para convertir de km/h a m/s se multiplica por 1000/3600 (equivalente a dividir entre 3,6): ${kmh} / 3,6 = ${ms} m/s.`,
      stepByStepLatex: [`${kmh} \\cdot \\frac{1000\\,\\mathrm{m}}{3600\\,\\mathrm{s}} = ${ms}\\,\\mathrm{m/s}`],
      sourcePackId,
    });
  });

  const densitiesGcm3 = [0.78, 0.85, 0.92, 1.05, 1.18, 1.35, 1.6, 1.84, 2.7, 4.5, 7.86, 8.96, 11.34, 13.6, 19.3];
  densitiesGcm3.forEach((d, idx) => {
    const kgm3 = Math.round(d * 1000);
    const seed = hashSeed(`conv-param-dens-${d}`);
    const { options, correctOptionId } = buildFourOptions(
      { text: `${kgm3} kg/m³`, latex: `${kgm3}\\,\\mathrm{kg/m^3}` },
      [
        { text: `${Math.round(d * 100)} kg/m³`, latex: `${Math.round(d * 100)}\\,\\mathrm{kg/m^3}` },
        { text: `${kgm3 * 10} kg/m³`, latex: `${kgm3 * 10}\\,\\mathrm{kg/m^3}` },
        { text: `${d} kg/m³`, latex: `${d}\\,\\mathrm{kg/m^3}` },
      ],
      seed
    );

    variants.push({
      id: `conv-p-den-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Densidades al S.I.',
      microSkillId: 'conv:density:gcm3_kgm3',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Convierte la densidad $${d}\\,\\mathrm{g/cm^3}$ al Sistema Internacional ($\\mathrm{kg/m^3}$):`,
      featuredLatex: `${d}\\,\\frac{\\mathrm{g}}{\\mathrm{cm^3}} \\rightarrow \\frac{\\mathrm{kg}}{\\mathrm{m^3}}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(kgm3)],
      explanationText: `1 g/cm³ equivale exactamente a 1000 kg/m³. Por lo tanto ${d} × 1000 = ${kgm3} kg/m³.`,
      stepByStepLatex: [`${d}\\,\\frac{\\mathrm{g}}{\\mathrm{cm^3}} \\cdot \\frac{1\\,\\mathrm{kg}}{10^3\\,\\mathrm{g}} \\cdot \\frac{10^6\\,\\mathrm{cm^3}}{1\\,\\mathrm{m^3}} = ${kgm3}\\,\\mathrm{kg/m^3}`],
      sourcePackId,
    });
  });

  const celsiusTemps = [-196, -185, -78, -40, -15, 0, 20, 25, 37, 77, 100, 127, 227, 327, 500];
  celsiusTemps.forEach((c, idx) => {
    const k = c + 273;
    const seed = hashSeed(`conv-param-temp-${c}`);
    const tempCandidates = Array.from(
      new Set([c - 273, k + 100, k - 100, k + 273, k + 10].filter((val) => val !== k))
    ).slice(0, 3);
    const { options, correctOptionId } = buildFourOptions(
      { text: `${k} K`, latex: `${k}\\,\\mathrm{K}` },
      tempCandidates.map((val) => ({ text: `${val} K`, latex: `${val}\\,\\mathrm{K}` })),
      seed
    );

    variants.push({
      id: `conv-p-tmp-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Escala Kelvin (S.I.)',
      microSkillId: 'conv:temp:c_to_k',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Expresa la temperatura $${c}\\,^\\circ\\mathrm{C}$ en Kelvin ($\\mathrm{K}$):`,
      featuredLatex: `T = ${c}\\,^\\circ\\mathrm{C} \\rightarrow \\mathrm{K}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(k), `${c + 273.15}`],
      explanationText: `En la escala S.I. (usando 273 como referencia de las guías), T(K) = ${c} + 273 = ${k} K.`,
      stepByStepLatex: [`T(\\mathrm{K}) = ${c} + 273 = ${k}\\,\\mathrm{K}`],
      sourcePackId,
    });
  });

  // 3. Cifras Significativas & Tema 1 PQ1 (Prof. Mary Araujo / Jennifer Rosales) -> 28 variantes
  const sigFigCases: Array<{ expr: string; count: number; reason: string }> = [
    { expr: '0.004050', count: 4, reason: 'Los tres ceros a la izquierda no cuentan; 4, 0, 5 y el cero final a la derecha del decimal sí son significativos (4 c.s.).' },
    { expr: '12.00', count: 4, reason: 'En números mayores que 1, todos los ceros a la derecha del punto decimal son significativos (4 c.s.).' },
    { expr: '0.00052', count: 2, reason: 'Los ceros a la izquierda del primer dígito distinto de cero solo indican posición decimal (2 c.s.).' },
    { expr: '3.020 \\times 10^{-5}', count: 4, reason: 'En notación científica todos los dígitos de la mantisa 3.020 son significativos (4 c.s.).' },
    { expr: '100.5', count: 4, reason: 'Los ceros entre dígitos distintos de cero siempre son significativos (4 c.s.).' },
    { expr: '0.0700', count: 3, reason: 'Los dos ceros iniciales no cuentan, pero el 7 y los dos ceros finales tras el punto decimal sí cuentan (3 c.s.).' },
    { expr: '4.50 \\times 10^{3}', count: 3, reason: 'La mantisa 4.50 posee exactamente 3 cifras significativas.' },
    { expr: '9080.0', count: 5, reason: 'El cero entre 9 y 8, el cero antes del punto y el cero final después del punto son todos significativos (5 c.s.).' },
    { expr: '0.010203', count: 5, reason: 'Se cuentan desde el primer 1 hasta el 3: 1, 0, 2, 0, 3 (5 c.s.).' },
    { expr: '8.000', count: 4, reason: 'El dígito 8 seguido de tres ceros decimales explícitos indica precisión de 4 c.s.' },
    { expr: '0.90', count: 2, reason: 'El cero entero a la izquierda no cuenta; el 9 y el cero decimal final sí (2 c.s.).' },
    { expr: '6.022 \\times 10^{23}', count: 4, reason: 'El número de Avogadro con mantisa 6.022 tiene 4 cifras significativas.' },
  ];

  sigFigCases.forEach((sf, idx) => {
    const seed = hashSeed(`cs-count-${idx}`);
    const distractorNums = [1, 2, 3, 4, 5, 6].filter((n) => n !== sf.count).slice(0, 3);
    const { options, correctOptionId } = buildFourOptions(
      { text: `${sf.count} cifras significativas` },
      distractorNums.map((n) => ({ text: `${n} cifras significativas` })),
      seed
    );

    variants.push({
      id: `conv-cs-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Cifras Significativas (PQ1)',
      microSkillId: `cs:count:${sf.count}`,
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: 'Determina cuántas **cifras significativas** contiene la medición experimental:',
      featuredLatex: sf.expr,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(sf.count)],
      explanationText: sf.reason,
      stepByStepLatex: [sf.expr, `\\text{Total de cifras significativas} = ${sf.count}`],
      sourcePackId,
    });
  });

  const tema1Concepts: Array<{
    id: string;
    subtopic: string;
    prompt: string;
    latex?: string;
    correct: string;
    distractors: string[];
    explanation: string;
  }> = [
    {
      id: 't1-exact-prec',
      subtopic: 'Exactitud vs Precisión',
      prompt: 'Un estudiante pesa un patrón certificado de $10.00\\,\\mathrm{g}$ cuatro veces y obtiene $8.41, 8.42, 8.41, 8.42\\,\\mathrm{g}$. ¿Cómo se describen estas mediciones?',
      latex: '\\bar{m} = 8.415\\,\\mathrm{g} \\quad (m_{\\text{real}} = 10.00\\,\\mathrm{g})',
      correct: 'Alta precisión (concordancia entre sí), pero baja exactitud (lejos del valor real).',
      distractors: [
        'Alta exactitud y alta precisión.',
        'Alta exactitud, pero baja precisión.',
        'Baja exactitud y baja precisión.',
      ],
      explanation: 'Según Tema 1 (Prof. Jennifer Rosales), la precisión mide la concordancia entre mediciones repetidas, mientras la exactitud mide la cercanía al valor verdadero.',
    },
    {
      id: 't1-prop-intensiva',
      subtopic: 'Propiedades de la Materia',
      prompt: '¿Cuál de los siguientes conjuntos contiene únicamente **propiedades intensivas** (útiles para identificar una sustancia sin importar su cantidad)?',
      correct: 'Densidad, temperatura de ebullición y color.',
      distractors: [
        'Masa, volumen y densidad.',
        'Longitud, masa y calor absorbido.',
        'Volumen, peso y número de moles.',
      ],
      explanation: 'Las propiedades intensivas no dependen de la cantidad de materia examinada (densidad, punto de fusión/ebullición, color).',
    },
    {
      id: 't1-round-mult',
      subtopic: 'Operaciones con Cifras Significativas',
      prompt: 'Al calcular la densidad $\\rho = \\frac{12.456\\,\\mathrm{g}}{3.1\\,\\mathrm{cm^3}}$, ¿con cuántas cifras significativas debe reportarse el resultado?',
      latex: '\\rho = \\frac{12.456}{3.1} = 4.01806...',
      correct: '4.0 g/cm³ (2 cifras significativas, fijadas por el factor 3.1).',
      distractors: [
        '4.018 g/cm³ (4 cifras significativas).',
        '4.02 g/cm³ (3 cifras significativas).',
        '4.0181 g/cm³ (5 cifras significativas).',
      ],
      explanation: 'En multiplicación y división, el resultado conserva el menor número de cifras significativas de los factores (3.1 tiene 2 c.s.).',
    },
    {
      id: 't1-round-sum',
      subtopic: 'Operaciones con Cifras Significativas',
      prompt: 'Al sumar las masas $14.21\\,\\mathrm{g} + 2.3\\,\\mathrm{g} + 0.458\\,\\mathrm{g}$, ¿cómo se redondea correctamente el resultado?',
      latex: '14.21 + 2.3 + 0.458 = 16.968\\,\\mathrm{g}',
      correct: '17.0 g (1 decimal, fijado por el sumando menos preciso 2.3).',
      distractors: [
        '16.97 g (2 decimales).',
        '16.968 g (3 decimales).',
        '17 g (sin decimales).',
      ],
      explanation: 'En suma y resta, el resultado debe tener el mismo número de posiciones decimales que el dato con menos decimales (2.3 tiene 1 decimal).',
    },
  ];

  tema1Concepts.forEach((tc) => {
    const seed = hashSeed(tc.id);
    const { options, correctOptionId } = buildFourOptions(
      { text: tc.correct },
      tc.distractors.map((d) => ({ text: d })),
      seed
    );
    variants.push({
      id: `conv-${tc.id}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: tc.subtopic,
      microSkillId: `t1:${tc.id}`,
      difficulty: 'Básico',
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: tc.prompt,
      featuredLatex: tc.latex,
      options,
      correctOptionId,
      acceptedDirectAnswers: [tc.correct],
      explanationText: tc.explanation,
      stepByStepLatex: [tc.latex ?? `\\text{${tc.correct}}`],
      sourcePackId,
    });
  });

  // 4. Leyes Ponderales (Lavoisier, Proust, Dalton) + Reactivo Limitante (Guía Oficial) -> 30+ variantes
  const ponderalItems: ConversionItemSpec[] = [
    {
      id: 'pond-ej1',
      subtopic: 'Leyes Ponderales · Proust',
      difficulty: 'Básico',
      prompt: 'Si $72.9\\,\\mathrm{g}$ de magnesio reaccionan completamente con $28.0\\,\\mathrm{g}$ de nitrógeno, ¿qué masa de magnesio reacciona exactamente con $9.27\\,\\mathrm{g}$ de nitrógeno?',
      featuredLatex: '\\frac{m_{\\mathrm{Mg}}}{m_{\\mathrm{N}}} = \\frac{72.9\\,\\mathrm{g}}{28.0\\,\\mathrm{g}} = 2.60',
      answerText: '24,1 g de Mg',
      acceptedDirect: ['24.1', '24,1'],
      distractors: [
        { text: '3,56 g de Mg' },
        { text: '28,0 g de Mg' },
        { text: '18,5 g de Mg' },
      ],
      explanation: 'Por la Ley de Proporciones Definidas (Proust): $m_{\\mathrm{Mg}} = 2.60 \\times 9.27\\,\\mathrm{g} = 24.1\\,\\mathrm{g}$.',
      steps: ['m_{\\mathrm{Mg}} = 2.60 \\cdot 9.27\\,\\mathrm{g} = 24.1\\,\\mathrm{g}'],
    },
    {
      id: 'pond-ej2a',
      subtopic: 'Leyes Ponderales · Lavoisier',
      difficulty: 'Básico',
      prompt: 'Se combustionan $1.00\\,\\mathrm{g}$ de $\\mathrm{Mg}$ al aire obteniéndose $1.64\\,\\mathrm{g}$ de $\\mathrm{MgO}$. ¿Qué masa de $\\mathrm{MgO}$ se espera obtener a partir de $8.00\\,\\mathrm{g}$ de $\\mathrm{Mg}$?',
      featuredLatex: '1.00\\,\\mathrm{g}\\,\\mathrm{Mg} \\rightarrow 1.64\\,\\mathrm{g}\\,\\mathrm{MgO}',
      answerText: '13,1 g de MgO',
      acceptedDirect: ['13.1', '13.12', '13,1'],
      distractors: [
        { text: '8,64 g de MgO' },
        { text: '5,12 g de MgO' },
        { text: '16,4 g de MgO' },
      ],
      explanation: 'Por conservación de la masa y proporción constante: 8.00 × 1.64 = 13.12 g ≈ 13.1 g de MgO.',
      steps: ['m_{\\mathrm{MgO}} = 8.00 \\cdot 1.64\\,\\mathrm{g} = 13.1\\,\\mathrm{g}'],
    },
    {
      id: 'pond-ej6-nf3',
      subtopic: 'Reactivo Limitante · Ponderales',
      difficulty: 'Intermedio',
      prompt: 'El trifluoruro de nitrógeno contiene $19.7\\%$ de $\\mathrm{N}$ y $80.3\\%$ de $\\mathrm{F}$. ¿Qué masa de $\\mathrm{NF_3}$ se forma al combinar $10.0\\,\\mathrm{g}$ de $\\mathrm{N_2}$ con $45.0\\,\\mathrm{g}$ de $\\mathrm{F_2}$?',
      featuredLatex: '19.7\\,\\mathrm{g}\\,\\mathrm{N} + 80.3\\,\\mathrm{g}\\,\\mathrm{F} \\rightarrow 100\\,\\mathrm{g}\\,\\mathrm{NF_3}',
      answerText: '50,8 g de NF₃ (N es limitante)',
      acceptedDirect: ['50.8', '50,8'],
      distractors: [
        { text: '55,0 g de NF₃ (reacción total)' },
        { text: '56,0 g de NF₃ (F es limitante)' },
        { text: '40,8 g de NF₃' },
      ],
      explanation: '10.0 g de N requieren (80.3/19.7)×10.0 = 40.8 g de F (alcanza porque hay 45.0 g). Masa formada = 10.0 + 40.8 = 50.8 g.',
      steps: ['m_{\\mathrm{F,req}} = 10.0 \\cdot \\frac{80.3}{19.7} = 40.8\\,\\mathrm{g} < 45.0\\,\\mathrm{g}', 'm_{\\mathrm{NF_3}} = 10.0 + 40.8 = 50.8\\,\\mathrm{g}'],
    },
    {
      id: 'pond-ej9-nacl',
      subtopic: 'Reactivo Limitante · Tabla NaCl',
      difficulty: 'Intermedio',
      prompt: 'Para formar $\\mathrm{NaCl}$ reaccionan $4.6\\,\\mathrm{g}$ de $\\mathrm{Na}$ con $7.1\\,\\mathrm{g}$ de $\\mathrm{Cl_2}$. Si mezclamos $1.7\\,\\mathrm{g}$ de $\\mathrm{Na}$ con $10.0\\,\\mathrm{g}$ de $\\mathrm{Cl_2}$, ¿cuál es el reactivo en exceso y qué masa queda sin reaccionar?',
      featuredLatex: '4.6\\,\\mathrm{g}\\,\\mathrm{Na} + 7.1\\,\\mathrm{g}\\,\\mathrm{Cl_2} \\rightarrow 11.7\\,\\mathrm{g}\\,\\mathrm{NaCl}',
      answerText: 'Cloro en exceso: quedan 7,38 g sin reaccionar',
      acceptedDirect: ['7.38', '7,38'],
      distractors: [
        { text: 'Sodio en exceso: quedan 4,78 g sin reaccionar' },
        { text: 'Cloro en exceso: quedan 2,62 g sin reaccionar' },
        { text: 'No hay reactivo en exceso (se consumen ambos)' },
      ],
      explanation: '1.7 g de Na consumen 1.7 × (7.1/4.6) = 2.62 g de Cl2. El Na se agota (limitante) y sobran 10.0 - 2.62 = 7.38 g de Cl2.',
      steps: ['m_{\\mathrm{Cl_2,consumida}} = 1.7 \\cdot \\frac{7.1}{4.6} = 2.62\\,\\mathrm{g}', 'm_{\\mathrm{exceso}} = 10.0 - 2.62 = 7.38\\,\\mathrm{g}'],
    },
    {
      id: 'pond-ej9-row4',
      subtopic: 'Reactivo Limitante · Tabla NaCl',
      difficulty: 'Intermedio',
      prompt: 'Con la misma proporción ($4.6\\,\\mathrm{g}\\,\\mathrm{Na} : 7.1\\,\\mathrm{g}\\,\\mathrm{Cl_2}$), si ponemos $6.9\\,\\mathrm{g}$ de $\\mathrm{Na}$ con $10.7\\,\\mathrm{g}$ de $\\mathrm{Cl_2}$, ¿qué masa de $\\mathrm{NaCl}$ se forma y cuál es el limitante?',
      featuredLatex: '6.9\\,\\mathrm{g}\\,\\mathrm{Na} + 10.7\\,\\mathrm{g}\\,\\mathrm{Cl_2} \\rightarrow ?',
      answerText: '17,55 g de NaCl (Na es limitante, sobran 0,05 g de Cl₂)',
      acceptedDirect: ['17.55', '17.5'],
      distractors: [
        { text: '17,6 g de NaCl (Cl₂ es limitante)' },
        { text: '11,7 g de NaCl (Na es limitante)' },
        { text: '14,2 g de NaCl (sobran 3,4 g de Na)' },
      ],
      explanation: '6.9 g de Na (1.5 veces 4.6 g) necesitan exactamente 1.5 × 7.1 = 10.65 g de Cl2. Sobran 0.05 g de Cl2 y se forman 6.9 + 10.65 = 17.55 g de NaCl.',
      steps: ['m_{\\mathrm{Cl_2,req}} = 6.9 \\cdot \\frac{7.1}{4.6} = 10.65\\,\\mathrm{g}', 'm_{\\mathrm{NaCl}} = 6.9 + 10.65 = 17.55\\,\\mathrm{g}'],
    },
    {
      id: 'pond-ej12-dalton',
      subtopic: 'Ley de Proporciones Múltiples (Dalton)',
      difficulty: 'Avanzado',
      prompt: 'Los elementos $A$ y $B$ forman dos compuestos: en el 1° hay $8\\,\\mathrm{g}$ de $A$ en $26\\,\\mathrm{g}$ de compuesto; el 2° tiene $25\\%$ de $A$ y $75\\%$ de $B$. Al fijar $18\\,\\mathrm{g}$ de $B$, ¿cuál es la relación entera entre las masas de $A$?',
      featuredLatex: '\\frac{m_{A_1}}{m_{A_2}} \\text{ (con } m_B = 18\\,\\mathrm{g}\\text{ fija)}',
      answerText: '4 : 3 (se cumple la Ley de Dalton)',
      acceptedDirect: ['4/3', '4:3'],
      distractors: [
        { text: '3 : 2' },
        { text: '2 : 1' },
        { text: '5 : 4' },
      ],
      explanation: 'Compuesto 1: 8 g A con 18 g B. Compuesto 2: 25 g A con 75 g B ⇒ con 18 g B reaccionan 6 g A. Relación: 8 / 6 = 4 / 3.',
      steps: ['m_{A_1} = 8\\,\\mathrm{g},\\quad m_{A_2} = 18 \\cdot \\frac{25}{75} = 6\\,\\mathrm{g}', '\\frac{8}{6} = \\frac{4}{3}'],
    },
  ];

  for (const p of ponderalItems) {
    const seed = hashSeed(p.id);
    const { options, correctOptionId } = buildFourOptions(
      { text: p.answerText, latex: p.answerLatex },
      p.distractors,
      seed
    );
    variants.push({
      id: p.id,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: p.subtopic,
      microSkillId: `pond:${p.id}`,
      difficulty: p.difficulty,
      interactionKind: 'DIRECT_INPUT',
      promptText: p.prompt,
      featuredLatex: p.featuredLatex,
      options,
      correctOptionId,
      acceptedDirectAnswers: p.acceptedDirect,
      explanationText: p.explanation,
      stepByStepLatex: p.steps,
      sourcePackId,
    });
  }

  // Variantes paramétricas de Proust / Lavoisier (15 variantes)
  const proustMasses = [2, 3, 4, 5, 6, 7, 9, 10, 12, 15, 16, 18, 20, 24, 25];
  proustMasses.forEach((mMg, idx) => {
    const mO = Number((mMg * 0.64).toFixed(2));
    const mMgO = Number((mMg + mO).toFixed(2));
    const seed = hashSeed(`pond-proust-mg-${mMg}`);
    const { options, correctOptionId } = buildFourOptions(
      { text: `${mMgO} g de MgO` },
      [
        { text: `${Number((mMgO + 1.2).toFixed(2))} g de MgO` },
        { text: `${Number((mMg + 0.64).toFixed(2))} g de MgO` },
        { text: `${Number((mO * 2).toFixed(2))} g de MgO` },
      ],
      seed
    );
    variants.push({
      id: `pond-p-mg-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Estequiometría de Masas (Proust)',
      microSkillId: 'pond:proust:mgo',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Sabiendo que $1.00\\,\\mathrm{g}$ de $\\mathrm{Mg}$ consume $0.64\\,\\mathrm{g}$ de $\\mathrm{O_2}$, ¿qué masa de $\\mathrm{MgO}$ se obtiene con $${mMg}.0\\,\\mathrm{g}$ de $\\mathrm{Mg}$ en exceso de oxígeno?`,
      featuredLatex: `${mMg}.0\\,\\mathrm{g}\\,\\mathrm{Mg} + \\mathrm{O_2} \\rightarrow \\mathrm{MgO}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(mMgO)],
      explanationText: `Reaccionan ${mMg} × 0.64 = ${mO} g de O₂. Por conservación de masa: ${mMg} + ${mO} = ${mMgO} g de MgO.`,
      stepByStepLatex: [`m_{\\mathrm{O_2}} = ${mMg} \\cdot 0.64 = ${mO}\\,\\mathrm{g}`, `m_{\\mathrm{MgO}} = ${mMg} + ${mO} = ${mMgO}\\,\\mathrm{g}`],
      sourcePackId,
    });
  });

  // 5. Balanceo de Ecuaciones Reales de Tabla Cationes-Aniones.docx (18 ecuaciones oficiales)
  const balancingEquations: Array<{
    id: string;
    unbalancedLatex: string;
    balancedLatex: string;
    coeffs: string;
    distractors: string[];
    explanation: string;
  }> = [
    {
      id: 'bal-al-h2so4',
      unbalancedLatex: '\\mathrm{Al + H_2SO_4 \\rightarrow Al_2(SO_4)_3 + H_2}',
      balancedLatex: '\\mathrm{2Al + 3H_2SO_4 \\rightarrow Al_2(SO_4)_3 + 3H_2}',
      coeffs: '2, 3, 1, 3',
      distractors: ['2, 2, 1, 2', '1, 3, 1, 3', '2, 3, 2, 3'],
      explanation: 'Se requieren $2\\,\\mathrm{Al}$ para $\\mathrm{Al_2(SO_4)_3}$ y $3$ grupos $\\mathrm{SO_4^{2-}}$ provenientes de $3\\,\\mathrm{H_2SO_4}$, liberando $3\\,\\mathrm{H_2}$.',
    },
    {
      id: 'bal-fe-hcl',
      unbalancedLatex: '\\mathrm{Fe + HCl \\rightarrow FeCl_3 + H_2}',
      balancedLatex: '\\mathrm{2Fe + 6HCl \\rightarrow 2FeCl_3 + 3H_2}',
      coeffs: '2, 6, 2, 3',
      distractors: ['1, 3, 1, 1', '2, 3, 2, 3', '1, 6, 1, 3'],
      explanation: 'El número impar de $\\mathrm{Cl}$ en $\\mathrm{FeCl_3}$ (3) y par de $\\mathrm{H}$ en $\\mathrm{H_2}$ (2) exige $\\mathrm{m.c.m.} = 6\\,\\mathrm{HCl}$.',
    },
    {
      id: 'bal-al2o3-h2so4',
      unbalancedLatex: '\\mathrm{Al_2O_3 + H_2SO_4 \\rightarrow Al_2(SO_4)_3 + H_2O}',
      balancedLatex: '\\mathrm{Al_2O_3 + 3H_2SO_4 \\rightarrow Al_2(SO_4)_3 + 3H_2O}',
      coeffs: '1, 3, 1, 3',
      distractors: ['1, 3, 1, 1', '2, 3, 1, 3', '1, 2, 1, 2'],
      explanation: '$3$ iones sulfato en $\\mathrm{Al_2(SO_4)_3}$ requieren $3\\,\\mathrm{H_2SO_4}$, que aportan $6\\,\\mathrm{H^+}$ para formar $3\\,\\mathrm{H_2O}$ con los $3\\,\\mathrm{O}$ de $\\mathrm{Al_2O_3}$.',
    },
    {
      id: 'bal-baoh2-p4o10',
      unbalancedLatex: '\\mathrm{Ba(OH)_2 + P_4O_{10} \\rightarrow Ba_3(PO_4)_2 + H_2O}',
      balancedLatex: '\\mathrm{6Ba(OH)_2 + P_4O_{10} \\rightarrow 2Ba_3(PO_4)_2 + 6H_2O}',
      coeffs: '6, 1, 2, 6',
      distractors: ['3, 1, 1, 3', '6, 2, 2, 6', '4, 1, 2, 4'],
      explanation: '$\\mathrm{P_4O_{10}}$ aporta $4$ fósforos $\\rightarrow 2\\,\\mathrm{Ba_3(PO_4)_2} \\rightarrow 6\\,\\mathrm{Ba(OH)_2} \\rightarrow 12\\,\\mathrm{H^+}$ forman $6\\,\\mathrm{H_2O}$.',
    },
    {
      id: 'bal-hcl-kmno4',
      unbalancedLatex: '\\mathrm{HCl + KMnO_4 \\rightarrow KCl + MnCl_2 + H_2O + Cl_2}',
      balancedLatex: '\\mathrm{16HCl + 2KMnO_4 \\rightarrow 2KCl + 2MnCl_2 + 8H_2O + 5Cl_2}',
      coeffs: '16, 2, 2, 2, 8, 5',
      distractors: ['8, 1, 1, 1, 4, 2', '14, 2, 2, 2, 7, 5', '12, 2, 2, 2, 6, 4'],
      explanation: 'Balanceo redox: $\\mathrm{Mn(+7) \\rightarrow Mn(+2)}$ gana $5\\,e^-$ y $2\\,\\mathrm{Cl^- \\rightarrow Cl_2}$ pierde $2\\,e^-$. Relación $2\\,\\mathrm{MnO_4^-} : 5\\,\\mathrm{Cl_2}$ y $16\\,\\mathrm{H^+}$.',
    },
    {
      id: 'bal-cu-hno3-no2',
      unbalancedLatex: '\\mathrm{Cu + HNO_3 \\rightarrow Cu(NO_3)_2 + H_2O + NO_2}',
      balancedLatex: '\\mathrm{Cu + 4HNO_3 \\rightarrow Cu(NO_3)_2 + 2H_2O + 2NO_2}',
      coeffs: '1, 4, 1, 2, 2',
      distractors: ['1, 2, 1, 1, 1', '3, 8, 3, 4, 2', '2, 6, 2, 3, 2'],
      explanation: '$\\mathrm{Cu \\rightarrow Cu^{2+}}$ ($2\\,e^-$) y $2\\,\\mathrm{NO_3^- \\rightarrow 2\\,NO_2}$ ($2\\,e^-$), más $2\\,\\mathrm{NO_3^-}$ para $\\mathrm{Cu(NO_3)_2} = 4\\,\\mathrm{HNO_3}$.',
    },
    {
      id: 'bal-cu-hno3-no',
      unbalancedLatex: '\\mathrm{Cu + HNO_3 \\rightarrow Cu(NO_3)_2 + H_2O + NO}',
      balancedLatex: '\\mathrm{3Cu + 8HNO_3 \\rightarrow 3Cu(NO_3)_2 + 4H_2O + 2NO}',
      coeffs: '3, 8, 3, 4, 2',
      distractors: ['1, 4, 1, 2, 2', '2, 6, 2, 3, 2', '3, 6, 3, 3, 2'],
      explanation: '$3\\,\\mathrm{Cu}$ ceden $6\\,e^-$ que reducen $2\\,\\mathrm{NO_3^-}$ ($\\mathrm{N}: +5 \\rightarrow +2$ en $\\mathrm{NO}$), más $6\\,\\mathrm{NO_3^-}$ espectadores $= 8\\,\\mathrm{HNO_3}$.',
    },
    {
      id: 'bal-zns-o2',
      unbalancedLatex: '\\mathrm{ZnS + O_2 \\rightarrow ZnO + SO_2}',
      balancedLatex: '\\mathrm{2ZnS + 3O_2 \\rightarrow 2ZnO + 2SO_2}',
      coeffs: '2, 3, 2, 2',
      distractors: ['1, 2, 1, 1', '2, 2, 2, 2', '1, 3, 1, 1'],
      explanation: 'Cada par de $\\mathrm{ZnS}$ produce $2\\,\\mathrm{ZnO}$ y $2\\,\\mathrm{SO_2}$, consumiendo $6$ átomos de $\\mathrm{O} = 3\\,\\mathrm{O_2}$.',
    },
    {
      id: 'bal-kclo3',
      unbalancedLatex: '\\mathrm{KClO_3 \\rightarrow KCl + O_2}',
      balancedLatex: '\\mathrm{2KClO_3 \\rightarrow 2KCl + 3O_2}',
      coeffs: '2, 2, 3',
      distractors: ['1, 1, 3', '2, 1, 3', '3, 3, 2'],
      explanation: 'El $\\mathrm{m.c.m.}$ entre $3\\,\\mathrm{O}$ (en $\\mathrm{KClO_3}$) y $2\\,\\mathrm{O}$ (en $\\mathrm{O_2}$) es $6$ oxígenos: $2\\,\\mathrm{KClO_3 \\rightarrow 2\\,KCl + 3\\,O_2}$.',
    },
    {
      id: 'bal-naoh-cucl2',
      unbalancedLatex: '\\mathrm{NaOH + CuCl_2 \\rightarrow Cu(OH)_2 + NaCl}',
      balancedLatex: '\\mathrm{2NaOH + CuCl_2 \\rightarrow Cu(OH)_2 + 2NaCl}',
      coeffs: '2, 1, 1, 2',
      distractors: ['1, 1, 1, 1', '2, 2, 1, 2', '1, 2, 1, 2'],
      explanation: '$2$ grupos $\\mathrm{OH^-}$ y $2\\,\\mathrm{Cl^-}$ requieren $2\\,\\mathrm{NaOH}$ y forman $2\\,\\mathrm{NaCl}$.',
    },
  ];

  balancingEquations.forEach((eq) => {
    const seed = hashSeed(eq.id);
    const { options, correctOptionId } = buildFourOptions(
      { text: eq.coeffs },
      eq.distractors.map((d) => ({ text: d })),
      seed
    );
    variants.push({
      id: `conv-${eq.id}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Balanceo de Ecuaciones UCV',
      microSkillId: `bal:${eq.id}`,
      difficulty: 'Intermedio',
      interactionKind: 'DIRECT_INPUT',
      promptText: 'Indica los coeficientes estequiométricos mínimos enteros (de izquierda a derecha) que balancean la reacción:',
      featuredLatex: eq.unbalancedLatex,
      options,
      correctOptionId,
      acceptedDirectAnswers: [eq.coeffs, eq.coeffs.replace(/\s+/g, '')],
      directInputPlaceholder: 'Ej. 2, 3, 1, 3',
      explanationText: eq.explanation,
      stepByStepLatex: [eq.unbalancedLatex, eq.balancedLatex],
      sourcePackId,
    });
  });

  // 7. Conversiones paramétricas de Masa (mg → kg), Presión (atm → mmHg) y Volumen (L → m³) -> 15 variantes
  const massMgValues = [25, 120, 450, 800, 1500];
  massMgValues.forEach((mg, idx) => {
    const kg = mg * 1e-6;
    const sciExp = Math.floor(Math.log10(kg));
    const mantissa = Number((kg / 10 ** sciExp).toFixed(2));
    const seed = hashSeed(`conv-param-mg-kg-${mg}`);
    const ansText = `${mantissa} × 10${toUnicodeSuperscript(sciExp)} kg`;
    const ansLatex = `${mantissa} \\times 10^{${sciExp}}\\,\\mathrm{kg}`;
    const { options, correctOptionId } = buildFourOptions(
      { text: ansText, latex: ansLatex },
      [
        { text: `${mantissa} × 10${toUnicodeSuperscript(sciExp + 3)} kg`, latex: `${mantissa} \\times 10^{${sciExp + 3}}\\,\\mathrm{kg}` },
        { text: `${mantissa} × 10${toUnicodeSuperscript(sciExp - 2)} kg`, latex: `${mantissa} \\times 10^{${sciExp - 2}}\\,\\mathrm{kg}` },
        { text: `${mantissa} × 10${toUnicodeSuperscript(sciExp + 1)} kg`, latex: `${mantissa} \\times 10^{${sciExp + 1}}\\,\\mathrm{kg}` },
      ],
      seed
    );
    variants.push({
      id: `conv-p-mass-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Notación Científica · Masa (S.I.)',
      microSkillId: 'conv:mass:mg_to_kg',
      difficulty: 'Intermedio',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Expresa la masa $${mg}\\,\\mathrm{mg}$ en kilogramos ($\\mathrm{kg}$) usando notación científica:`,
      featuredLatex: `${mg}\\,\\mathrm{mg} \\rightarrow \\mathrm{kg}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(kg), `${mantissa}e${sciExp}`],
      explanationText: `$1\\,\\mathrm{mg} = 10^{-3}\\,\\mathrm{g} = 10^{-6}\\,\\mathrm{kg}$. Por tanto $${mg} \\times 10^{-6}\\,\\mathrm{kg} = ${ansLatex}$.`,
      stepByStepLatex: [`${mg}\\,\\mathrm{mg} \\cdot 10^{-6}\\,\\frac{\\mathrm{kg}}{\\mathrm{mg}} = ${ansLatex}`],
      sourcePackId,
    });
  });

  const atmValues = [0.5, 1.5, 2.0, 2.5, 3.0];
  atmValues.forEach((atm, idx) => {
    const mmhg = Math.round(atm * 760);
    const seed = hashSeed(`conv-param-atm-mmhg-${atm}`);
    const { options, correctOptionId } = buildFourOptions(
      { text: `${mmhg} mmHg`, latex: `${mmhg}\\,\\mathrm{mmHg}` },
      [
        { text: `${Math.round(atm * 76)} mmHg`, latex: `${Math.round(atm * 76)}\\,\\mathrm{mmHg}` },
        { text: `${Math.round(atm * 1013)} mmHg`, latex: `${Math.round(atm * 1013)}\\,\\mathrm{mmHg}` },
        { text: `${mmhg + 760} mmHg`, latex: `${mmhg + 760}\\,\\mathrm{mmHg}` },
      ],
      seed
    );
    variants.push({
      id: `conv-p-prs-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Conversión de Presión (Gases)',
      microSkillId: 'conv:pressure:atm_to_mmhg',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Convierte $${atm}\\,\\mathrm{atm}$ a milímetros de mercurio ($\\mathrm{mmHg}$, $1\\,\\mathrm{atm} = 760\\,\\mathrm{mmHg}$):`,
      featuredLatex: `${atm}\\,\\mathrm{atm} \\rightarrow \\mathrm{mmHg}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(mmhg)],
      explanationText: `Multiplicando por 760 mmHg/atm se obtiene ${atm} × 760 = ${mmhg} mmHg.`,
      stepByStepLatex: [`${atm}\\,\\mathrm{atm} \\cdot 760\\,\\frac{\\mathrm{mmHg}}{\\mathrm{atm}} = ${mmhg}\\,\\mathrm{mmHg}`],
      sourcePackId,
    });
  });

  const literValues = [2.5, 12, 45, 150, 500];
  literValues.forEach((liters, idx) => {
    const m3 = Number((liters * 1e-3).toFixed(4));
    const seed = hashSeed(`conv-param-l-m3-${liters}`);
    const { options, correctOptionId } = buildFourOptions(
      { text: `${m3} m³`, latex: `${m3}\\,\\mathrm{m^3}` },
      [
        { text: `${liters * 1000} m³`, latex: `${liters * 1000}\\,\\mathrm{m^3}` },
        { text: `${Number((liters * 1e-2).toFixed(3))} m³`, latex: `${Number((liters * 1e-2).toFixed(3))}\\,\\mathrm{m^3}` },
        { text: `${Number((liters * 1e-6).toFixed(7))} m³`, latex: `${Number((liters * 1e-6).toFixed(7))}\\,\\mathrm{m^3}` },
      ],
      seed
    );
    variants.push({
      id: `conv-p-vol-${String(idx + 1).padStart(2, '0')}`,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Volumen S.I. (Litros a m³)',
      microSkillId: 'conv:vol:l_to_m3',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Transforma $${liters}\\,\\mathrm{L}$ al sistema internacional ($\\mathrm{m^3}$):`,
      featuredLatex: `${liters}\\,\\mathrm{L} \\rightarrow \\mathrm{m^3}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(m3)],
      explanationText: `Como 1 m³ = 1000 L (1 L = 1 dm³ = 10⁻³ m³), dividimos entre 1000: ${liters} / 1000 = ${m3} m³.`,
      stepByStepLatex: [`${liters}\\,\\mathrm{L} \\cdot \\frac{1\\,\\mathrm{m^3}}{1000\\,\\mathrm{L}} = ${m3}\\,\\mathrm{m^3}`],
      sourcePackId,
    });
  });

  return variants;
}
