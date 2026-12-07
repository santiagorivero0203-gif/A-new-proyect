/**
 * ==============================================================================
 * GRAFICADOR PASO A PASO DE PEDRO ALSON (CURVAS INTERMEDIAS Y TRANSFORMADAS T)
 * ==============================================================================
 * Basado en Juego_de_Parciales.pdf (Matemática I · 8206 UCV):
 * Permite recorrer etapa por etapa las 8 curvas compuestas de examen,
 * mostrando en gris punteado la curva previa y en azul sólido la nueva
 * transformación T, junto con sus cortes y asíntotas exactas.
 * ==============================================================================
 */

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Layers, Sparkles } from 'lucide-react';
import { ALSON_STEP_BY_STEP_CURVES } from '../../../services/masteryEngine/functionsAndGraphsGenerator';
import { renderLatex } from '../../../utils/latexRenderer';
import { CartesianGraphCanvas } from './CartesianGraphCanvas';

/**
 * Laboratorio visual paso a paso de curvas intermedias según el Método de Graficación.
 */
export const AlsonStepByStepGrapher: React.FC = () => {
  const [selectedCurveId, setSelectedCurveId] = useState<string>(
    ALSON_STEP_BY_STEP_CURVES[0]?.id ?? ''
  );
  const [stageIndex, setStageIndex] = useState<number>(0);

  const activeCurve =
    ALSON_STEP_BY_STEP_CURVES.find((c) => c.id === selectedCurveId) ??
    ALSON_STEP_BY_STEP_CURVES[0];

  if (!activeCurve) return null;

  const safeStageIdx = Math.min(stageIndex, activeCurve.stages.length - 1);
  const activeStage = activeCurve.stages[safeStageIdx];

  const handleSelectCurve = (curveId: string) => {
    setSelectedCurveId(curveId);
    setStageIndex(0);
  };

  return (
    <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] text-[11px] font-bold mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Método de Graficación (Pedro Alson · Parciales 1–3)
          </span>
          <h4 className="text-lg font-bold text-slate-900 font-display">
            Graficador Paso a Paso: Curvas Intermedias y Transformadas T
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Avanza etapa por etapa desde la tecla elemental hasta la curva compuesta final, con cortes y asíntotas verificadas.
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-mono font-bold self-start">
          {activeCurve.sourceLabel}
        </span>
      </div>

      {/* Selector de Curvas de Examen */}
      <div className="flex flex-wrap gap-2">
        {ALSON_STEP_BY_STEP_CURVES.map((curve) => {
          const isSelected = curve.id === activeCurve.id;
          return (
            <button
              key={curve.id}
              onClick={() => handleSelectCurve(curve.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all active:scale-[0.98] ${
                isSelected
                  ? 'bg-[#0F52BA] text-white shadow-soft-sm'
                  : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
              }`}
            >
              {curve.title}
            </button>
          );
        })}
      </div>

      {/* Área Principal: Lienzo Cartesiano + Controles de Etapas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <CartesianGraphCanvas scene={activeStage.scene} />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Fórmula Final Objetivo */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
              Curva Objetivo del Parcial
            </p>
            <div
              className="text-base text-slate-900 overflow-x-auto"
              dangerouslySetInnerHTML={{
                __html: renderLatex(activeCurve.finalFormulaLatex, true),
              }}
            />
            <p className="text-[11px] text-slate-600 leading-relaxed pt-1 border-t border-slate-200/60">
              <strong>Cortes &amp; Asíntotas:</strong> {activeCurve.cutsSummary}
            </p>
          </div>

          {/* Selector de Etapas Intermedias */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#0F52BA]" />
                <span>
                  Etapa {safeStageIdx + 1} de {activeCurve.stages.length}
                </span>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  disabled={safeStageIdx === 0}
                  onClick={() => setStageIndex((i) => Math.max(0, i - 1))}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-all"
                  title="Etapa anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={safeStageIdx >= activeCurve.stages.length - 1}
                  onClick={() =>
                    setStageIndex((i) => Math.min(activeCurve.stages.length - 1, i + 1))
                  }
                  className="p-1.5 rounded-lg bg-[#0F52BA] hover:bg-[#0c4194] disabled:opacity-40 text-white transition-all"
                  title="Siguiente etapa"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {activeCurve.stages.map((st, idx) => {
                const isCur = idx === safeStageIdx;
                return (
                  <button
                    key={st.stageTitle}
                    onClick={() => setStageIndex(idx)}
                    className={`w-full text-left p-3 rounded-2xl border transition-all ${
                      isCur
                        ? 'bg-blue-50/70 border-[#0F52BA]/50 shadow-soft-xs'
                        : 'bg-white border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <p
                      className={`text-xs font-bold ${
                        isCur ? 'text-[#0F52BA]' : 'text-slate-700'
                      }`}
                    >
                      {st.stageTitle}
                    </p>
                    <div
                      className="text-xs text-slate-600 mt-1 overflow-x-auto"
                      dangerouslySetInnerHTML={{
                        __html: renderLatex(st.transformNotation, false),
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nota Analítica de la Etapa Activa */}
          <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200/80 space-y-1.5">
            <div
              className="text-sm font-bold text-slate-900"
              dangerouslySetInnerHTML={{
                __html: renderLatex(activeStage.formulaLatex, false),
              }}
            />
            <p className="text-xs text-slate-700 leading-relaxed">
              {activeStage.analysisNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

