/**
 * @file EquationSelectorCard.tsx
 * @description Mecánica 1 de Fichas Pro: Selector rápido de ecuación óptima según
 * los datos conocidos, la incógnita y la variable ausente (`Sin t`, `Sin Δx`, etc.).
 */

import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import type { EquationSelectorPayload } from '../../types.ts';
import { MathText } from '../MathText.tsx';

export interface EquationSelectorCardProps {
  prompt: string;
  payload: EquationSelectorPayload;
  explanation: string;
  onAnswered?: (isCorrect: boolean) => void;
}

/**
 * Tarjeta interactiva para entrenar la elección instantánea de fórmula en MRUA y Proyectiles.
 */
export const EquationSelectorCard: React.FC<EquationSelectorCardProps> = ({
  prompt,
  payload,
  explanation,
  onAnswered,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isCorrect = selectedId === payload.correctOptionId;

  const handleSelect = (optionId: string) => {
    if (selectedId !== null) return;
    setSelectedId(optionId);
    onAnswered?.(optionId === payload.correctOptionId);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        {prompt}
      </p>

      {/* Chips de datos conocidos, incógnita y etiqueta visual de variable ausente */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Datos:
          </span>
          {payload.knownChips.map((chip, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <MathText text={chip} />
            </span>
          ))}
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">
            Incógnita:
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-bold text-[#0F52BA] dark:text-blue-300">
            <MathText text={payload.targetUnknown} />
          </span>
        </div>

        <span className="px-3 py-1 rounded-full bg-slate-900 text-white dark:bg-[#0F52BA] text-[11px] font-bold">
          <MathText text={payload.missingLabel} />
        </span>
      </div>

      {/* 4 opciones de ecuaciones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {payload.options.map((opt) => {
          const isPicked = selectedId === opt.id;
          const isRightOption = opt.id === payload.correctOptionId;
          const showAsCorrect = selectedId !== null && isRightOption;
          const showAsWrong = isPicked && !isRightOption;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={selectedId !== null}
              onClick={() => handleSelect(opt.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                showAsCorrect
                  ? 'bg-emerald-50/80 border-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-700'
                  : showAsWrong
                  ? 'bg-rose-50/80 border-rose-400 dark:bg-rose-950/40 dark:border-rose-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200/85 dark:border-slate-700 hover:border-[#0F52BA]'
              }`}
            >
              <div className="text-slate-900 dark:text-slate-100 overflow-x-auto">
                <MathText text={`$$${opt.latex}$$`} display />
              </div>

              {selectedId !== null && opt.whyWrongIfSelected && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                  <MathText text={opt.whyWrongIfSelected} />
                </p>
              )}
            </button>
          );
        })}
      </div>

      {selectedId !== null && (
        <div
          className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1 ${
            isCorrect
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-amber-50/70 border-amber-200 text-amber-950 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-200'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{isCorrect ? '¡Ecuación óptima elegida!' : 'Había una ruta directa sin despejes:'}</span>
          </div>
          <p>
            <MathText text={explanation} />
          </p>
        </div>
      )}

      {selectedId === null && (
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Toca la ecuación que contiene exactamente tus 3 datos y la incógnita.</span>
        </div>
      )}
    </div>
  );
};
