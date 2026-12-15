/**
 * @file ModuleWorkspaceShell.tsx
 * @description Shell editorial modular del Hub de Principios de Química I (4 Unidades · M1–M8).
 * Gestiona la navegación entre módulos listos (`M2B`, `M3`, `M4`) y roadmap (`M1`, `M2A`, `M5`–`M8`),
 * además de las 4 vistas editoriales (`Aprender`, `Practicar`, `Leyes y Trampas`, `Progreso`)
 * para M3 Teoría Cuántica y M4 Tabla Periódica manteniendo montados los micro-lienzos activos.
 */

import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  GraduationCap,
  Lock,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { getLawsByModule } from '../../../data/chemistry/lawsRegistry';
import {
  getModuleAccuracySummary,
  getModuleMasteryRecords,
} from '../../../engines/chemistry/core/masteryTracker';
import {
  CHEMISTRY_MODULES_CATALOG,
  type ChemistryModuleId,
  type ChemistryModuleMeta,
} from '../../../engines/chemistry/core/types';
import { DimensionalAnalysisBuilder } from '../interactives/DimensionalAnalysisBuilder';
import {
  EquationBalancerRedoxCanvas,
  type M7SubMode,
} from '../interactives/EquationBalancerRedoxCanvas';
import { FirstPartialExamSimulator } from '../interactives/FirstPartialExamSimulator';
import { IsotopeOverlayCard } from '../interactives/IsotopeOverlayCard';
import { LewisInteractiveCanvas } from '../interactives/LewisInteractiveCanvas';
import { OrbitalBoxCanvas } from '../interactives/OrbitalBoxCanvas';
import { PeriodicOrderingBoard } from '../interactives/PeriodicOrderingBoard';
import { PonderalWorkbench } from '../interactives/PonderalWorkbench';
import { QuantumMathStepper } from '../interactives/QuantumMathStepper';
import { QuantumTupleInline } from '../interactives/QuantumTupleInline';
import { SigFigHighlighter } from '../interactives/SigFigHighlighter';
import {
  StatesAndPhaseCanvas,
  type M8SubMode,
} from '../interactives/StatesAndPhaseCanvas';
import { SubshellConfigInline } from '../interactives/SubshellConfigInline';
import { VseprGeometryInspector } from '../interactives/VseprGeometryInspector';
import { RichModuleLearnView } from './RichModuleLearnView';

export type ModuleWorkspaceTab = 'learn' | 'practice' | 'laws' | 'progress';
type M1CanvasId = 'sigfigs' | 'dimensional';
type M2aCanvasId = 'isotopes' | 'ponderal';
type M3CanvasId = 'orbital_boxes' | 'subshell_config' | 'quantum_tuples' | 'quantum_math';

export interface ModuleWorkspaceShellProps {
  userId: string;
  activeModuleId: ChemistryModuleId;
  initialWorkspaceTab?: ModuleWorkspaceTab;
  initialOpenFirstPartial?: boolean;
  onSelectModule: (moduleId: ChemistryModuleId) => void;
  onClose: () => void;
  onExamLockChange?: (locked: boolean) => void;
  /** Contenido encapsulado del Módulo 2B (Nomenclatura Inorgánica existente). */
  nomenclatureWorkspace: React.ReactNode;
}

const LAW_TO_M1_CANVAS: Readonly<Record<string, M1CanvasId>> = {
  sig_figs_rules: 'sigfigs',
  rounding_add_vs_mul: 'sigfigs',
  dimensional_cancellation: 'dimensional',
  density_intensive_property: 'dimensional',
};

const LAW_TO_M2A_CANVAS: Readonly<Record<string, M2aCanvasId>> = {
  atomic_number_isotopes: 'isotopes',
  lavoisier_conservation: 'ponderal',
  proust_definite_proportions: 'ponderal',
  dalton_multiple_proportions: 'ponderal',
  avogadro_mole_empirical: 'ponderal',
};

const LAW_TO_M3_CANVAS: Readonly<Record<string, M3CanvasId>> = {
  pauli_exclusion: 'orbital_boxes',
  hund_rule: 'orbital_boxes',
  aufbau_principle: 'orbital_boxes',
  config_anomalies_cr_cu: 'subshell_config',
  transition_cation_4s_loss: 'subshell_config',
  planck_quantization: 'quantum_math',
  photoelectric_effect: 'quantum_math',
  bohr_transitions: 'quantum_math',
  de_broglie_duality: 'quantum_math',
  heisenberg_uncertainty: 'quantum_math',
};

const LAW_TO_M7_CANVAS: Readonly<Record<string, M7SubMode>> = {
  equation_atomic_balance: 'balance',
  limiting_reagent_stoichiometry: 'limiting',
  redox_electron_transfer: 'redox',
};

const LAW_TO_M8_CANVAS: Readonly<Record<string, M8SubMode>> = {
  ideal_gas_kelvin: 'gases',
  graham_effusion_law: 'gases',
  intermolecular_boiling_point: 'imf',
  phase_diagram_triple_critical: 'phase_diagram',
};

/**
 * Contenedor editorial unificado para Principios de Química I.
 */
export const ModuleWorkspaceShell: React.FC<ModuleWorkspaceShellProps> = ({
  userId,
  activeModuleId,
  initialWorkspaceTab = 'learn',
  initialOpenFirstPartial = false,
  onSelectModule,
  onClose,
  onExamLockChange,
  nomenclatureWorkspace,
}) => {
  const [tab, setTab] = useState<ModuleWorkspaceTab>(initialWorkspaceTab);
  const [m1Canvas, setM1Canvas] = useState<M1CanvasId>('sigfigs');
  const [m2aCanvas, setM2aCanvas] = useState<M2aCanvasId>('isotopes');
  const [m3Canvas, setM3Canvas] = useState<M3CanvasId>('orbital_boxes');
  const [m7Canvas, setM7Canvas] = useState<M7SubMode>('balance');
  const [m7Seq, setM7Seq] = useState<number>(0);
  const [m8Canvas, setM8Canvas] = useState<M8SubMode>('gases');
  const [m8Seq, setM8Seq] = useState<number>(0);
  const [showFirstPartialExam, setShowFirstPartialExam] = useState<boolean>(
    initialOpenFirstPartial
  );
  const [lawQuery, setLawQuery] = useState<string>('');
  const [masteryTick, setMasteryTick] = useState<number>(0);

  const isModularReady = activeModuleId !== 'm2b_nomenclature' && activeMetaStatusCheck(activeModuleId);

  function activeMetaStatusCheck(modId: ChemistryModuleId): boolean {
    const found = CHEMISTRY_MODULES_CATALOG.find((m) => m.id === modId);
    return found?.status === 'ready';
  }

  const activeMeta: ChemistryModuleMeta = useMemo(
    () =>
      CHEMISTRY_MODULES_CATALOG.find((m) => m.id === activeModuleId) ??
      CHEMISTRY_MODULES_CATALOG[2],
    [activeModuleId]
  );

  const moduleLaws = useMemo(() => {
    const raw = getLawsByModule(activeModuleId);
    const q = lawQuery.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (law) =>
        law.title.toLowerCase().includes(q) ||
        law.statement.toLowerCase().includes(q) ||
        law.examTrap.toLowerCase().includes(q) ||
        (law.authorAndYear && law.authorAndYear.toLowerCase().includes(q))
    );
  }, [activeModuleId, lawQuery]);

  const masterySummary = useMemo(
    () => getModuleAccuracySummary(userId, activeModuleId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, activeModuleId, masteryTick, tab]
  );

  const masteryRecords = useMemo(
    () => getModuleMasteryRecords(userId, activeModuleId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, activeModuleId, masteryTick, tab]
  );

  const handleModuleChange = (mod: ChemistryModuleMeta) => {
    setShowFirstPartialExam(false);
    onExamLockChange?.(false);
    onSelectModule(mod.id);
    setLawQuery('');
    if (mod.id !== 'm2b_nomenclature') {
      setTab('learn');
    }
  };

  const handlePracticeCanvasFromLearn = (canvasId?: string) => {
    if (activeModuleId === 'm1_measurements' && (canvasId === 'sigfigs' || canvasId === 'dimensional')) {
      setM1Canvas(canvasId);
    } else if (activeModuleId === 'm2a_atoms_ponderal' && (canvasId === 'isotopes' || canvasId === 'ponderal')) {
      setM2aCanvas(canvasId);
    } else if (
      activeModuleId === 'm3_quantum' &&
      (canvasId === 'orbital_boxes' ||
        canvasId === 'subshell_config' ||
        canvasId === 'quantum_tuples' ||
        canvasId === 'quantum_math')
    ) {
      setM3Canvas(canvasId);
    } else if (
      activeModuleId === 'm7_stoichiometry_redox' &&
      (canvasId === 'balance' || canvasId === 'redox' || canvasId === 'limiting')
    ) {
      setM7Canvas(canvasId);
      setM7Seq((s) => s + 1);
    } else if (
      activeModuleId === 'm8_states_matter' &&
      (canvasId === 'gases' || canvasId === 'imf' || canvasId === 'phase_diagram')
    ) {
      setM8Canvas(canvasId);
      setM8Seq((s) => s + 1);
    }
    setTab('practice');
  };

  const handlePracticeFromLaw = (lawId: string) => {
    if (activeModuleId === 'm1_measurements') {
      setM1Canvas(LAW_TO_M1_CANVAS[lawId] ?? 'sigfigs');
    } else if (activeModuleId === 'm2a_atoms_ponderal') {
      setM2aCanvas(LAW_TO_M2A_CANVAS[lawId] ?? 'isotopes');
    } else if (activeModuleId === 'm3_quantum') {
      setM3Canvas(LAW_TO_M3_CANVAS[lawId] ?? 'orbital_boxes');
    } else if (activeModuleId === 'm7_stoichiometry_redox') {
      setM7Canvas(LAW_TO_M7_CANVAS[lawId] ?? 'balance');
      setM7Seq((s) => s + 1);
    } else if (activeModuleId === 'm8_states_matter') {
      setM8Canvas(LAW_TO_M8_CANVAS[lawId] ?? 'gases');
      setM8Seq((s) => s + 1);
    }
    setTab('practice');
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Cabecera fija con selector de Unidades/Módulos M1–M8 */}
      <header className="px-4 sm:px-8 py-3 bg-white/95 backdrop-blur-md border-b border-slate-200/80 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Volver a Guías</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] truncate">
                  Hub Principios de Química I · {activeMeta.evaluationTag}
                </span>
              </div>
              <h2 className="text-sm sm:text-lg font-extrabold text-slate-900 truncate">
                {activeMeta.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowFirstPartialExam((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                showFirstPartialExam
                  ? 'bg-amber-500 border-amber-500 text-white shadow-soft-sm'
                  : 'bg-slate-900 border-slate-900 text-white hover:bg-black'
              }`}
              title="Simulacro cronometrado de Temas 1–4 con Tabla Periódica en Modo Examen"
            >
              <GraduationCap className="w-4 h-4" />
              <span className="hidden sm:inline">Simulacro 1er Parcial</span>
              <span className="sm:hidden">1er Parcial</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              aria-label="Cerrar Hub de Química I"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carrusel táctil de Módulos (M1..M8) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CHEMISTRY_MODULES_CATALOG.map((mod) => {
            const isSelected = !showFirstPartialExam && mod.id === activeModuleId;
            const isReady = mod.status === 'ready';
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => handleModuleChange(mod)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                    : isReady
                    ? 'bg-white border-slate-200 text-slate-800 hover:border-[#0F52BA]/60'
                    : 'bg-slate-50 border-slate-200/70 text-slate-400 hover:text-slate-600'
                }`}
                title={`${mod.unitTitle} · ${mod.title}`}
              >
                <span className="font-mono text-[10px] opacity-85">{mod.code}</span>
                <span>{mod.shortTitle}</span>
                {!isReady && <Lock className="w-3 h-3 opacity-60" />}
              </button>
            );
          })}
        </div>

        {/* Barra de 4 vistas para módulos M1, M2A, M3 y M4 (M2B conserva su propia barra interna) */}
        {!showFirstPartialExam && isModularReady && (
          <nav className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/70 max-w-2xl">
            {(
              [
                { id: 'learn', label: 'Aprender', icon: BookOpen },
                { id: 'practice', label: 'Practicar', icon: Sparkles },
                { id: 'laws', label: 'Leyes y Trampas', icon: ShieldAlert },
                { id: 'progress', label: 'Progreso', icon: Activity },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F52BA] shadow-soft-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Simulacro Integrado 1er Parcial (Temas 1–4) */}
      {showFirstPartialExam && (
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-24">
          <FirstPartialExamSimulator
            userId={userId}
            onExamLockChange={(locked) => onExamLockChange?.(locked)}
            onExit={() => {
              setShowFirstPartialExam(false);
              onExamLockChange?.(false);
            }}
            onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
          />
        </main>
      )}

      {/* Workspace M2B encapsulado (mantiene vivo NomenclatureSimulatorView) */}
      <div
        className={
          !showFirstPartialExam && activeModuleId === 'm2b_nomenclature'
            ? 'flex-1 min-h-0 flex flex-col overflow-hidden'
            : 'hidden'
        }
      >
        {nomenclatureWorkspace}
      </div>

      {/* Workspaces M1, M2A, M3, M4 y tarjetas de Módulos Próximos */}
      {!showFirstPartialExam && activeModuleId !== 'm2b_nomenclature' && (
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-24">
          {activeMeta.status === 'upcoming' ? (
            <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                  <Atom className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                    {activeMeta.unitTitle} · Próxima Fase del Roadmap
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900">{activeMeta.title}</h3>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{activeMeta.summary}</p>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1.5">
                <p className="font-bold text-slate-900">
                  Evaluación asociada: {activeMeta.evaluationTag}
                </p>
                <p>
                  Los cimientos compartidos (motor causal, constantes CODATA, bóveda de leyes y
                  telemetría en Supabase) ya están activos. Toda la <strong>Unidad I (M1, M2A, M2B,
                  M3 y M4)</strong> más el <strong>Simulacro de 1er Parcial</strong> ya están listos.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleModuleChange(CHEMISTRY_MODULES_CATALOG[3])}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#0F52BA] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Ir a M3 Cuántica</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleModuleChange(CHEMISTRY_MODULES_CATALOG[4])}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Ir a M4 Tabla Periódica</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto space-y-6">
              {/* VISTA 1: APRENDER — Guía descriptiva interactiva rica para todos los módulos M1–M8 */}
              {tab === 'learn' && (
                <RichModuleLearnView
                  key={activeModuleId}
                  moduleId={activeModuleId}
                  onPracticeCanvas={handlePracticeCanvasFromLearn}
                  onOpenLawsTab={() => setTab('laws')}
                />
              )}

              {/* VISTA 2: PRACTICAR (se mantiene montado al abrir la Tabla o cambiar de vista) */}
              {activeModuleId === 'm1_measurements' && (
                <div className={tab === 'practice' ? 'space-y-5' : 'hidden'}>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'sigfigs', label: '1. Cifras Significativas y Redondeo' },
                        { id: 'dimensional', label: '2. Análisis Dimensional, Densidad y T' },
                      ] as const
                    ).map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setM1Canvas(tool.id)}
                        className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                          m1Canvas === tool.id
                            ? 'bg-slate-900 border-slate-900 text-white shadow-soft-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {tool.label}
                      </button>
                    ))}
                  </div>

                  <div className={m1Canvas === 'sigfigs' ? 'block' : 'hidden'}>
                    <SigFigHighlighter
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                  <div className={m1Canvas === 'dimensional' ? 'block' : 'hidden'}>
                    <DimensionalAnalysisBuilder
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                </div>
              )}

              {activeModuleId === 'm2a_atoms_ponderal' && (
                <div className={tab === 'practice' ? 'space-y-5' : 'hidden'}>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'isotopes', label: '1. Isótopos e Iones (A, Z, q)' },
                        { id: 'ponderal', label: '2. Fórmula Empírica y Leyes Ponderales' },
                      ] as const
                    ).map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setM2aCanvas(tool.id)}
                        className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                          m2aCanvas === tool.id
                            ? 'bg-slate-900 border-slate-900 text-white shadow-soft-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {tool.label}
                      </button>
                    ))}
                  </div>

                  <div className={m2aCanvas === 'isotopes' ? 'block' : 'hidden'}>
                    <IsotopeOverlayCard
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                  <div className={m2aCanvas === 'ponderal' ? 'block' : 'hidden'}>
                    <PonderalWorkbench
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                </div>
              )}

              {activeModuleId === 'm3_quantum' && (
                <div className={tab === 'practice' ? 'space-y-5' : 'hidden'}>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'orbital_boxes', label: '1. Cajas Orbitales' },
                        { id: 'subshell_config', label: '2. Subniveles Inline' },
                        { id: 'quantum_tuples', label: '3. Números Cuánticos' },
                        { id: 'quantum_math', label: '4. Bohr, Fotoeléctrico y De Broglie' },
                      ] as const
                    ).map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setM3Canvas(tool.id)}
                        className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                          m3Canvas === tool.id
                            ? 'bg-slate-900 border-slate-900 text-white shadow-soft-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {tool.label}
                      </button>
                    ))}
                  </div>

                  <div className={m3Canvas === 'orbital_boxes' ? 'block' : 'hidden'}>
                    <OrbitalBoxCanvas
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                  <div className={m3Canvas === 'subshell_config' ? 'block' : 'hidden'}>
                    <SubshellConfigInline
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                  <div className={m3Canvas === 'quantum_tuples' ? 'block' : 'hidden'}>
                    <QuantumTupleInline
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                  <div className={m3Canvas === 'quantum_math' ? 'block' : 'hidden'}>
                    <QuantumMathStepper
                      userId={userId}
                      onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                    />
                  </div>
                </div>
              )}

              {activeModuleId === 'm4_periodic' && (
                <div className={tab === 'practice' ? 'block' : 'hidden'}>
                  <PeriodicOrderingBoard
                    userId={userId}
                    onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                  />
                </div>
              )}

              {activeModuleId === 'm5_bonding' && (
                <div className={tab === 'practice' ? 'block' : 'hidden'}>
                  <LewisInteractiveCanvas
                    userId={userId}
                    onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                  />
                </div>
              )}

              {activeModuleId === 'm6_geometry' && (
                <div className={tab === 'practice' ? 'block' : 'hidden'}>
                  <VseprGeometryInspector
                    userId={userId}
                    onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                  />
                </div>
              )}

              {activeModuleId === 'm7_stoichiometry_redox' && (
                <div className={tab === 'practice' ? 'block' : 'hidden'}>
                  <EquationBalancerRedoxCanvas
                    key={m7Seq}
                    userId={userId}
                    initialSubMode={m7Canvas}
                    onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                  />
                </div>
              )}

              {activeModuleId === 'm8_states_matter' && (
                <div className={tab === 'practice' ? 'block' : 'hidden'}>
                  <StatesAndPhaseCanvas
                    key={m8Seq}
                    userId={userId}
                    initialSubMode={m8Canvas}
                    onMasteryRecorded={() => setMasteryTick((t) => t + 1)}
                  />
                </div>
              )}

              {/* VISTA 3: BÓVEDA DE LEYES Y TRAMPAS */}
              {tab === 'laws' && (
                <div className="space-y-4">
                  <div className="relative max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={lawQuery}
                      onChange={(e) => setLawQuery(e.target.value)}
                      placeholder="Buscar ley, científico (Pauli, Hund, Bohr) o trampa..."
                      className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-[#0F52BA]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {moduleLaws.map((law) => (
                      <article
                        key={law.id}
                        className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-extrabold text-slate-900">{law.title}</h3>
                            {law.authorAndYear && (
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono font-bold text-slate-600">
                                {law.authorAndYear}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">{law.statement}</p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            <strong className="text-slate-900">Por qué ocurre:</strong>{' '}
                            {law.whyItHappens}
                          </p>
                          <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950">
                            <strong>Trampa de examen:</strong> {law.examTrap}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handlePracticeFromLaw(law.id)}
                          className="min-h-[44px] w-full px-4 py-2 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Practicar esta ley</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* VISTA 4: PROGRESO Y DEBILIDADES */}
              {tab === 'progress' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                        Intentos registrados
                      </span>
                      <p className="text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                        {masterySummary.attempts}
                      </p>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                        Aciertos
                      </span>
                      <p className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                        {masterySummary.correctCount}
                      </p>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                        Precisión del módulo
                      </span>
                      <p className="text-2xl font-extrabold text-[#0F52BA] mt-1 tabular-nums">
                        {masterySummary.attempts > 0 ? `${masterySummary.accuracyPercent}%` : '—'}
                      </p>
                    </div>
                  </div>

                  {masterySummary.frequentErrors.length > 0 && (
                    <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-3">
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Etiquetas de error frecuentes (`error_tag`)
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {masterySummary.frequentErrors.map((err) => (
                          <span
                            key={err.errorTag}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-mono font-bold text-rose-900"
                          >
                            {err.errorTag} · {err.count}×
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {masteryRecords.length === 0 ? (
                    <div className="p-6 rounded-3xl bg-white border border-slate-200/85 text-center space-y-3">
                      <p className="text-sm text-slate-600">
                        Aún no hay intentos registrados en {activeMeta.title}.
                      </p>
                      <button
                        type="button"
                        onClick={() => setTab('practice')}
                        className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] text-white text-xs font-bold cursor-pointer"
                      >
                        Comenzar a practicar ahora
                      </button>
                    </div>
                  ) : (
                    <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-2">
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Desglose por subtema
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {masterySummary.weakSubtopics.map((sub) => (
                          <div
                            key={sub.subtopic}
                            className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                          >
                            <span className="font-mono font-bold text-slate-800">
                              {sub.subtopic}
                            </span>
                            <span className="font-mono font-bold text-[#0F52BA] tabular-nums">
                              {sub.accuracyPercent}% ({sub.attempts} int.)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      )}
    </div>
  );
};
