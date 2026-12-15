/**
 * @file VseprPolarityEngine.ts
 * @description Motor determinista de Geometría Molecular RPECV (VSEPR) y Polaridad Molecular (M6).
 * Distingue geometría electrónica vs. geometría molecular para m+n = 2..6 dominios y evalúa
 * la cancelación vectorial de dipolos por simetría geométrica.
 */

import type { LewisMoleculeSpec } from '../../../data/chemistry/moleculesLewis';
import type { CausalStep, ChemValidationResult } from '../core/types';

export interface VseprGeometryLookup {
  vseprNotation: string;
  electronGeometry: string;
  molecularGeometry: string;
  idealAngle: string;
}

const VSEPR_TABLE: Readonly<Record<string, VseprGeometryLookup>> = {
  '1,0': { vseprNotation: 'AX', electronGeometry: 'Lineal', molecularGeometry: 'Lineal', idealAngle: '180°' },
  '1,1': { vseprNotation: 'AXE', electronGeometry: 'Lineal', molecularGeometry: 'Lineal', idealAngle: '180°' },
  '2,0': { vseprNotation: 'AX2', electronGeometry: 'Lineal', molecularGeometry: 'Lineal', idealAngle: '180°' },
  '3,0': { vseprNotation: 'AX3', electronGeometry: 'Trigonal plana', molecularGeometry: 'Trigonal plana', idealAngle: '120°' },
  '2,1': { vseprNotation: 'AX2E', electronGeometry: 'Trigonal plana', molecularGeometry: 'Angular', idealAngle: '< 120°' },
  '4,0': { vseprNotation: 'AX4', electronGeometry: 'Tetraédrica', molecularGeometry: 'Tetraédrica', idealAngle: '109.5°' },
  '3,1': { vseprNotation: 'AX3E', electronGeometry: 'Tetraédrica', molecularGeometry: 'Piramidal trigonal', idealAngle: '< 109.5° (~107°)' },
  '2,2': { vseprNotation: 'AX2E2', electronGeometry: 'Tetraédrica', molecularGeometry: 'Angular', idealAngle: '< 109.5° (~104.5°)' },
  '5,0': { vseprNotation: 'AX5', electronGeometry: 'Bipiramidal trigonal', molecularGeometry: 'Bipiramidal trigonal', idealAngle: '90° / 120°' },
  '4,1': { vseprNotation: 'AX4E', electronGeometry: 'Bipiramidal trigonal', molecularGeometry: 'Balancín (tetraedro distorsionado)', idealAngle: '< 90° / < 120°' },
  '3,2': { vseprNotation: 'AX3E2', electronGeometry: 'Bipiramidal trigonal', molecularGeometry: 'Forma de T', idealAngle: '< 90°' },
  '2,3': { vseprNotation: 'AX2E3', electronGeometry: 'Bipiramidal trigonal', molecularGeometry: 'Lineal', idealAngle: '180°' },
  '6,0': { vseprNotation: 'AX6', electronGeometry: 'Octaédrica', molecularGeometry: 'Octaédrica', idealAngle: '90°' },
  '5,1': { vseprNotation: 'AX5E', electronGeometry: 'Octaédrica', molecularGeometry: 'Piramidal cuadrada', idealAngle: '< 90°' },
  '4,2': { vseprNotation: 'AX4E2', electronGeometry: 'Octaédrica', molecularGeometry: 'Cuadrada plana', idealAngle: '90°' },
};

export const ELECTRON_GEOMETRY_OPTIONS: readonly string[] = [
  'Lineal',
  'Trigonal plana',
  'Tetraédrica',
  'Bipiramidal trigonal',
  'Octaédrica',
];

export const MOLECULAR_GEOMETRY_OPTIONS: readonly string[] = [
  'Lineal',
  'Angular',
  'Trigonal plana',
  'Piramidal trigonal',
  'Tetraédrica',
  'Bipiramidal trigonal',
  'Balancín (tetraedro distorsionado)',
  'Forma de T',
  'Octaédrica',
  'Piramidal cuadrada',
  'Cuadrada plana',
];

/**
 * Obtiene la notación AXmEn, geometría electrónica, molecular y ángulo ideal desde dominios.
 */
export function deriveVseprFromDomains(
  bondingDomains: number,
  lonePairs: number
): VseprGeometryLookup {
  return (
    VSEPR_TABLE[`${bondingDomains},${lonePairs}`] ?? {
      vseprNotation: `AX${bondingDomains}E${lonePairs}`,
      electronGeometry: 'No estándar',
      molecularGeometry: 'No estándar',
      idealAngle: '—',
    }
  );
}

/**
 * Valida la deducción RPECV completa (dominios, geometría electrónica vs molecular y polaridad).
 */
export function validateVseprAndPolarity(
  molecule: LewisMoleculeSpec,
  input: {
    bondingDomains: number;
    lonePairs: number;
    electronGeometry: string;
    molecularGeometry: string;
    isPolar: boolean;
  }
): ChemValidationResult {
  const totalDomains = molecule.bondingDomains + molecule.lonePairsCentral;
  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Contar dominios electrónicos alrededor del átomo central en ${molecule.formula}`,
      because:
        'Cada enlace (simple, doble o triple) cuenta como 1 dominio enlazante y cada par solitario central como 1 dominio no enlazante.',
      lawId: 'vsepr_repulsion_order',
      expression: `${molecule.bondingDomains} enlazante(s) + ${molecule.lonePairsCentral} par(es) libre(s) = ${totalDomains} dominios (${molecule.vseprNotation})`,
    },
    {
      stepNumber: 2,
      action: 'Separar Geometría Electrónica (todos los dominios) vs. Molecular (solo átomos)',
      because:
        'La repulsión LP–LP > LP–BP > BP–BP determina la orientación espacial base; la geometría molecular describe únicamente las posiciones atómicas observables.',
      lawId: 'vsepr_repulsion_order',
      expression: `Electrónica: ${molecule.electronGeometry} · Molecular: ${molecule.molecularGeometry} (${molecule.bondAngleText})`,
    },
    {
      stepNumber: 3,
      action: 'Evaluar cancelación vectorial de dipolos por simetría',
      because: molecule.polarityReason,
      lawId: 'dipole_symmetry_cancellation',
      expression: `Polaridad neta: ${molecule.isPolar ? 'Polar (μ ≠ 0)' : 'Apolar (μ = 0)'}`,
    },
  ];

  if (
    input.bondingDomains !== molecule.bondingDomains ||
    input.lonePairs !== molecule.lonePairsCentral
  ) {
    return {
      isCorrect: false,
      errorTag: 'vsepr_domain_count_error',
      verdictTitle: 'Conteo incorrecto de dominios electrónicos centrales',
      summary: `${molecule.formula} posee ${molecule.bondingDomains} dominio(s) enlazante(s) (los enlaces múltiples cuentan como 1 dominio) y ${molecule.lonePairsCentral} par(es) libre(s) sobre el átomo central.`,
      steps,
      appliedLawIds: ['vsepr_repulsion_order'],
    };
  }

  if (
    input.electronGeometry !== molecule.electronGeometry ||
    input.molecularGeometry !== molecule.molecularGeometry
  ) {
    const swapped =
      input.electronGeometry === molecule.molecularGeometry &&
      input.molecularGeometry === molecule.electronGeometry;
    return {
      isCorrect: false,
      errorTag: 'vsepr_geometry_confusion',
      verdictTitle: swapped
        ? 'Invertiste la geometría electrónica con la geometría molecular'
        : 'Geometría RPECV incorrecta',
      summary: `Con notación ${molecule.vseprNotation}, la geometría electrónica es ${molecule.electronGeometry} y la geometría molecular es ${molecule.molecularGeometry}.`,
      steps,
      appliedLawIds: ['vsepr_repulsion_order'],
    };
  }

  if (input.isPolar !== molecule.isPolar) {
    return {
      isCorrect: false,
      errorTag: 'dipole_symmetry_missed',
      verdictTitle: molecule.isPolar
        ? 'Esta molécula SÍ es polar (μ ≠ 0)'
        : '¡Trampa de simetría! Los dipolos individuales se cancelan (Apolar)',
      summary: molecule.polarityReason,
      steps,
      appliedLawIds: ['dipole_symmetry_cancellation'],
    };
  }

  return {
    isCorrect: true,
    verdictTitle: `¡Análisis RPECV y Polaridad perfecto para ${molecule.formula}!`,
    summary: `${molecule.vseprNotation}: ${molecule.electronGeometry} → ${molecule.molecularGeometry} (${molecule.bondAngleText}), ${molecule.isPolar ? 'Polar' : 'Apolar'}.`,
    steps,
    appliedLawIds: ['vsepr_repulsion_order', 'dipole_symmetry_cancellation'],
  };
}
