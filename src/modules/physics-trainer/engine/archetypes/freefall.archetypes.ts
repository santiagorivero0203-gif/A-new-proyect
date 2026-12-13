/**
 * @file freefall.archetypes.ts
 * @description Arquetipos FF1–FF6 de Caída Libre y Tiro Vertical (Tipler & Mosca, Cap. 2).
 * Convención: eje +y hacia arriba, g = 9.81 m/s² siempre positivo (`usesVectors: false`).
 */

import { G_SI, KMH_TO_MS, SPEED_OF_SOUND } from '../../constants.ts';
import {
  fmt,
  roundTo,
  solvePositiveQuadraticRoot,
  solveQuadratic,
} from '../mathUtils.ts';
import { SeededRandom } from '../prng.ts';
import type { ArchetypeDefinition, GeneratedProblem } from '../../types.ts';

/**
 * Arquetipo FF1 — Lanzamiento Vertical Simétrico.
 */
export const FF1Archetype: ArchetypeDefinition = {
  id: 'FF1',
  code: 'FF1',
  title: 'Lanzamiento vertical simétrico y paso doble por cota h',
  section: 'kinematics',
  domain: 'free-fall',
  difficulty: 1,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 701).int(0, 2);
    const rng = new SeededRandom(seed, 701 + variantIndex);

    const v0 = rng.step(14, 38, 2);
    const tUp = roundTo(v0 / G_SI, 2);
    const hMax = roundTo((v0 * v0) / (2 * G_SI), 2);
    const tTotal = roundTo((2 * v0) / G_SI, 2);

    if (variantIndex === 0) {
      return {
        id: `FF1-v0-s${seed}`,
        archetypeId: 'FF1',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 1,
        title: 'Tiempo de subida y altura máxima vertical',
        statement: `Se lanza una pelota verticalmente hacia arriba desde el suelo con rapidez inicial $v_{0y} = +${v0}\\text{ m/s}$ ($g = ${G_SI}\\text{ m/s}^2$). Calcula: (a) el tiempo que tarda en alcanzar la altura máxima y (b) dicha altura máxima $h_{\\max}$ respecto al punto de lanzamiento.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_{0y}', value: `+${v0} m/s` },
          { symbol: 'v_{y,\\text{cima}}', value: '0 m/s', isImplicit: true },
          { symbol: 'a_y', value: `-${G_SI} m/s²`, isImplicit: true },
        ],
        unknowns: [
          {
            id: 't_up',
            label: 'Tiempo de subida',
            symbol: 't_{\\text{subida}}',
            inputType: 'scalar',
            expectedValue: tUp,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'h_max',
            label: 'Altura máxima',
            symbol: 'h_{\\max}',
            inputType: 'scalar',
            expectedValue: hMax,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-v', 'kin-ff-v2', 'kin-ff-y'], vectors: [] },
        hints: {
          planteamiento: 'Con el eje $+y$ apuntando hacia arriba, $a_y = -g = -9.81\\text{ m/s}^2$ en todo instante y en el punto más alto $v_y = 0$.',
          estrategia: 'Usa $v_y = v_{0y} - gt$ para hallar $t_{\\text{subida}}$ y $v_y^2 = v_{0y}^2 - 2g\\Delta y$ para $h_{\\max}$.',
          solucionPasoAPaso: [
            `$0 = ${v0} - ${G_SI}\\,t_{\\text{subida}} \\implies t_{\\text{subida}} = \\frac{${v0}}{${G_SI}} = ${fmt(tUp, 2)}\\text{ s}$.`,
            `$0 = ${v0}^2 - 2(${G_SI})h_{\\max} \\implies h_{\\max} = \\frac{${v0}^2}{2(${G_SI})} = ${fmt(hMax, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Comprueba con $h_{\\max} = \\frac{1}{2}(v_{0y} + 0)t_{\\text{subida}} = ${fmt(0.5 * v0 * tUp, 2)}\\text{ m}$.`,
        },
      };
    }

    if (variantIndex === 1) {
      const tFlightGoal = roundTo(rng.step(3.0, 7.0, 0.5), 2);
      const v0Needed = roundTo((G_SI * tFlightGoal) / 2, 2);
      const hPeak = roundTo((v0Needed * v0Needed) / (2 * G_SI), 2);

      return {
        id: `FF1-v1-s${seed}`,
        archetypeId: 'FF1',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 2,
        title: 'Velocidad inicial y altura máxima desde el tiempo total de vuelo',
        statement: `Una piedra lanzada verticalmente hacia arriba desde el suelo regresa al punto de partida tras un tiempo total en el aire de $T = ${fmt(tFlightGoal, 1)}\\text{ s}$ ($g = ${G_SI}\\text{ m/s}^2$). Determina la rapidez de lanzamiento $v_{0y}$ y la altura máxima alcanzada.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'T', value: `${fmt(tFlightGoal, 1)} s` },
          { symbol: '\\Delta y', value: '0 m (vuelve al nivel inicial)', isImplicit: true },
        ],
        unknowns: [
          {
            id: 'v0y_sym',
            label: 'Rapidez inicial vertical',
            symbol: 'v_{0y}',
            inputType: 'scalar',
            expectedValue: v0Needed,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'h_peak_sym',
            label: 'Altura máxima alcanzada',
            symbol: 'h_{\\max}',
            inputType: 'scalar',
            expectedValue: hPeak,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y', 'kin-ff-v2'], vectors: [] },
        hints: {
          planteamiento: 'En trayectoria simétrica ($\\Delta y = 0$), el tiempo de subida es exactamente la mitad del tiempo total ($T/2$).',
          estrategia: 'Aplica $0 = v_{0y}T - \\frac{1}{2}gT^2$ o $v_y = 0$ en $t = T/2$. Luego halla $h_{\\max} = v_{0y}^2/(2g)$.',
          solucionPasoAPaso: [
            `$v_{0y} = \\frac{1}{2}gT = \\frac{1}{2}(${G_SI})(${fmt(tFlightGoal, 1)}) = ${fmt(v0Needed, 2)}\\text{ m/s}$.`,
            `$h_{\\max} = \\frac{(${fmt(v0Needed, 2)})^2}{2(${G_SI})} = ${fmt(hPeak, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Al volver al suelo en $T$, $v_y = -v_{0y} = -${fmt(v0Needed, 2)}\\text{ m/s}$ (misma rapidez, sentido contrario).`,
        },
      };
    }

    // Variante 2: Dos instantes al pasar por altura intermedia h < hMax
    const frac = rng.pick([0.45, 0.55, 0.65, 0.75]);
    const hTarget = roundTo(hMax * frac, 1);
    const roots = solveQuadratic(0.5 * G_SI, -v0, hTarget);
    const t1 = roundTo(roots[0], 2);
    const t2 = roundTo(roots[1], 2);

    return {
      id: `FF1-v2-s${seed}`,
      archetypeId: 'FF1',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'free-fall',
      difficulty: 2,
      title: 'Dos instantes al cruzar una altura intermedia h',
      statement: `Un cohete de juguete despega verticalmente desde el suelo con rapidez inicial $v_{0y} = +${v0}\\text{ m/s}$ en vuelo libre posterior ($g = ${G_SI}\\text{ m/s}^2$). Calcula los dos instantes $t_1 < t_2$ en los que el cohete se encuentra exactamente a una altura $h = ${fmt(hTarget, 1)}\\text{ m}$ (primero subiendo y luego cayendo).`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'v_{0y}', value: `+${v0} m/s` },
        { symbol: '\\Delta y', value: `+${fmt(hTarget, 1)} m (< h_max)` },
      ],
      unknowns: [
        {
          id: 't1_pass',
          label: 'Primer instante (subiendo)',
          symbol: 't_1',
          inputType: 'scalar',
          expectedValue: t1,
          unit: 's',
          tolerancePercent: 2.0,
        },
        {
          id: 't2_pass',
          label: 'Segundo instante (bajando)',
          symbol: 't_2',
          inputType: 'scalar',
          expectedValue: t2,
          unit: 's',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-ff-y'], vectors: [] },
      hints: {
        planteamiento: 'Toda cota por debajo de $h_{\\max}$ se atraviesa dos veces: la raíz menor $t_1$ ocurre al subir ($v_y > 0$) y la raíz mayor $t_2$ al bajar ($v_y < 0$).',
        estrategia: 'Sustituye en $\\Delta y = v_{0y}t - \\frac{1}{2}gt^2$ y resuelve la ecuación cuadrática $\\frac{1}{2}gt^2 - v_{0y}t + h = 0$.',
        solucionPasoAPaso: [
          `$4.905\\,t^2 - ${v0}t + ${fmt(hTarget, 1)} = 0$.`,
          `Raíces reales positivas: $t_1 = ${fmt(t1, 2)}\\text{ s}$ y $t_2 = ${fmt(t2, 2)}\\text{ s}$.`,
        ],
        comprobacion: `Por simetría, $\\frac{t_1 + t_2}{2} = t_{\\text{subida}} = ${fmt(tUp, 2)}\\text{ s}$ y $t_1 + t_2 = T = ${fmt(tTotal, 2)}\\text{ s}$.`,
      },
    };
  },
};

/**
 * Arquetipo FF2 — Desprendimiento desde Plataforma en Movimiento (Globo / Helicóptero / Grúa).
 */
export const FF2Archetype: ArchetypeDefinition = {
  id: 'FF2',
  code: 'FF2',
  title: 'Desprendimiento desde plataforma en movimiento',
  section: 'kinematics',
  domain: 'free-fall',
  difficulty: 2,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 702).int(0, 2);
    const rng = new SeededRandom(seed, 702 + variantIndex);

    const hInit = rng.step(28, 96, 4);
    const vPlat = rng.step(4, 14, 2);

    if (variantIndex === 0) {
      // Globo que sube -> altura máxima sobre el suelo y tiempo hasta el impacto
      const hExtra = (vPlat * vPlat) / (2 * G_SI);
      const hMaxGround = roundTo(hInit + hExtra, 2);
      // 0 = hInit + vPlat*t - 0.5*g*t^2  -> 0.5*g*t^2 - vPlat*t - hInit = 0
      const tHit = roundTo(solvePositiveQuadraticRoot(0.5 * G_SI, -vPlat, -hInit) ?? 4, 2);

      return {
        id: `FF2-v0-s${seed}`,
        archetypeId: 'FF2',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 2,
        title: 'Saco soltado desde globo aerostático en ascenso',
        statement: `Un globo aerostático asciende verticalmente a rapidez constante de $${vPlat}\\text{ m/s}$. Cuando se encuentra a una altura $H = ${hInit}\\text{ m}$ sobre el suelo, se suelta un lastre desde su borde. Calcula: (a) la altura máxima respecto al suelo que alcanza el lastre y (b) el tiempo total hasta chocar contra el suelo.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'y_0', value: `${hInit} m (sobre el suelo)` },
          { symbol: 'v_{0y}', value: `+${vPlat} m/s (hereda la velocidad del globo)`, isImplicit: true },
          { symbol: 'y_f', value: '0 m (suelo)', isImplicit: true },
        ],
        unknowns: [
          {
            id: 'h_max_ground',
            label: 'Altura máxima sobre el suelo',
            symbol: 'y_{\\max}',
            inputType: 'scalar',
            expectedValue: hMaxGround,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 't_hit_balloon',
            label: 'Tiempo hasta tocar el suelo',
            symbol: 't_{\\text{suelo}}',
            inputType: 'scalar',
            expectedValue: tHit,
            unit: 's',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-v2', 'kin-ff-y'], vectors: [] },
        hints: {
          planteamiento: 'Trampa clásica: "se suelta" NO significa $v_{0y} = 0$. Por inercia, el lastre parte con la misma velocidad $+${vPlat}\\text{ m/s}$ del globo.',
          estrategia: 'Halla el ascenso adicional $\\Delta y_{\\text{extra}} = v_{0y}^2/(2g)$ y súmalo a $H$. Para el tiempo de caída resuelve $\\Delta y = -H = v_{0y}t - \\frac{1}{2}gt^2$.',
          solucionPasoAPaso: [
            `$y_{\\max} = ${hInit} + \\frac{${vPlat}^2}{2(${G_SI})} = ${fmt(hMaxGround, 2)}\\text{ m}$.`,
            `$-${hInit} = ${vPlat}t - 4.905\\,t^2 \\implies 4.905\\,t^2 - ${vPlat}t - ${hInit} = 0$.`,
            `Raíz física positiva: $t_{\\text{suelo}} = ${fmt(tHit, 2)}\\text{ s}$.`,
          ],
          comprobacion: `Comprueba que $y_{\\max} > ${hInit}\\text{ m}$ porque sube brevemente antes de caer.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Grúa / helicóptero que DESCIENDE a rapidez constante
      const tHit = roundTo(solvePositiveQuadraticRoot(0.5 * G_SI, vPlat, -hInit) ?? 3, 2);
      const vImpact = roundTo(Math.abs(-vPlat - G_SI * tHit), 2);

      return {
        id: `FF2-v1-s${seed}`,
        archetypeId: 'FF2',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 2,
        title: 'Perno desprendido desde helicóptero en descenso',
        statement: `Un helicóptero desciende verticalmente a rapidez constante de $${vPlat}\\text{ m/s}$. Cuando pasa por una altura $H = ${hInit}\\text{ m}$, se desprende una tuerca de su patín. Calcula: (a) el tiempo que tarda la tuerca en llegar al suelo y (b) su rapidez justo antes del impacto.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\Delta y', value: `-${hInit} m` },
          { symbol: 'v_{0y}', value: `-${vPlat} m/s (desciende con el helicóptero)`, isImplicit: true },
        ],
        unknowns: [
          {
            id: 't_hit_desc',
            label: 'Tiempo hasta el impacto',
            symbol: 't_{\\text{suelo}}',
            inputType: 'scalar',
            expectedValue: tHit,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'v_imp_desc',
            label: 'Rapidez justo antes del impacto',
            symbol: '|v_y|',
            inputType: 'scalar',
            expectedValue: vImpact,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y', 'kin-ff-v', 'kin-ff-v2'], vectors: [] },
        hints: {
          planteamiento: 'Al bajar el helicóptero, la tuerca inicia ya con velocidad negativa: $v_{0y} = -' + vPlat + '\\text{ m/s}$ y sufre $\\Delta y = -' + hInit + '\\text{ m}$.',
          estrategia: 'Aplica $v_y^2 = v_{0y}^2 - 2g\\Delta y$ para hallar la rapidez final y luego despeja $t$ con $v_y = v_{0y} - gt$.',
          solucionPasoAPaso: [
            `$v_y^2 = (-${vPlat})^2 - 2(${G_SI})(-${hInit}) \\implies |v_y| = ${fmt(vImpact, 2)}\\text{ m/s}$ ($v_y = -${fmt(vImpact, 2)}\\text{ m/s}$).`,
            `$t = \\frac{${fmt(vImpact, 2)} - ${vPlat}}{${G_SI}} = ${fmt(tHit, 2)}\\text{ s}$.`,
          ],
          comprobacion: `Verifica con $-${vPlat}(${fmt(tHit, 2)}) - 4.905(${fmt(tHit, 2)})^2 \\approx -${hInit}\\text{ m}$.`,
        },
      };
    }

    // Variante 2: Helicóptero subiendo a km/h -> altura desde la que se soltó conociendo el tiempo de caída
    const vKmh = rng.step(18, 54, 9);
    const vUp = vKmh * KMH_TO_MS;
    const tFall = rng.step(3.5, 6.5, 0.5);
    const hDrop = roundTo(0.5 * G_SI * tFall * tFall - vUp * tFall, 2);
    // Garantizar hDrop > 10 m
    const safeTFall = hDrop > 12 ? tFall : tFall + 2.0;
    const safeHDrop = roundTo(0.5 * G_SI * safeTFall * safeTFall - vUp * safeTFall, 2);
    const heightHelicopterAtImpact = roundTo(safeHDrop + vUp * safeTFall, 2);

    return {
      id: `FF2-v2-s${seed}`,
      archetypeId: 'FF2',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'free-fall',
      difficulty: 3,
      title: 'Separación entre helicóptero y paquete soltado',
      statement: `Un helicóptero asciende verticalmente a rapidez constante de $${vKmh}\\text{ km/h}$. Al soltar un paquete de suministros, este tarda exactamente $t = ${fmt(safeTFall, 1)}\\text{ s}$ en tocar el suelo. Calcula: (a) la altura $H$ a la que estaba el helicóptero al soltarlo y (b) la altura a la que se encuentra el helicóptero en el instante en que el paquete toca el suelo.`,
      usesVectors: false,
      requiresUnitConversion: true,
      givenData: [
        { symbol: 'v_{0y}', value: `+${fmt(vUp, 2)} m/s`, conversionNote: `${vKmh} km/h ÷ 3.6 = ${fmt(vUp, 2)} m/s` },
        { symbol: 't', value: `${fmt(safeTFall, 1)} s` },
      ],
      unknowns: [
        {
          id: 'h_release',
          label: 'Altura del helicóptero al soltar el paquete',
          symbol: 'H',
          inputType: 'scalar',
          expectedValue: safeHDrop,
          unit: 'm',
          tolerancePercent: 2.0,
        },
        {
          id: 'h_heli_impact',
          label: 'Altura del helicóptero al momento del impacto',
          symbol: 'y_{\\text{heli}}',
          inputType: 'scalar',
          expectedValue: heightHelicopterAtImpact,
          unit: 'm',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-ff-y', 'kin-mru-pos'], vectors: ['conv-units'] },
      hints: {
        planteamiento: 'El paquete cae con aceleración $-g$ partiendo con $+v_{\\text{heli}}$, mientras el helicóptero sigue subiendo en MRU con rapidez constante $+v_{\\text{heli}}$.',
        estrategia: 'Usa $\\Delta y = -H = v_{0y}t - \\frac{1}{2}gt^2$ para hallar $H$; luego suma el ascenso del helicóptero $v_{0y}t$.',
        solucionPasoAPaso: [
          `$H = \\frac{1}{2}(${G_SI})(${fmt(safeTFall, 1)})^2 - ${fmt(vUp, 2)}(${fmt(safeTFall, 1)}) = ${fmt(safeHDrop, 2)}\\text{ m}$.`,
          `$y_{\\text{heli}} = H + v_{0y}t = ${fmt(safeHDrop, 2)} + ${fmt(vUp * safeTFall, 2)} = ${fmt(heightHelicopterAtImpact, 2)}\\text{ m}$.`,
        ],
        comprobacion: `La distancia final entre helicóptero y paquete es $\\frac{1}{2}gt^2 = ${fmt(0.5 * G_SI * safeTFall * safeTFall, 2)}\\text{ m}$.`,
      },
    };
  },
};

/**
 * Arquetipo FF3 — Ventana o Último Segundo de Caída.
 */
export const FF3Archetype: ArchetypeDefinition = {
  id: 'FF3',
  code: 'FF3',
  title: 'Ventana y último segundo de caída libre',
  section: 'kinematics',
  domain: 'free-fall',
  difficulty: 3,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 703).int(0, 2);
    const rng = new SeededRandom(seed, 703 + variantIndex);

    if (variantIndex === 0) {
      // Último segundo de caída recorre dLast -> T = dLast/g + 0.5 -> H = 0.5*g*T^2
      const tTotalTrue = rng.step(2.5, 5.5, 0.5);
      const dLast = roundTo(0.5 * G_SI * (2 * tTotalTrue - 1), 2);
      const tRecalc = dLast / G_SI + 0.5;
      const hBuilding = roundTo(0.5 * G_SI * tRecalc * tRecalc, 2);

      return {
        id: `FF3-v0-s${seed}`,
        archetypeId: 'FF3',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 3,
        title: 'Altura de un edificio desde el último segundo de caída',
        statement: `Una maceta cae desde el reposo en la azotea de un edificio. Si recorre una distancia $\\Delta y_u = ${fmt(dLast, 2)}\\text{ m}$ durante el último segundo justo antes de impactar el suelo ($g = ${G_SI}\\text{ m/s}^2$), calcula el tiempo total de caída $T$ y la altura total $H$ del edificio.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_{0y}', value: '0 m/s ("cae desde el reposo")', isImplicit: true },
          { symbol: '\\Delta y_u', value: `${fmt(dLast, 2)} m en Δt = 1.0 s` },
        ],
        unknowns: [
          {
            id: 't_total_last',
            label: 'Tiempo total de caída',
            symbol: 'T',
            inputType: 'scalar',
            expectedValue: roundTo(tRecalc, 2),
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'h_building_last',
            label: 'Altura total del edificio',
            symbol: 'H',
            inputType: 'scalar',
            expectedValue: hBuilding,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y'], vectors: [] },
        hints: {
          planteamiento: 'Compara la distancia caída en $T$ segundos menos la caída hasta $T - 1\\text{ s}$: $\\Delta y_u = \\frac{1}{2}gT^2 - \\frac{1}{2}g(T-1)^2$.',
          estrategia: 'Al desarrollar $\\frac{1}{2}g(2T - 1) = \\Delta y_u$, despejas directamente $T$ y luego $H = \\frac{1}{2}gT^2$.',
          solucionPasoAPaso: [
            `$${fmt(dLast, 2)} = \\frac{1}{2}(${G_SI})(2T - 1) \\implies T = \\frac{${fmt(dLast, 2)}}{${G_SI}} + 0.5 = ${fmt(tRecalc, 2)}\\text{ s}$.`,
            `$H = \\frac{1}{2}(${G_SI})(${fmt(tRecalc, 2)})^2 = ${fmt(hBuilding, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Distancia en $T - 1$: ${fmt(0.5 * G_SI * (tRecalc - 1) ** 2, 2)} m; diferencia con $H$: ${fmt(dLast, 2)} m.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Ventana de altura L cruzada en tw segundos -> altura de la repisa superior sobre la ventana
      const hAbove = rng.step(3.0, 14.0, 1.0);
      const winH = rng.step(1.6, 2.8, 0.2);
      const tTop = Math.sqrt((2 * hAbove) / G_SI);
      const tBot = Math.sqrt((2 * (hAbove + winH)) / G_SI);
      const tWindow = roundTo(tBot - tTop, 3);
      const vTopTrue = roundTo(winH / tWindow - 0.5 * G_SI * tWindow, 3);
      const hAboveTrue = roundTo((vTopTrue * vTopTrue) / (2 * G_SI), 2);

      return {
        id: `FF3-v1-s${seed}`,
        archetypeId: 'FF3',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 3,
        title: 'Altura por encima del borde superior de una ventana',
        statement: `Una llave cae libremente desde el reposo y pasa frente a una ventana de altura $L = ${fmt(winH, 1)}\\text{ m}$ tardando $t_v = ${fmt(tWindow, 3)}\\text{ s}$ en cruzar del borde superior al inferior. ¿Qué distancia $h_{\\text{arriba}}$ por encima del borde superior de la ventana se soltó la llave?`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'L', value: `${fmt(winH, 1)} m` },
          { symbol: 't_v', value: `${fmt(tWindow, 3)} s` },
          { symbol: 'v_0', value: '0 m/s (al soltarse)', isImplicit: true },
        ],
        unknowns: [
          {
            id: 'h_above_win',
            label: 'Altura de caída antes del borde superior',
            symbol: 'h_{\\text{arriba}}',
            inputType: 'scalar',
            expectedValue: hAboveTrue,
            unit: 'm',
            tolerancePercent: 3.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y', 'kin-ff-v2'], vectors: [] },
        hints: {
          planteamiento: 'La clave es hallar primero la rapidez $v_{\\text{sup}}$ con la que entra al borde superior de la ventana.',
          estrategia: `Usa $L = |v_{\\text{sup}}|t_v + \\frac{1}{2}gt_v^2$ en el tramo de la ventana y luego $h_{\\text{arriba}} = v_{\\text{sup}}^2 / (2g)$.`,
          solucionPasoAPaso: [
            `$|v_{\\text{sup}}| = \\frac{L}{t_v} - \\frac{1}{2}gt_v = \\frac{${fmt(winH, 1)}}{${fmt(tWindow, 3)}} - 4.905(${fmt(tWindow, 3)}) = ${fmt(vTopTrue, 2)}\\text{ m/s}$.`,
            `$h_{\\text{arriba}} = \\frac{(${fmt(vTopTrue, 2)})^2}{2(${G_SI})} = ${fmt(hAboveTrue, 2)}\\text{ m}$.`,
          ],
          comprobacion: `$h_{\\text{arriba}} > 0$ porque $|v_{\\text{sup}}| > 0$.`,
        },
      };
    }

    // Variante 2: Lanzamiento hacia abajo desde altura H + última fracción de tiempo
    const v0Down = rng.step(4, 10, 2);
    const tFall = rng.step(2.5, 4.5, 0.5);
    const heightCliff = roundTo(v0Down * tFall + 0.5 * G_SI * tFall * tFall, 2);
    const vImpact = roundTo(v0Down + G_SI * tFall, 2);
    const dFirstHalf = roundTo(v0Down * (tFall / 2) + 0.5 * G_SI * (tFall / 2) ** 2, 2);

    return {
      id: `FF3-v2-s${seed}`,
      archetypeId: 'FF3',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'free-fall',
      difficulty: 2,
      title: 'Caída con impulso inicial descendente y primera mitad del tiempo',
      statement: `Desde un puente se lanza una piedra verticalmente hacia abajo con rapidez inicial de $${v0Down}\\text{ m/s}$, tardando exactamente $T = ${fmt(tFall, 1)}\\text{ s}$ en llegar al río. Calcula: (a) la altura del puente respecto al río y (b) qué distancia descendió durante la primera mitad del tiempo de caída ($t = T/2$).`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'v_{0y}', value: `-${v0Down} m/s` },
        { symbol: 'T', value: `${fmt(tFall, 1)} s` },
      ],
      unknowns: [
        {
          id: 'h_bridge',
          label: 'Altura del puente',
          symbol: 'H',
          inputType: 'scalar',
          expectedValue: heightCliff,
          unit: 'm',
          tolerancePercent: 2.0,
        },
        {
          id: 'd_half_time',
          label: 'Distancia caída en la primera mitad del tiempo',
          symbol: 'd_{T/2}',
          inputType: 'scalar',
          expectedValue: dFirstHalf,
          unit: 'm',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-ff-y', 'kin-ff-v'], vectors: [] },
      hints: {
        planteamiento: 'Como acelera hacia abajo, la piedra recorre menos de la mitad de la altura durante la primera mitad del tiempo.',
        estrategia: 'Aplica $\\Delta y = v_{0y}t - \\frac{1}{2}gt^2$ evaluado en $t = T$ y luego en $t = T/2$.',
        solucionPasoAPaso: [
          `$H = ${v0Down}(${fmt(tFall, 1)}) + 4.905(${fmt(tFall, 1)})^2 = ${fmt(heightCliff, 2)}\\text{ m}$ ($v_f = -${fmt(vImpact, 2)}\\text{ m/s}$).`,
          `En $t = ${fmt(tFall / 2, 2)}\\text{ s}$: $d_{T/2} = ${fmt(dFirstHalf, 2)}\\text{ m}$.`,
        ],
        comprobacion: `$d_{T/2} < H/2$ ($${fmt(dFirstHalf, 1)} < ${fmt(heightCliff / 2, 1)}\\text{ m}$).`,
      },
    };
  },
};

/**
 * Arquetipo FF4 — Tornillo en Ascensor Acelerado.
 */
export const FF4Archetype: ArchetypeDefinition = {
  id: 'FF4',
  code: 'FF4',
  title: 'Tornillo desprendido en ascensor acelerado',
  section: 'kinematics',
  domain: 'free-fall',
  difficulty: 3,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 704).int(0, 2);
    const rng = new SeededRandom(seed, 704 + variantIndex);

    const hCab = rng.step(2.4, 3.8, 0.2);
    const aElev = rng.step(1.2, 3.6, 0.4);

    if (variantIndex === 0) {
      // Ascensor acelerando hacia ARRIBA -> t = sqrt(2*h / (g + aElev))
      const tFloor = roundTo(Math.sqrt((2 * hCab) / (G_SI + aElev)), 3);

      return {
        id: `FF4-v0-s${seed}`,
        archetypeId: 'FF4',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 3,
        title: 'Tornillo en ascensor que acelera hacia arriba',
        statement: `Un ascensor de cabina interior con altura $h = ${fmt(hCab, 1)}\\text{ m}$ acelera verticalmente hacia arriba a razón constante de $a_s = ${fmt(aElev, 1)}\\text{ m/s}^2$. Cuando un tornillo se desprende del techo de la cabina, ¿cuánto tiempo tarda en chocar contra el piso del ascensor ($g = ${G_SI}\\text{ m/s}^2$)?`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'h_{\\text{cab}}', value: `${fmt(hCab, 1)} m` },
          { symbol: 'a_s', value: `+${fmt(aElev, 1)} m/s² (ascensor)` },
          { symbol: 'a_{\\text{tornillo}}', value: `-${G_SI} m/s² (caída libre tras soltarse)`, isImplicit: true },
        ],
        unknowns: [
          {
            id: 't_elev_up',
            label: 'Tiempo hasta tocar el piso del ascensor',
            symbol: 't',
            inputType: 'scalar',
            expectedValue: tFloor,
            unit: 's',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.03,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y', 'kin-mrua-x'], vectors: [] },
        hints: {
          planteamiento: 'En el marco del edificio, en el instante del desprendimiento ambos comparten $v_0$, pero el techo/piso acelera hacia arriba con $+a_s$ mientras el tornillo acelera hacia abajo con $-g$.',
          estrategia: 'Impón que el piso sube $\\Delta y_{\\text{piso}} = v_0 t + \\frac{1}{2}a_s t^2$ y el tornillo hace $\\Delta y_t = v_0 t - \\frac{1}{2}gt^2$, cerrando una brecha inicial $h$. Queda $t = \\sqrt{\\frac{2h}{g + a_s}}$.',
          solucionPasoAPaso: [
            `$h - \\frac{1}{2}gt^2 = \\frac{1}{2}a_s t^2 \\implies \\frac{1}{2}(g + a_s)t^2 = h$.`,
            `$t = \\sqrt{\\frac{2(${fmt(hCab, 1)})}{${G_SI} + ${fmt(aElev, 1)}}} = ${fmt(tFloor, 3)}\\text{ s}$.`,
          ],
          comprobacion: `Es menor que el tiempo con el ascensor quieto ($\\sqrt{2h/g} = ${fmt(Math.sqrt((2 * hCab) / G_SI), 3)}\\text{ s}$) porque el piso sube al encuentro.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Ascensor acelerando hacia ABAJO con aElev < g -> t = sqrt(2*h / (g - aElev))
      const tFloorDown = roundTo(Math.sqrt((2 * hCab) / (G_SI - aElev)), 3);

      return {
        id: `FF4-v1-s${seed}`,
        archetypeId: 'FF4',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 3,
        title: 'Tornillo en ascensor que acelera hacia abajo (a < g)',
        statement: `Un ascensor de altura interior $h = ${fmt(hCab, 1)}\\text{ m}$ acelera hacia abajo a razón de $|a_s| = ${fmt(aElev, 1)}\\text{ m/s}^2$. Si un tornillo se desprende de su techo, calcula el tiempo que tarda en tocar el piso de la cabina ($g = ${G_SI}\\text{ m/s}^2$).`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'h_{\\text{cab}}', value: `${fmt(hCab, 1)} m` },
          { symbol: 'a_s', value: `-${fmt(aElev, 1)} m/s²` },
        ],
        unknowns: [
          {
            id: 't_elev_down',
            label: 'Tiempo hasta el piso del ascensor',
            symbol: 't',
            inputType: 'scalar',
            expectedValue: tFloorDown,
            unit: 's',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.03,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y', 'kin-mrua-x'], vectors: [] },
        hints: {
          planteamiento: 'Como el piso también acelera hacia abajo con $-a_s$, "huye" parcialmente del tornillo que cae con $-g$, reduciendo la aceleración relativa a $g - a_s$.',
          estrategia: 'Aplica $t = \\sqrt{\\frac{2h}{g - a_s}}$ (válido porque $a_s < g$).',
          solucionPasoAPaso: [
            `Aceleración relativa vertical: $g - a_s = ${G_SI} - ${fmt(aElev, 1)} = ${fmt(G_SI - aElev, 2)}\\text{ m/s}^2$.`,
            `$t = \\sqrt{\\frac{2(${fmt(hCab, 1)})}{${fmt(G_SI - aElev, 2)}}} = ${fmt(tFloorDown, 3)}\\text{ s}$.`,
          ],
          comprobacion: `Es mayor que con el ascensor en reposo ($${fmt(Math.sqrt((2 * hCab) / G_SI), 3)}\\text{ s}$).`,
        },
      };
    }

    // Variante 2: Desplazamiento neto del tornillo respecto al edificio si el ascensor tenía v0 al soltarse
    const v0Elev = rng.step(3.0, 8.0, 1.0);
    const tFloor = Math.sqrt((2 * hCab) / (G_SI + aElev));
    const deltaYBuilding = roundTo(v0Elev * tFloor - 0.5 * G_SI * tFloor * tFloor, 2);

    return {
      id: `FF4-v2-s${seed}`,
      archetypeId: 'FF4',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'free-fall',
      difficulty: 3,
      title: 'Desplazamiento respecto al edificio de un tornillo en ascensor móvil',
      statement: `Un ascensor de cabina interior $h = ${fmt(hCab, 1)}\\text{ m}$ está subiendo con velocidad instantánea $v_0 = +${fmt(v0Elev, 1)}\\text{ m/s}$ y aceleración ascendente $a_s = +${fmt(aElev, 1)}\\text{ m/s}^2$ en el instante en que cae un perno desde el techo. Calcula: (a) el tiempo que tarda el perno en tocar el piso de la cabina y (b) el desplazamiento neto $\\Delta y_{\\text{edif}}$ del perno medido respecto al edificio en ese intervalo.`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'h_{\\text{cab}}', value: `${fmt(hCab, 1)} m` },
        { symbol: 'v_{0y}', value: `+${fmt(v0Elev, 1)} m/s`, isImplicit: true },
        { symbol: 'a_s', value: `+${fmt(aElev, 1)} m/s²` },
      ],
      unknowns: [
        {
          id: 't_elev_v0',
          label: 'Tiempo hasta chocar con el piso del ascensor',
          symbol: 't',
          inputType: 'scalar',
          expectedValue: roundTo(tFloor, 3),
          unit: 's',
          tolerancePercent: 2.0,
          absoluteTolerance: 0.03,
        },
        {
          id: 'dy_building',
          label: 'Desplazamiento respecto al edificio',
          symbol: '\\Delta y_{\\text{edif}}',
          inputType: 'scalar',
          expectedValue: deltaYBuilding,
          unit: 'm',
          tolerancePercent: 3.0,
          absoluteTolerance: 0.08,
        },
      ],
      formulaIds: { kinematics: ['kin-ff-y', 'kin-mrua-x'], vectors: [] },
      hints: {
        planteamiento: 'Aunque dentro de la cabina recorre $-h$, respecto al edificio el perno parte subiendo a $+v_0$ y puede incluso acabar más arriba de donde partió si $v_0 t > \\frac{1}{2}gt^2$.',
        estrategia: 'Calcula primero $t = \\sqrt{\\frac{2h}{g + a_s}}$ (la velocidad inicial $v_0$ afecta igual a ambos y se cancela en la resta!) y luego evalúa $\\Delta y_{\\text{edif}} = v_0 t - \\frac{1}{2}gt^2$.',
        solucionPasoAPaso: [
          `$t = \\sqrt{\\frac{2(${fmt(hCab, 1)})}{${G_SI} + ${fmt(aElev, 1)}}} = ${fmt(tFloor, 3)}\\text{ s}$.`,
          `$\\Delta y_{\\text{edif}} = ${fmt(v0Elev, 1)}(${fmt(tFloor, 3)}) - 4.905(${fmt(tFloor, 3)})^2 = ${fmt(deltaYBuilding, 2)}\\text{ m}$.`,
        ],
        comprobacion: `Comprueba $\\Delta y_{\\text{piso}} = ${fmt(v0Elev * tFloor + 0.5 * aElev * tFloor * tFloor, 2)}\\text{ m}$, cuya diferencia con $\\Delta y_{\\text{edif}}$ es exactamente $-h$.`,
      },
    };
  },
};

/**
 * Arquetipo FF5 — Dos Piedras con Desfase o Colisión Vertical.
 */
export const FF5Archetype: ArchetypeDefinition = {
  id: 'FF5',
  code: 'FF5',
  title: 'Dos piedras con desfase temporal o colisión vertical',
  section: 'kinematics',
  domain: 'free-fall',
  difficulty: 3,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 705).int(0, 2);
    const rng = new SeededRandom(seed, 705 + variantIndex);

    if (variantIndex === 0) {
      // Piedra A cae desde reposo; tras Δt, piedra B se lanza abajo con v0B -> impacto simultáneo en el suelo
      const tA = rng.step(3.0, 5.5, 0.5);
      const dt = rng.step(0.8, 1.8, 0.2);
      const tB = tA - dt;
      const heightH = roundTo(0.5 * G_SI * tA * tA, 2);
      const v0B = roundTo((heightH - 0.5 * G_SI * tB * tB) / tB, 2);

      return {
        id: `FF5-v0-s${seed}`,
        archetypeId: 'FF5',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 3,
        title: 'Velocidad de lanzamiento para impacto simultáneo con desfase',
        statement: `Desde un acantilado de altura $H = ${fmt(heightH, 2)}\\text{ m}$ se deja caer una piedra A desde el reposo. Transcurrido un tiempo $\\Delta t = ${fmt(dt, 1)}\\text{ s}$, se lanza verticalmente hacia abajo una piedra B con rapidez inicial $v_{0B}$, de modo que ambas golpean el agua en el mismo instante. Calcula el tiempo de caída de A y la rapidez $v_{0B}$ requerida.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'H', value: `${fmt(heightH, 2)} m` },
          { symbol: 'v_{0A}', value: '0 m/s', isImplicit: true },
          { symbol: '\\Delta t', value: `${fmt(dt, 1)} s` },
        ],
        unknowns: [
          {
            id: 't_stone_A',
            label: 'Tiempo total de caída de la piedra A',
            symbol: 't_A',
            inputType: 'scalar',
            expectedValue: tA,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'v0_stone_B',
            label: 'Rapidez inicial hacia abajo de la piedra B',
            symbol: 'v_{0B}',
            inputType: 'scalar',
            expectedValue: v0B,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y'], vectors: [] },
        hints: {
          planteamiento: 'Si llegan juntas al agua, la piedra B dispone únicamente de $t_B = t_A - \\Delta t$ segundos para recorrer la misma altura $H$.',
          estrategia: 'Halla $t_A = \\sqrt{2H/g}$, resta $\\Delta t$ para hallar $t_B$, y despeja $v_{0B}$ de $H = v_{0B}t_B + \\frac{1}{2}gt_B^2$.',
          solucionPasoAPaso: [
            `$t_A = \\sqrt{\\frac{2(${fmt(heightH, 2)})}{${G_SI}}} = ${fmt(tA, 2)}\\text{ s}$.`,
            `$t_B = ${fmt(tA, 2)} - ${fmt(dt, 1)} = ${fmt(tB, 2)}\\text{ s}$.`,
            `$v_{0B} = \\frac{H - \\frac{1}{2}gt_B^2}{t_B} = ${fmt(v0B, 2)}\\text{ m/s}$.`,
          ],
          comprobacion: `Comprueba $v_{0B} > 0$ porque B sale tarde y debe alcanzar a A.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Piedra A cae desde H, piedra B lanzada hacia arriba desde el suelo simultáneamente -> colisión en el aire
      const heightH = rng.step(36, 96, 6);
      // t_coll = H / v0B. Para que colisionen antes de tocar suelo (y > 0): 0.5*g*t_coll^2 < H => t_coll < sqrt(2H/g) => v0B > sqrt(0.5*g*H)
      const v0Min = Math.sqrt(0.5 * G_SI * heightH);
      const v0B = roundTo(Math.ceil(v0Min * rng.step(1.35, 1.85, 0.1)), 0);
      const tColl = roundTo(heightH / v0B, 3);
      const yColl = roundTo(heightH - 0.5 * G_SI * tColl * tColl, 2);

      return {
        id: `FF5-v1-s${seed}`,
        archetypeId: 'FF5',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 2,
        title: 'Colisión vertical en el aire de dos piedras simultáneas',
        statement: `Desde lo alto de una torre de altura $H = ${heightH}\\text{ m}$ se deja caer una pelota A desde el reposo, al mismo instante en que desde el suelo se lanza otra pelota B verticalmente hacia arriba con rapidez $v_{0B} = ${v0B}\\text{ m/s}$. Calcula: (a) el instante $t_{\\text{col}}$ en que se cruzan en el aire y (b) la altura $y_{\\text{col}}$ respecto al suelo donde chocan.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'y_{0A}, v_{0A}', value: `${heightH} m, 0 m/s` },
          { symbol: 'y_{0B}, v_{0B}', value: `0 m, +${v0B} m/s` },
        ],
        unknowns: [
          {
            id: 't_collision',
            label: 'Tiempo hasta la colisión',
            symbol: 't_{\\text{col}}',
            inputType: 'scalar',
            expectedValue: tColl,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'y_collision',
            label: 'Altura de colisión sobre el suelo',
            symbol: 'y_{\\text{col}}',
            inputType: 'scalar',
            expectedValue: yColl,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y'], vectors: [] },
        hints: {
          planteamiento: 'Como ambas están sometidas exactamente a la misma gravedad $-\\frac{1}{2}gt^2$, ese término cuadrático se cancela al igualar $y_A(t) = y_B(t)$.',
          estrategia: 'Iguala $H - \\frac{1}{2}gt^2 = v_{0B}t - \\frac{1}{2}gt^2 \\implies t_{\\text{col}} = H/v_{0B}$, luego sustituye en $y_A(t_{\\text{col}})$.',
          solucionPasoAPaso: [
            `$t_{\\text{col}} = \\frac{H}{v_{0B}} = \\frac{${heightH}}{${v0B}} = ${fmt(tColl, 3)}\\text{ s}$.`,
            `$y_{\\text{col}} = ${heightH} - 4.905(${fmt(tColl, 3)})^2 = ${fmt(yColl, 2)}\\text{ m}$.`,
          ],
          comprobacion: `$0 < y_{\\text{col}} < H$ ($${fmt(yColl, 1)}\\text{ m} \\in (0, ${heightH}\\text{ m})$).`,
        },
      };
    }

    // Variante 2: Hallar H para impacto simultáneo con desfase dado y v0B dado
    const dt = rng.step(1.0, 2.0, 0.2);
    const v0B = rng.step(14, 28, 2);
    // Necesitamos H = 0.5*g*tA^2 = v0B*(tA - dt) + 0.5*g*(tA - dt)^2
    // Resolviendo en tA: 0.5*g*tA^2 = v0B*tA - v0B*dt + 0.5*g*tA^2 - g*dt*tA + 0.5*g*dt^2
    // => (g*dt - v0B)*tA = 0.5*g*dt^2 - v0B*dt (esto da v0B > g*dt -> tA = (v0B*dt - 0.5*g*dt^2)/(v0B - g*dt))
    // Garantizamos v0B > 1.2 * g * dt para tA > dt
    const safeV0B = Math.max(v0B, Math.ceil(1.35 * G_SI * dt));
    const tA = (safeV0B * dt - 0.5 * G_SI * dt * dt) / (safeV0B - G_SI * dt);
    const heightMatch = roundTo(0.5 * G_SI * tA * tA, 2);

    return {
      id: `FF5-v2-s${seed}`,
      archetypeId: 'FF5',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'free-fall',
      difficulty: 3,
      title: 'Altura H requerida para impacto simultáneo',
      statement: `Se deja caer una piedra A desde el reposo desde un puente de altura desconocida $H$. Exactamente $\\Delta t = ${fmt(dt, 1)}\\text{ s}$ después se lanza verticalmente hacia abajo una piedra B con rapidez $v_{0B} = ${safeV0B}\\text{ m/s}$, impactando ambas en el agua en el mismo instante. Determina el tiempo de caída $t_A$ y la altura $H$ del puente.`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'v_{0A}', value: '0 m/s', isImplicit: true },
        { symbol: '\\Delta t', value: `${fmt(dt, 1)} s` },
        { symbol: 'v_{0B}', value: `${safeV0B} m/s hacia abajo` },
      ],
      unknowns: [
        {
          id: 't_A_match',
          label: 'Tiempo de caída de A',
          symbol: 't_A',
          inputType: 'scalar',
          expectedValue: roundTo(tA, 2),
          unit: 's',
          tolerancePercent: 2.0,
        },
        {
          id: 'H_match',
          label: 'Altura del puente H',
          symbol: 'H',
          inputType: 'scalar',
          expectedValue: heightMatch,
          unit: 'm',
          tolerancePercent: 2.5,
        },
      ],
      formulaIds: { kinematics: ['kin-ff-y'], vectors: [] },
      hints: {
        planteamiento: 'Iguala las dos expresiones de $H$: $\\frac{1}{2}gt_A^2 = v_{0B}(t_A - \\Delta t) + \\frac{1}{2}g(t_A - \\Delta t)^2$; verás que el término $t_A^2$ se simplifica.',
        estrategia: 'Al cancelar $\\frac{1}{2}gt_A^2$, despejas linealmente $t_A$ y luego evalúas $H = \\frac{1}{2}gt_A^2$.',
        solucionPasoAPaso: [
          `$(v_{0B} - g\\Delta t)t_A = v_{0B}\\Delta t - \\frac{1}{2}g(\\Delta t)^2 \\implies t_A = ${fmt(tA, 2)}\\text{ s}$.`,
          `$H = \\frac{1}{2}(${G_SI})(${fmt(tA, 2)})^2 = ${fmt(heightMatch, 2)}\\text{ m}$.`,
        ],
        comprobacion: `Comprueba con B: $t_B = ${fmt(tA - dt, 2)}\\text{ s}$ da exactamente $H = ${fmt(heightMatch, 2)}\\text{ m}$.`,
      },
    };
  },
};

/**
 * Arquetipo FF6 — Pozo con Eco (Gravedad + Sonido = 343 m/s).
 */
export const FF6Archetype: ArchetypeDefinition = {
  id: 'FF6',
  code: 'FF6',
  title: 'Pozo con eco (gravedad y velocidad del sonido)',
  section: 'kinematics',
  domain: 'free-fall',
  difficulty: 3,
  usesVectors: false,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 706).int(0, 2);
    const rng = new SeededRandom(seed, 706 + variantIndex);

    const hTrue = rng.step(35, 165, 10);
    const tFallTrue = Math.sqrt((2 * hTrue) / G_SI);
    const tSoundTrue = hTrue / SPEED_OF_SOUND;
    const tTotalTrue = roundTo(tFallTrue + tSoundTrue, 2);

    if (variantIndex === 0) {
      // Hallar profundidad h desde T_total resolviendo cuadrática en u = sqrt(h)
      const aCoef = 1 / SPEED_OF_SOUND;
      const bCoef = Math.sqrt(2 / G_SI);
      const uRoot = solvePositiveQuadraticRoot(aCoef, bCoef, -tTotalTrue) ?? Math.sqrt(hTrue);
      const hComputed = roundTo(uRoot * uRoot, 2);

      return {
        id: `FF6-v0-s${seed}`,
        archetypeId: 'FF6',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 3,
        title: 'Profundidad de un pozo mediante el eco del impacto',
        statement: `Se suelta una piedra desde el reposo en la boca de un pozo profundo. El sonido del impacto en el agua se escucha exactamente $T_{\\text{tot}} = ${fmt(tTotalTrue, 2)}\\text{ s}$ después de soltarla ($g = ${G_SI}\\text{ m/s}^2$, rapidez del sonido $v_s = ${SPEED_OF_SOUND}\\text{ m/s}$). Calcula la profundidad $h$ del pozo considerando el tiempo de subida del sonido.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'T_{\\text{tot}}', value: `${fmt(tTotalTrue, 2)} s` },
          { symbol: 'v_{\\text{sonido}}', value: `${SPEED_OF_SOUND} m/s` },
          { symbol: 'v_{0y}', value: '0 m/s', isImplicit: true },
        ],
        unknowns: [
          {
            id: 'h_well_echo',
            label: 'Profundidad real del pozo h',
            symbol: 'h',
            inputType: 'scalar',
            expectedValue: hComputed,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y', 'kin-mru-pos'], vectors: [] },
        hints: {
          planteamiento: 'El tiempo medido es la suma de dos etapas: caída libre de la piedra ($t_1 = \\sqrt{2h/g}$) más subida en MRU del sonido ($t_2 = h/v_s$).',
          estrategia: 'Haz el cambio de variable $u = \\sqrt{h}$ para resolver $\\frac{1}{343}u^2 + \\sqrt{\\frac{2}{9.81}}u - T_{\\text{tot}} = 0$, luego eleva $h = u^2$.',
          solucionPasoAPaso: [
            `$\\sqrt{\\frac{2h}{${G_SI}}} + \\frac{h}{${SPEED_OF_SOUND}} = ${fmt(tTotalTrue, 2)}$.`,
            `Con $u = \\sqrt{h}$: $0.002915\\,u^2 + 0.4515\\,u - ${fmt(tTotalTrue, 2)} = 0 \\implies u = ${fmt(uRoot, 3)}$.`,
            `$h = u^2 = ${fmt(hComputed, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Si se ignorara el sonido se obtendría $\\frac{1}{2}gT_{\\text{tot}}^2 = ${fmt(0.5 * G_SI * tTotalTrue * tTotalTrue, 1)}\\text{ m}$ (sobreestimación clásica).`,
        },
      };
    }

    if (variantIndex === 1) {
      return {
        id: `FF6-v1-s${seed}`,
        archetypeId: 'FF6',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'free-fall',
        difficulty: 2,
        title: 'Tiempo total de eco conociendo la profundidad del pozo',
        statement: `Un pozo vertical tiene una profundidad exacta $h = ${hTrue}\\text{ m}$ hasta el espejo de agua. Si dejas caer una moneda desde el reposo ($g = ${G_SI}\\text{ m/s}^2$, $v_{\\text{sonido}} = ${SPEED_OF_SOUND}\\text{ m/s}$), calcula: (a) el tiempo de caída libre de la moneda y (b) el tiempo total hasta escuchar el sonido arriba.`,
        usesVectors: false,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'h', value: `${hTrue} m` },
          { symbol: 'v_{\\text{sonido}}', value: `${SPEED_OF_SOUND} m/s` },
        ],
        unknowns: [
          {
            id: 't_fall_well',
            label: 'Tiempo de caída de la moneda',
            symbol: 't_{\\text{caída}}',
            inputType: 'scalar',
            expectedValue: roundTo(tFallTrue, 3),
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 't_total_well',
            label: 'Tiempo total hasta oír el eco',
            symbol: 'T_{\\text{tot}}',
            inputType: 'scalar',
            expectedValue: roundTo(tFallTrue + tSoundTrue, 3),
            unit: 's',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-ff-y', 'kin-mru-pos'], vectors: [] },
        hints: {
          planteamiento: 'La moneda acelera bajo gravedad hacia abajo; las ondas sonoras viajan a rapidez constante $343\\text{ m/s}$ hacia arriba.',
          estrategia: 'Calcula $t_{\\text{caída}} = \\sqrt{2h/g}$ y súmale $t_{\\text{sonido}} = h/v_{\\text{sonido}}$.',
          solucionPasoAPaso: [
            `$t_{\\text{caída}} = \\sqrt{\\frac{2(${hTrue})}{${G_SI}}} = ${fmt(tFallTrue, 3)}\\text{ s}$.`,
            `$t_{\\text{sonido}} = \\frac{${hTrue}}{${SPEED_OF_SOUND}} = ${fmt(tSoundTrue, 3)}\\text{ s} \\implies T_{\\text{tot}} = ${fmt(tFallTrue + tSoundTrue, 3)}\\text{ s}$.`,
          ],
          comprobacion: `$T_{\\text{tot}} > t_{\\text{caída}}$ por exactamente ${fmt(tSoundTrue, 3)} s.`,
        },
      };
    }

    // Variante 2: Error porcentual si se desprecia el tiempo del sonido
    const hNaive = roundTo(0.5 * G_SI * tTotalTrue * tTotalTrue, 2);
    const diffMeters = roundTo(hNaive - hTrue, 2);

    return {
      id: `FF6-v2-s${seed}`,
      archetypeId: 'FF6',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'free-fall',
      difficulty: 3,
      title: 'Diferencia por despreciar la velocidad del sonido en un pozo',
      statement: `Un estudiante escucha el eco de una piedra soltada desde el reposo en un pozo de profundidad real $h = ${hTrue}\\text{ m}$ ($g = ${G_SI}\\text{ m/s}^2$, $v_s = ${SPEED_OF_SOUND}\\text{ m/s}$). Un compañero estima ingenuamente la profundidad usando todo el tiempo medido $T_{\\text{tot}}$ como si fuera solo caída libre ($h_{\\text{ingenuo}} = \\frac{1}{2}gT_{\\text{tot}}^2$). Halla $T_{\\text{tot}}$ y el error absoluto $h_{\\text{ingenuo}} - h$ en metros.`,
      usesVectors: false,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'h_{\\text{real}}', value: `${hTrue} m` },
        { symbol: 'v_s', value: `${SPEED_OF_SOUND} m/s` },
      ],
      unknowns: [
        {
          id: 't_tot_err',
          label: 'Tiempo total medido',
          symbol: 'T_{\\text{tot}}',
          inputType: 'scalar',
          expectedValue: tTotalTrue,
          unit: 's',
          tolerancePercent: 2.0,
        },
        {
          id: 'err_meters',
          label: 'Sobreestimación en metros',
          symbol: '\\Delta h_{\\text{error}}',
          inputType: 'scalar',
          expectedValue: diffMeters,
          unit: 'm',
          tolerancePercent: 4.0,
          absoluteTolerance: 0.4,
        },
      ],
      formulaIds: { kinematics: ['kin-ff-y', 'kin-mru-pos'], vectors: [] },
      hints: {
        planteamiento: 'El modelo ingenuo atribuye los $t_{\\text{sonido}}$ segundos extra a la caída gravitatoria, inflando artificialmente la profundidad calculada.',
        estrategia: 'Halla $T_{\\text{tot}} = \\sqrt{2h/g} + h/v_s$, luego evalúa $\\frac{1}{2}gT_{\\text{tot}}^2 - h$.',
        solucionPasoAPaso: [
          `$T_{\\text{tot}} = ${fmt(tFallTrue, 3)} + ${fmt(tSoundTrue, 3)} = ${fmt(tTotalTrue, 2)}\\text{ s}$.`,
          `$h_{\\text{ingenuo}} = 4.905(${fmt(tTotalTrue, 2)})^2 = ${fmt(hNaive, 2)}\\text{ m} \\implies \\text{Error} = ${fmt(diffMeters, 2)}\\text{ m}$.`,
        ],
        comprobacion: `El error siempre es positivo porque $T_{\\text{tot}} > t_{\\text{caída}}$.`,
      },
    };
  },
};

/** Arquetipos de Caída Libre (FF1–FF6). */
export const FREE_FALL_ARCHETYPES: ArchetypeDefinition[] = [
  FF1Archetype,
  FF2Archetype,
  FF3Archetype,
  FF4Archetype,
  FF5Archetype,
  FF6Archetype,
];
