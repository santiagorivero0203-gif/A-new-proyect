/**
 * @file StatesAndPhaseCanvas.tsx
 * @description Entrenador interactivo para M8 (Estados de la Materia) con 3 sub-lienzos:
 * 1) Gases Ideales (PV=nRT), Ley de Charles y Ley de Graham con alerta automática °C vs K;
 * 2) Comparador de Fuerzas Intermoleculares y Puntos de Ebullición;
 * 3) Diagrama de Fases P–T interactivo en SVG limpio con clic directo sobre regiones e hitos.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Flame, Wind } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  generateGasLawChallenge,
  generateIntermolecularChallenge,
  PHASE_DIAGRAM_CHALLENGES,
  validateGasLawAnswer,
  validateIntermolecularChoice,
  validatePhaseDiagramSelection,
  type PhaseRegionId,
} from '../../../engines/chemistry/m8-states-matter/StatesOfMatterEngine';
import { ChemFormula } from '../ChemFormula';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export type M8SubMode = 'gases' | 'imf' | 'phase_diagram';

export interface StatesAndPhaseCanvasProps {
  userId: string;
  initialSubMode?: M8SubMode;
  onMasteryRecorded?: () => void;
}

/**
 * Lienzo unificado de Gases, Fuerzas Intermoleculares y Diagrama de Fases P–T.
 */
export const StatesAndPhaseCanvas: React.FC<StatesAndPhaseCanvasProps> = ({
  userId,
  initialSubMode = 'gases',
  onMasteryRecorded,
}) => {
  const [subMode, setSubMode] = useState<M8SubMode>(initialSubMode);

  // --- Submodo 1: Gases y Graham ---
  const [gasSeed, setGasSeed] = useState<number>(0);
  const gasChallenge = useMemo(() => generateGasLawChallenge(gasSeed), [gasSeed]);
  const [gasInput, setGasInput] = useState<string>('');
  const [gasFeedback, setGasFeedback] = useState<ChemValidationResult | null>(null);

  const handleCheckGas = () => {
    const res = validateGasLawAnswer(gasChallenge, Number(gasInput.replace(',', '.')));
    setGasFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm8_states_matter',
      subtopic: 'gas_laws',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  // --- Submodo 2: Fuerzas Intermoleculares ---
  const [imfSeed, setImfSeed] = useState<number>(0);
  const imfChallenge = useMemo(() => generateIntermolecularChallenge(imfSeed), [imfSeed]);
  const [imfFeedback, setImfFeedback] = useState<ChemValidationResult | null>(null);

  const handleChooseImf = (formula: string) => {
    const res = validateIntermolecularChoice(imfChallenge, formula);
    setImfFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm8_states_matter',
      subtopic: 'intermolecular_forces',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  // --- Submodo 3: Diagrama de Fases P-T SVG ---
  const [pdIdx, setPdIdx] = useState<number>(0);
  const pdChallenge = PHASE_DIAGRAM_CHALLENGES[pdIdx % PHASE_DIAGRAM_CHALLENGES.length];
  const [clickedRegion, setClickedRegion] = useState<PhaseRegionId | null>(null);
  const [pdFeedback, setPdFeedback] = useState<ChemValidationResult | null>(null);

  const handlePhaseClick = (region: PhaseRegionId) => {
    setClickedRegion(region);
    const res = validatePhaseDiagramSelection(pdChallenge, region);
    setPdFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm8_states_matter',
      subtopic: 'phase_diagram_click',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
        {(
          [
            { id: 'gases', label: '1. Gases Ideales y Graham' },
            { id: 'imf', label: '2. Fuerzas Intermoleculares' },
            { id: 'phase_diagram', label: '3. Diagrama P–T (SVG)' },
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

      {subMode === 'gases' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5" />
                <span>{gasChallenge.title} · {gasChallenge.formulaDisplay}</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                {gasChallenge.prompt}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={gasInput}
                onChange={(e) => {
                  setGasInput(e.target.value);
                  setGasFeedback(null);
                }}
                placeholder="Resultado numérico..."
                className="min-h-[48px] px-4 rounded-2xl bg-slate-50 border border-slate-300 text-sm font-mono font-bold text-slate-900 w-52"
              />
              <span className="text-xs font-mono font-bold text-slate-500">
                {gasChallenge.unit}
              </span>

              <button
                type="button"
                onClick={handleCheckGas}
                disabled={!gasInput.trim()}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Verificar respuesta</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setGasSeed((s) => s + 1);
                  setGasInput('');
                  setGasFeedback(null);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Otro problema</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {gasFeedback && <CausalFeedbackPanel result={gasFeedback} />}
        </div>
      )}

      {subMode === 'imf' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                <span>Cohesión Molecular y Ebullición</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">{imfChallenge.prompt}</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[imfChallenge.speciesA, imfChallenge.speciesB].map((sp) => (
                <button
                  key={sp.formula}
                  type="button"
                  onClick={() => handleChooseImf(sp.formula)}
                  className="min-h-[64px] p-4 rounded-2xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-[#0F52BA] text-left transition-all cursor-pointer space-y-1"
                >
                  <div className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <ChemFormula formula={sp.formula} size="md" />
                    <span className="text-xs font-semibold text-slate-500">({sp.name})</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Fuerza predominante: {sp.dominantImf}
                  </p>
                </button>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setImfSeed((s) => s + 1);
                  setImfFeedback(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Siguiente pareja</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {imfFeedback && <CausalFeedbackPanel result={imfFeedback} />}
        </div>
      )}

      {subMode === 'phase_diagram' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                Diagrama de Fases P–T Interactivo · Reto #{pdIdx + 1}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">{pdChallenge.prompt}</h3>
            </div>

            {/* SVG limpio editorial P-T con regiones e hitos clicables */}
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 560 320"
                className="w-full max-w-xl mx-auto rounded-2xl border border-slate-200 bg-slate-50/70"
                role="img"
                aria-label="Diagrama de fases presión versus temperatura interactivo"
              >
                {/* Ejes */}
                <line x1="55" y1="20" x2="55" y2="275" stroke="#334155" strokeWidth="2.5" />
                <line x1="55" y1="275" x2="530" y2="275" stroke="#334155" strokeWidth="2.5" />
                <text x="18" y="34" fontSize="12" fontWeight="700" fill="#0F52BA">P</text>
                <text x="512" y="298" fontSize="12" fontWeight="700" fill="#0F52BA">T</text>

                {/* Región Sólido */}
                <polygon
                  points="57,22 215,22 195,185 57,265"
                  fill={clickedRegion === 'solid' ? '#bfdbfe' : '#e0f2fe'}
                  fillOpacity="0.65"
                  className="cursor-pointer hover:fill-blue-200 transition-colors"
                  onClick={() => handlePhaseClick('solid')}
                />
                <text
                  x="110"
                  y="130"
                  fontSize="14"
                  fontWeight="800"
                  fill="#0f172a"
                  className="pointer-events-none"
                >
                  SÓLIDO
                </text>

                {/* Región Líquido */}
                <polygon
                  points="215,22 395,22 395,105 195,185"
                  fill={clickedRegion === 'liquid' ? '#bbf7d0' : '#dcfce7'}
                  fillOpacity="0.6"
                  className="cursor-pointer hover:fill-emerald-200 transition-colors"
                  onClick={() => handlePhaseClick('liquid')}
                />
                <text
                  x="265"
                  y="105"
                  fontSize="14"
                  fontWeight="800"
                  fill="#065f46"
                  className="pointer-events-none"
                >
                  LÍQUIDO
                </text>

                {/* Región Fluido Supercrítico */}
                <rect
                  x="395"
                  y="22"
                  width="130"
                  height="83"
                  fill={clickedRegion === 'supercritical' ? '#fde68a' : '#fef3c7'}
                  fillOpacity="0.7"
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  className="cursor-pointer hover:fill-amber-200 transition-colors"
                  onClick={() => handlePhaseClick('supercritical')}
                />
                <text
                  x="410"
                  y="60"
                  fontSize="11"
                  fontWeight="800"
                  fill="#92400e"
                  className="pointer-events-none"
                >
                  SUPERCRÍTICO
                </text>

                {/* Región Gas */}
                <polygon
                  points="57,265 195,185 395,105 525,105 525,273 57,273"
                  fill={clickedRegion === 'gas' ? '#e2e8f0' : '#f1f5f9'}
                  fillOpacity="0.75"
                  className="cursor-pointer hover:fill-slate-200 transition-colors"
                  onClick={() => handlePhaseClick('gas')}
                />
                <text
                  x="320"
                  y="225"
                  fontSize="14"
                  fontWeight="800"
                  fill="#334155"
                  className="pointer-events-none"
                >
                  GAS / VAPOR
                </text>

                {/* Curvas de equilibrio */}
                <path d="M 57 265 Q 130 230 195 185" fill="none" stroke="#0f172a" strokeWidth="2.5" />
                <path d="M 195 185 L 215 22" fill="none" stroke="#0f172a" strokeWidth="2.5" />
                <path d="M 195 185 Q 305 160 395 105" fill="none" stroke="#0f172a" strokeWidth="2.5" />

                {/* Hito: Punto Triple */}
                <circle
                  cx="195"
                  cy="185"
                  r="14"
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => handlePhaseClick('triple_point')}
                />
                <circle
                  cx="195"
                  cy="185"
                  r="7"
                  fill="#0F52BA"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="pointer-events-none"
                />

                {/* Hito: Punto Crítico */}
                <circle
                  cx="395"
                  cy="105"
                  r="14"
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => handlePhaseClick('critical_point')}
                />
                <circle
                  cx="395"
                  cy="105"
                  r="7"
                  fill="#dc2626"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="pointer-events-none"
                />
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-500">
                Toca directamente una región (Sólido, Líquido, Gas, Supercrítico) o un punto marcado.
              </span>
              <button
                type="button"
                onClick={() => {
                  setPdIdx((i) => i + 1);
                  setClickedRegion(null);
                  setPdFeedback(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Siguiente pregunta P–T</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {pdFeedback && <CausalFeedbackPanel result={pdFeedback} />}
        </div>
      )}
    </div>
  );
};
