/**
 * ==============================================================================
 * GUÍA INTERACTIVA DE FÓRMULAS · FÍSICA GENERAL I (UCV 2106 · TIPLER-MOSCA)
 * ==============================================================================
 * Compendio buscable y categorizado con renderizado KaTeX de alta legibilidad:
 * - Vectores, Unitarios y Rotación de Ejes
 * - Cinemática 1D, Caída Libre y Tiro Parabólico 2D
 * - Dinámica de Newton, Planos Inclinados y Fricción
 * - Trabajo, Energía Mecánica y Potencia
 * - Momento Lineal, Colisiones y Metrología (Laboratorio I)
 * ==============================================================================
 */

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, Search, Sparkles, X } from 'lucide-react';
import { renderLatex } from '../../../utils/latexRenderer';

export type PhysicsFormulaCategory =
  | 'VECTORS'
  | 'KINEMATICS'
  | 'DYNAMICS'
  | 'ENERGY'
  | 'MOMENTUM_LAB';

interface FormulaVariable {
  symbolLatex: string;
  meaning: string;
  unit: string;
}

interface PhysicsFormulaItem {
  id: string;
  category: PhysicsFormulaCategory;
  title: string;
  latex: string;
  variables: FormulaVariable[];
  usageNote: string;
}

export interface PhysicsFormulaSheetModalProps {
  /** 'inline' se incrusta en guías y estudios; 'modal' se superpone en exámenes y prácticas. */
  mode?: 'inline' | 'modal';
  onClose?: () => void;
  initialCategory?: PhysicsFormulaCategory | 'ALL';
}

const CATEGORY_META: ReadonlyArray<{
  id: 'ALL' | PhysicsFormulaCategory;
  label: string;
}> = [
  { id: 'ALL', label: 'Todas (18 Fórmulas)' },
  { id: 'VECTORS', label: 'Vectores & Rotación' },
  { id: 'KINEMATICS', label: 'Cinemática & Proyectiles' },
  { id: 'DYNAMICS', label: 'Leyes de Newton & Roce' },
  { id: 'ENERGY', label: 'Trabajo & Energía' },
  { id: 'MOMENTUM_LAB', label: 'Momento & Incertidumbres' },
];

const PHYSICS_FORMULAS_CATALOG: readonly PhysicsFormulaItem[] = [
  // 1. VECTORES Y ROTACIÓN DE EJES
  {
    id: 'vec-components',
    category: 'VECTORS',
    title: 'Descomposición Rectangular y Módulo en ℝ²',
    latex: 'A_x = |\\vec{A}|\\cos\\theta,\\quad A_y = |\\vec{A}|\\sin\\theta,\\quad |\\vec{A}| = \\sqrt{A_x^2 + A_y^2}',
    variables: [
      { symbolLatex: 'A_x, A_y', meaning: 'Componentes cartesianas', unit: 'm, N, m/s' },
      { symbolLatex: '\\theta', meaning: 'Ángulo medido desde +x antihorario', unit: '° o rad' },
    ],
    usageNote: 'Si el ángulo se mide respecto al eje Y o en sentido horario, verifica el signo de cada cuadrante antes de sumar.',
  },
  {
    id: 'vec-unit',
    category: 'VECTORS',
    title: 'Vector Unitario Director',
    latex: '\\hat{u}_A = \\frac{\\vec{A}}{|\\vec{A}|} = \\frac{A_x\\hat{\\imath} + A_y\\hat{\\jmath} + A_z\\hat{k}}{\\sqrt{A_x^2 + A_y^2 + A_z^2}}',
    variables: [
      { symbolLatex: '\\hat{u}_A', meaning: 'Vector adimensional de módulo 1', unit: 'adimensional' },
    ],
    usageNote: 'Sirve para proyectar cualquier magnitud escalar sobre la dirección de un vector dado: F⃗ = |F|·û.',
  },
  {
    id: 'vec-dot-product',
    category: 'VECTORS',
    title: 'Producto Escalar y Ángulo entre Vectores',
    latex: '\\vec{A}\\cdot\\vec{B} = A_x B_x + A_y B_y + A_z B_z = |\\vec{A}||\\vec{B}|\\cos\\phi',
    variables: [
      { symbolLatex: '\\phi', meaning: 'Menor ángulo entre A⃗ y B⃗', unit: '° o rad' },
    ],
    usageNote: 'Si A⃗ · B⃗ = 0 (y ambos son no nulos), los vectores son ortogonales (φ = 90°).',
  },
  {
    id: 'vec-rotation',
    category: 'VECTORS',
    title: 'Rotación de Sistema de Coordenadas (Ángulo α)',
    latex: 'A_{x\'} = A_x\\cos\\alpha + A_y\\sin\\alpha,\\quad A_{y\'} = -A_x\\sin\\alpha + A_y\\cos\\alpha',
    variables: [
      { symbolLatex: '\\alpha', meaning: 'Rotación antihoraria de los ejes (x\', y\')', unit: '°' },
      { symbolLatex: 'A_{x\'}, A_{y\'}', meaning: 'Componentes en los nuevos ejes inclinados', unit: 'm' },
    ],
    usageNote: 'Al rotar los ejes (ej. α = 32°), el módulo |A⃗| permanece invariante: √(Ax² + Ay²) = √(Ax\'² + Ay\'²).',
  },

  // 2. CINEMÁTICA 1D Y PROYECTILES 2D
  {
    id: 'kin-mrua',
    category: 'KINEMATICS',
    title: 'Ecuaciones del Movimiento Rectilíneo Uniformemente Acelerado (MRUA)',
    latex: 'x(t) = x_0 + v_{0x}t + \\frac{1}{2}a_x t^2,\\quad v_x(t) = v_{0x} + a_x t,\\quad v_x^2 = v_{0x}^2 + 2a_x(x - x_0)',
    variables: [
      { symbolLatex: 'x_0, v_{0x}', meaning: 'Posición y velocidad inicial en t = 0', unit: 'm, m/s' },
      { symbolLatex: 'a_x', meaning: 'Aceleración constante', unit: 'm/s²' },
    ],
    usageNote: 'La tercera ecuación (Torricelli) elimina el tiempo t cuando solo se conocen desplazamientos y velocidades.',
  },
  {
    id: 'kin-projectile-pos',
    category: 'KINEMATICS',
    title: 'Cinemática Paramétrica del Tiro Parabólico (2D)',
    latex: 'x(t) = (v_0\\cos\\theta)t,\\quad y(t) = y_0 + (v_0\\sin\\theta)t - \\frac{1}{2}gt^2,\\quad v_y(t) = v_0\\sin\\theta - gt',
    variables: [
      { symbolLatex: 'v_0, \\theta', meaning: 'Rapidez y ángulo de lanzamiento', unit: 'm/s, °' },
      { symbolLatex: 'g', meaning: 'Aceleración gravitatoria (~9.81)', unit: 'm/s²' },
    ],
    usageNote: 'En el punto más alto (ápice) la componente vertical es nula (vy = 0), pero vx = v₀·cos θ nunca se anula.',
  },
  {
    id: 'kin-projectile-range',
    category: 'KINEMATICS',
    title: 'Altura Máxima, Tiempo de Vuelo y Alcance (y₀ = y_f)',
    latex: 'H_{\\max} = \\frac{v_0^2\\sin^2\\theta}{2g},\\quad T_{\\text{vuelo}} = \\frac{2v_0\\sin\\theta}{g},\\quad R = \\frac{v_0^2\\sin(2\\theta)}{g}',
    variables: [
      { symbolLatex: 'H_{\\max}', meaning: 'Altura máxima sobre el nivel de lanzamiento', unit: 'm' },
      { symbolLatex: 'R', meaning: 'Alcance horizontal a nivel simétrico', unit: 'm' },
    ],
    usageNote: 'Válido estrictamente cuando el proyectil aterriza a la misma cota (y = y₀). Si y₀ > 0, resuelve y(T) = 0 con cuadrática.',
  },
  {
    id: 'kin-circular',
    category: 'KINEMATICS',
    title: 'Movimiento Circular y Triedro Intrínseco',
    latex: 'a_c = \\frac{v^2}{R} = \\omega^2 R,\\quad v = \\omega R,\\quad \\vec{a} = a_t\\hat{u}_t + a_n\\hat{u}_n',
    variables: [
      { symbolLatex: 'a_c = a_n', meaning: 'Aceleración centrípeta hacia el centro', unit: 'm/s²' },
      { symbolLatex: '\\omega', meaning: 'Rapidez angular (2π/T)', unit: 'rad/s' },
    ],
    usageNote: 'Incluso con rapidez constante (MCU, at = 0), la aceleración neta no es cero porque cambia la dirección de v⃗.',
  },

  // 3. DINÁMICA DE NEWTON, PLANO INCLINADO Y FRICCIÓN
  {
    id: 'dyn-newton2',
    category: 'DYNAMICS',
    title: 'Segunda Ley de Newton (Vectorial)',
    latex: '\\sum \\vec{F} = m\\vec{a} \\;\\Longleftrightarrow\\; \\sum F_x = ma_x,\\;\\; \\sum F_y = ma_y',
    variables: [
      { symbolLatex: '\\sum \\vec{F}', meaning: 'Fuerza neta externa sobre el cuerpo', unit: 'N (kg·m/s²)' },
      { symbolLatex: 'm', meaning: 'Masa inercial del sistema', unit: 'kg' },
    ],
    usageNote: 'Dibuja siempre primero el Diagrama de Cuerpo Libre (DCL) aislando al objeto antes de proyectar fuerzas.',
  },
  {
    id: 'dyn-inclined-plane',
    category: 'DYNAMICS',
    title: 'Plano Inclinado de Ángulo θ con Fricción',
    latex: 'N = mg\\cos\\theta,\\quad W_{\\parallel} = mg\\sin\\theta,\\quad a = g(\\sin\\theta - \\mu_k\\cos\\theta)',
    variables: [
      { symbolLatex: 'N', meaning: 'Fuerza normal perpendicular a la rampa', unit: 'N' },
      { symbolLatex: 'W_{\\parallel}', meaning: 'Componente del peso paralelo al plano', unit: 'N' },
    ],
    usageNote: 'El bloque inicia deslizamiento desde el reposo únicamente si mg·sen θ > μs·N, es decir, tan θ > μs.',
  },
  {
    id: 'dyn-friction',
    category: 'DYNAMICS',
    title: 'Leyes de Rozamiento Estático y Cinético',
    latex: 'f_s \\le \\mu_s N,\\quad f_{s,\\max} = \\mu_s N,\\quad f_k = \\mu_k N',
    variables: [
      { symbolLatex: '\\mu_s, \\mu_k', meaning: 'Coeficientes de roce estático y cinético', unit: 'adimensional' },
    ],
    usageNote: '¡Trampa clásica! En reposo fs = Faplicada (no uses μs·N salvo en el instante inminente de movimiento). Siempre μs ≥ μk.',
  },
  {
    id: 'dyn-banked',
    category: 'DYNAMICS',
    title: 'Curva Peraltada sin Fricción',
    latex: 'N\\sin\\theta = \\frac{mv^2}{R},\\quad N\\cos\\theta = mg \\;\\implies\\; \\tan\\theta = \\frac{v^2}{gR}',
    variables: [
      { symbolLatex: 'R', meaning: 'Radio de curvatura de la pista', unit: 'm' },
      { symbolLatex: '\\theta', meaning: 'Ángulo de peralte', unit: '°' },
    ],
    usageNote: 'Aquí la normal NO vale mg·cos θ: la aceleración centrípeta es horizontal, por eso se descompone en ejes horizontal/vertical.',
  },

  // 4. TRABAJO, ENERGÍA MECÁNICA Y POTENCIA
  {
    id: 'eng-work-kinetic',
    category: 'ENERGY',
    title: 'Trabajo Mecánico y Teorema Trabajo-Energía Cinética',
    latex: 'W = \\int \\vec{F}\\cdot d\\vec{r} = Fd\\cos\\phi,\\quad K = \\frac{1}{2}mv^2,\\quad W_{\\text{neto}} = \\Delta K = K_f - K_i',
    variables: [
      { symbolLatex: 'W', meaning: 'Trabajo realizado por la fuerza', unit: 'J (N·m)' },
      { symbolLatex: 'K', meaning: 'Energía cinética traslacional', unit: 'J' },
    ],
    usageNote: 'Las fuerzas perpendiculares al desplazamiento (como la Normal o la tensión centrípeta) realizan trabajo nulo (cos 90° = 0).',
  },
  {
    id: 'eng-conservation',
    category: 'ENERGY',
    title: 'Conservación de la Energía Mecánica con Fuerzas No Conservativas',
    latex: 'E_m = K + U_g + U_e,\\quad \\Delta K + \\Delta U_g + \\Delta U_e = W_{\\text{nc}} = -f_k d',
    variables: [
      { symbolLatex: 'U_g = mgy', meaning: 'Energía potencial gravitatoria', unit: 'J' },
      { symbolLatex: 'U_e = \\tfrac{1}{2}kx^2', meaning: 'Energía potencial elástica', unit: 'J' },
    ],
    usageNote: 'Si no hay roce ni fuerzas externas no conservativas (Wnc = 0), E_inicial = E_final independientemente de la trayectoria curva.',
  },
  {
    id: 'eng-power',
    category: 'ENERGY',
    title: 'Potencia Mecánica Media e Instantánea',
    latex: 'P_m = \\frac{\\Delta W}{\\Delta t},\\quad P(t) = \\frac{dW}{dt} = \\vec{F}\\cdot\\vec{v}',
    variables: [
      { symbolLatex: 'P', meaning: 'Tasa de transferencia de energía', unit: 'W (J/s)' },
    ],
    usageNote: 'A velocidad constante cuesta arriba, el motor debe aportar P = (mg·sen θ + fk)·v.',
  },

  // 5. MOMENTO LINEAL, COLISIONES Y LAB I
  {
    id: 'mom-impulse',
    category: 'MOMENTUM_LAB',
    title: 'Momento Lineal, Impulso y Conservación en Choques',
    latex: '\\vec{p} = m\\vec{v},\\quad \\vec{J} = \\int \\vec{F}\\,dt = \\Delta\\vec{p},\\quad \\sum \\vec{p}_i = \\sum \\vec{p}_f',
    variables: [
      { symbolLatex: '\\vec{p}', meaning: 'Cantidad de movimiento lineal', unit: 'kg·m/s' },
      { symbolLatex: '\\vec{J}', meaning: 'Impulso neto', unit: 'N·s' },
    ],
    usageNote: 'En toda colisión aislada se conserva p⃗ total, pero la energía cinética K solo se conserva si el choque es elástico.',
  },
  {
    id: 'mom-cm',
    category: 'MOMENTUM_LAB',
    title: 'Posición del Centro de Masa de un Sistema',
    latex: '\\vec{r}_{\\text{cm}} = \\frac{\\sum_{i=1}^{N} m_i \\vec{r}_i}{\\sum_{i=1}^{N} m_i}',
    variables: [
      { symbolLatex: 'm_i, \\vec{r}_i', meaning: 'Masa y vector posición de cada partícula', unit: 'kg, m' },
    ],
    usageNote: 'Si ∑Fext = 0, la velocidad del centro de masa permanece constante aunque las partes internas exploten o choquen.',
  },
  {
    id: 'lab-uncertainty',
    category: 'MOMENTUM_LAB',
    title: 'Propagación Cuadrática de Incertidumbres (Lab I 2104)',
    latex: '\\Delta f = \\sqrt{\\sum_{i}\\left(\\frac{\\partial f}{\\partial x_i}\\Delta x_i\\right)^2}',
    variables: [
      { symbolLatex: '\\Delta x_i', meaning: 'Incertidumbre absoluta de cada variable medida', unit: 'según magnitud' },
    ],
    usageNote: 'Para productos/cocientes f = a·x^p·y^q, se simplifica en error relativo: (Δf/f)² = (p·Δx/x)² + (q·Δy/y)².',
  },
];

/**
 * Guía interactiva de fórmulas para Física General I (UCV), embebible o como modal flotante.
 */
export const PhysicsFormulaSheetModal: React.FC<PhysicsFormulaSheetModalProps> = ({
  mode = 'inline',
  onClose,
  initialCategory = 'ALL',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | PhysicsFormulaCategory>(
    initialCategory
  );
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    if (mode !== 'modal' || !onClose) return;
    const handleKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mode, onClose]);

  const filteredFormulas = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return PHYSICS_FORMULAS_CATALOG.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (!q) return true;
      const haystack = `${item.title} ${item.usageNote} ${item.latex} ${item.variables
        .map((v) => `${v.meaning} ${v.unit}`)
        .join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCategory, searchTerm]);

  const sheetContent = (
    <div
      className={`bg-white flex flex-col ${
        mode === 'modal'
          ? 'w-full max-w-5xl max-h-[90vh] rounded-3xl border border-slate-200 shadow-2xl overflow-hidden'
          : 'rounded-3xl border border-slate-200/90 shadow-soft overflow-hidden'
      }`}
    >
      {/* Cabecera */}
      <div className="p-5 sm:p-6 bg-slate-50/80 border-b border-slate-200/80 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200 text-[11px] font-bold mb-1.5">
              <Compass className="w-3.5 h-3.5" />
              Formulario Oficial · Física General I (UCV 2106)
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight font-sans">
              Guía Interactiva de Fórmulas, Unidades S.I. y Condiciones de Uso
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Busca ecuaciones por tema o variable y verifica las alertas típicas de parcial antes de despejar.
            </p>
          </div>

          {mode === 'modal' && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 transition-colors shrink-0 cursor-pointer"
              title="Cerrar Guía de Fórmulas (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Buscador y Píldoras de Categoría */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar fórmula (ej. proyectil, fricción, rotación, energía...)"
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#0F52BA] shadow-soft-2xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_META.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F52BA] text-white shadow-soft-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grilla de Fórmulas */}
      <div
        className={`p-5 sm:p-6 space-y-4 ${
          mode === 'modal' ? 'overflow-y-auto flex-1' : ''
        }`}
      >
        {filteredFormulas.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
            <BookOpen className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800">
              No se encontraron fórmulas para &quot;{searchTerm}&quot;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('ALL');
              }}
              className="text-xs font-bold text-[#0F52BA] hover:underline cursor-pointer"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFormulas.map((formula) => (
              <div
                key={formula.id}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-blue-300 transition-all shadow-soft-xs flex flex-col justify-between space-y-3"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                      {formula.title}
                    </h4>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-50 text-[#0F52BA] border border-blue-200/60 shrink-0">
                      {CATEGORY_META.find((c) => c.id === formula.category)?.label.split('&')[0].trim()}
                    </span>
                  </div>

                  {/* Ecuación KaTeX */}
                  <div
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 overflow-x-auto text-center text-slate-900"
                    dangerouslySetInnerHTML={{
                      __html: renderLatex(formula.latex, true),
                    }}
                  />

                  {/* Variables y Unidades S.I. */}
                  <div className="flex flex-wrap gap-1.5">
                    {formula.variables.map((v, vIdx) => (
                      <div
                        key={vIdx}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px] text-slate-700 flex items-center gap-1.5"
                      >
                        <span
                          className="font-semibold text-[#0F52BA]"
                          dangerouslySetInnerHTML={{
                            __html: renderLatex(`$${v.symbolLatex}$`, false),
                          }}
                        />
                        <span>: {v.meaning}</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          [{v.unit}]
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Alerta de aplicación */}
                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-[11px] text-amber-950 flex items-start gap-2 leading-relaxed">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>{formula.usageNote}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (mode === 'modal') {
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-label="Guía Interactiva de Fórmulas de Física"
      >
        {sheetContent}
      </div>
    );
  }

  return sheetContent;
};

