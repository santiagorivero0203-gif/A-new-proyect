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
  ArrowLeft,
  BookOpen,
  Grid,
  Infinity as InfinityIcon,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { CompoundFamily } from '../../lib/chemistry/types';
import { ExceptionsVaultView } from './ExceptionsVaultView';
import { NomenclatureLearnView } from './NomenclatureLearnView';
import { NomenclatureProgressView } from './NomenclatureProgressView';
import { NomenclatureSimulatorView } from './NomenclatureSimulatorView';
import { PeriodicTableDrawer } from './PeriodicTableDrawer';

export type NomenclatureHubTab = 'learn' | 'simulator' | 'exceptions' | 'progress';

export interface NomenclatureMasterHubProps {
  initialTab?: NomenclatureHubTab;
  onClose: () => void;
}

/**
 * Hub editorial mobile-first y escritorio a pantalla completa para Nomenclatura Química.
 */
export const NomenclatureMasterHub: React.FC<NomenclatureMasterHubProps> = ({
  initialTab = 'learn',
  onClose,
}) => {
  const { user } = useAuth();
  const activeUserId = user?.id || 'santiago_fisica_ucv';

  const [activeTab, setActiveTab] = useState<NomenclatureHubTab>(initialTab);
  const [isTableOpen, setIsTableOpen] = useState<boolean>(false);
  const [tableForInsertion, setTableForInsertion] = useState<boolean>(false);
  const [isExamLocked, setIsExamLocked] = useState<boolean>(false);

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
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isTableOpen, onClose]);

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
      setActiveTab('simulator');
    },
    []
  );

  const hubContent = (
    <div className="fixed inset-0 z-[9999] w-screen h-[100dvh] bg-[#f8fafc] flex flex-col overflow-hidden">
      {/* Cabecera editorial fija con barra segmentada de 4 vistas */}
      <header className="px-4 sm:px-8 py-3 bg-white/95 backdrop-blur-md border-b border-slate-200/80 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Volver a Guías</span>
            </button>
            <div className="min-w-0">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] block">
                Guía Interactiva Especial · Principios de Química I
              </span>
              <h2 className="text-sm sm:text-lg font-extrabold text-slate-900 truncate">
                Dominio Total de Nomenclatura Inorgánica
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Cerrar módulo de nomenclatura"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra Segmentada de 4 Vistas */}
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
      </header>

      {/* Área Principal Scrolleable (mantiene vivo el Simulador al cambiar de pestaña o abrir la Tabla) */}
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

      {/* Botón Flotante Persistente de la Tabla Periódica */}
      <button
        type="button"
        onClick={() => {
          setTableForInsertion(false);
          setIsTableOpen(true);
        }}
        className="fixed bottom-5 right-5 z-[10005] px-4 py-3 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-soft-lg flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
        title="Abrir Tabla Periódica sin perder tu ejercicio actual"
      >
        <Grid className="w-4 h-4 text-blue-400" />
        <span>Tabla Periódica (118)</span>
      </button>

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

