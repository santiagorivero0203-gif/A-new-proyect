/**
 * ==============================================================================
 * MOTOR ESTEQUIOMÉTRICO DE NOMENCLATURA INORGÁNICA
 * ==============================================================================
 * Genera variantes deterministas para dominar los 3 sistemas de nomenclatura
 * (Stock, IUPAC sistemática y Tradicional), escritura directa de fórmulas
 * mediante cruce de valencias (simplificado por MCD) y deducción del estado
 * de oxidación del átomo central ($\sum$ cargas = 0).
 * ==============================================================================
 */

import { buildBreakdownForMasterySpec } from '../../lib/chemistry/pedagogicalBreakdown.ts';
import type {
  MasteryDifficulty,
  MasteryExerciseVariant,
  NomenclatureSystem,
} from '../../types/masteryEngine.types.ts';
import {
  buildFourOptions,
  formatHumanChemicalFormula,
  gcd,
  hashSeed,
  pickDistractors,
} from './seededRandom.ts';

export type CompoundFamily =
  | 'Sustancia simple'
  | 'Óxido metálico'
  | 'Óxido no metálico (Anhídrido)'
  | 'Peróxido'
  | 'Hidróxido'
  | 'Hidruro metálico'
  | 'Hidruro covalente'
  | 'Hidrácido'
  | 'Sal binaria'
  | 'Oxoácido'
  | 'Oxisal'
  | 'Oxisal ácida'
  | 'Sal hidratada';

/**
 * Ítem oficial de diagnóstico y corrección de fórmulas mal escritas (Hojas 2 y 3 PQ1 UCV).
 */
export interface FormulaDiagnosticSpec {
  id: string;
  sourceLabel: string;
  givenFormulaPlain: string;
  givenFormulaLatex: string;
  isValid: boolean;
  correctedFormulaPlain: string;
  correctedFormulaLatex: string;
  acceptedNames: string[];
  officialName: string;
  justification: string;
  distractorFormulas: Array<{ plain: string; latex: string }>;
}

/**
 * Definición verificada de un compuesto químico inorgánico.
 */
export interface InorganicCompoundSpec {
  id: string;
  formulaPlain: string;
  formulaLatex: string;
  family: CompoundFamily;
  difficulty: MasteryDifficulty;
  stockName: string;
  iupacName: string;
  traditionalName: string;
  centralSymbol: string;
  centralElementName: string;
  centralOxidationState: number;
  chargeBalanceLatex: string;
}

const GREEK_PREFIXES: Record<number, string> = {
  1: 'mono',
  2: 'di',
  3: 'tri',
  4: 'tetra',
  5: 'penta',
  6: 'hexa',
  7: 'hepta',
};

const ROMAN_NUMERALS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI',
  7: 'VII',
};

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Constructor estequiométrico de óxidos binarios $E_a O_b$ con simplificación por MCD.
 */
function buildBinaryOxide(params: {
  symbol: string;
  elementName: string;
  elementGenitive: string;
  ox: number;
  traditionalName: string;
  isNonMetal?: boolean;
  hasSingleValence?: boolean;
  difficulty?: MasteryDifficulty;
}): InorganicCompoundSpec {
  const {
    symbol,
    elementName,
    elementGenitive,
    ox,
    traditionalName,
    isNonMetal = false,
    hasSingleValence = false,
    difficulty = 'Básico',
  } = params;

  const divisor = gcd(ox, 2);
  const subElem = 2 / divisor;
  const subO = ox / divisor;

  const elemSubPlain = subElem > 1 ? String(subElem) : '';
  const oSubPlain = subO > 1 ? String(subO) : '';
  const formulaPlain = `${symbol}${elemSubPlain}O${oSubPlain}`;

  const elemSubTex = subElem > 1 ? `_${subElem}` : '';
  const oSubTex = subO > 1 ? `_${subO}` : '';
  const formulaLatex = `\\mathrm{${symbol}${elemSubTex}O${oSubTex}}`;

  const prefixO = subO === 1 ? 'Monóxido' : `${capitalize(GREEK_PREFIXES[subO] ?? '')}óxido`;
  const prefixElem = subElem > 1 ? `${GREEK_PREFIXES[subElem] ?? ''}${elementGenitive}` : elementGenitive;
  const iupacName = `${prefixO} de ${prefixElem}`;

  const stockName = hasSingleValence
    ? `Óxido de ${elementGenitive}`
    : `Óxido de ${elementGenitive} (${ROMAN_NUMERALS[ox]})`;

  const chargeBalanceLatex = `${subElem}(+${ox}) + ${subO}(-2) = 0`;

  return {
    id: `ox-${symbol.toLowerCase()}-${ox}`,
    formulaPlain,
    formulaLatex,
    family: isNonMetal ? 'Óxido no metálico (Anhídrido)' : 'Óxido metálico',
    difficulty,
    stockName,
    iupacName,
    traditionalName,
    centralSymbol: symbol,
    centralElementName: elementName,
    centralOxidationState: ox,
    chargeBalanceLatex,
  };
}

/**
 * Constructor estequiométrico de hidróxidos $M(OH)_n$.
 */
function buildHydroxide(params: {
  symbol: string;
  elementName: string;
  elementGenitive: string;
  ox: number;
  traditionalName: string;
  hasSingleValence?: boolean;
  difficulty?: MasteryDifficulty;
}): InorganicCompoundSpec {
  const {
    symbol,
    elementName,
    elementGenitive,
    ox,
    traditionalName,
    hasSingleValence = false,
    difficulty = 'Básico',
  } = params;

  const formulaPlain = ox === 1 ? `${symbol}OH` : `${symbol}(OH)${ox}`;
  const formulaLatex = ox === 1 ? `\\mathrm{${symbol}OH}` : `\\mathrm{${symbol}(OH)_${ox}}`;
  const iupacPrefix = ox === 1 ? 'Monohidróxido' : `${capitalize(GREEK_PREFIXES[ox] ?? '')}hidróxido`;
  const iupacName = `${iupacPrefix} de ${elementGenitive}`;
  const stockName = hasSingleValence
    ? `Hidróxido de ${elementGenitive}`
    : `Hidróxido de ${elementGenitive} (${ROMAN_NUMERALS[ox]})`;

  return {
    id: `oh-${symbol.toLowerCase()}-${ox}`,
    formulaPlain,
    formulaLatex,
    family: 'Hidróxido',
    difficulty,
    stockName,
    iupacName,
    traditionalName,
    centralSymbol: symbol,
    centralElementName: elementName,
    centralOxidationState: ox,
    chargeBalanceLatex: `(+${ox}) + ${ox}(-1) = 0`,
  };
}

/**
 * Catálogo verificado de compuestos inorgánicos reales (óxidos, hidróxidos, hidruros, sales y oxoácidos).
 */
export const INORGANIC_COMPOUNDS_CATALOG: readonly InorganicCompoundSpec[] = [
  // 1. Óxidos metálicos (básicos)
  buildBinaryOxide({ symbol: 'Li', elementName: 'Litio', elementGenitive: 'litio', ox: 1, traditionalName: 'Óxido lítico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'Na', elementName: 'Sodio', elementGenitive: 'sodio', ox: 1, traditionalName: 'Óxido sódico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'K', elementName: 'Potasio', elementGenitive: 'potasio', ox: 1, traditionalName: 'Óxido potásico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'Mg', elementName: 'Magnesio', elementGenitive: 'magnesio', ox: 2, traditionalName: 'Óxido magnésico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'Ca', elementName: 'Calcio', elementGenitive: 'calcio', ox: 2, traditionalName: 'Óxido cálcico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'Ba', elementName: 'Bario', elementGenitive: 'bario', ox: 2, traditionalName: 'Óxido bárico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'Al', elementName: 'Aluminio', elementGenitive: 'aluminio', ox: 3, traditionalName: 'Óxido alumínico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'Zn', elementName: 'Zinc', elementGenitive: 'zinc', ox: 2, traditionalName: 'Óxido cíncico', hasSingleValence: true }),
  buildBinaryOxide({ symbol: 'Ag', elementName: 'Plata', elementGenitive: 'plata', ox: 1, traditionalName: 'Óxido argéntico', hasSingleValence: true, difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Fe', elementName: 'Hierro', elementGenitive: 'hierro', ox: 2, traditionalName: 'Óxido ferroso' }),
  buildBinaryOxide({ symbol: 'Fe', elementName: 'Hierro', elementGenitive: 'hierro', ox: 3, traditionalName: 'Óxido férrico' }),
  buildBinaryOxide({ symbol: 'Cu', elementName: 'Cobre', elementGenitive: 'cobre', ox: 1, traditionalName: 'Óxido cuproso', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Cu', elementName: 'Cobre', elementGenitive: 'cobre', ox: 2, traditionalName: 'Óxido cúprico', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Pb', elementName: 'Plomo', elementGenitive: 'plomo', ox: 2, traditionalName: 'Óxido plumboso', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Pb', elementName: 'Plomo', elementGenitive: 'plomo', ox: 4, traditionalName: 'Óxido plúmbico', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Sn', elementName: 'Estaño', elementGenitive: 'estaño', ox: 2, traditionalName: 'Óxido estannoso', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Sn', elementName: 'Estaño', elementGenitive: 'estaño', ox: 4, traditionalName: 'Óxido estánnico', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Cr', elementName: 'Cromo', elementGenitive: 'cromo', ox: 2, traditionalName: 'Óxido cromoso', difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'Cr', elementName: 'Cromo', elementGenitive: 'cromo', ox: 3, traditionalName: 'Óxido crómico', difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'Ni', elementName: 'Níquel', elementGenitive: 'níquel', ox: 2, traditionalName: 'Óxido niqueloso', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Ni', elementName: 'Níquel', elementGenitive: 'níquel', ox: 3, traditionalName: 'Óxido niquélico', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Co', elementName: 'Cobalto', elementGenitive: 'cobalto', ox: 2, traditionalName: 'Óxido cobaltoso', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Co', elementName: 'Cobalto', elementGenitive: 'cobalto', ox: 3, traditionalName: 'Óxido cobáltico', difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Au', elementName: 'Oro', elementGenitive: 'oro', ox: 1, traditionalName: 'Óxido auroso', difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'Au', elementName: 'Oro', elementGenitive: 'oro', ox: 3, traditionalName: 'Óxido áurico', difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'Hg', elementName: 'Mercurio', elementGenitive: 'mercurio', ox: 2, traditionalName: 'Óxido mercúrico', difficulty: 'Intermedio' }),

  // 2. Óxidos no metálicos (anhídridos)
  buildBinaryOxide({ symbol: 'C', elementName: 'Carbono', elementGenitive: 'carbono', ox: 2, traditionalName: 'Anhídrido carbonoso', isNonMetal: true }),
  buildBinaryOxide({ symbol: 'C', elementName: 'Carbono', elementGenitive: 'carbono', ox: 4, traditionalName: 'Anhídrido carbónico', isNonMetal: true }),
  buildBinaryOxide({ symbol: 'N', elementName: 'Nitrógeno', elementGenitive: 'nitrógeno', ox: 3, traditionalName: 'Anhídrido nitroso', isNonMetal: true, difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'N', elementName: 'Nitrógeno', elementGenitive: 'nitrógeno', ox: 5, traditionalName: 'Anhídrido nítrico', isNonMetal: true, difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'S', elementName: 'Azufre', elementGenitive: 'azufre', ox: 4, traditionalName: 'Anhídrido sulfuroso', isNonMetal: true }),
  buildBinaryOxide({ symbol: 'S', elementName: 'Azufre', elementGenitive: 'azufre', ox: 6, traditionalName: 'Anhídrido sulfúrico', isNonMetal: true }),
  buildBinaryOxide({ symbol: 'Cl', elementName: 'Cloro', elementGenitive: 'cloro', ox: 1, traditionalName: 'Anhídrido hipocloroso', isNonMetal: true, difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'Cl', elementName: 'Cloro', elementGenitive: 'cloro', ox: 3, traditionalName: 'Anhídrido cloroso', isNonMetal: true, difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'Cl', elementName: 'Cloro', elementGenitive: 'cloro', ox: 5, traditionalName: 'Anhídrido clórico', isNonMetal: true, difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'Cl', elementName: 'Cloro', elementGenitive: 'cloro', ox: 7, traditionalName: 'Anhídrido perclórico', isNonMetal: true, difficulty: 'Avanzado' }),
  buildBinaryOxide({ symbol: 'P', elementName: 'Fósforo', elementGenitive: 'fósforo', ox: 3, traditionalName: 'Anhídrido fosforoso', isNonMetal: true, difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'P', elementName: 'Fósforo', elementGenitive: 'fósforo', ox: 5, traditionalName: 'Anhídrido fosfórico', isNonMetal: true, difficulty: 'Intermedio' }),
  buildBinaryOxide({ symbol: 'Si', elementName: 'Silicio', elementGenitive: 'silicio', ox: 4, traditionalName: 'Anhídrido silícico', isNonMetal: true, hasSingleValence: true, difficulty: 'Intermedio' }),

  // 3. Hidróxidos
  buildHydroxide({ symbol: 'Na', elementName: 'Sodio', elementGenitive: 'sodio', ox: 1, traditionalName: 'Hidróxido sódico', hasSingleValence: true }),
  buildHydroxide({ symbol: 'K', elementName: 'Potasio', elementGenitive: 'potasio', ox: 1, traditionalName: 'Hidróxido potásico', hasSingleValence: true }),
  buildHydroxide({ symbol: 'Mg', elementName: 'Magnesio', elementGenitive: 'magnesio', ox: 2, traditionalName: 'Hidróxido magnésico', hasSingleValence: true }),
  buildHydroxide({ symbol: 'Ca', elementName: 'Calcio', elementGenitive: 'calcio', ox: 2, traditionalName: 'Hidróxido cálcico', hasSingleValence: true }),
  buildHydroxide({ symbol: 'Al', elementName: 'Aluminio', elementGenitive: 'aluminio', ox: 3, traditionalName: 'Hidróxido alumínico', hasSingleValence: true }),
  buildHydroxide({ symbol: 'Fe', elementName: 'Hierro', elementGenitive: 'hierro', ox: 2, traditionalName: 'Hidróxido ferroso', difficulty: 'Intermedio' }),
  buildHydroxide({ symbol: 'Fe', elementName: 'Hierro', elementGenitive: 'hierro', ox: 3, traditionalName: 'Hidróxido férrico', difficulty: 'Intermedio' }),
  buildHydroxide({ symbol: 'Cu', elementName: 'Cobre', elementGenitive: 'cobre', ox: 1, traditionalName: 'Hidróxido cuproso', difficulty: 'Intermedio' }),
  buildHydroxide({ symbol: 'Cu', elementName: 'Cobre', elementGenitive: 'cobre', ox: 2, traditionalName: 'Hidróxido cúprico', difficulty: 'Intermedio' }),
  buildHydroxide({ symbol: 'Zn', elementName: 'Zinc', elementGenitive: 'zinc', ox: 2, traditionalName: 'Hidróxido cíncico', hasSingleValence: true }),
  buildHydroxide({ symbol: 'Pb', elementName: 'Plomo', elementGenitive: 'plomo', ox: 2, traditionalName: 'Hidróxido plumboso', difficulty: 'Avanzado' }),
  buildHydroxide({ symbol: 'Pb', elementName: 'Plomo', elementGenitive: 'plomo', ox: 4, traditionalName: 'Hidróxido plúmbico', difficulty: 'Avanzado' }),

  // 4. Hidruros metálicos e Hidrácidos
  {
    id: 'hyd-nah',
    formulaPlain: 'NaH',
    formulaLatex: '\\mathrm{NaH}',
    family: 'Hidruro metálico',
    difficulty: 'Básico',
    stockName: 'Hidruro de sodio',
    iupacName: 'Monohidruro de sodio',
    traditionalName: 'Hidruro sódico',
    centralSymbol: 'Na',
    centralElementName: 'Sodio',
    centralOxidationState: 1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'hyd-cah2',
    formulaPlain: 'CaH2',
    formulaLatex: '\\mathrm{CaH_2}',
    family: 'Hidruro metálico',
    difficulty: 'Básico',
    stockName: 'Hidruro de calcio',
    iupacName: 'Dihidruro de calcio',
    traditionalName: 'Hidruro cálcico',
    centralSymbol: 'Ca',
    centralElementName: 'Calcio',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  {
    id: 'hyd-alh3',
    formulaPlain: 'AlH3',
    formulaLatex: '\\mathrm{AlH_3}',
    family: 'Hidruro metálico',
    difficulty: 'Intermedio',
    stockName: 'Hidruro de aluminio',
    iupacName: 'Trihidruro de aluminio',
    traditionalName: 'Hidruro alumínico',
    centralSymbol: 'Al',
    centralElementName: 'Aluminio',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+3) + 3(-1) = 0',
  },
  {
    id: 'hyd-feh3',
    formulaPlain: 'FeH3',
    formulaLatex: '\\mathrm{FeH_3}',
    family: 'Hidruro metálico',
    difficulty: 'Intermedio',
    stockName: 'Hidruro de hierro (III)',
    iupacName: 'Trihidruro de hierro',
    traditionalName: 'Hidruro férrico',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+3) + 3(-1) = 0',
  },
  {
    id: 'acid-hcl',
    formulaPlain: 'HCl',
    formulaLatex: '\\mathrm{HCl}',
    family: 'Hidrácido',
    difficulty: 'Básico',
    stockName: 'Cloruro de hidrógeno',
    iupacName: 'Monocloruro de hidrógeno',
    traditionalName: 'Ácido clorhídrico (ac)',
    centralSymbol: 'Cl',
    centralElementName: 'Cloro',
    centralOxidationState: -1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'acid-hbr',
    formulaPlain: 'HBr',
    formulaLatex: '\\mathrm{HBr}',
    family: 'Hidrácido',
    difficulty: 'Básico',
    stockName: 'Bromuro de hidrógeno',
    iupacName: 'Monobromuro de hidrógeno',
    traditionalName: 'Ácido bromhídrico (ac)',
    centralSymbol: 'Br',
    centralElementName: 'Bromo',
    centralOxidationState: -1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'acid-h2s',
    formulaPlain: 'H2S',
    formulaLatex: '\\mathrm{H_2S}',
    family: 'Hidrácido',
    difficulty: 'Intermedio',
    stockName: 'Sulfuro de hidrógeno',
    iupacName: 'Sulfuro de dihidrógeno',
    traditionalName: 'Ácido sulfhídrico (ac)',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: -2,
    chargeBalanceLatex: '2(+1) + (-2) = 0',
  },

  // 5. Sales binarias
  {
    id: 'salt-nacl',
    formulaPlain: 'NaCl',
    formulaLatex: '\\mathrm{NaCl}',
    family: 'Sal binaria',
    difficulty: 'Básico',
    stockName: 'Cloruro de sodio',
    iupacName: 'Monocloruro de sodio',
    traditionalName: 'Cloruro sódico',
    centralSymbol: 'Na',
    centralElementName: 'Sodio',
    centralOxidationState: 1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'salt-fecl2',
    formulaPlain: 'FeCl2',
    formulaLatex: '\\mathrm{FeCl_2}',
    family: 'Sal binaria',
    difficulty: 'Intermedio',
    stockName: 'Cloruro de hierro (II)',
    iupacName: 'Dicloruro de hierro',
    traditionalName: 'Cloruro ferroso',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  {
    id: 'salt-fecl3',
    formulaPlain: 'FeCl3',
    formulaLatex: '\\mathrm{FeCl_3}',
    family: 'Sal binaria',
    difficulty: 'Intermedio',
    stockName: 'Cloruro de hierro (III)',
    iupacName: 'Tricloruro de hierro',
    traditionalName: 'Cloruro férrico',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+3) + 3(-1) = 0',
  },
  {
    id: 'salt-cus',
    formulaPlain: 'CuS',
    formulaLatex: '\\mathrm{CuS}',
    family: 'Sal binaria',
    difficulty: 'Intermedio',
    stockName: 'Sulfuro de cobre (II)',
    iupacName: 'Monosulfuro de cobre',
    traditionalName: 'Sulfuro cúprico',
    centralSymbol: 'Cu',
    centralElementName: 'Cobre',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (-2) = 0',
  },

  // 6. Oxoácidos y Oxisales clave
  {
    id: 'oxo-hno2',
    formulaPlain: 'HNO2',
    formulaLatex: '\\mathrm{HNO_2}',
    family: 'Oxoácido',
    difficulty: 'Intermedio',
    stockName: 'Ácido dioxonítrico (III)',
    iupacName: 'Hidrogeno(dioxidonitrato)',
    traditionalName: 'Ácido nitroso',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+1) + (+3) + 2(-2) = 0',
  },
  {
    id: 'oxo-hno3',
    formulaPlain: 'HNO3',
    formulaLatex: '\\mathrm{HNO_3}',
    family: 'Oxoácido',
    difficulty: 'Intermedio',
    stockName: 'Ácido trioxonítrico (V)',
    iupacName: 'Hidrogeno(trioxidonitrato)',
    traditionalName: 'Ácido nítrico',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: 5,
    chargeBalanceLatex: '(+1) + (+5) + 3(-2) = 0',
  },
  {
    id: 'oxo-h2so3',
    formulaPlain: 'H2SO3',
    formulaLatex: '\\mathrm{H_2SO_3}',
    family: 'Oxoácido',
    difficulty: 'Intermedio',
    stockName: 'Ácido trioxosulfúrico (IV)',
    iupacName: 'Dihidrogeno(trioxidosulfato)',
    traditionalName: 'Ácido sulfuroso',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: 4,
    chargeBalanceLatex: '2(+1) + (+4) + 3(-2) = 0',
  },
  {
    id: 'oxo-h2so4',
    formulaPlain: 'H2SO4',
    formulaLatex: '\\mathrm{H_2SO_4}',
    family: 'Oxoácido',
    difficulty: 'Intermedio',
    stockName: 'Ácido tetraoxosulfúrico (VI)',
    iupacName: 'Dihidrogeno(tetraoxidosulfato)',
    traditionalName: 'Ácido sulfúrico',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: 6,
    chargeBalanceLatex: '2(+1) + (+6) + 4(-2) = 0',
  },
  {
    id: 'oxo-h2co3',
    formulaPlain: 'H2CO3',
    formulaLatex: '\\mathrm{H_2CO_3}',
    family: 'Oxoácido',
    difficulty: 'Intermedio',
    stockName: 'Ácido trioxocarbónico (IV)',
    iupacName: 'Dihidrogeno(trioxidocarbonato)',
    traditionalName: 'Ácido carbónico',
    centralSymbol: 'C',
    centralElementName: 'Carbono',
    centralOxidationState: 4,
    chargeBalanceLatex: '2(+1) + (+4) + 3(-2) = 0',
  },
  {
    id: 'oxo-h3po4',
    formulaPlain: 'H3PO4',
    formulaLatex: '\\mathrm{H_3PO_4}',
    family: 'Oxoácido',
    difficulty: 'Avanzado',
    stockName: 'Ácido tetraoxofosfórico (V)',
    iupacName: 'Trihidrogeno(tetraoxidofosfato)',
    traditionalName: 'Ácido fosfórico',
    centralSymbol: 'P',
    centralElementName: 'Fósforo',
    centralOxidationState: 5,
    chargeBalanceLatex: '3(+1) + (+5) + 4(-2) = 0',
  },
  {
    id: 'oxo-hclo',
    formulaPlain: 'HClO',
    formulaLatex: '\\mathrm{HClO}',
    family: 'Oxoácido',
    difficulty: 'Avanzado',
    stockName: 'Ácido oxoclórico (I)',
    iupacName: 'Hidrogeno(oxidoclorato)',
    traditionalName: 'Ácido hipocloroso',
    centralSymbol: 'Cl',
    centralElementName: 'Cloro',
    centralOxidationState: 1,
    chargeBalanceLatex: '(+1) + (+1) + (-2) = 0',
  },
  {
    id: 'oxo-hclo4',
    formulaPlain: 'HClO4',
    formulaLatex: '\\mathrm{HClO_4}',
    family: 'Oxoácido',
    difficulty: 'Avanzado',
    stockName: 'Ácido tetraoxoclórico (VII)',
    iupacName: 'Hidrogeno(tetraoxidoclorato)',
    traditionalName: 'Ácido perclórico',
    centralSymbol: 'Cl',
    centralElementName: 'Cloro',
    centralOxidationState: 7,
    chargeBalanceLatex: '(+1) + (+7) + 4(-2) = 0',
  },
  {
    id: 'oxs-caco3',
    formulaPlain: 'CaCO3',
    formulaLatex: '\\mathrm{CaCO_3}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Trioxocarbonato (IV) de calcio',
    iupacName: 'Trioxidocarbonato de calcio',
    traditionalName: 'Carbonato cálcico',
    centralSymbol: 'C',
    centralElementName: 'Carbono',
    centralOxidationState: 4,
    chargeBalanceLatex: '(+2) + (+4) + 3(-2) = 0',
  },
  {
    id: 'oxs-na2so4',
    formulaPlain: 'Na2SO4',
    formulaLatex: '\\mathrm{Na_2SO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Tetraoxosulfato (VI) de sodio',
    iupacName: 'Tetraoxidosulfato de disodio',
    traditionalName: 'Sulfato sódico',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: 6,
    chargeBalanceLatex: '2(+1) + (+6) + 4(-2) = 0',
  },
  {
    id: 'oxs-agno3',
    formulaPlain: 'AgNO3',
    formulaLatex: '\\mathrm{AgNO_3}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Trioxonitrato (V) de plata',
    iupacName: 'Trioxidonitrato de plata',
    traditionalName: 'Nitrato argéntico',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: 5,
    chargeBalanceLatex: '(+1) + (+5) + 3(-2) = 0',
  },
  {
    id: 'oxs-kmno4',
    formulaPlain: 'KMnO4',
    formulaLatex: '\\mathrm{KMnO_4}',
    family: 'Oxisal',
    difficulty: 'Avanzado',
    stockName: 'Permanganato de potasio',
    iupacName: 'Tetraoxidomanganato de potasio',
    traditionalName: 'Permanganato potásico',
    centralSymbol: 'Mn',
    centralElementName: 'Manganeso',
    centralOxidationState: 7,
    chargeBalanceLatex: '(+1) + (+7) + 4(-2) = 0',
  },

  // =========================================================================
  // 7. ANEXOS OFICIALES GUÍA PQI EB (2026) Y PREPARADURÍA 1 (TALLERES 1-3)
  // =========================================================================
  // Sustancias simples y alótropos
  {
    id: 'simp-o3',
    formulaPlain: 'O3',
    formulaLatex: '\\mathrm{O_3}',
    family: 'Sustancia simple',
    difficulty: 'Básico',
    stockName: 'Ozono',
    iupacName: 'Trioxígeno',
    traditionalName: 'Ozono (oxígeno triatómico)',
    centralSymbol: 'O',
    centralElementName: 'Oxígeno',
    centralOxidationState: 0,
    chargeBalanceLatex: '3(0) = 0',
  },
  {
    id: 'simp-p4',
    formulaPlain: 'P4',
    formulaLatex: '\\mathrm{P_4}',
    family: 'Sustancia simple',
    difficulty: 'Intermedio',
    stockName: 'Fósforo blanco',
    iupacName: 'Tetrafósforo',
    traditionalName: 'Fósforo blanco (tetratómico)',
    centralSymbol: 'P',
    centralElementName: 'Fósforo',
    centralOxidationState: 0,
    chargeBalanceLatex: '4(0) = 0',
  },
  {
    id: 'simp-s8',
    formulaPlain: 'S8',
    formulaLatex: '\\mathrm{S_8}',
    family: 'Sustancia simple',
    difficulty: 'Intermedio',
    stockName: 'Azufre rómbico (octoatómico)',
    iupacName: 'Octasufre',
    traditionalName: 'Azufre molecular S8',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: 0,
    chargeBalanceLatex: '8(0) = 0',
  },
  // Hidruros covalentes no ácidos
  {
    id: 'hcov-nh3',
    formulaPlain: 'NH3',
    formulaLatex: '\\mathrm{NH_3}',
    family: 'Hidruro covalente',
    difficulty: 'Básico',
    stockName: 'Amoníaco',
    iupacName: 'Trihidruro de nitrógeno',
    traditionalName: 'Amoníaco (azano)',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: -3,
    chargeBalanceLatex: '(-3) + 3(+1) = 0',
  },
  {
    id: 'hcov-ph3',
    formulaPlain: 'PH3',
    formulaLatex: '\\mathrm{PH_3}',
    family: 'Hidruro covalente',
    difficulty: 'Intermedio',
    stockName: 'Fosfina',
    iupacName: 'Trihidruro de fósforo',
    traditionalName: 'Fosfamina / Fosfina',
    centralSymbol: 'P',
    centralElementName: 'Fósforo',
    centralOxidationState: -3,
    chargeBalanceLatex: '(-3) + 3(+1) = 0',
  },
  {
    id: 'hcov-n2h4',
    formulaPlain: 'N2H4',
    formulaLatex: '\\mathrm{N_2H_4}',
    family: 'Hidruro covalente',
    difficulty: 'Avanzado',
    stockName: 'Hidrazina',
    iupacName: 'Tetrahidruro de dinitrógeno',
    traditionalName: 'Hidracina / Hidrazina',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: -2,
    chargeBalanceLatex: '2(-2) + 4(+1) = 0',
  },
  // Hidruros metálicos oficiales del Taller 1
  {
    id: 'hyd-pbh2',
    formulaPlain: 'PbH2',
    formulaLatex: '\\mathrm{PbH_2}',
    family: 'Hidruro metálico',
    difficulty: 'Intermedio',
    stockName: 'Hidruro de plomo (II)',
    iupacName: 'Dihidruro de plomo',
    traditionalName: 'Hidruro plumboso',
    centralSymbol: 'Pb',
    centralElementName: 'Plomo',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  {
    id: 'hyd-snh4',
    formulaPlain: 'SnH4',
    formulaLatex: '\\mathrm{SnH_4}',
    family: 'Hidruro metálico',
    difficulty: 'Intermedio',
    stockName: 'Hidruro de estaño (IV)',
    iupacName: 'Tetrahidruro de estaño',
    traditionalName: 'Hidruro estánnico',
    centralSymbol: 'Sn',
    centralElementName: 'Estaño',
    centralOxidationState: 4,
    chargeBalanceLatex: '(+4) + 4(-1) = 0',
  },
  // Óxidos especiales y serie del nitrógeno/cloro (Guía PQI EB pág. 4)
  {
    id: 'ox-beo',
    formulaPlain: 'BeO',
    formulaLatex: '\\mathrm{BeO}',
    family: 'Óxido metálico',
    difficulty: 'Básico',
    stockName: 'Óxido de berilio',
    iupacName: 'Monóxido de berilio',
    traditionalName: 'Óxido berílico',
    centralSymbol: 'Be',
    centralElementName: 'Berilio',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (-2) = 0',
  },
  {
    id: 'ox-n2o',
    formulaPlain: 'N2O',
    formulaLatex: '\\mathrm{N_2O}',
    family: 'Óxido no metálico (Anhídrido)',
    difficulty: 'Intermedio',
    stockName: 'Óxido de nitrógeno (I)',
    iupacName: 'Monóxido de dinitrógeno',
    traditionalName: 'Óxido nitroso',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: 1,
    chargeBalanceLatex: '2(+1) + (-2) = 0',
  },
  {
    id: 'ox-no',
    formulaPlain: 'NO',
    formulaLatex: '\\mathrm{NO}',
    family: 'Óxido no metálico (Anhídrido)',
    difficulty: 'Básico',
    stockName: 'Óxido de nitrógeno (II)',
    iupacName: 'Monóxido de nitrógeno',
    traditionalName: 'Óxido nítrico',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (-2) = 0',
  },
  {
    id: 'ox-n2o4',
    formulaPlain: 'N2O4',
    formulaLatex: '\\mathrm{N_2O_4}',
    family: 'Óxido no metálico (Anhídrido)',
    difficulty: 'Intermedio',
    stockName: 'Óxido de nitrógeno (IV)',
    iupacName: 'Tetraóxido de dinitrógeno',
    traditionalName: 'Tetróxido de dinitrógeno (dímero)',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: 4,
    chargeBalanceLatex: '2(+4) + 4(-2) = 0',
  },
  {
    id: 'ox-clo2',
    formulaPlain: 'ClO2',
    formulaLatex: '\\mathrm{ClO_2}',
    family: 'Óxido no metálico (Anhídrido)',
    difficulty: 'Avanzado',
    stockName: 'Óxido de cloro (IV)',
    iupacName: 'Dióxido de cloro',
    traditionalName: 'Dióxido de cloro',
    centralSymbol: 'Cl',
    centralElementName: 'Cloro',
    centralOxidationState: 4,
    chargeBalanceLatex: '(+4) + 2(-2) = 0',
  },
  // Peróxidos oficiales (Grupo O2^{2-}, n.o.(O) = -1)
  {
    id: 'perox-h2o2',
    formulaPlain: 'H2O2',
    formulaLatex: '\\mathrm{H_2O_2}',
    family: 'Peróxido',
    difficulty: 'Básico',
    stockName: 'Peróxido de hidrógeno',
    iupacName: 'Dióxido de dihidrógeno',
    traditionalName: 'Agua oxigenada',
    centralSymbol: 'O',
    centralElementName: 'Oxígeno (peróxido)',
    centralOxidationState: -1,
    chargeBalanceLatex: '2(+1) + 2(-1) = 0',
  },
  {
    id: 'perox-na2o2',
    formulaPlain: 'Na2O2',
    formulaLatex: '\\mathrm{Na_2O_2}',
    family: 'Peróxido',
    difficulty: 'Intermedio',
    stockName: 'Peróxido de sodio',
    iupacName: 'Dióxido de disodio',
    traditionalName: 'Peróxido sódico',
    centralSymbol: 'O',
    centralElementName: 'Oxígeno (peróxido)',
    centralOxidationState: -1,
    chargeBalanceLatex: '2(+1) + 2(-1) = 0',
  },
  {
    id: 'perox-k2o2',
    formulaPlain: 'K2O2',
    formulaLatex: '\\mathrm{K_2O_2}',
    family: 'Peróxido',
    difficulty: 'Intermedio',
    stockName: 'Peróxido de potasio',
    iupacName: 'Dióxido de dipotasio',
    traditionalName: 'Peróxido potásico',
    centralSymbol: 'O',
    centralElementName: 'Oxígeno (peróxido)',
    centralOxidationState: -1,
    chargeBalanceLatex: '2(+1) + 2(-1) = 0',
  },
  {
    id: 'perox-cao2',
    formulaPlain: 'CaO2',
    formulaLatex: '\\mathrm{CaO_2}',
    family: 'Peróxido',
    difficulty: 'Intermedio',
    stockName: 'Peróxido de calcio',
    iupacName: 'Dióxido de calcio',
    traditionalName: 'Peróxido cálcico',
    centralSymbol: 'O',
    centralElementName: 'Oxígeno (peróxido)',
    centralOxidationState: -1,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  // Sales binarias e hidróxidos adicionales de Hojas 1-3
  {
    id: 'oh-csoh',
    formulaPlain: 'CsOH',
    formulaLatex: '\\mathrm{CsOH}',
    family: 'Hidróxido',
    difficulty: 'Básico',
    stockName: 'Hidróxido de cesio',
    iupacName: 'Hidróxido de cesio',
    traditionalName: 'Hidróxido césico',
    centralSymbol: 'Cs',
    centralElementName: 'Cesio',
    centralOxidationState: 1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'salt-naf',
    formulaPlain: 'NaF',
    formulaLatex: '\\mathrm{NaF}',
    family: 'Sal binaria',
    difficulty: 'Básico',
    stockName: 'Fluoruro de sodio',
    iupacName: 'Monofluoruro de sodio',
    traditionalName: 'Fluoruro sódico',
    centralSymbol: 'Na',
    centralElementName: 'Sodio',
    centralOxidationState: 1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'salt-nh4f',
    formulaPlain: 'NH4F',
    formulaLatex: '\\mathrm{NH_4F}',
    family: 'Sal binaria',
    difficulty: 'Intermedio',
    stockName: 'Fluoruro de amonio',
    iupacName: 'Fluoruro de amonio',
    traditionalName: 'Fluoruro amónico',
    centralSymbol: 'F',
    centralElementName: 'Flúor',
    centralOxidationState: -1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'salt-nh4i',
    formulaPlain: 'NH4I',
    formulaLatex: '\\mathrm{NH_4I}',
    family: 'Sal binaria',
    difficulty: 'Intermedio',
    stockName: 'Yoduro de amonio',
    iupacName: 'Yoduro de amonio',
    traditionalName: 'Ioduro de amonio',
    centralSymbol: 'I',
    centralElementName: 'Yodo',
    centralOxidationState: -1,
    chargeBalanceLatex: '(+1) + (-1) = 0',
  },
  {
    id: 'salt-mnbr2',
    formulaPlain: 'MnBr2',
    formulaLatex: '\\mathrm{MnBr_2}',
    family: 'Sal binaria',
    difficulty: 'Intermedio',
    stockName: 'Bromuro de manganeso (II)',
    iupacName: 'Dibromuro de manganeso',
    traditionalName: 'Bromuro manganoso',
    centralSymbol: 'Mn',
    centralElementName: 'Manganeso',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  {
    id: 'salt-cubr2',
    formulaPlain: 'CuBr2',
    formulaLatex: '\\mathrm{CuBr_2}',
    family: 'Sal binaria',
    difficulty: 'Intermedio',
    stockName: 'Bromuro de cobre (II)',
    iupacName: 'Dibromuro de cobre',
    traditionalName: 'Bromuro cúprico',
    centralSymbol: 'Cu',
    centralElementName: 'Cobre',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  {
    id: 'salt-fes',
    formulaPlain: 'FeS',
    formulaLatex: '\\mathrm{FeS}',
    family: 'Sal binaria',
    difficulty: 'Básico',
    stockName: 'Sulfuro de hierro (II)',
    iupacName: 'Monosulfuro de hierro',
    traditionalName: 'Sulfuro ferroso',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (-2) = 0',
  },
  {
    id: 'salt-zns',
    formulaPlain: 'ZnS',
    formulaLatex: '\\mathrm{ZnS}',
    family: 'Sal binaria',
    difficulty: 'Básico',
    stockName: 'Sulfuro de cinc',
    iupacName: 'Monosulfuro de cinc',
    traditionalName: 'Sulfuro de zinc',
    centralSymbol: 'Zn',
    centralElementName: 'Zinc',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (-2) = 0',
  },
  {
    id: 'salt-bas',
    formulaPlain: 'BaS',
    formulaLatex: '\\mathrm{BaS}',
    family: 'Sal binaria',
    difficulty: 'Básico',
    stockName: 'Sulfuro de bario',
    iupacName: 'Monosulfuro de bario',
    traditionalName: 'Sulfuro bárico',
    centralSymbol: 'Ba',
    centralElementName: 'Bario',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (-2) = 0',
  },
  // Oxoácidos adicionales de Guía EB y Talleres
  {
    id: 'oxo-hio3',
    formulaPlain: 'HIO3',
    formulaLatex: '\\mathrm{HIO_3}',
    family: 'Oxoácido',
    difficulty: 'Intermedio',
    stockName: 'Ácido trioxoyódico (V)',
    iupacName: 'Trioxoyodato (V) de hidrógeno',
    traditionalName: 'Ácido yódico',
    centralSymbol: 'I',
    centralElementName: 'Yodo',
    centralOxidationState: 5,
    chargeBalanceLatex: '(+1) + (+5) + 3(-2) = 0',
  },
  {
    id: 'oxo-hbro4',
    formulaPlain: 'HBrO4',
    formulaLatex: '\\mathrm{HBrO_4}',
    family: 'Oxoácido',
    difficulty: 'Avanzado',
    stockName: 'Ácido tetraoxobrómico (VII)',
    iupacName: 'Tetraoxobromato (VII) de hidrógeno',
    traditionalName: 'Ácido perbrómico',
    centralSymbol: 'Br',
    centralElementName: 'Bromo',
    centralOxidationState: 7,
    chargeBalanceLatex: '(+1) + (+7) + 4(-2) = 0',
  },
  // Oxisales neutras y ácidas oficiales (Guía EB + Talleres 1-3)
  {
    id: 'oxs-cuso4',
    formulaPlain: 'CuSO4',
    formulaLatex: '\\mathrm{CuSO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Sulfato de cobre (II)',
    iupacName: 'Tetraoxosulfato (VI) de cobre (II)',
    traditionalName: 'Sulfato cúprico',
    centralSymbol: 'Cu',
    centralElementName: 'Cobre',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (+6) + 4(-2) = 0',
  },
  {
    id: 'oxs-cu2so4',
    formulaPlain: 'Cu2SO4',
    formulaLatex: '\\mathrm{Cu_2SO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Sulfato de cobre (I)',
    iupacName: 'Tetraoxosulfato (VI) de dicobre',
    traditionalName: 'Sulfato cuproso',
    centralSymbol: 'Cu',
    centralElementName: 'Cobre',
    centralOxidationState: 1,
    chargeBalanceLatex: '2(+1) + (+6) + 4(-2) = 0',
  },
  {
    id: 'oxs-al2so43',
    formulaPlain: 'Al2(SO4)3',
    formulaLatex: '\\mathrm{Al_2(SO_4)_3}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Sulfato de aluminio',
    iupacName: 'Tris[tetraoxosulfato (VI)] de dialuminio',
    traditionalName: 'Sulfato alumínico',
    centralSymbol: 'Al',
    centralElementName: 'Aluminio',
    centralOxidationState: 3,
    chargeBalanceLatex: '2(+3) + 3(-2) = 0',
  },
  {
    id: 'oxs-fe2so43',
    formulaPlain: 'Fe2(SO4)3',
    formulaLatex: '\\mathrm{Fe_2(SO_4)_3}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Sulfato de hierro (III)',
    iupacName: 'Tris[tetraoxosulfato (VI)] de dihierro',
    traditionalName: 'Sulfato férrico',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 3,
    chargeBalanceLatex: '2(+3) + 3(-2) = 0',
  },
  {
    id: 'oxs-pbso4',
    formulaPlain: 'PbSO4',
    formulaLatex: '\\mathrm{PbSO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Sulfato de plomo (II)',
    iupacName: 'Tetraoxosulfato (VI) de plomo (II)',
    traditionalName: 'Sulfato plumboso',
    centralSymbol: 'Pb',
    centralElementName: 'Plomo',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + (-2) = 0',
  },
  {
    id: 'oxs-pbso42',
    formulaPlain: 'Pb(SO4)2',
    formulaLatex: '\\mathrm{Pb(SO_4)_2}',
    family: 'Oxisal',
    difficulty: 'Avanzado',
    stockName: 'Sulfato de plomo (IV)',
    iupacName: 'Bis[tetraoxosulfato (VI)] de plomo (IV)',
    traditionalName: 'Sulfato plúmbico',
    centralSymbol: 'Pb',
    centralElementName: 'Plomo',
    centralOxidationState: 4,
    chargeBalanceLatex: '(+4) + 2(-2) = 0',
  },
  {
    id: 'oxs-fepo4',
    formulaPlain: 'FePO4',
    formulaLatex: '\\mathrm{FePO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Fosfato de hierro (III)',
    iupacName: 'Tetraoxofosfato (V) de hierro (III)',
    traditionalName: 'Fosfato férrico',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+3) + (-3) = 0',
  },
  {
    id: 'oxs-alpo4',
    formulaPlain: 'AlPO4',
    formulaLatex: '\\mathrm{AlPO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Fosfato de aluminio',
    iupacName: 'Tetraoxofosfato (V) de aluminio',
    traditionalName: 'Fosfato alumínico',
    centralSymbol: 'P',
    centralElementName: 'Fósforo',
    centralOxidationState: 5,
    chargeBalanceLatex: '(+3) + (+5) + 4(-2) = 0',
  },
  {
    id: 'oxs-ca3po42',
    formulaPlain: 'Ca3(PO4)2',
    formulaLatex: '\\mathrm{Ca_3(PO_4)_2}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Fosfato de calcio',
    iupacName: 'Bis[tetraoxofosfato (V)] de tricalcio',
    traditionalName: 'Fosfato cálcico',
    centralSymbol: 'P',
    centralElementName: 'Fósforo',
    centralOxidationState: 5,
    chargeBalanceLatex: '3(+2) + 2(-3) = 0',
  },
  {
    id: 'oxs-feno33',
    formulaPlain: 'Fe(NO3)3',
    formulaLatex: '\\mathrm{Fe(NO_3)_3}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Nitrato de hierro (III)',
    iupacName: 'Trioxonitrato (V) de hierro (III)',
    traditionalName: 'Nitrato férrico',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+3) + 3(-1) = 0',
  },
  {
    id: 'oxs-bano32',
    formulaPlain: 'Ba(NO3)2',
    formulaLatex: '\\mathrm{Ba(NO_3)_2}',
    family: 'Oxisal',
    difficulty: 'Básico',
    stockName: 'Nitrato de bario',
    iupacName: 'Bis[trioxonitrato (V)] de bario',
    traditionalName: 'Nitrato bárico',
    centralSymbol: 'N',
    centralElementName: 'Nitrógeno',
    centralOxidationState: 5,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  {
    id: 'oxs-crno33',
    formulaPlain: 'Cr(NO3)3',
    formulaLatex: '\\mathrm{Cr(NO_3)_3}',
    family: 'Oxisal',
    difficulty: 'Avanzado',
    stockName: 'Nitrato de cromo (III)',
    iupacName: 'Trioxonitrato (V) de cromo (III)',
    traditionalName: 'Nitrato crómico',
    centralSymbol: 'Cr',
    centralElementName: 'Cromo',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+3) + 3(-1) = 0',
  },
  {
    id: 'oxs-li2so4',
    formulaPlain: 'Li2SO4',
    formulaLatex: '\\mathrm{Li_2SO_4}',
    family: 'Oxisal',
    difficulty: 'Básico',
    stockName: 'Sulfato de litio',
    iupacName: 'Tetraoxosulfato (VI) de litio',
    traditionalName: 'Sulfato lítico',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: 6,
    chargeBalanceLatex: '2(+1) + (-2) = 0',
  },
  {
    id: 'oxs-k2cro4',
    formulaPlain: 'K2CrO4',
    formulaLatex: '\\mathrm{K_2CrO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Cromato de potasio',
    iupacName: 'Tetraoxocromato (VI) de dipotasio',
    traditionalName: 'Cromato potásico',
    centralSymbol: 'Cr',
    centralElementName: 'Cromo',
    centralOxidationState: 6,
    chargeBalanceLatex: '2(+1) + (+6) + 4(-2) = 0',
  },
  {
    id: 'oxs-zncr2o7',
    formulaPlain: 'ZnCr2O7',
    formulaLatex: '\\mathrm{ZnCr_2O_7}',
    family: 'Oxisal',
    difficulty: 'Avanzado',
    stockName: 'Dicromato de cinc',
    iupacName: 'Heptaoxodicromato (VI) de cinc',
    traditionalName: 'Dicromato cíncico',
    centralSymbol: 'Cr',
    centralElementName: 'Cromo',
    centralOxidationState: 6,
    chargeBalanceLatex: '(+2) + 2(+6) + 7(-2) = 0',
  },
  {
    id: 'oxs-pbmnO4',
    formulaPlain: 'PbMnO4',
    formulaLatex: '\\mathrm{PbMnO_4}',
    family: 'Oxisal',
    difficulty: 'Avanzado',
    stockName: 'Manganato de plomo (II)',
    iupacName: 'Tetraoxomanganato (VI) de plomo (II)',
    traditionalName: 'Manganato plumboso',
    centralSymbol: 'Mn',
    centralElementName: 'Manganeso',
    centralOxidationState: 6,
    chargeBalanceLatex: '(+2) + (+6) + 4(-2) = 0',
  },
  {
    id: 'oxs-baio42',
    formulaPlain: 'Ba(IO4)2',
    formulaLatex: '\\mathrm{Ba(IO_4)_2}',
    family: 'Oxisal',
    difficulty: 'Avanzado',
    stockName: 'Peryodato de bario',
    iupacName: 'Bis[tetraoxoyodato (VII)] de bario',
    traditionalName: 'Periodato bárico',
    centralSymbol: 'I',
    centralElementName: 'Yodo',
    centralOxidationState: 7,
    chargeBalanceLatex: '(+2) + 2(+7) + 8(-2) = 0',
  },
  {
    id: 'oxs-naclo',
    formulaPlain: 'NaClO',
    formulaLatex: '\\mathrm{NaClO}',
    family: 'Oxisal',
    difficulty: 'Básico',
    stockName: 'Hipoclorito de sodio',
    iupacName: 'Monoxoclorato (I) de sodio',
    traditionalName: 'Hipoclorito sódico',
    centralSymbol: 'Cl',
    centralElementName: 'Cloro',
    centralOxidationState: 1,
    chargeBalanceLatex: '(+1) + (+1) + (-2) = 0',
  },
  {
    id: 'oxs-agclo4',
    formulaPlain: 'AgClO4',
    formulaLatex: '\\mathrm{AgClO_4}',
    family: 'Oxisal',
    difficulty: 'Intermedio',
    stockName: 'Perclorato de plata',
    iupacName: 'Tetraoxoclorato (VII) de plata',
    traditionalName: 'Perclorato argéntico',
    centralSymbol: 'Cl',
    centralElementName: 'Cloro',
    centralOxidationState: 7,
    chargeBalanceLatex: '(+1) + (+7) + 4(-2) = 0',
  },
  // Oxisales ácidas (Guía PQI EB pág. 7 + Hoja 2)
  {
    id: 'oxsa-nahso4',
    formulaPlain: 'NaHSO4',
    formulaLatex: '\\mathrm{NaHSO_4}',
    family: 'Oxisal ácida',
    difficulty: 'Intermedio',
    stockName: 'Hidrogenosulfato de sodio',
    iupacName: 'Hidrógeno tetraoxosulfato (VI) de sodio',
    traditionalName: 'Bisulfato sódico',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: 6,
    chargeBalanceLatex: '(+1) + (+1) + (+6) + 4(-2) = 0',
  },
  {
    id: 'oxsa-fehso42',
    formulaPlain: 'Fe(HSO4)2',
    formulaLatex: '\\mathrm{Fe(HSO_4)_2}',
    family: 'Oxisal ácida',
    difficulty: 'Avanzado',
    stockName: 'Hidrogenosulfato de hierro (II)',
    iupacName: 'Hidrógeno tetraoxosulfato (VI) de hierro (II)',
    traditionalName: 'Bisulfato ferroso',
    centralSymbol: 'Fe',
    centralElementName: 'Hierro',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  {
    id: 'oxsa-kh2po4',
    formulaPlain: 'KH2PO4',
    formulaLatex: '\\mathrm{KH_2PO_4}',
    family: 'Oxisal ácida',
    difficulty: 'Avanzado',
    stockName: 'Dihidrogenofosfato de potasio',
    iupacName: 'Dihidrógeno tetraoxofosfato (V) de potasio',
    traditionalName: 'Bifosfato potásico (fosfato diácido)',
    centralSymbol: 'P',
    centralElementName: 'Fósforo',
    centralOxidationState: 5,
    chargeBalanceLatex: '(+1) + 2(+1) + (+5) + 4(-2) = 0',
  },
  {
    id: 'oxsa-cahco32',
    formulaPlain: 'Ca(HCO3)2',
    formulaLatex: '\\mathrm{Ca(HCO_3)_2}',
    family: 'Oxisal ácida',
    difficulty: 'Intermedio',
    stockName: 'Hidrogenocarbonato de calcio',
    iupacName: 'Hidrógeno trioxocarbonato (IV) de calcio',
    traditionalName: 'Bicarbonato cálcico',
    centralSymbol: 'C',
    centralElementName: 'Carbono',
    centralOxidationState: 4,
    chargeBalanceLatex: '(+2) + 2(-1) = 0',
  },
  // Sales hidratadas (Talleres 1 y 2)
  {
    id: 'hyds-na2co3-5h2o',
    formulaPlain: 'Na2CO3.5H2O',
    formulaLatex: '\\mathrm{Na_2CO_3 \\cdot 5H_2O}',
    family: 'Sal hidratada',
    difficulty: 'Intermedio',
    stockName: 'Carbonato de sodio pentahidratado',
    iupacName: 'Trioxocarbonato (IV) de disodio pentahidratado',
    traditionalName: 'Carbonato sódico pentahidratado',
    centralSymbol: 'C',
    centralElementName: 'Carbono',
    centralOxidationState: 4,
    chargeBalanceLatex: '2(+1) + (-2) + 5(0) = 0',
  },
  {
    id: 'hyds-crcl3-6h2o',
    formulaPlain: 'CrCl3.6H2O',
    formulaLatex: '\\mathrm{CrCl_3 \\cdot 6H_2O}',
    family: 'Sal hidratada',
    difficulty: 'Avanzado',
    stockName: 'Cloruro de cromo (III) hexahidratado',
    iupacName: 'Tricloruro de cromo hexahidratado',
    traditionalName: 'Cloruro crómico hexahidratado',
    centralSymbol: 'Cr',
    centralElementName: 'Cromo',
    centralOxidationState: 3,
    chargeBalanceLatex: '(+3) + 3(-1) + 6(0) = 0',
  },
  {
    id: 'hyds-na2so4-10h2o',
    formulaPlain: 'Na2SO4.10H2O',
    formulaLatex: '\\mathrm{Na_2SO_4 \\cdot 10H_2O}',
    family: 'Sal hidratada',
    difficulty: 'Intermedio',
    stockName: 'Sulfato de sodio decahidratado',
    iupacName: 'Tetraoxosulfato (VI) de disodio decahidratado',
    traditionalName: 'Sulfato sódico decahidratado',
    centralSymbol: 'S',
    centralElementName: 'Azufre',
    centralOxidationState: 6,
    chargeBalanceLatex: '2(+1) + (-2) + 10(0) = 0',
  },
  {
    id: 'hyds-cono32-6h2o',
    formulaPlain: 'Co(NO3)2.6H2O',
    formulaLatex: '\\mathrm{Co(NO_3)_2 \\cdot 6H_2O}',
    family: 'Sal hidratada',
    difficulty: 'Avanzado',
    stockName: 'Nitrato de cobalto (II) hexahidratado',
    iupacName: 'Bis[trioxonitrato (V)] de cobalto (II) hexahidratado',
    traditionalName: 'Nitrato cobaltoso hexahidratado',
    centralSymbol: 'Co',
    centralElementName: 'Cobalto',
    centralOxidationState: 2,
    chargeBalanceLatex: '(+2) + 2(-1) + 6(0) = 0',
  },
];

/**
 * Banco oficial de Diagnóstico y Corrección de Fórmulas Mal Escritas
 * (20 ítems oficiales de Hoja 2 y Hoja 3 PQ1 UCV + 12 casos trampa frecuentes).
 */
export const OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS: readonly FormulaDiagnosticSpec[] = [
  // Hoja 2 (3, 5 y 7)
  {
    id: 'h2-3a',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 3.a',
    givenFormulaPlain: 'Na2HSO3',
    givenFormulaLatex: '\\mathrm{Na_2HSO_3}',
    isValid: false,
    correctedFormulaPlain: 'NaHSO3',
    correctedFormulaLatex: '\\mathrm{NaHSO_3}',
    acceptedNames: ['Bisulfito de sodio', 'Hidrogenosulfito de sodio', 'Sulfito de sodio'],
    officialName: 'Bisulfito de sodio (o hidrogenosulfito de sodio)',
    justification:
      '**Tipo de compuesto:** Sal ácida (hidrogenosal cuaternaria).\n**Por qué usa esos prefijos/sufijos:** El prefijo tradicional «bi-» (o IUPAC «hidrogeno-») indica la conservación de un $\\mathrm{H^+}$ ácido en $\\mathrm{HSO_3^-}$, y el sufijo «-ito» proviene del ácido sulfuroso ($\\mathrm{H_2SO_3}$, $-oso \\to -ito$).\n**Balance:** $\\mathrm{HSO_3^-}$ tiene carga $-1$, por lo que solo requiere un catión $\\mathrm{Na^+}$ ($+1$) formando $\\mathrm{NaHSO_3}$ (la sal neutra sin H sería $\\mathrm{Na_2SO_3}$).',
    distractorFormulas: [
      { plain: 'Na2HSO3', latex: '\\mathrm{Na_2HSO_3}' },
      { plain: 'Na(HSO3)2', latex: '\\mathrm{Na(HSO_3)_2}' },
      { plain: 'NaH2SO3', latex: '\\mathrm{NaH_2SO_3}' },
    ],
  },
  {
    id: 'h2-3b',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 3.b',
    givenFormulaPlain: 'ZnS',
    givenFormulaLatex: '\\mathrm{ZnS}',
    isValid: true,
    correctedFormulaPlain: 'ZnS',
    correctedFormulaLatex: '\\mathrm{ZnS}',
    acceptedNames: ['Sulfuro de cinc', 'Sulfuro de zinc'],
    officialName: 'Sulfuro de cinc',
    justification:
      '**Tipo de compuesto:** Sal binaria neutra.\n**Por qué usa esos prefijos/sufijos:** «Sulfuro» toma la raíz latina *sulfur-* con terminación «-uro» para el anión monoatómico $\\mathrm{S^{2-}}$; en Stock se omite el romano porque el cinc tiene valencia fija $+2$.\n**Balance:** $\\mathrm{Zn^{2+}}$ y $\\mathrm{S^{2-}}$ se simplifican 2:2 $\\to$ 1:1 formando $\\mathrm{ZnS}$.',
    distractorFormulas: [
      { plain: 'Zn2S', latex: '\\mathrm{Zn_2S}' },
      { plain: 'ZnS2', latex: '\\mathrm{ZnS_2}' },
      { plain: 'Zn2S3', latex: '\\mathrm{Zn_2S_3}' },
    ],
  },
  {
    id: 'h2-3c',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 3.c',
    givenFormulaPlain: 'HNO3',
    givenFormulaLatex: '\\mathrm{HNO_3}',
    isValid: true,
    correctedFormulaPlain: 'HNO3',
    correctedFormulaLatex: '\\mathrm{HNO_3}',
    acceptedNames: ['Ácido nítrico', 'Trioxonitrato (V) de hidrógeno'],
    officialName: 'Ácido nítrico',
    justification:
      '**Tipo de compuesto:** Oxácido simple (ternario).\n**Por qué usa esos prefijos/sufijos:** En Tradicional termina en «-ico» porque el nitrógeno actúa con su mayor valencia ácida ($+5$, frente a $+3$ nitroso); en IUPAC «trioxo-» indica 3 oxígenos y «(V)» la valencia $+5$.\n**Balance:** $\\mathrm{H^+}$ ($+1$) neutraliza 1:1 al ion nitrato $\\mathrm{NO_3^-}$ ($-1$) formando $\\mathrm{HNO_3}$.',
    distractorFormulas: [
      { plain: 'H2NO3', latex: '\\mathrm{H_2NO_3}' },
      { plain: 'HNO4', latex: '\\mathrm{HNO_4}' },
      { plain: 'H3NO3', latex: '\\mathrm{H_3NO_3}' },
    ],
  },
  {
    id: 'h2-3d',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 3.d',
    givenFormulaPlain: 'Ca2O',
    givenFormulaLatex: '\\mathrm{Ca_2O}',
    isValid: false,
    correctedFormulaPlain: 'CaO',
    correctedFormulaLatex: '\\mathrm{CaO}',
    acceptedNames: ['Óxido de calcio', 'Óxido cálcico'],
    officialName: 'Óxido de calcio (óxido cálcico)',
    justification:
      '**Tipo de compuesto:** Óxido básico (metálico binario).\n**Por qué usa esos prefijos/sufijos:** En Stock omite el número romano por ser valencia fija $+2$ (Grupo 2); en IUPAC «monóxido de calcio» omite *mono-* en calcio.\n**Balance:** $\\mathrm{Ca^{2+}}$ y $\\mathrm{O^{2-}}$ se simplifican 2:2 $\\to$ 1:1 formando $\\mathrm{CaO}$.',
    distractorFormulas: [
      { plain: 'Ca2O', latex: '\\mathrm{Ca_2O}' },
      { plain: 'CaO3', latex: '\\mathrm{CaO_3}' },
      { plain: 'Ca2O3', latex: '\\mathrm{Ca_2O_3}' },
    ],
  },
  {
    id: 'h2-5a',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 5.a',
    givenFormulaPlain: 'AlSO4',
    givenFormulaLatex: '\\mathrm{AlSO_4}',
    isValid: false,
    correctedFormulaPlain: 'Al2(SO4)3',
    correctedFormulaLatex: '\\mathrm{Al_2(SO_4)_3}',
    acceptedNames: ['Sulfato de aluminio', 'Sulfato alumínico'],
    officialName: 'Sulfato de aluminio',
    justification:
      '**Tipo de compuesto:** Oxisal neutra (ternaria).\n**Por qué usa esos prefijos/sufijos:** «Sulfato» cambia «-ico» del ácido sulfúrico ($\\mathrm{H_2SO_4}$) por «-ato»; en Stock omite romano (Al siempre es $+3$); en IUPAC lleva «tris-» para indicar 3 grupos poliatómicos $\\mathrm{SO_4^{2-}}$.\n**Balance:** Cruzando $\\mathrm{Al^{3+}}$ y $\\mathrm{SO_4^{2-}}$ resulta $\\mathrm{Al_2(SO_4)_3}$.',
    distractorFormulas: [
      { plain: 'AlSO4', latex: '\\mathrm{AlSO_4}' },
      { plain: 'Al3(SO4)2', latex: '\\mathrm{Al_3(SO_4)_2}' },
      { plain: 'Al(SO4)3', latex: '\\mathrm{Al(SO_4)_3}' },
    ],
  },
  {
    id: 'h2-5b',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 5.b',
    givenFormulaPlain: 'Pb(OH)2',
    givenFormulaLatex: '\\mathrm{Pb(OH)_2}',
    isValid: true,
    correctedFormulaPlain: 'Pb(OH)2',
    correctedFormulaLatex: '\\mathrm{Pb(OH)_2}',
    acceptedNames: ['Hidróxido de plomo (II)', 'Hidróxido plumboso'],
    officialName: 'Hidróxido de plomo (II) / hidróxido plumboso',
    justification:
      '**Tipo de compuesto:** Hidróxido (base ternaria).\n**Por qué usa esos prefijos/sufijos:** En Stock lleva **(II)** por la valencia variable del plomo ($+2, +4$); en Tradicional usa la raíz latina *plumb-* + sufijo «-oso» (menor valencia $+2$); en IUPAC «dihidróxido» refleja los 2 grupos $\\mathrm{OH^-}$.\n**Balance:** $\\mathrm{Pb^{2+}}$ con dos $\\mathrm{OH^-}$ ($-1$) forma $\\mathrm{Pb(OH)_2}$.',
    distractorFormulas: [
      { plain: 'PbOH', latex: '\\mathrm{PbOH}' },
      { plain: 'Pb2OH', latex: '\\mathrm{Pb_2OH}' },
      { plain: 'Pb(OH)3', latex: '\\mathrm{Pb(OH)_3}' },
    ],
  },
  {
    id: 'h2-5c',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 5.c',
    givenFormulaPlain: 'HClO4',
    givenFormulaLatex: '\\mathrm{HClO_4}',
    isValid: true,
    correctedFormulaPlain: 'HClO4',
    correctedFormulaLatex: '\\mathrm{HClO_4}',
    acceptedNames: ['Ácido perclórico', 'Ácido tetraoxoclórico (VII)'],
    officialName: 'Ácido perclórico',
    justification:
      '**Tipo de compuesto:** Oxácido simple (ternario).\n**Por qué usa esos prefijos/sufijos:** El cloro tiene 4 valencias positivas ($+1, +3, +5, +7$); al usar la máxima ($+7$), Tradicional exige «per-...-ico» (*perclórico*), y IUPAC usa «tetraoxo-» por los 4 oxígenos.\n**Balance:** $\\mathrm{H^+}$ neutraliza 1:1 al ion perclorato $\\mathrm{ClO_4^-}$ ($-1$) en $\\mathrm{HClO_4}$.',
    distractorFormulas: [
      { plain: 'H2ClO4', latex: '\\mathrm{H_2ClO_4}' },
      { plain: 'HClO5', latex: '\\mathrm{HClO_5}' },
      { plain: 'H3ClO4', latex: '\\mathrm{H_3ClO_4}' },
    ],
  },
  {
    id: 'h2-5d',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 5.d',
    givenFormulaPlain: 'Fe2O',
    givenFormulaLatex: '\\mathrm{Fe_2O}',
    isValid: false,
    correctedFormulaPlain: 'Fe2O3',
    correctedFormulaLatex: '\\mathrm{Fe_2O_3}',
    acceptedNames: ['Óxido de hierro (III)', 'Óxido férrico', 'Óxido de hierro (II)', 'Óxido ferroso'],
    officialName: 'Óxido de hierro (III) [férrico] (o FeO ferroso)',
    justification:
      '**Tipo de compuesto:** Óxido básico (metálico binario).\n**Por qué usa esos prefijos/sufijos:** En Stock lleva **(III)** (valencia $+3$ de Fe); en Tradicional usa raíz latina *ferr-* + «-ico» (mayor de $+2, +3$); en IUPAC «trióxido de dihierro» lee 3 O y 2 Fe.\n**Balance:** El hierro solo actúa con $+2$ o $+3$ (nunca $+1$): las fórmulas válidas son $\\mathrm{FeO}$ ($+2$) o $\\mathrm{Fe_2O_3}$ ($+3$).',
    distractorFormulas: [
      { plain: 'Fe2O', latex: '\\mathrm{Fe_2O}' },
      { plain: 'FeO3', latex: '\\mathrm{FeO_3}' },
      { plain: 'Fe3O2', latex: '\\mathrm{Fe_3O_2}' },
    ],
  },
  {
    id: 'h2-5e',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 5.e',
    givenFormulaPlain: 'Co(NO3)2.6H2O',
    givenFormulaLatex: '\\mathrm{Co(NO_3)_2 \\cdot 6H_2O}',
    isValid: true,
    correctedFormulaPlain: 'Co(NO3)2.6H2O',
    correctedFormulaLatex: '\\mathrm{Co(NO_3)_2 \\cdot 6H_2O}',
    acceptedNames: ['Nitrato de cobalto (II) hexahidratado', 'Nitrato cobaltoso hexahidratado'],
    officialName: 'Nitrato de cobalto (II) hexahidratado',
    justification:
      '**Tipo de compuesto:** Compuesto hidratado (oxisal neutra hidratada).\n**Por qué usa esos prefijos/sufijos:** «Nitrato» viene del ácido nítrico ($-ico \\to -ato$), **(II)** / «cobaltoso» indican la menor valencia del Co ($+2$), y «hexahidratado» expresa las $6\\,\\mathrm{H_2O}$ de cristalización.\n**Balance:** $\\mathrm{Co^{2+}}$ se neutraliza con 2 iones $\\mathrm{NO_3^-}$ formando $\\mathrm{Co(NO_3)_2 \\cdot 6H_2O}$.',
    distractorFormulas: [
      { plain: 'CoNO3.6H2O', latex: '\\mathrm{CoNO_3 \\cdot 6H_2O}' },
      { plain: 'Co2(NO3)3.6H2O', latex: '\\mathrm{Co_2(NO_3)_3 \\cdot 6H_2O}' },
      { plain: 'Co(NO3)4.6H2O', latex: '\\mathrm{Co(NO_3)_4 \\cdot 6H_2O}' },
    ],
  },
  {
    id: 'h2-7a',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 7.a',
    givenFormulaPlain: 'Ba3(CO3)2',
    givenFormulaLatex: '\\mathrm{Ba_3(CO_3)_2}',
    isValid: false,
    correctedFormulaPlain: 'BaCO3',
    correctedFormulaLatex: '\\mathrm{BaCO_3}',
    acceptedNames: ['Carbonato de bario', 'Carbonato bárico'],
    officialName: 'Carbonato de bario',
    justification:
      '**Tipo de compuesto:** Oxisal neutra (ternaria).\n**Por qué usa esos prefijos/sufijos:** «Carbonato» proviene del ácido carbónico ($\\mathrm{H_2CO_3}$, $-ico \\to -ato$), y omite romano en Stock porque el bario es alcalinotérreo (valencia fija $+2$).\n**Balance:** $\\mathrm{Ba^{2+}}$ y $\\mathrm{CO_3^{2-}}$ tienen carga de magnitud 2; se simplifican 2:2 $\\to$ 1:1 en $\\mathrm{BaCO_3}$.',
    distractorFormulas: [
      { plain: 'Ba3(CO3)2', latex: '\\mathrm{Ba_3(CO_3)_2}' },
      { plain: 'Ba2CO3', latex: '\\mathrm{Ba_2CO_3}' },
      { plain: 'Ba(CO3)2', latex: '\\mathrm{Ba(CO_3)_2}' },
    ],
  },
  {
    id: 'h2-7b',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 7.b',
    givenFormulaPlain: 'CsOH',
    givenFormulaLatex: '\\mathrm{CsOH}',
    isValid: true,
    correctedFormulaPlain: 'CsOH',
    correctedFormulaLatex: '\\mathrm{CsOH}',
    acceptedNames: ['Hidróxido de cesio', 'Hidróxido césico'],
    officialName: 'Hidróxido de cesio',
    justification:
      '**Tipo de compuesto:** Hidróxido (base ternaria).\n**Por qué usa esos prefijos/sufijos:** Se nombra como «Hidróxido» por el ion $\\mathrm{OH^-}$ y se omite número romano en Stock porque el cesio (Grupo 1) posee valencia fija $+1$.\n**Balance:** $\\mathrm{Cs^+}$ ($+1$) neutraliza 1:1 al grupo $\\mathrm{OH^-}$ ($-1$) formando $\\mathrm{CsOH}$.',
    distractorFormulas: [
      { plain: 'Cs(OH)2', latex: '\\mathrm{Cs(OH)_2}' },
      { plain: 'Cs2OH', latex: '\\mathrm{Cs_2OH}' },
      { plain: 'Cs(OH)3', latex: '\\mathrm{Cs(OH)_3}' },
    ],
  },
  {
    id: 'h2-7c',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 7.c',
    givenFormulaPlain: 'AgClO4',
    givenFormulaLatex: '\\mathrm{AgClO_4}',
    isValid: true,
    correctedFormulaPlain: 'AgClO4',
    correctedFormulaLatex: '\\mathrm{AgClO_4}',
    acceptedNames: ['Perclorato de plata', 'Tetraoxoclorato (VII) de plata'],
    officialName: 'Perclorato de plata',
    justification:
      '**Tipo de compuesto:** Oxisal neutra (ternaria).\n**Por qué usa esos prefijos/sufijos:** «Perclorato» deriva del ácido perclórico ($\\mathrm{HClO_4}$ con Cl $+7$: *per-...-ico* pasa a *per-...-ato*); en Stock omite romano porque Ag siempre es $+1$.\n**Balance:** $\\mathrm{Ag^+}$ ($+1$) y $\\mathrm{ClO_4^-}$ ($-1$) combinan 1:1 en $\\mathrm{AgClO_4}$.',
    distractorFormulas: [
      { plain: 'Ag(ClO4)2', latex: '\\mathrm{Ag(ClO_4)_2}' },
      { plain: 'Ag2ClO4', latex: '\\mathrm{Ag_2ClO_4}' },
      { plain: 'AgClO3', latex: '\\mathrm{AgClO_3}' },
    ],
  },
  {
    id: 'h2-7d',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 7.d',
    givenFormulaPlain: 'Li2O',
    givenFormulaLatex: '\\mathrm{Li_2O}',
    isValid: true,
    correctedFormulaPlain: 'Li2O',
    correctedFormulaLatex: '\\mathrm{Li_2O}',
    acceptedNames: ['Óxido de litio', 'Óxido lítico'],
    officialName: 'Óxido de litio',
    justification:
      '**Tipo de compuesto:** Óxido básico (metálico binario).\n**Por qué usa esos prefijos/sufijos:** En IUPAC «óxido de dilitio» indica 2 átomos de Li (se omite *mono-* en oxígeno); en Stock no lleva romano porque Li (Grupo 1) es valencia fija $+1$.\n**Balance:** Dos cationes $\\mathrm{Li^+}$ ($+1$) neutralizan al anión $\\mathrm{O^{2-}}$ formando $\\mathrm{Li_2O}$.',
    distractorFormulas: [
      { plain: 'LiO', latex: '\\mathrm{LiO}' },
      { plain: 'LiO2', latex: '\\mathrm{LiO_2}' },
      { plain: 'Li2O3', latex: '\\mathrm{Li_2O_3}' },
    ],
  },
  {
    id: 'h2-7e',
    sourceLabel: 'Hoja 2 (L.A/II-2013) · 7.e',
    givenFormulaPlain: 'MgH',
    givenFormulaLatex: '\\mathrm{MgH}',
    isValid: false,
    correctedFormulaPlain: 'MgH2',
    correctedFormulaLatex: '\\mathrm{MgH_2}',
    acceptedNames: ['Hidruro de magnesio', 'Dihidruro de magnesio'],
    officialName: 'Hidruro de magnesio',
    justification:
      '**Tipo de compuesto:** Hidruro metálico binario.\n**Por qué usa esos prefijos/sufijos:** Termina en «-uro» (*hidruro*) por actuar H con estado $-1$; en IUPAC «dihidruro» lee los 2 H, y en Stock omite romano por valencia fija $+2$ del Mg.\n**Balance:** $\\mathrm{Mg^{2+}}$ exige 2 iones hidruro $\\mathrm{H^-}$ formando $\\mathrm{MgH_2}$.',
    distractorFormulas: [
      { plain: 'MgH', latex: '\\mathrm{MgH}' },
      { plain: 'Mg2H', latex: '\\mathrm{Mg_2H}' },
      { plain: 'MgH3', latex: '\\mathrm{MgH_3}' },
    ],
  },
  // Hoja 3 (Pregunta 1)
  {
    id: 'h3-1a',
    sourceLabel: 'Hoja 3 · 1.a',
    givenFormulaPlain: 'K(HSO4)2',
    givenFormulaLatex: '\\mathrm{K(HSO_4)_2}',
    isValid: false,
    correctedFormulaPlain: 'KHSO4',
    correctedFormulaLatex: '\\mathrm{KHSO_4}',
    acceptedNames: ['Bisulfato de potasio', 'Hidrogenosulfato de potasio'],
    officialName: 'Bisulfato de potasio / hidrogenosulfato de potasio',
    justification:
      '**Tipo de compuesto:** Sal ácida (hidrogenosal cuaternaria).\n**Por qué usa esos prefijos/sufijos:** El prefijo tradicional «bi-» (o IUPAC «hidrogeno-») indica el H retenido del ácido sulfúrico ($\\mathrm{H_2SO_4}$), y «-ato» proviene de «-ico» ($-ico \\to -ato$).\n**Balance:** $\\mathrm{K^+}$ ($+1$) y bisulfato $\\mathrm{HSO_4^-}$ ($-1$) se neutralizan 1:1 formando $\\mathrm{KHSO_4}$.',
    distractorFormulas: [
      { plain: 'K(HSO4)2', latex: '\\mathrm{K(HSO_4)_2}' },
      { plain: 'K2HSO4', latex: '\\mathrm{K_2HSO_4}' },
      { plain: 'KH2SO4', latex: '\\mathrm{KH_2SO_4}' },
    ],
  },
  {
    id: 'h3-1b',
    sourceLabel: 'Hoja 3 · 1.b',
    givenFormulaPlain: 'BaS',
    givenFormulaLatex: '\\mathrm{BaS}',
    isValid: true,
    correctedFormulaPlain: 'BaS',
    correctedFormulaLatex: '\\mathrm{BaS}',
    acceptedNames: ['Sulfuro de bario', 'Sulfuro bárico'],
    officialName: 'Sulfuro de bario',
    justification:
      '**Tipo de compuesto:** Sal binaria neutra.\n**Por qué usa esos prefijos/sufijos:** Usa la raíz latina *sulfur-* + sufijo «-uro» para el anión $\\mathrm{S^{2-}}$, y omite romano en Stock porque Ba (Grupo 2) tiene valencia fija $+2$.\n**Balance:** $\\mathrm{Ba^{2+}}$ y $\\mathrm{S^{2-}}$ se simplifican 2:2 $\\to$ 1:1 en $\\mathrm{BaS}$.',
    distractorFormulas: [
      { plain: 'Ba2S', latex: '\\mathrm{Ba_2S}' },
      { plain: 'BaS2', latex: '\\mathrm{BaS_2}' },
      { plain: 'Ba2S3', latex: '\\mathrm{Ba_2S_3}' },
    ],
  },
  {
    id: 'h3-1c',
    sourceLabel: 'Hoja 3 · 1.c',
    givenFormulaPlain: 'H2ClO3',
    givenFormulaLatex: '\\mathrm{H_2ClO_3}',
    isValid: false,
    correctedFormulaPlain: 'HClO3',
    correctedFormulaLatex: '\\mathrm{HClO_3}',
    acceptedNames: ['Ácido clórico', 'Ácido trioxoclórico (V)'],
    officialName: 'Ácido clórico',
    justification:
      '**Tipo de compuesto:** Oxácido simple (ternario).\n**Por qué usa esos prefijos/sufijos:** Entre las 4 valencias del Cl ($+1,+3,+5,+7$), $+5$ corresponde a «-ico» (*ácido clórico*); en IUPAC «trioxo-» indica 3 oxígenos y **(V)** la valencia $+5$.\n**Balance:** El anión clorato $\\mathrm{ClO_3^-}$ tiene carga $-1$, por lo que solo enlaza un $\\mathrm{H^+}$ formando $\\mathrm{HClO_3}$.',
    distractorFormulas: [
      { plain: 'H2ClO3', latex: '\\mathrm{H_2ClO_3}' },
      { plain: 'HClO2', latex: '\\mathrm{HClO_2}' },
      { plain: 'H3ClO3', latex: '\\mathrm{H_3ClO_3}' },
    ],
  },
  {
    id: 'h3-1d',
    sourceLabel: 'Hoja 3 · 1.d',
    givenFormulaPlain: 'Cu2O3',
    givenFormulaLatex: '\\mathrm{Cu_2O_3}',
    isValid: false,
    correctedFormulaPlain: 'CuO',
    correctedFormulaLatex: '\\mathrm{CuO}',
    acceptedNames: ['Óxido de cobre (II)', 'Óxido cúprico', 'Óxido de cobre (I)', 'Óxido cuproso'],
    officialName: 'Óxido de cobre (II) [cúprico] (o Cu2O cuproso)',
    justification:
      '**Tipo de compuesto:** Óxido básico (metálico binario).\n**Por qué usa esos prefijos/sufijos:** El cobre (raíz latina *cupr-*) solo admite $+1$ (*cuproso*, Stock (I)) y $+2$ (*cúprico*, Stock (II)), nunca $+3$.\n**Balance:** Sus óxidos válidos son $\\mathrm{Cu_2O}$ (dicobre $+1$) o $\\mathrm{CuO}$ ($+2$ simplificado 2:2 $\\to$ 1:1).',
    distractorFormulas: [
      { plain: 'Cu2O3', latex: '\\mathrm{Cu_2O_3}' },
      { plain: 'CuO2', latex: '\\mathrm{CuO_2}' },
      { plain: 'Cu3O2', latex: '\\mathrm{Cu_3O_2}' },
    ],
  },
  {
    id: 'h3-1e',
    sourceLabel: 'Hoja 3 · 1.e',
    givenFormulaPlain: 'Ni(OH)2',
    givenFormulaLatex: '\\mathrm{Ni(OH)_2}',
    isValid: true,
    correctedFormulaPlain: 'Ni(OH)2',
    correctedFormulaLatex: '\\mathrm{Ni(OH)_2}',
    acceptedNames: ['Hidróxido de níquel (II)', 'Hidróxido niqueloso'],
    officialName: 'Hidróxido de níquel (II) / hidróxido niqueloso',
    justification:
      '**Tipo de compuesto:** Hidróxido (base ternaria).\n**Por qué usa esos prefijos/sufijos:** Lleva **(II)** en Stock y «-oso» en Tradicional porque el níquel actúa con su menor valencia ($+2$ frente a $+3$); en IUPAC «dihidróxido» lee 2 grupos $\\mathrm{OH^-}$.\n**Balance:** $\\mathrm{Ni^{2+}}$ requiere dos grupos $\\mathrm{OH^-}$ ($-1$) formando $\\mathrm{Ni(OH)_2}$.',
    distractorFormulas: [
      { plain: 'NiOH', latex: '\\mathrm{NiOH}' },
      { plain: 'Ni2OH', latex: '\\mathrm{Ni_2OH}' },
      { plain: 'Ni(OH)4', latex: '\\mathrm{Ni(OH)_4}' },
    ],
  },
  {
    id: 'h3-1f',
    sourceLabel: 'Hoja 3 · 1.f',
    givenFormulaPlain: 'Al4(PO4)5',
    givenFormulaLatex: '\\mathrm{Al_4(PO_4)_5}',
    isValid: false,
    correctedFormulaPlain: 'AlPO4',
    correctedFormulaLatex: '\\mathrm{AlPO_4}',
    acceptedNames: ['Fosfato de aluminio', 'Fosfato alumínico'],
    officialName: 'Fosfato de aluminio',
    justification:
      '**Tipo de compuesto:** Oxisal neutra (ternaria).\n**Por qué usa esos prefijos/sufijos:** «Fosfato» viene del ácido ortofosfórico ($\\mathrm{H_3PO_4}$, $-ico \\to -ato$), y omite romano en Stock porque el aluminio posee valencia fija $+3$.\n**Balance:** $\\mathrm{Al^{3+}}$ y $\\mathrm{PO_4^{3-}}$ tienen cargas de magnitud 3 y se simplifican 3:3 $\\to$ 1:1 en $\\mathrm{AlPO_4}$.',
    distractorFormulas: [
      { plain: 'Al4(PO4)5', latex: '\\mathrm{Al_4(PO_4)_5}' },
      { plain: 'Al3(PO4)2', latex: '\\mathrm{Al_3(PO_4)_2}' },
      { plain: 'Al2(PO4)3', latex: '\\mathrm{Al_2(PO_4)_3}' },
    ],
  },
  // Trampas adicionales frecuentes en exámenes PQ1
  {
    id: 'extra-agcl2',
    sourceLabel: 'Trampa frecuente PQ1',
    givenFormulaPlain: 'AgCl2',
    givenFormulaLatex: '\\mathrm{AgCl_2}',
    isValid: false,
    correctedFormulaPlain: 'AgCl',
    correctedFormulaLatex: '\\mathrm{AgCl}',
    acceptedNames: ['Cloruro de plata'],
    officialName: 'Cloruro de plata',
    justification:
      '**Tipo de compuesto:** Sal binaria neutra.\n**Por qué usa esos prefijos/sufijos:** El cloro más electronegativo lleva sufijo «-uro» (*cloruro*); Stock omite el romano porque la plata tiene valencia fija $+1$ (en Tradicional *argéntico*).\n**Balance:** $\\mathrm{Ag^+}$ ($+1$) y $\\mathrm{Cl^-}$ ($-1$) combinan 1:1 formando $\\mathrm{AgCl}$.',
    distractorFormulas: [
      { plain: 'AgCl2', latex: '\\mathrm{AgCl_2}' },
      { plain: 'Ag2Cl', latex: '\\mathrm{Ag_2Cl}' },
      { plain: 'AgCl3', latex: '\\mathrm{AgCl_3}' },
    ],
  },
  {
    id: 'extra-caoh',
    sourceLabel: 'Trampa frecuente PQ1',
    givenFormulaPlain: 'CaOH',
    givenFormulaLatex: '\\mathrm{CaOH}',
    isValid: false,
    correctedFormulaPlain: 'Ca(OH)2',
    correctedFormulaLatex: '\\mathrm{Ca(OH)_2}',
    acceptedNames: ['Hidróxido de calcio', 'Hidróxido cálcico'],
    officialName: 'Hidróxido de calcio',
    justification:
      '**Tipo de compuesto:** Hidróxido (base ternaria).\n**Por qué usa esos prefijos/sufijos:** «Hidróxido» identifica al ion $\\mathrm{OH^-}$; omite romano en Stock (valencia fija $+2$) y en IUPAC «dihidróxido» exige encerrar $\\mathrm{OH}$ entre paréntesis.\n**Balance:** $\\mathrm{Ca^{2+}}$ requiere dos $\\mathrm{OH^-}$ ($-1$) formando $\\mathrm{Ca(OH)_2}$.',
    distractorFormulas: [
      { plain: 'CaOH', latex: '\\mathrm{CaOH}' },
      { plain: 'CaOH2', latex: '\\mathrm{CaOH_2}' },
      { plain: 'Ca2OH', latex: '\\mathrm{Ca_2OH}' },
    ],
  },
  {
    id: 'extra-zn-no3-3',
    sourceLabel: 'Trampa frecuente PQ1',
    givenFormulaPlain: 'Zn(NO3)3',
    givenFormulaLatex: '\\mathrm{Zn(NO_3)_3}',
    isValid: false,
    correctedFormulaPlain: 'Zn(NO3)2',
    correctedFormulaLatex: '\\mathrm{Zn(NO_3)_2}',
    acceptedNames: ['Nitrato de cinc', 'Nitrato de zinc'],
    officialName: 'Nitrato de cinc',
    justification:
      '**Tipo de compuesto:** Oxisal neutra (ternaria).\n**Por qué usa esos prefijos/sufijos:** «Nitrato» viene de $\\mathrm{HNO_3}$ ($-ico \\to -ato$); Stock omite romano porque el cinc tiene valencia fija $+2$ (nunca $+3$), y IUPAC usa «bis-» por los 2 grupos $\\mathrm{NO_3^-}$.\n**Balance:** $\\mathrm{Zn^{2+}}$ con dos nitratos $\\mathrm{NO_3^-}$ ($-1$) forma $\\mathrm{Zn(NO_3)_2}$.',
    distractorFormulas: [
      { plain: 'Zn(NO3)3', latex: '\\mathrm{Zn(NO_3)_3}' },
      { plain: 'ZnNO3', latex: '\\mathrm{ZnNO_3}' },
      { plain: 'Zn2(NO3)3', latex: '\\mathrm{Zn_2(NO_3)_3}' },
    ],
  },
  {
    id: 'extra-pb-mno4',
    sourceLabel: 'Hoja 3 · Nota de Pizarra',
    givenFormulaPlain: 'PbMnO4',
    givenFormulaLatex: '\\mathrm{PbMnO_4}',
    isValid: true,
    correctedFormulaPlain: 'PbMnO4',
    correctedFormulaLatex: '\\mathrm{PbMnO_4}',
    acceptedNames: ['Manganato de plomo (II)', 'Manganato plumboso'],
    officialName: 'Manganato de plomo (II) (anión MnO₄²⁻)',
    justification:
      '**Tipo de compuesto:** Oxisal neutra (ternaria).\n**Por qué usa esos prefijos/sufijos:** «Manganato» ($\\mathrm{Mn}$ con $+6$) lleva sufijo «-ato» sin «per-» porque su carga es $-2$ ($\\mathrm{MnO_4^{2-}}$), a diferencia del permanganato ($\\mathrm{MnO_4^-}$, $\\mathrm{Mn}$ $+7$); **(II)** / «plumboso» señalan $\\mathrm{Pb^{2+}}$.\n**Balance:** $\\mathrm{Pb^{2+}}$ y $\\mathrm{MnO_4^{2-}}$ neutralizan 2:2 $\\to$ 1:1 en $\\mathrm{PbMnO_4}$ (si fuese permanganato sería $\\mathrm{Pb(MnO_4)_2}$).',
    distractorFormulas: [
      { plain: 'Pb2MnO4', latex: '\\mathrm{Pb_2MnO_4}' },
      { plain: 'Pb(MnO4)3', latex: '\\mathrm{Pb(MnO_4)_3}' },
      { plain: 'Pb3(MnO4)2', latex: '\\mathrm{Pb_3(MnO_4)_2}' },
    ],
  },
];

/**
 * Selecciona 3 compuestos distractores priorizando el mismo elemento central o la misma familia química.
 */
function pickRelatedCompounds(
  target: InorganicCompoundSpec,
  excludeNameFn: (c: InorganicCompoundSpec) => boolean,
  seed: number
): InorganicCompoundSpec[] {
  const sameElementOrFamily = INORGANIC_COMPOUNDS_CATALOG.filter(
    (c) =>
      c.id !== target.id &&
      !excludeNameFn(c) &&
      (c.centralSymbol === target.centralSymbol || c.family === target.family)
  );

  const fallback = pickDistractors(
    INORGANIC_COMPOUNDS_CATALOG,
    (c) => c.id === target.id || excludeNameFn(c) || sameElementOrFamily.some((s) => s.id === c.id),
    3,
    seed
  );

  return [...sameElementOrFamily, ...fallback].slice(0, 3);
}

/**
 * Genera el banco completo de variantes de nomenclatura inorgánica (~360 variantes únicas)
 * respetando los sistemas de nomenclatura configurados en la fuente activa.
 */
export function generateNomenclatureVariants(
  sourcePackId: string,
  preferredSystems: readonly NomenclatureSystem[] = ['STOCK', 'IUPAC', 'TRADITIONAL']
): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];
  const enabled = new Set(preferredSystems);

  for (const comp of INORGANIC_COMPOUNDS_CATALOG) {
    const baseBreakdownParams = {
      formulaPlain: comp.formulaPlain,
      formulaLatex: comp.formulaLatex,
      familyLabel: comp.family,
      stockName: comp.stockName,
      iupacName: comp.iupacName,
      traditionalName: comp.traditionalName,
      centralSymbol: comp.centralSymbol,
      centralElementName: comp.centralElementName,
      centralOxidationState: comp.centralOxidationState,
      chargeBalanceLatex: comp.chargeBalanceLatex,
      isPeroxide: comp.family === 'Peróxido',
    };

    // -------------------------------------------------------------------------
    // 1. Fórmula -> Nomenclatura Stock
    // -------------------------------------------------------------------------
    if (enabled.has('STOCK')) {
      const seed = hashSeed(`nom-stock-${comp.id}`);
      const distractors = pickRelatedCompounds(
        comp,
        (c) => c.stockName === comp.stockName,
        seed
      );
      const { options, correctOptionId } = buildFourOptions(
        { text: comp.stockName },
        distractors.map((d) => ({ text: d.stockName })),
        seed
      );
      const bd = buildBreakdownForMasterySpec({
        ...baseBreakdownParams,
        focusSystem: 'STOCK',
      });

      variants.push({
        id: `nom-stock-${comp.id}`,
        seed,
        domain: 'NOMENCLATURE',
        subject: 'Química',
        subtopic: `${comp.family} · Stock`,
        microSkillId: `nom:${comp.id}:stock`,
        difficulty: comp.difficulty,
        interactionKind: 'DIRECT_INPUT',
        promptText: `Nombra el siguiente compuesto (${comp.family}) utilizando la **Nomenclatura Stock**:`,
        featuredLatex: comp.formulaLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [comp.stockName],
        directInputPlaceholder: 'Ej. Óxido de hierro (III)',
        caseSensitiveFormula: false,
        explanationText: bd.compactExamParagraphLatex,
        stepByStepLatex: bd.structuredStepsLatex,
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 2. Fórmula -> Nomenclatura Sistemática (IUPAC)
    // -------------------------------------------------------------------------
    if (enabled.has('IUPAC')) {
      const seed = hashSeed(`nom-iupac-${comp.id}`);
      const distractors = pickRelatedCompounds(
        comp,
        (c) => c.iupacName === comp.iupacName,
        seed
      );
      const { options, correctOptionId } = buildFourOptions(
        { text: comp.iupacName },
        distractors.map((d) => ({ text: d.iupacName })),
        seed
      );
      const bd = buildBreakdownForMasterySpec({
        ...baseBreakdownParams,
        focusSystem: 'IUPAC',
      });

      variants.push({
        id: `nom-iupac-${comp.id}`,
        seed,
        domain: 'NOMENCLATURE',
        subject: 'Química',
        subtopic: `${comp.family} · IUPAC`,
        microSkillId: `nom:${comp.id}:iupac`,
        difficulty: comp.difficulty,
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: `Selecciona el nombre correcto en **Nomenclatura Sistemática (IUPAC)** para:`,
        featuredLatex: comp.formulaLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [comp.iupacName],
        explanationText: bd.compactExamParagraphLatex,
        stepByStepLatex: bd.structuredStepsLatex,
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 3. Fórmula -> Nomenclatura Tradicional
    // -------------------------------------------------------------------------
    if (enabled.has('TRADITIONAL')) {
      const seed = hashSeed(`nom-trad-${comp.id}`);
      const distractors = pickRelatedCompounds(
        comp,
        (c) => c.traditionalName === comp.traditionalName,
        seed
      );
      const { options, correctOptionId } = buildFourOptions(
        { text: comp.traditionalName },
        distractors.map((d) => ({ text: d.traditionalName })),
        seed
      );
      const bd = buildBreakdownForMasterySpec({
        ...baseBreakdownParams,
        focusSystem: 'TRADITIONAL',
      });

      variants.push({
        id: `nom-trad-${comp.id}`,
        seed,
        domain: 'NOMENCLATURE',
        subject: 'Química',
        subtopic: `${comp.family} · Tradicional`,
        microSkillId: `nom:${comp.id}:traditional`,
        difficulty: comp.difficulty === 'Básico' ? 'Intermedio' : comp.difficulty,
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: `Identifica el nombre en **Nomenclatura Tradicional** del compuesto:`,
        featuredLatex: comp.formulaLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [comp.traditionalName],
        explanationText: bd.compactExamParagraphLatex,
        stepByStepLatex: [
          `\\text{Tipo: ${comp.family}} \\quad (${comp.formulaLatex})`,
          `\\text{Estado de oxidación de } \\mathrm{${comp.centralSymbol}}: ${comp.centralOxidationState > 0 ? `+${comp.centralOxidationState}` : comp.centralOxidationState}`,
          `\\text{Tradicional: ${comp.traditionalName}}`,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 4. Nombre -> Escribir / Seleccionar Fórmula Química Exacta
    // -------------------------------------------------------------------------
    {
      const seed = hashSeed(`nom-form-${comp.id}`);
      const distractors = pickRelatedCompounds(
        comp,
        (c) => c.formulaPlain === comp.formulaPlain,
        seed
      );
      const { options, correctOptionId } = buildFourOptions(
        { text: formatHumanChemicalFormula(comp.formulaPlain), latex: comp.formulaLatex },
        distractors.map((d) => ({
          text: formatHumanChemicalFormula(d.formulaPlain),
          latex: d.formulaLatex,
        })),
        seed
      );
      const bd = buildBreakdownForMasterySpec({
        ...baseBreakdownParams,
        focusSystem: 'FORMULA',
      });

      variants.push({
        id: `nom-form-${comp.id}`,
        seed,
        domain: 'NOMENCLATURE',
        subject: 'Química',
        subtopic: 'Nombre → Fórmula',
        microSkillId: `nom:${comp.id}:formula`,
        difficulty: comp.difficulty,
        interactionKind: 'DIRECT_INPUT',
        promptText: `Formula químicamente el compuesto **${comp.stockName}** (*${comp.traditionalName}*):`,
        featuredLatex: `\\text{${comp.stockName}}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [comp.formulaPlain, formatHumanChemicalFormula(comp.formulaPlain)],
        directInputPlaceholder: 'Ej. Fe2O3, Cu(OH)2, H2SO4',
        caseSensitiveFormula: true,
        explanationText: bd.compactExamParagraphLatex,
        stepByStepLatex: [
          `\\text{Tipo: ${comp.family}}`,
          `\\text{Balance neutro: } ${comp.chargeBalanceLatex}`,
          `\\text{Fórmula final: } ${comp.formulaLatex}`,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 5. Deducción del Estado de Oxidación del átomo central
    // -------------------------------------------------------------------------
    {
      const seed = hashSeed(`nom-ox-${comp.id}`);
      const targetOx = comp.centralOxidationState;
      const oxLabel = targetOx > 0 ? `+${targetOx}` : String(targetOx);
      const candidatePool = [-3, -2, -1, 1, 2, 3, 4, 5, 6, 7]
        .filter((v) => v !== targetOx)
        .map((v) => (v > 0 ? `+${v}` : String(v)));

      const distractorLabels = pickDistractors(candidatePool, (x) => x === oxLabel, 3, seed);
      const { options, correctOptionId } = buildFourOptions(
        { text: oxLabel },
        distractorLabels.map((lbl) => ({ text: lbl })),
        seed
      );
      const bd = buildBreakdownForMasterySpec({
        ...baseBreakdownParams,
        focusSystem: 'OXIDATION',
      });

      variants.push({
        id: `nom-ox-${comp.id}`,
        seed,
        domain: 'NOMENCLATURE',
        subject: 'Química',
        subtopic: 'Número de Oxidación',
        microSkillId: `nom:${comp.id}:ox_state`,
        difficulty: comp.difficulty,
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: `Calcula el estado de oxidación de **${comp.centralElementName}** ($\\mathrm{${comp.centralSymbol}}$) en el compuesto:`,
        featuredLatex: comp.formulaLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [oxLabel, String(targetOx)],
        explanationText: bd.compactExamParagraphLatex,
        stepByStepLatex: [
          `\\text{Tipo: ${comp.family}} \\quad (${comp.formulaLatex})`,
          `\\sum \\text{estados de oxidación} = 0 \\;\\Rightarrow\\; ${comp.chargeBalanceLatex}`,
          `\\mathrm{EO(${comp.centralSymbol})} = ${oxLabel}`,
        ],
        sourcePackId,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Diagnóstico y Corrección de Fórmulas Mal Escritas (Hojas 2 y 3 UCV)
  // ---------------------------------------------------------------------------
  for (const diag of OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS) {
    const seed = hashSeed(`nom-diag-${diag.id}`);
    const humanCorrect = formatHumanChemicalFormula(diag.correctedFormulaPlain);
    const correctLabel = diag.isValid
      ? `Correcta (${humanCorrect}) — ${diag.officialName}`
      : `Incorrecta → ${humanCorrect} (${diag.officialName})`;

    const distractors = diag.distractorFormulas.slice(0, 3).map((d, i) => {
      const humanD = formatHumanChemicalFormula(d.plain);
      return {
        text:
          diag.isValid && i === 0
            ? `Incorrecta → ${humanD}`
            : !diag.isValid && d.plain === diag.givenFormulaPlain
              ? `Correcta (${humanD})`
              : `Incorrecta → ${humanD}`,
      };
    });

    const { options, correctOptionId } = buildFourOptions(
      { text: correctLabel },
      distractors,
      seed
    );

    variants.push({
      id: `nom-diag-${diag.id}`,
      seed,
      domain: 'NOMENCLATURE',
      subject: 'Química',
      subtopic: 'Diagnóstico de Fórmulas UCV',
      microSkillId: `nom:diag:${diag.id}`,
      difficulty: 'Intermedio',
      interactionKind: 'DIRECT_INPUT',
      promptText: `**${diag.sourceLabel}**: Indica si la fórmula asignada es correcta; de no ser así, corrígela:`,
      featuredLatex: diag.givenFormulaLatex,
      options,
      correctOptionId,
      acceptedDirectAnswers: [diag.correctedFormulaPlain, humanCorrect],
      directInputPlaceholder: 'Escribe la fórmula correcta (ej. Al2(SO4)3)',
      caseSensitiveFormula: true,
      explanationText: diag.justification,
      stepByStepLatex: [
        `\\text{Fórmula evaluada: } ${diag.givenFormulaLatex}`,
        `\\text{Fórmula válida: } ${diag.correctedFormulaLatex} \\; (\\text{${diag.officialName}})`,
      ],
      sourcePackId,
    });
  }

  // ---------------------------------------------------------------------------
  // 7. Reglas Oficiales Guía PQI EB (Secuencia IUPAC y Stock sin romano)
  // ---------------------------------------------------------------------------
  const ruleVariants: Array<{
    id: string;
    subtopic: string;
    promptText: string;
    featuredLatex?: string;
    correct: string;
    distractors: string[];
    explanation: string;
    steps: string[];
  }> = [
    {
      id: 'nom-rule-seq-nh3-vs-h2s',
      subtopic: 'Secuencia IUPAC (Guía PQI EB)',
      promptText:
        'Según la secuencia oficial de colocación de símbolos de la Guía PQI EB ($\\mathrm{Ru-Xe-Kr-B-Si-C-Sb-As-P-N-H-Te-Se-S-At-I-Br-Cl-O-F}$), ¿por qué el hidrógeno se escribe a la derecha en $\\mathrm{NH_3}$ y a la izquierda en $\\mathrm{H_2S}$?',
      featuredLatex: '\\mathrm{NH_3} \\quad \\text{vs.} \\quad \\mathrm{H_2S}',
      correct: 'Porque en la secuencia oficial N precede a H, mientras que H precede a S.',
      distractors: [
        'Porque el nitrógeno siempre es más electronegativo que el azufre.',
        'Porque el amoníaco es un hidrácido acuoso y el sulfuro de hidrógeno es una base.',
        'Porque el orden depende únicamente de la masa molar de cada átomo.',
      ],
      explanation:
        'La IUPAC fija el orden convencional de escritura de izquierda a derecha en compuestos binarios no metálicos siguiendo la secuencia Ru...N-H-Te-Se-S...F.',
      steps: [
        '\\mathrm{N} \\text{ aparece antes que } \\mathrm{H} \\Rightarrow \\mathrm{NH_3}',
        '\\mathrm{H} \\text{ aparece antes que } \\mathrm{S} \\Rightarrow \\mathrm{H_2S}',
      ],
    },
    {
      id: 'nom-rule-stock-constant-ox',
      subtopic: 'Regla Crítica Stock UCV',
      promptText:
        'De acuerdo con la Guía PQI EB y la Preparaduría 1, ¿cuál de los siguientes nombres en Nomenclatura de Stock es **incorrecto** por incluir un número romano innecesario?',
      featuredLatex: '\\mathrm{MgO},\\; \\mathrm{Li_2SO_4},\\; \\mathrm{FeCl_3},\\; \\mathrm{Ca(OH)_2}',
      correct: 'Óxido de magnesio (II) — el Mg tiene n.o. constante +2 y no lleva romano',
      distractors: [
        'Cloruro de hierro (III) — el Fe tiene +2 y +3 y sí requiere romano',
        'Óxido de plomo (IV) — el Pb tiene +2 y +4 y sí requiere romano',
        'Hidróxido de cobre (I) — el Cu tiene +1 y +2 y sí requiere romano',
      ],
      explanation:
        'En la cátedra UCV, los elementos con número de oxidación constante (Grupos 1, 2, $\\mathrm{Al^{3+}}$, $\\mathrm{Zn^{2+}}$, $\\mathrm{Cd^{2+}}$, $\\mathrm{Ag^+}$, $\\mathrm{NH_4^+}$) NO llevan número romano en Stock.',
      steps: [
        '\\mathrm{Mg} \\in \\text{Grupo 2} \\Rightarrow \\text{n.o. constante } +2',
        '\\text{Nombre correcto: Óxido de magnesio (sin romano)}',
      ],
    },
    {
      id: 'nom-rule-hidracido-vs-gas',
      subtopic: 'Hidrácidos vs Hidruros Ácidos',
      promptText:
        'Según la Guía PQI EB (págs. 3–4), ¿cómo se nombra correctamente $\\mathrm{H_2S(ac)}$ frente a $\\mathrm{H_2S(g)}$?',
      featuredLatex: '\\mathrm{H_2S(ac)} \\quad \\text{vs.} \\quad \\mathrm{H_2S(g)}',
      correct: 'Ácido sulfhídrico en disolución acuosa (ac) y sulfuro de hidrógeno en estado gaseoso (g).',
      distractors: [
        'Ácido sulfúrico en (ac) y sulfito de hidrógeno en (g).',
        'Sulfuro de hidrógeno en (ac) y ácido sulfhídrico en (g).',
        'Dihidruro de azufre en (ac) y ácido sulfuroso en (g).',
      ],
      explanation:
        'Los hidruros de halógenos y calcógenos se nombran como [raíz]-uro de hidrógeno en estado gaseoso, y como ácido [raíz]-hídrico en disolución acuosa.',
      steps: [
        '\\mathrm{H_2S(g)} \\rightarrow \\text{sulfuro de hidrógeno}',
        '\\mathrm{H_2S(ac)} \\rightarrow \\text{ácido sulfhídrico}',
      ],
    },
  ];

  ruleVariants.forEach((rv) => {
    const seed = hashSeed(rv.id);
    const { options, correctOptionId } = buildFourOptions(
      { text: rv.correct },
      rv.distractors.map((d) => ({ text: d })),
      seed
    );
    variants.push({
      id: rv.id,
      seed,
      domain: 'NOMENCLATURE',
      subject: 'Química',
      subtopic: rv.subtopic,
      microSkillId: `nom:rule:${rv.id}`,
      difficulty: 'Intermedio',
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: rv.promptText,
      featuredLatex: rv.featuredLatex,
      options,
      correctOptionId,
      acceptedDirectAnswers: [rv.correct],
      explanationText: rv.explanation,
      stepByStepLatex: rv.steps,
      sourcePackId,
    });
  });

  return variants;
}

