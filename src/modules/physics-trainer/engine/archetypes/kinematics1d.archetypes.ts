/**
 * @file kinematics1d.archetypes.ts
 * @description Arquetipos K1D1–K1D6 de Cinemática 1D (Tipler & Mosca, Cap. 2).
 * Estrictamente algebraicos y libres de derivadas e integrales (`usesVectors: false`).
 */

import { KMH_TO_MS, MS_TO_KMH } from '../../constants.ts';
import {
  fmt,
  roundTo,
  solvePositiveQuadraticRoot,
  solveQuadratic,
} from '../mathUtils.ts';
import { SeededRandom } from '../prng.ts';
import type { ArchetypeDefinition, GeneratedProblem } from '../../types.ts';

/**
 * Arquetipo K1D1 — Velocidad Media vs. Rapidez Media (y trampa armónica).
 */
export const K1D1Archetype: ArchetypeDefinition = {
  id: 'K1D1',
  code: 'K1D1',
  title: 'Velocidad media vs. rapidez media',
  section: 'kinematics',
  domain: 'kinematics-1d',
  difficulty: 1,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 601).int(0, 2);
    const rng = new SeededRandom(seed, 601 + variantIndex);

    if (variantIndex === 0) {
      const distKm = rng.step(6, 30, 3);
      const distM = distKm * 1000;
      const v1Kmh = rng.step(36, 90, 9);
      const v2Kmh = rng.step(18, 54, 9);
      const v1 = v1Kmh * KMH_TO_MS;
      const v2 = v2Kmh * KMH_TO_MS;
      const totalTime = distM / v1 + distM / v2;
      const avgSpeed = roundTo((2 * distM) / totalTime, 2);

      return {
        id: `K1D1-v0-s${seed}`,
        archetypeId: 'K1D1',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 1,
        title: 'Ida y vuelta: rapidez media vs. velocidad media',
        statement: `Un ciclista recorre en línea recta una distancia $L = ${distKm}\\text{ km}$ hacia el Este con rapidez constante de $${v1Kmh}\\text{ km/h}$ y regresa inmediatamente al punto de partida por la misma vía a $${v2Kmh}\\text{ km/h}$. Calcula en $\\text{m/s}$: (a) la rapidez media total y (b) la velocidad media neta del viaje completo.`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'L', value: `${distM} m`, conversionNote: `${distKm} km × 1000 = ${distM} m` },
          { symbol: 'v_1', value: `${fmt(v1, 2)} m/s`, conversionNote: `${v1Kmh} km/h ÷ 3.6 = ${fmt(v1, 2)} m/s` },
          { symbol: 'v_2', value: `${fmt(v2, 2)} m/s`, conversionNote: `${v2Kmh} km/h ÷ 3.6 = ${fmt(v2, 2)} m/s` },
        ],
        unknowns: [
          {
            id: 'speed_avg',
            label: 'Rapidez media del viaje completo',
            symbol: 'v_{\\text{rapidez}}',
            inputType: 'scalar',
            expectedValue: avgSpeed,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'vel_avg',
            label: 'Velocidad media neta',
            symbol: 'v_{mx}',
            inputType: 'scalar',
            expectedValue: 0,
            unit: 'm/s',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.05,
          },
        ],
        formulaIds: { kinematics: ['kin-disp-1d', 'kin-speed-avg', 'kin-vel-avg'], vectors: [] },
        hints: {
          planteamiento: 'Al regresar al punto de partida, el desplazamiento neto vale $\\Delta x = 0$, pero la distancia recorrida total es $s = 2L$.',
          estrategia: 'No promedies aritméticamente $(v_1+v_2)/2$ porque los tiempos de ida y vuelta son distintos. Halla $t_1 = L/v_1$, $t_2 = L/v_2$ y divide $2L/(t_1+t_2)$.',
          solucionPasoAPaso: [
            `Conversión: $v_1 = ${fmt(v1, 2)}\\text{ m/s}$, $\\; v_2 = ${fmt(v2, 2)}\\text{ m/s}$, $\\; L = ${distM}\\text{ m}$.`,
            `Tiempo total: $\\Delta t = \\frac{L}{v_1} + \\frac{L}{v_2} = ${fmt(totalTime, 1)}\\text{ s}$.`,
            `Rapidez media: $v_{\\text{rapidez}} = \\frac{2(${distM})}{${fmt(totalTime, 1)}} = ${fmt(avgSpeed, 2)}\\text{ m/s}$; velocidad media: $v_{mx} = \\frac{0}{\\Delta t} = 0\\text{ m/s}$.`,
          ],
          comprobacion: 'La rapidez media armónica siempre es estrictamente menor que el promedio aritmético cuando $v_1 \\neq v_2$.',
        },
      };
    }

    if (variantIndex === 1) {
      const d1 = rng.step(300, 900, 100);
      const d2 = rng.step(100, d1 - 100, 50);
      const v1 = rng.step(10, 24, 2);
      const v2 = rng.step(4, 14, 2);
      const t1 = d1 / v1;
      const t2 = d2 / v2;
      const deltaX = d1 - d2;
      const totalS = d1 + d2;
      const totalT = t1 + t2;
      const vAvg = roundTo(deltaX / totalT, 2);
      const sAvg = roundTo(totalS / totalT, 2);

      return {
        id: `K1D1-v1-s${seed}`,
        archetypeId: 'K1D1',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 1,
        title: 'Tramos con retroceso en línea recta',
        statement: `Una partícula avanza $${d1}\\text{ m}$ en el sentido $+x$ a rapidez constante de $${v1}\\text{ m/s}$, y luego retrocede $${d2}\\text{ m}$ en el sentido $-x$ a $${v2}\\text{ m/s}$. Calcula el desplazamiento neto $\\Delta x$ y la velocidad media $v_{mx}$ de todo el recorrido.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\Delta x_1', value: `+${d1} m (a ${v1} m/s)` },
          { symbol: '\\Delta x_2', value: `-${d2} m (a ${v2} m/s)` },
        ],
        unknowns: [
          {
            id: 'delta_x',
            label: 'Desplazamiento neto',
            symbol: '\\Delta x',
            inputType: 'scalar',
            expectedValue: deltaX,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 'vel_mx',
            label: 'Velocidad media en x',
            symbol: 'v_{mx}',
            inputType: 'scalar',
            expectedValue: vAvg,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-disp-1d', 'kin-vel-avg', 'kin-mru-pos'], vectors: [] },
        hints: {
          planteamiento: 'En el retroceso, el cambio de posición es negativo ($\\Delta x_2 = -' + d2 + '\\text{ m}$), pero el tiempo siempre suma positivamente.',
          estrategia: 'Calcula $\\Delta x = \\Delta x_1 + \\Delta x_2$, luego $\\Delta t = t_1 + t_2$ y divide $\\Delta x / \\Delta t$.',
          solucionPasoAPaso: [
            `$\\Delta x = ${d1} - ${d2} = ${deltaX}\\text{ m}$.`,
            `$\\Delta t = \\frac{${d1}}{${v1}} + \\frac{${d2}}{${v2}} = ${fmt(totalT, 2)}\\text{ s}$.`,
            `$v_{mx} = \\frac{${deltaX}}{${fmt(totalT, 2)}} = ${fmt(vAvg, 2)}\\text{ m/s}$ (mientras la rapidez media sería $${fmt(sAvg, 2)}\\text{ m/s}$).`,
          ],
          comprobacion: `Como $\\Delta x < s$, $|v_{mx}| < v_{\\text{rapidez}}$ ($${fmt(vAvg, 2)} < ${fmt(sAvg, 2)}\\text{ m/s}$).`,
        },
      };
    }

    // Variante 2: Trampa armónica (v_m objetivo < 2*v1 garantizado -> v2 > 0)
    const v1 = rng.step(30, 60, 10);
    // Elegimos vTarget entre 1.15*v1 y 1.5*v1, siempre < 2*v1
    const vTarget = roundTo(v1 * rng.pick([1.2, 1.25, 1.4, 1.5]), 1);
    const halfDist = rng.step(40, 120, 20);
    const v2 = roundTo((v1 * vTarget) / (2 * v1 - vTarget), 2);

    return {
      id: `K1D1-v2-s${seed}`,
      archetypeId: 'K1D1',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-1d',
      difficulty: 2,
      title: 'Rapidez necesaria para alcanzar velocidad media objetivo',
      statement: `Un automóvil debe completar un tramo recto de $${2 * halfDist}\\text{ km}$ con una rapidez media global de $${vTarget}\\text{ km/h}$. Si recorre la primera mitad ($${halfDist}\\text{ km}$) a solo $${v1}\\text{ km/h}$, ¿con qué rapidez constante $v_2$ (en $\\text{km/h}$) debe recorrer la segunda mitad para lograr la meta?`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'L', value: `${halfDist} km (cada mitad)` },
        { symbol: 'v_1', value: `${v1} km/h` },
        { symbol: 'v_{\\text{meta}}', value: `${vTarget} km/h` },
      ],
      unknowns: [
        {
          id: 'v2_needed',
          label: 'Rapidez necesaria en la segunda mitad',
          symbol: 'v_2',
          inputType: 'scalar',
          expectedValue: v2,
          unit: 'km/h',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-speed-avg', 'kin-mru-pos'], vectors: [] },
      hints: {
        planteamiento: '¡No uses el promedio aritmético! Como en la primera mitad va más lento, consume más de la mitad del presupuesto total de tiempo.',
        estrategia: `Calcula el tiempo total permitido $t_{\\text{tot}} = 2L/v_{\\text{meta}}$, réstale $t_1 = L/v_1$ para hallar $t_2$ y luego $v_2 = L/t_2$.`,
        solucionPasoAPaso: [
          `Tiempo total disponible: $t_{\\text{tot}} = \\frac{${2 * halfDist}}{${vTarget}} = ${fmt((2 * halfDist) / vTarget, 3)}\\text{ h}$.`,
          `Tiempo consumido en el tramo 1: $t_1 = \\frac{${halfDist}}{${v1}} = ${fmt(halfDist / v1, 3)}\\text{ h}$.`,
          `Tiempo restante: $t_2 = t_{\\text{tot}} - t_1 \\implies v_2 = \\frac{${halfDist}}{t_2} = ${fmt(v2, 2)}\\text{ km/h}$.`,
        ],
        comprobacion: `Verifica: $\\frac{2(${v1})(${fmt(v2, 2)})}{${v1} + ${fmt(v2, 2)}} = ${fmt(vTarget, 1)}\\text{ km/h}$.`,
      },
    };
  },
};

/**
 * Arquetipo K1D2 — Tráfico, Semáforo y Puntualidad.
 */
export const K1D2Archetype: ArchetypeDefinition = {
  id: 'K1D2',
  code: 'K1D2',
  title: 'Tramos con restricción de tráfico y puntualidad',
  section: 'kinematics',
  domain: 'kinematics-1d',
  difficulty: 1,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 602).int(0, 2);
    const rng = new SeededRandom(seed, 602 + variantIndex);

    if (variantIndex === 0) {
      const totalKm = rng.step(12, 36, 6);
      const d1Km = rng.step(3, totalKm / 2, 3);
      const d2Km = totalKm - d1Km;
      const v1Kmh = rng.step(27, 45, 9);
      const minTotalMin = Math.ceil((d1Km / v1Kmh) * 60 + 8);
      const timeLimitMin = minTotalMin + rng.step(4, 14, 2);

      const t1Sec = (d1Km * 1000) / (v1Kmh * KMH_TO_MS);
      const tLimitSec = timeLimitMin * 60;
      const t2Sec = tLimitSec - t1Sec;
      const v2Ms = roundTo((d2Km * 1000) / t2Sec, 2);

      return {
        id: `K1D2-v0-s${seed}`,
        archetypeId: 'K1D2',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 1,
        title: 'Velocidad mínima tras zona de tráfico lento',
        statement: `Debes recorrer una avenida recta de $${totalKm}\\text{ km}$ en exactamente $${timeLimitMin}\\text{ min}$ para llegar a un parcial. Debido a obras, los primeros $${d1Km}\\text{ km}$ se recorren a $${v1Kmh}\\text{ km/h}$. Calcula: (a) el tiempo empleado en el primer tramo (en $\\text{s}$) y (b) la rapidez constante $v_2$ en $\\text{m/s}$ necesaria en el tramo restante.`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'D_{\\text{tot}}', value: `${totalKm * 1000} m`, conversionNote: `${totalKm} km = ${totalKm * 1000} m` },
          { symbol: 't_{\\text{lim}}', value: `${tLimitSec} s`, conversionNote: `${timeLimitMin} min × 60 = ${tLimitSec} s` },
          { symbol: 'd_1', value: `${d1Km * 1000} m` },
          { symbol: 'v_1', value: `${fmt(v1Kmh * KMH_TO_MS, 2)} m/s`, conversionNote: `${v1Kmh} km/h ÷ 3.6` },
        ],
        unknowns: [
          {
            id: 't1_sec',
            label: 'Tiempo en el primer tramo',
            symbol: 't_1',
            inputType: 'scalar',
            expectedValue: roundTo(t1Sec, 1),
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'v2_ms',
            label: 'Rapidez requerida en el tramo final',
            symbol: 'v_2',
            inputType: 'scalar',
            expectedValue: v2Ms,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mru-pos', 'kin-vel-avg'], vectors: [] },
        hints: {
          planteamiento: 'Convierte distancias a metros, minutos a segundos y km/h a m/s antes de restar tiempos.',
          estrategia: 'Calcula $t_1 = d_1 / v_1$, luego el tiempo restante $t_2 = t_{\\text{lim}} - t_1$, y finalmente $v_2 = (D_{\\text{tot}} - d_1) / t_2$.',
          solucionPasoAPaso: [
            `$t_1 = \\frac{${d1Km * 1000}}{${fmt(v1Kmh * KMH_TO_MS, 2)}} = ${fmt(t1Sec, 1)}\\text{ s}$.`,
            `Tiempo disponible restante: $t_2 = ${tLimitSec} - ${fmt(t1Sec, 1)} = ${fmt(t2Sec, 1)}\\text{ s}$.`,
            `$v_2 = \\frac{${d2Km * 1000}}{${fmt(t2Sec, 1)}} = ${fmt(v2Ms, 2)}\\text{ m/s}$ ($\\approx ${fmt(v2Ms * MS_TO_KMH, 1)}\\text{ km/h}$).`,
          ],
          comprobacion: `Comprobación: ${fmt(t1Sec, 1)}\\text{ s} + ${fmt(t2Sec, 1)}\\text{ s} = ${tLimitSec}\\text{ s}$.`,
        },
      };
    }

    if (variantIndex === 1) {
      const distKm = rng.step(6, 18, 2);
      const t1Min = rng.step(3, 6, 1);
      const v1Kmh = rng.step(36, 54, 9);
      const redLightSec = rng.step(40, 90, 10);
      const d1Km = (v1Kmh * t1Min) / 60;
      const d2M = roundTo((distKm - d1Km) * 1000, 1);
      const tLimitMin = t1Min + Math.ceil((d2M / 1000 / 72) * 60) + rng.step(4, 8, 1);
      const tRemainSec = tLimitMin * 60 - t1Min * 60 - redLightSec;
      const v2Ms = roundTo(d2M / tRemainSec, 2);

      return {
        id: `K1D2-v1-s${seed}`,
        archetypeId: 'K1D2',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 2,
        title: 'Trayecto con parada obligatoria en semáforo',
        statement: `Un autobús debe cubrir $${distKm}\\text{ km}$ en $${tLimitMin}\\text{ min}$. Avanza primero durante $${t1Min}\\text{ min}$ a $${v1Kmh}\\text{ km/h}$, luego se detiene $${redLightSec}\\text{ s}$ en un semáforo en rojo y continúa en MRU el resto del camino. ¿Qué rapidez constante (en $\\text{m/s}$) necesita en el tramo final para llegar justo a tiempo?`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'D_{\\text{tot}}', value: `${distKm * 1000} m` },
          { symbol: 't_1', value: `${t1Min * 60} s`, conversionNote: `${t1Min} min = ${t1Min * 60} s` },
          { symbol: 't_{\\text{rojo}}', value: `${redLightSec} s (v = 0 m/s)` },
          { symbol: 't_{\\text{lim}}', value: `${tLimitMin * 60} s` },
        ],
        unknowns: [
          {
            id: 'v2_bus',
            label: 'Rapidez en el tramo final',
            symbol: 'v_2',
            inputType: 'scalar',
            expectedValue: v2Ms,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mru-pos', 'kin-vel-avg'], vectors: [] },
        hints: {
          planteamiento: 'El semáforo consume tiempo del presupuesto total sin aportar desplazamiento ($\\Delta x_{\\text{rojo}} = 0$).',
          estrategia: 'Halla $d_1 = v_1 t_1$, resta a la distancia total para obtener $d_2$, y divide entre $t_{\\text{rest}} = t_{\\text{lim}} - t_1 - t_{\\text{rojo}}$.',
          solucionPasoAPaso: [
            `$d_1 = ${fmt(v1Kmh * KMH_TO_MS, 2)} \\times ${t1Min * 60} = ${fmt(d1Km * 1000, 1)}\\text{ m} \\implies d_2 = ${fmt(d2M, 1)}\\text{ m}$.`,
            `$t_2 = ${tLimitMin * 60} - ${t1Min * 60} - ${redLightSec} = ${tRemainSec}\\text{ s}$.`,
            `$v_2 = \\frac{${fmt(d2M, 1)}}{${tRemainSec}} = ${fmt(v2Ms, 2)}\\text{ m/s}$.`,
          ],
          comprobacion: `Distancia total sumada: ${fmt(d1Km * 1000, 1)} + 0 + ${fmt(d2M, 1)} = ${distKm * 1000} m.`,
        },
      };
    }

    // Variante 2: Dos tramos con velocidades conocidas -> tiempo total en min
    const d1Km = rng.step(4, 16, 2);
    const d2Km = rng.step(6, 24, 2);
    const v1Kmh = rng.step(36, 54, 9);
    const v2Kmh = rng.step(72, 108, 9);
    const totalMin = roundTo(((d1Km / v1Kmh) + (d2Km / v2Kmh)) * 60, 2);

    return {
      id: `K1D2-v2-s${seed}`,
      archetypeId: 'K1D2',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-1d',
      difficulty: 1,
      title: 'Tiempo total de recorrido en dos tramos urbanos',
      statement: `Un repartidor recorre $${d1Km}\\text{ km}$ de avenida urbana a $${v1Kmh}\\text{ km/h}$ y luego $${d2Km}\\text{ km}$ de autopista despejada a $${v2Kmh}\\text{ km/h}$. Calcula el tiempo total del trayecto en minutos.`,
      usesVectors: false,
      requiresUnitConversion: true,
      givenData: [
        { symbol: 'd_1, v_1', value: `${d1Km} km a ${v1Kmh} km/h` },
        { symbol: 'd_2, v_2', value: `${d2Km} km a ${v2Kmh} km/h` },
      ],
      unknowns: [
        {
          id: 't_total_min',
          label: 'Tiempo total del viaje',
          symbol: 't_{\\text{tot}}',
          inputType: 'scalar',
          expectedValue: totalMin,
          unit: 'min',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-mru-pos'], vectors: [] },
      hints: {
        planteamiento: 'Cada tramo tiene rapidez constante distinta, así que se calcula $t_1$ y $t_2$ por separado.',
        estrategia: 'Calcula $t = d_1/v_1 + d_2/v_2$ en horas y multiplica por $60$ para pasarlo a minutos.',
        solucionPasoAPaso: [
          `$t_1 = \\frac{${d1Km}}{${v1Kmh}} = ${fmt(d1Km / v1Kmh, 4)}\\text{ h}$, $\\; t_2 = \\frac{${d2Km}}{${v2Kmh}} = ${fmt(d2Km / v2Kmh, 4)}\\text{ h}$.`,
          `$t_{\\text{tot}} = (t_1 + t_2) \\times 60 = ${fmt(totalMin, 2)}\\text{ min}$.`,
        ],
        comprobacion: `Es mayor que recorrer todo a ${v2Kmh} km/h y menor que hacerlo todo a ${v1Kmh} km/h.`,
      },
    };
  },
};

/**
 * Arquetipo K1D3 — Movimiento en Tres Fases (Acelera -> Constante -> Frena).
 */
export const K1D3Archetype: ArchetypeDefinition = {
  id: 'K1D3',
  code: 'K1D3',
  title: 'Movimiento en tres fases (acelera, crucero y frena)',
  section: 'kinematics',
  domain: 'kinematics-1d',
  difficulty: 2,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 603).int(0, 2);
    const rng = new SeededRandom(seed, 603 + variantIndex);

    const a1 = rng.step(1.2, 3.0, 0.2);
    const t1 = rng.step(8, 16, 2);
    const t2 = rng.step(20, 45, 5);
    const a3Mag = rng.step(1.5, 4.0, 0.5);

    const vCruise = roundTo(a1 * t1, 2);
    const t3 = roundTo(vCruise / a3Mag, 3);
    const x1 = 0.5 * a1 * t1 * t1;
    const x2 = vCruise * t2;
    const x3 = (vCruise * vCruise) / (2 * a3Mag);
    const xTotal = roundTo(x1 + x2 + x3, 2);
    const tTotal = roundTo(t1 + t2 + t3, 2);
    const vAvg = roundTo(xTotal / tTotal, 2);

    if (variantIndex === 0) {
      return {
        id: `K1D3-v0-s${seed}`,
        archetypeId: 'K1D3',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 2,
        title: 'Distancia y tiempo total entre estaciones (3 fases)',
        statement: `Un tren parte del reposo con aceleración constante $a_1 = ${fmt(a1, 1)}\\text{ m/s}^2$ durante $t_1 = ${t1}\\text{ s}$, mantiene luego su velocidad constante durante $t_2 = ${t2}\\text{ s}$, y finalmente frena uniformemente a razón de $|a_3| = ${fmt(a3Mag, 1)}\\text{ m/s}^2$ hasta detenerse en la siguiente estación. Calcula el tiempo total de viaje $t_{\\text{tot}}$ y la distancia entre estaciones $\\Delta x_{\\text{tot}}$.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_{0}', value: '0 m/s', isImplicit: true },
          { symbol: 'a_1, t_1', value: `${fmt(a1, 1)} m/s² durante ${t1} s` },
          { symbol: 't_2', value: `${t2} s (MRU)` },
          { symbol: 'a_3, v_f', value: `-${fmt(a3Mag, 1)} m/s², v_f = 0 m/s`, isImplicit: true },
        ],
        unknowns: [
          {
            id: 't_tot',
            label: 'Tiempo total del trayecto',
            symbol: 't_{\\text{tot}}',
            inputType: 'scalar',
            expectedValue: tTotal,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'x_tot',
            label: 'Distancia total entre estaciones',
            symbol: '\\Delta x_{\\text{tot}}',
            inputType: 'scalar',
            expectedValue: xTotal,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mrua-v', 'kin-mrua-x', 'kin-mru-pos', 'kin-mrua-v2'], vectors: [] },
        hints: {
          planteamiento: 'Está prohibido usar una sola ecuación de MRUA para las tres fases: cada fase tiene distinta aceleración ($a_1 > 0$, $a_2 = 0$, $a_3 < 0$).',
          estrategia: 'Halla $v_{\\text{crucero}} = a_1 t_1$. Úsala como velocidad constante en la fase 2 y velocidad inicial de frenado en la fase 3 ($v_f = 0$).',
          solucionPasoAPaso: [
            `Fase 1: $v_{\\text{crucero}} = ${fmt(a1, 1)}(${t1}) = ${fmt(vCruise, 2)}\\text{ m/s}$, $\\; x_1 = \\frac{1}{2}(${fmt(a1, 1)})(${t1})^2 = ${fmt(x1, 2)}\\text{ m}$.`,
            `Fase 2: $x_2 = ${fmt(vCruise, 2)}(${t2}) = ${fmt(x2, 2)}\\text{ m}$.`,
            `Fase 3: $t_3 = \\frac{${fmt(vCruise, 2)}}{${fmt(a3Mag, 1)}} = ${fmt(t3, 2)}\\text{ s}$, $\\; x_3 = \\frac{v_{\\text{crucero}}^2}{2|a_3|} = ${fmt(x3, 2)}\\text{ m}$. Total: $t_{\\text{tot}} = ${fmt(tTotal, 2)}\\text{ s}$, $\\Delta x_{\\text{tot}} = ${fmt(xTotal, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Comprueba $x_1 + x_2 + x_3 = ${fmt(xTotal, 2)}\\text{ m}$ y $v_m = \\Delta x_{\\text{tot}} / t_{\\text{tot}} < v_{\\text{crucero}}$.`,
        },
      };
    }

    if (variantIndex === 1) {
      return {
        id: `K1D3-v1-s${seed}`,
        archetypeId: 'K1D3',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 2,
        title: 'Velocidad media global en recorrido de tres fases',
        statement: `Un autobús parte del reposo acelerando a $a_1 = ${fmt(a1, 1)}\\text{ m/s}^2$ durante $${t1}\\text{ s}$, mantiene luego rapidez constante durante $${t2}\\text{ s}$, y finalmente frena uniformemente con desaceleración de $${fmt(a3Mag, 1)}\\text{ m/s}^2$ hasta parar. Halla: (a) la rapidez máxima alcanzada $v_{\\text{máx}}$ y (b) la velocidad media global $v_m$ de todo el recorrido.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_0, v_f', value: '0 m/s en arranque y parada final', isImplicit: true },
          { symbol: 'a_1, t_1', value: `${fmt(a1, 1)} m/s², ${t1} s` },
          { symbol: 't_2', value: `${t2} s` },
          { symbol: '|a_3|', value: `${fmt(a3Mag, 1)} m/s²` },
        ],
        unknowns: [
          {
            id: 'v_max_phase',
            label: 'Rapidez máxima (crucero)',
            symbol: 'v_{\\text{máx}}',
            inputType: 'scalar',
            expectedValue: vCruise,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'v_avg_phase',
            label: 'Velocidad media de todo el trayecto',
            symbol: 'v_m',
            inputType: 'scalar',
            expectedValue: vAvg,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mrua-v', 'kin-mrua-xavg', 'kin-vel-avg'], vectors: [] },
        hints: {
          planteamiento: 'No uses $(v_0 + v_f)/2$ para los tres tramos juntos porque la aceleración cambia dos veces.',
          estrategia: 'Obtén $\\Delta x_{\\text{tot}} = x_1 + x_2 + x_3$ y $t_{\\text{tot}} = t_1 + t_2 + t_3$, luego divide $v_m = \\Delta x_{\\text{tot}} / t_{\\text{tot}}$.',
          solucionPasoAPaso: [
            `$v_{\\text{máx}} = ${fmt(a1, 1)}(${t1}) = ${fmt(vCruise, 2)}\\text{ m/s}$.`,
            `$x_1 = ${fmt(x1, 2)}\\text{ m}$, $x_2 = ${fmt(x2, 2)}\\text{ m}$, $t_3 = ${fmt(t3, 2)}\\text{ s}$, $x_3 = ${fmt(x3, 2)}\\text{ m}$.`,
            `$v_m = \\frac{${fmt(xTotal, 2)}}{${fmt(tTotal, 2)}} = ${fmt(vAvg, 2)}\\text{ m/s}$.`,
          ],
          comprobacion: `$v_m = ${fmt(vAvg, 2)}\\text{ m/s}$ es estrictamente menor que $v_{\\text{máx}} = ${fmt(vCruise, 2)}\\text{ m/s}$.`,
        },
      };
    }

    // Variante 2: Conociendo distancia total entre estaciones, hallar t2 en MRU
    return {
      id: `K1D3-v2-s${seed}`,
      archetypeId: 'K1D3',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-1d',
      difficulty: 3,
      title: 'Tiempo a velocidad de crucero conociendo la distancia total',
      statement: `Dos estaciones están separadas exactamente $\\Delta x_{\\text{tot}} = ${fmt(xTotal, 1)}\\text{ m}$. Un metro parte del reposo con $a_1 = ${fmt(a1, 1)}\\text{ m/s}^2$ durante $${t1}\\text{ s}$, luego viaja en MRU a su rapidez máxima durante un intervalo $t_2$, y finalmente frena a razón de $${fmt(a3Mag, 1)}\\text{ m/s}^2$ hasta detenerse en la segunda estación. Determina la distancia de frenado $x_3$ y la duración $t_2$ de la fase a velocidad constante.`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: '\\Delta x_{\\text{tot}}', value: `${fmt(xTotal, 1)} m` },
        { symbol: 'a_1, t_1', value: `${fmt(a1, 1)} m/s², ${t1} s` },
        { symbol: '|a_3|', value: `${fmt(a3Mag, 1)} m/s²` },
      ],
      unknowns: [
        {
          id: 'x3_brake',
          label: 'Distancia de frenado',
          symbol: 'x_3',
          inputType: 'scalar',
          expectedValue: roundTo(x3, 2),
          unit: 'm',
          tolerancePercent: 2.0,
        },
        {
          id: 't2_cruise',
          label: 'Tiempo en fase de crucero',
          symbol: 't_2',
          inputType: 'scalar',
          expectedValue: roundTo(t2, 2),
          unit: 's',
          tolerancePercent: 2.5,
        },
      ],
      formulaIds: { kinematics: ['kin-mrua-v', 'kin-mrua-x', 'kin-mrua-v2', 'kin-mru-pos'], vectors: [] },
      hints: {
        planteamiento: 'La distancia en fase constante es la que sobra al restar arranque y frenado: $x_2 = \\Delta x_{\\text{tot}} - x_1 - x_3$.',
        estrategia: 'Halla $v_{\\text{crucero}}$, $x_1$ y $x_3 = v_{\\text{crucero}}^2 / (2|a_3|)$, luego despeja $t_2 = x_2 / v_{\\text{crucero}}$.',
        solucionPasoAPaso: [
          `$v_{\\text{crucero}} = ${fmt(vCruise, 2)}\\text{ m/s}$, $\\; x_1 = ${fmt(x1, 2)}\\text{ m}$.`,
          `$x_3 = \\frac{(${fmt(vCruise, 2)})^2}{2(${fmt(a3Mag, 1)})} = ${fmt(x3, 2)}\\text{ m}$.`,
          `$x_2 = ${fmt(xTotal, 1)} - ${fmt(x1, 2)} - ${fmt(x3, 2)} = ${fmt(x2, 2)}\\text{ m} \\implies t_2 = \\frac{${fmt(x2, 2)}}{${fmt(vCruise, 2)}} = ${fmt(t2, 2)}\\text{ s}$.`,
        ],
        comprobacion: `$x_1 + x_3 < \\Delta x_{\\text{tot}}$ y $t_2 > 0$.`,
      },
    };
  },
};

/**
 * Arquetipo K1D4 — Tiempo de Reacción y Distancia de Frenado.
 */
export const K1D4Archetype: ArchetypeDefinition = {
  id: 'K1D4',
  code: 'K1D4',
  title: 'Tiempo de reacción y distancia de frenado',
  section: 'kinematics',
  domain: 'kinematics-1d',
  difficulty: 2,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 604).int(0, 2);
    const rng = new SeededRandom(seed, 604 + variantIndex);

    const v0Kmh = rng.step(54, 126, 9);
    const v0 = v0Kmh * KMH_TO_MS;
    const tr = rng.step(0.5, 1.0, 0.1);
    const aBrake = rng.step(4.0, 8.0, 0.5);

    const dReact = v0 * tr;
    const dBrake = (v0 * v0) / (2 * aBrake);
    const dTotal = dReact + dBrake;

    if (variantIndex === 0) {
      return {
        id: `K1D4-v0-s${seed}`,
        archetypeId: 'K1D4',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 2,
        title: 'Distancia total de detención (reacción + frenado)',
        statement: `Un conductor viaja a $${v0Kmh}\\text{ km/h}$ cuando ve un obstáculo en la vía. Si su tiempo de reacción es $t_r = ${fmt(tr, 1)}\\text{ s}$ y al pisar el freno el vehículo desacelera uniformemente a razón de $${fmt(aBrake, 1)}\\text{ m/s}^2$ hasta parar, calcula: (a) la distancia recorrida durante el tiempo de reacción y (b) la distancia total de detención.`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'v_0', value: `${fmt(v0, 2)} m/s`, conversionNote: `${v0Kmh} km/h ÷ 3.6 = ${fmt(v0, 2)} m/s` },
          { symbol: 't_r', value: `${fmt(tr, 1)} s (MRU)` },
          { symbol: 'a_{\\text{freno}}', value: `-${fmt(aBrake, 1)} m/s²` },
          { symbol: 'v_f', value: '0 m/s', isImplicit: true },
        ],
        unknowns: [
          {
            id: 'd_react',
            label: 'Distancia durante reacción',
            symbol: 'd_r',
            inputType: 'scalar',
            expectedValue: roundTo(dReact, 2),
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 'd_total',
            label: 'Distancia total de detención',
            symbol: 'd_{\\text{tot}}',
            inputType: 'scalar',
            expectedValue: roundTo(dTotal, 2),
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mru-pos', 'kin-mrua-v2'], vectors: ['conv-units'] },
        hints: {
          planteamiento: 'Mientras reacciona ($t_r$), el coche NO frena aún: avanza en MRU a $v_0$. Luego empieza la fase de frenado (MRUA).',
          estrategia: 'Convierte $v_0$ a $\\text{m/s}$, calcula $d_r = v_0 t_r$ y suma $d_{\\text{freno}} = v_0^2 / (2|a|)$.',
          solucionPasoAPaso: [
            `$v_0 = \\frac{${v0Kmh}}{3.6} = ${fmt(v0, 2)}\\text{ m/s}$.`,
            `Reacción (MRU): $d_r = ${fmt(v0, 2)} \\times ${fmt(tr, 1)} = ${fmt(dReact, 2)}\\text{ m}$.`,
            `Frenado (MRUA): $d_{\\text{freno}} = \\frac{(${fmt(v0, 2)})^2}{2(${fmt(aBrake, 1)})} = ${fmt(dBrake, 2)}\\text{ m} \\implies d_{\\text{tot}} = ${fmt(dTotal, 2)}\\text{ m}$.`,
          ],
          comprobacion: `$d_{\\text{tot}} > d_r$ (${fmt(dTotal, 1)} > ${fmt(dReact, 1)} m) y órdenes de magnitud realistas en carretera.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Garantizar dReact < D < dTotal para que el frenado empiece antes del obstáculo pero impacte con v > 0
      const availFraction = rng.step(0.5, 0.8, 0.05);
      const obstacleDist = roundTo(dReact + availFraction * dBrake, 1);
      const dRemainingForBrake = obstacleDist - dReact;
      const vImpact = roundTo(Math.sqrt(v0 * v0 - 2 * aBrake * dRemainingForBrake), 2);
      const aMinNoCrash = roundTo((v0 * v0) / (2 * dRemainingForBrake), 2);

      return {
        id: `K1D4-v1-s${seed}`,
        archetypeId: 'K1D4',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 3,
        title: 'Velocidad de impacto y desaceleración crítica',
        statement: `Un vehículo viaja a $${v0Kmh}\\text{ km/h}$ cuando su conductor detecta una barrera a $D = ${fmt(obstacleDist, 1)}\\text{ m}$ de distancia. Tarda $t_r = ${fmt(tr, 1)}\\text{ s}$ en reaccionar y frena con desaceleración de $${fmt(aBrake, 1)}\\text{ m/s}^2$, lo cual no basta para detenerse a tiempo. Calcula: (a) la rapidez con que impacta la barrera (en $\\text{m/s}$) y (b) la desaceleración mínima $|a_{\\min}|$ que habría evitado el choque.`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'v_0', value: `${fmt(v0, 2)} m/s`, conversionNote: `${v0Kmh} km/h ÷ 3.6` },
          { symbol: 'D', value: `${fmt(obstacleDist, 1)} m` },
          { symbol: 't_r', value: `${fmt(tr, 1)} s` },
          { symbol: '|a|', value: `${fmt(aBrake, 1)} m/s²` },
        ],
        unknowns: [
          {
            id: 'v_impact',
            label: 'Rapidez de impacto',
            symbol: 'v_{\\text{imp}}',
            inputType: 'scalar',
            expectedValue: vImpact,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'a_min_stop',
            label: 'Desaceleración mínima para evitar choque',
            symbol: '|a_{\\min}|',
            inputType: 'scalar',
            expectedValue: aMinNoCrash,
            unit: 'm/s²',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mru-pos', 'kin-mrua-v2'], vectors: ['conv-units'] },
        hints: {
          planteamiento: 'La distancia útil de frenado antes de tocar la barrera NO es $D$, sino $\\Delta x_{\\text{útil}} = D - v_0 t_r$.',
          estrategia: 'Aplica $v_{\\text{imp}}^2 = v_0^2 - 2|a|\\Delta x_{\\text{útil}}$, y para evitar el choque impón $v_f = 0$ en $\\Delta x_{\\text{útil}}$.',
          solucionPasoAPaso: [
            `Distancia de reacción: $d_r = ${fmt(dReact, 2)}\\text{ m}$; distancia restante para frenar: $\\Delta x_{\\text{útil}} = ${fmt(obstacleDist, 1)} - ${fmt(dReact, 2)} = ${fmt(dRemainingForBrake, 2)}\\text{ m}$.`,
            `$v_{\\text{imp}} = \\sqrt{(${fmt(v0, 2)})^2 - 2(${fmt(aBrake, 1)})(${fmt(dRemainingForBrake, 2)})} = ${fmt(vImpact, 2)}\\text{ m/s}$.`,
            `$|a_{\\min}| = \\frac{(${fmt(v0, 2)})^2}{2(${fmt(dRemainingForBrake, 2)})} = ${fmt(aMinNoCrash, 2)}\\text{ m/s}^2$.`,
          ],
          comprobacion: `Como $|a| = ${fmt(aBrake, 1)} < |a_{\\min}| = ${fmt(aMinNoCrash, 2)}$, el choque es inevitable y $0 < v_{\\text{imp}} < v_0$.`,
        },
      };
    }

    // Variante 2: Velocidad máxima permitida en zona escolar para distancia fija D
    const distSchool = rng.step(28, 60, 4);
    // Ecuación: (1/(2a)) v^2 + tr v - D = 0
    const vMaxMs = solvePositiveQuadraticRoot(1 / (2 * aBrake), tr, -distSchool) ?? 10;
    const vMaxKmh = roundTo(vMaxMs * MS_TO_KMH, 2);

    return {
      id: `K1D4-v2-s${seed}`,
      archetypeId: 'K1D4',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-1d',
      difficulty: 3,
      title: 'Rapidez máxima permitida para detenerse en distancia fija',
      statement: `En una zona escolar con distancia de visibilidad $D = ${distSchool}\\text{ m}$, un conductor estándar tiene tiempo de reacción $t_r = ${fmt(tr, 1)}\\text{ s}$ y capacidad máxima de frenado $|a| = ${fmt(aBrake, 1)}\\text{ m/s}^2$. Determina la rapidez límite máxima (en $\\text{km/h}$) para poder detenerse justo dentro de los $${distSchool}\\text{ m}$.`,
      usesVectors: false,
      requiresUnitConversion: true,
      givenData: [
        { symbol: 'D_{\\text{máx}}', value: `${distSchool} m` },
        { symbol: 't_r', value: `${fmt(tr, 1)} s` },
        { symbol: '|a|', value: `${fmt(aBrake, 1)} m/s²` },
      ],
      unknowns: [
        {
          id: 'v_max_school_kmh',
          label: 'Rapidez máxima permitida (km/h)',
          symbol: 'v_{\\text{máx}}',
          inputType: 'scalar',
          expectedValue: vMaxKmh,
          unit: 'km/h',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-mru-pos', 'kin-mrua-v2'], vectors: ['conv-units'] },
      hints: {
        planteamiento: 'Plantea la suma de distancias $v t_r + \\frac{v^2}{2|a|} = D$: queda una ecuación cuadrática en $v$ (en $\\text{m/s}$).',
        estrategia: 'Resuelve $\\frac{1}{2|a|}v^2 + t_r v - D = 0$ tomando la raíz positiva y conviértela multiplicando por $3.6$.',
        solucionPasoAPaso: [
          `$\\frac{1}{${2 * aBrake}}v^2 + ${fmt(tr, 1)}v - ${distSchool} = 0$.`,
          `Raíz positiva: $v = ${fmt(vMaxMs, 2)}\\text{ m/s}$.`,
          `En $\\text{km/h}$: $v_{\\text{máx}} = ${fmt(vMaxMs, 2)} \\times 3.6 = ${fmt(vMaxKmh, 2)}\\text{ km/h}$.`,
        ],
        comprobacion: `A ${fmt(vMaxKmh, 1)} km/h, $d_r + d_{\\text{freno}} = ${distSchool}\\text{ m}$.`,
      },
    };
  },
};

/**
 * Arquetipo K1D5 — Persecución y Encuentro (Dos Móviles).
 */
export const K1D5Archetype: ArchetypeDefinition = {
  id: 'K1D5',
  code: 'K1D5',
  title: 'Persecución y encuentro de dos móviles',
  section: 'kinematics',
  domain: 'kinematics-1d',
  difficulty: 3,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 605).int(0, 2);
    const rng = new SeededRandom(seed, 605 + variantIndex);

    if (variantIndex === 0) {
      const vSKmh = rng.step(72, 126, 9);
      const vS = vSKmh * KMH_TO_MS;
      const aP = rng.step(2.0, 4.5, 0.5);
      const tDelay = rng.step(1.0, 4.0, 1.0);
      // En t > tDelay (origen cuando infractor pasa frente a patrulla): 0.5 * aP * (t - tDelay)^2 = vS * t
      // Sea tau = t - tDelay: 0.5 aP tau^2 - vS tau - vS*tDelay = 0
      const tau = solvePositiveQuadraticRoot(0.5 * aP, -vS, -vS * tDelay) ?? 10;
      const tCatch = roundTo(tDelay + tau, 2);
      const xCatch = roundTo(vS * tCatch, 1);

      return {
        id: `K1D5-v0-s${seed}`,
        archetypeId: 'K1D5',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 3,
        title: 'Persecución con retraso de reacción',
        statement: `Un infractor pasa frente a una patrulla estacionada a rapidez constante de $${vSKmh}\\text{ km/h}$. La patrulla tarda $t_{\\text{delay}} = ${fmt(tDelay, 0)}\\text{ s}$ en reaccionar y luego arranca del reposo con aceleración constante $a_P = ${fmt(aP, 1)}\\text{ m/s}^2$. Calcula: (a) el tiempo $t$ transcurrido desde que pasó el infractor hasta el alcance y (b) la distancia recorrida desde la patrulla hasta el punto de encuentro.`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'v_S', value: `${fmt(vS, 2)} m/s`, conversionNote: `${vSKmh} km/h ÷ 3.6 = ${fmt(vS, 2)} m/s` },
          { symbol: 'a_P', value: `${fmt(aP, 1)} m/s² (tras ${fmt(tDelay, 0)} s)` },
          { symbol: 'v_{0P}', value: '0 m/s', isImplicit: true },
        ],
        unknowns: [
          {
            id: 't_catch',
            label: 'Tiempo total hasta el alcance',
            symbol: 't_{\\text{enc}}',
            inputType: 'scalar',
            expectedValue: tCatch,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'x_catch',
            label: 'Distancia al encuentro',
            symbol: 'x_{\\text{enc}}',
            inputType: 'scalar',
            expectedValue: xCatch,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mru-pos', 'kin-mrua-x'], vectors: ['conv-units'] },
        hints: {
          planteamiento: 'Igualando posiciones desde el instante $t=0$ en que el infractor cruza la patrulla: $x_S(t) = v_S t$ y $x_P(t) = \\frac{1}{2}a_P (t - t_{\\text{delay}})^2$ para $t \\ge t_{\\text{delay}}$.',
          estrategia: 'Haz $\\tau = t - t_{\\text{delay}}$ y resuelve $\\frac{1}{2}a_P \\tau^2 - v_S\\tau - v_S t_{\\text{delay}} = 0$.',
          solucionPasoAPaso: [
            `Ecuación de encuentro: $\\frac{1}{2}(${fmt(aP, 1)})\\tau^2 - ${fmt(vS, 2)}\\tau - ${fmt(vS * tDelay, 2)} = 0$.`,
            `Raíz positiva: $\\tau = ${fmt(tau, 2)}\\text{ s} \\implies t_{\\text{enc}} = ${fmt(tDelay, 0)} + ${fmt(tau, 2)} = ${fmt(tCatch, 2)}\\text{ s}$.`,
            `$x_{\\text{enc}} = v_S t_{\\text{enc}} = ${fmt(vS, 2)}(${fmt(tCatch, 2)}) = ${fmt(xCatch, 1)}\\text{ m}$.`,
          ],
          comprobacion: `Comprueba: $0.5(${fmt(aP, 1)})(${fmt(tau, 2)})^2 \\approx ${fmt(xCatch, 1)}\\text{ m}$.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Patrulla con velocidad tope vMax > vS
      const vSKmh = rng.step(72, 108, 9);
      const vS = vSKmh * KMH_TO_MS;
      const vMaxKmh = vSKmh + rng.step(36, 54, 9);
      const vMax = vMaxKmh * KMH_TO_MS;
      const aP = rng.step(2.5, 4.0, 0.5);
      const tDelay = rng.step(2, 4, 1);

      const tAcc = vMax / aP;
      const xAcc = 0.5 * aP * tAcc * tAcc;
      // En t = tDelay + tAcc, el infractor va delante si vS*(tDelay+tAcc) > xAcc (se cumple siempre aquí: compruébalo)
      const tAtTop = tDelay + tAcc;
      const xSAtTop = vS * tAtTop;
      const gapRemaining = Math.max(20, xSAtTop - xAcc);
      // Asegurar gap consistente ajustando xSAtTop si aP es muy alta
      const finalT =
        xSAtTop > xAcc
          ? roundTo(tAtTop + gapRemaining / (vMax - vS), 2)
          : roundTo(tDelay + (solvePositiveQuadraticRoot(0.5 * aP, -vS, -vS * tDelay) ?? 8), 2);
      const xCatch = roundTo(vS * finalT, 1);
      const reachedTop = xSAtTop > xAcc;

      return {
        id: `K1D5-v1-s${seed}`,
        archetypeId: 'K1D5',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 3,
        title: 'Persecución con aceleración limitada a velocidad tope',
        statement: `Un vehículo huye a rapidez constante de $${vSKmh}\\text{ km/h}$. Una patrulla arranca del reposo $t_{\\text{delay}} = ${tDelay}\\text{ s}$ después, acelera a $a_P = ${fmt(aP, 1)}\\text{ m/s}^2$ hasta alcanzar su velocidad máxima de $${vMaxKmh}\\text{ km/h}$, y a partir de allí continúa con rapidez constante hasta darle alcance. Calcula el tiempo total desde el cruce inicial y la distancia de captura.`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'v_S', value: `${fmt(vS, 2)} m/s (${vSKmh} km/h)` },
          { symbol: 'v_{\\text{tope}, P}', value: `${fmt(vMax, 2)} m/s (${vMaxKmh} km/h)` },
          { symbol: 'a_P', value: `${fmt(aP, 1)} m/s² (tras ${tDelay} s)` },
        ],
        unknowns: [
          {
            id: 't_catch_cap',
            label: 'Tiempo total hasta la captura',
            symbol: 't_{\\text{enc}}',
            inputType: 'scalar',
            expectedValue: finalT,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'x_catch_cap',
            label: 'Distancia total de captura',
            symbol: 'x_{\\text{enc}}',
            inputType: 'scalar',
            expectedValue: xCatch,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mrua-v', 'kin-mrua-x', 'kin-mru-pos'], vectors: ['conv-units'] },
        hints: {
          planteamiento: 'Primero verifica si la patrulla ya alcanzó al infractor antes de llegar a su velocidad tope o si entra en fase de MRU a $v_{\\text{tope}}$.',
          estrategia: `Calcula $t_{\\text{acel}} = v_{\\text{tope}}/a_P$ y compara $x_P(t_{\\text{delay}} + t_{\\text{acel}})$ con $x_S(t_{\\text{delay}} + t_{\\text{acel}})$. Luego cierra la brecha con rapidez relativa $v_{\\text{tope}} - v_S$.`,
          solucionPasoAPaso: [
            `$t_{\\text{acel}} = \\frac{${fmt(vMax, 2)}}{${fmt(aP, 1)}} = ${fmt(tAcc, 2)}\\text{ s}$, recorriendo $x_{\\text{acel}} = ${fmt(xAcc, 1)}\\text{ m}$.`,
            reachedTop
              ? `En $t = ${fmt(tAtTop, 2)}\\text{ s}$, el infractor está en ${fmt(xSAtTop, 1)} m (brecha de ${fmt(xSAtTop - xAcc, 1)} m). Tiempo adicional: $\\Delta t = \\frac{${fmt(xSAtTop - xAcc, 1)}}{${fmt(vMax - vS, 2)}}$.`
              : `Lo alcanza aún durante la fase de aceleración antes de llegar al tope.`,
            `Resultado final: $t_{\\text{enc}} = ${fmt(finalT, 2)}\\text{ s}$, $\\; x_{\\text{enc}} = ${fmt(xCatch, 1)}\\text{ m}$.`,
          ],
          comprobacion: `Comprueba que $t_{\\text{enc}} > t_{\\text{delay}}$ y que $v_{\\text{tope}} > v_S$ garantiza el alcance.`,
        },
      };
    }

    // Variante 2: Dos instantes con separación d específica (sin retraso, 2 raíces reales positivas)
    const vS = rng.step(16, 28, 2);
    const aP = rng.step(2.0, 4.0, 0.5);
    const maxGap = (vS * vS) / (2 * aP);
    const sepD = roundTo(maxGap * rng.pick([0.48, 0.56, 0.64]), 1);
    const roots = solveQuadratic(0.5 * aP, -vS, sepD);
    const t1 = roundTo(roots[0], 2);
    const t2 = roundTo(roots[1], 2);

    return {
      id: `K1D5-v2-s${seed}`,
      archetypeId: 'K1D5',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-1d',
      difficulty: 3,
      title: 'Dos instantes en que la separación toma un valor d',
      statement: `En $t = 0$, un móvil S pasa por el origen con rapidez constante $v_S = ${vS}\\text{ m/s}$. En ese mismo instante, un móvil P arranca del reposo desde el origen con aceleración constante $a_P = ${fmt(aP, 1)}\\text{ m/s}^2$. Antes de que P alcance a S, existen dos instantes en que S adelanta a P exactamente por $d = ${fmt(sepD, 1)}\\text{ m}$. Halla ambos instantes $t_1 < t_2$.`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'v_S', value: `${vS} m/s (MRU)` },
        { symbol: 'a_P', value: `${fmt(aP, 1)} m/s² (v_0P = 0)` },
        { symbol: 'x_S - x_P', value: `${fmt(sepD, 1)} m` },
      ],
      unknowns: [
        {
          id: 't1_gap',
          label: 'Primer instante (menor)',
          symbol: 't_1',
          inputType: 'scalar',
          expectedValue: t1,
          unit: 's',
          tolerancePercent: 2.5,
        },
        {
          id: 't2_gap',
          label: 'Segundo instante (mayor)',
          symbol: 't_2',
          inputType: 'scalar',
          expectedValue: t2,
          unit: 's',
          tolerancePercent: 2.5,
        },
      ],
      formulaIds: { kinematics: ['kin-mru-pos', 'kin-mrua-x'], vectors: [] },
      hints: {
        planteamiento: 'Impón la condición $x_S(t) - x_P(t) = d > 0$: mientras S va más rápido la brecha crece; cuando $v_P > v_S$, la brecha vuelve a disminuir pasando por $d$ una segunda vez.',
        estrategia: `Resuelve la cuadrática $\\frac{1}{2}a_P t^2 - v_S t + d = 0$ y conserva ambas raíces positivas.`,
        solucionPasoAPaso: [
          `$\\frac{1}{2}(${fmt(aP, 1)})t^2 - ${vS}t + ${fmt(sepD, 1)} = 0$.`,
          `Fórmula cuadrática: $t_1 = ${fmt(t1, 2)}\\text{ s}$ (mientras la brecha crece) y $t_2 = ${fmt(t2, 2)}\\text{ s}$ (cuando P ya acorta distancia).`,
        ],
        comprobacion: `Observa que $t_1 + t_2 = 2v_S / a_P = ${fmt((2 * vS) / aP, 2)}\\text{ s}$, que es el instante de alcance.`,
      },
    };
  },
};

/**
 * Arquetipo K1D6 — Trenes / Móviles con Longitud Finita.
 */
export const K1D6Archetype: ArchetypeDefinition = {
  id: 'K1D6',
  code: 'K1D6',
  title: 'Trenes y móviles con longitud finita',
  section: 'kinematics',
  domain: 'kinematics-1d',
  difficulty: 3,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 606).int(0, 2);
    const rng = new SeededRandom(seed, 606 + variantIndex);

    const l1 = rng.step(120, 280, 20);
    const l2 = rng.step(140, 320, 20);
    const d0 = rng.step(400, 1400, 100);

    if (variantIndex === 0) {
      const v1Kmh = rng.step(54, 108, 9);
      const v2Kmh = rng.step(36, 90, 9);
      const v1 = v1Kmh * KMH_TO_MS;
      const v2 = v2Kmh * KMH_TO_MS;

      const tMeetCabins = d0 / (v1 + v2);
      const dist1Cabins = roundTo(v1 * tMeetCabins, 2);
      const tCrossFull = roundTo((l1 + l2) / (v1 + v2), 2);

      return {
        id: `K1D6-v0-s${seed}`,
        archetypeId: 'K1D6',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 2,
        title: 'Cruce completo de dos trenes en vías paralelas',
        statement: `Dos trenes de longitudes $L_1 = ${l1}\\text{ m}$ y $L_2 = ${l2}\\text{ m}$ viajan en sentidos opuestos sobre vías paralelas a rapideces constantes $v_1 = ${v1Kmh}\\text{ km/h}$ y $v_2 = ${v2Kmh}\\text{ km/h}$. Cuando sus locomotoras frontales están separadas $D_0 = ${d0}\\text{ m}$, calcula: (a) la distancia recorrida por el tren 1 hasta encontrarse las cabinas y (b) el tiempo que transcurre desde ese contacto frontal hasta que sus últimos vagones se separan por completo.`,
        usesVectors: false,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'L_1, L_2', value: `${l1} m, ${l2} m` },
          { symbol: 'D_0', value: `${d0} m` },
          { symbol: 'v_1, v_2', value: `${fmt(v1, 2)} m/s, ${fmt(v2, 2)} m/s`, conversionNote: 'km/h ÷ 3.6' },
        ],
        unknowns: [
          {
            id: 'dist1_meet',
            label: 'Distancia avanzada por tren 1 hasta encuentro',
            symbol: 'x_1',
            inputType: 'scalar',
            expectedValue: dist1Cabins,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 't_cross_trains',
            label: 'Tiempo de cruce completo (cola con cola)',
            symbol: 't_{\\text{cruce}}',
            inputType: 'scalar',
            expectedValue: tCrossFull,
            unit: 's',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mru-pos'], vectors: ['conv-units'] },
        hints: {
          planteamiento: 'No trates los trenes como partículas puntuales al cruzarse: desde que se tocan los frentes hasta que se separan las colas, la distancia relativa cubierta es $L_1 + L_2$.',
          estrategia: 'Halla $t_{\\text{enc}} = D_0/(v_1+v_2)$ para las cabinas y $t_{\\text{cruce}} = (L_1+L_2)/(v_1+v_2)$ para el cruce de longitudes.',
          solucionPasoAPaso: [
            `Rapidez relativa de acercamiento: $v_{\\text{rel}} = ${fmt(v1 + v2, 2)}\\text{ m/s}$.`,
            `$t_{\\text{enc}} = \\frac{${d0}}{${fmt(v1 + v2, 2)}} = ${fmt(tMeetCabins, 2)}\\text{ s} \\implies x_1 = ${fmt(dist1Cabins, 2)}\\text{ m}$.`,
            `$t_{\\text{cruce}} = \\frac{${l1} + ${l2}}{${fmt(v1 + v2, 2)}} = ${fmt(tCrossFull, 2)}\\text{ s}$.`,
          ],
          comprobacion: `Comprueba $x_1 < D_0$ (${fmt(dist1Cabins, 1)} < ${d0} m).`,
        },
      };
    }

    if (variantIndex === 1) {
      const a1 = rng.step(0.6, 1.8, 0.2);
      const a2 = rng.step(0.8, 2.0, 0.2);
      const tCabins = roundTo(Math.sqrt((2 * d0) / (a1 + a2)), 2);
      const tFullFromZero = roundTo(Math.sqrt((2 * (d0 + l1 + l2)) / (a1 + a2)), 2);

      return {
        id: `K1D6-v1-s${seed}`,
        archetypeId: 'K1D6',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-1d',
        difficulty: 3,
        title: 'Trenes acelerando desde el reposo hacia el encuentro',
        statement: `Dos trenes de longitudes $L_1 = ${l1}\\text{ m}$ y $L_2 = ${l2}\\text{ m}$, con sus frentes separados inicialmente $D_0 = ${d0}\\text{ m}$, parten simultáneamente del reposo uno hacia el otro en vías paralelas con aceleraciones constantes $a_1 = ${fmt(a1, 1)}\\text{ m/s}^2$ y $a_2 = ${fmt(a2, 1)}\\text{ m/s}^2$. Calcula desde $t = 0$: (a) el instante en que se cruzan sus cabinas frontales y (b) el instante en que terminan de cruzarse por completo (cola con cola).`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'L_1, L_2', value: `${l1} m, ${l2} m` },
          { symbol: 'D_0', value: `${d0} m` },
          { symbol: 'a_1, a_2', value: `${fmt(a1, 1)} m/s², ${fmt(a2, 1)} m/s² (reposo)` },
        ],
        unknowns: [
          {
            id: 't_cabins_acc',
            label: 'Instante de encuentro de cabinas',
            symbol: 't_{\\text{cab}}',
            inputType: 'scalar',
            expectedValue: tCabins,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 't_full_acc',
            label: 'Instante de separación total',
            symbol: 't_{\\text{tot}}',
            inputType: 'scalar',
            expectedValue: tFullFromZero,
            unit: 's',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-mrua-x'], vectors: [] },
        hints: {
          planteamiento: 'Para que se separen las colas desde el instante inicial, la suma de desplazamientos $\\Delta x_1 + |\\Delta x_2|$ debe ser $D_0 + L_1 + L_2$.',
          estrategia: 'Plantea $\\frac{1}{2}(a_1+a_2)t^2 = D_0$ para cabinas y $\\frac{1}{2}(a_1+a_2)t^2 = D_0 + L_1 + L_2$ para cruce completo.',
          solucionPasoAPaso: [
            `$t_{\\text{cab}} = \\sqrt{\\frac{2(${d0})}{${fmt(a1 + a2, 1)}}} = ${fmt(tCabins, 2)}\\text{ s}$.`,
            `$t_{\\text{tot}} = \\sqrt{\\frac{2(${d0 + l1 + l2})}{${fmt(a1 + a2, 1)}}} = ${fmt(tFullFromZero, 2)}\\text{ s}$.`,
          ],
          comprobacion: `Lógicamente $t_{\\text{tot}} > t_{\\text{cab}}$.`,
        },
      };
    }

    // Variante 2: Adelantamiento en el mismo sentido
    const vSlowKmh = rng.step(36, 72, 9);
    const vFastKmh = vSlowKmh + rng.step(36, 54, 9);
    const vSlow = vSlowKmh * KMH_TO_MS;
    const vFast = vFastKmh * KMH_TO_MS;
    const gap0 = rng.step(80, 260, 20);
    const totalRelDist = gap0 + l1 + l2;
    const tOvertake = roundTo(totalRelDist / (vFast - vSlow), 2);
    const distFast = roundTo(vFast * tOvertake, 1);

    return {
      id: `K1D6-v2-s${seed}`,
      archetypeId: 'K1D6',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-1d',
      difficulty: 3,
      title: 'Rebase completo entre dos trenes en el mismo sentido',
      statement: `Un tren expreso de longitud $L_1 = ${l1}\\text{ m}$ viaja a $${vFastKmh}\\text{ km/h}$ detrás de un tren de carga de longitud $L_2 = ${l2}\\text{ m}$ que avanza en el mismo sentido por una vía paralela a $${vSlowKmh}\\text{ km/h}$. En $t = 0$, la trompa del expreso está a $D_0 = ${gap0}\\text{ m}$ detrás de la cola del tren de carga. Calcula el tiempo que tarda el expreso en rebasarlo por completo y la distancia que avanza el expreso en ese lapso.`,
      usesVectors: false,
      requiresUnitConversion: true,
      givenData: [
        { symbol: 'L_1, L_2', value: `${l1} m, ${l2} m` },
        { symbol: 'D_0', value: `${gap0} m (trompa 1 a cola 2)` },
        { symbol: 'v_1, v_2', value: `${fmt(vFast, 2)} m/s, ${fmt(vSlow, 2)} m/s` },
      ],
      unknowns: [
        {
          id: 't_overtake',
          label: 'Tiempo hasta completar el rebase',
          symbol: 't_{\\text{rebase}}',
          inputType: 'scalar',
          expectedValue: tOvertake,
          unit: 's',
          tolerancePercent: 2.0,
        },
        {
          id: 'x_fast',
          label: 'Distancia avanzada por el expreso',
          symbol: 'x_{\\text{expreso}}',
          inputType: 'scalar',
          expectedValue: distFast,
          unit: 'm',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-mru-pos'], vectors: ['conv-units'] },
      hints: {
        planteamiento: 'Para que la cola del tren rápido supere por completo a la trompa del tren lento, la ventaja relativa neta necesaria es $D_0 + L_1 + L_2$.',
        estrategia: 'Usa rapidez relativa $v_1 - v_2$: $t = \\frac{D_0 + L_1 + L_2}{v_1 - v_2}$, y luego $x_1 = v_1 t$.',
        solucionPasoAPaso: [
          `Distancia relativa: $D_{\\text{rel}} = ${gap0} + ${l1} + ${l2} = ${totalRelDist}\\text{ m}$; rapidez relativa: ${fmt(vFast - vSlow, 2)}\\text{ m/s}$.`,
          `$t_{\\text{rebase}} = \\frac{${totalRelDist}}{${fmt(vFast - vSlow, 2)}} = ${fmt(tOvertake, 2)}\\text{ s}$.`,
          `$x_{\\text{expreso}} = ${fmt(vFast, 2)}(${fmt(tOvertake, 2)}) = ${fmt(distFast, 1)}\\text{ m}$.`,
        ],
        comprobacion: `Comprueba: $x_1 - x_2 = (${fmt(vFast - vSlow, 2)})(${fmt(tOvertake, 2)}) = ${totalRelDist}\\text{ m}$.`,
      },
    };
  },
};

/** Arquetipos de Cinemática 1D (K1D1–K1D6). */
export const KINEMATICS_1D_ARCHETYPES: ArchetypeDefinition[] = [
  K1D1Archetype,
  K1D2Archetype,
  K1D3Archetype,
  K1D4Archetype,
  K1D5Archetype,
  K1D6Archetype,
];
