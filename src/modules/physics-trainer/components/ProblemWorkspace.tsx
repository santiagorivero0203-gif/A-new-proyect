/**
 * @file ProblemWorkspace.tsx
 * @description Espacio de trabajo desacoplado de `physics-trainer`.
 * Renderiza el enunciado, inputs dinámicos (`scalar`, `angle-deg`, `vector-2d`),
 * verificación con diagnóstico de errores y asiste estrictamente según el modo activo:
 * - `guided`: Datos Extraídos + Visor de Fórmulas + Pistas Progresivas.
 * - `data-only`: Datos Extraídos únicamente.
 * - `exam`: Cero fórmulas, cero datos extraídos y cero pistas en el DOM.
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { DIFFICULTY_META, DOMAIN_LABELS } from '../constants.ts';
import { validateProblemSubmission } from '../engine/answerValidator.ts';
import type {
  ArchetypeMasteryRecord,
  FormulaDisplayScope,
  GeneratedProblem,
  ProblemValidationResult,
  StudyAssistMode,
  UserUnknownInputValue,
} from '../types.ts';
import { ExtractedDataPanel } from './ExtractedDataPanel.tsx';
import { FormulaSideDrawer } from './FormulaSideDrawer.tsx';
import { MathText } from './MathText.tsx';
import { ModeToggleBar } from './ModeToggleBar.tsx';
import { ProgressiveHints } from './ProgressiveHints.tsx';

export interface ProblemWorkspaceProps {
  problem: GeneratedProblem;
  assistMode: StudyAssistMode;
  displayScope: FormulaDisplayScope;
  isCleanAttemptEligible: boolean;
  hintsRevealed: number;
  archetypeMastery?: ArchetypeMasteryRecord;
  onChangeMode: (mode: StudyAssistMode) => void;
  onChangeDisplayScope: (scope: FormulaDisplayScope) => void;
  onRevealHint: (level: 1 | 2 | 3) => void;
  onUsedVectorBridge: () => void;
  onSubmitAttempt: (isCorrect: boolean, elapsedSeconds: number) => void;
  onNextProblem: () => void;
  onLoadProblemById: (problemId: string) => boolean;
}

/**
 * Espacio principal de resolución de un problema de Física.
 */
export const ProblemWorkspace: React.FC<ProblemWorkspaceProps> = ({
  problem,
  assistMode,
  displayScope,
  isCleanAttemptEligible,
  hintsRevealed,
  archetypeMastery,
  onChangeMode,
  onChangeDisplayScope,
  onRevealHint,
  onUsedVectorBridge,
  onSubmitAttempt,
  onNextProblem,
  onLoadProblemById,
}) => {
  const [inputsByUnknownId, setInputsByUnknownId] = useState<
    Record<string, UserUnknownInputValue>
  >({});
  const [validation, setValidation] = useState<ProblemValidationResult | null>(null);
  const [submittedThisProblem, setSubmittedThisProblem] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<boolean>(false);
  const [lookupInput, setLookupInput] = useState<string>('');
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Cronómetro discreto activo por problema (solo incrementa, no llama Date.now en render)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [problem.id]);

  const handleScalarChange = (
    unknownId: string,
    kind: 'scalar' | 'angle-deg',
    raw: string
  ) => {
    setInputsByUnknownId((prev) => ({
      ...prev,
      [unknownId]: { kind, raw },
    }));
  };

  const handleVectorChange = (
    unknownId: string,
    axis: 'x' | 'y',
    rawVal: string
  ) => {
    setInputsByUnknownId((prev) => {
      const existing = prev[unknownId];
      const currentX = existing && existing.kind === 'vector-2d' ? existing.rawX : '';
      const currentY = existing && existing.kind === 'vector-2d' ? existing.rawY : '';
      return {
        ...prev,
        [unknownId]: {
          kind: 'vector-2d',
          rawX: axis === 'x' ? rawVal : currentX,
          rawY: axis === 'y' ? rawVal : currentY,
        },
      };
    });
  };

  const handleVerify = (ev: React.FormEvent) => {
    ev.preventDefault();
    const res = validateProblemSubmission(problem, inputsByUnknownId);
    setValidation(res);
    if (!submittedThisProblem) {
      setSubmittedThisProblem(true);
      onSubmitAttempt(res.allCorrect, elapsedSeconds);
    }
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(problem.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  };

  const handleLookupSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const ok = onLoadProblemById(lookupInput);
    if (!ok) {
      setLookupError('ID inválido. Usa el formato ej. K2D5-v1-s482910');
    } else {
      setLookupError(null);
      setLookupInput('');
    }
  };

  const diffMeta = DIFFICULTY_META[problem.difficulty];

  return (
    <div className="flex flex-col lg:flex-row items-start gap-6">
      {/* Columna principal del problema */}
      <div className="flex-1 w-full min-w-0 space-y-4">
        <ModeToggleBar
          mode={assistMode}
          onChangeMode={onChangeMode}
          isCleanAttemptEligible={isCleanAttemptEligible}
          elapsedSeconds={elapsedSeconds}
          archetypeMasteredCount={archetypeMastery?.cleanExamSolves ?? 0}
          archetypeCode={problem.archetypeId}
        />

        {/* Tarjeta del Enunciado e Incógnitas */}
        <article className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 shadow-soft space-y-5">
          {/* Metadatos limpios */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold">
                {DOMAIN_LABELS[problem.domain]}
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-[#0F52BA] dark:text-blue-300 text-[11px] font-mono font-bold"
                title={`Dificultad: ${diffMeta.label}`}
              >
                {diffMeta.dots} {diffMeta.label}
              </span>
              {problem.usesVectors && problem.section === 'kinematics' && assistMode === 'guided' && (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white dark:bg-slate-800 text-[10px] font-semibold">
                  Usa Vectores
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyId}
                title="Copiar ID compartible del problema"
                className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-[11px] font-mono text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedId ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>{problem.id}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
              {problem.title}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed">
              <MathText text={problem.statement} />
            </p>
          </div>

          {/* Formulario dinámico de respuestas */}
          <form onSubmit={handleVerify} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {problem.unknowns.map((unk) => {
                const currentVal = inputsByUnknownId[unk.id];
                const unkResult = validation?.resultsByUnknownId[unk.id];

                return (
                  <div
                    key={unk.id}
                    className={`p-3.5 rounded-2xl border transition-colors space-y-2 ${
                      unkResult
                        ? unkResult.isCorrect
                          ? 'bg-emerald-50/50 border-emerald-300 dark:bg-emerald-950/20 dark:border-emerald-800'
                          : 'bg-rose-50/50 border-rose-300 dark:bg-rose-950/20 dark:border-rose-800'
                        : 'bg-slate-50/75 border-slate-200/80 dark:bg-slate-800/50 dark:border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {unk.label} (
                        <span className="text-[#0F52BA] dark:text-blue-400">
                          <MathText text={`$${unk.symbol}$`} />
                        </span>
                        )
                      </label>
                      {unk.unit && (
                        <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
                          {unk.unit}
                        </span>
                      )}
                    </div>

                    {unk.inputType === 'vector-2d' ? (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="comp. x"
                            aria-label={`${unk.label} componente i`}
                            value={
                              currentVal && currentVal.kind === 'vector-2d'
                                ? currentVal.rawX
                                : ''
                            }
                            onChange={(e) =>
                              handleVectorChange(unk.id, 'x', e.target.value)
                            }
                            className="w-full pr-8 pl-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F52BA]"
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                            î
                          </span>
                        </div>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="comp. y"
                            aria-label={`${unk.label} componente j`}
                            value={
                              currentVal && currentVal.kind === 'vector-2d'
                                ? currentVal.rawY
                                : ''
                            }
                            onChange={(e) =>
                              handleVectorChange(unk.id, 'y', e.target.value)
                            }
                            className="w-full pr-8 pl-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F52BA]"
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                            ĵ
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder={
                            unk.inputType === 'angle-deg'
                              ? 'ej. 142.5 (grados)'
                              : 'ej. 14,7 o 14.7'
                          }
                          aria-label={unk.label}
                          value={
                            currentVal &&
                            (currentVal.kind === 'scalar' ||
                              currentVal.kind === 'angle-deg')
                              ? currentVal.raw
                              : ''
                          }
                          onChange={(e) =>
                            handleScalarChange(
                              unk.id,
                              unk.inputType === 'angle-deg' ? 'angle-deg' : 'scalar',
                              e.target.value
                            )
                          }
                          className="w-full pr-14 pl-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F52BA]"
                        />
                        {unk.unit && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-mono font-semibold text-slate-400 pointer-events-none">
                            {unk.unit}
                          </span>
                        )}
                      </div>
                    )}

                    {unkResult && (
                      <div
                        className={`text-[11px] flex items-start gap-1.5 leading-snug ${
                          unkResult.isCorrect
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-rose-800 dark:text-rose-300'
                        }`}
                      >
                        {unkResult.isCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        )}
                        <span>
                          <MathText text={unkResult.feedback} />
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0c4396] active:scale-[0.98] text-white text-xs font-bold shadow-soft transition-all cursor-pointer"
                >
                  Comprobar respuesta
                </button>

                <button
                  type="button"
                  onClick={onNextProblem}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <span>Siguiente problema</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {validation?.allCorrect && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>¡Excelente! Todas las incógnitas dentro de tolerancia</span>
                </span>
              )}
            </div>
          </form>

          {/* Cargador rápido por ID compartible */}
          <form
            onSubmit={handleLookupSubmit}
            className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2"
          >
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => {
                  setLookupInput(e.target.value);
                  setLookupError(null);
                }}
                placeholder="Cargar por ID (ej. K2D5-v1-s482910)"
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-[11px] font-mono text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#0F52BA]"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cargar ID
            </button>
            {lookupError && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400">
                {lookupError}
              </span>
            )}
          </form>
        </article>

        {/* Desacoplamiento estricto del DOM: en 'exam' NO se monta Datos Extraídos */}
        {assistMode !== 'exam' && (
          <ExtractedDataPanel
            givenData={problem.givenData}
            requiresUnitConversion={problem.requiresUnitConversion}
          />
        )}

        {/* En 'guided' únicamente se montan las Pistas Progresivas */}
        {assistMode === 'guided' && (
          <ProgressiveHints
            hints={problem.hints}
            revealedLevel={hintsRevealed}
            onRevealLevel={onRevealHint}
          />
        )}
      </div>

      {/* Columna lateral de Fórmulas: únicamente se monta en 'guided' */}
      {assistMode === 'guided' && (
        <FormulaSideDrawer
          problem={problem}
          displayScope={displayScope}
          onChangeDisplayScope={onChangeDisplayScope}
          onUsedVectorBridge={onUsedVectorBridge}
        />
      )}
    </div>
  );
};
