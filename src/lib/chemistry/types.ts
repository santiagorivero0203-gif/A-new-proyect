/**
 * @file types.ts
 * @description Contratos de tipos inmutables para el Núcleo Químico Determinista, AST de fórmulas,
 * Bóveda de Excepciones, Motor Procedural, Normalizador de Respuestas y Persistencia de Dominio.
 * Cumple con `verbatimModuleSyntax` y `erasableSyntaxOnly` de TypeScript 6.
 */

/** Sistemas oficiales de nomenclatura inorgánica soportados. */
export type NomenclatureSystemId = 'systematic' | 'stock' | 'traditional';

/** Tipos de práctica registrados en Supabase (`nomenclature_mastery.system_type`). */
export type MasterySystemType = NomenclatureSystemId | 'formula_building';

/** Rol ácido-base predominante de un estado de oxidación. */
export type OxidationRole = 'basic' | 'acidic' | 'amphoteric' | 'neutral';

/** Categoría periódica estándar de un elemento químico. */
export type ElementCategory =
  | 'alkali_metal'
  | 'alkaline_earth'
  | 'transition_metal'
  | 'post_transition'
  | 'metalloid'
  | 'reactive_nonmetal'
  | 'halogen'
  | 'noble_gas'
  | 'lanthanide'
  | 'actinide';

/** Definición detallada de un estado de oxidación individual. */
export interface OxidationStateSpec {
  value: number;
  role: OxidationRole;
  frequency: 'common' | 'rare';
}

/** Especificación química completa de cada uno de los 118 elementos IUPAC. */
export interface ChemicalElement {
  atomicNumber: number;
  symbol: string;
  name: string;
  latinRoot?: string;
  category: ElementCategory;
  group: number;
  period: number;
  electronegativity: number | null;
  atomicMass: number;
  oxidationStates: OxidationStateSpec[];
  exceptionIds: string[];
}

/** Familias químicas completas cubiertas en los Niveles 0 a 3. */
export type CompoundFamily =
  | 'oxide_basic'
  | 'oxide_acid'
  | 'peroxide'
  | 'superoxide'
  | 'hydride_metal'
  | 'hydracid'
  | 'hydride_volatile'
  | 'binary_salt'
  | 'binary_nonmetal'
  | 'hydroxide'
  | 'oxoacid'
  | 'oxoacid_special'
  | 'polyoxoacid'
  | 'oxosalt'
  | 'acid_salt'
  | 'basic_salt'
  | 'double_salt'
  | 'hydrate'
  | 'thio_compound'
  | 'peroxo_acid'
  | 'oxide_neutral'
  | 'oxygen_fluoride';

/** Rol iónico dentro de la fórmula para el Modo Rayos X pedagógico. */
export type TokenIonRole = 'cation' | 'anion' | 'neutral';

/** Nodo estructurado de un Árbol de Sintaxis Química (AST). */
export interface FormulaToken {
  type: 'element' | 'group' | 'hydrateDot' | 'state';
  symbol?: string;
  children?: FormulaToken[];
  subscript?: number;
  charge?: string;
  oxidationState?: number;
  role?: TokenIonRole;
  text?: string;
}

/** Especificación de un ion poliatómico o monoatómico esencial. */
export interface PolyatomicIonSpec {
  id: string;
  plainFormula: string;
  tokens: FormulaToken[];
  charge: number;
  kind: 'cation' | 'anion';
  traditionalName: string;
  systematicName: string;
  originAcid?: string;
  centralSymbol?: string;
  centralOxidation?: number;
  notes?: string;
  isBiVariant?: boolean;
  biTraditionalName?: string;
}

/** Nombres sintetizados determinísticamente para un compuesto. */
export interface SynthesizedNames {
  systematic: string;
  stock: string;
  traditional?: string;
  acceptedAliases: string[];
}

/** Metadatos auxiliares del compuesto generado. */
export interface CompoundMetadata {
  cationSymbol?: string;
  cationOxidation?: number;
  anionId?: string;
  anionCharge?: number;
  state?: 'g' | 'ac';
  hydrateWaterCount?: number;
  secondCationSymbol?: string;
  notes?: string;
}

/** Árbol de Sintaxis Química inmutable que representa cualquier compuesto o especie. */
export interface CompoundAST {
  id: string;
  family: CompoundFamily;
  tokens: FormulaToken[];
  plainFormula: string;
  names: SynthesizedNames;
  appliedExceptions: string[];
  derivationSteps: string[];
  difficulty: 1 | 2 | 3 | 4;
  metadata?: CompoundMetadata;
}

/** Etiquetas diagnósticas de errores frecuentes para feedback quirúrgico y analítica adaptativa. */
export type ErrorTag =
  | 'peroxide_simplified'
  | 'wrong_valence_suffix'
  | 'stock_subscript_as_roman'
  | 'stock_redundant_roman'
  | 'missing_parentheses'
  | 'missing_latin_root'
  | 'oxygen_fluoride_as_oxide'
  | 'hydracid_state_confusion'
  | 'missing_hydrate_prefix'
  | 'acid_salt_prefix_error'
  | 'mono_prefix_error'
  | 'case_sensitivity_error'
  | 'wrong_charge_balance'
  | 'meta_piro_orto_confusion'
  | 'generic_error';

/** Categorías de la Bóveda de Excepciones. */
export type ExceptionCategory =
  | 'simplification'
  | 'amphoteric'
  | 'latin_root'
  | 'hydration_prefix'
  | 'neutral_oxide'
  | 'trivial_name'
  | 'omission_rule'
  | 'electronegativity'
  | 'physical_state'
  | 'multiplicative_prefix';

/** Resultado de validar un intento frente a una regla ejecutable de excepción. */
export interface ExceptionAttemptDiagnostic {
  matched: boolean;
  errorTag: ErrorTag;
  hint: string;
}

/** Regla de excepción química explicable en UI y ejecutable en motor. */
export interface ExceptionRule {
  id: string;
  title: string;
  category: ExceptionCategory;
  affectedElements: string[];
  ruleExplanation: string;
  examTrap: string;
  correctExamples: Array<{ formula: string; name: string; note?: string }>;
  wrongExamples: Array<{ formulaOrName: string; whyWrong: string }>;
  practiceFamilies: CompoundFamily[];
  matchesCompound: (ast: CompoundAST) => boolean;
  checkUserAttempt?: (userInput: string, expected: CompoundAST) => ExceptionAttemptDiagnostic | null;
}

/** Resultado completo del validador inteligente (`answerNormalizer`). */
export interface ValidationResult {
  isCorrect: boolean;
  status: 'correct' | 'correct_with_tip' | 'case_warning' | 'accent_warning' | 'incorrect';
  errorTag?: ErrorTag;
  feedback: string;
  matchedSystem?: NomenclatureSystemId;
}

/** Configuración del motor generador procedural. */
export interface GeneratorConfig {
  families?: CompoundFamily[];
  difficulty?: 1 | 2 | 3 | 4 | 'all';
  includeExceptions?: boolean;
  focusElement?: string;
  focusExceptionId?: string;
  weaknessWeights?: Record<string, number>;
  weakErrorTags?: Partial<Record<ErrorTag, number>>;
  /** Fórmulas recientes a evitar para garantizar variedad sin repeticiones consecutivas. */
  excludePlainFormulas?: readonly string[];
}

/** Etiquetas legibles en español para cada familia química. */
export const COMPOUND_FAMILY_LABELS: Record<CompoundFamily, string> = {
  oxide_basic: 'Óxidos básicos',
  oxide_acid: 'Óxidos ácidos (anhídridos)',
  peroxide: 'Peróxidos',
  superoxide: 'Superóxidos',
  hydride_metal: 'Hidruros metálicos',
  hydracid: 'Hidrácidos',
  hydride_volatile: 'Hidruros volátiles',
  binary_salt: 'Sales binarias',
  binary_nonmetal: 'Compuestos entre no metales',
  hydroxide: 'Hidróxidos',
  oxoacid: 'Oxácidos simples',
  oxoacid_special: 'Oxácidos meta / piro / orto',
  polyoxoacid: 'Polioxácidos',
  oxosalt: 'Oxisales neutras',
  acid_salt: 'Sales ácidas',
  basic_salt: 'Sales básicas',
  double_salt: 'Sales dobles',
  hydrate: 'Compuestos hidratados',
  thio_compound: 'Tioácidos y tiosales',
  peroxo_acid: 'Peroxoácidos',
  oxide_neutral: 'Óxidos neutros',
  oxygen_fluoride: 'Fluoruros de oxígeno',
} as const;

