/**
 * @file IsotopeOverlayCard.tsx
 * @description Micro-lienzo interactivo de Isótopos e Iones (M2A) usando directamente la
 * primitiva `<ChemFormula mode="editable-overlay" interactiveOverlay={{ mode: 'nuclear' }} />`
 * para escribir A, Z y carga q alrededor del símbolo junto con p⁺, n⁰ y e⁻.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  generateIsotopeChallenge,
  validateIsotopeOverlay,
} from '../../../engines/chemistry/m2a-atoms-ponderal/IsotopeEngine';
import { ChemFormula } from '../ChemFormula';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface IsotopeOverlayCardProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

/**
 * Tarjeta interactiva con escritura nuclear directa sobre el símbolo químico.
 */
export const IsotopeOverlayCard: React.FC<IsotopeOverlayCardProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [seed, setSeed] = useState<number>(0);
  const challenge = useMemo(() => generateIsotopeChallenge(seed), [seed]);

  const [nuclearSlots, setNuclearSlots] = useState<Record<string, string>>({
    A: '',
    Z: '',
    q: '',
  });
  const [protons, setProtons] = useState<string>('');
  const [neutrons, setNeutrons] = useState<string>('');
  const [electrons, setElectrons] = useState<string>('');
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  const resetAll = (nextSeed: number) => {
    setSeed(nextSeed);
    setNuclearSlots({ A: '', Z: '', q: '' });
    setProtons('');
    setNeutrons('');
    setElectrons('');
    setFeedback(null);
  };

  const handleCheck = () => {
    const res = validateIsotopeOverlay(challenge.spec, {
      A: nuclearSlots.A.trim() ? nuclearSlots.A : undefined,
      Z: nuclearSlots.Z.trim() ? nuclearSlots.Z : undefined,
      q: nuclearSlots.q.trim() ? nuclearSlots.q : undefined,
      protons: protons.trim() ? Number(protons) : undefined,
      neutrons: neutrons.trim() ? Number(neutrons) : undefined,
      electrons: electrons.trim() ? Number(electrons) : undefined,
    });
    setFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm2a_atoms_ponderal',
      subtopic: 'formula_overlay_input',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            Notación Nuclear Interactiva · {challenge.spec.name} (Caso #{seed + 1})
          </span>
          <h3 className="text-lg font-extrabold text-slate-900">{challenge.prompt}</h3>
          <p className="text-xs text-slate-500">
            Completa las casillas alrededor del símbolo (<span className="font-mono">A</span> arriba-izq,{' '}
            <span className="font-mono">Z</span> abajo-izq, <span className="font-mono">q</span> arriba-der, ej. <span className="font-mono">2+</span> o <span className="font-mono">0</span>) y el conteo de partículas.
          </p>
        </div>

        {/* Primitiva compartida <ChemFormula mode="editable-overlay"/> */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 p-5 rounded-3xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center justify-center px-6 py-4 rounded-2xl bg-white border border-slate-200 shadow-soft-xs">
            <ChemFormula
              formula={challenge.spec.symbol}
              size="xl"
              mode="editable-overlay"
              interactiveOverlay={{
                mode: 'nuclear',
                values: nuclearSlots,
                onChange: (slotKey, nextVal) => {
                  setFeedback(null);
                  setNuclearSlots((prev) => ({ ...prev, [slotKey]: nextVal }));
                },
              }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 flex-1">
            <label className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 block">
                Protones (p⁺)
              </span>
              <input
                type="number"
                value={protons}
                onChange={(e) => {
                  setProtons(e.target.value);
                  setFeedback(null);
                }}
                placeholder={String(challenge.spec.protons)}
                className="w-full min-h-[44px] px-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono font-extrabold text-slate-900"
              />
            </label>
            <label className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 block">
                Neutrones (n⁰)
              </span>
              <input
                type="number"
                value={neutrons}
                onChange={(e) => {
                  setNeutrons(e.target.value);
                  setFeedback(null);
                }}
                placeholder="A − Z"
                className="w-full min-h-[44px] px-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono font-extrabold text-slate-900"
              />
            </label>
            <label className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 block">
                Electrones (e⁻)
              </span>
              <input
                type="number"
                value={electrons}
                onChange={(e) => {
                  setElectrons(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Z − q"
                className="w-full min-h-[44px] px-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono font-extrabold text-slate-900"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCheck}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Validar especie</span>
            </button>
            <button
              type="button"
              onClick={() => resetAll(seed)}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => resetAll(seed + 1)}
            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>Siguiente isótopo / ion</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {feedback && <CausalFeedbackPanel result={feedback} />}
    </div>
  );
};
