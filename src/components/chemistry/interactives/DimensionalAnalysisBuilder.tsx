/**
 * @file DimensionalAnalysisBuilder.tsx
 * @description Constructor interactivo de cadenas de conversión unitaria (M1) con tachado
 * visual de unidades canceladas y laboratorio rápido de densidad intensiva y temperatura.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Thermometer } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  computeDensity,
  convertTemperature,
  generateDimensionalChallenge,
  validateDimensionalChain,
} from '../../../engines/chemistry/m1-measurements/DimensionalEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface DimensionalAnalysisBuilderProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

/**
 * Cadena visual de factores de conversión + conversor rápido de temperatura y densidad.
 */
export const DimensionalAnalysisBuilder: React.FC<DimensionalAnalysisBuilderProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [seed, setSeed] = useState<number>(0);
  const challenge = useMemo(() => generateDimensionalChallenge(seed), [seed]);
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  // Laboratorio rápido Densidad & Temperatura
  const [tempC, setTempC] = useState<string>('25');
  const [massG, setMassG] = useState<string>('27');
  const [volMl, setVolMl] = useState<string>('10');

  const tempK = convertTemperature(Number(tempC || '0'), 'C', 'K');
  const tempF = convertTemperature(Number(tempC || '0'), 'C', 'F');
  const densityPreview = computeDensity({
    massG: Number(massG || '0'),
    volumeMl: Number(volMl || '1'),
  });

  const toggleFactor = (id: string) => {
    setFeedback(null);
    setChosenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCheck = () => {
    const res = validateDimensionalChain(challenge, chosenIds);
    setFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm1_measurements',
      subtopic: 'dimensional_chain',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            {challenge.title} · Cancelación de Unidades
          </span>
          <h3 className="text-lg font-extrabold text-slate-900">{challenge.prompt}</h3>
        </div>

        {/* Cadena visual activa */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center gap-2 font-mono text-sm">
          <span className="px-3 py-2 rounded-xl bg-white border border-slate-300 font-extrabold text-slate-900">
            {challenge.startValue} {challenge.startUnit}
          </span>

          {chosenIds.map((fid) => {
            const fac = challenge.availableFactors.find((f) => f.id === fid);
            if (!fac) return null;
            const isTrap = fid.endsWith('_trap');
            return (
              <React.Fragment key={fid}>
                <span className="text-slate-400 font-bold">×</span>
                <span
                  className={`px-3 py-2 rounded-xl border font-bold ${
                    isTrap && feedback
                      ? 'bg-rose-50 border-rose-300 text-rose-800 line-through'
                      : 'bg-blue-50 border-[#0F52BA]/40 text-[#0F52BA]'
                  }`}
                >
                  ({fac.label})
                </span>
              </React.Fragment>
            );
          })}

          <span className="text-slate-400 font-bold">=</span>
          <span className="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold">
            ? {challenge.targetUnit}
          </span>
        </div>

        {/* Banco de factores (incluye trampas invertidas) */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Selecciona los factores en su orientación correcta:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {challenge.availableFactors.map((fac) => {
              const active = chosenIds.includes(fac.id);
              return (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => toggleFactor(fac.id)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-left font-mono text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-[#0F52BA]'
                  }`}
                >
                  {fac.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCheck}
              disabled={chosenIds.length === 0}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Verificar cadena</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setChosenIds([]);
                setFeedback(null);
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Vaciar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSeed((s) => s + 1);
              setChosenIds([]);
              setFeedback(null);
            }}
            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>Otra conversión</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {feedback && <CausalFeedbackPanel result={feedback} />}

      {/* Mini simulador interactivo de Densidad & Escalas Térmicas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-3">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5" />
            <span>Escalas de Temperatura</span>
          </span>
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-slate-700">°C:</label>
            <input
              type="number"
              value={tempC}
              onChange={(e) => setTempC(e.target.value)}
              className="w-28 min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono font-bold text-slate-900"
            />
            <span className="text-xs font-mono font-bold text-slate-700">
              = {tempK} K · {tempF} °F
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-3">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            Propiedad Intensiva · ρ = m / V
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <input
              type="number"
              value={massG}
              onChange={(e) => setMassG(e.target.value)}
              aria-label="Masa en gramos"
              className="w-20 min-h-[44px] px-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold text-slate-900"
            />
            <span>g /</span>
            <input
              type="number"
              value={volMl}
              onChange={(e) => setVolMl(e.target.value)}
              aria-label="Volumen en mL"
              className="w-20 min-h-[44px] px-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold text-slate-900"
            />
            <span>mL =</span>
            <strong className="text-[#0F52BA] text-sm">{densityPreview.densityGMl} g/mL</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
