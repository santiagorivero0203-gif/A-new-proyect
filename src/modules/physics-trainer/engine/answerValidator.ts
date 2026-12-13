/**
 * @file answerValidator.ts
 * @description Validador numérico, angular y vectorial 2D con diagnóstico pedagógico
 * de errores de cuadrante de 180° en `arctan` y errores por eje cartesiano (î / ĵ).
 */

import {
  DEFAULT_ABSOLUTE_TOLERANCE,
  DEFAULT_TOLERANCE_PERCENT,
} from '../constants.ts';
import type {
  GeneratedProblem,
  ProblemUnknown,
  ProblemValidationResult,
  UnknownValidationResult,
  UserUnknownInputValue,
  Vector2DValue,
} from '../types.ts';
import {
  circularAngleDiffDeg,
  fmt,
  normalizeAngle360,
} from './mathUtils.ts';

/**
 * Parsea una entrada decimal del estudiante aceptando tanto punto (`14.7`) como coma (`14,7`).
 * Retorna `null` si está vacío o no es un número real válido.
 */
export function parseDecimalInput(raw: string): number | null {
  const trimmed = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!trimmed) return null;
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(trimmed)) {
    return null;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

/**
 * Formatea el valor esperado de una incógnita para mostrar retroalimentación limpia.
 */
export function formatExpectedUnknownValue(unknown: ProblemUnknown): string {
  if (unknown.inputType === 'vector-2d') {
    const v = unknown.expectedValue as Vector2DValue;
    const signY = v.y >= 0 ? '+' : '-';
    const unitSuffix = unknown.unit ? ` ${unknown.unit}` : '';
    return `(${fmt(v.x, 2)} î ${signY} ${fmt(Math.abs(v.y), 2)} ĵ)${unitSuffix}`;
  }
  const val = unknown.expectedValue as number;
  if (unknown.inputType === 'angle-deg') {
    return `${fmt(normalizeAngle360(val), 2)}°`;
  }
  return `${fmt(val, 2)}${unknown.unit ? ` ${unknown.unit}` : ''}`;
}

/**
 * Evalúa una única incógnita (`scalar`, `angle-deg` o `vector-2d`) contra la respuesta del usuario.
 */
export function validateUnknown(
  unknown: ProblemUnknown,
  userInput: UserUnknownInputValue | undefined
): UnknownValidationResult {
  const formattedExpected = formatExpectedUnknownValue(unknown);
  const tolPercent = unknown.tolerancePercent ?? DEFAULT_TOLERANCE_PERCENT;
  const absTol = unknown.absoluteTolerance ?? DEFAULT_ABSOLUTE_TOLERANCE;

  if (unknown.inputType === 'vector-2d') {
    const expectedVec = unknown.expectedValue as Vector2DValue;
    const rawX = userInput && userInput.kind === 'vector-2d' ? userInput.rawX : '';
    const rawY = userInput && userInput.kind === 'vector-2d' ? userInput.rawY : '';

    const parsedX = parseDecimalInput(rawX);
    const parsedY = parseDecimalInput(rawY);

    if (parsedX === null || parsedY === null) {
      return {
        unknownId: unknown.id,
        isCorrect: false,
        xCorrect: parsedX !== null,
        yCorrect: parsedY !== null,
        feedback: 'Completa ambas componentes ($\\hat{i}$ y $\\hat{j}$) con valores numéricos válidos.',
        formattedExpected,
      };
    }

    const tolX = Math.max(absTol, Math.abs(expectedVec.x) * (tolPercent / 100));
    const tolY = Math.max(absTol, Math.abs(expectedVec.y) * (tolPercent / 100));
    const xOk = Math.abs(parsedX - expectedVec.x) <= tolX;
    const yOk = Math.abs(parsedY - expectedVec.y) <= tolY;

    if (xOk && yOk) {
      return {
        unknownId: unknown.id,
        isCorrect: true,
        xCorrect: true,
        yCorrect: true,
        feedback: `Correcto (${formattedExpected}).`,
        formattedExpected,
      };
    }

    const axisDiagnose =
      !xOk && yOk
        ? 'La componente $\\hat{j}$ es correcta, pero revisa la componente $\\hat{i}$ (signo o función trigonométrica).'
        : xOk && !yOk
        ? 'La componente $\\hat{i}$ es correcta, pero revisa la componente $\\hat{j}$ (signo o ángulo de referencia).'
        : 'Ambas componentes ($\\hat{i}$ y $\\hat{j}$) quedan fuera de tolerancia.';

    return {
      unknownId: unknown.id,
      isCorrect: false,
      xCorrect: xOk,
      yCorrect: yOk,
      feedback: `${axisDiagnose} Esperado: ${formattedExpected}.`,
      formattedExpected,
    };
  }

  const rawText =
    userInput && (userInput.kind === 'scalar' || userInput.kind === 'angle-deg')
      ? userInput.raw
      : '';
  const parsed = parseDecimalInput(rawText);
  const expectedNum = unknown.expectedValue as number;

  if (parsed === null) {
    return {
      unknownId: unknown.id,
      isCorrect: false,
      feedback: 'Ingresa un valor numérico válido (puedes usar punto o coma decimal).',
      formattedExpected,
    };
  }

  if (unknown.inputType === 'angle-deg') {
    const userNorm = normalizeAngle360(parsed);
    const expectedNorm = normalizeAngle360(expectedNum);
    const diff = circularAngleDiffDeg(userNorm, expectedNorm);
    const degTol = Math.max(unknown.absoluteTolerance ?? 1.5, Math.abs(expectedNorm) * (tolPercent / 100));

    if (diff <= degTol) {
      const equivNote =
        Math.abs(parsed - expectedNorm) > 1
          ? ` (equivalente a ${fmt(expectedNorm, 2)}° en $[0^\\circ, 360^\\circ)$)`
          : '';
      return {
        unknownId: unknown.id,
        isCorrect: true,
        feedback: `Ángulo correcto${equivNote}.`,
        formattedExpected,
      };
    }

    // Detección explícita del error clásico de ±180° al usar arctan sin corregir cuadrante
    if (Math.abs(diff - 180) <= Math.max(3.5, degTol)) {
      return {
        unknownId: unknown.id,
        isCorrect: false,
        is180QuadrantError: true,
        feedback:
          'Tu magnitud angular es correcta pero está en el cuadrante opuesto; revisa el signo de $A_x$ y suma $180^\\circ$.',
        formattedExpected,
      };
    }

    return {
      unknownId: unknown.id,
      isCorrect: false,
      feedback: `Ángulo fuera de tolerancia. Valor esperado en $[0^\\circ, 360^\\circ)$: ${formattedExpected}.`,
      formattedExpected,
    };
  }

  // Tipo escalar estándar
  const allowedDiff = Math.max(absTol, Math.abs(expectedNum) * (tolPercent / 100));
  const delta = Math.abs(parsed - expectedNum);

  if (delta <= allowedDiff) {
    return {
      unknownId: unknown.id,
      isCorrect: true,
      feedback: `Correcto (${formattedExpected}).`,
      formattedExpected,
    };
  }

  // Detectar posible error de signo puro en magnitudes/componentes escalares
  if (Math.abs(-parsed - expectedNum) <= allowedDiff && Math.abs(expectedNum) > absTol) {
    return {
      unknownId: unknown.id,
      isCorrect: false,
      feedback: `Tu magnitud numérica coincide, pero el signo es opuesto al sistema de referencia. Esperado: ${formattedExpected}.`,
      formattedExpected,
    };
  }

  return {
    unknownId: unknown.id,
    isCorrect: false,
    feedback: `Valor fuera de la tolerancia del ${tolPercent}%. Esperado: ${formattedExpected}.`,
    formattedExpected,
  };
}

/**
 * Evalúa todas las incógnitas de un `GeneratedProblem` frente al mapa de entradas del usuario.
 */
export function validateProblemSubmission(
  problem: GeneratedProblem,
  inputsByUnknownId: Record<string, UserUnknownInputValue>
): ProblemValidationResult {
  const resultsByUnknownId: Record<string, UnknownValidationResult> = {};
  let allCorrect = true;

  for (const unk of problem.unknowns) {
    const res = validateUnknown(unk, inputsByUnknownId[unk.id]);
    resultsByUnknownId[unk.id] = res;
    if (!res.isCorrect) {
      allCorrect = false;
    }
  }

  return {
    allCorrect,
    resultsByUnknownId,
  };
}
