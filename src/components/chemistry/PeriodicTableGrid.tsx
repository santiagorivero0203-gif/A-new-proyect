/**
 * @file PeriodicTableGrid.tsx
 * @description Cuadrícula IUPAC completa de 118 elementos organizada en 18 grupos verticales
 * (con notación IUPAC 1–18 y clásica IA–VIIIA / IIIB–IIB) y 7 periodos horizontales más las
 * series de Lantánidos (57–71) y Actínidos (89–103), con resaltado interactivo por grupo,
 * periodo o categoría.
 */

import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { getAtomicProperties } from '../../data/chemistry/atomicProperties';
import {
  ELEMENT_CATEGORY_LABELS,
  ELEMENT_CATEGORY_STYLES,
  getElementBlock,
  getPeriodicGridPosition,
  IUPAC_GROUPS,
} from '../../lib/chemistry/electronConfig';
import type { ChemicalElement, ElementCategory } from '../../lib/chemistry/types';

export type PeriodicTableLayerMode =
  | 'classification'
  | 'oxidation'
  | 'electronegativity'
  | 'block'
  | 'radius'
  | 'ionization';

export interface PeriodicTableGridProps {
  elements: readonly ChemicalElement[];
  selectedSymbol: string;
  onSelectElement: (element: ChemicalElement) => void;
  layer: PeriodicTableLayerMode;
  isExamMode?: boolean;
  /** Conjunto opcional de Z que coinciden con la búsqueda actual. */
  matchingAtomicNumbers?: ReadonlySet<number>;
  hasActiveSearch?: boolean;
}

const ALL_CATEGORIES_ORDER: readonly ElementCategory[] = [
  'alkali_metal',
  'alkaline_earth',
  'transition_metal',
  'post_transition',
  'metalloid',
  'reactive_nonmetal',
  'halogen',
  'noble_gas',
  'lanthanide',
  'actinide',
];

function getElectronegativityCellStyle(en: number | null): string {
  if (en === null) return 'bg-slate-50 border-slate-200/70 text-slate-400';
  if (en >= 3.0) return 'bg-[#0F52BA] border-[#0F52BA] text-white';
  if (en >= 2.4) return 'bg-blue-500 border-blue-500 text-white';
  if (en >= 1.9) return 'bg-blue-200 border-blue-300 text-slate-900';
  if (en >= 1.3) return 'bg-blue-100 border-blue-200 text-slate-900';
  return 'bg-slate-100 border-slate-200 text-slate-800';
}

function getBlockCellStyle(block: 's' | 'p' | 'd' | 'f'): string {
  switch (block) {
    case 's':
      return 'bg-sky-50/90 border-sky-200/90 text-sky-950';
    case 'p':
      return 'bg-emerald-50/85 border-emerald-200/90 text-emerald-950';
    case 'd':
      return 'bg-blue-50/85 border-blue-200/90 text-slate-900';
    case 'f':
      return 'bg-stone-100/90 border-stone-300/85 text-stone-900';
  }
}

function getRadiusCellStyle(radiusPm: number): string {
  if (radiusPm >= 220) return 'bg-slate-900 border-slate-900 text-white';
  if (radiusPm >= 175) return 'bg-slate-700 border-slate-700 text-white';
  if (radiusPm >= 140) return 'bg-slate-300 border-slate-400 text-slate-900';
  if (radiusPm >= 95) return 'bg-slate-200 border-slate-300 text-slate-900';
  return 'bg-slate-50 border-slate-200 text-slate-700';
}

function getIonizationCellStyle(ie1: number | undefined): string {
  if (!ie1) return 'bg-slate-50 border-slate-200 text-slate-400';
  if (ie1 >= 1500) return 'bg-[#0F52BA] border-[#0F52BA] text-white';
  if (ie1 >= 1050) return 'bg-blue-500 border-blue-500 text-white';
  if (ie1 >= 760) return 'bg-blue-200 border-blue-300 text-slate-900';
  if (ie1 >= 550) return 'bg-blue-100 border-blue-200 text-slate-900';
  return 'bg-slate-100 border-slate-200 text-slate-800';
}

/**
 * Matriz periódica IUPAC completa (18 grupos × 7 periodos + bloque f) con interacción limpia.
 */
export const PeriodicTableGrid: React.FC<PeriodicTableGridProps> = ({
  elements,
  selectedSymbol,
  onSelectElement,
  layer,
  isExamMode = false,
  matchingAtomicNumbers,
  hasActiveSearch = false,
}) => {
  const [activeGroup, setActiveGroup] = useState<number | null>(null);
  const [activePeriod, setActivePeriod] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<ElementCategory | null>(null);

  const hasStructuralFilter =
    activeGroup !== null || activePeriod !== null || activeCategory !== null;

  const activeFilterSummary = useMemo(() => {
    if (activeGroup !== null) {
      const grp = IUPAC_GROUPS.find((g) => g.number === activeGroup);
      return grp
        ? `Grupo ${grp.number} (${grp.roman}) · ${grp.familyName}`
        : `Grupo ${activeGroup}`;
    }
    if (activePeriod !== null) {
      return `Periodo ${activePeriod} (nivel energético n = ${activePeriod})`;
    }
    if (activeCategory !== null) {
      return `Familia: ${ELEMENT_CATEGORY_LABELS[activeCategory]}`;
    }
    return null;
  }, [activeGroup, activePeriod, activeCategory]);

  const clearFilters = () => {
    setActiveGroup(null);
    setActivePeriod(null);
    setActiveCategory(null);
  };

  const toggleGroup = (groupNum: number) => {
    setActivePeriod(null);
    setActiveCategory(null);
    setActiveGroup((prev) => (prev === groupNum ? null : groupNum));
  };

  const togglePeriod = (periodNum: number) => {
    setActiveGroup(null);
    setActiveCategory(null);
    setActivePeriod((prev) => (prev === periodNum ? null : periodNum));
  };

  const toggleCategory = (cat: ElementCategory) => {
    setActiveGroup(null);
    setActivePeriod(null);
    setActiveCategory((prev) => (prev === cat ? null : cat));
  };

  return (
    <div className="space-y-3">
      {/* Barra sutil de resaltado por Grupo, Periodo o Categoría */}
      {activeFilterSummary && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-blue-50/80 border border-blue-200/80 text-xs text-[#0F52BA]">
          <span className="font-semibold">
            Resaltando: <strong>{activeFilterSummary}</strong>
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-blue-200 text-[11px] font-bold hover:bg-blue-50 cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Limpiar</span>
          </button>
        </div>
      )}

      {/* Rejilla IUPAC completa 19 cols × 11 rows */}
      <div className="overflow-x-auto pb-2">
        <div
          className="grid gap-1 min-w-[820px]"
          style={{
            gridTemplateColumns: '34px repeat(18, minmax(40px, 1fr))',
            gridTemplateRows: 'auto repeat(7, minmax(46px, auto)) 10px repeat(2, minmax(46px, auto))',
          }}
        >
          {/* Esquina superior izquierda: G / P */}
          <div
            style={{ gridColumn: 1, gridRow: 1 }}
            className="flex flex-col items-center justify-center rounded-lg bg-slate-100/90 border border-slate-200/80 text-[8px] font-mono font-bold text-slate-500 leading-tight py-1 select-none"
            title="Filas = Periodos (1–7) · Columnas = Grupos IUPAC (1–18)"
          >
            <span>G→</span>
            <span>P↓</span>
          </div>

          {/* Encabezados de los 18 Grupos IUPAC (fila 1, cols 2..19) */}
          {IUPAC_GROUPS.map((grp) => {
            const isActive = activeGroup === grp.number;
            return (
              <button
                key={`grp-${grp.number}`}
                type="button"
                onClick={() => toggleGroup(grp.number)}
                style={{ gridColumn: grp.number + 1, gridRow: 1 }}
                title={`Grupo ${grp.number} (${grp.roman}): ${grp.familyName}. Clic para resaltar columna`}
                className={`py-1 px-0.5 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center justify-center leading-tight ${
                  isActive
                    ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-xs'
                    : 'bg-white/90 hover:bg-blue-50/70 border-slate-200/80 text-slate-700'
                }`}
              >
                <span className="text-[10px] font-mono font-extrabold tabular-nums">
                  {grp.number}
                </span>
                <span
                  className={`text-[7px] font-mono leading-none ${
                    isActive ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {grp.roman}
                </span>
              </button>
            );
          })}

          {/* Etiquetas de los 7 Periodos (col 1, filas 2..8) */}
          {[1, 2, 3, 4, 5, 6, 7].map((periodNum) => {
            const isActive = activePeriod === periodNum;
            return (
              <button
                key={`per-${periodNum}`}
                type="button"
                onClick={() => togglePeriod(periodNum)}
                style={{ gridColumn: 1, gridRow: periodNum + 1 }}
                title={`Periodo ${periodNum}. Clic para resaltar fila completa`}
                className={`rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer tabular-nums ${
                  isActive
                    ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-xs'
                    : 'bg-white/90 hover:bg-blue-50/70 border-slate-200/80 text-slate-600'
                }`}
              >
                <span className="text-[11px] font-mono font-extrabold leading-none">
                  {periodNum}
                </span>
              </button>
            );
          })}

          {/* Marcadores de serie en Grupo 3 (Periodo 6 -> 57-71, Periodo 7 -> 89-103) */}
          <button
            type="button"
            onClick={() => toggleCategory('lanthanide')}
            style={{ gridColumn: 4, gridRow: 7 }}
            title="Serie de los Lantánidos (Z 57–71). Clic para resaltar"
            className={`p-1 rounded-lg border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              activeCategory === 'lanthanide'
                ? 'bg-sky-600 border-sky-600 text-white shadow-soft-xs'
                : 'bg-sky-50/80 border-sky-200/90 text-sky-900 hover:bg-sky-100/80'
            }`}
          >
            <span className="text-[9px] font-mono font-extrabold tabular-nums leading-none">
              57–71
            </span>
            <span className="text-[7px] font-semibold mt-0.5 leading-none">* Lant.</span>
          </button>

          <button
            type="button"
            onClick={() => toggleCategory('actinide')}
            style={{ gridColumn: 4, gridRow: 8 }}
            title="Serie de los Actínidos (Z 89–103). Clic para resaltar"
            className={`p-1 rounded-lg border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              activeCategory === 'actinide'
                ? 'bg-stone-700 border-stone-700 text-white shadow-soft-xs'
                : 'bg-stone-100/90 border-stone-300/90 text-stone-800 hover:bg-stone-200/70'
            }`}
          >
            <span className="text-[9px] font-mono font-extrabold tabular-nums leading-none">
              89–103
            </span>
            <span className="text-[7px] font-semibold mt-0.5 leading-none">** Act.</span>
          </button>

          {/* Etiquetas de referencia para filas de bloque f (Lantánidos y Actínidos) */}
          <button
            type="button"
            onClick={() => togglePeriod(6)}
            style={{ gridColumn: 1, gridRow: 10 }}
            title="Bloque 4f (pertenece al Periodo 6, Grupo 3)"
            className="rounded-lg border border-sky-200/80 bg-sky-50/60 text-sky-800 text-[10px] font-mono font-bold flex items-center justify-center cursor-pointer hover:bg-sky-100/70"
          >
            6*
          </button>
          <button
            type="button"
            onClick={() => toggleCategory('lanthanide')}
            style={{ gridColumn: '2 / span 3', gridRow: 10 }}
            className="px-2 rounded-lg border border-sky-200/70 bg-sky-50/50 text-sky-900 text-[10px] font-bold flex items-center justify-end text-right hover:bg-sky-100/70 cursor-pointer"
          >
            Lantánidos (57–71) →
          </button>

          <button
            type="button"
            onClick={() => togglePeriod(7)}
            style={{ gridColumn: 1, gridRow: 11 }}
            title="Bloque 5f (pertenece al Periodo 7, Grupo 3)"
            className="rounded-lg border border-stone-300/80 bg-stone-100/80 text-stone-700 text-[10px] font-mono font-bold flex items-center justify-center cursor-pointer hover:bg-stone-200/70"
          >
            7**
          </button>
          <button
            type="button"
            onClick={() => toggleCategory('actinide')}
            style={{ gridColumn: '2 / span 3', gridRow: 11 }}
            className="px-2 rounded-lg border border-stone-300/70 bg-stone-100/60 text-stone-800 text-[10px] font-bold flex items-center justify-end text-right hover:bg-stone-200/70 cursor-pointer"
          >
            Actínidos (89–103) →
          </button>

          {/* Los 118 Elementos en sus coordenadas exactas */}
          {elements.map((el) => {
            const pos = getPeriodicGridPosition(el);
            const isSelected = el.symbol === selectedSymbol;
            const matchesSearch = !hasActiveSearch || Boolean(matchingAtomicNumbers?.has(el.atomicNumber));
            const matchesStructural =
              (!activeGroup || el.group === activeGroup) &&
              (!activePeriod || el.period === activePeriod) &&
              (!activeCategory || el.category === activeCategory);

            const isHighlighted = matchesSearch && matchesStructural;
            const isAmphoteric = el.oxidationStates.some((s) => s.role === 'amphoteric');
            const hasExceptions = el.exceptionIds.length > 0;
            const block = getElementBlock(el);
            const atomicProps = getAtomicProperties(el.atomicNumber);
            const ie1 = atomicProps.ionizationEnergiesKj[0];

            const cellClass = isExamMode
              ? 'bg-white border-slate-200 text-slate-900'
              : layer === 'electronegativity'
              ? getElectronegativityCellStyle(el.electronegativity)
              : layer === 'block'
              ? getBlockCellStyle(block)
              : layer === 'radius'
              ? getRadiusCellStyle(atomicProps.atomicRadiusPm)
              : layer === 'ionization'
              ? getIonizationCellStyle(ie1)
              : ELEMENT_CATEGORY_STYLES[el.category];

            const commonStates = el.oxidationStates
              .filter((s) => s.frequency === 'common')
              .slice(0, 3)
              .map((s) => (s.value > 0 ? `+${s.value}` : `${s.value}`))
              .join(',');

            return (
              <button
                key={el.atomicNumber}
                type="button"
                onClick={() => onSelectElement(el)}
                style={{ gridColumn: pos.col, gridRow: pos.row }}
                title={
                  isExamMode
                    ? `Z=${el.atomicNumber} (${el.symbol}) · Masa ${el.atomicMass} u · G${el.group} P${el.period}`
                    : `${el.name} (${el.symbol}) · Z=${el.atomicNumber} · G${el.group} P${el.period}`
                }
                className={`relative p-1 rounded-lg border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[46px] ${cellClass} ${
                  isSelected
                    ? 'ring-2 ring-[#0F52BA] scale-[1.06] z-10 shadow-soft-md'
                    : 'hover:scale-[1.03]'
                } ${!isHighlighted && (hasActiveSearch || hasStructuralFilter) ? 'opacity-20' : 'opacity-100'}`}
              >
                <div className="flex items-center justify-between text-[8px] font-mono tabular-nums opacity-75 leading-none">
                  <span>{el.atomicNumber}</span>
                  {!isExamMode && (isAmphoteric || hasExceptions) && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#0F52BA]"
                      title="Elemento anfótero o con excepción de nomenclatura"
                    />
                  )}
                </div>
                <span className="text-xs font-extrabold leading-none text-center my-0.5">
                  {el.symbol}
                </span>
                <span className="text-[7px] font-mono truncate text-center leading-none opacity-80">
                  {isExamMode
                    ? el.atomicMass
                    : layer === 'electronegativity'
                    ? el.electronegativity ?? '—'
                    : layer === 'oxidation'
                    ? commonStates || '0'
                    : layer === 'block'
                    ? `blq ${block}`
                    : layer === 'radius'
                    ? `${atomicProps.atomicRadiusPm} pm`
                    : layer === 'ionization'
                    ? `${ie1 ?? '—'}`
                    : el.name.slice(0, 6)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Leyenda interactiva de las 10 familias IUPAC (oculta en Modo Examen) */}
      {!isExamMode && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {ALL_CATEGORIES_ORDER.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer ${
                  ELEMENT_CATEGORY_STYLES[cat]
                } ${active ? 'ring-2 ring-[#0F52BA] font-bold' : 'opacity-85 hover:opacity-100'}`}
              >
                {ELEMENT_CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
