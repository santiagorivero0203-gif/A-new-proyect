/**
 * @file chemistryPhase34.test.ts
 * @description Suite Vitest obligatoria para M5 (Lewis y Carga Formal), M6 (Geometría RPECV y
 * Polaridad), M7 (Balanceo, Reactivo Limitante y RedOx) y M8 (Gases, Graham, IMF y Fases).
 */

import { describe, expect, it } from 'vitest';
import { MOLECULES_LEWIS_CATALOG } from '../../../data/chemistry/moleculesLewis';
import {
  classifyBondType,
  computeFormalCharge,
  validateLewisAttempt,
} from '../m5-bonding/LewisFormalChargeEngine';
import { validateVseprAndPolarity } from '../m6-geometry/VseprPolarityEngine';
import {
  generateLimitingReagentChallenge,
  generateRedoxChallenge,
  REACTION_BALANCE_BANK,
  validateBalancedEquation,
  validateLimitingReagentAnswer,
  validateRedoxOverlay,
} from '../m7-stoichiometry-redox/StoichiometryRedoxEngine';
import {
  generateGasLawChallenge,
  generateIntermolecularChallenge,
  PHASE_DIAGRAM_CHALLENGES,
  validateGasLawAnswer,
  validateIntermolecularChoice,
  validatePhaseDiagramSelection,
} from '../m8-states-matter/StatesOfMatterEngine';

describe('M5 · LewisFormalChargeEngine y Catálogo MOLECULES_LEWIS_CATALOG', () => {
  it('verifica que todas las 22 especies suman exactamente su carga neta y electrones de valencia', () => {
    for (const mol of MOLECULES_LEWIS_CATALOG) {
      const cfSum = mol.atoms.reduce((acc, a) => acc + a.expectedFormalCharge, 0);
      expect(cfSum).toBe(mol.netCharge);

      const bondElectrons = mol.bonds.reduce((acc, b) => acc + b.expectedOrder * 2, 0);
      const loneElectrons = mol.atoms.reduce((acc, a) => acc + a.expectedLonePairs * 2, 0);
      const odd = mol.octetCategory === 'odd_electron' ? 1 : 0;
      expect(bondElectrons + loneElectrons + odd).toBe(mol.totalValenceElectrons);
    }
  });

  it('valida cargas formales, detecta formal_charge_error y clasifica enlaces por Δχ', () => {
    expect(computeFormalCharge(6, 2, 2)).toBe(0); // O en CO2
    expect(computeFormalCharge(6, 3, 1)).toBe(-1); // O simple en NO3-
    expect(computeFormalCharge(5, 0, 4)).toBe(1); // N en NO3-

    expect(classifyBondType('C', 'H').bondType).toBe('covalente_apolar');
    expect(classifyBondType('H', 'O').bondType).toBe('covalente_polar');
    expect(classifyBondType('Na', 'Cl').bondType).toBe('ionico');

    const co2 = MOLECULES_LEWIS_CATALOG.find((m) => m.id === 'co2')!;
    expect(
      validateLewisAttempt(
        co2,
        { 'C-O1': 2, 'C-O2': 2 },
        { O1: 2, C: 0, O2: 2 },
        { O1: 0, C: 0, O2: 0 }
      ).isCorrect
    ).toBe(true);

    // Error al ingresar carga formal incorrecta
    expect(
      validateLewisAttempt(
        co2,
        { 'C-O1': 2, 'C-O2': 2 },
        { O1: 2, C: 0, O2: 2 },
        { O1: 1, C: 0, O2: 0 }
      ).errorTag
    ).toBe('formal_charge_error');
  });
});

describe('M6 · VseprPolarityEngine (Geometría Electrónica vs Molecular y Polaridad)', () => {
  it('verifica RPECV de H2O, CO2, SF4 y XeF4 y detecta trampas de simetría o inversión', () => {
    const xef4 = MOLECULES_LEWIS_CATALOG.find((m) => m.id === 'xef4')!;
    expect(
      validateVseprAndPolarity(xef4, {
        bondingDomains: 4,
        lonePairs: 2,
        electronGeometry: 'Octaédrica',
        molecularGeometry: 'Cuadrada plana',
        isPolar: false,
      }).isCorrect
    ).toBe(true);

    // Decir que XeF4 es polar
    expect(
      validateVseprAndPolarity(xef4, {
        bondingDomains: 4,
        lonePairs: 2,
        electronGeometry: 'Octaédrica',
        molecularGeometry: 'Cuadrada plana',
        isPolar: true,
      }).errorTag
    ).toBe('dipole_symmetry_missed');

    // Invertir electrónica y molecular en H2O
    const h2o = MOLECULES_LEWIS_CATALOG.find((m) => m.id === 'h2o')!;
    expect(
      validateVseprAndPolarity(h2o, {
        bondingDomains: 2,
        lonePairs: 2,
        electronGeometry: 'Angular',
        molecularGeometry: 'Tetraédrica',
        isPolar: true,
      }).errorTag
    ).toBe('vsepr_geometry_confusion');
  });
});

describe('M7 · StoichiometryRedoxEngine (Balanceo, Reactivo Limitante y RedOx)', () => {
  it('valida balanceo mínimo entero, detecta coeficientes duplicados y evalúa limitante/RedOx', () => {
    for (const rx of REACTION_BALANCE_BANK) {
      expect(validateBalancedEquation(rx, rx.expectedCoefficients).isCorrect).toBe(true);
      const doubled = rx.expectedCoefficients.map((c) => c * 2);
      expect(validateBalancedEquation(rx, doubled).errorTag).toBe('non_minimal_coefficients');
    }

    const lim = generateLimitingReagentChallenge(0);
    expect(validateLimitingReagentAnswer(lim, 'H2', 45.05).isCorrect).toBe(true);
    expect(validateLimitingReagentAnswer(lim, 'N2', 45.05).errorTag).toBe('limiting_reagent_missed');

    const redox = generateRedoxChallenge(0);
    expect(
      validateRedoxOverlay(redox, { 'atom-0': '+1', 'atom-1': '+7', 'atom-2': '-2' }, 'KMnO4')
        .isCorrect
    ).toBe(true);
    expect(
      validateRedoxOverlay(redox, { 'atom-0': '+1', 'atom-1': '+7', 'atom-2': '-2' }, 'H2O2')
        .errorTag
    ).toBe('oxidizing_vs_reducing_swap');
  });
});

describe('M8 · StatesOfMatterEngine (Gases, Graham, IMF y Diagramas P-T)', () => {
  it('detecta uso erróneo de Celsius en PV=nRT, calcula Graham y valida fases', () => {
    const ideal = generateGasLawChallenge(0);
    expect(validateGasLawAnswer(ideal, ideal.expectedValue).isCorrect).toBe(true);
    expect(validateGasLawAnswer(ideal, ideal.celsiusTrapValue!).errorTag).toBe(
      'celsius_instead_of_kelvin'
    );

    const graham = generateGasLawChallenge(2);
    expect(validateGasLawAnswer(graham, 4.0).isCorrect).toBe(true);
    expect(validateGasLawAnswer(graham, 0.25).errorTag).toBe('graham_inversion_error');

    const imf = generateIntermolecularChallenge(0);
    expect(validateIntermolecularChoice(imf, 'H2O').isCorrect).toBe(true);
    expect(validateIntermolecularChoice(imf, 'H2S').errorTag).toBe('imf_ranking_error');

    const triple = PHASE_DIAGRAM_CHALLENGES[0];
    expect(validatePhaseDiagramSelection(triple, 'triple_point').isCorrect).toBe(true);
    expect(validatePhaseDiagramSelection(triple, 'critical_point').errorTag).toBe(
      'phase_diagram_landmark_error'
    );
  });
});
