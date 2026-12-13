/**
 * @file QuadrantCompassCard.tsx
 * @description Mecánica 3 de Fichas Pro: Brújula de Cuadrantes SVG.
 * El estudiante toca el cuadrante real del vector (Ax, Ay) en un mini plano cartesiano SVG
 * y elige el ajuste angular (+0°, +180°, +360°) sobre el valor crudo de arctan.
 */

import React, { useState } from 'react';
import { CheckCircle2, Compass, XCircle } from 'lucide-react';
import { degToRad, fmt } from '../../engine/mathUtils.ts';
import type { QuadrantCompassPayload } from '../../types.ts';
import { MathText } from '../MathText.tsx';

export interface QuadrantCompassCardProps {
  prompt: string;
  payload: QuadrantCompassPayload;
  explanation: string;
  onAnswered?: (isCorrect: boolean) => void;
}

const QUADRANTS: Array<{ id: 1 | 2 | 3 | 4; label: string; signs: string; svgRect: { x: number; y: number } }> = [
  { id: 2, label: 'Q-II', signs: '(-, +)', svgRect: { x: 10, y: 10 } },
  { id: 1, label: 'Q-I', signs: '(+, +)', svgRect: { x: 110, y: 10 } },
  { id: 3, label: 'Q-III', signs: '(-, -)', svgRect: { x: 10, y: 110 } },
  { id: 4, label: 'Q-IV', signs: '(+, -)', svgRect: { x: 110, y: 110 } },
];

/**
 * Ficha interactiva de corrección trigonométrica por cuadrante cartesiano.
 */
export const QuadrantCompassCard: React.FC<QuadrantCompassCardProps> = ({
  prompt,
  payload,
  explanation,
  onAnswered,
}) => {
  const [pickedQuad, setPickedQuad] = useState<1 | 2 | 3 | 4 | null>(null);
  const [pickedAdj, setPickedAdj] = useState<0 | 180 | 360 | null>(null);
  const [verified, setVerified] = useState<boolean>(false);

  const isCorrect =
    verified &&
    pickedQuad === payload.correctQuadrant &&
    pickedAdj === payload.correctAdjustment;

  const handleConfirm = () => {
    if (pickedQuad === null || pickedAdj === null || verified) return;
    const ok =
      pickedQuad === payload.correctQuadrant &&
      pickedAdj === payload.correctAdjustment;
    setVerified(true);
    onAnswered?.(ok);
  };

  // Coordenadas visuales normalizadas dentro del SVG 220x220 (centro 110,110)
  const rad = degToRad(payload.standardAngleDeg);
  const tipX = 110 + 72 * Math.cos(rad);
  const tipY = 110 - 72 * Math.sin(rad);

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        <MathText text={prompt} />
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Datos vectoriales y valor crudo de calculadora */}
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
            <div className="text-xs font-mono text-slate-700 dark:text-slate-200 space-y-1">
              <div>
                <MathText text={`$${payload.vectorLabel}_x = ${payload.ax}$`} />
                <span className="ml-3">
                  <MathText text={`$${payload.vectorLabel}_y = ${payload.ay}$`} />
                </span>
              </div>
              <div className="pt-1 text-[#0F52BA] dark:text-blue-300 font-bold">
                Calculadora arroja: arctan(Ay / Ax) = {fmt(payload.calculatorAtanDeg, 2)}°
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Paso 1 · Toca el cuadrante en el plano →
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Seleccionado:{' '}
              <strong>
                {pickedQuad ? `Cuadrante ${pickedQuad}` : 'Ninguno todavía'}
              </strong>
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Paso 2 · Ajuste para rango estándar [0°, 360°)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {([0, 180, 360] as const).map((adj) => (
                <button
                  key={adj}
                  type="button"
                  disabled={verified}
                  onClick={() => setPickedAdj(adj)}
                  className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                    verified && adj === payload.correctAdjustment
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : pickedAdj === adj
                      ? 'bg-[#0F52BA] border-[#0F52BA] text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F52BA]'
                  }`}
                >
                  +{adj}°
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={pickedQuad === null || pickedAdj === null || verified}
            onClick={handleConfirm}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black disabled:opacity-40 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Comprobar dirección estándar</span>
          </button>
        </div>

        {/* Mini Plano Cartesiano SVG Interactivo */}
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 220 220"
            className="w-52 h-52 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
            aria-label="Plano cartesiano selector de cuadrante"
          >
            {QUADRANTS.map((q) => {
              const selected = pickedQuad === q.id;
              const isReal = verified && payload.correctQuadrant === q.id;
              return (
                <g
                  key={q.id}
                  onClick={() => !verified && setPickedQuad(q.id)}
                  className={verified ? '' : 'cursor-pointer'}
                >
                  <rect
                    x={q.svgRect.x}
                    y={q.svgRect.y}
                    width={100}
                    height={100}
                    rx={8}
                    fill={
                      isReal
                        ? 'rgba(16, 185, 129, 0.16)'
                        : selected
                        ? 'rgba(15, 82, 186, 0.16)'
                        : 'transparent'
                    }
                    stroke={
                      isReal
                        ? '#10b981'
                        : selected
                        ? '#0F52BA'
                        : 'transparent'
                    }
                    strokeWidth={2}
                  />
                  <text
                    x={q.svgRect.x + 50}
                    y={q.svgRect.y + 44}
                    textAnchor="middle"
                    className="fill-slate-700 dark:fill-slate-300 text-[11px] font-bold select-none"
                  >
                    {q.label}
                  </text>
                  <text
                    x={q.svgRect.x + 50}
                    y={q.svgRect.y + 60}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono select-none"
                  >
                    {q.signs}
                  </text>
                </g>
              );
            })}

            {/* Ejes Cartesianos */}
            <line x1="12" y1="110" x2="208" y2="110" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="110" y1="12" x2="110" y2="208" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="200" y="104" className="fill-slate-500 text-[10px] font-bold">+x</text>
            <text x="116" y="20" className="fill-slate-500 text-[10px] font-bold">+y</text>

            {/* Vector real dibujado al verificar */}
            {verified && (
              <>
                <defs>
                  <marker
                    id="vec-arrow-compass"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L0,6 L6,3 z" fill="#0F52BA" />
                  </marker>
                </defs>
                <line
                  x1="110"
                  y1="110"
                  x2={tipX}
                  y2={tipY}
                  stroke="#0F52BA"
                  strokeWidth="3"
                  markerEnd="url(#vec-arrow-compass)"
                />
                <circle cx="110" cy="110" r="3" fill="#0F52BA" />
                <text
                  x="110"
                  y="214"
                  textAnchor="middle"
                  className="fill-[#0F52BA] dark:fill-blue-400 text-[10px] font-mono font-bold"
                >
                  θ = {fmt(payload.standardAngleDeg, 2)}°
                </text>
              </>
            )}
          </svg>
        </div>
      </div>

      {verified && (
        <div
          className={`p-4 rounded-2xl border text-xs space-y-1 leading-relaxed ${
            isCorrect
              ? 'bg-emerald-50/75 border-emerald-200 text-emerald-950 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50/75 border-rose-200 text-rose-950 dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>
              Ángulo estándar corregido: {fmt(payload.standardAngleDeg, 2)}° (Cuadrante {payload.correctQuadrant}, +{payload.correctAdjustment}°)
            </span>
          </div>
          <p>
            <MathText text={explanation} />
          </p>
        </div>
      )}
    </div>
  );
};
