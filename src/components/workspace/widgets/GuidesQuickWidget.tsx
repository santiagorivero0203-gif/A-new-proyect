import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { BookOpenIcon } from '../../common/Icons';

interface GuidesQuickWidgetProps {
  onNavigateToGuides?: () => void;
}

interface QuickSubjectItem {
  name: string;
  topic: string;
  count: string;
  color: string;
}

/**
 * Widget de acceso rápido a las guías del estudiante autenticado.
 * Mantiene aislamiento estricto por perfil para no mezclar materias de otras personas.
 */
export const GuidesQuickWidget: React.FC<GuidesQuickWidgetProps> = ({ onNavigateToGuides }) => {
  const { user, academicProfile } = useAuth();
  const profileId = academicProfile || user?.academic_profile || 'santiago_fisica_ucv';

  const quickSubjects: QuickSubjectItem[] =
    profileId === 'mafe_diseno_ucab'
      ? [
          {
            name: 'Historia',
            topic: 'Evolución del Diseño Moderno (1890–1980)',
            count: '35 Pregs',
            color: 'bg-rose-50 text-rose-700 border-rose-200',
          },
          {
            name: 'Teoría',
            topic: 'Semiótica, Gestalt, Norman & Actor-Red',
            count: '7 Pilares',
            color: 'bg-pink-50 text-pink-700 border-pink-200',
          },
          {
            name: 'Color',
            topic: 'Escalas Cromáticas, HSV & Contraste WCAG',
            count: 'Clase 4',
            color: 'bg-amber-50 text-amber-700 border-amber-200',
          },
          {
            name: 'Diseño · Mat',
            topic: 'Retículas, Rectas, Sistemas & Ángulos UCAB',
            count: '4 Guías',
            color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          },
        ]
      : profileId === 'santiago_fisica_ucv'
      ? [
          {
            name: 'Matemática I',
            topic: 'Alson · Gráficas Interactivas, Límites y Derivadas',
            count: '9 Guías',
            color: 'bg-blue-50 text-[#0F52BA] border-blue-200',
          },
          {
            name: 'Química I',
            topic: 'Nomenclatura UCV, Fórmulas Iónicas & S.I.',
            count: '12 Guías',
            color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          },
          {
            name: 'Física I',
            topic: 'Fórmulas KaTeX, DCL & Problemas Animados',
            count: '7 Guías',
            color: 'bg-amber-50 text-amber-700 border-amber-200',
          },
          {
            name: 'Curso UCV',
            topic: 'Nivelación Ciencias UCV (6 Semanas)',
            count: '7 Módulos',
            color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          },
        ]
      : profileId === 'andres_bachillerato_1'
      ? [
          {
            name: 'Matemática',
            topic: 'Números Enteros, Potencias y Fracciones',
            count: '3 Guías',
            color: 'bg-blue-50 text-blue-700 border-blue-200',
          },
          {
            name: 'Biología',
            topic: 'Método Científico, Bioseguridad & Materia',
            count: '2 Guías',
            color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          },
          {
            name: 'Física',
            topic: 'Sistema Internacional, Circuitos & Palancas',
            count: '2 Guías',
            color: 'bg-amber-50 text-amber-700 border-amber-200',
          },
          {
            name: 'Castellano',
            topic: 'Lectura Crítica, Morfosintaxis & Valores',
            count: '5 Guías',
            color: 'bg-purple-50 text-purple-700 border-purple-200',
          },
        ]
      : [
          {
            name: 'Matemática',
            topic: 'Álgebra, Funciones & Razonamiento Numérico',
            count: 'Admisión',
            color: 'bg-amber-50 text-amber-700 border-amber-200',
          },
          {
            name: 'Física',
            topic: 'Cinemática, Leyes de Newton & Problemas Animados',
            count: 'Admisión',
            color: 'bg-blue-50 text-blue-700 border-blue-200',
          },
          {
            name: 'Química',
            topic: 'Nomenclatura, Estequiometría & Enlace Químico',
            count: 'Admisión',
            color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          },
          {
            name: 'Biología',
            topic: 'Célula Eucariota & Genética',
            count: 'Admisión',
            color: 'bg-teal-50 text-teal-700 border-teal-200',
          },
          {
            name: 'Verbal',
            topic: 'Morfosintaxis & Comprensión Lectora',
            count: 'Admisión',
            color: 'bg-rose-50 text-rose-700 border-rose-200',
          },
        ];

  const footerNote =
    profileId === 'mafe_diseno_ucab'
      ? 'Lectura pantalla completa • PDF'
      : 'Pantalla completa • KaTeX & PDF';

  return (
    <div className="app-card p-4 sm:p-6 flex flex-col justify-between h-full bg-white border border-slate-200/80 shadow-soft">
      <div className="space-y-4">
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-brand-500">
              <BookOpenIcon className="w-4 h-4 text-brand-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-display">
                Guías de Estudio &amp; Prácticas
              </h3>
              <p className="text-[11px] text-slate-500">
                Contenido exclusivo de tu programa académico en pantalla completa
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
            {quickSubjects.length} Cátedras
          </span>
        </div>

        {/* Lista de materias */}
        <div className="space-y-2">
          {quickSubjects.map((s, idx) => (
            <div
              key={idx}
              onClick={onNavigateToGuides}
              className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:border-brand-500/50 hover:bg-white transition-all cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border font-mono ${s.color}`}>
                    {s.name}
                  </span>
                  <p className="text-xs font-bold text-slate-800">{s.topic}</p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-400">{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px]">
        <span className="text-slate-400">{footerNote}</span>
        {onNavigateToGuides && (
          <button
            onClick={onNavigateToGuides}
            className="text-brand-500 hover:text-brand-600 font-semibold transition-colors"
          >
            Abrir Mis Guías →
          </button>
        )}
      </div>
    </div>
  );
};
