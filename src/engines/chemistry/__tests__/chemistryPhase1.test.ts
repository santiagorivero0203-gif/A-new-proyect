/**
 * @file chemistryPhase1.test.ts
 * @description Suite Vitest obligatoria de Fase 0 + Fase 1 (Principios de Química I):
 * - Anomalías neutras Cr y Cu + cationes 3d (Fe2+, Fe3+, Cu+, Cu2+, Cr3+) con pérdida previa 4s.
 * - Validación de cajas orbitales (Pauli, Hund, Aufbau, trampa 4s, anomalía).
 * - Números cuánticos válidos/imposibles y conteo bajo restricción (n=4, ml=+1 -> 6 e-).
 * - Cálculos de Planck, Efecto Fotoeléctrico, Bohr, De Broglie, Heisenberg y trampas de unidades.
 * - Tendencias periódicas (inversiones Be>B, N>O; saltos IE2 Na y Ca<Sc<Cu<Br<Kr) + Magnetismo.
 * - Renderizado de <ChemFormula mode="editable-overlay" />.
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChemFormula } from '../../../components/chemistry/ChemFormula';
import {
  formatSpeciesConfig,
  getVisibleSubshellsForSpecies,
  validateOrbitalBoxes,
  validateSubshellConfig,
  type UserOrbitalSubshell,
} from '../m3-quantum/ElectronConfigEngine';
import {
  countElectronsMatchingConstraint,
  getDifferentiatingElectronTuple,
  validateQuantumTuple,
} from '../m3-quantum/QuantumNumbersEngine';
import {
  generateQuantumMathProblem,
  validateQuantumMathAnswer,
} from '../m3-quantum/RadiationBohrEngine';
import { analyzeSpeciesMagnetism, validateMagnetismChoice } from '../m4-periodic/MagnetismEngine';
import {
  buildPairwiseComparisonMatrix,
  generatePeriodicOrderingChallenge,
  validatePeriodicOrdering,
} from '../m4-periodic/PeriodicTrendsEngine';

describe('M3 · ElectronConfigEngine (Anomalías y Cationes de Transición)', () => {
  it('calcula exactamente las anomalías neutras de Cr (Z=24) y Cu (Z=29)', () => {
    const cr = formatSpeciesConfig(24, 0);
    const cu = formatSpeciesConfig(29, 0);
    expect(cr.condensedAscii).toBe('[Ar] 4s1 3d5');
    expect(cu.condensedAscii).toBe('[Ar] 4s1 3d10');
  });

  it('elimina primero electrones 4s antes de 3d en cationes de transición', () => {
    expect(formatSpeciesConfig(26, 2).condensedAscii).toBe('[Ar] 3d6'); // Fe2+
    expect(formatSpeciesConfig(26, 3).condensedAscii).toBe('[Ar] 3d5'); // Fe3+
    expect(formatSpeciesConfig(29, 1).condensedAscii).toBe('[Ar] 3d10'); // Cu+
    expect(formatSpeciesConfig(29, 2).condensedAscii).toBe('[Ar] 3d9'); // Cu2+
    expect(formatSpeciesConfig(24, 3).condensedAscii).toBe('[Ar] 3d3'); // Cr3+
  });

  it('detecta violaciones de Pauli, Hund, Aufbau, anomalía Cr y trampa 4s en cationes', () => {
    // Caso 1: Pauli en Carbono (Z=6) con dos espines paralelos ↑↑
    const pauliBoxes: UserOrbitalSubshell[] = [
      { label: '1s', boxes: ['up_down'] },
      { label: '2s', boxes: ['up_down'] },
      { label: '2p', boxes: ['up_up', 'empty', 'empty'] },
    ];
    expect(validateOrbitalBoxes(6, 0, pauliBoxes).errorTag).toBe('pauli_violation');

    // Caso 2: Hund en Nitrógeno (Z=7) apareando 2p antes de ocupar vacíos
    const hundBoxes: UserOrbitalSubshell[] = [
      { label: '1s', boxes: ['up_down'] },
      { label: '2s', boxes: ['up_down'] },
      { label: '2p', boxes: ['up_down', 'up', 'empty'] },
    ];
    expect(validateOrbitalBoxes(7, 0, hundBoxes).errorTag).toBe('hund_violation');

    // Caso 3: Aufbau ingenuo en Berilio (Z=4) saltando 2s a 2p
    const aufbauBoxes: UserOrbitalSubshell[] = [
      { label: '1s', boxes: ['up_down'] },
      { label: '2s', boxes: ['up'] },
      { label: '2p', boxes: ['up', 'empty', 'empty'] },
    ];
    expect(validateOrbitalBoxes(4, 0, aufbauBoxes).errorTag).toBe('aufbau_violation');

    // Caso 4: Trampa 4s en Fe2+ (dejar 4s2 y quitar de 3d -> 3d4)
    const fe2Visible = getVisibleSubshellsForSpecies(26, 2);
    expect(fe2Visible.some((s) => s.label === '4s' && s.expectedElectrons === 0)).toBe(true);
    const trapRes = validateSubshellConfig(26, 2, {
      '1s': 2,
      '2s': 2,
      '2p': 6,
      '3s': 2,
      '3p': 6,
      '4s': 2,
      '3d': 4,
    });
    expect(trapRes.isCorrect).toBe(false);
    expect(trapRes.errorTag).toBe('transition_cation_4s_trap');

    // Caso 5: Anomalía de Cromo omitida (4s2 3d4 en lugar de 4s1 3d5)
    const crTrap = validateSubshellConfig(24, 0, {
      '1s': 2,
      '2s': 2,
      '2p': 6,
      '3s': 2,
      '3p': 6,
      '4s': 2,
      '3d': 4,
    });
    expect(crTrap.isCorrect).toBe(false);
    expect(crTrap.errorTag).toBe('config_anomaly_missed');
  });
});

describe('M3 · QuantumNumbersEngine', () => {
  it('distingue cuartetos imposibles de válidos y calcula electrones bajo restricciones', () => {
    const impossible = validateQuantumTuple(2, 2, 0, 0.5);
    expect(impossible.isCorrect).toBe(false);
    expect(impossible.errorTag).toBe('invalid_l_for_n');

    const valid = validateQuantumTuple(3, 2, -1, -0.5);
    expect(valid.isCorrect).toBe(true);

    const counted = countElectronsMatchingConstraint({ n: 4, ml: 1 });
    expect(counted.count).toBe(6);
    expect(counted.subshells).toEqual(['4p', '4d', '4f']);

    // Electrón diferenciador de Nitrógeno (Z=7 -> 2p3 -> n=2, l=1, ml=+1, ms=+0.5)
    const diffN = getDifferentiatingElectronTuple(7);
    expect({ n: diffN.n, l: diffN.l, ml: diffN.ml, ms: diffN.ms }).toEqual({
      n: 2,
      l: 1,
      ml: 1,
      ms: 0.5,
    });
  });
});

describe('M3 · RadiationBohrEngine', () => {
  it('verifica cálculos exactos y detecta trampas de nm->m, g->kg y signo en Bohr', () => {
    const photon = generateQuantumMathProblem(0, 'photon_energy');
    expect(validateQuantumMathAnswer(photon, photon.expectedValue).isCorrect).toBe(true);
    expect(validateQuantumMathAnswer(photon, photon.expectedValue * 1e-9).errorTag).toBe(
      'nm_to_m_error'
    );

    const photo = generateQuantumMathProblem(1, 'photoelectric');
    expect(validateQuantumMathAnswer(photo, photo.expectedValue).isCorrect).toBe(true);

    const bohr = generateQuantumMathProblem(0, 'bohr_transition');
    expect(validateQuantumMathAnswer(bohr, bohr.expectedValue).isCorrect).toBe(true);
    expect(validateQuantumMathAnswer(bohr, -bohr.expectedValue).errorTag).toBe('bohr_sign_error');

    const broglie = generateQuantumMathProblem(0, 'de_broglie');
    expect(validateQuantumMathAnswer(broglie, broglie.expectedValue).isCorrect).toBe(true);
    expect(validateQuantumMathAnswer(broglie, broglie.expectedValue * 1e3).errorTag).toBe(
      'g_to_kg_error'
    );

    const heisen = generateQuantumMathProblem(0, 'heisenberg');
    expect(validateQuantumMathAnswer(heisen, heisen.expectedValue).isCorrect).toBe(true);
  });
});

describe('M4 · PeriodicTrendsEngine y MagnetismEngine', () => {
  it('evalúa inversiones IE1 (Be > B, N > O), ordenamientos IE2 y saltos de capa', () => {
    const ie1Challenge = generatePeriodicOrderingChallenge(0, 'ie1');
    expect(ie1Challenge.expectedAscending).toEqual(['B', 'Be', 'C', 'O', 'N']);
    const wrongLinear = validatePeriodicOrdering(ie1Challenge, ['Be', 'B', 'C', 'N', 'O']);
    expect(wrongLinear.isCorrect).toBe(false);
    expect(wrongLinear.errorTag).toBe('ie1_anomaly_missed');

    const ie2CaKr = generatePeriodicOrderingChallenge(0, 'ie2');
    expect(ie2CaKr.expectedAscending).toEqual(['Ca', 'Sc', 'Cu', 'Br', 'Kr']);
    expect(validatePeriodicOrdering(ie2CaKr, ['Ca', 'Sc', 'Cu', 'Br', 'Kr']).isCorrect).toBe(true);

    const ie2Na = generatePeriodicOrderingChallenge(1, 'ie2');
    expect(ie2Na.expectedAscending[ie2Na.expectedAscending.length - 1]).toBe('Na');

    const pairs = buildPairwiseComparisonMatrix([['Be', 'B'], ['N', 'O']], 'ie1');
    expect(pairs[0].winnerSymbol).toBe('Be');
    expect(pairs[1].winnerSymbol).toBe('N');
  });

  it('determina magnetismo exacto en especies de transición (Fe2+, Zn2+, Cu+, Cu2+)', () => {
    const fe2 = analyzeSpeciesMagnetism(26, 2);
    expect(fe2.unpairedElectrons).toBe(4);
    expect(fe2.classification).toBe('paramagnetic');

    const zn2 = analyzeSpeciesMagnetism(30, 2);
    expect(zn2.unpairedElectrons).toBe(0);
    expect(zn2.classification).toBe('diamagnetic');

    const cu1 = analyzeSpeciesMagnetism(29, 1);
    expect(cu1.unpairedElectrons).toBe(0);
    expect(cu1.classification).toBe('diamagnetic');

    const cu2 = analyzeSpeciesMagnetism(29, 2);
    expect(cu2.unpairedElectrons).toBe(1);
    expect(cu2.classification).toBe('paramagnetic');

    expect(validateMagnetismChoice(26, 2, 'diamagnetic').errorTag).toBe('magnetism_misclassified');
  });
});

describe('Fase 0 · <ChemFormula mode="editable-overlay" />', () => {
  it('renderiza slots editables inline sin romper el renderizado estático', () => {
    const htmlTop = renderToStaticMarkup(
      React.createElement(ChemFormula, {
        formula: 'KMnO4',
        mode: 'editable-overlay',
        interactiveOverlay: {
          mode: 'top-atoms',
          values: { 'atom-0': '+1', 'atom-1': '+7', 'atom-2': '-2' },
          onChange: () => {},
        },
      })
    );
    expect(htmlTop).toContain('<input');
    expect(htmlTop).toContain('+7');

    const htmlNuclear = renderToStaticMarkup(
      React.createElement(ChemFormula, {
        formula: 'Fe',
        mode: 'editable-overlay',
        interactiveOverlay: {
          mode: 'nuclear',
          values: { A: '56', Z: '26', q: '2+' },
          onChange: () => {},
        },
      })
    );
    expect(htmlNuclear).toContain('value="56"');
    expect(htmlNuclear).toContain('value="26"');
    expect(htmlNuclear).toContain('value="2+"');
  });
});
