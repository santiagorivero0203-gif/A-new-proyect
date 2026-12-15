/**
 * @file SigFigHighlighter.tsx
 * @description Micro-lienzo interactivo de Cifras Significativas y Redondeo (M1).
 * El estudiante toca directamente cada dígito significativo dentro del número (`0.004050`)
 * o resuelve operaciones aplicando el criterio de decimales vs. cifras significativas.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  analyzeSigFigs,
  generateRoundingChallenge,
  generateSigFigChallenge,
  validateRoundingAnswer,
  validateSigFigSelection,
} from '../../../engines/chemistry/m1-measurements/SigFigEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface SigFigHighlighterProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

/**
 * Selector táctil de dígitos significativos y práctica de propagación por redondeo.
 */
export const SigFigHighlighter: React.FC<SigFigHighlighterProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [subMode, setSubMode] = useState<'highlight' | 'rounding'>('highlight');
  const [seed, setSeed] = useState<number>(0);

  // Modo 1: Resaltador táctil de dígitos significativos
  const rawNumber = useMemo(() => generateSigFigChallenge(seed), [seed]);
  const analysis = useMemo(() => analyzeSigFigs(rawNumber), [rawNumber]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [sigFeedback, setSigFeedback] = useState<ChemValidationResult | null>(null);

  // Modo 2: Redondeo en suma/resta vs producto/cociente
  const [rndSeed, setRndSeed] = useState<number>(0);
  const roundingOp = useMemo(() => generateRoundingChallenge(rndSeed), [rndSeed]);
  const [roundingInput, setRoundingInput] = useState<string>('');
  const [rndFeedback, setRndFeedback] = useState<ChemValidationResult | null>(null);

  const toggleDigit = (idx: number) => {
    setSigFeedback(null);
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const handleVerifyHighlight = () => {
    const res = validateSigFigSelection(rawNumber, selectedIndices);
    setSigFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm1_measurements',
      subtopic: 'sigfig_highlighter',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  const handleVerifyRounding = () => {
    const res = validateRoundingAnswer(roundingOp, roundingInput);
    setRndFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm1_measurements',
      subtopic: 'sigfig_rounding',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      {/* Conmutador */}
      <div className="inline-flex gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
        <button
          type="button"
          onClick={() => setSubMode('highlight')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subMode === 'highlight'
              ? 'bg-white text-[#0F52BA] shadow-soft-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. Tocar Dígitos Significativos
        </button>
        <button
          type="button"
          onClick={() => setSubMode('rounding')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subMode === 'rounding'
              ? 'bg-white text-[#0F52BA] shadow-soft-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. Redondeo (Suma vs Producto)
        </button>
      </div>

      {subMode === 'highlight' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                Inspector Táctil de Ceros · Caso #{seed + 1}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Toca únicamente los dígitos que SÍ son cifras significativas
              </h3>
              <p className="text-xs text-slate-500">
                Distingue ceros a la izquierda, ceros cautivos y ceros finales con o sin punto decimal.
              </p>
            </div>

            {/* Fichas dígito a dígito ≥ 44x44 */}
            <div className="flex flex-wrap items-center gap-2 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              {analysis.digits.map((tok) => {
                if (tok.role === 'non_digit') {
                  return (
                    <span
                      key={tok.index}
                      className="px-1 text-2xl font-mono font-extrabold text-slate-500 select-none"
                    >
                      {tok.char}
                    </span>
                  );
                }
                if (tok.role === 'exponent') {
                  return (
                    <span
                      key={tok.index}
                      className="px-1.5 py-1 rounded-lg bg-slate-200/70 text-sm font-mono font-bold text-slate-500 select-none"
                    >
                      {tok.char}
                    </span>
                  );
                }
                const isSelected = selectedIndices.includes(tok.index);
                return (
                  <button
                    key={tok.index}
                    type="button"
                    onClick={() => toggleDigit(tok.index)}
                    aria-pressed={isSelected}
                    className={`min-w-[46px] min-h-[52px] px-3 rounded-2xl border-2 text-xl font-mono font-extrabold transition-all active:scale-95 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                        : 'bg-white border-slate-300 text-slate-900 hover:border-[#0F52BA]'
                    }`}
                  >
                    {tok.char}
                  </button>
                );
              })}

              <span className="ml-auto px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-mono font-bold text-slate-700">
                Marcadas: {selectedIndices.length} CS
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleVerifyHighlight}
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Validar dígitos</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIndices([]);
                    setSigFeedback(null);
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Limpiar</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSeed((s) => s + 1);
                  setSelectedIndices([]);
                  setSigFeedback(null);
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Siguiente cifra</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {sigFeedback && <CausalFeedbackPanel result={sigFeedback} />}
        </div>
      )}

      {subMode === 'rounding' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                Propagación de Incertidumbre ·{' '}
                {roundingOp.kind === 'add_sub' ? 'Suma / Resta (Decimales)' : 'Producto / Cociente (CS)'}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Resuelve y redondea con las cifras correctas:
              </h3>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-2xl font-mono font-extrabold text-slate-900 tabular-nums">
              {roundingOp.a} {roundingOp.operator} {roundingOp.b} = ?
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={roundingInput}
                onChange={(e) => {
                  setRoundingInput(e.target.value);
                  setRndFeedback(null);
                }}
                placeholder="Resultado redondeado..."
                className="min-h-[48px] px-4 rounded-2xl bg-slate-50 border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0F52BA] focus:bg-white w-56"
              />
              <button
                type="button"
                onClick={handleVerifyRounding}
                disabled={!roundingInput.trim()}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Comprobar redondeo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRndSeed((s) => s + 1);
                  setRoundingInput('');
                  setRndFeedback(null);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Otra operación</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {rndFeedback && <CausalFeedbackPanel result={rndFeedback} />}
        </div>
      )}
    </div>
  );
};
