/**
 * @file GraphVisualCard.tsx
 * @description Mecánica 5 de Fichas Pro: Lectura Visual Geométrica de Gráficas SVG
 * x(t) y v(t) usando pendientes y áreas de rectángulos/triángulos (Cero Cálculo).
 */

import React, { useMemo, useState } from 'react';
import { CheckCircle2, LineChart, XCircle } from 'lucide-react';
import type { GraphVisualPayload } from '../../types.ts';
import { MathText } from '../MathText.tsx';

export interface GraphVisualCardProps {
  prompt: string;
  payload: GraphVisualPayload;
  explanation: string;
  onAnswered?: (isCorrect: boolean) => void;
}

/**
 * Gráfica SVG minimalista con resaltado geométrico de áreas o pendientes al responder.
 */
export const GraphVisualCard: React.FC<GraphVisualCardProps> = ({
  prompt,
  payload,
  explanation,
  onAnswered,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isCorrect = selectedId === payload.correctOptionId;

  const geometry = useMemo(() => {
    const W = 380;
    const H = 200;
    const padL = 42;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const ts = payload.points.map((p) => p.t);
    const vs = payload.points.map((p) => p.v);
    const tMin = Math.min(0, ...ts);
    const tMax = Math.max(1, ...ts);
    const vMin = Math.min(0, ...vs);
    const vMax = Math.max(1, ...vs);
    const vSpan = Math.max(1, vMax - vMin);

    const mapX = (t: number) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
    const mapY = (v: number) => padT + ((vMax - v) / vSpan) * plotH;

    const yZero = mapY(0);
    const linePts = payload.points.map((p) => `${mapX(p.t)},${mapY(p.v)}`).join(' ');

    // Polígono sombreado para v-vs-t dentro de highlightTimeRange o todo el rango
    const range = payload.highlightTimeRange ?? [tMin, tMax];
    const filteredPts = payload.points.filter(
      (p) => p.t >= range[0] - 1e-6 && p.t <= range[1] + 1e-6
    );
    const areaPoly =
      payload.graphKind === 'v-vs-t' && filteredPts.length >= 2
        ? [
            `${mapX(filteredPts[0].t)},${yZero}`,
            ...filteredPts.map((p) => `${mapX(p.t)},${mapY(p.v)}`),
            `${mapX(filteredPts[filteredPts.length - 1].t)},${yZero}`,
          ].join(' ')
        : null;

    // Tramo resaltado en x-vs-t
    const xHighlightLine =
      payload.graphKind === 'x-vs-t' && filteredPts.length >= 2
        ? filteredPts.map((p) => `${mapX(p.t)},${mapY(p.v)}`).join(' ')
        : null;

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      yZero,
      linePts,
      areaPoly,
      xHighlightLine,
      mappedPoints: payload.points.map((p) => ({
        t: p.t,
        v: p.v,
        cx: mapX(p.t),
        cy: mapY(p.v),
      })),
    };
  }, [payload]);

  const handleSelect = (id: string) => {
    if (selectedId !== null) return;
    setSelectedId(id);
    onAnswered?.(id === payload.correctOptionId);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          <MathText text={prompt} />
        </p>
        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200/70 dark:bg-blue-950/40 dark:text-blue-300 text-[10px] font-mono font-bold inline-flex items-center gap-1">
          <LineChart className="w-3 h-3" />
          <span>{payload.graphKind === 'v-vs-t' ? 'Gráfica v(t)' : 'Gráfica x(t)'}</span>
        </span>
      </div>

      {/* Lienzo SVG limpio (sin cuadrícula saturada) */}
      <div className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex justify-center">
        <svg
          viewBox={`0 0 ${geometry.W} ${geometry.H}`}
          className="w-full max-w-md h-auto"
          aria-label="Gráfica cinemática poligonal"
        >
          {/* Sombreado geométrico al revelar */}
          {selectedId !== null && geometry.areaPoly && (
            <polygon
              points={geometry.areaPoly}
              fill="rgba(15, 82, 186, 0.18)"
              stroke="#0F52BA"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Ejes */}
          <line
            x1={geometry.padL}
            y1={geometry.padT}
            x2={geometry.padL}
            y2={geometry.H - geometry.padB}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={geometry.padL}
            y1={geometry.yZero}
            x2={geometry.W - geometry.padR}
            y2={geometry.yZero}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Etiquetas de ejes */}
          <text x={geometry.padL - 8} y={geometry.padT + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono font-bold">
            {payload.yLabel}
          </text>
          <text x={geometry.W - geometry.padR} y={geometry.yZero + 14} textAnchor="end" className="fill-slate-500 text-[10px] font-mono font-bold">
            {payload.xLabel}
          </text>

          {/* Polilínea principal */}
          <polyline
            fill="none"
            stroke="#0f172a"
            className="dark:stroke-slate-200"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={geometry.linePts}
          />

          {/* Segmento resaltado en x(t) al revelar */}
          {selectedId !== null && geometry.xHighlightLine && (
            <polyline
              fill="none"
              stroke="#0F52BA"
              strokeWidth="4"
              strokeLinejoin="round"
              points={geometry.xHighlightLine}
            />
          )}

          {/* Puntos y coordenadas clave */}
          {geometry.mappedPoints.map((pt, idx) => (
            <g key={idx}>
              <circle cx={pt.cx} cy={pt.cy} r="3.8" fill="#0F52BA" stroke="#ffffff" strokeWidth="1.5" />
              <text
                x={pt.cx}
                y={pt.cy - 8}
                textAnchor="middle"
                className="fill-slate-700 dark:fill-slate-300 text-[9px] font-mono font-bold"
              >
                ({pt.t}, {pt.v})
              </text>
            </g>
          ))}
        </svg>
      </div>

      <p className="text-sm font-bold text-slate-900 dark:text-white">
        <MathText text={payload.question} />
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {payload.options.map((opt) => {
          const picked = selectedId === opt.id;
          const right = opt.id === payload.correctOptionId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={selectedId !== null}
              onClick={() => handleSelect(opt.id)}
              className={`py-2.5 px-3.5 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                selectedId !== null && right
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : picked && !right
                  ? 'bg-rose-50 border-rose-400 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#0F52BA]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {selectedId !== null && (
        <div
          className={`p-4 rounded-2xl border text-xs space-y-1.5 leading-relaxed ${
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
            <span>Lectura geométrica resaltada</span>
          </div>
          <p>
            <MathText text={payload.highlightNote} />
          </p>
          <p>
            <MathText text={explanation} />
          </p>
        </div>
      )}
    </div>
  );
};
