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
import { getAtomicProperties } from '../../data/chemistry/atomicProperties';
import { EXCEPTIONS_REGISTRY } from '../../data/chemistry/exceptionsRegistry';
import {
  ELEMENT_CATEGORY_LABELS,
  getElectronConfiguration,
  getElementBlock,
  IUPAC_GROUPS,
} from '../../lib/chemistry/electronConfig';
import { ELEMENTS_LIST } from '../../lib/chemistry/NameSynthesizer';
import {
  PeriodicTableGrid,
  type PeriodicTableLayerMode,
} from './PeriodicTableGrid';

export type PeriodicLayerMode = PeriodicTableLayerMode;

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

  const matchingAtomicNumbers = useMemo(
    () => new Set(filteredElements.map((el) => el.atomicNumber)),
    [filteredElements]
  );

  const selectedGroupMeta = useMemo(
    () => IUPAC_GROUPS.find((g) => g.number === selectedElement.group),
    [selectedElement.group]
  );
  const selectedBlock = getElementBlock(selectedElement);
  const selectedElectronConfig = getElectronConfiguration(selectedElement.atomicNumber);
  const selectedAtomicProps = useMemo(
    () => getAtomicProperties(selectedElement.atomicNumber),
    [selectedElement.atomicNumber]
  );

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
        className="w-full sm:max-w-5xl xl:max-w-6xl h-[88dvh] sm:h-full bg-[#f8fafc] rounded-t-3xl sm:rounded-t-none sm:rounded-l-3xl shadow-soft-lg border-t sm:border-l border-slate-200/90 flex flex-col overflow-hidden"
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
            <PeriodicTableGrid
              elements={ELEMENTS_LIST}
              selectedSymbol={selectedElement.symbol}
              onSelectElement={(el) => setSelectedSymbol(el.symbol)}
              layer={layer}
              isExamMode={isExamMode}
              matchingAtomicNumbers={matchingAtomicNumbers}
              hasActiveSearch={query.trim().length > 0}
            />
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
                      ? `Masa atómica: ${selectedElement.atomicMass} u · Grupo ${selectedElement.group} · Periodo ${selectedElement.period}`
                      : `${ELEMENT_CATEGORY_LABELS[selectedElement.category]} · Grupo ${selectedElement.group}${selectedGroupMeta ? ` (${selectedGroupMeta.roman})` : ''} · Periodo ${selectedElement.period} · Bloque ${selectedBlock} · Masa ${selectedElement.atomicMass} u · χ = ${selectedElement.electronegativity ?? '—'}`}
                  </p>
                  {!isExamMode && (
                    <p className="text-[11px] font-mono text-[#0F52BA] font-semibold mt-0.5">
                      Config. electrónica: {selectedElectronConfig}
                      {selectedAtomicProps.isConfigAnomaly && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                          Anomalía Aufbau
                        </span>
                      )}
                    </p>
                  )}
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

                  {/* Raíz latina y Propiedades cuánticas / periódicas */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Raíz Tradicional y Propiedades M3–M4
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedElement.latinRoot ? (
                        <>
                          Raíz latina: <span className="text-[#0F52BA] font-mono">{selectedElement.latinRoot}-</span>
                        </>
                      ) : (
                        'Raíz castellana directa'
                      )}
                    </p>
                    <p className="text-[11px] font-mono text-slate-600 tabular-nums">
                      Radio: {selectedAtomicProps.atomicRadiusPm} pm · IE₁:{' '}
                      {selectedAtomicProps.ionizationEnergiesKj[0] ?? '—'} kJ/mol · IE₂:{' '}
                      {selectedAtomicProps.ionizationEnergiesKj[1] ?? '—'} kJ/mol
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Magnetismo neutro:{' '}
                      <strong className="text-slate-900">
                        {selectedAtomicProps.unpairedElectrons > 0
                          ? `Paramagnético (${selectedAtomicProps.unpairedElectrons} e⁻ desapareados)`
                          : 'Diamagnético (0 desapareados)'}
                      </strong>
                    </p>
                    {selectedAtomicProps.anomalyReason && (
                      <p className="text-[11px] text-amber-900 bg-amber-50/90 border border-amber-200/80 rounded-xl px-2.5 py-1.5 mt-1">
                        {selectedAtomicProps.anomalyReason}
                      </p>
                    )}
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

