/**
 * ==============================================================================
 * LIENZO INTERACTIVO DE PLANO CARTESIANO SVG
 * ==============================================================================
 * Renderiza escenas cartesianas de alta precisión generadas por el motor:
 * - Cuadrícula matemática adaptable con numeración clara de ejes.
 * - Curvas continuas o segmentadas automáticamente ante discontinuidades.
 * - Asíntotas verticales y horizontales punteadas con etiquetas.
 * - Marcadores rellenos/abiertos y selección interactiva de coordenadas.
 * ==============================================================================
 */

import React, { useRef, useState } from 'react';
import type { CartesianSceneSpec } from '../../../types/masteryEngine.types';

interface CartesianGraphCanvasProps {
  scene: CartesianSceneSpec;
  onSelectCoordinate?: (point: { x: number; y: number }) => void;
  selectedCoordinate?: { x: number; y: number } | null;
  disabled?: boolean;
  className?: string;
}

const SVG_WIDTH = 440;
const SVG_HEIGHT = 360;
const PADDING = 24;

/**
 * Lienzo SVG minimalista y responsivo para gráficas de funciones y puntos en ℝ².
 */
export const CartesianGraphCanvas: React.FC<CartesianGraphCanvasProps> = ({
  scene,
  onSelectCoordinate,
  selectedCoordinate = null,
  disabled = false,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);

  const [xMin, xMax] = scene.xRange;
  const [yMin, yMax] = scene.yRange;
  const plotWidth = SVG_WIDTH - PADDING * 2;
  const plotHeight = SVG_HEIGHT - PADDING * 2;

  const toSvgX = (x: number) => PADDING + ((x - xMin) / (xMax - xMin)) * plotWidth;
  const toSvgY = (y: number) => PADDING + ((yMax - y) / (yMax - yMin)) * plotHeight;

  const clientToMathCoord = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const svgX = ((clientX - rect.left) / rect.width) * SVG_WIDTH;
    const svgY = ((clientY - rect.top) / rect.height) * SVG_HEIGHT;

    const rawX = xMin + ((svgX - PADDING) / plotWidth) * (xMax - xMin);
    const rawY = yMax - ((svgY - PADDING) / plotHeight) * (yMax - yMin);

    // Ajuste a pasos de 0.5 unidades para facilitar marcado limpio con dedo o mouse
    const snappedX = Math.round(rawX * 2) / 2;
    const snappedY = Math.round(rawY * 2) / 2;

    if (snappedX < xMin || snappedX > xMax || snappedY < yMin || snappedY > yMax) {
      return null;
    }
    return { x: snappedX, y: snappedY };
  };

  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += scene.gridStep || 1) {
    xTicks.push(x);
  }

  const yTicks: number[] = [];
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += scene.gridStep || 1) {
    yTicks.push(y);
  }

  const originSvgX = toSvgX(0);
  const originSvgY = toSvgY(0);
  const isInteractive = Boolean(onSelectCoordinate) && !disabled;

  return (
    <div
      className={`rounded-2xl bg-slate-50 border border-slate-200/90 p-3 flex flex-col items-center gap-2 ${className}`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className={`w-full max-w-[440px] h-auto select-none ${
          isInteractive ? 'cursor-crosshair' : ''
        }`}
        onMouseMove={(e) => {
          if (disabled) return;
          setHoverCoord(clientToMathCoord(e.clientX, e.clientY));
        }}
        onMouseLeave={() => setHoverCoord(null)}
        onClick={(e) => {
          if (!isInteractive || !onSelectCoordinate) return;
          const pt = clientToMathCoord(e.clientX, e.clientY);
          if (pt) onSelectCoordinate(pt);
        }}
      >
        <defs>
          <clipPath id="cartesian-plot-clip">
            <rect x={PADDING} y={PADDING} width={plotWidth} height={plotHeight} rx="6" />
          </clipPath>
        </defs>

        {/* Fondo blanco limpio del área cartesiana */}
        <rect
          x={PADDING}
          y={PADDING}
          width={plotWidth}
          height={plotHeight}
          rx="6"
          fill="#ffffff"
          stroke="#e2e8f0"
          strokeWidth="1"
        />

        {/* Cuadrícula y marcas numéricas */}
        {xTicks.map((val) => {
          const sx = toSvgX(val);
          return (
            <g key={`gx-${val}`}>
              <line
                x1={sx}
                y1={PADDING}
                x2={sx}
                y2={SVG_HEIGHT - PADDING}
                stroke={val === 0 ? '#64748b' : '#f1f5f9'}
                strokeWidth={val === 0 ? '1.4' : '1'}
              />
              {val !== 0 && val % 1 === 0 && (
                <text
                  x={sx}
                  y={Math.min(SVG_HEIGHT - PADDING + 12, originSvgY + 13)}
                  fontSize="9"
                  fill="#94a3b8"
                  textAnchor="middle"
                >
                  {val}
                </text>
              )}
            </g>
          );
        })}

        {yTicks.map((val) => {
          const sy = toSvgY(val);
          return (
            <g key={`gy-${val}`}>
              <line
                x1={PADDING}
                y1={sy}
                x2={SVG_WIDTH - PADDING}
                y2={sy}
                stroke={val === 0 ? '#64748b' : '#f1f5f9'}
                strokeWidth={val === 0 ? '1.4' : '1'}
              />
              {val !== 0 && val % 1 === 0 && (
                <text
                  x={Math.max(PADDING - 6, originSvgX - 8)}
                  y={sy + 3}
                  fontSize="9"
                  fill="#94a3b8"
                  textAnchor="end"
                >
                  {val}
                </text>
              )}
            </g>
          );
        })}

        {/* Flechas y etiquetas de ejes X / Y */}
        <polygon
          points={`${SVG_WIDTH - PADDING},${originSvgY} ${SVG_WIDTH - PADDING - 6},${originSvgY - 3} ${SVG_WIDTH - PADDING - 6},${originSvgY + 3}`}
          fill="#475569"
        />
        <polygon
          points={`${originSvgX},${PADDING} ${originSvgX - 3},${PADDING + 6} ${originSvgX + 3},${PADDING + 6}`}
          fill="#475569"
        />
        <text x={SVG_WIDTH - PADDING - 8} y={originSvgY - 8} fontSize="10" fontWeight="bold" fill="#475569">
          X
        </text>
        <text x={originSvgX + 8} y={PADDING + 12} fontSize="10" fontWeight="bold" fill="#475569">
          Y
        </text>

        {/* Contenido recortado al área del plano */}
        <g clipPath="url(#cartesian-plot-clip)">
          {/* Asíntotas */}
          {scene.asymptotes.map((asym, idx) => {
            const color = asym.color || '#ef4444';
            if (asym.axis === 'x') {
              const sx = toSvgX(asym.value);
              return (
                <g key={`asym-x-${idx}`}>
                  <line
                    x1={sx}
                    y1={PADDING}
                    x2={sx}
                    y2={SVG_HEIGHT - PADDING}
                    stroke={color}
                    strokeWidth="1.5"
                    strokeDasharray="5,4"
                  />
                  <text x={sx + 4} y={PADDING + 14} fontSize="9" fontWeight="bold" fill={color}>
                    {asym.label}
                  </text>
                </g>
              );
            }
            if (asym.axis === 'y') {
              const sy = toSvgY(asym.value);
              return (
                <g key={`asym-y-${idx}`}>
                  <line
                    x1={PADDING}
                    y1={sy}
                    x2={SVG_WIDTH - PADDING}
                    y2={sy}
                    stroke={color}
                    strokeWidth="1.5"
                    strokeDasharray="5,4"
                  />
                  <text
                    x={SVG_WIDTH - PADDING - 42}
                    y={sy - 5}
                    fontSize="9"
                    fontWeight="bold"
                    fill={color}
                  >
                    {asym.label}
                  </text>
                </g>
              );
            }
            return null;
          })}

          {/* Ejes Rotados (x', y') si la escena define ángulo de rotación */}
          {typeof scene.rotatedAxesAngleDeg === 'number' && (() => {
            const rad = (scene.rotatedAxesAngleDeg * Math.PI) / 180;
            const span = Math.max(Math.abs(xMax - xMin), Math.abs(yMax - yMin));
            const dxX = Math.cos(rad) * span;
            const dyX = Math.sin(rad) * span;
            const dxY = -Math.sin(rad) * span;
            const dyY = Math.cos(rad) * span;
            const lblDist = Math.min(xMax, yMax) * 0.82;
            return (
              <g>
                <line
                  x1={toSvgX(-dxX)}
                  y1={toSvgY(-dyX)}
                  x2={toSvgX(dxX)}
                  y2={toSvgY(dyX)}
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="6,4"
                />
                <line
                  x1={toSvgX(-dxY)}
                  y1={toSvgY(-dyY)}
                  x2={toSvgX(dxY)}
                  y2={toSvgY(dyY)}
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="6,4"
                />
                <text
                  x={toSvgX(Math.cos(rad) * lblDist)}
                  y={toSvgY(Math.sin(rad) * lblDist) - 6}
                  fontSize="10"
                  fontWeight="bold"
                  fill="#d97706"
                >
                  x&apos; ({scene.rotatedAxesAngleDeg}°)
                </text>
                <text
                  x={toSvgX(-Math.sin(rad) * lblDist) + 6}
                  y={toSvgY(Math.cos(rad) * lblDist)}
                  fontSize="10"
                  fontWeight="bold"
                  fill="#d97706"
                >
                  y&apos;
                </text>
              </g>
            );
          })()}

          {/* Curvas matemáticas */}
          {scene.curves.map((curve) =>
            curve.segments.map((seg, sIdx) => {
              const pathD = seg.points
                .map((pt, pIdx) => {
                  const sx = toSvgX(pt.x).toFixed(1);
                  const sy = toSvgY(pt.y).toFixed(1);
                  return `${pIdx === 0 ? 'M' : 'L'} ${sx} ${sy}`;
                })
                .join(' ');

              return (
                <path
                  key={`${curve.id}-seg-${sIdx}`}
                  d={pathD}
                  fill="none"
                  stroke={curve.color}
                  strokeWidth={curve.dashed ? '1.8' : '2.6'}
                  strokeDasharray={curve.dashed ? '5,4' : undefined}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })
          )}

          {/* Vectores orientados para Física I */}
          {scene.vectors?.map((vec) => {
            const sx1 = toSvgX(vec.x1);
            const sy1 = toSvgY(vec.y1);
            const sx2 = toSvgX(vec.x2);
            const sy2 = toSvgY(vec.y2);
            const angle = Math.atan2(sy2 - sy1, sx2 - sx1);
            const headLen = 9;
            const p1x = sx2 - headLen * Math.cos(angle - Math.PI / 7);
            const p1y = sy2 - headLen * Math.sin(angle - Math.PI / 7);
            const p2x = sx2 - headLen * Math.cos(angle + Math.PI / 7);
            const p2y = sy2 - headLen * Math.sin(angle + Math.PI / 7);
            const midX = (sx1 + sx2) / 2;
            const midY = (sy1 + sy2) / 2;

            return (
              <g key={vec.id}>
                <line
                  x1={sx1}
                  y1={sy1}
                  x2={sx2}
                  y2={sy2}
                  stroke={vec.color}
                  strokeWidth="2.5"
                  strokeDasharray={vec.dashed ? '5,4' : undefined}
                  strokeLinecap="round"
                />
                <polygon
                  points={`${sx2},${sy2} ${p1x},${p1y} ${p2x},${p2y}`}
                  fill={vec.color}
                />
                {vec.label && (
                  <text
                    x={midX + 6}
                    y={midY - 6}
                    fontSize="11"
                    fontWeight="bold"
                    fill={vec.color}
                  >
                    {vec.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Marcadores notables */}
          {scene.markers.map((m) => {
            const sx = toSvgX(m.x);
            const sy = toSvgY(m.y);
            const color = m.color || '#0F52BA';
            return (
              <g key={m.id}>
                <circle
                  cx={sx}
                  cy={sy}
                  r="4.5"
                  fill={m.filled ? color : '#ffffff'}
                  stroke={color}
                  strokeWidth="2"
                />
                {m.label && (
                  <text
                    x={sx + 7}
                    y={sy - 7}
                    fontSize="9.5"
                    fontWeight="bold"
                    fill={color}
                  >
                    {m.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Coordenada seleccionada por el usuario en modo interactivo */}
          {selectedCoordinate && (
            <g>
              <circle
                cx={toSvgX(selectedCoordinate.x)}
                cy={toSvgY(selectedCoordinate.y)}
                r="6"
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={toSvgX(selectedCoordinate.x) + 8}
                y={toSvgY(selectedCoordinate.y) - 8}
                fontSize="10"
                fontWeight="bold"
                fill="#047857"
              >
                ({selectedCoordinate.x}, {selectedCoordinate.y})
              </text>
            </g>
          )}

          {/* Previsualización sutil del cursor para lectura e interacción */}
          {hoverCoord && !disabled && (
            <circle
              cx={toSvgX(hoverCoord.x)}
              cy={toSvgY(hoverCoord.y)}
              r={isInteractive ? '4.5' : '3.5'}
              fill="#0F52BA"
              fillOpacity={isInteractive ? '0.4' : '0.28'}
            />
          )}
        </g>
      </svg>

      {/* Pie informativo de coordenadas */}
      <div className="w-full flex items-center justify-between px-1 text-[11px] font-mono text-slate-500">
        <span>
          {isInteractive
            ? 'Toca o haz clic en el plano para marcar el punto'
            : `Dominio visual: [${xMin}, ${xMax}] × [${yMin}, ${yMax}]`}
        </span>
        <span className="font-bold text-[#0F52BA]">
          {hoverCoord
            ? `(${hoverCoord.x}, ${hoverCoord.y})`
            : selectedCoordinate
              ? `Marcado: (${selectedCoordinate.x}, ${selectedCoordinate.y})`
              : '(0, 0)'}
        </span>
      </div>
    </div>
  );
};

