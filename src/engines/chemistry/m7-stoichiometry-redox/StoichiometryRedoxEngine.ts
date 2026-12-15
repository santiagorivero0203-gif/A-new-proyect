/**
 * @file StoichiometryRedoxEngine.ts
 * @description Motor determinista para M7 (Balanceo Estequiométrico exacto por conservación atómica,
 * Reactivo Limitante con Pureza y Porcentaje de Rendimiento, y Transferencia Electrónica RedOx).
 */

import { gcd } from '../../../services/masteryEngine/seededRandom';
import type { CausalStep, ChemValidationResult } from '../core/types';

export interface ReactionSpeciesSpec {
  formula: string;
  atoms: Readonly<Record<string, number>>;
}

export interface BalancedReactionSpec {
  id: string;
  title: string;
  category: 'Combustión' | 'RedOx Industrial' | 'Ácido-Base' | 'Síntesis / Descomposición';
  reactants: ReactionSpeciesSpec[];
  products: ReactionSpeciesSpec[];
  expectedCoefficients: number[]; // orden: [...reactants, ...products]
}

export interface LimitingReagentChallenge {
  id: string;
  title: string;
  equationDisplay: string;
  reactantA: { formula: string; massG: number; molarMass: number; coeff: number; purityPercent: number };
  reactantB: { formula: string; massG: number; molarMass: number; coeff: number; purityPercent: number };
  product: { formula: string; molarMass: number; coeff: number };
  yieldPercent: number;
  expectedLimitingFormula: string;
  expectedProductGrams: number;
  steps: CausalStep[];
}

export interface RedoxChallenge {
  id: string;
  title: string;
  equationDisplay: string;
  targetFormula: string;
  expectedOxStates: Record<string, number>; // por token atom-0, atom-1...
  oxidizingAgentFormula: string;
  reducingAgentFormula: string;
  candidates: string[];
  steps: CausalStep[];
}

export const REACTION_BALANCE_BANK: readonly BalancedReactionSpec[] = [
  {
    id: 'rx-fe2o3-co',
    title: 'Reducción de hematita en alto horno',
    category: 'RedOx Industrial',
    reactants: [
      { formula: 'Fe2O3', atoms: { Fe: 2, O: 3 } },
      { formula: 'CO', atoms: { C: 1, O: 1 } },
    ],
    products: [
      { formula: 'Fe', atoms: { Fe: 1 } },
      { formula: 'CO2', atoms: { C: 1, O: 2 } },
    ],
    expectedCoefficients: [1, 3, 2, 3],
  },
  {
    id: 'rx-butane-comb',
    title: 'Combustión completa del butano',
    category: 'Combustión',
    reactants: [
      { formula: 'C4H10', atoms: { C: 4, H: 10 } },
      { formula: 'O2', atoms: { O: 2 } },
    ],
    products: [
      { formula: 'CO2', atoms: { C: 1, O: 2 } },
      { formula: 'H2O', atoms: { H: 2, O: 1 } },
    ],
    expectedCoefficients: [2, 13, 8, 10],
  },
  {
    id: 'rx-nh3-o2',
    title: 'Oxidación catalítica del amoníaco (Ostwald)',
    category: 'RedOx Industrial',
    reactants: [
      { formula: 'NH3', atoms: { N: 1, H: 3 } },
      { formula: 'O2', atoms: { O: 2 } },
    ],
    products: [
      { formula: 'NO', atoms: { N: 1, O: 1 } },
      { formula: 'H2O', atoms: { H: 2, O: 1 } },
    ],
    expectedCoefficients: [4, 5, 4, 6],
  },
  {
    id: 'rx-al-hcl',
    title: 'Disolución de aluminio en ácido clorhídrico',
    category: 'RedOx Industrial',
    reactants: [
      { formula: 'Al', atoms: { Al: 1 } },
      { formula: 'HCl', atoms: { H: 1, Cl: 1 } },
    ],
    products: [
      { formula: 'AlCl3', atoms: { Al: 1, Cl: 3 } },
      { formula: 'H2', atoms: { H: 2 } },
    ],
    expectedCoefficients: [2, 6, 2, 3],
  },
  {
    id: 'rx-h3po4-caoh2',
    title: 'Neutralización ácido fosfórico + hidróxido de calcio',
    category: 'Ácido-Base',
    reactants: [
      { formula: 'H3PO4', atoms: { H: 3, P: 1, O: 4 } },
      { formula: 'Ca(OH)2', atoms: { Ca: 1, O: 2, H: 2 } },
    ],
    products: [
      { formula: 'Ca3(PO4)2', atoms: { Ca: 3, P: 2, O: 8 } },
      { formula: 'H2O', atoms: { H: 2, O: 1 } },
    ],
    expectedCoefficients: [2, 3, 1, 6],
  },
  {
    id: 'rx-kclo3-decomp',
    title: 'Descomposición térmica del clorato de potasio',
    category: 'Síntesis / Descomposición',
    reactants: [{ formula: 'KClO3', atoms: { K: 1, Cl: 1, O: 3 } }],
    products: [
      { formula: 'KCl', atoms: { K: 1, Cl: 1 } },
      { formula: 'O2', atoms: { O: 2 } },
    ],
    expectedCoefficients: [2, 2, 3],
  },
];

/**
 * Calcula los totales de átomos en reactivos vs productos dados los coeficientes ingresados.
 */
export function computeReactionAtomInventory(
  reaction: BalancedReactionSpec,
  coeffs: readonly number[]
): { left: Record<string, number>; right: Record<string, number>; allElements: string[] } {
  const left: Record<string, number> = {};
  const right: Record<string, number> = {};
  const elements = new Set<string>();

  reaction.reactants.forEach((sp, idx) => {
    const c = coeffs[idx] ?? 0;
    for (const [el, count] of Object.entries(sp.atoms)) {
      elements.add(el);
      left[el] = (left[el] ?? 0) + count * c;
    }
  });

  reaction.products.forEach((sp, idx) => {
    const c = coeffs[reaction.reactants.length + idx] ?? 0;
    for (const [el, count] of Object.entries(sp.atoms)) {
      elements.add(el);
      right[el] = (right[el] ?? 0) + count * c;
    }
  });

  return { left, right, allElements: [...elements] };
}

/**
 * Valida una ecuación balanceada verificando conservación atómica exacta y coeficientes mínimos enteros.
 */
export function validateBalancedEquation(
  reaction: BalancedReactionSpec,
  userCoeffs: readonly number[]
): ChemValidationResult {
  const expectedLen = reaction.reactants.length + reaction.products.length;
  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: 'Igualar el conteo atómico elemento por elemento sin tocar subíndices',
      because: 'La Ley de Lavoisier exige que el número de átomos de cada elemento sea idéntico antes y después de la flecha.',
      lawId: 'equation_atomic_balance',
      expression: `Coeficientes mínimos: ${reaction.expectedCoefficients.join(', ')}`,
    },
  ];

  if (
    userCoeffs.length !== expectedLen ||
    userCoeffs.some((c) => !Number.isInteger(c) || c <= 0)
  ) {
    return {
      isCorrect: false,
      errorTag: 'mass_not_conserved',
      verdictTitle: 'Todos los coeficientes deben ser enteros positivos (≥ 1)',
      summary: 'Asegúrate de colocar un coeficiente entero ≥ 1 delante de cada sustancia.',
      steps,
      appliedLawIds: ['equation_atomic_balance'],
    };
  }

  const inv = computeReactionAtomInventory(reaction, userCoeffs);
  const unbalanced = inv.allElements.filter((el) => (inv.left[el] ?? 0) !== (inv.right[el] ?? 0));

  if (unbalanced.length > 0) {
    const detail = unbalanced
      .map((el) => `${el}: ${inv.left[el] ?? 0} izq. vs ${inv.right[el] ?? 0} der.`)
      .join(' · ');
    return {
      isCorrect: false,
      errorTag: 'mass_not_conserved',
      verdictTitle: 'Ecuación desbalanceada (no conserva átomos)',
      summary: `Diferencia atómica en ${detail}.`,
      steps,
      appliedLawIds: ['equation_atomic_balance', 'lavoisier_conservation'],
    };
  }

  // Verificar GCD = 1 para coeficientes mínimos enteros
  const totalGcd = userCoeffs.reduce((acc, c) => gcd(acc, c), userCoeffs[0]);
  if (totalGcd > 1) {
    return {
      isCorrect: false,
      errorTag: 'non_minimal_coefficients',
      verdictTitle: 'Balanceado, pero NO son los coeficientes enteros mínimos',
      summary: `Todos tus coeficientes son divisibles entre ${totalGcd}. Simplifica a (${reaction.expectedCoefficients.join(', ')}).`,
      steps,
      appliedLawIds: ['equation_atomic_balance'],
    };
  }

  return {
    isCorrect: true,
    verdictTitle: `¡Ecuación balanceada con coeficientes mínimos (${userCoeffs.join(', ')})!`,
    summary: `Todos los elementos (${inv.allElements.join(', ')}) cumplen exactamente la conservación atómica.`,
    steps,
    appliedLawIds: ['equation_atomic_balance'],
  };
}

/**
 * Genera retos de reactivo limitante con pureza y porcentaje de rendimiento.
 */
export function generateLimitingReagentChallenge(seed: number): LimitingReagentChallenge {
  const bank: readonly LimitingReagentChallenge[] = [
    {
      id: 'lim-nh3-haber',
      title: 'Síntesis de Amoníaco (con rendimiento real)',
      equationDisplay: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)',
      reactantA: { formula: 'N2', massG: 56.0, molarMass: 28.014, coeff: 1, purityPercent: 100 },
      reactantB: { formula: 'H2', massG: 10.0, molarMass: 2.016, coeff: 3, purityPercent: 100 },
      product: { formula: 'NH3', molarMass: 17.031, coeff: 2 },
      yieldPercent: 80,
      expectedLimitingFormula: 'H2',
      expectedProductGrams: 45.05,
      steps: [
        {
          stepNumber: 1,
          action: 'Calcular moles disponibles de cada reactivo y dividir por su coeficiente',
          because: 'Quien tenga menor cociente (mol / coeficiente) se agota primero.',
          lawId: 'limiting_reagent_stoichiometry',
          expression: 'N₂: 56.0/28.01 = 2.00 mol (÷1 = 2.00) · H₂: 10.0/2.016 = 4.96 mol (÷3 = 1.65 → Limitante)',
        },
        {
          stepNumber: 2,
          action: 'Calcular rendimiento teórico y escalar al 80% de rendimiento real',
          because: 'n(NH₃) = 4.96 × (2/3) = 3.307 mol → 56.32 g teóricos × 0.80 = 45.05 g reales.',
          lawId: 'limiting_reagent_stoichiometry',
          expression: 'Masa real NH₃ = 45.05 g',
        },
      ],
    },
    {
      id: 'lim-cao-purity',
      title: 'Reacción con Reactivo Impuro (Pureza < 100%)',
      equationDisplay: 'CaCO₃(s) → CaO(s) + CO₂(g)',
      reactantA: { formula: 'CaCO3', massG: 200.0, molarMass: 100.09, coeff: 1, purityPercent: 85 },
      reactantB: { formula: 'Calor', massG: 0, molarMass: 1, coeff: 1, purityPercent: 100 },
      product: { formula: 'CaO', molarMass: 56.08, coeff: 1 },
      yieldPercent: 90,
      expectedLimitingFormula: 'CaCO3',
      expectedProductGrams: 85.72,
      steps: [
        {
          stepNumber: 1,
          action: 'Descontar impurezas: masa pura = 200.0 g × 0.85 = 170.0 g CaCO₃',
          because: 'Las impurezas inertes no reaccionan para generar producto.',
          lawId: 'limiting_reagent_stoichiometry',
          expression: 'n(CaCO₃ puro) = 170.0 / 100.09 = 1.698 mol',
        },
        {
          stepNumber: 2,
          action: 'Aplicar relación molar 1:1 y rendimiento del 90%',
          because: 'Masa teórica CaO = 1.698 × 56.08 = 95.25 g; al 90% = 85.72 g.',
          lawId: 'limiting_reagent_stoichiometry',
          expression: 'Masa real CaO = 85.72 g',
        },
      ],
    },
  ];
  return bank[Math.abs(Math.trunc(seed)) % bank.length];
}

/**
 * Valida la identificación del reactivo limitante y masa real obtenida.
 */
export function validateLimitingReagentAnswer(
  challenge: LimitingReagentChallenge,
  chosenLimitingFormula: string,
  userProductGrams: number
): ChemValidationResult {
  if (chosenLimitingFormula !== challenge.expectedLimitingFormula) {
    return {
      isCorrect: false,
      errorTag: 'limiting_reagent_missed',
      verdictTitle: 'Reactivo limitante incorrecto',
      summary: `Al convertir gramos a moles y dividir entre coeficientes, el reactivo limitante es ${challenge.expectedLimitingFormula}.`,
      steps: challenge.steps,
      appliedLawIds: ['limiting_reagent_stoichiometry'],
    };
  }

  const tol = Math.max(challenge.expectedProductGrams * 0.025, 0.25);
  if (!Number.isFinite(userProductGrams) || Math.abs(userProductGrams - challenge.expectedProductGrams) > tol) {
    return {
      isCorrect: false,
      errorTag: 'purity_or_yield_error',
      verdictTitle: `Limitante correcto (${challenge.expectedLimitingFormula}), revisa pureza/rendimiento`,
      summary: `La masa real esperada es ${challenge.expectedProductGrams} g de ${challenge.product.formula}.`,
      steps: challenge.steps,
      appliedLawIds: ['limiting_reagent_stoichiometry'],
    };
  }

  return {
    isCorrect: true,
    verdictTitle: `¡Estequiometría exacta (${challenge.expectedProductGrams} g de ${challenge.product.formula})!`,
    summary: 'Aplicaste correctamente pureza, relación molar por reactivo limitante y rendimiento.',
    steps: challenge.steps,
    appliedLawIds: ['limiting_reagent_stoichiometry'],
  };
}

/**
 * Genera retos RedOx compatibles con `<ChemFormula mode="editable-overlay" />`.
 */
export function generateRedoxChallenge(seed: number): RedoxChallenge {
  const bank: readonly RedoxChallenge[] = [
    {
      id: 'redox-kmno4',
      title: 'Permanganato en reacción RedOx ácida',
      equationDisplay: '2 KMnO₄ + 5 H₂O₂ + 3 H₂SO₄ → K₂SO₄ + 2 MnSO₄ + 5 O₂ + 8 H₂O',
      targetFormula: 'KMnO4',
      expectedOxStates: { 'atom-0': 1, 'atom-1': 7, 'atom-2': -2 },
      oxidizingAgentFormula: 'KMnO4',
      reducingAgentFormula: 'H2O2',
      candidates: ['KMnO4', 'H2O2', 'H2SO4'],
      steps: [
        {
          stepNumber: 1,
          action: 'Asignar estados de oxidación en KMnO₄: K (+1), O (−2 × 4 = −8) ⇒ Mn = +7',
          because: 'Al pasar de Mn(+7) en KMnO₄ a Mn(+2) en MnSO₄, el manganeso gana 5 e⁻ (se reduce).',
          lawId: 'redox_electron_transfer',
          expression: 'KMnO₄ es el AGENTE OXIDANTE (provoca oxidación del peróxido a O₂)',
        },
      ],
    },
    {
      id: 'redox-k2cr2o7',
      title: 'Dicromato de potasio frente a hierro (II)',
      equationDisplay: 'Cr₂O₇²⁻ + 6 Fe²⁺ + 14 H⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O',
      targetFormula: 'Cr2O7^2-',
      expectedOxStates: { 'atom-0': 6, 'atom-1': -2 },
      oxidizingAgentFormula: 'Cr2O7^2-',
      reducingAgentFormula: 'Fe^2+',
      candidates: ['Cr2O7^2-', 'Fe^2+', 'H^+'],
      steps: [
        {
          stepNumber: 1,
          action: 'Calcular estado del cromo en Cr₂O₇²⁻: 2·Cr + 7·(−2) = −2 ⇒ Cr = +6',
          because: 'Cada Cr(+6) se reduce a Cr(+3) ganando 3 e⁻ mientras oxida al Fe²⁺ hacia Fe³⁺.',
          lawId: 'redox_electron_transfer',
          expression: 'Cr₂O₇²⁻ es el AGENTE OXIDANTE',
        },
      ],
    },
  ];
  return bank[Math.abs(Math.trunc(seed)) % bank.length];
}

/**
 * Valida los estados de oxidación escritos encima de la fórmula y la identificación del agente oxidante.
 */
export function validateRedoxOverlay(
  challenge: RedoxChallenge,
  userOxStates: Readonly<Record<string, string>>,
  chosenOxidizingAgent: string
): ChemValidationResult {
  for (const [slotKey, expectedVal] of Object.entries(challenge.expectedOxStates)) {
    const raw = (userOxStates[slotKey] ?? '').trim().replace(/^\+/, '');
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed !== expectedVal) {
      return {
        isCorrect: false,
        errorTag: 'oxidation_state_error',
        verdictTitle: `Revisa el estado de oxidación sobre ${challenge.targetFormula}`,
        summary: `Uno de los átomos en ${challenge.targetFormula} no tiene el número de oxidación correcto (esperado en esa posición: ${expectedVal > 0 ? `+${expectedVal}` : expectedVal}).`,
        steps: challenge.steps,
        appliedLawIds: ['redox_electron_transfer'],
      };
    }
  }

  if (chosenOxidizingAgent !== challenge.oxidizingAgentFormula) {
    return {
      isCorrect: false,
      errorTag: 'oxidizing_vs_reducing_swap',
      verdictTitle: 'Confundiste agente oxidante con agente reductor',
      summary: `Recuerda: el agente oxidante (${challenge.oxidizingAgentFormula}) es la especie que se REDUCE al aceptar electrones.`,
      steps: challenge.steps,
      appliedLawIds: ['redox_electron_transfer'],
    };
  }

  return {
    isCorrect: true,
    verdictTitle: `¡Análisis RedOx perfecto para ${challenge.targetFormula}!`,
    summary: `Identificaste los estados de oxidación exactos y reconociste a ${challenge.oxidizingAgentFormula} como agente oxidante.`,
    steps: challenge.steps,
    appliedLawIds: ['redox_electron_transfer'],
  };
}
