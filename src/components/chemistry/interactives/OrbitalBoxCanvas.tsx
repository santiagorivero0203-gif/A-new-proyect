/**
 * @file OrbitalBoxCanvas.tsx
 * @description Lienzo táctil interactivo de cajas orbitales (1s..3d) para M3 Cuántica.
 * Cada caja mide ≥ 44×44 px y cicla entre vacío → ↑ → ↑↓ → vacío (con botón opcional de
 * trampa Pauli ↑↑ para experimentación guiada), validando Pauli, Hund, Aufbau, anomalías Cr/Cu
 * y cationes de transición (pérdida de 4s) mediante `CausalFeedbackPanel`.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  formatSpeciesConfig,
  getVisibleSubshellsForSpecies,
  validateOrbitalBoxes,
  type OrbitalBoxState,
  type UserOrbitalSubshell,
} from '../../../engines/chemistry/m3-quantum/ElectronConfigEngine';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface OrbitalBoxCanvasProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

interface OrbitalExerciseSpec {
  id: string;
  atomicNumber: number;
  charge: number;
  hint: string;
}

const ORBITAL_POOL: readonly OrbitalExerciseSpec[] = [
  { id: 'c-neutral', atomicNumber: 6, charge: 0, hint: 'Aplica Hund en 2p sin aparear prematuramente.' },
  { id: 'n-neutral', atomicNumber: 7, charge: 0, hint: 'Tres orbitales p degenerados: cada electrón con espín paralelo.' },
  { id: 'o-neutral', atomicNumber: 8, charge: 0, hint: 'Después de llenar ↑ ↑ ↑ en 2p, el cuarto electrón se aparea.' },
  { id: 'cr-anomaly', atomicNumber: 24, charge: 0, hint: '¡Atención! Anomalía clásica d⁵ semilleno.' },
  { id: 'cu-anomaly', atomicNumber: 29, charge: 0, hint: '¡Atención! Anomalía clásica d¹⁰ completamente lleno.' },
  { id: 'fe2-cation', atomicNumber: 26, charge: 2, hint: 'Catión de transición: ¿de qué nivel se pierden los 2 e⁻ primero?' },
  { id: 'fe3-cation', atomicNumber: 26, charge: 3, hint: 'Catión férrico: vacía primero 4s y luego 1 e⁻ de 3d.' },
  { id: 'cu1-cation', atomicNumber: 29, charge: 1, hint: 'El Cu neutro es [Ar] 3d¹⁰ 4s¹. Al perder 1 e⁻, ¿cuál sale?' },
];

const BOX_SYMBOLS: Record<OrbitalBoxState, string> = {
  empty: '·',
  up: '↑',
  down: '↓',
  up_down: '↑↓',
  up_up: '↑↑',
  down_down: '↓↓',
};

function buildEmptyUserBoxes(atomicNumber: number, charge: number): UserOrbitalSubshell[] {
  return getVisibleSubshellsForSpecies(atomicNumber, charge).map((spec) => ({
    label: spec.label,
    boxes: Array.from({ length: spec.boxCount }, () => 'empty'),
  }));
}

/**
 * Lienzo interactivo de llenado de cajas orbitales para átomos neutros e iones.
 */
export const OrbitalBoxCanvas: React.FC<OrbitalBoxCanvasProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const [idx, setIdx] = useState<number>(0);
  const current = ORBITAL_POOL[idx % ORBITAL_POOL.length];

  const [userSubshells, setUserSubshells] = useState<UserOrbitalSubshell[]>(() =>
    buildEmptyUserBoxes(current.atomicNumber, current.charge)
  );
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  const speciesMeta = useMemo(
    () => formatSpeciesConfig(current.atomicNumber, current.charge),
    [current.atomicNumber, current.charge]
  );

  const visibleSpecs = useMemo(
    () => getVisibleSubshellsForSpecies(current.atomicNumber, current.charge),
    [current.atomicNumber, current.charge]
  );

  const totalPlaced = useMemo(
    () =>
      userSubshells.reduce(
        (acc, sub) =>
          acc +
          sub.boxes.reduce(
            (bAcc, b) =>
              bAcc + (b === 'empty' ? 0 : b === 'up' || b === 'down' ? 1 : 2),
            0
          ),
        0
      ),
    [userSubshells]
  );

  const expectedElectrons = current.atomicNumber - current.charge;

  const selectSpecies = (nextIdx: number) => {
    const spec = ORBITAL_POOL[nextIdx % ORBITAL_POOL.length];
    setIdx(nextIdx);
    setUserSubshells(buildEmptyUserBoxes(spec.atomicNumber, spec.charge));
    setFeedback(null);
  };

  const handleCycleBox = (subIndex: number, boxIndex: number) => {
    setFeedback(null);
    setUserSubshells((prev) =>
      prev.map((sub, sIdx) => {
        if (sIdx !== subIndex) return sub;
        const nextBoxes = sub.boxes.map((state, bIdx) => {
          if (bIdx !== boxIndex) return state;
          if (state === 'empty') return 'up';
          if (state === 'up') return 'up_down';
          return 'empty';
        });
        return { ...sub, boxes: nextBoxes };
      })
    );
  };

  const handleVerify = () => {
    const res = validateOrbitalBoxes(current.atomicNumber, current.charge, userSubshells);
    setFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm3_quantum',
      subtopic: 'orbital_boxes',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  const handleAutoSolve = () => {
    setUserSubshells(
      visibleSpecs.map((s) => ({
        label: s.label,
        boxes: [...s.expectedBoxes],
      }))
    );
    setFeedback(null);
  };

  return (
    <div className="space-y-5">
      {/* Selector rápido de especies */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {ORBITAL_POOL.map((item, itemIdx) => {
            const meta = formatSpeciesConfig(item.atomicNumber, item.charge);
            const active = itemIdx === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSpecies(itemIdx)}
                className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {meta.symbolLabel}
              </button>
            );
          })}
        </div>

        <div className="px-3.5 py-2 rounded-2xl bg-slate-100 border border-slate-200/80 text-xs font-mono font-bold text-slate-800 tabular-nums">
          Colocados: {totalPlaced} / {expectedElectrons} e⁻
        </div>
      </div>

      {/* Tarjeta principal del ejercicio */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
              Diagrama Orbital Interactivo · Z = {current.atomicNumber}
              {current.charge !== 0 ? ` · Carga ${current.charge > 0 ? `+${current.charge}` : current.charge}` : ' · Neutro'}
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Completa las cajas orbitales de <span className="text-[#0F52BA]">{speciesMeta.symbolLabel}</span>
            </h3>
            <p className="text-xs text-slate-500">
              Toca cada caja para ciclar: vacío → ↑ (1 e⁻) → ↑↓ (2 e⁻) → vacío. {current.hint}
            </p>
          </div>
        </div>

        {/* Cajas agrupadas por subnivel */}
        <div className="flex flex-wrap gap-3 sm:gap-4">
          {userSubshells.map((sub, subIndex) => (
            <div
              key={sub.label}
              className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-extrabold text-slate-800">{sub.label}</span>
                <span className="text-[10px] font-mono text-slate-400">
                  {sub.boxes.length === 1 ? '1 orb.' : `${sub.boxes.length} orb.`}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {sub.boxes.map((boxState, boxIndex) => {
                  const hasElectrons = boxState !== 'empty';
                  return (
                    <button
                      key={`${sub.label}-${boxIndex}`}
                      type="button"
                      onClick={() => handleCycleBox(subIndex, boxIndex)}
                      aria-label={`Orbital ${sub.label} caja ${boxIndex + 1}: ${boxState}`}
                      className={`min-w-[44px] min-h-[44px] px-2 rounded-xl border-2 text-base font-mono font-extrabold flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                        hasElectrons
                          ? 'bg-blue-50/90 border-[#0F52BA] text-[#0F52BA] shadow-soft-xs'
                          : 'bg-white border-slate-300 text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {BOX_SYMBOLS[boxState]}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Botonera táctil */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleVerify}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer active:scale-95 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Verificar orbitales</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUserSubshells(buildEmptyUserBoxes(current.atomicNumber, current.charge));
                setFeedback(null);
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>

            <button
              type="button"
              onClick={handleAutoSolve}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0F52BA]" />
              <span>Ver esperado</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => selectSpecies((idx + 1) % ORBITAL_POOL.length)}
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
