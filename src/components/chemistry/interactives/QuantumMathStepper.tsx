/**
 * @file QuantumMathStepper.tsx
 * @description Resolvador paso a paso de problemas numéricos de M3 (Planck, Fotoeléctrico,
 * Transiciones de Bohr, Dualidad de De Broglie e Incertidumbre de Heisenberg) con constantes
 * CODATA visibles y detección de errores de conversión de unidades (`nm → m`, `g → kg`, signo).
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Check } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  generateQuantumMathProblem,
  validateQuantumMathAnswer,
  type QuantumMathTopic,
} from '../../../engines/chemistry/m3-quantum/RadiationBohrEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface QuantumMathStepperProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

const TOPICS: ReadonlyArray<{ id: QuantumMathTopic; label: string }> = [
  { id: 'photon_energy', label: 'Fotón (Planck)' },
  { id: 'photoelectric', label: 'Fotoeléctrico' },
  { id: 'bohr_transition', label: 'Bohr ΔE' },
  { id: 'de_broglie', label: 'De Broglie' },
  { id: 'heisenberg', label: 'Heisenberg' },
];

/**
 * Calculadora guiada para ecuaciones cuánticas con tolerancia científica y detección de trampas.
 */
export const QuantumMathStepper: React.FC<QuantumMathStepperProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [topic, setTopic] = useState<QuantumMathTopic>('photon_energy');
  const [seed, setSeed] = useState<number>(0);
  const [answerText, setAnswerText] = useState<string>('');
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  const problem = useMemo(() => generateQuantumMathProblem(seed, topic), [seed, topic]);

  const handleCheck = () => {
    const normalized = answerText.trim().replace(/,/g, '.').replace(/\s+/g, '');
    const numeric = Number(normalized);
    const res = validateQuantumMathAnswer(problem, numeric);
    setFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm3_quantum',
      subtopic: 'numeric_stepper',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      {/* Selector de subtema cuántico */}
      <div className="flex flex-wrap gap-1.5">
        {TOPICS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTopic(item.id);
              setSeed(0);
              setAnswerText('');
              setFeedback(null);
            }}
            className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
              topic === item.id
                ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tarjeta de enunciado y constantes */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
              {problem.title} · Modelo: {problem.formulaDisplay}
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
              {problem.prompt}
            </h3>
          </div>
          <div className="px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-600 space-y-0.5 shrink-0">
            <p>h = 6.626×10⁻³⁴ J·s · c = 2.998×10⁸ m/s</p>
            <p>RH = 2.180×10⁻¹⁸ J · me = 9.109×10⁻³¹ kg</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Calculator className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={answerText}
              onChange={(e) => {
                setAnswerText(e.target.value);
                setFeedback(null);
              }}
              placeholder="Ej. 4.41e-19 o -4.09e-19"
              className="w-full min-h-[48px] pl-10 pr-14 rounded-2xl bg-slate-50 border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0F52BA] focus:bg-white"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-500">
              {problem.unit}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCheck}
            disabled={!answerText.trim()}
            className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-soft cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Verificar cálculo</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSeed((s) => s + 1);
              setAnswerText('');
              setFeedback(null);
            }}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Otra variante</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-[11px] text-slate-500">
          Sugerencia: ingresa notación científica usando la letra <code className="px-1 py-0.5 rounded bg-slate-100 font-mono text-slate-800">e</code> (por ejemplo, <code className="px-1 py-0.5 rounded bg-slate-100 font-mono text-slate-800">4.41e-19</code>). Se acepta tolerancia del ±2.5%.
        </p>
      </div>

      {feedback && <CausalFeedbackPanel result={feedback} />}
    </div>
  );
};
