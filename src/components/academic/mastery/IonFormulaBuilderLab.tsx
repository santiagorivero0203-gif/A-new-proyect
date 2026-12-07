/**
 * ==============================================================================
 * CONSTRUCTOR INTERACTIVO DE FÓRMULAS IÓNICAS Y NOMENCLATURA UCV
 * ==============================================================================
 * Recurso interactivo para Principios de Química I (3401):
 * - Permite seleccionar libremente un Catión (+) y un Anión (-) de la tabla UCV.
 * - Calcula en vivo el cruce de cargas, simplificación por MCD, uso correcto
 *   de paréntesis, balance de cargas y nomenclatura Stock / Tradicional.
 * ==============================================================================
 */

import React, { useMemo, useState } from 'react';
import { Atom, Shuffle } from 'lucide-react';
import { gcd } from '../../../services/masteryEngine/seededRandom';
import { renderLatex } from '../../../utils/latexRenderer';

interface BuilderIon {
  id: string;
  symbolPlain: string;
  symbolLatex: string;
  charge: number;
  polyatomic: boolean;
  label: string;
  stockSuffix?: string;
  tradStem?: string;
  fixedValence?: boolean;
}

const CATIONS: readonly BuilderIon[] = [
  { id: 'na', symbolPlain: 'Na', symbolLatex: 'Na', charge: 1, polyatomic: false, label: 'Sodio (+1)', stockSuffix: 'de sodio', tradStem: 'sódico', fixedValence: true },
  { id: 'k', symbolPlain: 'K', symbolLatex: 'K', charge: 1, polyatomic: false, label: 'Potasio (+1)', stockSuffix: 'de potasio', tradStem: 'potásico', fixedValence: true },
  { id: 'ag', symbolPlain: 'Ag', symbolLatex: 'Ag', charge: 1, polyatomic: false, label: 'Plata (+1)', stockSuffix: 'de plata', tradStem: 'argéntico', fixedValence: true },
  { id: 'nh4', symbolPlain: 'NH4', symbolLatex: 'NH_4', charge: 1, polyatomic: true, label: 'Amonio NH₄⁺ (+1)', stockSuffix: 'de amonio', tradStem: 'amónico', fixedValence: true },
  { id: 'ca', symbolPlain: 'Ca', symbolLatex: 'Ca', charge: 2, polyatomic: false, label: 'Calcio (+2)', stockSuffix: 'de calcio', tradStem: 'cálcico', fixedValence: true },
  { id: 'mg', symbolPlain: 'Mg', symbolLatex: 'Mg', charge: 2, polyatomic: false, label: 'Magnesio (+2)', stockSuffix: 'de magnesio', tradStem: 'magnésico', fixedValence: true },
  { id: 'zn', symbolPlain: 'Zn', symbolLatex: 'Zn', charge: 2, polyatomic: false, label: 'Cinc (+2)', stockSuffix: 'de cinc', tradStem: 'cíncico', fixedValence: true },
  { id: 'al', symbolPlain: 'Al', symbolLatex: 'Al', charge: 3, polyatomic: false, label: 'Aluminio (+3)', stockSuffix: 'de aluminio', tradStem: 'alumínico', fixedValence: true },
  { id: 'fe2', symbolPlain: 'Fe', symbolLatex: 'Fe', charge: 2, polyatomic: false, label: 'Hierro (II) (+2)', stockSuffix: 'de hierro (II)', tradStem: 'ferroso', fixedValence: false },
  { id: 'fe3', symbolPlain: 'Fe', symbolLatex: 'Fe', charge: 3, polyatomic: false, label: 'Hierro (III) (+3)', stockSuffix: 'de hierro (III)', tradStem: 'férrico', fixedValence: false },
  { id: 'cu1', symbolPlain: 'Cu', symbolLatex: 'Cu', charge: 1, polyatomic: false, label: 'Cobre (I) (+1)', stockSuffix: 'de cobre (I)', tradStem: 'cuproso', fixedValence: false },
  { id: 'cu2', symbolPlain: 'Cu', symbolLatex: 'Cu', charge: 2, polyatomic: false, label: 'Cobre (II) (+2)', stockSuffix: 'de cobre (II)', tradStem: 'cúprico', fixedValence: false },
  { id: 'pb4', symbolPlain: 'Pb', symbolLatex: 'Pb', charge: 4, polyatomic: false, label: 'Plomo (IV) (+4)', stockSuffix: 'de plomo (IV)', tradStem: 'plúmbico', fixedValence: false },
];

const ANIONS: readonly BuilderIon[] = [
  { id: 'cl', symbolPlain: 'Cl', symbolLatex: 'Cl', charge: 1, polyatomic: false, label: 'Cloruro Cl⁻ (-1)' },
  { id: 's', symbolPlain: 'S', symbolLatex: 'S', charge: 2, polyatomic: false, label: 'Sulfuro S²⁻ (-2)' },
  { id: 'o', symbolPlain: 'O', symbolLatex: 'O', charge: 2, polyatomic: false, label: 'Óxido O²⁻ (-2)' },
  { id: 'oh', symbolPlain: 'OH', symbolLatex: 'OH', charge: 1, polyatomic: true, label: 'Hidróxido OH⁻ (-1)' },
  { id: 'no3', symbolPlain: 'NO3', symbolLatex: 'NO_3', charge: 1, polyatomic: true, label: 'Nitrato NO₃⁻ (-1)' },
  { id: 'no2', symbolPlain: 'NO2', symbolLatex: 'NO_2', charge: 1, polyatomic: true, label: 'Nitrito NO₂⁻ (-1)' },
  { id: 'so4', symbolPlain: 'SO4', symbolLatex: 'SO_4', charge: 2, polyatomic: true, label: 'Sulfato SO₄²⁻ (-2)' },
  { id: 'co3', symbolPlain: 'CO3', symbolLatex: 'CO_3', charge: 2, polyatomic: true, label: 'Carbonato CO₃²⁻ (-2)' },
  { id: 'po4', symbolPlain: 'PO4', symbolLatex: 'PO_4', charge: 3, polyatomic: true, label: 'Fosfato PO₄³⁻ (-3)' },
  { id: 'clo3', symbolPlain: 'ClO3', symbolLatex: 'ClO_3', charge: 1, polyatomic: true, label: 'Clorato ClO₃⁻ (-1)' },
  { id: 'cr2o7', symbolPlain: 'Cr2O7', symbolLatex: 'Cr_2O_7', charge: 2, polyatomic: true, label: 'Dicromato Cr₂O₇²⁻ (-2)' },
  { id: 'mno4', symbolPlain: 'MnO4', symbolLatex: 'MnO_4', charge: 1, polyatomic: true, label: 'Permanganato MnO₄⁻ (-1)' },
];

/**
 * Laboratorio interactivo de cruce de cargas para formulación inorgánica.
 */
export const IonFormulaBuilderLab: React.FC = () => {
  const [cationId, setCationId] = useState<string>('al');
  const [anionId, setAnionId] = useState<string>('so4');

  const cation = useMemo(
    () => CATIONS.find((c) => c.id === cationId) ?? CATIONS[0],
    [cationId]
  );
  const anion = useMemo(
    () => ANIONS.find((a) => a.id === anionId) ?? ANIONS[0],
    [anionId]
  );

  const formulaResult = useMemo(() => {
    const divisor = gcd(cation.charge, anion.charge);
    const cSub = anion.charge / divisor;
    const aSub = cation.charge / divisor;

    const cLatex =
      cSub === 1
        ? cation.symbolLatex
        : cation.polyatomic
          ? `(${cation.symbolLatex})_{${cSub}}`
          : `${cation.symbolLatex}_{${cSub}}`;
    const aLatex =
      aSub === 1
        ? anion.symbolLatex
        : anion.polyatomic
          ? `(${anion.symbolLatex})_{${aSub}}`
          : `${anion.symbolLatex}_{${aSub}}`;

    const anionRoot = anion.label.split(' ')[0];
    return {
      divisor,
      cSub,
      aSub,
      formulaLatex: `\\mathrm{${cLatex}${aLatex}}`,
      stockName: `${anionRoot} ${cation.stockSuffix}`,
      tradName: `${anionRoot} ${cation.tradStem}`,
      balanceLatex: `${cSub}(+${cation.charge}) + ${aSub}(-${anion.charge}) = 0`,
    };
  }, [cation, anion]);

  const handleRandomPair = () => {
    const nextCat = CATIONS[Math.floor(Math.random() * CATIONS.length)];
    const nextAn = ANIONS[Math.floor(Math.random() * ANIONS.length)];
    setCationId(nextCat.id);
    setAnionId(nextAn.id);
  };

  return (
    <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            <Atom className="w-3.5 h-3.5" />
            Constructor Interactivo de Fórmulas UCV
          </span>
          <h4 className="text-lg font-bold text-slate-900 mt-0.5">
            Combina cationes y aniones para dominar cruce de valencias y simplificación
          </h4>
        </div>

        <button
          onClick={handleRandomPair}
          className="px-3.5 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft-sm"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Par aleatorio</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Selectores de Catión y Anión */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-700">1. Selecciona el Catión (+)</p>
            <div className="flex flex-wrap gap-1.5">
              {CATIONS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCationId(c.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    c.id === cation.id
                      ? 'bg-[#0F52BA] text-white shadow-soft-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-xs font-bold text-slate-700">2. Selecciona el Anión (-)</p>
            <div className="flex flex-wrap gap-1.5">
              {ANIONS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAnionId(a.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    a.id === anion.id
                      ? 'bg-emerald-600 text-white shadow-soft-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pizarra del Resultado Químico */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-5">
          <div className="flex items-center justify-center gap-4 text-base font-bold text-slate-700">
            <span
              className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-[#0F52BA]"
              dangerouslySetInnerHTML={{
                __html: renderLatex(
                  `\\mathrm{${cation.symbolLatex}^{${cation.charge === 1 ? '+' : `${cation.charge}+`}}}`,
                  false
                ),
              }}
            />
            <span>+</span>
            <span
              className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700"
              dangerouslySetInnerHTML={{
                __html: renderLatex(
                  `\\mathrm{${anion.symbolLatex}^{${anion.charge === 1 ? '-' : `${anion.charge}-`}}}`,
                  false
                ),
              }}
            />
          </div>

          <div
            className="p-5 rounded-2xl bg-white border border-slate-200 text-center text-3xl font-bold text-slate-900 shadow-soft-xs"
            dangerouslySetInnerHTML={{
              __html: renderLatex(formulaResult.formulaLatex, true),
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-white border border-slate-200">
              <p className="text-[10px] font-bold uppercase text-slate-400">Nombre Stock Oficial</p>
              <p className="font-bold text-slate-900 mt-1">{formulaResult.stockName}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-slate-200">
              <p className="text-[10px] font-bold uppercase text-slate-400">Nombre Tradicional</p>
              <p className="font-bold text-slate-900 mt-1">{formulaResult.tradName}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-1.5 text-xs text-slate-700">
            <p className="font-bold text-[#0F52BA]">Regla Aplicada</p>
            <div
              dangerouslySetInnerHTML={{
                __html: renderLatex(formulaResult.balanceLatex, false),
              }}
            />
            <p className="text-[11px] text-slate-600">
              {formulaResult.divisor > 1
                ? `Cargas simplificadas dividiendo entre MCD = ${formulaResult.divisor}. `
                : ''}
              {cation.fixedValence
                ? 'El catión tiene valencia única fija, por lo que no se coloca número romano en Stock.'
                : 'El catión posee múltiples valencias, por lo que el número romano en Stock es obligatorio.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

