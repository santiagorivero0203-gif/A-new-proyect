/**
 * @file ExceptionsVaultView.tsx
 * @description Vista 3 ("Bóveda de Excepciones"): Biblioteca filtrable y buscable con todas las
 * excepciones químicas, trampas de parcial, comparativa visual Correcto vs. Trampa con `<ChemFormula />`
 * y botón directo para practicar esa excepción en el Simulador Infinito.
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, Search, XCircle } from 'lucide-react';
import { EXCEPTIONS_REGISTRY } from '../../data/chemistry/exceptionsRegistry';
import type { ExceptionCategory } from '../../lib/chemistry/types';
import { ChemFormula } from './ChemFormula';

export interface ExceptionsVaultViewProps {
  initialExceptionId?: string | null;
  onPracticeException: (exceptionId: string) => void;
}

const CATEGORY_FILTER_OPTIONS: ReadonlyArray<{ id: 'all' | ExceptionCategory; label: string }> = [
  { id: 'all', label: 'Todas (10)' },
  { id: 'simplification', label: 'Peróxidos / Simplificación' },
  { id: 'amphoteric', label: 'Anfóteros (Cr, Mn)' },
  { id: 'latin_root', label: 'Raíces Latinas' },
  { id: 'hydration_prefix', label: 'Meta / Piro / Orto' },
  { id: 'electronegativity', label: 'O + F (OF₂)' },
  { id: 'physical_state', label: 'Gas (g) vs Acuoso (ac)' },
  { id: 'omission_rule', label: 'Omisiones Stock/IUPAC' },
  { id: 'multiplicative_prefix', label: 'Bis / Tris / Tetrakis' },
];

/**
 * Renderiza la Bóveda de Excepciones de Nomenclatura Química.
 */
export const ExceptionsVaultView: React.FC<ExceptionsVaultViewProps> = ({
  initialExceptionId,
  onPracticeException,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ExceptionCategory>('all');

  const filteredRules = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return EXCEPTIONS_REGISTRY.filter((rule) => {
      if (selectedCategory !== 'all' && rule.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        rule.title.toLowerCase().includes(q) ||
        rule.ruleExplanation.toLowerCase().includes(q) ||
        rule.examTrap.toLowerCase().includes(q) ||
        rule.affectedElements.some((el) => el.toLowerCase() === q)
      );
    });
  }, [searchTerm, selectedCategory]);

  return (
    <div className="space-y-5">
      {/* Cabecera y Filtros */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700">
              Auditoría de Parciales UCV
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Bóveda de Excepciones y Trampas Reales
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Todas estas reglas están conectadas al motor de corrección: si cometes la trampa en el simulador, recibirás diagnóstico inmediato.
            </p>
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar regla o elemento (Cr, Fe, OF2)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-[#0F52BA]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedCategory(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                selectedCategory === opt.id
                  ? 'bg-[#0F52BA] text-white shadow-soft-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Excepciones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredRules.map((rule) => {
          const isHighlighted = initialExceptionId === rule.id;
          return (
            <div
              key={rule.id}
              className={`p-5 rounded-3xl bg-white border transition-all shadow-soft flex flex-col justify-between space-y-4 ${
                isHighlighted
                  ? 'border-[#0F52BA] ring-2 ring-[#0F52BA]/25'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                    {rule.title}
                  </h4>
                  <div className="flex flex-wrap gap-1 shrink-0">
                    {rule.affectedElements.slice(0, 5).map((sym) => (
                      <span
                        key={sym}
                        className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold"
                      >
                        {sym}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{rule.ruleExplanation}</p>

                {/* Trampa frecuente */}
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-950 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-[11px]">Trampa típica en parcial:</span>
                    <span className="text-amber-900">{rule.examTrap}</span>
                  </div>
                </div>

                {/* Ejemplos correctos vs errores comunes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-200/70 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Correcto</span>
                    </span>
                    <div className="space-y-1.5">
                      {rule.correctExamples.slice(0, 3).map((ex, i) => (
                        <div key={i} className="text-[11px] text-slate-800">
                          <ChemFormula formula={ex.formula} size="xs" className="mr-1.5 text-emerald-900" />
                          <span>→ {ex.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-rose-50/50 border border-rose-200/70 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Evitar</span>
                    </span>
                    <div className="space-y-1.5">
                      {rule.wrongExamples.map((bad, i) => (
                        <div key={i} className="text-[11px] text-rose-950">
                          <span className="font-mono font-bold block">{bad.formulaOrName}</span>
                          <span className="text-rose-800">{bad.whyWrong}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPracticeException(rule.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-soft transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Practicar esta excepción</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

