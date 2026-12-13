/**
 * @file usePhysicsSession.ts
 * @description Hook coordinador de sesión para `physics-trainer`.
 * Controla pestaña activa (`kinematics` | `vectors` | `flashcards`), subfiltros de
 * dominio/dificultad, Modo Dual (`guided` | `data-only` | `exam`), historial anti-repetición
 * y seguimiento estricto de si el estudiante consultó ayudas antes de cambiar a Examen.
 */

import { useCallback, useState } from 'react';
import { KINEMATICS_SUBFILTERS } from '../constants.ts';
import {
  generateProblem,
  generateProblemById,
} from '../engine/problemGenerator.ts';
import type {
  DifficultyLevel,
  FormulaDisplayScope,
  GeneratedProblem,
  PhysicsDomain,
  StudyAssistMode,
} from '../types.ts';

export type TrainerTabId = 'kinematics' | 'vectors' | 'flashcards';

export interface UsePhysicsSessionOptions {
  initialTab?: TrainerTabId;
}

/**
 * Administra el problema activo, filtros y elegibilidad de dominio limpio.
 */
export function usePhysicsSession(options: UsePhysicsSessionOptions = {}) {
  const [activeTab, setActiveTab] = useState<TrainerTabId>(
    options.initialTab ?? 'kinematics'
  );
  const [kinematicsSubfilter, setKinematicsSubfilter] = useState<
    'all' | PhysicsDomain
  >('all');
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string | null>(
    null
  );
  const [difficultyFilter, setDifficultyFilter] = useState<
    'all' | DifficultyLevel
  >('all');

  const [assistMode, setAssistMode] = useState<StudyAssistMode>('guided');
  const [displayScope, setDisplayScope] =
    useState<FormulaDisplayScope>('all-topic');

  const [recentProblemIds, setRecentProblemIds] = useState<string[]>([]);

  const [currentProblem, setCurrentProblem] = useState<GeneratedProblem>(() =>
    generateProblem({
      section: options.initialTab === 'vectors' ? 'vectors' : 'kinematics',
    })
  );

  // Seguimiento estricto por problema para validar "Modo Examen Limpio" real
  const [hintsRevealed, setHintsRevealed] = useState<number>(0);
  const [usedVectorBridge, setUsedVectorBridge] = useState<boolean>(false);
  const [consultedAssistOnCurrent, setConsultedAssistOnCurrent] =
    useState<boolean>(true);
  const [sessionStreak, setSessionStreak] = useState<number>(0);

  const drawNewProblem = useCallback(
    (overrides?: {
      tab?: TrainerTabId;
      subfilter?: 'all' | PhysicsDomain;
      archetypeId?: string | null;
      difficulty?: 'all' | DifficultyLevel;
      mode?: StudyAssistMode;
    }) => {
      const targetTab = overrides?.tab ?? activeTab;
      if (targetTab === 'flashcards') return;

      const targetSubfilter = overrides?.subfilter ?? kinematicsSubfilter;
      const targetArch =
        overrides && 'archetypeId' in overrides
          ? overrides.archetypeId
          : selectedArchetypeId;
      const targetDiff = overrides?.difficulty ?? difficultyFilter;
      const targetMode = overrides?.mode ?? assistMode;

      const filterDef = KINEMATICS_SUBFILTERS.find((s) => s.id === targetSubfilter);
      const nextDomains =
        targetTab === 'kinematics' && targetSubfilter !== 'all'
          ? filterDef?.domains
          : undefined;

      const nextProblem = generateProblem({
        section: targetTab,
        domains: nextDomains,
        archetypeId: targetArch ?? undefined,
        difficulty: targetDiff === 'all' ? undefined : targetDiff,
        excludeProblemIds: recentProblemIds,
      });

      setCurrentProblem(nextProblem);
      setRecentProblemIds((prev) => [...prev, nextProblem.id].slice(-40));
      setHintsRevealed(0);
      setUsedVectorBridge(false);
      // Si inicia en modo exam limpio desde el segundo 0, es elegible; si inicia en guided/data-only no
      setConsultedAssistOnCurrent(targetMode !== 'exam');
    },
    [
      activeTab,
      kinematicsSubfilter,
      selectedArchetypeId,
      difficultyFilter,
      assistMode,
      recentProblemIds,
    ]
  );

  const handleSelectTab = useCallback(
    (nextTab: TrainerTabId) => {
      setActiveTab(nextTab);
      if (nextTab !== 'flashcards') {
        setSelectedArchetypeId(null);
        drawNewProblem({ tab: nextTab, archetypeId: null });
      }
    },
    [drawNewProblem]
  );

  const handleSelectKinematicsSubfilter = useCallback(
    (sub: 'all' | PhysicsDomain) => {
      setKinematicsSubfilter(sub);
      setSelectedArchetypeId(null);
      drawNewProblem({
        tab: 'kinematics',
        subfilter: sub,
        archetypeId: null,
      });
    },
    [drawNewProblem]
  );

  const handleSelectArchetype = useCallback(
    (archId: string | null) => {
      setSelectedArchetypeId(archId);
      drawNewProblem({ archetypeId: archId });
    },
    [drawNewProblem]
  );

  const handleSelectDifficulty = useCallback(
    (diff: 'all' | DifficultyLevel) => {
      setDifficultyFilter(diff);
      drawNewProblem({ difficulty: diff });
    },
    [drawNewProblem]
  );

  const handleChangeAssistMode = useCallback((nextMode: StudyAssistMode) => {
    setAssistMode(nextMode);
    if (nextMode !== 'exam') {
      setConsultedAssistOnCurrent(true);
    }
  }, []);

  const handleRevealHint = useCallback((level: 1 | 2 | 3) => {
    setHintsRevealed((prev) => Math.max(prev, level));
    setConsultedAssistOnCurrent(true);
  }, []);

  const handleUsedVectorBridge = useCallback(() => {
    setUsedVectorBridge(true);
    setConsultedAssistOnCurrent(true);
  }, []);

  const handleLoadProblemById = useCallback((rawId: string): boolean => {
    const rebuilt = generateProblemById(rawId);
    if (!rebuilt) return false;
    setActiveTab(rebuilt.section);
    setCurrentProblem(rebuilt);
    setHintsRevealed(0);
    setUsedVectorBridge(false);
    setConsultedAssistOnCurrent(assistMode !== 'exam');
    return true;
  }, [assistMode]);

  const registerSubmissionOutcome = useCallback((isCorrect: boolean) => {
    setSessionStreak((prev) => (isCorrect ? prev + 1 : 0));
  }, []);

  return {
    activeTab,
    kinematicsSubfilter,
    selectedArchetypeId,
    difficultyFilter,
    assistMode,
    displayScope,
    currentProblem,
    hintsRevealed,
    usedVectorBridge,
    isCleanAttemptEligible: assistMode === 'exam' && !consultedAssistOnCurrent,
    sessionStreak,
    setDisplayScope,
    handleSelectTab,
    handleSelectKinematicsSubfilter,
    handleSelectArchetype,
    handleSelectDifficulty,
    handleChangeAssistMode,
    handleRevealHint,
    handleUsedVectorBridge,
    handleNextProblem: () => drawNewProblem(),
    handleLoadProblemById,
    registerSubmissionOutcome,
  };
}
