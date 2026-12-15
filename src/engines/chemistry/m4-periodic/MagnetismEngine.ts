/**
 * @file MagnetismEngine.ts
 * @description Motor determinista de propiedades magnéticas (paramagnetismo vs diamagnetismo)
 * para átomos neutros e iones de transición, derivado directamente del conteo de electrones
 * desapareados en cajas orbitales.
 */

import { ELEMENTS_LIST } from '../../../lib/chemistry/NameSynthesizer';
import type { CausalStep, ChemValidationResult } from '../core/types';
import {
  formatSpeciesConfig,
  getExpectedOrbitalBoxes,
} from '../m3-quantum/ElectronConfigEngine';

export interface MagnetismAnalysis {
  atomicNumber: number;
  charge: number;
  speciesLabel: string;
  condensedConfig: string;
  unpairedElectrons: number;
  classification: 'paramagnetic' | 'diamagnetic';
  steps: CausalStep[];
}

/**
 * Analiza si una especie atómica o iónica es paramagnética o diamagnética contando sus
 * electrones desapareados en sus orbitales reales (respetando la pérdida previa de 4s).
 */
export function analyzeSpeciesMagnetism(atomicNumber: number, charge = 0): MagnetismAnalysis {
  const boxesBySubshell = getExpectedOrbitalBoxes(atomicNumber, charge);
  const formatted = formatSpeciesConfig(atomicNumber, charge);
  let unpairedElectrons = 0;

  for (const sub of boxesBySubshell) {
    for (const box of sub.boxes) {
      if (box === 'up' || box === 'down') {
        unpairedElectrons += 1;
      }
    }
  }

  const classification: 'paramagnetic' | 'diamagnetic' =
    unpairedElectrons > 0 ? 'paramagnetic' : 'diamagnetic';

  const isTransitionCation = charge > 0 && atomicNumber >= 21 && atomicNumber <= 30;
  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Escribir la configuración real de ${formatted.symbolLabel}`,
      because: isTransitionCation
        ? 'Como es un catión de transición 3d, pierde primero los electrones 4s antes de tocar el subnivel 3d.'
        : 'Aplicamos la configuración electrónica fundamental y la Regla de Hund en el último subnivel.',
      lawId: isTransitionCation ? 'transition_cation_4s_loss' : 'hund_rule',
      expression: formatted.condensed,
    },
    {
      stepNumber: 2,
      action: `Contar electrones desapareados (${unpairedElectrons} e⁻ sin pareja)`,
      because:
        unpairedElectrons > 0
          ? `Al existir ${unpairedElectrons} electrón(es) desapareado(s), hay momento magnético neto → especie paramagnética (atraída por imanes).`
          : 'Todos los electrones están apareados (↑↓) cancelando sus espines → especie diamagnética (débilmente repelida).',
      lawId: 'magnetism_unpaired_electrons',
      expression: `${unpairedElectrons} desapareado(s) → ${classification === 'paramagnetic' ? 'Paramagnética' : 'Diamagnética'}`,
    },
  ];

  return {
    atomicNumber,
    charge,
    speciesLabel: formatted.symbolLabel,
    condensedConfig: formatted.condensed,
    unpairedElectrons,
    classification,
    steps,
  };
}

/**
 * Valida la clasificación magnética elegida por el estudiante y señala si confundió la pérdida de 4s.
 */
export function validateMagnetismChoice(
  atomicNumber: number,
  charge: number,
  chosen: 'paramagnetic' | 'diamagnetic'
): ChemValidationResult {
  const analysis = analyzeSpeciesMagnetism(atomicNumber, charge);
  const isCorrect = chosen === analysis.classification;
  const el = ELEMENTS_LIST.find((e) => e.atomicNumber === atomicNumber);
  const label = analysis.classification === 'paramagnetic' ? 'Paramagnética' : 'Diamagnética';

  if (isCorrect) {
    return {
      isCorrect: true,
      verdictTitle: `¡Clasificación magnética correcta (${label})!`,
      summary: `${analysis.speciesLabel} (${analysis.condensedConfig}) tiene ${analysis.unpairedElectrons} electrón(es) desapareado(s).`,
      steps: analysis.steps,
      appliedLawIds: ['magnetism_unpaired_electrons'],
    };
  }

  const appliedLaws =
    charge > 0 && atomicNumber >= 21 && atomicNumber <= 30
      ? ['magnetism_unpaired_electrons', 'transition_cation_4s_loss']
      : ['magnetism_unpaired_electrons'];

  return {
    isCorrect: false,
    errorTag: 'magnetism_misclassified',
    verdictTitle: `${el?.symbol ?? analysis.speciesLabel} en esta especie es ${label}`,
    summary: `Con ${analysis.condensedConfig} quedan ${analysis.unpairedElectrons} electrón(es) desapareado(s), por lo que es ${label.toLowerCase()}.`,
    steps: analysis.steps,
    appliedLawIds: appliedLaws,
  };
}
