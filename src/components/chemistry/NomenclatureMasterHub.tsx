/**
 * @file NomenclatureMasterHub.tsx
 * @description Guía Interactiva Especial de Nomenclatura Química (Pantalla Completa via Portal).
 * Integra la barra segmentada de 4 vistas (`Aprender`, `Simulador Infinito`, `Bóveda de Excepciones`,
 * `Progreso y Debilidades`) y un botón flotante persistente para la Tabla Periódica Interactiva
 * sin perder ni desmontar el estado del ejercicio actual.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  BookOpen,
  Calculator,
  Grid,
  Infinity as InfinityIcon,
  Maximize2,
  Minimize2,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { ChemistryModuleId } from '../../engines/chemistry/core/types';
import type { CompoundFamily } from '../../lib/chemistry/types';
import { ScientificCalculator } from '../dashboards/ScientificCalculator';
import { ExceptionsVaultView } from './ExceptionsVaultView';
import { NomenclatureLearnView } from './NomenclatureLearnView';
import { NomenclatureProgressView } from './NomenclatureProgressView';
import { NomenclatureSimulatorView } from './NomenclatureSimulatorView';
import { PeriodicTableDrawer } from './PeriodicTableDrawer';
import {
  ModuleWorkspaceShell,
  type ModuleWorkspaceTab,
} from './shared/ModuleWorkspaceShell';

export type NomenclatureHubTab = 'learn' | 'simulator' | 'exceptions' | 'progress';

export interface NomenclatureMasterHubProps {
  initialTab?: NomenclatureHubTab;
  initialModuleId?: ChemistryModuleId;
  initialWorkspaceTab?: ModuleWorkspaceTab;
  initialOpenFirstPartial?: boolean;
  onClose: () => void;
}

/**
 * Hub editorial mobile-first y escritorio a pantalla completa para Principios de Química I
 * (encapsula Nomenclatura M2B y habilita los entrenadores interactivos completos M1–M8).
 */
export const NomenclatureMasterHub: React.FC<NomenclatureMasterHubProps> = ({
  initialTab = 'learn',
  initialModuleId = 'm2b_nomenclature',
  initialWorkspaceTab = 'learn',
  initialOpenFirstPartial = false,
  onClose,
}) => {
  const { user } = useAuth();
  const activeUserId = user?.id || 'santiago_fisica_ucv';

  const [activeModuleId, setActiveModuleId] = useState<ChemistryModuleId>(initialModuleId);
  const [activeTab, setActiveTab] = useState<NomenclatureHubTab>(initialTab);
  const [isTableOpen, setIsTableOpen] = useState<boolean>(false);
  const [tableForInsertion, setTableForInsertion] = useState<boolean>(false);
  const [isExamLocked, setIsExamLocked] = useState<boolean>(false);
  const [showCalculator, setShowCalculator] = useState<boolean>(false);
  const [isCalcMinimized, setIsCalcMinimized] = useState<boolean>(false);

  // Filtros puente entre vistas (Aprender -> Simulador, Bóveda -> Simulador, Tabla -> Simulador)
  const [simLaunchCounter, setSimLaunchCounter] = useState<number>(0);
  const [simFamily, setSimFamily] = useState<CompoundFamily | null>(null);
  const [simElement, setSimElement] = useState<string | null>(null);
  const [simExceptionId, setSimExceptionId] = useState<string | null>(null);
  const [simAdaptiveFocus, setSimAdaptiveFocus] = useState<boolean>(false);
  const [vaultHighlightId, setVaultHighlightId] = useState<string | null>(null);
  const [pendingInsertedSymbol, setPendingInsertedSymbol] = useState<{
    symbol: string;
    seq: number;
  } | null>(null);

  // Bloqueo de scroll y cierre con Escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        if (isTableOpen) setIsTableOpen(false);
        else if (showCalculator) setShowCalculator(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isTableOpen, showCalculator, onClose]);

  const jumpToSimulator = useCallback(
    (opts: {
      family?: CompoundFamily | null;
      element?: string | null;
      exceptionId?: string | null;
      adaptive?: boolean;
    }) => {
      setSimFamily(opts.family ?? null);
      setSimElement(opts.element ?? null);
      setSimExceptionId(opts.exceptionId ?? null);
      setSimAdaptiveFocus(Boolean(opts.adaptive));
      setSimLaunchCounter((c) => c + 1);
      setActiveModuleId('m2b_nomenclature');
      setActiveTab('simulator');
    },
    []
  );

  const nomenclatureWorkspace = (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Barra segmentada específica de M2B Nomenclatura */}
      <div className="px-4 sm:px-8 py-2.5 bg-white/85 border-b border-slate-200/70 shrink-0">
        <nav className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/70 max-w-2xl">
          {(
            [
              { id: 'learn', label: 'Aprender', icon: BookOpen },
              { id: 'simulator', label: 'Simulador', icon: InfinityIcon },
              { id: 'exceptions', label: 'Excepciones', icon: ShieldAlert },
              { id: 'progress', label: 'Progreso', icon: Activity },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0F52BA] shadow-soft-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Área Principal Scrolleable de M2B (mantiene vivo el Simulador al cambiar de pestaña o abrir la Tabla) */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-24">
        <div className={activeTab === 'learn' ? 'block' : 'hidden'}>
          <NomenclatureLearnView
            onPracticeFamily={(fam) => jumpToSimulator({ family: fam })}
            onOpenException={(exId) => {
              setVaultHighlightId(exId);
              setActiveTab('exceptions');
            }}
          />
        </div>

        <div className={activeTab === 'simulator' ? 'block' : 'hidden'}>
          <NomenclatureSimulatorView
            key={simLaunchCounter}
            userId={activeUserId}
            initialFamily={simFamily}
            initialElement={simElement}
            initialExceptionId={simExceptionId}
            initialAdaptiveFocus={simAdaptiveFocus}
            pendingInsertedSymbol={pendingInsertedSymbol}
            onOpenPeriodicTable={(forInsertion) => {
              setTableForInsertion(Boolean(forInsertion));
              setIsTableOpen(true);
            }}
            onExamLockChange={setIsExamLocked}
          />
        </div>

        <div className={activeTab === 'exceptions' ? 'block' : 'hidden'}>
          <ExceptionsVaultView
            initialExceptionId={vaultHighlightId}
            onPracticeException={(exId) => jumpToSimulator({ exceptionId: exId })}
          />
        </div>

        {activeTab === 'progress' && (
          <NomenclatureProgressView
            userId={activeUserId}
            onStartAdaptivePractice={(weakFamily) =>
              jumpToSimulator({ family: weakFamily ?? null, adaptive: true })
            }
          />
        )}
      </main>
    </div>
  );

  const hubContent = (
    <div className="fixed inset-0 z-[9999] w-screen h-[100dvh] bg-[#f8fafc] flex flex-col overflow-hidden">
      <ModuleWorkspaceShell
        userId={activeUserId}
        activeModuleId={activeModuleId}
        initialWorkspaceTab={initialWorkspaceTab}
        initialOpenFirstPartial={initialOpenFirstPartial}
        onSelectModule={setActiveModuleId}
        onClose={onClose}
        onExamLockChange={setIsExamLocked}
        nomenclatureWorkspace={nomenclatureWorkspace}
      />

      {/* Panel flotante de Calculadora Científica + Botones Flotantes Persistentes */}
      <div className="fixed bottom-5 right-5 z-[10005] flex flex-col items-end gap-2 print:hidden">
        {showCalculator && (
          <div
            className={`bg-white rounded-3xl border border-slate-200/90 shadow-soft-lg overflow-hidden transition-all duration-200 ${
              isCalcMinimized
                ? 'w-72 max-w-[calc(100vw-2.5rem)]'
                : 'w-[calc(100vw-2.5rem)] max-w-sm sm:w-96 shadow-2xl'
            }`}
          >
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-[#0F52BA] flex items-center justify-center">
                  <Calculator className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-extrabold text-slate-800">
                  Calculadora Científica
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsCalcMinimized((v) => !v)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
                  aria-label={isCalcMinimized ? 'Expandir calculadora' : 'Minimizar calculadora'}
                >
                  {isCalcMinimized ? (
                    <Maximize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Minimize2 className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCalculator(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  aria-label="Cerrar calculadora"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {!isCalcMinimized && (
              <div className="p-3 max-h-[520px] overflow-y-auto">
                <ScientificCalculator isEmbedded={true} defaultAngleMode="DEG" />
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsCalcMinimized(false);
              setShowCalculator((v) => !v);
            }}
            className={`min-h-[44px] px-4 py-3 rounded-2xl text-xs font-bold shadow-soft-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer ${
              showCalculator
                ? 'bg-[#0F52BA] text-white'
                : 'bg-white text-slate-800 border border-slate-200 hover:border-[#0F52BA]'
            }`}
            title="Abrir o cerrar Calculadora Científica sin perder tu ejercicio actual"
          >
            <Calculator className="w-4 h-4" />
            <span className="hidden sm:inline">Calculadora</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTableForInsertion(false);
              setIsTableOpen(true);
            }}
            className="min-h-[44px] px-4 py-3 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-soft-lg flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
            title="Abrir Tabla Periódica sin perder tu ejercicio actual"
          >
            <Grid className="w-4 h-4 text-blue-400" />
            <span>Tabla Periódica (118)</span>
          </button>
        </div>
      </div>

      {/* Drawer Global Persistente */}
      <PeriodicTableDrawer
        isOpen={isTableOpen}
        onClose={() => setIsTableOpen(false)}
        lockedExamMode={isExamLocked}
        onInsertSymbol={
          tableForInsertion
            ? (sym) =>
                setPendingInsertedSymbol((prev) => ({
                  symbol: sym,
                  seq: (prev?.seq ?? 0) + 1,
                }))
            : undefined
        }
        onPracticeElement={(sym) => jumpToSimulator({ element: sym })}
      />
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(hubContent, document.body);
};

