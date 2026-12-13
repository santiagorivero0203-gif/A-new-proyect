/**
 * ==============================================================================
 * REPORTE FINAL DE QUIZ Y REVISIÓN CON EXPLICACIONES PASO A PASO
 * ==============================================================================
 * Muestra al culminar un quiz configurable:
 * - Calificación porcentual y equivalente en escala universitaria UCV (0–20 pts).
 * - Desglose de dominio por cada subtema evaluado.
 * - Filtros (Todas / Incorrectas / Correctas) con explicación completa y LaTeX
 *   para cada pregunta respondida, además de su gráfica cartesiana cuando aplica.
 * - Acciones para reintentar exclusivamente las falladas o lanzar otro lote.
 * ==============================================================================
 */

import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import type { MasteryExerciseVariant } from '../../../types/masteryEngine.types';
import { renderLatex } from '../../../utils/latexRenderer';
import { CartesianGraphCanvas } from './CartesianGraphCanvas';

export interface QuizAnswerRecord {
  variant: MasteryExerciseVariant;
  selectedOptionId?: string | null;
  directAnswer?: string;
  isCorrect: boolean;
}

interface QuizSummaryReviewProps {
  records: readonly QuizAnswerRecord[];
  elapsedSeconds: number;
  domainLabel: string;
  onRetryIncorrect: (incorrectVariants: MasteryExerciseVariant[]) => void;
  onNewQuiz: () => void;
  onBackToPractice: () => void;
}

/**
 * Pantalla final de resultados y explicaciones detalladas de un quiz completado.
 */
export const QuizSummaryReview: React.FC<QuizSummaryReviewProps> = ({
  records,
  elapsedSeconds,
  domainLabel,
  onRetryIncorrect,
  onNewQuiz,
  onBackToPractice,
}) => {
  const [filterMode, setFilterMode] = useState<'ALL' | 'INCORRECT' | 'CORRECT'>('ALL');

  const stats = useMemo(() => {
    const total = records.length;
    const correctCount = records.filter((r) => r.isCorrect).length;
    const incorrectList = records.filter((r) => !r.isCorrect).map((r) => r.variant);
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const ucvScore = total > 0 ? ((correctCount / total) * 20).toFixed(1) : '0.0';

    const bySubtopicMap = new Map<string, { total: number; correct: number }>();
    for (const r of records) {
      const prev = bySubtopicMap.get(r.variant.subtopic) ?? { total: 0, correct: 0 };
      bySubtopicMap.set(r.variant.subtopic, {
        total: prev.total + 1,
        correct: prev.correct + (r.isCorrect ? 1 : 0),
      });
    }

    const bySubtopic = Array.from(bySubtopicMap.entries()).map(([subtopic, counts]) => ({
      subtopic,
      total: counts.total,
      correct: counts.correct,
      pct: Math.round((counts.correct / counts.total) * 100),
    }));

    return { total, correctCount, incorrectList, pct, ucvScore, bySubtopic };
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (filterMode === 'INCORRECT') return records.filter((r) => !r.isCorrect);
    if (filterMode === 'CORRECT') return records.filter((r) => r.isCorrect);
    return records;
  }, [records, filterMode]);

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const formattedTime = `${mins}m ${String(secs).padStart(2, '0')}s`;

  return (
    <div className="space-y-6">
      {/* Cabecera de Calificación */}
      <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
              <Award className="w-3.5 h-3.5" />
              Informe Final del Quiz · {domainLabel}
            </span>
            <h3 className="text-2xl font-bold text-slate-900 font-display tracking-tight">
              Obtuviste {stats.correctCount} de {stats.total} respuestas correctas ({stats.pct}%)
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-[10px] font-bold uppercase text-slate-500">Nota Escala UCV</p>
              <p
                className={`text-xl font-extrabold font-mono ${
                  Number(stats.ucvScore) >= 10 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {stats.ucvScore} / 20
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-[10px] font-bold uppercase text-slate-500 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                Tiempo
              </p>
              <p className="text-xl font-extrabold font-mono text-slate-900">{formattedTime}</p>
            </div>
          </div>
        </div>

        {/* Desglose por Subtema */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-slate-700">Rendimiento por subtema</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {stats.bySubtopic.map((item) => (
              <div
                key={item.subtopic}
                className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/70 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800 truncate">{item.subtopic}</span>
                  <span className="font-mono font-bold text-slate-700 shrink-0">
                    {item.correct}/{item.total}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.pct >= 70 ? 'bg-emerald-500' : item.pct >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Acciones Post-Quiz */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap gap-2">
            {stats.incorrectList.length > 0 && (
              <button
                onClick={() => onRetryIncorrect(stats.incorrectList)}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-soft-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reintentar solo falladas ({stats.incorrectList.length})</span>
              </button>
            )}

            <button
              onClick={onNewQuiz}
              className="px-4 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Nuevo Quiz con otras variantes</span>
            </button>

            <button
              onClick={onBackToPractice}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              Volver a configurar
            </button>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80">
            {(
              [
                { id: 'ALL', label: `Todas (${stats.total})` },
                { id: 'INCORRECT', label: `Falladas (${stats.incorrectList.length})` },
                { id: 'CORRECT', label: `Correctas (${stats.correctCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterMode(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  filterMode === tab.id ? 'bg-white text-slate-900 shadow-soft-xs' : 'text-slate-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista Completa de Preguntas con Explicación Paso a Paso */}
      <div className="space-y-4">
        {filteredRecords.map((rec, idx) => {
          const correctOpt = rec.variant.options.find(
            (o) => o.id === rec.variant.correctOptionId
          );
          const selectedOpt = rec.selectedOptionId
            ? rec.variant.options.find((o) => o.id === rec.selectedOptionId)
            : null;

          return (
            <div
              key={`${rec.variant.id}-${idx}`}
              className={`app-card p-5 bg-white border rounded-3xl space-y-4 ${
                rec.isCorrect ? 'border-emerald-200/80' : 'border-rose-200/90'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  {rec.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-slate-800">
                    Pregunta #{idx + 1} · {rec.variant.subtopic}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">#{rec.variant.id}</span>
              </div>

              <div
                className={`grid gap-4 items-start ${
                  rec.variant.cartesianScene ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
                }`}
              >
                {rec.variant.cartesianScene && (
                  <div className="lg:col-span-5">
                    <CartesianGraphCanvas scene={rec.variant.cartesianScene} disabled />
                  </div>
                )}

                <div className={rec.variant.cartesianScene ? 'lg:col-span-7 space-y-3' : 'space-y-3'}>
                  <div
                    className="text-sm font-medium text-slate-800"
                    dangerouslySetInnerHTML={{ __html: renderLatex(rec.variant.promptText) }}
                  />

                  {rec.variant.featuredLatex && (
                    <div
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center text-base text-slate-900 overflow-x-auto"
                      dangerouslySetInnerHTML={{
                        __html: renderLatex(rec.variant.featuredLatex, true),
                      }}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div
                      className={`p-3 rounded-xl border ${
                        rec.isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50/70 border-rose-200 text-rose-900'
                      }`}
                    >
                      <p className="text-[10px] font-bold uppercase opacity-75">Tu respuesta</p>
                      <div className="font-bold mt-1">
                        {rec.directAnswer ? (
                          <span>{rec.directAnswer}</span>
                        ) : selectedOpt?.latex ? (
                          <span
                            dangerouslySetInnerHTML={{
                              __html: renderLatex(selectedOpt.latex, false),
                            }}
                          />
                        ) : (
                          <span>{selectedOpt?.text || 'Sin responder'}</span>
                        )}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border bg-emerald-50/70 border-emerald-200 text-emerald-900">
                      <p className="text-[10px] font-bold uppercase opacity-75">Respuesta correcta</p>
                      <div className="font-bold mt-1">
                        {correctOpt?.latex ? (
                          <span
                            dangerouslySetInnerHTML={{
                              __html: renderLatex(correctOpt.latex, false),
                            }}
                          />
                        ) : (
                          <span>{correctOpt?.text}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Explicación detallada */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F52BA]">
                      Explicación Paso a Paso
                    </p>
                    <div
                      className="text-xs text-slate-700 leading-relaxed space-y-1"
                      dangerouslySetInnerHTML={{
                        __html: renderLatex(rec.variant.explanationText, false),
                      }}
                    />
                    {rec.variant.stepByStepLatex.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                        {rec.variant.stepByStepLatex.map((st, sIdx) => (
                          <div
                            key={sIdx}
                            className="text-xs text-slate-800 overflow-x-auto"
                            dangerouslySetInnerHTML={{ __html: renderLatex(st, false) }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

