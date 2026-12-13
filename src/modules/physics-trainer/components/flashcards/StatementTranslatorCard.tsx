/**
 * @file StatementTranslatorCard.tsx
 * @description Mecánica 4 de Fichas Pro: Traductor de Enunciado a condición algebraica
 * y detección de la trampa de lectura más frecuente.
 */

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Languages, XCircle } from 'lucide-react';
import type { StatementTranslatorPayload } from '../../types.ts';
import { MathText } from '../MathText.tsx';

export interface StatementTranslatorCardProps {
  prompt: string;
  payload: StatementTranslatorPayload;
  explanation: string;
  onAnswered?: (isCorrect: boolean) => void;
}

/**
 * Tarjeta para entrenar la traducción de frases de examen en ecuaciones/condiciones.
 */
export const StatementTranslatorCard: React.FC<StatementTranslatorCardProps> = ({
  prompt,
  payload,
  explanation,
  onAnswered,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isCorrect = selectedId === payload.correctOptionId;

  const handlePick = (id: string) => {
    if (selectedId !== null) return;
    setSelectedId(id);
    onAnswered?.(id === payload.correctOptionId);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {prompt}
        </p>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
          {payload.contextTag}
        </span>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
        <Languages className="w-5 h-5 text-[#0F52BA] dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
          <MathText text={payload.examPhrase} />
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {payload.options.map((opt) => {
          const isPicked = selectedId === opt.id;
          const isRight = opt.id === payload.correctOptionId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={selectedId !== null}
              onClick={() => handlePick(opt.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer overflow-x-auto ${
                selectedId !== null && isRight
                  ? 'bg-emerald-50 border-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-700'
                  : isPicked && !isRight
                  ? 'bg-rose-50 border-rose-400 dark:bg-rose-950/40 dark:border-rose-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-[#0F52BA]'
              }`}
            >
              <MathText text={`$$${opt.latexCondition}$$`} display />
            </button>
          );
        })}
      </div>

      {selectedId !== null && (
        <div
          className={`p-4 rounded-2xl border text-xs space-y-2 leading-relaxed ${
            isCorrect
              ? 'bg-emerald-50/75 border-emerald-200 text-emerald-950 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-amber-50/75 border-amber-200 text-amber-950 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-200'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{isCorrect ? 'Traducción exacta' : 'Revisa la condición física real'}</span>
          </div>

          <p>
            <MathText text={explanation} />
          </p>

          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Error más frecuente al leer esta frase:</strong>{' '}
              <MathText text={payload.commonTrap} />
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
