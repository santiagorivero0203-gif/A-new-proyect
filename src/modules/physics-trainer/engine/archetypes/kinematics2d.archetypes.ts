/**
 * @file kinematics2d.archetypes.ts
 * @description Arquetipos K2D1–K2D7 para Cinemática 2D, Velocidad Relativa, Proyectiles
 * y Movimiento Circular (Tipler & Mosca, Caps. 1 y 3).
 * Regla estricta: todos tienen `section: 'kinematics'` y `usesVectors: true`,
 * habilitando automáticamente el Puente Contextual de Vectores en la interfaz.
 */

import { G_SI, KMH_TO_MS, RPM_TO_HZ } from '../../constants.ts';
import {
  atan2Deg360,
  degToRad,
  fmt,
  radToDeg,
  roundTo,
  solvePositiveQuadraticRoot,
} from '../mathUtils.ts';
import { SeededRandom } from '../prng.ts';
import type { ArchetypeDefinition, GeneratedProblem } from '../../types.ts';

/**
 * Arquetipo K2D1 — Aceleración Media en Curva / Cambio de Rumbo.
 */
export const K2D1Archetype: ArchetypeDefinition = {
  id: 'K2D1',
  code: 'K2D1',
  title: 'Aceleración media vectorial en cambio de rumbo',
  section: 'kinematics',
  domain: 'kinematics-2d',
  difficulty: 2,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 801).int(0, 2);
    const rng = new SeededRandom(seed, 801 + variantIndex);

    if (variantIndex === 0) {
      const v1 = rng.step(12, 30, 3);
      const v2 = rng.step(12, 30, 3);
      const dt = rng.step(3, 8, 1);
      // v1 hacia +x (Este), v2 hacia +y (Norte)
      const amx = roundTo((0 - v1) / dt, 2);
      const amy = roundTo((v2 - 0) / dt, 2);
      const amMag = roundTo(Math.hypot(amx, amy), 2);
      const amAng = roundTo(atan2Deg360(amy, amx), 2);

      return {
        id: `K2D1-v0-s${seed}`,
        archetypeId: 'K2D1',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-2d',
        difficulty: 2,
        title: 'Aceleración media en giro perpendicular (Este a Norte)',
        statement: `Un vehículo se mueve inicialmente hacia el Este ($+x$) a $v_1 = ${v1}\\text{ m/s}$ y tras tomar una curva durante $\\Delta t = ${dt}\\text{ s}$ viaja hacia el Norte ($+y$) a $v_2 = ${v2}\\text{ m/s}$. Calcula su aceleración media vectorial $\\vec{a}_m$ en $(\\hat{i}, \\hat{j})$ y el módulo $|\\vec{a}_m|$.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{v}_1', value: `${v1}î m/s (Este)` },
          { symbol: '\\vec{v}_2', value: `${v2}ĵ m/s (Norte)` },
          { symbol: '\\Delta t', value: `${dt} s` },
        ],
        unknowns: [
          {
            id: 'vec_am',
            label: 'Vector aceleración media',
            symbol: '\\vec{a}_m',
            inputType: 'vector-2d',
            expectedValue: { x: amx, y: amy },
            unit: 'm/s²',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.1,
          },
          {
            id: 'mag_am',
            label: 'Módulo de la aceleración media',
            symbol: '|\\vec{a}_m|',
            inputType: 'scalar',
            expectedValue: amMag,
            unit: 'm/s²',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-2d-avg'], vectors: ['vec-add-sub', 'vec-mag-2d'] },
        hints: {
          planteamiento: 'Aunque la rapidez no cambiara ($v_1 = v_2$), cambiar de dirección genera una aceleración no nula porque $\\Delta\\vec{v} = \\vec{v}_2 - \\vec{v}_1 \\neq \\vec{0}$.',
          estrategia: 'Resta por componentes $\\Delta\\vec{v} = (-v_1)\\hat{i} + (v_2)\\hat{j}$, divide entre $\\Delta t$ y aplica Pitágoras.',
          solucionPasoAPaso: [
            `$\\vec{a}_m = \\frac{(0 - ${v1})\\hat{i} + (${v2} - 0)\\hat{j}}{${dt}} = (${fmt(amx, 2)}\\hat{i} + ${fmt(amy, 2)}\\hat{j})\\text{ m/s}^2$.`,
            `$|\\vec{a}_m| = \\sqrt{(${fmt(amx, 2)})^2 + (${fmt(amy, 2)})^2} = ${fmt(amMag, 2)}\\text{ m/s}^2$ (dirección ${fmt(amAng, 1)}°).`,
          ],
          comprobacion: 'Como frena en $+x$ y gana velocidad en $+y$, el vector $\\vec{a}_m$ apunta al cuadrante II (Noroeste).',
        },
      };
    }

    if (variantIndex === 1) {
      // Giro oblicuo con ángulo y conversión km/h -> m/s
      const v1Kmh = rng.step(36, 90, 9);
      const v2Kmh = rng.step(36, 90, 9);
      const v1 = v1Kmh * KMH_TO_MS;
      const v2 = v2Kmh * KMH_TO_MS;
      const ang1 = rng.pick([0, 30, 45]);
      const ang2 = rng.pick([120, 135, 150]);
      const dt = rng.step(4, 10, 1);

      const dvx = v2 * Math.cos(degToRad(ang2)) - v1 * Math.cos(degToRad(ang1));
      const dvy = v2 * Math.sin(degToRad(ang2)) - v1 * Math.sin(degToRad(ang1));
      const amMag = roundTo(Math.hypot(dvx, dvy) / dt, 2);
      const amAng = roundTo(atan2Deg360(dvy, dvx), 2);

      return {
        id: `K2D1-v1-s${seed}`,
        archetypeId: 'K2D1',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-2d',
        difficulty: 3,
        title: 'Aceleración media en giro oblicuo con módulo y cuadrante',
        statement: `Una lancha navega a $${v1Kmh}\\text{ km/h}$ en dirección $\\theta_1 = ${ang1}^\\circ$ y, tras $\\Delta t = ${dt}\\text{ s}$, cambia su velocidad a $${v2Kmh}\\text{ km/h}$ en dirección $\\theta_2 = ${ang2}^\\circ$. Calcula el módulo $|\\vec{a}_m|$ (en $\\text{m/s}^2$) y el ángulo polar estándar $[0^\\circ, 360^\\circ)$ del vector aceleración media.`,
        usesVectors: true,
        requiresUnitConversion: true,
        givenData: [
          { symbol: '\\vec{v}_1', value: `${fmt(v1, 2)} m/s a ${ang1}°`, conversionNote: `${v1Kmh} km/h ÷ 3.6` },
          { symbol: '\\vec{v}_2', value: `${fmt(v2, 2)} m/s a ${ang2}°`, conversionNote: `${v2Kmh} km/h ÷ 3.6` },
          { symbol: '\\Delta t', value: `${dt} s` },
        ],
        unknowns: [
          {
            id: 'mag_am_obl',
            label: 'Módulo de la aceleración media',
            symbol: '|\\vec{a}_m|',
            inputType: 'scalar',
            expectedValue: amMag,
            unit: 'm/s²',
            tolerancePercent: 2.0,
          },
          {
            id: 'ang_am_obl',
            label: 'Dirección estándar [0°, 360°)',
            symbol: '\\theta_a',
            inputType: 'angle-deg',
            expectedValue: amAng,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 1.5,
          },
        ],
        formulaIds: { kinematics: ['kin-2d-avg'], vectors: ['conv-units', 'vec-comp', 'vec-add-sub', 'vec-mag-2d', 'vec-angle'] },
        hints: {
          planteamiento: 'Convierte ambas velocidades a $\\text{m/s}$, descompón $\\vec{v}_1$ y $\\vec{v}_2$ en $(x, y)$ y calcula $\\Delta\\vec{v} = \\vec{v}_2 - \\vec{v}_1$.',
          estrategia: 'Divide $\\Delta v_x, \\Delta v_y$ entre $\\Delta t$ y corrige $\\arctan(a_{my}/a_{mx})$ vigilando si $a_{mx} < 0$.',
          solucionPasoAPaso: [
            `$a_{mx} = ${fmt(dvx / dt, 2)}\\text{ m/s}^2$, $\\; a_{my} = ${fmt(dvy / dt, 2)}\\text{ m/s}^2$.`,
            `$|\\vec{a}_m| = ${fmt(amMag, 2)}\\text{ m/s}^2$, dirección estándar $\\theta_a = ${fmt(amAng, 2)}^\\circ$.`,
          ],
          comprobacion: 'Como $v_{2x} < v_{1x}$, $a_{mx} < 0$ (el ángulo está en cuadrante II o III, suma $+180^\\circ$ al $\\arctan$).',
        },
      };
    }

    // Variante 2: Ave migratoria de Norte (+y) a Suroeste (225°)
    const v1 = rng.step(10, 22, 2);
    const v2 = rng.step(10, 22, 2);
    const dt = rng.step(2.0, 5.0, 0.5);
    const ang2 = rng.pick([210, 225, 240]);
    const amx = roundTo((v2 * Math.cos(degToRad(ang2))) / dt, 2);
    const amy = roundTo((v2 * Math.sin(degToRad(ang2)) - v1) / dt, 2);
    const amAng = roundTo(atan2Deg360(amy, amx), 2);

    return {
      id: `K2D1-v2-s${seed}`,
      archetypeId: 'K2D1',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-2d',
      difficulty: 2,
      title: 'Aceleración media de un ave con cambio al tercer cuadrante',
      statement: `Un halcón vuela hacia el Norte ($+y$) a $v_1 = ${v1}\\text{ m/s}$ y en $\\Delta t = ${fmt(dt, 1)}\\text{ s}$ vira hasta volar a $v_2 = ${v2}\\text{ m/s}$ en dirección polar estándar $\\theta_2 = ${ang2}^\\circ$. Calcula el vector aceleración media $\\vec{a}_m$ y su ángulo polar estándar.`,
      usesVectors: true,
      requiresUnitConversion: false,
      givenData: [
        { symbol: '\\vec{v}_1', value: `${v1}ĵ m/s (90°)` },
        { symbol: '\\vec{v}_2', value: `${v2} m/s a ${ang2}°` },
        { symbol: '\\Delta t', value: `${fmt(dt, 1)} s` },
      ],
      unknowns: [
        {
          id: 'vec_am_bird',
          label: 'Aceleración media vectorial',
          symbol: '\\vec{a}_m',
          inputType: 'vector-2d',
          expectedValue: { x: amx, y: amy },
          unit: 'm/s²',
          tolerancePercent: 2.0,
          absoluteTolerance: 0.1,
        },
        {
          id: 'ang_am_bird',
          label: 'Ángulo polar estándar [0°, 360°)',
          symbol: '\\theta_a',
          inputType: 'angle-deg',
          expectedValue: amAng,
          unit: '°',
          tolerancePercent: 2.0,
          absoluteTolerance: 1.5,
        },
      ],
      formulaIds: { kinematics: ['kin-2d-avg'], vectors: ['vec-comp', 'vec-add-sub', 'vec-angle'] },
      hints: {
        planteamiento: 'Recuerda restar $\\vec{v}_2 - \\vec{v}_1$, nunca $\\vec{v}_2 + \\vec{v}_1$.',
        estrategia: 'Descompón $\\vec{v}_2$ en $x$ e $y$, resta $(0, v_1)$ y divide por $\\Delta t$.',
        solucionPasoAPaso: [
          `$a_{mx} = \\frac{${v2}\\cos(${ang2}^\\circ) - 0}{${fmt(dt, 1)}} = ${fmt(amx, 2)}\\text{ m/s}^2$.`,
          `$a_{my} = \\frac{${v2}\\sin(${ang2}^\\circ) - ${v1}}{${fmt(dt, 1)}} = ${fmt(amy, 2)}\\text{ m/s}^2 \\implies \\theta_a = ${fmt(amAng, 2)}^\\circ$.`,
        ],
        comprobacion: 'Ambas componentes son negativas, por lo que $\\theta_a$ cae en el cuadrante III ($180^\\circ < \\theta_a < 270^\\circ$).',
      },
    };
  },
};

/**
 * Arquetipo K2D2 — Movimiento 2D con Aceleración Constante en (î, ĵ).
 */
export const K2D2Archetype: ArchetypeDefinition = {
  id: 'K2D2',
  code: 'K2D2',
  title: 'Movimiento plano con aceleración constante',
  section: 'kinematics',
  domain: 'kinematics-2d',
  difficulty: 2,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 802).int(0, 2);
    const rng = new SeededRandom(seed, 802 + variantIndex);

    const x0 = rng.int(-4, 6);
    const y0 = rng.int(-4, 6);
    const v0x = rng.step(2, 10, 1);
    const v0y = rng.step(-8, -2, 1);
    const ax = rng.step(-3, -1, 0.5);
    const ay = rng.step(2, 5, 0.5);
    const tEval = rng.step(3, 6, 1);

    const vx = roundTo(v0x + ax * tEval, 2);
    const vy = roundTo(v0y + ay * tEval, 2);
    const speedT = roundTo(Math.hypot(vx, vy), 2);
    const rx = roundTo(x0 + v0x * tEval + 0.5 * ax * tEval * tEval, 2);
    const ry = roundTo(y0 + v0y * tEval + 0.5 * ay * tEval * tEval, 2);
    const rMag = roundTo(Math.hypot(rx, ry), 2);
    const rAng = roundTo(atan2Deg360(ry, rx), 2);

    if (variantIndex === 0) {
      return {
        id: `K2D2-v0-s${seed}`,
        archetypeId: 'K2D2',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'kinematics-2d',
        difficulty: 2,
        title: 'Velocidad y rapidez en movimiento plano acelerado',
        statement: `Una partícula parte en $t = 0$ del origen con $\\vec{v}_0 = (${v0x}\\hat{i} ${v0y}\\hat{j})\\text{ m/s}$ y se mueve bajo aceleración constante $\\vec{a} = (${fmt(ax, 1)}\\hat{i} + ${fmt(ay, 1)}\\hat{j})\\text{ m/s}^2$. Calcula en $t = ${tEval}\\text{ s}$: (a) el vector velocidad $\\vec{v}(t)$ y (b) su rapidez $v(t)$.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{v}_0', value: `${v0x}î ${v0y}ĵ m/s` },
          { symbol: '\\vec{a}', value: `${fmt(ax, 1)}î + ${fmt(ay, 1)}ĵ m/s²` },
          { symbol: 't', value: `${tEval} s` },
        ],
        unknowns: [
          {
            id: 'vec_v_2d',
            label: 'Vector velocidad en instante t',
            symbol: '\\vec{v}(t)',
            inputType: 'vector-2d',
            expectedValue: { x: vx, y: vy },
            unit: 'm/s',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.1,
          },
          {
            id: 'speed_2d',
            label: 'Rapidez instantánea v(t)',
            symbol: 'v',
            inputType: 'scalar',
            expectedValue: speedT,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-2d-const'], vectors: ['vec-unit-notation', 'vec-mag-2d'] },
        hints: {
          planteamiento: 'En 2D con $\\vec{a}$ constante, los ejes $x$ e $y$ evolucionan con ecuaciones MRUA independientes acopladas por el mismo tiempo $t$.',
          estrategia: 'Evalúa $v_x = v_{0x} + a_x t$ y $v_y = v_{0y} + a_y t$; luego halla la rapidez $v = \\sqrt{v_x^2 + v_y^2}$.',
          solucionPasoAPaso: [
            `$v_x = ${v0x} + (${fmt(ax, 1)})(${tEval}) = ${fmt(vx, 2)}\\text{ m/s}$, $\\; v_y = ${v0y} + (${fmt(ay, 1)})(${tEval}) = ${fmt(vy, 2)}\\text{ m/s}$.`,
            `Rapidez: $v = \\sqrt{(${fmt(vx, 2)})^2 + (${fmt(vy, 2)})^2} = ${fmt(speedT, 2)}\\text{ m/s}$.`,
          ],
          comprobacion: 'La rapidez es el módulo positivo del vector velocidad.',
        },
      };
    }

    if (variantIndex === 1) {
      return {
        id: `K2D2-v1-s${seed}`,
        archetypeId: 'K2D2',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'kinematics-2d',
        difficulty: 2,
        title: 'Vector posición y distancia al origen en instante t',
        statement: `Un vehículo experimental se sitúa inicialmente en $\\vec{r}_0 = (${x0}\\hat{i} ${y0 >= 0 ? '+' : ''} ${y0}\\hat{j})\\text{ m}$ con $\\vec{v}_0 = (${v0x}\\hat{i} ${v0y}\\hat{j})\\text{ m/s}$ y aceleración constante $\\vec{a} = (${fmt(ax, 1)}\\hat{i} + ${fmt(ay, 1)}\\hat{j})\\text{ m/s}^2$. Determina en $t = ${tEval}\\text{ s}$: (a) el vector posición $\\vec{r}(t)$ y (b) su distancia $|\\vec{r}|$ al origen.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{r}_0', value: `${x0}î ${y0 >= 0 ? '+' : ''} ${y0}ĵ m` },
          { symbol: '\\vec{v}_0', value: `${v0x}î ${v0y}ĵ m/s` },
          { symbol: '\\vec{a}', value: `${fmt(ax, 1)}î + ${fmt(ay, 1)}ĵ m/s²` },
        ],
        unknowns: [
          {
            id: 'vec_r_2d',
            label: 'Vector posición r(t)',
            symbol: '\\vec{r}(t)',
            inputType: 'vector-2d',
            expectedValue: { x: rx, y: ry },
            unit: 'm',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.2,
          },
          {
            id: 'mag_r_2d',
            label: 'Distancia al origen',
            symbol: '|\\vec{r}|',
            inputType: 'scalar',
            expectedValue: rMag,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-2d-const', 'kin-2d-pos'], vectors: ['vec-mag-2d', 'vec-angle'] },
        hints: {
          planteamiento: 'No olvides sumar $\\vec{r}_0$ en cada componente: $x(t) = x_0 + v_{0x}t + \\frac{1}{2}a_x t^2$.',
          estrategia: 'Evalúa $x(t)$ e $y(t)$ por separado para $t = ' + tEval + '\\text{ s}$ y halla $|\\vec{r}| = \\sqrt{x^2 + y^2}$.',
          solucionPasoAPaso: [
            `$x = ${x0} + ${v0x}(${tEval}) + 0.5(${fmt(ax, 1)})(${tEval})^2 = ${fmt(rx, 2)}\\text{ m}$.`,
            `$y = ${y0} + ${v0y}(${tEval}) + 0.5(${fmt(ay, 1)})(${tEval})^2 = ${fmt(ry, 2)}\\text{ m}$.`,
            `$|\\vec{r}| = ${fmt(rMag, 2)}\\text{ m}$ (dirección ${fmt(rAng, 1)}°).`,
          ],
          comprobacion: 'Verifica que el resultado no se anule y los signos sigan la ecuación cuadrática en cada eje.',
        },
      };
    }

    // Variante 2: Instante cuando v_y = 0 (cruza punto de retorno vertical) -> posición en ese instante
    // Como v0y < 0 y ay > 0, tReturnY = -v0y / ay > 0 siempre!
    const tRet = roundTo(-v0y / ay, 2);
    const xAtRet = roundTo(v0x * tRet + 0.5 * ax * tRet * tRet, 2);
    const yAtRet = roundTo(v0y * tRet + 0.5 * ay * tRet * tRet, 2);

    return {
      id: `K2D2-v2-s${seed}`,
      archetypeId: 'K2D2',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'kinematics-2d',
      difficulty: 3,
      title: 'Posición cuando la componente vertical de velocidad se anula',
      statement: `Un dron parte del origen en $t = 0$ con $\\vec{v}_0 = (${v0x}\\hat{i} ${v0y}\\hat{j})\\text{ m/s}$ y aceleración constante $\\vec{a} = (${fmt(ax, 1)}\\hat{i} + ${fmt(ay, 1)}\\hat{j})\\text{ m/s}^2$. Calcula: (a) el instante $t$ en que alcanza su coordenada $y$ mínima (donde $v_y = 0$) y (b) el vector posición $\\vec{r}$ en ese instante.`,
      usesVectors: true,
      requiresUnitConversion: false,
      givenData: [
        { symbol: '\\vec{v}_0', value: `${v0x}î ${v0y}ĵ m/s` },
        { symbol: '\\vec{a}', value: `${fmt(ax, 1)}î + ${fmt(ay, 1)}ĵ m/s²` },
        { symbol: 'v_y(t)', value: '0 m/s en el mínimo de y', isImplicit: true },
      ],
      unknowns: [
        {
          id: 't_vy_zero',
          label: 'Instante donde v_y = 0',
          symbol: 't',
          inputType: 'scalar',
          expectedValue: tRet,
          unit: 's',
          tolerancePercent: 2.0,
        },
        {
          id: 'r_at_vy_zero',
          label: 'Posición en ese instante',
          symbol: '\\vec{r}',
          inputType: 'vector-2d',
          expectedValue: { x: xAtRet, y: yAtRet },
          unit: 'm',
          tolerancePercent: 2.0,
          absoluteTolerance: 0.2,
        },
      ],
      formulaIds: { kinematics: ['kin-2d-const', 'kin-mrua-v'], vectors: ['vec-unit-notation'] },
      hints: {
        planteamiento: 'Al invertir su sentido vertical, $v_y$ pasa por cero ($v_y = v_{0y} + a_y t = 0$), pero $v_x$ NO es cero.',
        estrategia: 'Despeja $t = -v_{0y}/a_y$ y sustituye ese tiempo en ambas coordenadas $x(t)$ e $y(t)$.',
        solucionPasoAPaso: [
          `$0 = ${v0y} + (${fmt(ay, 1)})t \\implies t = ${fmt(tRet, 2)}\\text{ s}$.`,
          `$x = ${fmt(xAtRet, 2)}\\text{ m}$, $\\; y = ${fmt(yAtRet, 2)}\\text{ m}$.`,
        ],
        comprobacion: `Como $v_{0y} < 0$ y $a_y > 0$, la coordenada mínima $y = ${fmt(yAtRet, 2)}\\text{ m}$ es negativa.`,
      },
    };
  },
};

/**
 * Arquetipo K2D3 — Velocidad Relativa 2D (Avión con Viento / Nadador en Río).
 * Invariante estricto: v_pA > 1.25 * v_AG siempre.
 */
export const K2D3Archetype: ArchetypeDefinition = {
  id: 'K2D3',
  code: 'K2D3',
  title: 'Velocidad relativa 2D en río y navegación aérea',
  section: 'kinematics',
  domain: 'relative-velocity',
  difficulty: 3,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 803).int(0, 2);
    const rng = new SeededRandom(seed, 803 + variantIndex);

    if (variantIndex === 0) {
      // Río que fluye al Este (+x) a vRiver, ancho W (Norte +y), bote con vBoatAgua > 1.3 * vRiver
      const vRiver = rng.step(1.2, 2.8, 0.2);
      const vBoat = roundTo(vRiver * rng.step(1.5, 2.4, 0.1), 1);
      const widthW = rng.step(120, 360, 30);

      // Para cruzar recto al Norte (+y): vBoat_x = -vRiver => sin(thetaWestOfNorth) = vRiver / vBoat
      const angleUpstreamDeg = roundTo(radToDeg(Math.asin(vRiver / vBoat)), 2);
      const vNetNorth = Math.sqrt(vBoat * vBoat - vRiver * vRiver);
      const tCross = roundTo(widthW / vNetNorth, 2);

      return {
        id: `K2D3-v0-s${seed}`,
        archetypeId: 'K2D3',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'relative-velocity',
        difficulty: 3,
        title: 'Rumbo compensado aguas arriba para cruce perpendicular de río',
        statement: `Un río de ancho $W = ${widthW}\\text{ m}$ fluye hacia el Este ($+x$) con rapidez $v_{\\text{río}} = ${fmt(vRiver, 1)}\\text{ m/s}$. Un bote capaz de navegar a $v_{\\text{bote/agua}} = ${fmt(vBoat, 1)}\\text{ m/s}$ desea cruzar perpendicularmente desde la orilla Sur hasta la orilla Norte ($+y$) sin derivar corriente abajo. Calcula: (a) el ángulo $\\alpha$ al Oeste del Norte al que debe apuntar la proa y (b) el tiempo de cruce.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_{AG}', value: `+${fmt(vRiver, 1)}î m/s (río al Este)` },
          { symbol: '|\\vec{v}_{pA}|', value: `${fmt(vBoat, 1)} m/s (respecto al agua)` },
          { symbol: 'W', value: `${widthW} m (al Norte)` },
        ],
        unknowns: [
          {
            id: 'alpha_upstream',
            label: 'Ángulo de corrección aguas arriba (desde Norte)',
            symbol: '\\alpha',
            inputType: 'scalar',
            expectedValue: angleUpstreamDeg,
            unit: '°',
            tolerancePercent: 2.5,
            absoluteTolerance: 1.0,
          },
          {
            id: 't_cross_straight',
            label: 'Tiempo de cruce perpendicular',
            symbol: 't_{\\text{cruce}}',
            inputType: 'scalar',
            expectedValue: tCross,
            unit: 's',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-rel-vel', 'kin-mru-pos'], vectors: ['vec-comp', 'vec-mag-2d', 'vec-add-sub'] },
        hints: {
          planteamiento: 'Para que la velocidad neta respecto a tierra $\\vec{v}_{pG} = \\vec{v}_{pA} + \\vec{v}_{AG}$ sea puramente Norte ($v_{pG,x} = 0$), la componente $x$ del bote debe cancelar exactamente al río.',
          estrategia: 'Impón $v_{\\text{bote/agua}}\\sin\\alpha = v_{\\text{río}}$ para hallar $\\alpha$; luego la rapidez efectiva hacia el Norte es $\\sqrt{v_{\\text{bote/agua}}^2 - v_{\\text{río}}^2}$.',
          solucionPasoAPaso: [
            `$\\sin\\alpha = \\frac{${fmt(vRiver, 1)}}{${fmt(vBoat, 1)}} \\implies \\alpha = ${fmt(angleUpstreamDeg, 2)}^\\circ$ al Oeste del Norte.`,
            `$v_{pG,y} = \\sqrt{${fmt(vBoat, 1)}^2 - ${fmt(vRiver, 1)}^2} = ${fmt(vNetNorth, 2)}\\text{ m/s}$.`,
            `$t_{\\text{cruce}} = \\frac{${widthW}}{${fmt(vNetNorth, 2)}} = ${fmt(tCross, 2)}\\text{ s}$.`,
          ],
          comprobacion: `Es físicamente posible porque $v_{\\text{bote/agua}} > v_{\\text{río}}$ ($${fmt(vBoat, 1)} > ${fmt(vRiver, 1)}$).`,
        },
      };
    }

    if (variantIndex === 1) {
      // Apunta perpendicular al río -> deriva lateral corriente abajo
      const vRiver = rng.step(1.5, 3.5, 0.5);
      const vSwimmer = roundTo(Math.max(vRiver * 1.35, rng.step(2.5, 5.0, 0.5)), 2);
      const widthW = rng.step(80, 200, 20);
      const tCross = roundTo(widthW / vSwimmer, 2);
      const driftX = roundTo(vRiver * tCross, 2);

      return {
        id: `K2D3-v1-s${seed}`,
        archetypeId: 'K2D3',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'relative-velocity',
        difficulty: 2,
        title: 'Deriva lateral al cruzar un río apuntando perpendicularmente',
        statement: `Un nadador mantiene siempre su cuerpo orientado perpendicularmente a la corriente ($+y$ Norte) nadando a $v_{pA} = ${fmt(vSwimmer, 2)}\\text{ m/s}$ respecto al agua. El río mide $W = ${widthW}\\text{ m}$ de ancho y su corriente fluye hacia el Este ($+x$) a $v_{AG} = ${fmt(vRiver, 1)}\\text{ m/s}$. Calcula el tiempo de cruce y la deriva lateral aguas abajo al tocar la otra orilla.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\vec{v}_{pA}', value: `${fmt(vSwimmer, 2)}ĵ m/s` },
          { symbol: '\\vec{v}_{AG}', value: `${fmt(vRiver, 1)}î m/s` },
          { symbol: 'W', value: `${widthW} m` },
        ],
        unknowns: [
          {
            id: 't_cross_drift',
            label: 'Tiempo de cruce',
            symbol: 't_{\\text{cruce}}',
            inputType: 'scalar',
            expectedValue: tCross,
            unit: 's',
            tolerancePercent: 2.0,
          },
          {
            id: 'drift_east',
            label: 'Deriva corriente abajo (x)',
            symbol: '\\Delta x_{\\text{deriva}}',
            inputType: 'scalar',
            expectedValue: driftX,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-rel-vel', 'kin-mru-pos'], vectors: ['vec-add-sub'] },
        hints: {
          planteamiento: 'El río arrastra al nadador paralelamente a la orilla ($x$), pero no cambia su avance perpendicular ($y$) hacia el otro lado.',
          estrategia: 'Halla el tiempo con la componente perpendicular $t = W / v_{pA}$ y luego multiplica $\\Delta x_{\\text{deriva}} = v_{AG} t$.',
          solucionPasoAPaso: [
            `$t_{\\text{cruce}} = \\frac{${widthW}}{${fmt(vSwimmer, 2)}} = ${fmt(tCross, 2)}\\text{ s}$.`,
            `$\\Delta x_{\\text{deriva}} = ${fmt(vRiver, 1)}(${fmt(tCross, 2)}) = ${fmt(driftX, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Rapidez total respecto a tierra: $\\sqrt{${fmt(vSwimmer, 2)}^2 + ${fmt(vRiver, 1)}^2} = ${fmt(Math.hypot(vSwimmer, vRiver), 2)}\\text{ m/s}$.`,
        },
      };
    }

    // Variante 2: Avión con viento lateral (componentes y dirección polar real)
    const vPlaneKmh = rng.step(270, 450, 45);
    const vWindKmh = rng.step(45, 108, 9);
    const vPlane = roundTo(vPlaneKmh * KMH_TO_MS, 2);
    const vWind = roundTo(vWindKmh * KMH_TO_MS, 2);
    const windAngle = rng.pick([30, 45, 135, 315]);
    // Avión apunta al Norte (+y, 90°)
    const vxGround = roundTo(vWind * Math.cos(degToRad(windAngle)), 2);
    const vyGround = roundTo(vPlane + vWind * Math.sin(degToRad(windAngle)), 2);
    const vGroundMag = roundTo(Math.hypot(vxGround, vyGround), 2);
    const vGroundAng = roundTo(atan2Deg360(vyGround, vxGround), 2);

    return {
      id: `K2D3-v2-s${seed}`,
      archetypeId: 'K2D3',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'relative-velocity',
      difficulty: 3,
      title: 'Avión con viento oblicuo: velocidad resultante respecto a tierra',
      statement: `El piloto de una avioneta mantiene su nariz apuntando al Norte ($+y$) a una rapidez respecto al aire de $${vPlaneKmh}\\text{ km/h}$, mientras sopla un viento de $${vWindKmh}\\text{ km/h}$ en dirección polar estándar $\\theta_w = ${windAngle}^\\circ$. Calcula en $\\text{m/s}$ la rapidez resultante respecto a tierra y su dirección estándar $[0^\\circ, 360^\\circ)$.`,
      usesVectors: true,
      requiresUnitConversion: true,
      givenData: [
        { symbol: '\\vec{v}_{pA}', value: `${fmt(vPlane, 2)}ĵ m/s (${vPlaneKmh} km/h al Norte)`, conversionNote: 'km/h ÷ 3.6' },
        { symbol: '\\vec{v}_{AG}', value: `${fmt(vWind, 2)} m/s a ${windAngle}° (${vWindKmh} km/h)` },
      ],
      unknowns: [
        {
          id: 'v_ground_plane',
          label: 'Rapidez respecto a tierra',
          symbol: 'v_{pG}',
          inputType: 'scalar',
          expectedValue: vGroundMag,
          unit: 'm/s',
          tolerancePercent: 2.0,
        },
        {
          id: 'ang_ground_plane',
          label: 'Ángulo polar respecto a tierra [0°, 360°)',
          symbol: '\\theta_{pG}',
          inputType: 'angle-deg',
          expectedValue: vGroundAng,
          unit: '°',
          tolerancePercent: 2.0,
          absoluteTolerance: 1.5,
        },
      ],
      formulaIds: { kinematics: ['kin-rel-vel'], vectors: ['conv-units', 'vec-comp', 'vec-add-sub', 'vec-mag-2d', 'vec-angle'] },
      hints: {
        planteamiento: 'Aplica directamente $\\vec{v}_{pG} = \\vec{v}_{pA} + \\vec{v}_{AG}$ sumando componentes cartesianas en $\\text{m/s}$.',
        estrategia: 'Convierte ambas rapideces a $\\text{m/s}$, suma en $x$ e $y$ y pasa el resultado a módulo y ángulo corregido.',
        solucionPasoAPaso: [
          `$v_{pG,x} = ${fmt(vxGround, 2)}\\text{ m/s}$, $\\; v_{pG,y} = ${fmt(vPlane, 2)} + ${fmt(vWind * Math.sin(degToRad(windAngle)), 2)} = ${fmt(vyGround, 2)}\\text{ m/s}$.`,
          `$v_{pG} = ${fmt(vGroundMag, 2)}\\text{ m/s}$, $\\; \\theta_{pG} = ${fmt(vGroundAng, 2)}^\\circ$.`,
        ],
        comprobacion: `Como $v_{pA} > v_w$, $v_{pG,y}$ siempre es positivo (rumbo general hacia el Norte).`,
      },
    };
  },
};

/**
 * Arquetipo K2D4 — Proyectil Simétrico (y_f = y_0).
 */
export const K2D4Archetype: ArchetypeDefinition = {
  id: 'K2D4',
  code: 'K2D4',
  title: 'Proyectil simétrico a igual altura',
  section: 'kinematics',
  domain: 'projectiles',
  difficulty: 2,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 804).int(0, 2);
    const rng = new SeededRandom(seed, 804 + variantIndex);

    if (variantIndex === 0) {
      const v0 = rng.step(20, 50, 2);
      const theta0 = rng.step(25, 65, 5);
      const rad = degToRad(theta0);
      const tFlight = roundTo((2 * v0 * Math.sin(rad)) / G_SI, 2);
      const hMax = roundTo((v0 * v0 * Math.sin(rad) ** 2) / (2 * G_SI), 2);
      const rangeR = roundTo((v0 * v0 * Math.sin(2 * rad)) / G_SI, 2);

      return {
        id: `K2D4-v0-s${seed}`,
        archetypeId: 'K2D4',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'projectiles',
        difficulty: 2,
        title: 'Alcance horizontal, altura máxima y vuelo en terreno plano',
        statement: `Se dispara un proyectil desde un terreno horizontal con rapidez $v_0 = ${v0}\\text{ m/s}$ y ángulo $\\theta_0 = ${theta0}^\\circ$ sobre la horizontal ($g = ${G_SI}\\text{ m/s}^2$). Calcula: (a) la altura máxima $h_{\\max}$ y (b) el alcance horizontal $R$ al aterrizar al mismo nivel.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_0', value: `${v0} m/s` },
          { symbol: '\\theta_0', value: `${theta0}°` },
          { symbol: '\\Delta y', value: '0 m (mismo nivel)', isImplicit: true },
        ],
        unknowns: [
          {
            id: 'h_max_proj',
            label: 'Altura máxima',
            symbol: 'h_{\\max}',
            inputType: 'scalar',
            expectedValue: hMax,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 'range_proj',
            label: 'Alcance horizontal R',
            symbol: 'R',
            inputType: 'scalar',
            expectedValue: rangeR,
            unit: 'm',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-proj-comp', 'kin-proj-sym'], vectors: ['vec-comp'] },
        hints: {
          planteamiento: 'Como $y_f = y_0$, sí es válido usar las ecuaciones cerradas simétricas junto con la descomposición inicial.',
          estrategia: 'Halla $v_{0x} = v_0\\cos\\theta_0$, $v_{0y} = v_0\\sin\\theta_0$, $h_{\\max} = v_{0y}^2/(2g)$, $T = 2v_{0y}/g$ y $R = v_{0x}T$.',
          solucionPasoAPaso: [
            `$h_{\\max} = \\frac{(${v0}\\sin ${theta0}^\\circ)^2}{2(${G_SI})} = ${fmt(hMax, 2)}\\text{ m}$.`,
            `$T = ${fmt(tFlight, 2)}\\text{ s} \\implies R = \\frac{${v0}^2\\sin(${2 * theta0}^\\circ)}{${G_SI}} = ${fmt(rangeR, 2)}\\text{ m}$.`,
          ],
          comprobacion: `Comprueba: $R = v_{0x}T > 0$ y $h_{\\max} > 0$.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Hallar v0 y theta0 conociendo R y T
      const v0x = rng.step(14, 34, 2);
      const tFlight = rng.step(3.0, 6.0, 0.5);
      const rangeR = roundTo(v0x * tFlight, 1);
      const v0y = (G_SI * tFlight) / 2;
      const v0Mag = roundTo(Math.hypot(v0x, v0y), 2);
      const thetaDeg = roundTo(radToDeg(Math.atan2(v0y, v0x)), 2);

      return {
        id: `K2D4-v1-s${seed}`,
        archetypeId: 'K2D4',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'projectiles',
        difficulty: 3,
        title: 'Reconstrucción de (v0, θ0) desde el alcance R y tiempo de vuelo T',
        statement: `Un balón pateado desde el suelo regresa al césped tras $T = ${fmt(tFlight, 1)}\\text{ s}$ con un alcance horizontal total $R = ${fmt(rangeR, 1)}\\text{ m}$ ($g = ${G_SI}\\text{ m/s}^2$). Determina la rapidez inicial $v_0$ y el ángulo de lanzamiento $\\theta_0$ respecto al suelo.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'T', value: `${fmt(tFlight, 1)} s` },
          { symbol: 'R', value: `${fmt(rangeR, 1)} m` },
        ],
        unknowns: [
          {
            id: 'v0_reconstruct',
            label: 'Rapidez inicial v0',
            symbol: 'v_0',
            inputType: 'scalar',
            expectedValue: v0Mag,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'theta0_reconstruct',
            label: 'Ángulo de disparo sobre la horizontal',
            symbol: '\\theta_0',
            inputType: 'scalar',
            expectedValue: thetaDeg,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 0.8,
          },
        ],
        formulaIds: { kinematics: ['kin-proj-sym', 'kin-proj-eq'], vectors: ['vec-mag-2d', 'vec-angle'] },
        hints: {
          planteamiento: 'El eje $x$ tiene velocidad constante ($v_{0x} = R/T$), mientras el tiempo de vuelo fija la componente vertical ($v_{0y} = \\frac{1}{2}gT$).',
          estrategia: 'Calcula primero $(v_{0x}, v_{0y})$ y luego reconstruye el vector inicial por Pitágoras y $\\arctan(v_{0y}/v_{0x})$.',
          solucionPasoAPaso: [
            `$v_{0x} = \\frac{${fmt(rangeR, 1)}}{${fmt(tFlight, 1)}} = ${fmt(v0x, 2)}\\text{ m/s}$, $\\; v_{0y} = \\frac{1}{2}(${G_SI})(${fmt(tFlight, 1)}) = ${fmt(v0y, 2)}\\text{ m/s}$.`,
            `$v_0 = \\sqrt{v_{0x}^2 + v_{0y}^2} = ${fmt(v0Mag, 2)}\\text{ m/s}$, $\\; \\theta_0 = \\arctan\\!\\left(\\frac{v_{0y}}{v_{0x}}\\right) = ${fmt(thetaDeg, 2)}^\\circ$.`,
          ],
          comprobacion: `$0^\\circ < \\theta_0 < 90^\\circ$ porque $v_{0x} > 0$ y $v_{0y} > 0$.`,
        },
      };
    }

    // Variante 2: Hallar theta0 para que R = m * h_max (tan(theta0) = 4 / m)
    const multM = rng.pick([1, 2, 3, 4]);
    const thetaGoal = roundTo(radToDeg(Math.atan(4 / multM)), 2);

    return {
      id: `K2D4-v2-s${seed}`,
      archetypeId: 'K2D4',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'projectiles',
      difficulty: 3,
      title: 'Ángulo de disparo para relación exacta entre alcance y altura máxima',
      statement: `En un terreno horizontal ($y_f = y_0$), ¿con qué ángulo de elevación $\\theta_0$ (en grados) debe lanzarse un proyectil para que su alcance horizontal $R$ sea exactamente $${multM === 1 ? 'igual a' : multM + ' veces'}$ su altura máxima $h_{\\max}$ (es decir, $R = ${multM === 1 ? '' : multM + '\\,'}h_{\\max}$)?`,
      usesVectors: true,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'R / h_{\\max}', value: `${multM}` },
        { symbol: '\\Delta y', value: '0 m', isImplicit: true },
      ],
      unknowns: [
        {
          id: 'theta_ratio',
          label: 'Ángulo de elevación requerido',
          symbol: '\\theta_0',
          inputType: 'scalar',
          expectedValue: thetaGoal,
          unit: '°',
          tolerancePercent: 2.0,
          absoluteTolerance: 0.6,
        },
      ],
      formulaIds: { kinematics: ['kin-proj-sym'], vectors: ['vec-angle'] },
      hints: {
        planteamiento: 'Observa que al dividir las fórmulas de $h_{\\max}$ y $R$, tanto $v_0^2$ como $g$ se cancelan completamente.',
        estrategia: 'Usa $\\sin(2\\theta_0) = 2\\sin\\theta_0\\cos\\theta_0$ al igualar $\\frac{v_0^2\\sin(2\\theta_0)}{g} = ' + multM + '\\frac{v_0^2\\sin^2\\theta_0}{2g}$, obteniendo $\\tan\\theta_0 = \\frac{4}{' + multM + '}$.',
        solucionPasoAPaso: [
          `$\\frac{R}{h_{\\max}} = \\frac{4\\cos\\theta_0}{\\sin\\theta_0} = \\frac{4}{\\tan\\theta_0} = ${multM}$.`,
          `$\\tan\\theta_0 = \\frac{4}{${multM}} \\implies \\theta_0 = \\arctan(${fmt(4 / multM, 4)}) = ${fmt(thetaGoal, 2)}^\\circ$.`,
        ],
        comprobacion: 'El resultado es universal e independiente de la rapidez $v_0$ y del planeta $g$.',
      },
    };
  },
};

/**
 * Arquetipo K2D5 — Proyectil Asimétrico (y_f != y_0: Acantilado / Tejados / Helicóptero).
 */
export const K2D5Archetype: ArchetypeDefinition = {
  id: 'K2D5',
  code: 'K2D5',
  title: 'Proyectil asimétrico con desnivel',
  section: 'kinematics',
  domain: 'projectiles',
  difficulty: 3,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 805).int(0, 2);
    const rng = new SeededRandom(seed, 805 + variantIndex);

    if (variantIndex === 0) {
      // Lanzamiento horizontal desde acantilado de altura H
      const v0 = rng.step(14, 34, 2);
      const cliffH = rng.step(30, 110, 10);
      const tFlight = roundTo(Math.sqrt((2 * cliffH) / G_SI), 2);
      const xImpact = roundTo(v0 * tFlight, 2);
      const vyImpact = -G_SI * tFlight;
      const vImpactMag = roundTo(Math.hypot(v0, vyImpact), 2);
      const vImpactAng = roundTo(atan2Deg360(vyImpact, v0), 2);

      return {
        id: `K2D5-v0-s${seed}`,
        archetypeId: 'K2D5',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'projectiles',
        difficulty: 2,
        title: 'Lanzamiento horizontal desde un acantilado',
        statement: `Desde el borde de un acantilado de altura $H = ${cliffH}\\text{ m}$ se lanza horizontalmente una piedra ($\\theta_0 = 0^\\circ$) con rapidez $v_0 = ${v0}\\text{ m/s}$ ($g = ${G_SI}\\text{ m/s}^2$). Calcula: (a) el alcance horizontal desde la base del acantilado y (b) el módulo de su vector velocidad justo antes de impactar el suelo.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_{0x}', value: `${v0} m/s` },
          { symbol: 'v_{0y}', value: '0 m/s (lanzamiento horizontal)', isImplicit: true },
          { symbol: '\\Delta y', value: `-${cliffH} m` },
        ],
        unknowns: [
          {
            id: 'x_cliff_horiz',
            label: 'Alcance horizontal desde la base',
            symbol: 'x',
            inputType: 'scalar',
            expectedValue: xImpact,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 'v_cliff_horiz',
            label: 'Rapidez de impacto',
            symbol: '|\\vec{v}_f|',
            inputType: 'scalar',
            expectedValue: vImpactMag,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-proj-eq', 'kin-ff-v'], vectors: ['vec-mag-2d', 'vec-angle'] },
        hints: {
          planteamiento: 'Prohibido usar $R = v_0^2\\sin(2\\theta_0)/g$ porque el impacto es a distinta altura ($\\Delta y = -H \\neq 0$).',
          estrategia: 'Halla el tiempo de caída desde $-H = -\\frac{1}{2}gt^2$, calcula $x = v_0 t$, luego $v_y = -gt$ y combina $(v_0, v_y)$ por Pitágoras.',
          solucionPasoAPaso: [
            `$t = \\sqrt{\\frac{2(${cliffH})}{${G_SI}}} = ${fmt(tFlight, 2)}\\text{ s} \\implies x = ${v0}(${fmt(tFlight, 2)}) = ${fmt(xImpact, 2)}\\text{ m}$.`,
            `$v_y = -${fmt(G_SI * tFlight, 2)}\\text{ m/s} \\implies |\\vec{v}_f| = \\sqrt{${v0}^2 + (${fmt(vyImpact, 2)})^2} = ${fmt(vImpactMag, 2)}\\text{ m/s}$ (${fmt(vImpactAng, 1)}°).`,
          ],
          comprobacion: `$|\\vec{v}_f| > v_0$ por la energía cinética ganada al caer $H$ metros.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Lanzamiento inclinado hacia arriba desde acantilado H -> tiempo de vuelo, alcance y ángulo de impacto
      const v0 = rng.step(18, 36, 2);
      const theta0 = rng.step(25, 50, 5);
      const cliffH = rng.step(24, 72, 6);
      const v0x = v0 * Math.cos(degToRad(theta0));
      const v0y = v0 * Math.sin(degToRad(theta0));
      // -cliffH = v0y*t - 0.5*g*t^2  =>  0.5*g*t^2 - v0y*t - cliffH = 0
      const tFlight = roundTo(solvePositiveQuadraticRoot(0.5 * G_SI, -v0y, -cliffH) ?? 4, 2);
      const xImpact = roundTo(v0x * tFlight, 2);
      const vyImpact = v0y - G_SI * tFlight;
      const vImpactAng = roundTo(atan2Deg360(vyImpact, v0x), 2);

      return {
        id: `K2D5-v1-s${seed}`,
        archetypeId: 'K2D5',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'projectiles',
        difficulty: 3,
        title: 'Proyectil oblicuo desde acantilado (alcance y ángulo de impacto)',
        statement: `Desde una plataforma elevada $H = ${cliffH}\\text{ m}$ se dispara un proyectil hacia arriba con $v_0 = ${v0}\\text{ m/s}$ y $\\theta_0 = +${theta0}^\\circ$ sobre la horizontal. Determina: (a) su alcance horizontal $x$ al caer al suelo ($y = 0$) y (b) el ángulo polar estándar $[0^\\circ, 360^\\circ)$ del vector velocidad justo antes del impacto.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_0, \\theta_0', value: `${v0} m/s a +${theta0}°` },
          { symbol: '\\Delta y', value: `-${cliffH} m` },
        ],
        unknowns: [
          {
            id: 'x_cliff_obl',
            label: 'Alcance horizontal x',
            symbol: 'x',
            inputType: 'scalar',
            expectedValue: xImpact,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 'ang_impact_obl',
            label: 'Ángulo polar de la velocidad de impacto [0°, 360°)',
            symbol: '\\theta_f',
            inputType: 'angle-deg',
            expectedValue: vImpactAng,
            unit: '°',
            tolerancePercent: 2.0,
            absoluteTolerance: 1.5,
          },
        ],
        formulaIds: { kinematics: ['kin-proj-comp', 'kin-proj-eq', 'kin-ff-v'], vectors: ['vec-comp', 'vec-angle'] },
        hints: {
          planteamiento: 'Como $\\Delta y = -H$, resuelve la cuadrática vertical $4.905t^2 - v_{0y}t - H = 0$ descartando la raíz negativa.',
          estrategia: 'Con el tiempo positivo $t$, halla $x = v_{0x}t$ y $v_y = v_{0y} - gt$; como $v_x > 0$ y $v_y < 0$, el impacto apunta al cuadrante IV ($270^\\circ < \\theta_f < 360^\\circ$).',
          solucionPasoAPaso: [
            `$v_{0x} = ${fmt(v0x, 2)}\\text{ m/s}$, $v_{0y} = ${fmt(v0y, 2)}\\text{ m/s} \\implies t = ${fmt(tFlight, 2)}\\text{ s}$.`,
            `$x = ${fmt(xImpact, 2)}\\text{ m}$, $v_y = ${fmt(vyImpact, 2)}\\text{ m/s} \\implies \\theta_f = ${fmt(vImpactAng, 2)}^\\circ$.`,
          ],
          comprobacion: `Observa que $-v_{0y} > v_y$ porque cae debajo del punto de lanzamiento.`,
        },
      };
    }

    // Variante 2: Salto entre tejados o paquete desde helicóptero en ascenso horizontal+vertical
    const vHeliKmh = rng.step(72, 144, 18);
    const vHeliX = vHeliKmh * KMH_TO_MS;
    const hDrop = rng.step(40, 120, 10);
    const tDrop = roundTo(Math.sqrt((2 * hDrop) / G_SI), 2);
    const xAhead = roundTo(vHeliX * tDrop, 2);

    return {
      id: `K2D5-v2-s${seed}`,
      archetypeId: 'K2D5',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'projectiles',
      difficulty: 2,
      title: 'Paquete soltado desde helicóptero en vuelo horizontal',
      statement: `Un avión de rescate vuela horizontalmente a altitud constante $H = ${hDrop}\\text{ m}$ y rapidez de $${vHeliKmh}\\text{ km/h}$ cuando libera una caja de víveres. ¿A qué distancia horizontal $x$ antes de pasar sobre la vertical del objetivo debe soltar la caja, y cuánto tiempo permanece en el aire?`,
      usesVectors: true,
      requiresUnitConversion: true,
      givenData: [
        { symbol: 'v_{0x}', value: `${fmt(vHeliX, 2)} m/s`, conversionNote: `${vHeliKmh} km/h ÷ 3.6` },
        { symbol: 'v_{0y}', value: '0 m/s', isImplicit: true },
        { symbol: 'H', value: `${hDrop} m` },
      ],
      unknowns: [
        {
          id: 't_drop_plane',
          label: 'Tiempo de vuelo de la caja',
          symbol: 't',
          inputType: 'scalar',
          expectedValue: tDrop,
          unit: 's',
          tolerancePercent: 2.0,
        },
        {
          id: 'x_drop_plane',
          label: 'Distancia horizontal previa de lanzamiento',
          symbol: 'x',
          inputType: 'scalar',
          expectedValue: xAhead,
          unit: 'm',
          tolerancePercent: 2.0,
        },
      ],
      formulaIds: { kinematics: ['kin-proj-eq'], vectors: ['conv-units'] },
      hints: {
        planteamiento: 'Al soltarse desde el avión, la caja conserva la velocidad horizontal del avión ($v_{0x}$) y tiene velocidad vertical inicial nula ($v_{0y} = 0$).',
        estrategia: 'Convierte la rapidez del avión a $\\text{m/s}$, halla $t = \\sqrt{2H/g}$ y calcula $x = v_{0x} t$.',
        solucionPasoAPaso: [
          `$v_{0x} = ${fmt(vHeliX, 2)}\\text{ m/s}$.`,
          `$t = \\sqrt{\\frac{2(${hDrop})}{${G_SI}}} = ${fmt(tDrop, 2)}\\text{ s} \\implies x = ${fmt(xAhead, 2)}\\text{ m}$.`,
        ],
        comprobacion: 'Mientras cae, el avión permanece justo en la vertical encima de la caja.',
      },
    };
  },
};

/**
 * Arquetipo K2D6 — Proyectil con Obstáculo / Diana Elevada (Trayectoria y(x)).
 */
export const K2D6Archetype: ArchetypeDefinition = {
  id: 'K2D6',
  code: 'K2D6',
  title: 'Proyectil sobre obstáculo o diana elevada',
  section: 'kinematics',
  domain: 'projectiles',
  difficulty: 3,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 806).int(0, 2);
    const rng = new SeededRandom(seed, 806 + variantIndex);

    if (variantIndex === 0) {
      // Muro a distancia x1 de altura hWall; elegimos v0 y theta0 tales que pase por encima con margen > 0.5 m
      const theta0 = rng.step(35, 55, 5);
      const v0 = rng.step(22, 34, 2);
      const rad = degToRad(theta0);
      const rTotal = (v0 * v0 * Math.sin(2 * rad)) / G_SI;
      const x1 = roundTo(rTotal * rng.pick([0.45, 0.55, 0.65]), 1);
      const yAtX1 = roundTo(
        Math.tan(rad) * x1 - (G_SI * x1 * x1) / (2 * v0 * v0 * Math.cos(rad) ** 2),
        2
      );
      const hWall = roundTo(Math.max(1.5, yAtX1 - rng.step(1.5, 4.0, 0.5)), 2);
      const margin = roundTo(yAtX1 - hWall, 2);

      return {
        id: `K2D6-v0-s${seed}`,
        archetypeId: 'K2D6',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'projectiles',
        difficulty: 2,
        title: 'Verificación de altura sobre muro a distancia x',
        statement: `Un jugador patea un balón desde el suelo con $v_0 = ${v0}\\text{ m/s}$ y $\\theta_0 = ${theta0}^\\circ$ hacia un muro de altura $h_{\\text{muro}} = ${fmt(hWall, 2)}\\text{ m}$ ubicado a $x_1 = ${fmt(x1, 1)}\\text{ m}$. Calcula: (a) la altura $y(x_1)$ del balón al cruzar la vertical del muro y (b) el margen vertical $\\Delta y_{\\text{libre}} = y(x_1) - h_{\\text{muro}}$ por el que lo supera.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'v_0, \\theta_0', value: `${v0} m/s a ${theta0}°` },
          { symbol: 'x_1', value: `${fmt(x1, 1)} m` },
          { symbol: 'h_{\\text{muro}}', value: `${fmt(hWall, 2)} m` },
        ],
        unknowns: [
          {
            id: 'y_at_wall',
            label: 'Altura del balón al cruzar x1',
            symbol: 'y(x_1)',
            inputType: 'scalar',
            expectedValue: yAtX1,
            unit: 'm',
            tolerancePercent: 2.0,
          },
          {
            id: 'margin_wall',
            label: 'Margen por encima del muro',
            symbol: '\\Delta y_{\\text{libre}}',
            inputType: 'scalar',
            expectedValue: margin,
            unit: 'm',
            tolerancePercent: 4.0,
            absoluteTolerance: 0.15,
          },
        ],
        formulaIds: { kinematics: ['kin-proj-traj', 'kin-proj-eq'], vectors: ['vec-comp'] },
        hints: {
          planteamiento: 'La ecuación de trayectoria $y(x)$ evita despejar el tiempo cuando solo interesa saber a qué altura pasa en una coordenada horizontal $x_1$.',
          estrategia: 'Evalúa $y(x_1) = (\\tan\\theta_0)x_1 - \\frac{g\\,x_1^2}{2v_0^2\\cos^2\\theta_0}$ y resta $h_{\\text{muro}}$.',
          solucionPasoAPaso: [
            `$y(${fmt(x1, 1)}) = \\tan(${theta0}^\\circ)(${fmt(x1, 1)}) - \\frac{${G_SI}(${fmt(x1, 1)})^2}{2(${v0})^2\\cos^2(${theta0}^\\circ)} = ${fmt(yAtX1, 2)}\\text{ m}$.`,
            `Margen libre: $${fmt(yAtX1, 2)} - ${fmt(hWall, 2)} = ${fmt(margin, 2)}\\text{ m}$ (lo supera limpiamente).`,
          ],
          comprobacion: `Como $y(x_1) > h_{\\text{muro}} > 0$, el margen positivo confirma que pasa por arriba.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Rapidez mínima v0 para impactar diana elevada (x1, h1) garantizando x1*tan(theta0) > h1
      const theta0 = rng.step(40, 60, 5);
      const rad = degToRad(theta0);
      const x1 = rng.step(20, 50, 5);
      const maxH = x1 * Math.tan(rad);
      const h1 = roundTo(maxH * rng.pick([0.35, 0.45, 0.55]), 1);
      const denom = 2 * Math.cos(rad) ** 2 * (x1 * Math.tan(rad) - h1);
      const v0Needed = roundTo(Math.sqrt((G_SI * x1 * x1) / denom), 2);
      const tHit = roundTo(x1 / (v0Needed * Math.cos(rad)), 2);

      return {
        id: `K2D6-v1-s${seed}`,
        archetypeId: 'K2D6',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'projectiles',
        difficulty: 3,
        title: 'Rapidez requerida para impactar una diana elevada (x1, h1)',
        statement: `Un chorro de agua sale desde el suelo formando un ángulo $\\theta_0 = ${theta0}^\\circ$ para golpear una ventana en llamas ubicada a distancia horizontal $x_1 = ${x1}\\text{ m}$ y altura $h_1 = ${fmt(h1, 1)}\\text{ m}$. Calcula la rapidez inicial $v_0$ necesaria y el tiempo $t$ que tarda el agua en alcanzar la ventana.`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: '\\theta_0', value: `${theta0}°` },
          { symbol: '(x_1, h_1)', value: `(${x1} m, ${fmt(h1, 1)} m)` },
        ],
        unknowns: [
          {
            id: 'v0_target',
            label: 'Rapidez de salida v0',
            symbol: 'v_0',
            inputType: 'scalar',
            expectedValue: v0Needed,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 't_target',
            label: 'Tiempo de llegada a la diana',
            symbol: 't',
            inputType: 'scalar',
            expectedValue: tHit,
            unit: 's',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-proj-traj', 'kin-proj-eq'], vectors: ['vec-comp'] },
        hints: {
          planteamiento: 'Como $h_1 < x_1\\tan\\theta_0$, el objetivo se halla por debajo de la línea recta tangente de disparo y es alcanzable.',
          estrategia: 'Sustituye $(x_1, h_1)$ en $y(x)$ para despejar $v_0^2 = \\frac{g x_1^2}{2\\cos^2\\theta_0(x_1\\tan\\theta_0 - h_1)}$ y luego calcula $t = x_1 / (v_0\\cos\\theta_0)$.',
          solucionPasoAPaso: [
            `$v_0 = \\sqrt{\\frac{${G_SI}(${x1})^2}{2\\cos^2(${theta0}^\\circ)(${x1}\\tan ${theta0}^\\circ - ${fmt(h1, 1)})}} = ${fmt(v0Needed, 2)}\\text{ m/s}$.`,
            `$t = \\frac{${x1}}{${fmt(v0Needed, 2)}\\cos(${theta0}^\\circ)} = ${fmt(tHit, 2)}\\text{ s}$.`,
          ],
          comprobacion: `Comprueba: $v_{0y}t - 4.905t^2 \\approx ${fmt(h1, 1)}\\text{ m}$.`,
        },
      };
    }

    // Variante 2: Componente vertical vy al cruzar x1 (sube o baja) y ángulo instantáneo
    const v0 = rng.step(24, 38, 2);
    const theta0 = rng.step(35, 55, 5);
    const rad = degToRad(theta0);
    const rTotal = (v0 * v0 * Math.sin(2 * rad)) / G_SI;
    // Elegir x1 claramente después de R/2 (en caída, vy < 0) o antes de R/2 (subiendo, vy > 0)
    const afterPeak = rng.chance(0.5);
    const x1 = roundTo(rTotal * (afterPeak ? 0.72 : 0.28), 1);
    const tAtX1 = x1 / (v0 * Math.cos(rad));
    const vxAtX1 = v0 * Math.cos(rad);
    const vyAtX1 = roundTo(v0 * Math.sin(rad) - G_SI * tAtX1, 2);
    const angAtX1 = roundTo(atan2Deg360(vyAtX1, vxAtX1), 2);

    return {
      id: `K2D6-v2-s${seed}`,
      archetypeId: 'K2D6',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'projectiles',
      difficulty: 3,
      title: 'Estado ascendente o descendente al impactar una diana',
      statement: `Un proyectil disparado desde el suelo con $v_0 = ${v0}\\text{ m/s}$ y $\\theta_0 = ${theta0}^\\circ$ cruza un sensor vertical situado a $x_1 = ${fmt(x1, 1)}\\text{ m}$. Calcula: (a) la componente vertical de velocidad $v_y$ en ese instante (con su signo) y (b) el ángulo estándar $[0^\\circ, 360^\\circ)$ del vector velocidad al cruzar $x_1$.`,
      usesVectors: true,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'v_0, \\theta_0', value: `${v0} m/s a ${theta0}°` },
        { symbol: 'x_1', value: `${fmt(x1, 1)} m` },
      ],
      unknowns: [
        {
          id: 'vy_at_x1',
          label: 'Componente vertical v_y al cruzar x1',
          symbol: 'v_y',
          inputType: 'scalar',
          expectedValue: vyAtX1,
          unit: 'm/s',
          tolerancePercent: 2.5,
          absoluteTolerance: 0.2,
        },
        {
          id: 'ang_at_x1',
          label: 'Ángulo polar de la velocidad al cruzar x1',
          symbol: '\\theta',
          inputType: 'angle-deg',
          expectedValue: angAtX1,
          unit: '°',
          tolerancePercent: 2.0,
          absoluteTolerance: 1.5,
        },
      ],
      formulaIds: { kinematics: ['kin-proj-comp', 'kin-proj-eq', 'kin-ff-v'], vectors: ['vec-comp', 'vec-angle'] },
      hints: {
        planteamiento: 'El signo de $v_y$ responde si aún está subiendo ($v_y > 0$, cuadrante I) o si ya está descendiendo ($v_y < 0$, cuadrante IV).',
        estrategia: 'Halla $t = x_1 / (v_0\\cos\\theta_0)$, evalúa $v_y = v_0\\sin\\theta_0 - gt$ y usa $\\arctan(v_y / v_{0x})$ llevando al intervalo $[0^\\circ, 360^\\circ)$.',
        solucionPasoAPaso: [
          `$t = \\frac{${fmt(x1, 1)}}{${fmt(vxAtX1, 2)}} = ${fmt(tAtX1, 2)}\\text{ s}$.`,
          `$v_y = ${fmt(v0 * Math.sin(rad), 2)} - ${G_SI}(${fmt(tAtX1, 2)}) = ${fmt(vyAtX1, 2)}\\text{ m/s}$ (${vyAtX1 > 0 ? 'subiendo' : 'bajando'}).`,
          `Ángulo polar del vector velocidad: $\\theta = ${fmt(angAtX1, 2)}^\\circ$.`,
        ],
        comprobacion: `${afterPeak ? 'Como ya pasó la cima, vy < 0 y θ está en cuadrante IV.' : 'Aún no llega a la cima, así que vy > 0 y θ está en cuadrante I.'}`,
      },
    };
  },
};

/**
 * Arquetipo K2D7 — Movimiento Circular Uniforme y No Uniforme.
 */
export const K2D7Archetype: ArchetypeDefinition = {
  id: 'K2D7',
  code: 'K2D7',
  title: 'Movimiento circular uniforme y aceleración tangencial/total',
  section: 'kinematics',
  domain: 'circular-motion',
  difficulty: 2,
  usesVectors: true,
  variantsCount: 3,
  generate(seed: number, explicitVariant?: number): GeneratedProblem {
    const variantIndex = explicitVariant !== undefined ? ((explicitVariant % 3) + 3) % 3 : new SeededRandom(seed, 807).int(0, 2);
    const rng = new SeededRandom(seed, 807 + variantIndex);

    if (variantIndex === 0) {
      // Centrifugadora en rev/min -> rapidez tangencial y aceleración centrípeta en múltiplos de g
      const rpm = rng.step(1200, 4800, 600);
      const radiusCm = rng.step(10, 24, 2);
      const radiusM = radiusCm / 100;
      const freqHz = rpm * RPM_TO_HZ;
      const periodT = 1 / freqHz;
      const vTang = roundTo((2 * Math.PI * radiusM) / periodT, 2);
      const ac = roundTo((vTang * vTang) / radiusM, 2);
      const acInG = roundTo(ac / G_SI, 1);

      return {
        id: `K2D7-v0-s${seed}`,
        archetypeId: 'K2D7',
        variantIndex: 0,
        seed,
        section: 'kinematics',
        domain: 'circular-motion',
        difficulty: 2,
        title: 'Centrifugadora en rev/min y aceleración centrípeta en múltiplos de g',
        statement: `Una centrifugadora de laboratorio hace girar muestras a $${rpm}\\text{ rev/min}$ en una trayectoria circular de radio $r = ${radiusCm}\\text{ cm}$. Calcula: (a) la rapidez tangencial $v$ de la muestra en $\\text{m/s}$ y (b) su aceleración centrípeta $a_c$ expresada en $\\text{m/s}^2$.`,
        usesVectors: true,
        requiresUnitConversion: true,
        givenData: [
          { symbol: 'f', value: `${fmt(freqHz, 1)} Hz (T = ${fmt(periodT, 4)} s)`, conversionNote: `${rpm} rev/min ÷ 60` },
          { symbol: 'r', value: `${fmt(radiusM, 2)} m`, conversionNote: `${radiusCm} cm ÷ 100` },
        ],
        unknowns: [
          {
            id: 'v_centrifuge',
            label: 'Rapidez tangencial',
            symbol: 'v',
            inputType: 'scalar',
            expectedValue: vTang,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'ac_centrifuge',
            label: 'Aceleración centrípeta',
            symbol: 'a_c',
            inputType: 'scalar',
            expectedValue: ac,
            unit: 'm/s²',
            tolerancePercent: 2.5,
          },
        ],
        formulaIds: { kinematics: ['kin-circ-ac'], vectors: ['conv-units'] },
        hints: {
          planteamiento: 'Convierte primero las revoluciones por minuto a periodo $T = 60 / \\text{rpm}$ (en segundos) y el radio a metros.',
          estrategia: 'Calcula $v = \\frac{2\\pi r}{T}$ y luego $a_c = \\frac{v^2}{r}$.',
          solucionPasoAPaso: [
            `$T = \\frac{60}{${rpm}} = ${fmt(periodT, 4)}\\text{ s}$, $\\; r = ${fmt(radiusM, 2)}\\text{ m}$.`,
            `$v = \\frac{2\\pi(${fmt(radiusM, 2)})}{${fmt(periodT, 4)}} = ${fmt(vTang, 2)}\\text{ m/s}$.`,
            `$a_c = \\frac{(${fmt(vTang, 2)})^2}{${fmt(radiusM, 2)}} = ${fmt(ac, 2)}\\text{ m/s}^2 \\; (\\approx ${fmt(acInG, 0)}\\,g)$.`,
          ],
          comprobacion: `Comprueba con $a_c = 4\\pi^2 r / T^2 \\approx ${fmt(ac, 2)}\\text{ m/s}^2$.`,
        },
      };
    }

    if (variantIndex === 1) {
      // Curva circular con aceleración centrípeta objetivo -> rapidez máxima en km/h o radio necesario
      const radiusM = rng.step(60, 220, 20);
      const aMaxG = rng.step(0.4, 0.9, 0.1);
      const aMax = aMaxG * G_SI;
      const vMax = roundTo(Math.sqrt(aMax * radiusM), 2);

      return {
        id: `K2D7-v1-s${seed}`,
        archetypeId: 'K2D7',
        variantIndex: 1,
        seed,
        section: 'kinematics',
        domain: 'circular-motion',
        difficulty: 2,
        title: 'Rapidez segura en curva con aceleración lateral límite',
        statement: `Una curva circular de autopista tiene radio $r = ${radiusM}\\text{ m}$. Para garantizar confort y adherencia, la aceleración centrípeta no debe superar $${fmt(aMaxG, 1)}\\,g$ ($g = ${G_SI}\\text{ m/s}^2$). ¿Cuál es la rapidez máxima permitida en $\\text{m/s}$ y el periodo completo $T$ que correspondería a una circunferencia de ese radio?`,
        usesVectors: true,
        requiresUnitConversion: false,
        givenData: [
          { symbol: 'r', value: `${radiusM} m` },
          { symbol: 'a_{c,\\text{máx}}', value: `${fmt(aMax, 2)} m/s² (${fmt(aMaxG, 1)} g)` },
        ],
        unknowns: [
          {
            id: 'v_curve_max',
            label: 'Rapidez máxima permitida',
            symbol: 'v_{\\text{máx}}',
            inputType: 'scalar',
            expectedValue: vMax,
            unit: 'm/s',
            tolerancePercent: 2.0,
          },
          {
            id: 'T_curve',
            label: 'Periodo equivalente 2πr/v',
            symbol: 'T',
            inputType: 'scalar',
            expectedValue: roundTo((2 * Math.PI * radiusM) / vMax, 2),
            unit: 's',
            tolerancePercent: 2.0,
          },
        ],
        formulaIds: { kinematics: ['kin-circ-ac'], vectors: ['vec-mag-2d'] },
        hints: {
          planteamiento: 'A velocidad constante en módulo, toda la aceleración es centrípeta ($a_c = v^2 / r$) dirigida hacia el centro de la curva.',
          estrategia: 'Despeja $v = \\sqrt{a_c \\cdot r}$ y luego evalúa $T = 2\\pi r / v$.',
          solucionPasoAPaso: [
            `$a_c = ${fmt(aMaxG, 1)} \\times ${G_SI} = ${fmt(aMax, 2)}\\text{ m/s}^2$.`,
            `$v_{\\text{máx}} = \\sqrt{${fmt(aMax, 2)} \\times ${radiusM}} = ${fmt(vMax, 2)}\\text{ m/s}$, $\\; T = ${fmt((2 * Math.PI * radiusM) / vMax, 2)}\\text{ s}$.`,
          ],
          comprobacion: `Comprueba: $v_{\\text{máx}}^2 / r \\approx ${fmt(aMax, 2)}\\text{ m/s}^2$.`,
        },
      };
    }

    // Variante 2: Circular NO uniforme con aceleración tangencial constante at = Δv / Δt
    const radiusM = rng.step(40, 120, 10);
    const vInit = rng.step(8, 16, 2);
    const aTang = rng.step(1.5, 4.0, 0.5);
    const dt = rng.step(3, 6, 1);
    const vFinal = vInit + aTang * dt;
    const acFinal = roundTo((vFinal * vFinal) / radiusM, 2);
    const aTotal = roundTo(Math.hypot(acFinal, aTang), 2);
    // Ángulo respecto al vector radial entrante (entre ac y aTotal) = atan2(at, ac)
    const angleToRadial = roundTo(radToDeg(Math.atan2(aTang, acFinal)), 2);

    return {
      id: `K2D7-v2-s${seed}`,
      archetypeId: 'K2D7',
      variantIndex: 2,
      seed,
      section: 'kinematics',
      domain: 'circular-motion',
      difficulty: 3,
      title: 'Movimiento circular no uniforme: aceleración total y ángulo radial',
      statement: `Un ciclista entra en una pista circular de radio $r = ${radiusM}\\text{ m}$ con rapidez $v_0 = ${vInit}\\text{ m/s}$ y aumenta su rapidez uniformemente a razón de $a_t = \\frac{\\Delta v}{\\Delta t} = ${fmt(aTang, 1)}\\text{ m/s}^2$ durante $\\Delta t = ${dt}\\text{ s}$. Al cumplirse los $${dt}\\text{ s}$, calcula: (a) la magnitud de su aceleración total $a = \\sqrt{a_c^2 + a_t^2}$ y (b) el ángulo que forma $\\vec{a}$ respecto a la dirección radial centrípeta.`,
      usesVectors: true,
      requiresUnitConversion: false,
      givenData: [
        { symbol: 'r', value: `${radiusM} m` },
        { symbol: 'v_0, \\Delta t', value: `${vInit} m/s, ${dt} s` },
        { symbol: 'a_t', value: `${fmt(aTang, 1)} m/s² (cte)` },
      ],
      unknowns: [
        {
          id: 'a_total_circ',
          label: 'Magnitud de la aceleración total',
          symbol: 'a',
          inputType: 'scalar',
          expectedValue: aTotal,
          unit: 'm/s²',
          tolerancePercent: 2.0,
        },
        {
          id: 'ang_radial_circ',
          label: 'Ángulo respecto a la dirección radial',
          symbol: '\\phi',
          inputType: 'scalar',
          expectedValue: angleToRadial,
          unit: '°',
          tolerancePercent: 2.5,
          absoluteTolerance: 1.0,
        },
      ],
      formulaIds: { kinematics: ['kin-circ-ac', 'kin-circ-tot'], vectors: ['vec-mag-2d', 'vec-angle'] },
      hints: {
        planteamiento: 'Cuando cambia la rapidez en una curva, existen dos componentes vectoriales perpendiculares: $a_t$ (tangente) y $a_c = v^2/r$ (hacia el centro).',
        estrategia: 'Halla primero $v = v_0 + a_t\\Delta t$, luego $a_c = v^2/r$, combina por Pitágoras $a = \\sqrt{a_c^2 + a_t^2}$ y usa $\\phi = \\arctan(a_t / a_c)$.',
        solucionPasoAPaso: [
          `$v = ${vInit} + ${fmt(aTang, 1)}(${dt}) = ${fmt(vFinal, 1)}\\text{ m/s} \\implies a_c = \\frac{${fmt(vFinal, 1)}^2}{${radiusM}} = ${fmt(acFinal, 2)}\\text{ m/s}^2$.`,
          `$a = \\sqrt{(${fmt(acFinal, 2)})^2 + (${fmt(aTang, 1)})^2} = ${fmt(aTotal, 2)}\\text{ m/s}^2$.`,
          `$\\phi = \\arctan\\!\\left(\\frac{${fmt(aTang, 1)}}{${fmt(acFinal, 2)}}\\right) = ${fmt(angleToRadial, 2)}^\\circ$.`,
        ],
        comprobacion: `Siempre $a > a_c$ y $a > a_t$, con $0^\\circ < \\phi < 90^\\circ$.`,
      },
    };
  },
};

/** Arquetipos de Cinemática 2D, Relativa, Proyectiles y Circular (K2D1–K2D7). */
export const KINEMATICS_2D_ARCHETYPES: ArchetypeDefinition[] = [
  K2D1Archetype,
  K2D2Archetype,
  K2D3Archetype,
  K2D4Archetype,
  K2D5Archetype,
  K2D6Archetype,
  K2D7Archetype,
];
