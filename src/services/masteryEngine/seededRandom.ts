/**
 * ==============================================================================
 * UTILIDADES DETERMINISTAS, NORMALIZACIÓN Y FORMATEO ALGEBRAICO
 * ==============================================================================
 * Provee funciones puras e isomórficas (compatibles con Node.js y navegador) para:
 * - Generación pseudoaleatoria reproducible (Mulberry32).
 * - Selección y barajado determinista de opciones/distractores.
 * - Normalización de entradas escritas (fórmulas químicas y texto en español).
 * - Formateo algebraico limpio sin signos dobles (ej. nunca "x - -2" ni "+ -3").
 * ==============================================================================
 */

import type { MasteryOption } from '../../types/masteryEngine.types.ts';

/**
 * Calcula un hash entero positivo de 32 bits a partir de una cadena de texto.
 */
export function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Crea un generador pseudoaleatorio determinista Mulberry32 en el rango [0, 1).
 */
export function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Baraja un arreglo de forma inmutable y determinista según una semilla dada.
 */
export function shuffleDeterministic<T>(items: readonly T[], seed: number): T[] {
  const rng = createMulberry32(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Selecciona `count` distractores únicos desde un pool excluyendo los que cumplan `excludePredicate`.
 */
export function pickDistractors<T>(
  pool: readonly T[],
  excludePredicate: (item: T) => boolean,
  count: number,
  seed: number
): T[] {
  const candidates = pool.filter((item) => !excludePredicate(item));
  return shuffleDeterministic(candidates, seed).slice(0, count);
}

/**
 * Calcula el máximo común divisor positivo de dos enteros.
 */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '-',
};

/**
 * Normaliza subíndices/superíndices Unicode, espacios repetidos y símbolos matemáticos básicos.
 */
export function normalizeStudyInput(raw: string): string {
  const replaced = raw
    .trim()
    .replace(/[₀-₉⁰-⁹⁺⁻]/g, (ch) => SUBSCRIPT_MAP[ch] ?? ch)
    .replace(/∞/g, 'inf')
    .replace(/−/g, '-')
    .replace(/\s+/g, ' ');
  return replaced;
}

/**
 * Normaliza texto en español (minúsculas, sin acentos y espacios compactados) para validar respuestas textuales.
 */
export function normalizeSpanishText(raw: string): string {
  return normalizeStudyInput(raw)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s*\(\s*/g, ' (')
    .replace(/\s*\)\s*/g, ')')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normaliza fórmulas químicas o intervalos compactos eliminando espacios internos.
 * Si `caseSensitive` es true, conserva mayúsculas/minúsculas (crucial para distinguir Co de CO).
 */
export function normalizeFormulaText(raw: string, caseSensitive: boolean = true): string {
  const base = normalizeStudyInput(raw).replace(/\s+/g, '');
  return caseSensitive ? base : base.toLowerCase();
}

/**
 * Formatea un término independiente con signo limpio:
 * 3 -> "+ 3", -2 -> "- 2", 0 -> "".
 */
export function formatSignedTerm(value: number): string {
  if (value === 0) return '';
  return value > 0 ? `+ ${value}` : `- ${Math.abs(value)}`;
}

/**
 * Formatea el desplazamiento horizontal dentro de una función f(x - h):
 * h = 3 -> "x - 3", h = -2 -> "x + 2", h = 0 -> "x".
 */
export function formatShiftInsideX(h: number): string {
  if (h === 0) return 'x';
  return h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
}

/**
 * Formatea un coeficiente delante de una expresión simbólica (ej. a = 1 -> "", a = -1 -> "-", a = 2 -> "2").
 */
export function formatLeadingCoefficient(coeff: number): string {
  if (coeff === 1) return '';
  if (coeff === -1) return '-';
  return String(coeff);
}

/**
 * Construye exactamente 4 opciones barajadas determinísticamente garantizando que
 * la opción correcta exista y no haya textos/LaTeX duplicados.
 */
export function buildFourOptions(
  correct: Omit<MasteryOption, 'id'>,
  distractors: Array<Omit<MasteryOption, 'id'>>,
  seed: number
): { options: MasteryOption[]; correctOptionId: string } {
  const seen = new Set<string>();
  const keyOf = (opt: Omit<MasteryOption, 'id'>) => `${opt.text}::${opt.latex ?? ''}`;

  const uniqueList: Array<{ isCorrect: boolean; data: Omit<MasteryOption, 'id'> }> = [
    { isCorrect: true, data: correct },
  ];
  seen.add(keyOf(correct));

  for (const dist of distractors) {
    const k = keyOf(dist);
    if (!seen.has(k) && uniqueList.length < 4) {
      seen.add(k);
      uniqueList.push({ isCorrect: false, data: dist });
    }
  }

  const shuffled = shuffleDeterministic(uniqueList, seed);
  const optionIds = ['a', 'b', 'c', 'd'];
  let correctOptionId = 'a';

  const options: MasteryOption[] = shuffled.map((entry, idx) => {
    const id = optionIds[idx] ?? `opt-${idx}`;
    if (entry.isCorrect) {
      correctOptionId = id;
    }
    return {
      id,
      ...entry.data,
    };
  });

  return { options, correctOptionId };
}

