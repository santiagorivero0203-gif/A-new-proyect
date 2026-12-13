/**
 * @file pedagogicalBreakdown.ts
 * @description Motor determinista de explicación pedagógica sobre tipo de compuesto,
 * morfología de prefijos/sufijos/raíces latinas en los 3 sistemas (IUPAC, Stock y Tradicional)
 * y cruce algebraico de valencias. Reutilizable tanto por la UI de Química como por el
 * generador de reactivos de examen (`masteryEngine`).
 */

import {
  extractElementSymbolsFromTokens,
  parseFormulaToTokens,
} from './formulaLexer.ts';
import {
  formatStockCationPhrase,
  getElementSpec,
  getIonSpec,
  GREEK_PREFIXES,
  isFixedValenceCation,
  MULTIPLICATIVE_PREFIXES,
  toRomanNumeral,
} from './NameSynthesizer.ts';
import type { CompoundAST, CompoundFamily } from './types.ts';

/** Ficha etimológica y periódica del origen de un elemento químico en la nomenclatura. */
export interface ElementOriginDetail {
  symbol: string;
  name: string;
  atomicNumber: number;
  group: number;
  period: number;
  latinRoot?: string;
  etymology: string;
  chemicalRoleInCompound: string;
}

/** Traducción legible de las categorías periódicas al español. */
const CATEGORY_LABELS_ES: Record<string, string> = {
  alkali_metal: 'metal alcalino (Grupo 1)',
  alkaline_earth: 'metal alcalinotérreo (Grupo 2)',
  transition_metal: 'metal de transición',
  post_transition: 'metal post-transición',
  metalloid: 'metaloide',
  reactive_nonmetal: 'no metal reactivo',
  halogen: 'halógeno (Grupo 17)',
  noble_gas: 'gas noble (Grupo 18)',
  lanthanide: 'lantánido',
  actinide: 'actínido',
};

/** Origen etimológico e histórico de los elementos clave en nomenclatura inorgánica. */
const ELEMENT_ETYMOLOGY_MAP: Record<string, string> = {
  H: 'del griego hydro-genos («engendrador de agua»); forma H⁺ en ácidos/agua y H⁻ en hidruros metálicos',
  O: 'del griego oxys-genos («formador de ácidos»); suele actuar con -2 (-1 en peróxidos, +2 con flúor)',
  Fe: 'símbolo del latín ferrum («hierro»), origen directo de la raíz tradicional ferr- (ferroso / férrico)',
  Cu: 'símbolo del latín cuprum («metal de Chipre», Cyprium), origen de la raíz tradicional cupr- (cuproso / cúprico)',
  Au: 'símbolo del latín aurum («aurora brillante»), origen de la raíz tradicional aur- (auroso / áurico)',
  Ag: 'símbolo del latín argentum («plata»), origen de la raíz tradicional argent- (argéntico)',
  Pb: 'símbolo del latín plumbum («plomo»), origen de la raíz tradicional plumb- (plumboso / plúmbico)',
  Sn: 'símbolo del latín stannum («estaño»), origen de la raíz tradicional estann- (estannoso / estánnico)',
  Hg: 'símbolo del grecolatino hydrargyrum («plata líquida»); en español conserva la raíz mercur-',
  Na: 'símbolo del neolatín natrium (derivado del natrón egipcio, carbonato natural de sodio)',
  K: 'símbolo del neolatín kalium (del árabe al-qaly, ceniza alcalina de plantas o potasa)',
  Li: 'del griego lithos («piedra»), al haberse descubierto en un mineral y no en tejido vegetal',
  Be: 'del mineral berilo (del griego beryllos)',
  Mg: 'de Magnesia (región de Tesalia rica en óxido de magnesio mineral)',
  Ca: 'del latín calx («cal» viva)',
  Sr: 'de Strontian (localidad escocesa donde se aisló su mineral)',
  Ba: 'del griego barys («pesado»), por la alta densidad de la barita',
  Ra: 'del latín radius («rayo»), por su radiactividad luminosa',
  Rb: 'del latín rubidus («rojo oscuro»), por las líneas rojas de su espectro',
  Cs: 'del latín caesius («azul cielo»), por sus líneas espectrales azules',
  Al: 'del latín alumen («alumbre»)',
  Zn: 'del alemán Zink (relacionado con Zinke, «punta», por sus cristales en aguja)',
  Cd: 'del latín cadmia (antiguo nombre de la calamina, mineral de zinc)',
  Cr: 'del griego chroma («color»), debido a los intensos colores de sus óxidos y cromatos',
  Mn: 'del latín magnesia (de la región griega de Magnesia), raíz mangan- en manganatos/permanganatos',
  Co: 'del alemán Kobold («duende de las minas»), porque sus menas dificultaban fundir el cobre',
  Ni: 'del alemán Kupfernickel («cobre del duende»)',
  Pt: 'del español platina («plata pequeña»), descubierto en Sudamérica',
  V: 'nombrado por Vanadis (diosa nórdica de la belleza) por los colores de sus sales',
  Ti: 'de los Titanes de la mitología griega, por su gran resistencia mecánica',
  B: 'del árabe buraq / persa burah (bórax)',
  C: 'del latín carbo («carbón»), raíz carb- en carburos y carbonatos',
  Si: 'del latín silex («pedernal»), raíz silic- en silicatos y ácidos silícicos',
  N: 'del latín nitrum y griego nitron-genos («engendrador de salitre»), raíz nitr- (nitruro, nitrato)',
  P: 'del griego phosphoros («portador de luz», por su fosforescencia), raíz fosf-',
  As: 'del griego arsenikon («oropimente» amarillo), raíz arsen-',
  Sb: 'símbolo del latín stibium (antimonita usada en cosmética antigua), raíz antimon-',
  Bi: 'del alemán Wismut («masa blanca» metálica)',
  S: 'del latín sulphur («azufre»), origen de la raíz sulfur- (sulfuro, sulfito, sulfato)',
  Se: 'del griego Selene («Luna»), por su similitud química con el telurio',
  Te: 'del latín tellus («Tierra»)',
  F: 'del latín fluere («fluir»), por el mineral fluorita usado como fundente; elemento más electronegativo',
  Cl: 'del griego chloros («verde pálido»), por el color del gas dicloro',
  Br: 'del griego bromos («hedor fuerte»), por su olor penetrante',
  I: 'del griego ioeides («color violeta»), por el color de sus vapores',
};

/** Etiquetas y descripciones pedagógicas por cada una de las 22 familias químicas. */
const FAMILY_META: Record<
  CompoundFamily,
  { label: string; structuralDescription: string }
> = {
  oxide_basic: {
    label: 'Óxido básico (metálico)',
    structuralDescription:
      'compuesto binario iónico formado por un catión metálico y oxígeno con estado de oxidación -2 (al reaccionar con agua origina una base o hidróxido).',
  },
  oxide_acid: {
    label: 'Óxido ácido (anhídrido / óxido no metálico)',
    structuralDescription:
      'compuesto binario covalente formado por un no metal (o metal en valencia alta) y oxígeno -2 (al hidratarse origina un oxácido).',
  },
  oxide_neutral: {
    label: 'Óxido neutro',
    structuralDescription:
      'óxido binario molecular que no forma ácidos ni bases al reaccionar con agua debido a su estabilidad electrónica particular.',
  },
  peroxide: {
    label: 'Peróxido binario',
    structuralDescription:
      'compuesto binario que contiene el grupo puente indivisible O₂²⁻ (dos oxígenos unidos con estado -1 cada uno).',
  },
  superoxide: {
    label: 'Superóxido (hiperóxido)',
    structuralDescription:
      'compuesto binario de metal alcalino o alcalinotérreo unido al ion superóxido O₂⁻ (estado medio del oxígeno -1/2).',
  },
  hydride_metal: {
    label: 'Hidruro metálico',
    structuralDescription:
      'compuesto binario donde un metal cede densidad electrónica al hidrógeno, que actúa excepcionalmente con estado -1 (H⁻).',
  },
  hydracid: {
    label: 'Hidrácido (haluro o calcogenuro de hidrógeno)',
    structuralDescription:
      'compuesto binario de hidrógeno (+1) con un halógeno o anfígeno (grupos 16–17), cuyo nombre cambia entre estado gaseoso (g) y disolución acuosa (ac).',
  },
  hydride_volatile: {
    label: 'Hidruro no metálico volátil',
    structuralDescription:
      'compuesto binario covalente de hidrógeno con elementos de los grupos 13, 14 o 15 que conserva nombres triviales y sistemáticos especiales IUPAC.',
  },
  binary_salt: {
    label: 'Sal binaria (haloidea / neutra)',
    structuralDescription:
      'compuesto binario formado por un catión metálico (o amonio NH₄⁺) y un anión monoatómico no metálico terminado en -uro.',
  },
  binary_nonmetal: {
    label: 'Compuesto binario entre no metales',
    structuralDescription:
      'combinación covalente de dos no metales ordenada por electronegatividad IUPAC: el más electronegativo va a la derecha con sufijo -uro.',
  },
  hydroxide: {
    label: 'Hidróxido (base ternaria)',
    structuralDescription:
      'compuesto ternario iónico constituido por un catión metálico (o NH₄⁺) unido a uno o más aniones hidróxido OH⁻ (carga -1).',
  },
  oxoacid: {
    label: 'Oxácido simple (ternario)',
    structuralDescription:
      'ácido ternario de fórmula H + átomo central no metálico + O, producido formalmente al hidratar un óxido ácido (anhídrido + H₂O).',
  },
  oxoacid_special: {
    label: 'Oxácido especial (serie meta- / piro- / orto-)',
    structuralDescription:
      'oxácido de P, As, Sb, B o Si cuyo grado de hidratación (+1, +2 o +3 moléculas de H₂O por anhídrido) determina los prefijos meta-, piro- (di-) u orto-.',
  },
  polyoxoacid: {
    label: 'Polioxácido',
    structuralDescription:
      'oxácido condensado formado por la unión de dos o más moléculas de ácido simple con pérdida de agua (ej. Cr₂O₇²⁻, S₂O₇²⁻).',
  },
  oxosalt: {
    label: 'Oxisal neutra (ternaria)',
    structuralDescription:
      'sal ternaria obtenida al sustituir totalmente los hidrógenos de un oxácido por un catión metálico o amonio (NH₄⁺).',
  },
  acid_salt: {
    label: 'Sal ácida (hidrogenosal)',
    structuralDescription:
      'compuesto cuaternario resultante de la sustitución parcial de los H⁺ de un ácido poliprótico, conservando hidrógeno ácido dentro del anión.',
  },
  basic_salt: {
    label: 'Sal básica (hidroxisal)',
    structuralDescription:
      'sal mixta cuaternaria que mantiene grupos OH⁻ sin neutralizar junto con un anión salino y un catión metálico.',
  },
  double_salt: {
    label: 'Sal doble',
    structuralDescription:
      'sal cristalina neutra que combina dos cationes distintos (o dos aniones distintos) en una misma red iónica.',
  },
  hydrate: {
    label: 'Compuesto hidratado (hidrato)',
    structuralDescription:
      'sal iónica anhidra que incorpora un número definido de moléculas de agua de cristalización (·nH₂O) en su estructura.',
  },
  thio_compound: {
    label: 'Tioácido / Tiosal',
    structuralDescription:
      'derivado de un oxácido u oxisal donde uno o más átomos de oxígeno (-2) han sido reemplazados por azufre (-2), indicado mediante el prefijo tio-.',
  },
  peroxo_acid: {
    label: 'Peroxoácido',
    structuralDescription:
      'oxácido que reemplaza un grupo oxo (O²⁻) por un grupo puente peroxo (-O-O-, donde cada O tiene estado -1), señalado con el prefijo peroxo-.',
  },
  oxygen_fluoride: {
    label: 'Fluoruro de oxígeno (excepción de electronegatividad)',
    structuralDescription:
      'compuesto binario entre flúor y oxígeno; como F es más electronegativo que O, el flúor actúa con -1 a la derecha y NO es un óxido sino un fluoruro.',
  },
};

/** Lista de prefijos griegos multiplicativos detectables en nombres IUPAC. */
const GREEK_COUNT_DESCRIPTIONS: ReadonlyArray<{ prefix: string; count: number; label: string }> = [
  { prefix: 'deca', count: 10, label: '10 átomos/unidades' },
  { prefix: 'nona', count: 9, label: '9 átomos/unidades' },
  { prefix: 'octa', count: 8, label: '8 átomos/unidades' },
  { prefix: 'hepta', count: 7, label: '7 átomos/unidades' },
  { prefix: 'hexa', count: 6, label: '6 átomos/unidades' },
  { prefix: 'penta', count: 5, label: '5 átomos/unidades' },
  { prefix: 'tetra', count: 4, label: '4 átomos/unidades' },
  { prefix: 'tri', count: 3, label: '3 átomos/unidades' },
  { prefix: 'di', count: 2, label: '2 átomos/unidades' },
  { prefix: 'mon', count: 1, label: '1 átomo (mon-/mono- evita ambigüedad en óxidos como CO o NO)' },
];

/**
 * Convierte una fórmula en texto plano (ej. `Fe2(SO4)3`, `CuSO4·5H2O`, `O2^2-`, `HCl(ac)`)
 * a una expresión KaTeX válida sin comandos rotos.
 */
export function plainFormulaToLatex(plain: string): string {
  if (!plain) return '';
  let expr = plain.trim();

  // Estado físico al final: (g) o (ac)
  let stateSuffix = '';
  const stateMatch = expr.match(/\((g|ac|l|s)\)$/);
  if (stateMatch) {
    stateSuffix = `\\mathrm{(${stateMatch[1]})}`;
    expr = expr.slice(0, -stateMatch[0].length);
  }

  // Carga iónica explícita tipo ^2-, ^+, ^3+, ^-
  let chargeLatex = '';
  const caretCharge = expr.match(/\^(\d*[+-])$/);
  if (caretCharge) {
    chargeLatex = `^{${caretCharge[1]}}`;
    expr = expr.slice(0, -caretCharge[0].length);
  } else {
    const trailingSimpleCharge = expr.match(/([+-])$/);
    if (trailingSimpleCharge && /[A-Za-z0-9)]$/.test(expr.slice(0, -1))) {
      chargeLatex = `^{${trailingSimpleCharge[1]}}`;
      expr = expr.slice(0, -1);
    }
  }

  // Hidratos ·nH2O
  expr = expr.replace(/·/g, '\\cdot ');
  // Convertir dígitos que actúan como subíndices (tras letras o `)`) sin tocar coeficientes delante de H2O tras `\cdot `
  expr = expr.replace(/([A-Za-z)])(\d+)/g, '$1_{$2}');

  return `\\mathrm{${expr}}${chargeLatex}${stateSuffix}`;
}

/**
 * Analiza un nombre en Sistemática (IUPAC) y explica por qué lleva cada prefijo numérico
 * o multiplicativo (`mono-`, `di-`, `tri-`, `bis-`, `tris-`, `tetrakis-`, etc.).
 */
function explainSystematicPrefixes(systematicName: string, plainFormula: string, family: CompoundFamily): string {
  const lower = systematicName.toLowerCase();
  const notes: string[] = [];

  // Detectar prefijos multiplicativos externos (bis-, tris-, tetrakis-, pentakis-)
  const multMatch = lower.match(/\b(bis|tris|tetrakis|pentakis)\s*[[(]/);
  if (multMatch) {
    const countWord =
      multMatch[1] === 'bis'
        ? '2'
        : multMatch[1] === 'tris'
          ? '3'
          : multMatch[1] === 'tetrakis'
            ? '4'
            : '5';
    notes.push(
      `usa «${multMatch[1]}-» para indicar ${countWord} grupos poliatómicos entre paréntesis en ${plainFormula}, evitando confundirlo con el prefijo griego interno del oxoanión`
    );
  }

  // Detectar prefijos de hidrato (pentahidratado, dihidratado, etc.)
  if (family === 'hydrate') {
    const hydMatch = lower.match(/(mono|di|tri|tetra|penta|hexa|hepta|octa|nona|deca)hidratad[oa]/);
    if (hydMatch) {
      notes.push(`termina en «${hydMatch[0]}» porque hay un coeficiente exacto de agua de cristalización tras el punto medio`);
    }
  }

  // Detectar prefijos griegos estándar presentes en partes principales
  const foundGreek: string[] = [];
  const words = lower.replace(/[[\]()]/g, ' ').split(/\s+/);
  for (const w of words) {
    for (const g of GREEK_COUNT_DESCRIPTIONS) {
      if (w.startsWith(g.prefix) && !w.startsWith('diox') && w.length > g.prefix.length + 2) {
        foundGreek.push(`«${g.prefix}-» (${g.label})`);
        break;
      }
      if (g.prefix === 'di' && w.startsWith('diox')) {
        foundGreek.push(`«di-» (2 átomos de oxígeno)`);
        break;
      }
    }
  }

  const dedupedGreek = Array.from(new Set(foundGreek)).slice(0, 3);
  if (dedupedGreek.length > 0) {
    notes.push(`emplea prefijos griegos según los subíndices visibles: ${dedupedGreek.join(' y ')}`);
  } else if (family !== 'hydride_volatile' && family !== 'hydracid') {
    notes.push(
      'omite el prefijo «mono-» cuando hay proporción 1:1 sin ambigüedad estequiométrica (la estequiometría ya queda fijada por las valencias)'
    );
  }

  if (family === 'hydride_volatile') {
    notes.push('sigue la nomenclatura IUPAC sustitutiva de hidruros parentales (-ano) o el nombre trivial retenido');
  } else if (family === 'oxygen_fluoride') {
    notes.push('coloca «fluoruro» primero porque el flúor es más electronegativo que el oxígeno');
  }

  return `En **Sistemática (IUPAC)** («${systematicName}»), ${notes.join('; ')}.`;
}

/**
 * Explica por qué el nombre en sistema Stock lleva un número romano o por qué lo omite.
 */
function explainStockRule(
  stockName: string,
  cationSymbol?: string,
  cationOxidation?: number,
  family?: CompoundFamily
): string {
  if (family === 'oxoacid' || family === 'oxoacid_special' || family === 'polyoxoacid' || family === 'thio_compound' || family === 'peroxo_acid') {
    if (/\([IVX]+\)/.test(stockName)) {
      return `En **Stock** («${stockName}»), el número romano expresa el estado de oxidación del átomo central formador del ácido.`;
    }
    return `En **Stock** («${stockName}»), la valencia del átomo central se indica con el sufijo correspondiente o la forma IUPAC de hidrogeno-oxoanión.`;
  }

  if (!cationSymbol || cationOxidation === undefined) {
    return `En **Stock** («${stockName}»), el paréntesis romano solo se añade cuando el catión posee más de un estado de oxidación posible.`;
  }

  if (isFixedValenceCation(cationSymbol)) {
    const el = getElementSpec(cationSymbol);
    const label = cationSymbol === 'NH4' ? 'el ion amonio (NH₄⁺)' : `${el?.name || cationSymbol} (valencia fija +${cationOxidation})`;
    return `En **Stock** («${stockName}»), **se omite el número romano** porque ${label} posee un único estado de oxidación posible y no genera ambigüedad.`;
  }

  const roman = toRomanNumeral(cationOxidation);
  const el = getElementSpec(cationSymbol);
  const states = el
    ? Array.from(new Set(el.oxidationStates.filter((s) => s.value > 0 && s.role !== 'acidic').map((s) => `+${s.value}`))).join(', ')
    : '';
  const statesHint = states ? ` (entre sus posibles estados: ${states})` : '';
  return `En **Stock** («${stockName}»), se escribe **(${roman})** porque corresponde exactamente al estado de oxidación **+${cationOxidation}** de ${el?.name || cationSymbol}${statesHint}, nunca al subíndice.`;
}

/**
 * Explica los prefijos/sufijos y raíces latinas de la nomenclatura Tradicional.
 */
function explainTraditionalRule(params: {
  traditionalName?: string;
  centralSymbol?: string;
  centralOxidation?: number;
  family: CompoundFamily;
  anionOriginAcid?: string;
}): string | undefined {
  const { traditionalName, centralSymbol, centralOxidation, family, anionOriginAcid } = params;
  if (!traditionalName) return undefined;
  const lower = traditionalName.toLowerCase();
  const reasons: string[] = [];

  if (centralSymbol) {
    const el = getElementSpec(centralSymbol);
    if (el?.latinRoot) {
      reasons.push(`usa la raíz latina «${el.latinRoot}-» de ${el.name} (${el.symbol})`);
    }
  }

  if (lower.includes('hipo') && lower.endsWith('oso')) {
    reasons.push('aplica «hipo-...-oso» al menor de 3 o 4 estados de oxidación positivos');
  } else if (lower.includes('per') && (lower.includes('ico') || lower.includes('ato'))) {
    reasons.push('aplica el prefijo «per-» por emplear el mayor estado de oxidación posible (como +7 en halógenos o Mn)');
  } else if (/\b\w+oso\b/.test(lower)) {
    reasons.push('lleva sufijo «-oso» por actuar con el menor de dos estados de oxidación (o intermedio menor)');
  } else if (/\b\w+ico\b/.test(lower) && !lower.includes('ácido') && !lower.includes('hidr')) {
    reasons.push('lleva sufijo «-ico» por actuar con el mayor estado de oxidación del elemento (o valencia única adjetivada)');
  }

  if (lower.includes('hídrico') && family === 'hydracid') {
    reasons.push('emplea «ácido ...-hídrico» porque está en disolución acuosa (ac); en gas (g) se nombra «...-uro de hidrógeno»');
  } else if (lower.includes('uro') && (family === 'binary_salt' || family === 'binary_nonmetal' || family === 'hydracid')) {
    reasons.push('el elemento más electronegativo toma la terminación «-uro»');
  }

  if (lower.includes('ito') || lower.includes('ato')) {
    const acidNote = anionOriginAcid ? ` (proviene del ácido ${anionOriginAcid})` : '';
    reasons.push(
      `cambia el sufijo del ácido original según la regla «-oso → -ito / -ico → -ato»${acidNote}`
    );
  }

  if (lower.includes('bicarbonato') || lower.includes('bisulf') || lower.includes('bifosf')) {
    reasons.push('el prefijo tradicional «bi-» indica la retención de un hidrógeno ácido reemplazable (ej. HCO₃⁻ = hidrogenocarbonato)');
  }

  if (lower.includes('meta') || lower.includes('piro') || lower.includes('orto')) {
    reasons.push(
      'los prefijos «meta-» (+1 H₂O), «piro-» (+2 H₂O) y «orto-» (+3 H₂O) distinguen el grado de hidratación del anhídrido'
    );
  }

  if (lower.includes('tio')) {
    reasons.push('el prefijo «tio-» indica sustitución de un oxígeno por un átomo de azufre');
  }

  if (lower.includes('peroxo')) {
    reasons.push('el prefijo «peroxo-» señala la presencia de un enlace puente -O-O- en lugar de un oxígeno oxo');
  }

  if (reasons.length === 0) {
    if (centralOxidation !== undefined && centralSymbol && isFixedValenceCation(centralSymbol)) {
      reasons.push(`mantiene «de ${getElementSpec(centralSymbol)?.name.toLowerCase() || centralSymbol}» (o sufijo -ico) al tener valencia única fija (+${centralOxidation})`);
    } else {
      reasons.push('refleja la función química y el estado de oxidación relativo del elemento central');
    }
  }

  return `En **Tradicional** («${traditionalName}»), ${reasons.join('; ')}.`;
}

/**
 * Extrae las fichas de origen (etimología, símbolo, Z, ubicación periódica y rol en el compuesto)
 * para todos los elementos químicos únicos presentes en la fórmula.
 */
function buildElementsOriginList(params: {
  plainFormula: string;
  ast?: CompoundAST;
  family: CompoundFamily;
  cationSymbol?: string;
  cationOxidation?: number;
  centralSymbol?: string;
  centralOxidation?: number;
  originAcid?: string;
}): ElementOriginDetail[] {
  const tokens = params.ast?.tokens ?? parseFormulaToTokens(params.plainFormula);
  const orderedSymbols = Array.from(new Set(extractElementSymbolsFromTokens(tokens)));

  // Mapa rápido de rol y estado de oxidación si provienen de los tokens AST
  const roleBySym = new Map<string, string>();
  const oxBySym = new Map<string, number>();
  const walk = (list: typeof tokens): void => {
    for (const t of list) {
      if (t.type === 'element' && t.symbol) {
        if (t.role && !roleBySym.has(t.symbol)) roleBySym.set(t.symbol, t.role);
        if (t.oxidationState !== undefined && !oxBySym.has(t.symbol)) {
          oxBySym.set(t.symbol, t.oxidationState);
        }
      } else if (t.children) {
        walk(t.children);
      }
    }
  };
  walk(tokens);

  return orderedSymbols.map((sym) => {
    const spec = getElementSpec(sym);
    const name = spec?.name ?? sym;
    const z = spec?.atomicNumber ?? 0;
    const group = spec?.group ?? 0;
    const period = spec?.period ?? 0;
    const categoryLabel = spec ? (CATEGORY_LABELS_ES[spec.category] ?? spec.category) : 'elemento químico';
    const latinNote = spec?.latinRoot ? ` (raíz tradicional «${spec.latinRoot}-»)` : '';
    const etymology =
      ELEMENT_ETYMOLOGY_MAP[sym] ??
      `${categoryLabel} ubicado en el Grupo ${group}, Periodo ${period}${latinNote}`;

    const ox =
      oxBySym.get(sym) ??
      (sym === params.cationSymbol ? params.cationOxidation : undefined) ??
      (sym === params.centralSymbol ? params.centralOxidation : undefined);
    const oxStr = ox !== undefined ? ` (estado ${ox > 0 ? `+${ox}` : ox})` : '';

    let roleDesc: string;
    if (sym === 'O' && params.family === 'peroxide') {
      roleDesc = 'forma el grupo puente peroxo indivisible (-1 por átomo de O)';
    } else if (sym === 'O' && params.family === 'superoxide') {
      roleDesc = 'forma el anión superóxido (-1/2 promedio por átomo)';
    } else if (sym === 'O' && params.family === 'oxygen_fluoride') {
      roleDesc = 'actúa como catión (+2/+1) por ser menos electronegativo que el flúor';
    } else if (sym === 'O') {
      roleDesc = `aporta el carácter óxido/oxigenado${oxStr || ' (-2)'}`;
    } else if (sym === 'H' && params.family === 'hydride_metal') {
      roleDesc = 'actúa excepcionalmente como anión hidruro (-1)';
    } else if (sym === 'H' && params.family === 'hydrate') {
      roleDesc = 'junto al O forma las moléculas de agua de cristalización (H₂O)';
    } else if (sym === 'H') {
      roleDesc = `aporta el carácter ácido o hidrogenado${oxStr || ' (+1)'}`;
    } else if (roleBySym.get(sym) === 'cation' || sym === params.cationSymbol) {
      roleDesc = `actúa como parte electropositiva / catión${oxStr}`;
    } else if (params.originAcid && sym === params.centralSymbol) {
      roleDesc = `átomo central del oxoanión proveniente del ${params.originAcid}${oxStr}`;
    } else if (roleBySym.get(sym) === 'anion' || sym === params.centralSymbol) {
      roleDesc = `átomo formador del grupo aniónico o central${oxStr}`;
    } else {
      roleDesc = `componente estructural del grupo iónico/molecular${oxStr}`;
    }

    return {
      symbol: sym,
      name,
      atomicNumber: z,
      group,
      period,
      latinRoot: spec?.latinRoot,
      etymology,
      chemicalRoleInCompound: roleDesc,
    };
  });
}

/**
 * Formatea la lista de orígenes elementales en versión limpia para UI y versión KaTeX para exámenes.
 */
function formatElementsOriginSummary(
  origins: readonly ElementOriginDetail[],
  useLatex: boolean
): string {
  if (origins.length === 0) return '';
  return origins
    .map((el) => {
      const etyClean = useLatex
        ? el.etymology
            .replace(/H⁺/g, '$\\mathrm{H^+}$')
            .replace(/H⁻/g, '$\\mathrm{H^-}$')
        : el.etymology;
      const roleClean = useLatex
        ? el.chemicalRoleInCompound.replace(/H₂O/g, '$\\mathrm{H_2O}$')
        : el.chemicalRoleInCompound;
      return `**${el.name} (${el.symbol}, Z=${el.atomicNumber}):** ${etyClean}; en este compuesto ${roleClean}`;
    })
    .join(' · ');
}

/** Contrato estructurado del análisis pedagógico completo de un compuesto. */
export interface CompoundPedagogicalBreakdown {
  familyLabel: string;
  compoundTypeExplanation: string;
  prefixAndSuffixRationale: {
    systematic?: string;
    stock?: string;
    traditional?: string;
  };
  chargeAndFormulaRationale: string;
  /** Origen etimológico, periódico y función química de cada elemento presente en la fórmula. */
  elementsOrigin: ElementOriginDetail[];
  /** Resumen en prosa limpia con los orígenes de todos los elementos. */
  elementsOriginSummary: string;
  compactExamParagraphLatex: string;
  structuredStepsLatex: string[];
}

/**
 * Construye el desglose pedagógico completo a partir de un `CompoundAST` del simulador infinito.
 */
export function buildBreakdownFromAST(ast: CompoundAST): CompoundPedagogicalBreakdown {
  const familyInfo = FAMILY_META[ast.family];
  const catSym = ast.metadata?.cationSymbol;
  const catOx = ast.metadata?.cationOxidation;
  const ion = ast.metadata?.anionId ? getIonSpec(ast.metadata.anionId) : undefined;

  const centralSym = catSym || ion?.centralSymbol;
  const centralOx = catOx ?? ion?.centralOxidation;

  const systematic = explainSystematicPrefixes(ast.names.systematic, ast.plainFormula, ast.family);
  const stock = explainStockRule(ast.names.stock, catSym, catOx, ast.family);
  const traditional = explainTraditionalRule({
    traditionalName: ast.names.traditional,
    centralSymbol: centralSym,
    centralOxidation: centralOx,
    family: ast.family,
    anionOriginAcid: ion?.originAcid,
  });

  const elementsOrigin = buildElementsOriginList({
    plainFormula: ast.plainFormula,
    ast,
    family: ast.family,
    cationSymbol: catSym,
    cationOxidation: catOx,
    centralSymbol: ion?.centralSymbol || centralSym,
    centralOxidation: ion?.centralOxidation ?? centralOx,
    originAcid: ion?.originAcid,
  });
  const elementsOriginSummary = formatElementsOriginSummary(elementsOrigin, false);
  const elementsOriginLatex = formatElementsOriginSummary(elementsOrigin, true);

  const chargeAndFormulaRationale =
    ast.derivationSteps.length > 0
      ? ast.derivationSteps.join(' ')
      : `La fórmula ${ast.plainFormula} mantiene suma algebraica de estados de oxidación igual a cero.`;

  const formulaLatex = plainFormulaToLatex(ast.plainFormula);
  const lines = [
    `**Tipo de compuesto:** ${familyInfo.label} — ${familyInfo.structuralDescription}`,
    ...(elementsOriginLatex ? [`**Origen de cada elemento:** ${elementsOriginLatex}.`] : []),
    `**Por qué usa estos prefijos/sufijos:** ${systematic} ${stock}${traditional ? ` ${traditional}` : ''}`,
    `**Fórmula y cruce:** ${chargeAndFormulaRationale}`,
  ];

  const compactExamParagraphLatex = lines.join('\n');
  const structuredStepsLatex = [
    `\\text{Tipo: ${familyInfo.label}} \\quad (${formulaLatex})`,
    `\\text{IUPAC: ${ast.names.systematic}} \\;|\\; \\text{Stock: ${ast.names.stock}}`,
    ...(ast.names.traditional ? [`\\text{Tradicional: ${ast.names.traditional}}`] : []),
  ];

  return {
    familyLabel: familyInfo.label,
    compoundTypeExplanation: `Es un **${familyInfo.label}**: ${familyInfo.structuralDescription}`,
    prefixAndSuffixRationale: { systematic, stock, traditional },
    chargeAndFormulaRationale,
    elementsOrigin,
    elementsOriginSummary,
    compactExamParagraphLatex,
    structuredStepsLatex,
  };
}

/** Parámetros de entrada para el adaptador usado en los bancos de examen de `masteryEngine`. */
export interface MasterySpecBreakdownInput {
  formulaPlain: string;
  formulaLatex: string;
  familyLabel: string;
  stockName: string;
  iupacName?: string;
  traditionalName?: string;
  centralSymbol?: string;
  centralElementName?: string;
  centralOxidationState?: number;
  isFixedValence?: boolean;
  anionName?: string;
  chargeBalanceLatex: string;
  focusSystem?: 'STOCK' | 'IUPAC' | 'TRADITIONAL' | 'FORMULA' | 'OXIDATION';
  /** Si el compuesto pertenece a peróxidos (no simplificación del grupo O₂²⁻). */
  isPeroxide?: boolean;
}

/**
 * Deduce la familia AST más cercana a partir de la etiqueta legible del catálogo de exámenes.
 */
function inferFamilyFromLabel(label: string): CompoundFamily {
  const l = label.toLowerCase();
  if (l.includes('peróxido')) return 'peroxide';
  if (l.includes('óxido metálico') || l.includes('óxido básico')) return 'oxide_basic';
  if (l.includes('anhídrido') || l.includes('óxido no metálico') || l.includes('óxido ácido')) return 'oxide_acid';
  if (l.includes('hidróxido')) return 'hydroxide';
  if (l.includes('hidruro metálico')) return 'hydride_metal';
  if (l.includes('hidruro covalente')) return 'hydride_volatile';
  if (l.includes('hidrácido')) return 'hydracid';
  if (l.includes('sal binaria')) return 'binary_salt';
  if (l.includes('oxoácido') || l.includes('oxácido')) return 'oxoacid';
  if (l.includes('ácida') || l.includes('bicarbonato')) return 'acid_salt';
  if (l.includes('hidratada')) return 'hydrate';
  if (l.includes('oxisal')) return 'oxosalt';
  return 'binary_salt';
}

/**
 * Construye una explicación completa y libre de fallos KaTeX para cada reactivo
 * generado en `nomenclatureGenerator.ts` y `massiveBankExpander.ts`.
 */
export function buildBreakdownForMasterySpec(
  input: MasterySpecBreakdownInput
): CompoundPedagogicalBreakdown {
  const mappedFamily = inferFamilyFromLabel(input.familyLabel);
  const familyMeta = FAMILY_META[mappedFamily];
  const formulaMath = `$${input.formulaLatex}$`;

  const systematic = input.iupacName
    ? explainSystematicPrefixes(input.iupacName, input.formulaPlain, mappedFamily)
      .split(input.formulaPlain)
      .join(formulaMath)
    : undefined;

  // Regla de Stock limpia con fórmulas en LaTeX cuando corresponde
  let stock: string;
  if (input.isFixedValence || (input.centralSymbol && isFixedValenceCation(input.centralSymbol))) {
    stock = `En **Stock** («${input.stockName}»), **se omite el número romano** porque ${input.centralElementName || input.centralSymbol || 'el catión'} posee valencia única fija (+${input.centralOxidationState ?? 1}).`;
  } else if (input.centralOxidationState !== undefined && /\([IVX]+\)/.test(input.stockName)) {
    const roman = toRomanNumeral(Math.abs(input.centralOxidationState));
    stock = `En **Stock** («${input.stockName}»), **(${roman})** indica el estado de oxidación real (${input.centralOxidationState > 0 ? `+${input.centralOxidationState}` : input.centralOxidationState}) de ${input.centralElementName || input.centralSymbol} y no su subíndice.`;
  } else {
    stock = `En **Stock** («${input.stockName}»), se nombra la función química seguida del elemento central y su estado de oxidación en romanos solo si es variable.`;
  }

  const traditional = explainTraditionalRule({
    traditionalName: input.traditionalName,
    centralSymbol: input.centralSymbol,
    centralOxidation: input.centralOxidationState,
    family: mappedFamily,
  });

  // Selección inteligente según el enfoque del reactivo para mantener la tarjeta limpia y rica
  const rationaleParts: string[] = [];
  if (input.focusSystem === 'IUPAC' && systematic) {
    rationaleParts.push(systematic);
    if (traditional) rationaleParts.push(traditional);
  } else if (input.focusSystem === 'TRADITIONAL') {
    if (traditional) rationaleParts.push(traditional);
    rationaleParts.push(stock);
  } else if (input.focusSystem === 'STOCK') {
    rationaleParts.push(stock);
    if (traditional) rationaleParts.push(traditional);
    if (systematic) rationaleParts.push(systematic);
  } else {
    if (systematic) rationaleParts.push(systematic);
    rationaleParts.push(stock);
    if (traditional) rationaleParts.push(traditional);
  }

  const simplificationNote = input.isPeroxide
    ? `Contiene el puente indivisible $\\mathrm{O_2^{2-}}$ (el subíndice 2 del grupo peroxo no se simplifica con el estado del catión) para formar ${formulaMath}.`
    : `Se cruzan valencias y se simplifica por MCD manteniendo neutralidad eléctrica ($${input.chargeBalanceLatex}$) para formar ${formulaMath}.`;

  const systemsSummary = [
    input.iupacName ? `**IUPAC:** ${input.iupacName}` : null,
    `**Stock:** ${input.stockName}`,
    input.traditionalName ? `**Tradicional:** ${input.traditionalName}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const elementsOrigin = buildElementsOriginList({
    plainFormula: input.formulaPlain,
    family: mappedFamily,
    cationSymbol: input.centralSymbol,
    cationOxidation: input.centralOxidationState,
    centralSymbol: input.centralSymbol,
    centralOxidation: input.centralOxidationState,
  });
  const elementsOriginSummary = formatElementsOriginSummary(elementsOrigin, false);
  const elementsOriginLatex = formatElementsOriginSummary(elementsOrigin, true);

  const compactExamParagraphLatex = [
    `**Tipo de compuesto:** **${input.familyLabel}** — ${familyMeta.structuralDescription}`,
    ...(elementsOriginLatex ? [`**Origen de cada elemento:** ${elementsOriginLatex}.`] : []),
    `**Por qué usa estos prefijos/sufijos:** ${rationaleParts.join(' ')}`,
    `**Balance y equivalencia:** ${simplificationNote} (${systemsSummary}).`,
  ].join('\n');

  const cationDisplay = formatStockCationPhrase(
    input.centralSymbol || '',
    input.centralOxidationState ?? 1
  );

  const structuredStepsLatex = [
    `\\text{Tipo: ${input.familyLabel}} \\quad (${input.formulaLatex})`,
    `\\text{Balance neutro: } ${input.chargeBalanceLatex}`,
    ...(input.centralSymbol && input.centralOxidationState !== undefined
      ? [
        `\\text{Stock: ${input.stockName}} \\; (${input.isFixedValence || isFixedValenceCation(input.centralSymbol)
          ? '\\text{valencia fija, sin romano}'
          : `\\text{n.o. } ${cationDisplay.phrase.includes('(') ? cationDisplay.phrase.match(/\([^)]+\)/)?.[0] || '' : ''}`
        })`,
      ]
      : [`\\text{Stock: ${input.stockName}}`]),
    ...(input.traditionalName ? [`\\text{Tradicional: ${input.traditionalName}}`] : []),
    ...(input.iupacName ? [`\\text{IUPAC: ${input.iupacName}}`] : []),
  ];

  return {
    familyLabel: input.familyLabel,
    compoundTypeExplanation: `**${input.familyLabel}**: ${familyMeta.structuralDescription}`,
    prefixAndSuffixRationale: { systematic, stock, traditional },
    chargeAndFormulaRationale: simplificationNote,
    elementsOrigin,
    elementsOriginSummary,
    compactExamParagraphLatex,
    structuredStepsLatex,
  };
}

/** Exporta utilidad de prefijo griego para evitar advertencias de import no usado y apoyar pruebas. */
export { GREEK_PREFIXES, MULTIPLICATIVE_PREFIXES };
