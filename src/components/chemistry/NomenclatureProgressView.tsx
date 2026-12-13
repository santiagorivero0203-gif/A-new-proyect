/**
 * @file NomenclatureProgressView.tsx
 * @description Vista 4 ("Progreso y Debilidades"): Analítica adaptativa conectada a Supabase
 * (`nomenclature_mastery` + fallback localStorage) con dominio por familia, sistema y `error_tag`.
 */

import React, { useEffect, useState } from 'react';
import { Activity, AlertCircle, Cloud, HardDrive, Play, RotateCcw, Trophy } from 'lucide-react';
import {
  COMPOUND_FAMILY_LABELS,
  type CompoundFamily,
  type ErrorTag,
  type MasterySystemType,
} from '../../lib/chemistry/types';
import {
  clearLocalNomenclatureMastery,
  fetchNomenclatureMastery,
  summarizeMasteryByFamily,
  summarizeRecurringErrors,
  type NomenclatureMasteryRecord,
} from '../../services/nomenclatureMasteryService';

export interface NomenclatureProgressViewProps {
  userId: string;
  onStartAdaptivePractice: (weakestFamily?: CompoundFamily) => void;
}

const ERROR_TAG_LABELS: Record<ErrorTag, string> = {
  peroxide_simplified: 'Simplificó grupo peróxido (O₂²⁻)',
  wrong_valence_suffix: 'Confusión en valencia o sufijo (-oso/-ico)',
  stock_subscript_as_roman: 'Usó subíndice como número romano en Stock',
  stock_redundant_roman: 'Incluyó número romano en metal de valencia única',
  missing_parentheses: 'Omitió paréntesis alrededor de ion poliatómico',
  missing_latin_root: 'Faltó raíz latina tradicional (ferr-, cupr-...)',
  oxygen_fluoride_as_oxide: 'Nombró fluoruro de oxígeno como óxido',
  hydracid_state_confusion: 'Confundió hidrácido gaseoso (g) vs acuoso (ac)',
  missing_hydrate_prefix: 'Omitió prefijo de hidratación (·nH₂O)',
  acid_salt_prefix_error: 'Error en prefijo ácido (hidrogeno- / bi-)',
  mono_prefix_error: 'Error en prefijo IUPAC (mono-/bis-/tris-)',
  case_sensitivity_error: 'Mayúsculas químicas (ej. Co vs CO)',
  wrong_charge_balance: 'Desbalance en cruce de cargas',
  meta_piro_orto_confusion: 'Confusión entre formas meta-, piro- y orto-',
  generic_error: 'Error conceptual general',
};

const SYSTEM_LABELS: Record<MasterySystemType, string> = {
  systematic: 'Sistemática (IUPAC)',
  stock: 'Stock',
  traditional: 'Tradicional',
  formula_building: 'Formulación y Cargas',
};

/**
 * Panel de Progreso y Debilidades sincronizado con Supabase + almacenamiento local.
 */
export const NomenclatureProgressView: React.FC<NomenclatureProgressViewProps> = ({
  userId,
  onStartAdaptivePractice,
}) => {
  const [records, setRecords] = useState<NomenclatureMasteryRecord[]>([]);
  const [syncedRemote, setSyncedRemote] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    fetchNomenclatureMastery(userId).then(({ records: loaded, syncedWithSupabase }) => {
      if (!active) return;
      setRecords(loaded);
      setSyncedRemote(syncedWithSupabase);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const familySummaries = summarizeMasteryByFamily(records);
  const recurringErrors = summarizeRecurringErrors(records);

  const totals = records.reduce(
    (acc, r) => ({
      attempts: acc.attempts + r.attempts,
      correct: acc.correct + r.correctCount,
      bestStreak: Math.max(acc.bestStreak, r.streak),
    }),
    { attempts: 0, correct: 0, bestStreak: 0 }
  );

  const globalPct =
    totals.attempts > 0 ? Math.round((totals.correct / totals.attempts) * 100) : 0;

  const bySystem = (Object.keys(SYSTEM_LABELS) as MasterySystemType[]).map((sys) => {
    const matching = records.filter((r) => r.systemType === sys);
    const att = matching.reduce((s, r) => s + r.attempts, 0);
    const cor = matching.reduce((s, r) => s + r.correctCount, 0);
    return {
      sys,
      label: SYSTEM_LABELS[sys],
      attempts: att,
      accuracyPct: att > 0 ? Math.round((cor / att) * 100) : 0,
    };
  });

  const weakestFamily = familySummaries[0]?.familyType;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Cabecera compacta + estado de sincronización */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
              Analítica Adaptativa
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                syncedRemote
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {syncedRemote ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              <span>{syncedRemote ? 'Supabase Sincronizado' : 'Modo Local Offline'}</span>
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">
            Tu Dominio y Puntos Débiles en Nomenclatura
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onStartAdaptivePractice(weakestFamily)}
            className="px-4 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Entrenar Debilidades Ahora</span>
          </button>

          {records.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearLocalNomenclatureMastery(userId);
                setRecords([]);
              }}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              title="Reiniciar estadísticas locales"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* KPIs Globales */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-soft-sm">
          <span className="text-[10px] font-mono uppercase text-slate-500 block">Intentos</span>
          <span className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1 block">
            {totals.attempts}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-soft-sm">
          <span className="text-[10px] font-mono uppercase text-slate-500 block">Precisión Global</span>
          <span className="text-2xl font-extrabold text-[#0F52BA] tabular-nums mt-1 block">
            {globalPct}%
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-soft-sm">
          <span className="text-[10px] font-mono uppercase text-slate-500 block">Mejor Racha</span>
          <span className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1 flex items-center gap-1.5">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>{totals.bestStreak}</span>
          </span>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white border border-slate-200/90 text-center space-y-2">
          <Activity className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">
            Aún no hay intentos registrados en esta sesión
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Completa algunos ejercicios en el Simulador Infinito o en el Parcial Adaptativo para que aparezca tu mapa de dominio por familia y tus errores recurrentes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Dominio por familia química */}
          <div className="lg:col-span-7 p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900">
              Dominio por Familia Química (priorizado de menor a mayor)
            </h4>
            <div className="space-y-3">
              {familySummaries.map((item) => (
                <div key={item.familyType} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      {COMPOUND_FAMILY_LABELS[item.familyType] || item.familyType}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-slate-600">
                      {item.correctCount}/{item.attempts} ({item.accuracyPct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.accuracyPct >= 80
                          ? 'bg-emerald-500'
                          : item.accuracyPct >= 55
                          ? 'bg-[#0F52BA]'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(4, item.accuracyPct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sistemas + Error Tags */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-3">
              <h4 className="text-sm font-extrabold text-slate-900">Rendimiento por Sistema</h4>
              <div className="space-y-2.5">
                {bySystem.map((s) => (
                  <div
                    key={s.sys}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-800">{s.label}</span>
                    <span className="font-mono font-bold tabular-nums text-[#0F52BA]">
                      {s.attempts > 0 ? `${s.accuracyPct}% (${s.attempts})` : 'Sin datos'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-3">
              <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Errores Frecuentes (error_tag)</span>
              </h4>
              {recurringErrors.length === 0 ? (
                <p className="text-xs text-slate-500">
                  ¡Sin errores recurrentes detectados hasta ahora!
                </p>
              ) : (
                <div className="space-y-2">
                  {recurringErrors.slice(0, 6).map((err) => (
                    <div
                      key={err.errorTag}
                      className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-amber-950">
                        {ERROR_TAG_LABELS[err.errorTag] || err.errorTag}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-amber-200 font-mono text-[11px] font-bold text-amber-800 shrink-0 tabular-nums">
                        {err.count}×
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

