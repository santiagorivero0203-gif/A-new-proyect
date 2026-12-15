/**
 * @file RichModuleLearnView.tsx
 * @description Vista editorial de aprendizaje profundo ("Aprender") compartida por todos los módulos
 * de Principios de Química I (M1, M2A, M3, M4, M5, M6, M7, M8), modelada con la misma riqueza
 * descriptiva e interactividad del Comparador de Nomenclatura: bloques progresivos, matrices
 * comparativas, trampas vinculadas a `lawsRegistry` e Inspector de Ejemplos Resueltos en Vivo.
 */

import React, { useMemo, useState } from 'react';
import { BookOpen, Layers, Play, ShieldAlert, Sparkles } from 'lucide-react';
import { getLawById } from '../../../data/chemistry/lawsRegistry';
import {
  MODULE_LESSONS_REGISTRY,
  type ModuleLessonChapter,
  type WorkedExampleSpec,
} from '../../../data/chemistry/moduleLessonsRegistry';
import type { ChemistryModuleId } from '../../../engines/chemistry/core/types';
import { RichChemText } from '../RichChemText';

export interface RichModuleLearnViewProps {
  moduleId: ChemistryModuleId;
  onPracticeCanvas: (canvasId?: string) => void;
  onOpenLawsTab?: () => void;
}

/**
 * Guía descriptiva interactiva en 2 columnas (Teoría + Inspector de Ejemplos Resueltos).
 */
export const RichModuleLearnView: React.FC<RichModuleLearnViewProps> = ({
  moduleId,
  onPracticeCanvas,
  onOpenLawsTab,
}) => {
  const chapters = useMemo<readonly ModuleLessonChapter[]>(
    () => MODULE_LESSONS_REGISTRY[moduleId] ?? [],
    [moduleId]
  );

  const [activeChapterId, setActiveChapterId] = useState<string>(chapters[0]?.id ?? '');
  const activeChapter =
    chapters.find((c) => c.id === activeChapterId) ?? chapters[0];

  const [selectedExampleId, setSelectedExampleId] = useState<string>(
    activeChapter?.workedExamples[0]?.id ?? ''
  );

  const activeExample: WorkedExampleSpec | undefined =
    activeChapter?.workedExamples.find((ex) => ex.id === selectedExampleId) ??
    activeChapter?.workedExamples[0];

  const linkedLaw = activeExample ? getLawById(activeExample.lawId) : undefined;

  if (!activeChapter) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Selector progresivo de Bloques del Módulo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {chapters.map((chap) => {
          const isCurrent = chap.id === activeChapter.id;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => {
                setActiveChapterId(chap.id);
                setSelectedExampleId(chap.workedExamples[0]?.id ?? '');
              }}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                isCurrent
                  ? 'bg-white border-[#0F52BA] ring-2 ring-[#0F52BA]/20 shadow-soft-md'
                  : 'bg-white/80 border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <span
                className={`inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                  isCurrent ? 'bg-[#0F52BA] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {chap.badge}
              </span>
              <h4 className="text-sm font-extrabold text-slate-900 mt-2">{chap.title}</h4>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {chap.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Layout editorial 7 / 5 (Teoría + Inspector Sticky) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: Teoría estructurada, fórmulas clave, tabla comparativa y trampas */}
        <div className="lg:col-span-7 space-y-5">
          <article className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{activeChapter.badge} · Fundamento Descriptivo</span>
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
                  {activeChapter.title}
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <RichChemText text={activeChapter.coreConcept} size="sm" />
            </p>

            {/* Fórmulas y reglas esenciales */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Fórmulas y Reglas Esenciales
              </span>
              <div className="grid grid-cols-1 gap-2">
                {activeChapter.keyFormulas.map((formulaLine, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-mono font-semibold text-slate-900"
                  >
                    <RichChemText text={formulaLine} size="xs" />
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* Tabla Comparativa Estructurada */}
          <article className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Cuadro Comparativo de Examen</span>
            </span>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    {activeChapter.comparisonTable.headers.map((h) => (
                      <th key={h} className="py-2 pr-3 font-bold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeChapter.comparisonTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-2.5 pr-3 ${
                            cIdx === 0 ? 'font-bold text-slate-900' : 'text-slate-600'
                          }`}
                        >
                          <RichChemText text={cell} size="xs" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* Trampas Frecuentes de Parcial */}
          {activeChapter.examTraps.length > 0 && (
            <article className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Trampas Frecuentes en Parcial</span>
                </span>
                {onOpenLawsTab && (
                  <button
                    type="button"
                    onClick={onOpenLawsTab}
                    className="text-[11px] font-bold text-[#0F52BA] hover:underline cursor-pointer"
                  >
                    Ver bóveda completa →
                  </button>
                )}
              </div>
              <ul className="space-y-1.5 text-xs text-amber-950">
                {activeChapter.examTraps.map((trap, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-amber-700">•</span>
                    <span>
                      <RichChemText text={trap} size="xs" />
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          )}
        </div>

        {/* Columna derecha sticky: Inspector de Ejemplos Resueltos en Vivo */}
        <aside className="lg:col-span-5 lg:sticky lg:top-4 p-5 sm:p-6 rounded-3xl bg-white border border-blue-200/80 shadow-soft-md space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Inspector Interactivo en Vivo</span>
              </span>
              <h4 className="text-base font-extrabold text-slate-900 mt-0.5">
                Ejemplos Resueltos Paso a Paso
              </h4>
            </div>
          </div>

          {/* Pills para alternar ejemplos del bloque */}
          <div className="flex flex-wrap gap-1.5">
            {activeChapter.workedExamples.map((ex) => {
              const selected = ex.id === activeExample?.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedExampleId(ex.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0F52BA]/50'
                  }`}
                >
                  {ex.title}
                </button>
              );
            })}
          </div>

          {activeExample && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                  Expresión / Caso Modelo
                </span>
                <p className="text-base sm:text-lg font-mono font-extrabold text-slate-900">
                  <RichChemText text={activeExample.formulaOrExpression} size="md" />
                </p>
              </div>

              <ol className="space-y-2">
                {activeExample.steps.map((st, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-2xl bg-white border border-slate-200/80 text-xs text-slate-700 flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-[#0F52BA] font-mono font-extrabold text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">
                      <RichChemText text={st} size="xs" />
                    </span>
                  </li>
                ))}
              </ol>

              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs text-slate-800 space-y-1">
                <p className="font-bold text-[#0F52BA]">Conclusión clave:</p>
                <p className="leading-relaxed">
                  <RichChemText text={activeExample.takeaway} size="xs" />
                </p>
                {linkedLaw && (
                  <p className="text-[11px] text-slate-500 pt-1">
                    Fundamento: <strong>{linkedLaw.title}</strong>
                  </p>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => onPracticeCanvas(activeChapter.practiceCanvasId)}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-soft cursor-pointer transition-all"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{activeChapter.practiceButtonLabel}</span>
          </button>
        </aside>
      </div>
    </div>
  );
};
