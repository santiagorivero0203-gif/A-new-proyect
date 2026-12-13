/**
 * @file curriculumLessons.ts
 * @description Currículum pedagógico estructurado (Niveles 0, 1, 2 y 3) para aprender desde cero
 * toda la nomenclatura química inorgánica con ejemplos AST interactivos para el Comparador en Vivo.
 */

import {
  buildBinaryOxideAST,
  buildBinarySaltAST,
  buildHydracidAST,
  buildHydrideAST,
  buildHydroxideAST,
  buildKnownCompoundAST,
  buildOxosaltOrAcidSaltAST,
} from '../../lib/chemistry/CompoundGenerator';
import type { CompoundAST, CompoundFamily } from '../../lib/chemistry/types';

export type CurriculumLevelId = 'level_0' | 'level_1' | 'level_2' | 'level_3';

export interface CurriculumSection {
  id: string;
  level: CurriculumLevelId;
  title: string;
  subtitle: string;
  formulaPattern: string;
  keyRules: string[];
  /** Fórmulas AST reales listas para abrirse en el Comparador en Vivo y Modo Rayos X. */
  interactiveExamples: CompoundAST[];
  practiceFamily?: CompoundFamily;
}

export const CURRICULUM_LEVEL_META: ReadonlyArray<{
  id: CurriculumLevelId;
  badge: string;
  title: string;
  summary: string;
}> = [
  {
    id: 'level_0',
    badge: 'Nivel 0',
    title: 'Fundamentos Obligatorios',
    summary: 'Valencia vs. estado de oxidación, reglas de asignación, prefijos/sufijos e iones poliatómicos.',
  },
  {
    id: 'level_1',
    badge: 'Nivel 1',
    title: 'Compuestos Binarios',
    summary: 'Óxidos básicos, anhídridos, peróxidos, superóxidos, hidruros, hidrácidos y sales binarias.',
  },
  {
    id: 'level_2',
    badge: 'Nivel 2',
    title: 'Compuestos Ternarios',
    summary: 'Hidróxidos, oxácidos simples, serie meta/piro/orto, polioxácidos y oxisales neutras.',
  },
  {
    id: 'level_3',
    badge: 'Nivel 3',
    title: 'Cuaternarios y Especiales',
    summary: 'Sales ácidas (bi-), sales básicas, sales dobles, hidratos, tiosales y peroxoácidos.',
  },
];

export const OXIDATION_ASSIGNMENT_RULES: ReadonlyArray<{
  rule: string;
  exampleFormula: string;
  detail: string;
}> = [
  {
    rule: 'Elementos libres o moléculas homonucleares = 0',
    exampleFormula: 'O2',
    detail: 'Todo átomo sin combinar (Fe, Na, O₂, Cl₂, S₈) tiene número de oxidación 0.',
  },
  {
    rule: 'Hidrógeno (H): +1 general / -1 en hidruros metálicos',
    exampleFormula: 'NaH',
    detail: 'Con no metales vale +1 (H₂O, HCl); frente a metales menos electronegativos actúa como hidruro H⁻ (-1).',
  },
  {
    rule: 'Oxígeno (O): -2 general / -1 peróxidos / -1/2 superóxidos / +2 con Flúor',
    exampleFormula: 'OF2',
    detail: 'Solo es positivo frente al flúor (OF₂: +2, O₂F₂: +1) por ser F más electronegativo.',
  },
  {
    rule: 'Metales Alcalinos (+1) y Alcalinotérreos (+2)',
    exampleFormula: 'KMnO4',
    detail: 'Grupos 1 y 2 mantienen siempre su valencia fija +1 y +2 en todos sus compuestos.',
  },
  {
    rule: 'Suma algebraica = carga neta de la especie',
    exampleFormula: 'Cr2O7^2-',
    detail: 'En compuestos neutros suma 0; en iones poliatómicos equivale exactamente a la carga neta del ion.',
  },
];

export const SYSTEMATIC_PREFIX_TABLE: ReadonlyArray<{ count: number; simple: string; complex: string }> = [
  { count: 1, simple: 'mono-', complex: '—' },
  { count: 2, simple: 'di-', complex: 'bis-' },
  { count: 3, simple: 'tri-', complex: 'tris-' },
  { count: 4, simple: 'tetra-', complex: 'tetrakis-' },
  { count: 5, simple: 'penta-', complex: 'pentakis-' },
  { count: 6, simple: 'hexa-', complex: 'hexakis-' },
  { count: 7, simple: 'hepta-', complex: 'heptakis-' },
  { count: 8, simple: 'octa-', complex: 'octakis-' },
  { count: 9, simple: 'nona-', complex: 'nonakis-' },
  { count: 10, simple: 'deca-', complex: 'decakis-' },
];

export interface MonoatomicIonCatalogItem {
  id: string;
  plainFormula: string;
  kind: 'cation' | 'anion';
  charge: number;
  stockName: string;
  traditionalName: string;
  notes: string;
}

/**
 * Catálogo esencial de cationes y aniones monoatómicos fundamentales para Nivel 0.
 */
export const MONOATOMIC_IONS_CATALOG: readonly MonoatomicIonCatalogItem[] = [
  { id: 'cat_h', plainFormula: 'H+', kind: 'cation', charge: 1, stockName: 'catión hidrógeno', traditionalName: 'protón / hidrógeno', notes: 'Característico de todos los ácidos en disolución.' },
  { id: 'cat_li', plainFormula: 'Li+', kind: 'cation', charge: 1, stockName: 'catión litio', traditionalName: 'lítico / de litio', notes: 'Grupo 1 · valencia única +1.' },
  { id: 'cat_na', plainFormula: 'Na+', kind: 'cation', charge: 1, stockName: 'catión sodio', traditionalName: 'sódico / de sodio', notes: 'Grupo 1 · valencia única +1.' },
  { id: 'cat_k', plainFormula: 'K+', kind: 'cation', charge: 1, stockName: 'catión potasio', traditionalName: 'potásico / de potasio', notes: 'Grupo 1 · valencia única +1.' },
  { id: 'cat_ag', plainFormula: 'Ag+', kind: 'cation', charge: 1, stockName: 'catión plata', traditionalName: 'argéntico / de plata', notes: 'Raíz latina argent-; valencia única +1.' },
  { id: 'cat_mg', plainFormula: 'Mg^2+', kind: 'cation', charge: 2, stockName: 'catión magnesio', traditionalName: 'magnésico / de magnesio', notes: 'Grupo 2 · valencia única +2.' },
  { id: 'cat_ca', plainFormula: 'Ca^2+', kind: 'cation', charge: 2, stockName: 'catión calcio', traditionalName: 'cálcico / de calcio', notes: 'Grupo 2 · valencia única +2.' },
  { id: 'cat_ba', plainFormula: 'Ba^2+', kind: 'cation', charge: 2, stockName: 'catión bario', traditionalName: 'bárico / de bario', notes: 'Grupo 2 · valencia única +2.' },
  { id: 'cat_zn', plainFormula: 'Zn^2+', kind: 'cation', charge: 2, stockName: 'catión zinc', traditionalName: 'cíncico / de zinc', notes: 'Anfótero · valencia fija +2.' },
  { id: 'cat_cd', plainFormula: 'Cd^2+', kind: 'cation', charge: 2, stockName: 'catión cadmio', traditionalName: 'cádmico / de cadmio', notes: 'Valencia fija +2.' },
  { id: 'cat_al', plainFormula: 'Al^3+', kind: 'cation', charge: 3, stockName: 'catión aluminio', traditionalName: 'alumínico / de aluminio', notes: 'Anfótero · valencia fija +3.' },
  { id: 'cat_fe2', plainFormula: 'Fe^2+', kind: 'cation', charge: 2, stockName: 'catión hierro (II)', traditionalName: 'ferroso', notes: 'Menor valencia de Fe (+2/+3); raíz ferr-.' },
  { id: 'cat_fe3', plainFormula: 'Fe^3+', kind: 'cation', charge: 3, stockName: 'catión hierro (III)', traditionalName: 'férrico', notes: 'Mayor valencia de Fe (+2/+3); raíz ferr-.' },
  { id: 'cat_cu1', plainFormula: 'Cu+', kind: 'cation', charge: 1, stockName: 'catión cobre (I)', traditionalName: 'cuproso', notes: 'Menor valencia de Cu (+1/+2); raíz cupr-.' },
  { id: 'cat_cu2', plainFormula: 'Cu^2+', kind: 'cation', charge: 2, stockName: 'catión cobre (II)', traditionalName: 'cúprico', notes: 'Mayor valencia de Cu (+1/+2); raíz cupr-.' },
  { id: 'cat_au1', plainFormula: 'Au+', kind: 'cation', charge: 1, stockName: 'catión oro (I)', traditionalName: 'auroso', notes: 'Menor valencia de Au (+1/+3); raíz aur-.' },
  { id: 'cat_au3', plainFormula: 'Au^3+', kind: 'cation', charge: 3, stockName: 'catión oro (III)', traditionalName: 'áurico', notes: 'Mayor valencia de Au (+1/+3); raíz aur-.' },
  { id: 'cat_pb2', plainFormula: 'Pb^2+', kind: 'cation', charge: 2, stockName: 'catión plomo (II)', traditionalName: 'plumboso', notes: 'Raíz latina plumb- (+2/+4).' },
  { id: 'cat_pb4', plainFormula: 'Pb^4+', kind: 'cation', charge: 4, stockName: 'catión plomo (IV)', traditionalName: 'plúmbico', notes: 'Raíz latina plumb- (+2/+4).' },
  { id: 'cat_sn2', plainFormula: 'Sn^2+', kind: 'cation', charge: 2, stockName: 'catión estaño (II)', traditionalName: 'estannoso', notes: 'Raíz latina estann- (+2/+4).' },
  { id: 'cat_sn4', plainFormula: 'Sn^4+', kind: 'cation', charge: 4, stockName: 'catión estaño (IV)', traditionalName: 'estánnico', notes: 'Raíz latina estann- (+2/+4).' },
  { id: 'cat_co2', plainFormula: 'Co^2+', kind: 'cation', charge: 2, stockName: 'catión cobalto (II)', traditionalName: 'cobaltoso', notes: '¡Cuidado en fórmulas: Co ≠ CO!' },
  { id: 'cat_co3', plainFormula: 'Co^3+', kind: 'cation', charge: 3, stockName: 'catión cobalto (III)', traditionalName: 'cobáltico', notes: 'Mayor valencia de cobalto (+2/+3).' },
  { id: 'cat_cr2', plainFormula: 'Cr^2+', kind: 'cation', charge: 2, stockName: 'catión cromo (II)', traditionalName: 'cromoso', notes: 'Estado básico inferior del cromo.' },
  { id: 'cat_cr3', plainFormula: 'Cr^3+', kind: 'cation', charge: 3, stockName: 'catión cromo (III)', traditionalName: 'crómico', notes: 'Catión crómico anfótero (+3).' },
  { id: 'cat_mn2', plainFormula: 'Mn^2+', kind: 'cation', charge: 2, stockName: 'catión manganeso (II)', traditionalName: 'manganoso', notes: 'En +6/+7 actúa formando aniones oxigenados.' },
  { id: 'an_h', plainFormula: 'H-', kind: 'anion', charge: -1, stockName: 'anión hidruro', traditionalName: 'hidruro', notes: 'Presente exclusivamente en hidruros metálicos.' },
  { id: 'an_f', plainFormula: 'F-', kind: 'anion', charge: -1, stockName: 'anión fluoruro', traditionalName: 'fluoruro', notes: 'Elemento más electronegativo (χ = 3.98).' },
  { id: 'an_cl', plainFormula: 'Cl-', kind: 'anion', charge: -1, stockName: 'anión cloruro', traditionalName: 'cloruro', notes: 'Del ácido clorhídrico HCl(ac).' },
  { id: 'an_br', plainFormula: 'Br-', kind: 'anion', charge: -1, stockName: 'anión bromuro', traditionalName: 'bromuro', notes: 'Halogenuro de valencia -1.' },
  { id: 'an_i', plainFormula: 'I-', kind: 'anion', charge: -1, stockName: 'anión yoduro', traditionalName: 'yoduro', notes: 'Halogenuro de valencia -1.' },
  { id: 'an_o', plainFormula: 'O^2-', kind: 'anion', charge: -2, stockName: 'anión óxido', traditionalName: 'óxido', notes: 'Base de óxidos metálicos y anhídridos (-2).' },
  { id: 'an_s', plainFormula: 'S^2-', kind: 'anion', charge: -2, stockName: 'anión sulfuro', traditionalName: 'sulfuro', notes: 'Calcogenuro -2 del H₂S(ac).' },
  { id: 'an_se', plainFormula: 'Se^2-', kind: 'anion', charge: -2, stockName: 'anión seleniuro', traditionalName: 'seleniuro', notes: 'Calcogenuro -2 del selenio.' },
  { id: 'an_te', plainFormula: 'Te^2-', kind: 'anion', charge: -2, stockName: 'anión telururo', traditionalName: 'telururo', notes: 'Calcogenuro -2 del teluro.' },
  { id: 'an_n', plainFormula: 'N^3-', kind: 'anion', charge: -3, stockName: 'anión nitruro', traditionalName: 'nitruro', notes: 'Anión trivalente del nitrógeno.' },
  { id: 'an_p', plainFormula: 'P^3-', kind: 'anion', charge: -3, stockName: 'anión fosfuro', traditionalName: 'fosfuro', notes: 'Anión trivalente del fósforo.' },
];

export const TRADITIONAL_VALENCE_TABLE: ReadonlyArray<{
  valencesCount: string;
  lowest: string;
  lowMid: string;
  highMid: string;
  highest: string;
  example: string;
}> = [
  { valencesCount: '1 estado', lowest: '-ico (o de + metal)', lowMid: '—', highMid: '—', highest: '—', example: 'Sodio (+1): óxido de sodio' },
  { valencesCount: '2 estados', lowest: '-oso', lowMid: '—', highMid: '—', highest: '-ico', example: 'Fe (+2, +3): ferroso / férrico' },
  { valencesCount: '3 estados', lowest: 'hipo-...-oso', lowMid: '-oso', highMid: '—', highest: '-ico', example: 'S (+2, +4, +6): hiposulfuroso / sulfuroso / sulfúrico' },
  { valencesCount: '4 estados', lowest: 'hipo-...-oso', lowMid: '-oso', highMid: '-ico', highest: 'per-...-ico', example: 'Cl (+1, +3, +5, +7): hipocloroso / cloroso / clórico / perclórico' },
];

export const ACID_TO_SALT_SUFFIXES: ReadonlyArray<{ acid: string; salt: string; example: string }> = [
  { acid: '-oso', salt: '-ito', example: 'Ácido nitroso (HNO₂) → Nitrito (NO₂⁻)' },
  { acid: '-ico', salt: '-ato', example: 'Ácido sulfúrico (H₂SO₄) → Sulfato (SO₄²⁻)' },
  { acid: '-hídrico', salt: '-uro', example: 'Ácido clorhídrico (HCl) → Cloruro (Cl⁻)' },
];

function mustAST(plain: string, fallback: () => CompoundAST): CompoundAST {
  return buildKnownCompoundAST(plain) || fallback();
}

export const CURRICULUM_SECTIONS: readonly CurriculumSection[] = [
  // NIVEL 1: BINARIOS
  {
    id: 'oxides_basic',
    level: 'level_1',
    title: '1. Óxidos básicos (metálicos)',
    subtitle: 'Metal (+n) + Oxígeno (-2)',
    formulaPattern: 'M₂Oₙ (simplificado por MCD)',
    keyRules: [
      'El metal se escribe a la izquierda y el oxígeno a la derecha con estado de oxidación -2.',
      'Se cruzan las valencias y se simplifican entre 2 cuando la valencia del metal es par (ej. Fe₂O₂ → FeO).',
      'En Tradicional recuerda las raíces latinas (ferr-, cupr-, plumb-, aur-, estann-).',
    ],
    interactiveExamples: [
      mustAST('Fe2O3', () => buildBinaryOxideAST('Fe', 3, 'oxide_basic')),
      mustAST('FeO', () => buildBinaryOxideAST('Fe', 2, 'oxide_basic')),
      mustAST('Cu2O', () => buildBinaryOxideAST('Cu', 1, 'oxide_basic')),
      mustAST('CoO', () => buildBinaryOxideAST('Co', 2, 'oxide_basic')),
    ],
    practiceFamily: 'oxide_basic',
  },
  {
    id: 'oxides_acid',
    level: 'level_1',
    title: '2. Óxidos ácidos (anhídridos) y óxidos neutros',
    subtitle: 'No metal (o Cr⁺⁶, Mn⁺⁷) + Oxígeno (-2)',
    formulaPattern: 'X₂Oₙ (simplificado) · Excepciones: CO, NO, N₂O, NO₂',
    keyRules: [
      'En Tradicional cambian "óxido" por "anhídrido" (ej. SO₃ = anhídrido sulfúrico).',
      'En Sistemática IUPAC nunca se dice "monocarbono" ni se duplica "mono-" en el segundo elemento (CO₂ = dióxido de carbono).',
      'Los óxidos neutros (CO, NO, N₂O, NO₂) no forman oxácidos y se nombran por Sistemática o Stock.',
    ],
    interactiveExamples: [
      mustAST('SO3', () => buildBinaryOxideAST('S', 6, 'oxide_acid')),
      mustAST('CO2', () => buildBinaryOxideAST('C', 4, 'oxide_acid')),
      mustAST('CO', () => buildBinaryOxideAST('C', 2, 'oxide_neutral')),
      mustAST('OF2', () => buildKnownCompoundAST('OF2')!),
    ],
    practiceFamily: 'oxide_acid',
  },
  {
    id: 'peroxides_superoxides',
    level: 'level_1',
    title: '3. Peróxidos y Superóxidos',
    subtitle: 'Grupo peroxo O₂²⁻ (-1) y superoxo O₂⁻ (-1/2)',
    formulaPattern: 'M₂(O₂)ₙ · ¡NUNCA simplificar el 2 interno del O₂!',
    keyRules: [
      'En peróxidos hay un enlace O–O indivisible: H₂O₂ y Na₂O₂ conservan sus subíndices 2.',
      'Con metales +2 se simplifica el coeficiente externo: Ba₂(O₂)₂ → BaO₂.',
      'En superóxidos (KO₂) el ion O₂⁻ tiene carga -1 y estado promedio del oxígeno -1/2.',
    ],
    interactiveExamples: [
      mustAST('H2O2', () => buildKnownCompoundAST('H2O2')!),
      mustAST('Na2O2', () => buildKnownCompoundAST('Na2O2')!),
      mustAST('BaO2', () => buildKnownCompoundAST('BaO2')!),
      mustAST('KO2', () => buildKnownCompoundAST('KO2')!),
    ],
    practiceFamily: 'peroxide',
  },
  {
    id: 'hydrides_and_hydracids',
    level: 'level_1',
    title: '4. Hidruros metálicos, Hidrácidos e Hidruros volátiles',
    subtitle: 'Metal + H(-1) vs. H(+1) + No metal',
    formulaPattern: 'MHₙ · HX(g)/(ac) · NH₃, PH₃, CH₄',
    keyRules: [
      'Hidruros metálicos: H tiene estado -1 a la derecha (NaH, CaH₂).',
      'Hidrácidos (Grupos 16 y 17): en gas (g) terminan en "-uro de hidrógeno"; en agua (ac) forman "ácido ...-hídrico".',
      'Hidruros volátiles (Grupos 13–15): conservan nombres IUPAC modernos y triviales (amoníaco/azano NH₃, fosfano PH₃, metano CH₄).',
    ],
    interactiveExamples: [
      mustAST('NaH', () => buildHydrideAST('Na', 1, 'hydride_metal')),
      mustAST('HCl(g)', () => buildHydracidAST('Cl', 'g')),
      mustAST('HCl(ac)', () => buildHydracidAST('Cl', 'ac')),
      mustAST('NH3', () => buildHydrideAST('N', -3, 'hydride_volatile')),
    ],
    practiceFamily: 'hydracid',
  },
  {
    id: 'binary_salts',
    level: 'level_1',
    title: '5. Sales binarias y compuestos entre no metales',
    subtitle: 'Catión (+n) + Anión no metálico (-m)',
    formulaPattern: 'MₘXₙ (sufijo -uro en el elemento más electronegativo)',
    keyRules: [
      'El elemento más electronegativo va a la derecha y lleva el sufijo "-uro" (cloruro, sulfuro, nitruro).',
      'Entre dos no metales (CCl₄), se ordena por electronegatividad creciente según tabla IUPAC.',
    ],
    interactiveExamples: [
      mustAST('FeCl3', () => buildBinarySaltAST('Fe', 3, 'Cl', 1, false)),
      mustAST('NaCl', () => buildBinarySaltAST('Na', 1, 'Cl', 1, false)),
      mustAST('CCl4', () => buildBinarySaltAST('C', 4, 'Cl', 1, true)),
    ],
    practiceFamily: 'binary_salt',
  },

  // NIVEL 2: TERNARIOS
  {
    id: 'hydroxides',
    level: 'level_2',
    title: '6. Hidróxidos (bases)',
    subtitle: 'Catión metálico (+n) + Ion hidróxido OH⁻ (-1)',
    formulaPattern: 'M(OH)ₙ',
    keyRules: [
      'Cuando la valencia del metal es mayor que 1, es obligatorio encerrar OH entre paréntesis: Al(OH)₃, Cu(OH)₂.',
      'Se nombran con "Hidróxido de..." (Stock/Sistemática) o "Hidróxido ...-oso/-ico" (Tradicional).',
    ],
    interactiveExamples: [
      mustAST('Fe(OH)3', () => buildHydroxideAST('Fe', 3)),
      mustAST('Cu(OH)2', () => buildHydroxideAST('Cu', 2)),
      mustAST('Al(OH)3', () => buildHydroxideAST('Al', 3)),
    ],
    practiceFamily: 'hydroxide',
  },
  {
    id: 'oxoacids_simple',
    level: 'level_2',
    title: '7. Oxácidos simples: Método Óxido + H₂O y Método Rápido',
    subtitle: 'H(+1) + No metal / Cr(+6), Mn(+7) + O(-2)',
    formulaPattern: 'HₐXOᵧ · (Óxido ácido + H₂O) o Método de Paridad',
    keyRules: [
      'Método tradicional (Óxido ácido + H₂O): suma ambos reactivos y simplifica si los 3 subíndices son pares (ej. N₂O₅ + H₂O → H₂N₂O₆ → HNO₃; SO₃ + H₂O → H₂SO₄).',
      'Método rápido por carga del oxoanión (paridad de x): si el estado de oxidación x del átomo central es IMPAR lleva 1 H y O = (x + 1)/2 (ej. Cl⁺⁵ → HClO₃); si es PAR lleva 2 H y O = (x + 2)/2 (ej. S⁺⁶ → H₂SO₄).',
      'Para verificar x desde la fórmula HₐXᵦOᵧ aplica la suma algebraica: a(+1) + b(x) + c(-2) = 0.',
    ],
    interactiveExamples: [
      mustAST('H2SO4', () => buildKnownCompoundAST('H2SO4')!),
      mustAST('HNO3', () => buildKnownCompoundAST('HNO3')!),
      mustAST('HMnO4', () => buildKnownCompoundAST('HMnO4')!),
    ],
    practiceFamily: 'oxoacid',
  },
  {
    id: 'oxoacids_special_poly',
    level: 'level_2',
    title: '8. Oxácidos especiales (meta-, piro-, orto-) y Polioxácidos',
    subtitle: 'Grado de hidratación (+1, +2, +3 H₂O) y condensación (di-, tri-, tetra-)',
    formulaPattern: 'HPO₃ (meta) · H₄P₂O₇ (piro/di) · H₃PO₄ (orto) · H₂Cr₂O₇ · H₂S₂O₇',
    keyRules: [
      'Serie P, As, Sb (+3, +5) y B (+3): +1 H₂O → meta- (HPO₃); +2 H₂O → piro- o di- (H₄P₂O₇); +3 H₂O → orto- (H₃PO₄, H₃AsO₄, H₃BO₃). Por convención, "orto-" suele omitirse (ácido fosfórico ≡ ácido ortofosfórico).',
      'Silicio (+4): +1 H₂O → ácido metasilícico (H₂SiO₃); +2 H₂O → ácido ortosilícico (H₄SiO₄).',
      'Polioxácidos (di-, tri-, tetra-): condensan varias moléculas de oxoácido eliminando agua (H₂Cr₂O₇ dicrómico, H₂S₂O₇ disulfúrico, H₂S₃O₁₀ trisulfúrico, H₂B₄O₇ tetrabórico).',
    ],
    interactiveExamples: [
      mustAST('H3PO4', () => buildKnownCompoundAST('H3PO4')!),
      mustAST('HPO3', () => buildKnownCompoundAST('HPO3')!),
      mustAST('H4P2O7', () => buildKnownCompoundAST('H4P2O7')!),
      mustAST('H2Cr2O7', () => buildKnownCompoundAST('H2Cr2O7')!),
      mustAST('H2S2O7', () => buildKnownCompoundAST('H2S2O7')!),
    ],
    practiceFamily: 'oxoacid_special',
  },
  {
    id: 'oxosalts',
    level: 'level_2',
    title: '9. Oxisales neutras y prefijos bis-, tris-, tetrakis-',
    subtitle: 'Catión (+n) + Oxoanión (-m)',
    formulaPattern: 'Mₘ(XOᵧ)ₙ',
    keyRules: [
      'Cambia "-oso → -ito" y "-ico → -ato" conservando "hipo-" o "per-" (ej. perclórico → perclorato).',
      'En Sistemática IUPAC, si el anión ya contiene di-/tri-/tetra-, el subíndice externo usa bis- (2), tris- (3), tetrakis- (4).',
      'Cr(+6) y Mn(+7) forman oxisales muy evaluadas: KMnO₄ (permanganato) y K₂Cr₂O₇ (dicromato).',
    ],
    interactiveExamples: [
      mustAST('Fe2(SO4)3', () => buildOxosaltOrAcidSaltAST('Fe', 3, 'so4')),
      mustAST('Ca(ClO2)2', () => buildOxosaltOrAcidSaltAST('Ca', 2, 'clo2')),
      mustAST('KMnO4', () => buildOxosaltOrAcidSaltAST('K', 1, 'mno4')),
      mustAST('K2Cr2O7', () => buildOxosaltOrAcidSaltAST('K', 1, 'cr2o7')),
    ],
    practiceFamily: 'oxosalt',
  },

  // NIVEL 3: CUATERNARIOS Y ESPECIALES
  {
    id: 'acid_basic_double_salts',
    level: 'level_3',
    title: '10. Sales ácidas (bi-), Sales básicas y Sales dobles',
    subtitle: 'Sustitución parcial de H⁺ / presencia de OH⁻ / doble catión',
    formulaPattern: 'MHXOᵧ · M(OH)X · M₁M₂(XOᵧ)ₙ',
    keyRules: [
      'Sales ácidas: anteponen "hidrogeno-" o "dihidrogeno-" (IUPAC). En polipróticos de 2 H sustituibles se acepta "bi-" (NaHCO₃ = bicarbonato de sodio).',
      'Sales básicas: intercalan "hidróxido" o "básico" manteniendo la suma de cargas igual a 0 (Cu(OH)Cl).',
      'Sales dobles: ordenan los dos cationes alfabéticamente en español ("de aluminio y potasio", KAl(SO₄)₂).',
    ],
    interactiveExamples: [
      mustAST('NaHCO3', () => buildOxosaltOrAcidSaltAST('Na', 1, 'hco3')),
      mustAST('KH2PO4', () => buildOxosaltOrAcidSaltAST('K', 1, 'h2po4')),
      mustAST('Cu(OH)Cl', () => buildKnownCompoundAST('Cu(OH)Cl')!),
      mustAST('KAl(SO4)2', () => buildKnownCompoundAST('KAl(SO4)2')!),
    ],
    practiceFamily: 'acid_salt',
  },
  {
    id: 'hydrates_thio_peroxo',
    level: 'level_3',
    title: '11. Hidratos, Tioácidos / Tiosales y Peroxoácidos',
    subtitle: 'Agua de cristalización (·nH₂O), sustitución por S (tio-) y puente peroxo (-O-O-)',
    formulaPattern: 'Sal·nH₂O · H₂S₂O₃ · H₂SO₅',
    keyRules: [
      'Compuestos hidratados: añaden el prefijo multiplicativo del agua tras el punto medio (·5H₂O = pentahidratado).',
      'Tioácidos y tiosales: reemplazan un O²⁻ por un S²⁻ (H₂SO₄ → H₂S₂O₃ ácido tiosulfúrico; Na₂S₂O₃ tiosulfato de sodio).',
      'Peroxoácidos: reemplazan un grupo oxo por un enlace peroxo (H₂SO₄ → H₂SO₅ ácido peroxosulfúrico).',
    ],
    interactiveExamples: [
      mustAST('CuSO4·5H2O', () => buildKnownCompoundAST('CuSO4·5H2O')!),
      mustAST('Na2S2O3', () => buildKnownCompoundAST('Na2S2O3')!),
      mustAST('H2S2O3', () => buildKnownCompoundAST('H2S2O3')!),
      mustAST('H2SO5', () => buildKnownCompoundAST('H2SO5')!),
    ],
    practiceFamily: 'hydrate',
  },
];

