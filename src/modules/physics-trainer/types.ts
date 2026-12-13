/**
 * @file types.ts
 * @description Contratos estrictos en TypeScript para el módulo `physics-trainer`
 * (Cinemática y Vectores · Tipler & Mosca, 6.ª ed., Vol. 1A).
 * Estrictamente algebraico, trigonométrico y geométrico (Cero Cálculo).
 */

/** Modo de asistencia pedagógica durante la resolución de un problema. */
export type StudyAssistMode = 'guided' | 'data-only' | 'exam';

/** Alcance del visor lateral de fórmulas respecto al problema activo. */
export type FormulaDisplayScope = 'all-topic' | 'relevant-only';

/** Sección principal del entrenador de física. */
export type PhysicsSection = 'kinematics' | 'vectors';

/** Dominios temáticos cubiertos por los 24 arquetipos deterministas. */
export type PhysicsDomain =
  | 'vectors-basics'
  | 'vectors-operations'
  | 'kinematics-1d'
  | 'free-fall'
  | 'kinematics-2d'
  | 'projectiles'
  | 'relative-velocity'
  | 'circular-motion';

/** Nivel de dificultad graduado del problema. */
export type DifficultyLevel = 1 | 2 | 3;

/** Tarjeta individual de una fórmula física libre de derivadas e integrales. */
export interface FormulaCard {
  id: string;
  section: PhysicsSection;
  subtopic: string;
  name: string;
  latex: string;
  missingVariable?: string;
  whenToUse: string;
  pitfallWarning: string;
}

/** Dato extraído del enunciado (explícito, implícito o con conversión de unidades). */
export interface GivenDatum {
  symbol: string;
  value: string;
  isImplicit?: boolean;
  conversionNote?: string;
}

/** Tipo de entrada esperada para una incógnita física. */
export type AnswerInputType = 'scalar' | 'angle-deg' | 'vector-2d';

/** Representación bidimensional de un vector cartesiano. */
export interface Vector2DValue {
  x: number;
  y: number;
}

/** Definición de una incógnita evaluable con tolerancia numérica o angular. */
export interface ProblemUnknown {
  id: string;
  label: string;
  symbol: string;
  inputType: AnswerInputType;
  expectedValue: number | Vector2DValue;
  unit: string;
  tolerancePercent: number;
  absoluteTolerance?: number;
}

/** Sistema escalonado de pistas pedagógicas en 3 niveles más comprobación. */
export interface ProblemHints {
  planteamiento: string;
  estrategia: string;
  solucionPasoAPaso: string[];
  comprobacion: string;
}

/** Problema determinista completo generado desde un arquetipo y una semilla. */
export interface GeneratedProblem {
  id: string;
  archetypeId: string;
  variantIndex: number;
  seed: number;
  section: PhysicsSection;
  domain: PhysicsDomain;
  difficulty: DifficultyLevel;
  title: string;
  statement: string;
  usesVectors: boolean;
  requiresUnitConversion: boolean;
  givenData: GivenDatum[];
  unknowns: ProblemUnknown[];
  formulaIds: {
    kinematics: string[];
    vectors: string[];
  };
  hints: ProblemHints;
}

/** Contrato que debe cumplir cada uno de los 24 arquetipos físicos. */
export interface ArchetypeDefinition {
  id: string;
  code: string;
  title: string;
  section: PhysicsSection;
  domain: PhysicsDomain;
  difficulty: DifficultyLevel;
  usesVectors: boolean;
  variantsCount: number;
  generate: (seed: number, variantIndex?: number) => GeneratedProblem;
}

/** Identificador de las 5 mecánicas interactivas de Fichas Pro. */
export type FlashcardMechanic =
  | 'equation-selector'
  | 'pitfall-radar'
  | 'quadrant-compass'
  | 'statement-translator'
  | 'graph-visual';

/** Payload de la Mecánica 1: Selector de Ecuación por variable ausente. */
export interface EquationSelectorPayload {
  knownChips: string[];
  targetUnknown: string;
  missingLabel: string;
  options: Array<{
    id: string;
    formulaId: string;
    latex: string;
    whyWrongIfSelected?: string;
  }>;
  correctOptionId: string;
}

/** Payload de la Mecánica 2: Radar de Trampas Tipler (Verdadero / Falso). */
export interface PitfallRadarPayload {
  statement: string;
  isTrue: boolean;
  counterExample: string;
  sourceNote?: string;
}

/** Payload de la Mecánica 3: Brújula de Cuadrantes para corrección de arctan. */
export interface QuadrantCompassPayload {
  ax: number;
  ay: number;
  vectorLabel: string;
  calculatorAtanDeg: number;
  correctQuadrant: 1 | 2 | 3 | 4;
  correctAdjustment: 0 | 180 | 360;
  standardAngleDeg: number;
}

/** Payload de la Mecánica 4: Traductor de Enunciado a condición matemática. */
export interface StatementTranslatorPayload {
  examPhrase: string;
  contextTag: string;
  options: Array<{
    id: string;
    latexCondition: string;
  }>;
  correctOptionId: string;
  commonTrap: string;
}

/** Tipo de gráfica cinemática geométrica (sin derivadas ni integrales). */
export type GraphKind = 'x-vs-t' | 'v-vs-t';

/** Payload de la Mecánica 5: Lectura Visual Geométrica de Gráficas SVG. */
export interface GraphVisualPayload {
  graphKind: GraphKind;
  xLabel: string;
  yLabel: string;
  /** Puntos poligonales `(t, valor)` en unidades físicas reales. */
  points: Array<{ t: number; v: number }>;
  question: string;
  options: Array<{
    id: string;
    label: string;
  }>;
  correctOptionId: string;
  highlightNote: string;
  /** Segmento temporal o regiones sombreadas que se resaltan en el reverso SVG. */
  highlightTimeRange?: [number, number];
}

/** Ficha interactiva discriminada por mecánica o genérica tipada. */
export type InteractiveFlashcard =
  | {
      id: string;
      mechanic: 'equation-selector';
      section: PhysicsSection;
      domain: PhysicsDomain;
      prompt: string;
      payload: EquationSelectorPayload;
      explanation: string;
      relatedFormulaIds: string[];
    }
  | {
      id: string;
      mechanic: 'pitfall-radar';
      section: PhysicsSection;
      domain: PhysicsDomain;
      prompt: string;
      payload: PitfallRadarPayload;
      explanation: string;
      relatedFormulaIds: string[];
    }
  | {
      id: string;
      mechanic: 'quadrant-compass';
      section: PhysicsSection;
      domain: PhysicsDomain;
      prompt: string;
      payload: QuadrantCompassPayload;
      explanation: string;
      relatedFormulaIds: string[];
    }
  | {
      id: string;
      mechanic: 'statement-translator';
      section: PhysicsSection;
      domain: PhysicsDomain;
      prompt: string;
      payload: StatementTranslatorPayload;
      explanation: string;
      relatedFormulaIds: string[];
    }
  | {
      id: string;
      mechanic: 'graph-visual';
      section: PhysicsSection;
      domain: PhysicsDomain;
      prompt: string;
      payload: GraphVisualPayload;
      explanation: string;
      relatedFormulaIds: string[];
    };

/** Entrada ingresada por el estudiante para una incógnita. */
export type UserUnknownInputValue =
  | { kind: 'scalar'; raw: string }
  | { kind: 'angle-deg'; raw: string }
  | { kind: 'vector-2d'; rawX: string; rawY: string };

/** Estado de validación por incógnita. */
export interface UnknownValidationResult {
  unknownId: string;
  isCorrect: boolean;
  is180QuadrantError?: boolean;
  xCorrect?: boolean;
  yCorrect?: boolean;
  feedback: string;
  formattedExpected: string;
}

/** Resultado completo de la verificación de un problema. */
export interface ProblemValidationResult {
  allCorrect: boolean;
  resultsByUnknownId: Record<string, UnknownValidationResult>;
}

/** Registro histórico de un intento completado en Física. */
export interface PhysicsAttemptRecord {
  id: string;
  problemId: string;
  archetypeId: string;
  section: PhysicsSection;
  domain: PhysicsDomain;
  assistMode: StudyAssistMode;
  usedVectorBridge: boolean;
  hintsRevealed: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  createdAt: string;
}

/** Dominio acumulado de un arquetipo por usuario. */
export interface ArchetypeMasteryRecord {
  archetypeId: string;
  guidedSolves: number;
  cleanExamSolves: number;
  streak: number;
  isMastered: boolean;
  lastPracticedAt: string;
}

/** Calificación de repetición espaciada en Fichas Pro. */
export type FlashcardReviewRating = 'failed' | 'doubtful' | 'easy';

/** Progreso espaciado de una ficha interactiva. */
export interface FlashcardProgressRecord {
  cardId: string;
  reviews: number;
  easeScore: number;
  lastRating: FlashcardReviewRating;
  nextDueAtMs: number;
}
