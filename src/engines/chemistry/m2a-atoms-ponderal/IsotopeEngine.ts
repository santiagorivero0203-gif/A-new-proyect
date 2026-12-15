/**
 * @file IsotopeEngine.ts
 * @description Motor determinista de estructura nuclear e iones (A, Z, carga q, protones p⁺,
 * neutrones n⁰ y electrones e⁻) diseñado para integrarse directamente con `<ChemFormula mode="editable-overlay" />`.
 */

import { ELEMENTS_LIST } from '../../../lib/chemistry/NameSynthesizer';
import type { CausalStep, ChemValidationResult } from '../core/types';

export interface IsotopeSpec {
  symbol: string;
  name: string;
  atomicNumber: number;
  massNumber: number;
  charge: number;
  protons: number;
  neutrons: number;
  electrons: number;
  chargeText: string;
}

export interface IsotopeChallenge {
  id: string;
  spec: IsotopeSpec;
  givenMode: 'subatomic_to_nuclear' | 'nuclear_to_subatomic';
  prompt: string;
}

/**
 * Construye una especificación completa e inmutable de isótopo o ion monoatómico.
 */
export function buildIsotopeSpec(
  atomicNumber: number,
  massNumber: number,
  charge = 0
): IsotopeSpec {
  const el = ELEMENTS_LIST.find((e) => e.atomicNumber === atomicNumber);
  const protons = atomicNumber;
  const neutrons = massNumber - atomicNumber;
  const electrons = atomicNumber - charge;
  const chargeText =
    charge === 0
      ? '0'
      : charge === 1
      ? '1+'
      : charge === -1
      ? '1-'
      : `${Math.abs(charge)}${charge > 0 ? '+' : '-'}`;

  return {
    symbol: el?.symbol ?? `X${atomicNumber}`,
    name: el?.name ?? `Elemento Z=${atomicNumber}`,
    atomicNumber,
    massNumber,
    charge,
    protons,
    neutrons,
    electrons,
    chargeText,
  };
}

function parseChargeString(raw: string | undefined): number {
  const clean = (raw ?? '').trim().replace(/\s+/g, '');
  if (!clean || clean === '0') return 0;
  if (clean === '+') return 1;
  if (clean === '-') return -1;
  if (clean.endsWith('+')) return Number(clean.slice(0, -1)) || 1;
  if (clean.endsWith('-')) return -(Number(clean.slice(0, -1)) || 1);
  if (clean.startsWith('+')) return Number(clean.slice(1)) || 1;
  return Number(clean);
}

/**
 * Valida tanto los slots nucleares (`A`, `Z`, `q`) como el conteo subatómico (`p⁺`, `n⁰`, `e⁻`),
 * diagnosticando trampas típicas de cationes (`cation_electron_sign_trap`) y neutrones.
 */
export function validateIsotopeOverlay(
  spec: IsotopeSpec,
  input: {
    A?: string;
    Z?: string;
    q?: string;
    protons?: number;
    neutrons?: number;
    electrons?: number;
  }
): ChemValidationResult {
  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Identificar protones Z = ${spec.protons} para ${spec.name} (${spec.symbol})`,
      because: 'El número atómico Z equivale al número de protones y define de forma única al elemento.',
      lawId: 'atomic_number_isotopes',
      expression: `p⁺ = Z = ${spec.protons}`,
    },
    {
      stepNumber: 2,
      action: `Calcular neutrones n⁰ = A − Z`,
      because: 'El número másico A suma protones + neutrones en el núcleo.',
      lawId: 'atomic_number_isotopes',
      expression: `n⁰ = ${spec.massNumber} − ${spec.atomicNumber} = ${spec.neutrons}`,
    },
    {
      stepNumber: 3,
      action: `Determinar electrones e⁻ = Z − q`,
      because:
        spec.charge >= 0
          ? `Un catión con carga +${spec.charge} perdió ${spec.charge} electrón(es) respecto al átomo neutro.`
          : `Un anión con carga ${spec.charge} ganó ${Math.abs(spec.charge)} electrón(es) extra.`,
      lawId: 'atomic_number_isotopes',
      expression: `e⁻ = ${spec.atomicNumber} − (${spec.charge}) = ${spec.electrons}`,
    },
  ];

  // Verificar electrones (trampa clásica de signo en cationes/aniones)
  if (input.electrons !== undefined && input.electrons !== spec.electrons) {
    const signTrapValue = spec.atomicNumber + spec.charge;
    if (spec.charge !== 0 && input.electrons === signTrapValue) {
      return {
        isCorrect: false,
        errorTag: 'cation_electron_sign_trap',
        verdictTitle:
          spec.charge > 0
            ? 'Trampa clásica: sumaste la carga positiva en lugar de restar electrones'
            : 'Trampa de anión: restaste la carga negativa en lugar de sumar electrones',
        summary: `Al ser ${spec.symbol} con carga ${spec.chargeText}, e⁻ = Z − (${spec.charge}) = ${spec.electrons}, no ${signTrapValue}.`,
        steps,
        appliedLawIds: ['atomic_number_isotopes'],
      };
    }
    return {
      isCorrect: false,
      errorTag: 'cation_electron_sign_trap',
      verdictTitle: 'Número de electrones (e⁻) incorrecto',
      summary: `Para Z = ${spec.atomicNumber} y carga ${spec.chargeText} se tienen ${spec.electrons} electrones.`,
      steps,
      appliedLawIds: ['atomic_number_isotopes'],
    };
  }

  if (input.neutrons !== undefined && input.neutrons !== spec.neutrons) {
    return {
      isCorrect: false,
      errorTag: 'mass_number_neutron_confusion',
      verdictTitle: 'Cálculo de neutrones (n⁰) incorrecto',
      summary: `Recuerda que n⁰ = A − Z = ${spec.massNumber} − ${spec.atomicNumber} = ${spec.neutrons} (no confundas A con los neutrones puros).`,
      steps,
      appliedLawIds: ['atomic_number_isotopes'],
    };
  }

  if (input.protons !== undefined && input.protons !== spec.protons) {
    return {
      isCorrect: false,
      errorTag: 'mass_number_neutron_confusion',
      verdictTitle: 'Protones (p⁺) incorrectos',
      summary: `El número de protones es siempre igual a Z = ${spec.protons}.`,
      steps,
      appliedLawIds: ['atomic_number_isotopes'],
    };
  }

  if (input.A !== undefined && Number(input.A) !== spec.massNumber) {
    return {
      isCorrect: false,
      errorTag: 'mass_number_neutron_confusion',
      verdictTitle: 'Número másico (A) incorrecto en la esquina superior izquierda',
      summary: `A = p⁺ + n⁰ = ${spec.protons} + ${spec.neutrons} = ${spec.massNumber}.`,
      steps,
      appliedLawIds: ['atomic_number_isotopes'],
    };
  }

  if (input.Z !== undefined && Number(input.Z) !== spec.atomicNumber) {
    return {
      isCorrect: false,
      errorTag: 'mass_number_neutron_confusion',
      verdictTitle: 'Número atómico (Z) incorrecto en la esquina inferior izquierda',
      summary: `Z debe coincidir con los protones (${spec.atomicNumber}) del elemento ${spec.symbol}.`,
      steps,
      appliedLawIds: ['atomic_number_isotopes'],
    };
  }

  if (input.q !== undefined && parseChargeString(input.q) !== spec.charge) {
    return {
      isCorrect: false,
      errorTag: 'cation_electron_sign_trap',
      verdictTitle: 'Carga neta (q) incorrecta',
      summary: `La carga neta es q = p⁺ − e⁻ = ${spec.protons} − ${spec.electrons} = ${spec.chargeText}.`,
      steps,
      appliedLawIds: ['atomic_number_isotopes'],
    };
  }

  return {
    isCorrect: true,
    verdictTitle: `¡Notación nuclear e inventario subatómico exactos para ${spec.symbol}!`,
    summary: `A = ${spec.massNumber}, Z = ${spec.atomicNumber}, carga = ${spec.chargeText} (${spec.protons} p⁺, ${spec.neutrons} n⁰, ${spec.electrons} e⁻).`,
    steps,
    appliedLawIds: ['atomic_number_isotopes'],
  };
}

/** Generador determinista de especies isotópicas e iónicas para `IsotopeOverlayCard`. */
export function generateIsotopeChallenge(seed: number): IsotopeChallenge {
  const specs: readonly IsotopeSpec[] = [
    buildIsotopeSpec(26, 56, 2),  // Fe-56 2+
    buildIsotopeSpec(17, 35, -1), // Cl-35 -
    buildIsotopeSpec(13, 27, 3),  // Al-27 3+
    buildIsotopeSpec(8, 16, -2),  // O-16 2-
    buildIsotopeSpec(6, 14, 0),   // C-14 neutro
    buildIsotopeSpec(11, 23, 1),  // Na-23 +
    buildIsotopeSpec(29, 63, 2),  // Cu-63 2+
  ];
  const idx = Math.abs(Math.trunc(seed));
  const spec = specs[idx % specs.length];
  const givenMode = idx % 2 === 0 ? 'nuclear_to_subatomic' : 'subatomic_to_nuclear';

  return {
    id: `iso-${spec.symbol}-${spec.massNumber}-${spec.charge}`,
    spec,
    givenMode,
    prompt:
      givenMode === 'nuclear_to_subatomic'
        ? `Completa las casillas nucleares (A, Z, q) y el conteo subatómico de ${spec.name} (${spec.protons} p⁺, ${spec.neutrons} n⁰, ${spec.electrons} e⁻).`
        : `A partir del símbolo nuclear A=${spec.massNumber}, Z=${spec.atomicNumber}, carga ${spec.chargeText}, escribe p⁺, n⁰ y e⁻.`,
  };
}
