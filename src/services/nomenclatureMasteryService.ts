/**
 * @file nomenclatureMasteryService.ts
 * @description Servicio híbrido (Supabase + localStorage offline fallback) para registrar el dominio
 * por familia química, sistema de nomenclatura (`systematic`, `stock`, `traditional`, `formula_building`)
 * y frecuencia de `error_tag`, alimentando las ponderaciones adaptativas del generador.
 */

import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CompoundFamily, ErrorTag, MasterySystemType } from '../lib/chemistry/types';
import type { Database } from '../types/database.types';

type NomenclatureRow = Database['public']['Tables']['nomenclature_mastery']['Row'];
type NomenclatureInsert = Database['public']['Tables']['nomenclature_mastery']['Insert'];
type NomenclatureUpdate = Database['public']['Tables']['nomenclature_mastery']['Update'];

interface NomenclatureSelectQuery {
  eq(column: string, value: string): NomenclatureSelectQuery;
  is(column: string, value: null): NomenclatureSelectQuery;
  limit(count: number): Promise<{ data: NomenclatureRow[] | null; error: unknown }>;
  order(
    column: string,
    options: { ascending: boolean }
  ): Promise<{ data: NomenclatureRow[] | null; error: unknown }>;
}

interface NomenclatureTableClient {
  select(columns: '*'): NomenclatureSelectQuery;
  update(payload: NomenclatureUpdate): {
    eq(column: string, value: string): Promise<{ error: unknown }>;
  };
  insert(payload: NomenclatureInsert): Promise<{ error: unknown }>;
}

/**
 * Wrapper tipado sobre `nomenclature_mastery` que preserva tipos estrictos Row/Insert/Update
 * sin activar `GenericSchema` cerrado sobre tablas legadas no declaradas en `database.types.ts`.
 */
function getNomenclatureTable(): NomenclatureTableClient {
  return supabase.from('nomenclature_mastery') as unknown as NomenclatureTableClient;
}

export interface NomenclatureMasteryRecord {
  id: string;
  userId: string;
  familyType: CompoundFamily;
  systemType: MasterySystemType;
  errorTag: ErrorTag | null;
  attempts: number;
  correctCount: number;
  streak: number;
  lastPracticedAt: string;
}

export interface FamilyMasterySummary {
  familyType: CompoundFamily;
  attempts: number;
  correctCount: number;
  accuracyPct: number;
  bestStreak: number;
}

export interface ErrorTagSummary {
  errorTag: ErrorTag;
  count: number;
}

const STORAGE_PREFIX = 'cpe_nomenclature_mastery_v1_';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getLocalStorageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId || 'santiago_fisica_ucv'}`;
}

function readLocalRecords(userId: string): NomenclatureMasteryRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getLocalStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(userId: string, records: NomenclatureMasteryRecord[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(getLocalStorageKey(userId), JSON.stringify(records));
  } catch {
    // Ignorar límites de almacenamiento
  }
}

/**
 * Registra un intento de práctica en localStorage inmediato y sincroniza en segundo plano con Supabase
 * cuando hay credenciales configuradas y una sesión UUID autenticada.
 */
export async function recordNomenclatureAttempt(params: {
  userId: string;
  familyType: CompoundFamily;
  systemType: MasterySystemType;
  isCorrect: boolean;
  errorTag?: ErrorTag;
}): Promise<NomenclatureMasteryRecord[]> {
  const { userId, familyType, systemType, isCorrect, errorTag } = params;
  const tagValue: ErrorTag | null = !isCorrect && errorTag ? errorTag : null;
  const nowIso = new Date().toISOString();

  const current = readLocalRecords(userId);
  const existingIdx = current.findIndex(
    (r) => r.familyType === familyType && r.systemType === systemType && r.errorTag === tagValue
  );

  let updatedRecord: NomenclatureMasteryRecord;
  if (existingIdx >= 0) {
    const prev = current[existingIdx];
    updatedRecord = {
      ...prev,
      attempts: prev.attempts + 1,
      correctCount: prev.correctCount + (isCorrect ? 1 : 0),
      streak: isCorrect ? prev.streak + 1 : 0,
      lastPracticedAt: nowIso,
    };
    current[existingIdx] = updatedRecord;
  } else {
    updatedRecord = {
      id: `${familyType}::${systemType}::${tagValue || 'none'}`,
      userId,
      familyType,
      systemType,
      errorTag: tagValue,
      attempts: 1,
      correctCount: isCorrect ? 1 : 0,
      streak: isCorrect ? 1 : 0,
      lastPracticedAt: nowIso,
    };
    current.push(updatedRecord);
  }

  writeLocalRecords(userId, current);

  // Sincronización remota con Supabase cuando aplica
  if (isSupabaseConfigured() && UUID_RE.test(userId)) {
    try {
      const table = getNomenclatureTable();
      const query = table
        .select('*')
        .eq('user_id', userId)
        .eq('family_type', familyType)
        .eq('system_type', systemType);

      const { data: rows } = tagValue
        ? await query.eq('error_tag', tagValue).limit(1)
        : await query.is('error_tag', null).limit(1);

      const existingRemote = rows && rows[0];
      if (existingRemote) {
        await table
          .update({
            attempts: existingRemote.attempts + 1,
            correct_count: existingRemote.correct_count + (isCorrect ? 1 : 0),
            streak: isCorrect ? existingRemote.streak + 1 : 0,
            last_practiced_at: nowIso,
          })
          .eq('id', existingRemote.id);
      } else {
        await table.insert({
          user_id: userId,
          family_type: familyType,
          system_type: systemType,
          error_tag: tagValue,
          attempts: 1,
          correct_count: isCorrect ? 1 : 0,
          streak: isCorrect ? 1 : 0,
          last_practiced_at: nowIso,
        });
      }
    } catch (err) {
      console.warn('[nomenclatureMasteryService] Sincronización offline diferida:', err);
    }
  }

  return current;
}

/**
 * Obtiene el historial consolidado (local + remoto si está disponible).
 */
export async function fetchNomenclatureMastery(
  userId: string
): Promise<{ records: NomenclatureMasteryRecord[]; syncedWithSupabase: boolean }> {
  const local = readLocalRecords(userId);
  if (isSupabaseConfigured() && UUID_RE.test(userId)) {
    try {
      const { data, error } = await getNomenclatureTable()
        .select('*')
        .eq('user_id', userId)
        .order('last_practiced_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped: NomenclatureMasteryRecord[] = data.map((row) => ({
          id: row.id,
          userId: row.user_id,
          familyType: row.family_type as CompoundFamily,
          systemType: row.system_type as MasterySystemType,
          errorTag: (row.error_tag as ErrorTag | null) ?? null,
          attempts: row.attempts,
          correctCount: row.correct_count,
          streak: row.streak,
          lastPracticedAt: row.last_practiced_at,
        }));
        writeLocalRecords(userId, mapped);
        return { records: mapped, syncedWithSupabase: true };
      }
    } catch {
      // Fallback limpio a localStorage
    }
  }
  return { records: local, syncedWithSupabase: false };
}

/**
 * Resume precisión y racha por cada familia química practicada.
 */
export function summarizeMasteryByFamily(
  records: readonly NomenclatureMasteryRecord[]
): FamilyMasterySummary[] {
  const map = new Map<CompoundFamily, FamilyMasterySummary>();
  for (const r of records) {
    const prev = map.get(r.familyType) ?? {
      familyType: r.familyType,
      attempts: 0,
      correctCount: 0,
      accuracyPct: 0,
      bestStreak: 0,
    };
    prev.attempts += r.attempts;
    prev.correctCount += r.correctCount;
    prev.bestStreak = Math.max(prev.bestStreak, r.streak);
    prev.accuracyPct = prev.attempts > 0 ? Math.round((prev.correctCount / prev.attempts) * 100) : 0;
    map.set(r.familyType, prev);
  }
  return Array.from(map.values()).sort((a, b) => a.accuracyPct - b.accuracyPct);
}

/**
 * Extrae los `error_tag` más frecuentes para alimentar las sesiones de refuerzo.
 */
export function summarizeRecurringErrors(
  records: readonly NomenclatureMasteryRecord[]
): ErrorTagSummary[] {
  const counts = new Map<ErrorTag, number>();
  for (const r of records) {
    if (!r.errorTag) continue;
    const fails = r.attempts - r.correctCount;
    const countDelta = fails > 0 ? fails : r.errorTag === 'stock_redundant_roman' ? 1 : 0;
    if (countDelta <= 0) continue;
    counts.set(r.errorTag, (counts.get(r.errorTag) ?? 0) + countDelta);
  }
  return Array.from(counts.entries())
    .map(([errorTag, count]) => ({ errorTag, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Calcula pesos adaptativos por familia para priorizar áreas débiles en el Simulador y Parcial Adaptativo.
 */
export function computeAdaptiveWeaknessWeights(userId: string): Record<string, number> {
  const summaries = summarizeMasteryByFamily(readLocalRecords(userId));
  const weights: Record<string, number> = {};
  for (const s of summaries) {
    if (s.accuracyPct < 55) weights[s.familyType] = 5;
    else if (s.accuracyPct < 75) weights[s.familyType] = 3;
    else weights[s.familyType] = 1;
  }
  return weights;
}

/**
 * Calcula ponderaciones por etiqueta de error (`error_tag`) para focalizar trampas recurrentes.
 */
export function computeAdaptiveErrorTagWeights(userId: string): Partial<Record<ErrorTag, number>> {
  const summaries = summarizeRecurringErrors(readLocalRecords(userId));
  const weights: Partial<Record<ErrorTag, number>> = {};
  for (const item of summaries) {
    weights[item.errorTag] = Math.min(5, Math.max(1, item.count));
  }
  return weights;
}

export function clearLocalNomenclatureMastery(userId: string): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(getLocalStorageKey(userId));
}

