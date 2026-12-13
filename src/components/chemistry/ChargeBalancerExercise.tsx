/**
 * @file ChargeBalancerExercise.tsx
 * @description Modo interactivo "Balanceador de Cargas": presenta los bloques iónicos (catión y anión)
 * con botones `+ / -` para ajustar sus subíndices estequiométricos hasta alcanzar carga neta 0
 * y respetar las reglas de simplificación mínima.
 */

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Minus, Plus, RotateCcw } from 'lucide-react';
import { gcd } from '../../services/masteryEngine/seededRandom';
import type { ChargeBalancerChallenge } from '../../lib/chemistry/DistractorEngine';
import { ChemFormula } from './ChemFormula';

export interface ChargeBalancerExerciseProps {
  challenge: ChargeBalancerChallenge;
  onComplete: (isCorrect: boolean) => void;
}

/**
 * Componente interactivo del Balanceador de Cargas.
 */
export const ChargeBalancerExercise: React.FC<ChargeBalancerExerciseProps> = ({
  challenge,
  onComplete,
}) => {
  const [catCount, setCatCount] = useState<number>(1);
  const [anCount, setAnCount] = useState<number>(1);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const netCharge = catCount * challenge.cationCharge + anCount * challenge.anionCharge;
  const isNeutral = netCharge === 0;
  const isMinimalRatio = gcd(catCount, anCount) === 1;
  const isSolvedCorrectly = isNeutral && isMinimalRatio;

  const builtFormula = useMemo(() => {
    const cleanCat = challenge.cationFormula.replace(/\^?\d*[+-]$/, '');
    const catWrap = cleanCat === 'NH4' && catCount > 1 ? `(${cleanCat})` : cleanCat;
    const catPart = `${catWrap}${catCount > 1 ? catCount : ''}`;

    const cleanAn = challenge.anionFormula.replace(/\^?\d*[+-]$/, '');
    const isPoly = /[A-Z].*[A-Z]|[A-Z]\d/.test(cleanAn) && cleanAn !== 'O2';
    const anPart =
      cleanAn === 'O2'
        ? catCount === 1 && anCount === 1
          ? 'O2'
          : anCount === 1
          ? 'O2'
          : `(O2)${anCount}`
        : isPoly && anCount > 1
        ? `(${cleanAn})${anCount}`
        : `${cleanAn}${anCount > 1 ? anCount : ''}`;

    return `${catPart}${anPart}`;
  }, [challenge, catCount, anCount]);

  const handleVerify = () => {
    setSubmitted(true);
    onComplete(isSolvedCorrectly);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Bloque Catión */}
        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-[#0F52BA] block">
              Bloque Catión (+)
            </span>
            <ChemFormula formula={challenge.cationFormula} size="lg" className="text-slate-900 mt-1" />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={submitted || catCount <= 1}
              onClick={() => setCatCount((c) => Math.max(1, c - 1))}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-7 text-center font-mono text-base font-extrabold tabular-nums text-slate-900">
              {catCount}
            </span>
            <button
              type="button"
              disabled={submitted || catCount >= 6}
              onClick={() => setCatCount((c) => Math.min(6, c + 1))}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bloque Anión */}
        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-emerald-700 block">
              Bloque Anión (-)
            </span>
            <ChemFormula formula={challenge.anionFormula} size="lg" className="text-slate-900 mt-1" />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={submitted || anCount <= 1}
              onClick={() => setAnCount((a) => Math.max(1, a - 1))}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-7 text-center font-mono text-base font-extrabold tabular-nums text-slate-900">
              {anCount}
            </span>
            <button
              type="button"
              disabled={submitted || anCount >= 6}
              onClick={() => setAnCount((a) => Math.min(6, a + 1))}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Medidor de Carga Neta en vivo */}
      <div
        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-colors ${
          isSolvedCorrectly
            ? 'bg-emerald-50 border-emerald-300'
            : isNeutral
            ? 'bg-amber-50 border-amber-300'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div>
          <span className="text-[10px] font-mono uppercase font-bold text-slate-500 block">
            Fórmula resultante y Balance Σq
          </span>
          <div className="flex items-center gap-3 mt-1">
            <ChemFormula formula={builtFormula} size="xl" className="text-slate-900" />
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold tabular-nums ${
                isNeutral
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-800'
              }`}
            >
              Σq = {netCharge > 0 ? `+${netCharge}` : netCharge}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!submitted ? (
            <button
              type="button"
              onClick={handleVerify}
              className="px-4 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Comprobar Balance</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCatCount(1);
                setAnCount(1);
                setSubmitted(false);
              }}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reintentar</span>
            </button>
          )}
        </div>
      </div>

      {isNeutral && !isMinimalRatio && (
        <p className="text-xs font-semibold text-amber-800 bg-amber-50 px-3.5 py-2 rounded-xl border border-amber-200">
          La carga neta ya suma 0, pero los subíndices ({catCount}, {anCount}) aún pueden simplificarse por MCD = {gcd(catCount, anCount)}.
        </p>
      )}
    </div>
  );
};

