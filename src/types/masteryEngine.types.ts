/**
 * ==============================================================================
 * CONTRATO DE TIPOS DEL MOTOR DE DOMINIO PROCEDURAL (500+ VARIANTES)
 * ==============================================================================
 * Define las estructuras escalables para:
 * - Elementos químicos aislados (símbolos, valencias, familias periódicas).
 * - Nomenclatura inorgánica (Stock, IUPAC sistemática, Tradicional y fórmulas).
 * - Análisis analítico de funciones reales f(x).
 * - Escenas geométricas del Plano Cartesiano (curvas, asíntotas y puntos notables).
 * - Conector de fuentes académicas (CurriculumSourcePack) y progreso SM-2.
 * ==============================================================================
 */

/**
 * Dominios académicos soportados por el motor de práctica intensiva.
 */
export type MasteryDomain =
  | 'ELEMENTS_SOLO'
  | 'NOMENCLATURE'
  | 'CONVERSIONS_AND_PONDERAL'
  | 'FUNCTIONS_ANALYSIS'
  | 'CARTESIAN_GRAPHS'
  | 'VECTORS_PHYSICS';

/**
 * Niveles de dificultad progresiva.
 */
export type MasteryDifficulty = 'Básico' | 'Intermedio' | 'Avanzado';

/**
 * Modalidades de interacción soportadas por cada variante de ejercicio.
 */
export type InteractionKind =
  | 'MULTIPLE_CHOICE'
  | 'DIRECT_INPUT'
  | 'FLASH_DRILL'
  | 'CARTESIAN_INTERACTIVE';

/**
 * Sistemas oficiales de nomenclatura química inorgánica.
 */
export type NomenclatureSystem = 'STOCK' | 'IUPAC' | 'TRADITIONAL';

/**
 * Estilo tipográfico para intervalos abiertos en análisis de funciones reales.
 * - PAREN: (a, b)
 * - INVERTED_BRACKET: ]a, b[
 */
export type IntervalNotationStyle = 'PAREN' | 'INVERTED_BRACKET';

/**
 * Segmento continuo de puntos muestreados dentro del plano cartesiano.
 * Permite cortar automáticamente curvas en asíntotas o discontinuidades.
 */
export interface CartesianCurvePointSegment {
  points: Array<{ x: number; y: number }>;
}

/**
 * Especificación visual de una curva o recta en el plano cartesiano.
 */
export interface CartesianCurveSpec {
  id: string;
  labelLatex?: string;
  color: string;
  dashed?: boolean;
  segments: CartesianCurvePointSegment[];
}

/**
 * Especificación de una asíntota vertical, horizontal u oblicua.
 */
export interface CartesianAsymptoteSpec {
  axis: 'x' | 'y' | 'oblique';
  value: number;
  slope?: number;
  intercept?: number;
  label: string;
  color?: string;
}

/**
 * Marcador puntual sobre el plano cartesiano (vértices, cortes, puntos abiertos/cerrados).
 */
export interface CartesianPointMarker {
  id: string;
  x: number;
  y: number;
  filled: boolean;
  label?: string;
  color?: string;
}

/**
 * Especificación de un vector orientado en el plano cartesiano para Física I.
 */
export interface CartesianVectorSpec {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  label?: string;
  dashed?: boolean;
}

/**
 * Escena cartesiana completa lista para renderizarse en el lienzo SVG interactivo.
 */
export interface CartesianSceneSpec {
  xRange: [number, number];
  yRange: [number, number];
  gridStep: number;
  curves: CartesianCurveSpec[];
  asymptotes: CartesianAsymptoteSpec[];
  markers: CartesianPointMarker[];
  vectors?: CartesianVectorSpec[];
  rotatedAxesAngleDeg?: number;
  interactiveTargetPoint?: {
    x: number;
    y: number;
    tolerance: number;
  };
}

/**
 * Opción de respuesta para selección múltiple o vista previa cartesiana.
 */
export interface MasteryOption {
  id: string;
  text: string;
  latex?: string;
  cartesianPreview?: CartesianSceneSpec;
}

/**
 * Variante determinista generada por el motor procedural.
 */
export interface MasteryExerciseVariant {
  id: string;
  seed: number;
  domain: MasteryDomain;
  subject: 'Química' | 'Matemática' | 'Física';
  subtopic: string;
  microSkillId: string;
  difficulty: MasteryDifficulty;
  interactionKind: InteractionKind;
  promptText: string;
  featuredLatex?: string;
  cartesianScene?: CartesianSceneSpec;
  options: MasteryOption[];
  correctOptionId: string;
  acceptedDirectAnswers: string[];
  directInputPlaceholder?: string;
  /** Indica si la comparación en escritura directa distingue mayúsculas/minúsculas (ej. Co vs CO). */
  caseSensitiveFormula?: boolean;
  explanationText: string;
  stepByStepLatex: string[];
  sourcePackId: string;
}

/**
 * Paquete curricular o fuente bibliográfica conectada al motor.
 * Permite adaptar notaciones y prioridades cuando el estudiante aporte sus apuntes/PDFs.
 */
export interface CurriculumSourcePack {
  id: string;
  title: string;
  courseCode: string;
  subject: 'Química' | 'Matemática' | 'Mixto';
  status: 'BASE_ENGINE' | 'SOURCE_VERIFIED';
  preferredNomenclatureSystems: NomenclatureSystem[];
  intervalStyle: IntervalNotationStyle;
  notes: string;
}

/**
 * Registro de dominio SM-2 por micro-habilidad para el estudiante activo.
 */
export interface SkillMasteryRecord {
  microSkillId: string;
  domain: MasteryDomain;
  subtopic: string;
  attempts: number;
  correct: number;
  streak: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewMs: number;
  lastPracticedMs: number;
  masteryScore: number; // 0 a 100
}

/**
 * Resumen agregado de desempeño y cobertura en el motor de práctica.
 */
export interface MasteryDashboardSummary {
  totalTrackedSkills: number;
  masteredSkillsCount: number;
  dueForReviewCount: number;
  globalMasteryScore: number;
  totalAttempts: number;
  weakestSkills: SkillMasteryRecord[];
  byDomain: Record<
    MasteryDomain,
    {
      attempts: number;
      correct: number;
      averageMastery: number;
    }
  >;
}

/**
 * Filtro de consulta para explorar o extraer lotes del banco procedural.
 */
export interface MasteryQueryFilter {
  domain?: MasteryDomain;
  subject?: 'Química' | 'Matemática' | 'Física';
  difficulty?: MasteryDifficulty;
  subtopic?: string;
  interactionKind?: InteractionKind;
  searchQuery?: string;
}

/**
 * Estadísticas globales del catálogo generado.
 */
export interface MasteryCatalogStats {
  totalVariants: number;
  uniqueMicroSkills: number;
  byDomain: Record<MasteryDomain, number>;
  byDifficulty: Record<MasteryDifficulty, number>;
  activeSourcePack: CurriculumSourcePack;
}

