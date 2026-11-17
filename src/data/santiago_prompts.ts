/**
 * @file santiago_prompts.ts
 * @description Banco Oficial de Prompts de Investigación y Elaboración (Arquitectura Santiago Rivero).
 * 
 * Sigue estrictamente la especificación de voz, estilo y flujo de 4 bloques continuos:
 * 1. Disparador de Acción + Método de Entrada ("Quiero que analizando [X] escribas/armes...")
 * 2. Especificación del Entregable + Sub-requisitos ("...aparte de que...")
 * 3. El "Por Qué" Arquitectónico ("...porque voy a...")
 * 4. La Meta de Automatización / Escalabilidad ("...esto para poder que...")
 * 
 * Reglas de Redacción del Usuario:
 * - Lenguaje no más técnico de lo debido manteniendo un tono simple mas no informal (Builder-to-Builder).
 * - Cero subdivisiones anidadas dentro de los puntos (listas planas directas de un solo nivel).
 * - Cero relleno conversacional ni saludos de cortesía robóticos.
 */

import type { SantiagoResearchPrompt } from '../types/deconstruction.types';

export const SANTIAGO_RESEARCH_PROMPTS: Record<string, SantiagoResearchPrompt> = {
  // =========================================================================
  // FÍSICA I & LABORATORIO
  // =========================================================================

  // 1. INFORME DE LABORATORIO #1: DENSIDAD E INCERTIDUMBRES
  'santiago-prompt-lab1-density': {
    id: 'santiago-prompt-lab1-density',
    evaluationId: 'santiago-lab1-informe-1',
    title: 'Informe de Laboratorio #1: Medición de Densidad y Propagación de Incertidumbres',
    deliverableType: 'informe_laboratorio',
    deliverableLabel: 'Informe Científico Formal con Propagación de Gauss',
    promptText:
      'Quiero que analizando las tablas de mediciones directas de masa y dimensiones tomadas con el calibrador vernier y el micrómetro me armes el informe formal de laboratorio sobre el cálculo experimental de la densidad, aparte de que calcules paso a paso las derivadas parciales de la propagación en cuadratura de Gauss, redondees la incertidumbre absoluta a una sola cifra significativa, verifiques que la medida conserve los mismos decimales de su error y añadas un análisis directo de las fuentes de error sistemático y aleatorio, porque voy a entregar este informe como primera práctica evaluada en la Escuela de Física de la Facultad de Ciencias de la UCV, esto para poder que el profesor revise los cálculos con total claridad metodológica y sin tachaduras en el manejo de cifras significativas.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Estructura directa sin saludos iniciales: Título conciso, Resumen en un párrafo, Tabla de datos directos con apreciación instrumental, Deducción analítica de la propagación de errores, Resultados redondeados y Conclusiones físicas.',
      'Todas las fórmulas matemáticas en notación LaTeX limpia y legible.',
      'Cálculo explícito del error porcentual frente al valor de referencia del material medido.',
      'Discusión física clara explicando si el error predominante proviene del instrumento o de la técnica de medición.',
    ],
    suggestedTools: [
      'SciDAVis o Python con NumPy para cálculo de medias y desviaciones estándar',
      'Overleaf / LaTeX para maquetación tipográfica de fórmulas',
      'Hoja de cálculo para tablas de datos crudos',
    ],
    purposeContext:
      'Garantizar la entrega del primer paper experimental de física con rigor metrológico y formato universitario oficial.',
  },

  // 2. INFORME DE LABORATORIO #2: RIEL DE AIRE Y MÍNIMOS CUADRADOS
  'santiago-prompt-lab1-airtrack': {
    id: 'santiago-prompt-lab1-airtrack',
    evaluationId: 'santiago-lab1-informe-2',
    title: 'Informe de Laboratorio #2: Cinemática en Riel de Aire y Ajuste por Mínimos Cuadrados',
    deliverableType: 'informe_laboratorio',
    deliverableLabel: 'Informe de Regresión Lineal y Cinemática Experimental',
    promptText:
      'Quiero que analizando las posiciones y tiempos registrados por las fotoceldas del riel de aire a lo largo de la pista armes el informe completo del experimento de movimiento uniformemente acelerado, aparte de que apliques el método de ajuste lineal por mínimos cuadrados sobre la gráfica de posición frente a tiempo al cuadrado, calcules la pendiente m con su incertidumbre, obtengas el punto de corte b, determines el coeficiente de correlación R² y compares la aceleración experimental con la aceleración teórica de la gravedad, porque voy a defender este informe en la mesa docente de laboratorio de física, esto para poder que la demostración empírica de las ecuaciones de movimiento sea irrefutable y quede demostrada la validez del modelo sin ambigüedades.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Presentación limpia de las sumatorias de Gauss empleadas para hallar la pendiente y el punto de corte.',
      'Gráfica linealizada con indicación de las barras de incertidumbre experimental en cada punto.',
      'Comparación porcentual de discrepancia entre la aceleración medida y el valor local de g en Caracas (9.78 m/s²).',
      'Análisis breve del rozamiento residual con el cojín de aire y posibles descalibraciones en la nivelación del riel.',
    ],
    suggestedTools: [
      'Python con SciPy y Matplotlib para la regresión y gráfico con barras de error',
      'Plantilla institucional de informes de la Escuela de Física UCV',
    ],
    purposeContext:
      'Demostrar capacidad analítica en el procesamiento estadístico de datos cinemáticos y ajuste de modelos.',
  },

  // 3. FÍSICA I: DINÁMICA NEWTONIANA Y COEFICIENTES DE FRICCIÓN
  'santiago-prompt-fis1-newton': {
    id: 'santiago-prompt-fis1-newton',
    evaluationId: 'santiago-fis1-parcial-2',
    title: 'Taller de Dinámica Newtoniana: Diagramas de Cuerpo Libre y Fricción',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Resolución Rigurosa de Sistemas de Partículas Conectadas',
    promptText:
      'Quiero que analizando el sistema mecánico de bloques conectados con cuerdas y poleas sobre planos inclinados con fricción estática y cinética desarrolles la guía completa de resolución paso a paso, aparte de que dibujes y describas cada diagrama de cuerpo libre aislando cada cuerpo, proyectes las sumatorias de fuerzas en los ejes perpendicular y paralelo a la aceleración, determines la condición de desprendimiento de movimiento inminente y calcules la tensión en las cuerdas sin saltarte ningún despeje algebraico, porque voy a presentar este taller evaluado ante el departamento de física, esto para poder que cualquier evaluador compruebe que el equilibrio dinámico fue planteado con impecable coherencia vectorial.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Aislamiento individual de cada masa con enumeración explícita de fuerzas reales de contacto y campo.',
      'Elección de sistemas de coordenadas con el eje x orientado en el sentido predicho de la aceleración.',
      'Diferenciación matemática clara entre fricción estática máxima y fricción cinética en movimiento.',
      'Comprobación dimensional final de las fórmulas obtenidas para la aceleración y las tensiones.',
    ],
    suggestedTools: [
      'GeoGebra para esquemas de planos inclinados y vectores de fuerza',
      'LaTeX / KaTeX para desarrollo algebraico paso a paso',
    ],
    purposeContext:
      'Asegurar el dominio total del modelado vectorial newtoniano para el segundo parcial de Física I.',
  },

  // 4. FÍSICA I: TRABAJO Y ENERGÍA MECÁNICA
  'santiago-prompt-fis1-energia': {
    id: 'santiago-prompt-fis1-energia',
    evaluationId: 'santiago-fis1-parcial-3',
    title: 'Informe de Simulación: Trabajo, Teorema de Fuerzas Vivas y Conservación de Energía',
    deliverableType: 'informe_laboratorio',
    deliverableLabel: 'Modelado Energético de Sistemas Mecánicos Conservativos y Disipativos',
    promptText:
      'Quiero que analizando la trayectoria de una partícula que desliza sobre una pista curva con un resorte al final y un tramo intermedio con rugosidad me redactes la memoria de cálculo del balance energético global, aparte de que calcules el trabajo de la fuerza de fricción por integral de línea, apliques el teorema del trabajo y la energía cinética para hallar la velocidad justo antes de comprimir el resorte, determines la compresión máxima y construyas la gráfica cualitativa de energía potencial frente a posición identificando los puntos de retorno, porque voy a defender este análisis en la entrega final de física mecánica, esto para poder que se demuestre con precisión cómo se disipa la energía mecánica y cómo operan las fuerzas conservativas.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Planteamiento del balance global de energía mecánica con trabajo no conservativo claramente separado.',
      'Cálculo analítico del punto de máxima compresión resolviendo la ecuación cuadrática correspondiente.',
      'Identificación de los estados de equilibrio a partir de la primera y segunda derivada del potencial.',
      'Gráfica conceptual de curvas de energía total, energía potencial gravitatoria y elástica.',
    ],
    suggestedTools: [
      'Simulador PhET Pista de Patinar y Energía',
      'Python con Matplotlib para trazar curvas de energía potencial y líneas de energía total',
    ],
    purposeContext:
      'Garantizar la máxima calificación en el tercer parcial y taller de integración energética de Física I.',
  },

  // =========================================================================
  // MATEMÁTICA I (MÉTODOS DE GRAFICACIÓN · PEDRO ALSON)
  // =========================================================================

  // 5. MATEMÁTICA I: ESTUDIO DE CURVAS
  'santiago-prompt-mat1-curvas': {
    id: 'santiago-prompt-mat1-curvas',
    evaluationId: 'santiago-mat1-parcial-1',
    title: 'Taller de Estudio de Curvas: Caminos de Ida, Vuelta y Síntesis Gráfica',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Monografía Práctica de Métodos de Graficación de Pedro Alson',
    promptText:
      'Quiero que analizando el conjunto de condiciones geométricas sobre dominio, cotas, monotonía, extremos locales y signos de una función desconocida me diseñes la reconstrucción gráfica paso a paso de la curva continua según el método de Pedro Alson, aparte de que traces con exactitud el camino de ida para evaluar puntos de control, el camino de vuelta para hallar preimágenes sobre el eje de abscisas, marques las soluciones de cortes con rectas horizontales y justifiques la imposibilidad de cruces fuera de los intervalos permitidos, porque voy a resolver el primer parcial de Matemática I en Ciencias UCV, esto para poder que la curva cumpla simultáneamente cada restricción sin inventar curvaturas artificiales y con total rigor visual.',
    targetAudience: 'Facultad de Ciencias UCV · Departamento de Matemáticas',
    outputRequirements: [
      'Tabla resumen con intervalos de crecimiento, decrecimiento, signos y cotas superiores e inferiores.',
      'Dibujo esquemático limpio con ejes rotulados, asíntotas punteadas y puntos notables con coordenadas exactas.',
      'Demostración visual del camino de ida y vuelta para preimágenes de valores dados en el enunciado.',
      'Redacción directa justificando por qué no existen más ramas de acuerdo al dominio estipulado.',
    ],
    suggestedTools: [
      'GeoGebra / Desmos para verificación interactiva de la gráfica reconstruida',
      'Texto canonical "Métodos de Graficación" de Pedro Alson (Editorial ERRO)',
    ],
    purposeContext:
      'Dominar el lenguaje gráfico de curvas para responder sin dudas el Parcial 1 de Matemática I.',
  },

  // 6. MATEMÁTICA I: OPERACIONES CON CURVAS
  'santiago-prompt-mat1-operaciones': {
    id: 'santiago-prompt-mat1-operaciones',
    evaluationId: 'santiago-mat1-taller-operaciones',
    title: 'Taller de Operaciones con Curvas: Suma, Producto, Recíproca y Composición',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Guía de Síntesis Geométrica de Operaciones Funcionales',
    promptText:
      'Quiero que analizando dos curvas base f(x) y g(x) dibujadas en el mismo sistema de coordenadas desarrolles la construcción gráfica directa de su suma, producto, curva recíproca 1/f(x) y composición g(f(x)), aparte de que ubiques los ceros de la función recíproca como asíntotas verticales, analices los signos por cuadrantes en el producto, utilices la recta auxiliar de la bisectriz y = x para la composición y destaques el comportamiento en las vecindades de más y menos infinito, porque voy a presentar este taller como asignación obligatoria de Matemática I, esto para poder que la gráfica resultante quede perfectamente deducida sin necesidad de tabular punto por punto.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Reglas de transformación explícitas: cómo los ceros de f(x) se vuelven polos de 1/f(x) y los máximos se vuelven mínimos.',
      'Construcción visual paso a paso de la curva suma mediante la adición geométrica de ordenadas.',
      'Trazado del camino de la bisectriz y = x para transferir valores del eje y al eje x en la función compuesta.',
      'Identificación clara de las asíntotas horizontales resultantes del cociente de grados asintóticos.',
    ],
    suggestedTools: [
      'GeoGebra clásico para visualización en capas de operaciones funcionales',
      'Lápiz de dos colores para diferenciar curvas base de la curva operada',
    ],
    purposeContext:
      'Adquirir agilidad intuitiva en la deducción de curvas compuestas y recíprocas en exámenes de tiempo limitado.',
  },

  // 7. MATEMÁTICA I: TECLAS Y PANTALLAS (LINEALIZACIÓN)
  'santiago-prompt-mat1-teclas': {
    id: 'santiago-prompt-mat1-teclas',
    evaluationId: 'santiago-mat1-parcial-2',
    title: 'Guía de Despeje y Linealización: Modelo de Teclas y Pantallas de Pedro Alson',
    deliverableType: 'trabajo_escrito',
    deliverableLabel: 'Cuaderno Metodológico de Despeje Algebraico y Funciones Inversas',
    promptText:
      'Quiero que analizando expresiones algebraicas con múltiples apariciones de la variable independiente me estructures el procedimiento completo de diagramas de teclas y pantallas, aparte de que conviertas diagramas ramificados en diagramas lineales mediante completación de cuadrados, traces el camino inverso de operaciones elementales para despejar la incógnita de forma inequívoca y verifiques las restricciones de dominio que surgen en cada tecla inversora, porque voy a defender este método en la evaluación de Álgebra y Funciones de Matemática I, esto para poder que cualquier ecuación cuadrática o racional se resuelva mecánicamente y sin cometer errores de signos ni omitir ramas de solución.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Esquema visual de bloques (tecla de suma, tecla de multiplicación, tecla de potencia, tecla recíproca).',
      'Desarrollo algebraico paso a paso de la completación de trinomio cuadrado perfecto.',
      'Cadena de operaciones directas e inversas indicando las pantallas intermedias y sus rangos válidos.',
      'Ejemplo completamente resuelto con comprobación por sustitución numérica directa.',
    ],
    suggestedTools: [
      'Mermaid / Flowcharts para diagramas de bloques y pantallas',
      'Texto de Pedro Alson Capítulo 3 (Teclas y Fórmulas)',
    ],
    purposeContext:
      'Asegurar el 100% de la puntuación en problemas de despeje y funciones inversas de los parciales de la UCV.',
  },

  // 8. MATEMÁTICA I: HIPÉRBOLAS, RECTAS E INECUACIONES
  'santiago-prompt-mat1-inecuaciones': {
    id: 'santiago-prompt-mat1-inecuaciones',
    evaluationId: 'santiago-mat1-parcial-2',
    title: 'Taller de Hipérbolas Homográficas, Inecuaciones Gráficas y Transformadas',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Resolución Visual de Inecuaciones y Familias de Curvas Canónicas',
    promptText:
      'Quiero que analizando la función homográfica f(x) = (ax + b)/(cx + d) y una familia de rectas me armes la resolución gráfica completa de la inecuación f(x) >= g(x), aparte de que descompongas la hipérbola en su forma canónica v + k/(x - h) mediante división sintética, ubiques sus asíntotas ortogonales, calcules el área de los triángulos bajo las tangentes y sombres con precisión sobre el eje real el conjunto solución de la desigualdad, porque voy a resolver el segundo parcial oficial de Matemática I, esto para poder que la solución quede expresada como unión exacta de intervalos abiertos y cerrados sin depender de tablas mecánicas de signos.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Cálculo explícito de los parámetros canónicos de la hipérbola: asíntota vertical h, horizontal v y factor k.',
      'Boceto gráfico identificando los puntos de corte entre la recta y la hipérbola resolviendo la ecuación cuadrática.',
      'Sombreado en el gráfico de las regiones donde la curva superior satisface la desigualdad.',
      'Expresión formal del conjunto solución en notación conjuntista y de intervalos reales.',
    ],
    suggestedTools: [
      'GeoGebra para cálculo de intersecciones y áreas de triángulos geométricos',
      'Exámenes resueltos del Juego de Parciales UCV',
    ],
    purposeContext:
      'Dominar el problema clásico de hipérbolas y rectas que aparece con 6 puntos fijos en el Parcial 2 de Ciencias.',
  },

  // =========================================================================
  // PRINCIPIOS DE QUÍMICA I (CÓDIGO 3401 UCV)
  // =========================================================================

  // 9. QUÍMICA I: MEDIDAS, DENSIDAD Y CIFRAS SIGNIFICATIVAS
  'santiago-prompt-qgi-medidas': {
    id: 'santiago-prompt-qgi-medidas',
    evaluationId: 'santiago-qgi-informe-1',
    title: 'Informe de Laboratorio de Química: Medidas de Masa, Volumen y Densidad de Sólidos y Líquidos',
    deliverableType: 'informe_laboratorio',
    deliverableLabel: 'Reporte Experimental de Metrología Química y Cifras Significativas',
    promptText:
      'Quiero que analizando las pesadas en balanza analítica y las lecturas de volumen en probeta graduada, pipeta volumétrica y bureta armes el informe formal de determinación de densidad de muestras metálicas desconocidas y disoluciones de sacarosa, aparte de que apliques rigurosamente el análisis dimensional con factores de conversión en cadena, conserves las cifras significativas correctas en cada operación, calcules la desviación estándar de la densidad promedio y evalúes la exactitud mediante el porcentaje de error relativo frente a la tabla periódica, porque voy a entregar este reporte en el Laboratorio de Principios de Química I de la Facultad de Ciencias, esto para poder que el preparador certifique el manejo pulcro de instrumentos de vidrio y el rigor analítico de los datos.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Tabla de datos primarios con apreciación de balanza (±0.0001 g) y material volumétrico.',
      'Cálculo de volumen por desplazamiento de agua (método de Arquímedes) y por geometría con propagación.',
      'Cálculo de densidad en g/mL y conversión a unidades SI (kg/m³) con factores en cadena.',
      'Identificación del metal problema por comparación de densidad experimental con valores estándar.',
    ],
    suggestedTools: [
      'Hoja de cálculo para promedio y desviación estándar muestral',
      'Manual de Prácticas de Principios de Química I UCV',
    ],
    purposeContext:
      'Asegurar el cumplimiento estricto de las normas de reporte de datos en el primer laboratorio de química.',
  },

  // 10. QUÍMICA I: ESTEQUIOMETRÍA, REACTIVO LIMITANTE Y RENDIMIENTO
  'santiago-prompt-qgi-estequiometria': {
    id: 'santiago-prompt-qgi-estequiometria',
    evaluationId: 'santiago-qgi-parcial-2',
    title: 'Taller de Estequiometría de Reacción: Reactivo Limitante, Pureza y Rendimiento',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Resolución Algorítmica de Problemas de Masas y Reacciones Químicas',
    promptText:
      'Quiero que analizando una reacción química de síntesis inorgánica con reactivos impuros y cantidades molares no estequiométricas me estructures la resolución analítica completa del proceso, aparte de que balances la ecuación por tanteo y método algebraico, corrijas las masas iniciales por el porcentaje de pureza de las materias primas, determines matemáticamente cuál es el reactivo limitante comparando la relación mol/coeficiente, calcules la masa teórica del precipitado formado, obtengas la masa en gramos que sobra del reactivo en exceso y determines el rendimiento porcentual si se recolectó una masa experimental dada, porque voy a resolver la sección práctica del segundo parcial de Principios de Química I, esto para poder que la cadena de conversiones mol-gramo sea lineal, clara y sin suposiciones ambiguas.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Ecuación química balanceada con estados de agregación explícitos (sólido, acuoso, gas, líquido).',
      'Cuadro I-C-F (Inicio, Cambio, Final) con cantidades expresadas en moles para cada especie.',
      'Deducción inequívoca del reactivo limitante mostrando el cálculo comparativo directo.',
      'Cálculo final del porcentaje de rendimiento con desglose de posibles pérdidas mecánicas por filtración o secado.',
    ],
    suggestedTools: [
      'Tabla Periódica IUPAC con masas atómicas a 4 cifras significativas',
      'Calculadora científica con memoria de factores estequiométricos',
    ],
    purposeContext:
      'Garantizar la máxima calificación en los problemas de estequiometría cuantitativa del Parcial 2.',
  },

  // 11. QUÍMICA I: DISOLUCIONES Y REACCIONES ACUOSAS (REDOX)
  'santiago-prompt-qgi-disoluciones': {
    id: 'santiago-prompt-qgi-disoluciones',
    evaluationId: 'santiago-qgi-parcial-3',
    title: 'Taller de Reacciones en Disolución: Titulaciones Ácido-Base y Balanceo Redox por Ion-Electrón',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Cuaderno Analítico de Neutralización, Solubilidad y Óxido-Reducción',
    promptText:
      'Quiero que analizando una muestra acuosa que contiene una sal precipitante y un analito susceptible a oxidación redactes la guía completa de reacciones químicas en fase acuosa, aparte de que escribas la ecuación molecular, la iónica total y la iónica neta aplicando las reglas de solubilidad de sales, balances paso a paso la reacción de óxido-reducción mediante el método del ion-electrón en medio ácido mostrando las semirreacciones de oxidación y reducción con balance de masa y carga, y calcules la concentración molar y normal en una titulación volumétrica en el punto de equivalencia, porque voy a presentar el tercer parcial de Principios de Química I, esto para poder que no se confundan los electrones transferidos ni los iones espectadores en disolución.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Identificación clara de los estados de oxidación de cada átomo antes y después de la reacción.',
      'Desglose ordenado del método ion-electrón: balance de átomos distintos a O y H, balance de O con H₂O, balance de H con H⁺ y balance de carga con electrones.',
      'Multiplicación cruzada para cancelar electrones y suma de semirreacciones para obtener la ecuación global neta.',
      'Cálculo estequiométrico de titulación relacionando moles de ácido consumidos con moles de base.',
    ],
    suggestedTools: [
      'Guía oficial de Principios de Química I UCV (Código 3401)',
      'Ejercicios del libro de Liliana López (Química General I UCV)',
    ],
    purposeContext:
      'Dominar el balanceo redox y los cálculos de disoluciones que representan el 40% del Parcial 3.',
  },

  // 12. QUÍMICA I: GASES Y PROPIEDADES COLIGATIVAS
  'santiago-prompt-qgi-gases': {
    id: 'santiago-prompt-qgi-gases',
    evaluationId: 'santiago-qgi-parcial-3',
    title: 'Informe Analítico: Leyes de Gases, Mezclas con Vapor de Agua y Propiedades Coligativas',
    deliverableType: 'informe_laboratorio',
    deliverableLabel: 'Reporte Fisicoquímico de Gases Ideales, Reales y Disoluciones',
    promptText:
      'Quiero que analizando los datos de un gas generado en matraz y recolectado sobre agua a temperatura ambiente desarrolles el análisis termodinámico y cuantitativo del sistema gaseoso, aparte de que corrijas la presión barométrica restando la presión de vapor del agua para obtener la presión del gas seco por la ley de Dalton, calcules los moles generados con la ecuación de gas ideal PV = nRT, compares la masa molar obtenida con la masa molar teórica, expliques las desviaciones esperadas a altas presiones mediante los términos correctivos a y b de la ecuación de Van der Waals, y calcules el descenso del punto de congelación de la disolución resultante empleando la constante crioscópica y el factor de van t Hoff, porque voy a entregar esta asignación evaluada en Principios de Química I, esto para poder que la transición de modelos ideales a modelos reales quede sólidamente fundamentada.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Corrección meticulosa de presiones: P_seco = P_atmosférica - P_vapor(T) con unidades coherentes.',
      'Cálculo de densidad del gas y masa molar mediante la ecuación modificada M = (rho * R * T) / P.',
      'Discusión física concisa sobre el significado molecular del parámetro a (atracción) y b (covolumen) en Van der Waals.',
      'Aplicación de la fórmula crioscópica Delta T_f = K_f * m * i con cálculo previo de la molalidad de la solución.',
    ],
    suggestedTools: [
      'Tabla de presión de vapor de agua líquida en función de la temperatura',
      'Calculadora con constantes fisicoquímicas R = 0.08206 atm L / (mol K)',
    ],
    purposeContext:
      'Asegurar el entendimiento cuantitativo de sistemas de fases gas y disolución para el examen final.',
  },

  // =========================================================================
  // PROMPTS COMPLETOS POR GUÍA (MATEMÁTICA I, QUÍMICA I, FÍSICA I & LAB I)
  // Garantizan cobertura del 100% de las guías sin referencias indefinidas.
  // =========================================================================

  'santiago-prompt-mat1-intervalos-plano': {
    id: 'santiago-prompt-mat1-intervalos-plano',
    evaluationId: 'santiago-mat1-parcial-1',
    title: 'Taller Cap. 0 Alson: Cuantificadores, Intervalos y Geometría del Plano ℝ²',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Guía de Lógica Conjuntista y Rectángulos Cartesianos',
    promptText:
      'Quiero que analizando proposiciones con cuantificadores universales y existenciales y desigualdades con valor absoluto me armes el taller de Cap. 0 de Pedro Alson, aparte de que traduzcas entornos |x - c| < r a intervalos y regiones rectangulares A x B en el plano con bordes punteados o continuos y verifiques trampas algebraicas de signo como √(a²) = -a cuando a < 0, porque voy a consolidar la base formal antes del Parcial 1 de Matemática I UCV, esto para poder que no pierda puntos por errores lógicos ni de fronteras abiertas/cerradas.',
    targetAudience: 'Facultad de Ciencias UCV · Departamento de Matemáticas',
    outputRequirements: [
      'Negación lógica correcta de enunciados con ∀ y ∃.',
      'Trazado gráfico en ℝ² de productos cartesianos de intervalos con fronteras discriminadas.',
      'Simplificación rigurosa de raíces cuadráticas y valores absolutos paramétricos.',
    ],
    suggestedTools: ['Métodos de Graficación Parte 1 (Pedro Alson Cap. 0)', 'GeoGebra'],
    purposeContext: 'Consolidar la base métrica y conjuntista de los capítulos iniciales de Alson.',
  },

  'santiago-prompt-mat1-soluciones': {
    id: 'santiago-prompt-mat1-soluciones',
    evaluationId: 'santiago-mat1-parcial-1',
    title: 'Guía Cap. 5 Alson: Soluciones Múltiples, Extremos y Puntos Aislados',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Conteo Gráfico de Raíces y Análisis de Extremos',
    promptText:
      'Quiero que analizando ecuaciones trascendentes no lineales de parciales UCV descompongas cada igualdad en dos curvas elementales trazables f1(x) = f2(x), aparte de que identifiques cotas, puntos aislados y justifiques cuándo un extremo en intervalo abierto no alcanza máximo ni mínimo y uses producto gráfico para factorizar parábolas, porque voy a resolver problemas de existencia de soluciones sin calculadora en Matemática I, esto para poder que cuente todas las raíces reales con precisión geométrica.',
    targetAudience: 'Facultad de Ciencias UCV · Departamento de Matemáticas',
    outputRequirements: [
      'Descomposición f1(x) = f2(x) con boceto superpuesto de ambas gráficas.',
      'Diferenciación clara entre supremo/ínfimo en intervalo abierto y máximo/mínimo alcanzado.',
      'Certificación del número exacto de intersecciones por monotonía.',
    ],
    suggestedTools: ['Métodos de Graficación Parte 1 (Pedro Alson Cap. 5)', 'Desmos / GeoGebra'],
    purposeContext: 'Certificar el conteo exacto de raíces y extremos funcionales.',
  },

  'santiago-prompt-mat1-rectas-hiperbolas': {
    id: 'santiago-prompt-mat1-rectas-hiperbolas',
    evaluationId: 'santiago-mat1-parcial-2',
    title: 'Taller Cap. 6 Alson: Rectas, Ortogonalidad e Hipérbolas Homográficas',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Descomposición Canónica y Cálculo de Áreas Bajo Tangentes',
    promptText:
      'Quiero que analizando funciones homográficas f(x) = (ax+b)/(cx+d) y familias de rectas secantes y perpendiculares construyas el procedimiento completo de descomposición canónica v + k/(x - h), aparte de que identifiques las asíntotas, determines el cruce con los ejes y calcules áreas exactas de triángulos geométricos delimitados por rectas tangentes, porque voy a presentar este bloque clave del Parcial 2 de Matemática I, esto para poder que deduzca cualquier hipérbola desplazada y sus áreas asociadas sin rodeos.',
    targetAudience: 'Facultad de Ciencias UCV · Departamento de Matemáticas',
    outputRequirements: [
      'División polinómica limpia hasta obtener v + k/(x - h).',
      'Condición de perpendicularidad m1·m2 = -1 y ecuación punto-pendiente.',
      'Cálculo exacto del área de triángulos formados con los ejes coordenados.',
    ],
    suggestedTools: ['Métodos de Graficación Parte 2 (Pedro Alson Cap. 6)'],
    purposeContext: 'Dominar la geometría de rectas e hipérbolas evaluada en el Parcial 2 UCV.',
  },

  'santiago-prompt-mat1-transformaciones': {
    id: 'santiago-prompt-mat1-transformaciones',
    evaluationId: 'santiago-mat1-parcial-2',
    title: 'Guía Cap. 8 Alson: Transformaciones T^H / T^V y Modelado de Fenómenos',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Manual de Notación T^H / T^V y Modelos Físicos-Biológicos',
    promptText:
      'Quiero que analizando la notación oficial de transformaciones horizontales y verticales de Pedro Alson expliques cómo pasar de y = f(x) a y = a f(bx + c) + d paso a paso, aparte de que apliques el orden inverso de las transformaciones horizontales, la regla de sustitución, el valor absoluto horizontal y vertical y modeles oscilaciones armónicas, decaimiento radiactivo y crecimiento logístico, porque voy a enfrentar transformaciones compuestas y aplicaciones científicas en el Parcial 2 y 3 de Matemática I, esto para poder que trace cualquier curva transformada en segundos sin tabular.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física y Matemáticas',
    outputRequirements: [
      'Tabla comparativa entre efecto directo vertical T^V y efecto inverso horizontal T^H.',
      'Aplicación de T^H_{||} vs T^V_{||} y recíproca T^V_{1/()} sobre una gráfica prototipo.',
      'Interpretación de parámetros físicos en A sen(2π ω t + φ), M0 e^{-Kt} y curva logística.',
    ],
    suggestedTools: ['Métodos de Graficación Parte 2 (Pedro Alson Cap. 8)', 'GeoGebra'],
    purposeContext: 'Construir fluidez gráfica instantánea ante parámetros físicos escalados.',
  },

  'santiago-prompt-mat1-limites-derivadas': {
    id: 'santiago-prompt-mat1-limites-derivadas',
    evaluationId: 'santiago-mat1-parcial-3',
    title: 'Taller Cap. 9–10 Alson: Límites por Teclas, Continuidad y Derivación',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Evaluación Lateral, Rupturas Evitables y Trazado de f\'(x)',
    promptText:
      'Quiero que analizando funciones por diagrama de teclas con entradas laterales a+, a-, 0+ y ±∞ resuelvas límites indeterminados y clasifiques rupturas evitables frente a discontinuidades evitables según Pedro Alson, aparte de que incluyas el Teorema del Sandwich para oscilantes, derivación por definición de funciones inversas y exponenciales f^g, aproximación lineal tangente y el trazado cualitativo completo de f\'(x) a partir de f(x), porque voy a presentar el Parcial 3 de Matemática I en Ciencias UCV, esto para poder que conecte cálculo diferencial con aplicaciones cinemáticas reales.',
    targetAudience: 'Facultad de Ciencias UCV · Departamento de Matemáticas',
    outputRequirements: [
      'Aritmética lateral en diagrama de teclas y reconocimiento de las 7 indeterminaciones.',
      'Distinción formal entre ruptura evitable (hueco) y discontinuidad evitable.',
      'Derivada de inversas, linealización Δy ≈ f\'(x)Δx y bosquejo alineado de f\'(x) bajo f(x).',
    ],
    suggestedTools: ['Métodos de Graficación Parte 2 (Pedro Alson Cap. 9–10)'],
    purposeContext: 'Cerrar Matemática I dominando límites, continuidad, derivadas y diferenciales.',
  },

  'santiago-prompt-qgi-propiedades': {
    id: 'santiago-prompt-qgi-propiedades',
    evaluationId: 'santiago-qgi-parcial-1',
    title: 'Guía Cap. 1 Petrucci/Chang: Materia, Metrología SI, Densidad y Cifras',
    deliverableType: 'informe_laboratorio',
    deliverableLabel: 'Compendio Metrológico y Análisis Dimensional UCV',
    promptText:
      'Quiero que analizando los Capítulos 1 de Petrucci y Chang sobre propiedades de la materia y metrología química estructures una guía práctica de clasificación de sustancias y mezclas, factores de conversión SI y cálculo de densidad por desplazamiento de agua, aparte de que propagues correctamente cifras significativas en sumas y productos combinados sin redondeos intermedios prematuros, porque voy a rendir el Parcial 1 y el primer informe de Principios de Química I UCV, esto para poder que mis cálculos experimentales mantengan coherencia metrológica absoluta.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Criterios de separación entre elementos, compuestos y mezclas homogéneas/heterogéneas.',
      'Conversión de unidades compuestas y escalas de temperatura Kelvin-Celsius.',
      'Cálculo de volumen y densidad por desplazamiento con cifras significativas verificadas.',
    ],
    suggestedTools: ['Petrucci Cap. 1 (10ª Ed.)', 'Chang Cap. 1 (12ª Ed.)'],
    purposeContext: 'Estandarizar rigor dimensional y manejo de cifras en Química General I.',
  },

  'santiago-prompt-qgi-atomos': {
    id: 'santiago-prompt-qgi-atomos',
    evaluationId: 'santiago-qgi-parcial-1',
    title: 'Guía Cap. 2–3 Petrucci/Chang: Átomos, Isótopos, Mol y Nomenclatura',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Ficha de Teoría Atómica, Abundancia Isotópica y Formulación IUPAC',
    promptText:
      'Quiero que analizando las leyes ponderales clásicas, los experimentos de rayos catódicos y Rutherford y los datos de espectrometría de masas armes la guía de estructura atómica básica y compuestos químicos, aparte de que calcules masas atómicas promedio isotópicas, números de oxidación, nombres IUPAC inorgánicos y grupos funcionales orgánicos básicos, porque voy a estudiar los Capítulos 2 y 3 de Petrucci y Chang para Química I UCV, esto para poder que domine formulación y conteo molar sin errores.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Síntesis de leyes ponderales y partículas subatómicas (Z, A, N, isótopos).',
      'Cálculo inverso de abundancias porcentuales isotópicas.',
      'Tabla de estados de oxidación, oxianiones, ácidos y prefijos orgánicos.',
    ],
    suggestedTools: ['Petrucci Cap. 2–3', 'Chang Cap. 2'],
    purposeContext: 'Dominar nomenclatura química y cálculo isotópico del primer parcial.',
  },

  'santiago-prompt-qgi-cuantica': {
    id: 'santiago-prompt-qgi-cuantica',
    evaluationId: 'santiago-qgi-parcial-1',
    title: 'Guía Cap. 8 Petrucci / Cap. 7 Chang: Mecánica Cuántica y Orbitales',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Síntesis Cuántica: Planck, Bohr, de Broglie y Configuraciones',
    promptText:
      'Quiero que analizando el Capítulo 8 de Petrucci y Capítulo 7 de Chang sobre estructura electrónica atómica redactes el resumen operativo de cuantización de Planck, efecto fotoeléctrico, transiciones de Bohr, longitud de onda de de Broglie y principio de incertidumbre, aparte de que asignes los cuatro números cuánticos (n, l, ml, ms) y construyas configuraciones electrónicas respetando Aufbau, Pauli, Hund y las anomalías d5/d10 de Cr y Cu, porque voy a presentar evaluación cuántica en Química I UCV, esto para poder que determine electrones desapareados y espectros sin ambigüedad.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Cálculo energético ΔE = hν = hc/λ y ecuación de Rydberg para el hidrógeno.',
      'Combinaciones válidas e inválidas de los cuatro números cuánticos.',
      'Configuraciones abreviadas con gases nobles y cationes de transición (pérdida ns antes de (n-1)d).',
    ],
    suggestedTools: ['Petrucci Cap. 8', 'Chang Cap. 7'],
    purposeContext: 'Dominar la base cuántica de la estructura electrónica atómica.',
  },

  'santiago-prompt-qgi-tabla': {
    id: 'santiago-prompt-qgi-tabla',
    evaluationId: 'santiago-qgi-parcial-1',
    title: 'Guía Cap. 9 Petrucci / Cap. 8 Chang: Periodicidad y Propiedades Atómicas',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Análisis de Carga Nuclear Efectiva Z_ef y Tendencias Periódicas',
    promptText:
      'Quiero que analizando las tendencias periódicas en Petrucci Cap. 9 y Chang Cap. 8 expliques el papel de la carga nuclear efectiva Z_ef en el radio atómico, series isoelectrónicas de iones, energías de ionización sucesivas y afinidad electrónica, aparte de que incluyas la clasificación ácido-base-anfótero de óxidos del tercer período y las propiedades magnéticas, porque voy a argumentar preguntas conceptuales del Parcial 1 de Química I, esto para poder que justifique cualquier anomalía periódica desde física atómica y no de memoria.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Explicación física de por qué Z_ef crece en un período y qué causa los saltos bruscos de ionización.',
      'Ordenamiento riguroso de radios en series isoelectrónicas según Z.',
      'Diferenciación entre óxidos metálicos básicos, anfóteros (Al2O3, BeO) y ácidos no metálicos.',
    ],
    suggestedTools: ['Petrucci Cap. 9', 'Chang Cap. 8'],
    purposeContext: 'Argumentar tendencias periódicas desde la carga nuclear efectiva.',
  },

  'santiago-prompt-qgi-enlaces': {
    id: 'santiago-prompt-qgi-enlaces',
    evaluationId: 'santiago-qgi-parcial-2',
    title: 'Guía Cap. 10 Petrucci / Cap. 9 Chang: Enlace, Born-Haber y Lewis',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Ciclos Reticulares, Cargas Formales, Resonancia y Entalpías de Enlace',
    promptText:
      'Quiero que analizando los Capítulos 10 de Petrucci y 9 de Chang construyas el método completo para comparar estabilidades iónicas vía ciclo de Born-Haber y dibujar estructuras de Lewis óptimas con carga formal y resonancia, aparte de que incluyas excepciones al octeto (octeto incompleto, radicales impares y capa expandida 3d) y la estimación termoquímica con entalpías promedio de enlace ΔH° ≈ ΣBE(reactivos) - ΣBE(productos), porque voy a presentar el bloque de enlace del Parcial 2 de Química I, esto para poder que prediga estabilidad y reactividad molecular.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Balance paso a paso de un ciclo de Born-Haber usando Ley de Hess.',
      'Cálculo explícito de Carga Formal CF = V - N - B/2 para discriminar estructuras resonantes.',
      'Estimación de ΔH° de reacción a partir de enlaces rotos menos enlaces formados.',
    ],
    suggestedTools: ['Petrucci Cap. 10', 'Chang Cap. 9'],
    purposeContext: 'Unificar enlace iónico, covalente y termoquímica de enlaces.',
  },

  'santiago-prompt-qgi-geometria': {
    id: 'santiago-prompt-qgi-geometria',
    evaluationId: 'santiago-qgi-parcial-2',
    title: 'Guía Cap. 11 Petrucci / Cap. 10 Chang: RPECV, Hibridación y OM',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Geometría 3D, Momento Dipolar, Enlace Valencia y Orbitales Moleculares',
    promptText:
      'Quiero que analizando el Capítulo 11 de Petrucci y Capítulo 10 de Chang desarrolles la transición desde la fórmula plana de Lewis hasta la geometría tridimensional RPECV y momento dipolar neto, aparte de que asignes hibridación sp, sp2, sp3, sp3d y sp3d2, cuentes enlaces sigma y pi en enlaces múltiples y benceno y traces diagramas de Orbitales Moleculares (OM) distinguiendo la inversión σ2p/π2p hasta N2 respecto a O2 y F2, porque voy a resolver problemas estructurales del Parcial 2 de Química I, esto para poder que explique geometría y paramagnetismo moleculares.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Distinción precisa entre geometría electrónica y geometría molecular con compresión por pares libres.',
      'Conteo de enlaces σ y π y estado de hibridación por átomo central.',
      'Cálculo de orden de enlace BO = (e_enlazantes - e_antienlazantes)/2 y magnetismo en OM.',
    ],
    suggestedTools: ['Petrucci Cap. 11', 'Chang Cap. 10'],
    purposeContext: 'Integrar RPECV, Enlace de Valencia y Teoría de Orbitales Moleculares.',
  },

  'santiago-prompt-qgi-disoluciones-reacciones': {
    id: 'santiago-prompt-qgi-disoluciones-reacciones',
    evaluationId: 'santiago-qgi-parcial-3',
    title: 'Guía Cap. 5 Petrucci / Cap. 4 Chang: Acuosas, Valoraciones y Redox',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Ecuaciones Iónicas Netas, Ion-Electrón y Titulaciones Cuantitativas',
    promptText:
      'Quiero que analizando reacciones acuosas en Petrucci Cap. 5 y Chang Cap. 4 armes el protocolo paso a paso para clasificar electrolitos, deducir ecuaciones iónicas netas de precipitación y neutralización y balancear ecuaciones redox complejas por el método del ion-electrón en medio ácido y básico, aparte de que integres cálculos gravimétricos y valoraciones con KMnO4 y diluciones M_i V_i = M_f V_f, porque voy a rendir el Parcial 3 de Química I UCV, esto para poder que balancee y cuantifique cualquier análisis volumétrico sin errores estequiométricos.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Semirreacciones de oxidación y reducción balanceadas en masa, O, H y carga.',
      'Reglas de solubilidad aplicadas para eliminar iones espectadores.',
      'Estequiometría de titulaciones ácido-base y redox en mmol y molaridad.',
    ],
    suggestedTools: ['Petrucci Cap. 5', 'Chang Cap. 4'],
    purposeContext: 'Dominar balanceo redox y análisis cuantitativo en fase acuosa.',
  },

  'santiago-prompt-qgi-termoquimica': {
    id: 'santiago-prompt-qgi-termoquimica',
    evaluationId: 'santiago-qgi-parcial-2',
    title: 'Guía Cap. 7 Petrucci / Cap. 6 Chang: Termoquímica, Calorimetría y Ley de Hess',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Balance ΔU = q + w, Calorímetros, Hess y Entalpías de Formación',
    promptText:
      'Quiero que analizando el Capítulo 7 de Petrucci y el Capítulo 6 de Chang estructures el formulario razonado y ejemplos resueltos de Termoquímica Química, aparte de que distingas calorimetría a volumen constante en bomba calorimétrica (q_v = ΔU) frente a presión constante (q_p = ΔH), relaciones ΔH = ΔU + RTΔn_g, apliques la Ley de Hess con inversión y multiplicación de etapas y calcules calores de reacción desde entalpías estándar de formación ΔH°_f, porque voy a integrar el bloque termodinámico en Química I UCV, esto para poder que domine signos exotérmicos/endotérmicos y balances de energía.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Convención IUPAC de signos para q, w = -P_ext ΔV y ΔU.',
      'Conversión cuantitativa entre ΔH y ΔU considerando variación de moles gaseosos Δn_g.',
      'Resolución mediante Ley de Hess y mediante sumatoria de ΔH°_f de productos menos reactivos.',
    ],
    suggestedTools: ['Petrucci Cap. 7', 'Chang Cap. 6', 'Apéndice de datos termodinámicos'],
    purposeContext: 'Dominar balances energéticos y calorimétricos en reacciones químicas.',
  },

  'santiago-prompt-qgi-intermoleculares-fases': {
    id: 'santiago-prompt-qgi-intermoleculares-fases',
    evaluationId: 'santiago-qgi-parcial-3',
    title: 'Guía Cap. 12 Petrucci / Cap. 11 Chang: Fuerzas Intermoleculares, Cristales y Fases',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Van der Waals, Clausius-Clapeyron, Redes Cúbicas y Diagramas P-T',
    promptText:
      'Quiero que analizando el Capítulo 12 de Petrucci y el Capítulo 11 de Chang organices el estudio de fuerzas intermoleculares, estados condensados y equilibrios de fase, aparte de que ordenes puntos de ebullición según dispersión de London, dipolo-dipolo y enlaces de hidrógeno, apliques la ecuación de Clausius-Clapeyron para presiones de vapor y ΔH_vap, compares sólidos moleculares, covalentes, iónicos y metálicos con celdas unitarias cúbicas e interpretes diagramas de fases (agua vs CO2, punto triple y crítico), porque voy a preparar el cierre de Química I, esto para poder que relacione microestructura con propiedades macroscópicas.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Jerarquía de fuerzas intermoleculares y explicación de la anomalía de densidad del hielo/agua.',
      'Cálculos cuantitativos con ln(P2/P1) = -(ΔH_vap/R)(1/T2 - 1/T1) y curvas de calentamiento.',
      'Lectura de pendientes sólido-líquido y puntos notables en diagramas P vs T.',
    ],
    suggestedTools: ['Petrucci Cap. 12', 'Chang Cap. 11'],
    purposeContext: 'Conectar interacciones moleculares con transiciones de fase y estructura cristalina.',
  },

  'santiago-prompt-qgi-disoluciones-coligativas': {
    id: 'santiago-prompt-qgi-disoluciones-coligativas',
    evaluationId: 'santiago-qgi-parcial-3',
    title: 'Guía Cap. 13 Petrucci / Cap. 12 Chang: Disoluciones y Propiedades Coligativas',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Ley de Henry, Raoult, Crioscopía, Osmosis y Factor van\'t Hoff',
    promptText:
      'Quiero que analizando el Capítulo 13 de Petrucci y Capítulo 12 de Chang sintetices todas las escalas de concentración (M, m, X, ppm) diferenciando cuáles dependen de la temperatura, aparte de que resuelvas problemas combinados de Ley de Henry, descenso de presión de vapor por Raoult, ascenso ebulloscópico, descenso crioscópico y presión osmótica Π = iMRT para determinar masas molares de electrolitos y no electrolitos con factor de van\'t Hoff, porque voy a cerrar el Parcial 3 de Química I UCV, esto para poder que no confunda molalidad con molaridad en ningún cálculo coligativo.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Química',
    outputRequirements: [
      'Conversión exacta entre molaridad M, molalidad m y fracción molar X usando densidad.',
      'Distinción de electrolitos (factor i) frente a solutos moleculares no disociables.',
      'Cálculo de masa molar de macromoléculas mediante presión osmótica.',
    ],
    suggestedTools: ['Petrucci Cap. 13', 'Chang Cap. 12'],
    purposeContext: 'Dominar cuantitativamente todas las propiedades coligativas en examen final.',
  },

  'santiago-prompt-fis1-medida-vectores': {
    id: 'santiago-prompt-fis1-medida-vectores',
    evaluationId: 'santiago-lab1-informe-1',
    title: 'Guía Cap. 1 Tipler & Lab I: Medida, Dimensiones, Incertidumbres y Vectores',
    deliverableType: 'informe_laboratorio',
    deliverableLabel: 'Protocolo Metrológico SI, Análisis Dimensional y Álgebra en ℝ³',
    promptText:
      'Quiero que analizando el Capítulo 1 de Tipler & Mosca (6ª Ed.) junto al Solutions Manual y el protocolo experimental de Laboratorio I UCV estructures la guía integral de unidades SI, homogeneidad dimensional, estimaciones de órdenes de magnitud y suma vectorial en tres dimensiones, aparte de que integres la propagación cuadrática de Gauss y las reglas estrictas de cifras significativas experimentales, porque voy a utilizar esta base tanto en Física I como en todos mis informes de Laboratorio I, esto para poder que mis ecuaciones y reportes experimentales sean dimensional y estadísticamente impecables.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Verificación dimensional [M, L, T] de constantes físicas fundamentales (G, k, h).',
      'Descomposición vectorial y corrección angular por cuadrantes en ℝ²/ℝ³.',
      'Redondeo normativo de incertidumbre a 1 cifra significativa y ajuste del valor medio.',
    ],
    suggestedTools: ['Tipler & Mosca Vol. 1A Cap. 1 + Solutions Manual', 'Python NumPy'],
    purposeContext: 'Unificar la metrología experimental de Lab I con el cálculo vectorial de Física I.',
  },

  'santiago-prompt-fis1-kinematics': {
    id: 'santiago-prompt-fis1-kinematics',
    evaluationId: 'santiago-fis1-parcial-1',
    title: 'Guía Cap. 2–3 Tipler: Cinemática Vectorial, Proyectiles e Intrínseca',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Resolución Planteamiento-Solución-Comprobación en Cinemática 3D',
    promptText:
      'Quiero que analizando los Capítulos 2 y 3 de Tipler & Mosca (6ª Ed.) y los problemas [SSM] del Solutions Manual resuelvas problemas de cinemática por integración ∫v dt, tiro parabólico con desnivel, velocidad relativa galileana y descomposición intrínseca de aceleración tangencial a_t, normal a_n y radio de curvatura ρ, aparte de que sigas el esquema Planteamiento -> Solución -> Comprobación dimensional y conceptual, porque voy a presentar el Parcial 1 de Física I en la UCV, esto para poder que aborde cualquier trayectoria 3D o cálculo de velocidad relativa con rigor completo.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Distinción clara entre rapidez media y magnitud de velocidad media.',
      'Cálculo exacto de triedro intrínseco (a_t, a_n, ρ) en trayectorias paramétricas r(t).',
      'Verificación conceptual en puntos extremos como cúspide de proyectil (v_y=0, a_t=0).',
    ],
    suggestedTools: ['Tipler & Mosca Vol. 1A Cap. 2–3 + Solutions Manual'],
    purposeContext: 'Dominar el Parcial 1 de Física I con el estándar formal de Tipler & Mosca.',
  },

  'santiago-prompt-fis1-dynamics': {
    id: 'santiago-prompt-fis1-dynamics',
    evaluationId: 'santiago-fis1-parcial-2',
    title: 'Guía Cap. 4–5 Tipler: Leyes de Newton, DCL, Fricción y Centro de Masas',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Sistemas Acoplados, Rozamiento Crítico, Arrastre y Dinámica Curva',
    promptText:
      'Quiero que analizando los Capítulos 4 y 5 de Tipler & Mosca y el Solutions Manual desarrolles el método sistemático de Diagramas de Cuerpo Libre en marcos inerciales para cuerpos acoplados con poleas, fricción estática crítica frente a cinética, fuerza elástica de Hooke, peraltes circulares, fuerza de arrastre con velocidad límite y teorema del centro de masas ΣF_ext = M a_cm, aparte de que incluyas comprobaciones físicas límite como θ_c = arctan(μ_s), porque voy a rendir el Parcial 2 de Física I UCV, esto para poder que nunca falle un signo ni confunda pares acción-reacción.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'DCL independientes por cuerpo alineando un eje con el vector aceleración.',
      'Criterio explícito para verificar ruptura de reposo estático vs deslizamiento cinético.',
      'Resolución de sistemas de múltiples masas eliminando tensiones y normales internas.',
    ],
    suggestedTools: ['Tipler & Mosca Vol. 1A Cap. 4–5 + Solutions Manual'],
    purposeContext: 'Resolver dinámicas de múltiples cuerpos y trayectorias curvas sin errores de signo.',
  },

  'santiago-prompt-fis1-energy': {
    id: 'santiago-prompt-fis1-energy',
    evaluationId: 'santiago-fis1-parcial-3',
    title: 'Guía Cap. 6–7 Tipler: Trabajo Variable, Potencial U(x) y Conservación',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Integrales de Línea, Equilibrio en Curvas U(x) y Disipación',
    promptText:
      'Quiero que analizando los Capítulos 6 y 7 de Tipler & Mosca y problemas [SSM] resuelvas sistemas mecánicos combinados con resortes, rampas curvas y tramos rugosos mediante el Teorema Trabajo-Energía Cinética W = ΔK y el balance con fuerzas no conservativas W_ext = ΔE_mec + f_k s_rel, aparte de que analices funciones de energía potencial U(x) encontrando equilibrios estables e inestables mediante F_x = -dU/dx, porque voy a presentar el bloque energético de Física I UCV, esto para poder que aplique integrales de trabajo y balances globales con limpieza total.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Cálculo integral de trabajo para fuerzas dependientes de la posición y resortes.',
      'Identificación correcta de estado inicial/final y nivel de referencia U_g = 0.',
      'Interpretación física de mínimos (estables) y máximos (inestables) en diagramas U(x).',
    ],
    suggestedTools: ['Tipler & Mosca Vol. 1A Cap. 6–7 + Solutions Manual'],
    purposeContext: 'Resolver problemas complejos por balance energético escalar.',
  },

  'santiago-prompt-fis1-momentum-colisiones': {
    id: 'santiago-prompt-fis1-momentum-colisiones',
    evaluationId: 'santiago-fis1-parcial-3',
    title: 'Guía Cap. 8 Tipler: Impulso, Momentum, Colisiones 1D/2D y Cohetes',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Conservación de P, Choque Balístico y Sistemas de Masa Variable',
    promptText:
      'Quiero que analizando el Capítulo 8 de Tipler & Mosca y el Solutions Manual expliques cómo dividir problemas de colisiones en etapas de impacto (conservando p_x y p_y) y etapas posteriores de oscilación o frenado (conservando o disipando energía), aparte de que cubras el teorema impulso-momento, la ecuación lineal de colisiones elásticas, la energía relativa al centro de masas y la ecuación de propulsión de masa variable F_e = |dM/dt|u_ext, porque voy a preparar el Parcial 3 de Física I UCV, esto para poder que no cometa el error de conservar energía cinética dentro de un impacto inelástico.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Separación cronológica explícita en péndulo balístico y bloque + bala con fricción.',
      'Resolución vectorial en 2D por conservación independiente en componentes i y j.',
      'Cálculo de energía mecánica disipada K_i - K_f en colisiones inelásticas.',
    ],
    suggestedTools: ['Tipler & Mosca Vol. 1A Cap. 8 + Solutions Manual'],
    purposeContext: 'Dominar colisiones en 1D/2D y sistemas de partículas/cohetes.',
  },

  'santiago-prompt-fis1-rotacion-torque': {
    id: 'santiago-prompt-fis1-rotacion-torque',
    evaluationId: 'santiago-fis1-parcial-3',
    title: 'Guía Cap. 9–10 Tipler: Rotación, Inercia, Rodadura y Momento Angular',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Teorema de Steiner, Rodadura sin Deslizamiento y Conservación de L',
    promptText:
      'Quiero que analizando los Capítulos 9 y 10 de Tipler & Mosca y problemas [SSM] de cuerpo rígido desarrolles el cálculo de momentos de inercia mediante integral ∫r² dm y Teorema de los Ejes Paralelos (Steiner), el análisis dinámico y energético de objetos rodantes sin deslizamiento (v_cm = Rω) en planos inclinados y la conservación vectorial del momento angular L = Iω en colisiones con pivotes fijos, aparte de que incluyas comprobaciones del producto vectorial τ = r × F, porque voy a cerrar Mecánica Clásica en Física I UCV, esto para poder que combine traslación y rotación simultáneamente.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Deducción de aceleración en plano inclinado en función de β = I_cm / (MR²).',
      'Distinción clara entre cuándo se conserva L (pivote fijo) frente a cuándo se conserva P.',
      'Balance de energía rotacional K_rot = L² / (2I) cuando varía el radio de giro.',
    ],
    suggestedTools: ['Tipler & Mosca Vol. 1A Cap. 9–10 + Solutions Manual'],
    purposeContext: 'Integrar cinemática y dinámica rotacional con momento angular.',
  },

  'santiago-prompt-fis1-gravedad-estatica-fluidos': {
    id: 'santiago-prompt-fis1-gravedad-estatica-fluidos',
    evaluationId: 'santiago-lab1-informe-2',
    title: 'Guía Cap. 11–13 Tipler: Gravedad, Estática, Elasticidad y Fluidos',
    deliverableType: 'taller_practico',
    deliverableLabel: 'Órbitas de Kepler, Equilibrio Στ=0, Módulo de Young y Bernoulli',
    promptText:
      'Quiero que analizando los Capítulos 11, 12 y 13 de Tipler & Mosca junto al Solutions Manual integres las Leyes de Kepler y velocidad de escape orbital, las dos condiciones de equilibrio estático de cuerpo rígido, la ley elástica de Young, el principio de Arquímedes para densimetría experimental y los problemas hidráulicos combinados con Continuidad A1v1 = A2v2 y Ecuación de Bernoulli, aparte de que expliques trampas conceptuales como ingravidez orbital vs g=0 y presión manométrica vs absoluta, porque voy a cerrar el Vol. 1A completo y prácticas de fluidos en Física I UCV, esto para poder que abarque desde mecánica celeste hasta hidrodinámica con una sola metodología.',
    targetAudience: 'Facultad de Ciencias UCV · Escuela de Física',
    outputRequirements: [
      'Elección estratégica de pivote en problemas de estática para cancelar incógnitas.',
      'Fórmula densimétrica experimental con empuje de Arquímedes para Lab I.',
      'Resolución acoplada de Continuidad + Bernoulli en tuberías con variación de altura y diámetro.',
    ],
    suggestedTools: ['Tipler & Mosca Vol. 1A Cap. 11–13 + Solutions Manual'],
    purposeContext: 'Completar el 100% del Volumen 1A de Tipler & Mosca conectado con Laboratorio I.',
  },
};
