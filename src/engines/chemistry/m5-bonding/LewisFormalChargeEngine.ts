/**
 * @file LewisFormalChargeEngine.ts
 * @description Motor determinista de Enlace Químico, Estructuras de Lewis y Carga Formal (M5).
 * Evalúa la diferencia de electronegatividad Δχ (covalente apolar/polar vs iónico), calcula
 * cargas formales exactas CF = V − (L_e + B/2), verifica el conteo global de electrones de
 * valencia y detecta violaciones o excepciones válidas del octeto.
 */

import type { LewisMoleculeSpec } from '../../../data/chemistry/moleculesLewis';
import { ELEMENTS_LIST } from '../../../lib/chemistry/NameSynthesizer';
import type { CausalStep, ChemValidationResult } from '../core/types';

const ELEMENT_BY_SYMBOL = new Map(ELEMENTS_LIST.map((e) => [e.symbol, e]));

export interface BondClassificationResult {
  symbolA: string;
  symbolB: string;
  chiA: number | null;
  chiB: number | null;
  deltaChi: number | null;
  bondType: 'covalente_apolar' | 'covalente_polar' | 'ionico' | 'indeterminado';
  label: string;
  steps: CausalStep[];
}

/**
 * Calcula la carga formal de un átomo: `CF = V − (2·paresLibres + ordenEnlaces + desapareados)`.
 */
export function computeFormalCharge(
  valenceElectrons: number,
  lonePairs: number,
  bondOrderSum: number,
  unpairedElectrons = 0
): number {
  return valenceElectrons - (lonePairs * 2 + unpairedElectrons + bondOrderSum);
}

/**
 * Clasifica el tipo de enlace entre dos elementos por su diferencia de electronegatividad Δχ.
 */
export function classifyBondType(symbolA: string, symbolB: string): BondClassificationResult {
  const elA = ELEMENT_BY_SYMBOL.get(symbolA);
  const elB = ELEMENT_BY_SYMBOL.get(symbolB);
  const chiA = elA?.electronegativity ?? null;
  const chiB = elB?.electronegativity ?? null;

  if (chiA === null || chiB === null) {
    return {
      symbolA,
      symbolB,
      chiA,
      chiB,
      deltaChi: null,
      bondType: 'indeterminado',
      label: 'Sin dato de electronegatividad (gas noble o sintético)',
      steps: [],
    };
  }

  const deltaChi = Number(Math.abs(chiA - chiB).toFixed(2));
  let bondType: BondClassificationResult['bondType'];
  let label: string;

  if (deltaChi < 0.4) {
    bondType = 'covalente_apolar';
    label = 'Covalente apolar (no polar)';
  } else if (deltaChi < 1.7) {
    bondType = 'covalente_polar';
    label = 'Covalente polar';
  } else {
    bondType = 'ionico';
    label = 'Predominantemente iónico';
  }

  return {
    symbolA,
    symbolB,
    chiA,
    chiB,
    deltaChi,
    bondType,
    label,
    steps: [
      {
        stepNumber: 1,
        action: `Calcular Δχ = |χ(${symbolA}) − χ(${symbolB})|`,
        because: 'La escala de Pauling cuantifica qué tan asimétricamente compiten los núcleos por el par enlazante.',
        lawId: 'bond_polarity_delta_en',
        expression: `Δχ = |${chiA} − ${chiB}| = ${deltaChi} → ${label}`,
      },
    ],
  };
}

/**
 * Valida la estructura de Lewis interactiva construida por el estudiante:
 * conteo total de electrones de valencia, órdenes de enlace, pares libres y cargas formales.
 */
export function validateLewisAttempt(
  molecule: LewisMoleculeSpec,
  userBondOrders: Readonly<Record<string, 1 | 2 | 3>>,
  userLonePairs: Readonly<Record<string, number>>,
  userFormalCharges: Readonly<Record<string, number>>
): ChemValidationResult {
  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Sumar electrones de valencia totales de ${molecule.formula}`,
      because:
        molecule.netCharge === 0
          ? 'Se suman los electrones de la capa externa de cada átomo.'
          : molecule.netCharge > 0
          ? `Se suman los electrones de valencia y se resta la carga +${molecule.netCharge} del catión.`
          : `Se suman los electrones de valencia y se añaden ${Math.abs(molecule.netCharge)} e⁻ por la carga negativa.`,
      lawId: 'formal_charge_minimization',
      expression: `Total = ${molecule.totalValenceElectrons} e⁻ de valencia`,
    },
    {
      stepNumber: 2,
      action: 'Minimizar cargas formales mediante CF = V − (L_e + B/2)',
      because:
        molecule.octetCategory === 'incomplete'
          ? `${molecule.centralAtom} pertenece a una excepción de octeto incompleto: forzar enlaces múltiples pondría carga formal +1 sobre átomos más electronegativos.`
          : molecule.octetCategory === 'expanded'
          ? `${molecule.centralAtom} (periodo n ≥ 3) puede expandir su octeto para reducir cargas formales hacia cero.`
          : 'La estructura más estable mantiene todas las cargas formales lo más cercanas posible a cero y cualquier carga negativa sobre el átomo más electronegativo.',
      lawId:
        molecule.octetCategory === 'standard' ? 'formal_charge_minimization' : 'octet_exceptions',
      expression: molecule.atoms
        .map((a) => `CF(${a.id}) = ${a.expectedFormalCharge >= 0 ? `+${a.expectedFormalCharge}` : a.expectedFormalCharge}`)
        .join(' · '),
    },
  ];

  // Contar electrones colocados por el estudiante (enlaces + pares libres + impar si aplica)
  const bondElectrons = molecule.bonds.reduce(
    (acc, bond) => acc + (userBondOrders[bond.id] ?? 1) * 2,
    0
  );
  const oddExtra = molecule.octetCategory === 'odd_electron' ? 1 : 0;
  const loneElectrons = molecule.atoms.reduce(
    (acc, atom) => acc + (userLonePairs[atom.id] ?? 0) * 2,
    0
  );
  const placedTotal = bondElectrons + loneElectrons + oddExtra;

  if (placedTotal !== molecule.totalValenceElectrons) {
    return {
      isCorrect: false,
      errorTag: 'valence_electron_mismatch',
      verdictTitle: 'Conteo total de electrones de valencia incorrecto',
      summary: `${molecule.formula} posee ${molecule.totalValenceElectrons} e⁻ de valencia totales, pero tu estructura suma ${placedTotal} e⁻.`,
      steps,
      appliedLawIds: ['formal_charge_minimization'],
    };
  }

  // Verificar fórmula de carga formal sobre los enlaces/pares actuales y contra los esperados
  for (const atom of molecule.atoms) {
    const lp = userLonePairs[atom.id] ?? 0;
    const bondSum = molecule.bonds
      .filter((b) => b.from === atom.id || b.to === atom.id)
      .reduce((acc, b) => acc + (userBondOrders[b.id] ?? 1), 0);
    const atomOdd = molecule.octetCategory === 'odd_electron' && atom.isCentral ? 1 : 0;
    const realCF = computeFormalCharge(atom.valenceElectrons, lp, bondSum, atomOdd);
    const enteredCF = userFormalCharges[atom.id];

    if (enteredCF !== undefined && enteredCF !== realCF) {
      return {
        isCorrect: false,
        errorTag: 'formal_charge_error',
        verdictTitle: `Error al calcular la Carga Formal de ${atom.id}`,
        summary: `Con V = ${atom.valenceElectrons}, L_e = ${lp * 2 + atomOdd} y ${bondSum} enlace(s), CF(${atom.id}) = ${atom.valenceElectrons} − (${lp * 2 + atomOdd} + ${bondSum}) = ${realCF}, no ${enteredCF}.`,
        steps,
        appliedLawIds: ['formal_charge_minimization'],
      };
    }
  }

  // Verificar si coincide con la estructura de mínima carga formal / orden correcto
  const bondsOk = molecule.bonds.every(
    (b) => (userBondOrders[b.id] ?? 1) === b.expectedOrder
  );
  const lonePairsOk = molecule.atoms.every(
    (a) => (userLonePairs[a.id] ?? 0) === a.expectedLonePairs
  );

  if (!bondsOk || !lonePairsOk) {
    return {
      isCorrect: false,
      errorTag:
        molecule.octetCategory === 'standard' ? 'formal_charge_error' : 'octet_rule_violation',
      verdictTitle:
        molecule.octetCategory === 'incomplete'
          ? 'Revisa la excepción de octeto incompleto y la carga formal'
          : molecule.octetCategory === 'expanded'
          ? 'Revisa la expansión de octeto para minimizar cargas formales'
          : 'Orden de enlace o distribución de pares libres no óptima',
      summary: `Aunque suman ${molecule.totalValenceElectrons} e⁻, ajusta enlaces múltiples o pares libres para alcanzar las cargas formales óptimas.`,
      steps,
      appliedLawIds: ['formal_charge_minimization', 'octet_exceptions'],
    };
  }

  return {
    isCorrect: true,
    verdictTitle: `¡Estructura de Lewis y Cargas Formales exactas para ${molecule.formula}!`,
    summary: molecule.hasResonance
      ? `${molecule.name} cumple mínima carga formal y presenta ${molecule.resonanceCount} estructuras resonantes equivalentes.`
      : `${molecule.name} cumple el balance de valencia, cargas formales y regla de octeto correspondiente.`,
    steps,
    appliedLawIds: molecule.hasResonance
      ? ['formal_charge_minimization', 'resonance_hybrids']
      : ['formal_charge_minimization'],
  };
}
