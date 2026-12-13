/**
 * ==============================================================================
 * GRAFICADOR INTERACTIVO DE FUNCIONES f(x), SONDA x₀ Y RECTA TANGENTE
 * ==============================================================================
 * Laboratorio visual de Matemática I (Cátedra Pedro Alson):
 * - Control paramétrico en vivo de y = a·F(s(x - h)) + k en 7 familias elementales.
 * - Sonda interactiva sobre x₀ (con slider o clic directo en el plano cartesiano)
 *   que evalúa f(x₀), estima la derivada f'(x₀) y dibuja la recta tangente.
 * - Lectura automática de Dominio maximal, Rango y puntos clave en LaTeX.
 * ==============================================================================
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Eye, EyeOff, Pause, Play, RotateCcw, TrendingUp } from 'lucide-react';
import type { CartesianSceneSpec } from '../../../types/masteryEngine.types';
import {
  buildCartesianSceneForSpec,
  evaluateParametricFunction,
  formatFunctionLatex,
  sampleArbitraryFunction,
  type MathFunctionFamily,
  type ParametricFunctionSpec,
} from '../../../services/masteryEngine/functionsAndGraphsGenerator';
import { renderLatex } from '../../../utils/latexRenderer';
import { CartesianGraphCanvas } from './CartesianGraphCanvas';

const FAMILIES: ReadonlyArray<{ id: MathFunctionFamily; label: string }> = [
  { id: 'QUADRATIC', label: 'Cuadrática' },
  { id: 'ABSOLUTE', label: 'Valor Absoluto' },
  { id: 'RADICAL', label: 'Radical √' },
  { id: 'RATIONAL', label: 'Hipérbola 1/x' },
  { id: 'EXPONENTIAL', label: 'Exponencial' },
  { id: 'LOGARITHMIC', label: 'Logarítmica' },
  { id: 'LINEAR', label: 'Afín / Recta' },
];

function round2(n: number): number {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

function getDomainAndRangeSummary(spec: ParametricFunctionSpec): {
  domainLatex: string;
  rangeLatex: string;
  keyPointLabel: string;
} {
  const { family, a, h, k, s = 1 } = spec;
  switch (family) {
    case 'LINEAR':
      return {
        domainLatex: '\\mathbb{R}',
        rangeLatex: '\\mathbb{R}',
        keyPointLabel: `Corte Y: (0, ${k})`,
      };
    case 'QUADRATIC':
      return {
        domainLatex: '\\mathbb{R}',
        rangeLatex: a > 0 ? `[${k}, +\\infty)` : `(-\\infty, ${k}]`,
        keyPointLabel: `Vértice: (${h}, ${k})`,
      };
    case 'ABSOLUTE':
      return {
        domainLatex: '\\mathbb{R}',
        rangeLatex: a > 0 ? `[${k}, +\\infty)` : `(-\\infty, ${k}]`,
        keyPointLabel: `Pico angular: (${h}, ${k})`,
      };
    case 'RADICAL':
      return {
        domainLatex: s === 1 ? `[${h}, +\\infty)` : `(-\\infty, ${h}]`,
        rangeLatex: a > 0 ? `[${k}, +\\infty)` : `(-\\infty, ${k}]`,
        keyPointLabel: `Arranque: (${h}, ${k})`,
      };
    case 'RATIONAL':
      return {
        domainLatex: `\\mathbb{R} \\setminus \\{${h}\\}`,
        rangeLatex: `\\mathbb{R} \\setminus \\{${k}\\}`,
        keyPointLabel: `Asíntotas: x=${h}, y=${k}`,
      };
    case 'EXPONENTIAL':
      return {
        domainLatex: '\\mathbb{R}',
        rangeLatex: a > 0 ? `(${k}, +\\infty)` : `(-\\infty, ${k})`,
        keyPointLabel: `Asíntota H: y=${k}`,
      };
    case 'LOGARITHMIC':
      return {
        domainLatex: `(${h}, +\\infty)`,
        rangeLatex: '\\mathbb{R}',
        keyPointLabel: `Asíntota V: x=${h}`,
      };
  }
}

/**
 * Graficador interactivo avanzado con sonda de derivada y recta tangente en vivo.
 */
export const InteractiveFunctionGrapher: React.FC = () => {
  const [spec, setSpec] = useState<ParametricFunctionSpec>({
    family: 'QUADRATIC',
    a: 1,
    h: 1,
    k: -2,
    s: 1,
  });
  const [probeX, setProbeX] = useState<number>(2);
  const [showBaseRef, setShowBaseRef] = useState<boolean>(true);
  const [showTangent, setShowTangent] = useState<boolean>(true);
  const [isAnimatingProbe, setIsAnimatingProbe] = useState<boolean>(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAnimatingProbe) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let lastTime = performance.now();
    let direction = 1;
    let currentX = probeX;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      currentX += direction * 2.4 * dt;
      if (currentX >= 5.5) {
        currentX = 5.5;
        direction = -1;
      } else if (currentX <= -5.5) {
        currentX = -5.5;
        direction = 1;
      }
      setProbeX(round2(currentX));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAnimatingProbe]);

  const probeInfo = useMemo(() => {
    const y0 = evaluateParametricFunction(spec, probeX);
    if (y0 === null) {
      return { y0: null, slope: null };
    }
    const eps = 0.001;
    const yPlus = evaluateParametricFunction(spec, probeX + eps);
    const yMinus = evaluateParametricFunction(spec, probeX - eps);
    let slope: number | null = null;
    if (yPlus !== null && yMinus !== null) {
      slope = round2((yPlus - yMinus) / (2 * eps));
    }
    return { y0: round2(y0), slope };
  }, [spec, probeX]);

  const enrichedScene: CartesianSceneSpec = useMemo(() => {
    const base = buildCartesianSceneForSpec(spec, { includeBaseReference: showBaseRef });
    const curves = [...base.curves];
    const markers = [...base.markers];

    if (probeInfo.y0 !== null) {
      if (showTangent && probeInfo.slope !== null && Math.abs(probeInfo.slope) < 25) {
        const yAtX0 = probeInfo.y0;
        const m = probeInfo.slope;
        curves.push({
          id: 'tangent-probe-line',
          color: '#f59e0b',
          dashed: true,
          segments: sampleArbitraryFunction(
            (x) => yAtX0 + m * (x - probeX),
            base.xRange,
            base.yRange,
            0.25
          ),
        });
      }

      markers.push({
        id: 'probe-point',
        x: probeX,
        y: probeInfo.y0,
        filled: true,
        color: '#f59e0b',
        label: `(${probeX}, ${probeInfo.y0})`,
      });
    }

    return {
      ...base,
      curves,
      markers,
    };
  }, [spec, showBaseRef, showTangent, probeX, probeInfo]);

  const summary = useMemo(() => getDomainAndRangeSummary(spec), [spec]);

  return (
    <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            <Compass className="w-3.5 h-3.5" />
            Graficador Interactivo f(x) · Sonda y Tangente
          </span>
          <h4 className="text-lg font-bold text-slate-900 mt-0.5">
            Explora transformaciones, dominio, rango y pendiente instantánea
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsAnimatingProbe((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              isAnimatingProbe
                ? 'bg-[#0F52BA] text-white border-[#0F52BA] shadow-soft-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isAnimatingProbe ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAnimatingProbe ? 'Pausar barrido' : 'Animar sonda x₀'}</span>
          </button>

          <button
            onClick={() => setShowBaseRef((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              showBaseRef
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {showBaseRef ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Curva base f₀</span>
          </button>

          <button
            onClick={() => setShowTangent((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              showTangent
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Recta tangente</span>
          </button>

          <button
            onClick={() => {
              setIsAnimatingProbe(false);
              setSpec({ family: 'QUADRATIC', a: 1, h: 1, k: -2, s: 1 });
              setProbeX(2);
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restablecer</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lienzo Cartesiano Interactivo */}
        <div className="lg:col-span-7 space-y-3">
          <CartesianGraphCanvas
            scene={enrichedScene}
            onSelectCoordinate={(pt) => setProbeX(pt.x)}
          />
          <p className="text-[11px] text-slate-500 text-center">
            Haz clic en cualquier posición del plano para mover la sonda <strong>x₀</strong> y medir f(x₀) y su recta tangente.
          </p>
        </div>

        {/* Panel de Control Matemático */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-lg font-bold text-slate-900 overflow-x-auto"
            dangerouslySetInnerHTML={{
              __html: renderLatex(formatFunctionLatex(spec), true),
            }}
          />

          {/* Propiedades en tiempo real */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70">
              <p className="text-[10px] font-bold uppercase text-blue-700">Dominio Maximal</p>
              <div
                className="text-xs font-bold text-slate-900 mt-1"
                dangerouslySetInnerHTML={{ __html: renderLatex(summary.domainLatex, false) }}
              />
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
              <p className="text-[10px] font-bold uppercase text-emerald-700">Rango</p>
              <div
                className="text-xs font-bold text-slate-900 mt-1"
                dangerouslySetInnerHTML={{ __html: renderLatex(summary.rangeLatex, false) }}
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-amber-900">Sonda x₀ = {probeX}</span>
              <p className="text-[11px] text-amber-800 mt-0.5">{summary.keyPointLabel}</p>
            </div>
            <div className="text-right font-mono font-bold text-amber-900">
              {probeInfo.y0 !== null ? (
                <>
                  <p>f({probeX}) = {probeInfo.y0}</p>
                  <p className="text-[11px]">
                    f&apos;({probeX}) ≈ {probeInfo.slope ?? 'No derivable'}
                  </p>
                </>
              ) : (
                <p className="text-rose-700">Fuera de dominio</p>
              )}
            </div>
          </div>

          {/* Familias */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-700">Familia Funcional</p>
            <div className="flex flex-wrap gap-1.5">
              {FAMILIES.map((fam) => (
                <button
                  key={fam.id}
                  onClick={() => setSpec((prev) => ({ ...prev, family: fam.id }))}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    spec.family === fam.id
                      ? 'bg-[#0F52BA] text-white shadow-soft-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {fam.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders a, h, k, x0 */}
          <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Sonda de evaluación (x₀)</span>
                <span className="font-mono text-amber-600">{probeX}</span>
              </div>
              <input
                type="range"
                min={-6}
                max={6}
                step={0.5}
                value={probeX}
                onChange={(e) => setProbeX(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Factor / Reflexión (a)</span>
                <span className="font-mono text-[#0F52BA]">{spec.a}</span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={1}
                value={spec.a}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSpec((prev) => ({ ...prev, a: val === 0 ? 1 : val }));
                }}
                className="w-full accent-[#0F52BA]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Desplazamiento Horizontal (h)</span>
                <span className="font-mono text-[#0F52BA]">{spec.h}</span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={1}
                value={spec.h}
                onChange={(e) => setSpec((prev) => ({ ...prev, h: Number(e.target.value) }))}
                className="w-full accent-[#0F52BA]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Desplazamiento Vertical (k)</span>
                <span className="font-mono text-[#0F52BA]">{spec.k}</span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={1}
                value={spec.k}
                onChange={(e) => setSpec((prev) => ({ ...prev, k: Number(e.target.value) }))}
                className="w-full accent-[#0F52BA]"
              />
            </div>

            {spec.family === 'RADICAL' && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-slate-700">Sentido del Radical</span>
                <button
                  onClick={() =>
                    setSpec((prev) => ({ ...prev, s: prev.s === -1 ? 1 : -1 }))
                  }
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800"
                >
                  {spec.s === -1 ? 'x ≤ h (Izquierda)' : 'x ≥ h (Derecha)'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

