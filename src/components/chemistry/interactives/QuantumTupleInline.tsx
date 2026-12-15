/**
 * @file QuantumTupleInline.tsx
 * @description Micro-lienzo interactivo de Números Cuánticos (n, l, ml, ms): combina
 * validación de cuartetos posibles vs imposibles, conteo exacto bajo restricciones
 * (ej. n=4, ml=+1 → 6 e⁻) y determinación inline del electrón diferenciador.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  countElectronsMatchingConstraint,
  generateQuantumTupleChallenge,
  getDifferentiatingElectronTuple,
  validateQuantumTuple,
} from '../../../engines/chemistry/m3-quantum/QuantumNumbersEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface QuantumTupleInlineProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

/**
 * Práctica interactiva de cuartetos (n, ℓ, mℓ, ms) y conteos bajo restricción.
 */
export const QuantumTupleInline: React.FC<QuantumTupleInlineProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [seed, setSeed] = useState<number>(0);
  const challenge = useMemo(() => generateQuantumTupleChallenge(seed), [seed]);

  const [choiceValid, setChoiceValid] = useState<'valid' | 'invalid' | null>(null);
  const [countInput, setCountInput] = useState<string>('');
  const [nVal, setNVal] = useState<string>('2');
  const [lVal, setLVal] = useState<string>('1');
  const [mlVal, setMlVal] = useState<string>('1');
  const [msVal, setMsVal] = useState<'0.5' | '-0.5'>('0.5');
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  const loadNext = () => {
    setSeed((s) => s + 1);
    setChoiceValid(null);
    setCountInput('');
    setFeedback(null);
  };

  const handleSubmit = () => {
    let result: ChemValidationResult;

    if (challenge.mode === 'validate_impossible' && challenge.tuple) {
      const tupleCheck = validateQuantumTuple(
        challenge.tuple.n,
        challenge.tuple.l,
        challenge.tuple.ml,
        challenge.tuple.ms
      );
      const userSaidValid = choiceValid === 'valid';
      const isRight = userSaidValid === Boolean(challenge.expectedValid);

      result = {
        isCorrect: isRight,
        errorTag: isRight ? undefined : tupleCheck.errorTag ?? 'quantum_tuple_misclassified',
        verdictTitle: isRight
          ? '¡Diagnóstico cuántico exacto!'
          : challenge.expectedValid
          ? 'Este cuarteto SÍ es físicamente válido'
          : tupleCheck.verdictTitle,
        summary: tupleCheck.summary,
        steps: tupleCheck.steps,
        appliedLawIds: ['pauli_exclusion'],
      };
    } else if (challenge.mode === 'count_constraint' && challenge.constraint) {
      const parsed = Number(countInput);
      const computed = countElectronsMatchingConstraint(challenge.constraint);
      const isRight = Number.isInteger(parsed) && parsed === computed.count;
      result = {
        isCorrect: isRight,
        errorTag: isRight ? undefined : 'quantum_constraint_count_error',
        verdictTitle: isRight
          ? `¡Exacto! Caben ${computed.count} electrones`
          : `Conteo incorrecto (esperado: ${computed.count} e⁻)`,
        summary: isRight
          ? `Los orbitales compatibles pertenecen a ${computed.subshells.join(', ')}, alojando ${computed.count} electrones en total.`
          : `Revisando los subniveles ${computed.subshells.join(', ')}, la capacidad máxima exacta es ${computed.count} electrones.`,
        steps: computed.steps,
        appliedLawIds: ['pauli_exclusion'],
      };
    } else {
      const z = challenge.atomicNumber ?? 7;
      const expected = getDifferentiatingElectronTuple(z);
      const userN = Number(nVal);
      const userL = Number(lVal);
      const userMl = Number(mlVal);
      const userMs = Number(msVal);

      const tupleValid = validateQuantumTuple(userN, userL, userMl, userMs);
      if (!tupleValid.isCorrect) {
        result = tupleValid;
      } else {
        const isRight =
          userN === expected.n &&
          userL === expected.l &&
          userMl === expected.ml &&
          userMs === expected.ms;
        result = {
          isCorrect: isRight,
          errorTag: isRight ? undefined : 'differentiating_electron_mismatch',
          verdictTitle: isRight
            ? '¡Electrón diferenciador exacto!'
            : 'Revisa el último orbital ocupado y su espín',
          summary: `Para Z = ${z}, el electrón diferenciador ocupa ${expected.subshellLabel} con cuarteto (${expected.n}, ${expected.l}, ${expected.ml >= 0 ? `+${expected.ml}` : expected.ml}, ${expected.ms > 0 ? '+1/2' : '−1/2'}).`,
          steps: expected.steps,
          appliedLawIds: ['aufbau_principle', 'hund_rule'],
        };
      }
    }

    setFeedback(result);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm3_quantum',
      subtopic: 'quantum_tuple_inline',
      isCorrect: result.isCorrect,
      errorTag: result.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            Números Cuánticos · Reto #{seed + 1}
          </span>
          <h3 className="text-lg font-extrabold text-slate-900">{challenge.prompt}</h3>
        </div>

        {challenge.mode === 'validate_impossible' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(
              [
                { id: 'valid', label: 'Sí, es un estado permitido' },
                { id: 'invalid', label: 'No, viola las restricciones cuánticas' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setChoiceValid(opt.id);
                  setFeedback(null);
                }}
                className={`min-h-[48px] px-4 py-3 rounded-2xl border text-xs font-bold text-left transition-all cursor-pointer ${
                  choiceValid === opt.id
                    ? 'bg-blue-50 border-[#0F52BA] text-[#0F52BA] ring-2 ring-[#0F52BA]/20'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {challenge.mode === 'count_constraint' && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-bold text-slate-700">
              Número máximo de electrones:
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={countInput}
              onChange={(e) => {
                setCountInput(e.target.value);
                setFeedback(null);
              }}
              placeholder="Ej. 6"
              className="w-28 min-h-[44px] px-3 rounded-2xl border border-slate-300 bg-slate-50 text-sm font-mono font-extrabold text-slate-900 focus:outline-none focus:border-[#0F52BA]"
            />
          </div>
        )}

        {challenge.mode === 'differentiating_electron' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 block">n</span>
              <input
                type="number"
                value={nVal}
                onChange={(e) => {
                  setNVal(e.target.value);
                  setFeedback(null);
                }}
                className="w-full min-h-[44px] px-2 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900"
              />
            </label>
            <label className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 block">ℓ</span>
              <input
                type="number"
                value={lVal}
                onChange={(e) => {
                  setLVal(e.target.value);
                  setFeedback(null);
                }}
                className="w-full min-h-[44px] px-2 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900"
              />
            </label>
            <label className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 block">mℓ</span>
              <input
                type="number"
                value={mlVal}
                onChange={(e) => {
                  setMlVal(e.target.value);
                  setFeedback(null);
                }}
                className="w-full min-h-[44px] px-2 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900"
              />
            </label>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 block">ms</span>
              <div className="grid grid-cols-2 gap-1">
                {(['0.5', '-0.5'] as const).map((spin) => (
                  <button
                    key={spin}
                    type="button"
                    onClick={() => {
                      setMsVal(spin);
                      setFeedback(null);
                    }}
                    className={`min-h-[44px] rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                      msVal === spin
                        ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    {spin === '0.5' ? '+½' : '−½'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={
              (challenge.mode === 'validate_impossible' && choiceValid === null) ||
              (challenge.mode === 'count_constraint' && !countInput.trim())
            }
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Comprobar respuesta</span>
          </button>

          <button
            type="button"
            onClick={loadNext}
            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>Nuevo reto</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {feedback && <CausalFeedbackPanel result={feedback} />}
    </div>
  );
};
