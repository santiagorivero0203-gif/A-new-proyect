/**
 * @file exceptionsRegistry.ts
 * @description Bóveda ejecutable de Excepciones y Trampas de Examen de Nomenclatura Química Inorgánica.
 * Cada regla es simultáneamente educativa (para la UI) y ejecutable (intercepta ASTs e intentos del estudiante).
 */

import type {
  CompoundAST,
  ExceptionAttemptDiagnostic,
  ExceptionRule,
} from '../../lib/chemistry/types';

function normalizeSimple(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function astContainsSymbol(ast: CompoundAST, symbols: string[]): boolean {
  const stack = [...ast.tokens];
  while (stack.length > 0) {
    const t = stack.pop();
    if (!t) continue;
    if (t.symbol && symbols.includes(t.symbol)) return true;
    if (t.children) stack.push(...t.children);
  }
  return false;
}

/**
 * Catálogo oficial y ejecutable de las 10 excepciones críticas de nomenclatura inorgánica.
 */
export const EXCEPTIONS_REGISTRY: readonly ExceptionRule[] = [
  {
    id: 'peroxide_no_simplify',
    title: 'No simplificación del enlace peroxo (O₂²⁻) ni superoxo (O₂⁻)',
    category: 'simplification',
    affectedElements: ['H', 'Li', 'Na', 'K', 'Ba', 'Ca', 'Mg', 'O'],
    ruleExplanation:
      'En los peróxidos el oxígeno forma el puente indivisible O–O (ion O₂²⁻, estado -1). Aunque se simplifica la relación externa con el metal (ej. Ba₂(O₂)₂ → BaO₂), el subíndice 2 interno del grupo O₂²⁻ NUNCA se simplifica (H₂O₂ jamás pasa a HO, Na₂O₂ jamás pasa a NaO).',
    examTrap:
      'Escribir HO para el peróxido de hidrógeno o NaO para el peróxido de sodio intentando dividir todos los subíndices entre 2.',
    correctExamples: [
      { formula: 'H2O2', name: 'Peróxido de hidrógeno (agua oxigenada)' },
      { formula: 'Na2O2', name: 'Peróxido de sodio' },
      { formula: 'BaO2', name: 'Peróxido de bario (se simplifica Ba₂(O₂)₂ → BaO₂)' },
      { formula: 'KO2', name: 'Superóxido de potasio (O actúa con -1/2)' },
    ],
    wrongExamples: [
      { formulaOrName: 'HO', whyWrong: 'Rompe el puente O–O del ion peróxido O₂²⁻.' },
      { formulaOrName: 'NaO', whyWrong: 'Viola la electroneutralidad de 2 Na⁺ + O₂²⁻.' },
    ],
    practiceFamilies: ['peroxide', 'superoxide'],
    matchesCompound: (ast) => ast.family === 'peroxide' || ast.family === 'superoxide',
    checkUserAttempt: (userInput, expected) => {
      if (expected.family !== 'peroxide' && expected.family !== 'superoxide') return null;
      const clean = userInput.replace(/\s+/g, '');
      const simplifiedMap: Record<string, string> = {
        HO: 'H2O2',
        NaO: 'Na2O2',
        KO: 'K2O2',
        LiO: 'Li2O2',
        Ba2O4: 'BaO2',
        Ca2O4: 'CaO2',
      };
      if (simplifiedMap[clean] === expected.plainFormula) {
        return {
          matched: true,
          errorTag: 'peroxide_simplified',
          hint: `El grupo peróxido O₂²⁻ es indivisible: no simplifiques el subíndice 2 del oxígeno en ${expected.plainFormula}.`,
        };
      }
      return null;
    },
  },
  {
    id: 'amphoteric_multivalent',
    title: 'Anfóteros y multivalentes con rol dual (Cr, Mn, V, Al, Zn, Be, Pb, Sn)',
    category: 'amphoteric',
    affectedElements: ['Cr', 'Mn', 'V', 'Al', 'Zn', 'Be', 'Pb', 'Sn'],
    ruleExplanation:
      'Metales de transición como Cr y Mn cambian de carácter según su estado de oxidación: con valencias bajas (+2, +3) forman óxidos básicos y cationes; con valencias altas (+6 en Cr, +6/+7 en Mn) actúan como no metales ácidos formando anhídridos, oxácidos y oxoaniones (cromato, dicromato, manganato, permanganato). Al, Zn, Be, Pb y Sn son anfóteros.',
    examTrap:
      'Tratar al Cr(+6) o Mn(+7) como cationes básicos, o olvidar que MnO₂ (+4) tiene carácter anfótero mientras MnO₄⁻ es anión permanganato (+7).',
    correctExamples: [
      { formula: 'Cr2O3', name: 'Óxido de cromo (III) (carácter básico/anfótero)' },
      { formula: 'K2Cr2O7', name: 'Dicromato de potasio (Cr actúa con +6)' },
      { formula: 'KMnO4', name: 'Permanganato de potasio (Mn actúa con +7)' },
      { formula: 'Al(OH)3', name: 'Hidróxido de aluminio (anfótero frente a ácidos/bases fuertes)' },
    ],
    wrongExamples: [
      { formulaOrName: 'Permanganato de potasio (II)', whyWrong: 'Mn en MnO₄⁻ está en +7; potasio tiene valencia única +1.' },
      { formulaOrName: 'KCr2O7', whyWrong: 'El ion dicromato Cr₂O₇²⁻ tiene carga -2 y requiere K₂Cr₂O₇.' },
    ],
    practiceFamilies: ['oxide_basic', 'oxide_acid', 'oxosalt', 'oxoacid'],
    matchesCompound: (ast) =>
      astContainsSymbol(ast, ['Cr', 'Mn', 'V', 'Al', 'Zn', 'Be', 'Pb', 'Sn']),
  },
  {
    id: 'latin_roots_traditional',
    title: 'Raíces latinas obligatorias en nomenclatura Tradicional',
    category: 'latin_root',
    affectedElements: ['Fe', 'Cu', 'Au', 'Ag', 'Pb', 'Sn', 'S', 'N', 'Mn'],
    ruleExplanation:
      'En el sistema Tradicional muchos elementos conservan su raíz latina antes de los sufijos -oso / -ico o en el nombre del compuesto: Fe → ferr-, Cu → cupr-, Au → aur-, Ag → argent-, Pb → plumb-, Sn → estann-, S → sulfur-, N → nitr-, Mn → mangan-.',
    examTrap:
      'Escribir "óxido hierroso/hiérrico", "sulfato cobrizo", "hidróxido oroso" o "óxido plomoso" en lugar de ferroso/férrico, cúprico, auroso y plumboso.',
    correctExamples: [
      { formula: 'Fe2(SO4)3', name: 'Sulfato férrico' },
      { formula: 'CuO', name: 'Óxido cúprico' },
      { formula: 'AuCl3', name: 'Cloruro áurico' },
      { formula: 'PbO2', name: 'Óxido plúmbico' },
    ],
    wrongExamples: [
      { formulaOrName: 'Sulfato hiérrico / Sulfato de hierro (III) férrico', whyWrong: 'Debe emplear la raíz latina "ferr-" en Tradicional o "hierro (III)" en Stock sin mezclar sistemas.' },
      { formulaOrName: 'Óxido cobroso', whyWrong: 'La raíz latina correcta del cobre es "cupr-" (cuproso / cúprico).' },
    ],
    practiceFamilies: ['oxide_basic', 'hydroxide', 'binary_salt', 'oxosalt'],
    matchesCompound: (ast) =>
      astContainsSymbol(ast, ['Fe', 'Cu', 'Au', 'Ag', 'Pb', 'Sn', 'S', 'N', 'Mn']),
    checkUserAttempt: (userInput) => {
      const norm = normalizeSimple(userInput);
      const badStemRe =
        /\b(hierroso|hierrosa|hierrico|hierrica|cobroso|cobrosa|cobrico|cobrica|oroso|orosa|orico|orica|plomoso|plomosa|plomico|plomica|estanoso|estanosa|estanico|estanica)\b/;
      if (badStemRe.test(norm)) {
        return {
          matched: true,
          errorTag: 'missing_latin_root',
          hint: 'En nomenclatura Tradicional debes usar la raíz latina (ferr-, cupr-, aur-, plumb-, estann-, argent-).',
        };
      }
      return null;
    },
  },
  {
    id: 'meta_piro_orto_acids',
    title: 'Series meta-, piro- (di-) y orto- según grado de hidratación (P, As, Sb, B, Si)',
    category: 'hydration_prefix',
    affectedElements: ['P', 'As', 'Sb', 'B', 'Si'],
    ruleExplanation:
      'Para P, As, Sb (+3, +5) y B (+3), su óxido ácido se hidrata con +1 H₂O (meta-), +2 H₂O (piro- o di-) o +3 H₂O (orto-). Como la forma orto- es la más estable (H₃PO₄, H₃BO₃), IUPAC/tradicional permiten omitir "orto-" (ácido fosfórico ≡ ácido ortofosfórico). Para Si (+4): H₂SiO₃ es metasilícico (+1 H₂O) y H₄SiO₄ es ortosilícico (+2 H₂O).',
    examTrap:
      'Confundir HPO₃ (ácido metafosfórico, 1 H₂O) con H₃PO₄ (ácido ortofosfórico o fosfórico, 3 H₂O) o con H₄P₂O₇ (ácido pirofosfórico, 2 H₂O).',
    correctExamples: [
      { formula: 'H3PO4', name: 'Ácido fosfórico (o ácido ortofosfórico)', note: 'P₂O₅ + 3 H₂O → H₆P₂O₈ → H₃PO₄' },
      { formula: 'HPO3', name: 'Ácido metafosfórico', note: 'P₂O₅ + 1 H₂O → H₂P₂O₆ → HPO₃' },
      { formula: 'H4P2O7', name: 'Ácido pirofosfórico (o difosfórico)', note: 'P₂O₅ + 2 H₂O → H₄P₂O₇' },
      { formula: 'H4SiO4', name: 'Ácido ortosilícico' },
    ],
    wrongExamples: [
      { formulaOrName: 'HPO3 → ácido fosfórico', whyWrong: 'HPO₃ solo tiene 1 H₂O incorporada: es metafosfórico.' },
      { formulaOrName: 'H4P2O7 → ácido fosfórico', whyWrong: 'Posee 2 átomos de fósforo y 2 H₂O de hidratación: es pirofosfórico.' },
    ],
    practiceFamilies: ['oxoacid_special', 'oxosalt'],
    matchesCompound: (ast) => ast.family === 'oxoacid_special' || astContainsSymbol(ast, ['P', 'As', 'Sb', 'B', 'Si']),
    checkUserAttempt: (userInput, expected) => {
      if (expected.family !== 'oxoacid_special') return null;
      const norm = normalizeSimple(userInput);
      const f = expected.plainFormula;
      if (f === 'H3PO4' && (norm.includes('metafosforico') || norm.includes('pirofosforico'))) {
        return {
          matched: true,
          errorTag: 'meta_piro_orto_confusion',
          hint: 'H₃PO₄ incorpora 3 H₂O por cada P₂O₅: es la forma orto (ácido fosfórico / ortofosfórico).',
        };
      }
      if (f === 'HPO3' && (norm.includes('ortofosforico') || norm === 'acido fosforico')) {
        return {
          matched: true,
          errorTag: 'meta_piro_orto_confusion',
          hint: 'HPO₃ tiene solo 1 molécula de H₂O (+1 H₂O → prefijo meta-): ácido metafosfórico.',
        };
      }
      return null;
    },
  },
  {
    id: 'neutral_oxides',
    title: 'Óxidos neutros (CO, NO, N₂O, NO₂)',
    category: 'neutral_oxide',
    affectedElements: ['C', 'N', 'O'],
    ruleExplanation:
      'Ciertos óxidos de no metales (CO, NO, N₂O, NO₂) no reaccionan con agua para generar ácidos ni bases y muestran valencias atípicas en Tradicional, por lo que se nombran prioritariamente con nomenclatura Sistemática (monóxido de carbono, monóxido de nitrógeno, óxido de dinitrógeno, dióxido de nitrógeno) o Stock.',
    examTrap:
      'Llamar "anhídrido nítrico" al NO o "anhídrido nitroso" al NO₂ cuando corresponden a óxidos neutros.',
    correctExamples: [
      { formula: 'CO', name: 'Monóxido de carbono' },
      { formula: 'NO', name: 'Monóxido de nitrógeno' },
      { formula: 'N2O', name: 'Óxido de dinitrógeno (óxido nitroso trivial)' },
      { formula: 'NO2', name: 'Dióxido de nitrógeno' },
    ],
    wrongExamples: [
      { formulaOrName: 'NO → anhídrido nitroso', whyWrong: 'El anhídrido nitroso corresponde al N₂O₃ (+3), mientras NO es óxido neutro (+2).' },
    ],
    practiceFamilies: ['oxide_neutral'],
    matchesCompound: (ast) =>
      ast.family === 'oxide_neutral' || ['CO', 'NO', 'N2O', 'NO2'].includes(ast.plainFormula),
  },
  {
    id: 'iupac_trivial_names',
    title: 'Nombres comunes/triviales aceptados por IUPAC',
    category: 'trivial_name',
    affectedElements: ['H', 'O', 'N', 'C', 'P', 'As', 'Sb'],
    ruleExplanation:
      'La IUPAC conserva nombres tradicionales muy arraigados como H₂O (agua / oxidano), NH₃ (amoníaco / azano), CH₄ (metano), H₂O₂ (agua oxigenada), así como los hidruros volátiles PH₃ (fosfano / fosfina), AsH₃ (arsano / arsina) y SbH₃ (estibano / estibina).',
    examTrap:
      'Descartar "amoníaco" o "metano" pensando que solo "trihidruro de nitrógeno" es válido, o escribir NH₄ en lugar de NH₃ para el amoníaco neutro.',
    correctExamples: [
      { formula: 'H2O', name: 'Agua (oxidano)' },
      { formula: 'NH3', name: 'Amoníaco / Azano / Trihidruro de nitrógeno' },
      { formula: 'CH4', name: 'Metano / Tetrahidruro de carbono' },
      { formula: 'PH3', name: 'Fosfano / Fosfina / Trihidruro de fósforo' },
    ],
    wrongExamples: [
      { formulaOrName: 'NH4 → Amoníaco', whyWrong: 'NH₄⁺ es el catión amonio; la molécula neutra de amoníaco es NH₃.' },
    ],
    practiceFamilies: ['hydride_volatile', 'peroxide'],
    matchesCompound: (ast) =>
      ast.family === 'hydride_volatile' || ['H2O', 'H2O2', 'NH3', 'CH4', 'PH3', 'AsH3', 'SbH3'].includes(ast.plainFormula),
  },
  {
    id: 'mono_and_stock_omission',
    title: 'Regla de omisión de "mono-" y de números romanos en Stock',
    category: 'omission_rule',
    affectedElements: ['Li', 'Na', 'K', 'Mg', 'Ca', 'Ba', 'Al', 'Zn', 'Ag', 'Cd', 'C'],
    ruleExplanation:
      '1) En Sistemática IUPAC se omite "mono-" en el segundo elemento cuando no aporta distinción (CO₂ es dióxido de carbono, no "dióxido de monocarbono"), pero se conserva en el primero si diferencia especies (CO = monóxido de carbono). 2) En Stock se omite el número romano cuando el catión tiene un único estado de oxidación (Alcalinos +1, Alcalinotérreos +2, Al +3, Zn +2, Cd +2, Ag +1).',
    examTrap:
      'Escribir "óxido de sodio (I)" o "cloruro de aluminio (III)" en opciones estrictas, o usar el subíndice del metal en lugar de su valencia (ej. llamar "óxido de hierro (II)" al Fe₂O₃).',
    correctExamples: [
      { formula: 'CO2', name: 'Dióxido de carbono (sin "monocarbono")' },
      { formula: 'Na2O', name: 'Óxido de sodio (sin "(I)")' },
      { formula: 'Al(OH)3', name: 'Hidróxido de aluminio (sin "(III)")' },
    ],
    wrongExamples: [
      { formulaOrName: 'Dióxido de monocarbono', whyWrong: 'Sobra "mono-" en el segundo elemento.' },
      { formulaOrName: 'Fe₂O₃ → Óxido de hierro (II)', whyWrong: 'Confunde el subíndice 2 del Fe con su estado de oxidación (+3).' },
    ],
    practiceFamilies: ['oxide_basic', 'oxide_acid', 'hydroxide', 'binary_salt'],
    matchesCompound: (ast) =>
      ast.plainFormula === 'CO2' ||
      ast.plainFormula === 'CO' ||
      astContainsSymbol(ast, ['Li', 'Na', 'K', 'Mg', 'Ca', 'Ba', 'Al', 'Zn', 'Ag']),
    checkUserAttempt: (userInput, expected) => {
      const norm = normalizeSimple(userInput);
      if (norm.includes('monocarbono') || norm.includes('monohierro') || norm.includes('monoazufre')) {
        return {
          matched: true,
          errorTag: 'mono_prefix_error',
          hint: 'En IUPAC sistemática se omite el prefijo "mono-" en el segundo elemento.',
        };
      }
      const ox = expected.metadata?.cationOxidation;
      if (ox && expected.names.stock && !expected.names.stock.includes('(') && /\((i|ii|iii|iv)\)/i.test(norm)) {
        return {
          matched: true,
          errorTag: 'stock_redundant_roman',
          hint: 'Este metal posee valencia única: en Stock estricto se omite el número romano.',
        };
      }
      return null;
    },
  },
  {
    id: 'oxygen_fluorides',
    title: 'Oxígeno combinado con Flúor: Fluoruros de oxígeno (OF₂, O₂F₂)',
    category: 'electronegativity',
    affectedElements: ['O', 'F'],
    ruleExplanation:
      'El flúor (χ = 3.98) es el único elemento más electronegativo que el oxígeno (χ = 3.44). Por regla IUPAC, el elemento más electronegativo va a la derecha y da la raíz "-uro": OF₂ y O₂F₂ NO son óxidos de flúor sino fluoruros de oxígeno (O con estado +2 o +1).',
    examTrap:
      'Escribir F₂O o nombrarlo "óxido de flúor" / "monóxido de diflúor" invirtiendo el orden de electronegatividad.',
    correctExamples: [
      { formula: 'OF2', name: 'Difluoruro de oxígeno (O con +2)' },
      { formula: 'O2F2', name: 'Difluoruro de dioxígeno (O con +1)' },
    ],
    wrongExamples: [
      { formulaOrName: 'F2O / Óxido de flúor', whyWrong: 'El flúor siempre tiene número de oxidación -1 y va a la derecha.' },
    ],
    practiceFamilies: ['oxygen_fluoride', 'binary_nonmetal'],
    matchesCompound: (ast) =>
      ast.family === 'oxygen_fluoride' || (astContainsSymbol(ast, ['O']) && astContainsSymbol(ast, ['F'])),
    checkUserAttempt: (userInput, expected) => {
      if (expected.family !== 'oxygen_fluoride') return null;
      const norm = normalizeSimple(userInput);
      if (norm.includes('oxido') && norm.includes('fluor')) {
        return {
          matched: true,
          errorTag: 'oxygen_fluoride_as_oxide',
          hint: 'El flúor es más electronegativo que el oxígeno: se nombra como fluoruro de oxígeno, no como óxido de flúor.',
        };
      }
      return null;
    },
  },
  {
    id: 'hydracids_gas_vs_aqueous',
    title: 'Hidrácidos en estado gaseoso (g) vs. disolución acuosa (ac)',
    category: 'physical_state',
    affectedElements: ['H', 'F', 'Cl', 'Br', 'I', 'S', 'Se', 'Te'],
    ruleExplanation:
      'Los hidrácidos (H + halógeno o calcógeno) cambian de nombre según su estado físico: en estado puro/gaseoso (g) se nombran como halogenuros/calcogenuros de hidrógeno (cloruro de hidrógeno, sulfuro de hidrógeno); disueltos en agua (ac) se comportan como ácidos y toman el sufijo "-hídrico" (ácido clorhídrico, ácido sulfhídrico).',
    examTrap:
      'Llamar "ácido clorhídrico" al HCl(g) o "cloruro de hidrógeno" al HCl(ac) en preguntas con estado físico explícito.',
    correctExamples: [
      { formula: 'HCl(g)', name: 'Cloruro de hidrógeno' },
      { formula: 'HCl(ac)', name: 'Ácido clorhídrico' },
      { formula: 'H2S(g)', name: 'Sulfuro de hidrógeno (monosulfuro de dihidrógeno)' },
      { formula: 'H2S(ac)', name: 'Ácido sulfhídrico' },
    ],
    wrongExamples: [
      { formulaOrName: 'HCl(g) → Ácido clorhídrico', whyWrong: 'Sin disolución acuosa (ac) es un gas covalente: cloruro de hidrógeno.' },
    ],
    practiceFamilies: ['hydracid'],
    matchesCompound: (ast) => ast.family === 'hydracid',
    checkUserAttempt: (userInput, expected) => {
      if (expected.family !== 'hydracid') return null;
      const norm = normalizeSimple(userInput);
      const state = expected.metadata?.state;
      if (state === 'g' && norm.includes('hidrico')) {
        return {
          matched: true,
          errorTag: 'hydracid_state_confusion',
          hint: 'Observa el estado (g): en fase gaseosa se nombra como "-uro de hidrógeno", no como ácido "-hídrico".',
        };
      }
      if (state === 'ac' && !norm.includes('acido') && norm.includes('hidrogeno')) {
        return {
          matched: true,
          errorTag: 'hydracid_state_confusion',
          hint: 'Observa el estado (ac): en disolución acuosa corresponde al ácido "-hídrico".',
        };
      }
      return null;
    },
  },
  {
    id: 'multiplicative_bis_tris',
    title: 'Prefijos multiplicativos bis-, tris-, tetrakis- en grupos complejos',
    category: 'multiplicative_prefix',
    affectedElements: ['Ca', 'Mg', 'Fe', 'Al', 'Cu', 'Pb', 'Cl', 'S', 'N', 'P'],
    ruleExplanation:
      'En nomenclatura Sistemática IUPAC, cuando el nombre del anión poliatómico ya incluye prefijos numéricos (como di-, tri-, tetra- en dioxidoclorato o tetraoxidosulfato), el subíndice exterior del paréntesis se expresa con bis- (2), tris- (3), tetrakis- (4) para evitar confusiones.',
    examTrap:
      'Escribir "di(dioxidoclorato)" en lugar de "bis(dioxidoclorato)" o perder los paréntesis externos al formular (ej. CaClO2_2 en vez de Ca(ClO2)2).',
    correctExamples: [
      { formula: 'Ca(ClO2)2', name: 'Bis(dioxidoclorato) de calcio' },
      { formula: 'Fe2(SO4)3', name: 'Tris[tetraoxidosulfato] de dihierro' },
      { formula: 'Al2(CO3)3', name: 'Tris[trioxidocarbonato] de dialuminio' },
    ],
    wrongExamples: [
      { formulaOrName: 'CaClO22', whyWrong: 'Omitir los paréntesis altera la estequiometría del oxígeno a 22 átomos.' },
      { formulaOrName: 'Tridioxidoclorato', whyWrong: 'Debe usar bis-/tris- fuera del paréntesis cuando el grupo ya tiene di-/tri-/tetra-.' },
    ],
    practiceFamilies: ['oxosalt', 'acid_salt', 'double_salt'],
    matchesCompound: (ast) =>
      ast.tokens.some((t) => t.type === 'group' && (t.subscript ?? 1) > 1 && t.children?.some((c) => c.symbol !== 'O' && c.symbol !== 'H')),
  },
] as const;

/**
 * Busca una excepción por su ID único.
 */
export function getExceptionRuleById(id: string): ExceptionRule | undefined {
  return EXCEPTIONS_REGISTRY.find((r) => r.id === id);
}

/**
 * Ejecuta todas las reglas de excepción aplicables para inspeccionar un intento erróneo del estudiante.
 */
export function diagnoseAttemptWithExceptions(
  userInput: string,
  expected: CompoundAST
): ExceptionAttemptDiagnostic | null {
  for (const rule of EXCEPTIONS_REGISTRY) {
    if (rule.checkUserAttempt) {
      const diag = rule.checkUserAttempt(userInput, expected);
      if (diag?.matched) {
        return diag;
      }
    }
  }
  return null;
}

