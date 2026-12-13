/**
 * @file PeriodicTableDrawer.tsx
 * @description Tabla Periódica Interactiva Global persistente (Bottom Sheet móvil / Side Drawer escritorio).
 * Soporta vista en Cuadrícula IUPAC clásica (18 grupos + lantánidos/actínidos) y Lista buscable,
 * 3 capas visuales (Clasificación, Estados de oxidación y Electronegatividad), Tarjeta de Inspección
 * conectada con `exceptionsRegistry` e interruptor Modo Estudio / Modo Examen.
 */

import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Grid,
  List,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EXCEPTIONS_REGISTRY } from '../../data/chemistry/exceptionsRegistry';
import { ELEMENTS_LIST } from '../../lib/chemistry/NameSynthesizer';
import type { ChemicalElement, ElementCategory } from '../../lib/chemistry/types';

export type PeriodicLayerMode = 'classification' | 'oxidation' | 'electronegativity';

export interface PeriodicTableDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  /** Cuando true, fuerza el Modo Examen (oculta valencias, nombres y alertas como en un parcial real). */
  lockedExamMode?: boolean;
  /** Permite insertar el símbolo directamente en `ChemInput` / `ChemPad`. */
  onInsertSymbol?: (symbol: string) => void;
  /** Salta al Simulador Infinito enfocado en compuestos del elemento seleccionado. */
  onPracticeElement?: (symbol: string) => void;
}

const CATEGORY_LABELS: Record<ElementCategory, string> = {
  alkali_metal: 'Alcalinos (G1)',
  alkaline_earth: 'Alcalinotérreos (G2)',
  transition_metal: 'Metales de transición',
  post_transition: 'Post-transición',
  metalloid: 'Metaloides',
  reactive_nonmetal: 'No metales',
  halogen: 'Halógenos (G17)',
  noble_gas: 'Gases nobles (G18)',
  lanthanide: 'Lantánidos',
  actinide: 'Actínidos',
};

const CATEGORY_STYLES: Record<ElementCategory, string> = {
  alkali_metal: 'bg-rose-50/80 border-rose-200/80 text-rose-900',
  alkaline_earth: 'bg-amber-50/80 border-amber-200/80 text-amber-900',
  transition_metal: 'bg-blue-50/70 border-blue-200/80 text-slate-900',
  post_transition: 'bg-slate-100 border-slate-300/80 text-slate-900',
  metalloid: 'bg-teal-50/80 border-teal-200/80 text-teal-900',
  reactive_nonmetal: 'bg-emerald-50/80 border-emerald-200/80 text-emerald-900',
  halogen: 'bg-indigo-50/80 border-indigo-200/80 text-indigo-900',
  noble_gas: 'bg-purple-50/70 border-purple-200/80 text-purple-900',
  lanthanide: 'bg-sky-50/70 border-sky-200/80 text-sky-900',
  actinide: 'bg-stone-100 border-stone-300/80 text-stone-900',
};

function getElectronegativityCellStyle(en: number | null): string {
  if (en === null) return 'bg-slate-50 border-slate-200/70 text-slate-400';
  if (en >= 3.0) return 'bg-[#0F52BA] border-[#0F52BA] text-white';
  if (en >= 2.4) return 'bg-blue-500 border-blue-500 text-white';
  if (en >= 1.9) return 'bg-blue-200 border-blue-300 text-slate-900';
  if (en >= 1.3) return 'bg-blue-100 border-blue-200 text-slate-900';
  return 'bg-slate-100 border-slate-200 text-slate-800';
}

function getGridPlacement(el: ChemicalElement): { row: number; col: number } {
  if (el.atomicNumber >= 57 && el.atomicNumber <= 71) {
    return { row: 9, col: el.atomicNumber - 57 + 4 };
  }
  if (el.atomicNumber >= 89 && el.atomicNumber <= 103) {
    return { row: 10, col: el.atomicNumber - 89 + 4 };
  }
  return { row: el.period, col: el.group };
}

/**
 * Drawer global de la Tabla Periódica Interactiva.
 */
export const PeriodicTableDrawer: React.FC<PeriodicTableDrawerProps> = ({
  isOpen,
  onClose,
  lockedExamMode = false,
  onInsertSymbol,
  onPracticeElement,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [layer, setLayer] = useState<PeriodicLayerMode>('oxidation');
  const [userExamMode, setUserExamMode] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('Fe');

  const isExamMode = lockedExamMode || userExamMode;

  const selectedElement = useMemo(
    () => ELEMENTS_LIST.find((e) => e.symbol === selectedSymbol) ?? ELEMENTS_LIST[25],
    [selectedSymbol]
  );

  const filteredElements = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ELEMENTS_LIST;
    return ELEMENTS_LIST.filter(
      (e) =>
        e.symbol.toLowerCase().includes(q) ||
        String(e.atomicNumber) === q ||
        (!isExamMode && e.name.toLowerCase().includes(q))
    );
  }, [query, isExamMode]);

  const elementExceptions = useMemo(
    () =>
      EXCEPTIONS_REGISTRY.filter(
        (rule) =>
          selectedElement.exceptionIds.includes(rule.id) ||
          rule.affectedElements.includes(selectedElement.symbol)
      ),
    [selectedElement]
  );

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  const content = (
    <div
      className="fixed inset-0 z-[10010] flex items-end sm:items-stretch sm:justify-end bg-slate-900/35 backdrop-blur-[2px] transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-4xl h-[88dvh] sm:h-full bg-[#f8fafc] rounded-t-3xl sm:rounded-t-none sm:rounded-l-3xl shadow-soft-lg border-t sm:border-l border-slate-200/90 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra superior */}
        <div className="px-4 sm:px-6 py-4 bg-white border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                Tabla Periódica IUPAC (118 Elementos)
              </span>
              {isExamMode && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                  Modo Parcial Activo
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              Consulta Rápida y Tarjeta de Inspección
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch Modo Estudio / Examen */}
            <button
              type="button"
              disabled={lockedExamMode}
              onClick={() => setUserExamMode((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                lockedExamMode
                  ? 'bg-amber-50 text-amber-800 border-amber-200 cursor-not-allowed opacity-80'
                  : isExamMode
                  ? 'bg-slate-900 text-white border-slate-900 cursor-pointer'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer'
              }`}
              title={
                lockedExamMode
                  ? 'Bloqueado en Modo Examen durante el Parcial Adaptativo'
                  : 'Ocultar ayudas para simular una tabla periódica de examen'
              }
            >
              {isExamMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{isExamMode ? 'Modo Examen' : 'Modo Estudio'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Cerrar tabla periódica"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controles de vista, buscador y capas */}
        <div className="px-4 sm:px-6 py-3 bg-white/80 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isExamMode ? 'Buscar símbolo o Z (Modo Examen)...' : 'Buscar símbolo, nombre o Z...'
              }
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-[#0F52BA]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {!isExamMode &&
              (
                [
                  { id: 'classification', label: 'Clasificación' },
                  { id: 'oxidation', label: 'Estados de Oxidación' },
                  { id: 'electronegativity', label: 'Electronegatividad' },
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

            <div className="inline-flex p-0.5 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-500'
                }`}
                title="Cuadrícula periódica"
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
          </div>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {viewMode === 'grid' ? (
            <div className="overflow-x-auto pb-2">
              <div
                className="grid gap-1 min-w-[740px]"
                style={{ gridTemplateColumns: 'repeat(18, minmax(38px, 1fr))' }}
              >
                {ELEMENTS_LIST.map((el) => {
                  const pos = getGridPlacement(el);
                  const matches = filteredElements.some((m) => m.atomicNumber === el.atomicNumber);
                  const isSelected = el.symbol === selectedElement.symbol;
                  const isAmphoteric = el.oxidationStates.some((s) => s.role === 'amphoteric');
                  const hasExceptions = el.exceptionIds.length > 0;

                  const cellClass = isExamMode
                    ? 'bg-white border-slate-200 text-slate-900'
                    : layer === 'electronegativity'
                    ? getElectronegativityCellStyle(el.electronegativity)
                    : CATEGORY_STYLES[el.category];

                  const commonStates = el.oxidationStates
                    .filter((s) => s.frequency === 'common')
                    .slice(0, 3)
                    .map((s) => (s.value > 0 ? `+${s.value}` : `${s.value}`))
                    .join(',');

                  return (
                    <button
                      key={el.atomicNumber}
                      type="button"
                      onClick={() => setSelectedSymbol(el.symbol)}
                      style={{ gridColumn: pos.col, gridRow: pos.row }}
                      className={`relative p-1 rounded-lg border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[46px] ${cellClass} ${
                        isSelected ? 'ring-2 ring-[#0F52BA] scale-[1.04] z-10 shadow-soft-md' : 'hover:scale-[1.03]'
                      } ${!matches && query.trim() ? 'opacity-20' : 'opacity-100'}`}
                    >
                      <div className="flex items-center justify-between text-[8px] font-mono tabular-nums opacity-75 leading-none">
                        <span>{el.atomicNumber}</span>
                        {!isExamMode && (isAmphoteric || hasExceptions) && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[#0F52BA]"
                            title="Elemento anfótero o con excepción clave"
                          />
                        )}
                      </div>
                      <span className="text-xs font-extrabold leading-none text-center my-0.5">
                        {el.symbol}
                      </span>
                      {!isExamMode && (
                        <span className="text-[7px] font-mono truncate text-center leading-none opacity-80">
                          {layer === 'electronegativity'
                            ? el.electronegativity ?? '—'
                            : layer === 'oxidation'
                            ? commonStates || '0'
                            : el.name.slice(0, 6)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {filteredElements.map((el) => {
                const isSelected = el.symbol === selectedElement.symbol;
                return (
                  <button
                    key={el.atomicNumber}
                    type="button"
                    onClick={() => setSelectedSymbol(el.symbol)}
                    className={`p-3 rounded-2xl bg-white border text-left transition-all cursor-pointer flex items-center justify-between ${
                      isSelected ? 'border-[#0F52BA] ring-2 ring-[#0F52BA]/25' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                        Z = {el.atomicNumber}
                      </span>
                      <p className="text-sm font-bold text-slate-900">
                        {el.symbol} {!isExamMode && <span className="font-medium text-slate-500">· {el.name}</span>}
                      </p>
                    </div>
                    {onInsertSymbol && (
                      <span className="text-[10px] font-bold text-[#0F52BA]">Elegir</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Tarjeta de Inspección del Elemento */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[#0F52BA] text-white flex flex-col items-center justify-center shadow-soft">
                  <span className="text-[10px] font-mono opacity-80 tabular-nums leading-none">
                    {selectedElement.atomicNumber}
                  </span>
                  <span className="text-xl font-extrabold leading-tight">{selectedElement.symbol}</span>
                </div>
                <div>
                  <h4 className="text-lg font-extrabold text-slate-900">
                    {isExamMode ? `Elemento Z = ${selectedElement.atomicNumber}` : selectedElement.name}
                  </h4>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    {isExamMode
                      ? `Grupo ${selectedElement.group} · Periodo ${selectedElement.period}`
                      : `${CATEGORY_LABELS[selectedElement.category]} · Masa ${selectedElement.atomicMass} u · χ = ${selectedElement.electronegativity ?? '—'}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onInsertSymbol && (
                  <button
                    type="button"
                    onClick={() => {
                      onInsertSymbol(selectedElement.symbol);
                      onClose();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Insertar "{selectedElement.symbol}"</span>
                  </button>
                )}

                {!isExamMode && onPracticeElement && (
                  <button
                    type="button"
                    onClick={() => {
                      onPracticeElement(selectedElement.symbol);
                      onClose();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Practicar compuestos con {selectedElement.symbol}</span>
                  </button>
                )}
              </div>
            </div>

            {isExamMode ? (
              <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                Modo Examen activo: los estados de oxidación, raíces latinas y alertas de examen están ocultos como en un parcial real.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Estados de oxidación por comportamiento */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Estados de Oxidación por Comportamiento
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedElement.oxidationStates.map((ox, i) => {
                        const roleTone =
                          ox.role === 'basic'
                            ? 'bg-blue-50 text-[#0F52BA] border-blue-200'
                            : ox.role === 'acidic'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : ox.role === 'amphoteric'
                            ? 'bg-amber-50 text-amber-900 border-amber-200'
                            : 'bg-slate-200 text-slate-700 border-slate-300';
                        const roleLabel =
                          ox.role === 'basic'
                            ? 'básico'
                            : ox.role === 'acidic'
                            ? 'ácido'
                            : ox.role === 'amphoteric'
                            ? 'anfótero'
                            : 'neutro';
                        return (
                          <span
                            key={i}
                            className={`px-2 py-1 rounded-lg border text-[11px] font-mono font-bold tabular-nums ${roleTone}`}
                          >
                            {ox.value > 0 ? `+${ox.value}` : ox.value} ({roleLabel})
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Raíz latina */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Raíz en Nomenclatura Tradicional
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedElement.latinRoot ? (
                        <>
                          Raíz latina obligatoria: <span className="text-[#0F52BA] font-mono">{selectedElement.latinRoot}-</span>
                        </>
                      ) : (
                        'Usa raíz castellana directa del elemento'
                      )}
                    </p>
                  </div>
                </div>

                {/* Alertas vinculadas a la Bóveda de Excepciones */}
                {elementExceptions.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Alertas de Examen Vinculadas ({elementExceptions.length})</span>
                    </span>
                    <div className="space-y-2">
                      {elementExceptions.map((rule) => (
                        <div
                          key={rule.id}
                          className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs space-y-1"
                        >
                          <p className="font-bold text-amber-950">{rule.title}</p>
                          <p className="text-amber-900 leading-relaxed">{rule.examTrap}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};

