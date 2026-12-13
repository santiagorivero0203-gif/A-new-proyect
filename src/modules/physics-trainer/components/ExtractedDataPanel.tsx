/**
 * @file ExtractedDataPanel.tsx
 * @description Tarjeta limpia de datos extraídos del enunciado (`givenData`), diferenciando
 * datos implícitos ("parte del reposo", "altura máxima") y notas de conversión de unidades.
 * Oculta completamente del DOM cuando el modo activo es `exam`.
 */

import React from 'react';
import { ArrowRightLeft, Sparkles } from 'lucide-react';
import type { GivenDatum } from '../types.ts';
import { MathText } from './MathText.tsx';

export interface ExtractedDataPanelProps {
  givenData: readonly GivenDatum[];
  requiresUnitConversion: boolean;
}

/**
 * Muestra los datos conocidos, implícitos y conversiones de un problema.
 */
export const ExtractedDataPanel: React.FC<ExtractedDataPanelProps> = ({
  givenData,
  requiresUnitConversion,
}) => {
  return (
    <section
      aria-label="Datos extraídos del problema"
      className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-soft-xs space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Datos Extraídos
          </span>
          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
            ({givenData.length})
          </span>
        </div>

        {requiresUnitConversion && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200/70 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60 text-[10px] font-semibold">
            <ArrowRightLeft className="w-3 h-3" />
            <span>Requiere conversión a SI</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {givenData.map((datum, idx) => (
          <div
            key={`${datum.symbol}-${idx}`}
            className="p-3 rounded-xl bg-slate-50/85 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#0F52BA] dark:text-blue-400">
                <MathText text={`$${datum.symbol}$`} />
              </span>
              {datum.isImplicit && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 text-[10px] font-medium">
                  <Sparkles className="w-2.5 h-2.5" />
                  Implícito
                </span>
              )}
            </div>

            <div className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {datum.value}
            </div>

            {datum.conversionNote && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono leading-snug">
                {datum.conversionNote}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
