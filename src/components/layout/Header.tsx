import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useExam } from '../../context/ExamContext';
import { useNavigation } from '../../context/NavigationContext';
import {
  LayersIcon,
  SunIcon,
  LogOutIcon,
} from '../common/Icons';
import { Moon } from 'lucide-react';

interface HeaderProps {
  onOpenAuth: () => void;
  onToggleMobileSidebar: () => void;
  onOpenAccountManager?: () => void;
  currentTab: string;
}

/**
 * Mapeo de títulos de migas de pan según la pestaña activa
 */

const ANDRES_BREADCRUMBS: Record<string, string> = {
  PRODUCTIVITY: 'Mi Resumen',
  PLANNER: 'Mi Calendario',
  EXAMS: 'Mis Exámenes (1er Año)',
  GUIDES: 'Mis Guías de Estudio',
  STORAGE: 'Mis Archivos & Vault',
};

const TAB_BREADCRUMBS: Record<string, string> = {
  PRODUCTIVITY: 'Panel de Control',
  PLANNER: 'Agenda & Evaluaciones',
  EXAMS: 'Simulador de Exámenes',
  GUIDES: 'Guías & Análisis IA',
  STORAGE: 'Documentos & Vault',
  CREATIVE_BOARD: 'Proyectos & Entregas',
  DESIGN_PALETTE: 'Laboratorio de Color & WCAG',
  MATH_LAB: 'Cálculo, Álgebra & Vectores',
  PHYSICS_TRAINER: 'Entrenador Física · Cinemática & Vectores',
  SCIENCE_LAB: 'Laboratorio de Ciencias Naturales',
  HUMANITIES_LAB: 'Humanidades & Lenguaje',
  SETTINGS: 'Configuración & Sistema',
  TOOLS: 'Configuración & Sistema',
  UCV_COURSE: 'Curso Introductorio Ciencias UCV',
};

/**
 * Header de Navegación Superior
 * Arquitectura visual limpia y espaciosa:
 * Migas de pan, indicador de IA Gemini, control de tema, avatar y acceso a cuenta.
 */
export const Header: React.FC<HeaderProps> = ({
  onOpenAuth,
  onToggleMobileSidebar,
  onOpenAccountManager,
  currentTab,
}) => {
  const { user, signOut, academicProfile } = useAuth();
  const isAndres =
    academicProfile === 'andres_bachillerato_1' || user?.academic_profile === 'andres_bachillerato_1';
  const { session, isExamActive } = useExam();
  const { navigateToTab } = useNavigation();
  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark' | 'rose_pastel' | 'playstation_dark'>(() => {
    if (typeof document !== 'undefined') {
      if (document.documentElement.classList.contains('theme-playstation-dark')) return 'playstation_dark';
      if (document.documentElement.classList.contains('theme-rose-pastel')) return 'rose_pastel';
      if (document.documentElement.classList.contains('dark')) return 'dark';
    }
    const saved = typeof window !== 'undefined' ? localStorage.getItem('cpe_theme') : null;
    return saved === 'playstation_dark'
      ? 'playstation_dark'
      : saved === 'rose_pastel'
      ? 'rose_pastel'
      : saved === 'dark'
      ? 'dark'
      : 'light';
  });

  const cycleTheme = () => {
    let nextTheme: 'light' | 'dark' | 'rose_pastel' | 'playstation_dark' = 'light';
    if (isAndres) {
      nextTheme = currentTheme === 'playstation_dark' ? 'light' : 'playstation_dark';
    } else {
      nextTheme = currentTheme === 'light' ? 'dark' : currentTheme === 'dark' ? 'rose_pastel' : 'light';
    }
    setCurrentTheme(nextTheme);
    localStorage.setItem('cpe_theme', nextTheme);
    localStorage.setItem('studynexus_theme', nextTheme);
    document.documentElement.classList.remove('dark', 'theme-rose-pastel', 'theme-playstation-dark');
    if (nextTheme === 'playstation_dark') {
      document.documentElement.classList.add('dark', 'theme-playstation-dark');
    } else if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (nextTheme === 'rose_pastel') {
      document.documentElement.classList.add('theme-rose-pastel');
    }
  };

  const breadcrumbSection = isAndres
    ? (ANDRES_BREADCRUMBS[currentTab] || 'Mi Espacio')
    : (TAB_BREADCRUMBS[currentTab] || 'Panel de Control');

  // Iniciales del estudiante para el avatar
  const initials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'SR';

  return (
    <header className="sticky top-0 z-30 w-full h-18 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between transition-colors">
      {/* Lado Izquierdo: Botón Menú Móvil + Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Abrir menú de navegación"
        >
          <LayersIcon className="w-5 h-5" />
        </button>

        {/* Migas de pan (Breadcrumbs) legibles y limpias */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium">
          <span className="text-slate-400 hover:text-slate-600 transition-colors cursor-default">
            Inicio
          </span>
          <span className="text-slate-300 font-mono text-xs">›</span>
          <span className="text-slate-900 font-bold tracking-tight">
            {breadcrumbSection}
          </span>
        </nav>
      </div>

      {/* Lado Derecho: Indicador de Examen, Toggle de Luz, Usuario y Salir */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Indicador de Examen en Curso si el estudiante navega por otras pestañas */}
        {isExamActive && currentTab !== 'EXAMS' && (
          <button
            onClick={() => navigateToTab('EXAMS')}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-[#0F52BA] dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-xs font-bold transition-all shadow-soft-xs active:scale-95 animate-pulse cursor-pointer"
            title="Retomar tu evaluación en curso"
          >
            <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-ping" />
            <span>
              Examen activo ({Math.floor(session.secondsRemaining / 60)}:
              {(session.secondsRemaining % 60).toString().padStart(2, '0')})
            </span>
            <span>→</span>
          </button>
        )}

        {/* Botón de Selector de Tema: Claro / Oscuro / Rose Atelier Pastel */}
        <button
          onClick={cycleTheme}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-soft-sm active:scale-95 ${
            currentTheme === 'rose_pastel'
              ? 'bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700'
              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200'
          }`}
          title={
            currentTheme === 'light'
              ? 'Tema actual: Claro Apple. Clic para cambiar a Oscuro Deep Slate'
              : currentTheme === 'dark'
              ? 'Tema actual: Oscuro Deep Slate. Clic para cambiar a Rose Atelier Pastel (María Fernanda)'
              : 'Tema actual: Rose Atelier Pastel (María Fernanda). Clic para cambiar a Claro Apple'
          }
          aria-label="Alternar tema de interfaz"
        >
          {currentTheme === 'playstation_dark' ? (
            <span className="text-sm select-none" title="Tema PlayStation 5 / Gemini Dark">🎮</span>
          ) : currentTheme === 'rose_pastel' ? (
            <span className="text-sm select-none">🌸</span>
          ) : currentTheme === 'dark' ? (
            <Moon className="w-4 h-4 text-indigo-400" />
          ) : (
            <SunIcon className="w-4.5 h-4.5 text-amber-500" />
          )}
        </button>

        {/* Tarjeta de Usuario en el Header (Avatar + Nombre + Carrera) */}
        {user ? (
          <div
            onClick={onOpenAccountManager}
            className="flex items-center gap-3 px-2 sm:px-3 py-1.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/80 shadow-soft-sm cursor-pointer transition-all active:scale-[0.98] group"
            title="Administrar cuenta o cambiar de estudiante"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 tracking-wider shadow-soft-sm group-hover:bg-brand-500 transition-colors">
              {initials}
            </div>
            <div className="hidden lg:block text-left pr-1 leading-tight">
              <div className="text-xs font-bold text-slate-900 truncate font-sans max-w-[130px]">
                {user.full_name}
              </div>
              <div className="text-[11px] text-slate-500 truncate max-w-[130px] font-medium">
                {user.institution || 'Estudiante'}
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="btn-brand text-xs py-2 px-4 rounded-xl"
          >
            Conectar
          </button>
        )}

        {/* Botón Salir / Desconectar */}
        {user && (
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200/90 text-xs font-semibold text-slate-700 transition-all shadow-soft-sm active:scale-95"
            title="Cerrar sesión de esta cuenta"
          >
            <LogOutIcon className="w-4 h-4 text-slate-400 group-hover:text-rose-500" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        )}
      </div>
    </header>
  );
};
