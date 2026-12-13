/**
 * @file formulasVectors.ts
 * @description Diccionario oficial de 9 tarjetas de Vectores y Conversiones de Unidades
 * (Tipler & Mosca, 6.ª ed., Vol. 1A, Cap. 1). Activa el Puente Automático de Vectores en
 * problemas de Cinemática 2D, Relativa, Proyectiles y Circular.
 */

import type { FormulaCard } from '../types.ts';
import { KINEMATICS_FORMULAS } from './formulasKinematics.ts';

/** Catálogo verificado de Vectores y Conversiones. */
export const VECTORS_FORMULAS: FormulaCard[] = [
  {
    id: 'vec-comp',
    section: 'vectors',
    subtopic: 'Componentes',
    name: 'Descomposición rectangular 2D',
    latex: 'A_x = A\\cos\\theta \\; ; \\; A_y = A\\sin\\theta',
    whenToUse: 'Lanzamiento con ángulo (v_0, θ_0), rumbos cardinales, vientos o corrientes.',
    pitfallWarning: 'θ se mide antihorario desde +x. Si el ángulo se mide desde ±y, intercambiar seno y coseno.',
  },
  {
    id: 'vec-mag-2d',
    section: 'vectors',
    subtopic: 'Módulo 2D',
    name: 'Magnitud de un vector en el plano',
    latex: 'A = \\sqrt{A_x^2 + A_y^2}',
    whenToUse: 'Hallar rapidez total v desde (v_x, v_y) o módulo del desplazamiento y de la aceleración media.',
    pitfallWarning: 'El módulo de un vector jamás puede ser negativo.',
  },
  {
    id: 'vec-mag-3d',
    section: 'vectors',
    subtopic: 'Módulo 3D',
    name: 'Magnitud de un vector en el espacio',
    latex: 'A = \\sqrt{A_x^2 + A_y^2 + A_z^2}',
    whenToUse: 'Desplazamientos y distancias radiales en el espacio 3D (x, y, z).',
    pitfallWarning: 'Verificar que las 3 componentes estén expresadas en las mismas unidades antes de elevar al cuadrado.',
  },
  {
    id: 'vec-angle',
    section: 'vectors',
    subtopic: 'Dirección',
    name: 'Ángulo polar estándar y regla de cuadrantes',
    latex: '\\theta = \\arctan\\!\\left(\\frac{A_y}{A_x}\\right)',
    whenToUse: 'Ángulo de impacto, rumbo de avión o dirección de a_m respecto al eje +x.',
    pitfallWarning: 'Regla de cuadrantes: si A_x < 0 (cuadrantes II o III), sumar +180° al valor de la calculadora.',
  },
  {
    id: 'vec-unit-notation',
    section: 'vectors',
    subtopic: 'Vectores Unitarios',
    name: 'Representación cartesiana (i, j, k)',
    latex: '\\vec{A} = A_x\\hat{i} + A_y\\hat{j} + A_z\\hat{k}',
    whenToUse: 'Representación vectorial de r, v y a en dos o tres dimensiones.',
    pitfallWarning: 'î apunta al +Este (+x), ĵ apunta al +Norte (+y) y k̂ al +Cenit (+z).',
  },
  {
    id: 'vec-unit-def',
    section: 'vectors',
    subtopic: 'Vector Unitario',
    name: 'Vector unitario de dirección pura',
    latex: '\\hat{A} = \\frac{\\vec{A}}{A}',
    whenToUse: 'Obtener dirección pura adimensional o vector unitario opuesto (-Â) para construir un vector de módulo M.',
    pitfallWarning: 'El vector unitario es adimensional y su módulo siempre vale exactamente 1.',
  },
  {
    id: 'vec-add-sub',
    section: 'vectors',
    subtopic: 'Suma y Resta',
    name: 'Suma y resta por componentes',
    latex: 'C_x = A_x \\pm B_x \\; ; \\; C_y = A_y \\pm B_y',
    whenToUse: 'Cambio de velocidad Δv = v_f - v_i, mapas de desplazamientos y velocidad relativa.',
    pitfallWarning: 'El módulo C ≠ A + B a menos que ambos vectores sean paralelos en el mismo sentido.',
  },
  {
    id: 'vec-scalar',
    section: 'vectors',
    subtopic: 'Producto Escalar-Vector',
    name: 'Multiplicación de un vector por un escalar',
    latex: '\\vec{B} = s\\vec{A} \\implies B_x = sA_x,\\; B_y = sA_y',
    whenToUse: 'Escalado temporal (v_0 t, 0.5 a t²) o despeje de ecuaciones vectoriales lineales.',
    pitfallWarning: 'Si el escalar s < 0, invierte por completo el sentido del vector (+180°).',
  },
  {
    id: 'conv-units',
    section: 'vectors',
    subtopic: 'Conversiones',
    name: 'Factores clave de conversión de unidades',
    latex: '1\\text{ m/s} = 3.6\\text{ km/h} \\; ; \\; 1\\text{ mi} = 1.609\\text{ km} \\; ; \\; 1\\text{ ft} = 0.3048\\text{ m}',
    whenToUse: 'Problemas de vehículos, aviación, distancias en millas/pies o rapidez en km/h.',
    pitfallWarning: 'Si las unidades no se cancelan algebraicamente, el factor de conversión se aplicó invertido.',
  },
];

/** Índice rápido por ID para las fórmulas de Vectores. */
export const VECTORS_FORMULAS_MAP: ReadonlyMap<string, FormulaCard> = new Map(
  VECTORS_FORMULAS.map((f) => [f.id, f])
);

/** Todas las fórmulas (23 Cinemática + 9 Vectores = 32 tarjetas). */
export const ALL_PHYSICS_FORMULAS: FormulaCard[] = [
  ...KINEMATICS_FORMULAS,
  ...VECTORS_FORMULAS,
];

/** Mapa global de consulta O(1) por ID. */
export const ALL_FORMULAS_MAP: ReadonlyMap<string, FormulaCard> = new Map(
  ALL_PHYSICS_FORMULAS.map((f) => [f.id, f])
);

/** Obtiene una tarjeta de fórmula por su ID, o `undefined` si no existe. */
export function getFormulaById(id: string): FormulaCard | undefined {
  return ALL_FORMULAS_MAP.get(id);
}

/** Resuelve una lista de IDs a tarjetas de fórmulas preservando el orden. */
export function getFormulasByIds(ids: readonly string[]): FormulaCard[] {
  const result: FormulaCard[] = [];
  for (const id of ids) {
    const found = ALL_FORMULAS_MAP.get(id);
    if (found) result.push(found);
  }
  return result;
}
