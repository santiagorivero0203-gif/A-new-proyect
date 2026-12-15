/**
 * @file PonderalWorkbench.tsx
 * @description Banco interactivo de Leyes Ponderales (Lavoisier, Proust, Dalton) y deducción
 * paso a paso de Fórmulas Empíricas y Moleculares a partir de porcentajes másicos (M2A).
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  generateMoleFormulaChallenge,
  validateMoleFormulaAnswer,
} from '../../../engines/chemistry/m2a-atoms-ponderal/MoleFormulaEngine';
import {
  generatePonderalChallenge,
  validatePonderalAnswer,
} from '../../../engines/chemistry/m2a-atoms-ponderal/PonderalLawsEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface PonderalWorkbenchProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

/**
 * Entorno interactivo de leyes ponderales y estequiometría de fórmula empírica/molecular.
 */
export const PonderalWorkbench: React.FC<PonderalWorkbenchProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [subMode, setSubMode] = useState<'empirical' | 'ponderal'>('empirical');

  // --- Fórmula Empírica y Molecular ---
  const [molSeed, setMolSeed] = useState<number>(0);
  const molChallenge = useMemo(() => generateMoleFormulaChallenge(molSeed), [molSeed]);
  const [empInput, setEmpInput] = useState<string>('');
  const [molInput, setMolInput] = useState<string>('');
  const [molFeedback, setMolFeedback] = useState<ChemValidationResult | null>(null);

  // --- Leyes Ponderales ---
  const [pondSeed, setPondSeed] = useState<number>(0);
  const pondChallenge = useMemo(() => generatePonderalChallenge(pondSeed), [pondSeed]);
  const [pondInput, setPondInput] = useState<string>('');
  const [pondFeedback, setPondFeedback] = useState<ChemValidationResult | null>(null);

  const handleCheckMole = () => {
    const res = validateMoleFormulaAnswer(molChallenge, empInput, molInput);
    setMolFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm2a_atoms_ponderal',
      subtopic: 'empirical_molecular_formula',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  const handleCheckPonderal = () => {
    const res = validatePonderalAnswer(pondChallenge, Number(pondInput.replace(',', '.')));
    setPondFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm2a_atoms_ponderal',
      subtopic: 'ponderal_laws',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      <div className="inline-flex gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
        <button
          type="button"
          onClick={() => setSubMode('empirical')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subMode === 'empirical'
              ? 'bg-white text-[#0F52BA] shadow-soft-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. Fórmula Empírica y Molecular
        </button>
        <button
          type="button"
          onClick={() => setSubMode('ponderal')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subMode === 'ponderal'
              ? 'bg-white text-[#0F52BA] shadow-soft-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. Lavoisier, Proust y Dalton
        </button>
      </div>

      {subMode === 'empirical' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                {molChallenge.title} · Mol y Composición Centesimal
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">{molChallenge.prompt}</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase text-slate-500 block">
                  Fórmula Empírica (ej. CH2O, P2O5)
                </span>
                <input
                  type="text"
                  value={empInput}
                  onChange={(e) => {
                    setEmpInput(e.target.value);
                    setMolFeedback(null);
                  }}
                  placeholder="Ej. CH2O"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0F52BA]"
                />
              </label>

              <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase text-slate-500 block">
                  Fórmula Molecular (ej. C6H12O6)
                </span>
                <input
                  type="text"
                  value={molInput}
                  onChange={(e) => {
                    setMolInput(e.target.value);
                    setMolFeedback(null);
                  }}
                  placeholder="Ej. C6H12O6"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0F52BA]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCheckMole}
                disabled={!empInput.trim() || !molInput.trim()}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Verificar fórmulas</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMolSeed((s) => s + 1);
                  setEmpInput('');
                  setMolInput('');
                  setMolFeedback(null);
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Otro compuesto</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {molFeedback && <CausalFeedbackPanel result={molFeedback} />}
        </div>
      )}

      {subMode === 'ponderal' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                {pondChallenge.title}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">{pondChallenge.prompt}</h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={pondInput}
                onChange={(e) => {
                  setPondInput(e.target.value);
                  setPondFeedback(null);
                }}
                placeholder={`Valor en ${pondChallenge.unit}`}
                className="min-h-[48px] px-4 rounded-2xl bg-slate-50 border border-slate-300 text-sm font-mono font-bold text-slate-900 w-52"
              />
              <span className="text-xs font-mono font-bold text-slate-500">
                {pondChallenge.unit}
              </span>

              <button
                type="button"
                onClick={handleCheckPonderal}
                disabled={!pondInput.trim()}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Comprobar cálculo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPondSeed((s) => s + 1);
                  setPondInput('');
                  setPondFeedback(null);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Otra ley</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {pondFeedback && <CausalFeedbackPanel result={pondFeedback} />}
        </div>
      )}
    </div>
  );
};
