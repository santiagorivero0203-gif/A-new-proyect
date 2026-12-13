/**
 * @file PitfallRadarCard.tsx
 * @description Mecánica 2 de Fichas Pro: Radar de Trampas Tipler Mosca (Verdadero/Falso)
 * con contraejemplo físico inmediato al revelar la respuesta.
 */

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { PitfallRadarPayload } from '../../types.ts';
import { MathText } from '../MathText.tsx';

export interface PitfallRadarCardProps {
  prompt: string;
  payload: PitfallRadarPayload;
  explanation: string;
  onAnswered?: (isCorrect: boolean) => void;
}

/**
 * Tarjeta conceptual Verdadero / Falso entrenada contra trampas clásicas de examen.
 */
export const PitfallRadarCard: React.FC<PitfallRadarCardProps> = ({
  prompt,
  payload,
  explanation,
  onAnswered,
}) => {
  const [choice, setChoice] = useState<boolean | null>(null);
  const isCorrect = choice === payload.isTrue;

  const handleVote = (val: boolean) => {
    if (choice !== null) return;
    setChoice(val);
    onAnswered?.(val === payload.isTrue);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {prompt}
        </p>
        {payload.sourceNote && (
          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 dark:bg-amber-950/40 dark:text-amber-300 text-[10px] font-semibold">
            {payload.sourceNote}
          </span>
        )}
      </div>

      <blockquote className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
        <MathText text={payload.statement} />
      </blockquote>

      <div className="grid grid-cols-2 gap-3">
        {[
          { value: true, label: 'Verdadero' },
          { value: false, label: 'Falso (Trampa)' },
        ].map((btn) => {
          const picked = choice === btn.value;
          const rightBtn = btn.value === payload.isTrue;
          return (
            <button
              key={String(btn.value)}
              type="button"
              disabled={choice !== null}
              onClick={() => handleVote(btn.value)}
              className={`py-3 px-4 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                choice !== null && rightBtn
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-200'
                  : picked && !rightBtn
                  ? 'bg-rose-50 border-rose-400 text-rose-800 dark:bg-rose-950/50 dark:border-rose-700 dark:text-rose-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#0F52BA]'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {choice !== null && (
        <div
          className={`p-4 rounded-2xl border text-xs space-y-2 leading-relaxed ${
            isCorrect
              ? 'bg-emerald-50/75 border-emerald-200 text-emerald-950 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50/75 border-rose-200 text-rose-950 dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>
              Veredicto: {payload.isTrue ? 'VERDADERO' : 'FALSO'} —{' '}
              {isCorrect ? '¡Trampa detectada!' : 'Cuidado con la intuición falsa'}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Contraejemplo / Razón física:</strong>{' '}
              <MathText text={payload.counterExample} />
            </span>
          </div>

          <p>
            <MathText text={explanation} />
          </p>
        </div>
      )}
    </div>
  );
};
