/**
 * @file constants.ts
 * @description Constantes físicas universales, factores de conversión exactos y
 * metadatos visuales/pedagógicos del módulo `physics-trainer`.
 */

import type { DifficultyLevel, FlashcardMechanic, PhysicsDomain } from './types.ts';

/** Aceleración gravitatoria estándar en el Sistema Internacional (m/s^2). */
export const G_SI = 9.81;

/** Aceleración gravitatoria estándar en el Sistema Inglés (ft/s^2). */
export const G_IMPERIAL = 32.2;

/** Rapidez estándar del sonido en aire seco a ~20 °C (m/s). */
export const SPEED_OF_SOUND = 343;

/** Factor de conversión de km/h a m/s (`v[m/s] = v[km/h] * KMH_TO_MS`). */
export const KMH_TO_MS = 1 / 3.6;

/** Factor de conversión de m/s a km/h. */
export const MS_TO_KMH = 3.6;

/** Factor de conversión de millas terrestres a kilómetros. */
export const MI_TO_KM = 1.609;

/** Factor de conversión de pies a metros. */
export const FT_TO_M = 0.3048;

/** Factor de conversión de rev/min a Hz (revoluciones por segundo). */
export const RPM_TO_HZ = 1 / 60;

/** Tolerancia relativa porcentual estándar para absorber redondeos intermedios. */
export const DEFAULT_TOLERANCE_PERCENT = 2.0;

/** Tolerancia absoluta mínima por defecto cuando el valor esperado es próximo a 0. */
export const DEFAULT_ABSOLUTE_TOLERANCE = 0.05;

/** Aciertos consecutivos/acumulados en Modo Examen Limpio requeridos para dominar un arquetipo. */
export const CLEAN_EXAM_MASTERY_THRESHOLD = 3;

/** Etiquetas limpias por dominio físico. */
export const DOMAIN_LABELS: Record<PhysicsDomain, string> = {
  'vectors-basics': 'Fundamentos de Vectores',
  'vectors-operations': 'Operaciones Vectoriales',
  'kinematics-1d': 'Cinemática 1D (MRU / MRUA)',
  'free-fall': 'Caída Libre y Tiro Vertical',
  'kinematics-2d': 'Cinemática 2D',
  'projectiles': 'Movimiento de Proyectiles',
  'relative-velocity': 'Velocidad Relativa',
  'circular-motion': 'Movimiento Circular',
};

/** Filtros agrupados para la vista de Cinemática en el Shell. */
export const KINEMATICS_SUBFILTERS: Array<{
  id: 'all' | PhysicsDomain;
  label: string;
  domains: PhysicsDomain[];
}> = [
  { id: 'all', label: 'Todo', domains: ['kinematics-1d', 'free-fall', 'kinematics-2d', 'relative-velocity', 'projectiles', 'circular-motion'] },
  { id: 'kinematics-1d', label: '1D MRU/MRUA', domains: ['kinematics-1d'] },
  { id: 'free-fall', label: 'Caída Libre', domains: ['free-fall'] },
  { id: 'kinematics-2d', label: '2D & Relativa', domains: ['kinematics-2d', 'relative-velocity'] },
  { id: 'projectiles', label: 'Proyectiles', domains: ['projectiles'] },
  { id: 'circular-motion', label: 'Circular', domains: ['circular-motion'] },
];

/** Etiquetas visuales para niveles de dificultad. */
export const DIFFICULTY_META: Record<DifficultyLevel, { dots: string; label: string }> = {
  1: { dots: '•', label: 'Básico' },
  2: { dots: '••', label: 'Intermedio' },
  3: { dots: '•••', label: 'Desafiante' },
};

/** Metadatos de las 5 mecánicas interactivas de Fichas Pro. */
export const FLASHCARD_MECHANIC_META: Record<
  FlashcardMechanic,
  { label: string; shortLabel: string; description: string }
> = {
  'equation-selector': {
    label: '1. Selector de Ecuación',
    shortLabel: 'Selector',
    description: 'Identifica la ecuación directa según la variable ausente en <5 segundos.',
  },
  'pitfall-radar': {
    label: '2. Radar de Trampas Tipler',
    shortLabel: 'Trampas',
    description: 'Detecta afirmaciones engañosas sobre signos, altura máxima y aceleración.',
  },
  'quadrant-compass': {
    label: '3. Brújula de Cuadrantes',
    shortLabel: 'Brújula',
    description: 'Corrige el ángulo crudo de arctan según los signos de (Ax, Ay).',
  },
  'statement-translator': {
    label: '4. Traductor de Enunciado',
    shortLabel: 'Traductor',
    description: 'Convierte frases implícitas de parcial en condiciones algebraicas exactas.',
  },
  'graph-visual': {
    label: '5. Lectura de Gráficas',
    shortLabel: 'Gráficas SVG',
    description: 'Calcula velocidades, cambios de sentido y desplazamientos con geometría.',
  },
};
