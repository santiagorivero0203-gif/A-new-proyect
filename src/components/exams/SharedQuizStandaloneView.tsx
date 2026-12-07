/**
 * ==============================================================================
 * EJECUTOR INDEPENDIENTE DE QUIZZES COMPARTIDOS POR ENLACE DIRECTO
 * ==============================================================================
 * Permite abrir y resolver cualquier quiz compartido (?quiz=, ?pquiz=, ?guideQuiz=,
 * ?subjectQuiz=, ?ucvQuiz=) sin requerir inicio de sesión previo:
 * - Pantalla Intro: metadatos, cantidad ajustable de preguntas y botón Compartir.
 * - Ejecución: usa ExamRunner con gráficas interactivas y fórmulas KaTeX.
 * - Informe Final: genera ExamReport con nota /20, explicaciones paso a paso
 *   y botón para reintentar exclusivamente las preguntas falladas.
 * ==============================================================================
 */

import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpenCheck, Clock, Layers, Play } from 'lucide-react';
import type {
  ExamConfig,
  ExamReport,
  ExamSessionState,
  Question,
} from '../../types/exam.types';
import type { ResolvedSharedQuiz } from '../../utils/quizShareLinks';
import { ShareQuizButton } from '../common/ShareQuizButton';
import { ExamRunner } from './ExamRunner';
import { ExamResultsReport } from './ExamResultsReport';

interface SharedQuizStandaloneViewProps {
  sharedQuiz: ResolvedSharedQuiz;
  isAuthenticated: boolean;
  onExitSharedMode: () => void;
  onLaunchInAppSimulator?: (config: ExamConfig, questions: Question[]) => void;
}

/**
 * Construye un reporte pedagógico completo al finalizar una sesión local compartida.
 */
function buildLocalExamReport(
  title: string,
  subject: string,
  questions: Question[],
  userAnswers: Record<string, string>,
  timeTakenSeconds: number
): ExamReport {
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let unansweredAnswers = 0;

  const breakdownByTopic: Record<string, { total: number; correct: number }> = {};
  const breakdownBySubject: Record<string, { total: number; correct: number }> = {};

  for (const q of questions) {
    const selected = userAnswers[q.id];
    const isCorrect = selected === q.correctOptionId;

    if (!selected) {
      unansweredAnswers += 1;
    } else if (isCorrect) {
      correctAnswers += 1;
    } else {
      incorrectAnswers += 1;
    }

    if (!breakdownByTopic[q.topic]) {
      breakdownByTopic[q.topic] = { total: 0, correct: 0 };
    }
    breakdownByTopic[q.topic].total += 1;
    if (isCorrect) breakdownByTopic[q.topic].correct += 1;

    if (!breakdownBySubject[q.subject]) {
      breakdownBySubject[q.subject] = { total: 0, correct: 0 };
    }
    breakdownBySubject[q.subject].total += 1;
    if (isCorrect) breakdownBySubject[q.subject].correct += 1;
  }

  const totalQuestions = questions.length;
  const percentage =
    totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const score =
    totalQuestions > 0 ? Number(((correctAnswers / totalQuestions) * 20).toFixed(1)) : 0;

  return {
    examTitle: title,
    subject,
    score,
    percentage,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    unansweredAnswers,
    timeTakenSeconds: Math.max(1, timeTakenSeconds),
    breakdownByTopic,
    breakdownBySubject,
    questions,
    userAnswers,
    completedAt: new Date().toISOString(),
  };
}

/**
 * Vista autocontenida para resolver cualquier quiz desde su enlace directo compartido.
 */
export const SharedQuizStandaloneView: React.FC<SharedQuizStandaloneViewProps> = ({
  sharedQuiz,
  isAuthenticated,
  onExitSharedMode,
  onLaunchInAppSimulator,
}) => {
  const [phase, setPhase] = useState<'INTRO' | 'RUNNING' | 'RESULTS'>('INTRO');
  const [selectedLimit, setSelectedLimit] = useState<number>(sharedQuiz.questions.length);

  const [session, setSession] = useState<ExamSessionState>(() => ({
    status: 'CONFIG',
    config: {
      mode: 'CUSTOM',
      title: sharedQuiz.title,
      totalQuestions: sharedQuiz.questions.length,
      timeLimitSeconds: sharedQuiz.durationMinutes * 60,
      allowPause: true,
      shuffleQuestions: false,
    },
    questions: sharedQuiz.questions,
    currentIndex: 0,
    userAnswers: {},
    flaggedQuestions: {},
    secondsRemaining: sharedQuiz.durationMinutes * 60,
    isPaused: false,
    startedAt: '',
  }));

  const [report, setReport] = useState<ExamReport | null>(null);

  const startLocalQuiz = (customList?: Question[], customTitle?: string) => {
    const activeList =
      customList && customList.length > 0
        ? customList
        : sharedQuiz.questions.slice(
            0,
            Math.max(1, Math.min(selectedLimit, sharedQuiz.questions.length))
          );
    const totalSecs = Math.max(activeList.length * 2 * 60, 10 * 60);

    setReport(null);
    setSession({
      status: 'IN_PROGRESS',
      config: {
        mode: 'CUSTOM',
        title: customTitle || sharedQuiz.title,
        totalQuestions: activeList.length,
        timeLimitSeconds: totalSecs,
        allowPause: true,
        shuffleQuestions: false,
      },
      questions: activeList,
      currentIndex: 0,
      userAnswers: {},
      flaggedQuestions: {},
      secondsRemaining: totalSecs,
      isPaused: false,
      startedAt: new Date().toISOString(),
    });
    setPhase('RUNNING');
  };

  const finalizeCurrentSession = (targetSession: ExamSessionState) => {
    const elapsed =
      targetSession.config.timeLimitSeconds - targetSession.secondsRemaining;
    const generated = buildLocalExamReport(
      targetSession.config.title,
      sharedQuiz.subjectLabel,
      targetSession.questions,
      targetSession.userAnswers,
      elapsed
    );
    setReport(generated);
    setPhase('RESULTS');
  };

  // Temporizador limpio sin llamadas síncronas a setState en el cuerpo del efecto
  useEffect(() => {
    if (phase !== 'RUNNING' || session.isPaused) return;

    const timer = setInterval(() => {
      setSession((prev) => {
        if (prev.secondsRemaining <= 1) {
          clearInterval(timer);
          const finishedSession = { ...prev, secondsRemaining: 0 };
          const elapsed = finishedSession.config.timeLimitSeconds;
          setReport(
            buildLocalExamReport(
              finishedSession.config.title,
              sharedQuiz.subjectLabel,
              finishedSession.questions,
              finishedSession.userAnswers,
              elapsed
            )
          );
          setPhase('RESULTS');
          return finishedSession;
        }
        return { ...prev, secondsRemaining: prev.secondsRemaining - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, session.isPaused, sharedQuiz.subjectLabel]);

  const distinctTopics = Array.from(
    new Set(sharedQuiz.questions.map((q) => q.topic).filter(Boolean))
  );
  const effectivePreviewCount = Math.max(
    1,
    Math.min(selectedLimit, sharedQuiz.questions.length)
  );
  const countOptions = Array.from(
    new Set(
      [10, 15, 20, 30].filter((n) => n < sharedQuiz.questions.length).concat(sharedQuiz.questions.length)
    )
  ).sort((a, b) => a - b);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      {/* Barra superior minimalista */}
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center justify-center shadow-soft-sm">
            CP
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-none">
              Centro de Productividad Estudiantil
            </p>
            <p className="text-[11px] text-slate-500 font-mono mt-1 leading-none">
              Quiz Compartido · Acceso Directo
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ShareQuizButton
            descriptor={sharedQuiz.descriptor}
            shareTitle={sharedQuiz.title}
            variant="light"
            showNativeShare
          />
          <button
            type="button"
            onClick={onExitSharedMode}
            className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isAuthenticated ? 'Volver a la app' : 'Ir al portal'}</span>
          </button>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="max-w-4xl mx-auto">
        {phase === 'INTRO' && (
          <div className="app-card p-6 sm:p-8 bg-white border border-slate-200/90 shadow-soft rounded-3xl space-y-6">
            <div className="space-y-3 pb-5 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200 text-xs font-bold">
                  {sharedQuiz.badge}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-mono font-semibold">
                  {sharedQuiz.questions.length} preguntas disponibles
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-mono">
                  <Clock className="w-3 h-3" />
                  ~{Math.max(10, effectivePreviewCount * 2)} min
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display tracking-tight">
                {sharedQuiz.title}
              </h1>
              <p className="text-sm text-slate-500">{sharedQuiz.subtitle}</p>
            </div>

            {/* Temas incluidos */}
            {distinctTopics.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#0F52BA]" />
                  <span>Temas evaluados</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {distinctTopics.slice(0, 10).map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Selector de cantidad de preguntas si hay más de 5 */}
            {sharedQuiz.questions.length > 5 && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    ¿Cuántas preguntas quieres responder?
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Puedes realizar el quiz completo o un lote rápido. Al terminar verás tu nota y todas las explicaciones.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {countOptions.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSelectedLimit(n)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                        selectedLimit === n
                          ? 'bg-[#0F52BA] text-white shadow-soft-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {n === sharedQuiz.questions.length ? `Todas (${n})` : n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Garantía pedagógica */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-3">
              <BookOpenCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 space-y-1">
                <p className="font-bold">Explicaciones completas y gráficas al terminar</p>
                <p className="text-emerald-800/90 leading-relaxed">
                  Al finalizar el quiz obtendrás tu calificación sobre 20 puntos, desglose por tema, la solución explicada paso a paso de cada pregunta y la opción de reintentar únicamente tus errores.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => startLocalQuiz()}
                className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-soft transition-all active:scale-[0.98] cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Comenzar Quiz ({effectivePreviewCount} Preguntas)</span>
              </button>

              {isAuthenticated && onLaunchInAppSimulator && (
                <button
                  type="button"
                  onClick={() =>
                    onLaunchInAppSimulator(
                      {
                        mode: 'CUSTOM',
                        title: sharedQuiz.title,
                        totalQuestions: effectivePreviewCount,
                        timeLimitSeconds: Math.max(effectivePreviewCount * 2 * 60, 10 * 60),
                        allowPause: true,
                        shuffleQuestions: false,
                      },
                      sharedQuiz.questions.slice(0, effectivePreviewCount)
                    )
                  }
                  className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
                >
                  Abrir en mi Simulador con historial
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'RUNNING' && (
          <ExamRunner
            session={session}
            onSelectAnswer={(qId, optId) =>
              setSession((prev) => ({
                ...prev,
                userAnswers: { ...prev.userAnswers, [qId]: optId },
              }))
            }
            onToggleFlag={(qId) =>
              setSession((prev) => ({
                ...prev,
                flaggedQuestions: {
                  ...prev.flaggedQuestions,
                  [qId]: !prev.flaggedQuestions[qId],
                },
              }))
            }
            onGoToIndex={(idx) =>
              setSession((prev) => ({
                ...prev,
                currentIndex: Math.max(0, Math.min(idx, prev.questions.length - 1)),
              }))
            }
            onNext={() =>
              setSession((prev) => ({
                ...prev,
                currentIndex: Math.min(prev.currentIndex + 1, prev.questions.length - 1),
              }))
            }
            onPrev={() =>
              setSession((prev) => ({
                ...prev,
                currentIndex: Math.max(prev.currentIndex - 1, 0),
              }))
            }
            onTogglePause={() =>
              setSession((prev) => ({ ...prev, isPaused: !prev.isPaused }))
            }
            onFinish={() => finalizeCurrentSession(session)}
          />
        )}

        {phase === 'RESULTS' && report && (
          <ExamResultsReport
            report={report}
            onRetake={() => startLocalQuiz(session.questions, session.config.title)}
            onRetryIncorrect={(failed) =>
              startLocalQuiz(
                failed,
                `Repaso de Errores (${failed.length}): ${sharedQuiz.title}`
              )
            }
            onNewExam={() => setPhase('INTRO')}
          />
        )}
      </div>
    </div>
  );
};

