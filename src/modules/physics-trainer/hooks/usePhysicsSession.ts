/**
 * @file usePhysicsSession.ts
 * @description Hook coordinador de sesión para `physics-trainer`.
 * Controla pestaña activa (`kinematics` | `vectors` | `flashcards`), subfiltros de
 * dominio/dificultad, barajado antirracha por mazo de arquetipos, Modo Dual
 * (`guided` | `data-only` | `exam`) y seguimiento estricto de dominio limpio.
 */

import { useCallback, useState } from 'react';
import { KINEMATICS_SUBFILTERS } from '../constants.ts';
import {
  buildShuffledArchetypeDeck,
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

interface InitialDrawState {
  problem: GeneratedProblem;
  remainingDeck: string[];
  deckTotal: number;
}

function createInitialDraw(initialTab?: TrainerTabId): InitialDrawState {
  const section = initialTab === 'vectors' ? 'vectors' : 'kinematics';
  const deck = buildShuffledArchetypeDeck({ section });
  const [firstArchId, ...rest] = deck;
  const problem = generateProblem({
    section,
    archetypeId: firstArchId,
  });
  return {
    problem,
    remainingDeck: rest,
    deckTotal: deck.length,
  };
}

/**
 * Administra el problema activo, barajado desordenado sin rachas, filtros y modo limpio.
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

  const [initialState] = useState<InitialDrawState>(() =>
    createInitialDraw(options.initialTab)
  );
  const [currentProblem, setCurrentProblem] = useState<GeneratedProblem>(
    initialState.problem
  );
  const [deckQueue, setDeckQueue] = useState<string[]>(initialState.remainingDeck);
  const [deckSize, setDeckSize] = useState<number>(initialState.deckTotal);
  const [lastVariantByArch, setLastVariantByArch] = useState<Record<string, number>>(() => ({
    [initialState.problem.archetypeId]: initialState.problem.variantIndex,
  }));
  const [recentProblemIds, setRecentProblemIds] = useState<string[]>(() => [
    initialState.problem.id,
  ]);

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
      forceReshuffle?: boolean;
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

      let chosenArchId: string | undefined = targetArch ?? undefined;
      if (!chosenArchId) {
        const mustRebuildDeck =
          Boolean(overrides?.forceReshuffle) ||
          (overrides && ('tab' in overrides || 'subfilter' in overrides || 'difficulty' in overrides || 'archetypeId' in overrides)) ||
          deckQueue.length === 0;

        if (mustRebuildDeck) {
          const freshDeck = buildShuffledArchetypeDeck({
            section: targetTab,
            domains: nextDomains,
            difficulty: targetDiff === 'all' ? undefined : targetDiff,
            avoidFirstArchetypeId: currentProblem.archetypeId,
            avoidFirstDomain: currentProblem.domain,
          });
          chosenArchId = freshDeck[0];
          setDeckQueue(freshDeck.slice(1));
          setDeckSize(freshDeck.length);
        } else {
          chosenArchId = deckQueue[0];
          setDeckQueue((prev) => prev.slice(1));
        }
      }

      const prevVariantForArch = chosenArchId ? lastVariantByArch[chosenArchId] : undefined;
      const nextProblem = generateProblem({
        section: targetTab,
        domains: nextDomains,
        archetypeId: chosenArchId,
        difficulty: targetDiff === 'all' ? undefined : targetDiff,
        excludeVariantIndex: prevVariantForArch,
        excludeProblemIds: recentProblemIds,
      });

      setCurrentProblem(nextProblem);
      setLastVariantByArch((prev) => ({
        ...prev,
        [nextProblem.archetypeId]: nextProblem.variantIndex,
      }));
      setRecentProblemIds((prev) => [...prev, nextProblem.id].slice(-40));
      setHintsRevealed(0);
      setUsedVectorBridge(false);
      setConsultedAssistOnCurrent(targetMode !== 'exam');
    },
    [
      activeTab,
      kinematicsSubfilter,
      selectedArchetypeId,
      difficultyFilter,
      assistMode,
      deckQueue,
      currentProblem.archetypeId,
      currentProblem.domain,
      lastVariantByArch,
      recentProblemIds,
    ]
  );

  const handleSelectTab = useCallback(
    (nextTab: TrainerTabId) => {
      setActiveTab(nextTab);
      if (nextTab !== 'flashcards') {
        setSelectedArchetypeId(null);
        drawNewProblem({ tab: nextTab, archetypeId: null, forceReshuffle: true });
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
        forceReshuffle: true,
      });
    },
    [drawNewProblem]
  );

  const handleSelectArchetype = useCallback(
    (archId: string | null) => {
      setSelectedArchetypeId(archId);
      drawNewProblem({ archetypeId: archId, forceReshuffle: archId === null });
    },
    [drawNewProblem]
  );

  const handleSelectDifficulty = useCallback(
    (diff: 'all' | DifficultyLevel) => {
      setDifficultyFilter(diff);
      drawNewProblem({ difficulty: diff, forceReshuffle: true });
    },
    [drawNewProblem]
  );

  const handleReshuffleDeck = useCallback(() => {
    drawNewProblem({ forceReshuffle: true });
  }, [drawNewProblem]);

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

  const handleLoadProblemById = useCallback(
    (rawId: string): boolean => {
      const rebuilt = generateProblemById(rawId);
      if (!rebuilt) return false;
      setActiveTab(rebuilt.section);
      setCurrentProblem(rebuilt);
      setHintsRevealed(0);
      setUsedVectorBridge(false);
      setConsultedAssistOnCurrent(assistMode !== 'exam');
      return true;
    },
    [assistMode]
  );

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
    deckRemaining: deckQueue.length,
    deckSize,
    hintsRevealed,
    usedVectorBridge,
    isCleanAttemptEligible: assistMode === 'exam' && !consultedAssistOnCurrent,
    sessionStreak,
    setDisplayScope,
    handleSelectTab,
    handleSelectKinematicsSubfilter,
    handleSelectArchetype,
    handleSelectDifficulty,
    handleReshuffleDeck,
    handleChangeAssistMode,
    handleRevealHint,
    handleUsedVectorBridge,
    handleNextProblem: () => drawNewProblem(),
    handleLoadProblemById,
    registerSubmissionOutcome,
  };
}
