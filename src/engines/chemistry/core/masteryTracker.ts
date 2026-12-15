/**
 * @file masteryTracker.ts
 * @description Rastreador unificado de maestría por módulo (`m1_measurements`..`m8_states_matter`),
 * subtema y `error_tag`. Almacena localmente por estudiante con fallback instantáneo offline y
 * sincroniza de forma no bloqueante con `public.chemistry_mastery` en Supabase Auth.
 */

import { isSupabaseConfigured, supabase } from '../../../lib/supabase.ts';
import type { Database } from '../../../types/database.types.ts';
import type { ChemistryModuleId } from './types.ts';

export interface ChemistryMasteryRecord {
  id: string;
  userId: string;
  moduleId: ChemistryModuleId;
  subtopic: string;
  errorTag: string | null;
  attempts: number;
  correctCount: number;
  streak: number;
  lastPracticedAt: string;
}

type ChemistryMasteryRow = Database['public']['Tables']['chemistry_mastery']['Row'];
type ChemistryMasteryInsert = Database['public']['Tables']['chemistry_mastery']['Insert'];
type ChemistryMasteryUpdate = Database['public']['Tables']['chemistry_mastery']['Update'];

interface ChemistryMasterySelectQuery {
  eq(column: string, value: string): ChemistryMasterySelectQuery;
  is(column: string, value: null): ChemistryMasterySelectQuery;
  limit(count: number): Promise<{ data: ChemistryMasteryRow[] | null; error: unknown }>;
}

interface ChemistryMasteryTableClient {
  select(columns: '*'): ChemistryMasterySelectQuery;
  insert(payload: ChemistryMasteryInsert): Promise<{ error: unknown }>;
  update(payload: ChemistryMasteryUpdate): {
    eq(column: string, value: string): Promise<{ error: unknown }>;
  };
}

function getChemistryMasteryTable(): ChemistryMasteryTableClient {
  return supabase.from('chemistry_mastery') as unknown as ChemistryMasteryTableClient;
}

const STORAGE_PREFIX = 'cpe_chemistry_mastery_v2_';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readLocalRecords(userId: string): ChemistryMasteryRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(userId: string, records: ChemistryMasteryRecord[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(records));
  } catch {
    // Ignorar límites de almacenamiento local
  }
}

/**
 * Registra un intento en `localStorage` y sincroniza en segundo plano con Supabase `chemistry_mastery`.
 */
export async function recordChemistryMasteryAttempt(params: {
  userId: string;
  moduleId: ChemistryModuleId;
  subtopic: string;
  isCorrect: boolean;
  errorTag?: string | null;
}): Promise<ChemistryMasteryRecord> {
  const errorTag = params.isCorrect ? null : params.errorTag ?? null;
  const nowIso = new Date().toISOString();
  const list = readLocalRecords(params.userId);
  const idx = list.findIndex(
    (r) =>
      r.moduleId === params.moduleId &&
      r.subtopic === params.subtopic &&
      r.errorTag === errorTag
  );

  let saved: ChemistryMasteryRecord;
  if (idx >= 0) {
    const cur = list[idx];
    saved = {
      ...cur,
      attempts: cur.attempts + 1,
      correctCount: cur.correctCount + (params.isCorrect ? 1 : 0),
      streak: params.isCorrect ? cur.streak + 1 : 0,
      lastPracticedAt: nowIso,
    };
    list[idx] = saved;
  } else {
    saved = {
      id: `chem-${params.moduleId}-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      userId: params.userId,
      moduleId: params.moduleId,
      subtopic: params.subtopic,
      errorTag,
      attempts: 1,
      correctCount: params.isCorrect ? 1 : 0,
      streak: params.isCorrect ? 1 : 0,
      lastPracticedAt: nowIso,
    };
    list.push(saved);
  }

  writeLocalRecords(params.userId, list);

  if (isSupabaseConfigured() && UUID_REGEX.test(params.userId)) {
    try {
      const table = getChemistryMasteryTable();
      let query = table
        .select('*')
        .eq('user_id', params.userId)
        .eq('module_id', params.moduleId)
        .eq('subtopic', params.subtopic);
      query = errorTag === null ? query.is('error_tag', null) : query.eq('error_tag', errorTag);
      const { data: existingRows } = await query.limit(1);

      if (existingRows && existingRows.length > 0) {
        const row = existingRows[0];
        await table
          .update({
            attempts: row.attempts + 1,
            correct_count: row.correct_count + (params.isCorrect ? 1 : 0),
            streak: params.isCorrect ? row.streak + 1 : 0,
            last_practiced_at: nowIso,
          })
          .eq('id', row.id);
      } else {
        await table.insert({
          user_id: params.userId,
          module_id: params.moduleId,
          subtopic: params.subtopic,
          error_tag: errorTag,
          attempts: 1,
          correct_count: params.isCorrect ? 1 : 0,
          streak: params.isCorrect ? 1 : 0,
          last_practiced_at: nowIso,
        });
      }
    } catch {
      // Fallback local activo silenciosamente
    }
  }

  return saved;
}

/** Retorna todos los registros locales filtrados por módulo (o todos si se omite). */
export function getModuleMasteryRecords(
  userId: string,
  moduleId?: ChemistryModuleId
): ChemistryMasteryRecord[] {
  const all = readLocalRecords(userId);
  return moduleId ? all.filter((r) => r.moduleId === moduleId) : all;
}

/** Resume precisión porcentual, intentos y errores frecuentes de un módulo. */
export function getModuleAccuracySummary(userId: string, moduleId: ChemistryModuleId): {
  attempts: number;
  correctCount: number;
  accuracyPercent: number;
  weakSubtopics: Array<{ subtopic: string; accuracyPercent: number; attempts: number }>;
  frequentErrors: Array<{ errorTag: string; count: number }>;
} {
  const records = getModuleMasteryRecords(userId, moduleId);
  let attempts = 0;
  let correctCount = 0;
  const bySubtopic = new Map<string, { att: number; ok: number }>();
  const errorCounts = new Map<string, number>();

  for (const r of records) {
    attempts += r.attempts;
    correctCount += r.correctCount;

    const sub = bySubtopic.get(r.subtopic) ?? { att: 0, ok: 0 };
    sub.att += r.attempts;
    sub.ok += r.correctCount;
    bySubtopic.set(r.subtopic, sub);

    if (r.errorTag) {
      errorCounts.set(r.errorTag, (errorCounts.get(r.errorTag) ?? 0) + r.attempts);
    }
  }

  const weakSubtopics = Array.from(bySubtopic.entries())
    .map(([subtopic, stats]) => ({
      subtopic,
      attempts: stats.att,
      accuracyPercent: stats.att > 0 ? Math.round((stats.ok / stats.att) * 100) : 0,
    }))
    .filter((s) => s.accuracyPercent < 75)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent);

  const frequentErrors = Array.from(errorCounts.entries())
    .map(([errorTag, count]) => ({ errorTag, count }))
    .sort((a, b) => b.count - a.count);

  return {
    attempts,
    correctCount,
    accuracyPercent: attempts > 0 ? Math.round((correctCount / attempts) * 100) : 0,
    weakSubtopics,
    frequentErrors,
  };
}
