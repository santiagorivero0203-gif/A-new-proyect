/**
 * @file electronConfig.ts
 * @description Coordenadas IUPAC exactas (18 grupos × 7 periodos + bloque f),
 * clasificación en bloques (s, p, d, f) y generador de configuraciones electrónicas
 * con las 20 excepciones experimentales IUPAC para los 118 elementos.
 */

import type { ChemicalElement, ElementCategory } from './types';

/** Definición de cada uno de los 18 grupos oficiales de la Tabla Periódica IUPAC. */
export interface IupacGroupMeta {
  number: number;
  roman: string;
  familyName: string;
}

/** Los 18 grupos verticales IUPAC con su notación clásica y nombre de familia. */
export const IUPAC_GROUPS: readonly IupacGroupMeta[] = [
  { number: 1, roman: 'IA', familyName: 'Metales alcalinos (e H)' },
  { number: 2, roman: 'IIA', familyName: 'Metales alcalinotérreos' },
  { number: 3, roman: 'IIIB', familyName: 'Familia del Escandio / Tierras raras' },
  { number: 4, roman: 'IVB', familyName: 'Familia del Titanio' },
  { number: 5, roman: 'VB', familyName: 'Familia del Vanadio' },
  { number: 6, roman: 'VIB', familyName: 'Familia del Cromo' },
  { number: 7, roman: 'VIIB', familyName: 'Familia del Manganeso' },
  { number: 8, roman: 'VIIIB', familyName: 'Familia del Hierro' },
  { number: 9, roman: 'VIIIB', familyName: 'Familia del Cobalto' },
  { number: 10, roman: 'VIIIB', familyName: 'Familia del Níquel' },
  { number: 11, roman: 'IB', familyName: 'Metales de acuñación (Cobre)' },
  { number: 12, roman: 'IIB', familyName: 'Familia del Zinc' },
  { number: 13, roman: 'IIIA', familyName: 'Térreos o familia del Boro' },
  { number: 14, roman: 'IVA', familyName: 'Carbonoideos' },
  { number: 15, roman: 'VA', familyName: 'Nitrogenoideos (Pnictógenos)' },
  { number: 16, roman: 'VIA', familyName: 'Calcógenos o anfígenos' },
  { number: 17, roman: 'VIIA', familyName: 'Halógenos' },
  { number: 18, roman: 'VIIIA', familyName: 'Gases nobles' },
];

/** Etiquetas limpias para las 10 categorías químicas del catálogo. */
export const ELEMENT_CATEGORY_LABELS: Record<ElementCategory, string> = {
  alkali_metal: 'Alcalinos (G1)',
  alkaline_earth: 'Alcalinotérreos (G2)',
  transition_metal: 'Metales de transición',
  post_transition: 'Post-transición',
  metalloid: 'Metaloides',
  reactive_nonmetal: 'No metales',
  halogen: 'Halógenos (G17)',
  noble_gas: 'Gases nobles (G18)',
  lanthanide: 'Lantánidos (4f)',
  actinide: 'Actínidos (5f)',
};

/** Estilos minimalistas y legibles por categoría química. */
export const ELEMENT_CATEGORY_STYLES: Record<ElementCategory, string> = {
  alkali_metal: 'bg-rose-50/90 border-rose-200/90 text-rose-950',
  alkaline_earth: 'bg-amber-50/90 border-amber-200/90 text-amber-950',
  transition_metal: 'bg-blue-50/75 border-blue-200/85 text-slate-900',
  post_transition: 'bg-slate-100/95 border-slate-300/85 text-slate-900',
  metalloid: 'bg-teal-50/85 border-teal-200/85 text-teal-950',
  reactive_nonmetal: 'bg-emerald-50/85 border-emerald-200/85 text-emerald-950',
  halogen: 'bg-indigo-50/85 border-indigo-200/85 text-indigo-950',
  noble_gas: 'bg-purple-50/75 border-purple-200/85 text-purple-950',
  lanthanide: 'bg-sky-50/80 border-sky-200/85 text-sky-950',
  actinide: 'bg-stone-100/90 border-stone-300/85 text-stone-950',
};

/** Coordenada exacta en la rejilla CSS de 19 columnas × 11 filas. */
export interface PeriodicCellPlacement {
  /** Fila CSS 1..11 (1 = encabezados, 2..8 = periodos 1..7, 9 = separador, 10 = lantánidos, 11 = actínidos). */
  row: number;
  /** Columna CSS 1..19 (1 = columna de periodos, 2..19 = grupos IUPAC 1..18). */
  col: number;
  block: 's' | 'p' | 'd' | 'f';
  isLanthanide: boolean;
  isActinide: boolean;
}

/**
 * Determina el bloque cuántico (`s`, `p`, `d`, `f`) al que pertenece un elemento.
 */
export function getElementBlock(el: ChemicalElement): 's' | 'p' | 'd' | 'f' {
  if (el.atomicNumber === 2) return 's';
  if (
    (el.atomicNumber >= 57 && el.atomicNumber <= 71) ||
    (el.atomicNumber >= 89 && el.atomicNumber <= 103)
  ) {
    return 'f';
  }
  if (el.group <= 2) return 's';
  if (el.group >= 3 && el.group <= 12) return 'd';
  return 'p';
}

/**
 * Calcula la posición exacta en la rejilla IUPAC (19 columnas × 11 filas) para los 118 elementos:
 * - Fila 1: encabezados de los 18 grupos (`1`..`18`).
 * - Filas 2..8: Periodos `1`..`7` (`row = period + 1`, `col = group + 1`).
 * - Fila 9: banda separadora visual.
 * - Fila 10 (`cols 5..19`): Lantánidos (`Z 57..71`).
 * - Fila 11 (`cols 5..19`): Actínidos (`Z 89..103`).
 */
export function getPeriodicGridPosition(el: ChemicalElement): PeriodicCellPlacement {
  const block = getElementBlock(el);
  if (el.atomicNumber >= 57 && el.atomicNumber <= 71) {
    return {
      row: 10,
      col: el.atomicNumber - 57 + 5,
      block,
      isLanthanide: true,
      isActinide: false,
    };
  }
  if (el.atomicNumber >= 89 && el.atomicNumber <= 103) {
    return {
      row: 11,
      col: el.atomicNumber - 89 + 5,
      block,
      isLanthanide: false,
      isActinide: true,
    };
  }
  return {
    row: el.period + 1,
    col: el.group + 1,
    block,
    isLanthanide: false,
    isActinide: false,
  };
}

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

const NOBLE_CORES: ReadonlyArray<{ z: number; symbol: string }> = [
  { z: 86, symbol: '[Rn]' },
  { z: 54, symbol: '[Xe]' },
  { z: 36, symbol: '[Kr]' },
  { z: 18, symbol: '[Ar]' },
  { z: 10, symbol: '[Ne]' },
  { z: 2, symbol: '[He]' },
];

const MADELUNG_SUBSHELLS: ReadonlyArray<{ label: string; cap: number; minZ: number }> = [
  { label: '1s', cap: 2, minZ: 1 },
  { label: '2s', cap: 2, minZ: 3 },
  { label: '2p', cap: 6, minZ: 5 },
  { label: '3s', cap: 2, minZ: 11 },
  { label: '3p', cap: 6, minZ: 13 },
  { label: '4s', cap: 2, minZ: 19 },
  { label: '3d', cap: 10, minZ: 21 },
  { label: '4p', cap: 6, minZ: 31 },
  { label: '5s', cap: 2, minZ: 37 },
  { label: '4d', cap: 10, minZ: 39 },
  { label: '5p', cap: 6, minZ: 49 },
  { label: '6s', cap: 2, minZ: 55 },
  { label: '4f', cap: 14, minZ: 57 },
  { label: '5d', cap: 10, minZ: 71 },
  { label: '6p', cap: 6, minZ: 81 },
  { label: '7s', cap: 2, minZ: 87 },
  { label: '5f', cap: 14, minZ: 89 },
  { label: '6d', cap: 10, minZ: 103 },
  { label: '7p', cap: 6, minZ: 113 },
];

/** Las 20 anomalías experimentales oficiales IUPAC frente a la regla de Madelung. */
const EXPERIMENTAL_CONFIG_EXCEPTIONS: Readonly<Record<number, string>> = {
  24: '[Ar] 3d⁵ 4s¹',
  29: '[Ar] 3d¹⁰ 4s¹',
  41: '[Kr] 4d⁴ 5s¹',
  42: '[Kr] 4d⁵ 5s¹',
  44: '[Kr] 4d⁷ 5s¹',
  45: '[Kr] 4d⁸ 5s¹',
  46: '[Kr] 4d¹⁰',
  47: '[Kr] 4d¹⁰ 5s¹',
  57: '[Xe] 5d¹ 6s²',
  58: '[Xe] 4f¹ 5d¹ 6s²',
  64: '[Xe] 4f⁷ 5d¹ 6s²',
  78: '[Xe] 4f¹⁴ 5d⁹ 6s¹',
  79: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹',
  89: '[Rn] 6d¹ 7s²',
  90: '[Rn] 6d² 7s²',
  91: '[Rn] 5f² 6d¹ 7s²',
  92: '[Rn] 5f³ 6d¹ 7s²',
  93: '[Rn] 5f⁴ 6d¹ 7s²',
  96: '[Rn] 5f⁷ 6d¹ 7s²',
  103: '[Rn] 5f¹⁴ 7s² 7p¹',
};

/** Orden espectroscópico limpio por número cuántico principal para la parte de valencia. */
const SHELL_DISPLAY_ORDER = [
  '1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p', '4d', '4f',
  '5s', '5p', '5d', '5f', '6s', '6p', '6d', '7s', '7p',
];

/**
 * Calcula la configuración electrónica abreviada con gas noble para cualquier `Z` (`1..118`),
 * respetando las 20 excepciones experimentales IUPAC.
 */
export function getElectronConfiguration(atomicNumber: number): string {
  if (atomicNumber < 1 || atomicNumber > 118 || !Number.isInteger(atomicNumber)) {
    return '—';
  }
  const exactException = EXPERIMENTAL_CONFIG_EXCEPTIONS[atomicNumber];
  if (exactException) return exactException;

  const core = NOBLE_CORES.find((c) => atomicNumber > c.z);
  const coreZ = core ? core.z : 0;
  let remaining = atomicNumber - coreZ;

  const filled: Array<{ label: string; count: number }> = [];
  for (const sub of MADELUNG_SUBSHELLS) {
    if (sub.minZ <= coreZ) continue;
    if (remaining <= 0) break;
    const put = Math.min(sub.cap, remaining);
    filled.push({ label: sub.label, count: put });
    remaining -= put;
  }

  filled.sort(
    (a, b) => SHELL_DISPLAY_ORDER.indexOf(a.label) - SHELL_DISPLAY_ORDER.indexOf(b.label)
  );

  const valenceStr = filled.map((f) => `${f.label}${toSuperscript(f.count)}`).join(' ');
  return core ? `${core.symbol} ${valenceStr}` : valenceStr;
}
