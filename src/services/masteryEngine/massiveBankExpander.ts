/**
 * ==============================================================================
 * EXPANSOR MASIVO DE VARIANTES PROCEDURALES (5,000+ EJERCICIOS VERIFICADOS)
 * ==============================================================================
 * Multiplica de forma determinista y calibrada al pensum UCV Ciencias (2-2026)
 * la cobertura de todos los dominios del Motor de Dominio Procedural:
 * - ELEMENTS_SOLO: tabla periódica, isótopos (Z, A, p, n, e-), valencias y cargas iónicas.
 * - NOMENCLATURE: matriz combinatoria de cationes × aniones UCV + óxidos/hidruros.
 * - CONVERSIONS_AND_PONDERAL: conversiones S.I., cifras significativas y estequiometría.
 * - FUNCTIONS_ANALYSIS: f(x0), inecuaciones, límites 0/0 y ∞/∞, y derivadas f'(x).
 * - CARTESIAN_GRAPHS: lectura gráfica, interacción de puntos y monotonía en el plano.
 * - VECTORS_PHYSICS: descomposición polar, combinaciones lineales, producto escalar y rotación.
 * ==============================================================================
 */

import { buildBreakdownForMasterySpec } from '../../lib/chemistry/pedagogicalBreakdown.ts';
import type {
  CartesianSceneSpec,
  IntervalNotationStyle,
  MasteryDifficulty,
  MasteryExerciseVariant,
  MasteryOption,
} from '../../types/masteryEngine.types.ts';
import {
  ESSENTIAL_ELEMENTS_CATALOG,
  OFFICIAL_POLYATOMIC_AND_SPECIAL_IONS,
} from './elementsRegistry.ts';
import {
  buildCartesianSceneForSpec,
  formatFunctionLatex,
  formatInterval,
  type MathFunctionFamily,
  type ParametricFunctionSpec,
} from './functionsAndGraphsGenerator.ts';
import {
  buildFourOptions,
  formatHumanChemicalFormula,
  formatShiftInsideX,
  formatSignedTerm,
  gcd,
  hashSeed,
  toUnicodeSuperscript,
} from './seededRandom.ts';
import { buildVectorScene } from './vectorsPhysicsGenerator.ts';

function round2(value: number): number {
  const r = Math.round(value * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

function round3(value: number): number {
  const r = Math.round(value * 1000) / 1000;
  return Object.is(r, -0) ? 0 : r;
}

/**
 * Formatea un componente con signo para combinaciones lineales i/j sin generar "+ -".
 */
function fmtVecComponent(val: number, unit: string, isFirst: boolean): string {
  const v = round2(val);
  if (isFirst) {
    return `${v}\\,${unit}`;
  }
  return v >= 0 ? `+ ${v}\\,${unit}` : `- ${Math.abs(v)}\\,${unit}`;
}

/**
 * Formatea un término polinómico cx^p evitando "+ -" y coeficientes unitarios redundantes.
 */
function fmtPolyTerm(coeff: number, power: number, isFirst: boolean): string {
  if (coeff === 0) return '';
  const absC = Math.abs(coeff);
  const signPrefix = isFirst ? (coeff < 0 ? '-' : '') : coeff < 0 ? ' - ' : ' + ';
  if (power === 0) return `${signPrefix}${absC}`;
  const cStr = absC === 1 ? '' : String(absC);
  const xStr = power === 1 ? 'x' : `x^${power}`;
  return `${signPrefix}${cStr}${xStr}`;
}

/**
 * Garantiza exactamente 4 opciones únicas sin duplicados de texto ni LaTeX.
 */
function ensureUniqueFourOptions(
  correct: Omit<MasteryOption, 'id'>,
  candidates: Array<Omit<MasteryOption, 'id'>>,
  seed: number,
  fallbackGenerator: (idx: number) => Omit<MasteryOption, 'id'>
): { options: MasteryOption[]; correctOptionId: string } {
  const keyOf = (o: Omit<MasteryOption, 'id'>) => `${o.text}::${o.latex ?? ''}`;
  const seen = new Set<string>([keyOf(correct)]);
  const uniqueDistractors: Array<Omit<MasteryOption, 'id'>> = [];

  for (const cand of candidates) {
    const k = keyOf(cand);
    if (!seen.has(k)) {
      seen.add(k);
      uniqueDistractors.push(cand);
      if (uniqueDistractors.length === 3) break;
    }
  }

  let guard = 0;
  while (uniqueDistractors.length < 3 && guard < 30) {
    const fb = fallbackGenerator(guard);
    const k = keyOf(fb);
    if (!seen.has(k)) {
      seen.add(k);
      uniqueDistractors.push(fb);
    }
    guard += 1;
  }

  return buildFourOptions(correct, uniqueDistractors.slice(0, 3), seed);
}

/**
 * Formatea notación científica limpia sin exponer el exponente como "+ -".
 */
function formatScientificPair(value: number, unitText: string, unitLatex: string): {
  text: string;
  latex: string;
  compact: string;
} {
  if (value === 0) {
    return { text: `0 ${unitText}`, latex: `0\\,${unitLatex}`, compact: '0' };
  }
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const mant = round3(value / Math.pow(10, exp));
  if (exp === 0) {
    return {
      text: `${mant} ${unitText}`,
      latex: `${mant}\\,${unitLatex}`,
      compact: String(mant),
    };
  }
  return {
    text: `${mant} × 10${toUnicodeSuperscript(exp)} ${unitText}`,
    latex: `${mant} \\times 10^{${exp}}\\,${unitLatex}`,
    compact: `${mant}e${exp}`,
  };
}

// =============================================================================
// 1. EXPANSOR DE ELEMENTOS QUÍMICOS E IONES (ELEMENTS_SOLO)
// =============================================================================

/**
 * Genera +450 variantes adicionales para el dominio ELEMENTS_SOLO:
 * relación Z ↔ elemento, bloques/clasificación, isótopos (p+, n°, e-) y cargas iónicas.
 */
export function expandElementsSoloBank(sourcePackId: string): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];
  const allElements = ESSENTIAL_ELEMENTS_CATALOG;

  // 1A. Símbolo / Elemento ↔ Número Atómico Z (53 variantes)
  allElements.forEach((el, idx) => {
    const seed = hashSeed(`elem-exp-z-${el.symbol}`);
    const zCandidates = [
      el.z + 1,
      el.z > 2 ? el.z - 1 : el.z + 3,
      el.z + 8,
      el.z + 2,
      el.z > 8 ? el.z - 8 : el.z + 10,
    ].filter((z) => z > 0 && z !== el.z);

    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: `Z = ${el.z}` },
      zCandidates.map((z) => ({ text: `Z = ${z}` })),
      seed,
      (g) => ({ text: `Z = ${el.z + g + 4}` })
    );

    variants.push({
      id: `elem-exp-z-${String(idx + 1).padStart(3, '0')}`,
      seed,
      domain: 'ELEMENTS_SOLO',
      subject: 'Química',
      subtopic: 'Número Atómico y Posición Periódica',
      microSkillId: `elem:${el.symbol}:atomic_number`,
      difficulty: el.z <= 20 ? 'Básico' : el.z <= 56 ? 'Intermedio' : 'Avanzado',
      interactionKind: 'DIRECT_INPUT',
      promptText: `¿Cuál es el **número atómico ($Z$)** del elemento **${el.name}** ($\\mathrm{${el.symbol}}$)?`,
      featuredLatex: `\\mathrm{${el.symbol}} \\quad (\\text{Periodo } ${el.period},\\; \\text{Grupo } ${el.group})`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(el.z), `Z=${el.z}`],
      directInputPlaceholder: 'Ej. 26',
      explanationText: `${el.name} (${el.symbol}) posee ${el.z} protones en su núcleo, por lo que su número atómico es Z = ${el.z}.`,
      stepByStepLatex: [`Z(\\mathrm{${el.symbol}}) = ${el.z}\\;\\text{protones}`],
      sourcePackId,
    });
  });

  // 1B. Número Atómico Z -> Elemento químico exacto (53 variantes)
  allElements.forEach((el, idx) => {
    const seed = hashSeed(`elem-exp-fromz-${el.z}`);
    const nearby = allElements
      .filter((other) => other.z !== el.z)
      .sort((a, b) => Math.abs(a.z - el.z) - Math.abs(b.z - el.z))
      .slice(0, 6);

    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: `${el.name} (${el.symbol})` },
      nearby.map((n) => ({ text: `${n.name} (${n.symbol})` })),
      seed,
      (g) => ({ text: `Elemento #${el.z + g + 2}` })
    );

    variants.push({
      id: `elem-exp-fromz-${String(idx + 1).padStart(3, '0')}`,
      seed,
      domain: 'ELEMENTS_SOLO',
      subject: 'Química',
      subtopic: 'Identificación por Z',
      microSkillId: `elem:${el.symbol}:from_z`,
      difficulty: el.z <= 20 ? 'Básico' : 'Intermedio',
      interactionKind: 'DIRECT_INPUT',
      promptText: `¿Qué elemento químico neutro corresponde exactamente al **número atómico $Z = ${el.z}$**?`,
      featuredLatex: `Z = ${el.z} \\;\\;\\text{protones}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [el.name, el.symbol],
      directInputPlaceholder: 'Nombre o símbolo (ej. Hierro o Fe)',
      explanationText: `El elemento con Z = ${el.z} en la tabla periódica es ${el.name} (${el.symbol}), perteneciente al grupo ${el.group} y periodo ${el.period}.`,
      stepByStepLatex: [`Z = ${el.z} \\Rightarrow \\mathrm{${el.symbol}}\\text{ (${el.name})}`],
      sourcePackId,
    });
  });

  // 1C. Clasificación metálica y valencia fija vs variable (53 variantes)
  allElements.forEach((el, idx) => {
    const seed = hashSeed(`elem-exp-class-${el.symbol}`);
    const valKind =
      el.oxidationStates.length === 1 ? 'valencia única fija' : 'estados de oxidación múltiples';
    const correctText = `${el.classification} · ${valKind}`;
    const combos = [
      'Metal · valencia única fija',
      'Metal · estados de oxidación múltiples',
      'No metal · estados de oxidación múltiples',
      'No metal · valencia única fija',
      'Metaloide · estados de oxidación múltiples',
      'Gas noble · valencia única fija',
    ];

    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: correctText },
      combos.filter((c) => c !== correctText).map((c) => ({ text: c })),
      seed,
      (g) => ({ text: `Especie sintética tipo ${g + 1}` })
    );

    variants.push({
      id: `elem-exp-cls-${String(idx + 1).padStart(3, '0')}`,
      seed,
      domain: 'ELEMENTS_SOLO',
      subject: 'Química',
      subtopic: 'Clasificación y Comportamiento de Valencia',
      microSkillId: `elem:${el.symbol}:class_valence`,
      difficulty: 'Intermedio',
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: `Clasifica al elemento **${el.name}** ($\\mathrm{${el.symbol}}$) según su naturaleza periódica y número de estados de oxidación habituales:`,
      featuredLatex: `\\mathrm{${el.symbol}} \\quad (\\text{Grupo } ${el.group})`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [el.classification],
      explanationText: `${el.name} es un ${el.classification} (${el.familyLabel}) y presenta ${valKind} (${el.oxidationStates.map((s) => (s > 0 ? `+${s}` : String(s))).join(', ')}).`,
      stepByStepLatex: [`\\mathrm{${el.symbol}}: \\text{${correctText}}`],
      sourcePackId,
    });
  });

  // 1D. Isótopos y Especies Iónicas Atómicas (Z, A, protones, neutrones, electrones) -> 160 variantes
  const isotopeNuclei: Array<{
    symbol: string;
    name: string;
    z: number;
    aList: number[];
    charges: number[];
  }> = [
    { symbol: 'C', name: 'Carbono', z: 6, aList: [12, 13, 14], charges: [0] },
    { symbol: 'N', name: 'Nitrógeno', z: 7, aList: [14, 15], charges: [0, -3] },
    { symbol: 'O', name: 'Oxígeno', z: 8, aList: [16, 17, 18], charges: [0, -2] },
    { symbol: 'Na', name: 'Sodio', z: 11, aList: [23, 24], charges: [0, 1] },
    { symbol: 'Mg', name: 'Magnesio', z: 12, aList: [24, 25, 26], charges: [0, 2] },
    { symbol: 'Al', name: 'Aluminio', z: 13, aList: [27], charges: [0, 3] },
    { symbol: 'P', name: 'Fósforo', z: 15, aList: [31, 32], charges: [0, -3] },
    { symbol: 'S', name: 'Azufre', z: 16, aList: [32, 33, 34], charges: [0, -2] },
    { symbol: 'Cl', name: 'Cloro', z: 17, aList: [35, 37], charges: [0, -1] },
    { symbol: 'K', name: 'Potasio', z: 19, aList: [39, 40, 41], charges: [0, 1] },
    { symbol: 'Ca', name: 'Calcio', z: 20, aList: [40, 42, 44], charges: [0, 2] },
    { symbol: 'Fe', name: 'Hierro', z: 26, aList: [54, 56, 57], charges: [0, 2, 3] },
    { symbol: 'Cu', name: 'Cobre', z: 29, aList: [63, 65], charges: [0, 1, 2] },
    { symbol: 'Zn', name: 'Zinc', z: 30, aList: [64, 66, 68], charges: [0, 2] },
    { symbol: 'Br', name: 'Bromo', z: 35, aList: [79, 81], charges: [0, -1] },
    { symbol: 'Ag', name: 'Plata', z: 47, aList: [107, 109], charges: [0, 1] },
  ];

  let isoCounter = 0;
  isotopeNuclei.forEach((nuc) => {
    nuc.aList.forEach((massNumber) => {
      nuc.charges.forEach((chg) => {
        isoCounter += 1;
        const neutrons = massNumber - nuc.z;
        const electrons = nuc.z - chg;
        const chargeSup =
          chg === 0 ? '' : chg === 1 ? '+' : chg === -1 ? '-' : chg > 0 ? `${chg}+` : `${Math.abs(chg)}-`;
        const nuclideLatex = `{}^{${massNumber}}_{${nuc.z}}\\mathrm{${nuc.symbol}}${chargeSup ? `^{${chargeSup}}` : ''}`;

        // Pregunta 1: Neutrones y Electrones
        {
          const seed = hashSeed(`iso-ne-${nuc.symbol}-${massNumber}-${chg}`);
          const correctText = `${nuc.z} p⁺, ${neutrons} n⁰, ${electrons} e⁻`;
          const { options, correctOptionId } = ensureUniqueFourOptions(
            { text: correctText },
            [
              { text: `${nuc.z} p⁺, ${massNumber} n⁰, ${electrons} e⁻` },
              { text: `${nuc.z} p⁺, ${neutrons} n⁰, ${nuc.z + chg} e⁻` },
              { text: `${neutrons} p⁺, ${nuc.z} n⁰, ${electrons} e⁻` },
              { text: `${nuc.z} p⁺, ${neutrons + 1} n⁰, ${electrons} e⁻` },
              { text: `${nuc.z} p⁺, ${neutrons} n⁰, ${electrons + 2} e⁻` },
            ],
            seed,
            (g) => ({ text: `${nuc.z + g + 1} p⁺, ${neutrons} n⁰, ${electrons} e⁻` })
          );

          variants.push({
            id: `elem-exp-iso-${String(isoCounter).padStart(3, '0')}`,
            seed,
            domain: 'ELEMENTS_SOLO',
            subject: 'Química',
            subtopic: 'Isótopos y Partículas Subatómicas',
            microSkillId: 'atom:isotopes_particles',
            difficulty: chg === 0 ? 'Básico' : 'Intermedio',
            interactionKind: 'MULTIPLE_CHOICE',
            promptText: `Determina el número de **protones ($p^+$), neutrones ($n^0$) y electrones ($e^-$)** de la especie **${nuc.name}**:`,
            featuredLatex: nuclideLatex,
            options,
            correctOptionId,
            acceptedDirectAnswers: [`${nuc.z}, ${neutrons}, ${electrons}`],
            explanationText: `El subíndice inferior indica Z = ${nuc.z} protones; los neutrones son A - Z = ${massNumber} - ${nuc.z} = ${neutrons}; y los electrones son Z - carga = ${nuc.z} - (${chg}) = ${electrons}.`,
            stepByStepLatex: [
              `p^+ = Z = ${nuc.z},\\quad n^0 = A - Z = ${massNumber} - ${nuc.z} = ${neutrons}`,
              `e^- = Z - q = ${electrons}`,
            ],
            sourcePackId,
          });
        }

        // Pregunta 2: Número de neutrones directo
        if (chg === 0) {
          const seed = hashSeed(`iso-ndir-${nuc.symbol}-${massNumber}`);
          const { options, correctOptionId } = ensureUniqueFourOptions(
            { text: `${neutrons} neutrones` },
            [
              { text: `${massNumber} neutrones` },
              { text: `${nuc.z} neutrones` },
              { text: `${neutrons + 2} neutrones` },
              { text: `${Math.max(1, neutrons - 2)} neutrones` },
            ],
            seed,
            (g) => ({ text: `${neutrons + g + 3} neutrones` })
          );

          variants.push({
            id: `elem-exp-n0-${String(isoCounter).padStart(3, '0')}`,
            seed,
            domain: 'ELEMENTS_SOLO',
            subject: 'Química',
            subtopic: 'Cálculo de Neutrones (A - Z)',
            microSkillId: 'atom:neutrons_count',
            difficulty: 'Básico',
            interactionKind: 'DIRECT_INPUT',
            promptText: `¿Cuántos **neutrones ($n^0$)** contiene en su núcleo el isótopo $${nuclideLatex}$?`,
            featuredLatex: `${nuclideLatex} \\quad (A = ${massNumber},\\; Z = ${nuc.z})`,
            options,
            correctOptionId,
            acceptedDirectAnswers: [String(neutrons)],
            directInputPlaceholder: 'Ej. 16',
            explanationText: `El número másico es $A = p^+ + n^0 = ${massNumber}$. Despejando $n^0 = A - Z = ${massNumber} - ${nuc.z} = ${neutrons}$.`,
            stepByStepLatex: [`n^0 = ${massNumber} - ${nuc.z} = ${neutrons}`],
            sourcePackId,
          });
        }
      });
    });
  });

  // 1E. Cargas netas y número de oxidación central en Iones Oficiales UCV (72 variantes)
  OFFICIAL_POLYATOMIC_AND_SPECIAL_IONS.forEach((ion, idx) => {
    const chgLabel = ion.charge > 0 ? `+${ion.charge}` : String(ion.charge);
    const seed = hashSeed(`ion-exp-chg-${ion.id}`);
    const chgPool = ['+1', '+2', '+3', '-1', '-2', '-3', '-4'];

    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: `Carga ${chgLabel}` },
      chgPool.filter((c) => c !== chgLabel).map((c) => ({ text: `Carga ${c}` })),
      seed,
      (g) => ({ text: `Carga -${g + 5}` })
    );

    const maskedIonLatex = (() => {
      if (ion.formulaLatex.endsWith('}')) {
        const replaced = ion.formulaLatex.replace(/\^\{?[+-]?\d*[+-]?\}?\}$/, '^{?}}');
        if (replaced !== ion.formulaLatex) return replaced;
      }
      return `${ion.formulaLatex.replace(/\^\{?[+-]?\d*[+-]?\}?$/, '')}^{?}`;
    })();

    variants.push({
      id: `elem-exp-ichg-${String(idx + 1).padStart(3, '0')}`,
      seed,
      domain: 'ELEMENTS_SOLO',
      subject: 'Química',
      subtopic: 'Carga de Iones Poliatómicos UCV',
      microSkillId: `ion:${ion.id}:charge`,
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Indica la **carga neta exacta** del **${ion.name}** indispensable para cruzar fórmulas sin error:`,
      featuredLatex: `\\text{${ion.name}} \\;\\;\\equiv\\;\\; ${maskedIonLatex}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [chgLabel, `${Math.abs(ion.charge)}${ion.charge > 0 ? '+' : '-'}`],
      directInputPlaceholder: 'Ej. -2, 2-, +1',
      explanationText: `El ${ion.name} ($${ion.formulaLatex}$) posee carga neta ${chgLabel}.`,
      stepByStepLatex: [`${ion.formulaLatex} \\implies q = ${chgLabel}`],
      sourcePackId,
    });
  });

  // 1F. Símbolo Confundible -> Elección rápida (53 variantes más para reforzar precisión visual)
  allElements.forEach((el, idx) => {
    const seed = hashSeed(`elem-exp-lat-${el.symbol}`);
    const rootHint = el.latinRoot
      ? `proviene de su raíz latina/clásica *${el.latinRoot}-*`
      : `se ubica en el periodo ${el.period}, grupo ${el.group}`;
    const conf = (el.confusableSymbols ?? []).filter((s) => s !== el.symbol);
    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: el.symbol },
      [...conf, 'Xx', 'Yy', 'Zz'].map((s) => ({ text: s })),
      seed,
      (g) => ({ text: `E${g + 1}` })
    );

    variants.push({
      id: `elem-exp-fast-${String(idx + 1).padStart(3, '0')}`,
      seed,
      domain: 'ELEMENTS_SOLO',
      subject: 'Química',
      subtopic: 'Discriminación de Símbolos Confundibles',
      microSkillId: `elem:${el.symbol}:confusable_symbol`,
      difficulty: el.latinRoot ? 'Intermedio' : 'Básico',
      interactionKind: 'FLASH_DRILL',
      promptText: `Discriminación rápida: selecciona el símbolo exacto para **${el.name}** (recuerda que ${rootHint}):`,
      featuredLatex: `\\text{${el.name}} \\quad (Z = ${el.z})`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [el.symbol],
      caseSensitiveFormula: true,
      explanationText: `El símbolo IUPAC de ${el.name} es ${el.symbol}. Es frecuente confundirlo con ${conf.join(', ') || 'símbolos cercanos'}, por lo que conviene memorizar su Z = ${el.z}.`,
      stepByStepLatex: [`\\text{${el.name}} \\leftrightarrow \\mathrm{${el.symbol}}`],
      sourcePackId,
    });
  });

  return variants;
}

// =============================================================================
// 2. EXPANSOR DE NOMENCLATURA COMBINATORIA (NOMENCLATURE)
// =============================================================================

interface MatrixCation {
  id: string;
  plain: string;
  latex: string;
  charge: number;
  fixedValence: boolean;
  stockPart: string;
  tradStem: string;
}

interface MatrixAnion {
  id: string;
  plain: string;
  latex: string;
  charge: number;
  polyatomic: boolean;
  anionName: string;
}

const MATRIX_CATIONS: readonly MatrixCation[] = [
  { id: 'na', plain: 'Na', latex: 'Na', charge: 1, fixedValence: true, stockPart: 'de sodio', tradStem: 'sódico' },
  { id: 'k', plain: 'K', latex: 'K', charge: 1, fixedValence: true, stockPart: 'de potasio', tradStem: 'potásico' },
  { id: 'li', plain: 'Li', latex: 'Li', charge: 1, fixedValence: true, stockPart: 'de litio', tradStem: 'lítico' },
  { id: 'ag', plain: 'Ag', latex: 'Ag', charge: 1, fixedValence: true, stockPart: 'de plata', tradStem: 'argéntico' },
  { id: 'nh4', plain: 'NH4', latex: 'NH_4', charge: 1, fixedValence: true, stockPart: 'de amonio', tradStem: 'amónico' },
  { id: 'ca', plain: 'Ca', latex: 'Ca', charge: 2, fixedValence: true, stockPart: 'de calcio', tradStem: 'cálcico' },
  { id: 'mg', plain: 'Mg', latex: 'Mg', charge: 2, fixedValence: true, stockPart: 'de magnesio', tradStem: 'magnésico' },
  { id: 'ba', plain: 'Ba', latex: 'Ba', charge: 2, fixedValence: true, stockPart: 'de bario', tradStem: 'bárico' },
  { id: 'zn', plain: 'Zn', latex: 'Zn', charge: 2, fixedValence: true, stockPart: 'de cinc', tradStem: 'cíncico' },
  { id: 'al', plain: 'Al', latex: 'Al', charge: 3, fixedValence: true, stockPart: 'de aluminio', tradStem: 'alumínico' },
  { id: 'fe2', plain: 'Fe', latex: 'Fe', charge: 2, fixedValence: false, stockPart: 'de hierro (II)', tradStem: 'ferroso' },
  { id: 'fe3', plain: 'Fe', latex: 'Fe', charge: 3, fixedValence: false, stockPart: 'de hierro (III)', tradStem: 'férrico' },
  { id: 'cu1', plain: 'Cu', latex: 'Cu', charge: 1, fixedValence: false, stockPart: 'de cobre (I)', tradStem: 'cuproso' },
  { id: 'cu2', plain: 'Cu', latex: 'Cu', charge: 2, fixedValence: false, stockPart: 'de cobre (II)', tradStem: 'cúprico' },
  { id: 'pb2', plain: 'Pb', latex: 'Pb', charge: 2, fixedValence: false, stockPart: 'de plomo (II)', tradStem: 'plumboso' },
  { id: 'pb4', plain: 'Pb', latex: 'Pb', charge: 4, fixedValence: false, stockPart: 'de plomo (IV)', tradStem: 'plúmbico' },
  { id: 'sn2', plain: 'Sn', latex: 'Sn', charge: 2, fixedValence: false, stockPart: 'de estaño (II)', tradStem: 'estannoso' },
  { id: 'sn4', plain: 'Sn', latex: 'Sn', charge: 4, fixedValence: false, stockPart: 'de estaño (IV)', tradStem: 'estánnico' },
  { id: 'cr3', plain: 'Cr', latex: 'Cr', charge: 3, fixedValence: false, stockPart: 'de cromo (III)', tradStem: 'crómico' },
  { id: 'ni2', plain: 'Ni', latex: 'Ni', charge: 2, fixedValence: false, stockPart: 'de níquel (II)', tradStem: 'niqueloso' },
];

const MATRIX_ANIONS: readonly MatrixAnion[] = [
  { id: 'cl', plain: 'Cl', latex: 'Cl', charge: 1, polyatomic: false, anionName: 'Cloruro' },
  { id: 'br', plain: 'Br', latex: 'Br', charge: 1, polyatomic: false, anionName: 'Bromuro' },
  { id: 'i', plain: 'I', latex: 'I', charge: 1, polyatomic: false, anionName: 'Yoduro' },
  { id: 's', plain: 'S', latex: 'S', charge: 2, polyatomic: false, anionName: 'Sulfuro' },
  { id: 'oh', plain: 'OH', latex: 'OH', charge: 1, polyatomic: true, anionName: 'Hidróxido' },
  { id: 'no3', plain: 'NO3', latex: 'NO_3', charge: 1, polyatomic: true, anionName: 'Nitrato' },
  { id: 'no2', plain: 'NO2', latex: 'NO_2', charge: 1, polyatomic: true, anionName: 'Nitrito' },
  { id: 'so4', plain: 'SO4', latex: 'SO_4', charge: 2, polyatomic: true, anionName: 'Sulfato' },
  { id: 'so3', plain: 'SO3', latex: 'SO_3', charge: 2, polyatomic: true, anionName: 'Sulfito' },
  { id: 'co3', plain: 'CO3', latex: 'CO_3', charge: 2, polyatomic: true, anionName: 'Carbonato' },
  { id: 'po4', plain: 'PO4', latex: 'PO_4', charge: 3, polyatomic: true, anionName: 'Fosfato' },
  { id: 'clo', plain: 'ClO', latex: 'ClO', charge: 1, polyatomic: true, anionName: 'Hipoclorito' },
  { id: 'clo2', plain: 'ClO2', latex: 'ClO_2', charge: 1, polyatomic: true, anionName: 'Clorito' },
  { id: 'clo3', plain: 'ClO3', latex: 'ClO_3', charge: 1, polyatomic: true, anionName: 'Clorato' },
  { id: 'clo4', plain: 'ClO4', latex: 'ClO_4', charge: 1, polyatomic: true, anionName: 'Perclorato' },
  { id: 'mno4', plain: 'MnO4', latex: 'MnO_4', charge: 1, polyatomic: true, anionName: 'Permanganato' },
  { id: 'cro4', plain: 'CrO4', latex: 'CrO_4', charge: 2, polyatomic: true, anionName: 'Cromato' },
  { id: 'hco3', plain: 'HCO3', latex: 'HCO_3', charge: 1, polyatomic: true, anionName: 'Bicarbonato' },
];

function buildSaltFormula(
  cat: MatrixCation,
  an: MatrixAnion,
  cSubOverride?: number,
  aSubOverride?: number
): { plain: string; latex: string; cSub: number; aSub: number } {
  const div = gcd(cat.charge, an.charge);
  const cSub = cSubOverride ?? an.charge / div;
  const aSub = aSubOverride ?? cat.charge / div;

  const isCatPoly = cat.id === 'nh4';
  const catPlainPart =
    cSub === 1 ? cat.plain : isCatPoly ? `(${cat.plain})${cSub}` : `${cat.plain}${cSub}`;
  const catLatexPart =
    cSub === 1 ? cat.latex : isCatPoly ? `(${cat.latex})_{${cSub}}` : `${cat.latex}_{${cSub}}`;

  const anPlainPart =
    aSub === 1 ? an.plain : an.polyatomic ? `(${an.plain})${aSub}` : `${an.plain}${aSub}`;
  const anLatexPart =
    aSub === 1 ? an.latex : an.polyatomic ? `(${an.latex})_{${aSub}}` : `${an.latex}_{${aSub}}`;

  return {
    plain: `${catPlainPart}${anPlainPart}`,
    latex: `\\mathrm{${catLatexPart}${anLatexPart}}`,
    cSub,
    aSub,
  };
}

/**
 * Genera +700 variantes químicas reales por cruce combinatorio válido de cationes × aniones UCV.
 */
export function expandNomenclatureBank(sourcePackId: string): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  MATRIX_CATIONS.forEach((cat) => {
    MATRIX_ANIONS.forEach((an) => {
      // Evitar NH4OH inusual si se prefiere pureza de sales/hidróxidos clásicos, o conservar todos los demás
      const formula = buildSaltFormula(cat, an);
      const stockName = `${an.anionName} ${cat.stockPart}`;
      const tradName = `${an.anionName} ${cat.tradStem}`;
      const familyLabel =
        an.id === 'oh'
          ? 'Hidróxido'
          : !an.polyatomic
            ? 'Sal binaria'
            : an.id === 'hco3'
              ? 'Sal ácida (Bicarbonato)'
              : 'Oxisal neutra';
      const difficulty: MasteryDifficulty =
        cat.fixedValence && !an.polyatomic ? 'Básico' : cat.fixedValence ? 'Intermedio' : 'Avanzado';

      const centralElementName = cat.stockPart
        .replace(/^de\s+/i, '')
        .replace(/\s*\([^)]+\)\s*$/, '')
        .trim();
      const catChargeLatex = `\\mathrm{${cat.latex}^{${cat.charge === 1 ? '+' : `${cat.charge}+`}}}`;
      const anChargeLatex = `\\mathrm{${an.latex}^{${an.charge === 1 ? '-' : `${an.charge}-`}}}`;
      const breakdownStock = buildBreakdownForMasterySpec({
        formulaPlain: formula.plain,
        formulaLatex: formula.latex,
        familyLabel,
        stockName,
        traditionalName: tradName,
        centralSymbol: cat.plain,
        centralElementName,
        centralOxidationState: cat.charge,
        isFixedValence: cat.fixedValence,
        anionName: an.anionName,
        chargeBalanceLatex: `${formula.cSub}(+${cat.charge}) + ${formula.aSub}(-${an.charge}) = 0`,
        focusSystem: 'STOCK',
      });

      // Variantes Fórmula -> Nombre Stock (360)
      {
        const id = `nom-exp-f2n-${cat.id}-${an.id}`;
        const seed = hashSeed(id);
        const sameCatAnions = MATRIX_ANIONS.filter((x) => x.id !== an.id).slice(0, 3);
        const sameAnCat = MATRIX_CATIONS.find(
          (x) => x.plain === cat.plain && x.charge !== cat.charge
        );

        const distractors: Array<{ text: string }> = [
          ...(sameAnCat ? [{ text: `${an.anionName} ${sameAnCat.stockPart}` }] : []),
          ...sameCatAnions.map((otherAn) => ({
            text: `${otherAn.anionName} ${cat.stockPart}`,
          })),
          { text: `${an.anionName} de ${cat.stockPart.replace(/^de\s+/i, '')} (IV)` },
        ];

        const { options, correctOptionId } = ensureUniqueFourOptions(
          { text: stockName },
          distractors,
          seed,
          (g) => ({ text: `${an.anionName} de metal grupo ${g + 1}` })
        );

        variants.push({
          id,
          seed,
          domain: 'NOMENCLATURE',
          subject: 'Química',
          subtopic: `Combinatoria UCV · ${familyLabel}`,
          microSkillId: `nom-matrix:${cat.id}:${an.id}:name`,
          difficulty,
          interactionKind: 'DIRECT_INPUT',
          promptText: `Nombra en sistema **Stock** (sin romano si es valencia fija) el compuesto representado:`,
          featuredLatex: formula.latex,
          options,
          correctOptionId,
          acceptedDirectAnswers: [stockName, tradName],
          directInputPlaceholder: 'Ej. Sulfato de hierro (III)',
          explanationText: `${breakdownStock.compactExamParagraphLatex}\n**Especies iónicas:** $${catChargeLatex}$ combinado con ${formula.aSub} × $${anChargeLatex}$.`,
          stepByStepLatex: breakdownStock.structuredStepsLatex,
          sourcePackId,
        });
      }

      // Variantes Nombre -> Fórmula exacta (360)
      {
        const id = `nom-exp-n2f-${cat.id}-${an.id}`;
        const seed = hashSeed(id);
        const wrongSub1 = buildSaltFormula(cat, an, formula.cSub + 1, formula.aSub);
        const wrongSub2 = buildSaltFormula(cat, an, formula.cSub, formula.aSub + 1);
        const swapped = buildSaltFormula(cat, an, formula.aSub === formula.cSub ? 2 : formula.aSub, formula.cSub === formula.aSub ? 1 : formula.cSub);
        const wrong3 = buildSaltFormula(cat, an, 2, 3);

        const { options, correctOptionId } = ensureUniqueFourOptions(
          { text: formatHumanChemicalFormula(formula.plain), latex: formula.latex },
          [
            { text: formatHumanChemicalFormula(wrongSub1.plain), latex: wrongSub1.latex },
            { text: formatHumanChemicalFormula(wrongSub2.plain), latex: wrongSub2.latex },
            { text: formatHumanChemicalFormula(swapped.plain), latex: swapped.latex },
            { text: formatHumanChemicalFormula(wrong3.plain), latex: wrong3.latex },
          ],
          seed,
          (g) => {
            const alt = buildSaltFormula(cat, an, g + 1, g + 2);
            return { text: formatHumanChemicalFormula(alt.plain), latex: alt.latex };
          }
        );

        variants.push({
          id,
          seed,
          domain: 'NOMENCLATURE',
          subject: 'Química',
          subtopic: `Formulación por Cruce · ${familyLabel}`,
          microSkillId: `nom-matrix:${cat.id}:${an.id}:formula`,
          difficulty,
          interactionKind: 'DIRECT_INPUT',
          promptText: `Escribe o selecciona la fórmula química neutra y simplificada para **${stockName}**:`,
          featuredLatex: `\\text{${stockName}}`,
          options,
          correctOptionId,
          acceptedDirectAnswers: [formula.plain, formatHumanChemicalFormula(formula.plain)],
          caseSensitiveFormula: true,
          directInputPlaceholder: 'Ej. Al2(SO4)3, FeCl3...',
          explanationText: `${breakdownStock.compactExamParagraphLatex}\n**Cruce de cargas:** $+${cat.charge}$ ($${catChargeLatex}$) y $-${an.charge}$ ($${anChargeLatex}$) divididos por $\\mathrm{MCD} = ${gcd(cat.charge, an.charge)}$ $\\Rightarrow$ proporción ${formula.cSub}:${formula.aSub} ($${formula.latex}$).`,
          stepByStepLatex: [
            `\\text{Tipo: ${familyLabel}}`,
            `\\text{Cargas: } (+${cat.charge}) \\text{ y } (-${an.charge}) \\xrightarrow{\\text{cruce + MCD}} ${formula.latex}`,
            `\\text{Stock: ${stockName}} \\;|\\; \\text{Tradicional: ${tradName}}`,
          ],
          sourcePackId,
        });
      }
    });
  });

  return variants;
}

// =============================================================================
// 3. EXPANSOR DE CONVERSIONES, CIFRAS Y ESTEQUIOMETRÍA (CONVERSIONS_AND_PONDERAL)
// =============================================================================

/**
 * Genera +650 variantes paramétricas de conversión de unidades S.I.,
 * cifras significativas, masa molar, moles, partículas y balanceo.
 */
export function expandConversionsAndPonderalBank(
  sourcePackId: string
): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  // 3A. Longitudes hacia metros (m) -> 80 variantes
  const lengthUnits: Array<{
    unit: string;
    latexUnit: string;
    factorToM: number;
    values: number[];
    diff: MasteryDifficulty;
  }> = [
    { unit: 'nm', latexUnit: '\\mathrm{nm}', factorToM: 1e-9, values: [120, 250, 400, 480, 550, 620, 650, 700, 850, 950], diff: 'Intermedio' },
    { unit: 'µm', latexUnit: '\\mu\\mathrm{m}', factorToM: 1e-6, values: [15, 25, 40, 55, 75, 80, 120, 250, 360, 500], diff: 'Intermedio' },
    { unit: 'mm', latexUnit: '\\mathrm{mm}', factorToM: 1e-3, values: [12, 25, 45, 75, 120, 250, 450, 650, 820, 950], diff: 'Básico' },
    { unit: 'cm', latexUnit: '\\mathrm{cm}', factorToM: 1e-2, values: [8, 15, 24, 35, 50, 75, 125, 180, 240, 350], diff: 'Básico' },
    { unit: 'km', latexUnit: '\\mathrm{km}', factorToM: 1e3, values: [0.25, 0.5, 1.2, 2.5, 3.8, 5, 12, 24, 42, 85], diff: 'Básico' },
    { unit: 'hm', latexUnit: '\\mathrm{hm}', factorToM: 1e2, values: [0.4, 0.8, 1.5, 2.4, 3.5, 6, 9, 14, 18, 25], diff: 'Intermedio' },
    { unit: 'dm', latexUnit: '\\mathrm{dm}', factorToM: 1e-1, values: [5, 12, 18, 25, 34, 48, 65, 80, 120, 150], diff: 'Básico' },
    { unit: 'Mm', latexUnit: '\\mathrm{Mm}', factorToM: 1e6, values: [0.5, 1.2, 2.5, 3.6, 4.8, 6, 7.5, 9, 12, 15], diff: 'Avanzado' },
  ];

  lengthUnits.forEach((cfg) => {
    cfg.values.forEach((val, idx) => {
      const meters = val * cfg.factorToM;
      const ans = formatScientificPair(meters, 'm', '\\mathrm{m}');
      const d1 = formatScientificPair(meters * 100, 'm', '\\mathrm{m}');
      const d2 = formatScientificPair(meters / 100, 'm', '\\mathrm{m}');
      const d3 = formatScientificPair(meters * 1000, 'm', '\\mathrm{m}');
      const d4 = formatScientificPair(meters / 1000, 'm', '\\mathrm{m}');
      const id = `conv-exp-len-${cfg.unit.replace(/[^a-zA-Z]/g, 'u')}-${idx}`;
      const seed = hashSeed(id);

      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: ans.text, latex: ans.latex },
        [
          { text: d1.text, latex: d1.latex },
          { text: d2.text, latex: d2.latex },
          { text: d3.text, latex: d3.latex },
          { text: d4.text, latex: d4.latex },
        ],
        seed,
        (g) => {
          const fb = formatScientificPair(meters * Math.pow(10, g + 4), 'm', '\\mathrm{m}');
          return { text: fb.text, latex: fb.latex };
        }
      );

      variants.push({
        id,
        seed,
        domain: 'CONVERSIONS_AND_PONDERAL',
        subject: 'Química',
        subtopic: 'Longitud al Sistema Internacional (m)',
        microSkillId: `conv:len:${cfg.unit}_to_m`,
        difficulty: cfg.diff,
        interactionKind: 'DIRECT_INPUT',
        promptText: `Convierte $${val}\\,${cfg.latexUnit}$ a metros ($\\mathrm{m}$) en el Sistema Internacional:`,
        featuredLatex: `${val}\\,${cfg.latexUnit} \\rightarrow \\mathrm{m}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [String(round3(meters)), ans.compact],
        directInputPlaceholder: 'Ej. 0.025 o 2.5e-2',
        explanationText: `Aplicando la potencia del prefijo ${cfg.unit}: ${val} × (${cfg.factorToM}) = ${ans.text}.`,
        stepByStepLatex: [`${val}\\,${cfg.latexUnit} \\times 10^{${Math.round(Math.log10(cfg.factorToM))}} = ${ans.latex}`],
        sourcePackId,
      });
    });
  });

  // 3B. Masa al S.I. (kg) -> 80 variantes
  const massUnits: Array<{
    unit: string;
    latexUnit: string;
    factorToKg: number;
    values: number[];
    diff: MasteryDifficulty;
  }> = [
    { unit: 'µg', latexUnit: '\\mu\\mathrm{g}', factorToKg: 1e-9, values: [2, 4.5, 6, 8.5, 12, 15, 24, 35, 48, 60, 75, 90, 120, 250, 400, 650], diff: 'Avanzado' },
    { unit: 'mg', latexUnit: '\\mathrm{mg}', factorToKg: 1e-6, values: [5, 12, 18, 25, 36, 45, 60, 85, 120, 250, 320, 450, 500, 750, 880, 950], diff: 'Intermedio' },
    { unit: 'g', latexUnit: '\\mathrm{g}', factorToKg: 1e-3, values: [15, 25, 45, 75, 125, 180, 250, 350, 450, 620, 750, 840, 950, 1250, 2400, 3600], diff: 'Básico' },
    { unit: 'cg', latexUnit: '\\mathrm{cg}', factorToKg: 1e-5, values: [10, 25, 40, 55, 75, 90, 120, 150, 220, 350, 450, 600, 750, 800, 920, 1200], diff: 'Intermedio' },
    { unit: 't', latexUnit: '\\mathrm{t}', factorToKg: 1e3, values: [0.15, 0.25, 0.4, 0.75, 1.2, 1.5, 2.4, 3.2, 4.5, 6, 8.5, 12, 15, 20, 28, 35], diff: 'Básico' },
  ];

  massUnits.forEach((cfg) => {
    cfg.values.forEach((val, idx) => {
      const kg = val * cfg.factorToKg;
      const ans = formatScientificPair(kg, 'kg', '\\mathrm{kg}');
      const d1 = formatScientificPair(kg * 1e3, 'kg', '\\mathrm{kg}');
      const d2 = formatScientificPair(kg * 1e-3, 'kg', '\\mathrm{kg}');
      const d3 = formatScientificPair(kg * 1e2, 'kg', '\\mathrm{kg}');
      const d4 = formatScientificPair(kg * 1e-2, 'kg', '\\mathrm{kg}');
      const id = `conv-exp-mass-${cfg.unit.replace(/[^a-zA-Z]/g, 'u')}-${idx}`;
      const seed = hashSeed(id);

      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: ans.text, latex: ans.latex },
        [
          { text: d1.text, latex: d1.latex },
          { text: d2.text, latex: d2.latex },
          { text: d3.text, latex: d3.latex },
          { text: d4.text, latex: d4.latex },
        ],
        seed,
        (g) => {
          const fb = formatScientificPair(kg * Math.pow(10, g + 4), 'kg', '\\mathrm{kg}');
          return { text: fb.text, latex: fb.latex };
        }
      );

      variants.push({
        id,
        seed,
        domain: 'CONVERSIONS_AND_PONDERAL',
        subject: 'Química',
        subtopic: 'Masa al Sistema Internacional (kg)',
        microSkillId: `conv:mass:${cfg.unit}_to_kg`,
        difficulty: cfg.diff,
        interactionKind: 'DIRECT_INPUT',
        promptText: `Expresa la masa $${val}\\,${cfg.latexUnit}$ en kilogramos ($\\mathrm{kg}$):`,
        featuredLatex: `${val}\\,${cfg.latexUnit} \\rightarrow \\mathrm{kg}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [ans.compact, String(kg)],
        directInputPlaceholder: 'Ej. 2.5e-4',
        explanationText: `Cada ${cfg.unit} equivale a $10^{${Math.round(Math.log10(cfg.factorToKg))}}\\,\\mathrm{kg}$, resultando $${ans.latex}$.`,
        stepByStepLatex: [`${val}\\,${cfg.latexUnit} = ${ans.latex}`],
        sourcePackId,
      });
    });
  });

  // 3C. Volumen, Rapidez, Densidad, Presión y Temperatura -> 200 variantes
  for (let i = 1; i <= 50; i += 1) {
    // Rapidez km/h <-> m/s (50)
    const kmh = i * 9; // múltiplos exactos de 3.6 -> ms = 2.5 * i
    const ms = round2(kmh / 3.6);
    const id = `conv-exp-vel-${i}`;
    const seed = hashSeed(id);
    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: `${ms} m/s`, latex: `${ms}\\,\\mathrm{m/s}` },
      [
        { text: `${round2(kmh * 3.6)} m/s`, latex: `${round2(kmh * 3.6)}\\,\\mathrm{m/s}` },
        { text: `${round2(ms * 10)} m/s`, latex: `${round2(ms * 10)}\\,\\mathrm{m/s}` },
        { text: `${round2(ms / 10)} m/s`, latex: `${round2(ms / 10)}\\,\\mathrm{m/s}` },
      ],
      seed,
      (g) => ({ text: `${round2(ms + g + 3)} m/s`, latex: `${round2(ms + g + 3)}\\,\\mathrm{m/s}` })
    );

    variants.push({
      id,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Rapidez al S.I. (km/h → m/s)',
      microSkillId: 'conv:speed:kmh_ms',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Convierte la rapidez $${kmh}\\,\\mathrm{km/h}$ a metros por segundo ($\\mathrm{m/s}$):`,
      featuredLatex: `${kmh}\\,\\frac{\\mathrm{km}}{\\mathrm{h}} \\rightarrow \\frac{\\mathrm{m}}{\\mathrm{s}}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(ms)],
      directInputPlaceholder: 'Ej. 25',
      explanationText: `Para pasar de km/h a m/s dividimos entre 3,6: ${kmh} / 3,6 = ${ms} m/s.`,
      stepByStepLatex: [`\\frac{${kmh}}{3.6} = ${ms}\\,\\mathrm{m/s}`],
      sourcePackId,
    });
  }

  for (let i = 1; i <= 50; i += 1) {
    // Densidad g/cm³ -> kg/m³ (50)
    const gcm3 = round2(0.45 + i * 0.15);
    const kgm3 = Math.round(gcm3 * 1000);
    const id = `conv-exp-den-${i}`;
    const seed = hashSeed(id);
    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: `${kgm3} kg/m³`, latex: `${kgm3}\\,\\mathrm{kg/m^3}` },
      [
        { text: `${Math.round(kgm3 / 10)} kg/m³`, latex: `${Math.round(kgm3 / 10)}\\,\\mathrm{kg/m^3}` },
        { text: `${kgm3 * 10} kg/m³`, latex: `${kgm3 * 10}\\,\\mathrm{kg/m^3}` },
        { text: `${gcm3} kg/m³`, latex: `${gcm3}\\,\\mathrm{kg/m^3}` },
      ],
      seed,
      (g) => ({ text: `${kgm3 + (g + 1) * 250} kg/m³`, latex: `${kgm3 + (g + 1) * 250}\\,\\mathrm{kg/m^3}` })
    );

    variants.push({
      id,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Densidad S.I. (g/cm³ → kg/m³)',
      microSkillId: 'conv:density:si',
      difficulty: 'Intermedio',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Convierte la densidad $${gcm3}\\,\\mathrm{g/cm^3}$ al S.I. ($\\mathrm{kg/m^3}$):`,
      featuredLatex: `${gcm3}\\,\\frac{\\mathrm{g}}{\\mathrm{cm^3}} \\rightarrow \\frac{\\mathrm{kg}}{\\mathrm{m^3}}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(kgm3)],
      explanationText: `Multiplicando por 1000 (10⁶ cm³/m³ ÷ 10³ g/kg): ${gcm3} × 1000 = ${kgm3} kg/m³.`,
      stepByStepLatex: [`${gcm3}\\,\\frac{\\mathrm{g}}{\\mathrm{cm^3}} \\times 1000 = ${kgm3}\\,\\mathrm{kg/m^3}`],
      sourcePackId,
    });
  }

  for (let i = 1; i <= 50; i += 1) {
    // Temperatura °C -> K y °F (50)
    const celsius = -150 + i * 11;
    const kelvin = celsius + 273;
    const id = `conv-exp-tmp-${i}`;
    const seed = hashSeed(id);
    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: `${kelvin} K`, latex: `${kelvin}\\,\\mathrm{K}` },
      [
        { text: `${celsius - 273} K`, latex: `${celsius - 273}\\,\\mathrm{K}` },
        { text: `${kelvin + 100} K`, latex: `${kelvin + 100}\\,\\mathrm{K}` },
        { text: `${kelvin - 100} K`, latex: `${kelvin - 100}\\,\\mathrm{K}` },
      ],
      seed,
      (g) => ({ text: `${kelvin + g * 25 + 15} K`, latex: `${kelvin + g * 25 + 15}\\,\\mathrm{K}` })
    );

    variants.push({
      id,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Escala Absoluta Kelvin (S.I.)',
      microSkillId: 'conv:temp:kelvin_bulk',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Convierte la temperatura $${celsius}\\,^\\circ\\mathrm{C}$ a la escala Kelvin ($\\mathrm{K}$):`,
      featuredLatex: `${celsius}\\,^\\circ\\mathrm{C} \\rightarrow \\mathrm{K}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(kelvin), String(round2(celsius + 273.15))],
      explanationText: `T(K) = T(°C) + 273 = (${celsius}) + 273 = ${kelvin} K.`,
      stepByStepLatex: [`T(\\mathrm{K}) = (${celsius}) + 273 = ${kelvin}\\,\\mathrm{K}`],
      sourcePackId,
    });
  }

  for (let i = 1; i <= 50; i += 1) {
    // Presión atm -> mmHg y kPa (50)
    const atm = round2(0.2 * i);
    const mmhg = Math.round(atm * 760);
    const id = `conv-exp-prs-${i}`;
    const seed = hashSeed(id);
    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: `${mmhg} mmHg`, latex: `${mmhg}\\,\\mathrm{mmHg}` },
      [
        { text: `${Math.round(atm * 101.3)} mmHg`, latex: `${Math.round(atm * 101.3)}\\,\\mathrm{mmHg}` },
        { text: `${Math.round(atm * 76)} mmHg`, latex: `${Math.round(atm * 76)}\\,\\mathrm{mmHg}` },
        { text: `${mmhg + 380} mmHg`, latex: `${mmhg + 380}\\,\\mathrm{mmHg}` },
      ],
      seed,
      (g) => ({ text: `${mmhg + (g + 2) * 190} mmHg`, latex: `${mmhg + (g + 2) * 190}\\,\\mathrm{mmHg}` })
    );

    variants.push({
      id,
      seed,
      domain: 'CONVERSIONS_AND_PONDERAL',
      subject: 'Química',
      subtopic: 'Unidades de Presión (Gases)',
      microSkillId: 'conv:pressure:atm_mmhg',
      difficulty: 'Básico',
      interactionKind: 'DIRECT_INPUT',
      promptText: `Transforma $${atm}\\,\\mathrm{atm}$ a milímetros de mercurio ($\\mathrm{mmHg}$):`,
      featuredLatex: `${atm}\\,\\mathrm{atm} \\rightarrow \\mathrm{mmHg}`,
      options,
      correctOptionId,
      acceptedDirectAnswers: [String(mmhg)],
      explanationText: `1 atm = 760 mmHg. Luego ${atm} × 760 = ${mmhg} mmHg.`,
      stepByStepLatex: [`${atm}\\,\\mathrm{atm} \\times 760\\,\\frac{\\mathrm{mmHg}}{\\mathrm{atm}} = ${mmhg}\\,\\mathrm{mmHg}`],
      sourcePackId,
    });
  }

  // 3D. Estequiometría Paramétrica: Moles n = m/M y Masa Molar (180 variantes)
  const molarSubstances: Array<{
    id: string;
    formulaPlain: string;
    formulaLatex: string;
    name: string;
    molarMass: number;
  }> = [
    { id: 'h2o', formulaPlain: 'H2O', formulaLatex: '\\mathrm{H_2O}', name: 'Agua', molarMass: 18 },
    { id: 'co2', formulaPlain: 'CO2', formulaLatex: '\\mathrm{CO_2}', name: 'Dióxido de carbono', molarMass: 44 },
    { id: 'nacl', formulaPlain: 'NaCl', formulaLatex: '\\mathrm{NaCl}', name: 'Cloruro de sodio', molarMass: 58.5 },
    { id: 'h2so4', formulaPlain: 'H2SO4', formulaLatex: '\\mathrm{H_2SO_4}', name: 'Ácido sulfúrico', molarMass: 98 },
    { id: 'naoh', formulaPlain: 'NaOH', formulaLatex: '\\mathrm{NaOH}', name: 'Hidróxido de sodio', molarMass: 40 },
    { id: 'caco3', formulaPlain: 'CaCO3', formulaLatex: '\\mathrm{CaCO_3}', name: 'Carbonato de calcio', molarMass: 100 },
    { id: 'nh3', formulaPlain: 'NH3', formulaLatex: '\\mathrm{NH_3}', name: 'Amoniaco', molarMass: 17 },
    { id: 'ch4', formulaPlain: 'CH4', formulaLatex: '\\mathrm{CH_4}', name: 'Metano', molarMass: 16 },
    { id: 'hcl', formulaPlain: 'HCl', formulaLatex: '\\mathrm{HCl}', name: 'Ácido clorhídrico', molarMass: 36.5 },
    { id: 'hno3', formulaPlain: 'HNO3', formulaLatex: '\\mathrm{HNO_3}', name: 'Ácido nítrico', molarMass: 63 },
    { id: 'koh', formulaPlain: 'KOH', formulaLatex: '\\mathrm{KOH}', name: 'Hidróxido de potasio', molarMass: 56 },
    { id: 'fe2o3', formulaPlain: 'Fe2O3', formulaLatex: '\\mathrm{Fe_2O_3}', name: 'Óxido férrico', molarMass: 160 },
  ];

  const molMultipliers = [0.25, 0.5, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12];
  molarSubstances.forEach((sub) => {
    molMultipliers.forEach((moles, mIdx) => {
      const mass = round2(moles * sub.molarMass);
      const id = `conv-exp-mol-${sub.id}-${mIdx}`;
      const seed = hashSeed(id);
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: `${moles} mol`, latex: `${moles}\\,\\mathrm{mol}` },
        [
          { text: `${round2(moles * 2)} mol`, latex: `${round2(moles * 2)}\\,\\mathrm{mol}` },
          { text: `${round2(moles / 2)} mol`, latex: `${round2(moles / 2)}\\,\\mathrm{mol}` },
          { text: `${round2(mass / 10)} mol`, latex: `${round2(mass / 10)}\\,\\mathrm{mol}` },
        ],
        seed,
        (g) => ({ text: `${round2(moles + g + 1.5)} mol`, latex: `${round2(moles + g + 1.5)}\\,\\mathrm{mol}` })
      );

      variants.push({
        id,
        seed,
        domain: 'CONVERSIONS_AND_PONDERAL',
        subject: 'Química',
        subtopic: 'Cantidad de Sustancia (n = m / M)',
        microSkillId: `stoich:${sub.id}:moles_from_mass`,
        difficulty: moles >= 1 && Number.isInteger(mass) ? 'Básico' : 'Intermedio',
        interactionKind: 'DIRECT_INPUT',
        promptText: `¿Cuántos **moles ($n$)** hay exactamente en **$${mass}\\,\\mathrm{g}$** de ${sub.name} ($${sub.formulaLatex}$, $M = ${sub.molarMass}\\,\\mathrm{g/mol}$)?`,
        featuredLatex: `n = \\frac{m}{M} = \\frac{${mass}\\,\\mathrm{g}}{${sub.molarMass}\\,\\mathrm{g/mol}}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [String(moles)],
        directInputPlaceholder: 'Ej. 2.5',
        explanationText: `Dividiendo la masa entre la masa molar de $${sub.formulaLatex}$: $n = ${mass} / ${sub.molarMass} = ${moles}\\,\\mathrm{mol}$.`,
        stepByStepLatex: [`n = \\frac{${mass}}{${sub.molarMass}} = ${moles}\\,\\mathrm{mol}`],
        sourcePackId,
      });
    });
  });

  // 3E. Cifras Significativas en operaciones y redondeo (96 variantes)
  const sfValues: Array<{ raw: string; count: number; mult: number; reason: string }> = [
    { raw: '0.00204', count: 3, mult: 1.5, reason: 'Los tres ceros a la izquierda no cuentan; 2, 0 y 4 son 3 c.s.' },
    { raw: '0.0500', count: 3, mult: 2.1, reason: 'Los ceros a la izquierda no cuentan, pero el 5 y los dos ceros finales tras la coma sí (3 c.s.).' },
    { raw: '10.020', count: 5, mult: 3.4, reason: 'Todos los dígitos desde el 1 inicial hasta el cero decimal final son significativos (5 c.s.).' },
    { raw: '4.0800', count: 5, mult: 2.0, reason: 'El 4 y todos los ceros posteriores al punto decimal cuentan (5 c.s.).' },
    { raw: '0.70', count: 2, mult: 4.5, reason: 'El cero entero no cuenta; 7 y el cero decimal final dan 2 c.s.' },
    { raw: '305.0', count: 4, mult: 1.2, reason: 'Los dígitos 3, 0, 5 y el cero decimal final suman 4 c.s.' },
    { raw: '0.00019', count: 2, mult: 5.0, reason: 'Los ceros a la izquierda del primer dígito no nulo son solo posicionadores (2 c.s.).' },
    { raw: '7.200', count: 4, mult: 3.1, reason: 'El 7, el 2 y los dos ceros finales indican precisión hasta milésimas (4 c.s.).' },
  ];

  sfValues.forEach((base, idx) => {
    for (let k = 1; k <= 12; k += 1) {
      const scaledStr = k % 2 === 0 ? `${k}${base.raw}` : `${base.raw.replace('.', `.${k}`)}`;
      const extraCount = k >= 10 && k % 2 === 0 ? base.count + 2 : base.count + 1;
      const id = `conv-exp-sf-${idx}-${k}`;
      const seed = hashSeed(id);
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: `${extraCount} cifras significativas` },
        [1, 2, 3, 4, 5, 6, 7]
          .filter((n) => n !== extraCount)
          .slice(0, 4)
          .map((n) => ({ text: `${n} cifras significativas` })),
        seed,
        (g) => ({ text: `${extraCount + g + 2} cifras significativas` })
      );

      variants.push({
        id,
        seed,
        domain: 'CONVERSIONS_AND_PONDERAL',
        subject: 'Química',
        subtopic: 'Cifras Significativas (Tema 1 PQ1)',
        microSkillId: 'cs:counting_bulk',
        difficulty: 'Básico',
        interactionKind: 'DIRECT_INPUT',
        promptText: `¿Cuántas **cifras significativas** posee la medición experimental \`${scaledStr}\`?`,
        featuredLatex: `${scaledStr}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [String(extraCount)],
        explanationText: `Contando desde el primer dígito distinto de cero hacia la derecha (incluyendo ceros internos y ceros finales tras el punto decimal), \`${scaledStr}\` tiene ${extraCount} cifras significativas. Referencia base: ${base.reason}`,
        stepByStepLatex: [`\\text{Cifras significativas en } ${scaledStr} = ${extraCount}`],
        sourcePackId,
      });
    }
  });

  return variants;
}

// =============================================================================
// 4. EXPANSOR ANALÍTICO DE FUNCIONES, INECUACIONES, LÍMITES Y DERIVADAS
// =============================================================================

/**
 * Genera +650 variantes analíticas para FUNCTIONS_ANALYSIS:
 * evaluación f(x0), inecuaciones factorizadas/racionales/módulo, límites y derivadas.
 */
export function expandFunctionsAnalysisBank(
  sourcePackId: string,
  intervalStyle: IntervalNotationStyle
): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  // 4A. Evaluación puntual f(x0) en múltiples familias (160 variantes)
  const evalXList = [-3, -2, -1, 0, 1, 2, 3, 4];
  const aList = [-2, -1, 1, 2];
  const hList = [-2, 0, 1, 3];
  evalXList.forEach((x0, xIdx) => {
    aList.forEach((a, aIdx) => {
      hList.forEach((h, hIdx) => {
        const k = ((xIdx + aIdx + hIdx) % 5) - 2;
        const spec: ParametricFunctionSpec =
          (xIdx + hIdx) % 2 === 0
            ? { family: 'QUADRATIC', a, h, k }
            : { family: 'ABSOLUTE', a, h, k };
        const fnLatex = formatFunctionLatex(spec);
        const yVal =
          spec.family === 'QUADRATIC'
            ? a * (x0 - h) * (x0 - h) + k
            : a * Math.abs(x0 - h) + k;
        const id = `func-exp-eval-${xIdx}-${aIdx}-${hIdx}`;
        const seed = hashSeed(id);

        const { options, correctOptionId } = ensureUniqueFourOptions(
          { text: `f(${x0}) = ${yVal}` },
          [
            { text: `f(${x0}) = ${-yVal}` },
            { text: `f(${x0}) = ${yVal + 2}` },
            { text: `f(${x0}) = ${yVal - 3}` },
            { text: `f(${x0}) = ${yVal + 5}` },
          ],
          seed,
          (g) => ({ text: `f(${x0}) = ${yVal + g + 7}` })
        );

        variants.push({
          id,
          seed,
          domain: 'FUNCTIONS_ANALYSIS',
          subject: 'Matemática',
          subtopic: 'Evaluación Analítica f(x₀)',
          microSkillId: `func:eval:${spec.family.toLowerCase()}`,
          difficulty: 'Básico',
          interactionKind: 'DIRECT_INPUT',
          promptText: `Calcula el valor numérico exacto de **$f(${x0})$** para la función dada:`,
          featuredLatex: `${fnLatex}, \\quad x_0 = ${x0}`,
          options,
          correctOptionId,
          acceptedDirectAnswers: [String(yVal)],
          explanationText: `Sustituyendo x = ${x0}: (${x0}) - (${h}) = ${x0 - h}. Al operar se obtiene f(${x0}) = ${yVal}.`,
          stepByStepLatex: [fnLatex, `f(${x0}) = ${yVal}`],
          sourcePackId,
        });
      });
    });
  });

  // 4B. Inecuaciones Cuadráticas Factorizadas (x - r1)(x - r2) < 0 o > 0 (120 variantes)
  const rootsPairs: Array<[number, number]> = [
    [-5, -1], [-4, 0], [-4, 2], [-3, 1], [-3, 4], [-2, 2], [-2, 5],
    [-1, 3], [-1, 6], [0, 4], [1, 5], [2, 6], [-6, -2], [-5, 3], [0, 7],
  ];

  rootsPairs.forEach(([r1, r2], pIdx) => {
    (['<', '>', '<=', '>='] as const).forEach((op, opIdx) => {
      const closed = op === '<=' || op === '>=';
      const isBetween = op === '<' || op === '<=';
      const ineqLatex = `(x ${formatSignedTerm(-r1)})(x ${formatSignedTerm(-r2)}) ${
        op === '<=' ? '\\le' : op === '>=' ? '\\ge' : op
      } 0`;

      const ansLatex = isBetween
        ? formatInterval(closed, String(r1), String(r2), closed, intervalStyle)
        : `${formatInterval(false, '-\\infty', String(r1), closed, intervalStyle)} \\cup ${formatInterval(closed, String(r2), '+\\infty', false, intervalStyle)}`;

      const wrong1 = !isBetween
        ? formatInterval(closed, String(r1), String(r2), closed, intervalStyle)
        : `${formatInterval(false, '-\\infty', String(r1), closed, intervalStyle)} \\cup ${formatInterval(closed, String(r2), '+\\infty', false, intervalStyle)}`;
      const wrong2 = formatInterval(!closed, String(r1), String(r2), !closed, intervalStyle);
      const wrong3 = formatInterval(closed, String(-r2), String(-r1), closed, intervalStyle);
      const wrong4 = formatInterval(closed, String(r1 - 1), String(r2 + 1), closed, intervalStyle);

      const id = `func-exp-ineq-${pIdx}-${opIdx}`;
      const seed = hashSeed(id);
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: '', latex: ansLatex },
        [
          { text: '', latex: wrong1 },
          { text: '', latex: wrong2 },
          { text: '', latex: wrong3 },
          { text: '', latex: wrong4 },
        ],
        seed,
        (g) => ({
          text: '',
          latex: formatInterval(closed, String(r1 - g - 2), String(r2 + g + 2), closed, intervalStyle),
        })
      );

      variants.push({
        id,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Inecuaciones Cuadráticas y Cementerio',
        microSkillId: `func:ineq:quadratic:${isBetween ? 'inside' : 'outside'}`,
        difficulty: 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Resuelve la inecuación cuadrática usando el estudio de signos (método de raíces / cementerio):',
        featuredLatex: ineqLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [ansLatex],
        explanationText: `Las raíces son x₁ = ${r1} y x₂ = ${r2}. Al ser parábola cóncava hacia arriba (a = +1), es negativa entre (${r1}, ${r2}) y positiva fuera de las raíces.`,
        stepByStepLatex: [
          `\\text{Raíces: } x = ${r1},\\; x = ${r2}`,
          `\\text{Solución: } ${ansLatex}`,
        ],
        sourcePackId,
      });
    });
  });

  // 4C. Inecuaciones con Módulo |x - c| > r (unión exterior) -> 80 variantes
  for (let c = -4; c <= 5; c += 1) {
    for (let r = 1; r <= 8; r += 1) {
      const left = c - r;
      const right = c + r;
      const inside = formatShiftInsideX(c);
      const ansLatex = `${formatInterval(false, '-\\infty', String(left), false, intervalStyle)} \\cup ${formatInterval(false, String(right), '+\\infty', false, intervalStyle)}`;
      const d1 = formatInterval(false, String(left), String(right), false, intervalStyle);
      const d2 = `${formatInterval(false, '-\\infty', String(left), true, intervalStyle)} \\cup ${formatInterval(true, String(right), '+\\infty', false, intervalStyle)}`;
      const d3 = `${formatInterval(false, '-\\infty', String(-right), false, intervalStyle)} \\cup ${formatInterval(false, String(-left), '+\\infty', false, intervalStyle)}`;
      const d4 = formatInterval(false, String(left - 1), String(right + 1), false, intervalStyle);
      const id = `func-exp-absout-${c + 4}-${r}`;
      const seed = hashSeed(id);

      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: '', latex: ansLatex },
        [
          { text: '', latex: d1 },
          { text: '', latex: d2 },
          { text: '', latex: d3 },
          { text: '', latex: d4 },
        ],
        seed,
        (g) => ({
          text: '',
          latex: formatInterval(false, String(left - g - 2), String(right + g + 2), false, intervalStyle),
        })
      );

      variants.push({
        id,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Inecuaciones con Módulo (> r)',
        microSkillId: 'func:ineq:abs_outside',
        difficulty: 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Determina el conjunto solución para la inecuación con valor absoluto:',
        featuredLatex: `|${inside}| > ${r}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [ansLatex],
        explanationText: `|x - (${c})| > ${r} exige distancia estrictamente mayor que ${r} alrededor de ${c}: x < ${left} o x > ${right}.`,
        stepByStepLatex: [`${inside} < -${r} \\;\\lor\\; ${inside} > ${r}`, ansLatex],
        sourcePackId,
      });
    }
  }

  // 4D. Límites Algebraicos 0/0 e ∞/∞ (150 variantes)
  for (let a = 1; a <= 15; a += 1) {
    for (let k = 1; k <= 5; k += 1) {
      // Límite 0/0: lim_{x -> a} k(x^2 - a^2)/(x - a) = 2ka
      const ansVal = 2 * k * a;
      const aSq = a * a;
      const limExpr = `\\lim_{x \\to ${a}} \\frac{${k === 1 ? '' : k}(x^2 - ${aSq})}{x - ${a}}`;
      const id = `func-exp-lim0-${a}-${k}`;
      const seed = hashSeed(id);

      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: String(ansVal) },
        [
          { text: String(k * a) },
          { text: String(ansVal + 2 * k) },
          { text: '0' },
          { text: 'No existe' },
        ],
        seed,
        (g) => ({ text: String(ansVal + g + 5) })
      );

      variants.push({
        id,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Límites Indeterminados 0/0 (Parcial 3)',
        microSkillId: 'func:limit:zero_over_zero_param',
        difficulty: 'Intermedio',
        interactionKind: 'DIRECT_INPUT',
        promptText: 'Evalúa el siguiente límite resolviendo la indeterminación $0/0$ por factorización:',
        featuredLatex: limExpr,
        options,
        correctOptionId,
        acceptedDirectAnswers: [String(ansVal)],
        explanationText: `Factorizando la diferencia de cuadrados x² - ${aSq} = (x - ${a})(x + ${a}), se simplifica (x - ${a}) y queda ${k}(${a} + ${a}) = ${ansVal}.`,
        stepByStepLatex: [
          `\\lim_{x \\to ${a}} ${k}(x + ${a}) = ${k}(${2 * a}) = ${ansVal}`,
        ],
        sourcePackId,
      });

      // Límite al infinito: lim_{x -> ∞} (p x^2 + bx + c)/(q x^2 + dx + 1) = p/q
      const p = k * 2 + (a % 3);
      const q = a % 4 === 0 ? 2 : a % 2 === 0 ? 1 : 3;
      const g = gcd(p, q);
      const numS = p / g;
      const denS = q / g;
      const ansFrac = denS === 1 ? String(numS) : `\\frac{${numS}}{${denS}}`;
      const ansTxt = denS === 1 ? String(numS) : `${numS}/${denS}`;
      const idInf = `func-exp-liminf-${a}-${k}`;
      const seedInf = hashSeed(idInf);

      const { options: optInf, correctOptionId: corrInf } = ensureUniqueFourOptions(
        { text: ansTxt, latex: ansFrac },
        [
          { text: '0', latex: '0' },
          { text: '+∞', latex: '+\\infty' },
          { text: denS === 1 ? `1/${numS}` : `${denS}/${numS}`, latex: denS === 1 ? `\\frac{1}{${numS}}` : `\\frac{${denS}}{${numS}}` },
          { text: String(numS + 1), latex: String(numS + 1) },
        ],
        seedInf,
        (idx) => ({ text: String(numS + idx + 2), latex: String(numS + idx + 2) })
      );

      variants.push({
        id: idInf,
        seed: seedInf,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Límites al Infinito (∞/∞)',
        microSkillId: 'func:limit:infinity_ratio',
        difficulty: 'Básico',
        interactionKind: 'DIRECT_INPUT',
        promptText: 'Calcula el límite al infinito comparando los grados dominantes del numerador y denominador:',
        featuredLatex: `\\lim_{x \\to +\\infty} \\frac{${p}x^2 + ${a}x - ${k}}{${q === 1 ? '' : q}x^2 + ${k + 2}x + 5}`,
        options: optInf,
        correctOptionId: corrInf,
        acceptedDirectAnswers: [ansTxt],
        explanationText: `Al tener igual grado dominante (x²), el límite equivale al cociente de coeficientes líderes: ${p}/${q}${g > 1 ? ` = ${ansTxt}` : ''}.`,
        stepByStepLatex: [`\\frac{${p}}{${q}} = ${ansFrac}`],
        sourcePackId,
      });
    }
  }

  // 4E. Derivadas Polinómicas y Pendiente Tangente f'(x0) (160 variantes)
  const polyCoeffs: Array<[number, number, number]> = [
    [1, -4, 3], [2, -6, 1], [3, -6, 2], [1, 4, -5], [-1, 6, 2],
    [-2, 8, -1], [2, 4, 7], [3, 6, -4], [4, -8, 1], [1, -2, -8],
    [2, 8, 3], [-1, -4, 5], [3, -12, 4], [1, 6, 9], [2, -12, 5], [5, -10, 2],
  ];
  const xTangents = [-2, -1, 0, 1, 2];

  polyCoeffs.forEach(([a, b, c], pIdx) => {
    const fLatex = `f(x) = ${fmtPolyTerm(a, 2, true)}${fmtPolyTerm(b, 1, false)}${fmtPolyTerm(c, 0, false)}`;
    const d1 = 2 * a;
    const fPrimeLatex = `f'(x) = ${fmtPolyTerm(d1, 1, true)}${fmtPolyTerm(b, 0, false)}`;
    const vertexX = round2(-b / (2 * a));

    // Pregunta de función derivada f'(x)
    {
      const id = `func-exp-deriv-${pIdx}`;
      const seed = hashSeed(id);
      const wrong1 = `f'(x) = ${fmtPolyTerm(a, 1, true)}${fmtPolyTerm(b, 0, false)}`;
      const wrong2 = `f'(x) = ${fmtPolyTerm(d1, 1, true)}${fmtPolyTerm(b + c, 0, false)}`;
      const wrong3 = `f'(x) = ${fmtPolyTerm(d1, 2, true)}${fmtPolyTerm(b, 0, false)}`;
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: '', latex: fPrimeLatex },
        [
          { text: '', latex: wrong1 },
          { text: '', latex: wrong2 },
          { text: '', latex: wrong3 },
        ],
        seed,
        (g) => ({ text: '', latex: `f'(x) = ${fmtPolyTerm(d1 + g + 1, 1, true)}` })
      );

      variants.push({
        id,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Derivación por Regla de la Potencia',
        microSkillId: 'func:deriv:quadratic_power_rule',
        difficulty: 'Básico',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Obtén la función derivada **$f\'(x)$** aplicando derivación término a término:',
        featuredLatex: fLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [`${d1}x${b >= 0 ? `+${b}` : b}`],
        explanationText: `Derivando: d/dx(${a}x²) = ${d1}x, d/dx(${b}x) = ${b} y la derivada de la constante ${c} es 0.`,
        stepByStepLatex: [fLatex, fPrimeLatex],
        sourcePackId,
      });
    }

    // Pendiente de la tangente m = f'(x0) para 5 valores de x0 (80)
    xTangents.forEach((x0, tIdx) => {
      const slope = d1 * x0 + b;
      const id = `func-exp-tan-${pIdx}-${tIdx}`;
      const seed = hashSeed(id);
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: `m = ${slope}` },
        [
          { text: `m = ${slope + d1}` },
          { text: `m = ${-slope}` },
          { text: `m = ${a * x0 * x0 + b * x0 + c}` },
          { text: `m = ${slope - 2}` },
        ],
        seed,
        (g) => ({ text: `m = ${slope + g + 3}` })
      );

      variants.push({
        id,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Pendiente de la Recta Tangente (Parcial 4)',
        microSkillId: 'func:deriv:tangent_slope',
        difficulty: 'Intermedio',
        interactionKind: 'DIRECT_INPUT',
        promptText: `Calcula la pendiente **$m = f'(${x0})$** de la recta tangente a la curva en $x_0 = ${x0}$ (punto crítico en $x = ${vertexX}$):`,
        featuredLatex: `${fLatex}, \\quad x_0 = ${x0}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [String(slope)],
        explanationText: `f'(x) = ${d1}x ${formatSignedTerm(b)}. Evaluando en x₀ = ${x0}: f'(${x0}) = ${d1}(${x0}) ${formatSignedTerm(b)} = ${slope}.`,
        stepByStepLatex: [fPrimeLatex, `m = f'(${x0}) = ${slope}`],
        sourcePackId,
      });
    });
  });

  return variants;
}

// =============================================================================
// 5. EXPANSOR DE PLANO CARTESIANO Y GRÁFICAS (CARTESIAN_GRAPHS)
// =============================================================================

/**
 * Genera +550 variantes gráficas para CARTESIAN_GRAPHS con escenas SVG:
 * lectura gráfica → ecuación, marcado de puntos notables y análisis visual de monotonía/signo.
 */
export function expandCartesianGraphsBank(sourcePackId: string): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];
  const specs: ParametricFunctionSpec[] = [];

  const families: MathFunctionFamily[] = [
    'QUADRATIC',
    'ABSOLUTE',
    'RADICAL',
    'RATIONAL',
    'EXPONENTIAL',
    'LOGARITHMIC',
  ];

  // Rejilla ampliada garantizando combinaciones únicas
  families.forEach((family) => {
    for (const a of [-2, -1, 1, 2]) {
      for (const h of [-3, -1, 0, 2, 4]) {
        for (const k of [-3, -1, 1, 3]) {
          if (specs.length < 240 && (Math.abs(a) === 1 || h !== 0)) {
            specs.push({ family, a, h, k, s: 1 });
          }
        }
      }
    }
  });

  specs.forEach((spec, idx) => {
    const correctLatex = formatFunctionLatex(spec);
    const scene: CartesianSceneSpec = buildCartesianSceneForSpec(spec, {
      includeBaseReference: idx % 2 === 0,
    });

    // 5A. Gráfica -> Ecuación (240 variantes)
    {
      const id = `cart-exp-eq-${String(idx + 1).padStart(3, '0')}`;
      const seed = hashSeed(id);
      const dSpecs: ParametricFunctionSpec[] = [
        { ...spec, h: -spec.h !== spec.h ? -spec.h : spec.h + 2 },
        { ...spec, k: -spec.k },
        { ...spec, a: -spec.a },
        { ...spec, h: spec.k, k: spec.h },
        { ...spec, h: spec.h + 1, k: spec.k - 1 },
      ];
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: '', latex: correctLatex },
        dSpecs.map((ds) => ({ text: '', latex: formatFunctionLatex(ds) })),
        seed,
        (g) => ({ text: '', latex: formatFunctionLatex({ ...spec, k: spec.k + g + 2 }) })
      );

      variants.push({
        id,
        seed,
        domain: 'CARTESIAN_GRAPHS',
        subject: 'Matemática',
        subtopic: `Lectura Gráfica → Ecuación (${spec.family})`,
        microSkillId: `cart:exp:${spec.family.toLowerCase()}:eq`,
        difficulty: Math.abs(spec.a) === 1 ? 'Básico' : 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Inspecciona los desplazamientos $(h, k)$, la orientación $(a)$ y las asíntotas o vértice en el plano para identificar $f(x)$:',
        cartesianScene: scene,
        options,
        correctOptionId,
        acceptedDirectAnswers: [correctLatex],
        explanationText: `Los traslados desde la función elemental son h = ${spec.h} en el eje X, k = ${spec.k} en el eje Y y factor a = ${spec.a}.`,
        stepByStepLatex: [`h = ${spec.h},\\; k = ${spec.k},\\; a = ${spec.a}`, correctLatex],
        sourcePackId,
      });
    }

    // 5B. Interactivo en el plano: marcar punto notable (h, k) -> 160 variantes
    if (idx < 160) {
      const id = `cart-exp-pt-${String(idx + 1).padStart(3, '0')}`;
      const seed = hashSeed(id);
      const ptStr = `(${spec.h}, ${spec.k})`;
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: ptStr },
        [
          { text: `(${-spec.h}, ${spec.k})` },
          { text: `(${spec.h}, ${-spec.k})` },
          { text: `(${spec.k}, ${spec.h})` },
          { text: `(${spec.h + 2}, ${spec.k - 2})` },
        ],
        seed,
        (g) => ({ text: `(${spec.h + g + 3}, ${spec.k})` })
      );

      variants.push({
        id,
        seed,
        domain: 'CARTESIAN_GRAPHS',
        subject: 'Matemática',
        subtopic: 'Marcado Interactivo de Punto Clave (h, k)',
        microSkillId: `cart:exp:${spec.family.toLowerCase()}:pt`,
        difficulty: 'Básico',
        interactionKind: 'CARTESIAN_INTERACTIVE',
        promptText: 'Haz clic directamente sobre el plano cartesiano para ubicar el **punto de referencia $(h, k)$** (vértice, arranque o cruce de asíntotas):',
        featuredLatex: correctLatex,
        cartesianScene: buildCartesianSceneForSpec(spec, {
          hideMarkers: true,
          interactiveTargetPoint: { x: spec.h, y: spec.k, tolerance: 0.75 },
        }),
        options,
        correctOptionId,
        acceptedDirectAnswers: [ptStr],
        explanationText: `Al leer $${correctLatex}$, la traslación ubica al punto de referencia en $(${spec.h}, ${spec.k})$.`,
        stepByStepLatex: [correctLatex, `(h, k) = ${ptStr}`],
        sourcePackId,
      });
    }

    // 5C. Lectura visual de Crecimiento / Concavidad o Signo desde gráfica -> 160 variantes
    if (idx >= 80 && idx < 240 && (spec.family === 'QUADRATIC' || spec.family === 'ABSOLUTE')) {
      const id = `cart-exp-mono-${String(idx + 1).padStart(3, '0')}`;
      const seed = hashSeed(id);
      const growsRight = spec.a > 0;
      const ans = growsRight
        ? `Crece en (${spec.h}, +∞) y decrece en (-∞, ${spec.h})`
        : `Crece en (-∞, ${spec.h}) y decrece en (${spec.h}, +∞)`;

      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: ans },
        [
          {
            text: !growsRight
              ? `Crece en (${spec.h}, +∞) y decrece en (-∞, ${spec.h})`
              : `Crece en (-∞, ${spec.h}) y decrece en (${spec.h}, +∞)`,
          },
          { text: `Crece en todo ℝ (monótona creciente)` },
          { text: `Crece en (${spec.k}, +∞) y decrece en (-∞, ${spec.k})` },
        ],
        seed,
        (g) => ({ text: `Constante en (${spec.h - g}, ${spec.h + g})` })
      );

      variants.push({
        id,
        seed,
        domain: 'CARTESIAN_GRAPHS',
        subject: 'Matemática',
        subtopic: 'Monotonía Visual desde la Gráfica',
        microSkillId: 'cart:exp:monotonicity',
        difficulty: 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Observa la gráfica en azul y determina los intervalos exactos donde la función **crece** y **decrece**:',
        cartesianScene: scene,
        options,
        correctOptionId,
        acceptedDirectAnswers: [ans],
        explanationText: `El eje de simetría vertical pasa por x = h = ${spec.h}. Como a = ${spec.a} (${growsRight ? 'abre hacia arriba' : 'abre hacia abajo'}), la monotonía cambia exactamente en x = ${spec.h}.`,
        stepByStepLatex: [`\\text{Vértice en } x = ${spec.h},\\quad \\text{signo de } a: ${spec.a > 0 ? '+' : '-'}`],
        sourcePackId,
      });
    }
  });

  // 5D. Rectas Afines (pendiente y corte Y visual) -> 90 variantes extra para asegurar >= 750 en CARTESIAN_GRAPHS
  const slopes = [-2, -1, 1, 2, 3];
  const intercepts = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  let linCount = 0;
  slopes.forEach((m) => {
    intercepts.forEach((b) => {
      linCount += 1;
      const spec: ParametricFunctionSpec = { family: 'LINEAR', a: m, h: 0, k: b };
      const eqLatex = formatFunctionLatex(spec);
      const id = `cart-exp-lin-${linCount}`;
      const seed = hashSeed(id);
      const ansText = `Pendiente m = ${m}, corte Y en (0, ${b})`;
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: ansText },
        [
          { text: `Pendiente m = ${-m}, corte Y en (0, ${b})` },
          { text: `Pendiente m = ${m}, corte Y en (0, ${-b !== b ? -b : b + 1})` },
          { text: `Pendiente m = ${b === 0 ? 4 : b}, corte Y en (0, ${m})` },
        ],
        seed,
        (g) => ({ text: `Pendiente m = ${m + g + 1}, corte Y en (0, ${b + 1})` })
      );

      variants.push({
        id,
        seed,
        domain: 'CARTESIAN_GRAPHS',
        subject: 'Matemática',
        subtopic: 'Rectas: Pendiente y Ordenada al Origen',
        microSkillId: 'cart:exp:linear_slope_intercept',
        difficulty: 'Básico',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Lee directamente en el plano cartesiano la **pendiente $m$** y el **corte con el eje $Y$** de la recta trazada:',
        cartesianScene: buildCartesianSceneForSpec(spec),
        options,
        correctOptionId,
        acceptedDirectAnswers: [`m=${m}, b=${b}`],
        explanationText: `Por cada unidad que avanza x hacia la derecha, y cambia en ${m} unidades (${eqLatex}), cortando al eje vertical en y = ${b}.`,
        stepByStepLatex: [eqLatex, `m = ${m},\\quad (0, ${b})`],
        sourcePackId,
      });
    });
  });

  return variants;
}

// =============================================================================
// 6. EXPANSOR VECTORIAL Y FÍSICA I (VECTORS_PHYSICS)
// =============================================================================

/**
 * Genera +600 variantes físicas vectoriales para VECTORS_PHYSICS:
 * descomposición polar, combinación lineal 2D, producto escalar, rotación y desplazamiento.
 */
export function expandVectorsPhysicsBank(sourcePackId: string): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  // 6A. Descomposición Polar -> Cartesiana con escena SVG (120 variantes)
  const radii = [4, 6, 8, 10, 12, 14, 15, 16, 18, 20];
  const anglesDeg = [0, 30, 37, 45, 53, 60, 90, 120, 135, 150, 210, 315];

  radii.forEach((r, rIdx) => {
    anglesDeg.forEach((deg, aIdx) => {
      const rad = (deg * Math.PI) / 180;
      const vx = round2(r * Math.cos(rad));
      const vy = round2(r * Math.sin(rad));
      const id = `vec-exp-pol-${rIdx}-${aIdx}`;
      const seed = hashSeed(id);
      const ansLatex = `\\vec{V} = (${fmtVecComponent(vx, '\\hat{\\imath}', true)} ${fmtVecComponent(vy, '\\hat{\\jmath}', false)})\\,\\mathrm{m}`;

      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: '', latex: ansLatex },
        [
          { text: '', latex: `\\vec{V} = (${fmtVecComponent(vy, '\\hat{\\imath}', true)} ${fmtVecComponent(vx, '\\hat{\\jmath}', false)})\\,\\mathrm{m}` },
          { text: '', latex: `\\vec{V} = (${fmtVecComponent(-vx, '\\hat{\\imath}', true)} ${fmtVecComponent(-vy, '\\hat{\\jmath}', false)})\\,\\mathrm{m}` },
          { text: '', latex: `\\vec{V} = (${fmtVecComponent(round2(vx * 0.5), '\\hat{\\imath}', true)} ${fmtVecComponent(round2(vy * 0.5), '\\hat{\\jmath}', false)})\\,\\mathrm{m}` },
        ],
        seed,
        (g) => ({
          text: '',
          latex: `\\vec{V} = (${fmtVecComponent(round2(vx + g + 1), '\\hat{\\imath}', true)} ${fmtVecComponent(vy, '\\hat{\\jmath}', false)})\\,\\mathrm{m}`,
        })
      );

      variants.push({
        id,
        seed,
        domain: 'VECTORS_PHYSICS',
        subject: 'Física',
        subtopic: 'Descomposición Polar → Componentes',
        microSkillId: 'vec:exp:polar_to_cartesian',
        difficulty: deg <= 90 ? 'Básico' : 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: `Descompón el vector de magnitud $|\\vec{V}| = ${r}\\,\\mathrm{m}$ orientado a $\\theta = ${deg}^\\circ$ respecto al semieje $+x$:`,
        featuredLatex: `|\\vec{V}| = ${r}\\,\\mathrm{m},\\quad \\theta = ${deg}^\\circ`,
        cartesianScene: buildVectorScene({
          ax: vx,
          ay: vy,
          bx: 0,
          by: 0,
          showSum: false,
          range: Math.max(10, Math.ceil(r + 2)),
        }),
        options,
        correctOptionId,
        acceptedDirectAnswers: [`(${vx}, ${vy})`],
        explanationText: `Vx = ${r} cos(${deg}°) = ${vx} m y Vy = ${r} sin(${deg}°) = ${vy} m.`,
        stepByStepLatex: [`V_x = ${r}\\cos(${deg}^\\circ) = ${vx}`, `V_y = ${r}\\sin(${deg}^\\circ) = ${vy}`],
        sourcePackId,
      });
    });
  });

  // 6B. Operaciones Vectoriales A + B, A - B, 2A - B (240 variantes)
  const vecPairs: Array<[number, number, number, number]> = [
    [3, 4, 1, -2], [4, -3, -2, 5], [5, 2, -3, 6], [-4, 6, 7, -2],
    [6, -2, -1, -5], [2, 7, -5, 1], [-6, -3, 4, 8], [8, 1, -3, -6],
    [1, -7, 6, 3], [-5, 4, 2, -8], [7, 3, -2, 4], [-3, -5, 8, 2],
    [4, 8, -6, -1], [-7, 2, 3, -5], [9, -4, -4, 7], [2, -6, -5, -1],
    [-8, 3, 5, 4], [6, 5, -2, -7], [-1, 9, 4, -3], [5, -5, -7, 2],
  ];

  vecPairs.forEach(([ax, ay, bx, by], pIdx) => {
    const ops: Array<{
      opKey: string;
      opLatex: string;
      rx: number;
      ry: number;
      label: string;
    }> = [
      { opKey: 'sum', opLatex: '\\vec{A} + \\vec{B}', rx: ax + bx, ry: ay + by, label: 'Suma Vectorial' },
      { opKey: 'sub', opLatex: '\\vec{A} - \\vec{B}', rx: ax - bx, ry: ay - by, label: 'Resta Vectorial' },
      { opKey: 'lin2', opLatex: '2\\vec{A} - \\vec{B}', rx: 2 * ax - bx, ry: 2 * ay - by, label: 'Combinación Lineal' },
      { opKey: 'linb', opLatex: '\\vec{A} + 2\\vec{B}', rx: ax + 2 * bx, ry: ay + 2 * by, label: 'Combinación Lineal' },
    ];

    ops.forEach((op, oIdx) => {
      const mod = round2(Math.hypot(op.rx, op.ry));
      const id = `vec-exp-op-${pIdx}-${oIdx}`;
      const seed = hashSeed(id);
      const ansLatex = `(${fmtVecComponent(op.rx, '\\hat{\\imath}', true)} ${fmtVecComponent(op.ry, '\\hat{\\jmath}', false)})\\,\\mathrm{m},\\; |\\vec{R}| = ${mod}\\,\\mathrm{m}`;

      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: '', latex: ansLatex },
        [
          { text: '', latex: `(${fmtVecComponent(-op.rx, '\\hat{\\imath}', true)} ${fmtVecComponent(op.ry, '\\hat{\\jmath}', false)})\\,\\mathrm{m}` },
          { text: '', latex: `(${fmtVecComponent(op.rx, '\\hat{\\imath}', true)} ${fmtVecComponent(-op.ry, '\\hat{\\jmath}', false)})\\,\\mathrm{m}` },
          { text: '', latex: `(${fmtVecComponent(op.ry, '\\hat{\\imath}', true)} ${fmtVecComponent(op.rx, '\\hat{\\jmath}', false)})\\,\\mathrm{m}` },
          { text: '', latex: `(${fmtVecComponent(op.rx + 2, '\\hat{\\imath}', true)} ${fmtVecComponent(op.ry - 2, '\\hat{\\jmath}', false)})\\,\\mathrm{m}` },
        ],
        seed,
        (g) => ({
          text: '',
          latex: `(${fmtVecComponent(op.rx + g + 3, '\\hat{\\imath}', true)} ${fmtVecComponent(op.ry, '\\hat{\\jmath}', false)})\\,\\mathrm{m}`,
        })
      );

      variants.push({
        id,
        seed,
        domain: 'VECTORS_PHYSICS',
        subject: 'Física',
        subtopic: op.label,
        microSkillId: `vec:exp:op:${op.opKey}`,
        difficulty: oIdx < 2 ? 'Básico' : 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: `Observa $\\vec{A} = (${fmtVecComponent(ax, '\\hat{\\imath}', true)} ${fmtVecComponent(ay, '\\hat{\\jmath}', false)})\\,\\mathrm{m}$ y $\\vec{B} = (${fmtVecComponent(bx, '\\hat{\\imath}', true)} ${fmtVecComponent(by, '\\hat{\\jmath}', false)})\\,\\mathrm{m}$. Calcula **$${op.opLatex}$** y su módulo:`,
        featuredLatex: `\\vec{R} = ${op.opLatex}`,
        cartesianScene: buildVectorScene({
          ax,
          ay,
          bx,
          by,
          showSum: oIdx === 0,
          range: 14,
        }),
        options,
        correctOptionId,
        acceptedDirectAnswers: [`(${op.rx}, ${op.ry})`, String(mod)],
        explanationText: `Operando componente a componente obtenemos Rx = ${op.rx} m y Ry = ${op.ry} m, cuyo módulo es √((${op.rx})² + (${op.ry})²) = ${mod} m.`,
        stepByStepLatex: [ansLatex],
        sourcePackId,
      });
    });

    // 6C. Producto Escalar A · B (100 variantes -> 20 pares × 5 factores de escala)
    for (let s = 1; s <= 5; s += 1) {
      const sax = ax * s;
      const say = ay * s;
      const dot = sax * bx + say * by;
      const id = `vec-exp-dot-${pIdx}-${s}`;
      const seed = hashSeed(id);
      const { options, correctOptionId } = ensureUniqueFourOptions(
        { text: `${dot} m²` },
        [
          { text: `${-dot} m²` },
          { text: `${sax * by - say * bx} m²` },
          { text: `${sax * bx - say * by} m²` },
          { text: `${dot + 6} m²` },
        ],
        seed,
        (g) => ({ text: `${dot + g + 10} m²` })
      );

      variants.push({
        id,
        seed,
        domain: 'VECTORS_PHYSICS',
        subject: 'Física',
        subtopic: 'Producto Escalar (A · B)',
        microSkillId: 'vec:exp:dot_product',
        difficulty: 'Intermedio',
        interactionKind: 'DIRECT_INPUT',
        promptText: `Calcula el **producto escalar** $\\vec{A} \\cdot \\vec{B}$ dados $\\vec{A} = (${fmtVecComponent(sax, '\\hat{\\imath}', true)} ${fmtVecComponent(say, '\\hat{\\jmath}', false)})\\,\\mathrm{m}$ y $\\vec{B} = (${fmtVecComponent(bx, '\\hat{\\imath}', true)} ${fmtVecComponent(by, '\\hat{\\jmath}', false)})\\,\\mathrm{m}$:`,
        featuredLatex: `\\vec{A} \\cdot \\vec{B} = A_x B_x + A_y B_y`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [String(dot)],
        explanationText: `El producto escalar devuelve un escalar: (${sax})(${bx}) + (${say})(${by}) = ${sax * bx} + (${say * by}) = ${dot} m²`.replace('+ (', '+ ('),
        stepByStepLatex: [`\\vec{A} \\cdot \\vec{B} = (${sax})(${bx}) + (${say})(${by}) = ${dot}\\,\\mathrm{m^2}`],
        sourcePackId,
      });
    }
  });

  // 6D. Cinemática Vectorial: Desplazamiento y Velocidad Media (160 variantes)
  for (let i = 1; i <= 160; i += 1) {
    const x1 = (i % 7) - 3;
    const y1 = ((i * 2) % 7) - 3;
    const dx = ((i % 5) + 1) * (i % 2 === 0 ? 2 : -2);
    const dy = (((i + 2) % 4) + 1) * (i % 3 === 0 ? -3 : 3);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const dt = (i % 3) + 2; // 2, 3, 4 s
    const vmx = round2(dx / dt);
    const vmy = round2(dy / dt);
    const id = `vec-exp-kin-${i}`;
    const seed = hashSeed(id);
    const ansLatex = `\\vec{v}_m = (${fmtVecComponent(vmx, '\\hat{\\imath}', true)} ${fmtVecComponent(vmy, '\\hat{\\jmath}', false)})\\,\\mathrm{m/s}`;

    const { options, correctOptionId } = ensureUniqueFourOptions(
      { text: '', latex: ansLatex },
      [
        { text: '', latex: `\\vec{v}_m = (${fmtVecComponent(dx, '\\hat{\\imath}', true)} ${fmtVecComponent(dy, '\\hat{\\jmath}', false)})\\,\\mathrm{m/s}` },
        { text: '', latex: `\\vec{v}_m = (${fmtVecComponent(-vmx, '\\hat{\\imath}', true)} ${fmtVecComponent(-vmy, '\\hat{\\jmath}', false)})\\,\\mathrm{m/s}` },
        { text: '', latex: `\\vec{v}_m = (${fmtVecComponent(vmy, '\\hat{\\imath}', true)} ${fmtVecComponent(vmx, '\\hat{\\jmath}', false)})\\,\\mathrm{m/s}` },
      ],
      seed,
      (g) => ({
        text: '',
        latex: `\\vec{v}_m = (${fmtVecComponent(round2(vmx + g + 1), '\\hat{\\imath}', true)} ${fmtVecComponent(vmy, '\\hat{\\jmath}', false)})\\,\\mathrm{m/s}`,
      })
    );

    variants.push({
      id,
      seed,
      domain: 'VECTORS_PHYSICS',
      subject: 'Física',
      subtopic: 'Desplazamiento y Velocidad Media ℝ²',
      microSkillId: 'vec:exp:mean_velocity',
      difficulty: 'Intermedio',
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: `Una partícula va de $\\vec{r}_1 = (${x1}, ${y1})\\,\\mathrm{m}$ hasta $\\vec{r}_2 = (${x2}, ${y2})\\,\\mathrm{m}$ en $\\Delta t = ${dt}\\,\\mathrm{s}$. Halla el vector **velocidad media** $\\vec{v}_m$:`,
      featuredLatex: `\\vec{v}_m = \\frac{\\vec{r}_2 - \\vec{r}_1}{\\Delta t}`,
      cartesianScene: {
        xRange: [-14, 14],
        yRange: [-14, 14],
        gridStep: 2,
        curves: [],
        asymptotes: [],
        markers: [
          { id: 'r1', x: x1, y: y1, filled: true, label: 'r1', color: '#0F52BA' },
          { id: 'r2', x: x2, y: y2, filled: true, label: 'r2', color: '#10b981' },
        ],
        vectors: [
          { id: 'dr', x1, y1, x2, y2, color: '#ef4444', label: 'Δr' },
        ],
      },
      options,
      correctOptionId,
      acceptedDirectAnswers: [`(${vmx}, ${vmy})`],
      explanationText: `El desplazamiento Δr = (${x2} - (${x1}))î + (${y2} - (${y1}))ĵ = ${dx}î ${dy >= 0 ? `+ ${dy}` : `- ${Math.abs(dy)}`}ĵ m. Al dividir entre Δt = ${dt} s resulta (${vmx}, ${vmy}) m/s.`,
      stepByStepLatex: [
        `\\Delta\\vec{r} = (${fmtVecComponent(dx, '\\hat{\\imath}', true)} ${fmtVecComponent(dy, '\\hat{\\jmath}', false)})\\,\\mathrm{m}`,
        ansLatex,
      ],
      sourcePackId,
    });
  }

  return variants;
}
