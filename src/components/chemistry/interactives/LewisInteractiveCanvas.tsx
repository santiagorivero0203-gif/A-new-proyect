/**
 * @file LewisInteractiveCanvas.tsx
 * @description Micro-lienzo interactivo de Enlace Químico, Estructuras de Lewis y Carga Formal (M5).
 * Permite alternar enlaces simple/doble/triple, ajustar pares solitarios por átomo, calcular
 * cargas formales inline y verificar octeto incompleto/estándar/expandido con `CausalFeedbackPanel`.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { MOLECULES_LEWIS_CATALOG } from '../../../data/chemistry/moleculesLewis';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  classifyBondType,
  validateLewisAttempt,
} from '../../../engines/chemistry/m5-bonding/LewisFormalChargeEngine';
import { ChemFormula } from '../ChemFormula';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface LewisInteractiveCanvasProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

const LEWIS_PRACTICE_IDS = [
  'co2',
  'bf3',
  'o3',
  'no3_minus',
  'so4_2minus',
  'so2',
  'hcn',
  'sf6',
  'xef4',
  'nh4_plus',
];

const BOND_SYMBOL: Record<1 | 2 | 3, string> = {
  1: '— (Simple)',
  2: '= (Doble)',
  3: '≡ (Triple)',
};

/**
 * Constructor interactivo de Lewis, pares solitarios y cargas formales.
 */
export const LewisInteractiveCanvas: React.FC<LewisInteractiveCanvasProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const catalog = useMemo(
    () => MOLECULES_LEWIS_CATALOG.filter((m) => LEWIS_PRACTICE_IDS.includes(m.id)),
    []
  );
  const [idx, setIdx] = useState<number>(0);
  const mol = catalog[idx % catalog.length];

  const [bondOrders, setBondOrders] = useState<Record<string, 1 | 2 | 3>>({});
  const [lonePairs, setLonePairs] = useState<Record<string, number>>({});
  const [formalCharges, setFormalCharges] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  // Mini clasificador rápido de enlace Δχ
  const [pairChoice, setPairChoice] = useState<[string, string]>(['C', 'O']);
  const bondPolarity = useMemo(
    () => classifyBondType(pairChoice[0], pairChoice[1]),
    [pairChoice]
  );

  const placedValenceElectrons = useMemo(() => {
    const bondE = mol.bonds.reduce((acc, b) => acc + (bondOrders[b.id] ?? 1) * 2, 0);
    const loneE = mol.atoms.reduce((acc, a) => acc + (lonePairs[a.id] ?? 0) * 2, 0);
    const odd = mol.octetCategory === 'odd_electron' ? 1 : 0;
    return bondE + loneE + odd;
  }, [mol, bondOrders, lonePairs]);

  const selectMol = (nextIdx: number) => {
    setIdx(nextIdx);
    setBondOrders({});
    setLonePairs({});
    setFormalCharges({});
    setFeedback(null);
  };

  const cycleBond = (bondId: string) => {
    setFeedback(null);
    setBondOrders((prev) => {
      const cur = prev[bondId] ?? 1;
      const next: 1 | 2 | 3 = cur === 1 ? 2 : cur === 2 ? 3 : 1;
      return { ...prev, [bondId]: next };
    });
  };

  const adjustLonePairs = (atomId: string, delta: -1 | 1) => {
    setFeedback(null);
    setLonePairs((prev) => {
      const cur = prev[atomId] ?? 0;
      const next = Math.max(0, Math.min(4, cur + delta));
      return { ...prev, [atomId]: next };
    });
  };

  const handleCheck = () => {
    const parsedCF: Record<string, number> = {};
    for (const a of mol.atoms) {
      const raw = (formalCharges[a.id] ?? '0').trim();
      parsedCF[a.id] = Number(raw || '0');
    }
    const res = validateLewisAttempt(mol, bondOrders, lonePairs, parsedCF);
    setFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm5_bonding',
      subtopic: 'lewis_canvas',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
      {/* Selector de moléculas / iones */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {catalog.map((item, itemIdx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectMol(itemIdx)}
              className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                itemIdx === idx
                  ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <ChemFormula formula={item.formula} size="xs" />
            </button>
          ))}
        </div>

        <div
          className={`px-3.5 py-2 rounded-2xl border text-xs font-mono font-bold tabular-nums ${
            placedValenceElectrons === mol.totalValenceElectrons
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-slate-100 border-slate-200 text-slate-800'
          }`}
        >
          Valencias: {placedValenceElectrons} / {mol.totalValenceElectrons} e⁻
        </div>
      </div>

      {/* Lienzo principal */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
              Estructura de Lewis y Carga Formal · {mol.octetCategory === 'incomplete' ? 'Octeto Incompleto' : mol.octetCategory === 'expanded' ? 'Octeto Expandido' : 'Octeto Estándar'}
              {mol.hasResonance ? ` · ${mol.resonanceCount} estructuras resonantes` : ''}
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <ChemFormula formula={mol.formula} size="lg" />
              <span className="text-slate-500 font-semibold text-sm">({mol.name})</span>
            </h3>
            <p className="text-xs text-slate-500">
              1) Toca cada enlace para ciclar simple/doble/triple; 2) añade pares solitarios (2 e⁻ cada par); 3) calcula la carga formal CF = V − (2·L + B).
            </p>
          </div>
        </div>

        {/* Enlaces ciclables */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Órdenes de Enlace ({mol.bonds.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {mol.bonds.map((bond) => {
              const order = bondOrders[bond.id] ?? 1;
              return (
                <button
                  key={bond.id}
                  type="button"
                  onClick={() => cycleBond(bond.id)}
                  className="min-h-[44px] px-4 py-2 rounded-2xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-[#0F52BA] text-xs font-mono font-extrabold text-slate-900 transition-all cursor-pointer"
                >
                  {bond.from} <span className="text-[#0F52BA] mx-1">{BOND_SYMBOL[order]}</span> {bond.to}
                </button>
              );
            })}
          </div>
        </div>

        {/* Átomos: pares libres + input Carga Formal */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Pares Solitarios (L) y Carga Formal por Átomo
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {mol.atoms.map((atom) => {
              const lp = lonePairs[atom.id] ?? 0;
              return (
                <div
                  key={atom.id}
                  className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-900">
                      {atom.id}{' '}
                      <span className="text-[11px] font-mono font-normal text-slate-500">
                        (V={atom.valenceElectrons}
                        {atom.isCentral ? ', central' : ''})
                      </span>
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#0F52BA]">
                      {'··'.repeat(lp) || 'sin pares'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => adjustLonePairs(atom.id, -1)}
                        aria-label={`Quitar par libre a ${atom.id}`}
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#0F52BA] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-2 text-xs font-mono font-bold text-slate-800">
                        {lp} par(es)
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustLonePairs(atom.id, 1)}
                        aria-label={`Añadir par libre a ${atom.id}`}
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center text-slate-700 hover:border-[#0F52BA] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <label className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-slate-600">
                      <span>CF:</span>
                      <input
                        type="text"
                        value={formalCharges[atom.id] ?? '0'}
                        onChange={(e) => {
                          setFeedback(null);
                          setFormalCharges((prev) => ({ ...prev, [atom.id]: e.target.value }));
                        }}
                        className="w-12 min-h-[44px] text-center rounded-xl bg-white border border-slate-300 font-mono font-extrabold text-slate-900 focus:outline-none focus:border-[#0F52BA]"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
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
              <span>Verificar Lewis y CF</span>
            </button>
            <button
              type="button"
              onClick={() => selectMol(idx)}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => selectMol((idx + 1) % catalog.length)}
            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>Siguiente molécula</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {feedback && <CausalFeedbackPanel result={feedback} />}

      {/* Clasificador Rápido Δχ */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-3">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] block">
          Laboratorio Δχ · Clasificador de Enlace por Electronegatividad
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['C', 'O'],
              ['C', 'H'],
              ['Na', 'Cl'],
              ['H', 'F'],
              ['N', 'N'],
            ] as const
          ).map(([a, b]) => (
            <button
              key={`${a}-${b}`}
              type="button"
              onClick={() => setPairChoice([a, b])}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-mono font-bold cursor-pointer ${
                pairChoice[0] === a && pairChoice[1] === b
                  ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {a}–{b}
            </button>
          ))}
          <span className="ml-auto text-xs font-mono font-bold text-slate-900">
            Δχ = {bondPolarity.deltaChi ?? '—'} →{' '}
            <strong className="text-[#0F52BA]">{bondPolarity.label}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
