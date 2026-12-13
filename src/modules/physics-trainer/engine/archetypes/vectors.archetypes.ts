/**
 * @file vectors.archetypes.ts
 * @description Arquetipos V1–V5 para entrenamiento en Vectores (Tipler & Mosca, Cap. 1).
 * Todos tienen `section: 'vectors'` y `usesVectors: true`, con al menos 3 variantes
 * deterministas cada uno y sin cálculo diferencial ni integral.
 */

import { FT_TO_M, KMH_TO_MS } from '../../constants.ts';
import {
  atan2Deg360,
  calculatorAtanDeg,
  degToRad,
  fmt,
  getCartesianQuadrant,
  roundTo,
} from '../mathUtils.ts';
import { SeededRandom } from '../prng.ts';
import type { ArchetypeDefinition, GeneratedProblem } from '../../types.ts';

interface AxisRefSpec {
  label: string;
  baseAngleDeg: number;
  clockwiseFromBase: boolean;
  cardinalText: (deg: number) => string;
}

const NON_STANDARD_AXES: AxisRefSpec[] = [
  {
    label: 'eje +y (Norte) hacia el Oeste (cuadrante II)',
    baseAngleDeg: 90,
    clockwiseFromBase: false,
    cardinalText: (d) => `${d}^\\circ\\text{ al Oeste del Norte}`,
  },
  {
    label: 'eje -x (Oeste) hacia el Sur (cuadrante III)',
    baseAngleDeg: 180,
    clockwiseFromBase: false,
    cardinalText: (d) => `${d}^\\circ\\text{ al Sur del Oeste}`,
  },
  {
    label: 'eje -y (Sur) hacia el Este (cuadrante IV)',
    baseAngleDeg: 270,
    clockwiseFromBase: false,
    cardinalText: (d) => `${d}^\\circ\\text{ al Este del Sur}`,
  },
  {
    label: 'eje +y (Norte) hacia el Este (cuadrante I)',
    baseAngleDeg: 90,
    clockwiseFromBase: true,
    cardinalText: (d) => `${d}^\\circ\\text{ al Este del Norte}`,
  },
];

function polarFromAxisRef(spec: AxisRefSpec, offsetDeg: number): number {
  return spec.clockwiseFromBase
    ? spec.baseAngleDeg - offsetDeg
    : spec.baseAngleDeg + offsetDeg;
}

/**
 * Arquetipo V1 — Descomposición con Ejes No Estándar y Reconstrucción en Cuadrantes II–IV.
 */
export const V1Archetype: ArchetypeDefinition = {
  id: 'V1',
  code: 'V1',
  title: 'Descomposición con ejes no estándar y cuadrantes',
  section: 'vectors',
  domain: 'vectors-basics',
  difficulty: 1,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 101).int(0, 2);
    const rng = new SeededRandom(seed, 101 + variantIndex);

    if (variantIndex === 0) {
      const mag = rng.step(18, 95, 1);
      const offsetDeg = rng.step(15, 72, 1);
      const axisSpec = rng.pick(NON_STANDARD_AXES);
      const stdAngle = polarFromAxisRef(axisSpec, offsetDeg);
      const rad = degToRad(stdAngle);
      const ax = roundTo(mag * Math.cos(rad), 2);
      const ay = roundTo(mag * Math.sin(rad), 2);

      return {
        id: `V1-v0-s${seed}`,
        archetypeId: 'V1',
        variantIndex: 0,
        seed,
        section: 'vectors',
        domain: 'vectors-basics',
        difficulty: 1,
        title: 'Descomposición con eje no estándar',
        statement: `Un vector desplazamiento $\\vec{A}$ tiene magnitud $A = ${mag}\\text{ m}$ y apunta $${axisSpec.cardinalText(offsetDeg)}$ (considerando $+x$ al Este y $+y$ al Norte). Calcula sus componentes cartesianas $(A_x, A_y)$ en metros.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'A', value: `${mag} m` },
          { symbol: '\\alpha', value: `${offsetDeg}° (${axisSpec.label})` },
        ],
        unknowns: [
          {
            id: 'vec_A',
            label: 'Componentes cartesianas del vector A',
            symbol: '\\vec{A}',
            inputType: 'vector-2d',
            expectedValue: { x: ax, y: ay },
            unit: 'm',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.2,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-comp', 'vec-unit-notation'] },
        hints: {
          planteamiento: `Convierte primero el rumbo no estándar (${offsetDeg}° desde ${axisSpec.label}) al ángulo polar estándar $\\theta$ medido en sentido antihorario desde $+x$ (Este).`,
          estrategia: `Con $\\theta = ${stdAngle}^\\circ$, aplica directamente $A_x = A\\cos\\theta$ y $A_y = A\\sin\\theta$.`,
          solucionPasoAPaso: [
            `Ángulo estándar antihorario desde $+x$: $\\theta = ${stdAngle}^\\circ$.`,
            `$A_x = ${mag}\\cos(${stdAngle}^\\circ) = ${fmt(ax, 2)}\\text{ m}$.`,
            `$A_y = ${mag}\\sin(${stdAngle}^\\circ) = ${fmt(ay, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Comprobación pitagórica: $\\sqrt{(${fmt(ax, 2)})^2 + (${fmt(ay, 2)})^2} \\approx ${mag}\\text{ m}$.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Cuadrantes II, III o IV para forzar corrección de arctan
      const quad = rng.pick([2, 3, 4] as const);
      const axMag = rng.step(6, 42, 0.5);
      const ayMag = rng.step(6, 42, 0.5);
      const ax = quad === 2 || quad === 3 ? -axMag : axMag;
      const ay = quad === 3 || quad === 4 ? -ayMag : ayMag;
      const mag = roundTo(Math.hypot(ax, ay), 2);
      const thetaStd = roundTo(atan2Deg360(ay, ax), 2);
      const rawAtan = roundTo(calculatorAtanDeg(ay, ax), 2);
      const quadrantMsg =
        ax < 0
          ? 'Como $A_x < 0$ (cuadrante ' + (quad === 2 ? 'II' : 'III') + '), se suma $+180^\\circ$.'
          : 'Como $A_x > 0$ y $A_y < 0$ (cuadrante IV), se suma $+360^\\circ$ para llevarlo a $[0^\\circ, 360^\\circ)$.';

      return {
        id: `V1-v1-s${seed}`,
        archetypeId: 'V1',
        variantIndex: 1,
        seed,
        section: 'vectors',
        domain: 'vectors-basics',
        difficulty: 2,
        title: 'Reconstrucción polar desde componentes',
        statement: `Un vector velocidad $\\vec{v}$ tiene componentes cartesianas $v_x = ${fmt(ax, 1)}\\text{ m/s}$ y $v_y = ${fmt(ay, 1)}\\text{ m/s}$. Determina su módulo $v$ y su ángulo polar estándar $\\theta \\in [0^\\circ, 360^\\circ)$ medido antihorario desde el eje $+x$.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_x', value: `${fmt(ax, 1)} m/s` },
          { symbol: 'v_y', value: `${fmt(ay, 1)} m/s` },
        ],
        unknowns: [
          {
            id: 'mag_v',
            label: 'Módulo de la velocidad',
            symbol: 'v',
            inputType: 'scalar',
            expectedValue: mag,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'theta_v',
            label: 'Ángulo polar estándar [0°, 360°)',
            symbol: '\\theta',
            inputType: 'angle-deg',
            expectedValue: thetaStd,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 1.0,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-mag-2d', 'vec-angle'] },
        hints: {
          planteamiento: `Ubica el punto $(${fmt(ax, 1)}, ${fmt(ay, 1)})$ en el cuadrante ${getCartesianQuadrant(ax, ay)} antes de usar la calculadora.`,
          estrategia: 'Halla el módulo por Pitágoras y corrige el resultado crudo de $\\arctan(v_y/v_x)$ según el cuadrante real.',
          solucionPasoAPaso: [
            `$v = \\sqrt{(${fmt(ax, 1)})^2 + (${fmt(ay, 1)})^2} = ${fmt(mag, 2)}\\text{ m/s}$.`,
            `Valor crudo de calculadora: $\\arctan(${fmt(ay, 1)}/${fmt(ax, 1)}) = ${fmt(rawAtan, 2)}^\\circ$.`,
            `${quadrantMsg} Por tanto, $\\theta = ${fmt(thetaStd, 2)}^\\circ$.`,
          ],
          comprobacion: `Verifica: $v\\cos(${fmt(thetaStd, 1)}^\\circ) \\approx ${fmt(ax, 1)}$ y $v\\sin(${fmt(thetaStd, 1)}^\\circ) \\approx ${fmt(ay, 1)}$.`,
        },
      };
    }

    // Variante 2: Con conversión de unidades km/h -> m/s y eje ±y
    const speedKmh = rng.step(36, 144, 9);
    const speedMs = roundTo(speedKmh * KMH_TO_MS, 3);
    const angleFromAxis = rng.step(20, 65, 5);
    const fromMinusY = rng.chance(0.5);
    const stdAngle = fromMinusY ? 270 - angleFromAxis : 90 + angleFromAxis;
    const vx = roundTo(speedMs * Math.cos(degToRad(stdAngle)), 2);
    const vy = roundTo(speedMs * Math.sin(degToRad(stdAngle)), 2);

    return {
      id: `V1-v2-s${seed}`,
      archetypeId: 'V1',
      variantIndex: 2,
      seed,
      section: 'vectors',
      domain: 'vectors-basics',
      difficulty: 2,
      title: 'Componentes vectoriales con conversión km/h a m/s',
      statement: `Un dron vuela con una rapidez de $${speedKmh}\\text{ km/h}$ formando un ángulo de $${angleFromAxis}^\\circ$ ${
        fromMinusY ? 'al Oeste del Sur (medido desde $-y$ hacia $-x$)' : 'al Oeste del Norte (medido desde $+y$ hacia $-x$)'
      }. Calcula sus componentes $(v_x, v_y)$ en $\\text{m/s}$.`,
      usesVectors: true,
      requiresUnitConversion: true,
      givenData: [
        {
          symbol: 'v',
          value: `${fmt(speedMs, 2)} m/s`,
          conversionNote: `${speedKmh} km/h ÷ 3.6 = ${fmt(speedMs, 2)} m/s`,
        },
        {
          symbol: '\\theta_{\\text{eje}}',
          value: `${angleFromAxis}° desde ${fromMinusY ? '-y' : '+y'}`,
        },
      ],
      unknowns: [
        {
          id: 'vec_v_si',
          label: 'Vector velocidad en SI',
          symbol: '\\vec{v}',
          inputType: 'vector-2d',
          expectedValue: { x: vx, y: vy },
          unit: 'm/s',
          tolerancePercent: 2.0,
          absoluteTolerance: 0.2,
        },
      ],
      formulaIds: { kinematics: [], vectors: ['conv-units', 'vec-comp'] },
      hints: {
        planteamiento: `Convierte $${speedKmh}\\text{ km/h}$ a $\\text{m/s}$ dividiendo entre $3.6$ y pasa el ángulo al sistema polar desde $+x$.`,
        estrategia: `En $+x$ estándar, $\\theta = ${stdAngle}^\\circ$. Usa $v_x = v\\cos\\theta$ y $v_y = v\\sin\\theta$.`,
        solucionPasoAPaso: [
          `$v = \\frac{${speedKmh}}{3.6} = ${fmt(speedMs, 2)}\\text{ m/s}$.`,
          `Ángulo polar estándar: $\\theta = ${stdAngle}^\\circ$.`,
          `$v_x = ${fmt(speedMs, 2)}\\cos(${stdAngle}^\\circ) = ${fmt(vx, 2)}\\text{ m/s}$, $\\; v_y = ${fmt(vy, 2)}\\text{ m/s}$.`,
        ],
        comprobacion: `Ambos signos coinciden con el cuadrante ${fromMinusY ? 'III (x < 0, y < 0)' : 'II (x < 0, y > 0)'}.`,
      },
    };
  },
};

/**
 * Arquetipo V2 — Suma de 2 o 3 Desplazamientos (Mapa del Tesoro).
 */
export const V2Archetype: ArchetypeDefinition = {
  id: 'V2',
  code: 'V2',
  title: 'Suma de desplazamientos y vector de retorno',
  section: 'vectors',
  domain: 'vectors-operations',
  difficulty: 2,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 202).int(0, 2);
    const rng = new SeededRandom(seed, 202 + variantIndex);

    if (variantIndex === 0) {
      const d1 = rng.step(30, 90, 5);
      const a1 = rng.step(15, 75, 5);
      const d2 = rng.step(40, 110, 5);
      const a2 = rng.step(110, 240, 5);

      const rx = roundTo(d1 * Math.cos(degToRad(a1)) + d2 * Math.cos(degToRad(a2)), 2);
      const ry = roundTo(d1 * Math.sin(degToRad(a1)) + d2 * Math.sin(degToRad(a2)), 2);
      const rMag = roundTo(Math.hypot(rx, ry), 2);
      const rAng = roundTo(atan2Deg360(ry, rx), 2);

      return {
        id: `V2-v0-s${seed}`,
        archetypeId: 'V2',
        variantIndex: 0,
        seed,
        section: 'vectors',
        domain: 'vectors-operations',
        difficulty: 2,
        title: 'Suma de dos desplazamientos sucesivos',
        statement: `Un topógrafo camina primero $d_1 = ${d1}\\text{ m}$ con ángulo $\\theta_1 = ${a1}^\\circ$ respecto a $+x$ (Este) y luego $d_2 = ${d2}\\text{ m}$ con ángulo estándar $\\theta_2 = ${a2}^\\circ$. Calcula el desplazamiento resultante $\\vec{R} = (R_x, R_y)$ y su magnitud $R$.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{d}_1', value: `${d1} m a ${a1}°` },
          { symbol: '\\vec{d}_2', value: `${d2} m a ${a2}°` },
        ],
        unknowns: [
          {
            id: 'vec_R',
            label: 'Desplazamiento resultante R',
            symbol: '\\vec{R}',
            inputType: 'vector-2d',
            expectedValue: { x: rx, y: ry },
            unit: 'm',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.3,
          },
          {
            id: 'mag_R',
            label: 'Magnitud del desplazamiento neto',
            symbol: 'R',
            inputType: 'scalar',
            expectedValue: rMag,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-comp', 'vec-add-sub', 'vec-mag-2d'] },
        hints: {
          planteamiento: 'Descompón ambos desplazamientos sobre los ejes cartesianos $x$ e $y$ antes de sumar.',
          estrategia: 'Calcula $R_x = d_1\\cos\\theta_1 + d_2\\cos\\theta_2$ y $R_y = d_1\\sin\\theta_1 + d_2\\sin\\theta_2$; después halla $R = \\sqrt{R_x^2 + R_y^2}$.',
          solucionPasoAPaso: [
            `$R_x = ${d1}\\cos(${a1}^\\circ) + ${d2}\\cos(${a2}^\\circ) = ${fmt(rx, 2)}\\text{ m}$.`,
            `$R_y = ${d1}\\sin(${a1}^\\circ) + ${d2}\\sin(${a2}^\\circ) = ${fmt(ry, 2)}\\text{ m}$.`,
            `$R = \\sqrt{(${fmt(rx, 2)})^2 + (${fmt(ry, 2)})^2} = ${fmt(rMag, 2)}\\text{ m}$ (dirección ${fmt(rAng, 1)}°).`,
          ],
          comprobacion: `Por desigualdad triangular, siempre $R \\le d_1 + d_2$ ($${fmt(rMag, 1)} \\le ${d1 + d2}\\text{ m}$).`,
        },
      };
    }

    if (variantIndex === 1) {
      // 3 etapas -> vector directo de regreso -R y ángulo
      const d1 = rng.step(40, 80, 10);
      const d2 = rng.step(35, 75, 5);
      const d3 = rng.step(25, 65, 5);
      const a1 = rng.pick([0, 30, 45]);
      const a2 = rng.pick([120, 135, 150]);
      const a3 = rng.pick([210, 225, 240]);

      const rx = d1 * Math.cos(degToRad(a1)) + d2 * Math.cos(degToRad(a2)) + d3 * Math.cos(degToRad(a3));
      const ry = d1 * Math.sin(degToRad(a1)) + d2 * Math.sin(degToRad(a2)) + d3 * Math.sin(degToRad(a3));
      const retX = roundTo(-rx, 2);
      const retY = roundTo(-ry, 2);
      const retAng = roundTo(atan2Deg360(retY, retX), 2);

      return {
        id: `V2-v1-s${seed}`,
        archetypeId: 'V2',
        variantIndex: 1,
        seed,
        section: 'vectors',
        domain: 'vectors-operations',
        difficulty: 2,
        title: 'Mapa del tesoro en 3 etapas y vector de retorno',
        statement: `Una expedición recorre tres tramos desde el campamento base: $d_1 = ${d1}\\text{ m}$ a $${a1}^\\circ$, luego $d_2 = ${d2}\\text{ m}$ a $${a2}^\\circ$, y finalmente $d_3 = ${d3}\\text{ m}$ a $${a3}^\\circ$. Determina el vector desplazamiento directo $\\vec{V}_{\\text{retorno}} = -\\vec{R}$ para volver al campamento y su ángulo estándar.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{d}_1', value: `${d1} m a ${a1}°` },
          { symbol: '\\vec{d}_2', value: `${d2} m a ${a2}°` },
          { symbol: '\\vec{d}_3', value: `${d3} m a ${a3}°` },
        ],
        unknowns: [
          {
            id: 'vec_return',
            label: 'Vector de retorno (-R)',
            symbol: '-\\vec{R}',
            inputType: 'vector-2d',
            expectedValue: { x: retX, y: retY },
            unit: 'm',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.3,
          },
          {
            id: 'ang_return',
            label: 'Ángulo polar del retorno [0°, 360°)',
            symbol: '\\theta_{\\text{ret}}',
            inputType: 'angle-deg',
            expectedValue: retAng,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 1.5,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-comp', 'vec-add-sub', 'vec-angle'] },
        hints: {
          planteamiento: 'El desplazamiento total desde el origen hasta el fin es $\\vec{R} = \\vec{d}_1 + \\vec{d}_2 + \\vec{d}_3$. Para regresar al origen debes recorrer $-\\vec{R}$.',
          estrategia: 'Suma las componentes $x$ e $y$ de las 3 etapas para hallar $(R_x, R_y)$, invierte ambos signos para $(-R_x, -R_y)$ y usa $\\arctan$ corrigiendo el cuadrante.',
          solucionPasoAPaso: [
            `$R_x = ${fmt(rx, 2)}\\text{ m}$, $\\; R_y = ${fmt(ry, 2)}\\text{ m}$.`,
            `Vector de regreso: $-\\vec{R} = (${fmt(retX, 2)}\\hat{i} ${retY >= 0 ? '+' : ''} ${fmt(retY, 2)}\\hat{j})\\text{ m}$.`,
            `Ángulo estándar de $(-R_x, -R_y)$: $\\theta_{\\text{ret}} = ${fmt(retAng, 2)}^\\circ$.`,
          ],
          comprobacion: 'Comprueba que $\\vec{R} + (-\\vec{R}) = \\vec{0}$, cerrando la poligonal.',
        },
      };
    }

    // Variante 2: Con conversión mi -> km o ft -> m y distancia vs desplazamiento
    const feetVal = rng.step(150, 450, 50);
    const d1m = roundTo(feetVal * FT_TO_M, 2);
    const d2m = rng.step(50, 140, 10);
    const a1 = rng.pick([0, 90]);
    const a2 = rng.pick([135, 225, 315]);

    const rx = roundTo(d1m * Math.cos(degToRad(a1)) + d2m * Math.cos(degToRad(a2)), 2);
    const ry = roundTo(d1m * Math.sin(degToRad(a1)) + d2m * Math.sin(degToRad(a2)), 2);
    const rMag = roundTo(Math.hypot(rx, ry), 2);
    const totalDist = roundTo(d1m + d2m, 2);

    return {
      id: `V2-v2-s${seed}`,
      archetypeId: 'V2',
      variantIndex: 2,
      seed,
      section: 'vectors',
      domain: 'vectors-operations',
      difficulty: 2,
      title: 'Distancia total vs. desplazamiento neto con conversión',
      statement: `Un robot de almacén avanza primero $${feetVal}\\text{ ft}$ a $${a1}^\\circ$ y luego $${d2m}\\text{ m}$ a $${a2}^\\circ$. Calcula en metros: (a) la distancia total recorrida $s$ y (b) el módulo del desplazamiento neto $|\\vec{R}|$.`,
      usesVectors: true,
      requiresUnitConversion: true,
      givenData: [
        {
          symbol: 'd_1',
          value: `${fmt(d1m, 2)} m`,
          conversionNote: `${feetVal} ft × 0.3048 m/ft = ${fmt(d1m, 2)} m`,
        },
        { symbol: 'd_2', value: `${d2m} m a ${a2}°` },
      ],
      unknowns: [
        {
          id: 'dist_total',
          label: 'Distancia total recorrida s',
          symbol: 's',
          inputType: 'scalar',
          expectedValue: totalDist,
          unit: 'm',
          tolerancePercent: 2.0,
        },
        {
          id: 'disp_mag',
          label: 'Módulo del desplazamiento neto',
          symbol: '|\\vec{R}|',
          inputType: 'scalar',
          expectedValue: rMag,
          unit: 'm',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: [], vectors: ['conv-units', 'vec-comp', 'vec-add-sub', 'vec-mag-2d'] },
      hints: {
        planteamiento: 'La distancia total $s$ es una suma escalar de longitudes ($s = d_1 + d_2$), mientras que $|\\vec{R}|$ exige sumar vectorialmente por componentes.',
        estrategia: `Convierte $${feetVal}\\text{ ft}$ a metros ($1\\text{ ft} = 0.3048\\text{ m}$). Luego halla $s$ y por separado $(R_x, R_y)$ para obtener $|\\vec{R}|$.`,
        solucionPasoAPaso: [
          `$d_1 = ${feetVal} \\times 0.3048 = ${fmt(d1m, 2)}\\text{ m}$.`,
          `Distancia total: $s = ${fmt(d1m, 2)} + ${d2m} = ${fmt(totalDist, 2)}\\text{ m}$.`,
          `Componentes: $R_x = ${fmt(rx, 2)}\\text{ m}$, $R_y = ${fmt(ry, 2)}\\text{ m} \\implies |\\vec{R}| = ${fmt(rMag, 2)}\\text{ m}$.`,
        ],
        comprobacion: `Siempre se cumple $|\\vec{R}| \\le s$ ($${fmt(rMag, 2)} \\le ${fmt(totalDist, 2)}\\text{ m}$).`,
      },
    };
  },
};

/**
 * Arquetipo V3 — Ecuación Vectorial Lineal (pA + qB + rC + D = 0).
 */
export const V3Archetype: ArchetypeDefinition = {
  id: 'V3',
  code: 'V3',
  title: 'Ecuación vectorial lineal en componentes y polar',
  section: 'vectors',
  domain: 'vectors-operations',
  difficulty: 2,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 303).int(0, 2);
    const rng = new SeededRandom(seed, 303 + variantIndex);

    const ax = rng.int(-6, 6) || 3;
    const ay = rng.int(-6, 6) || -2;
    const bx = rng.int(-6, 6) || -4;
    const by = rng.int(-6, 6) || 5;
    const cx = rng.int(-5, 5) || 2;
    const cy = rng.int(-5, 5) || 3;
    const p = rng.pick([1, 2, -2, 3]);
    const q = rng.pick([-1, 2, 3, -3]);
    const r = rng.pick([1, -1, 2]);

    if (variantIndex === 0) {
      const dx = -(p * ax + q * bx + r * cx);
      const dy = -(p * ay + q * by + r * cy);

      return {
        id: `V3-v0-s${seed}`,
        archetypeId: 'V3',
        variantIndex: 0,
        seed,
        section: 'vectors',
        domain: 'vectors-operations',
        difficulty: 2,
        title: 'Despeje cartesiano de ecuación vectorial nula',
        statement: `Dados los vectores $\\vec{A} = (${ax}\\hat{i} ${ay >= 0 ? '+' : ''} ${ay}\\hat{j})$, $\\vec{B} = (${bx}\\hat{i} ${by >= 0 ? '+' : ''} ${by}\\hat{j})$ y $\\vec{C} = (${cx}\\hat{i} ${cy >= 0 ? '+' : ''} ${cy}\\hat{j})$, halla las componentes del vector $\\vec{D}$ que satisface la ecuación $(${p})\\vec{A} + (${q})\\vec{B} + (${r})\\vec{C} + \\vec{D} = \\vec{0}$.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{A}', value: `${ax}î + (${ay})ĵ` },
          { symbol: '\\vec{B}', value: `${bx}î + (${by})ĵ` },
          { symbol: '\\vec{C}', value: `${cx}î + (${cy})ĵ` },
        ],
        unknowns: [
          {
            id: 'vec_D',
            label: 'Vector incógnita D',
            symbol: '\\vec{D}',
            inputType: 'vector-2d',
            expectedValue: { x: dx, y: dy },
            unit: 'u',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.1,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-scalar', 'vec-add-sub', 'vec-unit-notation'] },
        hints: {
          planteamiento: 'Multiplica cada vector por su escalar componente a componente y despeja $\\vec{D} = -(p\\vec{A} + q\\vec{B} + r\\vec{C})$.',
          estrategia: 'Trabaja de manera independiente las ecuaciones escalares para el eje $\\hat{i}$ y el eje $\\hat{j}$.',
          solucionPasoAPaso: [
            `$D_x = -[(${p})(${ax}) + (${q})(${bx}) + (${r})(${cx})] = ${dx}$.`,
            `$D_y = -[(${p})(${ay}) + (${q})(${by}) + (${r})(${cy})] = ${dy}$.`,
          ],
          comprobacion: `Sustituyendo en el eje $x$: $(${p})(${ax}) + (${q})(${bx}) + (${r})(${cx}) + (${dx}) = 0$.`,
        },
      };
    }

    if (variantIndex === 1) {
      let tx = rng.int(4, 15);
      let ty = rng.int(-15, -4);
      let dx = tx - (p * ax - q * bx);
      let dy = ty - (p * ay - q * by);
      if (Math.hypot(dx, dy) < 2) {
        tx += 5;
        dx = tx - (p * ax - q * bx);
      }
      const dMag = roundTo(Math.hypot(dx, dy), 2);
      const dAng = roundTo(atan2Deg360(dy, dx), 2);

      return {
        id: `V3-v1-s${seed}`,
        archetypeId: 'V3',
        variantIndex: 1,
        seed,
        section: 'vectors',
        domain: 'vectors-operations',
        difficulty: 2,
        title: 'Ecuación vectorial lineal con resultado en módulo y ángulo',
        statement: `Si $\\vec{A} = (${ax}\\hat{i} ${ay >= 0 ? '+' : ''} ${ay}\\hat{j})$, $\\vec{B} = (${bx}\\hat{i} ${by >= 0 ? '+' : ''} ${by}\\hat{j})$ y $\\vec{T} = (${tx}\\hat{i} ${ty >= 0 ? '+' : ''} ${ty}\\hat{j})$, despeja $\\vec{D}$ en $(${p})\\vec{A} - (${q})\\vec{B} + \\vec{D} = \\vec{T}$ y expresa su módulo $|\\vec{D}|$ y ángulo estándar $[0^\\circ, 360^\\circ)$.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{A}', value: `(${ax}, ${ay})` },
          { symbol: '\\vec{B}', value: `(${bx}, ${by})` },
          { symbol: '\\vec{T}', value: `(${tx}, ${ty})` },
        ],
        unknowns: [
          {
            id: 'mag_D',
            label: 'Módulo de D',
            symbol: '|\\vec{D}|',
            inputType: 'scalar',
            expectedValue: dMag,
            unit: 'u',
            tolerancePercent: 2.0,
          },
          {
            id: 'ang_D',
            label: 'Ángulo estándar de D [0°, 360°)',
            symbol: '\\theta_D',
            inputType: 'angle-deg',
            expectedValue: dAng,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 1.5,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-scalar', 'vec-add-sub', 'vec-mag-2d', 'vec-angle'] },
        hints: {
          planteamiento: 'Despeja $\\vec{D} = \\vec{T} - p\\vec{A} + q\\vec{B}$ componente a componente antes de pasar a coordenadas polares.',
          estrategia: 'Calcula $D_x$ y $D_y$, luego $|\\vec{D}| = \\sqrt{D_x^2 + D_y^2}$ y corrige $\\arctan(D_y/D_x)$ según el cuadrante.',
          solucionPasoAPaso: [
            `$D_x = ${tx} - (${p})(${ax}) + (${q})(${bx}) = ${dx}$.`,
            `$D_y = ${ty} - (${p})(${ay}) + (${q})(${by}) = ${dy}$.`,
            `$|\\vec{D}| = ${fmt(dMag, 2)}$, $\\; \\theta_D = ${fmt(dAng, 2)}^\\circ$.`,
          ],
          comprobacion: `Verifica signos en el cuadrante ${getCartesianQuadrant(dx, dy)}.`,
        },
      };
    }

    // Variante 2: Vectores dados en módulo y ángulo
    const magA = rng.step(10, 30, 5);
    const angA = rng.pick([30, 45, 60]);
    const magB = rng.step(12, 32, 4);
    const angB = rng.pick([135, 150, 210]);
    const k1 = rng.pick([2, 3]);
    const k2 = rng.pick([1, 2]);
    const dx = roundTo(-(k1 * magA * Math.cos(degToRad(angA)) + k2 * magB * Math.cos(degToRad(angB))), 2);
    const dy = roundTo(-(k1 * magA * Math.sin(degToRad(angA)) + k2 * magB * Math.sin(degToRad(angB))), 2);

    return {
      id: `V3-v2-s${seed}`,
      archetypeId: 'V3',
      variantIndex: 2,
      seed,
      section: 'vectors',
      domain: 'vectors-operations',
      difficulty: 3,
      title: 'Equilibrio vectorial desde datos polares',
      statement: `Un vector $\\vec{A}$ mide $${magA}\\text{ N}$ a $${angA}^\\circ$ y $\\vec{B}$ mide $${magB}\\text{ N}$ a $${angB}^\\circ$. Encuentra las componentes $(D_x, D_y)$ del vector $\\vec{D}$ necesario para que $${k1}\\vec{A} + ${k2 === 1 ? '' : k2}\\vec{B} + \\vec{D} = \\vec{0}$.`,
      usesVectors: true,
      requiresUnitConversion: false,
      givenData: [
        { symbol: '\\vec{A}', value: `${magA} N a ${angA}°` },
        { symbol: '\\vec{B}', value: `${magB} N a ${angB}°` },
      ],
      unknowns: [
        {
          id: 'vec_D_eq',
          label: 'Vector equilibrante D',
          symbol: '\\vec{D}',
          inputType: 'vector-2d',
          expectedValue: { x: dx, y: dy },
          unit: 'N',
          tolerancePercent: 2.0,
          absoluteTolerance: 0.25,
        },
      ],
      formulaIds: { kinematics: [], vectors: ['vec-comp', 'vec-scalar', 'vec-add-sub'] },
      hints: {
        planteamiento: 'No sumes los módulos directamente: descompón $\\vec{A}$ y $\\vec{B}$ en $(x, y)$, escala por los coeficientes y despeja $\\vec{D} = -(${k1}\\vec{A} + ${k2}\\vec{B})$.',
        estrategia: 'Aplica $D_x = -(${k1}A\\cos\\theta_A + ${k2}B\\cos\\theta_B)$ y análogo en $y$.',
        solucionPasoAPaso: [
          `$${k1}A_x + ${k2}B_x = ${fmt(-dx, 2)}\\text{ N} \\implies D_x = ${fmt(dx, 2)}\\text{ N}$.`,
          `$${k1}A_y + ${k2}B_y = ${fmt(-dy, 2)}\\text{ N} \\implies D_y = ${fmt(dy, 2)}\\text{ N}$.`,
        ],
        comprobacion: 'La suma de los vectores escalados con $\\vec{D}$ da cero en ambos ejes.',
      },
    };
  },
};

/**
 * Arquetipo V4 — Vector Unitario, Dirección Opuesta y Escalado de Magnitud M.
 */
export const V4Archetype: ArchetypeDefinition = {
  id: 'V4',
  code: 'V4',
  title: 'Vector unitario y dirección opuesta',
  section: 'vectors',
  domain: 'vectors-basics',
  difficulty: 2,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 404).int(0, 2);
    const rng = new SeededRandom(seed, 404 + variantIndex);

    // Pares con módulos limpios (ej. 3-4-5, 5-12-13, 8-15-17 escalados) o genéricos
    const basePairs: Array<[number, number]> = [
      [3, -4],
      [-6, 8],
      [-5, -12],
      [8, -15],
      [9, 12],
      [-7, 24],
    ];
    const pair = rng.pick(basePairs);
    const ax = pair[0];
    const ay = pair[1];
    const mag = Math.hypot(ax, ay);

    if (variantIndex === 0) {
      const ux = roundTo(ax / mag, 3);
      const uy = roundTo(ay / mag, 3);

      return {
        id: `V4-v0-s${seed}`,
        archetypeId: 'V4',
        variantIndex: 0,
        seed,
        section: 'vectors',
        domain: 'vectors-basics',
        difficulty: 2,
        title: 'Obtención de vector unitario 2D',
        statement: `Dado el vector $\\vec{A} = (${ax}\\hat{i} ${ay >= 0 ? '+' : ''} ${ay}\\hat{j})\\text{ m}$, calcula su vector unitario $\\hat{A} = (u_x, u_y)$ (adimensional).`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [{ symbol: '\\vec{A}', value: `${ax}î ${ay >= 0 ? '+' : ''} ${ay}ĵ m` }],
        unknowns: [
          {
            id: 'unit_A',
            label: 'Vector unitario de A',
            symbol: '\\hat{A}',
            inputType: 'vector-2d',
            expectedValue: { x: ux, y: uy },
            unit: '',
            tolerancePercent: 2.5,
            absoluteTolerance: 0.02,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-mag-2d', 'vec-unit-def'] },
        hints: {
          planteamiento: 'Un vector unitario conserva exactamente la dirección y sentido de $\\vec{A}$, pero su módulo vale $1$.',
          estrategia: 'Halla primero $A = \\sqrt{A_x^2 + A_y^2}$ y divide cada componente entre $A$.',
          solucionPasoAPaso: [
            `Módulo: $A = \\sqrt{(${ax})^2 + (${ay})^2} = ${fmt(mag, 2)}\\text{ m}$.`,
            `$u_x = \\frac{${ax}}{${fmt(mag, 2)}} = ${fmt(ux, 3)}$, $\\; u_y = \\frac{${ay}}{${fmt(mag, 2)}} = ${fmt(uy, 3)}$.`,
          ],
          comprobacion: `$\\sqrt{u_x^2 + u_y^2} = \\sqrt{(${fmt(ux, 3)})^2 + (${fmt(uy, 3)})^2} = 1.00$.`,
        },
      };
    }

    if (variantIndex === 1) {
      const uxOpp = roundTo(-ax / mag, 3);
      const uyOpp = roundTo(-ay / mag, 3);
      const angOpp = roundTo(atan2Deg360(uyOpp, uxOpp), 2);

      return {
        id: `V4-v1-s${seed}`,
        archetypeId: 'V4',
        variantIndex: 1,
        seed,
        section: 'vectors',
        domain: 'vectors-basics',
        difficulty: 2,
        title: 'Vector unitario antiparalelo (-Â)',
        statement: `Para el vector $\\vec{A} = (${ax}\\hat{i} ${ay >= 0 ? '+' : ''} ${ay}\\hat{j})\\text{ m/s}$, determina el vector unitario antiparalelo $-\\hat{A}$ (sentido opuesto a $\\vec{A}$) y su ángulo estándar $[0^\\circ, 360^\\circ)$.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [{ symbol: '\\vec{A}', value: `${ax}î ${ay >= 0 ? '+' : ''} ${ay}ĵ m/s` }],
        unknowns: [
          {
            id: 'unit_opp',
            label: 'Vector unitario opuesto (-Â)',
            symbol: '-\\hat{A}',
            inputType: 'vector-2d',
            expectedValue: { x: uxOpp, y: uyOpp },
            unit: '',
            tolerancePercent: 2.5,
            absoluteTolerance: 0.02,
          },
          {
            id: 'ang_opp',
            label: 'Ángulo polar de -Â [0°, 360°)',
            symbol: '\\theta_{-\\hat{A}}',
            inputType: 'angle-deg',
            expectedValue: angOpp,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 1.5,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-mag-2d', 'vec-unit-def', 'vec-scalar', 'vec-angle'] },
        hints: {
          planteamiento: 'Multiplicar $\\hat{A}$ por $-1$ invierte completamente el sentido ($+180^\\circ$) manteniendo módulo $1$.',
          estrategia: 'Calcula $\\hat{A} = \\vec{A}/A$, cambia el signo a ambas componentes y halla el ángulo corregido al cuadrante de $(-A_x, -A_y)$.',
          solucionPasoAPaso: [
            `$A = ${fmt(mag, 2)}\\text{ m/s}$.`,
            `$-\\hat{A} = (${fmt(uxOpp, 3)}\\hat{i} ${uyOpp >= 0 ? '+' : ''} ${fmt(uyOpp, 3)}\\hat{j})$.`,
            `Ángulo estándar en cuadrante ${getCartesianQuadrant(uxOpp, uyOpp)}: $\\theta = ${fmt(angOpp, 2)}^\\circ$.`,
          ],
          comprobacion: 'Observa que el módulo sigue siendo $1$ y las componentes son opuestas a las de $\\vec{A}$.',
        },
      };
    }

    // Variante 2: Construir vector de módulo M en dirección de A
    const targetM = rng.step(20, 100, 5);
    const mx = roundTo((targetM * ax) / mag, 2);
    const my = roundTo((targetM * ay) / mag, 2);

    return {
      id: `V4-v2-s${seed}`,
      archetypeId: 'V4',
      variantIndex: 2,
      seed,
      section: 'vectors',
      domain: 'vectors-basics',
      difficulty: 2,
      title: 'Construcción de vector de magnitud M en dirección dada',
      statement: `Construye un vector fuerza $\\vec{F}$ de magnitud exacta $F = ${targetM}\\text{ N}$ que apunte en la misma dirección y sentido que el vector guía $\\vec{g} = (${ax}\\hat{i} ${ay >= 0 ? '+' : ''} ${ay}\\hat{j})$.`,
      usesVectors: true,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'F', value: `${targetM} N` },
        { symbol: '\\vec{g}', value: `${ax}î ${ay >= 0 ? '+' : ''} ${ay}ĵ` },
      ],
      unknowns: [
        {
          id: 'vec_F',
          label: 'Vector F en dirección de g',
          symbol: '\\vec{F}',
          inputType: 'vector-2d',
          expectedValue: { x: mx, y: my },
          unit: 'N',
          tolerancePercent: 2.0,
          absoluteTolerance: 0.2,
        },
      ],
      formulaIds: { kinematics: [], vectors: ['vec-mag-2d', 'vec-unit-def', 'vec-scalar'] },
      hints: {
        planteamiento: 'Todo vector es su magnitud por su vector unitario director: $\\vec{F} = F\\hat{g}$.',
        estrategia: 'Halla $\\hat{g} = \\vec{g}/|\\vec{g}|$ y luego multiplica cada componente por $F = ' + targetM + '\\text{ N}$.',
        solucionPasoAPaso: [
          `$|\\vec{g}| = \\sqrt{(${ax})^2 + (${ay})^2} = ${fmt(mag, 2)}$.`,
          `$\\vec{F} = ${targetM}\\left(\\frac{${ax}}{${fmt(mag, 2)}}\\hat{i} + \\frac{${ay}}{${fmt(mag, 2)}}\\hat{j}\\right) = (${fmt(mx, 2)}\\hat{i} ${my >= 0 ? '+' : ''} ${fmt(my, 2)}\\hat{j})\\text{ N}$.`,
        ],
        comprobacion: `$\\sqrt{(${fmt(mx, 2)})^2 + (${fmt(my, 2)})^2} = ${targetM}\\text{ N}$.`,
      },
    };
  },
};

/**
 * Arquetipo V5 — Posición 3D (Observación Aérea / Cubo).
 */
export const V5Archetype: ArchetypeDefinition = {
  id: 'V5',
  code: 'V5',
  title: 'Posición 3D, distancia radial y ángulo de elevación',
  section: 'vectors',
  domain: 'vectors-basics',
  difficulty: 3,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 505).int(0, 2);
    const rng = new SeededRandom(seed, 505 + variantIndex);

    const x = rng.step(120, 480, 20);
    const y = rng.step(100, 440, 20);
    const z = rng.step(60, 300, 20);
    const rHoriz = roundTo(Math.hypot(x, y), 2);
    const r3d = roundTo(Math.sqrt(x * x + y * y + z * z), 2);
    const elevDeg = roundTo(atan2Deg360(z, rHoriz), 2);

    if (variantIndex === 0) {
      return {
        id: `V5-v0-s${seed}`,
        archetypeId: 'V5',
        variantIndex: 0,
        seed,
        section: 'vectors',
        domain: 'vectors-basics',
        difficulty: 2,
        title: 'Distancia radial 3D desde torre de control',
        statement: `Una torre de control detecta una aeronave ubicada a $${x}\\text{ m}$ al Este ($+x$), $${y}\\text{ m}$ al Norte ($+y$) y a una altura de $${z}\\text{ m}$ ($+z$). Calcula la proyección horizontal $r_{xy}$ sobre el suelo y la distancia radial directa $r$ en 3D desde la torre.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'x', value: `${x} m (Este)` },
          { symbol: 'y', value: `${y} m (Norte)` },
          { symbol: 'z', value: `${z} m (Altura)` },
        ],
        unknowns: [
          {
            id: 'r_xy',
            label: 'Distancia horizontal sobre el plano xy',
            symbol: 'r_{xy}',
            inputType: 'scalar',
            expectedValue: rHoriz,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 'r_3d',
            label: 'Distancia radial en 3D',
            symbol: 'r',
            inputType: 'scalar',
            expectedValue: r3d,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-unit-notation', 'vec-mag-2d', 'vec-mag-3d'] },
        hints: {
          planteamiento: 'Representa la posición como $\\vec{r} = x\\hat{i} + y\\hat{j} + z\\hat{k}$ con origen en la torre.',
          estrategia: 'Aplica Pitágoras 2D en el suelo ($r_{xy} = \\sqrt{x^2+y^2}$) y luego Pitágoras 3D ($r = \\sqrt{x^2+y^2+z^2}$).',
          solucionPasoAPaso: [
            `$r_{xy} = \\sqrt{${x}^2 + ${y}^2} = ${fmt(rHoriz, 2)}\\text{ m}$.`,
            `$r = \\sqrt{${x}^2 + ${y}^2 + ${z}^2} = ${fmt(r3d, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Siempre $r > r_{xy}$ ($${fmt(r3d, 1)} > ${fmt(rHoriz, 1)}\\text{ m}$).`,
        },
      };
    }

    if (variantIndex === 1) {
      // Ángulo horizontal y ángulo de elevación
      const eastOrWest = rng.chance(0.5);
      const xSigned = eastOrWest ? x : -x;
      const stdHorizAngle = roundTo(atan2Deg360(y, xSigned), 2);

      return {
        id: `V5-v1-s${seed}`,
        archetypeId: 'V5',
        variantIndex: 1,
        seed,
        section: 'vectors',
        domain: 'vectors-basics',
        difficulty: 3,
        title: 'Ángulo azimutal y ángulo de elevación en 3D',
        statement: `Un globo sonda se encuentra en $\\vec{r} = (${xSigned}\\hat{i} + ${y}\\hat{j} + ${z}\\hat{k})\\text{ m}$ respecto al radar ($+x$ Este, $+y$ Norte, $+z$ vertical). Determina: (a) el ángulo estándar $\\theta_{xy} \\in [0^\\circ, 360^\\circ)$ de su proyección horizontal medido desde $+x$, y (b) el ángulo de elevación $\\phi$ por encima del plano horizontal.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{r}', value: `${xSigned}î + ${y}ĵ + ${z}k̂ m` },
        ],
        unknowns: [
          {
            id: 'theta_xy',
            label: 'Ángulo horizontal desde +x',
            symbol: '\\theta_{xy}',
            inputType: 'angle-deg',
            expectedValue: stdHorizAngle,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 1.5,
          },
          {
            id: 'phi_elev',
            label: 'Ángulo de elevación sobre el plano xy',
            symbol: '\\phi',
            inputType: 'scalar',
            expectedValue: elevDeg,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.5,
          },
        ],
        formulaIds: { kinematics: [], vectors: ['vec-mag-2d', 'vec-angle', 'vec-unit-notation'] },
        hints: {
          planteamiento: 'Separa el análisis: $\\theta_{xy}$ vive en el plano horizontal $(x, y)$, mientras $\\phi$ mide la inclinación vertical respecto a la distancia horizontal $r_{xy}$.',
          estrategia: 'Halla $\\theta_{xy}$ con $(x, y)$ vigilando el cuadrante, y luego usa $\\phi = \\arctan(z / r_{xy})$.',
          solucionPasoAPaso: [
            `En $(x, y) = (${xSigned}, ${y})$: $\\theta_{xy} = ${fmt(stdHorizAngle, 2)}^\\circ$.`,
            `Proyección horizontal: $r_{xy} = \\sqrt{(${xSigned})^2 + ${y}^2} = ${fmt(rHoriz, 2)}\\text{ m}$.`,
            `Elevación: $\\phi = \\arctan\\left(\\frac{${z}}{${fmt(rHoriz, 2)}}\\right) = ${fmt(elevDeg, 2)}^\\circ$.`,
          ],
          comprobacion: `Verifica: $0^\\circ < \\phi < 90^\\circ$ porque el objeto está por encima del suelo ($z > 0$).`,
        },
      };
    }

    // Variante 2: Conversión de altura en pies + distancia radial 3D
    const zFeet = rng.step(400, 1200, 100);
    const zM = roundTo(zFeet * FT_TO_M, 2);
    const r3dConv = roundTo(Math.sqrt(x * x + y * y + zM * zM), 2);

    return {
      id: `V5-v2-s${seed}`,
      archetypeId: 'V5',
      variantIndex: 2,
      seed,
      section: 'vectors',
      domain: 'vectors-basics',
      difficulty: 3,
      title: 'Posición 3D con altura en pies a metros',
      statement: `Un helicóptero se halla a $${x}\\text{ m}$ al Este y $${y}\\text{ m}$ al Norte de un helipuerto, volando a una altitud de $${zFeet}\\text{ ft}$. Calcula en metros: (a) el vector desplazamiento horizontal $\\vec{r}_{xy}$ y (b) la distancia radial total en 3D desde el helipuerto.`,
      usesVectors: true,
      requiresUnitConversion: true,
      givenData: [
        { symbol: 'x', value: `${x} m` },
        { symbol: 'y', value: `${y} m` },
        {
          symbol: 'z',
          value: `${fmt(zM, 2)} m`,
          conversionNote: `${zFeet} ft × 0.3048 m/ft = ${fmt(zM, 2)} m`,
        },
      ],
      unknowns: [
        {
          id: 'vec_r_xy',
          label: 'Vector horizontal (x, y)',
          symbol: '\\vec{r}_{xy}',
          inputType: 'vector-2d',
          expectedValue: { x, y },
          unit: 'm',
          tolerancePercent: 2.0,
        },
        {
          id: 'r_3d_conv',
          label: 'Distancia radial total en 3D',
          symbol: 'r',
          inputType: 'scalar',
          expectedValue: r3dConv,
          unit: 'm',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: [], vectors: ['conv-units', 'vec-mag-3d'] },
      hints: {
        planteamiento: 'Homogeneiza las tres coordenadas a metros antes de calcular el módulo 3D.',
        estrategia: `Convierte $z = ${zFeet}\\text{ ft}$ a metros multiplicando por $0.3048$, y luego evalúa $\\sqrt{x^2 + y^2 + z^2}$.`,
        solucionPasoAPaso: [
          `$z = ${zFeet} \\times 0.3048 = ${fmt(zM, 2)}\\text{ m}$.`,
          `$r = \\sqrt{${x}^2 + ${y}^2 + (${fmt(zM, 2)})^2} = ${fmt(r3dConv, 2)}\\text{ m}$.`,
        ],
        comprobacion: 'Todas las componentes están en metros antes de sumar los cuadrados.',
      },
    };
  },
};

/** Arquetipos de Vectores (V1–V5). */
export const VECTORS_ARCHETYPES: ArchetypeDefinition[] = [
  V1Archetype,
  V2Archetype,
  V3Archetype,
  V4Archetype,
  V5Archetype,
];
