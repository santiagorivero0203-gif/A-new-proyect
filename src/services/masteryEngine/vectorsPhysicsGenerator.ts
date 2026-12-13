/**
 * ==============================================================================
 * MOTOR VECTORIAL Y DE INVARIANZA BAJO ROTACIÓN DE EJES (FÍSICA GENERAL I)
 * ==============================================================================
 * Basado íntegramente en Guía 1: Vectores (Prof. Gabriele Alfaro-Monger &
 * Niellssen Ramirez · Semestre 02-2026, UCV Ciencias):
 * - Problema 1: Resta gráfica de vectores por regla punta-cola (A, B, C).
 * - Problema 2: Invarianza bajo rotación de ejes (ej. 32°), vectores unitarios
 *   en ejes estándar (x, y) y rotados (x', y'), módulo invariante y versores.
 * ==============================================================================
 */

import type {
  CartesianSceneSpec,
  MasteryExerciseVariant,
} from '../../types/masteryEngine.types.ts';
import { buildFourOptions, hashSeed } from './seededRandom.ts';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Construye una escena cartesiana con flechas vectoriales y ejes rotados opcionales.
 */
export function buildVectorScene(params: {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  rotatedDeg?: number;
  showSum?: boolean;
  range?: number;
}): CartesianSceneSpec {
  const { ax, ay, bx, by, rotatedDeg, showSum = true, range = 12 } = params;
  const vectors = [
    { id: 'vec-a', x1: 0, y1: 0, x2: ax, y2: ay, color: '#0F52BA', label: 'A' },
    { id: 'vec-b', x1: 0, y1: 0, x2: bx, y2: by, color: '#ef4444', label: 'B' },
  ];

  if (showSum) {
    vectors.push({
      id: 'vec-sum',
      x1: 0,
      y1: 0,
      x2: ax + bx,
      y2: ay + by,
      color: '#10b981',
      label: 'A + B',
    });
  }

  return {
    xRange: [-range, range],
    yRange: [-range, range],
    gridStep: Math.max(2, Math.round(range / 4)),
    curves: [],
    asymptotes: [],
    markers: [{ id: 'origin', x: 0, y: 0, filled: true, label: 'O', color: '#0f172a' }],
    vectors,
    rotatedAxesAngleDeg: rotatedDeg,
  };
}

/**
 * Genera el banco completo de ejercicios vectoriales (~130+ variantes).
 */
export function generateVectorsPhysicsVariants(sourcePackId: string): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  // ---------------------------------------------------------------------------
  // 1. Problema 1 Guía 1 + Variantes de Triángulo Vectorial / Resta Gráfica
  // ---------------------------------------------------------------------------
  const triangleCases: Array<{
    id: string;
    ax: number;
    ay: number;
    bx: number;
    by: number;
    cx1: number;
    cy1: number;
    cx2: number;
    cy2: number;
    relation: string;
    diffExpr: string;
    distractors: string[];
    explanation: string;
  }> = [
    {
      id: 'vec-p1-guia1',
      ax: 8,
      ay: 2,
      bx: 3,
      by: 7,
      cx1: 3,
      cy1: 7,
      cx2: 8,
      cy2: 2,
      relation: 'B + C = A  ⇒  C = A - B',
      diffExpr: 'C = A - B (va desde la punta de B hasta la punta de A)',
      distractors: [
        'A + C = B  ⇒  C = B - A',
        'A + B = C  ⇒  C = A + B',
        'A + B + C = 0  ⇒  C = -(A + B)',
      ],
      explanation: 'En la Figura 1 de la Guía 1, B parte del origen y C parte de la punta de B terminando en la punta de A: por regla punta-cola B + C = A, de modo que C = A - B.',
    },
    {
      id: 'vec-p1-rev',
      ax: 7,
      ay: 3,
      bx: 2,
      by: 8,
      cx1: 7,
      cy1: 3,
      cx2: 2,
      cy2: 8,
      relation: 'A + C = B  ⇒  C = B - A',
      diffExpr: 'C = B - A (va desde la punta de A hasta la punta de B)',
      distractors: [
        'B + C = A  ⇒  C = A - B',
        'A + B = C  ⇒  C = A + B',
        'B - C = A  ⇒  C = A + B',
      ],
      explanation: 'Como C inicia en la punta de A y termina en la punta de B, se cumple A + C = B, es decir C = B - A.',
    },
    {
      id: 'vec-p1-sum',
      ax: 5,
      ay: 1,
      bx: 5,
      by: 1,
      cx1: 0,
      cy1: 0,
      cx2: 8,
      cy2: 6,
      relation: 'A + B = C',
      diffExpr: 'C = A + B (diagonal del origen hasta la punta final)',
      distractors: [
        'C = A - B',
        'C = B - A',
        'A + B + C = 0',
      ],
      explanation: 'Cuando B se coloca a continuación de A (punta de A con cola de B) y C une el origen con la punta final, C = A + B.',
    },
  ];

  // Replicamos variantes con distintos ángulos y escalas para el triángulo de vectores
  const scaleFactors = [1, 1.5, 2, 0.75, 1.25];
  triangleCases.forEach((tc) => {
    scaleFactors.forEach((sf, sIdx) => {
      const id = `${tc.id}-s${sIdx}`;
      const seed = hashSeed(id);
      const ax = round2(tc.ax * sf);
      const ay = round2(tc.ay * sf);
      const bx = tc.id === 'vec-p1-sum' ? round2(3 * sf) : round2(tc.bx * sf);
      const by = tc.id === 'vec-p1-sum' ? round2(5 * sf) : round2(tc.by * sf);
      const cx1 = tc.id === 'vec-p1-sum' ? ax : round2(tc.cx1 * sf);
      const cy1 = tc.id === 'vec-p1-sum' ? ay : round2(tc.cy1 * sf);
      const cx2 = tc.id === 'vec-p1-sum' ? ax + bx : round2(tc.cx2 * sf);
      const cy2 = tc.id === 'vec-p1-sum' ? ay + by : round2(tc.cy2 * sf);

      const scene: CartesianSceneSpec = {
        xRange: [-2, Math.ceil(11 * sf)],
        yRange: [-2, Math.ceil(11 * sf)],
        gridStep: 2,
        curves: [],
        asymptotes: [],
        markers: [{ id: 'orig', x: 0, y: 0, filled: true, label: 'O', color: '#0f172a' }],
        vectors: [
          { id: 'vA', x1: 0, y1: 0, x2: ax, y2: ay, color: '#0F52BA', label: 'A' },
          {
            id: 'vB',
            x1: tc.id === 'vec-p1-sum' ? ax : 0,
            y1: tc.id === 'vec-p1-sum' ? ay : 0,
            x2: tc.id === 'vec-p1-sum' ? ax + bx : bx,
            y2: tc.id === 'vec-p1-sum' ? ay + by : by,
            color: '#ef4444',
            label: 'B',
          },
          { id: 'vC', x1: cx1, y1: cy1, x2: cx2, y2: cy2, color: '#10b981', label: 'C' },
        ],
      };

      const { options, correctOptionId } = buildFourOptions(
        { text: tc.relation },
        tc.distractors.map((d) => ({ text: d })),
        seed
      );

      variants.push({
        id,
        seed,
        domain: 'VECTORS_PHYSICS',
        subject: 'Física',
        subtopic: 'Resta Gráfica de Vectores (Guía 1)',
        microSkillId: `vec:${tc.id}`,
        difficulty: 'Básico',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText:
          'Observa la disposición punta-cola de $\\vec{A}$ (azul), $\\vec{B}$ (rojo) y $\\vec{C}$ (verde). ¿Qué relación algebraica los vincula?',
        featuredLatex: '\\vec{A},\\; \\vec{B},\\; \\vec{C}',
        cartesianScene: scene,
        options,
        correctOptionId,
        acceptedDirectAnswers: [tc.relation],
        explanationText: tc.explanation,
        stepByStepLatex: [`\\text{Regla punta-cola} \\implies ${tc.relation}`],
        sourcePackId,
      });
    });
  });

  // ---------------------------------------------------------------------------
  // 2. Problema 2 Guía 1 (|A|=10 m, |B|=5 m, θ=32°) + Variantes Paramétricas
  // ---------------------------------------------------------------------------
  const magAList = [6, 8, 10, 12];
  const magBList = [4, 5, 6, 8];
  const angleList = [30, 32, 37, 45, 53, 60];

  magAList.forEach((magA) => {
    magBList.forEach((magB) => {
      angleList.forEach((thetaDeg) => {
        const rad = (thetaDeg * Math.PI) / 180;
        const cosT = Math.cos(rad);
        const sinT = Math.sin(rad);

        // Ejes estándar: A = -magA j, B = (magB cosθ) i + (magB sinθ) j
        const bx = round2(magB * cosT);
        const by = round2(magB * sinT);
        const sumX = round2(bx);
        const sumY = round2(-magA + by);
        const modSum = round2(Math.hypot(sumX, sumY));

        // Ejes rotados θ grados: x' apunta a lo largo de B!
        // B' = (magB, 0) en (x', y')
        // A' = (-magA sinθ) i' + (-magA cosθ) j'
        const axPrime = round2(-magA * sinT);
        const ayPrime = round2(-magA * cosT);
        const sumXPrime = round2(magB + axPrime);
        const sumYPrime = round2(ayPrime);

        const isOfficialExact = magA === 10 && magB === 5 && thetaDeg === 32;
        const scene = buildVectorScene({
          ax: 0,
          ay: -magA,
          bx,
          by,
          rotatedDeg: thetaDeg,
          showSum: true,
          range: Math.max(10, magA + 2),
        });

        // Variante A: Suma en representación estándar (x, y)
        {
          const id = `vec-rot-std-${magA}-${magB}-${thetaDeg}`;
          const seed = hashSeed(id);
          const ansText = `(${sumX} î + ${sumY >= 0 ? sumY : `(${sumY})`} ĵ) m  |  |A+B| = ${modSum} m`;
          const ansLatex = `\\vec{A}+\\vec{B} = (${sumX}\\,\\hat{\\imath} ${sumY >= 0 ? `+ ${sumY}` : `- ${Math.abs(sumY)}`}\\,\\hat{\\jmath})\\,\\mathrm{m},\\; |\\vec{A}+\\vec{B}| = ${modSum}\\,\\mathrm{m}`;

          const d1 = `\\vec{A}+\\vec{B} = (${round2(magB * sinT)}\\,\\hat{\\imath} - ${round2(magA - magB * cosT)}\\,\\hat{\\jmath})\\,\\mathrm{m}`;
          const d2 = `\\vec{A}+\\vec{B} = (${sumX}\\,\\hat{\\imath} + ${round2(magA + by)}\\,\\hat{\\jmath})\\,\\mathrm{m}`;
          const d3 = `\\vec{A}+\\vec{B} = (${round2(magB)}\\,\\hat{\\imath} - ${magA}\\,\\hat{\\jmath})\\,\\mathrm{m}`;

          const { options, correctOptionId } = buildFourOptions(
            { text: ansText, latex: ansLatex },
            [
              { text: '', latex: d1 },
              { text: '', latex: d2 },
              { text: '', latex: d3 },
            ],
            seed
          );

          variants.push({
            id,
            seed,
            domain: 'VECTORS_PHYSICS',
            subject: 'Física',
            subtopic: isOfficialExact
              ? 'Problema 2 Oficial Guía 1 (Ejes Estándar)'
              : 'Suma Vectorial en Vectores Unitarios',
            microSkillId: 'vec:standard:sum_unit_vectors',
            difficulty: 'Intermedio',
            interactionKind: 'MULTIPLE_CHOICE',
            promptText: `Dados $|\\vec{A}| = ${magA}\\,\\mathrm{m}$ hacia $-y$ y $|\\vec{B}| = ${magB}\\,\\mathrm{m}$ formando $\\theta = ${thetaDeg}^\\circ$ sobre $+x$, calcula $\\vec{A} + \\vec{B}$ y su módulo en el plano estándar $(x, y)$:`,
            featuredLatex: `|\\vec{A}| = ${magA}\\,\\mathrm{m},\\quad |\\vec{B}| = ${magB}\\,\\mathrm{m},\\quad \\theta = ${thetaDeg}^\\circ`,
            cartesianScene: scene,
            options,
            correctOptionId,
            acceptedDirectAnswers: [String(modSum)],
            explanationText: `En ejes estándar: A = -${magA}ĵ m y B = (${magB} cos ${thetaDeg}° î + ${magB} sin ${thetaDeg}° ĵ) m = (${bx} î + ${by} ĵ) m. Sumando por componentes: (${sumX} î ${sumY >= 0 ? '+' : '-'} ${Math.abs(sumY)} ĵ) m y módulo ${modSum} m.`,
            stepByStepLatex: [
              `\\vec{A} = -${magA}\\,\\hat{\\jmath}\\,\\mathrm{m},\\quad \\vec{B} = ${bx}\\,\\hat{\\imath} + ${by}\\,\\hat{\\jmath}\\,\\mathrm{m}`,
              ansLatex,
            ],
            sourcePackId,
          });
        }

        // Variante B: Ejes rotados θ° (subconjunto curado para ~24 variantes exactas)
        if (magA === 10 || (magA === 8 && magB === 6)) {
          const id = `vec-rot-prime-${magA}-${magB}-${thetaDeg}`;
          const seed = hashSeed(id);
          const ansLatex = `\\vec{A}' = (${axPrime}\\,\\hat{\\imath}' - ${Math.abs(ayPrime)}\\,\\hat{\\jmath}')\\,\\mathrm{m},\\quad \\vec{A}+\\vec{B} = (${sumXPrime}\\,\\hat{\\imath}' - ${Math.abs(sumYPrime)}\\,\\hat{\\jmath}')\\,\\mathrm{m}`;

          const d1 = `\\vec{A}' = (${ayPrime}\\,\\hat{\\imath}' + ${axPrime}\\,\\hat{\\jmath}')\\,\\mathrm{m}`;
          const d2 = `\\vec{A}' = (0\\,\\hat{\\imath}' - ${magA}\\,\\hat{\\jmath}')\\,\\mathrm{m}`;
          const d3 = `\\vec{A}' = (${Math.abs(axPrime)}\\,\\hat{\\imath}' + ${Math.abs(ayPrime)}\\,\\hat{\\jmath}')\\,\\mathrm{m}`;

          const { options, correctOptionId } = buildFourOptions(
            { text: '', latex: ansLatex },
            [
              { text: '', latex: d1 },
              { text: '', latex: d2 },
              { text: '', latex: d3 },
            ],
            seed
          );

          variants.push({
            id,
            seed,
            domain: 'VECTORS_PHYSICS',
            subject: 'Física',
            subtopic: isOfficialExact
              ? 'Invarianza Rotación 32° (Guía 1 Oficial)'
              : 'Componentes en Ejes Rotados (x\', y\')',
            microSkillId: 'vec:rotated:invariance',
            difficulty: 'Avanzado',
            interactionKind: 'MULTIPLE_CHOICE',
            promptText: `Al rotar el sistema de referencia $\\theta = ${thetaDeg}^\\circ$ antihorario de modo que $+x'$ coincide con $\\vec{B}$, ¿cuáles son las componentes de $\\vec{A}$ y de $\\vec{A}+\\vec{B}$ en la base $(\\hat{\\imath}', \\hat{\\jmath}')$?`,
            featuredLatex: `\\theta_{\\text{rot}} = ${thetaDeg}^\\circ,\\quad |\\vec{A}+\\vec{B}| = ${modSum}\\,\\mathrm{m\\;(invariante)}`,
            cartesianScene: scene,
            options,
            correctOptionId,
            acceptedDirectAnswers: [String(modSum)],
            explanationText: `En la base rotada $${thetaDeg}^\\circ$, $\\vec{B}$ apunta completamente sobre $+x'$ ($${magB}\\,\\hat{\\imath}'$), mientras $\\vec{A}$ forma $${thetaDeg}^\\circ$ con $-y'$ ($A_x' = -${magA}\\sin ${thetaDeg}^\\circ = ${axPrime}$, $A_y' = -${magA}\\cos ${thetaDeg}^\\circ = ${ayPrime}$). Aunque las componentes cambian, el módulo $\\sqrt{(${sumXPrime})^2 + (${sumYPrime})^2} = ${modSum}\\,\\mathrm{m}$ permanece invariante.`,
            stepByStepLatex: [
              `\\vec{B}' = ${magB}\\,\\hat{\\imath}'\\,\\mathrm{m}`,
              ansLatex,
              `|\\vec{A}+\\vec{B}|_{\\text{rot}} = \\sqrt{(${sumXPrime})^2 + (${sumYPrime})^2} = ${modSum}\\,\\mathrm{m}`,
            ],
            sourcePackId,
          });
        }

        // Variante C: Vector unitario en la dirección de A + B (para un subconjunto de casos)
        if (magB === 5 && (thetaDeg === 32 || thetaDeg === 45 || thetaDeg === 60)) {
          const id = `vec-unit-${magA}-${magB}-${thetaDeg}`;
          const seed = hashSeed(id);
          const ux = round2(sumX / modSum);
          const uy = round2(sumY / modSum);
          const ansLatex = `\\hat{u}_{A+B} = ${ux}\\,\\hat{\\imath} ${uy >= 0 ? `+ ${uy}` : `- ${Math.abs(uy)}`}\\,\\hat{\\jmath}`;

          const { options, correctOptionId } = buildFourOptions(
            { text: '', latex: ansLatex },
            [
              { text: '', latex: `\\hat{u}_{A+B} = ${sumX}\\,\\hat{\\imath} ${sumY >= 0 ? `+ ${sumY}` : `- ${Math.abs(sumY)}`}\\,\\hat{\\jmath}` },
              { text: '', latex: `\\hat{u}_{A+B} = ${round2(-ux)}\\,\\hat{\\imath} + ${Math.abs(uy)}\\,\\hat{\\jmath}` },
              { text: '', latex: `\\hat{u}_{A+B} = ${round2(ux * 2)}\\,\\hat{\\imath} ${uy >= 0 ? `+ ${round2(uy * 2)}` : `- ${Math.abs(round2(uy * 2))}`}\\,\\hat{\\jmath}` },
            ],
            seed
          );

          variants.push({
            id,
            seed,
            domain: 'VECTORS_PHYSICS',
            subject: 'Física',
            subtopic: 'Vectores Unitarios (Guía 1, d)',
            microSkillId: 'vec:unit_vector',
            difficulty: 'Intermedio',
            interactionKind: 'MULTIPLE_CHOICE',
            promptText: `Halla el **vector unitario** $\\hat{u}_{A+B}$ en la dirección y sentido de $\\vec{A} + \\vec{B}$ (donde $\\vec{A}+\\vec{B} = (${sumX}\\,\\hat{\\imath} ${sumY >= 0 ? `+ ${sumY}` : `- ${Math.abs(sumY)}`}\\,\\hat{\\jmath})\\,\\mathrm{m}$):`,
            featuredLatex: `\\hat{u}_{A+B} = \\frac{\\vec{A} + \\vec{B}}{|\\vec{A} + \\vec{B}|}`,
            cartesianScene: scene,
            options,
            correctOptionId,
            acceptedDirectAnswers: [`(${ux}, ${uy})`],
            explanationText: `Dividiendo cada componente entre el módulo |A + B| = ${modSum} m se obtiene un vector adimensional de norma 1: ${ux} î ${uy >= 0 ? '+' : '-'} ${Math.abs(uy)} ĵ.`,
            stepByStepLatex: [
              `|\\vec{A} + \\vec{B}| = ${modSum}\\,\\mathrm{m}`,
              ansLatex,
            ],
            sourcePackId,
          });
        }
      });
    });
  });

  return variants;
}
