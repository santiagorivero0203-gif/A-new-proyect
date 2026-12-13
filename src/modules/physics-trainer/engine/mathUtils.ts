/**
 * @file mathUtils.ts
 * @description Utilidades algebraicas, trigonométricas y numéricas verificadas
 * para resolver ecuaciones cinemáticas y vectoriales sin cálculo diferencial ni integral.
 */

/** Convierte grados sexagesimales a radianes. */
export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Convierte radianes a grados sexagesimales. */
export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Normaliza cualquier ángulo en grados al intervalo canónico `[0, 360)`. */
export function normalizeAngle360(deg: number): number {
  if (!Number.isFinite(deg)) return NaN;
  const mod = ((deg % 360) + 360) % 360;
  // Evitar 360.0 por redondeo flotante en valores muy cercanos a 360
  return mod >= 359.999999 ? 0 : mod;
}

/**
 * Calcula la diferencia angular circular mínima en grados dentro de `[0, 180]`.
 */
export function circularAngleDiffDeg(aDeg: number, bDeg: number): number {
  const normA = normalizeAngle360(aDeg);
  const normB = normalizeAngle360(bDeg);
  if (!Number.isFinite(normA) || !Number.isFinite(normB)) return NaN;
  const rawDiff = Math.abs(normA - normB);
  return Math.min(rawDiff, 360 - rawDiff);
}

/**
 * Calcula el ángulo estándar real `[0, 360)` medido antihorario desde `+x`
 * a partir de las componentes cartesianas `(y, x)` mediante `atan2`.
 */
export function atan2Deg360(y: number, x: number): number {
  return normalizeAngle360(radToDeg(Math.atan2(y, x)));
}

/**
 * Simula el ángulo crudo que devuelve una calculadora científica al evaluar `arctan(y / x)`
 * (siempre en `(-90°, +90°)`), útil para diagnosticar errores de cuadrante II y III.
 */
export function calculatorAtanDeg(y: number, x: number): number {
  if (Math.abs(x) < 1e-12) {
    return y >= 0 ? 90 : -90;
  }
  return radToDeg(Math.atan(y / x));
}

/**
 * Identifica el cuadrante cartesiano (1..4) al que pertenece `(x, y)`.
 */
export function getCartesianQuadrant(x: number, y: number): 1 | 2 | 3 | 4 {
  if (x >= 0 && y >= 0) return 1;
  if (x < 0 && y >= 0) return 2;
  if (x < 0 && y < 0) return 3;
  return 4;
}

/**
 * Resuelve la ecuación cuadrática real `a*t^2 + b*t + c = 0`.
 * Retorna las raíces ordenadas ascendentemente (`[]` si el discriminante es negativo).
 */
export function solveQuadratic(a: number, b: number, c: number): number[] {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    return [];
  }
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return [];
    return [-c / b];
  }
  const disc = b * b - 4 * a * c;
  if (disc < -1e-10) return [];
  const safeDisc = Math.max(0, disc);
  const sqrtDisc = Math.sqrt(safeDisc);
  const r1 = (-b - sqrtDisc) / (2 * a);
  const r2 = (-b + sqrtDisc) / (2 * a);
  return r1 <= r2 ? [r1, r2] : [r2, r1];
}

/**
 * Devuelve la menor raíz estrictamente positiva de `a*t^2 + b*t + c = 0`, o `null` si no existe.
 */
export function solvePositiveQuadraticRoot(
  a: number,
  b: number,
  c: number,
  takeLarger = false
): number | null {
  const roots = solveQuadratic(a, b, c).filter((r) => r > 1e-9);
  if (roots.length === 0) return null;
  return takeLarger ? roots[roots.length - 1] : roots[0];
}

/** Redondea un número a `decimals` posiciones decimales evitando `-0`. */
export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return NaN;
  const factor = Math.pow(10, decimals);
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Formatea un número limpio con `decimals` decimales (sin ceros sobrantes opcionalmente). */
export function fmt(value: number, decimals = 2, trimTrailingZeros = false): string {
  const r = roundTo(value, decimals);
  if (!Number.isFinite(r)) return '0';
  const fixed = r.toFixed(decimals);
  return trimTrailingZeros ? fixed.replace(/\.?0+$/, '') : fixed;
}

/** Verifica que un número sea finito y válido (`!NaN && Number.isFinite`). */
export function isValidFinite(n: number): boolean {
  return typeof n === 'number' && Number.isFinite(n);
}
