/**
 * @file VectorQuadrantLab.tsx
 * @description Laboratorio interactivo de componentes cartesianas (Ax, Ay) y regla
 * de cuadrantes para arctan. Diseño minimalista SVG sin cuadrículas saturadas.
 */

import React, { useMemo, useState } from 'react';
import { Compass, RotateCcw } from 'lucide-react';
import {
  atan2Deg360,
  calculatorAtanDeg,
  degToRad,
  fmt,
  getCartesianQuadrant,
} from '../engine/mathUtils.ts';

interface QuadrantPreset {
  id: string;
  label: string;
  ax: number;
  ay: number;
}

const PRESETS: QuadrantPreset[] = [
  { id: 'q1', label: 'Q-I (+, +)', ax: 8, ay: 6 },
  { id: 'q2', label: 'Q-II (-, +)', ax: -4, ay: 3 },
  { id: 'q3', label: 'Q-III (-, -)', ax: -9, ay: -12 },
  { id: 'q4', label: 'Q-IV (+, -)', ax: 10, ay: -10 },
];

/**
 * Laboratorio exploratorio interactivo para dominar componentes y ángulo polar real.
 */
export const VectorQuadrantLab: React.FC = () => {
  const [ax, setAx] = useState<number>(-4);
  const [ay, setAy] = useState<number>(3);

  const metrics = useMemo(() => {
    const mag = Math.hypot(ax, ay);
    const quad = getCartesianQuadrant(ax, ay);
    const calcAtan = calculatorAtanDeg(ay, ax);
    const stdAngle = mag < 1e-9 ? 0 : atan2Deg360(ay, ax);
    const rule =
      ax === 0 && ay === 0
        ? 'Vector nulo'
        : quad === 1
        ? '+0° (Q-I: el ángulo crudo ya es estándar)'
        : quad === 4
        ? '+360° (Q-IV: convertir ángulo negativo a [270°, 360°))'
        : `+180° (Q-${quad === 2 ? 'II' : 'III'}: Ax < 0 exige sumar 180°)`;

    // Escala SVG 220x220 con centro (110, 110) y rango [-20, 20] -> 4 px/u
    const cx = 110;
    const cy = 110;
    const scale = 4.2;
    const tipX = cx + ax * scale;
    const tipY = cy - ay * scale;

    // Arco angular desde +x hasta stdAngle
    const arcR = 24;
    const endRad = degToRad(stdAngle);
    const arcEndX = cx + arcR * Math.cos(endRad);
    const arcEndY = cy - arcR * Math.sin(endRad);
    const largeArc = stdAngle > 180 ? 1 : 0;

    return {
      mag,
      quad,
      calcAtan,
      stdAngle,
      rule,
      cx,
      cy,
      tipX,
      tipY,
      arcR,
      arcEndX,
      arcEndY,
      largeArc,
    };
  }, [ax, ay]);

  return (
    <section
      aria-label="Laboratorio interactivo de componentes y cuadrantes"
      className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/85 dark:border-slate-800 shadow-soft-sm space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#0F52BA] dark:text-blue-400" />
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Laboratorio de Componentes y Cuadrantes
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setAx(p.ax);
                setAy(p.ay);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                ax === p.ax && ay === p.ay
                  ? 'bg-[#0F52BA] text-white'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setAx(-4);
              setAy(3);
            }}
            title="Restablecer (-4, +3)"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Controles y lectura trigonométrica en vivo */}
        <div className="md:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/75 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                <span>Componente Ax</span>
                <span className="font-mono tabular-nums text-[#0F52BA] dark:text-blue-400">
                  {ax >= 0 ? `+${ax}` : ax}
                </span>
              </div>
              <input
                type="range"
                min={-20}
                max={20}
                step={1}
                value={ax}
                onChange={(e) => setAx(Number(e.target.value))}
                aria-label="Deslizador componente Ax"
                className="w-full accent-[#0F52BA] cursor-pointer"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/75 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                <span>Componente Ay</span>
                <span className="font-mono tabular-nums text-[#0F52BA] dark:text-blue-400">
                  {ay >= 0 ? `+${ay}` : ay}
                </span>
              </div>
              <input
                type="range"
                min={-20}
                max={20}
                step={1}
                value={ay}
                onChange={(e) => setAy(Number(e.target.value))}
                aria-label="Deslizador componente Ay"
                className="w-full accent-[#0F52BA] cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/75 dark:border-slate-700">
              <div className="text-[10px] font-bold uppercase text-slate-400">Módulo |A|</div>
              <div className="font-mono font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {fmt(metrics.mag, 2)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/60">
              <div className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
                Calculadora arctan
              </div>
              <div className="font-mono font-extrabold text-amber-900 dark:text-amber-200 tabular-nums mt-0.5">
                {fmt(metrics.calcAtan, 1)}°
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60">
              <div className="text-[10px] font-bold uppercase text-[#0F52BA] dark:text-blue-300">
                Estándar [0°, 360°)
              </div>
              <div className="font-mono font-extrabold text-[#0F52BA] dark:text-blue-300 tabular-nums mt-0.5">
                {fmt(metrics.stdAngle, 1)}°
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/75 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200">
            <strong>Regla aplicada:</strong> {metrics.rule}
          </div>
        </div>

        {/* Lienzo SVG limpio */}
        <div className="md:col-span-5 flex justify-center">
          <svg
            viewBox="0 0 220 220"
            className="w-52 h-52 rounded-2xl bg-slate-50/90 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
            aria-label="Plano vectorial interactivo"
          >
            <line x1="12" y1={metrics.cy} x2="208" y2={metrics.cy} stroke="#94a3b8" strokeWidth="1.25" />
            <line x1={metrics.cx} y1="12" x2={metrics.cx} y2="208" stroke="#94a3b8" strokeWidth="1.25" />
            <text x="198" y={metrics.cy - 6} className="fill-slate-400 text-[10px] font-bold">+x</text>
            <text x={metrics.cx + 6} y="20" className="fill-slate-400 text-[10px] font-bold">+y</text>

            {/* Proyecciones ortogonales punteadas */}
            <line
              x1={metrics.tipX}
              y1={metrics.tipY}
              x2={metrics.tipX}
              y2={metrics.cy}
              stroke="#64748b"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <line
              x1={metrics.tipX}
              y1={metrics.tipY}
              x2={metrics.cx}
              y2={metrics.tipY}
              stroke="#64748b"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Arco angular estándar */}
            {metrics.mag >= 1 && metrics.stdAngle > 0 && metrics.stdAngle < 359 && (
              <path
                d={`M ${metrics.cx + metrics.arcR} ${metrics.cy} A ${metrics.arcR} ${metrics.arcR} 0 ${metrics.largeArc} 0 ${metrics.arcEndX} ${metrics.arcEndY}`}
                fill="none"
                stroke="#0F52BA"
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
            )}

            {/* Vector principal */}
            <defs>
              <marker
                id="lab-vec-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L6,3 z" fill="#0F52BA" />
              </marker>
            </defs>
            {metrics.mag > 0 && (
              <line
                x1={metrics.cx}
                y1={metrics.cy}
                x2={metrics.tipX}
                y2={metrics.tipY}
                stroke="#0F52BA"
                strokeWidth="3"
                markerEnd="url(#lab-vec-arrow)"
              />
            )}
            <circle cx={metrics.cx} cy={metrics.cy} r="3" fill="#0F52BA" />
          </svg>
        </div>
      </div>
    </section>
  );
};
