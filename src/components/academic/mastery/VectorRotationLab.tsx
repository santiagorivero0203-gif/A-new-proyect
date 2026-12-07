/**
 * ==============================================================================
 * LABORATORIO VECTORIAL Y DE ROTACIÓN DE EJES (GUÍA 1 FÍSICA GENERAL I)
 * ==============================================================================
 * Implementación interactiva de los Problemas 1 y 2 de Guía 1 - Vectores
 * (Prof. Gabriele Alfaro-Monger & Niellssen Ramirez · UCV Ciencias):
 * - Problema 1: Resta gráfica punta-cola (A + B vs A - B vs B - A).
 * - Problema 2: Invarianza de |A + B| bajo rotación de ejes (preset 32°),
 *   componentes en bases (î, ĵ) y (î', ĵ') y versores unitarios.
 * ==============================================================================
 */

import React, { useMemo, useState } from 'react';
import { Compass, RotateCw } from 'lucide-react';
import { buildVectorScene } from '../../../services/masteryEngine/vectorsPhysicsGenerator';
import type { CartesianSceneSpec } from '../../../types/masteryEngine.types';
import { renderLatex } from '../../../utils/latexRenderer';
import { CartesianGraphCanvas } from './CartesianGraphCanvas';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Laboratorio interactivo de resta gráfica de vectores e invarianza bajo rotación de ejes.
 */
export const VectorRotationLab: React.FC = () => {
  const [labMode, setLabMode] = useState<'ROTATION_P2' | 'SUBTRACTION_P1'>('ROTATION_P2');

  // Parámetros Problema 2 (valores por defecto exactamente los de Guía 1)
  const [magA, setMagA] = useState<number>(10);
  const [magB, setMagB] = useState<number>(5);
  const [angleBDeg, setAngleBDeg] = useState<number>(32);
  const [axesRotDeg, setAxesRotDeg] = useState<number>(32);

  // Parámetros Problema 1
  const [p1Op, setP1Op] = useState<'A_MINUS_B' | 'B_MINUS_A' | 'A_PLUS_B'>('A_MINUS_B');

  const p2Calcs = useMemo(() => {
    const radB = (angleBDeg * Math.PI) / 180;
    const bx = round2(magB * Math.cos(radB));
    const by = round2(magB * Math.sin(radB));
    const ax = 0;
    const ay = -magA;

    const sumX = round2(ax + bx);
    const sumY = round2(ay + by);
    const modSum = round2(Math.hypot(sumX, sumY));

    // Proyección sobre ejes rotados θ = axesRotDeg (antihorario desde +x)
    const radRot = (axesRotDeg * Math.PI) / 180;
    const cosR = Math.cos(radRot);
    const sinR = Math.sin(radRot);

    const axP = round2(ax * cosR + ay * sinR);
    const ayP = round2(-ax * sinR + ay * cosR);
    const bxP = round2(bx * cosR + by * sinR);
    const byP = round2(-bx * sinR + by * cosR);
    const sumXP = round2(axP + bxP);
    const sumYP = round2(ayP + byP);
    const modSumRot = round2(Math.hypot(sumXP, sumYP));

    const uSumX = modSum > 0 ? round2(sumX / modSum) : 0;
    const uSumY = modSum > 0 ? round2(sumY / modSum) : 0;

    return {
      bx,
      by,
      sumX,
      sumY,
      modSum,
      axP,
      ayP,
      bxP,
      byP,
      sumXP,
      sumYP,
      modSumRot,
      uSumX,
      uSumY,
      scene: buildVectorScene({
        ax,
        ay,
        bx,
        by,
        rotatedDeg: axesRotDeg,
        showSum: true,
        range: Math.max(11, magA + 2),
      }),
    };
  }, [magA, magB, angleBDeg, axesRotDeg]);

  const p1Scene: CartesianSceneSpec = useMemo(() => {
    const ax = 7;
    const ay = 2;
    const bx = 3;
    const by = 6;
    const vectors = [
      { id: 'p1-a', x1: 0, y1: 0, x2: ax, y2: ay, color: '#0F52BA', label: 'A' },
      { id: 'p1-b', x1: 0, y1: 0, x2: bx, y2: by, color: '#ef4444', label: 'B' },
    ];

    if (p1Op === 'A_MINUS_B') {
      vectors.push({ id: 'p1-c', x1: bx, y1: by, x2: ax, y2: ay, color: '#10b981', label: 'C = A - B' });
    } else if (p1Op === 'B_MINUS_A') {
      vectors.push({ id: 'p1-c', x1: ax, y1: ay, x2: bx, y2: by, color: '#10b981', label: 'C = B - A' });
    } else {
      vectors.push({ id: 'p1-b2', x1: ax, y1: ay, x2: ax + bx, y2: ay + by, color: '#ef4444', label: 'B', dashed: true } as typeof vectors[number]);
      vectors.push({ id: 'p1-c', x1: 0, y1: 0, x2: ax + bx, y2: ay + by, color: '#10b981', label: 'C = A + B' });
    }

    return {
      xRange: [-2, 12],
      yRange: [-2, 10],
      gridStep: 2,
      curves: [],
      asymptotes: [],
      markers: [{ id: 'p1-o', x: 0, y: 0, filled: true, label: 'O', color: '#0f172a' }],
      vectors,
    };
  }, [p1Op]);

  return (
    <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] text-[11px] font-bold mb-1.5">
            <Compass className="w-3.5 h-3.5" />
            Física General I · Guía 1 (Prof. Alfaro-Monger &amp; Ramirez)
          </span>
          <h4 className="text-lg font-bold text-slate-900 font-display">
            Laboratorio Vectorial: Resta Gráfica e Invarianza bajo Rotación
          </h4>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/70 self-start">
          <button
            onClick={() => setLabMode('ROTATION_P2')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              labMode === 'ROTATION_P2'
                ? 'bg-white text-[#0F52BA] shadow-soft-xs'
                : 'text-slate-600'
            }`}
          >
            Problema 2: Ejes Rotados
          </button>
          <button
            onClick={() => setLabMode('SUBTRACTION_P1')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              labMode === 'SUBTRACTION_P1'
                ? 'bg-white text-[#0F52BA] shadow-soft-xs'
                : 'text-slate-600'
            }`}
          >
            Problema 1: Resta Gráfica
          </button>
        </div>
      </div>

      {labMode === 'ROTATION_P2' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <CartesianGraphCanvas scene={p2Calcs.scene} />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Parámetros del Sistema
              </span>
              <button
                onClick={() => {
                  setMagA(10);
                  setMagB(5);
                  setAngleBDeg(32);
                  setAxesRotDeg(32);
                }}
                className="px-3 py-1 rounded-lg bg-blue-50 text-[#0F52BA] text-[11px] font-bold flex items-center gap-1 hover:bg-blue-100 transition-colors"
              >
                <RotateCw className="w-3 h-3" />
                <span>Preset Guía 1 (10m, 5m, 32°)</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>|A| (hacia -y)</span>
                  <span className="font-mono text-[#0F52BA]">{magA} m</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={14}
                  step={1}
                  value={magA}
                  onChange={(e) => setMagA(Number(e.target.value))}
                  className="w-full accent-[#0F52BA]"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>|B|</span>
                  <span className="font-mono text-rose-600">{magB} m</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={1}
                  value={magB}
                  onChange={(e) => setMagB(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>Ángulo de B</span>
                  <span className="font-mono text-rose-600">{angleBDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={1}
                  value={angleBDeg}
                  onChange={(e) => setAngleBDeg(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>Rotación (x&apos;, y&apos;)</span>
                  <span className="font-mono text-amber-600">{axesRotDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={1}
                  value={axesRotDeg}
                  onChange={(e) => setAxesRotDeg(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            {/* Comparación Ejes Estándar vs Ejes Rotados */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2">
                <p className="text-[11px] font-mono font-bold uppercase text-[#0F52BA]">
                  a) Ejes Estándar (x, y)
                </p>
                <div
                  className="text-xs text-slate-800 space-y-1"
                  dangerouslySetInnerHTML={{
                    __html: renderLatex(
                      `\\vec{A} = -${magA}\\,\\hat{\\jmath}\\,\\mathrm{m} \\\\ \\vec{B} = (${p2Calcs.bx}\\,\\hat{\\imath} + ${p2Calcs.by}\\,\\hat{\\jmath})\\,\\mathrm{m} \\\\ \\vec{A}+\\vec{B} = (${p2Calcs.sumX}\\,\\hat{\\imath} ${p2Calcs.sumY >= 0 ? '+' : '-'} ${Math.abs(p2Calcs.sumY)}\\,\\hat{\\jmath})\\,\\mathrm{m}`,
                      false
                    ),
                  }}
                />
                <p className="text-xs font-bold text-emerald-700 pt-1 border-t border-slate-100">
                  |A + B| = {p2Calcs.modSum} m
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-2">
                <p className="text-[11px] font-mono font-bold uppercase text-amber-700">
                  b) Ejes Rotados {axesRotDeg}° (x&apos;, y&apos;)
                </p>
                <div
                  className="text-xs text-slate-800 space-y-1"
                  dangerouslySetInnerHTML={{
                    __html: renderLatex(
                      `\\vec{A}' = (${p2Calcs.axP}\\,\\hat{\\imath}' ${p2Calcs.ayP >= 0 ? '+' : '-'} ${Math.abs(p2Calcs.ayP)}\\,\\hat{\\jmath}')\\,\\mathrm{m} \\\\ \\vec{B}' = (${p2Calcs.bxP}\\,\\hat{\\imath}' ${p2Calcs.byP >= 0 ? '+' : '-'} ${Math.abs(p2Calcs.byP)}\\,\\hat{\\jmath}')\\,\\mathrm{m} \\\\ (\\vec{A}+\\vec{B})' = (${p2Calcs.sumXP}\\,\\hat{\\imath}' ${p2Calcs.sumYP >= 0 ? '+' : '-'} ${Math.abs(p2Calcs.sumYP)}\\,\\hat{\\jmath}')\\,\\mathrm{m}`,
                      false
                    ),
                  }}
                />
                <p className="text-xs font-bold text-emerald-700 pt-1 border-t border-amber-200/50">
                  |A + B|&apos; = {p2Calcs.modSumRot} m (Invariante ✓)
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
              <span className="font-bold text-slate-900">Vector unitario en dirección A + B: </span>
              <span
                dangerouslySetInnerHTML={{
                  __html: renderLatex(
                    `\\hat{u}_{A+B} = ${p2Calcs.uSumX}\\,\\hat{\\imath} ${p2Calcs.uSumY >= 0 ? '+' : '-'} ${Math.abs(p2Calcs.uSumY)}\\,\\hat{\\jmath}`,
                    false
                  ),
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <CartesianGraphCanvas scene={p1Scene} />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold text-slate-700">
              Selecciona la relación geométrica para visualizar la regla punta-cola:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setP1Op('A_MINUS_B')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  p1Op === 'A_MINUS_B'
                    ? 'bg-[#0F52BA] text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                B + C = A ⇒ C = A - B (Guía 1)
              </button>
              <button
                onClick={() => setP1Op('B_MINUS_A')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  p1Op === 'B_MINUS_A'
                    ? 'bg-[#0F52BA] text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                A + C = B ⇒ C = B - A
              </button>
              <button
                onClick={() => setP1Op('A_PLUS_B')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  p1Op === 'A_PLUS_B'
                    ? 'bg-[#0F52BA] text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                C = A + B
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200/80 text-xs text-slate-700 leading-relaxed space-y-2">
              <p className="font-bold text-slate-900">
                Regla gráfica para restar vectores (Problema 1.b):
              </p>
              <p>
                Coloca ambos vectores <strong>A</strong> y <strong>B</strong> partiendo desde el mismo origen <strong>O</strong>. El vector diferencia <strong>A - B</strong> es exactamente la flecha que va desde la <em>punta del sustraendo</em> (<strong>B</strong>) hasta la <em>punta del minuendo</em> (<strong>A</strong>).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

