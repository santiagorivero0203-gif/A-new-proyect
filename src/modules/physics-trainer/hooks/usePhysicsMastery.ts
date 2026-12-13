/**
 * @file usePhysicsMastery.ts
 * @description Hook de persistencia local (`localStorage` aislado por usuario) con
 * sincronización opcional no bloqueante a Supabase (`physics_attempts` y
 * `physics_archetype_mastery`) cuando existe sesión autenticada con UUID real.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../../lib/supabase.ts';
import type { Database } from '../../../types/database.types.ts';
import { CLEAN_EXAM_MASTERY_THRESHOLD } from '../constants.ts';
import { ALL_ARCHETYPES } from '../engine/archetypes/index.ts';
import type {
  ArchetypeMasteryRecord,
  FlashcardProgressRecord,
  FlashcardReviewRating,
  PhysicsAttemptRecord,
  PhysicsDomain,
  PhysicsSection,
  StudyAssistMode,
} from '../types.ts';

type PhysicsAttemptInsert = Database['public']['Tables']['physics_attempts']['Insert'];
type PhysicsMasteryRow = Database['public']['Tables']['physics_archetype_mastery']['Row'];
type PhysicsMasteryInsert = Database['public']['Tables']['physics_archetype_mastery']['Insert'];

interface PhysicsAttemptsTableClient {
  insert(payload: PhysicsAttemptInsert): Promise<{ error: unknown }>;
}

interface PhysicsMasteryTableClient {
  select(columns: '*'): {
    eq(
      column: string,
      value: string
    ): Promise<{ data: PhysicsMasteryRow[] | null; error: unknown }>;
  };
  upsert(
    payload: PhysicsMasteryInsert,
    options: { onConflict: string }
  ): Promise<{ error: unknown }>;
}

/** Wrapper tipado para `physics_attempts` compatible con `Database` sin `Relationships`. */
function getPhysicsAttemptsTable(): PhysicsAttemptsTableClient {
  return supabase.from('physics_attempts') as unknown as PhysicsAttemptsTableClient;
}

/** Wrapper tipado para `physics_archetype_mastery` compatible con `Database` sin `Relationships`. */
function getPhysicsMasteryTable(): PhysicsMasteryTableClient {
  return supabase.from('physics_archetype_mastery') as unknown as PhysicsMasteryTableClient;
}

interface StoredPhysicsMasteryState {
  attempts: PhysicsAttemptRecord[];
  masteryByArchetype: Record<string, ArchetypeMasteryRecord>;
  flashcards: Record<string, FlashcardProgressRecord>;
}

const EMPTY_STATE: StoredPhysicsMasteryState = {
  attempts: [],
  masteryByArchetype: {},
  flashcards: {},
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getStorageKey(userId: string): string {
  return `cpe_physics_mastery_v1_${userId}`;
}

function loadLocalMasteryState(userId: string): StoredPhysicsMasteryState {
  if (typeof localStorage === 'undefined') return EMPTY_STATE;
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredPhysicsMasteryState>;
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      masteryByArchetype:
        parsed.masteryByArchetype && typeof parsed.masteryByArchetype === 'object'
          ? parsed.masteryByArchetype
          : {},
      flashcards:
        parsed.flashcards && typeof parsed.flashcards === 'object'
          ? parsed.flashcards
          : {},
    };
  } catch {
    return EMPTY_STATE;
  }
}

function saveLocalMasteryState(userId: string, state: StoredPhysicsMasteryState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(state));
  } catch {
    // Ignorar errores de cuota de almacenamiento
  }
}

export interface RecordPhysicsAttemptInput {
  problemId: string;
  archetypeId: string;
  section: PhysicsSection;
  domain: PhysicsDomain;
  assistMode: StudyAssistMode;
  countsAsCleanExam: boolean;
  usedVectorBridge: boolean;
  hintsRevealed: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

/**
 * Gestiona el historial de intentos, el dominio por arquetipo y la repetición espaciada
 * de las Fichas Pro con respaldo offline automático.
 */
export function usePhysicsMastery(userId: string) {
  const [state, setState] = useState<StoredPhysicsMasteryState>(() =>
    loadLocalMasteryState(userId)
  );

  // Hidratar desde Supabase en segundo plano si el usuario está autenticado con UUID real
  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseConfigured() || !UUID_REGEX.test(userId)) {
      return;
    }

    const syncFromSupabase = async () => {
      try {
        const { data, error } = await getPhysicsMasteryTable()
          .select('*')
          .eq('user_id', userId);

        if (error || !data || cancelled) return;

        setState((prev) => {
          const mergedMastery = { ...prev.masteryByArchetype };
          for (const row of data) {
            const existing = mergedMastery[row.archetype_id];
            const cleanSolves = Math.max(
              existing?.cleanExamSolves ?? 0,
              row.clean_exam_solves ?? 0
            );
            const guidedSolves = Math.max(
              existing?.guidedSolves ?? 0,
              row.guided_solves ?? 0
            );
            mergedMastery[row.archetype_id] = {
              archetypeId: row.archetype_id,
              guidedSolves,
              cleanExamSolves: cleanSolves,
              streak: Math.max(existing?.streak ?? 0, row.streak ?? 0),
              isMastered: cleanSolves >= CLEAN_EXAM_MASTERY_THRESHOLD,
              lastPracticedAt: row.last_practiced_at ?? existing?.lastPracticedAt ?? new Date().toISOString(),
            };
          }
          const nextState: StoredPhysicsMasteryState = {
            ...prev,
            masteryByArchetype: mergedMastery,
          };
          saveLocalMasteryState(userId, nextState);
          return nextState;
        });
      } catch {
        // Silencioso en caso de falla de red; localStorage sigue activo
      }
    };

    void syncFromSupabase();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  /** Registra un intento de problema y actualiza métricas + Supabase. */
  const recordAttempt = useCallback(
    (input: RecordPhysicsAttemptInput) => {
      const nowIso = new Date().toISOString();
      const effectiveMode: StudyAssistMode =
        input.assistMode === 'exam' && input.countsAsCleanExam
          ? 'exam'
          : input.assistMode === 'exam'
          ? 'data-only'
          : input.assistMode;

      const newAttempt: PhysicsAttemptRecord = {
        id: `att-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        problemId: input.problemId,
        archetypeId: input.archetypeId,
        section: input.section,
        domain: input.domain,
        assistMode: effectiveMode,
        usedVectorBridge: input.usedVectorBridge,
        hintsRevealed: input.hintsRevealed,
        isCorrect: input.isCorrect,
        timeSpentSeconds: input.timeSpentSeconds,
        createdAt: nowIso,
      };

      let updatedRecord: ArchetypeMasteryRecord | null = null;

      setState((prev) => {
        const cur = prev.masteryByArchetype[input.archetypeId] ?? {
          archetypeId: input.archetypeId,
          guidedSolves: 0,
          cleanExamSolves: 0,
          streak: 0,
          isMastered: false,
          lastPracticedAt: nowIso,
        };

        const isCleanExamWin =
          input.isCorrect && input.assistMode === 'exam' && input.countsAsCleanExam;
        const nextGuided =
          input.isCorrect && !isCleanExamWin ? cur.guidedSolves + 1 : cur.guidedSolves;
        const nextClean = isCleanExamWin
          ? cur.cleanExamSolves + 1
          : cur.cleanExamSolves;
        const nextStreak = input.isCorrect ? cur.streak + 1 : 0;

        updatedRecord = {
          archetypeId: input.archetypeId,
          guidedSolves: nextGuided,
          cleanExamSolves: nextClean,
          streak: nextStreak,
          isMastered: nextClean >= CLEAN_EXAM_MASTERY_THRESHOLD,
          lastPracticedAt: nowIso,
        };

        const nextState: StoredPhysicsMasteryState = {
          ...prev,
          attempts: [newAttempt, ...prev.attempts].slice(0, 200),
          masteryByArchetype: {
            ...prev.masteryByArchetype,
            [input.archetypeId]: updatedRecord,
          },
        };
        saveLocalMasteryState(userId, nextState);
        return nextState;
      });

      // Sincronización no bloqueante con Supabase
      if (isSupabaseConfigured() && UUID_REGEX.test(userId) && updatedRecord) {
        const recToSync: ArchetypeMasteryRecord = updatedRecord;
        void (async () => {
          try {
            await getPhysicsAttemptsTable().insert({
              user_id: userId,
              problem_id: input.problemId,
              archetype_id: input.archetypeId,
              section: input.section,
              domain: input.domain,
              assist_mode: effectiveMode,
              used_vector_bridge: input.usedVectorBridge,
              hints_revealed: input.hintsRevealed,
              is_correct: input.isCorrect,
              time_spent_seconds: input.timeSpentSeconds,
            });
            await getPhysicsMasteryTable().upsert(
              {
                user_id: userId,
                archetype_id: recToSync.archetypeId,
                guided_solves: recToSync.guidedSolves,
                clean_exam_solves: recToSync.cleanExamSolves,
                streak: recToSync.streak,
                last_practiced_at: recToSync.lastPracticedAt,
              },
              { onConflict: 'user_id,archetype_id' }
            );
          } catch {
            // Ignorar fallos de red silenciosamente
          }
        })();
      }
    },
    [userId]
  );

  /** Califica una ficha con repetición espaciada (`failed` | `doubtful` | `easy`). */
  const rateFlashcard = useCallback(
    (cardId: string, rating: FlashcardReviewRating) => {
      const nowMs = Date.now();
      const delayMs =
        rating === 'failed'
          ? 2 * 60 * 1000
          : rating === 'doubtful'
          ? 15 * 60 * 1000
          : 24 * 60 * 60 * 1000;

      setState((prev) => {
        const current = prev.flashcards[cardId];
        const prevEase = current?.easeScore ?? 1.5;
        const nextEase =
          rating === 'failed'
            ? Math.max(0.5, prevEase - 0.5)
            : rating === 'doubtful'
            ? Math.max(0.8, prevEase - 0.1)
            : Math.min(3.5, prevEase + 0.45);

        const nextState: StoredPhysicsMasteryState = {
          ...prev,
          flashcards: {
            ...prev.flashcards,
            [cardId]: {
              cardId,
              reviews: (current?.reviews ?? 0) + 1,
              easeScore: nextEase,
              lastRating: rating,
              nextDueAtMs: nowMs + delayMs,
            },
          },
        };
        saveLocalMasteryState(userId, nextState);
        return nextState;
      });
    },
    [userId]
  );

  const summaryStats = useMemo(() => {
    const records = Object.values(state.masteryByArchetype);
    const masteredCount = records.filter((r) => r.isMastered).length;
    const totalCleanSolves = records.reduce((acc, r) => acc + r.cleanExamSolves, 0);
    const totalGuidedSolves = records.reduce((acc, r) => acc + r.guidedSolves, 0);
    return {
      masteredCount,
      totalArchetypes: ALL_ARCHETYPES.length,
      totalCleanSolves,
      totalGuidedSolves,
      totalAttempts: state.attempts.length,
    };
  }, [state]);

  return {
    attempts: state.attempts,
    masteryByArchetype: state.masteryByArchetype,
    flashcardProgress: state.flashcards,
    summaryStats,
    recordAttempt,
    rateFlashcard,
  };
}
