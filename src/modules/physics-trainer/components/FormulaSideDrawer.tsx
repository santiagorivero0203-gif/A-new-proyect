/**
 * @file FormulaSideDrawer.tsx
 * @description Panel lateral fijo en escritorio (~360 px, colapsable) y bottom-sheet
 * en móvil para consultar fórmulas sin perder el estado del problema activo.
 * Implementa el Puente Automático de Vectores ("Aprender sobre la marcha") cuando
 * un problema de Cinemática tiene `usesVectors === true`.
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  Compass,
  Filter,
  Layers,
  PanelRightClose,
  PanelRightOpen,
  X,
} from 'lucide-react';
import { KINEMATICS_FORMULAS } from '../data/formulasKinematics.ts';
import { getFormulasByIds, VECTORS_FORMULAS } from '../data/formulasVectors.ts';
import type {
  FormulaCard,
  FormulaDisplayScope,
  GeneratedProblem,
  PhysicsSection,
} from '../types.ts';
import { MathText } from './MathText.tsx';

export interface FormulaSideDrawerProps {
  problem: GeneratedProblem;
  displayScope: FormulaDisplayScope;
  onChangeDisplayScope: (scope: FormulaDisplayScope) => void;
  onUsedVectorBridge?: () => void;
}

/**
 * Visor de fórmulas con Puente Contextual Automático hacia Vectores.
 */
export const FormulaSideDrawer: React.FC<FormulaSideDrawerProps> = ({
  problem,
  displayScope,
  onChangeDisplayScope,
  onUsedVectorBridge,
}) => {
  const showVectorBridgeTab =
    problem.section === 'kinematics' && problem.usesVectors === true;

  const [activeDrawerTab, setActiveDrawerTab] = useState<PhysicsSection>(() =>
    problem.section === 'vectors' ? 'vectors' : 'kinematics'
  );
  const [desktopCollapsed, setDesktopCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  // Sincronizar pestaña si el problema cambia a sección de Vectores
  const effectiveTab: PhysicsSection =
    problem.section === 'vectors'
      ? 'vectors'
      : showVectorBridgeTab
      ? activeDrawerTab
      : 'kinematics';

  const relevantVectorCount = problem.formulaIds.vectors.length;

  const visibleFormulas: FormulaCard[] = useMemo(() => {
    if (displayScope === 'relevant-only') {
      const targetIds =
        effectiveTab === 'vectors'
          ? problem.formulaIds.vectors
          : problem.formulaIds.kinematics;
      return getFormulasByIds(targetIds);
    }

    if (effectiveTab === 'vectors') {
      return VECTORS_FORMULAS;
    }

    // En modo "Todo el tema" para Cinemática, mostrar todas las de Cinemática
    return KINEMATICS_FORMULAS;
  }, [displayScope, effectiveTab, problem.formulaIds.kinematics, problem.formulaIds.vectors]);

  const handleSelectTab = (tab: PhysicsSection) => {
    setActiveDrawerTab(tab);
    if (tab === 'vectors' && showVectorBridgeTab && onUsedVectorBridge) {
      onUsedVectorBridge();
    }
  };

  const renderDrawerBody = () => (
    <div className="flex flex-col h-full gap-3">
      {/* Cabecera y Puente de Vectores */}
      <div className="space-y-2.5 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#0F52BA] dark:text-blue-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Fórmulas
            </h3>
          </div>
          {showVectorBridgeTab && (
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200/80 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 text-[10px] font-semibold">
              Puente Vectores
            </span>
          )}
        </div>

        {/* Tabs [Cinemática] | [Vectores · N útiles] cuando applies */}
        {showVectorBridgeTab && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
            <button
              type="button"
              onClick={() => handleSelectTab('kinematics')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                effectiveTab === 'kinematics'
                  ? 'bg-white text-[#0F52BA] shadow-soft-xs dark:bg-slate-950 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Cinemática ({problem.formulaIds.kinematics.length})
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('vectors')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                effectiveTab === 'vectors'
                  ? 'bg-white text-[#0F52BA] shadow-soft-xs dark:bg-slate-950 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>
                Vectores {relevantVectorCount > 0 ? `· ${relevantVectorCount} útiles` : ''}
              </span>
            </button>
          </div>
        )}

        {/* Sub-control: Todo el tema vs Solo útiles para este ejercicio */}
        <div className="flex items-center gap-1.5">
          <Filter className="w-3 h-3 text-slate-400 shrink-0" />
          <div className="grid grid-cols-2 gap-1 flex-1 p-0.5 rounded-lg bg-slate-100/80 dark:bg-slate-800/70">
            <button
              type="button"
              onClick={() => onChangeDisplayScope('all-topic')}
              className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                displayScope === 'all-topic'
                  ? 'bg-white text-slate-900 shadow-soft-2xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Todo el tema
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayScope('relevant-only')}
              className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                displayScope === 'relevant-only'
                  ? 'bg-white text-[#0F52BA] shadow-soft-2xs dark:bg-slate-900 dark:text-blue-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Solo útiles
            </button>
          </div>
        </div>
      </div>

      {/* Recordatorio rápido + diagrama de cuadrantes cuando la pestaña Vectores está activa */}
      {effectiveTab === 'vectors' && (
        <div className="p-3 rounded-xl bg-blue-50/75 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-800/60 space-y-2">
          <div className="text-[11px] font-bold text-[#0F52BA] dark:text-blue-300 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Regla de cuadrantes para arctan(Ay / Ax)</span>
          </div>
          <div className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 88 88"
              className="w-20 h-20 shrink-0 rounded-lg bg-white/90 dark:bg-slate-900 border border-blue-200/70 dark:border-blue-800/60"
              aria-label="Diagrama visual de corrección de cuadrantes"
            >
              <line x1="6" y1="44" x2="82" y2="44" stroke="#94a3b8" strokeWidth="1" />
              <line x1="44" y1="6" x2="44" y2="82" stroke="#94a3b8" strokeWidth="1" />
              <text x="64" y="25" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-mono font-bold">+0°</text>
              <text x="24" y="25" textAnchor="middle" className="fill-[#0F52BA] dark:fill-blue-300 text-[8px] font-mono font-bold">+180°</text>
              <text x="24" y="66" textAnchor="middle" className="fill-[#0F52BA] dark:fill-blue-300 text-[8px] font-mono font-bold">+180°</text>
              <text x="64" y="66" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-mono font-bold">+360°</text>
            </svg>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug space-y-1">
              <p>
                <strong>Ax &lt; 0</strong> (Q-II / Q-III): <strong>sumar +180°</strong>.
              </p>
              <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                Ej. (-4, +3) → arctan = -36.9° → +180° = <strong>143.1°</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Lista scrolleable de tarjetas */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 max-h-[540px]">
        {visibleFormulas.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 text-xs text-slate-500 text-center">
            No hay fórmulas específicas registradas en esta pestaña para este problema. Cambia a{' '}
            <strong>Todo el tema</strong> para ver el catálogo completo.
          </div>
        ) : (
          visibleFormulas.map((formula) => {
            const isHighlighted =
              problem.formulaIds.kinematics.includes(formula.id) ||
              problem.formulaIds.vectors.includes(formula.id);
            return (
              <article
                key={formula.id}
                className={`p-3 rounded-xl border transition-colors space-y-1.5 ${
                  isHighlighted && displayScope === 'all-topic'
                    ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200/80 dark:border-blue-800/60'
                    : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {formula.subtopic}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {formula.name}
                    </h4>
                  </div>
                  {formula.missingVariable && (
                    <span className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[10px] font-mono text-slate-600 dark:text-slate-300 shrink-0">
                      {formula.missingVariable}
                    </span>
                  )}
                </div>

                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 overflow-x-auto text-slate-900 dark:text-slate-100">
                  <MathText text={`$$${formula.latex}$$`} display />
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {formula.whenToUse}
                </p>

                <div className="flex items-start gap-1.5 text-[10px] text-amber-800 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/50 rounded-lg px-2 py-1.5">
                  <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                  <span>{formula.pitfallWarning}</span>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Escritorio: Panel lateral fijo colapsable (~360px) */}
      <aside
        aria-label="Panel lateral de fórmulas"
        className={`hidden lg:flex flex-col shrink-0 transition-all duration-200 ${
          desktopCollapsed ? 'w-12' : 'w-[360px]'
        }`}
      >
        {desktopCollapsed ? (
          <button
            type="button"
            onClick={() => setDesktopCollapsed(false)}
            className="p-3 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-soft-xs flex flex-col items-center gap-2 text-slate-600 hover:text-[#0F52BA] cursor-pointer"
            title="Expandir visor de fórmulas"
          >
            <PanelRightOpen className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider [writing-mode:vertical-rl]">
              Fórmulas
            </span>
          </button>
        ) : (
          <div className="sticky top-4 p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-soft-sm space-y-2">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDesktopCollapsed(true)}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <PanelRightClose className="w-3.5 h-3.5" />
                <span>Ocultar panel</span>
              </button>
            </div>
            {renderDrawerBody()}
          </div>
        )}
      </aside>

      {/* Móvil: Botón flotante discreto + Bottom-Sheet deslizable */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="fixed bottom-20 right-4 z-40 px-4 py-2.5 rounded-full bg-slate-900/95 text-white shadow-soft-lg border border-slate-700/80 backdrop-blur-md text-xs font-bold flex items-center gap-2 active:scale-95 transition-transform cursor-pointer"
        >
          <Layers className="w-4 h-4 text-blue-400" />
          <span>Fórmulas</span>
          {showVectorBridgeTab && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#0F52BA] text-[10px] font-mono">
              +Vec
            </span>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/40 backdrop-blur-xs">
            <div
              className="flex-1"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <div className="max-h-[80vh] rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-2xl p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between pb-1">
                <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Cerrar panel de fórmulas"
                  className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderDrawerBody()}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
