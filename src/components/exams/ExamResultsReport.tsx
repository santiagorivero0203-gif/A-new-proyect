import React, { useState } from 'react';
import type { ExamReport, Question } from '../../types/exam.types';
import { useAuth } from '../../context/AuthContext';
import { renderLatex } from '../../utils/latexRenderer';
import { CheckCircleIcon, TrophyIcon, RotateCcwIcon } from '../common/Icons';
import { notificationService } from '../../services/notificationService';
import { CartesianGraphCanvas } from '../academic/mastery/CartesianGraphCanvas';

interface ExamResultsReportProps {
  report: ExamReport;
  onRetake: () => void;
  onRetryIncorrect?: (failedQuestions: Question[]) => void;
  onNewExam: () => void;
}

export const ExamResultsReport: React.FC<ExamResultsReportProps> = ({
  report,
  onRetake,
  onRetryIncorrect,
  onNewExam,
}) => {
  const { user } = useAuth();
  const [filterMode, setFilterMode] = useState<'ALL' | 'INCORRECT' | 'CORRECT'>('ALL');
  const failedQuestions = report.questions.filter(
    (q) => report.userAnswers[q.id] !== q.correctOptionId
  );

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}m ${s}s`;
  };

  const getStatusBadge = (score: number) => {
    if (score >= 18) {
      return { text: 'Sobresaliente • Nivel Superior', color: 'bg-emerald-50 text-emerald-700 border-emerald-300' };
    }
    if (score >= 15) {
      return { text: 'Notable • Aprobación Sólida', color: 'bg-blue-50 text-blue-700 border-blue-300' };
    }
    if (score >= 10) {
      return { text: 'Aprobado • Reforzar Temas Críticos', color: 'bg-amber-50 text-amber-700 border-amber-300' };
    }
    return { text: 'Refuerzo Urgente Requerido', color: 'bg-rose-50 text-rose-700 border-rose-300' };
  };

  const statusInfo = getStatusBadge(report.score);

  const filteredQuestions = report.questions.filter((q) => {
    const userAnswer = report.userAnswers[q.id];
    const isCorrect = userAnswer === q.correctOptionId;
    if (filterMode === 'CORRECT') return isCorrect;
    if (filterMode === 'INCORRECT') return !isCorrect;
    return true;
  });

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Banner de Resultados */}
      <div className="app-card p-6 sm:p-8 border border-slate-200/90 shadow-soft space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="space-y-1.5">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.color}`}>
              <TrophyIcon className="w-3.5 h-3.5" />
              {statusInfo.text}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
              Reporte Pedagógico de Evaluación
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              {report.examTitle} • Completado en {formatSeconds(report.timeTakenSeconds)}
            </p>
          </div>

          {/* Puntaje en escala 20 */}
          <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center shrink-0 min-w-[160px]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Calificación Final</p>
            <p className="text-3xl sm:text-4xl font-black text-slate-900 font-mono mt-0.5">
              {report.score} <span className="text-lg text-slate-400 font-normal">/ 20</span>
            </p>
            <p className="text-xs text-blue-600 font-semibold font-mono mt-1">
              {report.percentage}% de efectividad
            </p>
          </div>
        </div>

        {/* Estadísticas Clave */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Total Preguntas</p>
            <p className="text-xl font-bold text-slate-800 font-mono mt-0.5">{report.totalQuestions}</p>
          </div>
          <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
            <p className="text-[10px] font-bold text-emerald-700 uppercase">Correctas</p>
            <p className="text-xl font-bold text-emerald-700 font-mono mt-0.5">{report.correctAnswers}</p>
          </div>
          <div className="p-3 bg-rose-50/60 rounded-xl border border-rose-100">
            <p className="text-[10px] font-bold text-rose-700 uppercase">Incorrectas</p>
            <p className="text-xl font-bold text-rose-700 font-mono mt-0.5">{report.incorrectAnswers}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Sin Responder</p>
            <p className="text-xl font-bold text-slate-600 font-mono mt-0.5">{report.unansweredAnswers}</p>
          </div>
        </div>

        {/* Desglose por Tema */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Desglose de Desempeño por Tema Evaluado
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(report.breakdownByTopic).map(([topic, data]) => {
              const pct = Math.round((data.correct / (data.total || 1)) * 100);
              return (
                <div key={topic} className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate">{topic}</span>
                    <span className="font-mono text-slate-600 font-bold">
                      {data.correct}/{data.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Planificador Automático de Repetición Espaciada (<60%) */}
        {report.percentage < 60 && (
          <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-lg shrink-0">
                🔁
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Planificador de Repetición Espaciada Adaptativo
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Efectividad del {report.percentage}%. ¿Deseas agendar automáticamente 3 micro-sesiones de 15 min (a los 2, 5 y 10 días) en tu calendario para asegurar el dominio antes del parcial real?
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                notificationService.scheduleSpacedRepetition(
                  user?.academic_profile || user?.id || 'santiago_fisica_ucv',
                  report.examTitle,
                  report.questions[0]?.subject || 'Matemática',
                  report.percentage
                );
                alert('¡3 micro-repasos agendados en tu calendario con alarmas nativas!');
              }}
              className="btn-brand text-xs py-2.5 px-4 rounded-xl shrink-0 font-bold shadow-soft-sm"
            >
              Agendar Repasos (Días 2, 5 y 10)
            </button>
          </div>
        )}
      </div>

      {/* Revisión Pregunta a Pregunta con Justificaciones */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-display">
              Revisión Detallada & Justificaciones Paso a Paso
            </h2>
            <p className="text-xs text-slate-500">
              Analiza los errores y comprende la deducción formal de cada solución
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => setFilterMode('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterMode === 'ALL' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Todas ({report.questions.length})
            </button>
            <button
              onClick={() => setFilterMode('INCORRECT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterMode === 'INCORRECT' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Errores ({report.incorrectAnswers + report.unansweredAnswers})
            </button>
            <button
              onClick={() => setFilterMode('CORRECT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterMode === 'CORRECT' ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Aciertos ({report.correctAnswers})
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => {
            const userAnswerId = report.userAnswers[q.id];
            const isCorrect = userAnswerId === q.correctOptionId;
            const isUnanswered = !userAnswerId;

            const userOpt = q.options.find((o) => o.id === userAnswerId);
            const correctOpt = q.options.find((o) => o.id === q.correctOptionId);

            return (
              <div
                key={q.id}
                className={`app-card p-6 border transition-all ${
                  isCorrect
                    ? 'border-emerald-200 bg-white'
                    : isUnanswered
                    ? 'border-slate-200 bg-slate-50/50'
                    : 'border-rose-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {q.subject} • {q.topic}
                    </span>
                  </div>

                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      isCorrect
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : isUnanswered
                        ? 'bg-slate-100 text-slate-600 border-slate-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {isCorrect ? '✓ Respuesta Correcta' : isUnanswered ? '○ Sin Responder' : '✕ Respuesta Incorrecta'}
                  </span>
                </div>

                {/* Enunciado */}
                <div
                  className="text-sm font-medium text-slate-900 leading-relaxed font-sans mb-3"
                  dangerouslySetInnerHTML={{ __html: renderLatex(q.questionText, false) }}
                />

                {q.cartesianScene && (
                  <div className="max-w-md mx-auto my-3">
                    <CartesianGraphCanvas scene={q.cartesianScene} disabled />
                  </div>
                )}

                {q.latexFormula && (
                  <div
                    className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-center text-slate-900 font-serif my-2 text-xs"
                    dangerouslySetInnerHTML={{ __html: renderLatex(q.latexFormula, true) }}
                  />
                )}

                {/* Comparación de Opciones */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3 text-xs">
                  <div className={`p-3 rounded-xl border ${isCorrect ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' : 'bg-rose-50/60 border-rose-200 text-rose-900'}`}>
                    <p className="font-bold text-[10px] uppercase tracking-wider mb-0.5 opacity-80">
                      Tu Selección:
                    </p>
                    {userOpt ? (
                      <div className="font-medium space-y-0.5 overflow-x-auto">
                        {userOpt.latex && userOpt.text && !userOpt.text.includes(userOpt.latex) && (
                          <p className="text-[11px] opacity-80">{userOpt.text}</p>
                        )}
                        <div
                          dangerouslySetInnerHTML={{
                            __html: renderLatex(userOpt.latex || userOpt.text, false),
                          }}
                        />
                      </div>
                    ) : (
                      <p className="font-medium">No seleccionada</p>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50/40 border border-emerald-200 text-emerald-900">
                    <p className="font-bold text-[10px] uppercase tracking-wider mb-0.5 text-emerald-700">
                      Respuesta Correcta Oficial:
                    </p>
                    {correctOpt && (
                      <div className="font-medium space-y-0.5 overflow-x-auto">
                        {correctOpt.latex && correctOpt.text && !correctOpt.text.includes(correctOpt.latex) && (
                          <p className="text-[11px] opacity-80">{correctOpt.text}</p>
                        )}
                        <div
                          dangerouslySetInnerHTML={{
                            __html: renderLatex(correctOpt.latex || correctOpt.text || '', false),
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Caja de Justificación Pedagógica y Matemática */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 mt-3">
                  <div className="flex items-center gap-1.5 text-slate-700 font-bold text-xs uppercase tracking-wider">
                    <CheckCircleIcon className="w-4 h-4 text-blue-600" />
                    <span>Justificación y Procedimiento Pedagógico:</span>
                  </div>
                  <div
                    className="text-xs text-slate-600 leading-relaxed font-sans space-y-1"
                    dangerouslySetInnerHTML={{ __html: renderLatex(q.explanation, false) }}
                  />
                  {q.explanationStepsLatex && q.explanationStepsLatex.length > 0 ? (
                    <div className="p-2.5 bg-white border border-slate-200/60 rounded-xl space-y-1.5 text-xs font-serif text-slate-800 overflow-x-auto">
                      {q.explanationStepsLatex.map((st, sIdx) => (
                        <div
                          key={sIdx}
                          dangerouslySetInnerHTML={{ __html: renderLatex(st, false) }}
                        />
                      ))}
                    </div>
                  ) : (
                    q.explanationLatex && (
                      <div
                        className="p-2.5 bg-white border border-slate-200/60 rounded-xl text-center text-xs font-serif text-slate-800"
                        dangerouslySetInnerHTML={{ __html: renderLatex(q.explanationLatex, true) }}
                      />
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Botones de Acción Final */}
      <div className="p-4 app-card flex flex-wrap items-center justify-between gap-3">
        <button onClick={onNewExam} className="btn-secondary text-xs">
          ← Elegir Otra Evaluación
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {onRetryIncorrect && failedQuestions.length > 0 && (
            <button
              onClick={() => onRetryIncorrect(failedQuestions)}
              className="py-2 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>Reintentar solo errores ({failedQuestions.length})</span>
            </button>
          )}
          <button onClick={onRetake} className="btn-brand text-xs flex items-center gap-2">
            <RotateCcwIcon className="w-4 h-4" />
            <span>Repetir este Examen</span>
          </button>
        </div>
      </div>
    </div>
  );
};
