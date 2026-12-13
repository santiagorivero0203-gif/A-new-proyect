import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useExam } from '../../context/ExamContext';
import { ExamRunner } from './ExamRunner';
import { ExamResultsReport } from './ExamResultsReport';
import { LayersIcon, PlayIcon, AtomIcon } from '../common/Icons';
import { UCV_EXAM_BANK, UCV_CURRICULUM_MODULES } from '../../data/ucv_intro_course_data';
import { PROFILE_TAILORED_EXAMS, getQuestionsForTailoredExam } from '../../lib/questionBank';
import {
  ALL_ANDRES_QUESTIONS,
  ANDRES_INTEGRAL_EXAM_QUESTIONS,
  ANDRES_TAILORED_EXAMS,
} from '../../data/andres_curriculum_hub';
import {
  getWrittenExamsForProfile,
  getWrittenExamForTailoredExam,
} from '../../data/writtenExams';
import type { WrittenExamDocument } from '../../types/writtenExamDocument.types';
import { WrittenExamDocumentModal } from './WrittenExamDocumentModal';
import { exportWrittenExamToPdf } from '../../utils/writtenExamExporter';
import type { AcademicSubject, ExamConfig, Question } from '../../types/exam.types';
import { MasteryPracticeStudio } from '../academic/mastery/MasteryPracticeStudio';
import { masteryEngineService } from '../../services/masteryEngine/index';
import { ALL_MAFE_QUESTIONS } from '../../data/mafe_curriculum_hub';
import { ShareQuizButton } from '../common/ShareQuizButton';

interface SimulatorEngineProps {
  initialConfig?: ExamConfig | null;
  initialQuestions?: Question[] | null;
  onClearInitial?: () => void;
}

export const SimulatorEngine: React.FC<SimulatorEngineProps> = ({
  initialConfig,
  initialQuestions,
  onClearInitial,
}) => {
  const {
    session,
    report,
    recoverableSession,
    resumeRecoveredSession,
    discardRecoveredSession,
    startExam,
    selectAnswer,
    toggleFlagQuestion,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    togglePause,
    finishExam,
    resetExam,
  } = useExam();

  const { academicProfile, user } = useAuth();
  const currentProfileId:
    | 'santiago_fisica_ucv'
    | 'andres_bachillerato_1'
    | 'mafe_diseno_ucab'
    | 'prima_bachillerato_5' =
    academicProfile || user?.academic_profile || 'santiago_fisica_ucv';
  const isAndres = currentProfileId === 'andres_bachillerato_1';
  const isMafe = currentProfileId === 'mafe_diseno_ucab';
  const isSantiago = currentProfileId === 'santiago_fisica_ucv';
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<AcademicSubject | 'TODAS'>('TODAS');
  const [selectedUcvModuleId, setSelectedUcvModuleId] = useState<string>(UCV_CURRICULUM_MODULES[0].id);
  const [santiagoViewMode, setSantiagoViewMode] = useState<'PROCEDURAL_STUDIO' | 'EXAM_CATALOG'>(
    'PROCEDURAL_STUDIO'
  );
  const [customQuizCount, setCustomQuizCount] = useState<number>(15);
  const [tailoredQuestionLimit, setTailoredQuestionLimit] = useState<'FULL' | number>('FULL');
  const [selectedWrittenExamDoc, setSelectedWrittenExamDoc] = useState<WrittenExamDocument | null>(null);

  useEffect(() => {
    if (initialConfig) {
      const questionsToUse =
        initialQuestions && initialQuestions.length > 0
          ? initialQuestions
          : initialConfig.customQuestions && initialConfig.customQuestions.length > 0
          ? initialConfig.customQuestions
          : undefined;
      startExam(initialConfig, questionsToUse);
      if (onClearInitial) onClearInitial();
    }
  }, [initialConfig, initialQuestions, startExam, onClearInitial]);

  if (session.status === 'IN_PROGRESS') {
    return (
      <ExamRunner
        session={session}
        onSelectAnswer={selectAnswer}
        onToggleFlag={toggleFlagQuestion}
        onGoToIndex={goToQuestion}
        onNext={nextQuestion}
        onPrev={prevQuestion}
        onTogglePause={togglePause}
        onFinish={finishExam}
      />
    );
  }

  if (session.status === 'FINISHED' && report) {
    return (
      <ExamResultsReport
        report={report}
        onRetake={() => startExam(session.config, session.questions)}
        onRetryIncorrect={(failedQuestions) =>
          startExam(
            {
              ...session.config,
              title: `Repaso de Errores (${failedQuestions.length}): ${session.config.title}`,
              totalQuestions: failedQuestions.length,
              shuffleQuestions: false,
            },
            failedQuestions
          )
        }
        onNewExam={resetExam}
      />
    );
  }

  // VISTA EXCLUSIVA Y AISLADA PARA MARÍA FERNANDA VALDERRAMA (DISEÑO INTEGRAL UCAB)
  if (isMafe) {
    const mafeExams = PROFILE_TAILORED_EXAMS.filter((ex) => ex.profileId === 'mafe_diseno_ucab');
    const mafeWrittenDocs = getWrittenExamsForProfile('mafe_diseno_ucab');

    return (
      <div className="space-y-8 max-w-6xl mx-auto animate-fadeIn">
        {/* Banner de Recuperación de Sesión */}
        {recoverableSession && (
          <div className="p-5 rounded-3xl bg-rose-50/70 border-2 border-rose-300 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-900 font-sans">
                  Sesión de evaluación pendiente por finalizar
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-sans">
                Tienes un quiz en pausa: <strong>{recoverableSession.config.title}</strong> con{' '}
                <strong>{Object.keys(recoverableSession.userAnswers).length}</strong> de{' '}
                <strong>{recoverableSession.questions.length}</strong> preguntas respondidas.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={discardRecoveredSession}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                Descartar
              </button>
              <button
                onClick={resumeRecoveredSession}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-soft-sm transition-all cursor-pointer"
              >
                Retomar Quiz →
              </button>
            </div>
          </div>
        )}

        {/* Cabecera Editorial UCAB Diseño Integral */}
        <div className="pb-4 border-b border-slate-200/80 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold mb-2">
              Escuela de Diseño Integral UCAB · María Fernanda Valderrama
            </span>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">
              Quizzes &amp; Evaluaciones de Diseño (100% Aislado)
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Historia del Diseño Moderno (1890–1980), Teoría del Diseño, Color y Matemática Aplicada al Diseño, con link compartible y explicación completa al finalizar.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const effectiveCount = Math.min(customQuizCount, ALL_MAFE_QUESTIONS.length);
              startExam(
                {
                  mode: 'UNIVERSITY_EXAM',
                  title: `Simulacro General Diseño UCAB (${effectiveCount} Preguntas)`,
                  totalQuestions: effectiveCount,
                  timeLimitSeconds: Math.max(effectiveCount * 90, 20 * 60),
                  allowPause: true,
                  shuffleQuestions: true,
                  subject: 'Diseño',
                },
                ALL_MAFE_QUESTIONS
              );
            }}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-soft flex items-center gap-2 transition-all active:scale-95 shrink-0 cursor-pointer"
          >
            <PlayIcon className="w-3.5 h-3.5 text-white" />
            <span>Simulacro General Diseño ({Math.min(customQuizCount, ALL_MAFE_QUESTIONS.length)} Pregs)</span>
          </button>
        </div>

        {/* Selector de Cantidad de Preguntas Personalizada */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-soft-xs flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-slate-900">
              Cantidad de preguntas por evaluación / quiz
            </p>
            <p className="text-[11px] text-slate-500">
              Elige cuántas preguntas quieres practicar en cualquiera de tus cátedras o deja &quot;Completo&quot;.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['FULL', 5, 10, 15, 20, 35] as const).map((opt) => (
              <button
                key={String(opt)}
                type="button"
                onClick={() => {
                  setTailoredQuestionLimit(opt);
                  if (typeof opt === 'number') setCustomQuizCount(opt);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                  tailoredQuestionLimit === opt
                    ? 'bg-rose-600 text-white shadow-soft-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {opt === 'FULL' ? 'Completo' : `${opt} Pregs`}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={ALL_MAFE_QUESTIONS.length}
              value={customQuizCount}
              onChange={(e) => {
                const val = Math.max(1, Math.min(ALL_MAFE_QUESTIONS.length, Number(e.target.value) || 10));
                setCustomQuizCount(val);
                setTailoredQuestionLimit(val);
              }}
              aria-label="Cantidad personalizada de preguntas para Diseño"
              className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-mono font-bold text-center text-slate-900"
            />
          </div>
        </div>

        {/* Quizzes y Modelos Calibrados de Diseño UCAB */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mafeExams.map((ex) => {
            const effectiveLimit =
              tailoredQuestionLimit === 'FULL'
                ? ex.questionCount
                : Math.min(tailoredQuestionLimit, ex.questionCount);
            return (
              <div
                key={ex.id}
                className="p-5 rounded-3xl bg-white border border-rose-200/80 hover:border-rose-400 transition-all shadow-soft flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      {ex.badge} · {ex.questionCount} Reactivos
                    </span>
                    <span className="text-xs text-slate-400 font-mono">⏱️ {ex.durationMinutes} min</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 leading-snug">{ex.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{ex.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      const questions = getQuestionsForTailoredExam(ex);
                      startExam(
                        {
                          mode: 'UNIVERSITY_EXAM',
                          title: ex.title,
                          totalQuestions: Math.max(1, Math.min(effectiveLimit, questions.length)),
                          timeLimitSeconds: ex.durationMinutes * 60,
                          allowPause: true,
                          shuffleQuestions: tailoredQuestionLimit !== 'FULL',
                          subject: ex.targetSubject,
                        },
                        questions
                      );
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-soft-xs active:scale-95 cursor-pointer"
                  >
                    <PlayIcon className="w-3 h-3 text-white" />
                    <span>Iniciar Quiz ({effectiveLimit} Pregs)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const doc = getWrittenExamForTailoredExam(ex.id, ex.title, 'mafe_diseno_ucab');
                      if (doc) setSelectedWrittenExamDoc(doc);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
                    title="Ver Hoja Escrita en Blanco o Solucionario (100 pts)"
                  >
                    📄 100 pts
                  </button>

                  <ShareQuizButton
                    descriptor={{
                      kind: 'TAILORED',
                      examId: ex.id,
                      count: tailoredQuestionLimit === 'FULL' ? undefined : effectiveLimit,
                    }}
                    shareTitle={ex.title}
                    variant="light"
                    compact
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Hojas de Evaluación Escrita Exclusivas de Mafe (Solo PDF) */}
        {mafeWrittenDocs.length > 0 && (
          <div className="app-card p-6 rounded-3xl bg-white border border-rose-200/80 shadow-soft-sm space-y-4">
            <div className="space-y-1 border-b border-slate-100 pb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 font-mono">
                Hojas de Evaluación Escrita · 5 Partes · 100 Puntos (Solo PDF)
              </span>
              <h3 className="text-base font-bold text-slate-900">
                Guías Previas y Modelos Escritos de Diseño UCAB
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mafeWrittenDocs.map((doc) => {
                const totalItems = doc.parts.reduce((acc, p) => acc + p.items.length, 0);
                return (
                  <div
                    key={doc.id}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/90 hover:border-rose-300 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          {doc.subject}
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-700">
                          {totalItems} Ejercicios · 100 Pts
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{doc.unitTitle}</h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setSelectedWrittenExamDoc(doc)}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all text-center cursor-pointer"
                      >
                        👁️ Ver Hoja / Solucionario
                      </button>
                      <button
                        type="button"
                        onClick={() => exportWrittenExamToPdf(doc, false)}
                        className="py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0F52BA] text-xs font-bold transition-all cursor-pointer"
                        title="Imprimir o Guardar como PDF"
                      >
                        PDF Examen
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {selectedWrittenExamDoc && (
          <WrittenExamDocumentModal
            document={selectedWrittenExamDoc}
            availableDocuments={mafeWrittenDocs}
            onSelectDocument={(doc) => setSelectedWrittenExamDoc(doc)}
            onClose={() => setSelectedWrittenExamDoc(null)}
          />
        )}
      </div>
    );
  }

  // VISTA EXCLUSIVA Y CALIBRADA PARA ANDRÉS RIVERO (1ER AÑO DE BACHILLERATO)
  if (isAndres) {
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Banner de Recuperación de Sesión */}
        {recoverableSession && (
          <div className="p-5 rounded-3xl bg-blue-950/60 border-2 border-[#0070d1]/50 shadow-[0_4px_20px_rgba(0,112,209,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn text-white">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="text-sm font-bold text-white font-sans">
                  Sesión de examen en curso detectada
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Tienes una evaluación sin finalizar: <strong>{recoverableSession.config.title}</strong> con{' '}
                <strong>{Object.keys(recoverableSession.userAnswers).length}</strong> de{' '}
                <strong>{recoverableSession.questions.length}</strong> preguntas respondidas.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={discardRecoveredSession}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                Descartar
              </button>
              <button
                onClick={resumeRecoveredSession}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#00439c] to-[#0070d1] hover:from-[#003882] hover:to-[#005fb3] shadow-[0_0_15px_rgba(0,112,209,0.5)] transition-all flex items-center gap-1.5"
              >
                <span>Retomar donde lo dejé</span>
                <span>→</span>
              </button>
            </div>
          </div>
        )}

        {/* Encabezado PlayStation 5 / Gemini Dark */}
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#0a1128] via-[#0d1527] to-[#050811] border border-[#0070d1]/40 shadow-[0_8px_30px_rgba(0,112,209,0.18)] text-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-white/10 gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#0070d1]/20 text-[#38bdf8] border border-[#0070d1]/40 text-xs font-bold font-sans">
                <span>🎮</span>
                <span>Colegio Consolación · 1er Año Bachillerato · {ALL_ANDRES_QUESTIONS.length} Reactivos</span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight font-sans">
                Mis Exámenes y Pruebas de Práctica
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                {ANDRES_TAILORED_EXAMS.length} evaluaciones completas (de 14 a 36 preguntas cada una, {ALL_ANDRES_QUESTIONS.length} reactivos únicos en total) para todos los temas de tu cronograma escolar, con cronómetro y explicaciones paso a paso.
              </p>
            </div>

            <button
              onClick={() => {
                startExam(
                  {
                    mode: 'HIGH_SCHOOL_EXAM',
                    title: 'Gran Simulacro General 1er Año (Todas las 12 Unidades)',
                    totalQuestions: ANDRES_INTEGRAL_EXAM_QUESTIONS.length,
                    timeLimitSeconds: 60 * 60,
                    allowPause: true,
                    shuffleQuestions: true,
                  },
                  ANDRES_INTEGRAL_EXAM_QUESTIONS
                );
              }}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#00439c] to-[#0070d1] hover:from-[#003882] hover:to-[#005fb3] text-white text-xs font-bold transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(0,112,209,0.4)] active:scale-95 shrink-0 border border-[#38bdf8]/30 cursor-pointer"
            >
              <PlayIcon className="w-3.5 h-3.5 text-white" />
              <span>Simulacro General ({ANDRES_INTEGRAL_EXAM_QUESTIONS.length} Preguntas)</span>
            </button>
          </div>

          {/* Filtro por Materia para Andrés */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
            {[
              { id: 'TODAS', label: `Todas (${ANDRES_TAILORED_EXAMS.length})` },
              { id: 'Matemática', label: '📐 Matemática (3)' },
              { id: 'Biología', label: '🔬 Biología (2)' },
              { id: 'Física', label: '⚡ Física (2)' },
              { id: 'Castellano', label: '📖 Castellano & Fe (3)' },
              { id: 'Diseño', label: '💻 Diseño & Informática (2)' },
            ].map((subj) => (
              <button
                key={subj.id}
                onClick={() => setSelectedSubjectFilter(subj.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shrink-0 ${
                  selectedSubjectFilter === subj.id
                    ? 'bg-[#0070d1] text-white border-[#0070d1] shadow-[0_0_12px_rgba(0,112,209,0.5)] font-bold'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                {subj.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid de Exámenes de Andrés */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ANDRES_TAILORED_EXAMS.filter((ex) => {
            if (selectedSubjectFilter === 'TODAS') return true;
            if (ex.id === 'exam-andres-simulacro-integral') return false;
            return ex.targetSubject.toLowerCase() === selectedSubjectFilter.toLowerCase();
          }).map((ex) => (
            <div
              key={ex.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-blue-900/40 hover:border-[#0070d1] dark:hover:border-[#38bdf8] flex flex-col justify-between space-y-4 shadow-soft transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/80 text-[#0070d1] dark:text-[#38bdf8] border border-blue-200 dark:border-blue-800/40">
                    {ex.badge} • {ex.questionCount} Preguntas
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    ⏱️ {ex.durationMinutes} min
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {ex.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {ex.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => {
                    const questions = getQuestionsForTailoredExam(ex);
                    startExam(
                      {
                        mode: 'HIGH_SCHOOL_EXAM',
                        title: ex.title,
                        totalQuestions: Math.max(1, Math.min(ex.questionCount, questions.length || ex.questionCount)),
                        timeLimitSeconds: ex.durationMinutes * 60,
                        allowPause: true,
                        shuffleQuestions: true,
                        subject: ex.targetSubject,
                      },
                      questions
                    );
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#00439c] to-[#0070d1] hover:from-[#003882] hover:to-[#005fb3] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(0,112,209,0.35)] active:scale-95 cursor-pointer"
                >
                  <PlayIcon className="w-3.5 h-3.5 text-white" />
                  <span>Simulador ({ex.questionCount} Pregs)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const doc = getWrittenExamForTailoredExam(ex.id, ex.title, 'andres_bachillerato_1');
                    if (doc) setSelectedWrittenExamDoc(doc);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-blue-950/70 dark:hover:bg-blue-900/80 text-slate-900 dark:text-[#38bdf8] border border-slate-300 dark:border-blue-700/50 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  title="Abrir Guía de Estudio Previa y Evaluación Escrita (Formato Hoja de Examen 100 Pts)"
                >
                  <span>📄</span>
                  <span>Hoja Escrita (100 pts)</span>
                </button>
                <ShareQuizButton
                  descriptor={{ kind: 'TAILORED', examId: ex.id }}
                  shareTitle={ex.title}
                  variant="subtle"
                  compact
                />
              </div>
            </div>
          ))}
        </div>

        {/* SECCIÓN DE HOJAS DE EVALUACIÓN ESCRITA (5 PARTES / 100 PTS) PARA ANDRÉS */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#0d1527] border-2 border-blue-200 dark:border-[#0070d1]/50 shadow-soft space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0070d1] dark:text-[#38bdf8] border border-blue-200 dark:border-blue-800 text-xs font-bold">
                <span>📄</span>
                <span>Formato Oficial de Hoja de Examen · 5 Partes · 100 Puntos</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans">
                Guías de Estudio Previas y Evaluaciones Escritas Imprimibles (PDF / Word)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Documentos completos de 5 páginas con Resumen Lógico de Repaso, Contraste Clave, Casilla de Calificación (100 pts), Ejercicios de I a V Parte con líneas punteadas de procedimiento y Solucionario Oficial.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {getWrittenExamsForProfile('andres_bachillerato_1').map((doc) => {
              const itemCount = doc.parts.reduce((acc, p) => acc + p.items.length, 0);
              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl bg-slate-50/90 dark:bg-[#111c35] border border-slate-200 dark:border-blue-900/50 flex flex-col justify-between space-y-3 hover:border-[#0070d1] transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-300">
                        {doc.subject}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        {itemCount} Ejercicios · 100 pts
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {doc.unitTitle}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedWrittenExamDoc(doc)}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-[#0070d1] hover:bg-[#005fb3] text-white text-[11px] font-bold transition-all text-center cursor-pointer"
                    >
                      👁️ Ver Examen / Solucionario
                    </button>
                    <button
                      type="button"
                      onClick={() => exportWrittenExamToPdf(doc, false)}
                      className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-[11px] font-bold transition-all cursor-pointer"
                      title="Imprimir o Guardar PDF de la Hoja de Examen"
                    >
                      PDF
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cuestionario Dinámico por Materia para Andrés */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-blue-900/40 shadow-soft space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans">
                Entrenamiento Aleatorio por Materia
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Genera sesiones aleatorias de 12 o 24 preguntas combinando todo el banco de reactivos de la materia seleccionada.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {selectedSubjectFilter === 'TODAS'
                ? `Banco activo: ${ALL_ANDRES_QUESTIONS.length} preguntas de todas tus materias`
                : `Banco activo de ${selectedSubjectFilter}: ${
                    ALL_ANDRES_QUESTIONS.filter(
                      (q) => q.subject.toLowerCase() === selectedSubjectFilter.toLowerCase()
                    ).length
                  } preguntas`}
            </span>
            <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
              <button
                onClick={() => {
                  const pool =
                    selectedSubjectFilter === 'TODAS'
                      ? ALL_ANDRES_QUESTIONS
                      : ALL_ANDRES_QUESTIONS.filter(
                          (q) => q.subject.toLowerCase() === selectedSubjectFilter.toLowerCase()
                        );
                  startExam(
                    {
                      mode: 'QUICK_PRACTICE',
                      title:
                        selectedSubjectFilter === 'TODAS'
                          ? 'Quiz de Repaso (12 Preguntas): Todas mis materias'
                          : `Quiz de Repaso (12 Preguntas): ${selectedSubjectFilter}`,
                      subject: selectedSubjectFilter === 'TODAS' ? undefined : (selectedSubjectFilter as any),
                      totalQuestions: Math.min(12, pool.length || 12),
                      timeLimitSeconds: 20 * 60,
                      allowPause: true,
                      shuffleQuestions: true,
                    },
                    pool
                  );
                }}
                className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black dark:bg-[#131d36] dark:hover:bg-[#1a2747] text-white text-xs font-bold transition-all border border-transparent dark:border-blue-800/40 cursor-pointer"
              >
                Quiz de Repaso (12 Preguntas)
              </button>
              <button
                onClick={() => {
                  const pool =
                    selectedSubjectFilter === 'TODAS'
                      ? ALL_ANDRES_QUESTIONS
                      : ALL_ANDRES_QUESTIONS.filter(
                          (q) => q.subject.toLowerCase() === selectedSubjectFilter.toLowerCase()
                        );
                  startExam(
                    {
                      mode: 'HIGH_SCHOOL_EXAM',
                      title:
                        selectedSubjectFilter === 'TODAS'
                          ? 'Maratón de Práctica (24 Preguntas): Todas mis materias'
                          : `Maratón de Práctica (24 Preguntas): ${selectedSubjectFilter}`,
                      subject: selectedSubjectFilter === 'TODAS' ? undefined : (selectedSubjectFilter as any),
                      totalQuestions: Math.min(24, pool.length || 24),
                      timeLimitSeconds: 40 * 60,
                      allowPause: true,
                      shuffleQuestions: true,
                    },
                    pool
                  );
                }}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#00439c] to-[#0070d1] hover:from-[#003882] hover:to-[#005fb3] text-white text-xs font-bold transition-all border border-[#38bdf8]/30 cursor-pointer shadow-[0_0_12px_rgba(0,112,209,0.3)]"
              >
                Práctica Intensiva (24 Preguntas)
              </button>
            </div>
          </div>
        </div>

        {selectedWrittenExamDoc && (
          <WrittenExamDocumentModal
            document={selectedWrittenExamDoc}
            availableDocuments={getWrittenExamsForProfile(selectedWrittenExamDoc.profileId)}
            onSelectDocument={(doc) => setSelectedWrittenExamDoc(doc)}
            onClose={() => setSelectedWrittenExamDoc(null)}
          />
        )}
      </div>
    );
  }

  // Vista de Selección de Evaluaciones
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Banner de Recuperación de Sesión tras Caída de Red o Recarga */}
      {recoverableSession && (
        <div className="p-5 rounded-3xl bg-blue-50/70 border-2 border-[#0F52BA]/30 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-900 font-sans">
                Sesión de examen en curso detectada
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              Tienes una evaluación sin finalizar: <strong>{recoverableSession.config.title}</strong> con{' '}
              <strong>{Object.keys(recoverableSession.userAnswers).length}</strong> de{' '}
              <strong>{recoverableSession.questions.length}</strong> preguntas respondidas.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={discardRecoveredSession}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
            >
              Descartar
            </button>
            <button
              onClick={resumeRecoveredSession}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0F52BA] hover:bg-[#0c4194] shadow-soft-sm transition-all flex items-center gap-1.5"
            >
              <span>Retomar donde lo dejé</span>
              <span>→</span>
            </button>
          </div>
        </div>
      )}

      {/* Encabezado Limpio sin AI Slop */}
      <div className="pb-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold mb-2">
            <LayersIcon className="w-3.5 h-3.5" />
            <span>Evaluaciones Académicas</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">
            Exámenes, Quizzes y Práctica Interactiva
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Evaluaciones con gráficas interactivas, cantidad elegible de preguntas y explicaciones paso a paso al finalizar.
          </p>
        </div>

        {isSantiago && (
          <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200/80 self-start sm:self-auto shrink-0">
            <button
              onClick={() => setSantiagoViewMode('PROCEDURAL_STUDIO')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                santiagoViewMode === 'PROCEDURAL_STUDIO'
                  ? 'bg-[#0F52BA] text-white shadow-soft-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Estudio & Quizzes (5,014)
            </button>
            <button
              onClick={() => setSantiagoViewMode('EXAM_CATALOG')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                santiagoViewMode === 'EXAM_CATALOG'
                  ? 'bg-slate-900 text-white shadow-soft-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Catálogo de Exámenes
            </button>
          </div>
        )}
      </div>

      {/* ESTUDIO PROCEDURAL UNIFICADO INTEGRADO PARA SANTIAGO (5,014 VARIANTES + LABS + QUIZ CONFIGURABLE) */}
      {isSantiago && santiagoViewMode === 'PROCEDURAL_STUDIO' ? (
        <MasteryPracticeStudio initialFocus="ALL" defaultMode="QUIZ_EXAM" />
      ) : (
        <>

      {/* SECCIÓN NOVEDOSA: EVALUACIONES INDIVIDUALES CALIBRADAS POR PERFIL */}
      <div className="app-card p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white shadow-soft-lg space-y-5 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-white/10 gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/10 text-rose-200 border border-white/15 text-xs font-bold font-sans">
              <span>🎯</span>
              <span>
                {isSantiago
                  ? 'Evaluaciones Oficiales · Ciencias UCV'
                  : 'Evaluaciones Calibradas · Admisión Universitaria'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight font-sans">
              Pruebas Calibradas para tu Nivel Real
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              {isSantiago
                ? 'Simulacros calibrados para Matemática I (Alson), Principios de Química I (3401) y Física General I (2106).'
                : 'Simulacros de admisión y razonamiento pre-universitario ajustados exclusivamente a tu perfil.'}
            </p>
          </div>

          {/* Selector de Cantidad de Preguntas */}
          <div className="flex flex-col items-start sm:items-end gap-2">
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-300">
              <span className="font-semibold mr-1">Preguntas por quiz:</span>
              {(['FULL', 10, 15, 20, 30] as const).map((opt) => (
                <button
                  key={String(opt)}
                  onClick={() => setTailoredQuestionLimit(opt)}
                  className={`px-2 py-0.5 rounded-lg font-mono font-bold transition-all ${
                    tailoredQuestionLimit === opt
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {opt === 'FULL' ? 'Completo' : opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tarjetas de Exámenes del Perfil Activo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PROFILE_TAILORED_EXAMS.filter((ex) => ex.profileId === currentProfileId).map((ex) => (
            <div
              key={ex.id}
              className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between space-y-4 hover:bg-white/[0.08] transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/10 text-indigo-200 border border-white/10">
                    {ex.badge} • {ex.questionCount} Reactivos
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    ⏱️ {ex.durationMinutes} min
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white leading-snug">
                  {ex.title}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {ex.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => {
                    // Resuelve modelos fijos (fixedQuestionIds) o filtra por materia/palabra clave
                    let questions = getQuestionsForTailoredExam(ex);
                    if (isSantiago && !ex.fixedQuestionIds?.length) {
                      const proceduralLimit =
                        tailoredQuestionLimit === 'FULL'
                          ? ex.questionCount
                          : tailoredQuestionLimit;
                      const proceduralPool = masteryEngineService.toExamSimulatorQuestions(
                        masteryEngineService.getAdaptiveBatch(user?.id || 'santiago_fisica_ucv', {
                          subject:
                            ex.targetSubject === 'Matemática' ||
                            ex.targetSubject === 'Física' ||
                            ex.targetSubject === 'Química'
                              ? ex.targetSubject
                              : undefined,
                          limit: proceduralLimit,
                          sessionSeed: Math.floor(Math.random() * 9_000_000) + 1,
                        })
                      );
                      if (proceduralPool.length > 0) {
                        questions = proceduralPool;
                      }
                    }
                    const effectiveTotal =
                      tailoredQuestionLimit === 'FULL'
                        ? Math.max(1, Math.min(ex.questionCount, questions.length || ex.questionCount))
                        : Math.max(1, Math.min(tailoredQuestionLimit, questions.length || tailoredQuestionLimit));

                    startExam(
                      {
                        mode: ex.profileId === 'andres_bachillerato_1' ? 'HIGH_SCHOOL_EXAM' : 'UNIVERSITY_EXAM',
                        title: ex.title,
                        totalQuestions: effectiveTotal,
                        timeLimitSeconds: ex.durationMinutes * 60,
                        allowPause: true,
                        shuffleQuestions: true,
                        subject: ex.targetSubject,
                      },
                      questions
                    );
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-soft-xs active:scale-95"
                >
                  <PlayIcon className="w-3 h-3 text-indigo-600" />
                  <span>
                    Simulador (
                    {tailoredQuestionLimit === 'FULL'
                      ? ex.questionCount
                      : Math.min(tailoredQuestionLimit, ex.questionCount)}{' '}
                    Pregs)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const doc = getWrittenExamForTailoredExam(ex.id, ex.title, ex.profileId);
                    if (doc) setSelectedWrittenExamDoc(doc);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-100 border border-blue-400/30 text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0"
                  title="Ver Hoja de Evaluación Escrita y Guía Previa (Formato 100 Puntos)"
                >
                  <span>📄</span>
                  <span>Hoja Escrita (100 pts)</span>
                </button>
                <ShareQuizButton
                  descriptor={{
                    kind: 'TAILORED',
                    examId: ex.id,
                    count:
                      tailoredQuestionLimit === 'FULL'
                        ? undefined
                        : Math.min(tailoredQuestionLimit, ex.questionCount),
                  }}
                  shareTitle={ex.title}
                  variant="dark"
                  compact
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECCIÓN DE DOCUMENTOS DE EVALUACIÓN ESCRITA Y GUÍA PREVIA (FORMATO OFICIAL 5 PARTES / 100 PTS) */}
      <div className="app-card p-6 sm:p-7 rounded-3xl bg-white border-2 border-blue-200/90 shadow-soft-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1e40af] border border-blue-200 text-xs font-bold font-sans">
              <span>📄</span>
              <span>Formato Hoja de Examen Escrito · 5 Partes · 100 Puntos</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight font-sans">
              Documentos de Evaluación Escrita y Guía Previa por Materia
            </h3>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Cada documento incluye Resumen Lógico de Repaso, Contraste Clave, Encabezado de Calificación (100 pts), Ejercicios de I a V Parte con líneas punteadas de procedimiento y Solucionario Oficial Resuelto.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getWrittenExamsForProfile(currentProfileId).map((doc) => {
            const totalItems = doc.parts.reduce((acc, p) => acc + p.items.length, 0);
            return (
              <div
                key={doc.id}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/90 hover:border-blue-400 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900">
                      {doc.subject}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-700">
                      {totalItems} Ejercicios · 100 Pts
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 leading-snug">
                    {doc.unitTitle}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {doc.summaryIntro || doc.studySummary?.introParagraph || doc.generalInstructions}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => setSelectedWrittenExamDoc(doc)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white text-xs font-bold transition-all text-center cursor-pointer"
                  >
                    👁️ Abrir Hoja de Examen / Solucionario
                  </button>
                  <button
                    type="button"
                    onClick={() => exportWrittenExamToPdf(doc, false)}
                    className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all cursor-pointer"
                    title="Imprimir o Guardar como PDF"
                  >
                    PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECCIÓN ESPECÍFICA: CURSO INTRODUCTORIO FACULTAD DE CIENCIAS UCV (Solo visible para Santiago) */}
      {isSantiago && (
        <div className="app-card p-6 sm:p-7 rounded-3xl bg-white border-2 border-blue-200/90 shadow-soft-sm space-y-5 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200 text-xs font-bold font-sans">
                <AtomIcon className="w-3.5 h-3.5" />
                <span>Simulación Oficial • Facultad de Ciencias UCV</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight font-sans">
                Evaluaciones del Curso Introductorio (UA I, UA II y UA III Completo)
              </h3>
              <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
                Batería de reactivos oficiales del programa de nivelación: Lectura Crítica, Método Científico, Aritmética SI, Operaciones en ℚ y ℝ, Álgebra Avanzada, Intervalos, Funciones, Trigonometría y Vectores.
              </p>
            </div>

            <span className="text-xs font-mono font-bold text-[#0F52BA] px-3 py-1 rounded-xl bg-blue-50 border border-blue-100 shrink-0 self-start sm:self-auto">
              {UCV_EXAM_BANK.length} Reactivos Calibrados
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tarjeta 1: Simulacro Integral Completo */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-[#0F52BA] text-white flex flex-col justify-between space-y-3 shadow-soft-xs">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/20 text-white font-bold">
                  Examen Integral • 30 Preguntas
                </span>
                <h4 className="text-sm font-bold leading-tight">
                  Simulacro Integral Curso Introductorio UCV
                </h4>
                <p className="text-[11px] text-blue-100/80 leading-relaxed">
                  Abarca el 100% del temario del programa oficial (UA I, UA II y los 5 bloques de UA III).
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    startExam(
                      {
                        mode: 'SIMADI_UCV',
                        title: 'Simulacro Integral: Curso Introductorio Ciencias UCV',
                        totalQuestions: Math.min(30, UCV_EXAM_BANK.length),
                        timeLimitSeconds: 60 * 60,
                        allowPause: true,
                        shuffleQuestions: true,
                        subject: 'Física',
                      },
                      UCV_EXAM_BANK
                    )
                  }
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-soft-xs"
                >
                  <PlayIcon className="w-3 h-3 text-[#0F52BA]" />
                  <span>Iniciar Integral (60 Min)</span>
                </button>
                <ShareQuizButton
                  descriptor={{ kind: 'UCV', ucvKind: 'integral', count: 30 }}
                  shareTitle="Simulacro Integral Curso Introductorio UCV"
                  variant="dark"
                  compact
                />
              </div>
            </div>

            {/* Tarjeta 2: Evaluación Diagnóstica Inicial */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold border border-purple-200">
                  Hito Día 1 • 15 Preguntas
                </span>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">
                  Diagnóstico de Entrada UCV
                </h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Mide tus fortalezas previas antes de iniciar las 6 semanas de clases.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    startExam(
                      {
                        mode: 'DIAGNOSTIC_EXAM',
                        title: 'Evaluación Diagnóstica Inicial - Ciencias UCV',
                        totalQuestions: 15,
                        timeLimitSeconds: 35 * 60,
                        allowPause: true,
                        shuffleQuestions: true,
                      },
                      UCV_EXAM_BANK
                    )
                  }
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-soft-xs"
                >
                  <PlayIcon className="w-3 h-3" />
                  <span>Iniciar Diagnóstico (35 Min)</span>
                </button>
                <ShareQuizButton
                  descriptor={{ kind: 'UCV', ucvKind: 'diagnostic', count: 15 }}
                  shareTitle="Diagnóstico de Entrada UCV"
                  variant="light"
                  compact
                />
              </div>
            </div>

            {/* Tarjeta 3: Práctica por Módulo Específico */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                  Formativo • 5 Reactivos
                </span>
                <h4 className="text-sm font-bold text-slate-900 leading-tight">
                  Quiz Modular Específico
                </h4>
                <select
                  value={selectedUcvModuleId}
                  onChange={(e) => setSelectedUcvModuleId(e.target.value)}
                  className="input-clean py-1.5 px-2 text-xs font-sans rounded-lg w-full bg-white border border-slate-200 text-slate-700"
                >
                  {UCV_CURRICULUM_MODULES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const targetMod =
                      UCV_CURRICULUM_MODULES.find((m) => m.id === selectedUcvModuleId) ||
                      UCV_CURRICULUM_MODULES[0];
                    const unitClean = targetMod.unit.replace('_', ' ');
                    const matchingQuestions = UCV_EXAM_BANK.filter(
                      (q) =>
                        (q.sourceExam && q.sourceExam.includes(unitClean)) ||
                        targetMod.title.toLowerCase().includes(q.topic.toLowerCase()) ||
                        targetMod.summary.toLowerCase().includes(q.topic.toLowerCase())
                    );
                    const modularQuestions = matchingQuestions.length >= 3 ? matchingQuestions : UCV_EXAM_BANK;
                    startExam(
                      {
                        mode: 'QUICK_PRACTICE',
                        title: `Cuestionario Oficial: ${targetMod.title}`,
                        totalQuestions: Math.min(5, modularQuestions.length),
                        timeLimitSeconds: 15 * 60,
                        allowPause: true,
                        shuffleQuestions: true,
                      },
                      modularQuestions
                    );
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-soft-xs"
                >
                  <PlayIcon className="w-3 h-3 text-emerald-400" />
                  <span>Evaluar Módulo</span>
                </button>
                <ShareQuizButton
                  descriptor={{
                    kind: 'UCV',
                    ucvKind: 'module',
                    moduleId: selectedUcvModuleId,
                    count: 5,
                  }}
                  shareTitle="Quiz Modular Curso UCV"
                  variant="light"
                  compact
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid de Modelos de Examen Reales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Modelo 1: Examen de Carrera Universitaria */}
        <div className="app-card p-6 flex flex-col justify-between hover:border-slate-300 transition-all space-y-4 bg-white border border-slate-200/80 shadow-soft">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-600 border border-blue-200">
                Nivel Universitario
              </span>
              <span className="text-xs text-slate-400 font-mono">60 Minutos</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              Examen de Carrera (Física & Matemática)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Cálculo diferencial e integral, vectores tridimensionales en ℝ³, dinámica newtoniana y conservación de la energía.
            </p>
          </div>

          <button
            onClick={() =>
              startExam({
                mode: 'UNIVERSITY_EXAM',
                title: 'Examen de Carrera: Física & Matemática Analítica',
                totalQuestions: 6,
                timeLimitSeconds: 60 * 60,
                allowPause: true,
                shuffleQuestions: true,
                subject: 'Física',
              })
            }
            className="btn-brand w-full text-xs py-2.5 flex items-center justify-center gap-2"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Iniciar Examen Universitario</span>
          </button>
        </div>

        {/* Modelo 2: Examen de Bachillerato Diversificado (solo perfiles preuniversitarios) */}
        {!isSantiago && (
          <div className="app-card p-6 flex flex-col justify-between hover:border-slate-300 transition-all space-y-4 bg-white border border-slate-200/80 shadow-soft">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Bachillerato
                </span>
                <span className="text-xs text-slate-400 font-mono">45 Minutos</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 leading-snug">
                Examen de Bachillerato (Ciencias & Lenguaje)
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Álgebra, cinemática, enlaces químicos, biología celular, genética y morfosintaxis de la oración.
              </p>
            </div>

            <button
              onClick={() =>
                startExam({
                  mode: 'HIGH_SCHOOL_EXAM',
                  title: 'Examen de Bachillerato: Ciencias & Lenguaje',
                  totalQuestions: 6,
                  timeLimitSeconds: 45 * 60,
                  allowPause: true,
                  shuffleQuestions: true,
                })
              }
              className="btn-brand w-full text-xs py-2.5 flex items-center justify-center gap-2"
            >
              <PlayIcon className="w-3.5 h-3.5" />
              <span>Iniciar Examen de Bachillerato</span>
            </button>
          </div>
        )}

        {/* Modelo 3: Evaluación Diagnóstica Integral */}
        <div className="app-card p-6 flex flex-col justify-between hover:border-slate-300 transition-all space-y-4 bg-white border border-slate-200/80 shadow-soft">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                Diagnóstico
              </span>
              <span className="text-xs text-slate-400 font-mono">30 Minutos</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              Evaluación Diagnóstica Multidisciplinar
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Exploración general de habilidades cuantitativas, razonamiento verbal, física y ciencias naturales.
            </p>
          </div>

          <button
            onClick={() =>
              startExam({
                mode: 'DIAGNOSTIC_EXAM',
                title: 'Evaluación Diagnóstica Multidisciplinar',
                totalQuestions: 6,
                timeLimitSeconds: 30 * 60,
                allowPause: true,
                shuffleQuestions: true,
              })
            }
            className="btn-secondary w-full text-xs py-2.5 flex items-center justify-center gap-2"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Iniciar Diagnóstico</span>
          </button>
        </div>

        {/* Modelo 4: Modo Presión Real (Time Pressure) */}
        <div className="app-card p-6 flex flex-col justify-between hover:border-amber-300 transition-all space-y-4 bg-white border border-amber-200/80 shadow-soft">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Alta Velocidad
              </span>
              <span className="text-xs text-amber-700 font-mono font-bold">5 Minutos (10 Preguntas)</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              Modo Presión Real
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Entrena la agilidad mental ante situaciones de estrés. Solo 30 segundos de media por reactivo, sin posibilidad de pausa.
            </p>
          </div>

          <button
            onClick={() =>
              startExam({
                mode: 'TIME_PRESSURE',
                title: 'Desafío Relámpago: Presión Real',
                totalQuestions: 10,
                timeLimitSeconds: 5 * 60,
                allowPause: false,
                shuffleQuestions: true,
              })
            }
            className="btn-brand w-full text-xs py-2.5 flex items-center justify-center gap-2 !bg-amber-600 hover:!bg-amber-700 text-white"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Iniciar Presión Real</span>
          </button>
        </div>

        {/* Modelo 5: Modo Muerte Súbita (Sudden Death) */}
        <div className="app-card p-6 flex flex-col justify-between hover:border-rose-300 transition-all space-y-4 bg-white border border-rose-200/80 shadow-soft">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                Precisión Quirúrgica
              </span>
              <span className="text-xs text-rose-600 font-mono font-bold">0 Margen de Error</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              Modo Muerte Súbita
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Un solo error concluye la prueba de inmediato. Ideal para medir dominio absoluto de conceptos y cálculo exacto.
            </p>
          </div>

          <button
            onClick={() =>
              startExam({
                mode: 'SUDDEN_DEATH',
                title: 'Muerte Súbita: Dominio Implacable',
                totalQuestions: 12,
                timeLimitSeconds: 20 * 60,
                allowPause: false,
                shuffleQuestions: true,
              })
            }
            className="btn-brand w-full text-xs py-2.5 flex items-center justify-center gap-2 !bg-rose-600 hover:!bg-rose-700 text-white"
          >
            <PlayIcon className="w-3.5 h-3.5" />
            <span>Iniciar Muerte Súbita</span>
          </button>
        </div>
      </div>

      {/* Cuestionario Focalizado por Asignatura */}
      <div className="app-card p-6 space-y-4 bg-white border border-slate-200/80 shadow-soft">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-sans">
              Práctica por Asignatura
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Evalúa una materia específica con preguntas seleccionadas de ese temario.
            </p>
          </div>
        </div>

        {/* Selector de Materias */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {(isSantiago
            ? (['TODAS', 'Matemática', 'Física', 'Química'] as const)
            : (['TODAS', 'Matemática', 'Física', 'Química', 'Biología', 'Castellano'] as const)
          ).map(
            (subj) => (
              <button
                key={subj}
                onClick={() => setSelectedSubjectFilter(subj)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  selectedSubjectFilter === subj
                    ? 'bg-slate-900 text-white border-slate-900 shadow-soft-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {subj}
              </button>
            )
          )}
        </div>

        <div className="pt-3 flex flex-col gap-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-500 font-semibold">
              Cantidad de preguntas a practicar:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {([5, 10, 15, 20, 30, 50] as const).map((n) => (
                <button
                  key={n}
                  onClick={() => setCustomQuizCount(n)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                    customQuizCount === n
                      ? 'bg-[#0F52BA] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {n}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={100}
                value={customQuizCount}
                onChange={(e) =>
                  setCustomQuizCount(Math.max(1, Math.min(100, Number(e.target.value) || 10)))
                }
                aria-label="Cantidad de preguntas personalizada"
                className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold text-center text-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500 font-mono">
              {selectedSubjectFilter === 'TODAS'
                ? `${customQuizCount} preguntas seleccionadas de todas las materias`
                : `${customQuizCount} preguntas de ${selectedSubjectFilter}`}
            </span>
            <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
              <ShareQuizButton
                descriptor={{
                  kind: 'SUBJECT',
                  subject: selectedSubjectFilter,
                  profileId: currentProfileId,
                  count: customQuizCount,
                }}
                shareTitle={`Quiz de ${selectedSubjectFilter} (${customQuizCount} preguntas)`}
                variant="light"
                showNativeShare
              />
              <button
                onClick={() => {
                  let customPool: Question[] | undefined;
                  if (
                    isSantiago &&
                    (selectedSubjectFilter === 'TODAS' ||
                      selectedSubjectFilter === 'Matemática' ||
                      selectedSubjectFilter === 'Física' ||
                      selectedSubjectFilter === 'Química')
                  ) {
                    customPool = masteryEngineService.toExamSimulatorQuestions(
                      masteryEngineService.getAdaptiveBatch(user?.id || 'santiago_fisica_ucv', {
                        subject: selectedSubjectFilter === 'TODAS' ? undefined : selectedSubjectFilter,
                        limit: customQuizCount,
                        sessionSeed: Date.now(),
                      })
                    );
                  }

                  startExam(
                    {
                      mode: 'BY_SUBJECT',
                      title:
                        selectedSubjectFilter === 'TODAS'
                          ? `Quiz de Práctica (${customQuizCount}Q): Multidisciplinar`
                          : `Quiz de ${selectedSubjectFilter} (${customQuizCount}Q)`,
                      subject: selectedSubjectFilter === 'TODAS' ? undefined : selectedSubjectFilter,
                      totalQuestions: customQuizCount,
                      timeLimitSeconds: Math.max(customQuizCount * 2 * 60, 15 * 60),
                      allowPause: true,
                      shuffleQuestions: true,
                    },
                    customPool
                  );
                }}
                className="btn-brand text-xs py-2.5 px-4"
              >
                Comenzar Quiz ({selectedSubjectFilter} · {customQuizCount} Pregs)
              </button>
            </div>
          </div>
        </div>
      </div>

        </>
      )}

      {selectedWrittenExamDoc && (
        <WrittenExamDocumentModal
          document={selectedWrittenExamDoc}
          availableDocuments={getWrittenExamsForProfile(selectedWrittenExamDoc.profileId)}
          onSelectDocument={(doc) => setSelectedWrittenExamDoc(doc)}
          onClose={() => setSelectedWrittenExamDoc(null)}
        />
      )}
    </div>
  );
};
