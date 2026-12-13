/**
 * @file interactiveFlashcards.ts
 * @description Banco de 45 fichas interactivas base (9 por cada una de las 5 mecánicas)
 * más generadores procedurales infinitos para la Brújula de Cuadrantes y el Selector
 * de Ecuaciones. Estrictamente libre de derivadas, límites e integrales (Tipler & Mosca).
 */

import {
  atan2Deg360,
  calculatorAtanDeg,
  fmt,
  getCartesianQuadrant,
  roundTo,
} from '../engine/mathUtils.ts';
import { SeededRandom } from '../engine/prng.ts';
import type { InteractiveFlashcard } from '../types.ts';

/** 45 Fichas interactivas iniciales distribuidas equitativamente en 5 mecánicas. */
export const BASE_INTERACTIVE_FLASHCARDS: InteractiveFlashcard[] = [
  // ============================================================================
  // MECÁNICA 1: SELECTOR DE ECUACIÓN (9 FICHAS)
  // ============================================================================
  {
    id: 'fc-eq-1',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Elige la fórmula directa de MRUA sin hacer despejes previos:',
    payload: {
      knownChips: ['$v_{0x}$', '$a_x$', '$\\Delta x$'],
      targetUnknown: '$v_x$',
      missingLabel: 'Sin $t$',
      options: [
        { id: 'a', formulaId: 'kin-mrua-v', latex: 'v_x = v_{0x} + a_x t', whyWrongIfSelected: 'Requiere el tiempo $t$, que no conoces.' },
        { id: 'b', formulaId: 'kin-mrua-v2', latex: 'v_x^2 = v_{0x}^2 + 2a_x\\Delta x' },
        { id: 'c', formulaId: 'kin-mrua-x', latex: '\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2', whyWrongIfSelected: 'Incluye $t$ en primer y segundo grado y no contiene $v_x$.' },
        { id: 'd', formulaId: 'kin-mrua-xavg', latex: '\\Delta x = \\frac{1}{2}(v_{0x}+v_x)t', whyWrongIfSelected: 'Depende del tiempo $t$, ausente en el enunciado.' },
      ],
      correctOptionId: 'b',
    },
    explanation: 'Cuando el tiempo $t$ está completamente ausente entre datos e incógnita en MRUA, $v_x^2 = v_{0x}^2 + 2a_x\\Delta x$ resuelve $v_x$ en un solo paso.',
    relatedFormulaIds: ['kin-mrua-v2'],
  },
  {
    id: 'fc-eq-2',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Elige la fórmula directa para hallar $\\Delta x$ sin usar aceleración:',
    payload: {
      knownChips: ['$v_{0x}$', '$v_x$', '$t$'],
      targetUnknown: '$\\Delta x$',
      missingLabel: 'Sin $a_x$',
      options: [
        { id: 'a', formulaId: 'kin-mrua-xavg', latex: '\\Delta x = \\frac{1}{2}(v_{0x} + v_x)t' },
        { id: 'b', formulaId: 'kin-mrua-x', latex: '\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2', whyWrongIfSelected: 'Te obligaría a hallar primero $a_x = (v_x-v_{0x})/t$.' },
        { id: 'c', formulaId: 'kin-mrua-v2', latex: 'v_x^2 = v_{0x}^2 + 2a_x\\Delta x', whyWrongIfSelected: 'También exige calcular $a_x$ primero.' },
        { id: 'd', formulaId: 'kin-mru-pos', latex: '\\Delta x = v_{0x}t', whyWrongIfSelected: 'Solo sirve si $a_x = 0$, pero aquí $v_x \\neq v_{0x}$.' },
      ],
      correctOptionId: 'a',
    },
    explanation: 'Si $a_x$ es constante y conoces velocidad inicial, velocidad final y tiempo, la ecuación de velocidad promedio $\\Delta x = \\frac{1}{2}(v_{0x}+v_x)t$ ahorra calcular $a_x$.',
    relatedFormulaIds: ['kin-mrua-xavg'],
  },
  {
    id: 'fc-eq-3',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: '¿Qué ecuación da directamente la posición/desplazamiento sin conocer la velocidad final?',
    payload: {
      knownChips: ['$v_{0x}$', '$a_x$', '$t$'],
      targetUnknown: '$\\Delta x$',
      missingLabel: 'Sin $v_x$',
      options: [
        { id: 'a', formulaId: 'kin-mrua-v', latex: 'v_x = v_{0x} + a_x t', whyWrongIfSelected: 'No contiene la incógnita $\\Delta x$.' },
        { id: 'b', formulaId: 'kin-mrua-xavg', latex: '\\Delta x = \\frac{1}{2}(v_{0x}+v_x)t', whyWrongIfSelected: 'Requiere conocer primero $v_x$.' },
        { id: 'c', formulaId: 'kin-mrua-x', latex: '\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2' },
        { id: 'd', formulaId: 'kin-mrua-v2', latex: 'v_x^2 = v_{0x}^2 + 2a_x\\Delta x', whyWrongIfSelected: 'Necesita $v_x$ como dato.' },
      ],
      correctOptionId: 'c',
    },
    explanation: '$\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2$ es la única de las cuatro ecuaciones donde la velocidad final $v_x$ no aparece.',
    relatedFormulaIds: ['kin-mrua-x'],
  },
  {
    id: 'fc-eq-4',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'El móvil frena uniformemente en un intervalo conocido y desconoces su desplazamiento:',
    payload: {
      knownChips: ['$v_{0x}$', '$a_x$', '$t$'],
      targetUnknown: '$v_x$',
      missingLabel: 'Sin $\\Delta x$',
      options: [
        { id: 'a', formulaId: 'kin-mrua-v', latex: 'v_x = v_{0x} + a_x t' },
        { id: 'b', formulaId: 'kin-mrua-v2', latex: 'v_x^2 = v_{0x}^2 + 2a_x\\Delta x', whyWrongIfSelected: 'Exige conocer $\\Delta x$, ausente en los datos.' },
        { id: 'c', formulaId: 'kin-mrua-x', latex: '\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2', whyWrongIfSelected: 'No contiene $v_x$.' },
        { id: 'd', formulaId: 'kin-vel-avg', latex: 'v_{mx} = \\frac{\\Delta x}{\\Delta t}', whyWrongIfSelected: 'Usa $\\Delta x$ y halla promedio, no velocidad final.' },
      ],
      correctOptionId: 'a',
    },
    explanation: 'Cuando no aparece $\\Delta x$, la relación lineal $v_x = v_{0x} + a_x t$ entrega $v_x$ de forma inmediata.',
    relatedFormulaIds: ['kin-mrua-v'],
  },
  {
    id: 'fc-eq-5',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'free-fall',
    prompt: 'Lanzamiento vertical desde el suelo pidiendo altura máxima (conoces $v_{0y}$ y $g$):',
    payload: {
      knownChips: ['$v_{0y}$', '$v_y = 0$', '$g$'],
      targetUnknown: '$h_{\\max}$',
      missingLabel: 'Sin $t$',
      options: [
        { id: 'a', formulaId: 'kin-ff-v', latex: 'v_y = v_{0y} - gt', whyWrongIfSelected: 'Solo sirve para hallar primero $t_{\\text{subida}}$.' },
        { id: 'b', formulaId: 'kin-ff-y', latex: '\\Delta y = v_{0y}t - \\frac{1}{2}gt^2', whyWrongIfSelected: 'Te obligaría a calcular $t$ primero.' },
        { id: 'c', formulaId: 'kin-ff-v2', latex: 'v_y^2 = v_{0y}^2 - 2g\\Delta y' },
        { id: 'd', formulaId: 'kin-proj-sym', latex: 'R = \\frac{v_0^2}{g}\\sin(2\\theta_0)', whyWrongIfSelected: 'Calcula alcance horizontal 2D, no altura vertical.' },
      ],
      correctOptionId: 'c',
    },
    explanation: 'En el punto más alto $v_y = 0$; usando $v_y^2 = v_{0y}^2 - 2g\\Delta y$ obtienes directamente $h_{\\max} = v_{0y}^2/(2g)$ sin pasar por $t$.',
    relatedFormulaIds: ['kin-ff-v2'],
  },
  {
    id: 'fc-eq-6',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'projectiles',
    prompt: 'Un balón lanzado con $(v_0, \\theta_0)$ debe superar un muro de altura $h$ situado a distancia $x_1$:',
    payload: {
      knownChips: ['$v_0$', '$\\theta_0$', '$x_1$'],
      targetUnknown: '$y(x_1)$',
      missingLabel: 'Sin $t$',
      options: [
        { id: 'a', formulaId: 'kin-proj-sym', latex: 'R = \\frac{v_0^2}{g}\\sin(2\\theta_0)', whyWrongIfSelected: 'Solo da dónde cae al suelo ($y=0$), no la altura en $x_1$.' },
        { id: 'b', formulaId: 'kin-proj-traj', latex: 'y(x) = (\\tan\\theta_0)x - \\frac{g}{2v_0^2\\cos^2\\theta_0}x^2' },
        { id: 'c', formulaId: 'kin-proj-eq', latex: 'x = v_{0x}t', whyWrongIfSelected: 'Es solo la ecuación horizontal; requiere un paso extra para $t$ y otro para $y$.' },
        { id: 'd', formulaId: 'kin-ff-v2', latex: 'v_y^2 = v_{0y}^2 - 2g\\Delta y', whyWrongIfSelected: 'Desconoces $v_y$ al cruzar el muro.' },
      ],
      correctOptionId: 'b',
    },
    explanation: 'La ecuación de trayectoria $y(x)$ elimina el tiempo $t$ y permite evaluar directamente a qué altura cruza la vertical del muro.',
    relatedFormulaIds: ['kin-proj-traj'],
  },
  {
    id: 'fc-eq-7',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'projectiles',
    prompt: 'Proyectil lanzado desde un acantilado de altura $H = 45\\text{ m}$ cayendo al mar ($y_f \\neq y_0$):',
    payload: {
      knownChips: ['$v_0$', '$\\theta_0$', '$\\Delta y = -H$'],
      targetUnknown: '$t_{\\text{vuelo}}$',
      missingLabel: 'Con desnivel',
      options: [
        { id: 'a', formulaId: 'kin-proj-sym', latex: 'T = \\frac{2v_0\\sin\\theta_0}{g}', whyWrongIfSelected: '¡Trampa clásica! Solo vale si regresa al mismo nivel ($\\Delta y = 0$).' },
        { id: 'b', formulaId: 'kin-proj-eq', latex: 'y = y_0 + v_{0y}t - \\frac{1}{2}gt^2' },
        { id: 'c', formulaId: 'kin-proj-sym', latex: 'R = \\frac{v_0^2}{g}\\sin(2\\theta_0)', whyWrongIfSelected: 'Inválida cuando hay desnivel entre lanzamiento e impacto.' },
        { id: 'd', formulaId: 'kin-mru-pos', latex: 'x = x_0 + v_{0x}t', whyWrongIfSelected: 'No contiene $\\Delta y = -H$ ni la gravedad.' },
      ],
      correctOptionId: 'b',
    },
    explanation: 'Siempre que $y_f \\neq y_0$ queda prohibido usar las fórmulas cerradas de $T$ y $R$; se debe plantear $y = y_0 + v_{0y}t - \\frac{1}{2}gt^2$.',
    relatedFormulaIds: ['kin-proj-eq'],
  },
  {
    id: 'fc-eq-8',
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: 'circular-motion',
    prompt: 'Centrifugadora con radio $r$ y periodo $T$ conocidos (sin haber calculado $v$ todavía):',
    payload: {
      knownChips: ['$r$', '$T$'],
      targetUnknown: '$a_c$',
      missingLabel: 'Sin $v$',
      options: [
        { id: 'a', formulaId: 'kin-circ-ac', latex: 'a_c = \\frac{v^2}{r}', whyWrongIfSelected: 'Obliga a calcular primero $v = 2\\pi r / T$.' },
        { id: 'b', formulaId: 'kin-circ-ac', latex: 'a_c = \\frac{4\\pi^2 r}{T^2}' },
        { id: 'c', formulaId: 'kin-circ-tot', latex: 'a_t = \\frac{\\Delta v}{\\Delta t}', whyWrongIfSelected: 'En MCU la rapidez es constante, luego $a_t = 0$.' },
        { id: 'd', formulaId: 'kin-acc-avg', latex: 'a_m = \\frac{\\Delta v}{\\Delta t}', whyWrongIfSelected: 'No incluye el radio de curvatura $r$.' },
      ],
      correctOptionId: 'b',
    },
    explanation: 'Al sustituir $v = 2\\pi r / T$ en $a_c = v^2/r$ resulta $a_c = 4\\pi^2 r / T^2$, evaluable directo desde $r$ y $T$.',
    relatedFormulaIds: ['kin-circ-ac'],
  },
  {
    id: 'fc-eq-9',
    mechanic: 'equation-selector',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Conoces un vector guía $\\vec{g} = (g_x, g_y)$ y deseas construir otro vector paralelo $\\vec{F}$ de magnitud $F$:',
    payload: {
      knownChips: ['$g_x, g_y$', '$F$'],
      targetUnknown: '$\\vec{F}$',
      missingLabel: 'Dirección pura',
      options: [
        { id: 'a', formulaId: 'vec-unit-def', latex: '\\vec{F} = F\\,\\hat{g} = F\\frac{\\vec{g}}{|\\vec{g}|}' },
        { id: 'b', formulaId: 'vec-scalar', latex: '\\vec{F} = F\\,\\vec{g}', whyWrongIfSelected: 'Su módulo sería $F\\cdot|\\vec{g}|$ en lugar de $F$.' },
        { id: 'c', formulaId: 'vec-add-sub', latex: 'F_x = F + g_x', whyWrongIfSelected: 'No puedes sumar un escalar $F$ con una componente.' },
        { id: 'd', formulaId: 'vec-mag-2d', latex: 'g = \\sqrt{g_x^2 + g_y^2}', whyWrongIfSelected: 'Solo halla el módulo del guía, falta orientar $F$.' },
      ],
      correctOptionId: 'a',
    },
    explanation: 'Normalizar $\\hat{g} = \\vec{g}/|\\vec{g}|$ garantiza módulo $1$ conservando dirección; multiplicar por $F$ asigna exactamente la magnitud $F$.',
    relatedFormulaIds: ['vec-unit-def', 'vec-scalar'],
  },

  // ============================================================================
  // MECÁNICA 2: RADAR DE TRAMPAS TIPLER (9 FICHAS)
  // ============================================================================
  {
    id: 'fc-pit-1',
    mechanic: 'pitfall-radar',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Evalúa esta afirmación frecuente en exámenes de Física I:',
    payload: {
      statement: 'Si un automóvil tiene aceleración negativa ($a_x < 0$), necesariamente está frenando (reduciendo su rapidez).',
      isTrue: false,
      counterExample: 'Si el coche se mueve en sentido negativo ($v_x < 0$) y tiene $a_x < 0$, tanto velocidad como aceleración apuntan al mismo lado y su rapidez AUMENTA.',
      sourceNote: 'Tipler & Mosca, Cap. 2 · ¡Atención signos de v y a!',
    },
    explanation: 'Un móvil frena únicamente cuando $v_x$ y $a_x$ tienen signos opuestos ($v_x\\cdot a_x < 0$). Si ambos son negativos, acelera hacia $-x$.',
    relatedFormulaIds: ['kin-acc-avg', 'kin-mrua-v'],
  },
  {
    id: 'fc-pit-2',
    mechanic: 'pitfall-radar',
    section: 'kinematics',
    domain: 'free-fall',
    prompt: 'Evalúa esta afirmación sobre el punto más alto de un lanzamiento vertical:',
    payload: {
      statement: 'En el punto más alto de un lanzamiento vertical hacia arriba, la velocidad vale cero ($v_y = 0$) y por tanto la aceleración también es cero ($a_y = 0$).',
      isTrue: false,
      counterExample: 'En la cima $v_y = 0$ solo un instante, pero la gravedad sigue actuando: $a_y = -g = -9.81\\text{ m/s}^2 \\neq 0$. Si fuera $a_y = 0$, la piedra quedaría flotando.',
      sourceNote: 'Tipler & Mosca, Cap. 2 · Comprobación conceptual Caída Libre',
    },
    explanation: 'La velocidad instantánea nula no implica aceleración nula: $a_y$ permanece constante e igual a $-g$ durante toda la subida, la cima y la bajada.',
    relatedFormulaIds: ['kin-ff-v', 'kin-ff-v2'],
  },
  {
    id: 'fc-pit-3',
    mechanic: 'pitfall-radar',
    section: 'kinematics',
    domain: 'projectiles',
    prompt: 'Evalúa esta afirmación sobre un proyectil en vuelo parabólico:',
    payload: {
      statement: 'En el punto más alto de un disparo oblicuo ($\\theta_0 = 45^\\circ$), la rapidez del proyectil se vuelve cero momentáneamente.',
      isTrue: false,
      counterExample: 'Solo $v_y = 0$ en la cima; la componente horizontal $v_x = v_0\\cos\\theta_0$ permanece intacta, así que la rapidez mínima vale $v_0\\cos\\theta_0 \\neq 0$.',
      sourceNote: 'Tipler & Mosca, Cap. 3 · Proyectiles',
    },
    explanation: 'El vector velocidad en la cima es puramente horizontal ($\\vec{v} = v_{0x}\\hat{i}$), nunca nulo salvo en un lanzamiento estrictamente vertical ($\\theta_0 = 90^\\circ$).',
    relatedFormulaIds: ['kin-proj-eq', 'kin-proj-comp'],
  },
  {
    id: 'fc-pit-4',
    mechanic: 'pitfall-radar',
    section: 'kinematics',
    domain: 'projectiles',
    prompt: 'Evalúa esta afirmación sobre disparos desde edificios o acantilados:',
    payload: {
      statement: 'Si disparo un proyectil desde un acantilado de altura $H = 50\\text{ m}$ hacia el mar abajo, el alcance horizontal sigue siendo $R = \\frac{v_0^2}{g}\\sin(2\\theta_0)$.',
      isTrue: false,
      counterExample: 'La fórmula de $R$ exige $y_f = y_0$. Al caer a $50\\text{ m}$ por debajo, el tiempo en el aire es mayor y el alcance real también es mayor que $R$ (salvo ciertos ángulos).',
      sourceNote: 'Tipler & Mosca, Cap. 3 · ¡Trampa clásica de alcance!',
    },
    explanation: 'Prohibido usar $R = v_0^2\\sin(2\\theta_0)/g$ cuando hay desnivel ($y_f \\neq y_0$). Se debe hallar $t$ desde $y = y_0 + v_{0y}t - \\frac{1}{2}gt^2$ y evaluar $x = v_{0x}t$.',
    relatedFormulaIds: ['kin-proj-sym', 'kin-proj-eq'],
  },
  {
    id: 'fc-pit-5',
    mechanic: 'pitfall-radar',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Evalúa esta regla sobre la fórmula promedio $v_{mx} = \\frac{v_{0x} + v_x}{2}$:',
    payload: {
      statement: 'La fórmula $v_{mx} = \\frac{v_1 + v_2}{2}$ permite calcular la velocidad media de un coche que viaja $10\\text{ km}$ a $40\\text{ km/h}$ y otros $10\\text{ km}$ a $60\\text{ km/h}$.',
      isTrue: false,
      counterExample: 'El coche pasa más tiempo a $40\\text{ km/h}$ que a $60\\text{ km/h}$, por lo que su rapidez media real es $48\\text{ km/h} \\neq 50\\text{ km/h}$. Además la aceleración no fue constante.',
      sourceNote: 'Tipler & Mosca, Cap. 2 · Media armónica vs. aritmética',
    },
    explanation: '$v_{mx} = (v_{0x}+v_x)/2$ solo vale cuando la aceleración $a_x$ es constante durante todo el intervalo, nunca entre dos tramos con distinta velocidad constante.',
    relatedFormulaIds: ['kin-mrua-vavg', 'kin-speed-avg'],
  },
  {
    id: 'fc-pit-6',
    mechanic: 'pitfall-radar',
    section: 'kinematics',
    domain: 'free-fall',
    prompt: 'Evalúa esta afirmación sobre plataformas móviles:',
    payload: {
      statement: 'Si un globo aerostático sube a $8\\text{ m/s}$ y desde su canasta "se deja caer" una bolsa de arena, la velocidad inicial de la bolsa respecto al suelo es $v_{0y} = 0$.',
      isTrue: false,
      counterExample: 'Justo al soltarse, la bolsa comparte el movimiento del globo: respecto al suelo parte con $v_{0y} = +8\\text{ m/s}$ hacia arriba y sube un poco antes de empezar a caer.',
      sourceNote: 'Tipler & Mosca, Cap. 2 · Marcos de referencia en Caída Libre',
    },
    explanation: '"Dejar caer" desde una plataforma móvil significa velocidad inicial relativa nula respecto a la plataforma, pero NO respecto al suelo.',
    relatedFormulaIds: ['kin-ff-y', 'kin-rel-vel'],
  },
  {
    id: 'fc-pit-7',
    mechanic: 'pitfall-radar',
    section: 'kinematics',
    domain: 'circular-motion',
    prompt: 'Evalúa esta afirmación sobre Movimiento Circular Uniforme (MCU):',
    payload: {
      statement: 'Un satélite en órbita circular perfectamente uniforme (rapidez constante $v$) tiene vector aceleración distinto de cero.',
      isTrue: true,
      counterExample: 'Aunque el módulo $v$ no cambie, el vector $\\vec{v}$ rota continuamente de dirección, generando aceleración centrípeta $\\vec{a}_c$ hacia el centro de magnitud $v^2/r$.',
      sourceNote: 'Tipler & Mosca, Cap. 3 · Aceleración centrípeta',
    },
    explanation: 'Verdadero: la aceleración mide cambios del VECTOR velocidad (tanto en módulo como en dirección). Por eso $\\vec{a}_c \\neq \\vec{0}$ aunque $v$ sea constante.',
    relatedFormulaIds: ['kin-circ-ac', 'kin-2d-avg'],
  },
  {
    id: 'fc-pit-8',
    mechanic: 'pitfall-radar',
    section: 'vectors',
    domain: 'vectors-operations',
    prompt: 'Evalúa esta afirmación sobre la suma de dos vectores:',
    payload: {
      statement: 'Si la magnitud de $\\vec{A}$ es $5\\text{ m}$ y la de $\\vec{B}$ es $12\\text{ m}$, la magnitud de su suma $\\vec{C} = \\vec{A} + \\vec{B}$ es obligatoriamente $17\\text{ m}$.',
      isTrue: false,
      counterExample: 'Solo si son paralelos en el mismo sentido da $17\\text{ m}$. Si son perpendiculares da $\\sqrt{5^2+12^2} = 13\\text{ m}$; si son opuestos da $7\\text{ m}$.',
      sourceNote: 'Tipler & Mosca, Cap. 1 · Desigualdad triangular',
    },
    explanation: 'Siempre se cumple $|A - B| \\le |\\vec{A} + \\vec{B}| \\le A + B$. Los módulos no se suman aritméticamente salvo paralelismo.',
    relatedFormulaIds: ['vec-add-sub', 'vec-mag-2d'],
  },
  {
    id: 'fc-pit-9',
    mechanic: 'pitfall-radar',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Evalúa esta regla práctica al descomponer vectores:',
    payload: {
      statement: 'La componente horizontal $A_x$ siempre se calcula como $A\\cos\\theta$ sin importar respecto a qué eje se haya dado el ángulo $\\theta$.',
      isTrue: false,
      counterExample: 'Si el enunciado mide el ángulo $\\alpha$ respecto al eje vertical ($+y$ Norte), el cateto adyacente a $\\alpha$ es $A_y = A\\cos\\alpha$ y el opuesto es $A_x = A\\sin\\alpha$.',
      sourceNote: 'Tipler & Mosca, Cap. 1 · Ejes no estándar',
    },
    explanation: 'Coseno corresponde al cateto adyacente al ángulo dado, no automáticamente a la coordenada $x$.',
    relatedFormulaIds: ['vec-comp'],
  },

  // ============================================================================
  // MECÁNICA 3: BRÚJULA DE CUADRANTES (9 FICHAS)
  // ============================================================================
  {
    id: 'fc-quad-1',
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Ubica el cuadrante real y corrige el resultado de calculadora:',
    payload: {
      ax: -10,
      ay: 10,
      vectorLabel: '\\vec{A}',
      calculatorAtanDeg: -45,
      correctQuadrant: 2,
      correctAdjustment: 180,
      standardAngleDeg: 135,
    },
    explanation: 'Como $A_x = -10 < 0$ y $A_y = +10 > 0$, el vector vive en el cuadrante II. Suma $+180^\\circ$ a $-45^\\circ$ para obtener $135^\\circ$.',
    relatedFormulaIds: ['vec-angle'],
  },
  {
    id: 'fc-quad-2',
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Ubica el cuadrante real y corrige el resultado de calculadora:',
    payload: {
      ax: -12,
      ay: -16,
      vectorLabel: '\\vec{B}',
      calculatorAtanDeg: 53.13,
      correctQuadrant: 3,
      correctAdjustment: 180,
      standardAngleDeg: 233.13,
    },
    explanation: 'La calculadora devuelve $+53.13^\\circ$ porque menos entre menos da más, pero ambos son negativos (cuadrante III): $53.13^\\circ + 180^\\circ = 233.13^\\circ$.',
    relatedFormulaIds: ['vec-angle'],
  },
  {
    id: 'fc-quad-3',
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Lleva el ángulo al rango estándar $[0^\\circ, 360^\\circ)$:',
    payload: {
      ax: 15,
      ay: -15,
      vectorLabel: '\\vec{C}',
      calculatorAtanDeg: -45,
      correctQuadrant: 4,
      correctAdjustment: 360,
      standardAngleDeg: 315,
    },
    explanation: 'Con $A_x > 0$ y $A_y < 0$ estás en el cuadrante IV: no sumes $180^\\circ$ (eso lo mandaría al Q-II); suma $+360^\\circ$ para expresarlo como $315^\\circ$.',
    relatedFormulaIds: ['vec-angle'],
  },
  {
    id: 'fc-quad-4',
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Ubica el cuadrante real y corrige el resultado de calculadora:',
    payload: {
      ax: -8.66,
      ay: 5,
      vectorLabel: '\\vec{v}',
      calculatorAtanDeg: -30,
      correctQuadrant: 2,
      correctAdjustment: 180,
      standardAngleDeg: 150,
    },
    explanation: '$v_x < 0$ y $v_y > 0$ corresponde al cuadrante II: $-30^\\circ + 180^\\circ = 150^\\circ$.',
    relatedFormulaIds: ['vec-angle'],
  },
  {
    id: 'fc-quad-5',
    mechanic: 'quadrant-compass',
    section: 'kinematics',
    domain: 'kinematics-2d',
    prompt: 'Vector $\\vec{a}_m$ en curva: ubica el cuadrante y corrige $\\arctan$:',
    payload: {
      ax: -6,
      ay: -6,
      vectorLabel: '\\vec{a}_m',
      calculatorAtanDeg: 45,
      correctQuadrant: 3,
      correctAdjustment: 180,
      standardAngleDeg: 225,
    },
    explanation: 'Al estar en el cuadrante III ($a_x < 0, a_y < 0$), $45^\\circ$ pertenece al cuadrante opuesto; la dirección real es $45^\\circ + 180^\\circ = 225^\\circ$.',
    relatedFormulaIds: ['vec-angle', 'kin-2d-avg'],
  },
  {
    id: 'fc-quad-6',
    mechanic: 'quadrant-compass',
    section: 'kinematics',
    domain: 'projectiles',
    prompt: 'Velocidad de impacto de un proyectil ($v_x > 0, v_y < 0$):',
    payload: {
      ax: 10,
      ay: -17.32,
      vectorLabel: '\\vec{v}_f',
      calculatorAtanDeg: -60,
      correctQuadrant: 4,
      correctAdjustment: 360,
      standardAngleDeg: 300,
    },
    explanation: 'Todo proyectil lanzado hacia $+x$ al caer tiene $v_x > 0$ y $v_y < 0$ (cuadrante IV): $-60^\\circ + 360^\\circ = 300^\\circ$ (o $60^\\circ$ bajo la horizontal).',
    relatedFormulaIds: ['vec-angle', 'kin-proj-eq'],
  },
  {
    id: 'fc-quad-7',
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Verifica si este vector del primer cuadrante necesita ajuste:',
    payload: {
      ax: 12,
      ay: 16,
      vectorLabel: '\\vec{D}',
      calculatorAtanDeg: 53.13,
      correctQuadrant: 1,
      correctAdjustment: 0,
      standardAngleDeg: 53.13,
    },
    explanation: 'En el cuadrante I ($A_x > 0, A_y > 0$) el valor crudo de la calculadora ya coincide con el ángulo estándar ($+0^\\circ$).',
    relatedFormulaIds: ['vec-angle'],
  },
  {
    id: 'fc-quad-8',
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: 'Vector en el cuadrante II con componente $A_x$ negativa pequeña:',
    payload: {
      ax: -5,
      ay: 12,
      vectorLabel: '\\vec{E}',
      calculatorAtanDeg: -67.38,
      correctQuadrant: 2,
      correctAdjustment: 180,
      standardAngleDeg: 112.62,
    },
    explanation: 'Como $A_x = -5 < 0$ y $A_y = +12 > 0$, está en Q-II: $-67.38^\\circ + 180^\\circ = 112.62^\\circ$.',
    relatedFormulaIds: ['vec-angle'],
  },
  {
    id: 'fc-quad-9',
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-operations',
    prompt: 'Vector resultante de regreso ($-\\vec{R}$) en cuadrante III:',
    payload: {
      ax: -20,
      ay: -11.55,
      vectorLabel: '-\\vec{R}',
      calculatorAtanDeg: 30,
      correctQuadrant: 3,
      correctAdjustment: 180,
      standardAngleDeg: 210,
    },
    explanation: 'Cuando ambas componentes son negativas, sumamos $+180^\\circ$: $30^\\circ + 180^\\circ = 210^\\circ$.',
    relatedFormulaIds: ['vec-angle'],
  },

  // ============================================================================
  // MECÁNICA 4: TRADUCTOR DE ENUNCIADO (9 FICHAS)
  // ============================================================================
  {
    id: 'fc-tr-1',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'free-fall',
    prompt: 'Traduce esta frase de parcial a su condición matemática exacta:',
    payload: {
      examPhrase: '«Se suelta desde un globo aerostático que asciende a $6\\text{ m/s}$...»',
      contextTag: 'Caída Libre · Plataforma Móvil',
      options: [
        { id: 'a', latexCondition: 'v_{0y} = 0\\text{ m/s},\\; a_y = -g' },
        { id: 'b', latexCondition: 'v_{0y} = +6\\text{ m/s},\\; a_y = -g' },
        { id: 'c', latexCondition: 'v_{0y} = +6\\text{ m/s},\\; a_y = 0' },
        { id: 'd', latexCondition: 'v_{0y} = -6\\text{ m/s},\\; a_y = +g' },
      ],
      correctOptionId: 'b',
      commonTrap: 'Poner $v_{0y} = 0$ ignorando la velocidad heredada del globo antes de soltarlo.',
    },
    explanation: 'Al desprenderse, el objeto hereda la velocidad del globo ($v_{0y} = +6\\text{ m/s}$) y queda inmediatamente sometido únicamente a la gravedad ($a_y = -g$).',
    relatedFormulaIds: ['kin-ff-y', 'kin-ff-v'],
  },
  {
    id: 'fc-tr-2',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'free-fall',
    prompt: '¿Qué condición física codifica la frase en el instante clave?',
    payload: {
      examPhrase: '«...hasta alcanzar su altura máxima...»',
      contextTag: 'Tiro Vertical / Proyectiles',
      options: [
        { id: 'a', latexCondition: 'v_y = 0\\; \\text{y}\\; a_y = 0' },
        { id: 'b', latexCondition: 'v_x = 0\\; \\text{y}\\; v_y = 0' },
        { id: 'c', latexCondition: 'v_y = 0\\; (\\text{con } a_y = -g \\neq 0)' },
        { id: 'd', latexCondition: '\\Delta y = 0' },
      ],
      correctOptionId: 'c',
      commonTrap: 'Creer que $a_y = 0$ en la cima o que toda la velocidad $v = 0$ en un proyectil 2D.',
    },
    explanation: 'En la cima de cualquier trayectoria libre vertical o parabólica, la componente vertical $v_y$ cambia de signo pasando por $0$, mientras $a_y = -g$ sigue activa.',
    relatedFormulaIds: ['kin-ff-v2', 'kin-proj-eq'],
  },
  {
    id: 'fc-tr-3',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Traduce la condición matemática de dos móviles que se alcanzan:',
    payload: {
      examPhrase: '«La patrulla alcanza al infractor en el instante $t_{\\text{enc}}$...»',
      contextTag: 'Persecución 1D',
      options: [
        { id: 'a', latexCondition: 'v_P(t_{\\text{enc}}) = v_S(t_{\\text{enc}})' },
        { id: 'b', latexCondition: 'x_P(t_{\\text{enc}}) = x_S(t_{\\text{enc}})' },
        { id: 'c', latexCondition: 'a_P = a_S' },
        { id: 'd', latexCondition: 'x_P(t_{\\text{enc}}) + x_S(t_{\\text{enc}}) = 0' },
      ],
      correctOptionId: 'b',
      commonTrap: 'Confundir el instante de encuentro ($x_P = x_S$) con el instante de mínima/máxima separación ($v_P = v_S$).',
    },
    explanation: 'Cuando dos móviles se encuentran, ocupan la misma posición espacial al mismo tiempo ($x_P = x_S$). En ese instante el perseguidor suele ir ya mucho más rápido que el perseguido.',
    relatedFormulaIds: ['kin-mru-pos', 'kin-mrua-x'],
  },
  {
    id: 'fc-tr-4',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'free-fall',
    prompt: 'Dos objetos salen desde distinto lugar y se pide dónde chocan en el aire:',
    payload: {
      examPhrase: '«Se suelta A desde altura $H$ mientras B se lanza hacia arriba desde el suelo y chocan en el aire...»',
      contextTag: 'Colisión Vertical',
      options: [
        { id: 'a', latexCondition: 'y_A(t) = y_B(t)\\; \\text{con } 0 < y < H' },
        { id: 'b', latexCondition: 'v_A(t) = -v_B(t)' },
        { id: 'c', latexCondition: 'y_A(t) = -y_B(t)' },
        { id: 'd', latexCondition: 't_A = 2 t_B' },
      ],
      correctOptionId: 'a',
      commonTrap: 'Usar un sistema de referencia distinto para A (hacia abajo) y para B (hacia arriba) y luego igualar $y_A = y_B$ sin compatibilizar signos.',
    },
    explanation: 'Define un único eje $+y$ desde el suelo ($y=0$): así $y_A(t) = H - \\frac{1}{2}gt^2$ e $y_B(t) = v_{0B}t - \\frac{1}{2}gt^2$ y la colisión exige $y_A = y_B$.',
    relatedFormulaIds: ['kin-ff-y'],
  },
  {
    id: 'fc-tr-5',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'projectiles',
    prompt: '¿Qué implica físicamente esta frase al describir el impacto?',
    payload: {
      examPhrase: '«...regresa al mismo nivel horizontal desde donde fue lanzado...»',
      contextTag: 'Proyectiles Simétricos',
      options: [
        { id: 'a', latexCondition: '\\Delta y = 0\\; \\implies\\; v_y = -v_{0y}' },
        { id: 'b', latexCondition: '\\Delta x = 0' },
        { id: 'c', latexCondition: 'v_x = 0' },
        { id: 'd', latexCondition: 't = v_{0y}/g' },
      ],
      correctOptionId: 'a',
      commonTrap: 'Poner $\\Delta x = 0$ (ese sería el desplazamiento vertical $\\Delta y = 0$) o olvidar el signo negativo de $v_y$ al bajar.',
    },
    explanation: 'Al volver a $y_f = y_0$, el desplazamiento vertical es $\\Delta y = 0$ y la velocidad vertical de impacto es opuesta a la inicial ($v_y = -v_{0y}$).',
    relatedFormulaIds: ['kin-proj-sym', 'kin-proj-eq'],
  },
  {
    id: 'fc-tr-6',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Un automóvil desacelera hasta detenerse por completo:',
    payload: {
      examPhrase: '«...aplica los frenos hasta detenerse justo frente al paso peatonal...»',
      contextTag: 'Frenado MRUA',
      options: [
        { id: 'a', latexCondition: 'v_{fx} = 0\\; \\text{y}\\; v_{0x}\\cdot a_x < 0' },
        { id: 'b', latexCondition: 'v_{0x} = 0\\; \\text{y}\\; a_x = 0' },
        { id: 'c', latexCondition: 'v_{fx} = v_{0x}' },
        { id: 'd', latexCondition: 't = 0' },
      ],
      correctOptionId: 'a',
      commonTrap: 'Asumir $v_0 = 0$ en lugar de $v_f = 0$, o escribir la aceleración con el mismo signo que $v_0$.',
    },
    explanation: 'Detenerse implica velocidad final $v_f = 0$; para reducir la rapidez hasta cero, $a_x$ debe tener signo contrario al de $v_{0x}$.',
    relatedFormulaIds: ['kin-mrua-v2', 'kin-mrua-v'],
  },
  {
    id: 'fc-tr-7',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'relative-velocity',
    prompt: 'Un bote desea cruzar un río hacia la orilla opuesta sin ser arrastrado:',
    payload: {
      examPhrase: '«...cruza directamente en línea recta perpendicular a la orilla ($+y$ Norte)...»',
      contextTag: 'Velocidad Relativa 2D',
      options: [
        { id: 'a', latexCondition: 'v_{\\text{bote/agua}, x} = 0' },
        { id: 'b', latexCondition: 'v_{\\text{bote/tierra}, x} = v_{\\text{bote/agua}, x} + v_{\\text{río}, x} = 0' },
        { id: 'c', latexCondition: 'v_{\\text{río}} > v_{\\text{bote/agua}}' },
        { id: 'd', latexCondition: 'v_{\\text{bote/tierra}, y} = 0' },
      ],
      correctOptionId: 'b',
      commonTrap: 'Poner $v_{\\text{bote/agua}, x} = 0$ (si apunta recto respecto al agua, el río lo arrastra corriente abajo).',
    },
    explanation: 'Para cruzar perpendicular respecto a tierra, la velocidad resultante sobre el eje del río ($x$) respecto a tierra debe anularse apuntando aguas arriba.',
    relatedFormulaIds: ['kin-rel-vel'],
  },
  {
    id: 'fc-tr-8',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'projectiles',
    prompt: 'Se suelta un objeto desde un avión que vuela horizontalmente:',
    payload: {
      examPhrase: '«...un avión que vuela horizontalmente a $70\\text{ m/s}$ libera un paquete...»',
      contextTag: 'Tiro Horizontal',
      options: [
        { id: 'a', latexCondition: 'v_{0x} = 0,\\; v_{0y} = -70\\text{ m/s}' },
        { id: 'b', latexCondition: 'v_{0x} = 70\\text{ m/s},\\; v_{0y} = 0\\text{ m/s}' },
        { id: 'c', latexCondition: 'v_{0x} = 70\\text{ m/s},\\; v_{0y} = -70\\text{ m/s}' },
        { id: 'd', latexCondition: 'a_x = -9.81\\text{ m/s}^2' },
      ],
      correctOptionId: 'b',
      commonTrap: 'Suponer caída vertical pura ($v_{0x} = 0$) ignorando la velocidad horizontal previa del avión.',
    },
    explanation: 'Por inercia, la velocidad inicial del paquete es igual a la velocidad del avión: puramente horizontal ($v_{0x} = 70\\text{ m/s}$, $v_{0y} = 0$).',
    relatedFormulaIds: ['kin-proj-eq'],
  },
  {
    id: 'fc-tr-9',
    mechanic: 'statement-translator',
    section: 'kinematics',
    domain: 'circular-motion',
    prompt: 'Traduce la condición física cuando la rapidez en curva es constante:',
    payload: {
      examPhrase: '«...recorre una glorieta circular de radio $r$ manteniendo rapidez constante...»',
      contextTag: 'Movimiento Circular Uniforme',
      options: [
        { id: 'a', latexCondition: 'a_t = 0\\; \\text{y}\\; a = a_c = v^2/r' },
        { id: 'b', latexCondition: 'a_c = 0\\; \\text{y}\\; a = a_t' },
        { id: 'c', latexCondition: '\\vec{a} = \\vec{0}' },
        { id: 'd', latexCondition: '\\Delta \\vec{v} = \\vec{0}' },
      ],
      correctOptionId: 'a',
      commonTrap: 'Decir que $\\vec{a} = \\vec{0}$ solo porque la rapidez no cambia.',
    },
    explanation: 'Rapidez constante implica aceleración tangencial nula ($a_t = 0$), pero la curvatura exige aceleración centrípeta radial $a_c = v^2/r$.',
    relatedFormulaIds: ['kin-circ-ac', 'kin-circ-tot'],
  },

  // ============================================================================
  // MECÁNICA 5: LECTURA VISUAL DE GRÁFICAS SVG (9 FICHAS, SIN CÁLCULO)
  // ============================================================================
  {
    id: 'fc-gr-1',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Observa la gráfica $v(t)$ y calcula por geometría el desplazamiento neto en $[0, 4]\\text{ s}$:',
    payload: {
      graphKind: 'v-vs-t',
      xLabel: 't (s)',
      yLabel: 'v (m/s)',
      points: [
        { t: 0, v: 0 },
        { t: 2, v: 6 },
        { t: 4, v: 6 },
      ],
      question: '¿Cuál es el desplazamiento neto $\\Delta x$ entre $t = 0$ y $t = 4\\text{ s}$?',
      options: [
        { id: 'a', label: '12 m' },
        { id: 'b', label: '18 m' },
        { id: 'c', label: '24 m' },
        { id: 'd', label: '6 m' },
      ],
      correctOptionId: 'b',
      highlightNote: 'Área = triángulo de $0$ a $2\\text{ s}$ ($\\frac{1}{2}\\cdot 2\\cdot 6 = 6\\text{ m}$) + rectángulo de $2$ a $4\\text{ s}$ ($2\\cdot 6 = 12\\text{ m}$) $= 18\\text{ m}$.',
      highlightTimeRange: [0, 4],
    },
    explanation: 'El desplazamiento en una gráfica $v(t)$ poligonal equivale exactamente al área geométrica bajo los tramos: $6 + 12 = 18\\text{ m}$.',
    relatedFormulaIds: ['kin-mrua-xavg', 'kin-mru-pos'],
  },
  {
    id: 'fc-gr-2',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Observa dónde la velocidad $v(t)$ cruza el eje horizontal:',
    payload: {
      graphKind: 'v-vs-t',
      xLabel: 't (s)',
      yLabel: 'v (m/s)',
      points: [
        { t: 0, v: 8 },
        { t: 2, v: 0 },
        { t: 4, v: -8 },
      ],
      question: '¿En qué instante invierte su sentido de movimiento el móvil (cambia de $+x$ a $-x$)?',
      options: [
        { id: 'a', label: 't = 0 s' },
        { id: 'b', label: 't = 2 s' },
        { id: 'c', label: 't = 4 s' },
        { id: 'd', label: 'Nunca cambia de sentido' },
      ],
      correctOptionId: 'b',
      highlightNote: 'En $t = 2\\text{ s}$, $v$ pasa de positiva ($>0$) a negativa ($<0$), logrando desplazamiento neto total $= 8 - 8 = 0\\text{ m}$.',
      highlightTimeRange: [2, 4],
    },
    explanation: 'Un móvil invierte su sentido exactamente cuando su velocidad $v(t)$ cambia de signo cruzando $v = 0$ ($t = 2\\text{ s}$).',
    relatedFormulaIds: ['kin-mrua-v'],
  },
  {
    id: 'fc-gr-3',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Analiza la gráfica posición-tiempo $x(t)$ con tres tramos rectos:',
    payload: {
      graphKind: 'x-vs-t',
      xLabel: 't (s)',
      yLabel: 'x (m)',
      points: [
        { t: 0, v: 0 },
        { t: 2, v: 10 },
        { t: 5, v: 10 },
        { t: 6, v: 2 },
      ],
      question: '¿En qué intervalo permanece completamente en reposo el móvil?',
      options: [
        { id: 'a', label: '[0 s, 2 s]' },
        { id: 'b', label: '[2 s, 5 s]' },
        { id: 'c', label: '[5 s, 6 s]' },
        { id: 'd', label: 'En t = 0 s únicamente' },
      ],
      correctOptionId: 'b',
      highlightNote: 'Entre $t = 2\\text{ s}$ y $t = 5\\text{ s}$ la gráfica $x(t)$ es horizontal ($x = 10\\text{ m}$ constante): pendiente cero $\\implies v = 0$.',
      highlightTimeRange: [2, 5],
    },
    explanation: 'Un segmento horizontal en una gráfica $x(t)$ indica que la posición no cambia con el tiempo ($v_{mx} = \\Delta x / \\Delta t = 0$).',
    relatedFormulaIds: ['kin-vel-avg'],
  },
  {
    id: 'fc-gr-4',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Calcula el desplazamiento neto en una gráfica $v(t)$ con región positiva y negativa:',
    payload: {
      graphKind: 'v-vs-t',
      xLabel: 't (s)',
      yLabel: 'v (m/s)',
      points: [
        { t: 0, v: 4 },
        { t: 3, v: 4 },
        { t: 3, v: -2 },
        { t: 5, v: -2 },
      ],
      question: '¿Cuál es el desplazamiento neto $\\Delta x$ en los $5\\text{ s}$?',
      options: [
        { id: 'a', label: '+16 m' },
        { id: 'b', label: '+8 m' },
        { id: 'c', label: '+12 m' },
        { id: 'd', label: '-4 m' },
      ],
      correctOptionId: 'b',
      highlightNote: 'Rectángulo positivo $[0,3]$: $+4 \\times 3 = +12\\text{ m}$. Rectángulo negativo $[3,5]$: $-2 \\times 2 = -4\\text{ m}$. Neto $= 12 - 4 = +8\\text{ m}$.',
      highlightTimeRange: [3, 5],
    },
    explanation: 'Las áreas por debajo del eje temporal ($v < 0$) representan retrocesos negativos que restan al desplazamiento neto ($+12 - 4 = +8\\text{ m}$), aunque la distancia recorrida sería $16\\text{ m}$.',
    relatedFormulaIds: ['kin-disp-1d', 'kin-mru-pos'],
  },
  {
    id: 'fc-gr-5',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Compara las inclinaciones (pendientes geométricas $\\Delta x / \\Delta t$) en $x(t)$:',
    payload: {
      graphKind: 'x-vs-t',
      xLabel: 't (s)',
      yLabel: 'x (m)',
      points: [
        { t: 0, v: 0 },
        { t: 3, v: 6 },
        { t: 4, v: 14 },
        { t: 6, v: 16 },
      ],
      question: '¿En qué tramo tiene mayor rapidez (mayor pendiente en magnitud) el objeto?',
      options: [
        { id: 'a', label: '[0 s, 3 s] (v = 2 m/s)' },
        { id: 'b', label: '[3 s, 4 s] (v = 8 m/s)' },
        { id: 'c', label: '[4 s, 6 s] (v = 1 m/s)' },
        { id: 'd', label: 'Igual en todos los tramos' },
      ],
      correctOptionId: 'b',
      highlightNote: 'En $[3, 4]\\text{ s}$ sube $\\Delta x = 8\\text{ m}$ en $\\Delta t = 1\\text{ s}$ ($v = 8\\text{ m/s}$), pendiente mucho más empinada.',
      highlightTimeRange: [3, 4],
    },
    explanation: 'En tramos rectos de $x(t)$, la velocidad de cada tramo es la pendiente $\\Delta x / \\Delta t$: $2\\text{ m/s}$, luego $8\\text{ m/s}$ y finalmente $1\\text{ m/s}$.',
    relatedFormulaIds: ['kin-vel-avg'],
  },
  {
    id: 'fc-gr-6',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Halla la aceleración media en el primer tramo de la gráfica $v(t)$:',
    payload: {
      graphKind: 'v-vs-t',
      xLabel: 't (s)',
      yLabel: 'v (m/s)',
      points: [
        { t: 0, v: 2 },
        { t: 4, v: 14 },
        { t: 6, v: 14 },
      ],
      question: '¿Cuánto vale la aceleración $a_x$ en el intervalo $[0, 4]\\text{ s}$?',
      options: [
        { id: 'a', label: '3.0 m/s²' },
        { id: 'b', label: '3.5 m/s²' },
        { id: 'c', label: '12.0 m/s²' },
        { id: 'd', label: '0 m/s²' },
      ],
      correctOptionId: 'a',
      highlightNote: 'Pendiente geométrica en $[0, 4]\\text{ s}$: $a_x = \\frac{\\Delta v}{\\Delta t} = \\frac{14 - 2}{4 - 0} = 3.0\\text{ m/s}^2$.',
      highlightTimeRange: [0, 4],
    },
    explanation: 'La pendiente de un segmento recto en una gráfica $v(t)$ representa la aceleración constante en ese intervalo: $(14 - 2)/4 = 3.0\\text{ m/s}^2$.',
    relatedFormulaIds: ['kin-acc-avg'],
  },
  {
    id: 'fc-gr-7',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Distingue distancia recorrida total $s$ vs. desplazamiento en $v(t)$:',
    payload: {
      graphKind: 'v-vs-t',
      xLabel: 't (s)',
      yLabel: 'v (m/s)',
      points: [
        { t: 0, v: 6 },
        { t: 2, v: 0 },
        { t: 4, v: -6 },
      ],
      question: '¿Cuál es la distancia TOTAL recorrida $s$ (suma de áreas en valor absoluto) de $0$ a $4\\text{ s}$?',
      options: [
        { id: 'a', label: '0 m' },
        { id: 'b', label: '6 m' },
        { id: 'c', label: '12 m' },
        { id: 'd', label: '24 m' },
      ],
      correctOptionId: 'c',
      highlightNote: 'Triángulo positivo ($\\frac{1}{2}\\cdot 2\\cdot 6 = 6\\text{ m}$) + triángulo negativo en valor absoluto ($6\\text{ m}$) $= 12\\text{ m}$.',
      highlightTimeRange: [0, 4],
    },
    explanation: 'Aunque el desplazamiento neto es $0\\text{ m}$, el odómetro mide la distancia total: $6\\text{ m}$ adelante $+ 6\\text{ m}$ de regreso $= 12\\text{ m}$.',
    relatedFormulaIds: ['kin-speed-avg', 'kin-disp-1d'],
  },
  {
    id: 'fc-gr-8',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Identifica velocidad negativa en la gráfica posición-tiempo $x(t)$:',
    payload: {
      graphKind: 'x-vs-t',
      xLabel: 't (s)',
      yLabel: 'x (m)',
      points: [
        { t: 0, v: 2 },
        { t: 2, v: 10 },
        { t: 5, v: -2 },
      ],
      question: '¿Qué velocidad tiene el móvil durante el tramo $[2, 5]\\text{ s}$?',
      options: [
        { id: 'a', label: '+4 m/s' },
        { id: 'b', label: '-4 m/s' },
        { id: 'c', label: '-12 m/s' },
        { id: 'd', label: '-2 m/s' },
      ],
      correctOptionId: 'b',
      highlightNote: '$v_{mx} = \\frac{x_f - x_i}{t_f - t_i} = \\frac{-2 - 10}{5 - 2} = \\frac{-12}{3} = -4\\text{ m/s}$.',
      highlightTimeRange: [2, 5],
    },
    explanation: 'La recta descendente en $x(t)$ tiene pendiente negativa $\\Delta x / \\Delta t = -12 / 3 = -4\\text{ m/s}$: el objeto retrocede hacia $-x$.',
    relatedFormulaIds: ['kin-vel-avg'],
  },
  {
    id: 'fc-gr-9',
    mechanic: 'graph-visual',
    section: 'kinematics',
    domain: 'kinematics-1d',
    prompt: 'Área de un trapecio en gráfica $v(t)$ de frenado parcial:',
    payload: {
      graphKind: 'v-vs-t',
      xLabel: 't (s)',
      yLabel: 'v (m/s)',
      points: [
        { t: 0, v: 12 },
        { t: 4, v: 4 },
      ],
      question: '¿Qué distancia recorrió el móvil mientras frenaba entre $t = 0$ y $t = 4\\text{ s}$?',
      options: [
        { id: 'a', label: '16 m' },
        { id: 'b', label: '32 m' },
        { id: 'c', label: '48 m' },
        { id: 'd', label: '24 m' },
      ],
      correctOptionId: 'b',
      highlightNote: 'Área del trapecio $= \\frac{12 + 4}{2} \\times 4 = 32\\text{ m}$ (idéntico a $\\Delta x = \\frac{v_0 + v_f}{2}t$).',
      highlightTimeRange: [0, 4],
    },
    explanation: 'La fórmula geométrica del área de un trapecio $\\frac{B + b}{2}h$ coincide exactamente con la ecuación cinemática $\\Delta x = \\frac{1}{2}(v_{0x}+v_x)t$.',
    relatedFormulaIds: ['kin-mrua-xavg'],
  },
];

/**
 * Generador procedural infinito determinista para la Mecánica 3 (Brújula de Cuadrantes).
 */
export function generateProceduralQuadrantCard(
  seed: number
): Extract<InteractiveFlashcard, { mechanic: 'quadrant-compass' }> {
  const rng = new SeededRandom(seed, 333);
  const quad = rng.pick([1, 2, 3, 4] as const);
  const axMag = rng.step(4, 26, 2);
  const ayMag = rng.step(4, 26, 2);
  const ax = quad === 2 || quad === 3 ? -axMag : axMag;
  const ay = quad === 3 || quad === 4 ? -ayMag : ayMag;
  const calcAtan = roundTo(calculatorAtanDeg(ay, ax), 2);
  const stdAngle = roundTo(atan2Deg360(ay, ax), 2);
  const realQuad = getCartesianQuadrant(ax, ay);
  const adjustment: 0 | 180 | 360 =
    realQuad === 1 ? 0 : realQuad === 4 ? 360 : 180;
  const label = rng.pick(['\\vec{A}', '\\vec{B}', '\\vec{v}', '\\vec{a}_m', '\\vec{R}']);

  return {
    id: `proc-quad-s${seed}`,
    mechanic: 'quadrant-compass',
    section: 'vectors',
    domain: 'vectors-basics',
    prompt: `Práctica infinita · Ubica el cuadrante de $${label}$ y corrige $\\arctan$:`,
    payload: {
      ax,
      ay,
      vectorLabel: label,
      calculatorAtanDeg: calcAtan,
      correctQuadrant: realQuad,
      correctAdjustment: adjustment,
      standardAngleDeg: stdAngle,
    },
    explanation:
      realQuad === 1
        ? `Ambos son positivos (Cuadrante I): $\\theta = ${fmt(stdAngle, 2)}^\\circ$ sin sumar nada (+0°).`
        : realQuad === 4
        ? `Como $A_x > 0$ y $A_y < 0$ (Cuadrante IV), sumamos $+360^\\circ$ para pasar de ${fmt(calcAtan, 2)}° a ${fmt(stdAngle, 2)}°.`
        : `Como $A_x = ${ax} < 0$ (Cuadrante ${realQuad === 2 ? 'II' : 'III'}), sumamos $+180^\\circ$: ${fmt(calcAtan, 2)}° + 180° = ${fmt(stdAngle, 2)}°.`,
    relatedFormulaIds: ['vec-angle'],
  };
}

interface EqTemplate {
  knownChips: string[];
  targetUnknown: string;
  missingLabel: string;
  correctFormulaId: string;
  correctLatex: string;
  distractors: Array<{ formulaId: string; latex: string; whyWrong: string }>;
  explanation: string;
  domain: 'kinematics-1d' | 'free-fall' | 'projectiles';
}

const PROCEDURAL_EQ_TEMPLATES: EqTemplate[] = [
  {
    knownChips: ['$v_{0x}$', '$a_x$', '$\\Delta x$'],
    targetUnknown: '$v_x$',
    missingLabel: 'Sin $t$',
    correctFormulaId: 'kin-mrua-v2',
    correctLatex: 'v_x^2 = v_{0x}^2 + 2a_x\\Delta x',
    distractors: [
      { formulaId: 'kin-mrua-v', latex: 'v_x = v_{0x} + a_x t', whyWrong: 'Depende del tiempo $t$, ausente.' },
      { formulaId: 'kin-mrua-x', latex: '\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2', whyWrong: 'Contiene $t$ y no incluye $v_x$.' },
      { formulaId: 'kin-mrua-xavg', latex: '\\Delta x = \\frac{1}{2}(v_{0x}+v_x)t', whyWrong: 'Requiere conocer $t$.' },
    ],
    explanation: 'Al faltar $t$ en MRUA, $v_x^2 = v_{0x}^2 + 2a_x\\Delta x$ es la ecuación directa.',
    domain: 'kinematics-1d',
  },
  {
    knownChips: ['$v_{0x}$', '$a_x$', '$t$'],
    targetUnknown: '$\\Delta x$',
    missingLabel: 'Sin $v_x$',
    correctFormulaId: 'kin-mrua-x',
    correctLatex: '\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2',
    distractors: [
      { formulaId: 'kin-mrua-v2', latex: 'v_x^2 = v_{0x}^2 + 2a_x\\Delta x', whyWrong: 'Pide $v_x$ como dato.' },
      { formulaId: 'kin-mrua-v', latex: 'v_x = v_{0x} + a_x t', whyWrong: 'No aparece $\\Delta x$.' },
      { formulaId: 'kin-mrua-xavg', latex: '\\Delta x = \\frac{1}{2}(v_{0x}+v_x)t', whyWrong: 'Necesita calcular $v_x$ primero.' },
    ],
    explanation: 'Cuando no aparece la velocidad final $v_x$, usa $\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2$.',
    domain: 'kinematics-1d',
  },
  {
    knownChips: ['$v_{0x}$', '$v_x$', '$t$'],
    targetUnknown: '$\\Delta x$',
    missingLabel: 'Sin $a_x$',
    correctFormulaId: 'kin-mrua-xavg',
    correctLatex: '\\Delta x = \\frac{1}{2}(v_{0x}+v_x)t',
    distractors: [
      { formulaId: 'kin-mrua-x', latex: '\\Delta x = v_{0x}t + \\frac{1}{2}a_x t^2', whyWrong: 'Obliga a hallar $a_x$ primero.' },
      { formulaId: 'kin-mrua-v2', latex: 'v_x^2 = v_{0x}^2 + 2a_x\\Delta x', whyWrong: 'Desconoces $a_x$.' },
      { formulaId: 'kin-mru-pos', latex: '\\Delta x = v_{0x}t', whyWrong: 'Solo sirve cuando la velocidad no cambia.' },
    ],
    explanation: 'Si conoces velocidades inicial y final y el tiempo con $a_x$ constante, evita hallar $a_x$.',
    domain: 'kinematics-1d',
  },
  {
    knownChips: ['$v_{0y}$', '$t$', '$g$'],
    targetUnknown: '$\\Delta y$',
    missingLabel: 'Sin $v_y$',
    correctFormulaId: 'kin-ff-y',
    correctLatex: '\\Delta y = v_{0y}t - \\frac{1}{2}gt^2',
    distractors: [
      { formulaId: 'kin-ff-v2', latex: 'v_y^2 = v_{0y}^2 - 2g\\Delta y', whyWrong: 'Falta la velocidad final $v_y$.' },
      { formulaId: 'kin-ff-v', latex: 'v_y = v_{0y} - gt', whyWrong: 'No contiene $\\Delta y$.' },
      { formulaId: 'kin-proj-sym', latex: 'h_{\\max} = \\frac{v_0^2\\sin^2\\theta_0}{2g}', whyWrong: 'Solo aplica para la altura máxima.' },
    ],
    explanation: 'Con tiempo y velocidad inicial en caída libre ($+y$ arriba), $\\Delta y = v_{0y}t - \\frac{1}{2}gt^2$ es inmediata.',
    domain: 'free-fall',
  },
  {
    knownChips: ['$v_0$', '$\\theta_0$', '$y_f = y_0$'],
    targetUnknown: '$R$',
    missingLabel: 'Igual altura',
    correctFormulaId: 'kin-proj-sym',
    correctLatex: 'R = \\frac{v_0^2}{g}\\sin(2\\theta_0)',
    distractors: [
      { formulaId: 'kin-proj-traj', latex: 'y(x) = (\\tan\\theta_0)x - \\frac{g}{2v_0^2\\cos^2\\theta_0}x^2', whyWrong: 'Exige resolver $y(x)=0$ paso a paso.' },
      { formulaId: 'kin-ff-v', latex: 'v_y = v_{0y} - gt', whyWrong: 'Desconoces el tiempo de vuelo aún.' },
      { formulaId: 'kin-mru-pos', latex: 'x = v_{0x}t', whyWrong: 'Requiere hallar primero el tiempo $T$.' },
    ],
    explanation: 'Al regresar exactamente al mismo nivel ($y_f = y_0$), la fórmula de alcance simétrico da $R$ directo.',
    domain: 'projectiles',
  },
];

/**
 * Generador procedural infinito determinista para la Mecánica 1 (Selector de Ecuación).
 */
export function generateProceduralEquationSelectorCard(
  seed: number
): Extract<InteractiveFlashcard, { mechanic: 'equation-selector' }> {
  const rng = new SeededRandom(seed, 555);
  const tpl = rng.pick(PROCEDURAL_EQ_TEMPLATES);
  const rawOptions = [
    { id: 'correct', formulaId: tpl.correctFormulaId, latex: tpl.correctLatex },
    ...tpl.distractors.map((d, i) => ({
      id: `d${i}`,
      formulaId: d.formulaId,
      latex: d.latex,
      whyWrongIfSelected: d.whyWrong,
    })),
  ];
  const shuffled = rng.shuffle(rawOptions);

  return {
    id: `proc-eq-s${seed}`,
    mechanic: 'equation-selector',
    section: 'kinematics',
    domain: tpl.domain,
    prompt: 'Práctica infinita · Selecciona en <5 s la ecuación sin despejes extra:',
    payload: {
      knownChips: tpl.knownChips,
      targetUnknown: tpl.targetUnknown,
      missingLabel: tpl.missingLabel,
      options: shuffled,
      correctOptionId: 'correct',
    },
    explanation: tpl.explanation,
    relatedFormulaIds: [tpl.correctFormulaId],
  };
}
