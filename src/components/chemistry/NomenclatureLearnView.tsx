/**
 * @file NomenclatureLearnView.tsx
 * @description Vista 1 ("Aprender"): Ruta pedagógica progresiva de Nivel 0 a Nivel 3,
 * catálogo interactivo de iones, matrices de prefijos/sufijos y Comparador Interactivo en Vivo
 * para alternar Sistemática (IUPAC), Stock y Tradicional con Modo Rayos X y cruce de valencias.
 */

import React, { useMemo, useState } from 'react';
import { Eye, Layers, Play, Sparkles } from 'lucide-react';
import {
  ACID_TO_SALT_SUFFIXES,
  CURRICULUM_LEVEL_META,
  CURRICULUM_SECTIONS,
  MONOATOMIC_IONS_CATALOG,
  OXIDATION_ASSIGNMENT_RULES,
  SYSTEMATIC_PREFIX_TABLE,
  TRADITIONAL_VALENCE_TABLE,
  type CurriculumLevelId,
} from '../../data/chemistry/curriculumLessons';
import { getExceptionRuleById } from '../../data/chemistry/exceptionsRegistry';
import { POLYATOMIC_IONS_LIST } from '../../lib/chemistry/NameSynthesizer';
import type { CompoundAST, CompoundFamily, NomenclatureSystemId } from '../../lib/chemistry/types';
import { ChemFormula } from './ChemFormula';

export interface NomenclatureLearnViewProps {
  onPracticeFamily: (family: CompoundFamily) => void;
  onOpenException?: (exceptionId: string) => void;
}

/**
 * Vista interactiva de aprendizaje integral de nomenclatura química inorgánica.
 */
export const NomenclatureLearnView: React.FC<NomenclatureLearnViewProps> = ({
  onPracticeFamily,
  onOpenException,
}) => {
  const [activeLevel, setActiveLevel] = useState<CurriculumLevelId>('level_0');
  const [ionComplexity, setIonComplexity] = useState<'polyatomic' | 'monoatomic'>('polyatomic');
  const [ionFilter, setIonFilter] = useState<'all' | 'cation' | 'anion'>('all');
  const [activeAST, setActiveAST] = useState<CompoundAST>(
    () => CURRICULUM_SECTIONS[0].interactiveExamples[0]
  );
  const [activeSystem, setActiveSystem] = useState<NomenclatureSystemId>('traditional');
  const [showXRay, setShowXRay] = useState<boolean>(true);

  const visibleSections = useMemo(
    () => CURRICULUM_SECTIONS.filter((s) => s.level === activeLevel),
    [activeLevel]
  );

  const visibleIons = useMemo(
    () =>
      POLYATOMIC_IONS_LIST.filter((ion) =>
        ionFilter === 'all' ? true : ion.kind === ionFilter
      ),
    [ionFilter]
  );

  const visibleMonoatomicIons = useMemo(
    () =>
      MONOATOMIC_IONS_CATALOG.filter((ion) =>
        ionFilter === 'all' ? true : ion.kind === ionFilter
      ),
    [ionFilter]
  );

  const handleSelectExample = (ast: CompoundAST) => {
    setActiveAST(ast);
    if (!ast.names.traditional && activeSystem === 'traditional') {
      setActiveSystem('systematic');
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector de Nivel Progresivo (0 -> 3) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CURRICULUM_LEVEL_META.map((lvl) => {
          const isCurrent = activeLevel === lvl.id;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => {
                setActiveLevel(lvl.id);
                const firstSec = CURRICULUM_SECTIONS.find((s) => s.level === lvl.id);
                if (firstSec?.interactiveExamples[0]) {
                  handleSelectExample(firstSec.interactiveExamples[0]);
                }
              }}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                isCurrent
                  ? 'bg-white border-[#0F52BA] ring-2 ring-[#0F52BA]/20 shadow-soft-md'
                  : 'bg-white/75 border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <span
                className={`inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                  isCurrent ? 'bg-[#0F52BA] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {lvl.badge}
              </span>
              <h4 className="text-sm font-extrabold text-slate-900 mt-2">{lvl.title}</h4>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {lvl.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Layout responsivo: Comparador en Vivo sticky en desktop + Contenido a la izquierda */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna principal de teoría */}
        <div className="lg:col-span-7 space-y-5">
          {activeLevel === 'level_0' ? (
            <>
              {/* Valencia vs Número de Oxidación */}
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                    Concepto Base
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                    Valencia vs. Número / Estado de Oxidación
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                    <p className="text-xs font-extrabold text-slate-900">Valencia</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Capacidad de combinación de un átomo medida por el número de enlaces que forma. Es un número <strong>siempre positivo sin signo</strong> (ej. valencia del C = 4).
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-1">
                    <p className="text-xs font-extrabold text-[#0F52BA]">Estado de Oxidación</p>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Carga eléctrica hipotética asignada a un átomo asumiendo enlaces iónicos. Lleva <strong>signo (+ o -)</strong> y determina quién actúa como catión o anión.
                    </p>
                  </div>
                </div>

                {/* Reglas de asignación */}
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    5 Reglas de Asignación de Estados de Oxidación
                  </h4>
                  <div className="space-y-2">
                    {OXIDATION_ASSIGNMENT_RULES.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-900">
                            {idx + 1}. {item.rule}
                          </p>
                          <p className="text-[11px] text-slate-600 leading-relaxed">{item.detail}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 shrink-0 self-start sm:self-center">
                          <ChemFormula formula={item.exampleFormula} size="sm" />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tablas Comparativas de los 3 Sistemas */}
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  Cuadros Comparativos: Sistemática (IUPAC), Stock y Tradicional
                </h3>

                {/* Prefijos Sistemática */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#0F52BA]">
                    A. Prefijos Numéricos IUPAC (Simples vs. Grupos Complejos)
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-mono">Átomos / Grupos</th>
                          <th className="py-2 pr-3">Prefijo simple</th>
                          <th className="py-2">Grupo complejo (con paréntesis)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {SYSTEMATIC_PREFIX_TABLE.map((row) => (
                          <tr key={row.count} className="border-b border-slate-100">
                            <td className="py-1.5 pr-3 font-mono font-bold tabular-nums text-slate-900">
                              {row.count}
                            </td>
                            <td className="py-1.5 pr-3 font-semibold text-slate-700">{row.simple}</td>
                            <td className="py-1.5 font-semibold text-[#0F52BA]">{row.complex}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Tabla Tradicional 1-4 valencias */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#0F52BA]">
                    B. Tabla Tradicional según Número de Estados de Oxidación
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px] text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-2">Valencias</th>
                          <th className="py-2 pr-2">Menor</th>
                          <th className="py-2 pr-2">Intermedia menor</th>
                          <th className="py-2 pr-2">Intermedia mayor</th>
                          <th className="py-2 pr-2">Mayor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {TRADITIONAL_VALENCE_TABLE.map((row, idx) => (
                          <tr key={idx} className="border-b border-slate-100">
                            <td className="py-2 pr-2 font-bold text-slate-900">{row.valencesCount}</td>
                            <td className="py-2 pr-2 font-mono text-slate-700">{row.lowest}</td>
                            <td className="py-2 pr-2 font-mono text-slate-500">{row.lowMid}</td>
                            <td className="py-2 pr-2 font-mono text-slate-500">{row.highMid}</td>
                            <td className="py-2 pr-2 font-mono text-[#0F52BA] font-semibold">{row.highest}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Transformación ácido -> sal */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {ACID_TO_SALT_SUFFIXES.map((item) => (
                    <div key={item.acid} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                      <p className="text-xs font-extrabold text-slate-900">
                        {item.acid} → <span className="text-[#0F52BA]">{item.salt}</span>
                      </p>
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">{item.example}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Catálogo interactivo de Iones Monoatómicos y Poliatómicos */}
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Catálogo Interactivo de Iones Monoatómicos y Poliatómicos
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Alterna entre iones simples y poliatómicos para dominar su carga neta y nombre tradicional/IUPAC.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100">
                      {(
                        [
                          { id: 'polyatomic', label: 'Poliatómicos' },
                          { id: 'monoatomic', label: 'Monoatómicos' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setIonComplexity(tab.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            ionComplexity === tab.id ? 'bg-[#0F52BA] text-white shadow-soft-sm' : 'text-slate-600'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100">
                      {(
                        [
                          { id: 'all', label: 'Todos' },
                          { id: 'cation', label: 'Cationes (+)' },
                          { id: 'anion', label: 'Aniones (-)' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setIonFilter(f.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            ionFilter === f.id ? 'bg-white text-slate-900 shadow-soft-sm' : 'text-slate-600'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {ionComplexity === 'polyatomic' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {visibleIons.map((ion) => (
                      <div
                        key={ion.id}
                        className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 capitalize truncate">
                            {ion.traditionalName}
                            {ion.biTraditionalName ? ` (${ion.biTraditionalName})` : ''}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            IUPAC: {ion.systematicName}
                            {ion.originAcid ? ` · de ${ion.originAcid}` : ''}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 shrink-0">
                          <ChemFormula formula={ion.plainFormula} size="sm" />
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {visibleMonoatomicIons.map((ion) => (
                      <div
                        key={ion.id}
                        className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 capitalize truncate">
                            {ion.traditionalName}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {ion.stockName} · {ion.notes}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 shrink-0">
                          <ChemFormula formula={ion.plainFormula} size="sm" />
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            visibleSections.map((sec) => (
              <div
                key={sec.id}
                className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-50 text-[#0F52BA]">
                      {sec.subtitle}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 mt-1.5">{sec.title}</h3>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">{sec.formulaPattern}</p>
                  </div>

                  {sec.practiceFamily && (
                    <button
                      type="button"
                      onClick={() => onPracticeFamily(sec.practiceFamily!)}
                      className="px-3.5 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft cursor-pointer shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Practicar</span>
                    </button>
                  )}
                </div>

                <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {sec.keyRules.map((rule, rIdx) => (
                    <li key={rIdx} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {rIdx + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Toca una fórmula para compararla en los 3 sistemas →
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {sec.interactiveExamples.map((ex) => {
                      const isSelected = activeAST.plainFormula === ex.plainFormula;
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => handleSelectExample(ex)}
                          className={`px-3.5 py-2 rounded-2xl border transition-all cursor-pointer flex items-center gap-2 ${
                            isSelected
                              ? 'bg-blue-50 border-[#0F52BA] ring-2 ring-[#0F52BA]/20 text-[#0F52BA]'
                              : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-900'
                          }`}
                        >
                          <ChemFormula ast={ex} size="sm" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Columna derecha sticky: COMPARADOR INTERACTIVO EN VIVO */}
        <div className="lg:col-span-5 lg:sticky lg:top-4 space-y-4">
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-soft-md space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                <Layers className="w-3.5 h-3.5" />
                <span>Comparador Interactivo en Vivo</span>
              </div>

              <button
                type="button"
                onClick={() => setShowXRay((v) => !v)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center gap-1 transition-all cursor-pointer ${
                  showXRay
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Rayos X</span>
              </button>
            </div>

            {/* Fórmula grande con Rayos X */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col items-center justify-center min-h-[104px]">
              <ChemFormula ast={activeAST} showXRay={showXRay} size="xl" />
              {showXRay && (
                <div className="flex items-center gap-4 mt-3 text-[10px] font-mono text-slate-500">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#0F52BA]" /> Catión / menos electronegativo
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" /> Anión / más electronegativo
                  </span>
                </div>
              )}
            </div>

            {/* Selector rápido entre los 3 sistemas */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200/70">
              {(
                [
                  { id: 'systematic', label: 'Sistemática' },
                  { id: 'stock', label: 'Stock' },
                  { id: 'traditional', label: 'Tradicional' },
                ] as const
              ).map((sys) => {
                const disabled = sys.id === 'traditional' && !activeAST.names.traditional;
                const active = activeSystem === sys.id;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setActiveSystem(sys.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                      disabled
                        ? 'text-slate-400 cursor-not-allowed'
                        : active
                        ? 'bg-[#0F52BA] text-white shadow-soft-sm cursor-pointer'
                        : 'text-slate-600 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {sys.label}
                  </button>
                );
              })}
            </div>

            {/* Nombre seleccionado */}
            <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200/80 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F52BA] font-bold block">
                {activeSystem === 'systematic'
                  ? 'Nomenclatura Sistemática (IUPAC)'
                  : activeSystem === 'stock'
                  ? 'Nomenclatura de Stock'
                  : 'Nomenclatura Tradicional'}
              </span>
              <p className="text-base font-extrabold text-slate-900">
                {activeAST.names[activeSystem] || activeAST.names.systematic}
              </p>
              {activeAST.names.acceptedAliases.length > 0 && (
                <p className="text-[11px] text-slate-500">
                  También válido: {activeAST.names.acceptedAliases.slice(0, 2).join(' · ')}
                </p>
              )}
            </div>

            {/* Paso a paso de cruce de valencias */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Deducción Paso a Paso
              </span>
              <div className="space-y-1.5">
                {activeAST.derivationSteps.map((step, i) => (
                  <p
                    key={i}
                    className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-200/60"
                  >
                    {step}
                  </p>
                ))}
              </div>
            </div>

            {/* Excepciones aplicadas */}
            {activeAST.appliedExceptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                {activeAST.appliedExceptions.map((exId) => {
                  const rule = getExceptionRuleById(exId);
                  if (!rule) return null;
                  return (
                    <button
                      key={exId}
                      type="button"
                      onClick={() => onOpenException?.(exId)}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[10px] font-bold cursor-pointer transition-colors"
                    >
                      ⚠️ {rule.title.split(':')[0].slice(0, 34)}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => onPracticeFamily(activeAST.family)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Practicar compuestos de esta familia</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

