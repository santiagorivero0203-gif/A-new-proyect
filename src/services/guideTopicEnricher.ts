/**
 * @file guideTopicEnricher.ts
 * @description Motor determinista de enriquecimiento profundo para las 32 guías de Santiago
 * (Matemática I, Principios de Química I y Física General I & Lab I).
 * Garantiza:
 * - Al menos 5-7 ejemplos resueltos paso a paso cubriendo todos los casos posibles del tema.
 * - Al menos 60 ejercicios únicos de opción múltiple (4 opciones distintas verificadas) por tema.
 * - Fusión escalable de múltiples temas (`buildCombinedGuide`) en una sola guía de pantalla completa.
 */

import type {
  CommonErrorAlert,
  CoreFormula,
  DeconstructedAcademicGuide,
  DeconstructedQuestion,
  GlossaryItem,
  StepByStepExample,
} from '../types/deconstruction.types.ts';
import type { MasteryDomain, MasteryExerciseVariant } from '../types/masteryEngine.types.ts';
import { masteryEngineService } from './masteryEngine/index.ts';
import { shuffleDeterministic, hashSeed } from './masteryEngine/seededRandom.ts';

const TARGET_MIN_EXAMPLES = 5;
const TARGET_EXERCISES_PER_TOPIC = 60;

/**
 * Redondea un número a 2 decimales de forma limpia para mostrar en ejercicios y respuestas.
 */
function r2(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}` : `${rounded}`;
}

/**
 * Construye una pregunta de opción múltiple garantizando exactamente 4 opciones únicas y válidas.
 */
function makeMCQ(params: {
  area: string;
  tema: string;
  pregunta: string;
  correcta: string;
  distractors: string[];
  concepto: string;
  resolucion: string;
  seedKey: string;
}): DeconstructedQuestion {
  const uniqueOptions: string[] = [params.correcta];
  for (const d of params.distractors) {
    if (d && !uniqueOptions.includes(d) && uniqueOptions.length < 4) {
      uniqueOptions.push(d);
    }
  }
  let fallbackIdx = 1;
  while (uniqueOptions.length < 4) {
    const candidate = `$\\text{Opción alternativa } ${fallbackIdx}$`;
    if (!uniqueOptions.includes(candidate)) {
      uniqueOptions.push(candidate);
    }
    fallbackIdx += 1;
  }

  const ordered = shuffleDeterministic(uniqueOptions, hashSeed(params.seedKey));

  return {
    area: params.area,
    tema: params.tema,
    tipo: 'opcion_multiple',
    pregunta: params.pregunta,
    opciones: ordered,
    correcta: params.correcta,
    justificacion: `**Concepto Fundamental:** ${params.concepto}\n\n**Resolución:** ${params.resolucion}`,
  };
}

/**
 * Convierte una variante del Motor de Dominio Procedural (`masteryEngineService`) a `DeconstructedQuestion`
 * con notación KaTeX limpia y 4 opciones únicas.
 */
function masteryVariantToGuideQuestion(
  variant: MasteryExerciseVariant,
  area: string,
  tema: string
): DeconstructedQuestion | null {
  const correctOpt = variant.options.find((opt) => opt.id === variant.correctOptionId);
  if (!correctOpt) return null;

  const formatOpt = (opt: { text: string; latex?: string }): string => {
    if (opt.latex && !opt.latex.includes('$')) {
      return `$${opt.latex}$`;
    }
    return opt.latex || opt.text;
  };

  const correcta = formatOpt(correctOpt);
  const distractors = variant.options
    .filter((opt) => opt.id !== variant.correctOptionId)
    .map(formatOpt);

  const pregunta = variant.featuredLatex
    ? `${variant.promptText} $${variant.featuredLatex.replace(/^\$|\$$/g, '')}$`
    : variant.promptText;

  const stepsStr =
    variant.stepByStepLatex.length > 0
      ? variant.stepByStepLatex.map((s) => (s.includes('$') ? s : `$${s}$`)).join(' | ')
      : variant.explanationText;

  return makeMCQ({
    area,
    tema,
    pregunta,
    correcta,
    distractors,
    concepto: `${variant.subtopic}. ${variant.explanationText}`,
    resolucion: stepsStr,
    seedKey: `me-${variant.id}`,
  });
}

/**
 * Extrae un bloque disjunto del banco masivo (`masteryEngineService`) desplazado por `seedBase`
 * para evitar preguntas duplicadas al combinar múltiples temas.
 */
function takeDisjointEngineQuestions(
  domain: MasteryDomain,
  seedBase: number,
  limit: number,
  area: string,
  tema: string
): DeconstructedQuestion[] {
  const pool = masteryEngineService.getAllVariants({ domain });
  if (pool.length === 0) return [];
  const start = ((seedBase % 23) * limit) % pool.length;
  const collected: DeconstructedQuestion[] = [];
  for (let offset = 0; offset < Math.min(limit, pool.length); offset += 1) {
    const v = pool[(start + offset) % pool.length];
    const mapped = masteryVariantToGuideQuestion(v, area, tema);
    if (mapped) collected.push(mapped);
  }
  return collected;
}

// ============================================================================
// GENERADORES DE EJEMPLOS (TODOS LOS CASOS) Y EJERCICIOS (60+) POR MATERIA
// ============================================================================

/**
 * Construye casos resueltos cubriendo todas las variantes posibles de cada tema de Matemática I.
 */
function buildMathCases(guideId: string): StepByStepExample[] {
  const id = guideId.toLowerCase();

  if (id.includes('intervalo') || id.includes('plano')) {
    return [
      {
        title: 'Caso 1: Unión de intervalos finitos con extremos mixtos (abierto/cerrado)',
        problemStatement: 'Dados $A = [-3, 4)$ y $B = (1, 7]$, halla $A \\cup B$ y represéntalo algebraicamente.',
        deductiveSteps: [
          'Identificamos los extremos: $A$ inicia cerrado en $x = -3$ y termina abierto en $x = 4$; $B$ inicia abierto en $x = 1$ y termina cerrado en $x = 7$.',
          'Como $(1, 4) \\subset A$ y $1 \\in A$, ambos intervalos se solapan sin dejar huecos entre $-3$ y $7$.',
          'El extremo inferior toma $[-3$ (incluido en $A$) y el superior toma $7]$ (incluido en $B$).',
        ],
        finalResult: '$A \\cup B = [-3, 7]$',
      },
      {
        title: 'Caso 2: Intersección y diferencia de intervalos',
        problemStatement: 'Con $A = [-3, 4)$ y $B = (1, 7]$, calcula $A \\cap B$ y $A \\setminus B$.',
        deductiveSteps: [
          'En $A \\cap B$ solo sobreviven los puntos comunes a ambos: mayores estricto que $1$ y menores estricto que $4$.',
          'Para $A \\setminus B$, tomamos elementos de $[-3, 4)$ que NO están en $(1, 7]$. El punto $x = 1$ sí está en $A$ y no en $B$, por lo que permanece cerrado.',
        ],
        finalResult: '$A \\cap B = (1, 4)$ y $A \\setminus B = [-3, 1]$',
      },
      {
        title: 'Caso 3: Intervalos no acotados hacia el infinito y complemento',
        problemStatement: 'Si $C = (-\\infty, 2]$, determina el complemento $C^c = \\mathbb{R} \\setminus C$.',
        deductiveSteps: [
          'El conjunto $C$ contiene todos los reales $x \\le 2$.',
          'Su complemento contiene todos los reales que cumplen la desigualdad opuesta estricta: $x > 2$.',
          'El extremo $2$ pasa de cerrado en $C$ a abierto en $C^c$.',
        ],
        finalResult: '$C^c = (2, +\\infty)$',
      },
      {
        title: 'Caso 4: Distancia euclidiana y punto medio en el plano cartesiano',
        problemStatement: 'Calcula la distancia $d(P,Q)$ y el punto medio $M$ entre $P(-2, 5)$ y $Q(4, -3)$.',
        deductiveSteps: [
          'Aplicamos $d(P,Q) = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2} = \\sqrt{(4 - (-2))^2 + (-3 - 5)^2}$.',
          'Obtenemos $d(P,Q) = \\sqrt{6^2 + (-8)^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$.',
          'Calculamos $M = \\left(\\frac{-2 + 4}{2}, \\frac{5 + (-3)}{2}\\right) = (1, 1)$.',
        ],
        finalResult: '$d(P,Q) = 10$, $M = (1, 1)$',
      },
      {
        title: 'Caso 5: Cuadrantes y simetrías respecto al eje X, eje Y y origen',
        problemStatement: 'Para el punto $P(-4, 3)$, indica su cuadrante y sus simétricos respecto al eje $X$, eje $Y$ y origen.',
        deductiveSteps: [
          'Como $x = -4 < 0$ y $y = 3 > 0$, $P$ pertenece al Cuadrante II.',
          'Simétrico respecto al eje $X$: se invierte $y \\to (-4, -3)$ (Cuadrante III).',
          'Simétrico respecto al eje $Y$: se invierte $x \\to (4, 3)$ (Cuadrante I).',
          'Simétrico respecto al origen: se invierten ambos $\\to (4, -3)$ (Cuadrante IV).',
        ],
        finalResult: 'Cuadrante II; simetrías $(-4, -3)$, $(4, 3)$ y $(4, -3)$',
      },
    ];
  }

  if (id.includes('recta') || id.includes('hiperbola')) {
    return [
      {
        title: 'Caso 1: Recta dados dos puntos y ecuación general',
        problemStatement: 'Halla la ecuación punto-pendiente y pendiente-ordenada de la recta que pasa por $(1, -2)$ y $(5, 6)$.',
        deductiveSteps: [
          'Calculamos la pendiente: $m = \\frac{6 - (-2)}{5 - 1} = \\frac{8}{4} = 2$.',
          'Usando $(1, -2)$: $y - (-2) = 2(x - 1) \\implies y + 2 = 2x - 2$.',
        ],
        finalResult: '$y = 2x - 4$',
      },
      {
        title: 'Caso 2: Recta paralela y recta perpendicular a una recta dada',
        problemStatement: 'Dada $L: 3x - 2y + 6 = 0$, halla una recta paralela $L_1$ y una perpendicular $L_2$ que pasen por $(0, 4)$.',
        deductiveSteps: [
          'Despejamos $y = \\frac{3}{2}x + 3$, luego $m_L = \\frac{3}{2}$.',
          'Para la paralela: $m_1 = m_L = \\frac{3}{2} \\implies y = \\frac{3}{2}x + 4$.',
          'Para la perpendicular: $m_2 = -\\frac{1}{m_L} = -\\frac{2}{3} \\implies y = -\\frac{2}{3}x + 4$.',
        ],
        finalResult: '$L_1: y = \\frac{3}{2}x + 4$; $L_2: y = -\\frac{2}{3}x + 4$',
      },
      {
        title: 'Caso 3: Hipérbola equilátera trasladada y sus asíntotas',
        problemStatement: 'Determina las asíntotas, dominio y rango de $f(x) = \\frac{2}{x - 3} + 5$.',
        deductiveSteps: [
          'El denominador se anula en $x - 3 = 0 \\implies$ asíntota vertical $x = 3$.',
          'Cuando $|x| \\to \\infty$, $\\frac{2}{x - 3} \\to 0$, luego la asíntota horizontal es $y = 5$.',
        ],
        finalResult: 'AV: $x = 3$, AH: $y = 5$; $\\mathrm{Dom}(f) = \\mathbb{R} \\setminus \\{3\\}$, $\\mathrm{Ran}(f) = \\mathbb{R} \\setminus \\{5\\}$',
      },
      {
        title: 'Caso 4: Función homográfica general (cociente lineal)',
        problemStatement: 'Encuentra las asíntotas y cortes con los ejes de $g(x) = \\frac{4x - 8}{2x + 4}$.',
        deductiveSteps: [
          'Asíntota vertical: $2x + 4 = 0 \\implies x = -2$.',
          'Asíntota horizontal: cociente de coeficientes principales $\\frac{4}{2} = 2 \\implies y = 2$.',
          'Corte con eje $Y$ ($x = 0$): $g(0) = \\frac{-8}{4} = -2$. Corte con eje $X$ ($g(x)=0$): $4x - 8 = 0 \\implies x = 2$.',
        ],
        finalResult: 'AV $x = -2$, AH $y = 2$, cortes $(0, -2)$ y $(2, 0)$',
      },
      {
        title: 'Caso 5: Intersección exacta entre una recta y una hipérbola',
        problemStatement: 'Halla los puntos de corte entre $y = x$ y la hipérbola $y = \\frac{4}{x}$.',
        deductiveSteps: [
          'Igualamos ambas ecuaciones: $x = \\frac{4}{x}$ con $x \\neq 0$.',
          'Multiplicando por $x$: $x^2 = 4 \\implies x = 2$ o $x = -2$.',
          'Sustituyendo en $y = x$: puntos $(2, 2)$ y $(-2, -2)$.',
        ],
        finalResult: '$(2, 2)$ y $(-2, -2)$',
      },
    ];
  }

  if (id.includes('inecuac')) {
    return [
      {
        title: 'Caso 1: Inecuación lineal con cambio de sentido por coeficiente negativo',
        problemStatement: 'Resuelve $5 - 3x \\ge 14$.',
        deductiveSteps: [
          'Restamos $5$ en ambos miembros: $-3x \\ge 9$.',
          'Dividimos entre $-3$ invirtiendo el signo de desigualdad: $x \\le -3$.',
        ],
        finalResult: '$x \\in (-\\infty, -3]$',
      },
      {
        title: 'Caso 2: Inecuación con valor absoluto menor o igual ($|u| \\le a$)',
        problemStatement: 'Resuelve $|2x - 4| \\le 6$.',
        deductiveSteps: [
          'Convertimos a desigualdad doble: $-6 \\le 2x - 4 \\le 6$.',
          'Sumamos $4$: $-2 \\le 2x \\le 10$.',
          'Dividimos entre $2$: $-1 \\le x \\le 5$.',
        ],
        finalResult: '$x \\in [-1, 5]$',
      },
      {
        title: 'Caso 3: Inecuación con valor absoluto mayor estricto ($|u| > a$)',
        problemStatement: 'Resuelve $|x + 2| > 5$.',
        deductiveSteps: [
          'Desdoblamos en dos ramas disjuntas: $x + 2 > 5$ o $x + 2 < -5$.',
          'Despejamos cada rama: $x > 3$ o $x < -7$.',
        ],
        finalResult: '$x \\in (-\\infty, -7) \\cup (3, +\\infty)$',
      },
      {
        title: 'Caso 4: Inecuación cuadrática por método de signos (cementerio)',
        problemStatement: 'Resuelve $x^2 - x - 6 > 0$.',
        deductiveSteps: [
          'Factorizamos el trinomio: $(x - 3)(x + 2) > 0$.',
          'Raíces: $x = -2$ y $x = 3$, que dividen $\\mathbb{R}$ en $(-\\infty, -2)$, $(-2, 3)$ y $(3, +\\infty)$.',
          'Signos del producto: $(+)$ en $(-\\infty, -2)$, $(-)$ en $(-2, 3)$ y $(+)$ en $(3, +\\infty)$.',
        ],
        finalResult: '$x \\in (-\\infty, -2) \\cup (3, +\\infty)$',
      },
      {
        title: 'Caso 5: Inecuación racional con restricción en el denominador',
        problemStatement: 'Resuelve $\\frac{x - 1}{x + 2} \\le 0$.',
        deductiveSteps: [
          'Raíz del numerador: $x = 1$ (se incluye por $\\le$). Restricción del denominador: $x = -2$ (SIEMPRE abierto).',
          'Analizamos el cociente de signos en $(-\\infty, -2)$, $(-2, 1]$ y $[1, +\\infty)$.',
          'Solo resulta negativo o cero en $(-2, 1]$.',
        ],
        finalResult: '$x \\in (-2, 1]$',
      },
    ];
  }

  if (id.includes('limite') || id.includes('derivada')) {
    return [
      {
        title: 'Caso 1: Indeterminación $0/0$ resuelta por factorización algebraica',
        problemStatement: 'Calcula $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.',
        deductiveSteps: [
          'Evaluamos en $x = 3$: $\\frac{9 - 9}{3 - 3} = \\frac{0}{0}$ (indeterminado).',
          'Factorizamos diferencia de cuadrados: $\\frac{(x - 3)(x + 3)}{x - 3} = x + 3$ para $x \\neq 3$.',
          'Evaluamos el límite simplificado: $3 + 3 = 6$.',
        ],
        finalResult: '$6$',
      },
      {
        title: 'Caso 2: Indeterminación $0/0$ con radicales (racionalización por conjugada)',
        problemStatement: 'Evalúa $\\lim_{x \\to 0} \\frac{\\sqrt{x + 4} - 2}{x}$.',
        deductiveSteps: [
          'Al sustituir $x = 0$ resulta $\\frac{0}{0}$. Multiplicamos por el conjugado $\\sqrt{x + 4} + 2$.',
          'El numerador queda $(x + 4) - 4 = x$, cancelándose con la $x$ del denominador.',
          'Queda $\\lim_{x \\to 0} \\frac{1}{\\sqrt{x + 4} + 2} = \\frac{1}{2 + 2} = \\frac{1}{4}$.',
        ],
        finalResult: '$\\frac{1}{4}$',
      },
      {
        title: 'Caso 3: Límite al infinito ($\\infty/\\infty$) de cociente polinómico',
        problemStatement: 'Determina $\\lim_{x \\to \\infty} \\frac{6x^2 - 5x + 1}{2x^2 + 3x - 7}$.',
        deductiveSteps: [
          'Dividimos numerador y denominador entre la mayor potencia $x^2$.',
          'Obtenemos $\\lim_{x \\to \\infty} \\frac{6 - 5/x + 1/x^2}{2 + 3/x - 7/x^2}$.',
          'Como $k/x^n \\to 0$, el límite es $\\frac{6}{2} = 3$.',
        ],
        finalResult: '$3$',
      },
      {
        title: 'Caso 4: Derivada por definición y regla de la potencia/cadena',
        problemStatement: 'Deriva $f(x) = (3x^2 - 4)^3$ mediante la regla de la cadena.',
        deductiveSteps: [
          'Derivada externa: $3(3x^2 - 4)^2$.',
          'Derivada interna de $u = 3x^2 - 4$: $u\' = 6x$.',
          'Multiplicamos ambas: $f\'(x) = 3(3x^2 - 4)^2 \\cdot 6x = 18x(3x^2 - 4)^2$.',
        ],
        finalResult: '$f\'(x) = 18x(3x^2 - 4)^2$',
      },
      {
        title: 'Caso 5: Ecuación de la recta tangente y clasificación de extremos',
        problemStatement: 'Halla la recta tangente a $f(x) = x^2 - 4x + 5$ en $x_0 = 3$ y su mínimo.',
        deductiveSteps: [
          'Evaluamos $f(3) = 9 - 12 + 5 = 2$. Derivamos: $f\'(x) = 2x - 4 \\implies m = f\'(3) = 2$.',
          'Recta tangente: $y - 2 = 2(x - 3) \\implies y = 2x - 4$.',
          'El vértice/mínimo ocurre cuando $f\'(x) = 0 \\implies x = 2$, donde $f(2) = 1$.',
        ],
        finalResult: 'Tangente $y = 2x - 4$; mínimo global en $(2, 1)$',
      },
    ];
  }

  // Fallback general rico para curvas, operaciones, teclas, soluciones, transformaciones, juego-parciales
  return [
    {
      title: 'Caso 1: Dominio con restricción de denominador (función racional)',
      problemStatement: 'Determina el dominio real de $f(x) = \\frac{x + 1}{x^2 - 9}$.',
      deductiveSteps: [
        'Exigimos denominador distinto de cero: $x^2 - 9 \\neq 0$.',
        'Factorizamos $(x - 3)(x + 3) \\neq 0 \\implies x \\neq 3$ y $x \\neq -3$.',
      ],
      finalResult: '$\\mathrm{Dom}(f) = \\mathbb{R} \\setminus \\{-3, 3\\}$',
    },
    {
      title: 'Caso 2: Dominio con raíz cuadrada de índice par',
      problemStatement: 'Encuentra el dominio de $g(x) = \\sqrt{8 - 2x}$.',
      deductiveSteps: [
        'Para raíces de índice par exigimos radicando no negativo: $8 - 2x \\ge 0$.',
        'Despejamos $-2x \\ge -8 \\implies x \\le 4$.',
      ],
      finalResult: '$\\mathrm{Dom}(g) = (-\\infty, 4]$',
    },
    {
      title: 'Caso 3: Composición de funciones $(f \\circ g)(x)$ y orden no conmutativo',
      problemStatement: 'Si $f(x) = x^2 + 1$ y $g(x) = 2x - 3$, compara $(f \\circ g)(x)$ y $(g \\circ f)(x)$.',
      deductiveSteps: [
        '$(f \\circ g)(x) = f(2x - 3) = (2x - 3)^2 + 1 = 4x^2 - 12x + 10$.',
        '$(g \\circ f)(x) = g(x^2 + 1) = 2(x^2 + 1) - 3 = 2x^2 - 1$.',
      ],
      finalResult: '$(f \\circ g)(x) = 4x^2 - 12x + 10 \\neq (g \\circ f)(x) = 2x^2 - 1$',
    },
    {
      title: 'Caso 4: Transformaciones geométricas completas $y = a\\,f(x - h) + k$',
      problemStatement: 'Describe las transformaciones que llevan $y = x^2$ a $y = -2(x - 3)^2 + 5$.',
      deductiveSteps: [
        '$h = 3$ desplaza la gráfica $3$ unidades a la derecha.',
        '$a = -2$ refleja verticalmente respecto al eje $X$ y estira verticalmente por factor $2$.',
        '$k = 5$ traslada $5$ unidades hacia arriba, situando el vértice en $(3, 5)$.',
      ],
      finalResult: 'Vértice $(3, 5)$, apertura hacia abajo, rango $(-\\infty, 5]$',
    },
    {
      title: 'Caso 5: Inyectividad, función inversa $f^{-1}(x)$ y paridad',
      problemStatement: 'Halla la inversa de $f(x) = \\frac{2x - 1}{x + 3}$ para $x \\neq -3$.',
      deductiveSteps: [
        'Escribimos $y = \\frac{2x - 1}{x + 3}$ y multiplicamos por $(x + 3)$: $xy + 3y = 2x - 1$.',
        'Agrupamos términos con $x$: $x(y - 2) = -3y - 1 \\implies x = \\frac{-3y - 1}{y - 2}$.',
        'Intercambiamos variables para obtener $f^{-1}(x)$.',
      ],
      finalResult: '$f^{-1}(x) = \\frac{3x + 1}{2 - x}$ con $x \\neq 2$',
    },
  ];
}

/**
 * Construye casos resueltos cubriendo todas las variantes posibles de cada tema de Química I.
 */
function buildChemCases(guideId: string): StepByStepExample[] {
  const id = guideId.toLowerCase();

  if (id.includes('nomenclatura')) {
    return [
      {
        title: 'Caso 1: Óxido básico y óxido ácido en Stock, IUPAC y Tradicional',
        problemStatement: 'Nombra $\\mathrm{Fe_2O_3}$ (metal, estados $+2/+3$) y $\\mathrm{SO_3}$ (no metal) en los 3 sistemas.',
        deductiveSteps: [
          'En $\\mathrm{Fe_2O_3}$, $2x + 3(-2) = 0 \\implies x = +3$ (mayor valencia del hierro, terminación -ico).',
          'En $\\mathrm{SO_3}$, $x + 3(-2) = 0 \\implies x = +6$ (máxima valencia del azufre, terminación -ico).',
        ],
        finalResult: '$\\mathrm{Fe_2O_3}$: Óxido de hierro (III) / Trióxido de dihierro / Óxido férrico. $\\mathrm{SO_3}$: Óxido de azufre (VI) / Trióxido de azufre / Anhídrido sulfúrico',
      },
      {
        title: 'Caso 2: Hidróxidos (bases ternarias metal + $\\mathrm{OH^-}$)',
        problemStatement: 'Formula el hidróxido plúmbico y nombra $\\mathrm{Cu(OH)_2}$.',
        deductiveSteps: [
          'Plúmbico corresponde al $\\mathrm{Pb^{4+}}$ combinado con $\\mathrm{OH^-}$: $\\mathrm{Pb(OH)_4}$.',
          'En $\\mathrm{Cu(OH)_2}$ el cobre actúa con $+2$ (mayor valencia entre $+1$ y $+2$).',
        ],
        finalResult: '$\\mathrm{Pb(OH)_4}$; $\\mathrm{Cu(OH)_2}$ es hidróxido de cobre (II) o cúprico',
      },
      {
        title: 'Caso 3: Oxácidos e hidrácidos (nomenclatura en disolución vs gas)',
        problemStatement: 'Diferencia $\\mathrm{HCl_{(ac)}}$ frente a $\\mathrm{HCl_{(g)}}$, y deduce la fórmula del ácido nítrico.',
        deductiveSteps: [
          'En disolución acuosa los hidrácidos llevan sufijo -hídrico: ácido clorhídrico; en estado puro son cloruro de hidrógeno.',
          'El nitrógeno (+3/+5) en nítrico usa $+5$: con $+1$ de H y $-2$ de O resulta $\\mathrm{HNO_3}$.',
        ],
        finalResult: '$\\mathrm{HCl_{(ac)}}$ ácido clorhídrico; $\\mathrm{HNO_3}$ ácido nítrico',
      },
      {
        title: 'Caso 4: Oxisales neutras (cruce de valencias y cambio -oso/-ito, -ico/-ato)',
        problemStatement: 'Escribe la fórmula del sulfato de aluminio y nombra $\\mathrm{KMnO_4}$.',
        deductiveSteps: [
          'Ácido sulfúrico ($\\mathrm{H_2SO_4}$) origina ion sulfato $\\mathrm{SO_4^{2-}}$. Cruzando con $\\mathrm{Al^{3+}}$ se obtiene $\\mathrm{Al_2(SO_4)_3}$.',
          'En $\\mathrm{KMnO_4}$, el Mn actúa con $+7$ (per-...-ato): permanganato de potasio.',
        ],
        finalResult: '$\\mathrm{Al_2(SO_4)_3}$ y permanganato de potasio',
      },
      {
        title: 'Caso 5: Sales ácidas e hidruros metálicos vs no metálicos',
        problemStatement: 'Formula el hidrogenocarbonato de sodio y distingue $\\mathrm{NaH}$ de $\\mathrm{NH_3}$.',
        deductiveSteps: [
          'El ion bicarbonato o hidrogenocarbonato es $\\mathrm{HCO_3^-}$; con $\\mathrm{Na^+}$ forma $\\mathrm{NaHCO_3}$.',
          'En $\\mathrm{NaH}$ el hidrógeno tiene estado $-1$ (hidruro de sodio); en $\\mathrm{NH_3}$ tiene $+1$ (amoníaco o trihidruro de nitrógeno).',
        ],
        finalResult: '$\\mathrm{NaHCO_3}$, hidruro de sodio ($\\mathrm{H^-}$) y amoníaco ($\\mathrm{H^+}$)',
      },
    ];
  }

  if (id.includes('gases')) {
    return [
      {
        title: 'Caso 1: Ley de Boyle-Mariotte (proceso isotérmico $T$ constante)',
        problemStatement: 'Un gas ocupa $4.0\\text{ L}$ a $1.5\\text{ atm}$. ¿Qué volumen ocupará a $3.0\\text{ atm}$ manteniendo $T$ constante?',
        deductiveSteps: [
          'Aplicamos $P_1 V_1 = P_2 V_2 \\implies V_2 = \\frac{1.5\\text{ atm} \\cdot 4.0\\text{ L}}{3.0\\text{ atm}}$.',
        ],
        finalResult: '$V_2 = 2.0\\text{ L}$',
      },
      {
        title: 'Caso 2: Leyes de Charles y Gay-Lussac (conversión obligatoria a Kelvin)',
        problemStatement: 'Un gas a $27^{\\circ}\\text{C}$ y $2.0\\text{ atm}$ se calienta a volumen constante hasta $177^{\\circ}\\text{C}$. Calcula $P_2$.',
        deductiveSteps: [
          'Convertimos a escala absoluta: $T_1 = 27 + 273.15 = 300.15\\text{ K}$ y $T_2 = 177 + 273.15 = 450.15\\text{ K}$.',
          'Aplicamos $\\frac{P_1}{T_1} = \\frac{P_2}{T_2} \\implies P_2 \\approx 2.0 \\cdot \\frac{450}{300} = 3.0\\text{ atm}$.',
        ],
        finalResult: '$P_2 = 3.0\\text{ atm}$',
      },
      {
        title: 'Caso 3: Ecuación de estado de gas ideal $PV = nRT$ y condiciones normales',
        problemStatement: '¿Qué volumen ocupan $2.0\\text{ mol}$ de $\\mathrm{O_2}$ a $1.0\\text{ atm}$ y $0^{\\circ}\\text{C}$ ($273.15\\text{ K}$)?',
        deductiveSteps: [
          'Usamos $R = 0.08206\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K})$.',
          '$V = \\frac{nRT}{P} = \\frac{2.0 \\cdot 0.08206 \\cdot 273.15}{1.0} = 44.8\\text{ L}$.',
        ],
        finalResult: '$V = 44.8\\text{ L}$ ($22.4\\text{ L/mol}$ en CNPT)',
      },
      {
        title: 'Caso 4: Densidad y masa molar de un gas desconocido',
        problemStatement: 'Un gas tiene densidad $d = 1.96\\text{ g/L}$ a $1.0\\text{ atm}$ y $273\\text{ K}$. Calcula su masa molar $M$.',
        deductiveSteps: [
          'De $PV = \\frac{m}{M}RT$ se despeja $M = \\frac{dRT}{P}$.',
          '$M = \\frac{1.96 \\cdot 0.0821 \\cdot 273}{1.0} \\approx 44.0\\text{ g/mol}$ (compatible con $\\mathrm{CO_2}$).',
        ],
        finalResult: '$M = 44.0\\text{ g/mol}$',
      },
      {
        title: 'Caso 5: Ley de Dalton de presiones parciales y fracción molar',
        problemStatement: 'Una mezcla contiene $1.0\\text{ mol}$ de $\\mathrm{N_2}$ y $3.0\\text{ mol}$ de $\\mathrm{He}$ a $P_{\\text{tot}} = 8.0\\text{ atm}$. Halla $P_{\\mathrm{N_2}}$.',
        deductiveSteps: [
          'Calculamos fracción molar: $X_{\\mathrm{N_2}} = \\frac{1.0}{1.0 + 3.0} = 0.25$.',
          'Aplicamos $P_{\\mathrm{N_2}} = X_{\\mathrm{N_2}} P_{\\text{tot}} = 0.25 \\cdot 8.0\\text{ atm} = 2.0\\text{ atm}$.',
        ],
        finalResult: '$P_{\\mathrm{N_2}} = 2.0\\text{ atm}$ y $P_{\\mathrm{He}} = 6.0\\text{ atm}$',
      },
    ];
  }

  if (id.includes('estequiometr') || id.includes('conversion') || id.includes('disoluciones')) {
    return [
      {
        title: 'Caso 1: Conversión masa ↔ moles ↔ número de partículas (Avogadro)',
        problemStatement: 'Calcula cuántos moles y moléculas hay en $88\\text{ g}$ de $\\mathrm{CO_2}$ ($M = 44\\text{ g/mol}$).',
        deductiveSteps: [
          'Moles: $n = \\frac{88\\text{ g}}{44\\text{ g/mol}} = 2.0\\text{ mol}$.',
          'Moléculas: $N = 2.0 \\cdot 6.022 \\times 10^{23} = 1.204 \\times 10^{24}$ moléculas.',
        ],
        finalResult: '$2.0\\text{ mol}$ y $1.204 \\times 10^{24}$ moléculas',
      },
      {
        title: 'Caso 2: Determinación de reactivo limitante y reactivo en exceso',
        problemStatement: 'En $\\mathrm{N_2 + 3H_2 \\to 2NH_3}$, reaccionan $2.0\\text{ mol}$ de $\\mathrm{N_2}$ con $4.5\\text{ mol}$ de $\\mathrm{H_2}$. Identifica el limitante.',
        deductiveSteps: [
          'Dividimos entre coeficientes: $\\frac{2.0}{1} = 2.0$ para $\\mathrm{N_2}$ y $\\frac{4.5}{3} = 1.5$ para $\\mathrm{H_2}$.',
          'El menor cociente define al limitante ($\\mathrm{H_2}$). Produce $4.5 \\cdot \\frac{2}{3} = 3.0\\text{ mol}$ de $\\mathrm{NH_3}$ y sobra $0.5\\text{ mol}$ de $\\mathrm{N_2}$.',
        ],
        finalResult: 'Limitante: $\\mathrm{H_2}$; se producen $3.0\\text{ mol}$ de $\\mathrm{NH_3}$',
      },
      {
        title: 'Caso 3: Pureza porcentual de reactivo y rendimiento real',
        problemStatement: 'Si $200\\text{ g}$ de $\\mathrm{CaCO_3}$ al $80\\%$ de pureza se descomponen con $75\\%$ de rendimiento, ¿cuántos gramos de $\\mathrm{CaO}$ ($56\\text{ g/mol}$) se obtienen?',
        deductiveSteps: [
          'Masa pura de $\\mathrm{CaCO_3}$ ($100\\text{ g/mol}$): $200 \\cdot 0.80 = 160\\text{ g} = 1.6\\text{ mol}$.',
          'Rendimiento teórico de $\\mathrm{CaO}$: $1.6\\text{ mol} \\cdot 56\\text{ g/mol} = 89.6\\text{ g}$.',
          'Rendimiento real ($75\\%$): $89.6 \\cdot 0.75 = 67.2\\text{ g}$.',
        ],
        finalResult: '$67.2\\text{ g}$ de $\\mathrm{CaO}$',
      },
      {
        title: 'Caso 4: Molaridad, dilución $C_1 V_1 = C_2 V_2$ y mezcla de soluciones',
        problemStatement: '¿Qué volumen de $\\mathrm{HCl}$ $6.0\\text{ M}$ se requiere para preparar $500\\text{ mL}$ de solución $1.2\\text{ M}$?',
        deductiveSteps: [
          'Igualamos moles de soluto: $V_1 = \\frac{C_2 V_2}{C_1} = \\frac{1.2\\text{ M} \\cdot 500\\text{ mL}}{6.0\\text{ M}}$.',
        ],
        finalResult: '$V_1 = 100\\text{ mL}$ (completando con $400\\text{ mL}$ de agua)',
      },
      {
        title: 'Caso 5: Fórmula empírica y fórmula molecular desde composición porcentual',
        problemStatement: 'Un compuesto contiene $40\\%$ C, $6.7\\%$ H y $53.3\\%$ O y tiene masa molar $180\\text{ g/mol}$. Halla su fórmula molecular.',
        deductiveSteps: [
          'En $100\\text{ g}$: $n_C = 40/12 = 3.33$, $n_H = 6.7/1 = 6.7$, $n_O = 53.3/16 = 3.33$.',
          'Dividiendo entre $3.33$ queda proporción $1:2:1 \\implies$ fórmula empírica $\\mathrm{CH_2O}$ ($M_e = 30\\text{ g/mol}$).',
          'Factor $n = 180 / 30 = 6 \\implies \\mathrm{C_6H_{12}O_6}$.',
        ],
        finalResult: 'Empírica $\\mathrm{CH_2O}$; molecular $\\mathrm{C_6H_{12}O_6}$',
      },
    ];
  }

  // Fallback químico para estructura atómica, cuántica, tabla, enlaces, geometría, termoquímica, fases
  return [
    {
      title: 'Caso 1: Partículas subatómicas en átomos neutros, cationes y aniones',
      problemStatement: 'Determina $p^+$, $n^0$ y $e^-$ de la especie $^{56}_{26}\\mathrm{Fe}^{3+}$.',
      deductiveSteps: [
        '$Z = 26 \\implies 26$ protones. Neutrones: $A - Z = 56 - 26 = 30$.',
        'Por carga $+3$ perdió $3$ electrones respecto al átomo neutro: $e^- = 26 - 3 = 23$.',
      ],
      finalResult: '$26\\,p^+$, $30\\,n^0$, $23\\,e^-$',
    },
    {
      title: 'Caso 2: Configuración electrónica completa, abreviada y números cuánticos',
      problemStatement: 'Escribe la configuración del $\\mathrm{Cl}$ ($Z = 17$) y los 4 números cuánticos de su electrón diferencial.',
      deductiveSteps: [
        'Orden de Aufbau: $1s^2\\,2s^2\\,2p^6\\,3s^2\\,3p^5$ o $[\\mathrm{Ne}]\\,3s^2\\,3p^5$.',
        'El último electrón entra en $3p$ ($n=3, l=1$), apareado en $m_l = 0$ con espín $m_s = -1/2$.',
      ],
      finalResult: '$[\\mathrm{Ne}]\\,3s^2\\,3p^5$; $(3, 1, 0, -1/2)$',
    },
    {
      title: 'Caso 3: Geometría molecular VSEPR, hibridación y polaridad',
      problemStatement: 'Compara geometría, ángulo e hibridación de $\\mathrm{CH_4}$, $\\mathrm{NH_3}$ y $\\mathrm{CO_2}$.',
      deductiveSteps: [
        '$\\mathrm{CH_4}$ ($AX_4$): tetraédrica, $sp^3$, $109.5^{\\circ}$, apolar.',
        '$\\mathrm{NH_3}$ ($AX_3E_1$): piramidal trigonal, $sp^3$, $\\approx 107^{\\circ}$, polar.',
        '$\\mathrm{CO_2}$ ($AX_2$): lineal, $sp$, $180^{\\circ}$, apolar por simetría.',
      ],
      finalResult: 'Tetraédrica ($109.5^{\\circ}$), piramidal ($107^{\\circ}$) y lineal ($180^{\\circ}$)',
    },
    {
      title: 'Caso 4: Ley de Hess y entalpía estándar de reacción',
      problemStatement: 'Calcula $\\Delta H^{\\circ}_{\\text{rxn}}$ de $\\mathrm{C_2H_4 + 3O_2 \\to 2CO_2 + 2H_2O}$ dadas $\\Delta H_f^{\\circ}(\\mathrm{C_2H_4}) = +52.3$, $\\mathrm{CO_2} = -393.5$, $\\mathrm{H_2O} = -285.8\\text{ kJ/mol}$.',
      deductiveSteps: [
        'Aplicamos $\\Delta H^{\\circ} = \\sum n \\Delta H_f^{\\circ}(\\text{prod}) - \\sum m \\Delta H_f^{\\circ}(\\text{react})$.',
        '$[2(-393.5) + 2(-285.8)] - [1(52.3) + 3(0)] = -1358.6 - 52.3 = -1410.9\\text{ kJ}$.',
      ],
      finalResult: '$\\Delta H^{\\circ} = -1410.9\\text{ kJ}$ (reacción exotérmica)',
    },
    {
      title: 'Caso 5: Fuerzas intermoleculares y descenso crioscópico / aumento ebulloscópico',
      problemStatement: 'Ordena por punto de ebullición creciente: $\\mathrm{CH_4}$, $\\mathrm{HCl}$, $\\mathrm{H_2O}$, $\\mathrm{NaCl_{(ac)}}$ $1\\text{ m}$ ($K_b = 0.512\\,^{\\circ}\\text{C/m}$, $i=2$).',
      deductiveSteps: [
        '$\\mathrm{CH_4}$ (solo dispersión de London) < $\\mathrm{HCl}$ (dipolo-dipolo) < $\\mathrm{H_2O}$ (puentes de hidrógeno).',
        'Para $\\mathrm{NaCl}$ $1\\text{ m}$: $\\Delta T_b = i K_b m = 2 \\cdot 0.512 \\cdot 1 = 1.024\\,^{\\circ}\\text{C} \\implies T_b = 101.024\\,^{\\circ}\\text{C}$.',
      ],
      finalResult: '$\\mathrm{CH_4} < \\mathrm{HCl} < \\mathrm{H_2O} < \\mathrm{NaCl_{(ac)}}$ ($101.02\\,^{\\circ}\\text{C}$)',
    },
  ];
}

/**
 * Construye casos resueltos cubriendo todas las variantes posibles de cada tema de Física I.
 */
function buildPhysicsCases(guideId: string): StepByStepExample[] {
  const id = guideId.toLowerCase();

  if (id.includes('vector') || id.includes('medida') || id.includes('rotacion') || id.includes('torque')) {
    return [
      {
        title: 'Caso 1: Descomposición polar a cartesiana y suma de vectores',
        problemStatement: 'Suma $\\vec{A} = 10\\text{ u}$ a $37^{\\circ}$ y $\\vec{B} = 8\\text{ u}$ a $180^{\\circ}$ (usa $\\cos 37^{\\circ}=0.8$, $\\sin 37^{\\circ}=0.6$).',
        deductiveSteps: [
          '$A_x = 10(0.8) = 8\\text{ u}$, $A_y = 10(0.6) = 6\\text{ u}$.',
          '$B_x = -8\\text{ u}$, $B_y = 0\\text{ u}$.',
          'Sumamos componentes: $R_x = 8 - 8 = 0\\text{ u}$, $R_y = 6\\text{ u}$.',
        ],
        finalResult: '$\\vec{R} = (0, 6)\\text{ u}$, módulo $6\\text{ u}$ a $90^{\\circ}$',
      },
      {
        title: 'Caso 2: Producto escalar $\\vec{A} \\cdot \\vec{B}$ y ángulo entre vectores',
        problemStatement: 'Dados $\\vec{A} = (3, 4)$ y $\\vec{B} = (4, -3)$, calcula $\\vec{A} \\cdot \\vec{B}$ y el ángulo entre ellos.',
        deductiveSteps: [
          'Producto escalar: $\\vec{A} \\cdot \\vec{B} = (3)(4) + (4)(-3) = 12 - 12 = 0$.',
          'Como el producto escalar es cero y ningún vector es nulo, los vectores son ortogonales.',
        ],
        finalResult: '$\\vec{A} \\cdot \\vec{B} = 0$ ($\\theta = 90^{\\circ}$)',
      },
      {
        title: 'Caso 3: Producto vectorial $\\vec{A} \\times \\vec{B}$ y torque $\\vec{\\tau} = \\vec{r} \\times \\vec{F}$',
        problemStatement: 'Una fuerza $F = 25\\text{ N}$ se aplica a $r = 0.8\\text{ m}$ del eje formando $30^{\\circ}$ con el brazo. Halla el torque.',
        deductiveSteps: [
          'Aplicamos $\\tau = r F \\sin\\theta = (0.8\\text{ m})(25\\text{ N})\\sin 30^{\\circ}$.',
          'Como $\\sin 30^{\\circ} = 0.5$, resulta $\\tau = 20 \\cdot 0.5 = 10\\text{ N}\\cdot\\text{m}$.',
        ],
        finalResult: '$\\tau = 10\\text{ N}\\cdot\\text{m}$',
      },
      {
        title: 'Caso 4: Rotación de ejes coordenados en ángulo $\\phi$',
        problemStatement: 'Un punto tiene coordenadas $(4, 0)$ en ejes $(x, y)$. Halla sus coordenadas $(x\', y\')$ si rotamos los ejes $\\phi = 60^{\\circ}$ antihorario.',
        deductiveSteps: [
          '$x\' = x\\cos\\phi + y\\sin\\phi = 4\\cos 60^{\\circ} + 0 = 4(0.5) = 2$.',
          '$y\' = -x\\sin\\phi + y\\cos\\phi = -4\\sin 60^{\\circ} = -2\\sqrt{3}$.',
        ],
        finalResult: '$(x\', y\') = (2, -2\\sqrt{3})$',
      },
      {
        title: 'Caso 5: Cifras significativas y propagación de incertidumbre experimental',
        problemStatement: 'Si $L = (12.0 \\pm 0.2)\\text{ cm}$ y $A = (5.0 \\pm 0.1)\\text{ cm}$, calcula el área $S = L \\cdot A$ con su incertidumbre.',
        deductiveSteps: [
          'Valor nominal: $S_0 = 12.0 \\cdot 5.0 = 60.0\\text{ cm}^2$.',
          'Incertidumbre relativa: $\\frac{\\Delta S}{S_0} = \\frac{0.2}{12.0} + \\frac{0.1}{5.0} = 0.0167 + 0.02 = 0.0367$.',
          'Incertidumbre absoluta: $\\Delta S = 60.0 \\cdot 0.0367 = 2.2\\text{ cm}^2 \\approx 2\\text{ cm}^2$.',
        ],
        finalResult: '$S = (60 \\pm 2)\\text{ cm}^2$',
      },
    ];
  }

  if (id.includes('kinematic')) {
    return [
      {
        title: 'Caso 1: MRU y problema de encuentro de dos móviles',
        problemStatement: 'Dos autos separados $300\\text{ m}$ parten simultáneamente al encuentro con $v_A = 12\\text{ m/s}$ y $v_B = 18\\text{ m/s}$. ¿Cuándo y dónde se cruzan?',
        deductiveSteps: [
          'Ecuaciones de posición: $x_A(t) = 12t$ y $x_B(t) = 300 - 18t$.',
          'Igualamos $12t = 300 - 18t \\implies 30t = 300 \\implies t = 10\\text{ s}$.',
          'Posición de encuentro: $x_A(10) = 120\\text{ m}$.',
        ],
        finalResult: '$t = 10\\text{ s}$ a $120\\text{ m}$ del punto $A$',
      },
      {
        title: 'Caso 2: MRUV con desaceleración hasta detenerse',
        problemStatement: 'Un móvil a $20\\text{ m/s}$ frena con $a = -4\\text{ m/s}^2$. Halla el tiempo y distancia de frenado.',
        deductiveSteps: [
          'Para $v_f = 0$: $0 = 20 - 4t \\implies t = 5\\text{ s}$.',
          'Distancia: $\\Delta x = \\frac{v_f^2 - v_0^2}{2a} = \\frac{0 - 400}{-8} = 50\\text{ m}$.',
        ],
        finalResult: '$t = 5\\text{ s}$, $\\Delta x = 50\\text{ m}$',
      },
      {
        title: 'Caso 3: Caída libre desde reposo vs lanzamiento vertical hacia arriba',
        problemStatement: 'Se lanza una piedra hacia arriba con $v_0 = 30\\text{ m/s}$ ($g = 10\\text{ m/s}^2$). Halla la altura máxima y el tiempo total de vuelo.',
        deductiveSteps: [
          'En la cima $v_y = 0$: $t_{\\text{sub}} = \\frac{v_0}{g} = \\frac{30}{10} = 3\\text{ s}$.',
          '$H_{\\max} = \\frac{v_0^2}{2g} = \\frac{900}{20} = 45\\text{ m}$. Tiempo total $2 t_{\\text{sub}} = 6\\text{ s}$.',
        ],
        finalResult: '$H_{\\max} = 45\\text{ m}$, $t_{\\text{vuelo}} = 6\\text{ s}$',
      },
      {
        title: 'Caso 4: Movimiento parabólico 2D (alcance máximo y altura máxima)',
        problemStatement: 'Un proyectil parte con $v_0 = 50\\text{ m/s}$ y $\\theta = 37^{\\circ}$ ($\\cos 37^{\\circ}=0.8, \\sin 37^{\\circ}=0.6, g=10\\text{ m/s}^2$). Halla alcance $R$.',
        deductiveSteps: [
          'Componentes: $v_{0x} = 40\\text{ m/s}$ (constante), $v_{0y} = 30\\text{ m/s}$.',
          'Tiempo de vuelo: $t_v = \\frac{2 v_{0y}}{g} = \\frac{60}{10} = 6\\text{ s}$.',
          'Alcance horizontal: $R = v_{0x} t_v = 40 \\cdot 6 = 240\\text{ m}$.',
        ],
        finalResult: '$R = 240\\text{ m}$ y $H_{\\max} = 45\\text{ m}$',
      },
      {
        title: 'Caso 5: Movimiento circular uniforme (velocidad angular y aceleración centrípeta)',
        problemStatement: 'Una rueda de radio $r = 0.5\\text{ m}$ gira a $\\omega = 12\\text{ rad/s}$. Calcula $v_t$ y $a_c$.',
        deductiveSteps: [
          'Velocidad tangencial: $v_t = \\omega r = 12 \\cdot 0.5 = 6\\text{ m/s}$.',
          'Aceleración centrípeta: $a_c = \\omega^2 r = 144 \\cdot 0.5 = 72\\text{ m/s}^2$.',
        ],
        finalResult: '$v_t = 6\\text{ m/s}$, $a_c = 72\\text{ m/s}^2$',
      },
    ];
  }

  // Dinámica, Energía, Momentum, Gravedad/Estática/Fluidos
  return [
    {
      title: 'Caso 1: Segunda Ley de Newton en plano inclinado sin rozamiento',
      problemStatement: 'Un bloque de $5\\text{ kg}$ desliza por un plano a $30^{\\circ}$ liso ($g = 10\\text{ m/s}^2$). Halla la normal $N$ y aceleración $a$.',
      deductiveSteps: [
        'Eje perpendicular: $N = m g \\cos 30^{\\circ} \\approx 50 \\cdot 0.866 = 43.3\\text{ N}$.',
        'Eje paralelo: $m a = m g \\sin 30^{\\circ} \\implies a = 10 \\cdot 0.5 = 5.0\\text{ m/s}^2$.',
      ],
      finalResult: '$N = 43.3\\text{ N}$, $a = 5.0\\text{ m/s}^2$',
    },
    {
      title: 'Caso 2: Plano inclinado con rozamiento cinético ($\\mu_k$)',
      problemStatement: 'Con los mismos datos ($m = 5\\text{ kg}, \\theta = 37^{\\circ}, \\sin 37^{\\circ}=0.6, \\cos 37^{\\circ}=0.8$), si $\\mu_k = 0.25$, calcula la aceleración.',
      deductiveSteps: [
        '$N = m g \\cos 37^{\\circ} = 50(0.8) = 40\\text{ N} \\implies f_k = \\mu_k N = 0.25(40) = 10\\text{ N}$.',
        'Componente paralela del peso: $P_x = 50(0.6) = 30\\text{ N}$.',
        '$a = \\frac{P_x - f_k}{m} = \\frac{30 - 10}{5} = 4.0\\text{ m/s}^2$.',
      ],
      finalResult: '$a = 4.0\\text{ m/s}^2$',
    },
    {
      title: 'Caso 3: Conservación de la energía mecánica y resorte Hooke',
      problemStatement: 'Un bloque de $2\\text{ kg}$ cae desde $h = 5\\text{ m}$ sin roce y comprime un resorte de $k = 500\\text{ N/m}$ ($g=10$). Halla la compresión $x$.',
      deductiveSteps: [
        'Igualamos energía potencial gravitatoria inicial con energía elástica final: $mgh = \\frac{1}{2}kx^2$.',
        '$(2)(10)(5) = 100\\text{ J} = 250 x^2 \\implies x^2 = 0.4 \\implies x \\approx 0.63\\text{ m}$.',
      ],
      finalResult: '$x \\approx 0.63\\text{ m}$',
    },
    {
      title: 'Caso 4: Choque perfectamente inelástico vs choque elástico e impulso',
      problemStatement: 'Una masa $m_1 = 4\\text{ kg}$ a $6\\text{ m/s}$ choca y queda unida a $m_2 = 2\\text{ kg}$ en reposo. Halla $v_f$.',
      deductiveSteps: [
        'Conservación de momento lineal: $m_1 v_1 + 0 = (m_1 + m_2) v_f$.',
        '$v_f = \\frac{4 \\cdot 6}{4 + 2} = 4.0\\text{ m/s}$. Energía disipada: $E_i - E_f = 72 - 48 = 24\\text{ J}$.',
      ],
      finalResult: '$v_f = 4.0\\text{ m/s}$ ($24\\text{ J}$ disipados)',
    },
    {
      title: 'Caso 5: Presión hidrostática, Arquímedes y equilibrio de fluidos',
      problemStatement: 'Calcula la presión manométrica a $15\\text{ m}$ bajo agua ($\\rho = 1000\\text{ kg/m}^3, g = 9.8\\text{ m/s}^2$) y el empuje sobre $0.05\\text{ m}^3$ sumergidos.',
      deductiveSteps: [
        '$P_{\\text{man}} = \\rho g h = 1000 \\cdot 9.8 \\cdot 15 = 147\\,000\\text{ Pa} = 147\\text{ kPa}$.',
        'Empuje de Arquímedes: $E = \\rho g V_{\\text{sum}} = 1000 \\cdot 9.8 \\cdot 0.05 = 490\\text{ N}$.',
      ],
      finalResult: '$P_{\\text{man}} = 147\\text{ kPa}$, Empuje $E = 490\\text{ N}$',
    },
  ];
}

/**
 * Construye el conjunto completo de casos posibles (>=5 ejemplos) para cualquier guía.
 */
export function buildAllCasesExamplesForTopic(guide: DeconstructedAcademicGuide): StepByStepExample[] {
  const existing = Array.isArray(guide.stepByStepExamples) ? guide.stepByStepExamples : [];
  if (existing.length >= TARGET_MIN_EXAMPLES) return existing;

  const id = guide.id || guide.guideMetadata.title;
  const area = (guide.guideMetadata.area || '').toLowerCase();

  let generated: StepByStepExample[];
  if (area.includes('quími') || area.includes('quimi') || id.includes('qgi')) {
    generated = buildChemCases(id);
  } else if (area.includes('físic') || area.includes('fisic') || id.includes('fis1')) {
    generated = buildPhysicsCases(id);
  } else {
    generated = buildMathCases(id);
  }

  // Preservar los ejemplos originales de la guía primero y añadir los casos faltantes sin duplicar título
  const merged = [...existing];
  for (const ex of generated) {
    if (!merged.some((m) => m.title.toLowerCase() === ex.title.toLowerCase())) {
      merged.push(ex);
    }
  }
  return merged;
}

// ============================================================================
// GENERADORES PARAMÉTRICOS DE 60+ EJERCICIOS ÚNICOS POR TEMA
// ============================================================================

/**
 * Genera 60+ ejercicios únicos para cualquier tema de Matemática I.
 */
function generateMathExercises60(guide: DeconstructedAcademicGuide, seedBase: number): DeconstructedQuestion[] {
  const id = (guide.id || '').toLowerCase();
  const area = guide.guideMetadata.area || 'Matemática I';
  const tema = guide.guideMetadata.title;
  const results: DeconstructedQuestion[] = [];
  const seenPrompts = new Set<string>();

  const pushUnique = (q: DeconstructedQuestion | null) => {
    if (!q || seenPrompts.has(q.pregunta)) return;
    seenPrompts.add(q.pregunta);
    results.push(q);
  };

  // Aportar variantes reales del Motor de Dominio según el subtema matemático
  const targetDomain: MasteryDomain | null = id.includes('plano') || id.includes('recta') || id.includes('hiperbola')
    ? 'CARTESIAN_GRAPHS'
    : id.includes('curva') || id.includes('operacion') || id.includes('transform') || id.includes('solucion')
    ? 'FUNCTIONS_ANALYSIS'
    : null;

  if (targetDomain) {
    const engineBatch = takeDisjointEngineQuestions(targetDomain, seedBase, 24, area, tema);
    for (const q of engineBatch) {
      pushUnique(q);
    }
  }

  // Generación paramétrica específica garantizada hasta alcanzar >= 60
  let i = 0;
  while (results.length < TARGET_EXERCISES_PER_TOPIC && i < 600) {
    i += 1;
    const a = (i % 9) + 2; // 2..10
    const b = (Math.floor(i / 3) % 11) - 5; // -5..5
    const c = (Math.floor(i / 7) % 11) - 5; // -5..5
    const h = (Math.floor(i / 5) % 8) + 1; // 1..8

    if (id.includes('intervalo') || id.includes('plano')) {
      const mode = i % 4;
      if (mode === 0) {
        const l1 = -h;
        const r1 = a;
        const l2 = 0;
        const r2 = a + (i % 3) + 2;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Dados los intervalos $A = [${l1}, ${r1})$ y $B = (${l2}, ${r2}]$, determina la intersección $A \\cap B$:`,
            correcta: `$(${l2}, ${r1})$`,
            distractors: [`$[${l2}, ${r1}]$`, `$[${l1}, ${r2}]$`, `$(${l1}, ${r2})$`],
            concepto: 'La intersección exige pertenecer simultáneamente a $A$ y $B$, conservando el mayor extremo inferior y menor extremo superior con sus paréntesis/corchetes.',
            resolucion: `El tramo común inicia abierto en $${l2}$ (porque $${l2} \\notin B$) y cierra abierto en $${r1}$ (porque $${r1} \\notin A$): $(${l2}, ${r1})$.`,
            seedKey: `mat-int-${i}`,
          })
        );
      } else if (mode === 1) {
        const dx = (i % 4) + 3;
        const dy = dx === 3 ? 4 : dx === 4 ? 3 : 0;
        const x1 = b;
        const y1 = c;
        const x2 = x1 + dx;
        const y2 = y1 + (dy || a);
        const distSq = dx * dx + (y2 - y1) * (y2 - y1);
        const dist = Math.sqrt(distSq);
        const distStr = Number.isInteger(dist) ? `$${dist}$` : `$\\sqrt{${distSq}}$`;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Calcula la distancia euclidiana entre los puntos $P(${x1}, ${y1})$ y $Q(${x2}, ${y2})$:`,
            correcta: distStr,
            distractors: [`$${dx + Math.abs(y2 - y1)}$`, `$${distSq}$`, `$\\sqrt{${Math.abs(distSq - 4) || 5}}$`],
            concepto: 'La distancia entre dos puntos aplica el Teorema de Pitágoras: $d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$.',
            resolucion: `$d = \\sqrt{(${x2}-(${x1}))^2 + (${y2}-(${y1}))^2} = \\sqrt{${dx}^2 + ${y2 - y1}^2} = \\sqrt{${distSq}}$.`,
            seedKey: `mat-dist-${i}`,
          })
        );
      } else if (mode === 2) {
        const x1 = 2 * ((i % 5) - 2);
        const x2 = 2 * ((i % 4) + 1);
        const y1 = 2 * ((i % 3) + 1);
        const y2 = 2 * ((i % 6) - 3);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `¿Cuál es el punto medio $M$ del segmento que une $P(${x1}, ${y1})$ y $Q(${x2}, ${y2})$?`,
            correcta: `$(${mx}, ${my})$`,
            distractors: [`$(${mx + 1}, ${my - 1})$`, `$(${x2 - x1}, ${y2 - y1})$`, `$(${my}, ${mx})$`],
            concepto: 'El punto medio promedia abscisas y ordenadas: $M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$.',
            resolucion: `$M_x = \\frac{${x1}+${x2}}{2} = ${mx}$ y $M_y = \\frac{${y1}+${y2}}{2} = ${my}$.`,
            seedKey: `mat-mid-${i}`,
          })
        );
      } else {
        const l1 = -((i % 5) + 1);
        const r1 = (i % 5) + 2;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Determina la unión $A \\cup B$ si $A = (-\\infty, ${r1})$ y $B = [${l1}, +\\infty)$ con $${l1} < ${r1}$:`,
            correcta: `$\\mathbb{R} = (-\\infty, +\\infty)$`,
            distractors: [`$[${l1}, ${r1})$`, `$(${l1}, ${r1})$`, `$\\emptyset$`],
            concepto: 'Dos semirrectas opuestas que se solapan cubren toda la recta real.',
            resolucion: `Como $${l1} < ${r1}$, todo real pertenece al menos a uno de los dos intervalos: $(-\\infty, +\\infty)$.`,
            seedKey: `mat-uni-${i}`,
          })
        );
      }
    } else if (id.includes('recta') || id.includes('hiperbola')) {
      const mode = i % 3;
      if (mode === 0) {
        const x0 = h;
        const y0 = b;
        const m = (i % 5) + 1;
        const intercept = y0 - m * x0;
        const sign = intercept >= 0 ? `+ ${intercept}` : `- ${Math.abs(intercept)}`;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Halla la ecuación de la recta con pendiente $m = ${m}$ que pasa por $(${x0}, ${y0})$:`,
            correcta: `$y = ${m}x ${sign}$`,
            distractors: [
              `$y = ${m}x ${intercept >= 0 ? `- ${intercept + 2}` : `+ ${Math.abs(intercept) + 2}`}$`,
              `$y = -${m}x ${sign}$`,
              `$y = ${x0}x + ${y0}$`,
            ],
            concepto: 'La forma punto-pendiente es $y - y_0 = m(x - x_0)$.',
            resolucion: `$y - (${y0}) = ${m}(x - ${x0}) \\implies y = ${m}x ${sign}$.`,
            seedKey: `mat-rect-${i}`,
          })
        );
      } else if (mode === 1) {
        const av = ((i % 7) - 3) || 2;
        const ah = ((i % 5) + 1);
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Indica las asíntotas vertical y horizontal de la hipérbola $f(x) = \\frac{${a}}{x - (${av})} + ${ah}$:`,
            correcta: `AV: $x = ${av}$, AH: $y = ${ah}$`,
            distractors: [
              `AV: $x = ${-av}$, AH: $y = ${ah}$`,
              `AV: $x = ${ah}$, AH: $y = ${av}$`,
              `AV: $x = ${av}$, AH: $y = ${-ah}$`,
            ],
            concepto: 'En $f(x) = \\frac{k}{x - h} + c$, el denominador se anula en $x = h$ (AV) y la constante externa fija $y = c$ (AH).',
            resolucion: `Igualando el denominador a cero: $x = ${av}$. Al tender $x \\to \\pm\\infty$, la fracción tiende a $0$, quedando $y = ${ah}$.`,
            seedKey: `mat-hip-${i}`,
          })
        );
      } else {
        const num = (i % 4) + 2;
        const den = (i % 5) + 1;
        const x1 = h;
        const y1 = c;
        const bVal = y1 + (den * x1) / num;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `La pendiente de una recta perpendicular a $y = \\frac{${num}}{${den}}x + ${bVal.toFixed(1)}$ es:`,
            correcta: `$-\\frac{${den}}{${num}}$`,
            distractors: [
              `$\\frac{${num}}{${den}}$`,
              `$\\frac{${den}}{${num}}$`,
              `$-\\frac{${num}}{${den}}$`,
            ],
            concepto: 'Dos rectas no verticales son perpendiculares si $m_1 \\cdot m_2 = -1$.',
            resolucion: `Invertimos y cambiamos de signo $m_1 = \\frac{${num}}{${den}}$: $m_{\\perp} = -\\frac{${den}}{${num}}$.`,
            seedKey: `mat-perp-${i}`,
          })
        );
      }
    } else if (id.includes('inecuac')) {
      const mode = i % 3;
      if (mode === 0) {
        const k = (i % 9) + 2;
        const r = (Math.floor(i / 9) % 7) + 1;
        // x^2 - (k + (-r))x - k*r > 0 => (x - k)(x + r) > 0
        const mid = -(k - r);
        const prod = -k * r;
        const midStr = mid === 0 ? '' : mid > 0 ? `+ ${mid}x` : `- ${Math.abs(mid)}x`;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Determina el conjunto solución de la inecuación cuadrática $x^2 ${midStr} - ${Math.abs(prod)} > 0$:`,
            correcta: `$(-\\infty, -${r}) \\cup (${k}, +\\infty)$`,
            distractors: [
              `$(-${r}, ${k})$`,
              `$[-${r}, ${k}]$`,
              `$(-\\infty, -${k}) \\cup (${r}, +\\infty)$`,
            ],
            concepto: 'Una parábola que abre hacia arriba es positiva fuera de sus raíces reales.',
            resolucion: `Factorizamos $(x - ${k})(x + ${r}) > 0$; raíces $x = -${r}$ y $x = ${k}$. Toma signo positivo en $(-\\infty, -${r}) \\cup (${k}, +\\infty)$.`,
            seedKey: `mat-ineq2-${i}`,
          })
        );
      } else if (mode === 1) {
        const center = (i % 11) + 1;
        const rad = (Math.floor(i / 11) % 6) + 2;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Resuelve la inecuación con valor absoluto $|x - ${center}| \\le ${rad}$:`,
            correcta: `$[${center - rad}, ${center + rad}]$`,
            distractors: [
              `$(${center - rad}, ${center + rad})$`,
              `$(-\\infty, ${center - rad}] \\cup [${center + rad}, +\\infty)$`,
              `$[${-center - rad}, ${center + rad}]$`,
            ],
            concepto: '$|u| \\le r$ equivale al intervalo cerrado centrado: $-r \\le u \\le r$.',
            resolucion: `$-${rad} \\le x - ${center} \\le ${rad} \\implies ${center - rad} \\le x \\le ${center + rad}$.`,
            seedKey: `mat-abs-${i}`,
          })
        );
      } else {
        const p = -((i % 7) + 1);
        const q = (Math.floor(i / 7) % 9) + 2;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Halla el conjunto solución de la inecuación racional $\\frac{x - ${q}}{x + ${Math.abs(p)}} \\le 0$:`,
            correcta: `$(${p}, ${q}]$`,
            distractors: [`$[${p}, ${q}]$`, `$(-\\infty, ${p}) \\cup [${q}, +\\infty)$`, `$(${p}, ${q})$`],
            concepto: 'El cero del denominador siempre queda abierto (no existe división por cero); el cero del numerador se cierra por $\\le$.',
            resolucion: `El numerador se anula en $x = ${q}$ (cerrado) y el denominador en $x = ${p}$ (abierto). El cociente es $\\le 0$ entre ambos: $(${p}, ${q}]$.`,
            seedKey: `mat-rac-${i}`,
          })
        );
      }
    } else if (id.includes('limite') || id.includes('derivada')) {
      const mode = i % 3;
      if (mode === 0) {
        const root = (i % 25) + 1;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Calcula el límite $\\lim_{x \\to ${root}} \\frac{x^2 - ${root * root}}{x - ${root}}$:`,
            correcta: `$${2 * root}$`,
            distractors: [`$${root}$`, `$${root * root}$`, `$0$`],
            concepto: 'Las indeterminaciones $0/0$ de cocientes polinómicos se resuelven factorizando el factor común $(x - x_0)$.',
            resolucion: `$\\frac{(x - ${root})(x + ${root})}{x - ${root}} = x + ${root}$. Evaluando en $x = ${root}$ se obtiene $${2 * root}$.`,
            seedKey: `mat-lim0-${i}`,
          })
        );
      } else if (mode === 1) {
        const num = (i % 9) + 3;
        const den = (Math.floor(i / 9) % 7) + 1;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Determina $\\lim_{x \\to \\infty} \\frac{${num}x^3 - 4x + 2}{${den}x^3 + 7x^2 - 1}$:`,
            correcta: `$\\frac{${num}}{${den}}$`,
            distractors: [`$0$`, `$+\\infty$`, `$\\frac{${den}}{${num}}$`],
            concepto: 'Cuando numerador y denominador tienen el mismo grado, el límite al infinito es el cociente de coeficientes principales.',
            resolucion: `Dividiendo entre $x^3$ todos los términos con menor potencia tienden a cero y queda $\\frac{${num}}{${den}}$.`,
            seedKey: `mat-liminf-${i}`,
          })
        );
      } else {
        const exp = (i % 6) + 2;
        const coef = (Math.floor(i / 6) % 7) + 2;
        const k = (Math.floor(i / 3) % 8) + 1;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Halla la derivada $f'(x)$ de la función $f(x) = ${coef}x^{${exp}} - ${k}x + ${a}$:`,
            correcta: `$${coef * exp}x^{${exp - 1}} - ${k}$`,
            distractors: [
              `$${coef * exp}x^{${exp}} - ${k}$`,
              `$${coef}x^{${exp - 1}} - ${k} + ${a}$`,
              `$${coef * exp}x^{${exp - 1}} + ${a}$`,
            ],
            concepto: 'Por linealidad y regla de la potencia: $\\frac{d}{dx}(c x^n) = c n x^{n-1}$ y la derivada de una constante es $0$.',
            resolucion: `$f'(x) = ${coef}\\cdot ${exp}\\,x^{${exp - 1}} - ${k} + 0 = ${coef * exp}x^{${exp - 1}} - ${k}$.`,
            seedKey: `mat-der-${i}`,
          })
        );
      }
    } else {
      // Curvas, Operaciones, Transformaciones, Teclas, Soluciones, Parciales: diferenciar por subtema
      const mode = i % 3;
      const salt = (seedBase % 19) + 1;
      if (id.includes('operacion')) {
        if (mode === 0) {
          const xVal = (i % 9) + 1;
          const m = (Math.floor(i / 9) % 6) + 2;
          const res = Math.pow(m * xVal - 1, 2) + 3;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `Si $f(x) = x^2 + 3$ y $g(x) = ${m}x - 1$, calcula la composición $(f \\circ g)(${xVal})$:`,
              correcta: `$${res}$`,
              distractors: [`$${m * (xVal * xVal + 3) - 1}$`, `$${res + 4}$`, `$${Math.abs(res - 6) || 1}$`],
              concepto: 'La composición $(f \\circ g)(x) = f(g(x))$ evalúa primero la función interna $g(x)$.',
              resolucion: `$g(${xVal}) = ${m}(${xVal}) - 1 = ${m * xVal - 1}$; luego $f(${m * xVal - 1}) = (${m * xVal - 1})^2 + 3 = ${res}$.`,
              seedKey: `mat-op-comp-${i}`,
            })
          );
        } else if (mode === 1) {
          const k = (i % 10) + 1;
          const p = (Math.floor(i / 10) % 7) + 2;
          const val = (k + p) * 2 - k;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `Dadas $f(x) = ${p}x + ${k}$ y $g(x) = x - ${k}$, calcula el valor de $(f + g)(2)$ simplificado:`,
              correcta: `$${val}$`,
              distractors: [`$${val + p}$`, `$${val - 3}$`, `$${p * 2}$`],
              concepto: 'La suma puntual de funciones cumple $(f + g)(x) = f(x) + g(x)$.',
              resolucion: `$f(2) = ${2 * p + k}$ y $g(2) = ${2 - k}$, luego $(f + g)(2) = ${val}$.`,
              seedKey: `mat-op-sum-${i}`,
            })
          );
        } else {
          const dRoot = (i % 12) + 2;
          const bRoot = -((Math.floor(i / 12) % 6) + 1);
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `Determina el dominio del cociente $(f/g)(x)$ si $f(x) = \\sqrt{x - (${bRoot})}$ y $g(x) = x - ${dRoot}$:`,
              correcta: `$[${bRoot}, ${dRoot}) \\cup (${dRoot}, +\\infty)$`,
              distractors: [
                `$[${bRoot}, +\\infty)$`,
                `$(${bRoot}, ${dRoot})$`,
                `$\\mathbb{R} \\setminus \\{${dRoot}\\}$`,
              ],
              concepto: '$\\mathrm{Dom}(f/g) = \\mathrm{Dom}(f) \\cap \\mathrm{Dom}(g) \\setminus \\{x : g(x) = 0\\}$.',
              resolucion: `Exigimos $x \\ge ${bRoot}$ para $f$ y excluimos la raíz del denominador $x = ${dRoot}$.`,
              seedKey: `mat-op-quot-${i}`,
            })
          );
        }
      } else if (id.includes('curva')) {
        if (mode === 0) {
          const bound = (i % 11) + 2;
          const excl = bound + (Math.floor(i / 11) % 6) + 1;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `Halla el dominio maximal de la curva $C(x) = \\frac{\\sqrt{x + ${bound}}}{x - ${excl}}$:`,
              correcta: `$[-${bound}, ${excl}) \\cup (${excl}, +\\infty)$`,
              distractors: [
                `$(-${bound}, +\\infty)$`,
                `$[-${bound}, +\\infty)$`,
                `$\\mathbb{R} \\setminus \\{${excl}\\}$`,
              ],
              concepto: 'Las curvas con radicales pares y denominadores combinan $u \\ge 0$ con $v \\neq 0$.',
              resolucion: `$x \\ge -${bound}$ y $x \\neq ${excl}$, excluyendo el polo de la curva.`,
              seedKey: `mat-curv-dom-${i}`,
            })
          );
        } else if (mode === 1) {
          const amp = (i % 9) + 2;
          const vShift = (Math.floor(i / 9) % 8) + 1;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `Para la función par $p(x) = ${amp}x^2 - ${vShift}$, indica su corte con el eje $Y$ y simetría:`,
              correcta: `Corte $(0, -${vShift})$, simétrica respecto al eje $Y$`,
              distractors: [
                `Corte $(0, ${vShift})$, simétrica respecto al origen`,
                `Corte $(-${vShift}, 0)$, simétrica respecto al eje $X$`,
                `Corte $(0, -${vShift})$, función impar`,
              ],
              concepto: 'Toda función con solo potencias pares de $x$ cumple $p(-x) = p(x)$ (simetría axial en $Y$).',
              resolucion: `Evaluando $x = 0$ da $y = -${vShift}$; además $p(-x) = ${amp}(-x)^2 - ${vShift} = p(x)$.`,
              seedKey: `mat-curv-par-${i}`,
            })
          );
        } else {
          const x0 = (i % 10) + 1;
          const y0 = Math.pow(x0, 3) - x0;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `Si la curva impar $g(x) = x^3 - x$ pasa por $(${x0}, ${y0})$, ¿qué punto pertenece también a su gráfica?`,
              correcta: `$(-${x0}, -${y0})$`,
              distractors: [`$(-${x0}, ${y0})$`, `$(${x0}, -${y0})$`, `$(${y0}, ${x0})$`],
              concepto: 'Las funciones impares cumplen $g(-x) = -g(x)$ (simetría central respecto al origen).',
              resolucion: `Al cambiar el signo de $x = ${x0}$ se invierte también $y = ${y0}$: punto $(-${x0}, -${y0})$.`,
              seedKey: `mat-curv-imp-${i}`,
            })
          );
        }
      } else {
        if (mode === 0) {
          const shiftX = ((i + salt) % 10) + 1;
          const shiftY = ((Math.floor((i + salt) / 10) % 9) - 4) || 2;
          const amp = ((Math.floor(i / 5) % 4) + 1) * (i % 2 === 0 ? 1 : -1);
          const ySign = shiftY >= 0 ? `+ ${shiftY}` : `- ${Math.abs(shiftY)}`;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `[${tema.split(':')[0]}] Para $f(x) = ${amp === 1 ? '' : amp === -1 ? '-' : amp}(x - ${shiftX})^2 ${ySign}$, halla vértice y rango:`,
              correcta: `Vértice $(${shiftX}, ${shiftY})$, Rango $${amp > 0 ? `[${shiftY}, +\\infty)` : `(-\\infty, ${shiftY}]`}$`,
              distractors: [
                `Vértice $(-${shiftX}, ${shiftY})$, Rango $${amp > 0 ? `[${shiftY}, +\\infty)` : `(-\\infty, ${shiftY}]`}$`,
                `Vértice $(${shiftX}, ${shiftY})$, Rango $${amp < 0 ? `[${shiftY}, +\\infty)` : `(-\\infty, ${shiftY}]`}$`,
                `Vértice $(${shiftY}, ${shiftX})$, Rango $\\mathbb{R}$`,
              ],
              concepto: 'En $a(x - h)^2 + k$, el vértice está en $(h, k)$ y el signo de $a$ determina la concavidad.',
              resolucion: `$h = ${shiftX}$ y $k = ${shiftY}$; como $a = ${amp}$ ${amp > 0 ? 'abre hacia arriba' : 'abre hacia abajo'}, su rango parte/termina en $k = ${shiftY}$.`,
              seedKey: `mat-trans-${salt}-${i}`,
            })
          );
        } else if (mode === 1) {
          const hVal = ((i + salt) % 9) + 1;
          const kVal = ((Math.floor(i / 9) % 7) - 3) || 2;
          const aVal = (Math.floor(i / 3) % 4) + 1;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `[${tema.split(':')[0]}] Determina el vértice y rango de la función tecla valor absoluto $f(x) = ${aVal}|x - ${hVal}| ${kVal >= 0 ? `+ ${kVal}` : `- ${Math.abs(kVal)}`}$:`,
              correcta: `Vértice $(${hVal}, ${kVal})$, Rango $[${kVal}, +\\infty)$`,
              distractors: [
                `Vértice $(-${hVal}, ${kVal})$, Rango $[${kVal}, +\\infty)$`,
                `Vértice $(${hVal}, ${kVal})$, Rango $(-\\infty, ${kVal}]$`,
                `Vértice $(${kVal}, ${hVal})$, Rango $[0, +\\infty)$`,
              ],
              concepto: 'La tecla $|x|$ trasladada a $(h, k)$ con $a > 0$ tiene su mínimo en $y = k$.',
              resolucion: `El interior $|x - ${hVal}|$ se anula en $x = ${hVal}$, dando $f(${hVal}) = ${kVal}$ como mínimo global.`,
              seedKey: `mat-vabs-${salt}-${i}`,
            })
          );
        } else {
          const xVal = ((i + salt) % 9) + 1;
          const m = (Math.floor(i / 9) % 5) + 2;
          const inv = (xVal + m) / 2;
          pushUnique(
            makeMCQ({
              area,
              tema,
              pregunta: `[${tema.split(':')[0]}] Dada la biyección lineal $f(x) = 2x - ${m}$, evalúa su inversa $f^{-1}(${xVal})$:`,
              correcta: `$${r2(inv)}$`,
              distractors: [`$${2 * xVal - m}$`, `$${r2((xVal - m) / 2)}$`, `$${xVal + m}$`],
              concepto: 'Evaluar $f^{-1}(y_0)$ equivale a despejar $x$ de $f(x) = y_0$.',
              resolucion: `$2x - ${m} = ${xVal} \\implies 2x = ${xVal + m} \\implies x = ${r2(inv)}$.`,
              seedKey: `mat-inv-${salt}-${i}`,
            })
          );
        }
      }
    }
  }

  return results;
}

/**
 * Genera 60+ ejercicios únicos para cualquier tema de Principios de Química I.
 */
function generateChemExercises60(guide: DeconstructedAcademicGuide, seedBase: number): DeconstructedQuestion[] {
  const id = (guide.id || '').toLowerCase();
  const area = guide.guideMetadata.area || 'Principios de Química I';
  const tema = guide.guideMetadata.title;
  const results: DeconstructedQuestion[] = [];
  const seenPrompts = new Set<string>();

  const pushUnique = (q: DeconstructedQuestion | null) => {
    if (!q || seenPrompts.has(q.pregunta)) return;
    seenPrompts.add(q.pregunta);
    results.push(q);
  };

  // Integrar variantes verificadas del motor cuando corresponden directamente al tópico
  const engineDomains: MasteryDomain[] = id.includes('nomenclatura')
    ? ['NOMENCLATURE']
    : id.includes('tabla') || id.includes('atomo') || id.includes('propiedad')
    ? ['ELEMENTS_SOLO']
    : id.includes('estequiometr') || id.includes('conversion') || id.includes('disoluciones')
    ? ['CONVERSIONS_AND_PONDERAL']
    : [];

  for (const dom of engineDomains) {
    const batch = takeDisjointEngineQuestions(
      dom,
      seedBase + dom.length,
      id.includes('nomenclatura') ? 40 : 24,
      area,
      tema
    );
    for (const q of batch) {
      pushUnique(q);
    }
  }

  // Elementos reales para variabilidad química auténtica
  const elementsPool = [
    { sym: 'Na', name: 'sodio', Z: 11, A: 23, group: 'IA (1)', conf: '$[\\mathrm{Ne}]\\,3s^1$', val: '+1' },
    { sym: 'Mg', name: 'magnesio', Z: 12, A: 24, group: 'IIA (2)', conf: '$[\\mathrm{Ne}]\\,3s^2$', val: '+2' },
    { sym: 'Al', name: 'aluminio', Z: 13, A: 27, group: 'IIIA (13)', conf: '$[\\mathrm{Ne}]\\,3s^2\\,3p^1$', val: '+3' },
    { sym: 'C', name: 'carbono', Z: 6, A: 12, group: 'IVA (14)', conf: '$1s^2\\,2s^2\\,2p^2$', val: '+4/-4' },
    { sym: 'N', name: 'nitrógeno', Z: 7, A: 14, group: 'VA (15)', conf: '$1s^2\\,2s^2\\,2p^3$', val: '-3/+3/+5' },
    { sym: 'O', name: 'oxígeno', Z: 8, A: 16, group: 'VIA (16)', conf: '$1s^2\\,2s^2\\,2p^4$', val: '-2' },
    { sym: 'Cl', name: 'cloro', Z: 17, A: 35, group: 'VIIA (17)', conf: '$[\\mathrm{Ne}]\\,3s^2\\,3p^5$', val: '-1/+1/+3/+5/+7' },
    { sym: 'Ca', name: 'calcio', Z: 20, A: 40, group: 'IIA (2)', conf: '$[\\mathrm{Ar}]\\,4s^2$', val: '+2' },
    { sym: 'Fe', name: 'hierro', Z: 26, A: 56, group: 'VIIIB (8)', conf: '$[\\mathrm{Ar}]\\,3d^6\\,4s^2$', val: '+2/+3' },
    { sym: 'Cu', name: 'cobre', Z: 29, A: 64, group: 'IB (11)', conf: '$[\\mathrm{Ar}]\\,3d^{10}\\,4s^1$', val: '+1/+2' },
    { sym: 'K', name: 'potasio', Z: 19, A: 39, group: 'IA (1)', conf: '$[\\mathrm{Ar}]\\,4s^1$', val: '+1' },
    { sym: 'S', name: 'azufre', Z: 16, A: 32, group: 'VIA (16)', conf: '$[\\mathrm{Ne}]\\,3s^2\\,3p^4$', val: '-2/+4/+6' },
  ];

  const moleculesVSEPR = [
    { f: '$\\mathrm{CH_4}$', geom: 'Tetraédrica', ang: '$109.5^{\\circ}$', hib: '$sp^3$', pol: 'Apolar' },
    { f: '$\\mathrm{NH_3}$', geom: 'Piramidal trigonal', ang: '$107^{\\circ}$', hib: '$sp^3$', pol: 'Polar' },
    { f: '$\\mathrm{H_2O}$', geom: 'Angular', ang: '$104.5^{\\circ}$', hib: '$sp^3$', pol: 'Polar' },
    { f: '$\\mathrm{CO_2}$', geom: 'Lineal', ang: '$180^{\\circ}$', hib: '$sp$', pol: 'Apolar' },
    { f: '$\\mathrm{BF_3}$', geom: 'Trigonal plana', ang: '$120^{\\circ}$', hib: '$sp^2$', pol: 'Apolar' },
    { f: '$\\mathrm{SO_2}$', geom: 'Angular', ang: '$119^{\\circ}$', hib: '$sp^2$', pol: 'Polar' },
    { f: '$\\mathrm{BeCl_2}$', geom: 'Lineal', ang: '$180^{\\circ}$', hib: '$sp$', pol: 'Apolar' },
    { f: '$\\mathrm{PCl_5}$', geom: 'Bipiramidal trigonal', ang: '$90^{\\circ}/120^{\\circ}$', hib: '$sp^3d$', pol: 'Apolar' },
    { f: '$\\mathrm{SF_6}$', geom: 'Octaédrica', ang: '$90^{\\circ}$', hib: '$sp^3d^2$', pol: 'Apolar' },
  ];

  let i = 0;
  while (results.length < TARGET_EXERCISES_PER_TOPIC && i < 600) {
    i += 1;
    const el = elementsPool[i % elementsPool.length];
    const nextEl = elementsPool[(i + 3) % elementsPool.length];

    if (id.includes('gases')) {
      const mode = i % 3;
      if (mode === 0) {
        const p1 = ((i % 7) + 1) * 0.5;
        const v1 = ((Math.floor(i / 7) % 8) + 2) * 1.5;
        const factor = (Math.floor(i / 3) % 4) + 2;
        const p2 = p1 * factor;
        const v2 = (p1 * v1) / p2;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `A temperatura constante, una muestra de gas ocupa $V_1 = ${r2(v1)}\\text{ L}$ a $P_1 = ${r2(p1)}\\text{ atm}$. Si la presión aumenta a $P_2 = ${r2(p2)}\\text{ atm}$, ¿cuál será $V_2$?`,
            correcta: `$${r2(v2)}\\text{ L}$`,
            distractors: [
              `$${r2(v1 * factor)}\\text{ L}$`,
              `$${r2(v2 + 2)}\\text{ L}$`,
              `$${r2(p2 / v1)}\\text{ L}$`,
            ],
            concepto: 'Ley de Boyle-Mariotte ($P_1 V_1 = P_2 V_2$): a $T$ y $n$ constantes, presión y volumen son inversamente proporcionales.',
            resolucion: `$V_2 = \\frac{${r2(p1)} \\cdot ${r2(v1)}}{${r2(p2)}} = ${r2(v2)}\\text{ L}$.`,
            seedKey: `chem-boyle-${i}`,
          })
        );
      } else if (mode === 1) {
        const t1C = (i % 7) * 20;
        const t1K = t1C + 273;
        const mult = (Math.floor(i / 7) % 3) + 1.5;
        const t2K = Math.round(t1K * mult);
        const v1 = ((Math.floor(i / 3) % 6) + 2) * 1.5;
        const v2 = (v1 * t2K) / t1K;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Un gas ocupa $${r2(v1)}\\text{ L}$ a $${t1C}\\,^{\\circ}\\text{C}$ y $1\\text{ atm}$. Si se calienta isobáricamente hasta $${t2K}\\text{ K}$, su nuevo volumen es:`,
            correcta: `$${r2(v2)}\\text{ L}$`,
            distractors: [
              `$${r2((v1 * t1K) / t2K)}\\text{ L}$`,
              `$${r2(v1 + (t2K - t1K) * 0.05)}\\text{ L}$`,
              `$${r2(v2 * 2)}\\text{ L}$`,
            ],
            concepto: 'Ley de Charles ($V_1/T_1 = V_2/T_2$): las temperaturas deben expresarse siempre en Kelvin ($T(\\text{K}) = T(^{\\circ}\\text{C}) + 273$).',
            resolucion: `$T_1 = ${t1C} + 273 = ${t1K}\\text{ K}$. Entonces $V_2 = ${r2(v1)} \\cdot \\frac{${t2K}}{${t1K}} = ${r2(v2)}\\text{ L}$.`,
            seedKey: `chem-charles-${i}`,
          })
        );
      } else {
        const nTotal = ((i % 7) + 3) * 2;
        const nA = (Math.floor(i / 7) % 4) + 1;
        const pTot = ((Math.floor(i / 3) % 6) + 2) * 2;
        const pA = (nA / nTotal) * pTot;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `En un recipiente de $${nTotal}\\text{ mol}$ totales de gases a $P_{\\text{tot}} = ${pTot}\\text{ atm}$, hay $${nA}\\text{ mol}$ de $\\mathrm{N_2}$. Calcula $P_{\\mathrm{N_2}}$:`,
            correcta: `$${r2(pA)}\\text{ atm}$`,
            distractors: [
              `$${r2(pTot - pA + 1.5)}\\text{ atm}$`,
              `$${r2(pTot / nA)}\\text{ atm}$`,
              `$${r2(nA * pTot)}\\text{ atm}$`,
            ],
            concepto: 'Ley de Dalton: la presión parcial equivale a la fracción molar por la presión total ($P_i = X_i P_{\\text{tot}}$).',
            resolucion: `$X_{\\mathrm{N_2}} = \\frac{${nA}}{${nTotal}}$; luego $P_{\\mathrm{N_2}} = \\frac{${nA}}{${nTotal}} \\cdot ${pTot} = ${r2(pA)}\\text{ atm}$.`,
            seedKey: `chem-dalton-${i}`,
          })
        );
      }
    } else if (id.includes('termoquim')) {
      const m = ((i % 9) + 1) * 25; // gramos agua
      const dt = (Math.floor(i / 9) % 10) * 5 + 5;
      const qJ = m * 4.18 * dt;
      const qKJ = qJ / 1000;
      if (i % 2 === 0) {
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Calcula el calor absorbido por $${m}\\text{ g}$ de agua ($c_e = 4.18\\text{ J/(g}\\cdot^{\\circ}\\text{C)}$) al aumentar su temperatura en $\\Delta T = ${dt}\\,^{\\circ}\\text{C}$:`,
            correcta: `$${r2(qKJ)}\\text{ kJ}$`,
            distractors: [
              `$${r2(qKJ * 2)}\\text{ kJ}$`,
              `$${r2(qKJ / 4.18)}\\text{ kJ}$`,
              `$${r2(m * dt)}\\text{ kJ}$`,
            ],
            concepto: 'El calor sensible se calcula mediante $q = m\\,c_e\\,\\Delta T$.',
            resolucion: `$q = (${m}\\text{ g})(4.18\\text{ J/g}\\cdot^{\\circ}\\text{C})(${dt}\\,^{\\circ}\\text{C}) = ${r2(qJ)}\\text{ J} = ${r2(qKJ)}\\text{ kJ}$.`,
            seedKey: `chem-cal-${i}`,
          })
        );
      } else {
        const hProd = -((i % 9) + 2) * 120;
        const hReact = -((Math.floor(i / 9) % 7) + 1) * 60;
        const deltaH = hProd - hReact;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Si la suma de entalpías de formación de productos es $${hProd}\\text{ kJ}$ y la de reactivos es $${hReact}\\text{ kJ}$, determina $\\Delta H^{\\circ}_{\\text{rxn}}$ y su carácter:`,
            correcta: `$${deltaH}\\text{ kJ}$ (${deltaH < 0 ? 'Exotérmica' : 'Endotérmica'})`,
            distractors: [
              `$${hReact - hProd}\\text{ kJ}$ (${hReact - hProd < 0 ? 'Exotérmica' : 'Endotérmica'})`,
              `$${hProd + hReact}\\text{ kJ}$ (Exotérmica)`,
              `$${deltaH}\\text{ kJ}$ (${deltaH < 0 ? 'Endotérmica' : 'Exotérmica'})`,
            ],
            concepto: '$\\Delta H^{\\circ}_{\\text{rxn}} = \\sum \\Delta H_f^{\\circ}(\\text{productos}) - \\sum \\Delta H_f^{\\circ}(\\text{reactivos})$.',
            resolucion: `$\\Delta H^{\\circ} = (${hProd}) - (${hReact}) = ${deltaH}\\text{ kJ}$. Como es negativo, libera calor (exotérmica).`,
            seedKey: `chem-hess-${i}`,
          })
        );
      }
    } else if (id.includes('geometria') || id.includes('enlace') || id.includes('intermolecular')) {
      const mol = moleculesVSEPR[i % moleculesVSEPR.length];
      const allGeoms = ['Lineal', 'Angular', 'Trigonal plana', 'Piramidal trigonal', 'Tetraédrica', 'Octaédrica', 'Bipiramidal trigonal'];
      const wrongGeoms = allGeoms.filter((g) => g !== mol.geom).slice(0, 3);
      if (i % 3 === 0) {
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Según la teoría VSEPR, ¿qué geometría molecular y ángulo de enlace presenta la especie ${mol.f}? (Evaluación #${Math.floor(i / 3) + 1})`,
            correcta: `${mol.geom} (${mol.ang})`,
            distractors: wrongGeoms.map((g, idx) => `${g} (${idx === 0 ? '$180^{\\circ}$' : idx === 1 ? '$120^{\\circ}$' : '$90^{\\circ}$'})`),
            concepto: 'La geometría molecular depende tanto de los pares enlazantes como de la repulsión mayor de los pares solitarios en el átomo central.',
            resolucion: `Para ${mol.f} la hibridación del átomo central es ${mol.hib}, produciendo geometría ${mol.geom.toLowerCase()} con ángulo ${mol.ang} y momento dipolar neto ${mol.pol.toLowerCase()}.`,
            seedKey: `chem-vsepr-${i}`,
          })
        );
      } else if (i % 3 === 1) {
        const bp = mol.f === '$\\mathrm{H_2O}$' ? '$100\\,^{\\circ}\\text{C}$' : mol.f === '$\\mathrm{NH_3}$' ? '$-33\\,^{\\circ}\\text{C}$' : 'menor punto de ebullición';
        const kbMolal = (i % 11) + 1;
        const iVan = (Math.floor(i / 11) % 3) + 1;
        const dtb = iVan * 0.512 * kbMolal;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Para una disolución acuosa $${kbMolal}\\text{ m}$ de un soluto con factor de van 't Hoff $i = ${iVan}$ ($K_b = 0.512\\,^{\\circ}\\text{C/m}$, ref. ${mol.f} $\\to$ ${bp}), calcula $\\Delta T_b$:`,
            correcta: `$${r2(dtb)}\\,^{\\circ}\\text{C}$`,
            distractors: [
              `$${r2(0.512 * kbMolal)}\\,^{\\circ}\\text{C}$`,
              `$${r2(dtb * 2)}\\,^{\\circ}\\text{C}$`,
              `$${r2(1.86 * kbMolal * iVan)}\\,^{\\circ}\\text{C}$`,
            ],
            concepto: 'El ascenso ebulloscópico es una propiedad coligativa proporcional al número total de partículas disueltas: $\\Delta T_b = i\\,K_b\\,m$.',
            resolucion: `$\\Delta T_b = (${iVan})(0.512)(${kbMolal}) = ${r2(dtb)}\\,^{\\circ}\\text{C}$.`,
            seedKey: `chem-col-${i}`,
          })
        );
      } else {
        const kfMolal = (i % 9) + 1;
        const iVan = (Math.floor(i / 9) % 3) + 1;
        const dtf = iVan * 1.86 * kfMolal;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Determina el descenso crioscópico $\\Delta T_f$ para una solución acuosa $${kfMolal}.0\\text{ m}$ con factor $i = ${iVan}$ ($K_f = 1.86\\,^{\\circ}\\text{C/m}$, solvente ${mol.f}):`,
            correcta: `$${r2(dtf)}\\,^{\\circ}\\text{C}$`,
            distractors: [
              `$${r2(0.512 * kfMolal * iVan)}\\,^{\\circ}\\text{C}$`,
              `$${r2(1.86 * kfMolal)}\\,^{\\circ}\\text{C}$`,
              `$${r2(dtf / 2)}\\,^{\\circ}\\text{C}$`,
            ],
            concepto: 'El punto de congelación desciende proporcionalmente a la molalidad efectiva: $\\Delta T_f = i\\,K_f\\,m$.',
            resolucion: `$\\Delta T_f = (${iVan})(1.86)(${kfMolal}) = ${r2(dtf)}\\,^{\\circ}\\text{C}$.`,
            seedKey: `chem-crio-${i}`,
          })
        );
      }
    } else if (id.includes('propiedad')) {
      const mode = i % 3;
      if (mode === 0) {
        const massG = ((i % 9) + 2) * 15;
        const volMl = (Math.floor(i / 9) % 7) + 3;
        const dens = massG / volMl;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Una muestra sólida pura de $${massG}\\text{ g}$ desplaza exactamente $${volMl}\\text{ mL}$ de agua en una probeta. Calcula su densidad en $\\text{g/cm}^3$:`,
            correcta: `$${r2(dens)}\\text{ g/cm}^3$`,
            distractors: [
              `$${r2(volMl / massG)}\\text{ g/cm}^3$`,
              `$${r2(dens * 2)}\\text{ g/cm}^3$`,
              `$${r2(massG - volMl)}\\text{ g/cm}^3$`,
            ],
            concepto: 'La densidad es una propiedad intensiva dada por $\\rho = \\frac{m}{V}$, y $1\\text{ mL} = 1\\text{ cm}^3$.',
            resolucion: `$\\rho = \\frac{${massG}\\text{ g}}{${volMl}\\text{ cm}^3} = ${r2(dens)}\\text{ g/cm}^3$.`,
            seedKey: `chem-prop-dens-${i}`,
          })
        );
      } else if (mode === 1) {
        const tempC = ((i % 25) - 5) * 10;
        const tempK = tempC + 273.15;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Convierte la temperatura de $${tempC}\\,^{\\circ}\\text{C}$ a la escala absoluta del Sistema Internacional (Kelvin):`,
            correcta: `$${r2(tempK)}\\text{ K}$`,
            distractors: [
              `$${r2(tempC + 273.15 - 100)}\\text{ K}$`,
              `$${r2(273.15 - tempC)}\\text{ K}$`,
              `$${r2(tempC * 1.8 + 32)}\\text{ K}$`,
            ],
            concepto: 'La escala Kelvin relaciona exactamente con Celsius mediante $T(\\text{K}) = t(^{\\circ}\\text{C}) + 273.15$.',
            resolucion: `$T = ${tempC} + 273.15 = ${r2(tempK)}\\text{ K}$.`,
            seedKey: `chem-prop-kelvin-${i}`,
          })
        );
      } else {
        const dens = ((i % 7) + 2) * 0.5 + 0.5;
        const vol = ((Math.floor(i / 7) % 8) + 2) * 10;
        const mass = dens * vol;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Un líquido de densidad $\\rho = ${r2(dens)}\\text{ g/mL}$ ocupa un volumen de $${vol}\\text{ mL}$. ¿Cuál es su masa total en gramos?`,
            correcta: `$${r2(mass)}\\text{ g}$`,
            distractors: [
              `$${r2(vol / dens)}\\text{ g}$`,
              `$${r2(dens / vol)}\\text{ g}$`,
              `$${r2(mass + 15)}\\text{ g}$`,
            ],
            concepto: 'Despejando masa de la densidad: $m = \\rho \\cdot V$.',
            resolucion: `$m = (${r2(dens)}\\text{ g/mL})(${vol}\\text{ mL}) = ${r2(mass)}\\text{ g}$.`,
            seedKey: `chem-prop-mass-${i}`,
          })
        );
      }
    } else if (id.includes('cuantica')) {
      const mode = i % 3;
      if (mode === 0) {
        const nLevel = (i % 6) + 2;
        const lMax = nLevel - 1;
        const maxE = 2 * nLevel * nLevel;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `En el nivel cuántico principal $n = ${nLevel}$ (serie de transición electrónica #${Math.floor(i / 6) + 1}), determina la capacidad máxima de electrones y valores permitidos de $l$:`,
            correcta: `Hasta $${maxE}\\,e^-$, con $l \\in \\{0, \\dots, ${lMax}\\}$`,
            distractors: [
              `Hasta $${nLevel * nLevel}\\,e^-$, con $l \\in \\{1, \\dots, ${nLevel}\\}$`,
              `Hasta $${2 * nLevel}\\,e^-$, con $l = ${nLevel}$`,
              `Hasta $${maxE + 2}\\,e^-$, con $l \\in \\{0, \\dots, ${nLevel}\\}$`,
            ],
            concepto: 'En cada capa principal $n$, el número máximo de orbitales es $n^2$ y de electrones es $2n^2$.',
            resolucion: `Para $n = ${nLevel}$, $l = 0, \\dots, ${lMax}$ y la capacidad máxima es $2(${nLevel})^2 = ${maxE}$ electrones.`,
            seedKey: `chem-q-cap-${i}`,
          })
        );
      } else if (mode === 1) {
        const subshells = [
          { l: 0, letter: 's', orbs: 1, maxE: 2 },
          { l: 1, letter: 'p', orbs: 3, maxE: 6 },
          { l: 2, letter: 'd', orbs: 5, maxE: 10 },
          { l: 3, letter: 'f', orbs: 7, maxE: 14 },
        ];
        const sub = subshells[i % subshells.length];
        const nBase = sub.l + 1 + (Math.floor(i / 4) % 5);
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Para el subnivel cuántico $${nBase}${sub.letter}$, indica su número cuántico azimutal $l$, número de orbitales degenerados y electrones máximos:`,
            correcta: `$l = ${sub.l}$, $${sub.orbs}$ orbitales, máx. $${sub.maxE}\\,e^-$`,
            distractors: [
              `$l = ${sub.l + 1}$, $${sub.orbs}$ orbitales, máx. $${sub.maxE}\\,e^-$`,
              `$l = ${sub.l}$, $${sub.maxE}$ orbitales, máx. $${sub.orbs}\\,e^-$`,
              `$l = ${sub.l}$, $${sub.orbs + 2}$ orbitales, máx. $${sub.maxE + 2}\\,e^-$`,
            ],
            concepto: 'El número de orbitales por subnivel es $2l + 1$ y cada orbital aloja hasta $2$ electrones con espines opuestos.',
            resolucion: `Al subnivel $${sub.letter}$ le corresponde $l = ${sub.l}$, generando $2(${sub.l}) + 1 = ${sub.orbs}$ orbitales y hasta $${sub.maxE}$ electrones.`,
            seedKey: `chem-q-sub-${i}`,
          })
        );
      } else {
        const nVal = (i % 5) + 2;
        const lVal = (Math.floor(i / 5) % Math.min(nVal, 4));
        const energySum = nVal + lVal;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Según la regla de Madelung ($n + l$), ¿qué índice energético tiene el orbital con $n = ${nVal}$ y $l = ${lVal}$?`,
            correcta: `$n + l = ${energySum}$ (máx. $${2 * (2 * lVal + 1)}\\,e^-$ en este subnivel)`,
            distractors: [
              `$n + l = ${energySum + 1}$ (máx. $${2 * lVal + 1}\\,e^-$)`,
              `$n + l = ${Math.abs(nVal - lVal)}$ (máx. $${2 * (2 * lVal + 1)}\\,e^-$)`,
              `$n + l = ${energySum}$ (máx. $${nVal * nVal}\\,e^-$)`,
            ],
            concepto: 'La energía relativa en átomos polielectrónicos crece con la suma $(n + l)$; a igualdad de suma llena antes el de menor $n$.',
            resolucion: `Sumando $n + l = ${nVal} + ${lVal} = ${energySum}$, y el subnivel alberga $2(2l+1) = ${2 * (2 * lVal + 1)}$ electrones.`,
            seedKey: `chem-q-mad-${i}`,
          })
        );
      }
    } else if (id.includes('atomo') || id.includes('tabla')) {
      const mode = i % 3;
      if (mode === 0) {
        const charge = (Math.floor(i / 12) % 3) + 1;
        const massShift = (Math.floor(i / 36) % 3);
        const massNum = el.A + massShift;
        const protons = el.Z;
        const neutrons = massNum - el.Z;
        const isCation = Math.floor(i / 6) % 2 === 0;
        const electrons = protons - (isCation ? charge : -Math.min(charge, 2));
        const chargeStr = isCation ? `${charge}+` : `${Math.min(charge, 2)}-`;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Para el ion $^{${massNum}}_{${el.Z}}\\mathrm{${el.sym}}^{${chargeStr}}$ del ${el.name}, indica su número de protones, neutrones y electrones:`,
            correcta: `$${protons}\\,p^+,\\; ${neutrons}\\,n^0,\\; ${electrons}\\,e^-$`,
            distractors: [
              `$${protons}\\,p^+,\\; ${neutrons}\\,n^0,\\; ${protons}\\,e^-$`,
              `$${protons}\\,p^+,\\; ${massNum}\\,n^0,\\; ${electrons}\\,e^-$`,
              `$${electrons}\\,p^+,\\; ${neutrons}\\,n^0,\\; ${protons}\\,e^-$`,
            ],
            concepto: '$Z$ define protones; $A - Z$ los neutrones; la carga neta $q = p^+ - e^-$ fija los electrones.',
            resolucion: `$p^+ = Z = ${protons}$, $n^0 = ${massNum} - ${el.Z} = ${neutrons}$ y $e^- = ${protons} - (${isCation ? `+${charge}` : `-${Math.min(charge, 2)}`}) = ${electrons}$.`,
            seedKey: `chem-atom-${i}`,
          })
        );
      } else if (mode === 1) {
        const nLevel = (Math.floor(i / 12) % 5) + 2;
        const lMax = nLevel - 1;
        const maxE = 2 * nLevel * nLevel;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `En la capa cuántica principal $n = ${nLevel}$ (referencia periódica: ${el.name}, grupo ${el.group}), ¿cuál es el número máximo de electrones y valores posibles de $l$?`,
            correcta: `Hasta $${maxE}\\,e^-$, con $l \\in \\{0, \\dots, ${lMax}\\}$`,
            distractors: [
              `Hasta $${nLevel * nLevel}\\,e^-$, con $l \\in \\{1, \\dots, ${nLevel}\\}$`,
              `Hasta $${2 * nLevel}\\,e^-$, con $l = ${nLevel}$`,
              `Hasta $${maxE + 2}\\,e^-$, con $l \\in \\{0, \\dots, ${nLevel}\\}$`,
            ],
            concepto: 'Cada capa $n$ admite $n^2$ orbitales y $2n^2$ electrones, con subniveles $l = 0, 1, \\dots, n-1$.',
            resolucion: `Para $n = ${nLevel}$, $l$ varía desde $0$ hasta $n - 1 = ${lMax}$, y $2(${nLevel})^2 = ${maxE}$ electrones.`,
            seedKey: `chem-quant-${i}`,
          })
        );
      } else {
        const subN = (Math.floor(i / 12) % 4) + 2;
        const maxSubE = 2 * subN * subN;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Identifica la configuración electrónica basal de $\\mathrm{${el.sym}}$ ($Z = ${el.Z}$, ${el.name}) y capacidad máxima para $n=${subN}$:`,
            correcta: `${el.conf} (máx. $${maxSubE}\\,e^-$ en $n=${subN}$)`,
            distractors: [
              `${nextEl.conf} (máx. $${maxSubE}\\,e^-$ en $n=${subN}$)`,
              `$1s^2\\,2s^2\\,2p^6\\,3s^2$ (máx. $${subN * subN}\\,e^-$)`,
              `${el.conf} (máx. $${2 * subN}\\,e^-$ en $n=${subN}$)`,
            ],
            concepto: 'El diagrama de Moeller (Aufbau) llena subniveles en orden creciente de $(n + l)$ y cada capa admite $2n^2$ electrones.',
            resolucion: `Distribuyendo los $${el.Z}$ electrones de $\\mathrm{${el.sym}}$ resulta ${el.conf}; en $n=${subN}$ caben $2(${subN})^2 = ${maxSubE}\\,e^-$.`,
            seedKey: `chem-conf-${i}`,
          })
        );
      }
    } else {
      // Estequiometría, Disoluciones, Coligativas, Nomenclatura adicional
      const mode = i % 3;
      if (mode === 0) {
        const c1 = ((i % 7) + 2); // M
        const v2 = ((Math.floor(i / 7) % 6) + 2) * 100; // mL
        const c2 = 0.5 * ((Math.floor(i / 3) % 3) + 1);
        const v1 = (c2 * v2) / c1;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `¿Qué volumen de solución concentrada $${c1}.0\\text{ M}$ de $\\mathrm{H_2SO_4}$ se necesita para preparar $${v2}\\text{ mL}$ al $${r2(c2)}\\text{ M}$?`,
            correcta: `$${r2(v1)}\\text{ mL}$`,
            distractors: [
              `$${r2((c1 * v2) / c2)}\\text{ mL}$`,
              `$${r2(v1 * 2)}\\text{ mL}$`,
              `$${r2(v2 - v1)}\\text{ mL}$`,
            ],
            concepto: 'Al diluir se conservan los moles de soluto: $C_1 V_1 = C_2 V_2$.',
            resolucion: `$V_1 = \\frac{${r2(c2)} \\cdot ${v2}}{${c1}.0} = ${r2(v1)}\\text{ mL}$.`,
            seedKey: `chem-dil-${i}`,
          })
        );
      } else if (mode === 1) {
        const molarMass = 40; // NaOH
        const moles = ((i % 8) + 1) * 0.5;
        const grams = moles * molarMass;
        const volL = ((Math.floor(i / 8) % 5) + 1) * 0.5;
        const M = moles / volL;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Se disuelven $${r2(grams)}\\text{ g}$ de $\\mathrm{NaOH}$ ($M = 40\\text{ g/mol}$) hasta completar $${r2(volL)}\\text{ L}$ de solución. Halla la molaridad:`,
            correcta: `$${r2(M)}\\text{ M}$`,
            distractors: [
              `$${r2(M / 2)}\\text{ M}$`,
              `$${r2(grams / volL)}\\text{ M}$`,
              `$${r2(moles * volL)}\\text{ M}$`,
            ],
            concepto: 'La molaridad mide moles de soluto por litro de disolución: $M = \\frac{m}{P_M \\cdot V(\\text{L})}$.',
            resolucion: `$n = \\frac{${r2(grams)}}{40} = ${r2(moles)}\\text{ mol}$; luego $M = \\frac{${r2(moles)}}{${r2(volL)}} = ${r2(M)}\\text{ M}$.`,
            seedKey: `chem-mol-${i}`,
          })
        );
      } else {
        const theoretical = ((i % 6) + 2) * 20;
        const yieldPct = ((i % 4) + 6) * 10; // 60..90%
        const realMass = (theoretical * yieldPct) / 100;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `En una síntesis cuyo rendimiento teórico es $${theoretical}\\text{ g}$ de producto, se aíslan realmente $${r2(realMass)}\\text{ g}$. ¿Cuál es el rendimiento porcentual?`,
            correcta: `$${yieldPct}\\%$`,
            distractors: [
              `$${100 - yieldPct}\\%$`,
              `$${yieldPct - 15}\\%$`,
              `$${Math.min(99, yieldPct + 12)}\\%$`,
            ],
            concepto: 'El rendimiento porcentual relaciona el producto experimental con el teórico máximo: $\\%R = \\frac{m_{\\text{real}}}{m_{\\text{teórica}}} \\times 100$.',
            resolucion: `$\\%R = \\frac{${r2(realMass)}}{${theoretical}} \\times 100 = ${yieldPct}\\%$.`,
            seedKey: `chem-yield-${i}`,
          })
        );
      }
    }
  }

  return results;
}

/**
 * Genera 60+ ejercicios únicos para cualquier tema de Física General I & Lab I.
 */
function generatePhysicsExercises60(guide: DeconstructedAcademicGuide, seedBase: number): DeconstructedQuestion[] {
  const id = (guide.id || '').toLowerCase();
  const area = guide.guideMetadata.area || 'Física General I';
  const tema = guide.guideMetadata.title;
  const results: DeconstructedQuestion[] = [];
  const seenPrompts = new Set<string>();

  const pushUnique = (q: DeconstructedQuestion | null) => {
    if (!q || seenPrompts.has(q.pregunta)) return;
    seenPrompts.add(q.pregunta);
    results.push(q);
  };

  if (id.includes('vector') || id.includes('medida') || id.includes('rotacion')) {
    const batch = takeDisjointEngineQuestions('VECTORS_PHYSICS', seedBase, 25, area, tema);
    for (const q of batch) {
      pushUnique(q);
    }
  }

  let i = 0;
  while (results.length < TARGET_EXERCISES_PER_TOPIC && i < 600) {
    i += 1;

    if (id.includes('vector') || id.includes('medida')) {
      const pythTriples = [
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
        [9, 12, 15],
        [12, 16, 20],
      ];
      const [ax, ay, mag] = pythTriples[i % pythTriples.length];
      const scale = (Math.floor(i / 6) % 9) + 1;
      const vx = ax * scale * (Math.floor(i / 3) % 2 === 0 ? 1 : -1);
      const vy = ay * scale;
      const totalMag = mag * scale;
      if (i % 2 === 0) {
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Calcula la magnitud del vector $\\vec{A} = (${vx}\\hat{i} + ${vy}\\hat{j})\\text{ m}$:`,
            correcta: `$${totalMag}\\text{ m}$`,
            distractors: [
              `$${Math.abs(vx) + vy}\\text{ m}$`,
              `$${totalMag * totalMag}\\text{ m}$`,
              `$${Math.abs(vy - Math.abs(vx)) + 1}\\text{ m}$`,
            ],
            concepto: 'El módulo de un vector ortogonal en $\\mathbb{R}^2$ es $\\|\\vec{A}\\| = \\sqrt{A_x^2 + A_y^2}$.',
            resolucion: `$\\|\\vec{A}\\| = \\sqrt{(${vx})^2 + (${vy})^2} = \\sqrt{${vx * vx + vy * vy}} = ${totalMag}\\text{ m}$.`,
            seedKey: `fis-vec-${i}`,
          })
        );
      } else {
        const bx = (Math.floor(i / 6) % 7) + 2;
        const by = ((Math.floor(i / 12) * 2) % 5) - 2;
        const dot = vx * bx + vy * by;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Halla el producto escalar $\\vec{A} \\cdot \\vec{B}$ para $\\vec{A} = (${vx}, ${vy})$ y $\\vec{B} = (${bx}, ${by})$:`,
            correcta: `$${dot}$`,
            distractors: [
              `$${vx * by - vy * bx}$`,
              `$${dot + 6}$`,
              `$(${vx * bx}, ${vy * by})$`,
            ],
            concepto: 'El producto escalar devuelve un escalar sumando el producto de componentes homólogas: $A_x B_x + A_y B_y$.',
            resolucion: `$\\vec{A} \\cdot \\vec{B} = (${vx})(${bx}) + (${vy})(${by}) = ${dot}$.`,
            seedKey: `fis-dot-${i}`,
          })
        );
      }
    } else if (id.includes('kinematic')) {
      const mode = i % 3;
      if (mode === 0) {
        const v0 = ((i % 7) + 1) * 5;
        const a = (Math.floor(i / 7) % 5) + 2;
        const t = (Math.floor(i / 3) % 5) + 2;
        const dx = v0 * t + 0.5 * a * t * t;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Un móvil parte con $v_0 = ${v0}\\text{ m/s}$ y acelera uniformemente a $a = ${a}\\text{ m/s}^2$ durante $t = ${t}\\text{ s}$. ¿Qué desplazamiento recorre?`,
            correcta: `$${r2(dx)}\\text{ m}$`,
            distractors: [
              `$${r2(v0 * t + a * t * t)}\\text{ m}$`,
              `$${r2(v0 * t)}\\text{ m}$`,
              `$${r2(v0 + a * t)}\\text{ m}$`,
            ],
            concepto: 'En MRUV el desplazamiento sigue $\\Delta x = v_0 t + \\frac{1}{2}a t^2$.',
            resolucion: `$\\Delta x = (${v0})(${t}) + \\frac{1}{2}(${a})(${t})^2 = ${v0 * t} + ${r2(0.5 * a * t * t)} = ${r2(dx)}\\text{ m}$.`,
            seedKey: `fis-mruv-${i}`,
          })
        );
      } else if (mode === 1) {
        const v0y = ((i % 25) + 2) * 4;
        const hMax = (v0y * v0y) / 20;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Se lanza verticalmente hacia arriba un cuerpo con $v_0 = ${v0y}\\text{ m/s}$ ($g = 10\\text{ m/s}^2$). Calcula su altura máxima $H_{\\max}$:`,
            correcta: `$${r2(hMax)}\\text{ m}$`,
            distractors: [
              `$${r2(hMax * 2)}\\text{ m}$`,
              `$${r2(v0y / 10)}\\text{ m}$`,
              `$${r2(hMax / 2)}\\text{ m}$`,
            ],
            concepto: 'En el punto más alto $v_y = 0$, luego $H_{\\max} = \\frac{v_0^2}{2g}$.',
            resolucion: `$H_{\\max} = \\frac{${v0y}^2}{2(10)} = \\frac{${v0y * v0y}}{20} = ${r2(hMax)}\\text{ m}$.`,
            seedKey: `fis-caida-${i}`,
          })
        );
      } else {
        const v0x = ((i % 8) + 2) * 5;
        const v0y = ((Math.floor(i / 8) % 6) + 2) * 5;
        const tVuelo = (2 * v0y) / 10;
        const alcance = v0x * tVuelo;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Un proyectil parte desde el suelo con componentes $(v_{0x}, v_{0y}) = (${v0x}, ${v0y})\\text{ m/s}$ ($g = 10\\text{ m/s}^2$). Halla su alcance horizontal $R$:`,
            correcta: `$${alcance}\\text{ m}$`,
            distractors: [
              `$${alcance / 2}\\text{ m}$`,
              `$${v0x * v0y}\\text{ m}$`,
              `$${alcance + 40}\\text{ m}$`,
            ],
            concepto: 'El alcance horizontal combina el tiempo total en el aire ($t_v = 2v_{0y}/g$) con la velocidad horizontal constante ($R = v_{0x} t_v$).',
            resolucion: `$t_v = \\frac{2(${v0y})}{10} = ${tVuelo}\\text{ s}$, por tanto $R = ${v0x} \\cdot ${tVuelo} = ${alcance}\\text{ m}$.`,
            seedKey: `fis-parab-${i}`,
          })
        );
      }
    } else if (id.includes('dynamic')) {
      const m = (i % 9) + 2;
      if (i % 2 === 0) {
        const a = (Math.floor(i / 9) % 7) + 2;
        const mu = 0.2;
        const fric = mu * m * 10;
        const F = m * a + fric;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Un bloque de $${m}\\text{ kg}$ desliza horizontalmente con $\\mu_k = 0.2$ ($g = 10\\text{ m/s}^2$). ¿Qué fuerza horizontal $F$ produce $a = ${a}\\text{ m/s}^2$?`,
            correcta: `$${r2(F)}\\text{ N}$`,
            distractors: [
              `$${r2(m * a)}\\text{ N}$`,
              `$${r2(Math.abs(m * a - fric))}\\text{ N}$`,
              `$${r2(F + 10)}\\text{ N}$`,
            ],
            concepto: 'Por la 2da Ley de Newton: $F_{\\text{ap}} - f_k = m\\,a$, donde $f_k = \\mu_k m g$.',
            resolucion: `$f_k = 0.2(${m})(10) = ${r2(fric)}\\text{ N}$; luego $F = ${m}(${a}) + ${r2(fric)} = ${r2(F)}\\text{ N}$.`,
            seedKey: `fis-dyn-${i}`,
          })
        );
      } else {
        const m2 = m + ((Math.floor(i / 9) % 8) + 2);
        // Máquina de Atwood: a = g(m2 - m)/(m2 + m)
        const aAtwood = (10 * (m2 - m)) / (m2 + m);
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `En una máquina de Atwood ideal ($g = 10\\text{ m/s}^2$) cuelgan $m_1 = ${m}\\text{ kg}$ y $m_2 = ${m2}\\text{ kg}$. Calcula la magnitud de la aceleración del sistema:`,
            correcta: `$${r2(aAtwood)}\\text{ m/s}^2$`,
            distractors: [
              `$${r2((10 * (m2 + m)) / (m2 - m))}\\text{ m/s}^2$`,
              `$10\\text{ m/s}^2$`,
              `$${r2(aAtwood * 2)}\\text{ m/s}^2$`,
            ],
            concepto: 'En dos masas ligadas por una polea ideal, la fuerza motriz neta es $(m_2 - m_1)g$ sobre la masa total $(m_1 + m_2)$.',
            resolucion: `$a = \\frac{(${m2} - ${m})\\cdot 10}{${m2} + ${m}} = ${r2(aAtwood)}\\text{ m/s}^2$.`,
            seedKey: `fis-atw-${i}`,
          })
        );
      }
    } else if (id.includes('energy') || id.includes('momentum')) {
      if (i % 2 === 0) {
        const m = ((i % 9) + 1) * 2;
        const v = ((Math.floor(i / 9) % 7) + 2) * 3;
        const ec = 0.5 * m * v * v;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Calcula la energía cinética $E_c$ y el momento lineal $p$ de un cuerpo de $${m}\\text{ kg}$ que viaja a $${v}\\text{ m/s}$:`,
            correcta: `$E_c = ${r2(ec)}\\text{ J}$, $p = ${m * v}\\text{ kg}\\cdot\\text{m/s}$`,
            distractors: [
              `$E_c = ${m * v * v}\\text{ J}$, $p = ${m * v}\\text{ kg}\\cdot\\text{m/s}$`,
              `$E_c = ${r2(ec)}\\text{ J}$, $p = ${r2(0.5 * m * v)}\\text{ kg}\\cdot\\text{m/s}$`,
              `$E_c = ${r2(0.5 * m * v)}\\text{ J}$, $p = ${r2(ec)}\\text{ kg}\\cdot\\text{m/s}$`,
            ],
            concepto: 'Se definen $E_c = \\frac{1}{2}m v^2$ (escalar) y $p = m v$ (magnitud del vector momentum).',
            resolucion: `$E_c = \\frac{1}{2}(${m})(${v})^2 = ${r2(ec)}\\text{ J}$ y $p = (${m})(${v}) = ${m * v}\\text{ kg}\\cdot\\text{m/s}$.`,
            seedKey: `fis-en-${i}`,
          })
        );
      } else {
        const m1 = (i % 8) + 2;
        const v1 = ((Math.floor(i / 8) % 6) + 2) * 2;
        const m2 = (Math.floor(i / 3) % 6) + 2;
        const vf = (m1 * v1) / (m1 + m2);
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Un bloque $m_1 = ${m1}\\text{ kg}$ a $${v1}\\text{ m/s}$ choca de forma perfectamente inelástica contra $m_2 = ${m2}\\text{ kg}$ en reposo. Halla la rapidez conjunta $v_f$:`,
            correcta: `$${r2(vf)}\\text{ m/s}$`,
            distractors: [
              `$${r2(v1 / 2)}\\text{ m/s}$`,
              `$${r2((m1 * v1) / m2)}\\text{ m/s}$`,
              `$${r2(vf + 1.5)}\\text{ m/s}$`,
            ],
            concepto: 'En todo choque aislado se conserva el momento lineal total: $m_1 v_1 = (m_1 + m_2) v_f$.',
            resolucion: `$v_f = \\frac{(${m1})(${v1})}{${m1} + ${m2}} = ${r2(vf)}\\text{ m/s}$.`,
            seedKey: `fis-col-${i}`,
          })
        );
      }
    } else {
      // Rotación, Torque, Gravedad, Estática, Fluidos
      const mode = i % 3;
      if (mode === 0) {
        const r = ((i % 9) + 1) * 0.5;
        const F = ((Math.floor(i / 9) % 8) + 2) * 10;
        const tau = r * F * 0.5; // sin 30° = 0.5
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Se aplica una fuerza $F = ${F}\\text{ N}$ a una distancia $r = ${r2(r)}\\text{ m}$ del pivote con un ángulo $\\theta = 30^{\\circ}$ respecto al brazo. Halla el torque $\\tau$:`,
            correcta: `$${r2(tau)}\\text{ N}\\cdot\\text{m}$`,
            distractors: [
              `$${r2(r * F)}\\text{ N}\\cdot\\text{m}$`,
              `$${r2(r * F * 0.866)}\\text{ N}\\cdot\\text{m}$`,
              `$${r2(F / r)}\\text{ N}\\cdot\\text{m}$`,
            ],
            concepto: 'El módulo del momento de fuerza (torque) es $\\tau = r\\,F\\,\\sin\\theta$.',
            resolucion: `$\\tau = (${r2(r)})(${F})\\sin 30^{\\circ} = ${r2(tau)}\\text{ N}\\cdot\\text{m}$.`,
            seedKey: `fis-trq-${i}`,
          })
        );
      } else if (mode === 1) {
        const h = (i % 25) + 2;
        const pKpa = (1000 * 10 * h) / 1000;
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Calcula la presión hidrostática manométrica a $h = ${h}\\text{ m}$ de profundidad en agua ($\\rho = 1000\\text{ kg/m}^3$, $g = 10\\text{ m/s}^2$):`,
            correcta: `$${pKpa}\\text{ kPa}$`,
            distractors: [
              `$${pKpa * 10}\\text{ kPa}$`,
              `$${pKpa / 2}\\text{ kPa}$`,
              `$${pKpa + 101.3}\\text{ kPa}$`,
            ],
            concepto: 'La presión manométrica solo depende de densidad, gravedad y profundidad: $P_{\\text{man}} = \\rho\\,g\\,h$.',
            resolucion: `$P_{\\text{man}} = 1000 \\cdot 10 \\cdot ${h} = ${pKpa * 1000}\\text{ Pa} = ${pKpa}\\text{ kPa}$.`,
            seedKey: `fis-hid-${i}`,
          })
        );
      } else {
        const m = (i % 8) + 2;
        const r = (Math.floor(i / 8) % 6) + 1;
        const I = 0.5 * m * r * r; // disco sólido 1/2 m r^2
        pushUnique(
          makeMCQ({
            area,
            tema,
            pregunta: `Un disco sólido uniforme de masa $M = ${m}\\text{ kg}$ y radio $R = ${r}\\text{ m}$ gira en torno a su eje central. ¿Cuál es su momento de inercia $I = \\frac{1}{2}MR^2$?`,
            correcta: `$${r2(I)}\\text{ kg}\\cdot\\text{m}^2$`,
            distractors: [
              `$${m * r * r}\\text{ kg}\\cdot\\text{m}^2$`,
              `$${r2(0.25 * m * r * r)}\\text{ kg}\\cdot\\text{m}^2$`,
              `$${r2(0.4 * m * r * r)}\\text{ kg}\\cdot\\text{m}^2$`,
            ],
            concepto: 'El momento de inercia de un cilindro/disco macizo respecto a su eje de simetría es $I = \\frac{1}{2}MR^2$.',
            resolucion: `$I = \\frac{1}{2}(${m})(${r})^2 = ${r2(I)}\\text{ kg}\\cdot\\text{m}^2$.`,
            seedKey: `fis-iner-${i}`,
          })
        );
      }
    }
  }

  return results;
}

/**
 * Construye >= 55 ejercicios verificados para cualquier guía de Santiago.
 */
export function buildFiftyPlusExercisesForTopic(guide: DeconstructedAcademicGuide): DeconstructedQuestion[] {
  const existing = Array.isArray(guide.generatedQuestions) ? guide.generatedQuestions : [];
  if (existing.length >= 55) return existing;

  const id = guide.id || guide.guideMetadata.title;
  const area = (guide.guideMetadata.area || '').toLowerCase();
  const seedBase = hashSeed(`${id}-${guide.guideMetadata.title}`);

  let generated: DeconstructedQuestion[];
  if (area.includes('quími') || area.includes('quimi') || id.includes('qgi')) {
    generated = generateChemExercises60(guide, seedBase);
  } else if (area.includes('físic') || area.includes('fisic') || id.includes('fis1')) {
    generated = generatePhysicsExercises60(guide, seedBase);
  } else {
    generated = generateMathExercises60(guide, seedBase);
  }

  // Conservar preguntas originales válidas al principio y completar hasta 60+ únicas
  const seen = new Set<string>();
  const combined: DeconstructedQuestion[] = [];
  for (const q of [...existing, ...generated]) {
    const key = q.pregunta.trim();
    if (!seen.has(key) && Array.isArray(q.opciones) && q.opciones.length >= 4) {
      seen.add(key);
      combined.push(q);
    }
  }
  return combined;
}

const enrichedGuideCache = new Map<string, DeconstructedAcademicGuide>();

/**
 * Devuelve una guía académica completamente enriquecida (ejemplos exhaustivos + 60+ ejercicios únicos)
 * preservando la identidad de las guías que no pertenecen al catálogo científico base (como Diseño/Mafe).
 */
export function getEnrichedGuide(guide: DeconstructedAcademicGuide): DeconstructedAcademicGuide {
  const isMafeDesign =
    guide.discipline === 'design' ||
    (guide.guideMetadata?.area || '').toLowerCase().includes('diseñ');

  if (isMafeDesign) {
    return guide;
  }

  const cacheKey = `${guide.id || guide.guideMetadata.title}::${guide.generatedQuestions?.length || 0}::${guide.stepByStepExamples?.length || 0}`;
  const cached = enrichedGuideCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const enrichedExamples = buildAllCasesExamplesForTopic(guide);
  const enrichedQuestions = buildFiftyPlusExercisesForTopic(guide);

  const enriched: DeconstructedAcademicGuide = {
    ...guide,
    stepByStepExamples: enrichedExamples,
    generatedQuestions: enrichedQuestions,
  };
  enrichedGuideCache.set(cacheKey, enriched);
  return enriched;
}

/**
 * Combina dinámicamente 2 o más guías seleccionadas en una sola Guía Maestra Unificada
 * lista para abrirse en pantalla completa, combinando glosarios, fórmulas, ejemplos de cada caso y ejercicios mezclados.
 */
export function buildCombinedGuide(
  rawGuides: DeconstructedAcademicGuide[],
  subjectTitle: string = 'Práctica Combinada Multitema'
): DeconstructedAcademicGuide {
  const enriched = rawGuides.map(getEnrichedGuide);
  if (enriched.length === 1) return enriched[0];

  const titles = enriched.map((g) => g.guideMetadata.title);
  const areas = Array.from(new Set(enriched.map((g) => g.guideMetadata.area)));

  const glossaryMap = new Map<string, GlossaryItem>();
  const formulaMap = new Map<string, CoreFormula>();
  const mnemonicsSet = new Set<string>();
  const examples: StepByStepExample[] = [];
  const trapsMap = new Map<string, CommonErrorAlert>();
  const cues: string[] = [];
  const notes: string[] = [];
  const flashcards: Array<{ front: string; back: string }> = [];
  const combinedTheoryParts: string[] = [];
  const questionPools: DeconstructedQuestion[][] = [];

  for (const g of enriched) {
    combinedTheoryParts.push(`### ${g.guideMetadata.title}\n${g.phenomenonAndTheory}`);

    for (const gl of g.glossary) {
      if (!glossaryMap.has(gl.term)) glossaryMap.set(gl.term, gl);
    }
    for (const f of g.formulasAndStrategies.coreFormulas) {
      if (!formulaMap.has(f.name)) formulaMap.set(f.name, f);
    }
    for (const m of g.formulasAndStrategies.mnemonicsAndPatterns) {
      mnemonicsSet.add(m);
    }
    for (const ex of g.stepByStepExamples) {
      examples.push({
        ...ex,
        title: `[${g.guideMetadata.title}] ${ex.title}`,
      });
    }
    for (const err of g.commonErrorsAlerts) {
      if (!trapsMap.has(err.trap)) trapsMap.set(err.trap, err);
    }
    cues.push(...g.studyTechniquesHub.cornellSynthesis.cues.slice(0, 3));
    notes.push(...g.studyTechniquesHub.cornellSynthesis.notes.slice(0, 3));
    flashcards.push(...g.studyTechniquesHub.activeRecallFlashcards.slice(0, 4));
    questionPools.push(g.generatedQuestions);
  }

  // Intercalar equitativamente preguntas de todos los temas combinados para cobertura balanceada
  const interleavedQuestions: DeconstructedQuestion[] = [];
  const maxPoolLen = Math.max(...questionPools.map((p) => p.length), 0);
  const seenQ = new Set<string>();
  for (let idx = 0; idx < maxPoolLen; idx += 1) {
    for (const pool of questionPools) {
      const q = pool[idx];
      if (q && !seenQ.has(q.pregunta)) {
        seenQ.add(q.pregunta);
        interleavedQuestions.push(q);
      }
    }
  }

  return {
    id: `combined-${hashSeed(titles.join('|'))}`,
    userId: enriched[0]?.userId || 'santiago',
    sourceType: 'topic_prompt',
    discipline: 'science',
    guideMetadata: {
      title: `${subjectTitle} (${enriched.length} temas combinados)`,
      area: areas.join(' · '),
      summary: `Guía integrada con todos los casos resueltos y ${interleavedQuestions.length} ejercicios intercalados de: ${titles.join(', ')}.`,
    },
    phenomenonAndTheory: combinedTheoryParts.join('\n\n'),
    glossary: Array.from(glossaryMap.values()),
    formulasAndStrategies: {
      coreFormulas: Array.from(formulaMap.values()),
      mnemonicsAndPatterns: Array.from(mnemonicsSet),
    },
    stepByStepExamples: examples,
    commonErrorsAlerts: Array.from(trapsMap.values()),
    studyTechniquesHub: {
      cornellSynthesis: {
        cues,
        notes,
        summary: `Síntesis combinada de ${titles.join(' + ')}.`,
      },
      activeRecallFlashcards: flashcards,
      conceptMapNodes: enriched.map((g) => g.guideMetadata.title).join(' -> '),
    },
    generatedQuestions: interleavedQuestions,
  };
}
