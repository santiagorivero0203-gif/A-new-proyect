/**
 * @file prng.ts
 * @description Generador pseudoaleatorio determinista basado en Mulberry32.
 * Permite compartir, guardar y reproducir exactamente cualquier problema por su semilla.
 */

/**
 * Crea una función generadora determinista Mulberry32 en el intervalo `[0, 1)`.
 */
export function mulberry32(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Envuelve el PRNG Mulberry32 con utilidades deterministas seguras para arquetipos físicos.
 */
export class SeededRandom {
  private rng: () => number;

  constructor(seed: number, salt = 0) {
    // Mezcla FNV-1a ligera para separar semillas consecutivas y variantes
    const mixed = ((seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0) || 1;
    this.rng = mulberry32(mixed);
  }

  /** Retorna un número pseudoaleatorio en `[0, 1)`. */
  next(): number {
    return this.rng();
  }

  /** Retorna un entero inclusivo en `[min, max]`. */
  int(min: number, max: number): number {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    return lo + Math.floor(this.rng() * (hi - lo + 1));
  }

  /** Retorna un flotante uniforme en `[min, max)`. */
  range(min: number, max: number): number {
    return min + this.rng() * (max - min);
  }

  /** Retorna un valor discreto sobre una rejilla de paso limpio (ej. múltiplos de `0.5` o `5`). */
  step(min: number, max: number, stepSize: number): number {
    const count = Math.max(0, Math.floor((max - min) / stepSize + 1e-9));
    const idx = this.int(0, count);
    return Number((min + idx * stepSize).toFixed(6));
  }

  /** Retorna `true` con probabilidad `probability` (por defecto `0.5`). */
  chance(probability = 0.5): boolean {
    return this.rng() < probability;
  }

  /** Elige un elemento determinista de un arreglo no vacío. */
  pick<T>(items: readonly T[]): T {
    if (items.length === 0) {
      throw new Error('SeededRandom.pick requiere al menos un elemento.');
    }
    return items[this.int(0, items.length - 1)];
  }

  /** Retorna una copia barajada mediante Fisher-Yates sin mutar la entrada. */
  shuffle<T>(items: readonly T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }
}

/**
 * Extrae una semilla entera positiva aleatoria (exclusivamente dentro de inicializadores o eventos).
 */
export function drawRandomSeed(): number {
  return Math.floor(Math.random() * 899_999) + 100_000;
}
