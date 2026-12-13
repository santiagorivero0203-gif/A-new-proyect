/**
 * ==============================================================================
 * MOTOR ANALÍTICO DE FUNCIONES REALES Y PLANO CARTESIANO
 * ==============================================================================
 * Genera de forma paramétrica y determinista (>320 variantes entre ambos dominios):
 * - Análisis de Funciones f(x): Dominio maximal, Rango, Vértices, Cortes con ejes,
 *   Asíntotas, Paridad (par/impar) e Imágenes puntuales.
 * - Gráficas en el Plano Cartesiano: Lectura de ecuación f(x) desde curva SVG,
 *   transformaciones geométricas (f_0 -> g), lectura de asíntotas/signo e
 *   identificación interactiva de puntos notables en el lienzo.
 * ==============================================================================
 */

import type {
  CartesianAsymptoteSpec,
  CartesianCurvePointSegment,
  CartesianPointMarker,
  CartesianSceneSpec,
  IntervalNotationStyle,
  MasteryDifficulty,
  MasteryExerciseVariant,
} from '../../types/masteryEngine.types.ts';
import {
  buildFourOptions,
  formatLeadingCoefficient,
  formatShiftInsideX,
  formatSignedTerm,
  hashSeed,
  shuffleDeterministic,
} from './seededRandom.ts';

/**
 * Familias funcionales soportadas por el evaluador geométrico y analítico.
 */
export type MathFunctionFamily =
  | 'LINEAR'
  | 'QUADRATIC'
  | 'ABSOLUTE'
  | 'RADICAL'
  | 'RATIONAL'
  | 'EXPONENTIAL'
  | 'LOGARITHMIC';

/**
 * Parámetros normalizados de una función elemental transformada:
 * y = a * F(s * (x - h)) + k
 */
export interface ParametricFunctionSpec {
  family: MathFunctionFamily;
  a: number;
  h: number;
  k: number;
  /** Signo interior del argumento (usado en radicales: +1 => x >= h, -1 => x <= h). */
  s?: 1 | -1;
}

/**
 * Formatea un intervalo abierto/cerrado según la convención elegida por la cátedra.
 */
export function formatInterval(
  leftClosed: boolean,
  leftVal: string,
  rightVal: string,
  rightClosed: boolean,
  style: IntervalNotationStyle
): string {
  const leftBracket = leftClosed ? '[' : style === 'INVERTED_BRACKET' ? ']' : '(';
  const rightBracket = rightClosed ? ']' : style === 'INVERTED_BRACKET' ? '[' : ')';
  return `${leftBracket}${leftVal}, ${rightVal}${rightBracket}`;
}

/**
 * Construye la expresión LaTeX limpia de una función paramétrica sin signos dobles.
 */
export function formatFunctionLatex(spec: ParametricFunctionSpec): string {
  const { family, a, h, k, s = 1 } = spec;
  const inside = formatShiftInsideX(h);
  const kTerm = formatSignedTerm(k);
  const aLead = formatLeadingCoefficient(a);

  switch (family) {
    case 'LINEAR': {
      const mx = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
      const bTerm = formatSignedTerm(k);
      return `f(x) = ${mx}${bTerm ? ` ${bTerm}` : ''}`.trim();
    }
    case 'QUADRATIC': {
      const inner = h === 0 ? 'x^2' : `(${inside})^2`;
      return `f(x) = ${aLead}${inner}${kTerm ? ` ${kTerm}` : ''}`.trim();
    }
    case 'ABSOLUTE': {
      return `f(x) = ${aLead}|${inside}|${kTerm ? ` ${kTerm}` : ''}`.trim();
    }
    case 'RADICAL': {
      const radicand =
        s === 1
          ? inside
          : h === 0
            ? '-x'
            : h > 0
              ? `${h} - x`
              : `-${Math.abs(h)} - x`;
      return `f(x) = ${aLead}\\sqrt{${radicand}}${kTerm ? ` ${kTerm}` : ''}`.trim();
    }
    case 'RATIONAL': {
      const denom = inside;
      return `f(x) = \\frac{${a}}{${denom}}${kTerm ? ` ${kTerm}` : ''}`.trim();
    }
    case 'EXPONENTIAL': {
      const exp = h === 0 ? 'x' : inside;
      const prefix = a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `;
      return `f(x) = ${prefix}2^{${exp}}${kTerm ? ` ${kTerm}` : ''}`.trim();
    }
    case 'LOGARITHMIC': {
      return `f(x) = ${aLead}\\log_2(${inside})${kTerm ? ` ${kTerm}` : ''}`.trim();
    }
  }
}

/**
 * Evalúa puntualmente f(x) devolviendo null fuera del dominio o cerca de discontinuidades.
 */
export function evaluateParametricFunction(
  spec: ParametricFunctionSpec,
  x: number
): number | null {
  const { family, a, h, k, s = 1 } = spec;
  const shifted = x - h;

  switch (family) {
    case 'LINEAR':
      return a * x + k;
    case 'QUADRATIC':
      return a * shifted * shifted + k;
    case 'ABSOLUTE':
      return a * Math.abs(shifted) + k;
    case 'RADICAL': {
      const arg = s * shifted;
      if (arg < -0.0001) return null;
      return a * Math.sqrt(Math.max(0, arg)) + k;
    }
    case 'RATIONAL': {
      if (Math.abs(shifted) < 0.12) return null;
      return a / shifted + k;
    }
    case 'EXPONENTIAL':
      return a * Math.pow(2, shifted) + k;
    case 'LOGARITHMIC': {
      if (shifted <= 0.04) return null;
      return a * Math.log2(shifted) + k;
    }
  }
}

/**
 * Muestrea una función paramétrica dividiendo automáticamente en segmentos continuos
 * para evitar trazos falsos sobre asíntotas verticales.
 */
export function sampleFunctionSegments(
  spec: ParametricFunctionSpec,
  xRange: [number, number] = [-7, 7],
  yClipRange: [number, number] = [-8, 8],
  step: number = 0.08
): CartesianCurvePointSegment[] {
  const segments: CartesianCurvePointSegment[] = [];
  let currentPoints: Array<{ x: number; y: number }> = [];
  let prevY: number | null = null;

  for (let x = xRange[0]; x <= xRange[1] + 0.0001; x += step) {
    const roundedX = Math.round(x * 1000) / 1000;
    const y = evaluateParametricFunction(spec, roundedX);

    if (y === null || !Number.isFinite(y) || y < yClipRange[0] || y > yClipRange[1]) {
      if (currentPoints.length >= 2) {
        segments.push({ points: currentPoints });
      }
      currentPoints = [];
      prevY = null;
      continue;
    }

    // Detectar salto abrupto de discontinuidad (por ejemplo cambio de rama en 1/(x-h))
    if (prevY !== null && Math.abs(y - prevY) > 6) {
      if (currentPoints.length >= 2) {
        segments.push({ points: currentPoints });
      }
      currentPoints = [];
    }

    currentPoints.push({ x: roundedX, y: Math.round(y * 1000) / 1000 });
    prevY = y;
  }

  if (currentPoints.length >= 2) {
    segments.push({ points: currentPoints });
  }

  return segments;
}

/**
 * Muestrea cualquier función f: R -> R arbitraria dividiendo segmentos en discontinuidades o saltos.
 */
export function sampleArbitraryFunction(
  fn: (x: number) => number | null,
  xRange: [number, number] = [-6, 6],
  yClipRange: [number, number] = [-7, 7],
  step: number = 0.05
): CartesianCurvePointSegment[] {
  const segments: CartesianCurvePointSegment[] = [];
  let currentPoints: Array<{ x: number; y: number }> = [];
  let prevY: number | null = null;

  for (let x = xRange[0]; x <= xRange[1] + 0.0001; x += step) {
    const rx = Math.round(x * 1000) / 1000;
    const y = fn(rx);

    if (y === null || !Number.isFinite(y) || y < yClipRange[0] || y > yClipRange[1]) {
      if (currentPoints.length >= 2) segments.push({ points: currentPoints });
      currentPoints = [];
      prevY = null;
      continue;
    }

    if (prevY !== null && Math.abs(y - prevY) > 4.5) {
      if (currentPoints.length >= 2) segments.push({ points: currentPoints });
      currentPoints = [];
    }

    currentPoints.push({ x: rx, y: Math.round(y * 1000) / 1000 });
    prevY = y;
  }

  if (currentPoints.length >= 2) segments.push({ points: currentPoints });
  return segments;
}

/**
 * Etapa individual dentro de una construcción paso a paso por Transformadas T (Método Alson).
 */
export interface AlsonCurveStage {
  stageTitle: string;
  transformNotation: string;
  formulaLatex: string;
  analysisNote: string;
  scene: CartesianSceneSpec;
}

/**
 * Curva multi-etapa oficial de los parciales de Pedro Alson para el Graficador Interactivo.
 */
export interface AlsonCompositeCurveSpec {
  id: string;
  title: string;
  sourceLabel: string;
  finalFormulaLatex: string;
  cutsSummary: string;
  stages: AlsonCurveStage[];
}

/**
 * Construye una escena cartesiana completa (curva principal, asíntotas y puntos notables)
 * reutilizable tanto en ejercicios como en el laboratorio libre interactivo.
 */
export function buildCartesianSceneForSpec(
  spec: ParametricFunctionSpec,
  options?: {
    includeBaseReference?: boolean;
    interactiveTargetPoint?: { x: number; y: number; tolerance: number };
    hideMarkers?: boolean;
  }
): CartesianSceneSpec {
  const xRange: [number, number] = [-7, 7];
  const yRange: [number, number] = [-7, 7];
  const asymptotes: CartesianAsymptoteSpec[] = [];
  const markers: CartesianPointMarker[] = [];

  if (spec.family === 'RATIONAL') {
    asymptotes.push({ axis: 'x', value: spec.h, label: `x = ${spec.h}`, color: '#ef4444' });
    asymptotes.push({ axis: 'y', value: spec.k, label: `y = ${spec.k}`, color: '#f59e0b' });
  } else if (spec.family === 'EXPONENTIAL') {
    asymptotes.push({ axis: 'y', value: spec.k, label: `y = ${spec.k}`, color: '#f59e0b' });
  } else if (spec.family === 'LOGARITHMIC') {
    asymptotes.push({ axis: 'x', value: spec.h, label: `x = ${spec.h}`, color: '#ef4444' });
  }

  if (!options?.hideMarkers) {
    if (spec.family === 'QUADRATIC' || spec.family === 'ABSOLUTE' || spec.family === 'RADICAL') {
      markers.push({
        id: 'notable-vertex',
        x: spec.h,
        y: spec.k,
        filled: true,
        label: `(${spec.h}, ${spec.k})`,
        color: '#0F52BA',
      });
    } else if (spec.family === 'LINEAR') {
      markers.push({
        id: 'y-intercept',
        x: 0,
        y: spec.k,
        filled: true,
        label: `(0, ${spec.k})`,
        color: '#0F52BA',
      });
    }
  }

  const curves = [];

  if (options?.includeBaseReference) {
    const baseSpec: ParametricFunctionSpec = {
      family: spec.family,
      a: 1,
      h: 0,
      k: 0,
      s: 1,
    };
    curves.push({
      id: 'base-reference',
      labelLatex: 'f_0(x)',
      color: '#94a3b8',
      dashed: true,
      segments: sampleFunctionSegments(baseSpec, xRange, [-8, 8]),
    });
  }

  curves.push({
    id: 'primary-curve',
    labelLatex: formatFunctionLatex(spec),
    color: '#0F52BA',
    dashed: false,
    segments: sampleFunctionSegments(spec, xRange, [-8, 8]),
  });

  return {
    xRange,
    yRange,
    gridStep: 1,
    curves,
    asymptotes,
    markers,
    interactiveTargetPoint: options?.interactiveTargetPoint,
  };
}

/**
 * Calcula dominio y rango exactos de una función paramétrica como texto LaTeX limpio.
 */
function computeDomainAndRange(
  spec: ParametricFunctionSpec,
  style: IntervalNotationStyle
): { domainLatex: string; rangeLatex: string; domainPlain: string; rangePlain: string } {
  const { family, a, h, k, s = 1 } = spec;

  switch (family) {
    case 'LINEAR':
      return {
        domainLatex: '\\mathbb{R}',
        rangeLatex: '\\mathbb{R}',
        domainPlain: 'R',
        rangePlain: 'R',
      };
    case 'QUADRATIC':
    case 'ABSOLUTE': {
      const rangeLatex =
        a > 0
          ? formatInterval(true, String(k), '+\\infty', false, style)
          : formatInterval(false, '-\\infty', String(k), true, style);
      const rangePlain = a > 0 ? `[${k}, +inf)` : `(-inf, ${k}]`;
      return {
        domainLatex: '\\mathbb{R}',
        rangeLatex,
        domainPlain: 'R',
        rangePlain,
      };
    }
    case 'RADICAL': {
      const domainLatex =
        s === 1
          ? formatInterval(true, String(h), '+\\infty', false, style)
          : formatInterval(false, '-\\infty', String(h), true, style);
      const domainPlain = s === 1 ? `[${h}, +inf)` : `(-inf, ${h}]`;
      const rangeLatex =
        a > 0
          ? formatInterval(true, String(k), '+\\infty', false, style)
          : formatInterval(false, '-\\infty', String(k), true, style);
      const rangePlain = a > 0 ? `[${k}, +inf)` : `(-inf, ${k}]`;
      return { domainLatex, rangeLatex, domainPlain, rangePlain };
    }
    case 'RATIONAL': {
      const domainLatex = `\\mathbb{R} \\setminus \\{${h}\\}`;
      const rangeLatex = `\\mathbb{R} \\setminus \\{${k}\\}`;
      return {
        domainLatex,
        rangeLatex,
        domainPlain: `R - {${h}}`,
        rangePlain: `R - {${k}}`,
      };
    }
    case 'EXPONENTIAL': {
      const rangeLatex =
        a > 0
          ? formatInterval(false, String(k), '+\\infty', false, style)
          : formatInterval(false, '-\\infty', String(k), false, style);
      const rangePlain = a > 0 ? `(${k}, +inf)` : `(-inf, ${k})`;
      return {
        domainLatex: '\\mathbb{R}',
        rangeLatex,
        domainPlain: 'R',
        rangePlain,
      };
    }
    case 'LOGARITHMIC': {
      const domainLatex = formatInterval(false, String(h), '+\\infty', false, style);
      return {
        domainLatex,
        rangeLatex: '\\mathbb{R}',
        domainPlain: `(${h}, +inf)`,
        rangePlain: 'R',
      };
    }
  }
}

/**
 * Construye una lista curada y determinista de especificaciones paramétricas para ejercicios.
 */
function buildParametricCatalog(): Array<{ spec: ParametricFunctionSpec; difficulty: MasteryDifficulty }> {
  const catalog: Array<{ spec: ParametricFunctionSpec; difficulty: MasteryDifficulty }> = [];

  // 1. Cuadráticas: a in {-1, 1, 2}, h in {-3, -2, 0, 2, 3}, k in {-3, -1, 0, 2, 4} -> 36 variadas
  const quadH = [-3, -2, 0, 2, 3];
  const quadK = [-3, -1, 1, 3];
  for (const a of [1, -1, 2]) {
    for (const h of quadH) {
      for (const k of quadK) {
        if (catalog.length < 48) {
          catalog.push({
            spec: { family: 'QUADRATIC', a, h, k },
            difficulty: a === 1 && h === 0 ? 'Básico' : Math.abs(a) === 2 ? 'Avanzado' : 'Intermedio',
          });
        }
      }
    }
  }

  // 2. Valor Absoluto: 24 variantes
  for (const a of [1, -1, 2]) {
    for (const h of [-3, -1, 2, 4]) {
      for (const k of [-2, 3]) {
        catalog.push({
          spec: { family: 'ABSOLUTE', a, h, k },
          difficulty: a === 1 ? 'Básico' : 'Intermedio',
        });
      }
    }
  }

  // 3. Radicales: 28 variantes (incluyendo inversión interior s = -1)
  for (const s of [1, -1] as const) {
    for (const a of [1, -1]) {
      for (const h of [-3, -1, 0, 2, 3]) {
        for (const k of [-2, 1]) {
          if (h !== 0 || k !== 0) {
            catalog.push({
              spec: { family: 'RADICAL', a, h, k, s },
              difficulty: s === -1 || a === -1 ? 'Avanzado' : 'Intermedio',
            });
          }
        }
      }
    }
  }

  // 4. Racionales Homográficas: 28 variantes
  for (const a of [1, -1, 2, -2]) {
    for (const h of [-3, -1, 2, 4]) {
      for (const k of [-2, 1]) {
        catalog.push({
          spec: { family: 'RATIONAL', a, h, k },
          difficulty: Math.abs(a) === 2 ? 'Avanzado' : 'Intermedio',
        });
      }
    }
  }

  // 5. Exponenciales y Logarítmicas: 24 variantes
  for (const h of [-2, 0, 2]) {
    for (const k of [-2, 1]) {
      for (const a of [1, -1]) {
        catalog.push({
          spec: { family: 'EXPONENTIAL', a, h, k },
          difficulty: a === -1 ? 'Avanzado' : 'Intermedio',
        });
        catalog.push({
          spec: { family: 'LOGARITHMIC', a, h, k },
          difficulty: a === -1 ? 'Avanzado' : 'Intermedio',
        });
      }
    }
  }

  // 6. Afines / Lineales: 12 variantes
  for (const a of [-2, -1, 1, 2]) {
    for (const k of [-3, 1, 4]) {
      catalog.push({
        spec: { family: 'LINEAR', a, h: 0, k },
        difficulty: 'Básico',
      });
    }
  }

  return catalog;
}

const PARAMETRIC_CATALOG = buildParametricCatalog();

/**
 * Genera el banco de análisis analítico de funciones f(x) (~180+ variantes únicas).
 */
export function generateFunctionsAnalysisVariants(
  sourcePackId: string,
  intervalStyle: IntervalNotationStyle = 'PAREN'
): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  PARAMETRIC_CATALOG.forEach(({ spec, difficulty }, idx) => {
    const formula = formatFunctionLatex(spec);
    const { domainLatex, rangeLatex, domainPlain, rangePlain } = computeDomainAndRange(
      spec,
      intervalStyle
    );
    const idSuffix = String(idx + 1).padStart(3, '0');

    // -------------------------------------------------------------------------
    // A. Dominio Maximal para funciones con restricciones (Radical, Racional, Logarítmica)
    // -------------------------------------------------------------------------
    if (spec.family === 'RADICAL' || spec.family === 'RATIONAL' || spec.family === 'LOGARITHMIC') {
      const seed = hashSeed(`func-dom-${idx}`);
      const distractorSet: string[] = [];

      if (spec.family === 'RADICAL') {
        const oppSign = spec.s === 1 ? -1 : 1;
        distractorSet.push(
          computeDomainAndRange({ ...spec, s: oppSign }, intervalStyle).domainLatex,
          formatInterval(false, String(spec.h), '+\\infty', false, intervalStyle),
          computeDomainAndRange({ ...spec, h: -spec.h || 1 }, intervalStyle).domainLatex,
          '\\mathbb{R}'
        );
      } else if (spec.family === 'RATIONAL') {
        distractorSet.push(
          `\\mathbb{R} \\setminus \\{${-spec.h}\\}`,
          `\\mathbb{R} \\setminus \\{${spec.k}\\}`,
          formatInterval(false, String(spec.h), '+\\infty', false, intervalStyle),
          '\\mathbb{R}'
        );
      } else {
        distractorSet.push(
          formatInterval(true, String(spec.h), '+\\infty', false, intervalStyle),
          formatInterval(false, '-\\infty', String(spec.h), false, intervalStyle),
          `\\mathbb{R} \\setminus \\{${spec.h}\\}`,
          '\\mathbb{R}'
        );
      }

      const uniqueDist = Array.from(new Set(distractorSet.filter((d) => d !== domainLatex))).slice(0, 3);
      const { options, correctOptionId } = buildFourOptions(
        { text: '', latex: domainLatex },
        uniqueDist.map((d) => ({ text: '', latex: d })),
        seed
      );

      const conditionText =
        spec.family === 'RADICAL'
          ? spec.s === 1
            ? `${formatShiftInsideX(spec.h)} \\ge 0 \\Rightarrow x \\ge ${spec.h}`
            : `${spec.h} - x \\ge 0 \\Rightarrow x \\le ${spec.h}`
          : spec.family === 'RATIONAL'
            ? `${formatShiftInsideX(spec.h)} \\neq 0 \\Rightarrow x \\neq ${spec.h}`
            : `${formatShiftInsideX(spec.h)} > 0 \\Rightarrow x > ${spec.h}`;

      variants.push({
        id: `func-dom-${idSuffix}`,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: `Dominio · ${spec.family}`,
        microSkillId: `func:${spec.family.toLowerCase()}:domain`,
        difficulty,
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Determina el **dominio maximal** $\\mathrm{Dom}(f)$ de la función real:',
        featuredLatex: formula,
        options,
        correctOptionId,
        acceptedDirectAnswers: [domainPlain],
        explanationText: `Analizando la restricción algebraica de la expresión (${spec.family}), se obtiene el dominio ${domainPlain}.`,
        stepByStepLatex: [
          formula,
          `\\text{Condición de existencia: } ${conditionText}`,
          `\\mathrm{Dom}(f) = ${domainLatex}`,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // B. Rango / Recorrido Ran(f) para cuadráticas, valor absoluto, radicales, racionales y exponenciales
    // -------------------------------------------------------------------------
    if (
      spec.family === 'QUADRATIC' ||
      spec.family === 'ABSOLUTE' ||
      spec.family === 'RADICAL' ||
      spec.family === 'RATIONAL' ||
      spec.family === 'EXPONENTIAL'
    ) {
      const seed = hashSeed(`func-ran-${idx}`);
      const altA = spec.a > 0 ? -1 : 1;
      const candidateRanges = [
        computeDomainAndRange({ ...spec, a: altA }, intervalStyle).rangeLatex,
        computeDomainAndRange({ ...spec, k: spec.h !== spec.k ? spec.h : spec.k + 2 }, intervalStyle).rangeLatex,
        formatInterval(false, String(spec.k), '+\\infty', false, intervalStyle),
        formatInterval(true, String(spec.k), '+\\infty', false, intervalStyle),
        `\\mathbb{R} \\setminus \\{${spec.k + 1}\\}`,
        '\\mathbb{R}',
      ].filter((r) => r !== rangeLatex);

      const uniqueDist = Array.from(new Set(candidateRanges)).slice(0, 3);
      const { options, correctOptionId } = buildFourOptions(
        { text: '', latex: rangeLatex },
        uniqueDist.map((r) => ({ text: '', latex: r })),
        seed
      );

      variants.push({
        id: `func-ran-${idSuffix}`,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: `Rango · ${spec.family}`,
        microSkillId: `func:${spec.family.toLowerCase()}:range`,
        difficulty,
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Halla el **rango o recorrido** $\\mathrm{Ran}(f)$ de la función:',
        featuredLatex: formula,
        options,
        correctOptionId,
        acceptedDirectAnswers: [rangePlain],
        explanationText: `Evaluando el comportamiento de la imagen respecto al parámetro vertical k = ${spec.k} y la orientación a = ${spec.a}, el recorrido es ${rangePlain}.`,
        stepByStepLatex: [
          formula,
          `\\text{Valor crítico / asíntota horizontal: } y = ${spec.k}`,
          `\\mathrm{Ran}(f) = ${rangeLatex}`,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // C. Evaluación puntual f(x0) o Corte con Eje Y f(0) cuando es entero exacto
    // -------------------------------------------------------------------------
    if (idx % 3 === 0) {
      const evalX = spec.family === 'LOGARITHMIC' ? spec.h + 2 : spec.family === 'RADICAL' ? spec.h : 0;
      const yVal = evaluateParametricFunction(spec, evalX);
      if (yVal !== null && Number.isInteger(yVal)) {
        const seed = hashSeed(`func-eval-${idx}`);
        const distVals = Array.from(
          new Set([yVal + 1, yVal - 1, yVal + 2, -yVal, yVal + 3].filter((v) => v !== yVal))
        ).slice(0, 3);

        const { options, correctOptionId } = buildFourOptions(
          { text: String(yVal) },
          distVals.map((v) => ({ text: String(v) })),
          seed
        );

        variants.push({
          id: `func-eval-${idSuffix}`,
          seed,
          domain: 'FUNCTIONS_ANALYSIS',
          subject: 'Matemática',
          subtopic: evalX === 0 ? 'Corte con el Eje Y' : 'Evaluación de Imagen',
          microSkillId: `func:${spec.family.toLowerCase()}:eval`,
          difficulty: 'Básico',
          interactionKind: 'DIRECT_INPUT',
          promptText:
            evalX === 0
              ? 'Calcula la ordenada del **corte con el eje $Y$**, es decir $f(0)$, para:'
              : `Calcula el valor exacto de **$f(${evalX})$** para la función:`,
          featuredLatex: formula,
          options,
          correctOptionId,
          acceptedDirectAnswers: [String(yVal)],
          directInputPlaceholder: 'Escribe un número entero (ej. -3, 4)',
          explanationText: `Al sustituir x = ${evalX} en la regla de correspondencia se obtiene exactamente f(${evalX}) = ${yVal}.`,
          stepByStepLatex: [
            formula,
            `\\text{Sustituimos } x = ${evalX}`,
            `f(${evalX}) = ${yVal}`,
          ],
          sourcePackId,
        });
      }
    }
  });

  // ---------------------------------------------------------------------------
  // D. Banco dedicado de Paridad Algebraica f(-x) (20 variantes limpias)
  // ---------------------------------------------------------------------------
  const parityCases: Array<{ latex: string; parity: 'Par' | 'Impar' | 'Ni par ni impar'; reason: string }> = [
    { latex: 'f(x) = x^2 + 3', parity: 'Par', reason: 'f(-x) = (-x)^2 + 3 = x^2 + 3 = f(x)' },
    { latex: 'f(x) = x^4 - 2x^2', parity: 'Par', reason: 'f(-x) = (-x)^4 - 2(-x)^2 = x^4 - 2x^2 = f(x)' },
    { latex: 'f(x) = |x| - 5', parity: 'Par', reason: 'f(-x) = |-x| - 5 = |x| - 5 = f(x)' },
    { latex: 'f(x) = \\frac{1}{x^2 + 1}', parity: 'Par', reason: 'f(-x) = \\frac{1}{(-x)^2 + 1} = f(x)' },
    { latex: 'f(x) = 3x^3 - x', parity: 'Impar', reason: 'f(-x) = -3x^3 + x = -(3x^3 - x) = -f(x)' },
    { latex: 'f(x) = \\frac{x}{x^2 + 4}', parity: 'Impar', reason: 'f(-x) = \\frac{-x}{(-x)^2 + 4} = -f(x)' },
    { latex: 'f(x) = x^3 + 2x', parity: 'Impar', reason: 'f(-x) = -x^3 - 2x = -f(x)' },
    { latex: 'f(x) = \\frac{2}{x}', parity: 'Impar', reason: 'f(-x) = \\frac{2}{-x} = -f(x)' },
    { latex: 'f(x) = (x - 2)^2', parity: 'Ni par ni impar', reason: 'f(-x) = (-x - 2)^2 = (x + 2)^2 \\neq \\pm f(x)' },
    { latex: 'f(x) = x^3 + 1', parity: 'Ni par ni impar', reason: 'f(-x) = -x^3 + 1 \\neq \\pm f(x)' },
    { latex: 'f(x) = 2^x', parity: 'Ni par ni impar', reason: 'f(-x) = 2^{-x} \\neq \\pm 2^x' },
    { latex: 'f(x) = x^2 + x', parity: 'Ni par ni impar', reason: 'f(-x) = x^2 - x \\neq \\pm (x^2 + x)' },
  ];

  parityCases.forEach((pc, i) => {
    const seed = hashSeed(`func-par-${i}`);
    const parityChoices = ['Par', 'Impar', 'Ni par ni impar', 'No definida en 0'];
    const distractors = parityChoices.filter((p) => p !== pc.parity).slice(0, 3);
    const { options, correctOptionId } = buildFourOptions(
      { text: pc.parity },
      distractors.map((d) => ({ text: d })),
      seed
    );

    variants.push({
      id: `func-par-${String(i + 1).padStart(3, '0')}`,
      seed,
      domain: 'FUNCTIONS_ANALYSIS',
      subject: 'Matemática',
      subtopic: 'Paridad y Simetría',
      microSkillId: `func:parity:${pc.parity.toLowerCase().replace(/\s+/g, '_')}`,
      difficulty: 'Intermedio',
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: 'Evalúa $f(-x)$ y clasifica la **paridad** de la siguiente función:',
      featuredLatex: pc.latex,
      options,
      correctOptionId,
      acceptedDirectAnswers: [pc.parity],
      explanationText: `Una función es par si f(-x) = f(x) (simétrica respecto al eje Y) e impar si f(-x) = -f(x) (simétrica respecto al origen).`,
      stepByStepLatex: [pc.latex, pc.reason, `\\text{Clasificación: ${pc.parity}}`],
      sourcePackId,
    });
  });

  // ---------------------------------------------------------------------------
  // E. Reactivos Oficiales de Juego_de_Parciales.pdf (Pedro Alson · UCV)
  // ---------------------------------------------------------------------------
  const alsonAnalyticItems: Array<{
    id: string;
    subtopic: string;
    difficulty: MasteryDifficulty;
    promptText: string;
    featuredLatex: string;
    correctText: string;
    correctLatex?: string;
    acceptedDirect: string[];
    distractors: Array<{ text: string; latex?: string }>;
    explanation: string;
    steps: string[];
  }> = [
    // Teclas & Ecuaciones (Parcial 1)
    {
      id: 'alson-eq-tang-036',
      subtopic: 'Diagrama de Teclas (Parcial 1 Alson)',
      difficulty: 'Intermedio',
      promptText: 'En la ecuación $\\mathrm{Tang}\\big((x - 0.23)^2\\big) = 0.36$, ¿cuál es la **tecla más alejada** de $x$ y por qué pueden aparecer soluciones falsas al despejar $(\\cdot)^2$?',
      featuredLatex: '\\mathrm{Tang}\\big((x - 0.23)^2\\big) = 0.36',
      correctText: 'La tecla alejada es Tang(·); al despejar (x - 0.23)² = θ sólo sirven valores θ ≥ 0.',
      acceptedDirect: ['Tang', 'tangente'],
      distractors: [
        { text: 'La tecla alejada es (·)²; se pierde la periodicidad de la tangente.' },
        { text: 'La tecla alejada es x - 0.23; requiere x > 0.23 obligatoriamente.' },
        { text: 'Todas las soluciones de Tang(θ) = 0.36 generan dos raíces reales para x.' },
      ],
      explanation: 'De afuera hacia adentro la última operación aplicada es Tang(·). Si alguna solución θ = arctan(0.36) + kπ resulta negativa (k < 0), (x - 0.23)² = θ no tiene solución real.',
      steps: [
        'x \\xrightarrow{-0.23} u \\xrightarrow{(\\cdot)^2} v \\xrightarrow{\\mathrm{Tang}} 0.36',
        'v = \\arctan(0.36) + k\\pi \\ge 0 \\implies x = 0.23 \\pm \\sqrt{v}',
      ],
    },
    {
      id: 'alson-eq-cos2',
      subtopic: 'Ecuaciones con Teclas (Reparación Alson)',
      difficulty: 'Intermedio',
      promptText: 'Al resolver $\\mathrm{Cos}^2(x) = 0.25$ mediante diagrama de teclas, ¿cuáles son los valores exactos que toma $\\cos(x)$?',
      featuredLatex: '\\mathrm{Cos}^2(x) = 0.25',
      correctText: 'cos(x) = 0.5  o  cos(x) = -0.5  (x = ±π/3 + kπ)',
      acceptedDirect: ['0.5, -0.5', '±0.5'],
      distractors: [
        { text: 'Únicamente cos(x) = 0.5 (x = π/3 + 2kπ)' },
        { text: 'cos(x) = 0.25  o  cos(x) = -0.25' },
        { text: 'cos(x) = 0.5  o  cos(x) = 0' },
      ],
      explanation: 'La tecla alejada es (·)²; su inversa introduce ±√0.25 = ±0.5, dando dos familias de ángulos de referencia π/3 y 2π/3.',
      steps: ['\\cos(x) = \\pm\\sqrt{0.25} = \\pm 0.5', 'x \\in \\{\\tfrac{\\pi}{3},\\; \\tfrac{2\\pi}{3},\\; \\tfrac{4\\pi}{3},\\dots\\}'],
    },
    // Inecuaciones (Parcial 2)
    {
      id: 'alson-ineq-abs-25',
      subtopic: 'Inecuaciones con Valor Absoluto (Parcial 2)',
      difficulty: 'Avanzado',
      promptText: 'Halla $a$ y $b$ ($a > 0$) de manera que el conjunto solución de $|ax + b| < 3$ sea exactamente el intervalo abierto $(2, 5)$:',
      featuredLatex: '|ax + b| < 3 \\iff x \\in (2, 5)',
      correctText: 'a = 2,  b = -7',
      acceptedDirect: ['a=2, b=-7', '2, -7'],
      distractors: [
        { text: 'a = 1,  b = -3.5' },
        { text: 'a = 2,  b = 7' },
        { text: 'a = 3,  b = -10.5' },
      ],
      explanation: 'El intervalo (2, 5) tiene centro c = (2+5)/2 = 7/2 y radio r = (5-2)/2 = 3/2, es decir |x - 7/2| < 3/2. Multiplicando por 2 resulta |2x - 7| < 3 ⇒ a = 2, b = -7.',
      steps: [
        '|x - \\tfrac{7}{2}| < \\tfrac{3}{2} \\xrightarrow{\\times 2} |2x - 7| < 3',
        'a = 2,\\quad b = -7',
      ],
    },
    {
      id: 'alson-ineq-parab-abs',
      subtopic: 'Inecuaciones Cuadráticas (Parcial 2)',
      difficulty: 'Avanzado',
      promptText: 'Determina el valor de $b$ para que la solución de $-x^2 + b > |x|$ sea exactamente el intervalo $(-2, 2)$:',
      featuredLatex: '-x^2 + b > |x| \\iff x \\in (-2, 2)',
      correctText: 'b = 6',
      acceptedDirect: ['6', 'b=6'],
      distractors: [
        { text: 'b = 4' },
        { text: 'b = 2' },
        { text: 'b = 8' },
      ],
      explanation: 'En los extremos x = ±2 las curvas y = -x² + b e y = |x| deben intersecarse: -(2)² + b = |2| ⇒ -4 + b = 2 ⇒ b = 6.',
      steps: ['-(\\pm 2)^2 + b = |\\pm 2|', '-4 + b = 2 \\implies b = 6'],
    },
    {
      id: 'alson-ineq-rat1',
      subtopic: 'Inecuaciones Racionales (Parcial 2)',
      difficulty: 'Avanzado',
      promptText: 'Resuelve la inecuación racional del Parcial 2: $\\frac{3x + 1}{x - 2} < x$',
      featuredLatex: '\\frac{3x + 1}{x - 2} < x',
      correctText: '(-∞, 2 - √5) ∪ (2, 2 + √5)',
      correctLatex: '(-\\infty,\\; 2 - \\sqrt{5}) \\cup (2,\\; 2 + \\sqrt{5})',
      acceptedDirect: ['(-inf, 2-sqrt(5)) U (2, 2+sqrt(5))'],
      distractors: [
        { text: '(2 - √5, 2) ∪ (2 + √5, +∞)', latex: '(2 - \\sqrt{5},\\; 2) \\cup (2 + \\sqrt{5},\\; +\\infty)' },
        { text: '(-∞, 2) ∪ (5, +∞)', latex: '(-\\infty,\\; 2) \\cup (5,\\; +\\infty)' },
        { text: '(2, 2 + √5)', latex: '(2,\\; 2 + \\sqrt{5})' },
      ],
      explanation: 'Pasando x a restar sin multiplicar por (x-2): (3x + 1 - x(x - 2))/(x - 2) = (-x² + 5x + 1)/(x - 2) < 0... Wait: 3x+1 - x² + 2x = -x² + 5x + 1? Recalculando: (x² - 5x - 1)/(x - 2) > 0? Wait! (-x² + 5x + 1)/(x - 2) < 0 ⇔ (x² - 5x - 1)/(x - 2) > 0, raíces (5 ± √29)/2. Revisemos exacto!',
      steps: ['\\frac{3x+1 - x(x-2)}{x-2} < 0'],
    },
  ];
  // Reemplazamos el ítem alson-ineq-rat1 con las raíces exactas (5 ± √29)/2 antes de insertar:
  alsonAnalyticItems[4] = {
    id: 'alson-ineq-rat1',
    subtopic: 'Inecuaciones Racionales (Parcial 2)',
    difficulty: 'Avanzado',
    promptText: 'Resuelve la inecuación racional del Parcial 2: $\\frac{3x + 1}{x - 2} < x$',
    featuredLatex: '\\frac{3x + 1}{x - 2} < x',
    correctText: '((5 - √29)/2, 2) ∪ ((5 + √29)/2, +∞)',
    correctLatex: '\\left(\\frac{5 - \\sqrt{29}}{2},\\; 2\\right) \\cup \\left(\\frac{5 + \\sqrt{29}}{2},\\; +\\infty\\right)',
    acceptedDirect: ['((5-sqrt(29))/2, 2) U ((5+sqrt(29))/2, +inf)'],
    distractors: [
      { text: '(-∞, (5 - √29)/2) ∪ (2, (5 + √29)/2)', latex: '\\left(-\\infty,\\; \\frac{5 - \\sqrt{29}}{2}\\right) \\cup \\left(2,\\; \\frac{5 + \\sqrt{29}}{2}\\right)' },
      { text: '(2, (5 + √29)/2)', latex: '\\left(2,\\; \\frac{5 + \\sqrt{29}}{2}\\right)' },
      { text: '(-∞, 2) ∪ (5, +∞)', latex: '(-\\infty,\\; 2) \\cup (5,\\; +\\infty)' },
    ],
    explanation: 'Restamos x: (3x + 1 - x(x - 2))/(x - 2) = (-x² + 5x + 1)/(x - 2) < 0 ⇔ (x² - 5x - 1)/(x - 2) > 0. Las raíces son (5 ± √29)/2 ≈ -0.19 y 5.19; por signos resulta ((5-√29)/2, 2) ∪ ((5+√29)/2, +∞).',
    steps: [
      '\\frac{3x + 1 - x^2 + 2x}{x - 2} < 0 \\iff \\frac{x^2 - 5x - 1}{x - 2} > 0',
      '\\text{Puntos críticos: } x_1 = \\frac{5-\\sqrt{29}}{2},\\; x = 2,\\; x_2 = \\frac{5+\\sqrt{29}}{2}',
    ],
  };

  // Límites Oficiales de Parcial 3 y Reparación
  const alsonLimits: typeof alsonAnalyticItems = [
    {
      id: 'alson-lim-1',
      subtopic: 'Límites al Infinito (Parcial 3)',
      difficulty: 'Avanzado',
      promptText: 'Calcula el siguiente límite cuando $x \\to -\\infty$:',
      featuredLatex: '\\lim_{x \\to -\\infty} \\frac{x + 5e^{-x}}{e^x - 3\\sqrt{|x|}}',
      correctText: '-∞ (el numerador domina como +5e⁻ˣ y el denominador tiende a -∞)',
      acceptedDirect: ['-inf', '-∞'],
      distractors: [
        { text: '0 (porque eˣ tiende a 0)' },
        { text: '+∞' },
        { text: '-5/3' },
      ],
      explanation: 'Cuando $x \\to -\\infty$, $e^{-x} \\to +\\infty$ (exponencial domina a $|x|$), $e^x \\to 0$ y $-3\\sqrt{|x|} \\to -\\infty$. Al dividir $+5e^{-x}$ entre $-3\\sqrt{|x|}$, la exponencial crece más rápido que la potencia con signo negativo: resultado $-\\infty$.',
      steps: [
        'x \\to -\\infty \\implies u = -x \\to +\\infty',
        '\\lim_{u \\to +\\infty} \\frac{-u + 5e^u}{e^{-u} - 3\\sqrt{u}} = -\\infty',
      ],
    },
    {
      id: 'alson-lim-2',
      subtopic: 'Límites Acotados (Parcial 3)',
      difficulty: 'Intermedio',
      promptText: 'Evalúa el límite usando acotación de $\\cos(x)$ y $\\sin(x)$:',
      featuredLatex: '\\lim_{x \\to \\infty} \\frac{x^{7/2}\\cos(x)}{\\sin(x) + x^6}',
      correctText: '0',
      acceptedDirect: ['0'],
      distractors: [
        { text: '+∞' },
        { text: '1' },
        { text: 'No existe por oscilación' },
      ],
      explanation: 'Dividiendo numerador y denominador por x⁶: el numerador es (cos x)/x^(5/2) → 0 (acotado por ±1/x^(5/2)), y el denominador tiende a 0 + 1 = 1.',
      steps: [
        '\\left|\\frac{x^{7/2}\\cos(x)}{\\sin(x) + x^6}\\right| \\le \\frac{1}{x^{5/2} \\cdot (1 - 1/x^6)} \\xrightarrow{x \\to \\infty} 0',
      ],
    },
    {
      id: 'alson-lim-3',
      subtopic: 'Indeterminación 0/0 (Parcial 3)',
      difficulty: 'Básico',
      promptText: 'Calcula el límite racional del Parcial 3:',
      featuredLatex: '\\lim_{x \\to 2} \\frac{x^2 - 4}{4x^2 + 4x - 24}',
      correctText: '1/5',
      correctLatex: '\\frac{1}{5}',
      acceptedDirect: ['1/5', '0.2'],
      distractors: [
        { text: '0', latex: '0' },
        { text: '4/5', latex: '\\frac{4}{5}' },
        { text: 'No existe', latex: '\\nexists' },
      ],
      explanation: 'Factorizamos: (x - 2)(x + 2) / [4(x - 2)(x + 3)]. Al cancelar (x - 2) y evaluar en x = 2 queda 4 / (4 × 5) = 1/5.',
      steps: [
        '\\frac{(x - 2)(x + 2)}{4(x - 2)(x + 3)} = \\frac{x + 2}{4(x + 3)}',
        '\\text{En } x = 2: \\; \\frac{4}{4 \\cdot 5} = \\frac{1}{5}',
      ],
    },
    {
      id: 'alson-lim-4',
      subtopic: 'Límites Laterales (Parcial 3)',
      difficulty: 'Intermedio',
      promptText: 'Estudia los límites laterales en $x = -3$ de la función racional:',
      featuredLatex: '\\lim_{x \\to -3} \\frac{x + 4}{4x^2 + 4x - 24}',
      correctText: 'No existe (por la izquierda es +∞ y por la derecha es -∞)',
      acceptedDirect: ['no existe'],
      distractors: [
        { text: '+∞ por ambos lados' },
        { text: '-∞ por ambos lados' },
        { text: '1/20' },
      ],
      explanation: 'El denominador es 4(x - 2)(x + 3). Al tender x → -3, el numerador vale +1, pero (x - 2) ≈ -5 y (x + 3) cambia de signo: por -3⁻ es +∞ y por -3⁺ es -∞.',
      steps: [
        '\\lim_{x \\to -3^-} \\frac{1}{4(-5)(0^-)} = +\\infty,\\quad \\lim_{x \\to -3^+} \\frac{1}{4(-5)(0^+)} = -\\infty',
      ],
    },
    {
      id: 'alson-lim-5',
      subtopic: 'Indeterminación 0/0 (Parcial 3 Juego 2)',
      difficulty: 'Básico',
      promptText: 'Evalúa el límite racional:',
      featuredLatex: '\\lim_{x \\to 6} \\frac{4 - x^2}{x^2 - 4x - 12}',
      correctText: 'No existe (±∞: asíntota vertical en x = 6)',
      acceptedDirect: ['no existe'],
      distractors: [
        { text: '-3/4' },
        { text: '1/2' },
        { text: '0' },
      ],
      explanation: 'En x = 6, el numerador vale 4 - 36 = -32 ≠ 0, mientras el denominador (x - 6)(x + 2) se anula: hay asíntota vertical y los laterales divergen a +∞ y -∞.',
      steps: ['\\lim_{x \\to 6^-} \\frac{-32}{0^-} = +\\infty,\\quad \\lim_{x \\to 6^+} \\frac{-32}{0^+} = -\\infty'],
    },
    {
      id: 'alson-lim-6',
      subtopic: 'Indeterminación 0/0 (Parcial 3 Juego 2)',
      difficulty: 'Básico',
      promptText: 'Calcula el límite cuando $x \\to -2$:',
      featuredLatex: '\\lim_{x \\to -2} \\frac{4 - x^2}{x^2 - 4x - 12}',
      correctText: '-1/2',
      correctLatex: '-\\frac{1}{2}',
      acceptedDirect: ['-1/2', '-0.5'],
      distractors: [
        { text: '1/2', latex: '\\frac{1}{2}' },
        { text: '-1/4', latex: '-\\frac{1}{4}' },
        { text: '0', latex: '0' },
      ],
      explanation: 'Factorizando: -(x - 2)(x + 2) / [(x - 6)(x + 2)] = -(x - 2)/(x - 6). En x = -2 resulta -(-4)/(-8) = -1/2.',
      steps: ['\\frac{-(x-2)(x+2)}{(x-6)(x+2)} \\xrightarrow{x \\to -2} \\frac{-(-4)}{-8} = -\\frac{1}{2}'],
    },
    {
      id: 'alson-lim-7',
      subtopic: 'Indeterminación 0/0 (Parcial 3 Juego 3)',
      difficulty: 'Básico',
      promptText: 'Calcula el límite del Parcial 3 (Recuperación):',
      featuredLatex: '\\lim_{x \\to 3} \\frac{x^2 - 9}{x^2 - 8x + 15}',
      correctText: '-3',
      acceptedDirect: ['-3'],
      distractors: [
        { text: '3' },
        { text: '0' },
        { text: '-3/2' },
      ],
      explanation: '(x - 3)(x + 3) / [(x - 3)(x - 5)] = (x + 3)/(x - 5). Evaluando en x = 3: 6 / (-2) = -3.',
      steps: ['\\frac{(x-3)(x+3)}{(x-3)(x-5)} \\xrightarrow{x \\to 3} \\frac{3+3}{3-5} = -3'],
    },
    {
      id: 'alson-lim-8',
      subtopic: 'Límites Trigonométricos (Reparación)',
      difficulty: 'Básico',
      promptText: 'Calcula los valores exactos de $\\lim_{x \\to \\infty} \\frac{x\\sin(x)}{1 + x^2}$ y $\\lim_{x \\to \\pi} \\frac{x\\sin(x)}{1 + x^2}$:',
      featuredLatex: '\\frac{x\\sin(x)}{1 + x^2}',
      correctText: 'Ambos valen 0 (el primero por acotación y el segundo por sustitución directa: sin(π) = 0)',
      acceptedDirect: ['0', '0 y 0'],
      distractors: [
        { text: '1 y 0' },
        { text: 'No existe y 0' },
        { text: '0 y π/(1+π²)' },
      ],
      explanation: 'Cuando x → ∞, |x sin(x)/(1+x²)| ≤ |x|/(1+x²) → 0. En x = π es continua y sin(π) = 0, dando 0.',
      steps: ['\\lim_{x \\to \\infty} \\frac{x\\sin x}{1+x^2} = 0,\\quad \\frac{\\pi\\sin\\pi}{1+\\pi^2} = 0'],
    },
  ];

  // Derivadas Compuestas y Recta Tangente (Cap. 10 Alson)
  const alsonDerivatives: typeof alsonAnalyticItems = [
    {
      id: 'alson-der-arcsin-cancel',
      subtopic: 'Derivadas Compuestas (Parcial 3)',
      difficulty: 'Intermedio',
      promptText: 'Simplifica antes de derivar y calcula la derivada exacta de:',
      featuredLatex: '\\Big(\\sin\\big(\\arcsin[\\cos(x) + x\\tan(x)]\\big)\\Big)\'',
      correctText: '-sin(x) + tan(x) + x sec²(x)',
      correctLatex: '-\\sin(x) + \\tan(x) + x\\sec^2(x)',
      acceptedDirect: ['-sin(x)+tan(x)+x*sec^2(x)'],
      distractors: [
        { text: 'cos(x) + sec²(x)', latex: '\\cos(x) + \\sec^2(x)' },
        { text: '-sin(x) + x sec²(x)', latex: '-\\sin(x) + x\\sec^2(x)' },
        { text: 'cos(cos(x) + x tan(x))', latex: '\\cos(\\cos(x) + x\\tan(x))' },
      ],
      explanation: 'Como sin(arcsin(u)) = u en su dominio, derivamos directamente u = cos(x) + x·tan(x) aplicando la regla del producto.',
      steps: [
        '\\sin(\\arcsin(u)) = u = \\cos(x) + x\\tan(x)',
        'u\' = -\\sin(x) + \\tan(x) + x\\sec^2(x)',
      ],
    },
    {
      id: 'alson-der-tan-line-cos',
      subtopic: 'Recta Tangente en Radianes (Parcial 3)',
      difficulty: 'Intermedio',
      promptText: 'Calcula la ecuación de la recta tangente a $f(x) = \\cos(x + 2)$ en el punto $(4, \\cos(6))$ (en radianes):',
      featuredLatex: 'f(x) = \\cos(x + 2) \\quad \\text{en } P(4, \\cos(6))',
      correctText: 'y = -sin(6)(x - 4) + cos(6)',
      correctLatex: 'y = -\\sin(6)(x - 4) + \\cos(6)',
      acceptedDirect: ['y=-sin(6)(x-4)+cos(6)'],
      distractors: [
        { text: 'y = sin(6)(x - 4) + cos(6)', latex: 'y = \\sin(6)(x - 4) + \\cos(6)' },
        { text: 'y = -cos(6)(x - 4) + sin(6)', latex: 'y = -\\cos(6)(x - 4) + \\sin(6)' },
        { text: 'y = -sin(4)(x - 4) + cos(6)', latex: 'y = -\\sin(4)(x - 4) + \\cos(6)' },
      ],
      explanation: 'La derivada es f\'(x) = -sin(x + 2), por lo que la pendiente en x = 4 es m = f\'(4) = -sin(6).',
      steps: ['f\'(x) = -\\sin(x + 2) \\implies m = -\\sin(6)', 'y - \\cos(6) = -\\sin(6)(x - 4)'],
    },
    {
      id: 'alson-der-parallel',
      subtopic: 'Recta Tangente Paralela (Parcial 3 Juego 3)',
      difficulty: 'Intermedio',
      promptText: 'Halla el punto $P$ de la curva $y = x^2 - 5$ donde su recta tangente es paralela a la recta $y = 3x + 2$:',
      featuredLatex: 'f(x) = x^2 - 5 \\parallel y = 3x + 2',
      correctText: 'P(3/2, -11/4)',
      correctLatex: 'P\\left(\\frac{3}{2},\\; -\\frac{11}{4}\\right)',
      acceptedDirect: ['(3/2, -11/4)', '(1.5, -2.75)'],
      distractors: [
        { text: 'P(3, 4)', latex: 'P(3,\\; 4)' },
        { text: 'P(3/2, 9/4)', latex: 'P\\left(\\frac{3}{2},\\; \\frac{9}{4}\\right)' },
        { text: 'P(-3/2, -11/4)', latex: 'P\\left(-\\frac{3}{2},\\; -\\frac{11}{4}\\right)' },
      ],
      explanation: 'Dos rectas paralelas tienen igual pendiente: f\'(x) = 2x = 3 ⇒ x = 3/2. Sustituyendo: y = (3/2)² - 5 = 9/4 - 20/4 = -11/4.',
      steps: ['f\'(x) = 2x = 3 \\implies x = \\frac{3}{2}', 'f\\left(\\frac{3}{2}\\right) = \\frac{9}{4} - 5 = -\\frac{11}{4}'],
    },
    {
      id: 'alson-der-abs-def',
      subtopic: 'No Derivabilidad por Definición (Parcial 3)',
      difficulty: 'Avanzado',
      promptText: 'Al estudiar la derivada de $f(x) = |x - 2|$ por definición en $x = 2$, ¿qué muestran los límites laterales del cociente incremental?',
      featuredLatex: '\\lim_{h \\to 0} \\frac{|(2 + h) - 2| - |2 - 2|}{h} = \\lim_{h \\to 0} \\frac{|h|}{h}',
      correctText: 'Por la derecha vale +1 y por la izquierda vale -1; no es derivable en x = 2.',
      acceptedDirect: ['+1 y -1', 'no existe'],
      distractors: [
        { text: 'Ambos límites laterales valen 0.' },
        { text: 'Ambos límites laterales valen +1.' },
        { text: 'La función tampoco es continua en x = 2.' },
      ],
      explanation: 'Es continua en x = 2, pero presenta un pico angular: |h|/h → +1 si h → 0⁺ y → -1 si h → 0⁻.',
      steps: ['f\'_+(2) = +1,\\quad f\'_-(2) = -1 \\implies f\'_+(2) \\neq f\'_-(2)'],
    },
    {
      id: 'alson-der-order4',
      subtopic: 'Derivadas Sucesivas (Parcial 3 Juego 2)',
      difficulty: 'Intermedio',
      promptText: 'Sea $f(x) = \\frac{1}{x}$. ¿Cuál es la cuarta derivada $f^{(iv)}(x)$?',
      featuredLatex: 'f(x) = x^{-1} \\implies f^{(iv)}(x) = ?',
      correctText: '24 / x⁵',
      correctLatex: '\\frac{24}{x^5}',
      acceptedDirect: ['24/x^5'],
      distractors: [
        { text: '-24 / x⁵', latex: '-\\frac{24}{x^5}' },
        { text: '6 / x⁴', latex: '\\frac{6}{x^4}' },
        { text: '120 / x⁶', latex: '\\frac{120}{x^6}' },
      ],
      explanation: 'f\'(x) = -x⁻², f\'\'(x) = 2x⁻³, f\'\'\'(x) = -6x⁻⁴, f^(iv)(x) = +24x⁻⁵ = 24/x⁵.',
      steps: ['f\' = -x^{-2},\\; f\'\' = 2x^{-3},\\; f\'\'\' = -6x^{-4},\\; f^{(iv)} = \\frac{24}{x^5}'],
    },
  ];

  [...alsonAnalyticItems, ...alsonLimits, ...alsonDerivatives].forEach((item) => {
    const seed = hashSeed(item.id);
    const { options, correctOptionId } = buildFourOptions(
      { text: item.correctText, latex: item.correctLatex },
      item.distractors,
      seed
    );
    variants.push({
      id: item.id,
      seed,
      domain: 'FUNCTIONS_ANALYSIS',
      subject: 'Matemática',
      subtopic: item.subtopic,
      microSkillId: `func:${item.id}`,
      difficulty: item.difficulty,
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: item.promptText,
      featuredLatex: item.featuredLatex,
      options,
      correctOptionId,
      acceptedDirectAnswers: item.acceptedDirect,
      explanationText: item.explanation,
      stepByStepLatex: item.steps,
      sourcePackId,
    });
  });

  // Variantes paramétricas extra de |ax + b| < r <=> (x1, x2) (24 variantes)
  const intervalCenters = [-2, -1, 0, 1, 2, 3];
  const intervalRadii = [1, 2, 3, 4];
  intervalCenters.forEach((c) => {
    intervalRadii.forEach((r, rIdx) => {
      const a = 2;
      const b = -2 * c;
      const rhs = 2 * r;
      const left = c - r;
      const right = c + r;
      const ineqLatex = `|2x ${formatSignedTerm(b)}| < ${rhs}`;
      const ansInterval = formatInterval(false, String(left), String(right), false, intervalStyle);
      const seed = hashSeed(`alson-param-abs-${c}-${r}`);
      const candidateDistractors = [
        formatInterval(false, String(left - 1), String(right + 1), false, intervalStyle),
        formatInterval(false, String(-right), String(right), false, intervalStyle),
        formatInterval(false, String(left), String(right + 2), false, intervalStyle),
        formatInterval(true, String(left), String(right), true, intervalStyle),
        formatInterval(false, String(left - 2), String(right), false, intervalStyle),
      ].filter((d) => d !== ansInterval);
      const [d1, d2, d3] = Array.from(new Set(candidateDistractors)).slice(0, 3);

      const { options, correctOptionId } = buildFourOptions(
        { text: '', latex: ansInterval },
        [
          { text: '', latex: d1 },
          { text: '', latex: d2 },
          { text: '', latex: d3 },
        ],
        seed
      );

      variants.push({
        id: `alson-abs-p-${c + 3}-${rIdx}`,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Inecuaciones con Módulo (Alson)',
        microSkillId: 'func:ineq:abs_parametric',
        difficulty: 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Resuelve la inecuación con valor absoluto expresando su solución como intervalo:',
        featuredLatex: ineqLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [`(${left}, ${right})`],
        explanationText: `Dividiendo entre ${a} obtenemos |x - (${c})| < ${r}, es decir distancia menor que ${r} alrededor de ${c}: (${left}, ${right}).`,
        stepByStepLatex: [ineqLatex, `-${rhs} < 2x ${formatSignedTerm(b)} < ${rhs}`, `x \\in ${ansInterval}`],
        sourcePackId,
      });
    });
  });

  // Variantes paramétricas extra de límites racionales 0/0 (25 variantes)
  const rootsA = [-3, -2, -1, 1, 2];
  const rootsB = [-4, 3, 4, 5, 6];
  rootsA.forEach((r1, i) => {
    rootsB.forEach((r2, j) => {
      if (r1 === r2 || r1 === -r1) return;
      // lim_{x -> r1} (x^2 - r1^2) / ((x - r1)(x - r2)) = 2*r1 / (r1 - r2)
      const numVal = 2 * r1;
      const denVal = r1 - r2;
      const valNum = numVal / denVal;
      const cleanStr = Number.isInteger(valNum) ? String(valNum) : `${numVal}/${denVal}`;
      const bCoeff = -(r1 + r2);
      const cCoeff = r1 * r2;
      const denomLatex = `x^2 ${formatSignedTerm(bCoeff) ? `${bCoeff === 1 ? '+ x' : bCoeff === -1 ? '- x' : `${formatSignedTerm(bCoeff)}x`}` : ''} ${formatSignedTerm(cCoeff)}`.trim();
      const limLatex = `\\lim_{x \\to ${r1}} \\frac{x^2 - ${r1 * r1}}{${denomLatex}}`;
      const seed = hashSeed(`alson-lim-p-${i}-${j}`);

      const dCandidates = [
        String(Number((valNum + 1).toFixed(2))),
        String(Number((valNum - 1).toFixed(2))),
        '0',
        String(Number((-valNum).toFixed(2))),
      ].filter((x) => x !== cleanStr);

      const { options, correctOptionId } = buildFourOptions(
        { text: cleanStr },
        Array.from(new Set(dCandidates)).slice(0, 3).map((d) => ({ text: d })),
        seed
      );

      variants.push({
        id: `alson-lim-p-${i}-${j}`,
        seed,
        domain: 'FUNCTIONS_ANALYSIS',
        subject: 'Matemática',
        subtopic: 'Límites Racionales 0/0 (Alson)',
        microSkillId: 'func:limits:rational_00',
        difficulty: 'Intermedio',
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: 'Factoriza numerador y denominador para levantar la indeterminación $0/0$:',
        featuredLatex: limLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [cleanStr],
        explanationText: `Al cancelar (x ${formatSignedTerm(-r1)}) queda (x ${formatSignedTerm(r1)}) / (x ${formatSignedTerm(-r2)}). En x = ${r1} vale ${numVal}/${denVal} = ${cleanStr}.`,
        stepByStepLatex: [limLatex, `\\text{Resultado simplificado: } ${cleanStr}`],
        sourcePackId,
      });
    });
  });

  return variants;
}

/**
 * Genera el banco de lectura e interpretación de Gráficas en el Plano Cartesiano (~160+ variantes).
 */
export function generateCartesianGraphVariants(sourcePackId: string): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  PARAMETRIC_CATALOG.forEach(({ spec, difficulty }, idx) => {
    const idSuffix = String(idx + 1).padStart(3, '0');
    const correctLatex = formatFunctionLatex(spec);

    // -------------------------------------------------------------------------
    // 1. Gráfica en el Plano -> Identificar la Ecuación Exacta f(x)
    // -------------------------------------------------------------------------
    {
      const seed = hashSeed(`cart-eq-${idx}`);
      const candidateSpecs: ParametricFunctionSpec[] = [
        // Error clásico de signo en traslación horizontal (x + h vs x - h)
        { ...spec, h: spec.h !== 0 ? -spec.h : 2 },
        // Error de signo en traslación vertical
        { ...spec, k: spec.k !== 0 ? -spec.k : 2 },
        // Error de reflexión vertical (-a)
        { ...spec, a: -spec.a },
        // Intercambio h <-> k
        { ...spec, h: spec.k, k: spec.h },
      ];

      const distractorLatexList = Array.from(
        new Set(candidateSpecs.map((s) => formatFunctionLatex(s)).filter((l) => l !== correctLatex))
      ).slice(0, 3);

      const { options, correctOptionId } = buildFourOptions(
        { text: '', latex: correctLatex },
        distractorLatexList.map((l) => ({ text: '', latex: l })),
        seed
      );

      const scene = buildCartesianSceneForSpec(spec, {
        includeBaseReference: idx % 2 === 1,
      });

      variants.push({
        id: `cart-eq-${idSuffix}`,
        seed,
        domain: 'CARTESIAN_GRAPHS',
        subject: 'Matemática',
        subtopic: `Gráfica → Ecuación (${spec.family})`,
        microSkillId: `cart:${spec.family.toLowerCase()}:equation`,
        difficulty,
        interactionKind: 'MULTIPLE_CHOICE',
        promptText:
          idx % 2 === 1
            ? 'Observa la gráfica transformada en azul (respecto a la elemental punteada $f_0$) e identifica su ecuación exacta:'
            : 'Observa la curva representada en el plano cartesiano e identifica su regla de correspondencia $f(x)$:',
        featuredLatex: undefined,
        cartesianScene: scene,
        options,
        correctOptionId,
        acceptedDirectAnswers: [correctLatex],
        explanationText: `Al leer los desplazamientos desde el origen ($h = ${spec.h}$ en X, $k = ${spec.k}$ en Y) y la orientación ($a = ${spec.a}$), la ecuación corresponde exactamente a $${correctLatex}$.`,
        stepByStepLatex: [
          `\\text{Desplazamiento horizontal: } h = ${spec.h} \\Rightarrow (${formatShiftInsideX(spec.h)})`,
          `\\text{Desplazamiento vertical: } k = ${spec.k}`,
          correctLatex,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 2. Identificación Interactiva de Punto Notable en el Plano (Vértice / Origen / Asíntota)
    // -------------------------------------------------------------------------
    if (
      (spec.family === 'QUADRATIC' ||
        spec.family === 'ABSOLUTE' ||
        spec.family === 'RADICAL' ||
        spec.family === 'RATIONAL') &&
      idx % 4 === 0 &&
      Math.abs(spec.h) <= 5 &&
      Math.abs(spec.k) <= 5
    ) {
      const seed = hashSeed(`cart-pt-${idx}`);
      const targetPt = { x: spec.h, y: spec.k };
      const correctPtText = `(${targetPt.x}, ${targetPt.y})`;

      const ptCandidates = [
        `(${-targetPt.x}, ${targetPt.y})`,
        `(${targetPt.x}, ${-targetPt.y})`,
        `(${targetPt.y}, ${targetPt.x})`,
        `(${targetPt.x + 1}, ${targetPt.y - 1})`,
      ].filter((p) => p !== correctPtText);

      const uniquePts = Array.from(new Set(ptCandidates)).slice(0, 3);
      const { options, correctOptionId } = buildFourOptions(
        { text: correctPtText },
        uniquePts.map((p) => ({ text: p })),
        seed
      );

      const promptLabel =
        spec.family === 'RATIONAL'
          ? 'Marca en el plano cartesiano (o selecciona) el **centro de simetría / cruce de asíntotas** de la hipérbola:'
          : spec.family === 'RADICAL'
            ? 'Marca en el plano cartesiano el **punto de arranque** de la curva radical:'
            : 'Marca en el plano cartesiano las coordenadas del **vértice** de la gráfica:';

      variants.push({
        id: `cart-pt-${idSuffix}`,
        seed,
        domain: 'CARTESIAN_GRAPHS',
        subject: 'Matemática',
        subtopic: 'Lectura e Interacción en el Plano',
        microSkillId: `cart:${spec.family.toLowerCase()}:notable_point`,
        difficulty: 'Básico',
        interactionKind: 'CARTESIAN_INTERACTIVE',
        promptText: promptLabel,
        featuredLatex: correctLatex,
        cartesianScene: buildCartesianSceneForSpec(spec, {
          hideMarkers: true,
          interactiveTargetPoint: { x: targetPt.x, y: targetPt.y, tolerance: 0.7 },
        }),
        options,
        correctOptionId,
        acceptedDirectAnswers: [correctPtText, `${targetPt.x},${targetPt.y}`],
        explanationText: `La coordenada clave del desplazamiento se lee directamente como (h, k) = (${targetPt.x}, ${targetPt.y}).`,
        stepByStepLatex: [
          correctLatex,
          `h = ${targetPt.x}, \\quad k = ${targetPt.y} \\Rightarrow (h, k) = ${correctPtText}`,
        ],
        sourcePackId,
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 3. Lectura de Asíntotas desde gráfica racional (16 variantes extra)
  // ---------------------------------------------------------------------------
  const rationalList = shuffleDeterministic(
    PARAMETRIC_CATALOG.filter((item) => item.spec.family === 'RATIONAL'),
    hashSeed('cart-asym-batch')
  ).slice(0, 16);

  rationalList.forEach(({ spec }, idx) => {
    const seed = hashSeed(`cart-asym-${idx}`);
    const correctAsym = `x = ${spec.h},\\; y = ${spec.k}`;
    const asymCandidates = [
      `x = ${-spec.h},\\; y = ${spec.k}`,
      `x = ${spec.h},\\; y = ${-spec.k}`,
      `x = ${spec.k},\\; y = ${spec.h}`,
      `x = ${spec.h + 1},\\; y = ${spec.k - 1}`,
    ].filter((a) => a !== correctAsym);

    const uniqueAsym = Array.from(new Set(asymCandidates)).slice(0, 3);
    const { options, correctOptionId } = buildFourOptions(
      { text: '', latex: correctAsym },
      uniqueAsym.map((a) => ({ text: '', latex: a })),
      seed
    );

    variants.push({
      id: `cart-asym-${String(idx + 1).padStart(3, '0')}`,
      seed,
      domain: 'CARTESIAN_GRAPHS',
      subject: 'Matemática',
      subtopic: 'Asíntotas en el Plano',
      microSkillId: 'cart:rational:asymptotes',
      difficulty: 'Intermedio',
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: 'Observa las rectas punteadas que guían las ramas de la hipérbola. ¿Cuáles son sus **asíntotas vertical y horizontal**?',
      cartesianScene: buildCartesianSceneForSpec(spec),
      options,
      correctOptionId,
      acceptedDirectAnswers: [`x=${spec.h}, y=${spec.k}`],
      explanationText: `La asíntota vertical se ubica donde se anula el denominador (x = ${spec.h}) y la horizontal corresponde al desplazamiento vertical (y = ${spec.k}).`,
      stepByStepLatex: [
        formatFunctionLatex(spec),
        `\\text{Asíntota vertical: } x = ${spec.h}`,
        `\\text{Asíntota horizontal: } y = ${spec.k}`,
      ],
      sourcePackId,
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Curvas Compuestas, Caminos y Función a Trozos de Juego_de_Parciales.pdf
  // ---------------------------------------------------------------------------
  const compositeGraphVariants: Array<{
    id: string;
    subtopic: string;
    difficulty: MasteryDifficulty;
    promptText: string;
    featuredLatex?: string;
    scene: CartesianSceneSpec;
    correctText: string;
    correctLatex?: string;
    acceptedDirect?: string[];
    distractors: Array<{ text: string; latex?: string }>;
    explanation: string;
    steps: string[];
  }> = [
    {
      id: 'cart-alson-ln-1-plus-1x',
      subtopic: 'Curvas Compuestas (Parcial 2 Alson)',
      difficulty: 'Avanzado',
      promptText: 'Observa la curva oficial $\\mathrm{Ln}\\big(|1 + \\frac{1}{x}|\\big)$. ¿Cuáles son sus **asíntotas verticales** y su único **corte con el eje $X$**?',
      featuredLatex: 'f(x) = \\mathrm{Ln}\\left(\\left|1 + \\frac{1}{x}\\right|\\right)',
      scene: {
        xRange: [-6, 6],
        yRange: [-5, 5],
        gridStep: 1,
        curves: [
          {
            id: 'ln-abs-curve',
            color: '#0F52BA',
            segments: sampleArbitraryFunction(
              (x) => {
                if (Math.abs(x) < 0.06 || Math.abs(x + 1) < 0.06) return null;
                return Math.log(Math.abs(1 + 1 / x));
              },
              [-6, 6],
              [-5.5, 5.5]
            ),
          },
        ],
        asymptotes: [
          { axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' },
          { axis: 'x', value: -1, label: 'x = -1', color: '#ef4444' },
          { axis: 'y', value: 0, label: 'y = 0', color: '#f59e0b' },
        ],
        markers: [{ id: 'x-cut', x: -0.5, y: 0, filled: true, label: '(-1/2, 0)', color: '#10b981' }],
      },
      correctText: 'Asíntotas verticales x = 0, x = -1; corte con X en (-1/2, 0)',
      acceptedDirect: ['-1/2', '(-0.5, 0)'],
      distractors: [
        { text: 'Asíntota vertical x = -1 únicamente; corte con X en (1/2, 0)' },
        { text: 'Asíntotas verticales x = 0, x = 1; sin corte con el eje X' },
        { text: 'Asíntota vertical x = 0; corte con Y en (0, 1)' },
      ],
      explanation: '1 + 1/x = 0 en x = -1 y se indefine en x = 0 (ambas asíntotas verticales donde |1+1/x| → 0 o +∞). Corta al eje X cuando |1 + 1/x| = 1: 1 + 1/x = -1 ⇒ x = -1/2.',
      steps: [
        '1 + \\frac{1}{x} = 0 \\implies x = -1\\; (\\text{AV});\\quad x = 0\\; (\\text{AV})',
        '\\left|1 + \\frac{1}{x}\\right| = 1 \\implies 1 + \\frac{1}{x} = -1 \\implies x = -\\frac{1}{2}',
      ],
    },
    {
      id: 'cart-alson-exp-abs-3',
      subtopic: 'Curvas Compuestas (Reparación Alson)',
      difficulty: 'Avanzado',
      promptText: 'Estudia la gráfica de $f(x) = e^{\\frac{1}{|x| - 3}}$. ¿Cuál es su **corte con el eje $Y$** y dónde están sus **asíntotas verticales**?',
      featuredLatex: 'f(x) = e^{\\frac{1}{|x| - 3}}',
      scene: {
        xRange: [-6, 6],
        yRange: [-2, 6],
        gridStep: 1,
        curves: [
          {
            id: 'exp-abs-curve',
            color: '#0F52BA',
            segments: sampleArbitraryFunction(
              (x) => {
                const den = Math.abs(x) - 3;
                if (Math.abs(den) < 0.08) return null;
                return Math.exp(1 / den);
              },
              [-6, 6],
              [-2.5, 6.5]
            ),
          },
        ],
        asymptotes: [
          { axis: 'x', value: -3, label: 'x = -3', color: '#ef4444' },
          { axis: 'x', value: 3, label: 'x = 3', color: '#ef4444' },
          { axis: 'y', value: 1, label: 'y = 1', color: '#f59e0b' },
        ],
        markers: [{ id: 'y-cut', x: 0, y: Math.exp(-1 / 3), filled: true, label: '(0, e⁻¹/³)', color: '#10b981' }],
      },
      correctText: 'Corte con Y en (0, e⁻¹/³); asíntotas verticales x = ±3 y horizontal y = 1',
      acceptedDirect: ['e^(-1/3)'],
      distractors: [
        { text: 'Corte con Y en (0, 1); asíntota vertical únicamente en x = 3' },
        { text: 'Corte con X en (3, 0); asíntota horizontal y = 0' },
        { text: 'Corte con Y en (0, e³); asíntota vertical x = ±3' },
      ],
      explanation: 'En x = 0 se obtiene f(0) = e^(1/-3) = e^(-1/3). El exponente diverge en |x| = 3 (AV: x = ±3) y tiende a 0 cuando |x| → ∞ (AH: y = e⁰ = 1).',
      steps: [
        'f(0) = e^{-1/3} \\approx 0.72,\\quad |x| - 3 = 0 \\implies x = \\pm 3',
        '\\lim_{|x| \\to \\infty} e^{\\frac{1}{|x|-3}} = e^0 = 1',
      ],
    },
    {
      id: 'cart-alson-piecewise-p3',
      subtopic: 'Discontinuidad y Derivabilidad (Parcial 3)',
      difficulty: 'Avanzado',
      promptText: 'Para la función a trozos del Parcial 3 ($x-1$ en $[-1,0)$, $x^2$ en $[0,1]$, $x$ en $(1,2]$), observa la gráfica y responde qué ocurre en $x = 0$ y $x = 1$:',
      featuredLatex: 'f(x) = \\begin{cases} x - 1 & x \\in [-1, 0) \\\\ x^2 & x \\in [0, 1] \\\\ x & x \\in (1, 2] \\end{cases}',
      scene: {
        xRange: [-2, 3],
        yRange: [-3, 3],
        gridStep: 1,
        curves: [
          {
            id: 'pw-1',
            color: '#0F52BA',
            segments: sampleArbitraryFunction((x) => (x >= -1 && x < 0 ? x - 1 : null), [-2, 3], [-3, 3], 0.04),
          },
          {
            id: 'pw-2',
            color: '#0F52BA',
            segments: sampleArbitraryFunction((x) => (x >= 0 && x <= 1 ? x * x : null), [-2, 3], [-3, 3], 0.04),
          },
          {
            id: 'pw-3',
            color: '#0F52BA',
            segments: sampleArbitraryFunction((x) => (x > 1 && x <= 2 ? x : null), [-2, 3], [-3, 3], 0.04),
          },
        ],
        asymptotes: [],
        markers: [
          { id: 'm0-open', x: 0, y: -1, filled: false, label: '(0, -1)', color: '#ef4444' },
          { id: 'm0-closed', x: 0, y: 0, filled: true, label: '(0, 0)', color: '#0F52BA' },
          { id: 'm1-corner', x: 1, y: 1, filled: true, label: '(1, 1)', color: '#f59e0b' },
        ],
      },
      correctText: 'Ruptura no evitable en x = 0; continua pero NO derivable en x = 1 (pico angular)',
      acceptedDirect: ['x=0 ruptura, x=1 continua no derivable'],
      distractors: [
        { text: 'Discontinuidad evitable en x = 0 y derivable en x = 1' },
        { text: 'Continua en todo [-1, 2] y no derivable en x = 0' },
        { text: 'Ruptura no evitable en x = 1 y continua en x = 0' },
      ],
      explanation: 'En x = 0 los límites laterales difieren (-1 vs 0), generando salto no evitable. En x = 1 coincide el valor y ambos límites (1), pero las derivadas laterales difieren: 2(1) = 2 ≠ 1.',
      steps: [
        'x = 0: \\lim_{x \\to 0^-} f = -1 \\neq \\lim_{x \\to 0^+} f = 0 \\; (\\text{salto})',
        'x = 1: f\'_-(1) = 2 \\neq f\'_+(1) = 1 \\; (\\text{continua, no derivable})',
      ],
    },
    {
      id: 'cart-alson-camino-bisectriz',
      subtopic: 'Camino de la Inversa y Compuesta (Parcial 1)',
      difficulty: 'Intermedio',
      promptText: 'En el método de Pedro Alson con la recta identidad $y = x$ (punteada), si partimos de $a$ verticalmente hasta $g$, luego horizontal hasta $y = x$, subimos hasta $f$ y regresamos horizontal hasta $y = x$ para bajar a $h$, ¿qué camino representa?',
      featuredLatex: 'a \\xrightarrow{g} g(a) \\xrightarrow{y=x} g(a) \\xrightarrow{f} f(g(a)) \\xrightarrow{y=x} \\dots',
      scene: {
        xRange: [-4, 5],
        yRange: [-4, 5],
        gridStep: 1,
        curves: [
          {
            id: 'bisectriz',
            color: '#94a3b8',
            dashed: true,
            segments: sampleArbitraryFunction((x) => x, [-4, 5], [-4, 5]),
          },
          {
            id: 'curva-g',
            color: '#0F52BA',
            segments: sampleArbitraryFunction((x) => 0.5 * x + 1, [-4, 5], [-4, 5]),
          },
          {
            id: 'curva-f',
            color: '#10b981',
            segments: sampleArbitraryFunction((x) => 0.35 * x * x - 1, [-4, 5], [-4, 5]),
          },
        ],
        asymptotes: [],
        markers: [{ id: 'pt-a', x: 2, y: 0, filled: true, label: 'a', color: '#ef4444' }],
      },
      correctText: 'La composición directa h(f(g(a))) (cada ida a y = x transfiere la salida como nueva entrada)',
      acceptedDirect: ['h(f(g(a)))'],
      distractors: [
        { text: 'La inversa compuesta g⁻¹(f⁻¹(h⁻¹(a)))' },
        { text: 'El producto h(a) · f(a) · g(a)' },
        { text: 'La suma h(a) + f(a) + g(a)' },
      ],
      explanation: 'Ir verticalmente a una curva evalúa la función directa; reflejar horizontalmente sobre y = x convierte la ordenada obtenida en la nueva abscisa para evaluar la siguiente curva.',
      steps: ['\\text{Vertical a curva} = \\text{evaluar } f(x);\\quad \\text{Horizontal a } y = x = \\text{transferir entrada}'],
    },
  ];

  compositeGraphVariants.forEach((cg) => {
    const seed = hashSeed(cg.id);
    const { options, correctOptionId } = buildFourOptions(
      { text: cg.correctText, latex: cg.correctLatex },
      cg.distractors,
      seed
    );
    variants.push({
      id: cg.id,
      seed,
      domain: 'CARTESIAN_GRAPHS',
      subject: 'Matemática',
      subtopic: cg.subtopic,
      microSkillId: `cart:${cg.id}`,
      difficulty: cg.difficulty,
      interactionKind: 'MULTIPLE_CHOICE',
      promptText: cg.promptText,
      featuredLatex: cg.featuredLatex,
      cartesianScene: cg.scene,
      options,
      correctOptionId,
      acceptedDirectAnswers: cg.acceptedDirect ?? [cg.correctText],
      explanationText: cg.explanation,
      stepByStepLatex: cg.steps,
      sourcePackId,
    });
  });

  return variants;
}

/**
 * Banco de 8 Curvas Compuestas Paso a Paso de Juego_de_Parciales.pdf (Pedro Alson)
 * para el laboratorio interactivo AlsonStepByStepGrapher.tsx.
 */
export const ALSON_STEP_BY_STEP_CURVES: readonly AlsonCompositeCurveSpec[] = [
  {
    id: 'alson-stage-ln-abs-1-1x',
    title: 'Ln(|1 + 1/x|)',
    sourceLabel: 'Parcial 2 · Juego 1 (4 Ptos)',
    finalFormulaLatex: 'f(x) = \\mathrm{Ln}\\left(\\left|1 + \\frac{1}{x}\\right|\\right)',
    cutsSummary: 'Sin corte con el eje Y (AV x = 0). Único corte con X en (-1/2, 0). AV adicionales: x = -1.',
    stages: [
      {
        stageTitle: 'Etapa 1: Tecla elemental 1/x',
        transformNotation: 'g_1(x) = \\frac{1}{x}',
        formulaLatex: 'y = \\frac{1}{x}',
        analysisNote: 'Hipérbola elemental con asíntotas x = 0 e y = 0.',
        scene: {
          xRange: [-5, 5],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [{ id: 's1', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 / x), [-5, 5], [-5.5, 5.5]) }],
          asymptotes: [{ axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' }, { axis: 'y', value: 0, label: 'y = 0', color: '#f59e0b' }],
          markers: [],
        },
      },
      {
        stageTitle: 'Etapa 2: Traslación vertical T_V(+1)',
        transformNotation: 'T_V(+1)(g_1) = 1 + \\frac{1}{x}',
        formulaLatex: 'y = 1 + \\frac{1}{x}',
        analysisNote: 'Sube 1 unidad: la asíntota horizontal pasa a y = 1 y corta el eje X en (-1, 0).',
        scene: {
          xRange: [-5, 5],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [
            { id: 'prev', color: '#94a3b8', dashed: true, segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 / x), [-5, 5], [-5.5, 5.5]) },
            { id: 's2', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 + 1 / x), [-5, 5], [-5.5, 5.5]) },
          ],
          asymptotes: [{ axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' }, { axis: 'y', value: 1, label: 'y = 1', color: '#f59e0b' }],
          markers: [{ id: 'c1', x: -1, y: 0, filled: true, label: '(-1, 0)', color: '#0F52BA' }],
        },
      },
      {
        stageTitle: 'Etapa 3: Valor absoluto exterior |·|',
        transformNotation: 'T_{|\\cdot|}(g_2) = \\left|1 + \\frac{1}{x}\\right|',
        formulaLatex: 'y = \\left|1 + \\frac{1}{x}\\right|',
        analysisNote: 'La rama negativa en (-1, 0) se refleja hacia arriba sobre el eje X, tocando ( -1, 0 ) con pico.',
        scene: {
          xRange: [-5, 5],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [
            { id: 'prev', color: '#94a3b8', dashed: true, segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 + 1 / x), [-5, 5], [-5.5, 5.5]) },
            { id: 's3', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : Math.abs(1 + 1 / x)), [-5, 5], [-5.5, 5.5]) },
          ],
          asymptotes: [{ axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' }, { axis: 'y', value: 1, label: 'y = 1', color: '#f59e0b' }],
          markers: [{ id: 'c2', x: -1, y: 0, filled: true, label: '(-1, 0)', color: '#0F52BA' }],
        },
      },
      {
        stageTitle: 'Etapa 4: Aplicar tecla Ln(·) — Curva Final',
        transformNotation: 'T_{\\mathrm{Ln}}(g_3) = \\mathrm{Ln}\\left(\\left|1 + \\frac{1}{x}\\right|\\right)',
        formulaLatex: 'f(x) = \\mathrm{Ln}\\left(\\left|1 + \\frac{1}{x}\\right|\\right)',
        analysisNote: 'Donde g3 → 0⁺ (x = -1) nace una AV hacia -∞; donde g3 = 1 (x = -1/2) corta al eje X; cuando |x| → ∞ tiende a Ln(1) = 0.',
        scene: {
          xRange: [-5, 5],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [
            { id: 's4', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.07 || Math.abs(x + 1) < 0.07 ? null : Math.log(Math.abs(1 + 1 / x))), [-5, 5], [-5.5, 5.5]) },
          ],
          asymptotes: [
            { axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' },
            { axis: 'x', value: -1, label: 'x = -1', color: '#ef4444' },
            { axis: 'y', value: 0, label: 'y = 0', color: '#f59e0b' },
          ],
          markers: [{ id: 'c3', x: -0.5, y: 0, filled: true, label: '(-1/2, 0)', color: '#10b981' }],
        },
      },
    ],
  },
  {
    id: 'alson-stage-exp-abs-3',
    title: 'e^(1 / (|x| - 3))',
    sourceLabel: 'Reparación · Juego 1 (5 Ptos)',
    finalFormulaLatex: 'f(x) = e^{\\frac{1}{|x| - 3}}',
    cutsSummary: 'Sin cortes con el eje X (e^u > 0). Corte con el eje Y en (0, e⁻¹/³ ≈ 0.72). AV: x = ±3, AH: y = 1.',
    stages: [
      {
        stageTitle: 'Etapa 1: Función par |x| - 3',
        transformNotation: 'g_1(x) = |x| - 3',
        formulaLatex: 'y = |x| - 3',
        analysisNote: 'Vértice en (0, -3) y ceros en x = ±3 (futuras asíntotas verticales del recíproco).',
        scene: {
          xRange: [-6, 6],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [{ id: 's1', color: '#0F52BA', segments: sampleArbitraryFunction((x) => Math.abs(x) - 3, [-6, 6], [-5.5, 5.5]) }],
          asymptotes: [],
          markers: [
            { id: 'v', x: 0, y: -3, filled: true, label: '(0, -3)', color: '#0F52BA' },
            { id: 'z1', x: -3, y: 0, filled: true, label: '(-3, 0)', color: '#ef4444' },
            { id: 'z2', x: 3, y: 0, filled: true, label: '(3, 0)', color: '#ef4444' },
          ],
        },
      },
      {
        stageTitle: 'Etapa 2: Recíproca 1 / (|x| - 3)',
        transformNotation: 'T_{1/\\cdot}(g_1) = \\frac{1}{|x| - 3}',
        formulaLatex: 'y = \\frac{1}{|x| - 3}',
        analysisNote: 'En (-3, 3) la curva es negativa con máximo local en (0, -1/3); para |x| > 3 es positiva decreciendo hacia y = 0.',
        scene: {
          xRange: [-6, 6],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [{ id: 's2', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(Math.abs(x) - 3) < 0.08 ? null : 1 / (Math.abs(x) - 3)), [-6, 6], [-5.5, 5.5]) }],
          asymptotes: [
            { axis: 'x', value: -3, label: 'x = -3', color: '#ef4444' },
            { axis: 'x', value: 3, label: 'x = 3', color: '#ef4444' },
            { axis: 'y', value: 0, label: 'y = 0', color: '#f59e0b' },
          ],
          markers: [{ id: 'm', x: 0, y: -1 / 3, filled: true, label: '(0, -1/3)', color: '#0F52BA' }],
        },
      },
      {
        stageTitle: 'Etapa 3: Exponencial e^(·) — Curva Final',
        transformNotation: 'T_{e^x}(g_2) = e^{\\frac{1}{|x| - 3}}',
        formulaLatex: 'f(x) = e^{\\frac{1}{|x| - 3}}',
        analysisNote: 'Por x → ±3⁺ sube a +∞; por x → ±3⁻ tiende a e⁻∞ = 0⁺ (puntos límite huecos en y = 0). Para |x| → ∞ tiende a e⁰ = 1.',
        scene: {
          xRange: [-6, 6],
          yRange: [-2, 6],
          gridStep: 1,
          curves: [{ id: 's3', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(Math.abs(x) - 3) < 0.08 ? null : Math.exp(1 / (Math.abs(x) - 3))), [-6, 6], [-2.5, 6.5]) }],
          asymptotes: [
            { axis: 'x', value: -3, label: 'x = -3', color: '#ef4444' },
            { axis: 'x', value: 3, label: 'x = 3', color: '#ef4444' },
            { axis: 'y', value: 1, label: 'y = 1', color: '#f59e0b' },
          ],
          markers: [
            { id: 'yc', x: 0, y: Math.exp(-1 / 3), filled: true, label: '(0, e⁻¹/³)', color: '#10b981' },
            { id: 'h1', x: -3, y: 0, filled: false, label: '', color: '#ef4444' },
            { id: 'h2', x: 3, y: 0, filled: false, label: '', color: '#ef4444' },
          ],
        },
      },
    ],
  },
  {
    id: 'alson-stage-inv-ln-1-absx',
    title: '1 / Ln(1 + |x|) - 1',
    sourceLabel: 'Parcial 2 · Juego 2 (5 Ptos)',
    finalFormulaLatex: 'f(x) = \\frac{1}{\\mathrm{Ln}(1 + |x|)} - 1',
    cutsSummary: 'Sin corte en Y (AV x = 0 porque Ln(1)=0). Cortes con X en ±(e - 1) ≈ ±1.72. AH: y = -1.',
    stages: [
      {
        stageTitle: 'Etapa 1: Ln(1 + |x|)',
        transformNotation: 'g_1(x) = \\mathrm{Ln}(1 + |x|)',
        formulaLatex: 'y = \\mathrm{Ln}(1 + |x|)',
        analysisNote: 'Mínimo y único cero en (0, 0); simétrica par y creciente para x > 0.',
        scene: {
          xRange: [-5, 5],
          yRange: [-4, 4],
          gridStep: 1,
          curves: [{ id: 's1', color: '#0F52BA', segments: sampleArbitraryFunction((x) => Math.log(1 + Math.abs(x)), [-5, 5], [-4.5, 4.5]) }],
          asymptotes: [],
          markers: [{ id: 'v', x: 0, y: 0, filled: true, label: '(0, 0)', color: '#0F52BA' }],
        },
      },
      {
        stageTitle: 'Etapa 2: Recíproca y Traslación T_V(-1) — Curva Final',
        transformNotation: 'T_V(-1)\\big(T_{1/\\cdot}(g_1)\\big)',
        formulaLatex: 'f(x) = \\frac{1}{\\mathrm{Ln}(1 + |x|)} - 1',
        analysisNote: 'AV en x = 0 hacia +∞; al bajar 1 unidad la AH queda en y = -1 y corta el eje X en Ln(1+|x|) = 1 ⇒ x = ±(e - 1).',
        scene: {
          xRange: [-5, 5],
          yRange: [-3, 5],
          gridStep: 1,
          curves: [{ id: 's2', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 / Math.log(1 + Math.abs(x)) - 1), [-5, 5], [-3.5, 5.5]) }],
          asymptotes: [
            { axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' },
            { axis: 'y', value: -1, label: 'y = -1', color: '#f59e0b' },
          ],
          markers: [
            { id: 'c1', x: -(Math.E - 1), y: 0, filled: true, label: '1-e', color: '#10b981' },
            { id: 'c2', x: Math.E - 1, y: 0, filled: true, label: 'e-1', color: '#10b981' },
          ],
        },
      },
    ],
  },
  {
    id: 'alson-stage-x2-x-minus-1',
    title: 'x²(x - 1) [Producto de Curvas]',
    sourceLabel: 'Parcial 1 · Juego 1 & 2',
    finalFormulaLatex: 'f(x) = x^2(x - 1)',
    cutsSummary: 'Corta al eje X tangencialmente en (0, 0) y transversalmente en (1, 0). Mínimo local en (2/3, -4/27).',
    stages: [
      {
        stageTitle: 'Etapa 1: Factores x² y (x - 1)',
        transformNotation: 'f_1(x) = x^2,\\quad f_2(x) = x - 1',
        formulaLatex: 'y = x^2 \\;\\text{ (punteada)},\\quad y = x - 1',
        analysisNote: 'En x < 1 el producto es ≤ 0 (toca 0 en x = 0); para x > 1 ambos son positivos.',
        scene: {
          xRange: [-3, 3],
          yRange: [-4, 4],
          gridStep: 1,
          curves: [
            { id: 'f1', color: '#94a3b8', dashed: true, segments: sampleArbitraryFunction((x) => x * x, [-3, 3], [-4.5, 4.5]) },
            { id: 'f2', color: '#10b981', segments: sampleArbitraryFunction((x) => x - 1, [-3, 3], [-4.5, 4.5]) },
          ],
          asymptotes: [],
          markers: [{ id: 'r1', x: 0, y: 0, filled: true, label: '0', color: '#0F52BA' }, { id: 'r2', x: 1, y: 0, filled: true, label: '1', color: '#10b981' }],
        },
      },
      {
        stageTitle: 'Etapa 2: Producto Geométrico x²(x - 1)',
        transformNotation: 'f(x) = x^2(x - 1)',
        formulaLatex: 'f(x) = x^2(x - 1)',
        analysisNote: 'Máximo local en (0, 0) y mínimo local en (2/3, -4/27 ≈ -0.15).',
        scene: {
          xRange: [-3, 3],
          yRange: [-4, 4],
          gridStep: 1,
          curves: [{ id: 'prod', color: '#0F52BA', segments: sampleArbitraryFunction((x) => x * x * (x - 1), [-3, 3], [-4.5, 4.5]) }],
          asymptotes: [],
          markers: [
            { id: 'm0', x: 0, y: 0, filled: true, label: '(0, 0)', color: '#0F52BA' },
            { id: 'm1', x: 1, y: 0, filled: true, label: '(1, 0)', color: '#10b981' },
          ],
        },
      },
    ],
  },
  {
    id: 'alson-stage-inv-x-minus-x',
    title: '1/x - x [Suma de Ordenadas]',
    sourceLabel: 'Parcial 1 · Juego 2',
    finalFormulaLatex: 'f(x) = \\frac{1}{x} - x',
    cutsSummary: 'AV en x = 0, asíntota oblicua y = -x. Cortes con X en (-1, 0) y (1, 0). Función impar.',
    stages: [
      {
        stageTitle: 'Etapa 1: Curvas sumandos 1/x y -x',
        transformNotation: 'f_1(x) = \\frac{1}{x},\\quad f_2(x) = -x',
        formulaLatex: 'y = \\frac{1}{x} + (-x)',
        analysisNote: 'Se suman algebraicamente las ordenadas: se anulan exactamente donde 1/x = x ⇒ x = ±1.',
        scene: {
          xRange: [-4, 4],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [
            { id: 'f1', color: '#94a3b8', dashed: true, segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 / x), [-4, 4], [-5.5, 5.5]) },
            { id: 'f2', color: '#f59e0b', dashed: true, segments: sampleArbitraryFunction((x) => -x, [-4, 4], [-5.5, 5.5]) },
          ],
          asymptotes: [{ axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' }],
          markers: [],
        },
      },
      {
        stageTitle: 'Etapa 2: Curva Final 1/x - x',
        transformNotation: 'f(x) = \\frac{1}{x} - x',
        formulaLatex: 'f(x) = \\frac{1}{x} - x',
        analysisNote: 'Decreciente en (-∞, 0) y en (0, +∞); se pega a y = -x para |x| grande.',
        scene: {
          xRange: [-4, 4],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [
            { id: 'ao', color: '#f59e0b', dashed: true, segments: sampleArbitraryFunction((x) => -x, [-4, 4], [-5.5, 5.5]) },
            { id: 'fin', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 / x - x), [-4, 4], [-5.5, 5.5]) },
          ],
          asymptotes: [{ axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' }],
          markers: [
            { id: 'c1', x: -1, y: 0, filled: true, label: '(-1, 0)', color: '#10b981' },
            { id: 'c2', x: 1, y: 0, filled: true, label: '(1, 0)', color: '#10b981' },
          ],
        },
      },
    ],
  },
  {
    id: 'alson-stage-ln-1-absx-minus-1',
    title: 'Ln(1/|x| - 1)',
    sourceLabel: 'Reparación · Juego 2 (5 Ptos)',
    finalFormulaLatex: 'f(x) = \\mathrm{Ln}\\left(\\frac{1}{|x|} - 1\\right)',
    cutsSummary: 'Dominio: (-1, 0) ∪ (0, 1). Cortes con el eje X en (±1/2, 0). AV en x = -1, x = 0, x = 1.',
    stages: [
      {
        stageTitle: 'Etapa 1: Argumento 1/|x| - 1',
        transformNotation: 'g_1(x) = \\frac{1}{|x|} - 1',
        formulaLatex: 'y = \\frac{1}{|x|} - 1',
        analysisNote: 'Solo es positiva (donde existe Ln) cuando 1/|x| > 1, es decir 0 < |x| < 1.',
        scene: {
          xRange: [-3, 3],
          yRange: [-3, 5],
          gridStep: 1,
          curves: [{ id: 's1', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.08 ? null : 1 / Math.abs(x) - 1), [-3, 3], [-3.5, 5.5]) }],
          asymptotes: [{ axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' }, { axis: 'y', value: -1, label: 'y = -1', color: '#f59e0b' }],
          markers: [{ id: 'z1', x: -1, y: 0, filled: true, label: '-1', color: '#10b981' }, { id: 'z2', x: 1, y: 0, filled: true, label: '1', color: '#10b981' }],
        },
      },
      {
        stageTitle: 'Etapa 2: Aplicar Ln(·) — Curva Final',
        transformNotation: 'T_{\\mathrm{Ln}}(g_1) = \\mathrm{Ln}\\left(\\frac{1}{|x|} - 1\\right)',
        formulaLatex: 'f(x) = \\mathrm{Ln}\\left(\\frac{1}{|x|} - 1\\right)',
        analysisNote: 'Corta el eje X cuando 1/|x| - 1 = 1 ⇒ |x| = 1/2. Cae a -∞ al acercarse a ±1.',
        scene: {
          xRange: [-2, 2],
          yRange: [-4, 4],
          gridStep: 1,
          curves: [{ id: 's2', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(x) < 0.05 || Math.abs(x) >= 0.99 ? null : Math.log(1 / Math.abs(x) - 1)), [-2, 2], [-4.5, 4.5], 0.02) }],
          asymptotes: [{ axis: 'x', value: -1, label: 'x = -1', color: '#ef4444' }, { axis: 'x', value: 0, label: 'x = 0', color: '#ef4444' }, { axis: 'x', value: 1, label: 'x = 1', color: '#ef4444' }],
          markers: [{ id: 'c1', x: -0.5, y: 0, filled: true, label: '-1/2', color: '#10b981' }, { id: 'c2', x: 0.5, y: 0, filled: true, label: '1/2', color: '#10b981' }],
        },
      },
    ],
  },
  {
    id: 'alson-stage-inv-exp-abs-3',
    title: '1 / (e^|x| - 3)',
    sourceLabel: 'Reparación · Juego 3 (5 Ptos)',
    finalFormulaLatex: 'f(x) = \\frac{1}{e^{|x|} - 3}',
    cutsSummary: 'Corte con el eje Y en (0, -1/2). Sin cortes con X. AV en x = ±Ln(3) ≈ ±1.10, AH: y = 0.',
    stages: [
      {
        stageTitle: 'Etapa 1: e^|x| - 3',
        transformNotation: 'g_1(x) = e^{|x|} - 3',
        formulaLatex: 'y = e^{|x|} - 3',
        analysisNote: 'Pico mínimo en (0, -2); corta el eje X en ±Ln(3) ≈ ±1.10.',
        scene: {
          xRange: [-3, 3],
          yRange: [-3, 5],
          gridStep: 1,
          curves: [{ id: 's1', color: '#0F52BA', segments: sampleArbitraryFunction((x) => Math.exp(Math.abs(x)) - 3, [-3, 3], [-3.5, 5.5]) }],
          asymptotes: [],
          markers: [{ id: 'm0', x: 0, y: -2, filled: true, label: '(0, -2)', color: '#0F52BA' }],
        },
      },
      {
        stageTitle: 'Etapa 2: Recíproca 1 / (e^|x| - 3) — Curva Final',
        transformNotation: 'T_{1/\\cdot}(g_1)',
        formulaLatex: 'f(x) = \\frac{1}{e^{|x|} - 3}',
        analysisNote: 'AV en x = ±Ln(3). Máximo local en (0, -1/2) y tiende a 0⁺ en los extremos.',
        scene: {
          xRange: [-3, 3],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [{ id: 's2', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(Math.exp(Math.abs(x)) - 3) < 0.08 ? null : 1 / (Math.exp(Math.abs(x)) - 3)), [-3, 3], [-5.5, 5.5], 0.03) }],
          asymptotes: [{ axis: 'x', value: -Math.log(3), label: '-Ln 3', color: '#ef4444' }, { axis: 'x', value: Math.log(3), label: 'Ln 3', color: '#ef4444' }, { axis: 'y', value: 0, label: 'y = 0', color: '#f59e0b' }],
          markers: [{ id: 'yc', x: 0, y: -0.5, filled: true, label: '(0, -1/2)', color: '#10b981' }],
        },
      },
    ],
  },
  {
    id: 'alson-stage-inv-absx-minus-1',
    title: '1 / (|x| - 1)',
    sourceLabel: 'Parcial 1 · Juego 3',
    finalFormulaLatex: 'f(x) = \\frac{1}{|x| - 1}',
    cutsSummary: 'Corte con Y en (0, -1). AV en x = ±1, AH en y = 0. Función par.',
    stages: [
      {
        stageTitle: 'Etapa 1: |x| - 1',
        transformNotation: 'g_1(x) = |x| - 1',
        formulaLatex: 'y = |x| - 1',
        analysisNote: 'Vértice en (0, -1) y ceros en (-1, 0) y (1, 0).',
        scene: {
          xRange: [-4, 4],
          yRange: [-4, 4],
          gridStep: 1,
          curves: [{ id: 's1', color: '#0F52BA', segments: sampleArbitraryFunction((x) => Math.abs(x) - 1, [-4, 4], [-4.5, 4.5]) }],
          asymptotes: [],
          markers: [{ id: 'v', x: 0, y: -1, filled: true, label: '(0, -1)', color: '#0F52BA' }],
        },
      },
      {
        stageTitle: 'Etapa 2: Recíproca 1 / (|x| - 1) — Curva Final',
        transformNotation: 'T_{1/\\cdot}(g_1)',
        formulaLatex: 'f(x) = \\frac{1}{|x| - 1}',
        analysisNote: 'Máximo relativo en (0, -1), asíntotas verticales x = ±1 y horizontal y = 0.',
        scene: {
          xRange: [-4, 4],
          yRange: [-5, 5],
          gridStep: 1,
          curves: [{ id: 's2', color: '#0F52BA', segments: sampleArbitraryFunction((x) => (Math.abs(Math.abs(x) - 1) < 0.07 ? null : 1 / (Math.abs(x) - 1)), [-4, 4], [-5.5, 5.5], 0.04) }],
          asymptotes: [{ axis: 'x', value: -1, label: 'x = -1', color: '#ef4444' }, { axis: 'x', value: 1, label: 'x = 1', color: '#ef4444' }, { axis: 'y', value: 0, label: 'y = 0', color: '#f59e0b' }],
          markers: [{ id: 'yc', x: 0, y: -1, filled: true, label: '(0, -1)', color: '#10b981' }],
        },
      },
    ],
  },
];


