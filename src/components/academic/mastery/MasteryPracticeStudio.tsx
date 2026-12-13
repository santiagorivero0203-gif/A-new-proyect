/**
 * ==============================================================================
 * ESTUDIO UNIFICADO DE PRÁCTICA PROCEDURAL, LABORATORIOS Y QUIZ CONFIGURABLE
 * ==============================================================================
 * Interfaz de entrenamiento intensivo para dominar a la perfección (5,000+ variantes):
 * - Elementos Químicos & Iones (Z, isótopos, valencias y cargas).
 * - Nomenclatura Inorgánica UCV (combinatoria Stock/IUPAC/Tradicional y diagnóstico).
 * - Conversiones S.I., Cifras Significativas y Estequiometría.
 * - Funciones Reales f(x), Inecuaciones, Límites y Derivadas.
 * - Plano Cartesiano interactivo con lectura por cursor y graficador con tangente.
 * - Vectores en Física General I y rotación de ejes a 32°.
 *
 * Incluye:
 * - Selector de cantidad exacta de preguntas (5, 10, 15, 20, 30, 50 o personalizado).
 * - Filtro por subtema y dificultad.
 * - Modo Quiz con explicación paso a paso al final, nota UCV (/20) y reintento de falladas.
 * - Laboratorios visuales interactivos especializados por materia.
 * ==============================================================================
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  Atom,
  Award,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FlaskConical,
  FunctionSquare,
  Keyboard,
  Layers,
  Play,
  RotateCcw,
  Shuffle,
  Sliders,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useExam } from '../../../context/ExamContext';
import type {
  MasteryDifficulty,
  MasteryDomain,
  MasteryExerciseVariant,
} from '../../../types/masteryEngine.types';
import { masteryEngineService } from '../../../services/masteryEngine/index';
import { renderLatex } from '../../../utils/latexRenderer';
import { CartesianGraphCanvas } from './CartesianGraphCanvas';
import { AlsonStepByStepGrapher } from './AlsonStepByStepGrapher';
import { FormulaDiagnosticWorkshop } from './FormulaDiagnosticWorkshop';
import { VectorRotationLab } from './VectorRotationLab';
import { InteractiveFunctionGrapher } from './InteractiveFunctionGrapher';
import { IonFormulaBuilderLab } from './IonFormulaBuilderLab';
import { UnitConversionLab } from './UnitConversionLab';
import { QuizSummaryReview, type QuizAnswerRecord } from './QuizSummaryReview';
import { ShareQuizButton } from '../../common/ShareQuizButton';
import { PhysicsFormulaSheetModal } from './PhysicsFormulaSheetModal';
import { AnimatedPhysicsProblemsLab } from './AnimatedPhysicsProblemsLab';

interface MasteryPracticeStudioProps {
  initialFocus?: 'CHEMISTRY' | 'MATH' | 'PHYSICS' | 'ALL';
  defaultMode?: 'GUIDED' | 'QUIZ_EXAM';
}

type DomainFilter = 'ALL_DOMAINS' | MasteryDomain;

type PracticeMode =
  | 'GUIDED'
  | 'QUIZ_EXAM'
  | 'DIRECT'
  | 'FLASH'
  | 'INTERACTIVE_GRAPHER'
  | 'ALSON_GRAPHER'
  | 'ION_BUILDER'
  | 'DIAGNOSTIC_WORKSHOP'
  | 'CONVERSION_LAB'
  | 'VECTOR_LAB'
  | 'PHYSICS_ANIMATED_LAB'
  | 'PHYSICS_FORMULA_SHEET';

const DOMAIN_TABS: ReadonlyArray<{
  id: MasteryDomain;
  label: string;
  shortLabel: string;
  group: 'CHEMISTRY' | 'MATH' | 'PHYSICS';
}> = [
  { id: 'ELEMENTS_SOLO', label: 'Elementos & Iones', shortLabel: 'Elementos', group: 'CHEMISTRY' },
  { id: 'NOMENCLATURE', label: 'Nomenclatura PQ1', shortLabel: 'Nomenclatura', group: 'CHEMISTRY' },
  { id: 'CONVERSIONS_AND_PONDERAL', label: 'Conversión & Ponderales', shortLabel: 'Conversión', group: 'CHEMISTRY' },
  { id: 'FUNCTIONS_ANALYSIS', label: 'Funciones f(x)', shortLabel: 'Funciones', group: 'MATH' },
  { id: 'CARTESIAN_GRAPHS', label: 'Plano Cartesiano', shortLabel: 'Gráficas', group: 'MATH' },
  { id: 'VECTORS_PHYSICS', label: 'Vectores & Rotación', shortLabel: 'Vectores', group: 'PHYSICS' },
];

const DIFFICULTIES: ReadonlyArray<'ALL' | MasteryDifficulty> = [
  'ALL',
  'Básico',
  'Intermedio',
  'Avanzado',
];

const QUESTION_COUNT_PRESETS = [5, 10, 15, 20, 30, 50] as const;

function getInitialDomain(focus: 'CHEMISTRY' | 'MATH' | 'PHYSICS' | 'ALL'): DomainFilter {
  if (focus === 'MATH') return 'FUNCTIONS_ANALYSIS';
  if (focus === 'PHYSICS') return 'VECTORS_PHYSICS';
  if (focus === 'ALL') return 'ALL_DOMAINS';
  return 'ELEMENTS_SOLO';
}

function renderDomainIcon(domain: MasteryDomain): React.ReactNode {
  switch (domain) {
    case 'ELEMENTS_SOLO':
      return <Atom className="w-3.5 h-3.5" />;
    case 'NOMENCLATURE':
      return <FlaskConical className="w-3.5 h-3.5" />;
    case 'CONVERSIONS_AND_PONDERAL':
      return <Sliders className="w-3.5 h-3.5" />;
    case 'FUNCTIONS_ANALYSIS':
      return <FunctionSquare className="w-3.5 h-3.5" />;
    case 'CARTESIAN_GRAPHS':
      return <Compass className="w-3.5 h-3.5" />;
    case 'VECTORS_PHYSICS':
      return <Compass className="w-3.5 h-3.5" />;
  }
}

interface PendingQuizDraft {
  selectedOptionId?: string | null;
  directAnswer?: string;
  selectedCoord?: { x: number; y: number } | null;
}

/** Genera una semilla aleatoria criptográficamente suficiente para variar cada lote. */
const drawRandomSessionSeed = (): number =>
  Math.floor(Math.random() * 9_000_000) + 100_000;

/**
 * Estudio interactivo de práctica intensiva conectado al Motor Procedural SM-2.
 */
export const MasteryPracticeStudio: React.FC<MasteryPracticeStudioProps> = ({
  initialFocus = 'ALL',
  defaultMode = 'GUIDED',
}) => {
  const { user } = useAuth();
  const { startExamWithQuestions } = useExam();
  const userId = user?.id || user?.academic_profile || 'default';

  const catalogStats = useMemo(() => masteryEngineService.getCatalogStats(), []);

  const [activeDomain, setActiveDomain] = useState<DomainFilter>(() =>
    getInitialDomain(initialFocus)
  );
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | MasteryDifficulty>('ALL');
  const [subtopicFilter, setSubtopicFilter] = useState<string>('ALL');
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>(defaultMode);
  const [sessionSeed, setSessionSeed] = useState<number>(() => drawRandomSessionSeed());
  const [seenVariantIds, setSeenVariantIds] = useState<string[]>([]);
  const [batchIndex, setBatchIndex] = useState<number>(0);

  // Lote explícito cuando se reintentan exclusivamente preguntas falladas
  const [retryPool, setRetryPool] = useState<MasteryExerciseVariant[] | null>(null);

  // Estado de interacción por ejercicio (modos GUIDED / DIRECT / FLASH)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [directInputValue, setDirectInputValue] = useState<string>('');
  const [selectedCoord, setSelectedCoord] = useState<{ x: number; y: number } | null>(null);
  const [flashRevealed, setFlashRevealed] = useState<boolean>(false);
  const [submissionState, setSubmissionState] = useState<{
    submitted: boolean;
    isCorrect: boolean;
    feedbackText: string;
  } | null>(null);

  // Historial acumulado de respuestas para mostrar resumen/explicación al final
  const [sessionRecords, setSessionRecords] = useState<QuizAnswerRecord[]>([]);
  // Borradores diferidos en modo QUIZ_EXAM (no muestran explicación hasta terminar)
  const [quizDrafts, setQuizDrafts] = useState<Record<number, PendingQuizDraft>>({});
  // Informe final abierto y tiempo medido sin llamar impurezas en render
  const [completedQuizSummary, setCompletedQuizSummary] = useState<{
    records: QuizAnswerRecord[];
    elapsedSeconds: number;
  } | null>(null);
  const sessionStartMsRef = useRef<number | null>(null);

  const [progressRevision, setProgressRevision] = useState<number>(0);
  const [showPhysicsFormulaModal, setShowPhysicsFormulaModal] = useState<boolean>(false);

  const orderedTabs = useMemo(() => {
    if (initialFocus === 'MATH') {
      return [
        ...DOMAIN_TABS.filter((t) => t.group === 'MATH' || t.group === 'PHYSICS'),
        ...DOMAIN_TABS.filter((t) => t.group === 'CHEMISTRY'),
      ];
    }
    if (initialFocus === 'PHYSICS') {
      return [
        ...DOMAIN_TABS.filter((t) => t.group === 'PHYSICS' || t.group === 'MATH'),
        ...DOMAIN_TABS.filter((t) => t.group === 'CHEMISTRY'),
      ];
    }
    return DOMAIN_TABS;
  }, [initialFocus]);

  const availableSubtopics = useMemo(
    () =>
      masteryEngineService.getSubtopicsForDomain(
        activeDomain === 'ALL_DOMAINS' ? undefined : activeDomain
      ),
    [activeDomain]
  );

  // Importante: NO incluir progressRevision para evitar que el lote activo cambie o se reordene
  // justo después de responder una pregunta.
  const activeBatch: MasteryExerciseVariant[] = useMemo(() => {
    if (retryPool && retryPool.length > 0) {
      return retryPool;
    }
    return masteryEngineService.getAdaptiveBatch(userId, {
      domain: activeDomain === 'ALL_DOMAINS' ? undefined : activeDomain,
      difficulty: difficultyFilter === 'ALL' ? undefined : difficultyFilter,
      subtopic: subtopicFilter === 'ALL' ? undefined : subtopicFilter,
      limit: questionCount,
      sessionSeed,
      excludeVariantIds: seenVariantIds.length > 0 ? new Set(seenVariantIds) : undefined,
    });
  }, [
    retryPool,
    userId,
    activeDomain,
    difficultyFilter,
    subtopicFilter,
    questionCount,
    sessionSeed,
    seenVariantIds,
  ]);

  const overview = useMemo(() => {
    void progressRevision;
    return masteryEngineService.getUserMasteryOverview(userId);
  }, [userId, progressRevision]);

  const currentExercise = activeBatch[batchIndex] ?? activeBatch[0] ?? null;

  const markSessionClockIfUnset = () => {
    if (sessionStartMsRef.current === null) {
      sessionStartMsRef.current = Date.now();
    }
  };

  const resetExerciseState = () => {
    setSelectedOptionId(null);
    setDirectInputValue('');
    setSelectedCoord(null);
    setFlashRevealed(false);
    setSubmissionState(null);
  };

  const resetFullSessionState = (recordCurrentAsSeen = false) => {
    if (recordCurrentAsSeen && activeBatch.length > 0) {
      const currentIds = activeBatch.map((v) => v.id);
      setSeenVariantIds((prev) => {
        const merged = Array.from(new Set([...prev, ...currentIds]));
        return merged.slice(-180);
      });
    }
    setRetryPool(null);
    setBatchIndex(0);
    setSessionRecords([]);
    setQuizDrafts({});
    setCompletedQuizSummary(null);
    setSessionSeed(drawRandomSessionSeed());
    sessionStartMsRef.current = null;
    resetExerciseState();
  };

  const handleChangeDomain = (dom: DomainFilter) => {
    setActiveDomain(dom);
    setSubtopicFilter('ALL');
    resetFullSessionState();

    if (dom === 'ALL_DOMAINS') return;

    const isNextMath = dom === 'FUNCTIONS_ANALYSIS' || dom === 'CARTESIAN_GRAPHS';
    const isNextChem =
      dom === 'ELEMENTS_SOLO' ||
      dom === 'NOMENCLATURE' ||
      dom === 'CONVERSIONS_AND_PONDERAL';
    const isNextPhys = dom === 'VECTORS_PHYSICS';

    if (
      (practiceMode === 'INTERACTIVE_GRAPHER' || practiceMode === 'ALSON_GRAPHER') &&
      !isNextMath
    ) {
      setPracticeMode('GUIDED');
    } else if (
      (practiceMode === 'DIAGNOSTIC_WORKSHOP' ||
        practiceMode === 'ION_BUILDER' ||
        practiceMode === 'CONVERSION_LAB') &&
      !isNextChem
    ) {
      setPracticeMode('GUIDED');
    } else if (
      (practiceMode === 'VECTOR_LAB' ||
        practiceMode === 'PHYSICS_ANIMATED_LAB' ||
        practiceMode === 'PHYSICS_FORMULA_SHEET') &&
      !isNextPhys
    ) {
      setPracticeMode('GUIDED');
    }
  };

  const handleChangeDifficulty = (diff: 'ALL' | MasteryDifficulty) => {
    setDifficultyFilter(diff);
    resetFullSessionState();
  };

  const handleChangeSubtopic = (sub: string) => {
    setSubtopicFilter(sub);
    resetFullSessionState();
  };

  const handleChangeQuestionCount = (nextCount: number) => {
    const safeCount = Math.max(1, Math.min(100, Math.round(nextCount) || 10));
    setQuestionCount(safeCount);
    resetFullSessionState();
  };

  const handleSelectMode = (nextMode: PracticeMode) => {
    setPracticeMode(nextMode);
    if (nextMode === 'QUIZ_EXAM' || nextMode === 'GUIDED' || nextMode === 'DIRECT' || nextMode === 'FLASH') {
      resetFullSessionState();
    } else {
      setCompletedQuizSummary(null);
    }
  };

  const handleNextExercise = () => {
    if (activeBatch.length === 0) return;
    if (batchIndex + 1 < activeBatch.length) {
      setBatchIndex((prev) => prev + 1);
      resetExerciseState();
    } else if (sessionRecords.length > 0 && (practiceMode === 'GUIDED' || practiceMode === 'DIRECT')) {
      const elapsed = sessionStartMsRef.current
        ? Math.max(1, Math.round((Date.now() - sessionStartMsRef.current) / 1000))
        : sessionRecords.length * 12;
      setCompletedQuizSummary({ records: sessionRecords, elapsedSeconds: elapsed });
    } else {
      resetFullSessionState(true);
    }
  };

  const pushSessionRecord = (record: QuizAnswerRecord) => {
    setSessionRecords((prev) => {
      const withoutDup = prev.filter((item) => item.variant.id !== record.variant.id);
      return [...withoutDup, record];
    });
  };

  const handleAnswerOption = (optionId: string) => {
    if (!currentExercise) return;
    markSessionClockIfUnset();

    // En Modo QUIZ_EXAM guarda borrador y no muestra la respuesta hasta el reporte final
    if (practiceMode === 'QUIZ_EXAM') {
      setQuizDrafts((prev) => ({
        ...prev,
        [batchIndex]: { ...prev[batchIndex], selectedOptionId: optionId },
      }));
      return;
    }

    if (submissionState?.submitted) return;
    const isCorrect = optionId === currentExercise.correctOptionId;
    setSelectedOptionId(optionId);
    masteryEngineService.recordAttempt(userId, currentExercise, isCorrect);
    setProgressRevision((prev) => prev + 1);
    pushSessionRecord({ variant: currentExercise, selectedOptionId: optionId, isCorrect });
    setSubmissionState({
      submitted: true,
      isCorrect,
      feedbackText: isCorrect
        ? 'Correcto. Micro-habilidad reforzada en tu memoria SM-2.'
        : 'Revisa el desarrollo paso a paso para consolidar esta regla.',
    });
  };

  const handleSubmitDirectInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentExercise || submissionState?.submitted) return;
    markSessionClockIfUnset();
    const isCorrect = masteryEngineService.checkDirectAnswer(currentExercise, directInputValue);
    masteryEngineService.recordAttempt(userId, currentExercise, isCorrect);
    setProgressRevision((prev) => prev + 1);
    pushSessionRecord({ variant: currentExercise, directAnswer: directInputValue, isCorrect });
    setSubmissionState({
      submitted: true,
      isCorrect,
      feedbackText: isCorrect
        ? '¡Respuesta exacta verificada!'
        : `Respuesta esperada: ${currentExercise.acceptedDirectAnswers[0] ?? ''}`,
    });
  };

  const handleVerifyCartesianPoint = () => {
    if (!currentExercise || !selectedCoord || submissionState?.submitted) return;
    const target = currentExercise.cartesianScene?.interactiveTargetPoint;
    if (!target) return;

    markSessionClockIfUnset();
    const dist = Math.hypot(selectedCoord.x - target.x, selectedCoord.y - target.y);
    const isCorrect = dist <= target.tolerance;
    masteryEngineService.recordAttempt(userId, currentExercise, isCorrect);
    setProgressRevision((prev) => prev + 1);
    pushSessionRecord({
      variant: currentExercise,
      directAnswer: `(${selectedCoord.x}, ${selectedCoord.y})`,
      isCorrect,
    });
    setSubmissionState({
      submitted: true,
      isCorrect,
      feedbackText: isCorrect
        ? `¡Punto exacto! (${target.x}, ${target.y})`
        : `Marcaste (${selectedCoord.x}, ${selectedCoord.y}); el punto exacto es (${target.x}, ${target.y}).`,
    });
  };

  const handleFlashEvaluate = (knewIt: boolean) => {
    if (!currentExercise || submissionState?.submitted) return;
    markSessionClockIfUnset();
    masteryEngineService.recordAttempt(userId, currentExercise, knewIt);
    setProgressRevision((prev) => prev + 1);
    pushSessionRecord({
      variant: currentExercise,
      directAnswer: knewIt ? 'Dominado (Flash)' : 'Para repasar (Flash)',
      isCorrect: knewIt,
    });
    setSubmissionState({
      submitted: true,
      isCorrect: knewIt,
      feedbackText: knewIt
        ? 'Registrado como dominado. Aumenta su intervalo de repaso.'
        : 'Marcado para reaparecer pronto en tu ciclo adaptativo.',
    });
  };

  const handleFinishDeferredQuiz = () => {
    if (activeBatch.length === 0) return;
    const finalized: QuizAnswerRecord[] = activeBatch.map((variant, idx) => {
      const draft = quizDrafts[idx];
      if (!draft) {
        masteryEngineService.recordAttempt(userId, variant, false);
        return { variant, selectedOptionId: null, isCorrect: false };
      }

      if (variant.interactionKind === 'CARTESIAN_INTERACTIVE' && draft.selectedCoord && variant.cartesianScene?.interactiveTargetPoint) {
        const target = variant.cartesianScene.interactiveTargetPoint;
        const dist = Math.hypot(draft.selectedCoord.x - target.x, draft.selectedCoord.y - target.y);
        const isCorrect = dist <= target.tolerance;
        masteryEngineService.recordAttempt(userId, variant, isCorrect);
        return {
          variant,
          directAnswer: `(${draft.selectedCoord.x}, ${draft.selectedCoord.y})`,
          isCorrect,
        };
      }

      const selId = draft.selectedOptionId ?? null;
      const isCorrect = selId === variant.correctOptionId;
      masteryEngineService.recordAttempt(userId, variant, isCorrect);
      return { variant, selectedOptionId: selId, isCorrect };
    });

    const elapsed = sessionStartMsRef.current
      ? Math.max(1, Math.round((Date.now() - sessionStartMsRef.current) / 1000))
      : activeBatch.length * 10;

    setProgressRevision((prev) => prev + 1);
    setCompletedQuizSummary({ records: finalized, elapsedSeconds: elapsed });
  };

  const handleLaunchTimedDrill = () => {
    const drillBatch = masteryEngineService.getAdaptiveBatch(userId, {
      domain: activeDomain === 'ALL_DOMAINS' ? undefined : activeDomain,
      difficulty: difficultyFilter === 'ALL' ? undefined : difficultyFilter,
      subtopic: subtopicFilter === 'ALL' ? undefined : subtopicFilter,
      limit: questionCount,
      sessionSeed: sessionSeed + 19,
    });
    const questions = masteryEngineService.toExamSimulatorQuestions(drillBatch);
    const tabLabel =
      activeDomain === 'ALL_DOMAINS'
        ? 'Todos los Temas'
        : DOMAIN_TABS.find((t) => t.id === activeDomain)?.label ?? 'Práctica';
    startExamWithQuestions(questions, `Simulacro (${questions.length}): ${tabLabel}`);
  };

  const isMathDomain =
    activeDomain === 'ALL_DOMAINS' ||
    activeDomain === 'FUNCTIONS_ANALYSIS' ||
    activeDomain === 'CARTESIAN_GRAPHS';
  const isChemDomain =
    activeDomain === 'ALL_DOMAINS' ||
    activeDomain === 'ELEMENTS_SOLO' ||
    activeDomain === 'NOMENCLATURE' ||
    activeDomain === 'CONVERSIONS_AND_PONDERAL';
  const isPhysicsDomain =
    activeDomain === 'ALL_DOMAINS' || activeDomain === 'VECTORS_PHYSICS';
  const canUseDirectInput = Boolean(
    currentExercise && currentExercise.acceptedDirectAnswers.length > 0
  );
  const currentDomainLabel =
    activeDomain === 'ALL_DOMAINS'
      ? 'Todos los Temas (Mixto)'
      : DOMAIN_TABS.find((t) => t.id === activeDomain)?.label ?? activeDomain;
  const answeredQuizCount = Object.keys(quizDrafts).length;

  return (
    <div className="space-y-6">
      {/* ===================================================================== */}
      {/* CABECERA ARQUITECTÓNICA, CONFIGURADOR DE QUIZ & MÉTRICAS              */}
      {/* ===================================================================== */}
      <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                {catalogStats.totalVariants.toLocaleString('es-VE')} Variantes Activas ·{' '}
                {catalogStats.uniqueMicroSkills.toLocaleString('es-VE')} Micro-Habilidades
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                <Layers className="w-3.5 h-3.5" />
                Fuente: {catalogStats.activeSourcePack.title}
              </span>
            </div>

            <h3 className="text-xl font-bold text-slate-900 font-display tracking-tight">
              Centro de Dominio Procedural, Laboratorios & Quiz Configurable
            </h3>
            <p className="text-xs text-slate-500">
              Elige tema, subtema y cantidad de preguntas ({questionCount}), entrena con laboratorios interactivos o realiza un quiz con explicaciones paso a paso al final.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => handleSelectMode('QUIZ_EXAM')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-soft-sm active:scale-[0.98] ${
                practiceMode === 'QUIZ_EXAM'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Quiz Explicación al Final ({questionCount})</span>
            </button>

            <button
              onClick={handleLaunchTimedDrill}
              className="px-4 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-xs font-bold transition-all flex items-center gap-2 shadow-soft-sm active:scale-[0.98]"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Simulacro Cronometrado ({questionCount})</span>
            </button>

            <ShareQuizButton
              descriptor={{
                kind: 'PROCEDURAL',
                domain: activeDomain,
                count: questionCount,
                seed: sessionSeed,
                difficulty: difficultyFilter === 'ALL' ? undefined : difficultyFilter,
                subtopic: subtopicFilter === 'ALL' ? undefined : subtopicFilter,
              }}
              shareTitle={`Quiz ${currentDomainLabel} (${questionCount} preguntas)`}
              variant="light"
              showNativeShare
            />
          </div>
        </div>

        {/* Barra de Métricas SM-2 en vivo */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70">
            <p className="text-[11px] font-semibold text-slate-500">Dominio Global</p>
            <p className="text-xl font-extrabold text-slate-900 font-mono mt-0.5">
              {overview.globalMasteryScore}%
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70">
            <p className="text-[11px] font-semibold text-slate-500">Habilidades Dominadas</p>
            <p className="text-xl font-extrabold text-emerald-700 font-mono mt-0.5">
              {overview.masteredSkillsCount}
              <span className="text-xs font-normal text-slate-400">
                {' '}
                / {catalogStats.uniqueMicroSkills}
              </span>
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70">
            <p className="text-[11px] font-semibold text-slate-500">Intentos Registrados</p>
            <p className="text-xl font-extrabold text-slate-900 font-mono mt-0.5">
              {overview.totalAttempts}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70">
            <p className="text-[11px] font-semibold text-slate-500">Pendientes de Repaso</p>
            <p className="text-xl font-extrabold text-amber-600 font-mono mt-0.5">
              {overview.dueForReviewCount}
            </p>
          </div>
        </div>

        {/* Selector de Dominios */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => handleChangeDomain('ALL_DOMAINS')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-[0.98] ${
              activeDomain === 'ALL_DOMAINS'
                ? 'bg-[#0F52BA] text-white shadow-soft-sm'
                : 'bg-slate-100/80 hover:bg-slate-200/70 text-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Todos los Temas</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                activeDomain === 'ALL_DOMAINS' ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
              }`}
            >
              {catalogStats.totalVariants}
            </span>
          </button>

          {orderedTabs.map((tab) => {
            const isActive = activeDomain === tab.id;
            const count = catalogStats.byDomain[tab.id];
            return (
              <button
                key={tab.id}
                onClick={() => handleChangeDomain(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-[0.98] ${
                  isActive
                    ? 'bg-[#0F52BA] text-white shadow-soft-sm'
                    : 'bg-slate-100/80 hover:bg-slate-200/70 text-slate-700'
                }`}
              >
                {renderDomainIcon(tab.id)}
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Configurador de Subtema, Dificultad y Cantidad de Preguntas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 items-center">
          {/* Subtema específico */}
          <div className="lg:col-span-5 flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Subtema específico
            </label>
            <select
              value={subtopicFilter}
              onChange={(e) => handleChangeSubtopic(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0F52BA]"
            >
              <option value="ALL">
                Todos los subtemas (
                {activeDomain === 'ALL_DOMAINS'
                  ? catalogStats.totalVariants
                  : catalogStats.byDomain[activeDomain]}{' '}
                variantes)
              </option>
              {availableSubtopics.map((item) => (
                <option key={item.subtopic} value={item.subtopic}>
                  {item.subtopic} ({item.count})
                </option>
              ))}
            </select>
          </div>

          {/* Dificultad */}
          <div className="lg:col-span-3 flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Nivel
            </label>
            <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  onClick={() => handleChangeDifficulty(diff)}
                  className={`flex-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    difficultyFilter === diff
                      ? 'bg-[#0F52BA] text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {diff === 'ALL' ? 'Todas' : diff}
                </button>
              ))}
            </div>
          </div>

          {/* Selector de Cantidad de Preguntas */}
          <div className="lg:col-span-4 flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Preguntas del lote / quiz
            </label>
            <div className="flex flex-wrap items-center gap-1">
              {QUESTION_COUNT_PRESETS.map((n) => (
                <button
                  key={n}
                  onClick={() => handleChangeQuestionCount(n)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-all ${
                    questionCount === n && !retryPool
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {n}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={100}
                value={questionCount}
                onChange={(e) => handleChangeQuestionCount(Number(e.target.value))}
                aria-label="Cantidad personalizada de preguntas"
                className="w-14 px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-mono font-bold text-slate-900 text-center focus:outline-none focus:border-[#0F52BA]"
              />
            </div>
          </div>
        </div>

        {/* Selector de Modalidad de Entrenamiento + Recursos Interactivos */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => handleSelectMode('GUIDED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                practiceMode === 'GUIDED'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Adaptativo Guiado</span>
            </button>

            <button
              onClick={() => handleSelectMode('QUIZ_EXAM')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                practiceMode === 'QUIZ_EXAM'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Modo Quiz (Explicación al Final)</span>
            </button>

            <button
              onClick={() => handleSelectMode('DIRECT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                practiceMode === 'DIRECT'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Escritura Directa</span>
            </button>

            <button
              onClick={() => handleSelectMode('FLASH')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                practiceMode === 'FLASH'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              <span>Ráfaga Flash</span>
            </button>

            {/* Recursos Interactivos por Área */}
            {isChemDomain && (
              <>
                <button
                  onClick={() => handleSelectMode('ION_BUILDER')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'ION_BUILDER'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <Atom className="w-3.5 h-3.5" />
                  <span>Constructor Iónico Interactivo</span>
                </button>
                <button
                  onClick={() => handleSelectMode('DIAGNOSTIC_WORKSHOP')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'DIAGNOSTIC_WORKSHOP'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Diagnóstico Fórmulas UCV</span>
                </button>
                <button
                  onClick={() => handleSelectMode('CONVERSION_LAB')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'CONVERSION_LAB'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Laboratorio Conversiones S.I.</span>
                </button>
              </>
            )}

            {isMathDomain && (
              <>
                <button
                  onClick={() => handleSelectMode('INTERACTIVE_GRAPHER')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'INTERACTIVE_GRAPHER'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Graficador f(x) + Tangente</span>
                </button>
                <button
                  onClick={() => handleSelectMode('ALSON_GRAPHER')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'ALSON_GRAPHER'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Curvas Paso a Paso (Alson)</span>
                </button>
              </>
            )}

            {isPhysicsDomain && (
              <>
                <button
                  onClick={() => handleSelectMode('PHYSICS_ANIMATED_LAB')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'PHYSICS_ANIMATED_LAB'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Problemas Animados (Física)</span>
                </button>
                <button
                  onClick={() => handleSelectMode('PHYSICS_FORMULA_SHEET')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'PHYSICS_FORMULA_SHEET'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Guía de Fórmulas (Física)</span>
                </button>
                <button
                  onClick={() => handleSelectMode('VECTOR_LAB')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    practiceMode === 'VECTOR_LAB'
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-blue-50/70 hover:bg-blue-100/70 text-[#0F52BA] border border-blue-200/80'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Rotación de Ejes 32°</span>
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => resetFullSessionState(true)}
              title="Generar un nuevo lote aleatorio sin repetir los ejercicios recién vistos"
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-[#0F52BA] bg-blue-50/70 hover:bg-blue-100/80 border border-blue-200/80 flex items-center gap-1.5 transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Nuevos Ejercicios</span>
            </button>

            {overview.totalAttempts > 0 && (
              <button
                onClick={() => {
                  masteryEngineService.resetUserMasteryProgress(userId);
                  setProgressRevision((prev) => prev + 1);
                  setSeenVariantIds([]);
                  resetFullSessionState(false);
                }}
                className="text-[11px] font-semibold text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reiniciar métricas SM-2</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* INFORME FINAL DEL QUIZ (CUANDO SE FINALIZA)                           */}
      {/* ===================================================================== */}
      {completedQuizSummary ? (
        <QuizSummaryReview
          records={completedQuizSummary.records}
          elapsedSeconds={completedQuizSummary.elapsedSeconds}
          domainLabel={
            subtopicFilter === 'ALL'
              ? currentDomainLabel
              : `${currentDomainLabel} · ${subtopicFilter}`
          }
          onRetryIncorrect={(incorrect) => {
            setRetryPool(incorrect);
            setBatchIndex(0);
            setSessionRecords([]);
            setQuizDrafts({});
            setCompletedQuizSummary(null);
            sessionStartMsRef.current = Date.now();
            setPracticeMode('QUIZ_EXAM');
            resetExerciseState();
          }}
          onNewQuiz={() => {
            resetFullSessionState(true);
            setPracticeMode('QUIZ_EXAM');
          }}
          onBackToPractice={() => {
            resetFullSessionState();
            setPracticeMode('GUIDED');
          }}
        />
      ) : practiceMode === 'ION_BUILDER' && isChemDomain ? (
        <IonFormulaBuilderLab />
      ) : practiceMode === 'DIAGNOSTIC_WORKSHOP' && isChemDomain ? (
        <FormulaDiagnosticWorkshop />
      ) : practiceMode === 'CONVERSION_LAB' && isChemDomain ? (
        <UnitConversionLab />
      ) : practiceMode === 'INTERACTIVE_GRAPHER' && isMathDomain ? (
        <InteractiveFunctionGrapher />
      ) : practiceMode === 'ALSON_GRAPHER' && isMathDomain ? (
        <AlsonStepByStepGrapher />
      ) : practiceMode === 'VECTOR_LAB' && isPhysicsDomain ? (
        <VectorRotationLab />
      ) : practiceMode === 'PHYSICS_ANIMATED_LAB' && isPhysicsDomain ? (
        <AnimatedPhysicsProblemsLab />
      ) : practiceMode === 'PHYSICS_FORMULA_SHEET' && isPhysicsDomain ? (
        <PhysicsFormulaSheetModal mode="inline" />
      ) : currentExercise ? (
        /* ===================================================================== */
        /* TARJETA PRINCIPAL DE EJERCICIO ACTIVO (GUIADO / QUIZ / DIRECT / FLASH)*/
        /* ===================================================================== */
        <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-6">
          {/* Metadatos del ítem */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                {currentExercise.subtopic}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0F52BA] text-[11px] font-bold">
                {currentExercise.difficulty}
              </span>
              {retryPool && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold">
                  Repaso de falladas
                </span>
              )}
              <span className="text-[11px] font-mono text-slate-400">
                #{currentExercise.id}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {currentExercise.subject === 'Física' && (
                <button
                  type="button"
                  onClick={() => setShowPhysicsFormulaModal(true)}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#0F52BA] text-[11px] font-bold hover:bg-blue-100 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>Fórmulas Física</span>
                </button>
              )}

              {sessionRecords.length > 0 && practiceMode !== 'QUIZ_EXAM' && (
                <button
                  onClick={() => {
                    const elapsed = sessionStartMsRef.current
                      ? Math.max(1, Math.round((Date.now() - sessionStartMsRef.current) / 1000))
                      : sessionRecords.length * 10;
                    setCompletedQuizSummary({ records: sessionRecords, elapsedSeconds: elapsed });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold hover:bg-emerald-100 transition-colors"
                >
                  Ver explicaciones ({sessionRecords.length})
                </button>
              )}

              <span className="text-xs font-mono font-bold text-slate-500">
                Ítem {batchIndex + 1} de {activeBatch.length}
              </span>
            </div>
          </div>

          {/* Barra navegable en modo QUIZ_EXAM */}
          {practiceMode === 'QUIZ_EXAM' && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                {activeBatch.map((_, idx) => {
                  const isAnswered = Boolean(
                    quizDrafts[idx]?.selectedOptionId || quizDrafts[idx]?.selectedCoord
                  );
                  const isCurrent = idx === batchIndex;
                  return (
                    <button
                      key={idx}
                      onClick={() => setBatchIndex(idx)}
                      className={`w-7 h-7 rounded-lg text-[11px] font-mono font-bold transition-all ${
                        isCurrent
                          ? 'bg-[#0F52BA] text-white ring-2 ring-[#0F52BA]/30'
                          : isAnswered
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-white text-slate-500 border border-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-500">
                  {answeredQuizCount}/{activeBatch.length} respondidas
                </span>
                <button
                  onClick={handleFinishDeferredQuiz}
                  disabled={answeredQuizCount === 0}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold transition-all"
                >
                  Finalizar y Ver Explicaciones
                </button>
              </div>
            </div>
          )}

          <div
            className={`grid gap-6 items-start ${
              currentExercise.cartesianScene ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
            }`}
          >
            {/* Plano Cartesiano si la variante lo incluye */}
            {currentExercise.cartesianScene && (
              <div className="lg:col-span-6 space-y-3">
                <CartesianGraphCanvas
                  scene={currentExercise.cartesianScene}
                  selectedCoordinate={
                    practiceMode === 'QUIZ_EXAM'
                      ? quizDrafts[batchIndex]?.selectedCoord ?? null
                      : selectedCoord
                  }
                  disabled={Boolean(submissionState?.submitted)}
                  onSelectCoordinate={
                    currentExercise.interactionKind === 'CARTESIAN_INTERACTIVE'
                      ? (pt) => {
                          markSessionClockIfUnset();
                          if (practiceMode === 'QUIZ_EXAM') {
                            setQuizDrafts((prev) => ({
                              ...prev,
                              [batchIndex]: { ...prev[batchIndex], selectedCoord: pt },
                            }));
                          } else {
                            setSelectedCoord(pt);
                          }
                        }
                      : undefined
                  }
                />

                {practiceMode !== 'QUIZ_EXAM' &&
                  currentExercise.interactionKind === 'CARTESIAN_INTERACTIVE' &&
                  selectedCoord &&
                  !submissionState?.submitted && (
                    <button
                      onClick={handleVerifyCartesianPoint}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-xs font-bold transition-all active:scale-[0.98]"
                    >
                      Confirmar Punto ({selectedCoord.x}, {selectedCoord.y})
                    </button>
                  )}
              </div>
            )}

            {/* Enunciado y Respuestas */}
            <div
              className={`${
                currentExercise.cartesianScene ? 'lg:col-span-6' : 'max-w-3xl mx-auto w-full'
              } space-y-5`}
            >
              <div
                className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderLatex(currentExercise.promptText) }}
              />

              {currentExercise.featuredLatex && (
                <div
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-xl sm:text-2xl text-slate-900 overflow-x-auto"
                  dangerouslySetInnerHTML={{
                    __html: renderLatex(currentExercise.featuredLatex, true),
                  }}
                />
              )}

              {/* MODO RÁFAGA FLASH */}
              {practiceMode === 'FLASH' ? (
                <div className="space-y-4">
                  {!flashRevealed ? (
                    <button
                      onClick={() => setFlashRevealed(true)}
                      className="w-full py-4 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all active:scale-[0.99]"
                    >
                      Revelar Respuesta y Deducción
                    </button>
                  ) : (
                    <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0F52BA]">
                        Respuesta Exacta
                      </p>
                      <div className="text-base font-bold text-slate-900">
                        {(() => {
                          const correctOpt = currentExercise.options.find(
                            (o) => o.id === currentExercise.correctOptionId
                          );
                          if (!correctOpt) return null;
                          return correctOpt.latex ? (
                            <span
                              dangerouslySetInnerHTML={{
                                __html: renderLatex(correctOpt.latex, false),
                              }}
                            />
                          ) : (
                            <span>{correctOpt.text}</span>
                          );
                        })()}
                      </div>

                      {!submissionState?.submitted && (
                        <div className="grid grid-cols-2 gap-2.5 pt-2">
                          <button
                            onClick={() => handleFlashEvaluate(false)}
                            className="py-2.5 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all"
                          >
                            Aún me cuesta (Repasar)
                          </button>
                          <button
                            onClick={() => handleFlashEvaluate(true)}
                            className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all"
                          >
                            Lo dominé ✓
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : practiceMode === 'DIRECT' && canUseDirectInput ? (
                /* MODO ESCRITURA DIRECTA */
                <form onSubmit={handleSubmitDirectInput} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={directInputValue}
                      disabled={Boolean(submissionState?.submitted)}
                      onChange={(e) => setDirectInputValue(e.target.value)}
                      placeholder={
                        currentExercise.directInputPlaceholder ||
                        'Escribe tu respuesta exacta aquí...'
                      }
                      className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0F52BA] focus:ring-2 focus:ring-[#0F52BA]/15 disabled:bg-slate-50"
                    />
                    {!submissionState?.submitted && (
                      <button
                        type="submit"
                        className="px-5 py-3 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-xs font-bold transition-all active:scale-[0.98]"
                      >
                        Verificar
                      </button>
                    )}
                  </div>
                  {currentExercise.caseSensitiveFormula && (
                    <p className="text-[11px] text-slate-400">
                      Sensible a mayúsculas y minúsculas (ej. distingue Co de CO, Fe2O3).
                    </p>
                  )}
                </form>
              ) : (
                /* MODO SELECCIÓN MÚLTIPLE (GUIADO O QUIZ DIFERIDO) */
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentExercise.options.map((opt, idx) => {
                      const isQuiz = practiceMode === 'QUIZ_EXAM';
                      const activeDraftOpt = quizDrafts[batchIndex]?.selectedOptionId;
                      const isSelected = isQuiz
                        ? activeDraftOpt === opt.id
                        : selectedOptionId === opt.id;
                      const isCorrectOpt = opt.id === currentExercise.correctOptionId;
                      const submitted = !isQuiz && Boolean(submissionState?.submitted);

                      let btnStyle =
                        'bg-white border-slate-200/90 hover:border-[#0F52BA]/60 hover:bg-blue-50/30 text-slate-800';
                      if (isQuiz && isSelected) {
                        btnStyle =
                          'bg-blue-50 border-[#0F52BA] text-slate-900 ring-2 ring-[#0F52BA]/25';
                      } else if (submitted) {
                        if (isCorrectOpt) {
                          btnStyle =
                            'bg-emerald-50 border-emerald-400 text-emerald-900 ring-1 ring-emerald-300';
                        } else if (isSelected && !isCorrectOpt) {
                          btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                        } else {
                          btnStyle = 'bg-slate-50/60 border-slate-200/70 text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          disabled={submitted}
                          onClick={() => handleAnswerOption(opt.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 active:scale-[0.99] ${btnStyle}`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-mono font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="text-xs sm:text-sm font-semibold overflow-x-auto">
                            {opt.latex ? (
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: renderLatex(opt.latex, false),
                                }}
                              />
                            ) : (
                              <span>{opt.text}</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Controles de navegación en Modo QUIZ_EXAM */}
                  {practiceMode === 'QUIZ_EXAM' && (
                    <div className="flex items-center justify-between pt-2">
                      <button
                        onClick={() => setBatchIndex((prev) => Math.max(0, prev - 1))}
                        disabled={batchIndex === 0}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 text-xs font-bold flex items-center gap-1"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Anterior</span>
                      </button>

                      {batchIndex + 1 < activeBatch.length ? (
                        <button
                          onClick={() => setBatchIndex((prev) => prev + 1)}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1"
                        >
                          <span>Siguiente</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          onClick={handleFinishDeferredQuiz}
                          disabled={answeredQuizCount === 0}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Finalizar Quiz y Ver Explicaciones</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* RETROALIMENTACIÓN Y DESARROLLO PASO A PASO (MODO INMEDIATO) */}
              {practiceMode !== 'QUIZ_EXAM' && submissionState?.submitted && (
                <div
                  className={`p-4 rounded-2xl border space-y-3 ${
                    submissionState.isCorrect
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-rose-50/70 border-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {submissionState.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-bold ${
                          submissionState.isCorrect ? 'text-emerald-900' : 'text-rose-900'
                        }`}
                      >
                        {submissionState.feedbackText}
                      </span>
                    </div>

                    <button
                      onClick={handleNextExercise}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1 transition-all shrink-0"
                    >
                      <span>
                        {batchIndex + 1 < activeBatch.length
                          ? 'Siguiente'
                          : 'Ver Resumen Final'}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div
                    className="text-xs text-slate-700 leading-relaxed space-y-1"
                    dangerouslySetInnerHTML={{
                      __html: renderLatex(currentExercise.explanationText, false),
                    }}
                  />

                  {currentExercise.stepByStepLatex.length > 0 && (
                    <div className="p-3 rounded-xl bg-white/80 border border-slate-200/70 space-y-1.5">
                      {currentExercise.stepByStepLatex.map((stepLatex, sIdx) => (
                        <div
                          key={sIdx}
                          className="text-xs text-slate-800 overflow-x-auto"
                          dangerouslySetInnerHTML={{
                            __html: renderLatex(stepLatex, false),
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="app-card p-8 bg-white border border-slate-200/80 rounded-3xl text-center text-xs text-slate-500">
          No hay variantes disponibles para el filtro seleccionado. Prueba seleccionar &quot;Todas&quot; las dificultades o subtemas.
        </div>
      )}

      {/* Puntos Débiles detectados por SM-2 */}
      {overview.weakestSkills.length > 0 && (
        <div className="app-card p-5 bg-white border border-slate-200/80 rounded-2xl space-y-3">
          <p className="text-xs font-bold text-slate-800">
            Micro-habilidades prioritarias para reforzar (SM-2)
          </p>
          <div className="flex flex-wrap gap-2">
            {overview.weakestSkills.map((sk) => (
              <span
                key={sk.microSkillId}
                className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold"
              >
                {sk.subtopic} ({sk.masteryScore}%)
              </span>
            ))}
          </div>
        </div>
      )}
      {showPhysicsFormulaModal && (
        <PhysicsFormulaSheetModal
          mode="modal"
          onClose={() => setShowPhysicsFormulaModal(false)}
        />
      )}
    </div>
  );
};
