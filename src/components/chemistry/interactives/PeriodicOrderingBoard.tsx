/**
 * @file PeriodicOrderingBoard.tsx
 * @description Micro-lienzos interactivos de M4 (Tabla Periódica y Propiedades Atómicas):
 * 1) Tablero reordenable táctil (`Menor → Mayor`) para Radio Atómico, IE₁ (inversiones Be>B, N>O),
 *    IE₂ (saltos Na/K y serie Ca..Kr) y Electronegatividad;
 * 2) Matriz comparativa por parejas (`PairwiseMatrix`);
 * 3) Práctica rápida de Magnetismo (paramagnético vs diamagnético en iones 3d).
 */

import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Magnet, ShieldAlert } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  analyzeSpeciesMagnetism,
  validateMagnetismChoice,
} from '../../../engines/chemistry/m4-periodic/MagnetismEngine';
import {
  buildPairwiseComparisonMatrix,
  generatePeriodicOrderingChallenge,
  validatePeriodicOrdering,
  type PeriodicTrendProperty,
} from '../../../engines/chemistry/m4-periodic/PeriodicTrendsEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface PeriodicOrderingBoardProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

const PROPERTY_TABS: ReadonlyArray<{ id: PeriodicTrendProperty; label: string }> = [
  { id: 'ie1', label: '1ª Ionización (IE₁)' },
  { id: 'ie2', label: '2ª Ionización (IE₂)' },
  { id: 'atomic_radius', label: 'Radio Atómico' },
  { id: 'electronegativity', label: 'Electronegatividad' },
];

const MAGNETISM_POOL: ReadonlyArray<{ z: number; charge: number; label: string }> = [
  { z: 26, charge: 2, label: 'Fe²⁺ (Z = 26)' },
  { z: 30, charge: 2, label: 'Zn²⁺ (Z = 30)' },
  { z: 29, charge: 1, label: 'Cu⁺ (Z = 29)' },
  { z: 29, charge: 2, label: 'Cu²⁺ (Z = 29)' },
  { z: 25, charge: 2, label: 'Mn²⁺ (Z = 25)' },
  { z: 7, charge: 0, label: 'N neutro (Z = 7)' },
];

/**
 * Tablero interactivo M4 con ordenamiento táctil, matriz por parejas y magnetismo.
 */
export const PeriodicOrderingBoard: React.FC<PeriodicOrderingBoardProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [subMode, setSubMode] = useState<'ordering' | 'pairwise' | 'magnetism'>('ordering');

  // --- Estado Ordenamiento ---
  const [property, setProperty] = useState<PeriodicTrendProperty>('ie1');
  const [seed, setSeed] = useState<number>(0);
  const challenge = useMemo(
    () => generatePeriodicOrderingChallenge(seed, property),
    [seed, property]
  );
  const [order, setOrder] = useState<string[]>(challenge.symbols);
  const [orderFeedback, setOrderFeedback] = useState<ChemValidationResult | null>(null);

  const syncOrderForChallenge = (nextProp: PeriodicTrendProperty, nextSeed: number) => {
    const next = generatePeriodicOrderingChallenge(nextSeed, nextProp);
    setProperty(nextProp);
    setSeed(nextSeed);
    setOrder(next.symbols);
    setOrderFeedback(null);
  };

  const moveChip = (fromIdx: number, delta: -1 | 1) => {
    const toIdx = fromIdx + delta;
    if (toIdx < 0 || toIdx >= order.length) return;
    setOrderFeedback(null);
    setOrder((prev) => {
      const next = [...prev];
      [next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]];
      return next;
    });
  };

  const handleCheckOrder = () => {
    const res = validatePeriodicOrdering(challenge, order);
    setOrderFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm4_periodic',
      subtopic: 'periodic_rank_matrix',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  // --- Estado Pairwise ---
  const [pairAnswers, setPairAnswers] = useState<Record<number, string>>({});
  const pairwiseRows = useMemo(
    () =>
      buildPairwiseComparisonMatrix(
        [
          ['Be', 'B'],
          ['N', 'O'],
          ['Na', 'Mg'],
          ['F', 'Cl'],
        ],
        property === 'ie2' ? 'ie2' : property
      ),
    [property]
  );

  // --- Estado Magnetismo ---
  const [magIdx, setMagIdx] = useState<number>(0);
  const [magFeedback, setMagFeedback] = useState<ChemValidationResult | null>(null);
  const magCurrent = MAGNETISM_POOL[magIdx % MAGNETISM_POOL.length];
  const magPreview = useMemo(
    () => analyzeSpeciesMagnetism(magCurrent.z, magCurrent.charge),
    [magCurrent.z, magCurrent.charge]
  );

  const handleMagChoice = (choice: 'paramagnetic' | 'diamagnetic') => {
    const res = validateMagnetismChoice(magCurrent.z, magCurrent.charge, choice);
    setMagFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm4_periodic',
      subtopic: 'magnetism_drill',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      {/* Conmutador de mecánica M4 */}
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
        {(
          [
            { id: 'ordering', label: 'Ordenar Tendencias' },
            { id: 'pairwise', label: 'Matriz por Parejas' },
            { id: 'magnetism', label: 'Magnetismo (↑ vs ↑↓)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubMode(tab.id)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              subMode === tab.id
                ? 'bg-white text-[#0F52BA] shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subMode === 'ordering' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {PROPERTY_TABS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => syncOrderForChallenge(p.id, 0)}
                className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                  property === p.id
                    ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                {challenge.propertyLabel} · {challenge.directionLabel}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">{challenge.prompt}</h3>
              {challenge.cautionNote && (
                <div className="flex items-start gap-2 p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950">
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{challenge.cautionNote}</span>
                </div>
              )}
            </div>

            {/* Fichas táctiles reordenables */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {order.map((sym, idx) => (
                <div
                  key={sym}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block">
                      #{idx + 1} ({idx === 0 ? 'Menor' : idx === order.length - 1 ? 'Mayor' : 'Medio'})
                    </span>
                    <span className="text-lg font-extrabold text-slate-900">{sym}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveChip(idx, -1)}
                      aria-label={`Mover ${sym} hacia menor`}
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-30 hover:border-[#0F52BA] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === order.length - 1}
                      onClick={() => moveChip(idx, 1)}
                      aria-label={`Mover ${sym} hacia mayor`}
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-30 hover:border-[#0F52BA] cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCheckOrder}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Comprobar secuencia</span>
              </button>

              <button
                type="button"
                onClick={() => syncOrderForChallenge(property, seed + 1)}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Siguiente grupo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {orderFeedback && <CausalFeedbackPanel result={orderFeedback} />}
        </div>
      )}

      {subMode === 'pairwise' && (
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                Matriz Comparativa por Parejas
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                ¿Qué átomo gana en {PROPERTY_TABS.find((t) => t.id === property)?.label}?
              </h3>
            </div>
            <div className="flex flex-wrap gap-1">
              {PROPERTY_TABS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setProperty(p.id);
                    setPairAnswers({});
                  }}
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    property === p.id
                      ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {pairwiseRows.map((row, rIdx) => {
              const chosen = pairAnswers[rIdx];
              const isDone = Boolean(chosen);
              const isOk = chosen === row.winnerSymbol;
              return (
                <div
                  key={`${row.pair[0]}-${row.pair[1]}-${row.property}`}
                  className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold text-slate-700">
                      {row.propertyLabel}: <strong>{row.pair[0]}</strong> vs{' '}
                      <strong>{row.pair[1]}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      {row.pair.map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => {
                            setPairAnswers((prev) => ({ ...prev, [rIdx]: sym }));
                            void recordChemistryMasteryAttempt({
                              userId,
                              moduleId: 'm4_periodic',
                              subtopic: 'periodic_rank_matrix',
                              isCorrect: sym === row.winnerSymbol,
                              errorTag: sym === row.winnerSymbol ? null : 'pairwise_mismatch',
                            }).then(() => onMasteryRecorded?.());
                          }}
                          className={`min-w-[56px] min-h-[44px] px-4 rounded-xl text-sm font-extrabold border transition-all cursor-pointer ${
                            chosen === sym
                              ? sym === row.winnerSymbol
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-white border-slate-300 text-slate-800 hover:border-[#0F52BA]'
                          }`}
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  </div>
                  {isDone && (
                    <p
                      className={`text-xs leading-relaxed ${
                        isOk ? 'text-emerald-800' : 'text-rose-800'
                      }`}
                    >
                      <strong>{isOk ? 'Correcto.' : `Gana ${row.winnerSymbol}.`}</strong>{' '}
                      {row.reason} ({row.valuesText})
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subMode === 'magnetism' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
                  <Magnet className="w-3.5 h-3.5" />
                  <span>Propiedades Magnéticas · Electrones Desapareados</span>
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  La especie <span className="text-[#0F52BA]">{magCurrent.label}</span> es:
                </h3>
                <p className="text-xs text-slate-500">
                  Deduce primero su configuración electrónica real (recuerda quitar 4s antes de 3d en cationes).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleMagChoice('paramagnetic')}
                className="min-h-[56px] p-4 rounded-2xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-[#0F52BA] text-left transition-all cursor-pointer"
              >
                <p className="text-sm font-extrabold text-slate-900">Paramagnética</p>
                <p className="text-xs text-slate-500">
                  Posee al menos 1 electrón desapareado (↑); atraída por campos magnéticos.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleMagChoice('diamagnetic')}
                className="min-h-[56px] p-4 rounded-2xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-[#0F52BA] text-left transition-all cursor-pointer"
              >
                <p className="text-sm font-extrabold text-slate-900">Diamagnética</p>
                <p className="text-xs text-slate-500">
                  Todos sus electrones están apareados (↑↓); espines cancelados.
                </p>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-mono text-slate-500">
                Especie {magIdx + 1} de {MAGNETISM_POOL.length}
                {magFeedback ? ` · ${magPreview.condensedConfig}` : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMagIdx((i) => (i + 1) % MAGNETISM_POOL.length);
                  setMagFeedback(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Siguiente especie</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {magFeedback && <CausalFeedbackPanel result={magFeedback} />}
        </div>
      )}
    </div>
  );
};
