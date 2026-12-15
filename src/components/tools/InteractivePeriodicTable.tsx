/**
 * ==============================================================================
 * CENTRO DE PRODUCTIVIDAD ESTUDIANTIL - TABLA PERIÓDICA INTERACTIVA DE ELEMENTOS
 * ==============================================================================
 * Componente: InteractivePeriodicTable.tsx (Versión Completa IUPAC 118 Elementos)
 * Propósito: Explorador interactivo completo por 18 Grupos y 7 Periodos (+ bloque f).
 * Proporciona:
 * - Todos los 118 elementos IUPAC con número atómico (Z), grupo, periodo, masa y bloque.
 * - Configuración electrónica completa abreviada y electronegatividad de Pauling.
 * - Estados de oxidación por comportamiento, raíz latina y capas visuales conmutables.
 * - Vista en Cuadrícula IUPAC 18×7 o Lista buscable con filtro por grupo/periodo/familia.
 * ==============================================================================
 */

import React, { useMemo, useState } from 'react';
import { Atom, Grid, List, Search } from 'lucide-react';
import {
  ELEMENT_CATEGORY_LABELS,
  getElectronConfiguration,
  getElementBlock,
  IUPAC_GROUPS,
} from '../../lib/chemistry/electronConfig';
import { ELEMENTS_LIST } from '../../lib/chemistry/NameSynthesizer';
import type { ChemicalElement } from '../../lib/chemistry/types';
import {
  PeriodicTableGrid,
  type PeriodicTableLayerMode,
} from '../chemistry/PeriodicTableGrid';

export type { ChemicalElement };

export interface InteractivePeriodicTableProps {
  className?: string;
}

/**
 * Explorador interactivo completo de la Tabla Periódica (118 elementos, 18 grupos, 7 periodos).
 */
export const InteractivePeriodicTable: React.FC<InteractivePeriodicTableProps> = ({
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [layer, setLayer] = useState<PeriodicTableLayerMode>('classification');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('Fe');

  const selectedElement = useMemo(
    () => ELEMENTS_LIST.find((e) => e.symbol === selectedSymbol) ?? ELEMENTS_LIST[25],
    [selectedSymbol]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return ELEMENTS_LIST;
    return ELEMENTS_LIST.filter(
      (el) =>
        el.name.toLowerCase().includes(q) ||
        el.symbol.toLowerCase().includes(q) ||
        String(el.atomicNumber) === q ||
        `g${el.group}` === q ||
        `p${el.period}` === q
    );
  }, [searchTerm]);

  const matchingAtomicNumbers = useMemo(
    () => new Set(filtered.map((el) => el.atomicNumber)),
    [filtered]
  );

  const selectedGroupMeta = useMemo(
    () => IUPAC_GROUPS.find((g) => g.number === selectedElement.group),
    [selectedElement.group]
  );
  const selectedBlock = getElementBlock(selectedElement);
  const selectedElectronConfig = getElectronConfiguration(selectedElement.atomicNumber);

  return (
    <div
      className={`app-card p-5 sm:p-6 bg-white border border-slate-200/90 shadow-soft space-y-5 ${className}`}
    >
      {/* Encabezado y controles */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#0F52BA] border border-blue-200/80 flex items-center justify-center shrink-0">
            <Atom className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              Tabla Periódica Completa IUPAC (118 Elementos)
            </h3>
            <p className="text-xs text-slate-500">
              Organizada por 18 Grupos verticales y 7 Periodos horizontales (+ Lantánidos y Actínidos). Toca cualquier grupo o periodo para resaltarlo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Capas visuales */}
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'classification', label: 'Clasificación' },
                { id: 'oxidation', label: 'Estados de Oxidación' },
                { id: 'electronegativity', label: 'Electronegatividad' },
                { id: 'block', label: 'Bloques s/p/d/f' },
                { id: 'radius', label: 'Radio atómico' },
                { id: 'ionization', label: '1ª Ionización' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setLayer(chip.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                  layer === chip.id
                    ? 'bg-[#0F52BA] text-white shadow-soft-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Vista cuadrícula vs lista */}
          <div className="inline-flex p-0.5 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-500'
              }`}
              title="Cuadrícula periódica 18×7"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-500'
              }`}
              title="Lista buscable"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Buscador */}
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Símbolo, nombre o Z (ej. 79)..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0F52BA] focus:bg-white transition-all"
            />
          </div>
        </div>
      </div>

      {/* Cuadrícula completa o Lista */}
      {viewMode === 'grid' ? (
        <PeriodicTableGrid
          elements={ELEMENTS_LIST}
          selectedSymbol={selectedElement.symbol}
          onSelectElement={(el) => setSelectedSymbol(el.symbol)}
          layer={layer}
          matchingAtomicNumbers={matchingAtomicNumbers}
          hasActiveSearch={searchTerm.trim().length > 0}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
          {filtered.map((el) => {
            const isSelected = el.symbol === selectedElement.symbol;
            return (
              <button
                key={el.atomicNumber}
                type="button"
                onClick={() => setSelectedSymbol(el.symbol)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                    : 'bg-slate-50/70 border-slate-200 hover:border-[#0F52BA]'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono tabular-nums opacity-75">
                  <span>Z={el.atomicNumber}</span>
                  <span>
                    G{el.group}·P{el.period}
                  </span>
                </div>
                <p className="text-sm font-extrabold mt-1">
                  {el.symbol}{' '}
                  <span className="font-medium text-xs opacity-80">· {el.name}</span>
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Ficha Atómica Completa del Elemento Seleccionado */}
      <div className="p-5 rounded-3xl bg-slate-50/80 border border-slate-200/90 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-[#0F52BA] text-white flex flex-col items-center justify-center shadow-soft">
              <span className="text-[10px] font-mono opacity-85 tabular-nums leading-none">
                {selectedElement.atomicNumber}
              </span>
              <span className="text-xl font-extrabold leading-tight">
                {selectedElement.symbol}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-lg font-extrabold text-slate-900">
                  {selectedElement.name}
                </h4>
                <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-700">
                  {ELEMENT_CATEGORY_LABELS[selectedElement.category]}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-mono tabular-nums mt-0.5">
                Grupo {selectedElement.group}
                {selectedGroupMeta ? ` (${selectedGroupMeta.roman})` : ''} · Periodo{' '}
                {selectedElement.period} · Bloque {selectedBlock} · Masa{' '}
                {selectedElement.atomicMass} u
              </p>
            </div>
          </div>

          {selectedGroupMeta && (
            <span className="text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
              {selectedGroupMeta.familyName}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Configuración Electrónica
            </span>
            <span className="font-mono font-bold text-slate-900 mt-1 block">
              {selectedElectronConfig}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Electronegatividad (Pauling)
            </span>
            <span className="font-mono font-bold text-[#0F52BA] tabular-nums mt-1 block">
              {selectedElement.electronegativity !== null
                ? selectedElement.electronegativity
                : 'N/A (Gas noble)'}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Estados de Oxidación
            </span>
            <div className="flex flex-wrap gap-1 mt-1">
              {selectedElement.oxidationStates.map((ox, idx) => (
                <span
                  key={idx}
                  className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono font-bold text-[11px] tabular-nums"
                >
                  {ox.value > 0 ? `+${ox.value}` : ox.value}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Raíz Tradicional (Latín)
            </span>
            <span className="font-bold text-slate-900 mt-1 block">
              {selectedElement.latinRoot
                ? `${selectedElement.latinRoot}- (${selectedElement.latinRoot}oso / ${selectedElement.latinRoot}ico)`
                : 'Raíz estándar en español'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
