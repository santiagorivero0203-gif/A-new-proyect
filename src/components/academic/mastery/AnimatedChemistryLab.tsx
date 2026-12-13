/**
 * @file AnimatedChemistryLab.tsx
 * @description Laboratorio visual interactivo con movimiento 60fps para Principios de Química I (UCV).
 * Incluye dos simulaciones animadas en tiempo real sin dependencias pesadas:
 * 1. Teoría Cinético-Molecular & Gases Ideales ($PV = nRT$): pistón móvil, temperatura y colisiones.
 * 2. Modelo Cuántico de Bohr ($n_i \to n_f$): orbitales discretos, saltos cuánticos y emisión/absorción de fotones.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Atom, Flame, Pause, Play, RotateCcw } from 'lucide-react';
import { renderLatex } from '../../../utils/latexRenderer';

type ChemLabMode = 'GASES' | 'BOHR';

interface GasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const R_GAS = 0.08206; // L·atm / (mol·K)

const INITIAL_GAS_PARTICLES: ReadonlyArray<GasParticle> = Array.from({ length: 18 }, (_, i) => {
  const angle = ((i * 137.5) % 360) * (Math.PI / 180);
  return {
    x: 45 + ((i * 29) % 190),
    y: 115 + ((i * 23) % 85),
    vx: Math.cos(angle),
    vy: Math.sin(angle),
  };
});

/**
 * Renderiza el laboratorio interactivo animado de Química General I.
 */
export const AnimatedChemistryLab: React.FC = () => {
  const [mode, setMode] = useState<ChemLabMode>('GASES');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Parámetros de Gases Ideales
  const [volumeL, setVolumeL] = useState<number>(5.0); // 2..10 L
  const [tempK, setTempK] = useState<number>(300); // 200..600 K
  const [moles, setMoles] = useState<number>(1.5); // 0.5..3.0 mol
  const [particles, setParticles] = useState<GasParticle[]>(() =>
    INITIAL_GAS_PARTICLES.map((p) => ({ ...p }))
  );

  // Parámetros del Modelo de Bohr
  const [prevLevel, setPrevLevel] = useState<number>(2);
  const [targetLevel, setTargetLevel] = useState<number>(1);
  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const [photonProgress, setPhotonProgress] = useState<number>(0); // 0..1 pulso activo

  const rafRef = useRef<number | null>(null);
  const simStateRef = useRef({
    volumeL: 5.0,
    tempK: 300,
    targetLevel: 1,
    photonActive: true,
    photonProgress: 0,
  });

  useEffect(() => {
    simStateRef.current.volumeL = volumeL;
    simStateRef.current.tempK = tempK;
    simStateRef.current.targetLevel = targetLevel;
  }, [volumeL, tempK, targetLevel]);

  // Coordenada Y de la base inferior del pistón en el cilindro SVG (fondo fijo en y = 225)
  const chamberLeft = 36;
  const chamberRight = 244;
  const chamberBottom = 225;
  const maxChamberHeight = 165;
  const currentChamberHeight = (volumeL / 10) * maxChamberHeight;
  const pistonY = chamberBottom - currentChamberHeight;

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (mode === 'GASES') {
        const curVol = simStateRef.current.volumeL;
        const curTemp = simStateRef.current.tempK;
        const ceilingY = chamberBottom - (curVol / 10) * maxChamberHeight + 8;
        const speed = 75 * Math.sqrt(curTemp / 300);

        setParticles((prev) =>
          prev.map((p) => {
            let nx = p.x + p.vx * speed * dt;
            let ny = p.y + p.vy * speed * dt;
            let nvx = p.vx;
            let nvy = p.vy;

            if (nx <= chamberLeft + 6) {
              nx = chamberLeft + 6;
              nvx = Math.abs(nvx);
            } else if (nx >= chamberRight - 6) {
              nx = chamberRight - 6;
              nvx = -Math.abs(nvx);
            }

            if (ny <= ceilingY) {
              ny = ceilingY;
              nvy = Math.abs(nvy);
            } else if (ny >= chamberBottom - 6) {
              ny = chamberBottom - 6;
              nvy = -Math.abs(nvy);
            }

            return { x: nx, y: ny, vx: nvx, vy: nvy };
          })
        );
      } else {
        const angularSpeed = 2.6 / Math.sqrt(simStateRef.current.targetLevel);
        setOrbitAngle((a) => (a + angularSpeed * dt) % (Math.PI * 2));
        setPhotonProgress((p) => (p > 0 && p < 1 ? Math.min(1, p + dt * 0.75) : p >= 1 ? 0 : 0));
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, mode]);

  const activeParticleCount = Math.max(3, Math.min(18, Math.round(moles * 6)));
  const pressureAtm = useMemo(() => (moles * R_GAS * tempK) / volumeL, [moles, tempK, volumeL]);
  const avgKineticKjMol = useMemo(() => (1.5 * 8.314 * tempK) / 1000, [tempK]);

  // Cálculos de Bohr (Átomo de Hidrógeno)
  const bohrStats = useMemo(() => {
    const eInit = -13.6 / (prevLevel * prevLevel);
    const eFinal = -13.6 / (targetLevel * targetLevel);
    const deltaE = eFinal - eInit; // negativo = emisión
    const absDelta = Math.abs(deltaE);
    const wavelengthNm = absDelta > 0 ? 1240 / absDelta : 0;
    const isEmission = deltaE < 0;
    return { eInit, eFinal, deltaE, absDelta, wavelengthNm, isEmission };
  }, [prevLevel, targetLevel]);

  const handleQuantumJump = (nextN: number) => {
    if (nextN === targetLevel) return;
    setPrevLevel(targetLevel);
    setTargetLevel(nextN);
    setPhotonProgress(0.02);
  };

  const handleReset = () => {
    setIsPlaying(true);
    if (mode === 'GASES') {
      setVolumeL(5.0);
      setTempK(300);
      setMoles(1.5);
      setParticles(INITIAL_GAS_PARTICLES.map((p) => ({ ...p })));
    } else {
      setPrevLevel(2);
      setTargetLevel(1);
      setPhotonProgress(0.05);
    }
  };

  // Colores reactivos a la temperatura (frío cobalto -> tibio esmeralda -> caliente ámbar/coral)
  const particleColor = tempK < 280 ? '#0F52BA' : tempK < 430 ? '#059669' : '#d97706';

  return (
    <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-5">
      {/* Cabecera minimalista */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            <Atom className="w-3.5 h-3.5" />
            Simulador Químico Animado (60fps) · Cinética Molecular &amp; Cuántica
          </span>
          <h4 className="text-lg font-bold text-slate-900 mt-0.5">
            {mode === 'GASES'
              ? 'Cámara de Gases Ideales PV = nRT y Colisiones Moleculares'
              : 'Modelo Cuántico de Bohr: Saltos Electrónicos y Fotones'}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setMode('GASES')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                mode === 'GASES' ? 'bg-[#0F52BA] text-white shadow-soft-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Gases Ideales</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('BOHR')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                mode === 'BOHR' ? 'bg-[#0F52BA] text-white shadow-soft-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Atom className="w-3.5 h-3.5" />
              <span>Saltos de Bohr</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-black text-white flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pausar' : 'Reanudar'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Cuerpo Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Escena SVG Animada */}
        <div className="lg:col-span-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center">
          {mode === 'GASES' ? (
            <svg viewBox="0 0 280 250" className="w-full max-w-[340px] h-auto">
              {/* Vástago y Pistón móvil */}
              <rect x="128" y="10" width="24" height={Math.max(8, pistonY - 10)} fill="#94a3b8" rx="4" />
              <rect
                x="38"
                y={pistonY - 12}
                width="204"
                height="14"
                rx="4"
                fill="#1e293b"
              />
              {/* Manómetro superior */}
              <circle cx="242" cy="30" r="16" fill="#ffffff" stroke="#0F52BA" strokeWidth="2.5" />
              <text x="242" y="29" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#0F52BA">
                {pressureAtm.toFixed(1)}
              </text>
              <text x="242" y="38" textAnchor="middle" fontSize="6" fill="#64748b">
                atm
              </text>

              {/* Paredes del cilindro */}
              <rect
                x={chamberLeft}
                y={pistonY}
                width={chamberRight - chamberLeft}
                height={chamberBottom - pistonY}
                fill="#ffffff"
                opacity="0.92"
              />
              <polyline
                points={`${chamberLeft},48 ${chamberLeft},${chamberBottom} ${chamberRight},${chamberBottom} ${chamberRight},48`}
                fill="none"
                stroke="#334155"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Moléculas en movimiento */}
              {particles.slice(0, activeParticleCount).map((pt, idx) => (
                <g key={idx}>
                  <circle cx={pt.x} cy={pt.y} r="7" fill={particleColor} opacity="0.18" />
                  <circle cx={pt.x} cy={pt.y} r="4" fill={particleColor} />
                </g>
              ))}

              {/* Etiqueta de Volumen */}
              <text x="140" y="242" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">
                V = {volumeL.toFixed(1)} L · T = {tempK} K · n = {moles.toFixed(1)} mol
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 280 250" className="w-full max-w-[340px] h-auto">
              {/* Órbitas estacionarias de Bohr */}
              {[1, 2, 3, 4].map((n) => {
                const rad = 22 + n * 21;
                const isTarget = n === targetLevel;
                return (
                  <g key={n}>
                    <circle
                      cx="140"
                      cy="125"
                      r={rad}
                      fill="none"
                      stroke={isTarget ? '#0F52BA' : '#cbd5e1'}
                      strokeWidth={isTarget ? 2 : 1.2}
                      strokeDasharray={isTarget ? undefined : '4 3'}
                    />
                    <text x="140" y={125 - rad - 3} textAnchor="middle" fontSize="8" fill="#64748b" fontWeight="bold">
                      n={n}
                    </text>
                  </g>
                );
              })}

              {/* Núcleo atómico */}
              <circle cx="140" cy="125" r="10" fill="#e11d48" />
              <text x="140" y="128" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#ffffff">
                +Z
              </text>

              {/* Electrón orbitando */}
              {(() => {
                const orbitR = 22 + targetLevel * 21;
                const ex = 140 + Math.cos(orbitAngle) * orbitR;
                const ey = 125 + Math.sin(orbitAngle) * orbitR;
                return (
                  <g>
                    <circle cx={ex} cy={ey} r="9" fill="#0F52BA" opacity="0.2" />
                    <circle cx={ex} cy={ey} r="5" fill="#0F52BA" />
                    {/* Pulso de fotón emitido o absorbido */}
                    {photonProgress > 0 && (
                      <circle
                        cx={ex + photonProgress * (bohrStats.isEmission ? 55 : -45)}
                        cy={ey - photonProgress * 35}
                        r={4 + Math.sin(photonProgress * Math.PI) * 3}
                        fill={bohrStats.isEmission ? '#f59e0b' : '#10b981'}
                        opacity={1 - photonProgress * 0.4}
                      />
                    )}
                  </g>
                );
              })()}

              <text x="140" y="242" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">
                Transición: n = {prevLevel} → n = {targetLevel} ({bohrStats.isEmission ? 'Emisión' : 'Absorción'})
              </text>
            </svg>
          )}
        </div>

        {/* Panel de Controles & Lectura Matemática KaTeX */}
        <div className="lg:col-span-6 space-y-4">
          {mode === 'GASES' ? (
            <>
              <div
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-slate-900 overflow-x-auto"
                dangerouslySetInnerHTML={{
                  __html: renderLatex(
                    `$$P = \\frac{nRT}{V} = \\frac{(${moles.toFixed(1)})(0.0821)(${tempK})}{${volumeL.toFixed(1)}} = ${pressureAtm.toFixed(2)}\\text{ atm}$$`,
                    true
                  ),
                }}
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70">
                  <p className="text-[10px] font-bold uppercase text-blue-700">Presión Total (P)</p>
                  <p className="text-base font-extrabold text-slate-900 mt-0.5 font-mono">
                    {pressureAtm.toFixed(2)} atm
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                  <p className="text-[10px] font-bold uppercase text-emerald-700">Energía Cinética Media</p>
                  <p className="text-base font-extrabold text-slate-900 mt-0.5 font-mono">
                    {avgKineticKjMol.toFixed(2)} kJ/mol
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Volumen del Pistón (V)</span>
                    <span className="font-mono text-[#0F52BA]">{volumeL.toFixed(1)} L</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    step={0.5}
                    value={volumeL}
                    onChange={(e) => setVolumeL(Number(e.target.value))}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Temperatura Absoluta (T)</span>
                    <span className="font-mono text-amber-600">{tempK} K</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={600}
                    step={10}
                    value={tempK}
                    onChange={(e) => setTempK(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Cantidad de Sustancia (n)</span>
                    <span className="font-mono text-emerald-700">{moles.toFixed(1)} mol</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={3.0}
                    step={0.5}
                    value={moles}
                    onChange={(e) => setMoles(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-slate-900 overflow-x-auto"
                dangerouslySetInnerHTML={{
                  __html: renderLatex(
                    `$$\\Delta E = E_{${targetLevel}} - E_{${prevLevel}} = ${bohrStats.deltaE.toFixed(2)}\\text{ eV}$$`,
                    true
                  ),
                }}
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70">
                  <p className="text-[10px] font-bold uppercase text-amber-800">Longitud de Onda Fotón</p>
                  <p className="text-base font-extrabold text-slate-900 mt-0.5 font-mono">
                    {bohrStats.wavelengthNm > 0 ? `${Math.round(bohrStats.wavelengthNm)} nm` : '—'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70">
                  <p className="text-[10px] font-bold uppercase text-blue-700">Tipo de Salto</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-1">
                    {bohrStats.isEmission ? 'Emisión (libera fotón)' : 'Absorción (sube nivel)'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <p className="text-xs font-bold text-slate-700">
                  Selecciona el nivel cuántico destino (n):
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleQuantumJump(lvl)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        targetLevel === lvl
                          ? 'bg-[#0F52BA] text-white border-[#0F52BA] shadow-soft-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50'
                      }`}
                    >
                      n = {lvl}
                    </button>
                  ))}
                </div>
                <p
                  className="text-[11px] text-slate-500 leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: renderLatex(
                      'Al cambiar de órbita se conserva la cuantización energética de Bohr $E_n = -13.6 / n^2\\text{ eV}$.',
                      false
                    ),
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
