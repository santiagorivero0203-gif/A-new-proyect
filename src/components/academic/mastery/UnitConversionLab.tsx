/**
 * ==============================================================================
 * LABORATORIO INTERACTIVO DE CONVERSIONES S.I. Y FACTORES EN CADENA
 * ==============================================================================
 * Permite explorar conversiones de Longitud, Masa, Rapidez, Densidad, Presión y
 * Temperatura mostrando el factor dimensional en LaTeX, notación científica y
 * conteo automático de cifras significativas.
 * ==============================================================================
 */

import React, { useMemo, useState } from 'react';
import { Sliders } from 'lucide-react';
import { renderLatex } from '../../../utils/latexRenderer';

type QuantityKind = 'SPEED' | 'DENSITY' | 'TEMPERATURE' | 'MASS' | 'LENGTH' | 'PRESSURE';

interface UnitOption {
  id: string;
  label: string;
  latex: string;
  factorToBase: number; // Relación multiplicativa respecto a unidad base de la magnitud
}

const QUANTITY_CONFIG: Record<
  QuantityKind,
  {
    title: string;
    units: readonly UnitOption[];
  }
> = {
  SPEED: {
    title: 'Rapidez',
    units: [
      { id: 'kmh', label: 'km/h', latex: '\\frac{\\mathrm{km}}{\\mathrm{h}}', factorToBase: 1 / 3.6 },
      { id: 'ms', label: 'm/s (S.I.)', latex: '\\frac{\\mathrm{m}}{\\mathrm{s}}', factorToBase: 1 },
      { id: 'cms', label: 'cm/s', latex: '\\frac{\\mathrm{cm}}{\\mathrm{s}}', factorToBase: 0.01 },
      { id: 'kmmin', label: 'km/min', latex: '\\frac{\\mathrm{km}}{\\mathrm{min}}', factorToBase: 1000 / 60 },
    ],
  },
  DENSITY: {
    title: 'Densidad',
    units: [
      { id: 'gcm3', label: 'g/cm³ (o g/mL)', latex: '\\frac{\\mathrm{g}}{\\mathrm{cm^3}}', factorToBase: 1000 },
      { id: 'kgm3', label: 'kg/m³ (S.I.)', latex: '\\frac{\\mathrm{kg}}{\\mathrm{m^3}}', factorToBase: 1 },
      { id: 'kgL', label: 'kg/L', latex: '\\frac{\\mathrm{kg}}{\\mathrm{L}}', factorToBase: 1000 },
      { id: 'mgmL', label: 'mg/mL', latex: '\\frac{\\mathrm{mg}}{\\mathrm{mL}}', factorToBase: 1 },
    ],
  },
  MASS: {
    title: 'Masa',
    units: [
      { id: 'kg', label: 'kg (S.I.)', latex: '\\mathrm{kg}', factorToBase: 1 },
      { id: 'g', label: 'g', latex: '\\mathrm{g}', factorToBase: 1e-3 },
      { id: 'mg', label: 'mg', latex: '\\mathrm{mg}', factorToBase: 1e-6 },
      { id: 'ug', label: 'µg', latex: '\\mu\\mathrm{g}', factorToBase: 1e-9 },
      { id: 't', label: 't (tonelada)', latex: '\\mathrm{t}', factorToBase: 1000 },
    ],
  },
  LENGTH: {
    title: 'Longitud',
    units: [
      { id: 'm', label: 'm (S.I.)', latex: '\\mathrm{m}', factorToBase: 1 },
      { id: 'km', label: 'km', latex: '\\mathrm{km}', factorToBase: 1000 },
      { id: 'cm', label: 'cm', latex: '\\mathrm{cm}', factorToBase: 0.01 },
      { id: 'mm', label: 'mm', latex: '\\mathrm{mm}', factorToBase: 1e-3 },
      { id: 'nm', label: 'nm', latex: '\\mathrm{nm}', factorToBase: 1e-9 },
    ],
  },
  PRESSURE: {
    title: 'Presión',
    units: [
      { id: 'atm', label: 'atm', latex: '\\mathrm{atm}', factorToBase: 101325 },
      { id: 'mmhg', label: 'mmHg (Torr)', latex: '\\mathrm{mmHg}', factorToBase: 101325 / 760 },
      { id: 'kpa', label: 'kPa', latex: '\\mathrm{kPa}', factorToBase: 1000 },
      { id: 'pa', label: 'Pa (S.I.)', latex: '\\mathrm{Pa}', factorToBase: 1 },
    ],
  },
  TEMPERATURE: {
    title: 'Temperatura',
    units: [
      { id: 'c', label: '°C', latex: '^\\circ\\mathrm{C}', factorToBase: 1 },
      { id: 'k', label: 'K (S.I.)', latex: '\\mathrm{K}', factorToBase: 1 },
      { id: 'f', label: '°F', latex: '^\\circ\\mathrm{F}', factorToBase: 1 },
    ],
  },
};

function countSigFigs(raw: string): number {
  const cleaned = raw.trim().replace(/^[+-]/, '');
  if (!cleaned || Number.isNaN(Number(cleaned))) return 0;
  const mantissa = cleaned.split(/[eE]/)[0];
  if (mantissa.includes('.')) {
    const trimmedLeft = mantissa.replace(/^0+\.?0*/, '');
    return trimmedLeft.replace('.', '').length;
  }
  const stripped = mantissa.replace(/^0+/, '').replace(/0+$/, '');
  return stripped.length;
}

/**
 * Simulador de factores de conversión y notación científica S.I.
 */
export const UnitConversionLab: React.FC = () => {
  const [kind, setKind] = useState<QuantityKind>('SPEED');
  const [rawInput, setRawInput] = useState<string>('108');
  const [fromId, setFromId] = useState<string>('kmh');
  const [toId, setToId] = useState<string>('ms');

  const config = QUANTITY_CONFIG[kind];

  const handleSelectKind = (nextKind: QuantityKind) => {
    setKind(nextKind);
    const units = QUANTITY_CONFIG[nextKind].units;
    setFromId(units[0].id);
    setToId(units[1]?.id ?? units[0].id);
  };

  const calculation = useMemo(() => {
    const num = Number(rawInput.replace(',', '.'));
    const fromU = config.units.find((u) => u.id === fromId) ?? config.units[0];
    const toU = config.units.find((u) => u.id === toId) ?? config.units[1] ?? config.units[0];

    if (!Number.isFinite(num)) {
      return { valid: false as const, fromU, toU };
    }

    let resultVal = 0;
    let formulaLatex = '';

    if (kind === 'TEMPERATURE') {
      const toKelvin = (v: number, unit: string) => {
        if (unit === 'c') return v + 273.15;
        if (unit === 'f') return ((v - 32) * 5) / 9 + 273.15;
        return v;
      };
      const fromKelvin = (k: number, unit: string) => {
        if (unit === 'c') return k - 273.15;
        if (unit === 'f') return ((k - 273.15) * 9) / 5 + 32;
        return k;
      };
      const kVal = toKelvin(num, fromU.id);
      resultVal = fromKelvin(kVal, toU.id);
      formulaLatex = `${num}\\,${fromU.latex} \\rightarrow ${Number(resultVal.toFixed(4))}\\,${toU.latex}`;
    } else {
      const ratio = fromU.factorToBase / toU.factorToBase;
      resultVal = num * ratio;
      formulaLatex = `${num}\\,${fromU.latex} \\cdot \\left(${Number(ratio.toPrecision(4))}\\,\\frac{${toU.latex}}{${fromU.latex}}\\right) = ${Number(resultVal.toPrecision(5))}\\,${toU.latex}`;
    }

    const exp = resultVal === 0 ? 0 : Math.floor(Math.log10(Math.abs(resultVal)));
    const mant = resultVal === 0 ? 0 : Number((resultVal / Math.pow(10, exp)).toPrecision(4));
    const sciLatex =
      exp === 0
        ? `${Number(resultVal.toPrecision(5))}\\,${toU.latex}`
        : `${mant} \\times 10^{${exp}}\\,${toU.latex}`;

    return {
      valid: true as const,
      fromU,
      toU,
      resultVal,
      formulaLatex,
      sciLatex,
      sigFigs: countSigFigs(rawInput.replace(',', '.')),
    };
  }, [rawInput, config, fromId, toId, kind]);

  return (
    <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            <Sliders className="w-3.5 h-3.5" />
            Laboratorio Dimensional S.I. · Factores en Cadena
          </span>
          <h4 className="text-lg font-bold text-slate-900 mt-0.5">
            Visualiza factores de conversión, notación científica y cifras significativas
          </h4>
        </div>
      </div>

      {/* Selector de Magnitud */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(QUANTITY_CONFIG) as QuantityKind[]).map((k) => (
          <button
            key={k}
            onClick={() => handleSelectKind(k)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              kind === k
                ? 'bg-[#0F52BA] text-white shadow-soft-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {QUANTITY_CONFIG[k].title}
          </button>
        ))}
      </div>

      {/* Entradas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700">Valor medido</label>
          <input
            type="text"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0F52BA]"
            placeholder="Ej. 0.0250 o 108"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700">Unidad origen</label>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
          >
            {config.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700">Unidad destino</label>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
          >
            {config.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resultado Dimensional */}
      {calculation.valid ? (
        <div className="space-y-4">
          <div
            className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80 text-center text-base sm:text-lg font-bold text-slate-900 overflow-x-auto"
            dangerouslySetInnerHTML={{
              __html: renderLatex(calculation.formulaLatex, true),
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <p className="text-[11px] font-bold text-slate-500">Notación Científica</p>
              <div
                className="text-sm font-bold text-slate-900 mt-1"
                dangerouslySetInnerHTML={{ __html: renderLatex(calculation.sciLatex, false) }}
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <p className="text-[11px] font-bold text-slate-500">Valor decimal exacto</p>
              <p className="text-sm font-mono font-bold text-slate-900 mt-1">
                {Number(calculation.resultVal.toPrecision(7))} {calculation.toU.label}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
              <p className="text-[11px] font-bold text-emerald-700">Cifras Significativas (entrada)</p>
              <p className="text-sm font-mono font-bold text-emerald-900 mt-1">
                {calculation.sigFigs} c.s.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          Ingresa un número válido para calcular su conversión dimensional.
        </div>
      )}
    </div>
  );
};

