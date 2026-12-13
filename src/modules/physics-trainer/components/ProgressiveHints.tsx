/**
 * @file ProgressiveHints.tsx
 * @description Acordeón secuencial desbloqueable en 3 niveles para acompañar el
 * razonamiento estilo Tipler & Mosca sin revelar la respuesta completa de golpe.
 * Nivel 1: Planteamiento -> Nivel 2: Estrategia -> Nivel 3: Solución paso a paso + Comprobación.
 */

import React from 'react';
import { CheckCircle2, Compass, Lightbulb, Lock } from 'lucide-react';
import type { ProblemHints } from '../types.ts';
import { MathText } from './MathText.tsx';

export interface ProgressiveHintsProps {
  hints: ProblemHints;
  /** Cantidad de niveles revelados en el problema actual (`0`..`3`). */
  revealedLevel: number;
  onRevealLevel: (nextLevel: 1 | 2 | 3) => void;
}

/**
 * Sistema escalonado de pistas progresivas.
 */
export const ProgressiveHints: React.FC<ProgressiveHintsProps> = ({
  hints,
  revealedLevel,
  onRevealLevel,
}) => {
  return (
    <section
      aria-label="Pistas escalonadas"
      className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-soft-xs space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-[#0F52BA] dark:text-blue-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Pistas Progresivas ({revealedLevel}/3)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={revealedLevel >= 1}
            onClick={() => onRevealLevel(1)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              revealedLevel >= 1
                ? 'bg-blue-50 text-[#0F52BA] border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
            }`}
          >
            1. Planteamiento
          </button>

          <button
            type="button"
            disabled={revealedLevel < 1 || revealedLevel >= 2}
            onClick={() => onRevealLevel(2)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${
              revealedLevel >= 2
                ? 'bg-blue-50 text-[#0F52BA] border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
                : revealedLevel === 1
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer dark:bg-slate-800 dark:text-slate-100'
                : 'bg-slate-50 text-slate-400 border border-slate-200/70 cursor-not-allowed dark:bg-slate-900 dark:border-slate-800'
            }`}
          >
            {revealedLevel < 1 && <Lock className="w-3 h-3" />}
            <span>2. Estrategia</span>
          </button>

          <button
            type="button"
            disabled={revealedLevel < 2 || revealedLevel >= 3}
            onClick={() => onRevealLevel(3)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${
              revealedLevel >= 3
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                : revealedLevel === 2
                ? 'bg-slate-900 hover:bg-black text-white cursor-pointer'
                : 'bg-slate-50 text-slate-400 border border-slate-200/70 cursor-not-allowed dark:bg-slate-900 dark:border-slate-800'
            }`}
          >
            {revealedLevel < 2 && <Lock className="w-3 h-3" />}
            <span>3. Solución + Comprobación</span>
          </button>
        </div>
      </div>

      {revealedLevel >= 1 && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 space-y-1">
          <div className="text-[11px] font-bold text-[#0F52BA] dark:text-blue-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Nivel 1 — Planteamiento y referencia</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <MathText text={hints.planteamiento} />
          </p>
        </div>
      )}

      {revealedLevel >= 2 && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 space-y-1">
          <div className="text-[11px] font-bold text-[#0F52BA] dark:text-blue-400">
            Nivel 2 — Estrategia algebraica
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <MathText text={hints.estrategia} />
          </p>
        </div>
      )}

      {revealedLevel >= 3 && (
        <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2.5">
          <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Nivel 3 — Resolución paso a paso (estilo Tipler & Mosca)</span>
          </div>
          <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
            {hints.solucionPasoAPaso.map((step, idx) => (
              <li key={idx}>
                <MathText text={step} />
              </li>
            ))}
          </ol>
          <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800/50 text-xs text-emerald-900 dark:text-emerald-200">
            <strong>Comprobación física:</strong> <MathText text={hints.comprobacion} />
          </div>
        </div>
      )}
    </section>
  );
};
