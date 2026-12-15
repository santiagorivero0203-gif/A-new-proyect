/**
 * @file SubshellConfigInline.tsx
 * @description Micro-lienzo inline donde el estudiante escribe directamente los superíndices
 * electrónicos sobre cada subnivel (`1s[ ] 2s[ ] 2p[ ] ... 4s[ ] 3d[ ]`) para átomos neutros
 * (incluyendo Cr y Cu) y cationes del bloque d (`Fe²⁺`, `Fe³⁺`, `Cu⁺`, `Cu²⁺`, `Cr³⁺`).
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  formatSpeciesConfig,
  getVisibleSubshellsForSpecies,
  validateSubshellConfig,
} from '../../../engines/chemistry/m3-quantum/ElectronConfigEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface SubshellConfigInlineProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

const SPECIES_LIST: ReadonlyArray<{ z: number; charge: number; focus: string }> = [
  { z: 24, charge: 0, focus: 'Anomalía d⁵ semilleno' },
  { z: 29, charge: 0, focus: 'Anomalía d¹⁰ lleno' },
  { z: 26, charge: 2, focus: 'Catión 3d: pérdida prioritaria de 4s' },
  { z: 26, charge: 3, focus: 'Ion férrico Fe³⁺' },
  { z: 29, charge: 1, focus: 'Ion cuproso Cu⁺' },
  { z: 29, charge: 2, focus: 'Ion cúprico Cu²⁺' },
  { z: 24, charge: 3, focus: 'Ion crómico Cr³⁺' },
];

/**
 * Slots inline editables para completar superíndices sobre subniveles cuánticos.
 */
export const SubshellConfigInline: React.FC<SubshellConfigInlineProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [idx, setIdx] = useState<number>(0);
  const current = SPECIES_LIST[idx % SPECIES_LIST.length];
  const visibleSubshells = useMemo(
    () => getVisibleSubshellsForSpecies(current.z, current.charge),
    [current.z, current.charge]
  );
  const meta = useMemo(
    () => formatSpeciesConfig(current.z, current.charge),
    [current.z, current.charge]
  );

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  const selectCase = (nextIdx: number) => {
    setIdx(nextIdx);
    setInputs({});
    setFeedback(null);
  };

  const handleChangeCount = (label: string, raw: string) => {
    setFeedback(null);
    const cleaned = raw.replace(/[^0-9]/g, '').slice(0, 2);
    setInputs((prev) => ({ ...prev, [label]: cleaned }));
  };

  const handleCheck = () => {
    const numericCounts: Record<string, number> = {};
    for (const sub of visibleSubshells) {
      numericCounts[sub.label] = Number(inputs[sub.label] || '0');
    }
    const res = validateSubshellConfig(current.z, current.charge, numericCounts);
    setFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm3_quantum',
      subtopic: 'subshell_config_inline',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      {/* Selector de especies */}
      <div className="flex flex-wrap gap-1.5">
        {SPECIES_LIST.map((sp, spIdx) => {
          const spMeta = formatSpeciesConfig(sp.z, sp.charge);
          return (
            <button
              key={`${sp.z}-${sp.charge}`}
              type="button"
              onClick={() => selectCase(spIdx)}
              className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                spIdx === idx
                  ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {spMeta.symbolLabel}
            </button>
          );
        })}
      </div>

      {/* Lienzo de superíndices inline */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            Configuración Electrónica Inline · {current.focus}
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Escribe el número de electrones en cada subnivel para{' '}
            <span className="text-[#0F52BA]">{meta.symbolLabel}</span>
          </h3>
          <p className="text-xs text-slate-500">
            Si un subnivel queda vacío tras ionizarse (como 4s en cationes 3d), deja 0 o vacío en su casilla.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
          {visibleSubshells.map((sub) => {
            const val = inputs[sub.label] ?? '';
            return (
              <label
                key={sub.label}
                className="inline-flex items-start gap-1 px-2.5 py-2 rounded-2xl bg-white border border-slate-200 shadow-soft-xs"
              >
                <span className="text-base sm:text-lg font-mono font-extrabold text-slate-900 leading-none pt-2">
                  {sub.label}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={val}
                  onChange={(e) => handleChangeCount(sub.label, e.target.value)}
                  placeholder="0"
                  aria-label={`Electrones en ${sub.label}`}
                  className="w-11 h-11 text-center text-xs font-mono font-extrabold rounded-xl border border-slate-300 bg-slate-50 text-[#0F52BA] focus:outline-none focus:border-[#0F52BA] focus:bg-white -mt-1"
                />
              </label>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCheck}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Validar configuración</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInputs({});
                setFeedback(null);
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => selectCase((idx + 1) % SPECIES_LIST.length)}
            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>Siguiente especie</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {feedback && <CausalFeedbackPanel result={feedback} />}
    </div>
  );
};
