/**
 * ==============================================================================
 * CENTRO DE PRODUCTIVIDAD ESTUDIANTIL - LABORATORIO DE CIENCIAS NATURALES
 * ==============================================================================
 * Vista especializada e independiente para Química, Biología y Ciencias Naturales:
 * - Balanceo estequiométrico de reacciones químicas.
 * - Tabla periódica interactiva con propiedades periódicas.
 * - Calculadora analítica de pH, pOH y molaridad de disoluciones.
 * - Simulador genético de herencia mendeliana con cuadros de Punnett.
 * 
 * Estética: Apple Minimalist / High Contrast con elevación difusa y radios concéntricos.
 * ==============================================================================
 */

import React, { useState } from 'react';
import {
  Atom,
  BookOpen,
  Dna,
  Droplets,
  FlaskConical,
  GraduationCap,
  Play,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  CHEMISTRY_MODULES_CATALOG,
  type ChemistryModuleId,
} from '../../engines/chemistry/core/types';
import { StoichiometryBalancer } from '../tools/StoichiometryBalancer';
import { InteractivePeriodicTable } from '../tools/InteractivePeriodicTable';
import { PhMolarityCalculator } from '../tools/PhMolarityCalculator';
import { MendelianGeneticsSimulator } from '../tools/MendelianGeneticsSimulator';
import {
  NomenclatureMasterHub,
  type NomenclatureHubTab,
} from '../chemistry/NomenclatureMasterHub';
import type { ModuleWorkspaceTab } from '../chemistry/shared/ModuleWorkspaceShell';
import { MasteryPracticeStudio } from './mastery/MasteryPracticeStudio';

type ScienceSubTab = 'CHEM_HUB' | 'MASTERY_CHEM' | 'STOICH' | 'PERIODIC' | 'PH_MOL' | 'GENETICS';

export const ScienceLabView: React.FC = () => {
  const { user, academicProfile } = useAuth();
  const isMafe =
    academicProfile === 'mafe_diseno_ucab' || user?.academic_profile === 'mafe_diseno_ucab';

  const [activeTab, setActiveTab] = useState<ScienceSubTab>(isMafe ? 'GENETICS' : 'CHEM_HUB');
  const [hubLaunch, setHubLaunch] = useState<{
    moduleId: ChemistryModuleId;
    tab: NomenclatureHubTab;
    workspaceTab: ModuleWorkspaceTab;
    openFirstPartial?: boolean;
  } | null>(null);

  const subTabs = [
    ...(!isMafe
      ? [
          {
            id: 'CHEM_HUB' as ScienceSubTab,
            label: 'Entrenadores Química I (M1–M8)',
            subtitle: 'Guías descriptivas y simuladores',
            icon: <BookOpen className="w-4 h-4" />,
          },
        ]
      : []),
    {
      id: 'MASTERY_CHEM' as ScienceSubTab,
      label: 'Elementos & Nomenclatura (5,000+)',
      subtitle: 'Práctica procedural SM-2',
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      id: 'STOICH' as ScienceSubTab,
      label: 'Estequiometría',
      subtitle: 'Balanceo de masa & reactivos',
      icon: <FlaskConical className="w-4 h-4" />,
    },
    {
      id: 'PERIODIC' as ScienceSubTab,
      label: 'Tabla Periódica',
      subtitle: 'Electronegatividad & orbitales',
      icon: <Atom className="w-4 h-4" />,
    },
    {
      id: 'PH_MOL' as ScienceSubTab,
      label: 'pH & Molaridad',
      subtitle: 'Ácido-base & disoluciones',
      icon: <Droplets className="w-4 h-4" />,
    },
    {
      id: 'GENETICS' as ScienceSubTab,
      label: 'Genética Mendeliana',
      subtitle: 'Cuadros de Punnett & alelos',
      icon: <Dna className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Encabezado Editorial de Alto Contraste */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-200/80 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="app-badge font-mono text-[11px] font-bold">
              <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
              Módulo de Ciencias Puras & Aplicadas
            </span>
            <span className="text-xs font-mono text-slate-400">
              📌 Fijado en Barra Lateral
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight font-display text-slate-900">
            Laboratorio de Ciencias Naturales
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Herramientas analíticas para química inorgánica, estequiometría molecular, biofísica y genética.
          </p>
        </div>

        {/* Selector de Herramientas del Laboratorio */}
        <div className="flex flex-wrap gap-2">
          {subTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-soft-xs active:scale-[0.98] ${
                  isActive
                    ? 'btn-brand text-white shadow-soft-md'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Renderizado de la Herramienta Seleccionada */}
      <div className="transition-opacity duration-200">
        {activeTab === 'CHEM_HUB' && !isMafe && (
          <div className="space-y-5">
            <div className="p-5 sm:p-6 rounded-3xl bg-white border border-blue-200/90 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                  Hub Completo · Principios de Química I (Unidades I–IV)
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Guías Descriptivas y Entrenadores Interactivos por Tema (M1–M8)
                </h3>
                <p className="text-xs text-slate-500 max-w-2xl">
                  Cada tema abre su guía teórica paso a paso con tablas comparativas y su simulador interactivo específico con tabla periódica (118) y calculadora científica incluidas.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setHubLaunch({
                    moduleId: 'm1_measurements',
                    tab: 'learn',
                    workspaceTab: 'learn',
                    openFirstPartial: true,
                  })
                }
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Simulacro 1er Parcial (Temas 1–4)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CHEMISTRY_MODULES_CATALOG.map((mod) => (
                <article
                  key={mod.id}
                  className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft flex flex-col justify-between gap-4 hover:border-[#0F52BA]/40 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0F52BA] border border-blue-200/70 text-[10px] font-mono font-bold">
                        {mod.code} · {mod.unitTitle.split('·')[0].trim()}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {mod.evaluationTag}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900">{mod.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{mod.summary}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setHubLaunch({
                          moduleId: mod.id,
                          tab: 'learn',
                          workspaceTab: 'learn',
                        })
                      }
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Guía</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHubLaunch({
                          moduleId: mod.id,
                          tab: mod.id === 'm2b_nomenclature' ? 'simulator' : 'learn',
                          workspaceTab: 'practice',
                        })
                      }
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Entrenador</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'MASTERY_CHEM' && <MasteryPracticeStudio initialFocus="CHEMISTRY" />}
        {activeTab === 'STOICH' && <StoichiometryBalancer />}
        {activeTab === 'PERIODIC' && <InteractivePeriodicTable />}
        {activeTab === 'PH_MOL' && <PhMolarityCalculator />}
        {activeTab === 'GENETICS' && <MendelianGeneticsSimulator />}
      </div>

      {hubLaunch && !isMafe && (
        <NomenclatureMasterHub
          initialTab={hubLaunch.tab}
          initialModuleId={hubLaunch.moduleId}
          initialWorkspaceTab={hubLaunch.workspaceTab}
          initialOpenFirstPartial={hubLaunch.openFirstPartial}
          onClose={() => setHubLaunch(null)}
        />
      )}
    </div>
  );
};
