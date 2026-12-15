/**
 * @file chemistryPhase2.test.ts
 * @description Suite Vitest obligatoria de Fase 2 (Principios de Química I · M1 y M2A):
 * - Cifras significativas (0.004050, 1200, 1200., 6.022e23) y detección de trampas de ceros.
 * - Redondeo suma/resta vs multiplicación/división y detección `add_vs_mul_rounding_confusion`.
 * - Análisis dimensional (g/cm³ -> kg/m³), detección `inverted_conversion_factor`, temperatura y densidad.
 * - Isótopos e iones (Fe-56 2+, Cl-35 -) y detección `cation_electron_sign_trap`.
 * - Leyes ponderales de Lavoisier, Proust y Dalton (CO/CO2, H2O/H2O2).
 * - Deducción de fórmula empírica y molecular (Glucosa CH2O -> C6H12O6; P2O5 -> P4O10).
 */

import { describe, expect, it } from 'vitest';
import {
  computeDensity,
  convertTemperature,
  generateDimensionalChallenge,
  validateDimensionalChain,
} from '../m1-measurements/DimensionalEngine';
import {
  analyzeSigFigs,
  evaluateRoundingOperation,
  validateRoundingAnswer,
  validateSigFigSelection,
} from '../m1-measurements/SigFigEngine';
import {
  buildIsotopeSpec,
  validateIsotopeOverlay,
} from '../m2a-atoms-ponderal/IsotopeEngine';
import {
  deduceEmpiricalAndMolecularFormula,
  generateMoleFormulaChallenge,
  validateMoleFormulaAnswer,
} from '../m2a-atoms-ponderal/MoleFormulaEngine';
import {
  verifyDalton,
  verifyLavoisier,
  verifyProust,
} from '../m2a-atoms-ponderal/PonderalLawsEngine';

describe('M1 · SigFigEngine (Cifras Significativas y Redondeo)', () => {
  it('clasifica ceros iniciales, cautivos, finales con/sin decimal y notación científica', () => {
    expect(analyzeSigFigs('0.004050').count).toBe(4);
    expect(analyzeSigFigs('1200').count).toBe(2);
    expect(analyzeSigFigs('1200.').count).toBe(4);
    expect(analyzeSigFigs('6.022e23').count).toBe(4);

    // Selección exacta vs trampa de ceros iniciales
    const a = analyzeSigFigs('0.004050');
    expect(validateSigFigSelection('0.004050', a.significantIndices).isCorrect).toBe(true);
    expect(validateSigFigSelection('0.004050', [0, 2, 3, 4, 5, 6, 7]).errorTag).toBe(
      'leading_zero_trap'
    );
  });

  it('aplica reglas distintas en suma/resta (decimales) vs producto/cociente (CS)', () => {
    const addRes = evaluateRoundingOperation({
      id: 'add-test',
      kind: 'add_sub',
      a: '12.11',
      b: '18.0',
      operator: '+',
    });
    expect(addRes.roundedResult).toBe('30.1');

    const mulRes = evaluateRoundingOperation({
      id: 'mul-test',
      kind: 'mul_div',
      a: '4.56',
      b: '1.4',
      operator: '×',
    });
    expect(mulRes.roundedResult).toBe('6.4');

    // Confusión de regla en 12.11 × 1.5 (= 18.165 -> 2 CS es 18, 1 dec sería 18.2)
    const mulConfusion = {
      id: 'mul-trap',
      kind: 'mul_div' as const,
      a: '12.11',
      b: '1.5',
      operator: '×' as const,
    };
    expect(validateRoundingAnswer(mulConfusion, '18').isCorrect).toBe(true);
    expect(validateRoundingAnswer(mulConfusion, '18.2').errorTag).toBe(
      'add_vs_mul_rounding_confusion'
    );
  });
});

describe('M1 · DimensionalEngine (Análisis Dimensional, Densidad y Temperatura)', () => {
  it('valida cancelación en cadena g/cm3 -> kg/m3 y detecta factor invertido', () => {
    const challenge = generateDimensionalChallenge(0);
    expect(validateDimensionalChain(challenge, ['f_kg_g', 'f_cm3_m3']).isCorrect).toBe(true);
    expect(validateDimensionalChain(challenge, ['f_g_kg_trap', 'f_cm3_m3']).errorTag).toBe(
      'inverted_conversion_factor'
    );
    expect(convertTemperature(25, 'C', 'K')).toBe(298.15);
    expect(computeDensity({ massG: 27, volumeMl: 10 }).densityGMl).toBe(2.7);
  });
});

describe('M2A · IsotopeEngine (Isótopos, Iones y Notación Nuclear)', () => {
  it('verifica conteo nuclear e identifica la trampa de suma de electrones en cationes', () => {
    const fe2 = buildIsotopeSpec(26, 56, 2);
    expect({ p: fe2.protons, n: fe2.neutrons, e: fe2.electrons }).toEqual({
      p: 26,
      n: 30,
      e: 24,
    });
    expect(
      validateIsotopeOverlay(fe2, { A: '56', Z: '26', q: '2+', protons: 26, neutrons: 30, electrons: 24 })
        .isCorrect
    ).toBe(true);

    // Usuario suma 26 + 2 = 28 en lugar de restar
    expect(validateIsotopeOverlay(fe2, { electrons: 28 }).errorTag).toBe(
      'cation_electron_sign_trap'
    );

    const cl1 = buildIsotopeSpec(17, 35, -1);
    expect({ p: cl1.protons, n: cl1.neutrons, e: cl1.electrons }).toEqual({
      p: 17,
      n: 18,
      e: 18,
    });
  });
});

describe('M2A · PonderalLawsEngine y MoleFormulaEngine', () => {
  it('verifica conservación de Lavoisier, proporciones definidas de Proust y múltiples de Dalton', () => {
    expect(verifyLavoisier([50], [28, 22]).isConserved).toBe(true);
    expect(verifyProust({ massA: 1, massB: 8 }, { massA: 3.5, massB: 28 }).sameCompound).toBe(true);
    expect(verifyProust({ massA: 1, massB: 8 }, { massA: 1, massB: 16 }).sameCompound).toBe(false);

    const dalton = verifyDalton({ massA: 12, massB: 16 }, { massA: 12, massB: 32 });
    expect(dalton.smallIntegerPair).toEqual([2, 1]);
  });

  it('deduce fórmulas empíricas y moleculares exactas desde composición porcentual', () => {
    const glucose = deduceEmpiricalAndMolecularFormula(
      [
        { symbol: 'C', percent: 40.0 },
        { symbol: 'H', percent: 6.7 },
        { symbol: 'O', percent: 53.3 },
      ],
      180.16
    );
    expect(glucose.empiricalFormula).toBe('CH2O');
    expect(glucose.molecularFormula).toBe('C6H12O6');

    const p4o10 = deduceEmpiricalAndMolecularFormula(
      [
        { symbol: 'P', percent: 43.64 },
        { symbol: 'O', percent: 56.36 },
      ],
      283.88
    );
    expect(p4o10.empiricalFormula).toBe('P2O5');
    expect(p4o10.molecularFormula).toBe('P4O10');

    const challenge = generateMoleFormulaChallenge(0);
    expect(validateMoleFormulaAnswer(challenge, 'CH2O', 'C6H12O6').isCorrect).toBe(true);
  });
});
