/**
 * @file EquationBalancerRedoxCanvas.tsx
 * @description Entrenador interactivo para M7 (Estequiometría, Balanceo y RedOx) con 3 modos:
 * 1) Balanceo inline de ecuaciones con contador atómico reactivos vs productos en vivo;
 * 2) RedOx Rayos X con `<ChemFormula mode="editable-overlay" />` y selector oxidante/reductor;
 * 3) Reactivo Limitante, Pureza y Rendimiento.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Scale } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  computeReactionAtomInventory,
  generateLimitingReagentChallenge,
  generateRedoxChallenge,
  REACTION_BALANCE_BANK,
  validateBalancedEquation,
  validateLimitingReagentAnswer,
  validateRedoxOverlay,
} from '../../../engines/chemistry/m7-stoichiometry-redox/StoichiometryRedoxEngine';
import { ChemFormula } from '../ChemFormula';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export type M7SubMode = 'balance' | 'redox' | 'limiting';

export interface EquationBalancerRedoxCanvasProps {
  userId: string;
  initialSubMode?: M7SubMode;
  onMasteryRecorded?: () => void;
}

/**
 * Lienzo unificado de balanceo estequiométrico, limitante y RedOx.
 */
export const EquationBalancerRedoxCanvas: React.FC<EquationBalancerRedoxCanvasProps> = ({
  userId,
  initialSubMode = 'balance',
  onMasteryRecorded,
}) => {
  const [subMode, setSubMode] = useState<M7SubMode>(initialSubMode);

  // --- Submodo 1: Balanceo inline ---
  const [rxIdx, setRxIdx] = useState<number>(0);
  const rx = REACTION_BALANCE_BANK[rxIdx % REACTION_BALANCE_BANK.length];
  const totalSlots = rx.reactants.length + rx.products.length;
  const [coeffs, setCoeffs] = useState<string[]>(() => Array.from({ length: totalSlots }, () => '1'));
  const [balanceFeedback, setBalanceFeedback] = useState<ChemValidationResult | null>(null);

  const numericCoeffs = useMemo(
    () => coeffs.map((c) => Number(c || '0')),
    [coeffs]
  );
  const inventory = useMemo(
    () => computeReactionAtomInventory(rx, numericCoeffs),
    [rx, numericCoeffs]
  );

  const selectReaction = (nextIdx: number) => {
    const nextRx = REACTION_BALANCE_BANK[nextIdx % REACTION_BALANCE_BANK.length];
    setRxIdx(nextIdx);
    setCoeffs(
      Array.from({ length: nextRx.reactants.length + nextRx.products.length }, () => '1')
    );
    setBalanceFeedback(null);
  };

  const handleCheckBalance = () => {
    const res = validateBalancedEquation(rx, numericCoeffs);
    setBalanceFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm7_stoichiometry_redox',
      subtopic: 'equation_inline_balance',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  // --- Submodo 2: RedOx ---
  const [redoxSeed, setRedoxSeed] = useState<number>(0);
  const redoxChallenge = useMemo(() => generateRedoxChallenge(redoxSeed), [redoxSeed]);
  const [oxSlots, setOxSlots] = useState<Record<string, string>>({});
  const [oxAgent, setOxAgent] = useState<string>('');
  const [redoxFeedback, setRedoxFeedback] = useState<ChemValidationResult | null>(null);

  const handleCheckRedox = () => {
    const res = validateRedoxOverlay(redoxChallenge, oxSlots, oxAgent);
    setRedoxFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm7_stoichiometry_redox',
      subtopic: 'redox_overlay',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  // --- Submodo 3: Reactivo Limitante ---
  const [limSeed, setLimSeed] = useState<number>(0);
  const limChallenge = useMemo(() => generateLimitingReagentChallenge(limSeed), [limSeed]);
  const [chosenLim, setChosenLim] = useState<string>(limChallenge.reactantA.formula);
  const [productGrams, setProductGrams] = useState<string>('');
  const [limFeedback, setLimFeedback] = useState<ChemValidationResult | null>(null);

  const handleCheckLimiting = () => {
    const res = validateLimitingReagentAnswer(
      limChallenge,
      chosenLim,
      Number(productGrams.replace(',', '.'))
    );
    setLimFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm7_stoichiometry_redox',
      subtopic: 'limiting_reagent',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
        {(
          [
            { id: 'balance', label: '1. Balanceo Inline' },
            { id: 'redox', label: '2. RedOx Rayos X' },
            { id: 'limiting', label: '3. Limitante y Rendimiento' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubMode(tab.id)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              subMode === tab.id
                ? 'bg-white text-[#0F52BA] shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subMode === 'balance' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5" />
                <span>{rx.category} · {rx.title}</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Ajusta los coeficientes enteros mínimos delante de cada fórmula
              </h3>
            </div>

            {/* Ecuación editable inline */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center gap-2.5">
              {rx.reactants.map((sp, i) => (
                <React.Fragment key={`r-${sp.formula}`}>
                  {i > 0 && <span className="text-lg font-bold text-slate-400">+</span>}
                  <div className="inline-flex items-center gap-1.5 bg-white px-2.5 py-2 rounded-2xl border border-slate-200">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={coeffs[i] ?? '1'}
                      onChange={(e) => {
                        setBalanceFeedback(null);
                        setCoeffs((prev) =>
                          prev.map((val, cIdx) => (cIdx === i ? e.target.value : val))
                        );
                      }}
                      aria-label={`Coeficiente de ${sp.formula}`}
                      className="w-12 min-h-[44px] text-center rounded-xl bg-slate-50 border border-slate-300 font-mono font-extrabold text-[#0F52BA] focus:outline-none focus:border-[#0F52BA]"
                    />
                    <ChemFormula formula={sp.formula} size="lg" />
                  </div>
                </React.Fragment>
              ))}

              <span className="text-xl font-extrabold text-slate-700 mx-1">→</span>

              {rx.products.map((sp, i) => {
                const slotIdx = rx.reactants.length + i;
                return (
                  <React.Fragment key={`p-${sp.formula}`}>
                    {i > 0 && <span className="text-lg font-bold text-slate-400">+</span>}
                    <div className="inline-flex items-center gap-1.5 bg-white px-2.5 py-2 rounded-2xl border border-slate-200">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={coeffs[slotIdx] ?? '1'}
                        onChange={(e) => {
                          setBalanceFeedback(null);
                          setCoeffs((prev) =>
                            prev.map((val, cIdx) => (cIdx === slotIdx ? e.target.value : val))
                          );
                        }}
                        aria-label={`Coeficiente de ${sp.formula}`}
                        className="w-12 min-h-[44px] text-center rounded-xl bg-slate-50 border border-slate-300 font-mono font-extrabold text-[#0F52BA] focus:outline-none focus:border-[#0F52BA]"
                      />
                      <ChemFormula formula={sp.formula} size="lg" />
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Contador de átomos en vivo */}
            <div className="flex flex-wrap gap-2">
              {inventory.allElements.map((el) => {
                const l = inventory.left[el] ?? 0;
                const r = inventory.right[el] ?? 0;
                const eq = l === r && l > 0;
                return (
                  <div
                    key={el}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tabular-nums ${
                      eq
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {el}: {l} izq. vs {r} der.
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCheckBalance}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Comprobar balanceo</span>
              </button>

              <button
                type="button"
                onClick={() => selectReaction((rxIdx + 1) % REACTION_BALANCE_BANK.length)}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Siguiente ecuación</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {balanceFeedback && <CausalFeedbackPanel result={balanceFeedback} />}
        </div>
      )}

      {subMode === 'redox' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                {redoxChallenge.title}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Asigna el estado de oxidación encima de cada átomo e identifica el Agente Oxidante
              </h3>
              <p className="text-xs font-mono text-slate-600">{redoxChallenge.equationDisplay}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center gap-6">
              <div className="px-5 py-3 rounded-2xl bg-white border border-slate-200">
                <ChemFormula
                  formula={redoxChallenge.targetFormula}
                  size="xl"
                  mode="editable-overlay"
                  interactiveOverlay={{
                    mode: 'top-atoms',
                    values: oxSlots,
                    onChange: (slotKey, val) => {
                      setRedoxFeedback(null);
                      setOxSlots((prev) => ({ ...prev, [slotKey]: val }));
                    },
                    placeholder: '?',
                  }}
                />
              </div>

              <div className="space-y-2 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  ¿Cuál especie actúa como AGENTE OXIDANTE?
                </span>
                <div className="flex flex-wrap gap-2">
                  {redoxChallenge.candidates.map((cand) => (
                    <button
                      key={cand}
                      type="button"
                      onClick={() => {
                        setRedoxFeedback(null);
                        setOxAgent(cand);
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded-2xl border text-xs font-bold cursor-pointer ${
                        oxAgent === cand
                          ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      <ChemFormula formula={cand} size="sm" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCheckRedox}
                disabled={!oxAgent}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Validar RedOx</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRedoxSeed((s) => s + 1);
                  setOxSlots({});
                  setOxAgent('');
                  setRedoxFeedback(null);
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Siguiente RedOx</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {redoxFeedback && <CausalFeedbackPanel result={redoxFeedback} />}
        </div>
      )}

      {subMode === 'limiting' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                {limChallenge.title}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {limChallenge.equationDisplay}
              </h3>
              <p className="text-xs text-slate-600">
                Reactivo A: <strong>{limChallenge.reactantA.massG} g</strong> de{' '}
                {limChallenge.reactantA.formula} (pureza {limChallenge.reactantA.purityPercent}%)
                {limChallenge.reactantB.massG > 0 && (
                  <>
                    {' '}
                    · Reactivo B: <strong>{limChallenge.reactantB.massG} g</strong> de{' '}
                    {limChallenge.reactantB.formula} (pureza{' '}
                    {limChallenge.reactantB.purityPercent}%)
                  </>
                )}{' '}
                · Rendimiento real: <strong>{limChallenge.yieldPercent}%</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  1. Reactivo limitante
                </span>
                <div className="flex flex-wrap gap-2">
                  {[limChallenge.reactantA.formula, limChallenge.reactantB.formula]
                    .filter((f) => f !== 'Calor')
                    .map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          setLimFeedback(null);
                          setChosenLim(f);
                        }}
                        className={`min-h-[44px] px-4 py-2 rounded-2xl border text-xs font-bold cursor-pointer ${
                          chosenLim === f
                            ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                </div>
              </div>

              <label className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  2. Masa real de {limChallenge.product.formula} obtenida (g)
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={productGrams}
                  onChange={(e) => {
                    setLimFeedback(null);
                    setProductGrams(e.target.value);
                  }}
                  placeholder={`Ej. ${limChallenge.expectedProductGrams}`}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-slate-50 border border-slate-300 font-mono font-bold text-slate-900"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCheckLimiting}
                disabled={!productGrams.trim()}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Comprobar estequiometría</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = limSeed + 1;
                  const ch = generateLimitingReagentChallenge(next);
                  setLimSeed(next);
                  setChosenLim(ch.reactantA.formula);
                  setProductGrams('');
                  setLimFeedback(null);
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Otro problema</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {limFeedback && <CausalFeedbackPanel result={limFeedback} />}
        </div>
      )}
    </div>
  );
};
