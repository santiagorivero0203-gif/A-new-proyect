/**
 * @file NomenclatureSimulatorView.tsx
 * @description Vista 2 ("Simulador Infinito"): Motor procedural configurable con los 5 modos de práctica:
 * 1. Fórmula → Nombre (Selección Múltiple o Escritura Libre)
 * 2. Nombre → Fórmula (ChemInput + ChemPad o Selección Múltiple)
 * 3. Balanceador de Cargas Interactivo
 * 4. Cazador de Trampas
 * 5. Modo Parcial Adaptativo (cronometrado, Tabla Periódica en Modo Examen y ponderación por debilidades)
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  Flame,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { getExceptionRuleById } from '../../data/chemistry/exceptionsRegistry';
import { validateFormulaAnswer, validateNameAnswer } from '../../lib/chemistry/answerNormalizer';
import { generateCompound } from '../../lib/chemistry/CompoundGenerator';
import {
  buildFormulaMCQOptions,
  buildNameMCQOptions,
  buildTrapHunterChallenge,
  extractChargeBalancerChallenge,
} from '../../lib/chemistry/DistractorEngine';
import { buildBreakdownFromAST } from '../../lib/chemistry/pedagogicalBreakdown';
import {
  COMPOUND_FAMILY_LABELS,
  type CompoundAST,
  type CompoundFamily,
  type ErrorTag,
  type NomenclatureSystemId,
  type ValidationResult,
} from '../../lib/chemistry/types';
import {
  computeAdaptiveErrorTagWeights,
  computeAdaptiveWeaknessWeights,
  recordNomenclatureAttempt,
} from '../../services/nomenclatureMasteryService';
import { ChargeBalancerExercise } from './ChargeBalancerExercise';
import { ChemFormula } from './ChemFormula';
import { ChemInput } from './ChemInput';
import { RichChemText } from './RichChemText';

export type SimulatorMode =
  | 'formula_to_name'
  | 'name_to_formula'
  | 'charge_balancer'
  | 'trap_hunter'
  | 'adaptive_exam';

type TargetSystemSetting = NomenclatureSystemId | 'all_three';

export interface NomenclatureSimulatorViewProps {
  userId: string;
  initialFamily?: CompoundFamily | null;
  initialElement?: string | null;
  initialExceptionId?: string | null;
  /** Activa refuerzo ponderado por debilidades y `error_tag` al entrar desde Progreso. */
  initialAdaptiveFocus?: boolean;
  /** Símbolo recién elegido desde la Tabla Periódica para insertarlo en ChemInput. */
  pendingInsertedSymbol?: { symbol: string; seq: number } | null;
  onOpenPeriodicTable: (forInsertion?: boolean) => void;
  onExamLockChange: (locked: boolean) => void;
}

const MODE_LABELS: ReadonlyArray<{ id: SimulatorMode; label: string }> = [
  { id: 'formula_to_name', label: 'Fórmula → Nombre' },
  { id: 'name_to_formula', label: 'Nombre → Fórmula' },
  { id: 'charge_balancer', label: 'Balanceador Cargas' },
  { id: 'trap_hunter', label: 'Cazador Trampas' },
  { id: 'adaptive_exam', label: 'Parcial Adaptativo' },
];

const CHARGE_COMPATIBLE_FAMILIES: CompoundFamily[] = [
  'oxide_basic',
  'peroxide',
  'hydride_metal',
  'binary_salt',
  'hydroxide',
  'oxosalt',
  'acid_salt',
];

const drawRandomSeed = (): number => Math.floor(Math.random() * 900_000) + 10_000;

/**
 * Vista interactiva del Simulador Infinito de Nomenclatura Química.
 */
export const NomenclatureSimulatorView: React.FC<NomenclatureSimulatorViewProps> = ({
  userId,
  initialFamily,
  initialElement,
  initialExceptionId,
  initialAdaptiveFocus = false,
  pendingInsertedSymbol,
  onOpenPeriodicTable,
  onExamLockChange,
}) => {
  const [mode, setMode] = useState<SimulatorMode>('formula_to_name');
  const [inputStyle, setInputStyle] = useState<'choice' | 'write'>('choice');
  const [selectedFamily, setSelectedFamily] = useState<'all' | CompoundFamily>(
    initialFamily ?? 'all'
  );
  const [targetSystem, setTargetSystem] = useState<TargetSystemSetting>('stock');
  const [difficulty, setDifficulty] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [includeExceptions, setIncludeExceptions] = useState<boolean>(true);
  const [strictAccents, setStrictAccents] = useState<boolean>(false);
  const [focusElement, setFocusElement] = useState<string | null>(initialElement ?? null);
  const [focusExceptionId, setFocusExceptionId] = useState<string | null>(
    initialExceptionId ?? null
  );
  const [adaptiveFocus, setAdaptiveFocus] = useState<boolean>(Boolean(initialAdaptiveFocus));
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [showXRay, setShowXRay] = useState<boolean>(false);

  // Estado del ejercicio activo (semilla verdaderamente aleatoria y anti-repetición)
  const [seedCounter, setSeedCounter] = useState<number>(() => drawRandomSeed());
  const [recentFormulas, setRecentFormulas] = useState<string[]>([]);
  const [userText, setUserText] = useState<string>('');
  const [multiWriteInputs, setMultiWriteInputs] = useState<Record<NomenclatureSystemId, string>>({
    systematic: '',
    stock: '',
    traditional: '',
  });
  const [multiChoiceIds, setMultiChoiceIds] = useState<Partial<Record<NomenclatureSystemId, string>>>({});
  const [lastHandledInsertSeq, setLastHandledInsertSeq] = useState<number>(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  // Estadísticas de sesión + Parcial Adaptativo (10 reactivos / 8 minutos)
  const [sessionStats, setSessionStats] = useState({ total: 0, correct: 0, streak: 0 });
  const [examSecondsLeft, setExamSecondsLeft] = useState<number>(480);
  const [examQuestionsDone, setExamQuestionsDone] = useState<number>(0);
  const [examFinished, setExamFinished] = useState<boolean>(false);
  const [examHistory, setExamHistory] = useState<
    Array<{ ast: CompoundAST; isCorrect: boolean; feedback: string }>
  >([]);

  const examSubMode: 'formula_to_name' | 'name_to_formula' | 'trap_hunter' =
    examQuestionsDone % 3 === 1
      ? 'name_to_formula'
      : examQuestionsDone % 3 === 2
      ? 'trap_hunter'
      : 'formula_to_name';

  // Insertar símbolo desde Tabla Periódica si llegó uno nuevo (sin useEffect setState)
  if (
    pendingInsertedSymbol &&
    pendingInsertedSymbol.seq > lastHandledInsertSeq
  ) {
    setLastHandledInsertSeq(pendingInsertedSymbol.seq);
    setUserText((prev) => `${prev}${pendingInsertedSymbol.symbol}`);
  }

  // Sincronizar bloqueo de Tabla Periódica a Modo Examen durante Parcial Adaptativo
  useEffect(() => {
    onExamLockChange(mode === 'adaptive_exam');
    return () => onExamLockChange(false);
  }, [mode, onExamLockChange]);

  // Temporizador para el Parcial Adaptativo
  useEffect(() => {
    if (mode !== 'adaptive_exam' || examFinished) return;
    const id = window.setInterval(() => {
      setExamSecondsLeft((prev) => {
        if (prev <= 1) {
          setExamFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, examFinished]);

  const currentAST: CompoundAST = useMemo(() => {
    const useAdaptive = mode === 'adaptive_exam' || adaptiveFocus;
    const weaknessWeights = useAdaptive ? computeAdaptiveWeaknessWeights(userId) : undefined;
    const weakErrorTags = useAdaptive ? computeAdaptiveErrorTagWeights(userId) : undefined;
    const familiesPool: CompoundFamily[] | undefined =
      mode === 'charge_balancer'
        ? selectedFamily !== 'all' && CHARGE_COMPATIBLE_FAMILIES.includes(selectedFamily)
          ? [selectedFamily]
          : CHARGE_COMPATIBLE_FAMILIES
        : selectedFamily !== 'all'
        ? [selectedFamily]
        : undefined;

    return generateCompound(
      {
        families: familiesPool,
        difficulty,
        includeExceptions,
        focusElement: focusElement ?? undefined,
        focusExceptionId: focusExceptionId ?? undefined,
        weaknessWeights,
        weakErrorTags,
        excludePlainFormulas: recentFormulas,
      },
      seedCounter * 7919
    );
  }, [
    mode,
    adaptiveFocus,
    userId,
    selectedFamily,
    difficulty,
    includeExceptions,
    focusElement,
    focusExceptionId,
    seedCounter,
    recentFormulas,
  ]);

  // Sistema efectivo (para modos de 1 sistema o cuando el compuesto carece de tradicional estricta)
  const singleSystem: NomenclatureSystemId =
    targetSystem === 'all_three' ? 'stock' : targetSystem;
  const effectiveSystem: NomenclatureSystemId =
    singleSystem === 'traditional' && !currentAST.names.traditional
      ? 'systematic'
      : singleSystem;

  const isThreeSystemsActive = mode === 'formula_to_name' && targetSystem === 'all_three';
  const applicableSystems: NomenclatureSystemId[] = useMemo(
    () =>
      currentAST.names.traditional
        ? ['systematic', 'stock', 'traditional']
        : ['systematic', 'stock'],
    [currentAST]
  );

  const nameChoices = useMemo(
    () => buildNameMCQOptions(currentAST, effectiveSystem, seedCounter),
    [currentAST, effectiveSystem, seedCounter]
  );

  const multiNameChoices = useMemo(
    () => ({
      systematic: buildNameMCQOptions(currentAST, 'systematic', seedCounter + 11),
      stock: buildNameMCQOptions(currentAST, 'stock', seedCounter + 47),
      traditional: buildNameMCQOptions(currentAST, 'traditional', seedCounter + 83),
    }),
    [currentAST, seedCounter]
  );

  const formulaChoices = useMemo(
    () => buildFormulaMCQOptions(currentAST, seedCounter),
    [currentAST, seedCounter]
  );

  const trapChallenge = useMemo(
    () => buildTrapHunterChallenge(currentAST, effectiveSystem, seedCounter),
    [currentAST, effectiveSystem, seedCounter]
  );

  const chargeChallenge = useMemo(
    () => extractChargeBalancerChallenge(currentAST),
    [currentAST]
  );

  const pedagogicalBreakdown = useMemo(
    () => buildBreakdownFromAST(currentAST),
    [currentAST]
  );

  const systemTitle = isThreeSystemsActive
    ? 'Los 3 Sistemas (IUPAC + Stock + Tradicional)'
    : effectiveSystem === 'systematic'
    ? 'Sistemática (IUPAC)'
    : effectiveSystem === 'stock'
    ? 'Stock'
    : 'Tradicional';

  const recordOutcome = (isCorrect: boolean, errorTag?: ErrorTag, feedbackText?: string) => {
    const sysType =
      mode === 'name_to_formula' ||
      mode === 'charge_balancer' ||
      (mode === 'adaptive_exam' && examSubMode === 'name_to_formula')
        ? 'formula_building'
        : effectiveSystem;

    void recordNomenclatureAttempt({
      userId,
      familyType: currentAST.family,
      systemType: sysType,
      isCorrect,
      errorTag,
    });

    setSessionStats((prev) => ({
      total: prev.total + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      streak: isCorrect ? prev.streak + 1 : 0,
    }));

    if (mode === 'adaptive_exam') {
      setExamHistory((prev) => [
        ...prev,
        {
          ast: currentAST,
          isCorrect,
          feedback: feedbackText ?? currentAST.names.stock,
        },
      ]);
      const nextCount = examQuestionsDone + 1;
      setExamQuestionsDone(nextCount);
      if (nextCount >= 10) {
        setExamFinished(true);
      }
    }
  };

  const handleNextExercise = () => {
    setRecentFormulas((prev) => {
      const next = prev.includes(currentAST.plainFormula)
        ? prev
        : [...prev, currentAST.plainFormula];
      return next.slice(-24);
    });
    setSeedCounter(drawRandomSeed());
    setUserText('');
    setMultiWriteInputs({ systematic: '', stock: '', traditional: '' });
    setMultiChoiceIds({});
    setSelectedChoiceId(null);
    setValidation(null);
    setShowXRay(false);
  };

  const handleModeSwitch = (nextMode: SimulatorMode) => {
    setMode(nextMode);
    if (nextMode === 'adaptive_exam') {
      setExamSecondsLeft(480);
      setExamQuestionsDone(0);
      setExamFinished(false);
      setExamHistory([]);
      setSessionStats({ total: 0, correct: 0, streak: 0 });
    }
    handleNextExercise();
  };

  const handleCheckWriteAnswer = () => {
    if (validation && validation.isCorrect) return;
    if (
      mode === 'name_to_formula' ||
      (mode === 'adaptive_exam' && examSubMode === 'name_to_formula')
    ) {
      const res = validateFormulaAnswer(userText, currentAST);
      setValidation(res);
      if (res.status !== 'case_warning') {
        recordOutcome(res.isCorrect, res.errorTag, res.feedback);
      }
      return;
    }

    if (isThreeSystemsActive) {
      const sysLabels: Record<NomenclatureSystemId, string> = {
        systematic: 'Sistemática',
        stock: 'Stock',
        traditional: 'Tradicional',
      };
      const results = applicableSystems.map((sys) => ({
        sys,
        res: validateNameAnswer(multiWriteInputs[sys] || '', currentAST, sys, {
          strictAccents,
        }),
      }));
      results.forEach(({ sys, res }) => {
        void recordNomenclatureAttempt({
          userId,
          familyType: currentAST.family,
          systemType: sys,
          isCorrect: res.isCorrect,
          errorTag: res.errorTag,
        });
      });

      const allCorrect = results.every((r) => r.res.isCorrect);
      const firstFail = results.find((r) => !r.res.isCorrect);
      const firstTip = results.find(
        (r) =>
          r.res.isCorrect &&
          (r.res.status === 'correct_with_tip' || r.res.status === 'accent_warning')
      );
      const summaryLines = results
        .map(({ sys, res }) => `${sysLabels[sys]}: ${res.isCorrect ? '✓' : `✗ (${currentAST.names[sys]})`}`)
        .join(' · ');

      setValidation({
        isCorrect: allCorrect,
        status: !allCorrect
          ? 'incorrect'
          : firstTip
          ? firstTip.res.status
          : 'correct',
        errorTag: firstFail?.res.errorTag ?? firstTip?.res.errorTag,
        feedback: allCorrect
          ? firstTip
            ? `¡Los ${applicableSystems.length} sistemas aprobados! ${firstTip.res.feedback}`
            : `¡Excelente! Dominaste los ${applicableSystems.length} sistemas (${summaryLines}).`
          : `Revisa: ${summaryLines}. ${firstFail?.res.feedback ?? ''}`,
      });

      setSessionStats((prev) => ({
        total: prev.total + 1,
        correct: prev.correct + (allCorrect ? 1 : 0),
        streak: allCorrect ? prev.streak + 1 : 0,
      }));
      return;
    }

    const res = validateNameAnswer(userText, currentAST, effectiveSystem, {
      strictAccents,
    });
    setValidation(res);
    recordOutcome(res.isCorrect, res.errorTag, res.feedback);
  };

  const handleCheckThreeSystemsChoice = () => {
    if (validation) return;
    const sysLabels: Record<NomenclatureSystemId, string> = {
      systematic: 'Sistemática',
      stock: 'Stock',
      traditional: 'Tradicional',
    };
    const evaluated = applicableSystems.map((sys) => {
      const pickedId = multiChoiceIds[sys];
      const opt = multiNameChoices[sys].find((o) => o.id === pickedId);
      return { sys, opt };
    });
    if (evaluated.some((e) => !e.opt)) return;

    evaluated.forEach(({ sys, opt }) => {
      if (!opt) return;
      void recordNomenclatureAttempt({
        userId,
        familyType: currentAST.family,
        systemType: sys,
        isCorrect: opt.isCorrect,
        errorTag: opt.errorTag,
      });
    });

    const allCorrect = evaluated.every((e) => e.opt?.isCorrect);
    const firstWrong = evaluated.find((e) => e.opt && !e.opt.isCorrect);
    const summary = evaluated
      .map(({ sys, opt }) => `${sysLabels[sys]}: ${opt?.isCorrect ? '✓' : '✗'}`)
      .join(' · ');

    setValidation({
      isCorrect: allCorrect,
      status: allCorrect ? 'correct' : 'incorrect',
      errorTag: firstWrong?.opt?.errorTag,
      feedback: allCorrect
        ? `¡Perfecto en todos los sistemas! ${summary}`
        : `${summary}. ${firstWrong?.opt?.feedback ?? ''}`,
    });

    setSessionStats((prev) => ({
      total: prev.total + 1,
      correct: prev.correct + (allCorrect ? 1 : 0),
      streak: allCorrect ? prev.streak + 1 : 0,
    }));
  };

  const activeExceptionBadge = focusExceptionId ? getExceptionRuleById(focusExceptionId) : null;

  // Pantalla de resumen al terminar Parcial Adaptativo
  if (mode === 'adaptive_exam' && examFinished) {
    const pct =
      sessionStats.total > 0
        ? Math.round((sessionStats.correct / sessionStats.total) * 100)
        : 0;
    return (
      <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-soft-md text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 border border-blue-200 text-[#0F52BA] mx-auto flex items-center justify-center">
          <Award className="w-8 h-8" />
        </div>
        <div>
          <span className="text-[11px] font-mono font-bold uppercase text-[#0F52BA]">
            Parcial Adaptativo Finalizado
          </span>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
            Calificación: {sessionStats.correct} / {sessionStats.total} ({pct}%)
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Tus resultados y etiquetas de error quedaron guardados para ajustar las futuras rondas adaptativas.
          </p>
        </div>

        {examHistory.length > 0 && (
          <div className="text-left space-y-3 pt-2 max-h-[55vh] overflow-y-auto pr-1">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
              Revisión Detallada del Parcial ({examHistory.length})
            </p>
            {examHistory.map((item, idx) => {
              const bd = buildBreakdownFromAST(item.ast);
              return (
                <div
                  key={`${item.ast.id}-${idx}`}
                  className={`p-4 rounded-2xl border space-y-2 ${
                    item.isCorrect
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-rose-50/60 border-rose-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        #{idx + 1}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200">
                        <ChemFormula ast={item.ast} size="sm" />
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {item.ast.names.stock}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.isCorrect
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {item.isCorrect ? 'Correcto' : 'Reforzar'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed">
                    <RichChemText text={item.feedback} size="xs" />
                  </p>
                  <div className="p-2.5 rounded-xl bg-white/90 border border-slate-200/80 text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                    <p>
                      <strong>Tipo de compuesto:</strong>{' '}
                      <RichChemText text={bd.compoundTypeExplanation} size="xs" />
                    </p>
                    {bd.prefixAndSuffixRationale.systematic && (
                      <p>
                        <RichChemText text={bd.prefixAndSuffixRationale.systematic} size="xs" />
                      </p>
                    )}
                    {bd.prefixAndSuffixRationale.stock && (
                      <p>
                        <RichChemText text={bd.prefixAndSuffixRationale.stock} size="xs" />
                      </p>
                    )}
                    {bd.prefixAndSuffixRationale.traditional && (
                      <p>
                        <RichChemText text={bd.prefixAndSuffixRationale.traditional} size="xs" />
                      </p>
                    )}
                    {bd.elementsOrigin.length > 0 && (
                      <div className="pt-1.5 mt-1 border-t border-slate-200/70 space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Origen de cada elemento en la fórmula
                        </p>
                        <ul className="space-y-1">
                          {bd.elementsOrigin.map((el) => (
                            <li key={el.symbol} className="text-[11px] text-slate-700 leading-snug">
                              <span className="font-mono font-bold text-[#0F52BA]">{el.symbol}</span>{' '}
                              <span className="font-semibold text-slate-900">
                                ({el.name}, Z={el.atomicNumber}
                                {el.latinRoot ? `, raíz "${el.latinRoot}-"` : ''}):
                              </span>{' '}
                              {el.etymology}. {el.chemicalRoleInCompound}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => handleModeSwitch('adaptive_exam')}
            className="px-5 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold shadow-soft cursor-pointer"
          >
            Repetir Parcial Adaptativo
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('formula_to_name')}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            Volver a Práctica Libre
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Selector de los 5 modos */}
      <div className="p-2 rounded-2xl bg-white border border-slate-200/90 shadow-soft-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {MODE_LABELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleModeSwitch(m.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === m.id
                  ? 'bg-[#0F52BA] text-white shadow-soft-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-auto px-2">
          {mode === 'adaptive_exam' && (
            <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-mono font-bold tabular-nums flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {Math.floor(examSecondsLeft / 60)}:{String(examSecondsLeft % 60).padStart(2, '0')} · {examQuestionsDone}/10
            </span>
          )}

          <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
            {sessionStats.correct}/{sessionStats.total} · Racha {sessionStats.streak} 🔥
          </span>

          <button
            type="button"
            onClick={() => setShowFilters((f) => !f)}
            className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${
              showFilters
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
            title="Configurar familias, sistema y dificultad"
          >
            <Filter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Configurar</span>
          </button>
        </div>
      </div>

      {/* Chips de filtros activos (Elemento / Excepción / Adaptativo) */}
      {(focusElement || activeExceptionBadge || adaptiveFocus) && (
        <div className="flex flex-wrap items-center gap-2">
          {focusElement && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-[#0F52BA]">
              <span>Enfoque elemento: {focusElement}</span>
              <button type="button" onClick={() => setFocusElement(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {activeExceptionBadge && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              <span>Excepción: {activeExceptionBadge.title.split(':')[0]}</span>
              <button
                type="button"
                onClick={() => setFocusExceptionId(null)}
                className="cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {adaptiveFocus && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">
              <span>Modo Adaptativo: priorizando tus debilidades</span>
              <button
                type="button"
                onClick={() => setAdaptiveFocus(false)}
                className="cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Panel colapsable de configuración */}
      {showFilters && (
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-soft space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Familia Química</label>
              <select
                value={selectedFamily}
                onChange={(e) => {
                  setSelectedFamily(e.target.value as 'all' | CompoundFamily);
                  handleNextExercise();
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900"
              >
                <option value="all">Todas las familias (22)</option>
                {(Object.keys(COMPOUND_FAMILY_LABELS) as CompoundFamily[]).map((fam) => (
                  <option key={fam} value={fam}>
                    {COMPOUND_FAMILY_LABELS[fam]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Sistema Objetivo</label>
              <select
                value={targetSystem}
                onChange={(e) => {
                  setTargetSystem(e.target.value as TargetSystemSetting);
                  handleNextExercise();
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900"
              >
                <option value="systematic">Sistemática (IUPAC)</option>
                <option value="stock">Stock</option>
                <option value="traditional">Tradicional</option>
                {mode === 'formula_to_name' && (
                  <option value="all_three">Los 3 Sistemas (IUPAC + Stock + Tradicional)</option>
                )}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Dificultad</label>
              <select
                value={difficulty}
                onChange={(e) => {
                  const val = e.target.value;
                  setDifficulty(val === 'all' ? 'all' : (Number(val) as 1 | 2 | 3 | 4));
                  handleNextExercise();
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900"
              >
                <option value="all">Progresiva (Niveles 1–4)</option>
                <option value="1">Nivel 1 · Esencial</option>
                <option value="2">Nivel 2 · Intermedio</option>
                <option value="3">Nivel 3 · Parcial UCV</option>
                <option value="4">Nivel 4 · Cuaternarios / Trampas</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs">
            {(mode === 'formula_to_name' || mode === 'name_to_formula') && (
              <div className="inline-flex p-0.5 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setInputStyle('choice');
                    handleNextExercise();
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                    inputStyle === 'choice' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-600'
                  }`}
                >
                  Selección Múltiple
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInputStyle('write');
                    handleNextExercise();
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                    inputStyle === 'write' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-600'
                  }`}
                >
                  Escritura Directa
                </button>
              </div>
            )}

            <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeExceptions}
                onChange={(e) => setIncludeExceptions(e.target.checked)}
                className="accent-[#0F52BA]"
              />
              <span>Incluir excepciones de examen</span>
            </label>

            <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={strictAccents}
                onChange={(e) => setStrictAccents(e.target.checked)}
                className="accent-[#0F52BA]"
              />
              <span>Tildes estrictas</span>
            </label>
          </div>
        </div>
      )}

      {/* Tarjeta Principal del Ejercicio */}
      <div className="p-5 sm:p-7 rounded-3xl bg-white border border-slate-200/90 shadow-soft-md space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200/70 text-[11px] font-bold">
              {COMPOUND_FAMILY_LABELS[currentAST.family]}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-mono font-bold">
              {systemTitle}
            </span>
          </div>

          {validation && mode !== 'adaptive_exam' && (
            <button
              type="button"
              onClick={() => setShowXRay((x) => !x)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                showXRay
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Rayos X</span>
            </button>
          )}
        </div>

        {/* MODO 1 y MODO 5 (PARCIAL submodo fórmula -> nombre) */}
        {(mode === 'formula_to_name' || (mode === 'adaptive_exam' && examSubMode === 'formula_to_name')) && (
          <div className="space-y-5">
            {mode === 'formula_to_name' && (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {(
                  [
                    { id: 'systematic', label: 'Sistemática' },
                    { id: 'stock', label: 'Stock' },
                    { id: 'traditional', label: 'Tradicional' },
                    { id: 'all_three', label: 'Los 3 Sistemas' },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => {
                      setTargetSystem(pill.id);
                      setMultiWriteInputs({ systematic: '', stock: '', traditional: '' });
                      setMultiChoiceIds({});
                      setSelectedChoiceId(null);
                      setValidation(null);
                    }}
                    className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      targetSystem === pill.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            )}

            <div className="text-center space-y-2 py-2">
              <p className="text-xs font-semibold text-slate-500">
                Nombra el siguiente compuesto en <strong className="text-slate-900">{systemTitle}</strong>:
              </p>
              <div className="py-4 px-6 rounded-2xl bg-slate-50 border border-slate-200/80 inline-flex items-center justify-center">
                <ChemFormula ast={currentAST} showXRay={showXRay} size="xl" />
              </div>
              {isThreeSystemsActive && !currentAST.names.traditional && (
                <p className="text-[11px] text-slate-500">
                  Nota: para este compuesto no aplica Tradicional con rigor; evalúa Sistemática y Stock.
                </p>
              )}
            </div>

            {mode === 'formula_to_name' && isThreeSystemsActive ? (
              inputStyle === 'write' ? (
                <div className="space-y-3">
                  {applicableSystems.map((sys) => {
                    const sysLabel =
                      sys === 'systematic'
                        ? '1. Sistemática (IUPAC)'
                        : sys === 'stock'
                        ? '2. Stock'
                        : '3. Tradicional';
                    return (
                      <div key={sys} className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 block">
                          {sysLabel}
                        </label>
                        <input
                          type="text"
                          disabled={Boolean(validation)}
                          value={multiWriteInputs[sys]}
                          onChange={(e) =>
                            setMultiWriteInputs((prev) => ({ ...prev, [sys]: e.target.value }))
                          }
                          onKeyDown={(e) => e.key === 'Enter' && handleCheckWriteAnswer()}
                          placeholder={`Escribe en ${sysLabel.slice(3)}...`}
                          className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 focus:border-[#0F52BA] text-sm font-semibold text-slate-900 focus:outline-none"
                        />
                      </div>
                    );
                  })}
                  {!validation && (
                    <button
                      type="button"
                      onClick={handleCheckWriteAnswer}
                      className="w-full py-3 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold shadow-soft cursor-pointer"
                    >
                      Comprobar los {applicableSystems.length} Sistemas
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {applicableSystems.map((sys) => {
                    const sysLabel =
                      sys === 'systematic'
                        ? '1. Sistemática (IUPAC)'
                        : sys === 'stock'
                        ? '2. Stock'
                        : '3. Tradicional';
                    const opts = multiNameChoices[sys];
                    const answered = Boolean(validation);
                    return (
                      <div key={sys} className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2">
                        <span className="text-[11px] font-bold text-slate-700 block">
                          {sysLabel}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {opts.map((opt) => {
                            const isChosen = multiChoiceIds[sys] === opt.id;
                            let cls = 'p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ';
                            if (!answered) {
                              cls += isChosen
                                ? 'bg-blue-50 border-2 border-[#0F52BA] text-[#0F52BA] cursor-pointer'
                                : 'bg-white hover:bg-blue-50/50 border-slate-200 cursor-pointer';
                            } else if (opt.isCorrect) {
                              cls += 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950';
                            } else if (isChosen) {
                              cls += 'bg-rose-50 border-2 border-rose-500 text-rose-950';
                            } else {
                              cls += 'bg-white/50 border-slate-200/60 text-slate-400 opacity-65';
                            }
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                disabled={answered}
                                onClick={() =>
                                  setMultiChoiceIds((prev) => ({ ...prev, [sys]: opt.id }))
                                }
                                className={cls}
                              >
                                {opt.text}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  {!validation && (
                    <button
                      type="button"
                      disabled={applicableSystems.some((s) => !multiChoiceIds[s])}
                      onClick={handleCheckThreeSystemsChoice}
                      className="w-full py-3 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold shadow-soft cursor-pointer"
                    >
                      Comprobar los {applicableSystems.length} Sistemas
                    </button>
                  )}
                </div>
              )
            ) : mode === 'formula_to_name' && inputStyle === 'write' ? (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={userText}
                    onChange={(e) => setUserText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCheckWriteAnswer()}
                    placeholder={`Escribe el nombre en ${systemTitle}...`}
                    className="flex-1 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-300 focus:border-[#0F52BA] text-sm font-semibold text-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCheckWriteAnswer}
                    className="px-5 py-3 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold shadow-soft cursor-pointer"
                  >
                    Comprobar
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {nameChoices.map((opt, idx) => {
                  const answered = Boolean(validation);
                  const isChosen = selectedChoiceId === opt.id;
                  let cls = 'p-4 rounded-2xl border text-left text-xs font-semibold flex items-start gap-2.5 transition-all ';
                  if (!answered) {
                    cls += 'bg-slate-50/70 hover:bg-blue-50/70 hover:border-[#0F52BA] border-slate-200 cursor-pointer';
                  } else if (opt.isCorrect) {
                    cls += 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950';
                  } else if (isChosen) {
                    cls += 'bg-rose-50 border-2 border-rose-500 text-rose-950';
                  } else {
                    cls += 'bg-slate-50/40 border-slate-200/60 text-slate-400 opacity-65';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setSelectedChoiceId(opt.id);
                        setValidation({
                          isCorrect: opt.isCorrect,
                          status: opt.isCorrect ? 'correct' : 'incorrect',
                          errorTag: opt.errorTag,
                          feedback: opt.feedback,
                        });
                        recordOutcome(opt.isCorrect, opt.errorTag, opt.feedback);
                      }}
                      className={cls}
                    >
                      <span className="w-5 h-5 rounded-md bg-white border border-slate-200 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-snug">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MODO 2 y MODO 5 (PARCIAL submodo nombre -> fórmula): Nombre -> Fórmula */}
        {(mode === 'name_to_formula' || (mode === 'adaptive_exam' && examSubMode === 'name_to_formula')) && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
              <p className="text-[11px] font-mono text-slate-500 uppercase">
                Formula el compuesto correspondiente ({systemTitle})
              </p>
              <h4 className="text-xl font-extrabold text-slate-900">
                {currentAST.names[effectiveSystem] || currentAST.names.systematic}
              </h4>
            </div>

            {inputStyle === 'write' || mode === 'adaptive_exam' ? (
              <div className="space-y-3">
                <ChemInput
                  value={userText}
                  onChange={(val) => {
                    setUserText(val);
                    if (validation?.status === 'case_warning') setValidation(null);
                  }}
                  onSubmit={handleCheckWriteAnswer}
                  onOpenPeriodicTable={() => onOpenPeriodicTable(true)}
                  disabled={Boolean(validation && validation.isCorrect)}
                  caseHint={validation?.status === 'case_warning' ? validation.feedback : null}
                />
                {(!validation || validation.status === 'case_warning') && (
                  <button
                    type="button"
                    onClick={handleCheckWriteAnswer}
                    className="w-full py-3 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold shadow-soft cursor-pointer"
                  >
                    Verificar Fórmula Química
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {formulaChoices.map((opt) => {
                  const answered = Boolean(validation);
                  const isChosen = selectedChoiceId === opt.id;
                  let cls = 'p-4 rounded-2xl border flex items-center justify-center transition-all ';
                  if (!answered) {
                    cls += 'bg-slate-50 hover:bg-blue-50 hover:border-[#0F52BA] border-slate-200 cursor-pointer';
                  } else if (opt.isCorrect) {
                    cls += 'bg-emerald-50 border-2 border-emerald-500';
                  } else if (isChosen) {
                    cls += 'bg-rose-50 border-2 border-rose-500';
                  } else {
                    cls += 'bg-slate-50/40 border-slate-200/60 opacity-60';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setSelectedChoiceId(opt.id);
                        setValidation({
                          isCorrect: opt.isCorrect,
                          status: opt.isCorrect ? 'correct' : 'incorrect',
                          errorTag: opt.errorTag,
                          feedback: opt.feedback,
                        });
                        recordOutcome(opt.isCorrect, opt.errorTag, opt.feedback);
                      }}
                      className={cls}
                    >
                      <ChemFormula formula={opt.formula} size="lg" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MODO 3: Balanceador de Cargas Interactivo */}
        {mode === 'charge_balancer' && chargeChallenge && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <p className="text-xs font-bold text-slate-700">
                Ajusta las cantidades de catión y anión hasta lograr carga neta 0 para formar{' '}
                <strong className="text-[#0F52BA]">{currentAST.names.stock}</strong>:
              </p>
            </div>
            <ChargeBalancerExercise
              key={currentAST.id + seedCounter}
              challenge={chargeChallenge}
              onComplete={(ok) => {
                const msg = ok
                  ? `¡Balance perfecto! ${currentAST.plainFormula} — Sist: ${currentAST.names.systematic} | Stock: ${currentAST.names.stock}`
                  : `Revisa el balance de cargas o la simplificación mínima. Fórmula esperada: ${currentAST.plainFormula}.`;
                setValidation({
                  isCorrect: ok,
                  status: ok ? 'correct' : 'incorrect',
                  errorTag: ok ? undefined : 'wrong_charge_balance',
                  feedback: msg,
                });
                recordOutcome(ok, ok ? undefined : 'wrong_charge_balance', msg);
              }}
            />
          </div>
        )}

        {/* MODO 4 y MODO 5 (PARCIAL submodo cazador de trampas): Cazador de Trampas */}
        {(mode === 'trap_hunter' || (mode === 'adaptive_exam' && examSubMode === 'trap_hunter')) && (
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-200/80 text-center space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase text-amber-800 inline-flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Inspecciona el par Fórmula + Nombre ({systemTitle})</span>
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <span className="px-4 py-2 rounded-xl bg-white border border-slate-200">
                  <ChemFormula formula={trapChallenge.shownFormula} size="xl" />
                </span>
                <span className="text-slate-400 font-bold">↔</span>
                <span className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-base font-extrabold text-slate-900">
                  {trapChallenge.shownName}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {trapChallenge.options.map((opt) => {
                const answered = Boolean(validation);
                const isChosen = selectedChoiceId === opt.id;
                let cls = 'w-full p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ';
                if (!answered) {
                  cls += 'bg-slate-50 hover:bg-blue-50 hover:border-[#0F52BA] border-slate-200 cursor-pointer';
                } else if (opt.isCorrect) {
                  cls += 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950';
                } else if (isChosen) {
                  cls += 'bg-rose-50 border-2 border-rose-500 text-rose-950';
                } else {
                  cls += 'bg-slate-50/40 border-slate-200/60 text-slate-400';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setSelectedChoiceId(opt.id);
                      setValidation({
                        isCorrect: opt.isCorrect,
                        status: opt.isCorrect ? 'correct' : 'incorrect',
                        errorTag: opt.isCorrect ? undefined : trapChallenge.faultTag || opt.errorTag,
                        feedback: trapChallenge.explanation,
                      });
                      recordOutcome(
                        opt.isCorrect,
                        opt.isCorrect ? undefined : trapChallenge.faultTag || opt.errorTag,
                        trapChallenge.explanation
                      );
                    }}
                    className={cls}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Retroalimentación quirúrgica + Paso a Paso + Comparativa de los 3 sistemas */}
        {validation && validation.status !== 'case_warning' && (
          <div
            className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
              validation.isCorrect &&
              (validation.status === 'correct_with_tip' || validation.status === 'accent_warning')
                ? 'bg-amber-50/80 border-amber-300 text-amber-950'
                : validation.isCorrect
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-rose-50/70 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {validation.isCorrect ? (
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    validation.status === 'correct_with_tip' || validation.status === 'accent_warning'
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 flex-1">
                {validation.isCorrect &&
                  (validation.status === 'correct_with_tip' || validation.status === 'accent_warning') && (
                    <span className="inline-block px-2 py-0.5 rounded-md bg-white/90 border border-amber-300 font-mono text-[10px] font-bold text-amber-800 mr-2">
                      Aceptado con aviso pedagógico
                    </span>
                  )}
                <p className="text-xs font-bold leading-relaxed">
                  <RichChemText text={validation.feedback} size="sm" />
                </p>
                {validation.errorTag && !validation.isCorrect && (
                  <span className="inline-block px-2 py-0.5 rounded-md bg-white/80 border border-rose-200 font-mono text-[10px] font-bold text-rose-700">
                    Diagnóstico: {validation.errorTag}
                  </span>
                )}
              </div>
            </div>

            {mode !== 'adaptive_exam' && (
              <div className="pt-2 border-t border-black/10 space-y-2.5 text-xs text-slate-800">
                <div className="flex flex-wrap items-center gap-3 bg-white/85 p-3 rounded-xl border border-slate-200/70">
                  <ChemFormula ast={currentAST} showXRay size="md" />
                  <div className="text-[11px] space-y-0.5">
                    <p>
                      <strong>Tipo de compuesto:</strong> {pedagogicalBreakdown.familyLabel}
                    </p>
                    <p>
                      <strong>Sistemática:</strong> {currentAST.names.systematic}
                    </p>
                    <p>
                      <strong>Stock:</strong> {currentAST.names.stock}
                    </p>
                    {currentAST.names.traditional && (
                      <p>
                        <strong>Tradicional:</strong> {currentAST.names.traditional}
                      </p>
                    )}
                  </div>
                </div>

                {/* Explicación de tipo de compuesto, porqué de prefijos/sufijos y origen de cada elemento */}
                <div className="p-3 rounded-xl bg-white/85 border border-slate-200/70 text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                  <p>
                    <RichChemText text={pedagogicalBreakdown.compoundTypeExplanation} size="xs" />
                  </p>
                  {pedagogicalBreakdown.prefixAndSuffixRationale.systematic && (
                    <p>
                      <RichChemText
                        text={pedagogicalBreakdown.prefixAndSuffixRationale.systematic}
                        size="xs"
                      />
                    </p>
                  )}
                  {pedagogicalBreakdown.prefixAndSuffixRationale.stock && (
                    <p>
                      <RichChemText
                        text={pedagogicalBreakdown.prefixAndSuffixRationale.stock}
                        size="xs"
                      />
                    </p>
                  )}
                  {pedagogicalBreakdown.prefixAndSuffixRationale.traditional && (
                    <p>
                      <RichChemText
                        text={pedagogicalBreakdown.prefixAndSuffixRationale.traditional}
                        size="xs"
                      />
                    </p>
                  )}
                  {pedagogicalBreakdown.elementsOrigin.length > 0 && (
                    <div className="pt-2 mt-1 border-t border-slate-200/80 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Origen de cada elemento en la fórmula
                      </p>
                      <ul className="space-y-1">
                        {pedagogicalBreakdown.elementsOrigin.map((el) => (
                          <li key={el.symbol} className="text-[11px] text-slate-700 leading-snug">
                            <span className="font-mono font-bold text-[#0F52BA]">{el.symbol}</span>{' '}
                            <span className="font-semibold text-slate-900">
                              ({el.name}, Z={el.atomicNumber}
                              {el.latinRoot ? `, raíz "${el.latinRoot}-"` : ''}):
                            </span>{' '}
                            {el.etymology}. {el.chemicalRoleInCompound}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {currentAST.derivationSteps.map((st, idx) => (
                  <p key={idx} className="text-[11px] text-slate-700 leading-relaxed">
                    • <RichChemText text={st} size="xs" />
                  </p>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleNextExercise}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>Siguiente Ejercicio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {!validation && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#0F52BA]" />
              Motor procedural determinista
            </span>
            <button
              type="button"
              onClick={handleNextExercise}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generar otro</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

