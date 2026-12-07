/**
 * @file santiago_fisica1.ts
 * @description Guías Académicas Deconstruidas Oficiales (7 Pilares) para SANTIAGO_FISICA1_GUIDES.
 * Basado en Tipler & Mosca (6ª Edición, Vol. 1A: Mecánica, Capítulos 1–13) y su Solutions Manual oficial.
 * Formato canónico riguroso compatible con DeconstructedAcademicGuide.
 */

import type { DeconstructedAcademicGuide } from '../../types/deconstruction.types';
import { SANTIAGO_MULTIMEDIA_CATALOG } from '../santiago_multimedia';
import { SANTIAGO_RESEARCH_PROMPTS } from '../santiago_prompts';

export const SANTIAGO_FISICA1_GUIDES: DeconstructedAcademicGuide[] = [
  {
    "id": "santiago-fis1-medida-vectores-guide",
    "evaluationEventId": "santiago-lab1-informe-1",
    "guideMetadata": {
      "title": "Física I & Lab I · Cap. 1 Tipler: Medida, Análisis Dimensional, Cifras Significativas y Vectores",
      "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
      "summary": "Magnitudes fundamentales SI, homogeneidad dimensional, propagación gaussiana de incertidumbres, órdenes de magnitud y álgebra vectorial en ℝ³ (Tipler & Mosca 6ª Ed. Vol. 1A Cap. 1, pp. 1–26)."
},
    "phenomenonAndTheory": "### CAPÍTULO 1 (Tipler Vol. 1A, pp. 1–26) · Unidades SI, Dimensiones y Cifras Significativas\n\n• **Magnitudes Fundamentales y Factores de Conversión (Secc. 1.2–1.3):** La física experimental cuantifica fenómenos mediante las 7 magnitudes base del Sistema Internacional (masa kg, longitud m, tiempo s, corriente A, temperatura K, cantidad de sustancia mol, intensidad luminosa cd). Los factores de conversión valen siempre 1 y cancelan unidades algebraicamente. *Ej.: $1\\,\\mathrm{mi} = 5280\\,\\mathrm{ft} = 1609\\,\\mathrm{m}$ y $1\\,\\mathrm{h} = 3600\\,\\mathrm{s}$, por lo que $1\\,\\mathrm{m/s} = 3.6\\,\\mathrm{km/h}$.*\n\n• **Homogeneidad Dimensional (Secc. 1.4):** Toda ecuación física válida exige que ambos miembros tengan idénticas dimensiones expresadas en términos de longitud ($L$), masa ($M$) y tiempo ($T$). No sirve para fijar constantes numéricas adimensionales, pero detecta errores algebraicos inmediatos. *Ej.: En la Ley de Gravitación Universal $F = G m_1 m_2 / r^2$, $[G] = [F][r]^2/[m]^2 = (M L T^{-2}) L^2 / M^2 = M^{-1} L^3 T^{-2}$, con unidades SI $\\mathrm{m^3/(kg\\cdot s^2)}$ (Solutions Manual Cap. 1).*\n\n• **Cifras Significativas, Incertidumbres y Órdenes de Magnitud (Secc. 1.5 & Lab I UCV):** En productos/divisiones conserva el menor número de cifras significativas de los factores; en sumas/restas, el menor número de posiciones decimales. En Laboratorio I UCV, toda medida indirecta $f(x,y)$ propaga su error por cuadratura de Gauss $\\sigma_f = \\sqrt{(\\partial f/\\partial x)^2 \\sigma_x^2 + (\\partial f/\\partial y)^2 \\sigma_y^2}$ redondeando la incertidumbre a 1 cifra significativa. *Ej.: $0.000\\,513\\,0$ posee 4 cifras significativas (los ceros a la izquierda no cuentan, pero el cero final tras el decimal sí).*\n\n> **Bibliografía & Estrategia Tipler-Mosca (Prefacio, pp. xiii–xv):** Antes de sustituir números, aplica siempre la secuencia **Planteamiento → Solución → Comprobación**: estima primero el orden de magnitud del resultado y verifica sus dimensiones en SI.\n\n### CAPÍTULO 1 (Secc. 1.6–1.7) · Vectores y Sistemas Unitarios en ℝ³\n\n• **Descomposición Ortogonal y Vectores Unitarios (Ecs. 1.2–1.7):** Todo vector $\\vec{A}$ en el plano se proyecta mediante $A_x = A\\cos\\theta$ y $A_y = A\\operatorname{sen}\\theta$, con módulo $A = \\sqrt{A_x^2 + A_y^2}$ y dirección $\\theta = \\operatorname{atan2}(A_y, A_x)$ verificando siempre el cuadrante. En 3D se escribe $\\vec{A} = A_x\\hat{i} + A_y\\hat{j} + A_z\\hat{k}$. *Ej.: Si $\\vec{A}$ tiene $A_x < 0$ y $A_y > 0$, pertenece al Segundo Cuadrante ($90^\\circ < \\theta < 180^\\circ$), donde $\\arctan(A_y/A_x)$ en calculadora devuelve un ángulo negativo del IV cuadrante al que debes sumar $180^\\circ$.*\n\n• **Suma Analítica vs Gráfica (Método Cola-a-Cabeza):** Dos vectores de desplazamiento o fuerza se suman componente a componente: $C_x = A_x + B_x$, $C_y = A_y + B_y$, $C_z = A_z + B_z$. Para que la suma de tres vectores de igual módulo sea nula, deben formar un triángulo equilátero cerrado a $120^\\circ$ entre sí.",
    "glossary": [
      {
            "term": "Análisis Dimensional",
            "symbolOrUnit": "[F] = M L T^{-2}",
            "definition": "Técnica de verificación física que trata las dimensiones fundamentales M, L, T como cantidades algebraicas para validar fórmulas."
      },
      {
            "term": "Cifras Significativas",
            "symbolOrUnit": "\\text{Precisión instrumental}",
            "definition": "Dígitos confiables de una medición más un último dígito estimado; los ceros a la izquierda nunca son significativos."
      },
      {
            "term": "Propagación de Incertidumbres (Gauss)",
            "symbolOrUnit": "\\sigma_f = \\sqrt{\\sum (\\partial_i f \\cdot \\sigma_i)^2}",
            "definition": "Cálculo cuadrático de la incertidumbre experimental combinada para mediciones indirectas en el Laboratorio I UCV."
      },
      {
            "term": "Versores Cartesianos",
            "symbolOrUnit": "\\hat{i}, \\hat{j}, \\hat{k}",
            "definition": "Vectores de módulo exactamente igual a la unidad (adimensionales) orientados en los semiejes positivos +x, +y, +z."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Descomposición y Módulo Vectorial (Tipler 1.2–1.5a)",
                  "latex": "A_x = A\\cos\\theta, \\quad A_y = A\\operatorname{sen}\\theta, \\quad |\\vec{A}| = \\sqrt{A_x^2 + A_y^2 + A_z^2}",
                  "application": "Conversión bidireccional entre coordenadas polares y cartesianas."
            },
            {
                  "name": "Propagación Relativa para Monomios y Densidad",
                  "latex": "\\rho = \\frac{m}{V} \\implies \\frac{\\Delta \\rho}{\\rho} = \\sqrt{\\left(\\frac{\\Delta m}{m}\\right)^2 + \\left(\\frac{\\Delta V}{V}\\right)^2}",
                  "application": "Determinar la incertidumbre relativa y absoluta en prácticas de densidad con vernier y balanza."
            },
            {
                  "name": "Suma y Diferencia Vectorial por Componentes (Tipler 1.6)",
                  "latex": "\\vec{C} = \\vec{A} \\pm \\vec{B} = (A_x \\pm B_x)\\hat{i} + (A_y \\pm B_y)\\hat{j} + (A_z \\pm B_z)\\hat{k}",
                  "application": "Adición exacta de fuerzas, desplazamientos o velocidades sin errores de escala gráfica."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1 (Análisis Dimensional): Sustituir cada variable física por L, M, T; las funciones trascendentes (sen, cos, exp, ln) y sus argumentos son estrictamente adimensionales.",
            "Paso 2 (Cifras Significativas): Al operar con calculadora, conservar dígitos intermedios completos y redondear únicamente el resultado final según el dato menos preciso.",
            "Paso 3 (Cuadrantes): Dibujar siempre el cuadrante de (Ax, Ay) antes de aceptar el ángulo arrojado por arctan(Ay/Ax).",
            "Paso 4 (Lab I UCV): Expresar siempre la incertidumbre absoluta con 1 cifra significativa y ajustar la media al mismo orden decimal que su incertidumbre."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema 1.39 [SSM] Tipler Solutions Manual: Dimensiones de la Constante Elástica k y kx²",
            "problemStatement": "La fuerza ejercida por un resorte estirado una longitud x desde su equilibrio sigue la Ley de Hooke F = k x. a) Determine las dimensiones y unidades SI de la constante de fuerza k; b) Encuentre las dimensiones y unidades SI de la cantidad kx².",
            "deductiveSteps": [
                  "Planteamiento: Despejamos k = F/x y expresamos la ecuación dimensional sabiendo que [F] = M L T⁻² (segunda ley de Newton).",
                  "Paso 1 (Parte a): [k] = [F] / [x] = (M L T⁻²) / L = M T⁻².",
                  "Paso 2 (Unidades SI de k): Sustituimos M -> kg y T -> s, obteniendo kg/s² (equivalente a N/m).",
                  "Paso 3 (Parte b): [kx²] = [k][x]² = (M T⁻²)(L²) = M L² T⁻².",
                  "Comprobación: M L² T⁻² son exactamente las dimensiones de Trabajo y Energía (Joule = kg·m²/s²), lo cual concuerda con la energía potencial elástica U = (1/2)kx²."
            ],
            "finalResult": "[k] = M T⁻² (kg/s² o N/m); [kx²] = M L² T⁻² (kg·m²/s² o Joules)."
      },
      {
            "title": "Práctica Lab I UCV & Tipler 1.15 [SSM]: Estimación Molecular y Propagación en Densidad",
            "problemStatement": "a) Si una persona de 60 kg está compuesta esencialmente de agua (masa molecular unitaria m_agua = 29.9 × 10⁻²⁷ kg), estime el orden de magnitud del número de moléculas de agua en su cuerpo (Prob. 1.15 [SSM] Tipler); b) En laboratorio se mide un cilindro de masa m = 45.20 ± 0.05 g y volumen V = 5.10 ± 0.08 cm³: reporte su densidad con incertidumbre correcta.",
            "deductiveSteps": [
                  "Paso 1 (Tipler 1.15 [SSM]): Dividimos la masa total entre la masa de una molécula: N = M / m_agua = 60 kg / (29.9 × 10⁻²⁷ kg) ≈ 2.0 × 10²⁷ moléculas.",
                  "Paso 2 (Densidad Lab I): Calculamos el valor nominal rho = m / V = 45.20 / 5.10 = 8.8627 g/cm³.",
                  "Paso 3 (Cuadratura de Gauss): Δrho/rho = sqrt((0.05/45.20)² + (0.08/5.10)²) = sqrt((0.001106)² + (0.015686)²) ≈ 0.015725.",
                  "Paso 4: Incertidumbre absoluta Δrho = 8.8627 × 0.015725 ≈ 0.139 g/cm³. Redondeada a 1 cifra significativa: Δrho = 0.1 g/cm³.",
                  "Paso 5 (Ajuste de decimales): Al quedar Δrho en décimas, redondeamos rho a décimas: 8.9 ± 0.1 g/cm³."
            ],
            "finalResult": "N ≈ 2.0 × 10²⁷ moléculas de agua; densidad experimental reportada: ρ = (8.9 ± 0.1) g/cm³."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Error de Tipler Cap. 1: Redondear en cada paso intermedio y olvidar el cero final en decimales",
            "correction": "Conservar todas las cifras en los cálculos intermedios y recordar que en 23.0040 el cero terminal sí es significativo (6 cifras significativas)."
      },
      {
            "trap": "Trampa de calculadora con arctan(Ay/Ax) en II y III Cuadrante",
            "correction": "Cuando Ax < 0, arctan(Ay/Ax) apunta al semiplano derecho (+x); hay que sumar siempre 180° (o π rad) al resultado angular."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál es la regla de Tipler (Secc. 1.5) para el número de cifras significativas en sumas frente a multiplicaciones?",
                  "back": "En suma/resta manda el número de posiciones decimales (no pasa de la última cifra común); en multiplicación/división manda el menor número total de cifras significativas."
            },
            {
                  "front": "¿Cómo se demuestra dimensionalmente que x = A cos(ωt + φ) es consistente?",
                  "back": "El argumento (ωt + φ) del coseno debe ser adimensional ([ω][t] = T⁻¹·T = 1), luego cos(...) es adimensional y [A] debe tener dimensión de longitud L."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Homogeneidad dimensional",
                  "Cifras significativas",
                  "Cuadratura de Gauss",
                  "Vectores ℝ³"
            ],
            "notes": [
                  "1. [M], [L], [T] deben equilibrar toda ecuación física.",
                  "2. Productos -> menor # cifras; Sumas -> menor # decimales.",
                  "3. Propagación relativa suma en cuadratura porcentajes de error.",
                  "4. Descomposición por componentes elimina ambigüedades geométricas."
            ],
            "summary": "Fundamentos metrológicos del Capítulo 1 de Tipler & Mosca y protocolo de incertidumbre experimental de Laboratorio I UCV."
      },
      "conceptMapNodes": "Medida y Vectores (Cap. 1 Tipler)\n  ├── Metrología: Unidades SI | Conversión (=1) | Dimensiones [M,L,T]\n  ├── Error: Cifras Significativas | Cuadratura de Gauss (Lab I)\n  └── Vectores ℝ³: Componentes Ax = A cosθ | Suma por ejes i, j, k"
},
    "generatedQuestions": [
      {
            "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
            "tema": "Análisis Dimensional (Tipler Cap. 1)",
            "tipo": "opcion_multiple",
            "pregunta": "De acuerdo con la Ley de Hooke ($F = kx$), ¿cuáles son las dimensiones fundamentales de $k$ y qué magnitud física representa la combinación $kx^2$?",
            "opciones": [
                  "$[k] = M T^{-2}$ y $kx^2$ tiene dimensiones de Energía ($M L^2 T^{-2}$)",
                  "$[k] = M L T^{-2}$ y $kx^2$ tiene dimensiones de Fuerza",
                  "$[k] = M L^{-1} T^{-2}$ y $kx^2$ tiene dimensiones de Presión",
                  "$[k] = M T^{-1}$ y $kx^2$ tiene dimensiones de Potencia"
            ],
            "correcta": "$[k] = M T^{-2}$ y $kx^2$ tiene dimensiones de Energía ($M L^2 T^{-2}$)",
            "justificacion": "**Resolución (SM Tipler 1.39):** $[k] = [F]/[x] = (M L T^{-2}) / L = M T^{-2}$. Multiplicando por $[x^2] = L^2$, $[kx^2] = M L^2 T^{-2}$, que corresponde dimensionalmente al trabajo y la energía ($\\mathrm{J} = \\mathrm{kg\\cdot m^2/s^2}$)."
      },
      {
            "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
            "tema": "Cifras Significativas y Vectores (Tipler Cap. 1)",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuántas cifras significativas posee la medida experimental $0.000\\,513\\,0\\,\\mathrm{m}$ y en qué cuadrante está un vector con $A_x < 0$ y $A_y > 0$?",
            "opciones": [
                  "$4$ cifras significativas y II Cuadrante ($90^\\circ < \\theta < 180^\\circ$)",
                  "$7$ cifras significativas y I Cuadrante ($0^\\circ < \\theta < 90^\\circ$)",
                  "$3$ cifras significativas y IV Cuadrante ($270^\\circ < \\theta < 360^\\circ$)",
                  "$5$ cifras significativas y II Cuadrante ($90^\\circ < \\theta < 180^\\circ$)"
            ],
            "correcta": "$4$ cifras significativas y II Cuadrante ($90^\\circ < \\theta < 180^\\circ$)",
            "justificacion": "**Resolución (Tipler Cap. 1, Probs. 6 & 10):** Los ceros iniciales a la izquierda del primer dígito no nulo ($5$) solo ubican la coma decimal y no son significativos, mientras el cero terminal a la derecha sí es medido ($5, 1, 3, 0 \\implies 4$ cifras). Con $A_x < 0$ e $A_y > 0$, el ángulo antihorario desde $+x$ yace entre $90^\\circ$ y $180^\\circ$."
      },
      {
            "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
            "tema": "Propagación de Incertidumbres (Lab I UCV)",
            "tipo": "opcion_multiple",
            "pregunta": "En Laboratorio I se determina la masa $m = 45.20 \\pm 0.05\\,\\mathrm{g}$ y el volumen $V = 5.10 \\pm 0.08\\,\\mathrm{cm^3}$. Al propagar por cuadratura de Gauss $\\rho = m/V$, ¿cómo debe reportarse correctamente la densidad?",
            "opciones": [
                  "$\\rho = (8.9 \\pm 0.1)\\,\\mathrm{g/cm^3}$",
                  "$\\rho = (8.863 \\pm 0.139)\\,\\mathrm{g/cm^3}$",
                  "$\\rho = (8.86 \\pm 0.2)\\,\\mathrm{g/cm^3}$",
                  "$\\rho = (9.0 \\pm 0.14)\\,\\mathrm{g/cm^3}$"
            ],
            "correcta": "$\\rho = (8.9 \\pm 0.1)\\,\\mathrm{g/cm^3}$",
            "justificacion": "**Resolución Metrológica:** $\\rho = 45.20/5.10 = 8.8627$. La incertidumbre relativa vale $\\sqrt{(0.05/45.20)^2 + (0.08/5.10)^2} \\approx 0.01572$, luego $\\Delta\\rho = 8.8627 \\times 0.01572 = 0.139\\,\\mathrm{g/cm^3}$. Al redondear $\\Delta\\rho$ a 1 cifra significativa queda $0.1\\,\\mathrm{g/cm^3}$, forzando el valor central a coincidir en la décima: $8.9 \\pm 0.1\\,\\mathrm{g/cm^3}$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-medida-vectores"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-medida-vectores"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-medida-vectores"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-medida-vectores"],
  },
  {
    "id": "santiago-fis1-kinematics-guide",
    "evaluationEventId": "santiago-fis1-parcial-1",
    "guideMetadata": {
      "title": "Física I · Cap. 2–3 Tipler: Cinemática Vectorial, Integración, Proyectiles y Triedro Intrínseco",
      "area": "Física I · Escuela de Física (UCV Ciencias)",
      "summary": "Cinemática 1D/2D/3D en Tipler Vol. 1A (Cap. 2–3, pp. 27–92), cálculo diferencial e integral del movimiento, tiro parabólico, velocidad relativa y descomposición intrínseca (a_t, a_n, ρ)."
},
    "phenomenonAndTheory": "### CAPÍTULO 2 (Tipler Vol. 1A, pp. 27–62) · Movimiento en 1D, Rapidez vs Velocidad e Integración\n\n• **Velocidad Media vs Módulo de Velocidad Media (Secc. 2.1, Ec. 2.2–2.3):** El vector velocidad media es desplazamiento neto entre tiempo ($v_{\\mathrm{m}x} = \\Delta x / \\Delta t$), mientras el módulo de la velocidad media (rapidez media) divide la **distancia total** recorrida entre el tiempo total ($s/t$). *Ej.: En un lanzamiento vertical de ida y vuelta de altura $H$ y tiempo $T$, $\\vec{v}_{\\mathrm{m}} = 0$ pero la rapidez media es $2H/T$ (Tipler Cap. 2, Prob. Conceptual 2).*\n\n• **Cinemática por Integración Gráfica y Analítica (Secc. 2.4, Ecs. 2.17–2.20):** El desplazamiento $\\Delta x = \\int_{t_1}^{t_2} v_x\\,dt$ corresponde al área con signo bajo la curva $v_x(t)$, y el cambio de velocidad $\\Delta v_x = \\int_{t_1}^{t_2} a_x\\,dt$ equivale al área bajo la curva $a_x(t)$. Para aceleración constante se recuperan $v_x = v_{0x} + a_x t$, $x - x_0 = v_{0x}t + \\frac{1}{2}a_x t^2$ y $v_x^2 = v_{0x}^2 + 2a_x\\Delta x$.\n\n### CAPÍTULO 3 (Tipler Vol. 1A, pp. 63–92) · 2D/3D, Proyectiles, Velocidad Relativa y Triedro Intrínseco\n\n• **Independencia del Movimiento de Proyectiles (Secc. 3.2, Ec. 2.12–3.16):** En ausencia de rozamiento del aire, las direcciones horizontal ($a_x = 0$) y vertical ($a_y = -g$) son ortogonales e independientes, acopladas únicamente por el parámetro tiempo $t$. Alcance horizontal simétrico a igual altura: $R = (v_0^2 / g)\\operatorname{sen}(2\\theta_0)$, máximo a $\\theta_0 = 45^\\circ$.\n\n• **Velocidad Relativa Galileana (Secc. 3.1, Ec. 3.9):** Si una partícula $p$ tiene velocidad $\\vec{v}_{pA}$ respecto al marco $A$ y el marco $A$ se mueve con $\\vec{v}_{AB}$ respecto al marco $B$, entonces $\\vec{v}_{pB} = \\vec{v}_{pA} + \\vec{v}_{AB}$. *Ej.: Un pasajero caminando a $2.5\\,\\mathrm{m/s}$ sobre una cinta móvil de aeropuerto (Prob. 3.62 Solutions Manual) suma velocidades a favor y resta en contra.*\n\n• **Descomposición Intrínseca de Frenet-Serret (Secc. 3.3 & UCV):** La aceleración total $\\vec{a} = d\\vec{v}/dt$ rara vez apunta en la dirección de la velocidad $\\vec{v}$; se descompone en Aceleración Tangencial $a_t = d|\\vec{v}|/dt = (\\vec{v}\\cdot\\vec{a})/|\\vec{v}|$ (cambia la rapidez) y Aceleración Normal/Centrípeta $a_n = |\\vec{v}|^2 / \\rho$ (curva la trayectoria hacia el centro osculador de radio $\\rho = |\\vec{v}|^3 / |\\vec{v}\\times\\vec{a}|$).\n\n> **Aviso de Error Frecuente (Tipler p. 53 & p. 84):** Velocidad nula en el ápice vertical ($v_y = 0$) **no implica** aceleración nula ($a_y = -9.81\\,\\mathrm{m/s^2} \\neq 0$), ni rapidez total nula en tiro parabólico ($v_x \\neq 0$).",
    "glossary": [
      {
            "term": "Vector Posición r(t)",
            "symbolOrUnit": "\\vec{r}(t) = x(t)\\hat{i} + y(t)\\hat{j} + z(t)\\hat{k} \\quad [\\mathrm{m}]",
            "definition": "Vector tridimensional que localiza la posición puntual del cuerpo respecto a un sistema inercial de coordenadas cartesianas."
      },
      {
            "term": "Vector Velocidad v(t)",
            "symbolOrUnit": "\\vec{v}(t) = \\frac{d\\vec{r}}{dt} \\quad [\\mathrm{m/s}]",
            "definition": "Razón instantánea de cambio del vector de posición con el tiempo, siempre tangente a la trayectoria del movimiento."
      },
      {
            "term": "Velocidad Relativa Galileana",
            "symbolOrUnit": "\\vec{v}_{pB} = \\vec{v}_{pA} + \\vec{v}_{AB} \\quad [\\mathrm{m/s}]",
            "definition": "Transformación vectorial exacta entre dos sistemas de referencia inerciales en movimiento relativo traslacional."
      },
      {
            "term": "Aceleración Tangencial (a_t)",
            "symbolOrUnit": "a_t = \\frac{d|\\vec{v}|}{dt} = \\frac{\\vec{v} \\cdot \\vec{a}}{|\\vec{v}|} \\quad [\\mathrm{m/s^2}]",
            "definition": "Componente escalar de la aceleración paralela a la velocidad instantánea que mide el ritmo de cambio de la rapidez escalar."
      },
      {
            "term": "Aceleración Normal (a_n)",
            "symbolOrUnit": "a_n = \\frac{|\\vec{v}|^2}{\\rho} = \\sqrt{|\\vec{a}|^2 - a_t^2} \\quad [\\mathrm{m/s^2}]",
            "definition": "Componente escalar de la aceleración perpendicular a la velocidad que mide cómo gira y se curva la trayectoria hacia el centro del círculo osculador."
      },
      {
            "term": "Radio de Curvatura (rho)",
            "symbolOrUnit": "\\rho = \\frac{|\\vec{v}|^2}{a_n} = \\frac{|\\vec{v}|^3}{|\\vec{v} \\times \\vec{a}|} \\quad [\\mathrm{m}]",
            "definition": "Radio del círculo osculador tangente que mejor se ajusta localmente a la curva de la trayectoria espacial."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Ecuaciones Diferenciales e Integrales Cinemáticas (Tipler Cap. 2)",
                  "latex": "\\vec{v}(t) = \\frac{d\\vec{r}}{dt}, \\quad \\vec{a}(t) = \\frac{d\\vec{v}}{dt}, \\quad \\Delta\\vec{r} = \\int_{t_1}^{t_2}\\vec{v}(t)\\,dt",
                  "application": "Deducción de velocidades, aceleraciones y desplazamientos cuando la aceleración varía con el tiempo."
            },
            {
                  "name": "Descomposición Intrínseca Pitagórica",
                  "latex": "|\\vec{a}|^2 = a_t^2 + a_n^2 \\iff a_n = \\sqrt{|\\vec{a}|^2 - a_t^2}",
                  "application": "Cálculo directo de la aceleración normal a partir del módulo total y la componente tangencial."
            },
            {
                  "name": "Radio de Curvatura Paramétrico",
                  "latex": "\\rho = \\frac{|\\vec{v}|^3}{|\\vec{v} \\times \\vec{a}|}",
                  "application": "Fórmula universal para determinar el radio de curvatura en trayectorias tridimensionales generales."
            },
            {
                  "name": "Ecuación de la Trayectoria de un Proyectil (Tipler Secc. 3.2)",
                  "latex": "y(x) = y_0 + x\\tan\\theta_0 - \\frac{g\\,x^2}{2 v_0^2 \\cos^2\\theta_0}",
                  "application": "Relaciona altura vertical con distancia horizontal eliminando el tiempo de vuelo t."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Escribir las ecuaciones paramétricas x(t), y(t), z(t) del vector de posición r(t).",
            "Paso 2: Derivar r(t) respecto al tiempo para obtener v(t) y calcular la rapidez escalar |v(t)| = sqrt(vx² + vy² + vz²).",
            "Paso 3: Derivar v(t) respecto al tiempo para obtener el vector aceleración total a(t) y su módulo |a(t)|.",
            "Paso 4: Calcular la aceleración tangencial a_t = (v · a) / |v| y la aceleración normal a_n = sqrt(|a|² - a_t²).",
            "Paso 5: Despejar el radio de curvatura rho = |v|² / a_n.",
            "Regla Tipler: En la cúspide de un proyectil vy = 0, luego a_t = 0 y toda la aceleración es normal (a_n = g)."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 1): Triedro Intrínseco y Curvatura en Tiro Parabólico",
            "problemStatement": "Una partícula en el plano vertical describe un movimiento dado por r(t) = (6.0 t) i + (20.0 t - 5.0 t²) j en unidades SI (t en segundos, r en metros). Para el instante t = 2.0 s: a) Calcule v(2) y a(2); b) Determine la aceleración tangencial a_t y la aceleración normal a_n; c) Calcule el radio de curvatura rho de la trayectoria en dicho punto.",
            "deductiveSteps": [
                  "Paso 1: Derivamos r(t): v_x(t) = 6.0 m/s; v_y(t) = 20.0 - 10.0 t m/s -> v(t) = 6.0 i + (20.0 - 10.0 t) j.",
                  "Paso 2: Evaluamos en t = 2.0 s: v_x(2) = 6.0 m/s; v_y(2) = 20.0 - 20.0 = 0 m/s. Rapidez |v(2)| = 6.0 m/s (la partícula cruza exactamente el vértice superior de la parábola).",
                  "Paso 3: Derivamos v(t): a(t) = 0 i - 10.0 j m/s² constante, con módulo |a(2)| = 10.0 m/s².",
                  "Paso 4: Aceleración tangencial a_t = (v · a)/|v| = (6.0·0 + 0·(-10.0))/6.0 = 0 m/s².",
                  "Paso 5: Aceleración normal a_n = sqrt(|a|² - a_t²) = sqrt(10.0² - 0²) = 10.0 m/s².",
                  "Paso 6: Radio de curvatura rho = |v|² / a_n = (6.0)² / 10.0 = 3.6 metros."
            ],
            "finalResult": "En la cúspide la velocidad es horizontal pura (6.0 i m/s), a_t = 0, a_n = 10.0 m/s² y ρ = 3.6 m."
      },
      {
            "title": "Problema 3.34 [SSM] Tipler Solutions Manual: Manguera de Jardín con Desnivel Inicial",
            "problemStatement": "Se sostiene la boquilla de una manguera a y₀ = 1.0 m del suelo con inclinación θ₀ = 45° logrando un alcance horizontal R = 4.0 m (y = 0 en el impacto). Usando g = 9.81 m/s², halle la rapidez de salida v₀ del agua (Tipler Cap. 3, Prob. 3.34).",
            "deductiveSteps": [
                  "Planteamiento: Eliminamos t usando x = (v₀ cosθ₀) t => t = R / (v₀ cosθ₀) y sustituimos en y = y₀ + (v₀ senθ₀) t - (1/2)gt².",
                  "Paso 1: Con y = 0 y θ₀ = 45° (tan 45° = 1, cos² 45° = 0.5): 0 = 1.0 + R(1) - g R² / (2 v₀² · 0.5) = 1.0 + 4.0 - g R² / v₀².",
                  "Paso 2: Despejamos v₀² = g R² / (R + y₀) = (9.81 m/s²)(4.0 m)² / (4.0 m + 1.0 m) = 156.96 / 5.0 = 31.39 m²/s².",
                  "Comprobación: v₀ = sqrt(31.39) ≈ 5.6 m/s (≈ 12.5 mph), consistente con un chorro doméstico real."
            ],
            "finalResult": "v₀ ≈ 5.6 m/s."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de afirmar que la rapidez o la aceleración son cero en la cúspide",
            "correction": "En la cúspide solo se anula v_y = 0; v_x se conserva y la aceleración sigue valiendo g hacia abajo."
      },
      {
            "trap": "Trampa de calcular a_t sin dividir entre |v|",
            "correction": "a_t = (v · a) / |v| lleva |v| en el denominador para conservar unidades de aceleración (m/s²)."
      },
      {
            "trap": "Confundir distancia recorrida con desplazamiento neto (Tipler Cap. 2)",
            "correction": "La magnitud del desplazamiento |Δr| es siempre menor o igual que la distancia total s recorrida por la trayectoria."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál es el significado físico de a_t frente a a_n en el triedro de Frenet-Serret?",
                  "back": "a_t = d|v|/dt mide el cambio de la rapidez escalar; a_n = v²/ρ mide el cambio de dirección hacia el centro del círculo osculador."
            },
            {
                  "front": "¿Cómo se relacionan el desplazamiento y el área bajo curvas en Tipler Cap. 2.4?",
                  "back": "El área algebraica bajo la curva v_x(t) da el desplazamiento Δx = ∫ v_x dt, y bajo a_x(t) da Δv_x = ∫ a_x dt."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "v(t) = dr/dt",
                  "a_t vs a_n",
                  "Tiro Parabólico",
                  "Velocidad Relativa"
            ],
            "notes": [
                  "1. Rapidez media = distancia/tiempo; Velocidad media = Δr/Δt.",
                  "2. Proyectiles: ejes x (a=0) e y (a=-g) son independientes.",
                  "3. a_t = (v·a)/|v|; a_n = sqrt(|a|² - a_t²); ρ = |v|²/a_n.",
                  "4. Velocidad relativa: v_pB = v_pA + v_AB."
            ],
            "summary": "Cinemática vectorial de Tipler Cap. 2–3 y descomposición intrínseca de trayectorias en ℝ³."
      },
      "conceptMapNodes": "Cinemática Vectorial (Cap. 2–3 Tipler)\n  ├── Integración 1D: ∫a dt = Δv | ∫v dt = Δx\n  ├── 2D/3D: Proyectiles (ax=0, ay=-g) | Velocidad Relativa v_pB = v_pA + v_AB\n  └── Frenet-Serret: Tangencial a_t = (v·a)/|v| | Normal a_n = v²/ρ"
},
    "generatedQuestions": [
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Cinemática Vectorial en ℝ³",
            "tipo": "opcion_multiple",
            "pregunta": "Una partícula se desplaza con vector de posición $\\vec{r}(t) = 3t^2 \\hat{i} + (2t - 5)\\hat{j} + 4\\cos(2t)\\hat{k}$ (en unidades SI). ¿Cuál es la magnitud de su aceleración en el instante $t = 0\\,\\mathrm{s}$?",
            "opciones": [
                  "$\\sqrt{6^2 + (-16)^2} = \\sqrt{292} \\approx 17.09\\,\\mathrm{m/s^2}$",
                  "$6.0\\,\\mathrm{m/s^2}$",
                  "$16.0\\,\\mathrm{m/s^2}$",
                  "$\\sqrt{36 + 4} = \\sqrt{40}\\,\\mathrm{m/s^2}$"
            ],
            "correcta": "$\\sqrt{6^2 + (-16)^2} = \\sqrt{292} \\approx 17.09\\,\\mathrm{m/s^2}$",
            "justificacion": "**Resolución:** $\\vec{v}(t) = 6t\\hat{i} + 2\\hat{j} - 8\\sin(2t)\\hat{k}$ y $\\vec{a}(t) = 6\\hat{i} - 16\\cos(2t)\\hat{k}$. En $t=0$: $\\vec{a}(0) = 6\\hat{i} - 16\\hat{k}$, luego $|\\vec{a}(0)| = \\sqrt{36 + 256} = \\sqrt{292} \\approx 17.09\\,\\mathrm{m/s^2}$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Componentes Intrínsecas en la Cúspide Parabólica",
            "tipo": "opcion_multiple",
            "pregunta": "Un proyectil se dispara con velocidad inicial $\\vec{v}_0 = 20\\hat{i} + 30\\hat{j}\\,\\mathrm{m/s}$. En el punto más alto de su trayectoria, ¿cuáles son los valores de su aceleración tangencial $a_t$ y aceleración normal $a_n$ (tomando $g = 9.8\\,\\mathrm{m/s^2}$)?",
            "opciones": [
                  "$a_t = 0\\,\\mathrm{m/s^2}$ y $a_n = 9.8\\,\\mathrm{m/s^2}$",
                  "$a_t = 9.8\\,\\mathrm{m/s^2}$ y $a_n = 0\\,\\mathrm{m/s^2}$",
                  "$a_t = 4.9\\,\\mathrm{m/s^2}$ y $a_n = 4.9\\,\\mathrm{m/s^2}$",
                  "$a_t = 0\\,\\mathrm{m/s^2}$ y $a_n = 0\\,\\mathrm{m/s^2}$"
            ],
            "correcta": "$a_t = 0\\,\\mathrm{m/s^2}$ y $a_n = 9.8\\,\\mathrm{m/s^2}$",
            "justificacion": "**Resolución:** En el ápice $v_y=0$, luego $\\vec{v}=20\\hat{i}$ es perpendicular a $\\vec{g}=-9.8\\hat{j}$. Por ello $a_t = (\\vec{v}\\cdot\\vec{a})/|\\vec{v}| = 0$ y toda la gravedad curva la trayectoria: $a_n = 9.8\\,\\mathrm{m/s^2}$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Radio de Curvatura de Trayectorias",
            "tipo": "opcion_multiple",
            "pregunta": "Una partícula describe una trayectoria curva con rapidez constante de $12\\,\\mathrm{m/s}$. Si en cierto punto experimenta una aceleración total de $4.0\\,\\mathrm{m/s^2}$, ¿cuál es el radio de curvatura $\\rho$ de la curva en dicho punto?",
            "opciones": [
                  "$36.0\\,\\mathrm{m}$",
                  "$3.0\\,\\mathrm{m}$",
                  "$48.0\\,\\mathrm{m}$",
                  "$144.0\\,\\mathrm{m}$"
            ],
            "correcta": "$36.0\\,\\mathrm{m}$",
            "justificacion": "**Resolución:** Rapidez constante implica $a_t = 0$, luego $a_n = 4.0\\,\\mathrm{m/s^2}$ y $\\rho = v^2/a_n = 144/4.0 = 36.0\\,\\mathrm{m}$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Velocidad Media vs Rapidez Media (Tipler Cap. 2)",
            "tipo": "opcion_multiple",
            "pregunta": "Un objeto se lanza verticalmente hacia arriba desde el suelo hasta una altura máxima $H$ y regresa al mismo punto tras un tiempo de vuelo total $T$ (sin roce). ¿Cuáles son su velocidad media y su rapidez media en el viaje completo?",
            "opciones": [
                  "Velocidad media $= 0$ y rapidez media $= \\frac{2H}{T}$",
                  "Velocidad media $= \\frac{H}{T}$ y rapidez media $= 0$",
                  "Ambas valen $\\frac{H}{2T}$",
                  "Velocidad media $= \\frac{2H}{T}$ y rapidez media $= 0$"
            ],
            "correcta": "Velocidad media $= 0$ y rapidez media $= \\frac{2H}{T}$",
            "justificacion": "**Resolución (SM Tipler Cap. 2, Probs. 1–2):** El desplazamiento neto de ida y vuelta es $\\Delta y = 0$, luego $\\vec{v}_{\\mathrm{m}} = 0$. En cambio, la distancia total recorrida es $H + H = 2H$, por lo que la rapidez media vale $2H/T$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-kinematics"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-kinematics"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-kinematics"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-kinematics"],
  },
  {
    "id": "santiago-fis1-dynamics-guide",
    "evaluationEventId": "santiago-fis1-parcial-2",
    "guideMetadata": {
      "title": "Física I · Cap. 4–5 Tipler: Leyes de Newton, DCL, Rozamiento, Arrastre y Centro de Masas",
      "area": "Física I · Escuela de Física (UCV Ciencias)",
      "summary": "Leyes de Newton en Tipler Vol. 1A (Cap. 4–5, pp. 93–172), fuerza elástica de Hooke, fricción estática/cinética/rodadura, dinámica curvilínea, arrastre, integración de Euler y movimiento del centro de masas."
},
    "phenomenonAndTheory": "### CAPÍTULO 4 (Tipler Vol. 1A, pp. 93–126) · Leyes de Newton y Diagramas de Cuerpo Libre\n\n• **Sistemas Inerciales y Ley de Inercia (Secc. 4.1):** Todo cuerpo mantiene su estado de reposo o MRU a menos que actúe sobre él una fuerza externa neta no nula en un marco inercial.\n\n• **Segunda y Tercera Ley de Newton (Ecs. 4.1, 4.4, 4.8):** La masa es una propiedad intrínseca de resistencia a la aceleración ($\\sum \\vec{F}_{\\mathrm{ext}} = m\\vec{a}$), mientras el peso $\\vec{F}_g = m\\vec{g}$ depende del campo gravitatorio local. Toda interacción ocurre en pares acción-reacción $\\vec{F}_{BA} = -\\vec{F}_{AB}$ aplicados sobre **cuerpos distintos** (nunca se cancelan dentro de un mismo DCL). Las fuerzas de contacto incluyen normal, cuerdas ideales y muelles ideales bajo Ley de Hooke $F_x = -k\\Delta x$.\n\n### CAPÍTULO 5 (Tipler Vol. 1A, pp. 127–172) · Rozamiento, Curvas, Arrastre y Centro de Masas\n\n• **Fricción Seca de Coulomb (Ecs. 5.2–5.4):** La fricción estática se autoajusta desde $0$ hasta su límite crítico $f_e \\le \\mu_e F_n$; una vez que comienza el deslizamiento actúa la fricción cinética constante $f_c = \\mu_c F_n$ (con $\\mu_c < \\mu_e$). En un plano inclinado el bloque desliza si $\\tan\\theta > \\mu_e$.\n\n• **Trayectorias Curvas y Fuerzas de Arrastre (Secc. 5.2–5.3):** En una curva horizontal plana la aceleración centrípeta la provee el roce estático ($v_{\\max} = \\sqrt{\\mu_e g R}$), reduciéndose al factor $\\sqrt{1/4} = 0.50$ si $\\mu_e$ cae a la cuarta parte sobre hielo (Tipler Prob. 5.5). En caída en un fluido, la fuerza de arrastre crece con la rapidez hasta igualar al peso y alcanzar la **velocidad límite** ($a = 0$).\n\n• **Centro de Masas y Sistemas de Partículas (Secc. 5.5, Ecs. 5.15–5.23):** El centro de masas $\\vec{R}_{\\mathrm{cm}} = \\frac{1}{M}\\sum m_i \\vec{r}_i$ (o $\\frac{1}{M}\\int \\vec{r}\\,dm$) obedece $\\vec{F}_{\\mathrm{neta\\,ext}} = M\\vec{a}_{\\mathrm{cm}}$ como si toda la masa estuviese concentrada en él. Las fuerzas internas se cancelan por pares.",
    "glossary": [
      {
            "term": "Diagrama de Cuerpo Libre (DCL)",
            "symbolOrUnit": "\\text{Aislamiento vectorial}",
            "definition": "Representación gráfica donde se aísla un único cuerpo y se dibujan todas las fuerzas externas reales ejercidas sobre él."
      },
      {
            "term": "Fuerza Normal (N o F_n)",
            "symbolOrUnit": "\\vec{N} \\perp \\text{superficie}",
            "definition": "Fuerza de contacto electromagnética perpendicular ejercida por una superficie rígida."
      },
      {
            "term": "Fricción Estática Máxima",
            "symbolOrUnit": "f_{s,\\max} = \\mu_s N",
            "definition": "Límite superior de la fuerza de rozamiento estático que el plano puede ejercer antes del deslizamiento inminente."
      },
      {
            "term": "Fricción Cinética (f_k)",
            "symbolOrUnit": "f_k = \\mu_k N \\quad (\\mu_k < \\mu_s)",
            "definition": "Fuerza de rozamiento constante opuesta al deslizamiento relativo efectivo entre superficies en contacto."
      },
      {
            "term": "Centro de Masas (CM)",
            "symbolOrUnit": "\\vec{R}_{\\mathrm{cm}} = \\frac{1}{M}\\int \\vec{r}\\,dm",
            "definition": "Punto ponderado por masa cuya aceleración depende únicamente de la resultante de fuerzas externas netas sobre todo el sistema."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Segunda Ley de Newton Vectorial",
                  "latex": "\\sum \\vec{F} = m\\vec{a} \\iff \\sum F_x = m a_x, \\quad \\sum F_y = m a_y",
                  "application": "Planteamiento escalar del balance dinámico en ejes cartesianos adaptados."
            },
            {
                  "name": "Condición de Deslizamiento en Plano Inclinado",
                  "latex": "\\tan \\theta_c = \\mu_s",
                  "application": "El bloque desliza espontáneamente si el ángulo de inclinación supera al ángulo crítico de fricción."
            },
            {
                  "name": "Fuerza Centrípeta y Rapidez Crítica en Curva",
                  "latex": "\\sum F_{\\mathrm{radial}} = m \\frac{v^2}{R}, \\quad v_{\\max,\\,\\mathrm{plana}} = \\sqrt{\\mu_s g R}",
                  "application": "Fuerza neta radial que curva la trayectoria sin derrapar."
            },
            {
                  "name": "Segunda Ley para el Centro de Masas (Tipler 5.23)",
                  "latex": "\\sum \\vec{F}_{\\mathrm{ext}} = M \\vec{a}_{\\mathrm{cm}}",
                  "application": "Análisis directo de sistemas acoplados, explosiones internas o cuerpos continuos."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Aislar cada cuerpo del sistema y dibujar un DCL independiente.",
            "Paso 2: Alinear el eje x con la dirección prevista de la aceleración.",
            "Paso 3: En planos inclinados, proyectar P_x = mg sen(θ) y P_y = mg cos(θ) (¡nunca asumir N = mg!).",
            "Paso 4: En sistemas acoplados (poleas/bloques en contacto), escribir ΣF = m_i a para cada bloque y sumar ecuaciones para eliminar tensiones/normales internas (ver Prob. 4.38 y 5.43 Tipler SM)."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 2): Bloque en Plano Inclinado con Fricción Estática y Cinética",
            "problemStatement": "Un bloque de masa m = 5.0 kg descansa sobre un plano inclinado a θ = 30.0°. Los coeficientes de fricción son μ_s = 0.40 y μ_k = 0.25. a) Determine si desliza espontáneamente; b) Calcule su aceleración cuesta abajo (g = 9.8 m/s²).",
            "deductiveSteps": [
                  "Paso 1: Eje +x cuesta abajo, eje +y saliendo perpendicularmente del plano.",
                  "Paso 2: Descomponemos el peso: P_x = 5.0·9.8·sen(30°) = 24.5 N; N = P_y = 5.0·9.8·cos(30°) = 42.44 N.",
                  "Paso 3: Fricción estática máxima: f_s,max = μ_s N = 0.40·42.44 = 16.98 N. Como P_x (24.5 N) > f_s,max (16.98 N) —o equivalentemente tan(30°) = 0.577 > 0.40— el bloque desliza.",
                  "Paso 4: En movimiento rige la cinética: f_k = μ_k N = 0.25·42.44 = 10.61 N.",
                  "Paso 5: ΣF_x = P_x - f_k = ma => 24.5 - 10.61 = 5.0 a => a = 13.89 / 5.0 = 2.78 m/s²."
            ],
            "finalResult": "Desliza espontáneamente con aceleración a = 2.78 m/s² cuesta abajo."
      },
      {
            "title": "Problema 5.43 [SSM] Tipler Solutions Manual: Bloque en Plano Inclinado Acoplado a Masa Colgante",
            "problemStatement": "Un bloque m₁ = 250 g (0.250 kg) sobre un plano inclinado θ = 30° con μ_k = 0.100 está unido por cuerda y polea ideales a una masa colgante m₂ = 200 g (0.200 kg). Calcule la rapidez del sistema cuando m₂ ha descendido Δy = 0.300 m desde el reposo (g = 9.81 m/s²).",
            "deductiveSteps": [
                  "Planteamiento: Tomamos +x subiendo por el plano para m₁ y hacia abajo para m₂ (asumiendo m₂g > m₁g sen 30° + f_k).",
                  "Paso 1 (Ecuación de m₁): T - m₁g sen 30° - μ_k m₁g cos 30° = m₁ a. Aquí m₁g sen 30° = 0.250·9.81·0.5 = 1.226 N y f_k = 0.100·0.250·9.81·0.866 = 0.212 N.",
                  "Paso 2 (Ecuación de m₂): m₂g - T = m₂ a, con m₂g = 0.200·9.81 = 1.962 N.",
                  "Paso 3 (Suma eliminando T): a = (1.962 - 1.226 - 0.212) / (0.250 + 0.200) = 0.524 / 0.450 = 1.164 m/s².",
                  "Comprobación cinemática: v² = 2 a Δy = 2(1.164)(0.300) = 0.698 -> v ≈ 0.836 m/s."
            ],
            "finalResult": "a = 1.16 m/s²; rapidez tras descender 30.0 cm: v ≈ 0.84 m/s."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de usar fricción estática cuando ya está deslizando",
            "correction": "Una vez roto el reposo actúa estrictamente f_k = μ_k N (< μ_s N)."
      },
      {
            "trap": "Trampa de asumir N = mg en planos inclinados o con fuerzas oblicuas",
            "correction": "La Normal N surge siempre del equilibrio en la dirección perpendicular al contacto (ΣF_perp = 0)."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál es la condición geométrica para que un bloque en plano inclinado rompa el reposo solo por gravedad?",
                  "back": "tan(θ) > μ_s (independiente de la masa del bloque)."
            },
            {
                  "front": "Si el coeficiente de fricción en una carretera helada se reduce a 1/4 del de un día seco, ¿en qué porcentaje se reduce la rapidez máxima segura v_max en una curva plana?",
                  "back": "Como v_max = √(μ_s g R), al reducirse μ_s a 1/4, v_max se reduce a √(1/4) = 1/2 (50% del valor seco; Tipler Cap. 5, Prob. 5)."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "DCL",
                  "Segunda Ley de Newton",
                  "tan(θ_c) = μ_s",
                  "Curvas y CM"
            ],
            "notes": [
                  "1. DCL individual para cada masa; acción y reacción nunca van en el mismo DCL.",
                  "2. Alinear ejes con la aceleración.",
                  "3. En curva horizontal: μ_s m g ≥ m v² / R.",
                  "4. ΣF_ext = M a_cm gobierna sistemas compuestos."
            ],
            "summary": "Dinámica newtoniana clásica de Tipler Cap. 4–5: planos con fricción, sistemas acoplados, trayectorias curvas y centro de masas."
      },
      "conceptMapNodes": "Dinámica y Leyes de Newton (Cap. 4–5 Tipler)\n  ├── DCL: Aislamiento por cuerpo | Pares acción-reacción en cuerpos distintos\n  ├── Fricción: Estática f_s <= μ_s N | Cinética f_k = μ_k N | Curvas v <= sqrt(μ_s g R)\n  └── Sistemas: ΣF_ext = M a_cm | Arrastre -> velocidad límite"
},
    "generatedQuestions": [
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Dinámica de Fricción en Plano Inclinado",
            "tipo": "opcion_multiple",
            "pregunta": "Un bloque de masa $m = 5.0\\,\\mathrm{kg}$ reposa sobre un plano inclinado a $\\theta = 30^\\circ$ con $\\mu_s = 0.40$ y $\\mu_k = 0.25$. ¿Deslizará espontáneamente?",
            "opciones": [
                  "Sí desliza, porque $\\tan(30^\\circ) \\approx 0.577 > \\mu_s = 0.40$",
                  "No desliza, permanece en equilibrio estático",
                  "Desliza hacia arriba por reacción normal",
                  "Depende del valor numérico de su masa $m$"
            ],
            "correcta": "Sí desliza, porque $\\tan(30^\\circ) \\approx 0.577 > \\mu_s = 0.40$",
            "justificacion": "**Resolución:** El ángulo crítico cumple $\\tan\\theta_c = \\mu_s = 0.40 \\implies \\theta_c \\approx 21.8^\\circ < 30^\\circ$, independiente de la masa $m$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Aceleración de Bloque en Plano Rugoso",
            "tipo": "opcion_multiple",
            "pregunta": "Con los datos anteriores ($m = 5.0\\,\\mathrm{kg}$, $\\theta = 30^\\circ$, $\\mu_k = 0.25$ y $g = 9.8\\,\\mathrm{m/s^2}$), ¿cuál es su aceleración cuesta abajo tras iniciar el deslizamiento?",
            "opciones": [
                  "$a = g(\\operatorname{sen} 30^\\circ - \\mu_k \\cos 30^\\circ) \\approx 2.78\\,\\mathrm{m/s^2}$",
                  "$a = 4.90\\,\\mathrm{m/s^2}$",
                  "$a = 9.80\\,\\mathrm{m/s^2}$",
                  "$a = 1.25\\,\\mathrm{m/s^2}$"
            ],
            "correcta": "$a = g(\\operatorname{sen} 30^\\circ - \\mu_k \\cos 30^\\circ) \\approx 2.78\\,\\mathrm{m/s^2}$",
            "justificacion": "**Resolución:** $a = 9.8(0.50 - 0.25 \\times 0.8660) = 9.8(0.2835) \\approx 2.78\\,\\mathrm{m/s^2}$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Tercera Ley de Newton y Pares de Acción-Reacción",
            "tipo": "opcion_multiple",
            "pregunta": "Un caballo tira de un carro con $500\\,\\mathrm{N}$ y el carro ejerce sobre el caballo una reacción opuesta de $500\\,\\mathrm{N}$. ¿Por qué logra acelerar el conjunto?",
            "opciones": [
                  "Porque acción y reacción actúan sobre cuerpos distintos; el caballo acelera porque el suelo empuja sus cascos con fricción mayor a $500\\,\\mathrm{N}$",
                  "Porque la fuerza del caballo actúa antes en el tiempo",
                  "Porque la masa del caballo es mayor que la del carro",
                  "Porque la Tercera Ley solo aplica en reposo"
            ],
            "correcta": "Porque acción y reacción actúan sobre cuerpos distintos; el caballo acelera porque el suelo empuja sus cascos con fricción mayor a $500\\,\\mathrm{N}$",
            "justificacion": "**Resolución (Tipler Cap. 4):** Las fuerzas internas del par acción-reacción jamás actúan en el mismo DCL; la aceleración del sistema depende de las fuerzas externas que el piso ejerce sobre ambos cuerpos."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Dinámica Circular con Rozamiento (Tipler Cap. 5, Prob. 5)",
            "tipo": "opcion_multiple",
            "pregunta": "En un día helado de invierno, el coeficiente de rozamiento estático $\\mu_s$ entre neumáticos y calzada cae a la cuarta parte ($0.25\\mu_s$) de su valor en seco. ¿Cómo cambia la velocidad máxima segura para tomar una curva plana de radio $R$?",
            "opciones": [
                  "Se reduce al $50\\%$ de su valor en día seco ($v_{\\max} \\propto \\sqrt{\\mu_s}$)",
                  "Se reduce al $25\\%$ de su valor en día seco",
                  "Se reduce al $71\\%$ de su valor en día seco",
                  "Depende de la masa del automóvil"
            ],
            "correcta": "Se reduce al $50\\%$ de su valor en día seco ($v_{\\max} \\propto \\sqrt{\\mu_s}$)",
            "justificacion": "**Resolución (Tipler Cap. 5, Prob. Conceptual 5):** $\\mu_s m g = m v_{\\max}^2 / R \\implies v_{\\max} = \\sqrt{\\mu_s g R}$. Si $\\mu_s' = \\mu_s/4$, entonces $v_{\\max}' = \\sqrt{1/4}\\,v_{\\max} = 0.50\\,v_{\\max}$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-dynamics"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-dynamics"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-dynamics"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-dynamics"],
  },
  {
    "id": "santiago-fis1-energy-guide",
    "evaluationEventId": "santiago-fis1-parcial-3",
    "guideMetadata": {
      "title": "Física I · Cap. 6–7 Tipler: Trabajo de Fuerzas Variables, Fuerzas Vivas y Conservación de Energía",
      "area": "Física I · Escuela de Física (UCV Ciencias)",
      "summary": "Integral de línea del trabajo en Tipler Vol. 1A (Cap. 6–7, pp. 173–246), producto escalar y potencia, curvas U(x) de equilibrio estable/inestable, y disipación térmica por rozamiento."
},
    "phenomenonAndTheory": "### CAPÍTULO 6 (Tipler Vol. 1A, pp. 173–200) · Trabajo, Producto Escalar y Potencia\n\n• **Trabajo como Integral de Línea (Ecs. 6.1–6.4):** Para una fuerza variable en una trayectoria curva, $W = \\int_1^2 \\vec{F}\\cdot d\\vec{\\ell}$ (área bajo la curva $F_x(x)$ en 1D). Las fuerzas perpendiculares al desplazamiento (normal, tensión en péndulo simple) realizan trabajo **estrictamente nulo**. La potencia instantánea mide la rapidez de transferencia energética: $P = dW/dt = \\vec{F}\\cdot\\vec{v}$.\n\n• **Teorema Trabajo–Energía Cinética (Fuerzas Vivas):** El trabajo neto de **todas** las fuerzas iguala la variación de energía cinética: $W_{\\mathrm{total}} = \\Delta K = \\frac{1}{2}mv_f^2 - \\frac{1}{2}mv_i^2$. En sistemas extendidos no puntuales, la relación trabajo del centro de masas es $\\int \\vec{F}_{\\mathrm{neta\\,ext}}\\cdot d\\vec{\\ell}_{\\mathrm{cm}} = \\Delta K_{\\mathrm{tras}}$.\n\n### CAPÍTULO 7 (Tipler Vol. 1A, pp. 201–246) · Energía Potencial, Equilibrio en U(x) y Disipación\n\n• **Fuerzas Conservativas y Curvas de Potencial (Ecs. 7.1, 7.13):** Una fuerza es conservativa si $\\oint \\vec{F}\\cdot d\\vec{\\ell} = 0$, lo que permite definir una función escalar $U(x)$ con $F_x = -dU/dx$. En un gráfico $U(x)$: los mínimos locales corresponden a **equilibrio estable** ($d^2U/dx^2 > 0$) y los máximos locales a **equilibrio inestable**.\n\n• **Balance Energético Global con Fricción (Ecs. 7.10, 7.16, 7.24):** Cuando actúan fuerzas externas o roce cinético deslizante a lo largo de un desplazamiento relativo $s_{\\mathrm{rel}}$, la energía mecánica total $E_{\\mathrm{mec}} = K + U_g + U_e$ cambia según $W_{\\mathrm{ext}} = \\Delta E_{\\mathrm{mec}} + \\Delta E_{\\mathrm{térm}}$, donde $\\Delta E_{\\mathrm{térm}} = f_c s_{\\mathrm{rel}} > 0$ (es decir, $W_{\\mathrm{nc}} = -f_c s_{\\mathrm{rel}}$).\n\n> **Estrategia Tipler Cap. 7:** La conservación de la energía relaciona posiciones y rapideces sin necesitar la trayectoria intermedia ni el tiempo; es la herramienta más rápida tras los diagramas de fuerzas.",
    "glossary": [
      {
            "term": "Trabajo Mecánico (W)",
            "symbolOrUnit": "W = \\int_{A}^{B} \\vec{F} \\cdot d\\vec{\\ell} \\quad [\\mathrm{J}]",
            "definition": "Transferencia escalar de energía por la componente tangencial de una fuerza a lo largo de un desplazamiento."
      },
      {
            "term": "Potencia Instantánea (P)",
            "symbolOrUnit": "P = \\frac{dW}{dt} = \\vec{F}\\cdot\\vec{v} \\quad [\\mathrm{W} = \\mathrm{J/s}]",
            "definition": "Rapidez temporal con la que una fuerza transfiere trabajo mecánico."
      },
      {
            "term": "Fuerza Conservativa",
            "symbolOrUnit": "\\oint \\vec{F} \\cdot d\\vec{\\ell} = 0 \\iff F_x = -\\frac{dU}{dx}",
            "definition": "Fuerza cuyo trabajo depende solo de las posiciones inicial y final y admite energía potencial asociada."
      },
      {
            "term": "Disipación Térmica por Roce",
            "symbolOrUnit": "\\Delta E_{\\mathrm{térm}} = f_k s_{\\mathrm{rel}} = -W_{\\mathrm{nc}}",
            "definition": "Incremento de energía interna térmica producido por fuerzas de fricción cinética sobre un desplazamiento relativo."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Teorema de las Fuerzas Vivas",
                  "latex": "W_{\\mathrm{neto}} = \\Delta K = \\frac{1}{2}m v_f^2 - \\frac{1}{2}m v_i^2",
                  "application": "Relaciona el trabajo total de todas las fuerzas con el cambio en la rapidez escalar."
            },
            {
                  "name": "Energía Potencial y Equilibrio (Tipler 7.1, 7.13)",
                  "latex": "U(x) - U(x_0) = -\\int_{x_0}^x F(x')\\, dx', \\qquad F_x = -\\frac{dU}{dx}",
                  "application": "Determinar U(x) a partir de F(x) e identificar puntos de equilibrio estable (mínimos de U)."
            },
            {
                  "name": "Balance con Fuerzas No Conservativas y Resortes",
                  "latex": "\\frac{1}{2}mv_i^2 + mgh_i + \\frac{1}{2}kx_i^2 + W_{\\mathrm{nc}} = \\frac{1}{2}mv_f^2 + mgh_f + \\frac{1}{2}kx_f^2",
                  "application": "Ecuación maestra para pistas curvas combinadas con rampas, resortes y tramos rugosos."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Definir claramente el sistema (Tierra + bloque + resorte) para que gravedad y elasticidad sean internas conservativas.",
            "Paso 2: Fijar referencia h = 0 en el punto más bajo de interés y x = 0 en la longitud natural del resorte.",
            "Paso 3: Escribir K_i + U_i + W_nc = K_f + U_f con W_nc = -f_k d en tramos rugosos.",
            "Paso 4: En gráficas F_x(x) o U(x), recordar: W = área bajo F_x(x) y F_x = -pendiente de U(x)."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 3): Pista con Rampa Curva, Tramo Rugoso y Resorte",
            "problemStatement": "Un bloque m = 2.0 kg parte del reposo desde altura h = 5.0 m por una rampa curva lisa. Luego cruza un tramo horizontal rugoso de longitud d = 8.0 m (μ_k = 0.25) y comprime un resorte ideal k = 400 N/m. Calcule v al pie de la rampa, energía disipada y compresión máxima x_max (g = 9.8 m/s²).",
            "deductiveSteps": [
                  "Paso 1: En la rampa lisa solo trabaja la gravedad: E_i = mgh = 2.0·9.8·5.0 = 98.0 J => v_base = sqrt(2·98/2) ≈ 9.90 m/s.",
                  "Paso 2: Fricción en el tramo plano: f_k = μ_k mg = 0.25·2.0·9.8 = 4.9 N => W_nc = -f_k d = -4.9·8.0 = -39.2 J.",
                  "Paso 3: Energía remanente al impactar el resorte: E_C = 98.0 - 39.2 = 58.8 J.",
                  "Paso 4: En compresión máxima v = 0 => (1/2)k x_max² = 58.8 => 200 x_max² = 58.8 => x_max = sqrt(0.294) ≈ 0.542 m."
            ],
            "finalResult": "v_base ≈ 9.90 m/s; pérdida térmica = 39.2 J; compresión máxima x_max ≈ 54.2 cm."
      },
      {
            "title": "Problema 7.39 [SSM] Tipler Solutions Manual: Bloque Descendiendo por Rampa Lisa hacia Resorte",
            "problemStatement": "Un bloque de 3.00 kg se suelta desde el reposo a h = 5.00 m en una rampa curva sin fricción y choca abajo con un resorte horizontal de constante k = 400 N/m. Calcule la compresión máxima x del resorte (g = 9.81 m/s²).",
            "deductiveSteps": [
                  "Planteamiento: Sistema Tierra-bloque-resorte cerrado sin fricción (W_ext = 0, ΔE_mec = 0).",
                  "Paso 1: Estado inicial (reposo a h = 5.00 m, resorte sin comprimir): K_i = 0, U_gi = mgh = 3.00·9.81·5.00 = 147.15 J, U_ei = 0.",
                  "Paso 2: Estado final (reposo instantáneo en compresión máxima, h = 0): K_f = 0, U_gf = 0, U_ef = (1/2) k x².",
                  "Paso 3: Igualamos E_i = E_f: (1/2)(400) x² = 147.15 => 200 x² = 147.15 => x = sqrt(0.73575) ≈ 0.858 m.",
                  "Comprobación: Si no hubiera roce, al descomprimirse el resorte devolverá el bloque exactamente hasta h = 5.00 m."
            ],
            "finalResult": "Compresión máxima x = 0.858 m (85.8 cm)."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de olvidar el factor cuadrático en el estiramiento de resortes (Tipler 6.7 [SSM])",
            "correction": "El trabajo para estirar un resorte del punto x a 2x NO es igual al del origen a x: W(0->2x) = 4·W(0->x), luego el segundo tramo cuesta el TRIPLE de trabajo que el primero."
      },
      {
            "trap": "Trampa de signo en F = -dU/dx y W_nc",
            "correction": "La fuerza conservativa apunta hacia donde U decrece (F = -dU/dx), y la fricción cinética realiza trabajo negativo (W_nc < 0)."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál es la relación entre una fuerza conservativa F(x) y su función de energía potencial U(x)?",
                  "back": "F(x) = -dU/dx. En equilibrio dU/dx = 0; un mínimo local de U(x) es equilibrio estable."
            },
            {
                  "front": "Dos piedras idénticas se lanzan desde igual altura y con igual rapidez inicial: una a +30° y otra horizontal. Neglecting air drag, ¿cuál llega al suelo con mayor rapidez?",
                  "back": "Llegan con exactamente la misma rapidez final (misma energía mecánica inicial y mismo descenso de altura), aunque en tiempos distintos (Tipler Cap. 7, Prob. 2)."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "W = ∫F·dl",
                  "Fuerzas Vivas",
                  "U(x) y equilibrio",
                  "Disipación térmica"
            ],
            "notes": [
                  "1. Fuerzas perpendiculares a la velocidad (normal, tensión de péndulo) hacen trabajo cero.",
                  "2. W_neto = ΔK vale siempre, haya o no fuerzas conservativas.",
                  "3. U(x) = -∫ F dx; máximos de U inestables, mínimos estables.",
                  "4. E_f - E_i = W_nc = -f_k s_rel."
            ],
            "summary": "Integración de trabajo mecánico, potencia y teoremas de conservación de energía según Tipler Cap. 6–7."
      },
      "conceptMapNodes": "Trabajo y Energía (Cap. 6–7 Tipler)\n  ├── Teorema de Fuerzas Vivas: W_neto = ΔK = 1/2 m vf² - 1/2 m vi²\n  ├── Conservativas: F = -dU/dx | Equilibrio estable (mínimo de U)\n  └── Disipación: E_mec,f - E_mec,i = -f_k · s_rel"
},
    "generatedQuestions": [
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Energía Potencial y Fuerza Conservativa",
            "tipo": "opcion_multiple",
            "pregunta": "Una fuerza conservativa unidimensional viene dada por $F(x) = -kx + 3\\beta x^2$. ¿Cuál es su energía potencial $U(x)$ tomando $U(0) = 0$?",
            "opciones": [
                  "$U(x) = \\frac{1}{2}kx^2 - \\beta x^3$",
                  "$U(x) = -\\frac{1}{2}kx^2 + \\beta x^3$",
                  "$U(x) = -kx + 6\\beta x$",
                  "$U(x) = kx^2 + 3\\beta x^3$"
            ],
            "correcta": "$U(x) = \\frac{1}{2}kx^2 - \\beta x^3$",
            "justificacion": "**Resolución:** $U(x) = -\\int_0^x (-kx' + 3\\beta x'^2)\\,dx' = \\frac{1}{2}kx^2 - \\beta x^3$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Teorema de las Fuerzas Vivas",
            "tipo": "opcion_multiple",
            "pregunta": "Una partícula de $m = 2.0\\,\\mathrm{kg}$ parte del reposo en $x = 0$ bajo la fuerza neta $F(x) = 6x\\,\\mathrm{N}$. ¿Cuál es su rapidez en $x = 3.0\\,\\mathrm{m}$?",
            "opciones": [
                  "$v = \\sqrt{27} \\approx 5.20\\,\\mathrm{m/s}$",
                  "$v = 18.0\\,\\mathrm{m/s}$",
                  "$v = 9.0\\,\\mathrm{m/s}$",
                  "$v = 3.0\\,\\mathrm{m/s}$"
            ],
            "correcta": "$v = \\sqrt{27} \\approx 5.20\\,\\mathrm{m/s}$",
            "justificacion": "**Resolución:** $W = \\int_0^3 6x\\,dx = 27.0\\,\\mathrm{J} = \\frac{1}{2}(2.0)v_f^2 \\implies v_f = \\sqrt{27} \\approx 5.20\\,\\mathrm{m/s}$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Pérdida de Energía Mecánica por Fricción",
            "tipo": "opcion_multiple",
            "pregunta": "Un bloque de $4.0\\,\\mathrm{kg}$ entra a una zona rugosa horizontal a $10.0\\,\\mathrm{m/s}$ y la fricción realiza sobre él un trabajo de $-150\\,\\mathrm{J}$. ¿Cuál es su rapidez final?",
            "opciones": [
                  "$v_f = 5.0\\,\\mathrm{m/s}$",
                  "$v_f = 0\\,\\mathrm{m/s}$",
                  "$v_f = 7.5\\,\\mathrm{m/s}$",
                  "$v_f = 2.5\\,\\mathrm{m/s}$"
            ],
            "correcta": "$v_f = 5.0\\,\\mathrm{m/s}$",
            "justificacion": "**Resolución:** $K_i = \\frac{1}{2}(4)(10)^2 = 200\\,\\mathrm{J} \\implies K_f = 200 - 150 = 50\\,\\mathrm{J} = 2 v_f^2 \\implies v_f = 5.0\\,\\mathrm{m/s}$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Trabajo en Resortes Ideales (Tipler Cap. 6, Prob. 8)",
            "tipo": "opcion_multiple",
            "pregunta": "Si se realiza un trabajo $W_1$ para estirar un resorte ideal una distancia de $2\\,\\mathrm{cm}$ desde su longitud natural, ¿cuál es el trabajo adicional $W_2$ necesario para estirarlo $2\\,\\mathrm{cm}$ más (de $2\\,\\mathrm{cm}$ a $4\\,\\mathrm{cm}$)?",
            "opciones": [
                  "$W_2 = 3 W_1$",
                  "$W_2 = W_1$",
                  "$W_2 = 2 W_1$",
                  "$W_2 = 4 W_1$"
            ],
            "correcta": "$W_2 = 3 W_1$",
            "justificacion": "**Resolución (Tipler Cap. 6):** $W_1 = \\frac{1}{2}k x_1^2$. Al duplicar el estiramiento a $2x_1$, la energía total almacenada pasa a $\\frac{1}{2}k(2x_1)^2 = 4 W_1$. Por tanto, el segundo tramo cuesta $4W_1 - W_1 = 3 W_1$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-energy"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-energy"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-energy"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-energy"],
  },
  {
    "id": "santiago-fis1-momentum-colisiones-guide",
    "evaluationEventId": "santiago-fis1-parcial-3",
    "guideMetadata": {
      "title": "Física I · Cap. 8 Tipler: Impulso, Momento Lineal, Colisiones 1D/2D y Sistemas de Masa Variable",
      "area": "Física I · Escuela de Física (UCV Ciencias)",
      "summary": "Conservación de la cantidad de movimiento p = mv en Tipler Vol. 1A (Cap. 8, pp. 247–288), teorema impulso-momento, colisiones elásticas e inelásticas, péndulo balístico, marco del centro de masas y propulsión de cohetes."
},
    "phenomenonAndTheory": "### CAPÍTULO 8 (Tipler Vol. 1A, pp. 247–288) · Momento Lineal e Impulso\n\n• **Cantidad de Movimiento y Segunda Ley en Sistemas (Ecs. 8.1–8.4):** Para una partícula $\\vec{p} = m\\vec{v}$ y su energía cinética es $K = p^2/(2m)$. Para un sistema de partículas, $\\vec{P}_{\\mathrm{sist}} = \\sum m_i \\vec{v}_i = M\\vec{v}_{\\mathrm{cm}}$ y $\\vec{F}_{\\mathrm{neta\\,ext}} = d\\vec{P}_{\\mathrm{sist}}/dt$. Si la fuerza externa neta es cero, $\\vec{P}_{\\mathrm{sist}}$ se conserva vectorialmente en todo instante.\n\n• **Teorema Impulso–Momento (Ecs. 8.9–8.13):** El impulso de una fuerza intensa de choque es $\\vec{I} = \\int_{t_i}^{t_f} \\vec{F}\\,dt = \\Delta\\vec{p}$, siendo la fuerza media $\\vec{F}_{\\mathrm{m}} = \\Delta\\vec{p}/\\Delta t$. Aumentar el tiempo de contacto $\\Delta t$ (airbags, colchonetas) reduce drásticamente el pico de fuerza impulsiva.\n\n### CAPÍTULO 8 (Secc. 8.2–8.5) · Colisiones, Coeficiente de Restitución y Cohetes\n\n• **Colisiones Elásticas vs Inelásticas (Ecs. 8.23–8.25):** En toda colisión aislada se conserva $\\vec{P}$, pero la energía cinética solo se conserva en choques **elásticos** ($e = 1$), donde la velocidad relativa de alejamiento iguala a la de aproximación: $v_{2f} - v_{1f} = -(v_{2i} - v_{1i})$. En choques **perfectamente inelásticos** ($e = 0$), los cuerpos quedan acoplados viajando a la velocidad común $\\vec{v}_{\\mathrm{cm}}$ y se disipa máxima energía interna ($K_{\\mathrm{sist}} = \\frac{1}{2}Mv_{\\mathrm{cm}}^2 + K_{\\mathrm{rel}}$, donde $K_{\\mathrm{rel}}$ se anula tras un choque perfectamente inelástico).\n\n• **Propulsión de Cohetes / Masa Variable (Ecs. 8.33–8.36):** La fuerza de empuje sobre un cohete que expulsa combustible con ritmo $R = |dM/dt|$ a velocidad relativa $\\vec{u}_{\\mathrm{ext}}$ vale $\\vec{F}_e = -R\\vec{u}_{\\mathrm{ext}}$, dando la ecuación de movimiento $M\\vec{g} - R\\vec{u}_{\\mathrm{ext}} = M\\,d\\vec{v}/dt$.\n\n> **Aviso Clave (Tipler Cap. 8):** Nunca apliques conservación de energía mecánica a través de una colisión inelástica (como un péndulo balístico): primero aplica conservación de $\\vec{P}$ durante el impacto instantáneo, y luego conservación de $E_{\\mathrm{mec}}$ durante el ascenso posterior.",
    "glossary": [
      {
            "term": "Momento Lineal (Cantidad de Movimiento)",
            "symbolOrUnit": "\\vec{p} = m\\vec{v} \\quad [\\mathrm{kg\\cdot m/s}]",
            "definition": "Magnitud vectorial proporcional a la masa y velocidad de la partícula; se conserva siempre que la fuerza externa neta sea nula."
      },
      {
            "term": "Impulso Mecánico (I)",
            "symbolOrUnit": "\\vec{I} = \\int_{t_i}^{t_f} \\vec{F}\\,dt = \\Delta\\vec{p} \\quad [\\mathrm{N\\cdot s}]",
            "definition": "Integral temporal de la fuerza neta durante una interacción breve; igual al cambio total de momento lineal."
      },
      {
            "term": "Coeficiente de Restitución (e)",
            "symbolOrUnit": "e = \\frac{v_{2f} - v_{1f}}{v_{1i} - v_{2i}} \\in [0, 1]",
            "definition": "Razón adimensional entre la rapidez relativa de alejamiento post-choque y la de aproximación pre-choque (1 elástico, 0 perfectamente inelástico)."
      },
      {
            "term": "Empuje de Masa Variable",
            "symbolOrUnit": "F_e = |dM/dt|\\,u_{\\mathrm{ext}}",
            "definition": "Fuerza propulsora generada al eyectar masa hacia atrás con rapidez de escape u_ext sin necesidad de empujar contra aire externo."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Conservación Vectorial de Momentum y Energía Cinética del CM (Tipler 8.3, 8.7)",
                  "latex": "\\sum \\vec{p}_{i,\\mathrm{antes}} = \\sum \\vec{p}_{i,\\mathrm{después}} = M\\vec{v}_{\\mathrm{cm}}, \\qquad K_{\\mathrm{rel}} = K - \\frac{1}{2}Mv_{\\mathrm{cm}}^2",
                  "application": "Válida para cualquier colisión libre de fuerzas externas netas en 1D, 2D o 3D."
            },
            {
                  "name": "Ecuación de Colisión Elástica 1D (Tipler 8.23)",
                  "latex": "m_1 v_{1i} + m_2 v_{2i} = m_1 v_{1f} + m_2 v_{2f}, \\qquad v_{2f} - v_{1f} = v_{1i} - v_{2i}",
                  "application": "Sistema lineal directo para colisiones elásticas frontales sin resolver ecuaciones cuadráticas."
            },
            {
                  "name": "Velocidad Final en Choque Inelástico de Dos Cuerpos",
                  "latex": "\\vec{v}_f = \\frac{m_1\\vec{v}_{1i} + m_2\\vec{v}_{2i}}{m_1 + m_2}",
                  "application": "Cálculo directo en choques 1D y 2D cuando los objetos se adhieren."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Dividir problemas acoplados (ej. péndulo balístico o Prob. 8.69) en ETAPAS cronológicas separadas.",
            "Paso 2 (Etapa de Choque): Conservar siempre P_x y P_y; NUNCA suponer ΔK = 0 si los cuerpos quedan unidos o se deforman.",
            "Paso 3 (Etapa Post-Choque): Aplicar conservación de energía mecánica o teorema W_nc = ΔK para la fase de oscilación o frenado por roce.",
            "Paso 4 (Elásticas 1D): Usar la relación lineal v_1i + v_1f = v_2i + v_2f junto con la conservación del momento."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema 8.69 [SSM] Tipler Solutions Manual: Choque Inelástico seguido de Frenado con Fricción",
            "problemStatement": "Una bola de masa m = 0.425 kg rueda a v_i = 1.30 m/s sobre una mesa horizontal hacia una caja abierta en reposo de masa M = 0.327 kg. La bola entra en la caja y el conjunto desliza Δx = 0.520 m hasta detenerse. Calcule el coeficiente de fricción cinética μ_k entre la caja y la mesa (g = 9.81 m/s²).",
            "deductiveSteps": [
                  "Planteamiento: Etapa 1 (Choque perfectamente inelástico instantáneo): se conserva p_x. Etapa 2 (Deslizamiento de m+M): el rozamiento cinético f_k = μ_k (m+M)g frena el conjunto en Δx = 0.520 m.",
                  "Paso 1 (Conservación de Momentum): m v_i = (m + M) v => v = [0.425 / (0.425 + 0.327)] · 1.30 = 0.7347 m/s.",
                  "Paso 2 (Cinemática o Trabajo-Energía en el frenado): 0 - (1/2)(m+M)v² = -μ_k (m+M) g Δx => μ_k = v² / (2 g Δx).",
                  "Paso 3 (Sustitución numérica): μ_k = (0.7347)² / [2 · (9.81) · (0.520)] = 0.5398 / 10.202 = 0.0529.",
                  "Comprobación: μ_k ≈ 0.053 es pequeño y adimensional, coherente con una caja deslizando sobre mesa lisa."
            ],
            "finalResult": "μ_k = 0.0529 (rapidez conjunta inmediatamente tras el choque: v = 0.735 m/s)."
      },
      {
            "title": "Problema 8.101 Tipler Solutions Manual: Colisión Inelástica Ortogonal 2D (Vehículos)",
            "problemStatement": "Un auto de m₁ = 1500 kg viaja hacia el norte (+j) de modo que su momento es 1.05×10⁵ kg·km/h (v₁ = 70 km/h) y choca perpendicularmente con una camioneta de m₂ = 2000 kg que viaja hacia el oeste (-i) con momento 1.10×10⁵ kg·km/h. Si los restos quedan acoplados tras el choque, halle el módulo y la dirección de la velocidad final conjunta.",
            "deductiveSteps": [
                  "Planteamiento: Conservamos el vector momento total P = P_oeste + P_norte = (-1.10×10⁵ i + 1.05×10⁵ j) kg·km/h.",
                  "Paso 1: Masa total M = 1500 + 2000 = 3500 kg.",
                  "Paso 2: Vector velocidad post-choque v_f = P / M = (-31.43 i + 30.0 j) km/h.",
                  "Paso 3: Módulo: |v_f| = sqrt((-31.43)² + (30.0)²) = 43.4 km/h ≈ 43 km/h.",
                  "Paso 4: Dirección respecto al oeste: θ = arctan(30.0 / 31.43) ≈ 43.7° al norte del oeste (o 46° al oeste del norte)."
            ],
            "finalResult": "|v_f| = 43 km/h dirigida 46° al oeste del norte."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Aplicar conservación de energía cinética antes y después de una colisión inelástica",
            "correction": "En un péndulo balístico o en el acoplamiento bola-caja se disipa calor y deformación; la energía mecánica SOLO se conserva después de terminado el choque."
      },
      {
            "trap": "Tratar el momento lineal como escalar en choques con rebote o en 2D",
            "correction": "Si una bola de masa m rebota elásticamente cambiando +v a -v, |Δp| = 2mv, NO cero; cada eje x e y conserva independientemente su signo."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "Si dos partículas de distinta masa tienen exactamente igual energía cinética K, ¿cuál tiene mayor momento lineal p?",
                  "back": "Como p = √(2mK), a igual energía cinética la partícula de MAYOR masa tiene mayor cantidad de movimiento (Tipler Cap. 8, Prob. 1 [SSM])."
            },
            {
                  "front": "¿Por qué un cohete puede acelerar en el vacío del espacio si no hay aire contra el cual empujar?",
                  "back": "Por conservación del momento lineal del sistema cohete + gases: al expulsar masa con momento hacia atrás, el cohete gana igual momento hacia adelante (Tipler Cap. 8, Prob. 7 [SSM])."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "p = mv e Impulso",
                  "K = p²/(2m)",
                  "Elásticas vs Inelásticas",
                  "Cohetes / Masa Variable"
            ],
            "notes": [
                  "1. ΣF_ext = 0 => P_total = cte siempre.",
                  "2. K = 1/2 M v_cm² + K_rel.",
                  "3. Choque elástico 1D: v_2f - v_1f = v_1i - v_2i.",
                  "4. Choque inelástico 2D: conservar Σp_x y Σp_y por separado."
            ],
            "summary": "Impulso, colisiones y sistemas de partículas/cohetes basados en Tipler & Mosca Cap. 8."
      },
      "conceptMapNodes": "Momento Lineal y Colisiones (Cap. 8 Tipler)\n  ├── Impulso: I = ∫ F dt = Δp | F_neta,ext = dP/dt\n  ├── Choques: Elástico (ΔK=0, e=1) | Inelástico (solo P conservado, e=0)\n  └── Sistemas: Marco CM (K = 1/2 M v_cm² + K_rel) | Empuje F_e = |dM/dt| u_ext"
},
    "generatedQuestions": [
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Relación Momentum-Energía Cinética (Tipler Cap. 8, Prob. 2)",
            "tipo": "opcion_multiple",
            "pregunta": "Una partícula A posee el doble de magnitud de momento lineal ($p_A = 2p_B$) y el cuádruple de energía cinética ($K_A = 4K_B$) respecto a una partícula B. ¿Cuál es la razón de masas $m_A / m_B$?",
            "opciones": [
                  "$m_A / m_B = 1$",
                  "$m_A / m_B = 2$",
                  "$m_A / m_B = 4$",
                  "$m_A / m_B = 1/2$"
            ],
            "correcta": "$m_A / m_B = 1$",
            "justificacion": "**Resolución (SM Tipler Cap. 8.2):** Como $K = p^2 / (2m)$, resulta $m = p^2 / (2K)$. Dividiendo: $m_A/m_B = (p_A/p_B)^2 (K_B/K_A) = 2^2 \\cdot (1/4) = 1$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Colisión Inelástica con Rozamiento Posterior (SM Tipler 8.69)",
            "tipo": "opcion_multiple",
            "pregunta": "Una esfera de $0.425\\,\\mathrm{kg}$ rodando a $1.30\\,\\mathrm{m/s}$ entra en una caja en reposo de $0.327\\,\\mathrm{kg}$ y el conjunto desliza $0.520\\,\\mathrm{m}$ sobre la mesa hasta detenerse ($g = 9.81\\,\\mathrm{m/s^2}$). ¿Cuál es el coeficiente de fricción cinética $\\mu_k$?",
            "opciones": [
                  "$\\mu_k \\approx 0.053$",
                  "$\\mu_k \\approx 0.166$",
                  "$\\mu_k \\approx 0.250$",
                  "$\\mu_k \\approx 0.026$"
            ],
            "correcta": "$\\mu_k \\approx 0.053$",
            "justificacion": "**Resolución:** Velocidad conjunta tras el impacto: $v = (0.425/0.752)(1.30) = 0.7347\\,\\mathrm{m/s}$. Luego $\\mu_k = v^2/(2g\\Delta x) = 0.7347^2/(2\\cdot 9.81\\cdot 0.520) \\approx 0.0529$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Conservación de Momento y Colisiones Elásticas",
            "tipo": "opcion_multiple",
            "pregunta": "En una colisión elástica unidimensional entre dos partículas aisladas de masas $m_1 = m_2$, donde la partícula 2 parte del reposo ($v_{2i} = 0$) y la 1 llega con rapidez $v_0$, ¿cuáles son las velocidades finales?",
            "opciones": [
                  "La partícula 1 queda completamente en reposo ($v_{1f} = 0$) y la partícula 2 sale con $v_{2f} = v_0$",
                  "Ambas avanzan juntas con $v_{1f} = v_{2f} = v_0/2$",
                  "La partícula 1 rebota a $-v_0$ y la 2 permanece en reposo",
                  "Ambas salen con rapidez $v_0 / \\sqrt{2}$"
            ],
            "correcta": "La partícula 1 queda completamente en reposo ($v_{1f} = 0$) y la partícula 2 sale con $v_{2f} = v_0$",
            "justificacion": "**Resolución (Tipler Secc. 8.3):** Con $m_1 = m_2$, $v_0 = v_{1f} + v_{2f}$ y por elasticidad $v_{2f} - v_{1f} = v_0$, cuya única solución es $v_{1f} = 0$ y $v_{2f} = v_0$ (transferencia total de momento)."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-momentum-colisiones"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-momentum-colisiones"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-momentum-colisiones"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-momentum-colisiones"],
  },
  {
    "id": "santiago-fis1-rotacion-torque-guide",
    "evaluationEventId": "santiago-fis1-parcial-3",
    "guideMetadata": {
      "title": "Física I · Cap. 9–10 Tipler: Rotación de Cuerpo Rígido, Inercia, Rodadura y Momento Angular",
      "area": "Física I · Escuela de Física (UCV Ciencias)",
      "summary": "Cinemática y dinámica rotacional en Tipler Vol. 1A (Cap. 9–10, pp. 289–362), cálculo de momento de inercia, Teorema de Steiner, rodadura sin deslizamiento, producto vectorial τ = r × F y conservación de L = Iω."
},
    "phenomenonAndTheory": "### CAPÍTULO 9 (Tipler Vol. 1A, pp. 289–330) · Cinemática Rotacional, Inercia y Rodadura\n\n• **Variables Angulares y Relaciones Lineales (Ecs. 9.2–9.10):** Todos los puntos de un sólido rígido giran con idéntica $\\omega = d\\theta/dt$ y $\\alpha = d\\omega/dt$, mientras sus magnitudes lineales escalan con el radio $r$: $v_t = r\\omega$, $a_t = r\\alpha$ y $a_c = r\\omega^2 = v_t^2/r$.\n\n• **Momento de Inercia y Teorema de los Ejes Paralelos / Steiner (Ecs. 9.11–9.14):** $I = \\sum m_i r_i^2 = \\int r^2\\,dm$ mide la resistencia inercial al giro según cuán lejos del eje se distribuya la masa (arandela vs disco, esfera hueca vs maciza). Para un eje paralelo desplazado distancia $h$ respecto al eje por el centro de masas: $I = I_{\\mathrm{cm}} + Mh^2$. *Ej.: Para una placa rectangular uniforme $a\\times b$ respecto a una esquina, $I = \\frac{1}{3}m(a^2+b^2)$ y por Steiner $I_{\\mathrm{cm}} = I - md^2 = \\frac{1}{12}m(a^2+b^2)$ (SM Tipler Cap. 9).*\n\n• **Energía Rotacional y Rodadura sin Deslizamiento (Ecs. 9.19, 9.27, 9.30):** $\\tau_{\\mathrm{neto\\,ext}} = I\\alpha$. Un objeto que rueda sin resbalar satisface $v_{\\mathrm{cm}} = R\\omega$ y $a_{\\mathrm{cm}} = R\\alpha$, posee energía cinética total $K = \\frac{1}{2}Mv_{\\mathrm{cm}}^2 + \\frac{1}{2}I_{\\mathrm{cm}}\\omega^2$, y acelera cuesta abajo por un plano $\\theta$ con $a_{\\mathrm{cm}} = \\frac{g\\operatorname{sen}\\theta}{1 + I_{\\mathrm{cm}}/(MR^2)}$ (una esfera maciza $2/5$ vence siempre a un disco $1/2$ y al aro $1$, sin importar masa ni radio).\n\n### CAPÍTULO 10 (Tipler Vol. 1A, pp. 331–362) · Producto Vectorial, Torque y Conservación de L\n\n• **Producto Vectorial y Regla de la Mano Derecha (Ecs. 10.1–10.7):** $\\vec{A}\\times\\vec{B} = AB\\operatorname{sen}\\phi\\,\\hat{n}$ (máximo cuando son perpendiculares, nulo cuando paralelos/antiparalelos, anticonmutativo $\\vec{A}\\times\\vec{B} = -\\vec{B}\\times\\vec{A}$). El momento o torque es $\\vec{\\tau} = \\vec{r}\\times\\vec{F}$ y el momento angular de una partícula es $\\vec{L} = \\vec{r}\\times\\vec{p}$.\n\n• **Conservación del Momento Angular (Ecs. 10.8–10.21):** $\\vec{\\tau}_{\\mathrm{neto\\,ext}} = d\\vec{L}/dt$. Si $\\vec{\\tau}_{\\mathrm{neto\\,ext}} = 0$ respecto a un pivote o eje, $\\vec{L} = I\\vec{\\omega}$ se conserva constante: cuando un cuerpo encoge su radio (patinadora o bloque atado halado hacia un agujero central), $I$ cae y $\\omega$ aumenta aumentando $K_{\\mathrm{rot}} = L^2 / (2I)$ gracias al trabajo positivo realizado al tirar radialmente.",
    "glossary": [
      {
            "term": "Momento de Inercia (I)",
            "symbolOrUnit": "I = \\int r^2\\,dm \\quad [\\mathrm{kg\\cdot m^2}]",
            "definition": "Inercia rotacional que depende de la masa total y de su distancia cuadrática respecto al eje de giro."
      },
      {
            "term": "Teorema de Steiner (Ejes Paralelos)",
            "symbolOrUnit": "I = I_{\\mathrm{cm}} + Mh^2",
            "definition": "Relaciona el momento de inercia alrededor de cualquier eje con el de un eje paralelo que pasa por el centro de masas."
      },
      {
            "term": "Torque o Momento de Fuerza",
            "symbolOrUnit": "\\vec{\\tau} = \\vec{r} \\times \\vec{F} \\quad [\\mathrm{N\\cdot m}]",
            "definition": "Capacidad vectorial de una fuerza aplicada en la posición r para generar aceleración angular alrededor de un pivote."
      },
      {
            "term": "Momento Angular (L)",
            "symbolOrUnit": "\\vec{L} = \\vec{r}\\times\\vec{p} = I\\vec{\\omega} \\quad [\\mathrm{kg\\cdot m^2/s}]",
            "definition": "Análogo rotacional de la cantidad de movimiento; se conserva cuando el torque externo neto es nulo."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Segunda Ley de Newton Rotacional y Energía Rodante (Tipler 9.19, 9.30)",
                  "latex": "\\sum \\vec{\\tau}_{\\mathrm{ext}} = I\\vec{\\alpha}, \\qquad K_{\\mathrm{rodante}} = \\frac{1}{2}M v_{\\mathrm{cm}}^2 + \\frac{1}{2}I_{\\mathrm{cm}}\\omega^2",
                  "application": "Ecuación dinámica para poleas con masa, péndulos físicos y objetos rodantes."
            },
            {
                  "name": "Aceleración en Rodadura Pura por Plano Inclinado",
                  "latex": "a_{\\mathrm{cm}} = \\frac{g\\operatorname{sen}\\theta}{1 + \\beta}, \\qquad \\beta \\equiv \\frac{I_{\\mathrm{cm}}}{MR^2}",
                  "application": "Calcula directamente la aceleración sin deslizamiento (β = 2/5 esfera maciza, 1/2 cilindro macizo, 2/3 cáscara esférica, 1 aro)."
            },
            {
                  "name": "Conservación del Momento Angular y Energía Cinética Rotacional (Tipler 10.10, 10.21)",
                  "latex": "\\sum \\vec{\\tau}_{\\mathrm{ext}} = \\frac{d\\vec{L}}{dt} = 0 \\implies I_i \\omega_i = I_f \\omega_f, \\qquad K_{\\mathrm{rot}} = \\frac{L^2}{2I}",
                  "application": "Choques angulares inelásticos contra varillas articuladas y sistemas con variación radial de inercia."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Identificar el factor geométrico β = I_cm/(MR²): Esfera maciza 0.4, Cilindro sólido 0.5, Esfera hueca 0.67, Aro 1.0.",
            "Paso 2 (Rodadura): En plano inclinado sin resbalar, actúa FRICCIÓN ESTÁTICA (f_e ≤ μ_e N) que genera el torque τ = f_e R sin disipar energía térmica.",
            "Paso 3 (Choque con pivote fijo): Aunque haya fuerza impulsiva en el eje del pivote, su brazo de palanca respecto al pivote es cero (τ_pivote = 0), ¡por lo que se conserva L respecto al pivote aunque no se conserve P!"
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema 9.89 [SSM] Tipler Solutions Manual: Rodadura Pura por Plano Inclinado (Esfera vs Cáscara)",
            "problemStatement": "Una esfera maciza (I_cm = 2/5 MR²) rueda sin deslizar hacia abajo por un plano inclinado de ángulo θ tal que su aceleración lineal vale a_cm = 0.20 g. Determine el ángulo θ de inclinación del plano.",
            "deductiveSteps": [
                  "Planteamiento: Fuerzas sobre la esfera: peso Mg, normal F_n y rozamiento estático f_s cuesta arriba que produce torque τ = f_s R.",
                  "Paso 1 (Traslación cuesta abajo): Mg senθ - f_s = M a_cm.",
                  "Paso 2 (Rotación respecto al CM): f_s R = I_cm α = (2/5 MR²)(a_cm/R) => f_s = (2/5) M a_cm.",
                  "Paso 3 (Sustitución): Mg senθ - (2/5) M a_cm = M a_cm => g senθ = (7/5) a_cm.",
                  "Paso 4 (Cálculo de θ): senθ = (7/5)(0.20 g / g) = 0.28 => θ = arcsen(0.28) ≈ 16.3° ≈ 16°."
            ],
            "finalResult": "θ = 16° (para una cáscara esférica con β = 2/3, senθ = (5/3)(0.20) = 0.333 => θ = 19.5°)."
      },
      {
            "title": "Problema 10.68 [SSM] Tipler Solutions Manual: Conservación de Momento Angular en Varilla Articulada",
            "problemStatement": "Una varilla uniforme de longitud L₁ = 1.2 m y masa M = 2.0 kg gira sin roce desde reposo en posición horizontal (90°) alrededor de una bisagra superior. En el punto más bajo golpea y se adhiere a una partícula de masa m suspendida a distancia L₂ = 0.80 m del pivote, y juntas suben hasta un ángulo máximo θ_max = 37°. Determine: a) La masa m; b) La energía mecánica perdida durante la colisión (g = 9.81 m/s²).",
            "deductiveSteps": [
                  "Planteamiento: 3 etapas: (1) Caída de la varilla conservando E_mec; (2) Impacto inelástico en el punto inferior conservando L respecto al pivote; (3) Ascenso conjunto hasta 37° conservando E_mec.",
                  "Paso 1 (Velocidad angular pre-choque ω_i): El CM de la varilla desciende L₁/2, luego Mg(L₁/2) = (1/2)(1/3 ML₁²)ω_i² => ω_i = sqrt(3g/L₁) = sqrt(3·9.81/1.2) = 4.952 rad/s.",
                  "Paso 2 (Conservación de L en la colisión): L_i = (1/3 ML₁²)ω_i = I_tot ω_f, con I_tot = (1/3 ML₁² + mL₂²).",
                  "Paso 3 (Ascenso hasta θ_max = 37°): (1/2)I_tot ω_f² = [Mg(L₁/2) + mg L₂](1 - cos 37°). Combinando con Paso 2 obtenemos ω_f y despejamos m ≈ 0.31 kg (verificación cúbica del SM).",
                  "Paso 4 (Energía disipada): ΔE = E_inicial - E_final tras el impacto inelástico, donde siempre K_rot disminuye al aumentar I."
            ],
            "finalResult": "Secuencia canónica de 3 etapas: Energía (descenso) -> Momento Angular (choque en pivote) -> Energía (ascenso)."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de usar conservación de momento lineal P en choques con cuerpo articulado a un eje fijo",
            "correction": "El pivote ejerce una fuerza impulsiva externa no nula durante el choque, violando ΔP = 0; lo que se conserva respecto al pivote es el Momento Angular L."
      },
      {
            "trap": "Olvidar la energía cinética rotacional 1/2 I ω² en objetos rodantes",
            "correction": "Todo objeto rodante distribuye su energía entre traslación (1/2 M v_cm²) y rotación (1/2 I_cm ω²); por ello llega más lento al fondo que un bloque que desliza sin roce."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál objeto gana una carrera cuesta abajo rodando sin deslizar desde el reposo: una esfera maciza, un cilindro sólido o un aro hueco?",
                  "back": "La esfera maciza (β = 2/5), seguida por el cilindro sólido (β = 1/2) y último el aro (β = 1), independientemente de su masa o radio (Tipler Cap. 9)."
            },
            {
                  "front": "Un bloque gira en círculos sobre mesa lisa atado a una cuerda que baja por un agujero; si tiramos de la cuerda reduciendo el radio a la mitad, ¿qué pasa con L y con la energía cinética K?",
                  "back": "Como la tensión es central (τ = 0), L = mvr se conserva constante; al reducirse r, ω aumenta (4×), v se duplica y K = L²/(2I) se cuadruplica por el trabajo de la mano (Tipler Cap. 10, Prob. 10)."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Steiner: I = I_cm + Mh²",
                  "Rodadura v_cm = Rω",
                  "Torque τ = r × F",
                  "Conservación de L"
            ],
            "notes": [
                  "1. I_cm: esfera maciza 2/5 MR², cilindro 1/2 MR², varilla centro 1/12 ML².",
                  "2. Rodadura pura: f_s hace torque sin disipar energía mecánica.",
                  "3. Si Στ_ext = 0 => I_i ω_i = I_f ω_f.",
                  "4. K_rot = 1/2 I ω² = L²/(2I)."
            ],
            "summary": "Dinámica rotacional de cuerpo rígido, teorema de Steiner, rodadura y momento angular según Tipler Cap. 9–10."
      },
      "conceptMapNodes": "Rotación y Momento Angular (Cap. 9–10 Tipler)\n  ├── Inercia: I = ∫ r² dm | Steiner I = I_cm + Mh²\n  ├── Rodadura: v_cm = Rω | K = 1/2 Mv² + 1/2 I_cm ω²\n  └── Dinámica Vectorial: τ = r × F | L = r × p = Iω | τ_ext = dL/dt"
},
    "generatedQuestions": [
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Teorema de los Ejes Paralelos (Tipler Cap. 9)",
            "tipo": "opcion_multiple",
            "pregunta": "El momento de inercia de una varilla delgada uniforme de masa $M$ y longitud $L$ respecto a su centro es $I_{\\mathrm{cm}} = \\frac{1}{12}ML^2$. ¿Cuánto vale respecto a un eje perpendicular que pasa por uno de sus extremos?",
            "opciones": [
                  "$I = \\frac{1}{3}ML^2$",
                  "$I = \\frac{1}{6}ML^2$",
                  "$I = \\frac{1}{12}ML^2$",
                  "$I = \\frac{5}{12}ML^2$"
            ],
            "correcta": "$I = \\frac{1}{3}ML^2$",
            "justificacion": "**Resolución (Steiner):** La distancia del centro al extremo es $h = L/2$, por lo que $I = \\frac{1}{12}ML^2 + M(L/2)^2 = (\\frac{1}{12} + \\frac{1}{4})ML^2 = \\frac{1}{3}ML^2$."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Rodadura sin Deslizamiento en Plano Inclinado (SM Tipler 9.89)",
            "tipo": "opcion_multiple",
            "pregunta": "Se sueltan simultáneamente desde lo alto de un plano inclinado un aro hueco ($I=MR^2$), un cilindro macizo ($I=\\frac{1}{2}MR^2$) y una esfera maciza ($I=\\frac{2}{5}MR^2$). Si todos ruedan sin deslizar, ¿en qué orden llegan abajo?",
            "opciones": [
                  "Primero la esfera maciza, segundo el cilindro macizo y último el aro hueco",
                  "Llegan los tres exactamente al mismo tiempo por la gravedad",
                  "Primero el aro hueco por tener mayor inercia",
                  "Depende de qué objeto tenga mayor masa"
            ],
            "correcta": "Primero la esfera maciza, segundo el cilindro macizo y último el aro hueco",
            "justificacion": "**Resolución (Tipler Secc. 9.6):** $a_{\\mathrm{cm}} = \\frac{g\\operatorname{sen}\\theta}{1 + I_{\\mathrm{cm}}/(MR^2)}$. A menor fracción de inercia $\\beta$, mayor aceleración: esfera ($1/1.4 = 0.714 g\\operatorname{sen}\\theta$) > cilindro ($0.667$) > aro ($0.500$)."
      },
      {
            "area": "Física I · Escuela de Física (UCV Ciencias)",
            "tema": "Conservación del Momento Angular y Energía (Tipler Cap. 10, Prob. 10)",
            "tipo": "opcion_multiple",
            "pregunta": "Un bloque se desliza en círculo sin roce sobre una mesa atado a una cuerda que atraviesa un agujero central. Si se tira suavemente de la cuerda bajo la mesa reduciendo el radio de $r_0$ a $r_0/2$, ¿qué ocurre con el momento angular $L$ y la energía cinética $K$ del bloque?",
            "opciones": [
                  "Su momento angular $L$ se conserva y su energía cinética $K$ se cuadruplica",
                  "Tanto $L$ como $K$ permanecen constantes",
                  "Su momento angular $L$ se reduce a la mitad y $K$ se conserva",
                  "Su momento angular $L$ aumenta y su energía cinética decrece"
            ],
            "correcta": "Su momento angular $L$ se conserva y su energía cinética $K$ se cuadruplica",
            "justificacion": "**Resolución:** La fuerza de tensión es radial (pasa por el eje central), luego $\\vec{\\tau} = \\vec{r}\\times\\vec{T} = 0$ y $L = \\text{cte}$. Al reducir $r$ a la mitad, $I = mr^2$ cae a $1/4$, por lo que $K = L^2/(2I)$ se multiplica por $4$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-rotacion-torque"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-rotacion-torque"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-rotacion-torque"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-rotacion-torque"],
  },
  {
    "id": "santiago-fis1-gravedad-estatica-fluidos-guide",
    "evaluationEventId": "santiago-lab1-informe-2",
    "guideMetadata": {
      "title": "Física I & Lab I · Cap. 11–13 Tipler: Gravitación, Equilibrio Estático, Elasticidad y Fluidos",
      "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
      "summary": "Mecánica celeste y gravitación (Cap. 11), estática de cuerpo rígido y módulos elásticos (Cap. 12), hidrostática, principio de Arquímedes y ecuación de Bernoulli (Cap. 13, Tipler Vol. 1A pp. 363–456)."
},
    "phenomenonAndTheory": "### CAPÍTULO 11 (Tipler Vol. 1A, pp. 363–396) · Leyes de Kepler, Gravedad y Órbitas\n\n• **Gravitación Universal y Kepler (Ecs. 11.2–11.16):** Toda pareja de masas se atrae con $\\vec{F}_{12} = -(Gm_1m_2/r_{12}^2)\\hat{r}_{12}$ ($G = 6.67\\times 10^{-11}\\,\\mathrm{N\\cdot m^2/kg^2}$). Como consecuencia, los planetas recorren elipses (1ª Ley), barren áreas iguales en tiempos iguales por conservación de $L$ (2ª Ley) y cumplen $T^2 = \\frac{4\\pi^2}{GM}r^3$ (3ª Ley). Dentro de una corteza esférica hueca uniforme el campo gravitatorio es exactamente cero ($g = 0$ para $r < R$).\n\n• **Energía Potencial Gravitatoria y Velocidad de Escape (Ec. 11.20):** Tomando $U(\\infty) = 0$, $U(r) = -GMm/r < 0$. Una órbita ligada cumple $E < 0$; el umbral de escape ($E = 0$) exige $v_e = \\sqrt{2GM/R}$.\n\n### CAPÍTULO 12 (Tipler Vol. 1A, pp. 397–422) · Equilibrio Estático y Módulos Elásticos\n\n• **Condiciones Necesarias y Suficientes de Equilibrio (Ecs. 12.1–12.2):** Para un sólido rígido en equilibrio se exigen simultáneamente $\\sum \\vec{F} = 0$ (equilibrio traslacional) y $\\sum \\vec{\\tau} = 0$ respecto a **cualquier punto** elegido como pivote (elige siempre el pivote donde concurran fuerzas incógnitas para anular sus brazos de palanca).\n\n• **Tensión, Deformación y Módulo de Young (Ecs. 12.9–12.12):** Dentro del régimen elástico lineal, el esfuerzo ($F/A$) es proporcional a la deformación unitaria ($\\Delta L/L$): Módulo de Young $Y = \\frac{F/A}{\\Delta L / L}$ y módulo de cizalladura $M_c = \\frac{F_c/A}{\\Delta X/L}$.\n\n### CAPÍTULO 13 (Tipler Vol. 1A, pp. 423–456) · Hidrostática, Arquímedes y Bernoulli\n\n• **Presión Hidrostática, Pascal y Arquímedes (Ecs. 13.1–13.10):** Densidad $\\rho = dm/dV$; en un fluido incompresible en reposo $P = P_0 + \\rho g h$ (independiente de la forma del recipiente). Por el Principio de Arquímedes todo cuerpo sumergido recibe un empuje ascendente $B = \\rho_{\\mathrm{fluido}} V_{\\mathrm{desplazado}} g$ igual al peso del fluido desalojado (base de la densimetría en Lab I).\n\n• **Fluidos en Movimiento: Continuidad y Bernoulli (Ecs. 13.14–13.17b):** Para flujo estacionario, incompresible y no viscoso se conserva el caudal $A_1 v_1 = A_2 v_2$ y la energía por unidad de volumen a lo largo de la línea de corriente: $P + \\rho g h + \\frac{1}{2}\\rho v^2 = \\mathrm{cte}$. Donde la tubería se estrecha, la rapidez sube y la presión cae (Efecto Venturi).",
    "glossary": [
      {
            "term": "Tercera Ley de Kepler Newtoniana",
            "symbolOrUnit": "T^2 = \\frac{4\\pi^2}{GM}r^3",
            "definition": "Relaciona el período orbital con el semieje mayor dependiendo solo de la masa del cuerpo central M."
      },
      {
            "term": "Equilibrio Estático Completo",
            "symbolOrUnit": "\\sum\\vec{F}=0 \\;\\land\\; \\sum\\vec{\\tau}=0",
            "definition": "Doble condición simultánea para evitar tanto traslación acelerada como rotación angular alrededor de cualquier punto."
      },
      {
            "term": "Módulo de Young (Y)",
            "symbolOrUnit": "Y = \\frac{F/A}{\\Delta L/L} \\quad [\\mathrm{N/m^2 = Pa}]",
            "definition": "Medida de la rigidez elástica de un sólido sometido a tracción o compresión uniaxial."
      },
      {
            "term": "Empuje de Arquímedes (B)",
            "symbolOrUnit": "B = \\rho_{\\mathrm{f}} V_{\\mathrm{sum}} g \\quad [\\mathrm{N}]",
            "definition": "Fuerza ascendente ejercida por un fluido equivalente al peso del volumen desalojado."
      },
      {
            "term": "Ecuación de Bernoulli",
            "symbolOrUnit": "P + \\rho g h + \\frac{1}{2}\\rho v^2 = \\mathrm{cte}",
            "definition": "Conservación de la energía mecánica aplicada por unidad de volumen en un fluido ideal estacionario."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Gravitación, Campo en Órbita y Velocidad de Escape (Tipler 11.3, 11.20)",
                  "latex": "g(r) = \\frac{GM}{(R_T + h)^2}, \\qquad v_e = \\sqrt{\\frac{2GM}{R}}",
                  "application": "Cálculo de gravedad orbital, períodos satelitales y escape gravitatorio."
            },
            {
                  "name": "Estática y Módulo Elástico de Young (Tipler 12.1–12.2, 12.9)",
                  "latex": "\\sum F_x = 0, \\; \\sum F_y = 0, \\; \\sum \\tau_P = 0, \\qquad \\Delta L = \\frac{FL}{YA}",
                  "application": "Vigas, escaleras, biomecánica del brazo y estiramiento elástico de cables."
            },
            {
                  "name": "Continuidad, Hidrostática y Bernoulli (Tipler 13.7, 13.17b)",
                  "latex": "P = P_0 + \\rho g h, \\qquad A_1 v_1 = A_2 v_2, \\qquad P_1 + \\rho g h_1 + \\frac{1}{2}\\rho v_1^2 = P_2 + \\rho g h_2 + \\frac{1}{2}\\rho v_2^2",
                  "application": "Cálculo de presiones en tuberías con desnivel, boquillas de fuente y efecto Venturi."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1 (Estática): Elegir el punto de giro P exactamente sobre la articulación o bisagra donde hay dos incógnitas de reacción; así su torque se anula automáticamente.",
            "Paso 2 (Arquímedes en Balanza): La pérdida aparente de peso w - w' es EXACTAMENTE el empuje B = ρ_agua V_cuerpo g, permitiendo hallar la densidad específica ρ_cuerpo / ρ_agua = w / (w - w').",
            "Paso 3 (Bernoulli): Combinar SIEMPRE A₁v₁ = A₂v₂ para expresar una rapidez en función de la otra antes de despejar ΔP."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema 13.41 [SSM] & 13.42 Tipler Solutions Manual: Densimetría por Empuje de Arquímedes",
            "problemStatement": "a) Una pieza de cobre de m = 500 g (gravedad específica SG = 8.96) cuelga de un dinamómetro totalmente sumergida en agua (ρ_w = 1.00 g/cm³). ¿Qué fuerza marca la balanza? (Prob. 13.41); b) Una roca pesa 60 N en aire y 40 N sumergida en agua: halle su densidad (Prob. 13.42).",
            "deductiveSteps": [
                  "Paso 1 (Parte a): Peso real en aire w = mg = 0.500·9.81 = 4.905 N.",
                  "Paso 2: Lectura sumergida w' = w - B = w(1 - ρ_agua/ρ_Cu) = 4.905(1 - 1/8.96) = 4.905(0.8884) ≈ 4.36 N.",
                  "Paso 3 (Parte b): Empuje B = 60 N - 40 N = 20 N. La razón ρ_roca / ρ_agua = w / B = 60 / 20 = 3.0.",
                  "Comprobación: ρ_roca = 3.0 × 1000 kg/m³ = 3000 kg/m³ (típico de silicatos terrestres)."
            ],
            "finalResult": "a) Lectura del dinamómetro: 4.36 N; b) Densidad de la roca: 3.0×10³ kg/m³."
      },
      {
            "title": "Problema 13.66 Tipler Solutions Manual: Bomba Hidráulica y Fuente de 12 m (Bernoulli)",
            "problemStatement": "Una fuente dispara agua verticalmente hasta h = 12 m desde una boquilla de diámetro d_N = 1.0 cm al nivel del suelo (P_at = 101 kPa). La bomba está a 3.0 m bajo tierra y conectada por un tubo de diámetro d_P = 2.0 cm. Calcule la presión absoluta P_P de salida en la bomba (ρ = 1000 kg/m³, g = 9.81 m/s²).",
            "deductiveSteps": [
                  "Paso 1 (Rapidez en la boquilla N): Para alcanzar altura Δh = 12 m, v_N² = 2 g Δh = 2·9.81·12 = 235.44 (m/s)² => v_N = 15.34 m/s.",
                  "Paso 2 (Continuidad): Como A ∝ d², v_P = (d_N/d_P)² v_N = (1.0/2.0)² v_N = v_N / 4 => v_P² = v_N² / 16 = 14.72 (m/s)².",
                  "Paso 3 (Bernoulli entre bomba y = -3.0 m y boquilla y = 0 m): P_P + ρg(-3.0) + 1/2 ρ v_P² = P_at + 0 + 1/2 ρ v_N².",
                  "Paso 4 (Despeje): P_P = P_at + ρg(3.0) + 1/2 ρ(v_N² - v_P²) = 101×10³ + 1000·9.81·3.0 + 500(235.44 - 14.72) ≈ 1.01×10⁵ + 2.94×10⁴ + 1.10×10⁵ = 2.41×10⁵ Pa ≈ 2.4×10⁵ Pa."
            ],
            "finalResult": "Presión requerida en la bomba: P_P = 2.4 × 10⁵ Pa (≈ 2.4 atm absolutas)."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Confundir ingravidez orbital en la ISS con gravedad nula g = 0 (Tipler Prob. 11.32)",
            "correction": "A 400 km de altura, g vale aún ~8.71 m/s² (~89% de la superficial); los astronautas flotan porque están en caída libre continua junto a la estación (sin fuerza normal)."
      },
      {
            "trap": "Aplicar Bernoulli entre dos puntos con cambio de diámetro usando igual velocidad",
            "correction": "Si el área transversal se divide a la mitad, por continuidad la velocidad se duplica y su contribución cinética 1/2 ρ v² se cuadruplica."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "Si se duplica la presión manométrica dentro de un tanque cerrado, ¿se duplica su presión absoluta? (Tipler Cap. 13, Prob. 1)",
                  "back": "No: como P_abs = P_man + P_at, al duplicar P_man la presión absoluta P'_abs = 2P_abs - P_at aumenta por un factor MENOR que 2."
            },
            {
                  "front": "¿Es suficiente ΣF = 0 para garantizar que una barra esté en equilibrio estático? (Tipler Cap. 12, Prob. 1 [SSM])",
                  "back": "Falso: es necesaria pero no suficiente. Un par de fuerzas iguales y opuestas cumple ΣF = 0 pero produce rotación neta porque Στ ≠ 0."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Kepler y Escape",
                  "Estática ΣF=0, Στ=0",
                  "Módulo de Young",
                  "Bernoulli y Arquímedes"
            ],
            "notes": [
                  "1. T² = (4π²/GM)r³; v_e = √(2GM/R).",
                  "2. Elegir pivote donde concurran incógnitas al aplicar Στ = 0.",
                  "3. ρ_cuerpo / ρ_agua = w_aire / (w_aire - w_sumergido).",
                  "4. A₁v₁ = A₂v₂ y P + ρgh + 1/2 ρv² = cte."
            ],
            "summary": "Cierre de Mecánica Clásica Tipler Vol. 1A (Cap. 11–13): Gravitación, Estática, Elasticidad e Hidrodinámica."
      },
      "conceptMapNodes": "Gravedad, Estática y Fluidos (Cap. 11–13 Tipler)\n  ├── Gravitación: F = GMm/r² | 3ª Ley Kepler | Escape v_e = √(2GM/R)\n  ├── Estática y Sólidos: ΣF=0 & Στ=0 | Young Y = (F/A)/(ΔL/L)\n  └── Fluidos: P = P₀+ρgh | Arquímedes B = ρ_f V_des g | Continuidad & Bernoulli"
},
    "generatedQuestions": [
      {
            "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
            "tema": "Gravitación en Órbita Baja (SM Tipler 11.32)",
            "tipo": "opcion_multiple",
            "pregunta": "Si la Estación Espacial Internacional orbita a $h = 400\\,\\mathrm{km}$ sobre la Tierra ($R_T = 6370\\,\\mathrm{km}$, $g_0 = 9.81\\,\\mathrm{m/s^2}$), ¿por qué flotan los astronautas y cuánto vale aproximadamente la gravedad allí?",
            "opciones": [
                  "Están en caída libre continua sin fuerza normal; $g_{\\mathrm{órbita}} \\approx 8.71\\,\\mathrm{m/s^2}$",
                  "Porque fuera de la atmósfera la gravedad se anula ($g = 0$)",
                  "Porque los trajes espaciales anulan la masa gravitacional",
                  "Porque a esa altura $g$ cae a menos del $10\\%$ ($g < 0.9\\,\\mathrm{m/s^2}$)"
            ],
            "correcta": "Están en caída libre continua sin fuerza normal; $g_{\\mathrm{órbita}} \\approx 8.71\\,\\mathrm{m/s^2}$",
            "justificacion": "**Resolución (SM Tipler 11.32):** $g(h) = g_0 [R_T/(R_T+h)]^2 = 9.81 (6370/6770)^2 \\approx 8.71\\,\\mathrm{m/s^2}$. La sensación de ingravidez proviene de la ausencia de fuerza normal de soporte al caer orbitalmente junto con la estación."
      },
      {
            "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
            "tema": "Principio de Arquímedes y Densimetría (SM Tipler 13.42)",
            "tipo": "opcion_multiple",
            "pregunta": "En Laboratorio I se suspende un mineral sólido de un dinamómetro que marca $60\\,\\mathrm{N}$ en el aire y $40\\,\\mathrm{N}$ completamente sumergido en agua ($\\rho_{\\mathrm{agua}} = 1000\\,\\mathrm{kg/m^3}$). ¿Cuál es la densidad del mineral?",
            "opciones": [
                  "$3000\\,\\mathrm{kg/m^3}$ ($3.0\\,\\mathrm{g/cm^3}$)",
                  "$1500\\,\\mathrm{kg/m^3}$ ($1.5\\,\\mathrm{g/cm^3}$)",
                  "$2000\\,\\mathrm{kg/m^3}$ ($2.0\\,\\mathrm{g/cm^3}$)",
                  "$6000\\,\\mathrm{kg/m^3}$ ($6.0\\,\\mathrm{g/cm^3}$)"
            ],
            "correcta": "$3000\\,\\mathrm{kg/m^3}$ ($3.0\\,\\mathrm{g/cm^3}$)",
            "justificacion": "**Resolución:** Empuje $B = w - w' = 60 - 40 = 20\\,\\mathrm{N}$. Luego $\\rho/\\rho_{\\mathrm{agua}} = w/B = 60/20 = 3.0 \\implies \\rho = 3000\\,\\mathrm{kg/m^3}$."
      },
      {
            "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
            "tema": "Presión Manométrica y Absoluta (SM Tipler 13.1)",
            "tipo": "opcion_multiple",
            "pregunta": "Si la presión manométrica medida en un neumático cerrado se duplica exactamente, ¿qué sucede con su presión absoluta?",
            "opciones": [
                  "Aumenta en un factor estrictamente menor que $2$",
                  "Se duplica exactamente por proporcionalidad directa",
                  "Aumenta en un factor mayor que $2$",
                  "Permanece constante porque la presión atmosférica no cambia"
            ],
            "correcta": "Aumenta en un factor estrictamente menor que $2$",
            "justificacion": "**Resolución:** $P = P_{\\mathrm{man}} + P_{\\mathrm{at}}$. Al duplicar $P_{\\mathrm{man}}$ sin duplicar $P_{\\mathrm{at}}$, la nueva presión absoluta es $P' = 2P_{\\mathrm{man}} + P_{\\mathrm{at}} = 2P - P_{\\mathrm{at}} < 2P$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-gravedad-estatica-fluidos"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-gravedad-estatica-fluidos"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-gravedad-estatica-fluidos"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-fis1-gravedad-estatica-fluidos"],
  },
  {
    "id": "santiago-fis1-guia1-vectores-rotacion-guide",
    "evaluationEventId": "santiago-fis1-22026-parcial-1",
    "guideMetadata": {
      "title": "Física General I · Guía Oficial 1: Resta Gráfica de Vectores e Invarianza bajo Rotación de Ejes (32°)",
      "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
      "summary": "Resolución completa de la Guía 1: Vectores (Prof. Gabriele Alfaro-Monger & Niellssen Ramirez, Semestre 02-2026): Problema 1 (relación algebraica y método gráfico de resta punta-cola) y Problema 2 (vectores A=10 m y B=5 m en ejes estándar vs ejes rotados 32°, demostración de invarianza de |A+B| y cálculo de versores unitarios)."
    },
    "phenomenonAndTheory": "### 1. Problema 1: Resta Gráfica de Vectores (Regla Punta-Cola)\n\n• **Lectura del triángulo vectorial:** Cuando $\\vec{A}$ y $\\vec{B}$ parten del origen $O$, y un tercer vector $\\vec{C}$ parte de la punta de $\\vec{B}$ hacia la punta de $\\vec{A}$, el camino cerrado dicta $\\vec{B} + \\vec{C} = \\vec{A}$, de donde $\\vec{C} = \\vec{A} - \\vec{B}$.\n• **Regla práctica de resta:** Para trazar $\\vec{A} - \\vec{B}$ gráficamente sin invertir $\\vec{B}$, se colocan ambos vectores cola con cola en el origen y se dibuja el vector diferencia desde la punta del sustraendo ($\\vec{B}$) hasta la punta del minuendo ($\\vec{A}$).\n\n### 2. Problema 2: Invarianza bajo Rotación de Ejes ($32^\\circ$)\n\n• **Sistema estándar $(x, y)$:** $\\vec{A}$ apunta hacia $-y$ con $|\\vec{A}| = 10\\,\\mathrm{m}$, luego $\\vec{A} = -10\\,\\hat{\\jmath}\\,\\mathrm{m}$. $\\vec{B}$ tiene $|\\vec{B}| = 5\\,\\mathrm{m}$ formando $32^\\circ$ sobre $+x$, luego $\\vec{B} = (5\\cos 32^\\circ\\,\\hat{\\imath} + 5\\sin 32^\\circ\\,\\hat{\\jmath})\\,\\mathrm{m} \\approx (4.24\\,\\hat{\\imath} + 2.65\\,\\hat{\\jmath})\\,\\mathrm{m}$.\n• **Sistema rotado $(x', y')$:** Al rotar $32^\\circ$ antihorario, $+x'$ coincide con $\\vec{B}$ ($\\vec{B}' = 5\\,\\hat{\\imath}'\\,\\mathrm{m}$) mientras $\\vec{A}$ forma $32^\\circ$ con $-y'$ ($\\vec{A}' = -10\\sin 32^\\circ\\,\\hat{\\imath}' - 10\\cos 32^\\circ\\,\\hat{\\jmath}' \\approx -5.30\\,\\hat{\\imath}' - 8.48\\,\\hat{\\jmath}'\\,\\mathrm{m}$).\n• **Principio físico fundamental:** Las componentes cambian al rotar la base, pero el vector físico y su módulo $|\\vec{A} + \\vec{B}| \\approx 8.49\\,\\mathrm{m}$ permanecen **estrictamente invariantes**.",
    "glossary": [
      {
        "term": "Invarianza Rotacional",
        "symbolOrUnit": "|\\vec{V}| = \\sqrt{V_x^2 + V_y^2} = \\sqrt{V_{x'}^2 + V_{y'}^2}",
        "definition": "La magnitud de un vector físico es independiente de la orientación de los ejes coordenados elegidos."
      },
      {
        "term": "Vector Unitario (Versor)",
        "symbolOrUnit": "\\hat{u}_V = \\frac{\\vec{V}}{|\\vec{V}|}",
        "definition": "Vector adimensional de módulo 1 que conserva exactamente la dirección y sentido de V."
      }
    ],
    "formulasAndStrategies": {
      "coreFormulas": [
        {
          "name": "Transformación de Componentes bajo Rotación Antihoraria θ",
          "latex": "V_{x'} = V_x\\cos\\theta + V_y\\sin\\theta, \\qquad V_{y'} = -V_x\\sin\\theta + V_y\\cos\\theta",
          "application": "Convierte cualquier vector de la base estándar (î, ĵ) a la base rotada (î', ĵ')."
        },
        {
          "name": "Módulo Invariante de A + B (Guía 1)",
          "latex": "|\\vec{A}+\\vec{B}| = \\sqrt{(4.24)^2 + (-7.35)^2} = \\sqrt{(-0.30)^2 + (-8.48)^2} \\approx 8.49\\,\\mathrm{m}",
          "application": "Demuestra numéricamente la invarianza entre ambas representaciones."
        }
      ],
      "mnemonicsAndPatterns": [
        "En la resta gráfica A - B, recuerda: 'del que resta (B) hacia el que manda (A)'.",
        "El vector unitario NO tiene unidades de metros: al dividir m entre m queda adimensional."
      ]
    },
    "stepByStepExamples": [
      {
        "title": "Solución Completa Problema 2 · Guía 1 Física I (32°)",
        "problemStatement": "Dados |A| = 10 m hacia -y y |B| = 5 m a 32° sobre +x, halle A+B en ejes estándar y rotados 32°, compruebe la invarianza del módulo y calcule los versores unitarios.",
        "deductiveSteps": [
          "a) Estándar: A = -10ĵ m; B = 5 cos(32°)î + 5 sin(32°)ĵ = (4.24î + 2.65ĵ) m. En rotados 32°: B' = 5î' m; A' = (-10 sin(32°)î' - 10 cos(32°)ĵ') = (-5.30î' - 8.48ĵ') m.",
          "b) Suma estándar: A + B = (4.24î - 7.35ĵ) m. Suma rotada: (A + B)' = (-0.30î' - 8.48ĵ') m. Sus componentes NO son iguales porque los ejes apuntan en direcciones distintas.",
          "c) Módulos: estándar √(4.24² + (-7.35)²) = √(17.98 + 54.02) = 8.49 m; rotado √((-0.30)² + (-8.48)²) = √(0.09 + 71.91) = 8.49 m. El módulo es invariante.",
          "d) Versores estándar: u_A = -ĵ; u_B = 0.85î + 0.53ĵ; u_{A+B} = (4.24/8.49)î - (7.35/8.49)ĵ = 0.50î - 0.87ĵ."
        ],
        "finalResult": "|A+B| = 8.49 m en ambas bases; u_A = -ĵ, u_B = 0.85î + 0.53ĵ, u_{A+B} = 0.50î - 0.87ĵ."
      }
    ],
    "commonErrorsAlerts": [
      {
        "trap": "Creer que las componentes (Vx, Vy) son invariantes al rotar los ejes",
        "correction": "Las componentes dependen del sistema de referencia; lo que es invariante es el vector geométrico y su módulo."
      },
      {
        "trap": "Dejar unidades de metros en el vector unitario",
        "correction": "Un vector unitario siempre es adimensional porque divide un vector en metros entre su módulo en metros."
      }
    ],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
        {
          "front": "En la Figura 1 de la Guía 1 (B + C = A), ¿qué operación gráfica representa C?",
          "back": "C = A - B (resta vectorial: va desde la punta de B hasta la punta de A)."
        },
        {
          "front": "¿Cuánto vale el módulo de A + B cuando |A|=10 m (-y) y |B|=5 m (32°)?",
          "back": "8.49 m en cualquier sistema cartesiano rotado."
        }
      ],
      "cornellSynthesis": {
        "cues": [
          "Resta punta-cola",
          "Base estándar vs rotada",
          "Invarianza del módulo",
          "Versores unitarios"
        ],
        "notes": [
          "1. Componentes cambian al rotar θ; norma euclidiana no cambia.",
          "2. Puedes experimentar dinámicamente el ángulo de 32° en el Laboratorio Vectorial."
        ],
        "summary": "Resolución integral de la Guía 1 de Física General I (Prof. Alfaro-Monger & Ramirez)."
      },
      "conceptMapNodes": "Guía 1: Vectores (Física I)\n  ├── Resta Gráfica (B + C = A => C = A - B)\n  ├── Ejes Estándar (4.24î - 7.35ĵ m)\n  ├── Ejes Rotados 32° (-0.30î' - 8.48ĵ' m)\n  └── Invarianza (|A+B| = 8.49 m) y Versores û"
    },
    "generatedQuestions": [
      {
        "area": "Física I & Laboratorio I · Escuela de Física (UCV Ciencias)",
        "tema": "Invarianza bajo Rotación de Ejes (Guía 1)",
        "tipo": "opcion_multiple",
        "pregunta": "Si se rotan los ejes cartesianos $32^\\circ$ en sentido antihorario, ¿qué ocurre con las componentes y el módulo de $\\vec{A} + \\vec{B}$?",
        "opciones": [
          "Las componentes $(V_{x'}, V_{y'})$ cambian respecto a $(V_x, V_y)$, pero el módulo $|\\vec{A} + \\vec{B}| \\approx 8.49\\,\\mathrm{m}$ permanece exactamente igual",
          "Tanto las componentes como el módulo cambian al rotar los ejes",
          "Las componentes permanecen iguales pero el módulo aumenta por el factor $\\cos 32^\\circ$",
          "El módulo se reduce a $|\\vec{A}| - |\\vec{B}| = 5\\,\\mathrm{m}$"
        ],
        "correcta": "Las componentes $(V_{x'}, V_{y'})$ cambian respecto a $(V_x, V_y)$, pero el módulo $|\\vec{A} + \\vec{B}| \\approx 8.49\\,\\mathrm{m}$ permanece exactamente igual",
        "justificacion": "**Concepto Fundamental:** Invarianza rotacional de magnitudes vectoriales.\n\n**Resolución:** Una rotación ortogonal preserva el producto escalar y por tanto la norma $|\\vec{A}+\\vec{B}| = 8.49\\,\\mathrm{m}$, aunque cambien las proyecciones sobre los nuevos ejes."
      }
    ],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-fis1-medida-vectores"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-lab1-density"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-lab1-density"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-lab1-density"],
  }
];
