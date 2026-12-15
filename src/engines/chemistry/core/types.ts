/**
 * @file types.ts
 * @description Contratos unificados del Hub Modular de Principios de Química I
 * (4 Unidades, 8 Módulos, Motor Causal Unificado, Pasos Causales y Telemetría de Maestría).
 */

/** Identificadores oficiales de los 9 espacios curriculares (M2A y M2B separados en Unidad I). */
export type ChemistryModuleId =
  | 'm1_measurements'
  | 'm2a_atoms_ponderal'
  | 'm2b_nomenclature'
  | 'm3_quantum'
  | 'm4_periodic'
  | 'm5_bonding'
  | 'm6_geometry'
  | 'm7_stoichiometry_redox'
  | 'm8_states_matter';

/** Las 4 Unidades temáticas del eje Principios de Química I. */
export type ChemistryUnitId = 'unit_1' | 'unit_2' | 'unit_3' | 'unit_4';

/** Tipos de interacción disponibles en los micro-lienzos de Química I. */
export type ChemInteractionType =
  | 'orbital_boxes'
  | 'quantum_tuple_inline'
  | 'subshell_config_inline'
  | 'formula_overlay_input'
  | 'lewis_canvas'
  | 'equation_inline_balance'
  | 'sigfig_highlighter'
  | 'dimensional_chain'
  | 'periodic_rank_matrix'
  | 'numeric_stepper'
  | 'phase_diagram_click';

/** Registro de una Ley o Principio en la bóveda unificada (`lawsRegistry.ts`). */
export interface LawPrincipleRecord {
  id: string;
  moduleId: ChemistryModuleId;
  title: string;
  authorAndYear?: string;
  statement: string;
  whyItHappens: string;
  formulaLatex?: string;
  examTrap: string;
  relatedErrorTags: string[];
}

/** Paso individual en la resolución causal de cualquier ejercicio de Química I. */
export interface CausalStep {
  stepNumber: number;
  action: string;
  because: string;
  lawId: string;
  expression?: string;
}

/** Ejercicio procedural determinista unificado. */
export interface ChemExercise<TInteraction = unknown> {
  id: string;
  moduleId: ChemistryModuleId;
  subtopic: string;
  difficulty: 1 | 2 | 3 | 4;
  interactionType: ChemInteractionType;
  prompt: string;
  payload: TInteraction;
  solutionSteps: CausalStep[];
  appliedLawIds: string[];
}

/** Resultado estándar de validación determinista con retroalimentación causal. */
export interface ChemValidationResult {
  isCorrect: boolean;
  errorTag?: string;
  verdictTitle: string;
  summary: string;
  steps: CausalStep[];
  appliedLawIds: string[];
}

/** Metadatos curriculares de cada módulo dentro del Hub. */
export interface ChemistryModuleMeta {
  id: ChemistryModuleId;
  code: string;
  unitId: ChemistryUnitId;
  unitTitle: string;
  title: string;
  shortTitle: string;
  evaluationTag: string;
  summary: string;
  status: 'ready' | 'upcoming';
}

/** Mapa curricular estricto de Principios de Química I (4 Unidades · M1–M8). */
export const CHEMISTRY_MODULES_CATALOG: readonly ChemistryModuleMeta[] = [
  {
    id: 'm1_measurements',
    code: 'M1',
    unitId: 'unit_1',
    unitTitle: 'Unidad I · Fundamentos y Estructura Atómica',
    title: 'M1. Materia y Medidas',
    shortTitle: 'Medidas',
    evaluationTag: '1er Parcial',
    summary: 'Clasificación de la materia, magnitudes SI, densidad, cifras significativas y análisis dimensional.',
    status: 'ready',
  },
  {
    id: 'm2a_atoms_ponderal',
    code: 'M2A',
    unitId: 'unit_1',
    unitTitle: 'Unidad I · Fundamentos y Estructura Atómica',
    title: 'M2A. Átomos, Leyes Ponderales y Mol',
    shortTitle: 'Átomos y Mol',
    evaluationTag: '1er Parcial',
    summary: 'Isótopos, iones, leyes de Lavoisier/Proust/Dalton, Avogadro y fórmula empírica/molecular.',
    status: 'ready',
  },
  {
    id: 'm2b_nomenclature',
    code: 'M2B',
    unitId: 'unit_1',
    unitTitle: 'Unidad I · Fundamentos y Estructura Atómica',
    title: 'M2B. Nomenclatura Inorgánica',
    shortTitle: 'Nomenclatura',
    evaluationTag: 'Quiz 1 / 1er Parcial',
    summary: 'Sistemática IUPAC, Stock y Tradicional en compuestos binarios, ternarios, cuaternarios e hidratos.',
    status: 'ready',
  },
  {
    id: 'm3_quantum',
    code: 'M3',
    unitId: 'unit_1',
    unitTitle: 'Unidad I · Fundamentos y Estructura Atómica',
    title: 'M3. Teoría Cuántica y Estructura Electrónica',
    shortTitle: 'Cuántica',
    evaluationTag: '1er Parcial',
    summary: 'Planck, fotoeléctrico, Bohr, De Broglie, Heisenberg, orbitales, números cuánticos y anomalías Cr/Cu.',
    status: 'ready',
  },
  {
    id: 'm4_periodic',
    code: 'M4',
    unitId: 'unit_1',
    unitTitle: 'Unidad I · Fundamentos y Estructura Atómica',
    title: 'M4. Tabla Periódica y Propiedades Atómicas',
    shortTitle: 'Tabla Periódica',
    evaluationTag: '1er Parcial',
    summary: 'Carga nuclear efectiva (Zef), radio atómico/iónico, IE1/IE2, afinidad electrónica, magnetismo y electronegatividad.',
    status: 'ready',
  },
  {
    id: 'm5_bonding',
    code: 'M5',
    unitId: 'unit_2',
    unitTitle: 'Unidad II · Estructura Molecular',
    title: 'M5. Enlace Químico I (Lewis)',
    shortTitle: 'Lewis',
    evaluationTag: '2do Parcial',
    summary: 'Enlaces iónico/covalente/dativo/metálico, estructuras de Lewis, carga formal, resonancia y excepciones del octeto.',
    status: 'ready',
  },
  {
    id: 'm6_geometry',
    code: 'M6',
    unitId: 'unit_2',
    unitTitle: 'Unidad II · Estructura Molecular',
    title: 'M6. Geometría Molecular y Polaridad',
    shortTitle: 'RPECV',
    evaluationTag: '2do Parcial',
    summary: 'Modelo RPECV, geometría electrónica vs molecular, ángulos de enlace y momento dipolar neto.',
    status: 'ready',
  },
  {
    id: 'm7_stoichiometry_redox',
    code: 'M7',
    unitId: 'unit_3',
    unitTitle: 'Unidad III · Reacciones Químicas',
    title: 'M7. Estequiometría, RedOx y Disoluciones',
    shortTitle: 'Estequiometría',
    evaluationTag: '3er Parcial',
    summary: 'Balanceo algebraico, reactivo limitante, pureza/rendimiento, ion-electrón RedOx y disoluciones.',
    status: 'ready',
  },
  {
    id: 'm8_states_matter',
    code: 'M8',
    unitId: 'unit_4',
    unitTitle: 'Unidad IV · Estados de la Materia',
    title: 'M8. Gases, Líquidos, Sólidos y Fases',
    shortTitle: 'Estados',
    evaluationTag: 'Final / 3er Parcial',
    summary: 'Gases ideales, Graham, teoría cinética, fuerzas intermoleculares y diagramas P-T.',
    status: 'ready',
  },
];
