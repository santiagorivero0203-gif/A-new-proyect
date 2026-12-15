/**
 * @file archetypes.test.ts
 * @description Suite automatizada de integridad física, determinismo, validador numérico
 * y cumplimiento estricto de Cero Cálculo para `physics-trainer` (Fase 3 + Fase 5).
 * Ejecuta 50 semillas × todas las variantes × 24 arquetipos (3,600+ problemas verificados).
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ProblemWorkspace } from '../components/ProblemWorkspace.tsx';
import { KINEMATICS_FORMULAS, KINEMATICS_FORMULAS_MAP } from '../data/formulasKinematics.ts';
import { VECTORS_FORMULAS, VECTORS_FORMULAS_MAP } from '../data/formulasVectors.ts';
import { ALL_ARCHETYPES, ARCHETYPES_BY_ID } from '../engine/archetypes/index.ts';
import {
  parseDecimalInput,
  validateUnknown,
} from '../engine/answerValidator.ts';
import {
  buildShuffledArchetypeDeck,
  generateProblem,
  generateProblemById,
  getCatalogCapacitySummary,
} from '../engine/problemGenerator.ts';
import {
  BASE_INTERACTIVE_FLASHCARDS,
  generateProceduralEquationSelectorCard,
  generateProceduralQuadrantCard,
} from '../data/interactiveFlashcards.ts';
import type { ProblemUnknown, Vector2DValue } from '../types.ts';

/** Patrones estrictamente prohibidos por la regla de Cero Cálculo Diferencial e Integral. */
const FORBIDDEN_CALCULUS_REGEX =
  /\\lim\b|\\int\b|dx\s*\/\s*dt|dv\s*\/\s*dt|d\^2\s*x\s*\/\s*dt\^2|\\frac\{\s*d(?:\^2)?[a-zA-Z]?\s*\}\{\s*dt(?:\^2)?\s*\}/i;

const SEEDS_TO_TEST = Array.from({ length: 50 }, (_, idx) => 10_000 + idx * 7_919);

function assertNoCalculus(text: string, contextLabel: string): void {
  expect(
    FORBIDDEN_CALCULUS_REGEX.test(text),
    `Se detectó cálculo diferencial/integral prohibido en ${contextLabel}: ${text}`
  ).toBe(false);
}

describe('physics-trainer — Diccionarios de Fórmulas y Regla Cero Cálculo', () => {
  it('registra exactamente 23 fórmulas de Cinemática y 9 de Vectores sin cálculo diferencial ni integral', () => {
    expect(KINEMATICS_FORMULAS).toHaveLength(23);
    expect(VECTORS_FORMULAS).toHaveLength(9);

    for (const f of [...KINEMATICS_FORMULAS, ...VECTORS_FORMULAS]) {
      assertNoCalculus(f.latex, `${f.id}.latex`);
      assertNoCalculus(f.whenToUse, `${f.id}.whenToUse`);
      assertNoCalculus(f.pitfallWarning, `${f.id}.pitfallWarning`);
    }
  });

  it('garantiza los 24 arquetipos exactos con >= 3 variantes cada uno y capacidad > 1,500 problemas', () => {
    expect(ALL_ARCHETYPES).toHaveLength(24);
    for (const arch of ALL_ARCHETYPES) {
      expect(arch.variantsCount).toBeGreaterThanOrEqual(3);
      if (arch.section === 'vectors') {
        expect(arch.usesVectors).toBe(true);
      }
      if (arch.id.startsWith('K2D')) {
        expect(arch.usesVectors).toBe(true);
      }
      if (arch.id.startsWith('K1D') || arch.id.startsWith('FF')) {
        expect(arch.usesVectors).toBe(false);
      }
    }

    const cap = getCatalogCapacitySummary();
    expect(cap.totalArchetypes).toBe(24);
    expect(cap.vectorsArchetypes).toBe(5);
    expect(cap.kinematicsArchetypes).toBe(19);
    expect(cap.estimatedUniqueProblems).toBeGreaterThanOrEqual(1500);
  });
});

describe('physics-trainer — Barrido Exhaustivo de 50 Semillas × 24 Arquetipos (3,600+ casos)', () => {
  it('genera 3,600+ problemas sin NaN, sin Infinity, sin tiempos negativos, con formulaIds válidos y 0 cálculo', () => {
    let totalGenerated = 0;

    for (const arch of ALL_ARCHETYPES) {
      for (let v = 0; v < arch.variantsCount; v++) {
        for (const seed of SEEDS_TO_TEST) {
          const problem = arch.generate(seed, v);
          totalGenerated++;

          expect(problem.archetypeId).toBe(arch.id);
          expect(problem.variantIndex).toBe(v);
          expect(problem.seed).toBe(seed);
          expect(problem.givenData.length).toBeGreaterThan(0);
          expect(problem.unknowns.length).toBeGreaterThan(0);
          expect(problem.hints.solucionPasoAPaso.length).toBeGreaterThan(0);

          // Validar usos vectoriales y diccionarios
          if (arch.id.startsWith('K2D') || arch.id.startsWith('V')) {
            expect(problem.usesVectors).toBe(true);
          }

          for (const kid of problem.formulaIds.kinematics) {
            expect(KINEMATICS_FORMULAS_MAP.has(kid), `Fórmula kinematics desconocida: ${kid}`).toBe(true);
          }
          for (const vid of problem.formulaIds.vectors) {
            expect(VECTORS_FORMULAS_MAP.has(vid), `Fórmula vectors desconocida: ${vid}`).toBe(true);
          }

          // Validar regla Cero Cálculo en texto y pistas
          assertNoCalculus(problem.statement, problem.id);
          assertNoCalculus(problem.hints.planteamiento, `${problem.id}.planteamiento`);
          assertNoCalculus(problem.hints.estrategia, `${problem.id}.estrategia`);
          problem.hints.solucionPasoAPaso.forEach((step, idx) =>
            assertNoCalculus(step, `${problem.id}.step[${idx}]`)
          );

          // Validar valores numéricos finitos y tiempos no negativos
          for (const unk of problem.unknowns) {
            if (unk.inputType === 'vector-2d') {
              const vec = unk.expectedValue as Vector2DValue;
              expect(Number.isFinite(vec.x), `${problem.id}.${unk.id}.x no finito`).toBe(true);
              expect(Number.isFinite(vec.y), `${problem.id}.${unk.id}.y no finito`).toBe(true);
            } else {
              const num = unk.expectedValue as number;
              expect(Number.isFinite(num), `${problem.id}.${unk.id} no finito`).toBe(true);
              if (unk.unit === 's' || unk.unit === 'min' || unk.unit === 'h') {
                expect(num, `${problem.id}.${unk.id} tiempo negativo`).toBeGreaterThan(0);
              }
              if (unk.inputType === 'angle-deg') {
                expect(num).toBeGreaterThanOrEqual(0);
                expect(num).toBeLessThan(360);
              }
            }
          }
        }
      }
    }

    expect(totalGenerated).toBeGreaterThanOrEqual(3600);
  });

  it('reconstruye exactamente cualquier problema desde su ID compartible (determinismo total)', () => {
    const samples = [
      generateProblem({ archetypeId: 'V2', variantIndex: 1, seed: 44123 }),
      generateProblem({ archetypeId: 'K1D5', variantIndex: 2, seed: 88211 }),
      generateProblem({ archetypeId: 'FF6', variantIndex: 0, seed: 99301 }),
      generateProblem({ archetypeId: 'K2D5', variantIndex: 1, seed: 55109 }),
    ];

    for (const orig of samples) {
      const rebuilt = generateProblemById(orig.id);
      expect(rebuilt).not.toBeNull();
      expect(rebuilt?.statement).toBe(orig.statement);
      expect(rebuilt?.unknowns).toEqual(orig.unknowns);
    }

    expect(ARCHETYPES_BY_ID.has('K2D7')).toBe(true);
    expect(generateProblemById('INVALID-ID')).toBeNull();
  });
});

describe('physics-trainer — Validador Numérico, Angular y Vectorial', () => {
  it('acepta coma y punto decimal y respeta tolerancia del 2%', () => {
    expect(parseDecimalInput('14,7')).toBe(14.7);
    expect(parseDecimalInput('  -73.25 ')).toBe(-73.25);
    expect(parseDecimalInput('abc')).toBeNull();

    const scalarUnknown: ProblemUnknown = {
      id: 'dist',
      label: 'Distancia',
      symbol: 'd',
      inputType: 'scalar',
      expectedValue: 100,
      unit: 'm',
      tolerancePercent: 2.0,
    };
    expect(validateUnknown(scalarUnknown, { kind: 'scalar', raw: '101,8' }).isCorrect).toBe(true);
    expect(validateUnknown(scalarUnknown, { kind: 'scalar', raw: '105' }).isCorrect).toBe(false);
  });

  it('normaliza ángulos equivalentes (-73.2° ≡ 286.8°) y detecta error clásico de 180° en arctan', () => {
    const angleUnknown: ProblemUnknown = {
      id: 'ang',
      label: 'Ángulo',
      symbol: '\\theta',
      inputType: 'angle-deg',
      expectedValue: 286.8,
      unit: '°',
      tolerancePercent: 2.0,
      absoluteTolerance: 1.5,
    };

    const equiv = validateUnknown(angleUnknown, { kind: 'angle-deg', raw: '-73,2' });
    expect(equiv.isCorrect).toBe(true);

    // 286.8 - 180 = 106.8° -> debe disparar alerta explícita de cuadrante opuesto
    const opp = validateUnknown(angleUnknown, { kind: 'angle-deg', raw: '106.8' });
    expect(opp.isCorrect).toBe(false);
    expect(opp.is180QuadrantError).toBe(true);
    expect(opp.feedback).toContain('cuadrante opuesto');
    expect(opp.feedback).toContain('180');
  });

  it('diagnostica errores independientes por componente î / ĵ en vector-2d', () => {
    const vecUnknown: ProblemUnknown = {
      id: 'vel',
      label: 'Velocidad',
      symbol: '\\vec{v}',
      inputType: 'vector-2d',
      expectedValue: { x: -12.5, y: 8.4 },
      unit: 'm/s',
      tolerancePercent: 2.0,
    };

    const badX = validateUnknown(vecUnknown, { kind: 'vector-2d', rawX: '12.5', rawY: '8,4' });
    expect(badX.isCorrect).toBe(false);
    expect(badX.xCorrect).toBe(false);
    expect(badX.yCorrect).toBe(true);

    const exact = validateUnknown(vecUnknown, { kind: 'vector-2d', rawX: '-12,45', rawY: '8.42' });
    expect(exact.isCorrect).toBe(true);
  });
});

describe('physics-trainer — Fichas Interactivas Pro (5 Mecánicas y Generadores Procedurales)', () => {
  it('contiene >= 40 fichas base repartidas en las 5 mecánicas sin cálculo diferencial/integral', () => {
    expect(BASE_INTERACTIVE_FLASHCARDS.length).toBeGreaterThanOrEqual(40);

    const mechanicsSeen = new Set(BASE_INTERACTIVE_FLASHCARDS.map((c) => c.mechanic));
    expect(mechanicsSeen).toEqual(
      new Set([
        'equation-selector',
        'pitfall-radar',
        'quadrant-compass',
        'statement-translator',
        'graph-visual',
      ])
    );

    for (const card of BASE_INTERACTIVE_FLASHCARDS) {
      assertNoCalculus(card.prompt, card.id);
      assertNoCalculus(card.explanation, `${card.id}.explanation`);
    }
  });

  it('los generadores procedurales de Brújula de Cuadrantes y Selector producen fichas válidas y finitas', () => {
    for (let i = 0; i < 40; i++) {
      const seed = 5000 + i * 313;
      const quadCard = generateProceduralQuadrantCard(seed);
      expect(Number.isFinite(quadCard.payload.calculatorAtanDeg)).toBe(true);
      expect(quadCard.payload.standardAngleDeg).toBeGreaterThanOrEqual(0);
      expect(quadCard.payload.standardAngleDeg).toBeLessThan(360);
      expect([0, 180, 360]).toContain(quadCard.payload.correctAdjustment);

      const eqCard = generateProceduralEquationSelectorCard(seed);
      expect(eqCard.payload.options).toHaveLength(4);
      expect(
        eqCard.payload.options.some((o) => o.id === eqCard.payload.correctOptionId)
      ).toBe(true);
    }
  });
});

describe('physics-trainer — Desacoplamiento DOM en Modo Dual (Guiado / Solo Datos / Examen Limpio)', () => {
  it('en Modo Examen Limpio el DOM no renderiza Datos Extraídos, Fórmulas ni Pistas; en Solo Datos oculta Fórmulas y Pistas; en Guiado activa Puente Vectores', () => {
    const problem = generateProblem({ archetypeId: 'K2D5', variantIndex: 1, seed: 482910 });
    expect(problem.usesVectors).toBe(true);

    const commonProps = {
      problem,
      displayScope: 'all-topic' as const,
      isCleanAttemptEligible: true,
      hintsRevealed: 0,
      onChangeMode: () => {},
      onChangeDisplayScope: () => {},
      onRevealHint: () => {},
      onUsedVectorBridge: () => {},
      onSubmitAttempt: () => {},
      onNextProblem: () => {},
      onLoadProblemById: () => true,
    };

    const htmlExam = renderToStaticMarkup(
      React.createElement(ProblemWorkspace, { ...commonProps, assistMode: 'exam' })
    );
    expect(htmlExam).toContain(problem.id);
    expect(htmlExam).not.toContain('Datos Extraídos');
    expect(htmlExam).not.toContain('Pistas Progresivas');
    expect(htmlExam).not.toContain('Panel lateral de fórmulas');

    const htmlDataOnly = renderToStaticMarkup(
      React.createElement(ProblemWorkspace, { ...commonProps, assistMode: 'data-only' })
    );
    expect(htmlDataOnly).toContain('Datos Extraídos');
    expect(htmlDataOnly).not.toContain('Pistas Progresivas');
    expect(htmlDataOnly).not.toContain('Panel lateral de fórmulas');

    const htmlGuided = renderToStaticMarkup(
      React.createElement(ProblemWorkspace, { ...commonProps, assistMode: 'guided' })
    );
    expect(htmlGuided).toContain('Datos Extraídos');
    expect(htmlGuided).toContain('Pistas Progresivas');
    expect(htmlGuided).toContain('Panel lateral de fórmulas');
    expect(htmlGuided).toContain('Puente Vectores');
  });
});

describe('physics-trainer — Barajado Desordenado Antirracha de Cinemática', () => {
  it('baraja los 19 arquetipos de Cinemática sin repetirse, intercalando dominios y respetando exclusiones iniciales', () => {
    const deckA = buildShuffledArchetypeDeck({ section: 'kinematics', seed: 101 });
    const deckB = buildShuffledArchetypeDeck({ section: 'kinematics', seed: 999 });

    expect(deckA).toHaveLength(19);
    expect(new Set(deckA).size).toBe(19);
    expect(deckA).not.toEqual(deckB);

    // Verificar que al menos el 75% de transiciones consecutivas cambian de dominio (intercalado real)
    let domainSwitches = 0;
    for (let i = 1; i < deckA.length; i++) {
      const prevDom = ARCHETYPES_BY_ID.get(deckA[i - 1])!.domain;
      const curDom = ARCHETYPES_BY_ID.get(deckA[i])!.domain;
      if (prevDom !== curDom) domainSwitches++;
    }
    expect(domainSwitches).toBeGreaterThanOrEqual(14);

    // Respetar avoidFirstArchetypeId y avoidFirstDomain al rebarajar
    const firstId = deckA[0];
    const firstDom = ARCHETYPES_BY_ID.get(firstId)!.domain;
    const deckNext = buildShuffledArchetypeDeck({
      section: 'kinematics',
      seed: 202,
      avoidFirstArchetypeId: firstId,
      avoidFirstDomain: firstDom,
    });
    expect(deckNext[0]).not.toBe(firstId);
    expect(ARCHETYPES_BY_ID.get(deckNext[0])!.domain).not.toBe(firstDom);
  });
});
