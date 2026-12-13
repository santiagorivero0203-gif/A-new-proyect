/**
 * @file NameSynthesizer.ts
 * @description Traductor químico determinista que convierte especificaciones estructurales
 * en nombres oficiales para Sistemática (IUPAC), Stock y Tradicional, incluyendo alias válidos.
 */

import elementsData from '../../data/chemistry/elements.json' with { type: 'json' };
import ionsData from '../../data/chemistry/polyatomicIons.json' with { type: 'json' };
import type {
  ChemicalElement,
  PolyatomicIonSpec,
  SynthesizedNames,
} from './types.ts';

export const ELEMENTS_LIST = elementsData as readonly ChemicalElement[];
export const POLYATOMIC_IONS_LIST = ionsData as readonly PolyatomicIonSpec[];

const ELEMENT_BY_SYMBOL = new Map<string, ChemicalElement>(
  ELEMENTS_LIST.map((el) => [el.symbol, el])
);

const ION_BY_ID = new Map<string, PolyatomicIonSpec>(
  POLYATOMIC_IONS_LIST.map((ion) => [ion.id, ion])
);

export const GREEK_PREFIXES: Record<number, string> = {
  1: 'mono',
  2: 'di',
  3: 'tri',
  4: 'tetra',
  5: 'penta',
  6: 'hexa',
  7: 'hepta',
  8: 'octa',
  9: 'nona',
  10: 'deca',
};

export const MULTIPLICATIVE_PREFIXES: Record<number, string> = {
  1: '',
  2: 'bis',
  3: 'tris',
  4: 'tetrakis',
  5: 'pentakis',
};

const ROMAN_NUMERALS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI',
  7: 'VII',
  8: 'VIII',
};

/** Raíces especiales para no metales en sufijo -uro o anhídridos/oxácidos. */
const ANION_STEM_MAP: Record<string, string> = {
  F: 'fluor',
  Cl: 'clor',
  Br: 'brom',
  I: 'yod',
  S: 'sulfur',
  Se: 'seleni',
  Te: 'telur',
  N: 'nitr',
  P: 'fosf',
  As: 'arsen',
  C: 'carb',
  Si: 'silic',
  H: 'hidr',
  B: 'bor',
};

/** Metales cuya valencia única exige omitir el número romano en Stock estricto. */
const FIXED_VALENCE_METALS = new Set<string>([
  'Li', 'Na', 'K', 'Rb', 'Cs', 'Fr',
  'Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra',
  'Al', 'Ga', 'Sc', 'Y', 'Zn', 'Cd', 'Ag', 'NH4',
]);

export function getElementSpec(symbol: string): ChemicalElement | undefined {
  return ELEMENT_BY_SYMBOL.get(symbol);
}

export function getIonSpec(id: string): PolyatomicIonSpec | undefined {
  return ION_BY_ID.get(id);
}

export function toRomanNumeral(n: number): string {
  return ROMAN_NUMERALS[Math.abs(Math.round(n))] || `${n}`;
}

export function isFixedValenceCation(symbol: string): boolean {
  return FIXED_VALENCE_METALS.has(symbol);
}

/**
 * Combina un prefijo griego con una raíz iniciada por vocal evitando cacofonía en español
 * (ej. mono + óxido -> monóxido; penta + óxido -> pentaóxido / pentóxido).
 */
export function attachGreekPrefix(count: number, rootWord: string, allowMono = true): string {
  if (count === 1 && !allowMono) return rootWord;
  const prefix = GREEK_PREFIXES[count] || `${count}-`;
  if (count === 1 && rootWord.startsWith('ó')) {
    return `mon${rootWord}`;
  }
  if (count === 1 && rootWord.startsWith('o')) {
    return `mon${rootWord}`;
  }
  return `${prefix}${rootWord}`;
}

/**
 * Devuelve la forma adjetivada Tradicional de un catión según su estado de oxidación y su tabla de valencias.
 */
export function formatTraditionalCationAdjective(symbol: string, oxidation: number): string {
  const el = ELEMENT_BY_SYMBOL.get(symbol);
  if (symbol === 'NH4') return 'amónico';
  if (!el) return symbol.toLowerCase();

  const positiveStates = Array.from(
    new Set(
      el.oxidationStates
        .filter((s) => s.value > 0 && s.role !== 'acidic')
        .map((s) => s.value)
    )
  ).sort((a, b) => a - b);

  const states = positiveStates.length > 0 ? positiveStates : [oxidation];
  const idx = states.indexOf(oxidation);

  // Caso 1 valencia única
  if (states.length === 1 || isFixedValenceCation(symbol)) {
    return `de ${el.name.toLowerCase()}`;
  }

  const root = el.latinRoot || el.name.toLowerCase().replace(/[oa]$/, '');

  // Mapeo limpio para raíces irregulares con tildes tradicionales en español
  const specialTwoValence: Record<string, Record<number, string>> = {
    Fe: { 2: 'ferroso', 3: 'férrico' },
    Cu: { 1: 'cuproso', 2: 'cúprico' },
    Au: { 1: 'auroso', 3: 'áurico' },
    Pb: { 2: 'plumboso', 4: 'plúmbico' },
    Sn: { 2: 'estannoso', 4: 'estánnico' },
    Co: { 2: 'cobaltoso', 3: 'cobáltico' },
    Ni: { 2: 'niqueloso', 3: 'niquélico' },
    Cr: { 2: 'cromoso', 3: 'crómico' },
    Mn: { 2: 'manganoso', 3: 'mangánico' },
    Hg: { 1: 'mercurioso', 2: 'mercúrico' },
    Pt: { 2: 'platinoso', 4: 'platínico' },
  };
  if (specialTwoValence[symbol]?.[oxidation]) {
    return specialTwoValence[symbol][oxidation];
  }

  if (states.length === 2) {
    return idx === 0 ? `${root}oso` : `${root}ico`;
  }
  if (states.length === 3) {
    if (idx === 0) return `hipo${root}oso`;
    if (idx === 1) return `${root}oso`;
    return `${root}ico`;
  }
  if (idx === 0) return `hipo${root}oso`;
  if (idx === 1) return `${root}oso`;
  if (idx === 2) return `${root}ico`;
  return `per${root}ico`;
}

/**
 * Formatea el nombre del catión en Stock (omitiendo romano cuando la valencia es única).
 */
export function formatStockCationPhrase(symbol: string, oxidation: number): {
  phrase: string;
  redundantAlias?: string;
} {
  if (symbol === 'NH4') {
    return { phrase: 'de amonio' };
  }
  const el = ELEMENT_BY_SYMBOL.get(symbol);
  const nameLower = el ? el.name.toLowerCase() : symbol.toLowerCase();
  if (isFixedValenceCation(symbol)) {
    return {
      phrase: `de ${nameLower}`,
      redundantAlias: `de ${nameLower} (${toRomanNumeral(oxidation)})`,
    };
  }
  return {
    phrase: `de ${nameLower} (${toRomanNumeral(oxidation)})`,
  };
}

/**
 * Sintetiza los 3 sistemas para óxidos binarios (básicos, ácidos, peróxidos, superóxidos, neutros).
 */
export function synthesizeBinaryOxideNames(params: {
  elementSymbol: string;
  elementSubscript: number;
  oxygenSubscript: number;
  elementOxidation: number;
  mode: 'oxide_basic' | 'oxide_acid' | 'peroxide' | 'superoxide' | 'oxide_neutral';
}): SynthesizedNames {
  const el = ELEMENT_BY_SYMBOL.get(params.elementSymbol);
  const elName = el ? el.name.toLowerCase() : params.elementSymbol.toLowerCase();
  const sysPrefixEl = params.elementSubscript > 1 ? `de ${GREEK_PREFIXES[params.elementSubscript]}${elName}` : `de ${elName}`;
  const oxWordSys = attachGreekPrefix(params.oxygenSubscript, 'óxido', true);
  const systematic = `${capitalize(oxWordSys)} ${sysPrefixEl}`;

  const stockInfo = formatStockCationPhrase(params.elementSymbol, params.elementOxidation);
  const aliases: string[] = [];

  if (params.mode === 'peroxide') {
    const stock = `Peróxido ${stockInfo.phrase}`;
    const sysPer =
      params.elementSymbol === 'H'
        ? 'Dióxido de dihidrógeno'
        : `${capitalize(oxWordSys)} ${sysPrefixEl}`;
    if (params.elementSymbol === 'H') aliases.push('agua oxigenada', 'dióxido de dihidrógeno');
    if (stockInfo.redundantAlias) aliases.push(`peróxido ${stockInfo.redundantAlias}`);
    return {
      systematic: capitalize(sysPer),
      stock,
      traditional: params.elementSymbol === 'H' ? 'Peróxido de hidrógeno' : stock,
      acceptedAliases: aliases,
    };
  }

  if (params.mode === 'superoxide') {
    const stock = `Superóxido ${stockInfo.phrase}`;
    aliases.push(`hiperóxido ${stockInfo.phrase}`, stock);
    return {
      systematic,
      stock,
      traditional: `Superóxido ${stockInfo.phrase}`,
      acceptedAliases: aliases,
    };
  }

  if (params.mode === 'oxide_neutral') {
    if (params.elementSymbol === 'N' && params.elementSubscript === 2 && params.oxygenSubscript === 1) {
      aliases.push('óxido nitroso', 'monóxido de dinitrógeno');
    }
    return {
      systematic,
      stock: `Óxido ${stockInfo.phrase}`,
      acceptedAliases: aliases,
    };
  }

  if (params.mode === 'oxide_acid') {
    const tradAdj = formatAcidicNonMetalAdjective(params.elementSymbol, params.elementOxidation);
    const traditional = `Anhídrido ${tradAdj}`;
    aliases.push(`óxido ${tradAdj}`);
    return {
      systematic,
      stock: `Óxido ${stockInfo.phrase}`,
      traditional,
      acceptedAliases: aliases,
    };
  }

  // Óxido básico
  const tradAdj = formatTraditionalCationAdjective(params.elementSymbol, params.elementOxidation);
  const traditional = tradAdj.startsWith('de ') ? `Óxido ${tradAdj}` : `Óxido ${tradAdj}`;
  if (stockInfo.redundantAlias) aliases.push(`óxido ${stockInfo.redundantAlias}`);
  if (params.elementSymbol === 'Al') aliases.push('alúmina');

  return {
    systematic,
    stock: `Óxido ${stockInfo.phrase}`,
    traditional,
    acceptedAliases: aliases,
  };
}

/**
 * Calcula el adjetivo Tradicional de un no metal/anfótero ácido (anhídridos y oxácidos).
 */
export function formatAcidicNonMetalAdjective(symbol: string, oxidation: number): string {
  const customMap: Record<string, Record<number, string>> = {
    Cl: { 1: 'hipocloroso', 3: 'cloroso', 5: 'clórico', 7: 'perclórico' },
    Br: { 1: 'hipobromoso', 3: 'bromoso', 5: 'brómico', 7: 'perbrómico' },
    I: { 1: 'hipoyodoso', 3: 'yodoso', 5: 'yódico', 7: 'peryódico' },
    S: { 2: 'hiposulfuroso', 4: 'sulfuroso', 6: 'sulfúrico' },
    Se: { 2: 'hiposelenioso', 4: 'selenioso', 6: 'selénico' },
    Te: { 2: 'hipoteluroso', 4: 'teluroso', 6: 'telúrico' },
    N: { 1: 'hiponitroso', 3: 'nitroso', 5: 'nítrico' },
    P: { 1: 'hipofosforoso', 3: 'fosforoso', 5: 'fosfórico' },
    As: { 3: 'arsenioso', 5: 'arsénico' },
    Sb: { 3: 'antimonioso', 5: 'antimónico' },
    C: { 2: 'carbonoso', 4: 'carbónico' },
    Si: { 4: 'silícico' },
    B: { 3: 'bórico' },
    Cr: { 6: 'crómico' },
    Mn: { 4: 'manganoso', 6: 'mangánico', 7: 'permangánico' },
  };
  return customMap[symbol]?.[oxidation] || `${symbol.toLowerCase()}ico`;
}

/**
 * Sintetiza los nombres de fluoruros de oxígeno (`OF2`, `O2F2`).
 */
export function synthesizeOxygenFluorideNames(oSub: number, fSub: number): SynthesizedNames {
  const fPrefix = attachGreekPrefix(fSub, 'fluoruro', false);
  const oSuffix = oSub > 1 ? `de ${GREEK_PREFIXES[oSub]}oxígeno` : 'de oxígeno';
  const systematic = `${capitalize(fPrefix)} ${oSuffix}`;
  const oxState = oSub === 1 ? 2 : 1;
  return {
    systematic,
    stock: `Fluoruro de oxígeno (${toRomanNumeral(oxState)})`,
    acceptedAliases: ['difluoruro de oxígeno', systematic.toLowerCase()],
  };
}

/**
 * Sintetiza nombres para hidróxidos metálicos `M(OH)n`.
 */
export function synthesizeHydroxideNames(
  symbol: string,
  oxidation: number
): SynthesizedNames {
  const el = ELEMENT_BY_SYMBOL.get(symbol);
  const elName = el ? el.name.toLowerCase() : symbol.toLowerCase();
  const sysWord = attachGreekPrefix(oxidation, 'hidróxido', false);
  const systematic = `${capitalize(sysWord)} de ${elName}`;
  const stockInfo = formatStockCationPhrase(symbol, oxidation);
  const tradAdj = formatTraditionalCationAdjective(symbol, oxidation);
  const aliases: string[] = [];
  if (stockInfo.redundantAlias) aliases.push(`hidróxido ${stockInfo.redundantAlias}`);

  return {
    systematic,
    stock: `Hidróxido ${stockInfo.phrase}`,
    traditional: `Hidróxido ${tradAdj}`,
    acceptedAliases: aliases,
  };
}

/**
 * Sintetiza nombres para sales binarias metal + no metal o compuestos entre no metales.
 */
export function synthesizeBinarySaltNames(params: {
  cationSymbol: string;
  cationSub: number;
  cationOx: number;
  anionSymbol: string;
  anionSub: number;
  isNonMetalPair?: boolean;
}): SynthesizedNames {
  const catEl = ELEMENT_BY_SYMBOL.get(params.cationSymbol);
  const catName = params.cationSymbol === 'NH4' ? 'amonio' : catEl ? catEl.name.toLowerCase() : params.cationSymbol.toLowerCase();
  const stem = ANION_STEM_MAP[params.anionSymbol] || params.anionSymbol.toLowerCase();
  const anionRoot = `${stem}uro`;

  const sysAnion = attachGreekPrefix(params.anionSub, anionRoot, !params.isNonMetalPair && params.anionSub === 1 ? false : true);
  const cleanSysAnion = params.anionSub === 1 ? anionRoot : sysAnion;
  const sysCat = params.cationSub > 1 ? `de ${GREEK_PREFIXES[params.cationSub]}${catName}` : `de ${catName}`;
  const systematic = `${capitalize(cleanSysAnion)} ${sysCat}`;

  const stockInfo = formatStockCationPhrase(params.cationSymbol, params.cationOx);
  const tradAdj = formatTraditionalCationAdjective(params.cationSymbol, params.cationOx);
  const aliases: string[] = [];
  if (stockInfo.redundantAlias) aliases.push(`${anionRoot} ${stockInfo.redundantAlias}`);

  return {
    systematic,
    stock: `${capitalize(anionRoot)} ${stockInfo.phrase}`,
    traditional: params.isNonMetalPair ? undefined : `${capitalize(anionRoot)} ${tradAdj}`,
    acceptedAliases: aliases,
  };
}

/**
 * Sintetiza nombres para oxisales (incluyendo aplicación automática de bis-, tris-, tetrakis-).
 */
export function synthesizeOxosaltNames(params: {
  cationSymbol: string;
  cationSub: number;
  cationOx: number;
  ion: PolyatomicIonSpec;
  ionSub: number;
}): SynthesizedNames {
  const catEl = ELEMENT_BY_SYMBOL.get(params.cationSymbol);
  const catName = params.cationSymbol === 'NH4' ? 'amonio' : catEl ? catEl.name.toLowerCase() : params.cationSymbol.toLowerCase();
  const sysAnionBase = params.ion.systematicName;

  let sysLeft: string;
  if (params.ionSub > 1) {
    const mult = MULTIPLICATIVE_PREFIXES[params.ionSub] || `${params.ionSub}-`;
    sysLeft = `${mult}(${sysAnionBase})`;
  } else {
    sysLeft = sysAnionBase;
  }

  const sysRight = params.cationSub > 1 ? `de ${GREEK_PREFIXES[params.cationSub]}${catName}` : `de ${catName}`;
  const systematic = `${capitalize(sysLeft)} ${sysRight}`;

  const stockInfo = formatStockCationPhrase(params.cationSymbol, params.cationOx);
  const tradAnion = params.ion.traditionalName;
  const tradCation = formatTraditionalCationAdjective(params.cationSymbol, params.cationOx);

  const aliases: string[] = [];
  if (params.ion.isBiVariant && params.ion.biTraditionalName) {
    aliases.push(`${params.ion.biTraditionalName} ${tradCation}`);
    aliases.push(`${params.ion.biTraditionalName} ${stockInfo.phrase}`);
  }
  if (params.ionSub > 1) {
    // Aceptar corchetes o paréntesis en IUPAC sistemática
    aliases.push(`${MULTIPLICATIVE_PREFIXES[params.ionSub]}[${sysAnionBase}] ${sysRight}`);
  }
  if (stockInfo.redundantAlias) {
    aliases.push(`${tradAnion} ${stockInfo.redundantAlias}`);
  }

  return {
    systematic,
    stock: `${capitalize(tradAnion)} ${stockInfo.phrase}`,
    traditional: `${capitalize(tradAnion)} ${tradCation}`,
    acceptedAliases: aliases,
  };
}

export function capitalize(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

