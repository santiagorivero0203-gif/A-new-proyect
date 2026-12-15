/**
 * @file MoleFormulaEngine.ts
 * @description Motor determinista de mol, masa molar, composición centesimal y deducción paso a
 * paso de fórmula empírica y molecular a partir de masas o porcentajes experimentales (M2A).
 */

import { ELEMENTS_LIST } from '../../../lib/chemistry/NameSynthesizer';
import type { CausalStep, ChemValidationResult } from '../core/types';

export interface ElementPercentInput {
  symbol: string;
  percent: number;
}

export interface DeducedFormulaResult {
  empiricalFormula: string;
  empiricalMolarMass: number;
  molecularFormula?: string;
  multiplierN?: number;
  elementCountsEmpirical: Array<{ symbol: string; count: number }>;
  steps: CausalStep[];
}

export interface MoleFormulaChallenge {
  id: string;
  title: string;
  prompt: string;
  composition: ElementPercentInput[];
  molarMassGPerMol: number;
  expectedEmpirical: string;
  expectedMolecular: string;
  steps: CausalStep[];
}

const ELEMENT_BY_SYMBOL = new Map(ELEMENTS_LIST.map((e) => [e.symbol, e]));

/**
 * Deduce la fórmula empírica (y opcionalmente molecular si se conoce `molarMassGPerMol`)
 * a partir de una composición porcentual o másica.
 */
export function deduceEmpiricalAndMolecularFormula(
  composition: readonly ElementPercentInput[],
  molarMassGPerMol?: number
): DeducedFormulaResult {
  const moles = composition.map((item) => {
    const el = ELEMENT_BY_SYMBOL.get(item.symbol);
    const atomicMass = el?.atomicMass ?? 12;
    return {
      symbol: item.symbol,
      percent: item.percent,
      atomicMass,
      mol: item.percent / atomicMass,
    };
  });

  const minMol = Math.min(...moles.map((m) => m.mol));
  const rawRatios = moles.map((m) => ({
    ...m,
    ratio: m.mol / minMol,
  }));

  // Encontrar el menor multiplicador entero k ∈ [1..6] tal que todos k * ratio queden cerca de enteros
  let chosenK = 1;
  for (let k = 1; k <= 6; k++) {
    const allNearInt = rawRatios.every((r) => {
      const scaled = r.ratio * k;
      return Math.abs(scaled - Math.round(scaled)) <= 0.08 * k;
    });
    if (allNearInt) {
      chosenK = k;
      break;
    }
  }

  const elementCountsEmpirical = rawRatios.map((r) => ({
    symbol: r.symbol,
    count: Math.max(1, Math.round(r.ratio * chosenK)),
  }));

  const empiricalFormula = elementCountsEmpirical
    .map((e) => `${e.symbol}${e.count > 1 ? e.count : ''}`)
    .join('');

  const empiricalMolarMass = Number(
    elementCountsEmpirical
      .reduce((acc, item) => acc + item.count * (ELEMENT_BY_SYMBOL.get(item.symbol)?.atomicMass ?? 0), 0)
      .toFixed(3)
  );

  let multiplierN: number | undefined;
  let molecularFormula: string | undefined;

  if (molarMassGPerMol && empiricalMolarMass > 0) {
    multiplierN = Math.max(1, Math.round(molarMassGPerMol / empiricalMolarMass));
    molecularFormula = elementCountsEmpirical
      .map((e) => {
        const sub = e.count * (multiplierN ?? 1);
        return `${e.symbol}${sub > 1 ? sub : ''}`;
      })
      .join('');
  }

  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: 'Convertir porcentajes (en base 100 g) a moles dividiendo entre la masa atómica',
      because: 'Las fórmulas químicas expresan razones de conteo atómico (moles), no proporciones directas en gramos.',
      lawId: 'avogadro_mole_empirical',
      expression: moles.map((m) => `${m.symbol}: ${m.mol.toFixed(3)} mol`).join(' · '),
    },
    {
      stepNumber: 2,
      action: `Dividir entre el menor valor (${minMol.toFixed(3)}) y escalar por ×${chosenK}`,
      because:
        chosenK > 1
          ? `Al aparecer cocientes fraccionarios (como .5 o .33), se multiplica toda la serie por ${chosenK} sin redondear bruscamente.`
          : 'Todos los cocientes resultan enteros dentro de tolerancia experimental.',
      lawId: 'avogadro_mole_empirical',
      expression: `Fórmula empírica = ${empiricalFormula} (M_emp = ${empiricalMolarMass.toFixed(2)} g/mol)`,
    },
  ];

  if (molecularFormula && multiplierN !== undefined && molarMassGPerMol) {
    steps.push({
      stepNumber: 3,
      action: 'Calcular múltiplo entero n = M_molar / M_empírica',
      because: `La masa molar real (${molarMassGPerMol} g/mol) es ${multiplierN} veces la de la unidad empírica.`,
      lawId: 'avogadro_mole_empirical',
      expression: `n = ${multiplierN} → Fórmula molecular = ${molecularFormula}`,
    });
  }

  return {
    empiricalFormula,
    empiricalMolarMass,
    molecularFormula,
    multiplierN,
    elementCountsEmpirical,
    steps,
  };
}

/** Generador determinista de problemas de fórmula empírica y molecular. */
export function generateMoleFormulaChallenge(seed: number): MoleFormulaChallenge {
  const bank: ReadonlyArray<{
    id: string;
    title: string;
    composition: ElementPercentInput[];
    molarMass: number;
  }> = [
    {
      id: 'mol-glucose',
      title: 'Composición de la Glucosa',
      composition: [
        { symbol: 'C', percent: 40.0 },
        { symbol: 'H', percent: 6.7 },
        { symbol: 'O', percent: 53.3 },
      ],
      molarMass: 180.16,
    },
    {
      id: 'mol-p4o10',
      title: 'Óxido de Fósforo (V)',
      composition: [
        { symbol: 'P', percent: 43.64 },
        { symbol: 'O', percent: 56.36 },
      ],
      molarMass: 283.88,
    },
    {
      id: 'mol-c4h10o2',
      title: 'Butanodiol',
      composition: [
        { symbol: 'C', percent: 53.31 },
        { symbol: 'H', percent: 11.18 },
        { symbol: 'O', percent: 35.51 },
      ],
      molarMass: 90.12,
    },
    {
      id: 'mol-n2o4',
      title: 'Tetróxido de Dinitrógeno',
      composition: [
        { symbol: 'N', percent: 30.45 },
        { symbol: 'O', percent: 69.55 },
      ],
      molarMass: 92.01,
    },
  ];

  const pick = bank[Math.abs(Math.trunc(seed)) % bank.length];
  const deduced = deduceEmpiricalAndMolecularFormula(pick.composition, pick.molarMass);
  const compStr = pick.composition.map((c) => `${c.percent}% ${c.symbol}`).join(', ');

  return {
    id: pick.id,
    title: pick.title,
    prompt: `Un compuesto contiene ${compStr} en masa y su masa molar experimental es ${pick.molarMass} g/mol. Determina su fórmula empírica y molecular.`,
    composition: pick.composition,
    molarMassGPerMol: pick.molarMass,
    expectedEmpirical: deduced.empiricalFormula,
    expectedMolecular: deduced.molecularFormula ?? deduced.empiricalFormula,
    steps: deduced.steps,
  };
}

/** Normaliza subíndices Unicode para comparar fórmulas escritas por el usuario. */
function cleanFormulaInput(raw: string): string {
  const map: Record<string, string> = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  };
  return raw
    .trim()
    .replace(/\s+/g, '')
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
}

/** Valida la fórmula empírica y molecular ingresada por el estudiante. */
export function validateMoleFormulaAnswer(
  challenge: MoleFormulaChallenge,
  userEmpirical: string,
  userMolecular: string
): ChemValidationResult {
  const empOk = cleanFormulaInput(userEmpirical) === challenge.expectedEmpirical;
  const molOk = cleanFormulaInput(userMolecular) === challenge.expectedMolecular;

  if (empOk && molOk) {
    return {
      isCorrect: true,
      verdictTitle: `¡Fórmulas empírica (${challenge.expectedEmpirical}) y molecular (${challenge.expectedMolecular}) exactas!`,
      summary: 'Tradujiste porcentajes másicos a moles y escalaste correctamente por la masa molar.',
      steps: challenge.steps,
      appliedLawIds: ['avogadro_mole_empirical'],
    };
  }

  return {
    isCorrect: false,
    errorTag: 'empirical_rounding_error',
    verdictTitle: empOk
      ? 'Fórmula empírica correcta, pero falló la fórmula molecular'
      : 'Error en la deducción de la fórmula empírica',
    summary: `Se esperaba Empírica = ${challenge.expectedEmpirical} y Molecular = ${challenge.expectedMolecular}. Revisa la conversión gramos → moles y el multiplicador entero n.`,
    steps: challenge.steps,
    appliedLawIds: ['avogadro_mole_empirical'],
  };
}
