/**
 * @file ModeToggleBar.tsx
 * @description Barra segmentada superior para cambiar en caliente el modo de asistencia
 * pedagógica (`Guiado`, `Solo Datos`, `Examen Limpio`) con indicador de calificación para Dominio.
 */

import React, { useState } from 'react';
import { Clock, Eye, EyeOff, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import type { StudyAssistMode } from '../types.ts';

export interface ModeToggleBarProps {
  mode: StudyAssistMode;
  onChangeMode: (mode: StudyAssistMode) => void;
  /** True si el usuario aún califica para sumar a `clean_exam_solves` en este problema. */
  isCleanAttemptEligible: boolean;
  elapsedSeconds?: number;
  archetypeMasteredCount?: number;
  archetypeCode?: string;
}

const MODE_ITEMS: Array<{
  id: StudyAssistMode;
  label: string;
  hint: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'guided',
    label: 'Guiado',
    hint: 'Datos + Fórmulas + Pistas',
    icon: <Eye className="w-3.5 h-3.5" />,
  },
  {
    id: 'data-only',
    label: 'Solo Datos',
    hint: 'Sin fórmulas ni pistas',
    icon: <FileSpreadsheet className="w-3.5 h-3.5" />,
  },
  {
    id: 'exam',
    label: 'Examen Limpio',
    hint: 'Cuenta para Dominado (3/3)',
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
  },
];

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Control segmentado minimalista para alternar el nivel de asistencia en caliente.
 */
export const ModeToggleBar: React.FC<ModeToggleBarProps> = ({
  mode,
  onChangeMode,
  isCleanAttemptEligible,
  elapsedSeconds = 0,
  archetypeMasteredCount = 0,
  archetypeCode,
}) => {
  const [showStopwatch, setShowStopwatch] = useState<boolean>(true);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-soft-xs">
      <div
        role="tablist"
        aria-label="Modo de asistencia"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700"
      >
        {MODE_ITEMS.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeMode(item.id)}
              title={item.hint}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? item.id === 'exam'
                    ? 'bg-slate-900 text-white shadow-soft-xs dark:bg-[#0F52BA]'
                    : 'bg-white text-[#0F52BA] shadow-soft-xs dark:bg-slate-950 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        {archetypeCode && (
          <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono font-semibold tabular-nums">
            {archetypeCode} · {Math.min(3, archetypeMasteredCount)}/3 Examen
          </span>
        )}

        {mode === 'exam' && (
          <>
            <span
              className={`px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 ${
                isCleanAttemptEligible
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
                  : 'bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
              }`}
              title={
                isCleanAttemptEligible
                  ? 'Intento limpio válido para dominar este arquetipo'
                  : 'Consultaste ayudas antes de pasar a Examen en este ejercicio'
              }
            >
              <ShieldCheck className="w-3 h-3" />
              <span>{isCleanAttemptEligible ? 'Válido p/ Dominio' : 'Ayuda consultada'}</span>
            </span>

            <button
              type="button"
              onClick={() => setShowStopwatch((prev) => !prev)}
              title={showStopwatch ? 'Ocultar cronómetro discreto' : 'Mostrar cronómetro'}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono font-bold tabular-nums inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {showStopwatch ? <Clock className="w-3 h-3 text-slate-500" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
              <span>{showStopwatch ? formatClock(elapsedSeconds) : 'Oculto'}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
