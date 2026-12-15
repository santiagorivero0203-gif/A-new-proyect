/**
 * @file VseprGeometryInspector.tsx
 * @description Inspector interactivo de Geometría Molecular RPECV (VSEPR) y Polaridad (M6):
 * permite fijar dominios enlazantes (m) y pares libres (n), distinguir Geometría Electrónica vs.
 * Geometría Molecular y diagnosticar simetría dipolar (`dipole_symmetry_missed`).
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Compass, Minus, Plus } from 'lucide-react';
import { MOLECULES_LEWIS_CATALOG } from '../../../data/chemistry/moleculesLewis';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { ChemValidationResult } from '../../../engines/chemistry/core/types';
import {
  deriveVseprFromDomains,
  ELECTRON_GEOMETRY_OPTIONS,
  MOLECULAR_GEOMETRY_OPTIONS,
  validateVseprAndPolarity,
} from '../../../engines/chemistry/m6-geometry/VseprPolarityEngine';
import { ChemFormula } from '../ChemFormula';
import { CausalFeedbackPanel } from '../shared/CausalFeedbackPanel';

export interface VseprGeometryInspectorProps {
  userId: string;
  onMasteryRecorded?: () => void;
}

const VSEPR_MOL_IDS = [
  'h2o',
  'co2',
  'nh3',
  'bf3',
  'so2',
  'pcl5',
  'sf4',
  'clf3',
  'xef2',
  'sf6',
  'brf5',
  'xef4',
];

/**
 * Clasificador táctil RPECV y simetría de momento dipolar neto.
 */
export const VseprGeometryInspector: React.FC<VseprGeometryInspectorProps> = ({
  userId,
  onMasteryRecorded,
}) => {
  const catalog = useMemo(
    () => MOLECULES_LEWIS_CATALOG.filter((m) => VSEPR_MOL_IDS.includes(m.id)),
    []
  );
  const [idx, setIdx] = useState<number>(0);
  const mol = catalog[idx % catalog.length];

  const [bondingDomains, setBondingDomains] = useState<number>(2);
  const [lonePairs, setLonePairs] = useState<number>(0);
  const [electronGeom, setElectronGeom] = useState<string>('Tetraédrica');
  const [molecularGeom, setMolecularGeom] = useState<string>('Angular');
  const [isPolar, setIsPolar] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<ChemValidationResult | null>(null);

  const previewVsepr = useMemo(
    () => deriveVseprFromDomains(bondingDomains, lonePairs),
    [bondingDomains, lonePairs]
  );

  const selectMol = (nextIdx: number) => {
    setIdx(nextIdx);
    setFeedback(null);
  };

  const handleCheck = () => {
    const res = validateVseprAndPolarity(mol, {
      bondingDomains,
      lonePairs,
      electronGeometry: electronGeom,
      molecularGeometry: molecularGeom,
      isPolar,
    });
    setFeedback(res);
    void recordChemistryMasteryAttempt({
      userId,
      moduleId: 'm6_geometry',
      subtopic: 'vsepr_inspector',
      isCorrect: res.isCorrect,
      errorTag: res.errorTag ?? null,
    }).then(() => onMasteryRecorded?.());
  };

  return (
    <div className="space-y-5">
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

      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Inspector RPECV (VSEPR) y Polaridad</span>
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <ChemFormula formula={mol.formula} size="lg" />
              <span className="text-sm font-semibold text-slate-500">({mol.name})</span>
            </h3>
          </div>

          <div className="px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-800">
            Tu notación: <span className="text-[#0F52BA]">{previewVsepr.vseprNotation}</span>
          </div>
        </div>

        {/* Paso 1: Conteo de dominios */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs font-extrabold text-slate-900 block">
                Dominios Enlazantes (X)
              </span>
              <span className="text-[11px] text-slate-500">Átomos ligados al central</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setBondingDomains((v) => Math.max(1, v - 1));
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-6 text-center font-mono font-extrabold text-base">
                {bondingDomains}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setBondingDomains((v) => Math.min(6, v + 1));
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs font-extrabold text-slate-900 block">
                Pares Solitarios (E)
              </span>
              <span className="text-[11px] text-slate-500">Solo sobre átomo central</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setLonePairs((v) => Math.max(0, v - 1));
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-6 text-center font-mono font-extrabold text-base">
                {lonePairs}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setLonePairs((v) => Math.min(3, v + 1));
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Paso 2: Geometría Electrónica vs Molecular */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Geometría Electrónica (todos los dominios)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ELECTRON_GEOMETRY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setElectronGeom(opt);
                  }}
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    electronGeom === opt
                      ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Geometría Molecular (solo núcleos enlazados)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MOLECULAR_GEOMETRY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setMolecularGeom(opt);
                  }}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                    molecularGeom === opt
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Paso 3: Polaridad neta */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Momento Dipolar Neto (Simetría 3D)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setIsPolar(true);
              }}
              className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-xs font-bold text-left cursor-pointer ${
                isPolar
                  ? 'bg-blue-50 border-[#0F52BA] text-[#0F52BA] ring-2 ring-[#0F52BA]/20'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              Polar (μ ≠ 0) — Dipolos asimétricos no cancelados
            </button>
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setIsPolar(false);
              }}
              className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-xs font-bold text-left cursor-pointer ${
                !isPolar
                  ? 'bg-blue-50 border-[#0F52BA] text-[#0F52BA] ring-2 ring-[#0F52BA]/20'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              Apolar (μ = 0) — Simetría geométrica cancela vectores
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleCheck}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Validar RPECV y Polaridad</span>
          </button>

          <button
            type="button"
            onClick={() => selectMol((idx + 1) % catalog.length)}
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
