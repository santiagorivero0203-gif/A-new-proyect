/**
 * @file CausalFeedbackPanel.tsx
 * @description Panel editorial reutilizable de retroalimentación causal ("Qué se hace, por qué
 * ocurre químicamente y qué ley aplica") con tarjetas desplegables vinculadas a `lawsRegistry.ts`.
 */

import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, ShieldAlert, XCircle } from 'lucide-react';
import { getLawById } from '../../../data/chemistry/lawsRegistry';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import { RichChemText } from '../RichChemText';

export interface CausalFeedbackPanelProps {
  result: ChemValidationResult;
}

/**
 * Muestra el diagnóstico determinista de cualquier ejercicio junto con sus pasos causales y leyes vivas.
 */
export const CausalFeedbackPanel: React.FC<CausalFeedbackPanelProps> = ({ result }) => {
  const [expandedLawId, setExpandedLawId] = useState<string | null>(
    result.appliedLawIds[0] ?? null
  );

  const uniqueLaws = result.appliedLawIds
    .map((id) => getLawById(id))
    .filter((law): law is NonNullable<typeof law> => Boolean(law));

  return (
    <section
      aria-label="Explicación causal y leyes aplicadas"
      className={`p-4 sm:p-5 rounded-3xl border space-y-4 ${
        result.isCorrect
          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          : 'bg-rose-50/60 border-rose-200 text-rose-950'
      }`}
    >
      {/* Encabezado de veredicto */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          {result.isCorrect ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <h4 className="text-sm font-extrabold">{result.verdictTitle}</h4>
            <p className="text-xs leading-relaxed opacity-90">
              <RichChemText text={result.summary} size="xs" />
            </p>
          </div>
        </div>

        {result.errorTag && (
          <span className="px-2.5 py-1 rounded-full bg-white/90 border border-rose-200 text-[10px] font-mono font-bold text-rose-800">
            {result.errorTag}
          </span>
        )}
      </div>

      {/* Secuencia causal paso a paso */}
      {result.steps.length > 0 && (
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block">
            Razonamiento Paso a Paso ("El Por Qué")
          </span>
          <ol className="space-y-2">
            {result.steps.map((step) => {
              const stepLaw = getLawById(step.lawId);
              return (
                <li
                  key={step.stepNumber}
                  className="p-3 rounded-2xl bg-white/90 border border-slate-200/80 text-xs text-slate-800 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {step.stepNumber}. {step.action}
                    </span>
                    {stepLaw && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedLawId((prev) => (prev === stepLaw.id ? null : stepLaw.id))
                        }
                        className="px-2 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200/80 text-[10px] font-bold hover:bg-blue-100 cursor-pointer"
                      >
                        {stepLaw.title}
                      </button>
                    )}
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    <strong className="text-slate-800">Por qué:</strong>{' '}
                    <RichChemText text={step.because} size="xs" />
                  </p>
                  {step.expression && (
                    <div className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200/70 font-mono text-[11px] text-slate-900 overflow-x-auto">
                      {step.expression}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Chips interactivos de Leyes y Principios */}
      {uniqueLaws.length > 0 && (
        <div className="space-y-2 pt-1 border-t border-slate-200/60">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#0F52BA]" />
            <span>Leyes y Trampas de Examen Vinculadas</span>
          </span>

          <div className="flex flex-wrap gap-1.5">
            {uniqueLaws.map((law) => {
              const active = expandedLawId === law.id;
              return (
                <button
                  key={law.id}
                  type="button"
                  onClick={() => setExpandedLawId(active ? null : law.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F52BA]'
                  }`}
                >
                  <span>{law.title}</span>
                  {active ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              );
            })}
          </div>

          {expandedLawId &&
            (() => {
              const law = getLawById(expandedLawId);
              if (!law) return null;
              return (
                <div className="p-3.5 rounded-2xl bg-white border border-blue-200/80 text-xs text-slate-800 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-slate-900">{law.title}</strong>
                    {law.authorAndYear && (
                      <span className="text-[10px] font-mono text-slate-500">
                        {law.authorAndYear}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700 leading-relaxed">{law.statement}</p>
                  <p className="text-slate-600 leading-relaxed">
                    <strong className="text-[#0F52BA]">Razón causal:</strong> {law.whyItHappens}
                  </p>
                  <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-950 flex items-start gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>Trampa de examen:</strong> {law.examTrap}
                    </span>
                  </div>
                </div>
              );
            })()}
        </div>
      )}
    </section>
  );
};
