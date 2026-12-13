/**
 * @file PhysicsTrainerShell.tsx
 * @description Shell principal del módulo `physics-trainer` (Tipler & Mosca, Vol. 1A).
 * Integra navegación segmentada `[Cinemática] [Vectores] [Fichas Pro]`, subfiltros por
 * dominio y dificultad, mapa de dominio de los 24 arquetipos y modo opcional a pantalla completa.
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.tsx';
import {
  CLEAN_EXAM_MASTERY_THRESHOLD,
  DIFFICULTY_META,
  KINEMATICS_SUBFILTERS,
} from '../constants.ts';
import { ALL_ARCHETYPES } from '../engine/archetypes/index.ts';
import { getCatalogCapacitySummary } from '../engine/problemGenerator.ts';
import { usePhysicsMastery } from '../hooks/usePhysicsMastery.ts';
import { usePhysicsSession, type TrainerTabId } from '../hooks/usePhysicsSession.ts';
import type { DifficultyLevel } from '../types.ts';
import { AdvancedFlashcardDeck } from './flashcards/AdvancedFlashcardDeck.tsx';
import { ProblemWorkspace } from './ProblemWorkspace.tsx';
import { VectorQuadrantLab } from './VectorQuadrantLab.tsx';

export interface PhysicsTrainerShellProps {
  initialTab?: TrainerTabId;
  isFullscreenPortal?: boolean;
  onClose?: () => void;
}

const CAPACITY_SUMMARY = getCatalogCapacitySummary();

/**
 * Contenedor editorial minimalista para el entrenamiento en Cinemática y Vectores.
 */
export const PhysicsTrainerShell: React.FC<PhysicsTrainerShellProps> = ({
  initialTab = 'kinematics',
  isFullscreenPortal = false,
  onClose,
}) => {
  const { user, academicProfile } = useAuth();
  const activeUserId = user?.id || academicProfile || 'santiago_fisica_ucv';

  const mastery = usePhysicsMastery(activeUserId);
  const session = usePhysicsSession({ initialTab });
  const [showMasteryMap, setShowMasteryMap] = useState<boolean>(false);
  const [showVectorLab, setShowVectorLab] = useState<boolean>(false);

  // Bloquear scroll y habilitar Escape únicamente cuando se abre como Portal pantalla completa
  useEffect(() => {
    if (!isFullscreenPortal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreenPortal, onClose]);

  const handleSubmitAttempt = (isCorrect: boolean, elapsedSeconds: number) => {
    session.registerSubmissionOutcome(isCorrect);
    mastery.recordAttempt({
      problemId: session.currentProblem.id,
      archetypeId: session.currentProblem.archetypeId,
      section: session.currentProblem.section,
      domain: session.currentProblem.domain,
      assistMode: session.assistMode,
      countsAsCleanExam: session.isCleanAttemptEligible,
      usedVectorBridge: session.usedVectorBridge,
      hintsRevealed: session.hintsRevealed,
      isCorrect,
      timeSpentSeconds: elapsedSeconds,
    });
  };

  const visibleArchetypesForMap = ALL_ARCHETYPES.filter((a) =>
    session.activeTab === 'vectors' ? a.section === 'vectors' : a.section === 'kinematics'
  );

  const shellContent = (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Cabecera Minimalista Apple-inspired */}
      <header className="p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-soft-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200/80 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 text-[10px] font-mono font-bold uppercase">
                Tipler &amp; Mosca · Caps. 1–3 · Cero Cálculo
              </span>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {CAPACITY_SUMMARY.totalArchetypes} arquetipos · {CAPACITY_SUMMARY.estimatedUniqueProblems.toLocaleString()}+ problemas
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Entrenador de Cinemática y Vectores
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 tabular-nums">
              <Award className="w-3.5 h-3.5" />
              <span>
                {mastery.summaryStats.masteredCount}/{mastery.summaryStats.totalArchetypes} Dominados
              </span>
            </span>

            {session.sessionStreak > 0 && (
              <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1 tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                <span>Racha {session.sessionStreak}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowMasteryMap((prev) => !prev)}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Arquetipos</span>
            </button>

            {isFullscreenPortal && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar entrenador de física"
                className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cerrar</span>
              </button>
            )}
          </div>
        </div>

        {/* Barra superior segmentada: [Cinemática] [Vectores] [Fichas Pro] */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div
            role="tablist"
            aria-label="Secciones del entrenador de física"
            className="inline-flex flex-wrap p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700"
          >
            <button
              type="button"
              role="tab"
              aria-selected={session.activeTab === 'kinematics'}
              onClick={() => session.handleSelectTab('kinematics')}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                session.activeTab === 'kinematics'
                  ? 'bg-white text-[#0F52BA] shadow-soft-xs dark:bg-slate-950 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Cinemática</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={session.activeTab === 'vectors'}
              onClick={() => session.handleSelectTab('vectors')}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                session.activeTab === 'vectors'
                  ? 'bg-white text-[#0F52BA] shadow-soft-xs dark:bg-slate-950 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Vectores</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={session.activeTab === 'flashcards'}
              onClick={() => session.handleSelectTab('flashcards')}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                session.activeTab === 'flashcards'
                  ? 'bg-white text-[#0F52BA] shadow-soft-xs dark:bg-slate-950 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Fichas Pro</span>
            </button>
          </div>

          {/* Subfiltros de dificultad cuando no está en Fichas */}
          {session.activeTab !== 'flashcards' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">
                Dificultad:
              </span>
              {(['all', 1, 2, 3] as const).map((lvl) => (
                <button
                  key={String(lvl)}
                  type="button"
                  onClick={() => session.handleSelectDifficulty(lvl as 'all' | DifficultyLevel)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                    session.difficultyFilter === lvl
                      ? 'bg-slate-900 text-white dark:bg-[#0F52BA]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lvl === 'all' ? 'Todas' : `${DIFFICULTY_META[lvl].dots} ${DIFFICULTY_META[lvl].label}`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subfiltros por dominio en Cinemática */}
        {session.activeTab === 'kinematics' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {KINEMATICS_SUBFILTERS.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => session.handleSelectKinematicsSubfilter(sub.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  session.kinematicsSubfilter === sub.id && !session.selectedArchetypeId
                    ? 'bg-[#0F52BA] text-white'
                    : 'bg-slate-50 text-slate-600 border border-slate-200/80 hover:bg-slate-100 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700'
                }`}
              >
                {sub.label}
              </button>
            ))}
            {session.selectedArchetypeId && (
              <button
                type="button"
                onClick={() => session.handleSelectArchetype(null)}
                className="px-3 py-1 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Foco: {session.selectedArchetypeId}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {/* Mapa compacto de arquetipos (desplegable y útil para elegir V1..V5 o cualquier K1D/FF/K2D) */}
        {(showMasteryMap || session.activeTab === 'vectors') && session.activeTab !== 'flashcards' && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="font-semibold">
                {session.activeTab === 'vectors'
                  ? 'Arquetipos de Vectores (V1–V5) — Toca uno para enfocarlo o practica mezclados'
                  : 'Selector de Arquetipos (3 aciertos en Examen Limpio = Dominado)'}
              </span>
              <div className="flex items-center gap-3">
                {session.activeTab === 'vectors' && (
                  <button
                    type="button"
                    onClick={() => setShowVectorLab((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                      showVectorLab
                        ? 'bg-[#0F52BA] text-white'
                        : 'bg-blue-50 text-[#0F52BA] border border-blue-200/80 hover:bg-blue-100'
                    }`}
                  >
                    {showVectorLab ? 'Ocultar Lab de Cuadrantes' : 'Lab de Componentes y Cuadrantes'}
                  </button>
                )}
                {session.selectedArchetypeId && (
                  <button
                    type="button"
                    onClick={() => session.handleSelectArchetype(null)}
                    className="text-[#0F52BA] font-bold hover:underline cursor-pointer"
                  >
                    Ver todos
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {visibleArchetypesForMap.map((arch) => {
                const rec = mastery.masteryByArchetype[arch.id];
                const cleanCount = rec?.cleanExamSolves ?? 0;
                const isMastered = cleanCount >= CLEAN_EXAM_MASTERY_THRESHOLD;
                const isSelected = session.selectedArchetypeId === arch.id;

                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() =>
                      session.handleSelectArchetype(isSelected ? null : arch.id)
                    }
                    title={`${arch.title} (${cleanCount}/3 en Examen Limpio)`}
                    className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                        : isMastered
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                        : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-[#0F52BA] dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isMastered && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                    <span>{arch.code}</span>
                    {session.activeTab === 'vectors' && (
                      <span className="font-sans font-medium truncate max-w-[140px]">
                        · {arch.title.split(' ')[0]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Laboratorio interactivo exploratorio de Vectores y Cuadrantes */}
      {session.activeTab === 'vectors' && showVectorLab && <VectorQuadrantLab />}

      {/* Vista Activa */}
      {session.activeTab === 'flashcards' ? (
        <AdvancedFlashcardDeck
          progressMap={mastery.flashcardProgress}
          onRateCard={mastery.rateFlashcard}
        />
      ) : (
        <ProblemWorkspace
          key={session.currentProblem.id}
          problem={session.currentProblem}
          assistMode={session.assistMode}
          displayScope={session.displayScope}
          isCleanAttemptEligible={session.isCleanAttemptEligible}
          hintsRevealed={session.hintsRevealed}
          archetypeMastery={mastery.masteryByArchetype[session.currentProblem.archetypeId]}
          onChangeMode={session.handleChangeAssistMode}
          onChangeDisplayScope={session.setDisplayScope}
          onRevealHint={session.handleRevealHint}
          onUsedVectorBridge={session.handleUsedVectorBridge}
          onSubmitAttempt={handleSubmitAttempt}
          onNextProblem={session.handleNextProblem}
          onLoadProblemById={session.handleLoadProblemById}
        />
      )}
    </div>
  );

  if (isFullscreenPortal && typeof document !== 'undefined') {
    return createPortal(
      <div className="fixed inset-0 z-50 bg-[#f5f5f7] dark:bg-slate-950 overflow-y-auto px-4 sm:px-8 py-6">
        {shellContent}
      </div>,
      document.body
    );
  }

  return shellContent;
};
