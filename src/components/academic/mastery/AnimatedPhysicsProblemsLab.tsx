/**
 * ==============================================================================
 * LABORATORIO DE PROBLEMAS ANIMADOS DE FÍSICA GENERAL I (TIEMPO REAL · 60 FPS)
 * ==============================================================================
 * Simulaciones interactivas paso a paso con vectores dinámicos y solución KaTeX:
 * 1. Tiro Parabólico 2D (v⃗x, v⃗y(t), v⃗ resultante, Hmax, alcance R).
 * 2. Bloque en Plano Inclinado con Fricción (DCL rotado vivo y detección estática/cinética).
 * 3. Conservación de la Energía Mecánica en Pista Curva (Ug, K, Etérmica en vivo).
 * ==============================================================================
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { renderLatex } from '../../../utils/latexRenderer';

export type PhysicsScenarioId = 'PROJECTILE' | 'INCLINED_PLANE' | 'ENERGY_TRACK';

interface AnimatedPhysicsProblemsLabProps {
  initialScenario?: PhysicsScenarioId;
}

const SCENARIO_TABS: ReadonlyArray<{
  id: PhysicsScenarioId;
  badge: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'PROJECTILE',
    badge: 'Cinemática 2D',
    title: 'Tiro Parabólico y Vectores v⃗',
    subtitle: 'Trayectoria, ápice y descomposición en tiempo real',
  },
  {
    id: 'INCLINED_PLANE',
    badge: 'Dinámica + DCL',
    title: 'Plano Inclinado con Fricción',
    subtitle: 'Umbral estático tan θ vs μs y aceleración neta',
  },
  {
    id: 'ENERGY_TRACK',
    badge: 'Trabajo & Energía',
    title: 'Pista Curva y Conservación',
    subtitle: 'Intercambio Ug ↔ K y disipación térmica por roce',
  },
];

const GRAVITY_PRESETS: ReadonlyArray<{ label: string; g: number }> = [
  { label: 'Tierra (9.81)', g: 9.81 },
  { label: 'Marte (3.71)', g: 3.71 },
  { label: 'Luna (1.62)', g: 1.62 },
];

function fmt(val: number, decimals = 2): string {
  return val.toFixed(decimals);
}

/**
 * Laboratorio de Problemas Animados de Física con controles de reproducción y DCL en tiempo real.
 */
export const AnimatedPhysicsProblemsLab: React.FC<AnimatedPhysicsProblemsLabProps> = ({
  initialScenario = 'PROJECTILE',
}) => {
  const [scenario, setScenario] = useState<PhysicsScenarioId>(initialScenario);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simTime, setSimTime] = useState<number>(0);

  // Parámetros Escenario 1: Proyectil 2D
  const [v0, setV0] = useState<number>(24);
  const [launchDeg, setLaunchDeg] = useState<number>(48);
  const [y0, setY0] = useState<number>(4);
  const [gravity, setGravity] = useState<number>(9.81);

  // Parámetros Escenario 2: Plano Inclinado
  const [rampDeg, setRampDeg] = useState<number>(32);
  const [blockMass, setBlockMass] = useState<number>(5);
  const [muStatic, setMuStatic] = useState<number>(0.4);
  const [muKinetic, setMuKinetic] = useState<number>(0.25);

  // Parámetros Escenario 3: Pista de Energía
  const [trackH0, setTrackH0] = useState<number>(12);
  const [trackMass, setTrackMass] = useState<number>(4);
  const [trackMu, setTrackMu] = useState<number>(0.08);

  // Cálculos físicos exactos del escenario activo
  const projectilePhysics = useMemo(() => {
    const rad = (launchDeg * Math.PI) / 180;
    const vx = v0 * Math.cos(rad);
    const v0y = v0 * Math.sin(rad);
    const tFlight = (v0y + Math.sqrt(v0y * v0y + 2 * gravity * y0)) / gravity;
    const tApex = v0y / gravity;
    const hMax = y0 + (v0y * v0y) / (2 * gravity);
    const range = vx * tFlight;
    return { rad, vx, v0y, tFlight, tApex, hMax, range };
  }, [v0, launchDeg, y0, gravity]);

  const inclinedPhysics = useMemo(() => {
    const rad = (rampDeg * Math.PI) / 180;
    const g = 9.81;
    const normal = blockMass * g * Math.cos(rad);
    const weightParallel = blockMass * g * Math.sin(rad);
    const maxStaticFriction = muStatic * normal;
    const slides = weightParallel > maxStaticFriction;
    const frictionForce = slides ? muKinetic * normal : weightParallel;
    const accel = slides ? Math.max(0, g * (Math.sin(rad) - muKinetic * Math.cos(rad))) : 0;
    const rampLength = 12; // metros físicos visibles en la rampa
    const tSlide = slides && accel > 0.01 ? Math.sqrt((2 * rampLength) / accel) : 4;
    return {
      rad,
      g,
      normal,
      weightParallel,
      maxStaticFriction,
      slides,
      frictionForce,
      accel,
      rampLength,
      tSlide,
    };
  }, [rampDeg, blockMass, muStatic, muKinetic]);

  const energyDuration = 5.5;

  const totalDuration = useMemo(() => {
    if (scenario === 'PROJECTILE') return Math.max(0.5, projectilePhysics.tFlight);
    if (scenario === 'INCLINED_PLANE') return Math.max(1.2, inclinedPhysics.tSlide);
    return energyDuration;
  }, [scenario, projectilePhysics.tFlight, inclinedPhysics.tSlide]);

  // Motor de animación 60fps basado en requestAnimationFrame (sin impurezas durante render)
  const lastFrameRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      setSimTime((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          // Reinicio cíclico suave para observar el fenómeno continuamente
          return 0;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isPlaying, totalDuration]);

  const handleSelectScenario = (nextId: PhysicsScenarioId) => {
    setScenario(nextId);
    setSimTime(0);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setSimTime(0);
    setIsPlaying(true);
  };

  const clampedTime = Math.min(simTime, totalDuration);

  // =========================================================================
  // GEOMETRÍA ESCENARIO 1: PROYECTIL 2D
  // =========================================================================
  const projState = useMemo(() => {
    const t = Math.min(clampedTime, projectilePhysics.tFlight);
    const x = projectilePhysics.vx * t;
    const y = Math.max(0, y0 + projectilePhysics.v0y * t - 0.5 * gravity * t * t);
    const vy = projectilePhysics.v0y - gravity * t;
    const speed = Math.hypot(projectilePhysics.vx, vy);

    // Escala SVG (viewBox 640 x 320)
    const padL = 54;
    const padR = 30;
    const padT = 26;
    const padB = 42;
    const plotW = 640 - padL - padR;
    const plotH = 320 - padT - padB;
    const maxX = Math.max(10, projectilePhysics.range * 1.08);
    const maxY = Math.max(6, projectilePhysics.hMax * 1.18);

    const toSvgX = (xm: number) => padL + (xm / maxX) * plotW;
    const toSvgY = (ym: number) => 320 - padB - (ym / maxY) * plotH;

    // Puntos de trayectoria completa y recorrida
    const fullPoints: string[] = [];
    const trailPoints: string[] = [];
    const steps = 64;
    for (let i = 0; i <= steps; i += 1) {
      const ti = (i / steps) * projectilePhysics.tFlight;
      const xi = projectilePhysics.vx * ti;
      const yi = Math.max(0, y0 + projectilePhysics.v0y * ti - 0.5 * gravity * ti * ti);
      fullPoints.push(`${toSvgX(xi).toFixed(1)},${toSvgY(yi).toFixed(1)}`);
      if (ti <= t + 0.001) {
        trailPoints.push(`${toSvgX(xi).toFixed(1)},${toSvgY(yi).toFixed(1)}`);
      }
    }
    trailPoints.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);

    const cx = toSvgX(x);
    const cy = toSvgY(y);
    const vecScale = 2.1; // px por m/s
    const vxPx = projectilePhysics.vx * vecScale;
    const vyPx = -vy * vecScale; // SVG Y invertida

    return {
      t,
      x,
      y,
      vy,
      speed,
      cx,
      cy,
      vxPx,
      vyPx,
      groundY: toSvgY(0),
      apexSvg: {
        x: toSvgX(projectilePhysics.vx * projectilePhysics.tApex),
        y: toSvgY(projectilePhysics.hMax),
      },
      impactSvg: {
        x: toSvgX(projectilePhysics.range),
        y: toSvgY(0),
      },
      fullPath: fullPoints.join(' '),
      trailPath: trailPoints.join(' '),
    };
  }, [clampedTime, projectilePhysics, y0, gravity]);

  // =========================================================================
  // GEOMETRÍA ESCENARIO 2: PLANO INCLINADO
  // =========================================================================
  const incState = useMemo(() => {
    const t = Math.min(clampedTime, inclinedPhysics.tSlide);
    const dist = inclinedPhysics.slides
      ? Math.min(inclinedPhysics.rampLength, 0.5 * inclinedPhysics.accel * t * t)
      : 0;
    const speed = inclinedPhysics.slides ? inclinedPhysics.accel * t : 0;

    // Triángulo de rampa en SVG (viewBox 640 x 320)
    const baseRightX = 540;
    const baseY = 278;
    const rampPx = 370;
    const cosT = Math.cos(inclinedPhysics.rad);
    const sinT = Math.sin(inclinedPhysics.rad);
    const topX = baseRightX - rampPx * cosT;
    const topY = baseY - rampPx * sinT;

    // Posición del bloque a lo largo de la hipotenusa (desde arriba hacia abajo)
    const usablePx = rampPx - 56;
    const progress = inclinedPhysics.slides ? dist / inclinedPhysics.rampLength : 0.28;
    const sPx = 28 + progress * usablePx;

    // Punto sobre la superficie de la rampa
    const surfX = topX + sPx * cosT;
    const surfY = topY + sPx * sinT;

    // Normal hacia arriba-derecha desde la superficie: (sinθ, -cosθ) en SVG
    const blockH = 28;
    const centerX = surfX + (blockH / 2) * sinT;
    const centerY = surfY - (blockH / 2) * cosT;

    // Longitud visual de vectores del DCL proporcional a las fuerzas reales
    const fScale = 1.15;
    const weightPx = Math.min(92, blockMass * inclinedPhysics.g * fScale);
    const normalPx = Math.min(88, inclinedPhysics.normal * fScale);
    const wParPx = Math.min(88, inclinedPhysics.weightParallel * fScale);
    const fricPx = Math.min(82, inclinedPhysics.frictionForce * fScale);

    return {
      t,
      dist,
      speed,
      baseRightX,
      baseY,
      topX,
      topY,
      surfX,
      surfY,
      centerX,
      centerY,
      cosT,
      sinT,
      weightPx,
      normalPx,
      wParPx,
      fricPx,
    };
  }, [clampedTime, inclinedPhysics, blockMass]);

  // =========================================================================
  // GEOMETRÍA ESCENARIO 3: PISTA DE ENERGÍA MECÁNICA
  // =========================================================================
  const engState = useMemo(() => {
    const g = 9.81;
    const s = Math.min(1, clampedTime / energyDuration); // progreso horizontal normalizado [0..1]

    // Perfil de pista suave en metros y(s): parte en h0, baja al valle (0.4 m) y sube a loma (0.45 h0)
    const heightAt = (u: number): number => {
      const drop = trackH0 * Math.pow(Math.max(0, 1 - u / 0.42), 2);
      const hill =
        0.45 *
        trackH0 *
        Math.exp(-Math.pow((u - 0.72) / 0.14, 2));
      const exitRamp = 0.25 * trackH0 * Math.pow(Math.max(0, (u - 0.85) / 0.15), 2);
      return Math.min(trackH0, Math.max(0.4, drop + hill + exitRamp + (u > 0.42 && u < 0.85 ? 0.4 : 0)));
    };

    const yCurr = heightAt(s);
    const totalEnergy = trackMass * g * trackH0;
    const potentialE = trackMass * g * yCurr;
    const thermalE = trackMu * totalEnergy * s;
    const kineticE = Math.max(0.05, totalEnergy - potentialE - thermalE);
    const speed = Math.sqrt((2 * kineticE) / trackMass);

    const padL = 50;
    const padR = 30;
    const padT = 28;
    const padB = 38;
    const plotW = 640 - padL - padR;
    const plotH = 300 - padT - padB;
    const maxH = Math.max(6, trackH0 * 1.15);

    const toSvgX = (u: number) => padL + u * plotW;
    const toSvgY = (ym: number) => 300 - padB - (ym / maxH) * plotH;

    const trackPoints: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const u = i / 80;
      trackPoints.push(`${toSvgX(u).toFixed(1)},${toSvgY(heightAt(u)).toFixed(1)}`);
    }

    const eps = 0.01;
    const dyDs = (heightAt(Math.min(1, s + eps)) - heightAt(Math.max(0, s - eps))) / (2 * eps);
    const dxSvg = 2 * eps * plotW;
    const dySvg = -(dyDs * 2 * eps / maxH) * plotH;
    const normT = Math.hypot(dxSvg, dySvg) || 1;
    const velLen = Math.min(62, speed * 3.4);

    return {
      s,
      yCurr,
      totalEnergy,
      potentialE,
      kineticE,
      thermalE,
      speed,
      cx: toSvgX(s),
      cy: toSvgY(yCurr),
      vxVec: (dxSvg / normT) * velLen,
      vyVec: (dySvg / normT) * velLen,
      groundY: toSvgY(0),
      trackPath: trackPoints.join(' '),
    };
  }, [clampedTime, trackH0, trackMass, trackMu]);

  // Explicación matemática paso a paso sincronizada con los valores reales actuales
  const liveStepsLatex = useMemo(() => {
    if (scenario === 'PROJECTILE') {
      return [
        `v_{0x} = ${v0}\\cos(${launchDeg}^\\circ) = ${fmt(projectilePhysics.vx)}\\,\\mathrm{m/s},\\quad v_{0y} = ${v0}\\sin(${launchDeg}^\\circ) = ${fmt(projectilePhysics.v0y)}\\,\\mathrm{m/s}`,
        `H_{\\max} = ${y0} + \\frac{${fmt(projectilePhysics.v0y)}^2}{2(${gravity})} = ${fmt(projectilePhysics.hMax)}\\,\\mathrm{m}`,
        `T_{\\text{vuelo}} = ${fmt(projectilePhysics.tFlight)}\\,\\mathrm{s} \\;\\implies\\; R = v_{0x} T = ${fmt(projectilePhysics.range)}\\,\\mathrm{m}`,
      ];
    }
    if (scenario === 'INCLINED_PLANE') {
      return [
        `W_{\\parallel} = ${blockMass}(9.81)\\sin(${rampDeg}^\\circ) = ${fmt(inclinedPhysics.weightParallel)}\\,\\mathrm{N},\\quad N = ${fmt(inclinedPhysics.normal)}\\,\\mathrm{N}`,
        `f_{s,\\max} = ${muStatic} \\cdot ${fmt(inclinedPhysics.normal)} = ${fmt(inclinedPhysics.maxStaticFriction)}\\,\\mathrm{N} \\;\\Rightarrow\\; ${
          inclinedPhysics.slides
            ? '\\text{Desliza (} W_{\\parallel} > f_{s,\\max} \\text{)}'
            : '\\text{Permanece en reposo (} W_{\\parallel} \\le f_{s,\\max} \\text{)}'
        }`,
        inclinedPhysics.slides
          ? `a = g(\\sin ${rampDeg}^\\circ - ${muKinetic}\\cos ${rampDeg}^\\circ) = ${fmt(inclinedPhysics.accel)}\\,\\mathrm{m/s^2}`
          : `a = 0\\,\\mathrm{m/s^2},\\quad f_s = W_{\\parallel} = ${fmt(inclinedPhysics.frictionForce)}\\,\\mathrm{N}`,
      ];
    }
    return [
      `E_{\\text{total}} = m g h_0 = ${trackMass}(9.81)(${trackH0}) = ${fmt(engState.totalEnergy, 1)}\\,\\mathrm{J}`,
      `K(t) = E_{\\text{total}} - m g y(t) - E_{\\text{térmica}} = ${fmt(engState.kineticE, 1)}\\,\\mathrm{J}`,
      `v(t) = \\sqrt{\\frac{2K}{m}} = ${fmt(engState.speed)}\\,\\mathrm{m/s}`,
    ];
  }, [
    scenario,
    v0,
    launchDeg,
    y0,
    gravity,
    projectilePhysics,
    blockMass,
    rampDeg,
    muStatic,
    muKinetic,
    inclinedPhysics,
    trackMass,
    trackH0,
    engState,
  ]);

  return (
    <div className="app-card p-5 sm:p-6 bg-white border border-slate-200/90 shadow-soft rounded-3xl space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] text-[11px] font-bold mb-1.5">
            <Activity className="w-3.5 h-3.5" />
            Simulador Físico Animado · Vectores, DCL & Energía en Vivo
          </span>
          <h4 className="text-lg font-bold text-slate-900 font-display">
            Problemas Animados Interactivos (Física General I)
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Modifica las condiciones iniciales, observa el movimiento a 60 fps y verifica cada paso en KaTeX.
          </p>
        </div>

        {/* Selector de los 3 Problemas Animados */}
        <div className="flex flex-wrap gap-1.5">
          {SCENARIO_TABS.map((tab) => {
            const active = scenario === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectScenario(tab.id)}
                className={`px-3 py-2 rounded-xl text-left transition-all cursor-pointer border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-soft-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className={`block text-[10px] font-mono ${active ? 'text-blue-300' : 'text-[#0F52BA]'}`}>
                  {tab.badge}
                </span>
                <span className="block text-xs font-bold">{tab.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lienzo + Controles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Animación SVG + Barra de Reproducción */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3 shadow-soft-xs">
            <svg viewBox="0 0 640 320" className="w-full h-auto rounded-xl bg-white border border-slate-200/70">
              <defs>
                <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#0F52BA" />
                </marker>
                <marker id="arrowAmber" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#d97706" />
                </marker>
                <marker id="arrowEmerald" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#059669" />
                </marker>
                <marker id="arrowRose" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#e11d48" />
                </marker>
                <marker id="arrowSlate" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#475569" />
                </marker>
              </defs>

              {/* Cuadrícula Sutil */}
              {[60, 120, 180, 240].map((gy) => (
                <line key={gy} x1="40" y1={gy} x2="615" y2={gy} stroke="#f1f5f9" strokeWidth="1" />
              ))}
              {[120, 220, 320, 420, 520].map((gx) => (
                <line key={gx} x1={gx} y1="20" x2={gx} y2="285" stroke="#f1f5f9" strokeWidth="1" />
              ))}

              {/* RENDER ESCENARIO 1: PROYECTIL 2D */}
              {scenario === 'PROJECTILE' && (
                <g>
                  {/* Suelo */}
                  <line x1="44" y1={projState.groundY} x2="615" y2={projState.groundY} stroke="#64748b" strokeWidth="2" />
                  <line x1="54" y1="22" x2="54" y2={projState.groundY + 8} stroke="#94a3b8" strokeWidth="1.5" />

                  {/* Parábola completa punteada */}
                  <polyline
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth="2"
                    strokeDasharray="6 5"
                    points={projState.fullPath}
                  />

                  {/* Estela recorrida */}
                  <polyline
                    fill="none"
                    stroke="#0F52BA"
                    strokeWidth="3"
                    strokeLinecap="round"
                    points={projState.trailPath}
                  />

                  {/* Marcador de Ápice Hmax */}
                  <line
                    x1={projState.apexSvg.x}
                    y1={projState.apexSvg.y}
                    x2={projState.apexSvg.x}
                    y2={projState.groundY}
                    stroke="#94a3b8"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle cx={projState.apexSvg.x} cy={projState.apexSvg.y} r="3.5" fill="#0F52BA" />
                  <text x={projState.apexSvg.x + 6} y={projState.apexSvg.y - 6} fontSize="10" fontWeight="bold" fill="#0F52BA">
                    Hmax = {fmt(projectilePhysics.hMax, 1)} m
                  </text>

                  {/* Marcador de Alcance R */}
                  <circle cx={projState.impactSvg.x} cy={projState.impactSvg.y} r="4" fill="#e11d48" />
                  <text x={projState.impactSvg.x - 42} y={projState.impactSvg.y + 16} fontSize="10" fontWeight="bold" fill="#e11d48">
                    R = {fmt(projectilePhysics.range, 1)} m
                  </text>

                  {/* Vectores en vivo: vx (azul), vy (ámbar), v (esmeralda) */}
                  <line
                    x1={projState.cx}
                    y1={projState.cy}
                    x2={projState.cx + projState.vxPx}
                    y2={projState.cy}
                    stroke="#0F52BA"
                    strokeWidth="2.2"
                    markerEnd="url(#arrowBlue)"
                  />
                  {Math.abs(projState.vyPx) > 4 && (
                    <line
                      x1={projState.cx}
                      y1={projState.cy}
                      x2={projState.cx}
                      y2={projState.cy + projState.vyPx}
                      stroke="#d97706"
                      strokeWidth="2.2"
                      markerEnd="url(#arrowAmber)"
                    />
                  )}
                  <line
                    x1={projState.cx}
                    y1={projState.cy}
                    x2={projState.cx + projState.vxPx}
                    y2={projState.cy + projState.vyPx}
                    stroke="#059669"
                    strokeWidth="2.5"
                    markerEnd="url(#arrowEmerald)"
                  />

                  {/* Esfera Proyectil */}
                  <circle cx={projState.cx} cy={projState.cy} r="7.5" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />

                  {/* Leyenda gráfica */}
                  <text x="410" y="28" fontSize="10" fontWeight="bold" fill="#0F52BA">━ v⃗x cte</text>
                  <text x="470" y="28" fontSize="10" fontWeight="bold" fill="#d97706">━ v⃗y(t)</text>
                  <text x="528" y="28" fontSize="10" fontWeight="bold" fill="#059669">━ v⃗ total</text>
                </g>
              )}

              {/* RENDER ESCENARIO 2: PLANO INCLINADO CON DCL */}
              {scenario === 'INCLINED_PLANE' && (
                <g>
                  {/* Cuña del plano inclinado */}
                  <polygon
                    points={`${incState.topX},${incState.topY} ${incState.baseRightX},${incState.baseY} ${incState.topX},${incState.baseY}`}
                    fill="#eff6ff"
                    stroke="#1e3a8a"
                    strokeWidth="2.2"
                  />
                  {/* Suelo base */}
                  <line x1="60" y1={incState.baseY} x2="600" y2={incState.baseY} stroke="#64748b" strokeWidth="2" />
                  <text x={incState.baseRightX - 58} y={incState.baseY - 8} fontSize="11" fontWeight="bold" fill="#1e3a8a">
                    θ = {rampDeg}°
                  </text>

                  {/* Bloque rotado */}
                  <g transform={`translate(${incState.centerX}, ${incState.centerY}) rotate(${rampDeg})`}>
                    <rect
                      x="-20"
                      y="-14"
                      width="40"
                      height="28"
                      rx="5"
                      fill="#0f172a"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />
                    <text x="-10" y="4" fontSize="10" fontWeight="bold" fill="#ffffff">
                      {blockMass}kg
                    </text>
                  </g>

                  {/* Diagrama de Cuerpo Libre en el centro del bloque */}
                  {/* Normal N: perpendicular hacia afuera (sinθ, -cosθ) */}
                  <line
                    x1={incState.centerX}
                    y1={incState.centerY}
                    x2={incState.centerX + incState.normalPx * incState.sinT}
                    y2={incState.centerY - incState.normalPx * incState.cosT}
                    stroke="#0F52BA"
                    strokeWidth="2.4"
                    markerEnd="url(#arrowBlue)"
                  />
                  {/* Peso paralelo W_|| hacia abajo de la rampa: (cosθ, sinθ) */}
                  <line
                    x1={incState.centerX}
                    y1={incState.centerY}
                    x2={incState.centerX + incState.wParPx * incState.cosT}
                    y2={incState.centerY + incState.wParPx * incState.sinT}
                    stroke="#059669"
                    strokeWidth="2.4"
                    markerEnd="url(#arrowEmerald)"
                  />
                  {/* Fricción f hacia arriba de la rampa: (-cosθ, -sinθ) */}
                  {incState.fricPx > 2 && (
                    <line
                      x1={incState.centerX}
                      y1={incState.centerY}
                      x2={incState.centerX - incState.fricPx * incState.cosT}
                      y2={incState.centerY - incState.fricPx * incState.sinT}
                      stroke="#e11d48"
                      strokeWidth="2.4"
                      markerEnd="url(#arrowRose)"
                    />
                  )}
                  {/* Peso vertical mg */}
                  <line
                    x1={incState.centerX}
                    y1={incState.centerY}
                    x2={incState.centerX}
                    y2={incState.centerY + incState.weightPx}
                    stroke="#475569"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                    markerEnd="url(#arrowSlate)"
                  />

                  {/* Estado Estático vs Cinético */}
                  <rect
                    x="390"
                    y="20"
                    width="226"
                    height="32"
                    rx="10"
                    fill={inclinedPhysics.slides ? '#ecfdf5' : '#fffbeb'}
                    stroke={inclinedPhysics.slides ? '#10b981' : '#f59e0b'}
                  />
                  <text
                    x="402"
                    y="40"
                    fontSize="11"
                    fontWeight="bold"
                    fill={inclinedPhysics.slides ? '#065f46' : '#92400e'}
                  >
                    {inclinedPhysics.slides
                      ? `DESLIZAMIENTO (a = ${fmt(inclinedPhysics.accel)} m/s²)`
                      : 'EQUILIBRIO ESTÁTICO (tan θ ≤ μs)'}
                  </text>

                  {/* Leyenda DCL */}
                  <text x="50" y="32" fontSize="10" fontWeight="bold" fill="#0F52BA">━ N⃗</text>
                  <text x="95" y="32" fontSize="10" fontWeight="bold" fill="#059669">━ mg·sen θ</text>
                  <text x="178" y="32" fontSize="10" fontWeight="bold" fill="#e11d48">━ f⃗ roce</text>
                  <text x="248" y="32" fontSize="10" fontWeight="bold" fill="#475569">┄ mg</text>
                </g>
              )}

              {/* RENDER ESCENARIO 3: PISTA DE ENERGÍA */}
              {scenario === 'ENERGY_TRACK' && (
                <g>
                  {/* Suelo y perfil relleno */}
                  <line x1="40" y1={engState.groundY} x2="615" y2={engState.groundY} stroke="#64748b" strokeWidth="2" />
                  <polyline
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    points={engState.trackPath}
                  />

                  {/* Vector velocidad tangente */}
                  <line
                    x1={engState.cx}
                    y1={engState.cy}
                    x2={engState.cx + engState.vxVec}
                    y2={engState.cy + engState.vyVec}
                    stroke="#059669"
                    strokeWidth="2.5"
                    markerEnd="url(#arrowEmerald)"
                  />

                  {/* Partícula */}
                  <circle cx={engState.cx} cy={engState.cy} r="9" fill="#0F52BA" stroke="#ffffff" strokeWidth="2.5" />

                  <text x="415" y="28" fontSize="10" fontWeight="bold" fill="#0F52BA">
                    y(t) = {fmt(engState.yCurr)} m
                  </text>
                  <text x="515" y="28" fontSize="10" fontWeight="bold" fill="#059669">
                    v = {fmt(engState.speed)} m/s
                  </text>
                </g>
              )}
            </svg>

            {/* Controles de Reproducción y Scrubber Temporal */}
            <div className="mt-3 flex flex-wrap items-center gap-3 px-1">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-soft-xs cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pausar' : 'Reproducir'}</span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                title="Reiniciar al instante t = 0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar</span>
              </button>

              <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
                <span className="text-[11px] font-mono font-bold text-slate-600 shrink-0">
                  t = {fmt(clampedTime)} s / {fmt(totalDuration)} s
                </span>
                <input
                  type="range"
                  min={0}
                  max={totalDuration}
                  step={0.02}
                  value={clampedTime}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setSimTime(Number(e.target.value));
                  }}
                  className="w-full accent-[#0F52BA] cursor-pointer"
                  aria-label="Línea temporal de la simulación"
                />
              </div>
            </div>
          </div>

          {/* Lecturas Instantáneas / Medidores de Energía */}
          {scenario === 'PROJECTILE' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-500 block">Posición x(t)</span>
                <span className="text-sm font-bold text-slate-900">{fmt(projState.x)} m</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-500 block">Altura y(t)</span>
                <span className="text-sm font-bold text-slate-900">{fmt(projState.y)} m</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
                <span className="text-[10px] font-mono text-amber-700 block">Vel. vertical vy(t)</span>
                <span className="text-sm font-bold text-amber-900">{fmt(projState.vy)} m/s</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                <span className="text-[10px] font-mono text-emerald-700 block">Rapidez |v⃗(t)|</span>
                <span className="text-sm font-bold text-emerald-900">{fmt(projState.speed)} m/s</span>
              </div>
            </div>
          )}

          {scenario === 'INCLINED_PLANE' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80">
                <span className="text-[10px] font-mono text-blue-700 block">Normal N</span>
                <span className="text-sm font-bold text-blue-950">{fmt(inclinedPhysics.normal, 1)} N</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                <span className="text-[10px] font-mono text-emerald-700 block">Peso paralelo</span>
                <span className="text-sm font-bold text-emerald-950">{fmt(inclinedPhysics.weightParallel, 1)} N</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/80">
                <span className="text-[10px] font-mono text-rose-700 block">Fricción activa</span>
                <span className="text-sm font-bold text-rose-950">{fmt(inclinedPhysics.frictionForce, 1)} N</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-500 block">Avance / Rapidez</span>
                <span className="text-sm font-bold text-slate-900">
                  {fmt(incState.dist, 1)} m · {fmt(incState.speed, 1)} m/s
                </span>
              </div>
            </div>
          )}

          {scenario === 'ENERGY_TRACK' && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Balance de Energía en Tiempo Real</span>
                <span className="font-mono text-[#0F52BA]">
                  E total = {fmt(engState.totalEnergy, 1)} J
                </span>
              </div>

              {[
                { label: 'Potencial (Ug)', val: engState.potentialE, color: 'bg-blue-600' },
                { label: 'Cinética (K)', val: engState.kineticE, color: 'bg-emerald-500' },
                { label: 'Térmica (Roce)', val: engState.thermalE, color: 'bg-rose-500' },
              ].map((bar) => {
                const pct = Math.min(100, Math.max(0, (bar.val / engState.totalEnergy) * 100));
                return (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono text-slate-600">
                      <span>{bar.label}</span>
                      <span>
                        {fmt(bar.val, 1)} J ({pct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${bar.color} transition-all duration-75`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna Derecha: Parámetros Físicos + Resolución KaTeX */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
              Parámetros Experimentales
            </h5>

            {scenario === 'PROJECTILE' && (
              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Rapidez inicial v₀</span>
                    <span className="font-mono text-[#0F52BA]">{v0} m/s</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={45}
                    step={1}
                    value={v0}
                    onChange={(e) => {
                      setV0(Number(e.target.value));
                      setSimTime(0);
                    }}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Ángulo de tiro θ</span>
                    <span className="font-mono text-[#0F52BA]">{launchDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={80}
                    step={1}
                    value={launchDeg}
                    onChange={(e) => {
                      setLaunchDeg(Number(e.target.value));
                      setSimTime(0);
                    }}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Altura inicial y₀</span>
                    <span className="font-mono text-[#0F52BA]">{y0} m</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={y0}
                    onChange={(e) => {
                      setY0(Number(e.target.value));
                      setSimTime(0);
                    }}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div className="pt-1 flex flex-wrap gap-1.5">
                  {GRAVITY_PRESETS.map((gp) => (
                    <button
                      key={gp.label}
                      type="button"
                      onClick={() => {
                        setGravity(gp.g);
                        setSimTime(0);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        gravity === gp.g
                          ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {gp.label} m/s²
                    </button>
                  ))}
                </div>
              </div>
            )}

            {scenario === 'INCLINED_PLANE' && (
              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Inclinación θ de la rampa</span>
                    <span className="font-mono text-[#0F52BA]">{rampDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={60}
                    step={1}
                    value={rampDeg}
                    onChange={(e) => {
                      setRampDeg(Number(e.target.value));
                      setSimTime(0);
                    }}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Masa del bloque m</span>
                    <span className="font-mono text-[#0F52BA]">{blockMass} kg</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    step={1}
                    value={blockMass}
                    onChange={(e) => setBlockMass(Number(e.target.value))}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Coef. roce estático μs</span>
                    <span className="font-mono text-[#0F52BA]">{muStatic.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.05}
                    value={muStatic}
                    onChange={(e) => {
                      const nextS = Number(e.target.value);
                      setMuStatic(nextS);
                      if (muKinetic > nextS) setMuKinetic(nextS);
                      setSimTime(0);
                    }}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Coef. roce cinético μk (≤ μs)</span>
                    <span className="font-mono text-[#0F52BA]">{muKinetic.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={muStatic}
                    step={0.05}
                    value={muKinetic}
                    onChange={(e) => {
                      setMuKinetic(Number(e.target.value));
                      setSimTime(0);
                    }}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>
              </div>
            )}

            {scenario === 'ENERGY_TRACK' && (
              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Altura inicial h₀</span>
                    <span className="font-mono text-[#0F52BA]">{trackH0} m</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    step={1}
                    value={trackH0}
                    onChange={(e) => {
                      setTrackH0(Number(e.target.value));
                      setSimTime(0);
                    }}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Masa de la esfera m</span>
                    <span className="font-mono text-[#0F52BA]">{trackMass} kg</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={20}
                    step={1}
                    value={trackMass}
                    onChange={(e) => setTrackMass(Number(e.target.value))}
                    className="w-full accent-[#0F52BA]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Fracción de pérdida por roce</span>
                    <span className="font-mono text-rose-600">{Math.round(trackMu * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.2}
                    step={0.02}
                    value={trackMu}
                    onChange={(e) => {
                      setTrackMu(Number(e.target.value));
                      setSimTime(0);
                    }}
                    className="w-full accent-rose-600"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Solución Deductiva en Vivo (KaTeX) */}
          <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-200/80 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F52BA]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Resolución Matemática Paso a Paso</span>
            </div>
            <div className="space-y-2">
              {liveStepsLatex.map((latexLine, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-white border border-blue-100 text-xs text-slate-800 overflow-x-auto"
                  dangerouslySetInnerHTML={{
                    __html: renderLatex(latexLine, false),
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

