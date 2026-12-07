/**
 * @file santiago_quimica1.ts
 * @description Guías Académicas Deconstruidas Oficiales (7 Pilares) para SANTIAGO_QUIMICA1_GUIDES.
 * Basado integralmente en Ralph H. Petrucci (Química General 10ª Ed., Cap. 1–13)
 * y Raymond Chang & Kenneth A. Goldsby (Química 12ª Ed., Cap. 1–12) · Código 3401 UCV Ciencias.
 */

import type { DeconstructedAcademicGuide } from '../../types/deconstruction.types';
import { SANTIAGO_MULTIMEDIA_CATALOG } from '../santiago_multimedia';
import { SANTIAGO_RESEARCH_PROMPTS } from '../santiago_prompts';

export const SANTIAGO_QUIMICA1_GUIDES: DeconstructedAcademicGuide[] = [
  {
    "id": "santiago-qgi-propiedades-guide",
    "evaluationEventId": "santiago-qgi-parcial-1",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 1 / Chang Cap. 1: Materia, Unidades SI, Cifras y Densidad",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 1 de Petrucci (10ª Ed., pp. 1–33) y Chang (12ª Ed., pp. 1–37): método científico, sustancias puras vs mezclas, escala Kelvin/SI, análisis dimensional, densidad por desplazamiento y cifras significativas."
},
    "phenomenonAndTheory": "### CAPÍTULO 1 (Petrucci 10ª Ed. pp. 1–33 · Chang 12ª Ed. pp. 1–37) · Materia, Método Científico y Propiedades\n\n• **Clasificación de la Materia (Secc. 1.3 Petrucci / 1.4 Chang):** La materia se divide en **sustancias puras** (elementos indivisibles químicamente como $\\mathrm{Co}$ o compuestos de composición fija como $\\mathrm{CO}$) y **mezclas** (homogéneas/disoluciones de una sola fase vs heterogéneas). Las propiedades intensivas ($d, T_{\\mathrm{eb}}, T_f$) no dependen de la cantidad de materia; las extensivas ($m, V, H$) sí.\n\n• **Mediciones SI, Temperatura y Densidad (Secc. 1.4–1.5):** Unidades base SI: $\\mathrm{kg}, \\mathrm{m}, \\mathrm{s}, \\mathrm{K}, \\mathrm{mol}, \\mathrm{A}, \\mathrm{cd}$, con $T(\\mathrm{K}) = t(^\\circ\\mathrm{C}) + 273.15$. La densidad $d = m/V$ se determina experimentalmente en sólidos irregulares por desplazamiento de líquido (*Ej. 1.3 Petrucci: un sólido sumergido desaloja un volumen exacto de agua cuya masa pesada dividida por $d_{\\mathrm{agua}}$ entrega $V$*).\n\n### INCERTIDUMBRE, PRECISIÓN Y CIFRAS SIGNIFICATIVAS\n\n• **Exactitud vs Precisión y Reglas de Redondeo (Secc. 1.6–1.7 Petrucci / 1.8 Chang):** Exactitud mide cercanía al valor verdadero; precisión mide reproducibilidad entre réplicas. En multiplicación/división manda el menor número de cifras significativas totales; en suma/resta manda el menor número de posiciones decimales (ej. error absoluto mayor en $(2.06 \\pm 0.01)\\times 10^2 + (1.32 \\pm 0.01)\\times 10^4$, Petrucci p. 23).\n\n> **Regla Práctica (Petrucci p. 23 & Chang p. 24):** Nunca redondees resultados intermedios en calculadora; conserva todas las cifras durante la cadena de factores unitarios y redondea únicamente el valor final reportado.",
    "glossary": [
      {
            "term": "Sustancia Pura",
            "symbolOrUnit": "\\text{Elementos y Compuestos}",
            "definition": "Materia que tiene una composición química fija y propiedades características definidas e inalterables en cualquier muestra."
      },
      {
            "term": "Mezcla Homogénea (Disolución)",
            "symbolOrUnit": "\\text{Fase única uniforme}",
            "definition": "Combinación física de dos o más sustancias que se distribuyen uniformemente a nivel molecular formando una sola fase visual."
      },
      {
            "term": "Propiedad Intensiva",
            "symbolOrUnit": "\\rho, T, P",
            "definition": "Propiedad física que no depende de la cantidad de masa presente en la muestra, como la densidad, temperatura y punto de ebullición."
      },
      {
            "term": "Cifras Significativas",
            "symbolOrUnit": "\\text{Dígitos seguros } + 1 \\text{ estimado}",
            "definition": "Todos los dígitos medidos con certeza por la escala de un instrumento analítico más un único dígito final estimado o incierto."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Densidad de una Sustancia",
                  "latex": "\\rho = \\frac{m}{V} \\quad [\\mathrm{g/cm^3} \\text{ o } \\mathrm{kg/m^3}]",
                  "application": "Relación intensiva entre la masa inercial y el volumen ocupado por el material a temperatura fija."
            },
            {
                  "name": "Propagación en Suma y Resta",
                  "latex": "\\text{Decimales}(A \\pm B) = \\min(\\text{Dec}(A), \\text{Dec}(B))",
                  "application": "El resultado no puede tener más decimales que la medida experimental menos precisa."
            },
            {
                  "name": "Propagación en Multiplicación y División",
                  "latex": "\\text{Cifras}(A \\cdot B) = \\min(\\text{CS}(A), \\text{CS}(B))",
                  "application": "El resultado final conserva el número de cifras significativas del factor más limitado."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Identificar si la muestra es sustancia pura o mezcla verificando si se separa por métodos físicos.",
            "Paso 2: Registrar cada dato experimental con la apreciación del instrumento utilizado.",
            "Paso 3: Para conversiones, plantear factores unitarios fraccionarios cancelando unidades en diagonal.",
            "Paso 4: En sumas/restas, redondear al menor número de decimales entre los sumandos.",
            "Paso 5: En multiplicaciones/divisiones, redondear al menor número de cifras significativas totales.",
            "Regla 1: Los ceros entre dígitos distintos de cero siempre son significativos.",
            "Regla 2: Los ceros a la izquierda jamás son significativos; solo posicionan el punto decimal.",
            "Regla 3: Los factores exactos (ej. 1 kg = 1000 g) tienen infinitas cifras significativas."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 1): Cálculo Metrológico de Densidad con Propagación de Cifras",
            "problemStatement": "En el laboratorio de Química I de la UCV, un estudiante pesa una barra cilíndrica de metal en balanza analítica registrando 48.362 g. En una probeta graduada con agua hasta 25.0 mL, introduce la barra y el nivel sube a 31.2 mL. Calcule la densidad del metal en g/cm³ aplicando rigurosamente las reglas de cifras significativas, e identifique de qué metal se trata sabiendo que el Hierro tiene densidad 7.87 g/cm³ y el Níquel 8.90 g/cm³.",
            "deductiveSteps": [
                  "Paso 1: Volumen por desplazamiento: V = V_final - V_inicial = 31.2 mL - 25.0 mL = 6.2 mL.",
                  "Paso 2: Cifras en la resta: 31.2 y 25.0 tienen 1 decimal cada uno. La resta 6.2 mL conserva 1 decimal y tiene únicamente 2 cifras significativas.",
                  "Paso 3: Cálculo de densidad: d = m / V = 48.362 g / 6.2 mL = 7.800322... g/mL.",
                  "Paso 4: Cifras en la división: la masa tiene 5 cifras (48.362) y el volumen tiene 2 cifras (6.2). El resultado debe redondearse a 2 cifras significativas: d = 7.8 g/mL = 7.8 g/cm³.",
                  "Paso 5: Identificación: El valor 7.8 g/cm³ concuerda con el Hierro (7.87 g/cm³), con un error experimental menor al 1%."
            ],
            "finalResult": "En la química experimental de la UCV, un cálculo con cifras significativas mal redondeadas anula la validez del reporte analítico."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de ceros a la izquierda",
            "correction": "Contar 0.0045 como 5 cifras; los ceros a la izquierda solo indican orden de magnitud, el número tiene 2 cifras significativas."
      },
      {
            "trap": "Trampa de la resta con pérdida de precisión",
            "correction": "Restar 15.42 - 15.40 = 0.02 y creer que tiene 4 cifras; el resultado solo tiene 1 cifra significativa."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál es la regla de cifras significativas para sumas y restas?",
                  "back": "El resultado debe redondearse para que coincida con el menor número de lugares decimales de los términos sumados o restados."
            },
            {
                  "front": "¿Cuál es la regla de cifras significativas para multiplicaciones y divisiones?",
                  "back": "El resultado debe tener el mismo número de cifras significativas que la medida original con menor número de cifras significativas."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Propiedad Intensiva",
                  "Regla de Decimales",
                  "Regla de Cifras Totales",
                  "Apreciación"
            ],
            "notes": [
                  "1. Densidad: magnitud intensiva d = m/V.",
                  "2. Sumas/Restas: conservan el menor número de decimales.",
                  "3. Multiplicaciones/Divisiones: conservan el menor número de cifras totales.",
                  "4. 1 mL = 1 cm³ exactamente."
            ],
            "summary": "Metrología química, cifras significativas y clasificación fundamental de la materia en el laboratorio universitario."
      },
      "conceptMapNodes": "Medidas y Cifras\n  ├── Materia: Sustancias puras vs Mezclas (homogéneas / heterogéneas)\n  ├── Regla Suma/Resta: Menor número de decimales\n  └── Regla Mult/Div: Menor número de cifras significativas totales"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Cifras Significativas y Densidad",
            "tipo": "opcion_multiple",
            "pregunta": "Un estudiante de Química I pesa un sólido registrando $25.40\\,\\text{g}$ y mide su volumen en probeta obteniendo un cambio de $10.0\\,\\text{mL}$ a $13.2\\,\\text{mL}$. ¿Cómo debe reportar la densidad aplicando las reglas de cifras significativas?",
            "opciones": [
                  "$7.9\\,\\text{g/mL}$ (2 cifras significativas)",
                  "$7.9375\\,\\text{g/mL}$ (5 cifras significativas)",
                  "$7.94\\,\\text{g/mL}$ (3 cifras significativas)",
                  "$8\\,\\text{g/mL}$ (1 cifra significativa)"
            ],
            "correcta": "$7.9\\,\\text{g/mL}$ (2 cifras significativas)",
            "justificacion": "**Concepto Fundamental:** Propagación de Cifras en Resta y División.\n\n**Resolución:** El volumen es $\\Delta V = 13.2 - 10.0 = 3.2\\,\\text{mL}$, con 1 decimal y por tanto solo 2 cifras significativas. En la división $\\rho = \\frac{25.40}{3.2}$, la masa tiene 4 cifras pero el volumen limita a 2 cifras significativas. Por tanto, $7.9375$ se redondea estrictamente a $7.9\\,\\text{g/mL}$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Cifras Significativas en Operaciones Combinadas",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuántas cifras significativas tiene el resultado de la operación combinada $\\frac{12.45 - 12.41}{3.200}$?",
            "opciones": [
                  "Exactamente 1 cifra significativa",
                  "Exactamente 2 cifras significativas",
                  "Exactamente 4 cifras significativas",
                  "Infinitas cifras por ser factores teóricos"
            ],
            "correcta": "Exactamente 1 cifra significativa",
            "justificacion": "**Concepto Fundamental:** Pérdida de Precisión en Restas de Magnitudes Cercanas.\n\n**Resolución:** En el numerador: $12.45 - 12.41 = 0.04$ (conserva 2 decimales, pero el valor numérico $0.04$ tiene una sola cifra significativa: el 4). Al dividir $0.04$ (1 cifra) entre $3.200$ (4 cifras), el resultado final $0.0125$ debe redondearse a una sola cifra: $0.01$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Clasificación de Propiedades",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál de las siguientes magnitudes físicas de una muestra líquida es una propiedad intensiva?",
            "opciones": [
                  "La densidad a $20^\\circ\\text{C}$",
                  "La masa total de la muestra",
                  "El volumen en litros que ocupa",
                  "La capacidad calorífica total en Joules/K"
            ],
            "correcta": "La densidad a $20^\\circ\\text{C}$",
            "justificacion": "**Concepto Fundamental:** Propiedades Intensivas vs Extensivas.\n\n**Resolución:** Las propiedades intensivas no dependen de la cantidad de materia de la muestra. La densidad $\\rho = m/V$, el punto de ebullición y la temperatura son intensivas; la masa y el volumen son extensivas porque se duplican si se duplica la cantidad de sustancia."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-propiedades"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-propiedades"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-propiedades"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-propiedades"],
  },
  {
    "id": "santiago-qgi-atomos-guide",
    "evaluationEventId": "santiago-qgi-parcial-1",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 2–3 / Chang Cap. 2: Átomos, Isótopos, Mol y Nomenclatura",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulos 2–3 de Petrucci (10ª Ed., pp. 34–110) y Cap. 2 de Chang (12ª Ed., pp. 38–74): leyes ponderales, espectrómetro de masas, número atómico Z, isótopos, constante de Avogadro, estados de oxidación y nomenclatura."
},
    "phenomenonAndTheory": "### CAPÍTULO 2 (Petrucci pp. 34–67 · Chang pp. 38–74) · Leyes Ponderales, Átomo Nuclear e Isótopos\n\n• **Teoría Atómica y Experimentos Históricos:** Lavoisier (conservación de masa), Proust (proporciones definidas) y Dalton (proporciones múltiples) fundamentan la combinación química. Thomson ($e/m_e$), Millikan (carga del electrón) y Rutherford (dispersión $\\alpha$ en lámina de oro) establecieron el modelo del núcleo denso positivo ($p^+$ de número $Z$ y neutrones $N$) rodeado de electrones.\n\n• **Isótopos y Espectrómetro de Masas (Secc. 2.5 Petrucci / 3.4 Chang):** Átomos de igual $Z$ y distinto número másico $A = Z + N$ difieren en neutrones. La masa atómica tabulada pondera cada isótopo por su abundancia fraccionaria medida por espectrometría de masas sobre el patrón $^{12}\\mathrm{C} = 12\\,\\mathrm{u}$.\n\n### CAPÍTULO 3 (Petrucci pp. 68–110 · Chang pp. 50–66) · Compuestos, Mol y Nomenclatura\n\n• **Mol y Estados de Oxidación:** Un mol equivale a $6.02214\\times 10^{23}$ entidades elementales (constante de Avogadro). Asignar números de oxidación permite formular oxoácidos, oxianiones, hidratos y sales inorgánicas y distinguir grupos funcionales orgánicos básicos (alcanos, alcoholes `-ol`, ácidos carboxílicos `-oico`, *Ej. 3.15 Petrucci*).",
    "glossary": [
      {
            "term": "Número Atómico (Z)",
            "symbolOrUnit": "Z = p^+",
            "definition": "Número de protones en el núcleo atómico que define la identidad química irrevocable de cada elemento."
      },
      {
            "term": "Número Másico (A)",
            "symbolOrUnit": "A = Z + N",
            "definition": "Suma total de nucleones (protones más neutrones) presentes en el núcleo del átomo."
      },
      {
            "term": "Isótopos",
            "symbolOrUnit": "^{A}_{Z}\\text{X}",
            "definition": "Átomos con el mismo número de protones pero diferente cantidad de neutrones, teniendo idéntico comportamiento químico pero diferente masa física."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Masa Atómica Promedio Ponderada",
                  "latex": "\\bar{A} = \\sum_{i=1}^n x_i \\cdot m_i = x_1 m_1 + x_2 m_2 + \\dots",
                  "application": "Calcular el peso atómico de la tabla periódica sumando el producto de cada masa isotópica por su fracción molar de abundancia."
            },
            {
                  "name": "Ley de Proporciones Múltiples de Dalton",
                  "latex": "\\frac{m_B(\\text{Compuesto II})}{m_B(\\text{Compuesto I})} = \\frac{p}{q} \\in \\mathbb{Q}^+",
                  "application": "Comprobar que las masas de un elemento que se combinan con masa constante de otro están en relación entera pequeña."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Convertir porcentajes de abundancia a fracciones decimales dividiendo entre 100.",
            "Paso 2: Multiplicar cada masa isotópica exacta por su respectiva fracción de abundancia.",
            "Paso 3: Sumar los productos ponderados y redondear según cifras significativas.",
            "Paso 4: Para proporciones múltiples, fijar 1 gramo del primer elemento en ambos compuestos y dividir las masas del segundo elemento."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 1): Cálculo de Masa Atómica Promedio del Cloro",
            "problemStatement": "El Cloro natural está formado por dos isótopos estables: Cl-35 con masa 34.96885 u y abundancia natural del 75.77%, y Cl-37 con masa 36.96590 u y abundancia del 24.23%. Calcule la masa atómica promedio del Cloro que debe reportarse en la tabla periódica con 4 cifras significativas.",
            "deductiveSteps": [
                  "Paso 1: Fracciones decimales: f(Cl-35) = 75.77 / 100 = 0.7577; f(Cl-37) = 24.23 / 100 = 0.2423.",
                  "Paso 2: Aporte de Cl-35: 0.7577 * 34.96885 u = 26.49589 u.",
                  "Paso 3: Aporte de Cl-37: 0.2423 * 36.96590 u = 8.95683 u.",
                  "Paso 4: Suma total: Masa = 26.49589 u + 8.95683 u = 35.4527 u.",
                  "Paso 5: Redondeo: Redondeando a 4 cifras significativas según las abundancias: 35.45 u."
            ],
            "finalResult": "El valor ponderado 35.45 u coincide exactamente con el valor canónico del Cloro en la tabla periódica oficial de la UCV."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa del promedio aritmético simple",
            "correction": "Sumar (35 + 37)/2 = 36 u ignorando que el isótopo 35 es tres veces más abundante que el 37."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Qué enuncia la Ley de las Proporciones Múltiples de Dalton?",
                  "back": "Cuando dos elementos se combinan para formar más de un compuesto, las masas de uno de ellos que se unen con una masa fija del otro guardan una relación de números enteros sencillos."
            },
            {
                  "front": "¿Cómo se calcula la masa atómica promedio de un elemento con varios isótopos?",
                  "back": "Multiplicando la masa exacta de cada isótopo por su abundancia fraccionaria decimal y sumando todos los términos."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Leyes Ponderales",
                  "Proporciones Definidas",
                  "Proporciones Múltiples",
                  "Isótopos"
            ],
            "notes": [
                  "1. Lavoisier: Masa reactivos = Masa productos.",
                  "2. Proust: Proporción fija de masas en un compuesto.",
                  "3. Dalton: Relaciones de enteros sencillos en múltiples compuestos.",
                  "4. Masa atómica = Promedio ponderado de isótopos."
            ],
            "summary": "Evolución histórica de las leyes de combinación química y estructura atómica fundamental."
      },
      "conceptMapNodes": "Leyes Ponderales e Isótopos\n  ├── Leyes: Lavoisier (Masa) | Proust (Definidas) | Dalton (Múltiples)\n  └── Isótopos: Mismo Z, distinto A -> Masa = Promedio ponderado"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Masa Atómica Ponderada de Isótopos",
            "tipo": "opcion_multiple",
            "pregunta": "El elemento Galio ($Z = 31$) posee dos isótopos estables: $^{69}\\text{Ga}$ ($68.925\\,\\text{u}$, $60.11\\%$) y $^{71}\\text{Ga}$ ($70.925\\,\\text{u}$, $39.89\\%$) . ¿Cuál es su masa atómica promedio?",
            "opciones": [
                  "$69.72\\,\\text{u}$",
                  "$69.93\\,\\text{u}$ (promedio aritmético simple)",
                  "$68.93\\,\\text{u}$",
                  "$70.50\\,\\text{u}$"
            ],
            "correcta": "$69.72\\,\\text{u}$",
            "justificacion": "**Concepto Fundamental:** Promedio Ponderado de Isótopos.\n\n**Resolución:** $\\bar{A} = (0.6011)(68.925) + (0.3989)(70.925) = 41.4308 + 28.2920 = 69.7228\\,\\text{u} \\approx 69.72\\,\\text{u}$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Ley de Proporciones Múltiples",
            "tipo": "opcion_multiple",
            "pregunta": "El nitrógeno forma dos óxidos: en el primero $14.0\\,\\text{g}$ de N se unen a $16.0\\,\\text{g}$ de O; en el segundo $14.0\\,\\text{g}$ de N se unen a $32.0\\,\\text{g}$ de O. ¿Qué ley fundamental comprueba este hecho?",
            "opciones": [
                  "La Ley de las Proporciones Múltiples de Dalton, porque la relación de masas de oxígeno es $16:32 = 1:2$",
                  "La Ley de la Conservación de la Masa de Lavoisier exclusivamente",
                  "La Ley de los Gases Ideales de Charles",
                  "El Principio de Exclusión de Pauli"
            ],
            "correcta": "La Ley de las Proporciones Múltiples de Dalton, porque la relación de masas de oxígeno es $16:32 = 1:2$",
            "justificacion": "**Concepto Fundamental:** Ley de las Proporciones Múltiples.\n\n**Resolución:** Al mantener fija la masa de nitrógeno ($14.0\\,\\text{g}$), las masas de oxígeno que se combinan ($16.0\\,\\text{g}$ en $\\text{NO}$ y $32.0\\,\\text{g}$ en $\\text{NO}_2$) están en relación exacta de números enteros pequeños: $32.0 / 16.0 = 2/1 = 1:2$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Partículas Subatómicas en Iones",
            "tipo": "opcion_multiple",
            "pregunta": "Para el ion sulfuro $^{34}_{16}\\text{S}^{2-}$, ¿cuál es el número exacto de protones, neutrones y electrones respectivamente?",
            "opciones": [
                  "16 protones, 18 neutrones y 18 electrones",
                  "16 protones, 16 neutrones y 18 electrones",
                  "18 protones, 16 neutrones y 16 electrones",
                  "16 protones, 34 neutrones y 18 electrones"
            ],
            "correcta": "16 protones, 18 neutrones y 18 electrones",
            "justificacion": "**Concepto Fundamental:** Número Atómico, Número Másico y Carga Iónica.\n\n**Resolución:** $Z = 16$ indica 16 protones. El número de neutrones es $A - Z = 34 - 16 = 18$ neutrones. La carga $2-$ indica que ha ganado 2 electrones sobre el átomo neutro: $16 + 2 = 18$ electrones."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-atomos"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-atomos"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-atomos"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-atomos"],
  },
  {
    "id": "santiago-qgi-cuantica-guide",
    "evaluationEventId": "santiago-qgi-parcial-1",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 8 / Chang Cap. 7: Cuántica, Orbitales y Configuraciones",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 8 de Petrucci (10ª Ed., pp. 294–359) y Cap. 7 de Chang (12ª Ed., pp. 274–325): Planck, efecto fotoeléctrico, Bohr/Rydberg, de Broglie, Schrödinger, 4 números cuánticos, Aufbau, Hund y anomalías Cr/Cu."
},
    "phenomenonAndTheory": "### CAPÍTULO 8 (Petrucci pp. 294–359 · Chang pp. 274–325) · Teoría Cuántica y Dualidad Onda-Partícula\n\n• **Cuantización y Espectros:** Planck ($E = h\\nu = hc/\\lambda$) y Einstein (efecto fotoeléctrico $h\\nu = \\Phi + E_c$) mostraron la naturaleza fotónica de la luz. El átomo de Bohr cuantizó los niveles del hidrógeno ($E_n = -R_H / n^2$, $R_H = 2.179\\times 10^{-18}\\,\\mathrm{J}$); de Broglie propuso $\\lambda = h/(mv)$ y Heisenberg limitó la precisión simultánea posición-momento.\n\n### MECÁNICA ONDULATORIA Y CONFIGURACIONES ELECTRÓNICAS\n\n• **Números Cuánticos y Principio de Construcción:** La ecuación de Schrödinger genera orbitales caracterizados por $(n, \\ell, m_\\ell, m_s)$. Para átomos multielectrónicos rigen Aufbau (orden de energía $n + \\ell$), Exclusión de Pauli (máximo 2 $e^-$ por orbital con espines opuestos) y Regla de Hund (máxima multiplicidad paralela en subniveles degenerados).\n\n> **Anomalías Clásicas (Petrucci Secc. 8.11 / Chang Secc. 7.9):** Los orbitales semillenos o llenos otorgan estabilidad extra: $\\mathrm{Cr}\\,(Z=24): [\\mathrm{Ar}]4s^1 3d^5$ y $\\mathrm{Cu}\\,(Z=29): [\\mathrm{Ar}]4s^1 3d^{10}$; al ionizarse pierden primero los electrones $4s$.",
    "glossary": [
      {
            "term": "Número Cuántico Principal (n)",
            "symbolOrUnit": "n = 1, 2, 3, \\dots",
            "definition": "Determina el nivel energético principal y el tamaño o extensión promedio de la nube electrónica."
      },
      {
            "term": "Número Cuántico Azimutal (l)",
            "symbolOrUnit": "l = 0, 1, \\dots, (n-1)",
            "definition": "Define la forma geométrica del orbital atómico: l = 0 (s, esférico), l = 1 (p, bilobular), l = 2 (d), l = 3 (f)."
      },
      {
            "term": "Número Cuántico Magnético (ml)",
            "symbolOrUnit": "m_l = -l, \\dots, 0, \\dots, +l",
            "definition": "Determina la orientación espacial del orbital bajo la influencia de un campo magnético exterior."
      },
      {
            "term": "Número Cuántico de Espín (ms)",
            "symbolOrUnit": "m_s = \\pm \\frac{1}{2}",
            "definition": "Momento angular intrínseco de giro del electrón sobre su propio eje."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Energía del Fotón (Planck-Einstein)",
                  "latex": "E = h\\nu = \\frac{hc}{\\lambda}, \\quad h = 6.626 \\times 10^{-34}\\,\\mathrm{J\\cdot s}",
                  "application": "Calcular la energía emitida o absorbida en transiciones electrónicas cuánticas."
            },
            {
                  "name": "Regla de Energía de Madelung",
                  "latex": "(n + l) \\text{ determina el orden de llenado}",
                  "application": "Si dos subniveles tienen igual suma (n+l), se llena primero el de menor n (ej. 4s se llena antes de 3d)."
            },
            {
                  "name": "Anomalías Cuánticas Canónicas",
                  "latex": "\\mathrm{Cr}: [\\mathrm{Ar}] 4s^1 3d^5, \\quad \\mathrm{Cu}: [\\mathrm{Ar}] 4s^1 3d^{10}",
                  "application": "Promoción de un electrón del orbital 4s a la subcapa 3d para maximizar la energía de canje cuántica."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Determinar el número total de electrones a ubicar a partir del número atómico Z (ajustando por carga neta si es un ion).",
            "Paso 2: Seguir la regla de las diagonales (1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p, 5s...).",
            "Paso 3: Verificar si el elemento es Cromo (Z=24) o Cobre (Z=29) para aplicar la anomalía [Ar] 4s1 3d5 o [Ar] 4s1 3d10.",
            "Paso 4: En cationes de metales de transición, retirar primero los electrones del nivel más externo n=4 (los electrones 4s) antes de tocar los 3d.",
            "Paso 5: Dibujar las cajas de orbitales aplicando la regla de Hund (ubicar un electrón con espín paralelo en cada caja antes de aparear)."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 1): Configuración Electrónica del Cobre y Números Cuánticos",
            "problemStatement": "Escriba la configuración electrónica en el estado fundamental para el átomo neutro de Cobre (Z = 29) y para su catión cuproso Cu+. Indique el conjunto completo de números cuánticos (n, l, ml, ms) para el electrón más externo del átomo neutro y señale si es paramagnético o diamagnético.",
            "deductiveSteps": [
                  "Paso 1: Configuración estándar de Aufbau: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁹.",
                  "Paso 2: Corrección por anomalía cuántica: Una subcapa d totalmente llena (d10) confiere una estabilidad energética superior. La configuración real es: [Ar] 4s¹ 3d¹⁰.",
                  "Paso 3: Electrón más externo: El nivel principal más alejado es n = 4, que corresponde al orbital 4s. Contiene un único electrón solitario.",
                  "Paso 4: Números cuánticos del electrón 4s: n = 4; l = 0 (subnivel s); ml = 0 (única orientación para l=0); ms = +1/2. Conjunto: (4, 0, 0, +1/2).",
                  "Paso 5: Ionización Cu+: Al formar cationes, los metales de transición pierden primero los electrones de la capa más externa (nivel n = 4). Por tanto, pierde el electrón 4s: Cu+: [Ar] 3d¹⁰.",
                  "Paso 6: Magnetismo: El átomo neutro de Cu tiene 1 electrón desapareado en 4s, por lo que es PARAMAGNÉTICO. El ion Cu+ tiene todos sus orbitales 3d llenos con pares apareados, por lo que es DIAMAGNÉTICO."
            ],
            "finalResult": "Las anomalías cuánticas demuestran que la energía total del sistema prevalece sobre el ordenamiento mnemotécnico simple."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de ionización en metales de transición",
            "correction": "Quitar electrones del subnivel 3d en lugar de los 4s al formar iones como Fe²+ o Cu+; siempre se vacía primero el nivel n más alto (4s)."
      },
      {
            "trap": "Trampa de números cuánticos permitidos",
            "correction": "Aceptar combinaciones inválidas como n=2, l=2 (l solo llega hasta n-1=1) o ml=+2 cuando l=1 (ml solo va de -l a +l)."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Por qué el Cobre (Z = 29) presenta la configuración [Ar] 4s¹ 3d¹⁰ en lugar de [Ar] 4s² 3d⁹?",
                  "back": "Porque una subcapa 3d completamente llena (10 electrones) maximiza la simetría esférica y la energía de canje cuántica, reduciendo la energía total del átomo."
            },
            {
                  "front": "¿Cuál es el orden de remoción de electrones al ionizar un metal de transición?",
                  "back": "Se remueven primero los electrones del orbital de mayor número cuántico principal n (el orbital 4s) antes de remover electrones de la subcapa interna 3d."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Números Cuánticos",
                  "Principio de Pauli",
                  "Regla de Hund",
                  "Anomalías Cr y Cu"
            ],
            "notes": [
                  "1. Cuatro números cuánticos: n (nivel), l (forma), ml (orientación), ms (espín).",
                  "2. Pauli: Máximo 2 electrones por orbital con espines opuestos.",
                  "3. Hund: Desaparear al máximo en subniveles degenerados.",
                  "4. Cr ([Ar] 4s¹ 3d⁵) y Cu ([Ar] 4s¹ 3d¹⁰) son anomalías estables."
            ],
            "summary": "Estructura cuántica de la nube electrónica, orbitales atómicos y reglas canónicas de configuración electrónica en la UCV."
      },
      "conceptMapNodes": "Mecánica Cuántica y Electrones\n  ├── Números Cuánticos: n, l (0 a n-1), ml (-l a +l), ms (+- 1/2)\n  ├── Reglas: Aufbau (energía) | Pauli (no 4 iguales) | Hund (espín paralelo)\n  └── Excepciones: Cr ([Ar] 4s¹ 3d⁵) y Cu ([Ar] 4s¹ 3d¹⁰)"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Anomalía Cuántica del Cobre",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál es la configuración electrónica en el estado fundamental para el átomo de Cobre ($Z = 29$) y cuántos electrones desapareados posee?",
            "opciones": [
                  "$[\\text{Ar}] 4s^1 3d^{10}$, con 1 electrón desapareado",
                  "$[\\text{Ar}] 4s^2 3d^9$, con 1 electrón desapareado",
                  "$[\\text{Ar}] 4s^2 3d^9$, con 0 electrones desapareados",
                  "$[\\text{Ar}] 4s^0 3d^{11}$, con 2 electrones desapareados"
            ],
            "correcta": "$[\\text{Ar}] 4s^1 3d^{10}$, con 1 electrón desapareado",
            "justificacion": "**Concepto Fundamental:** Anomalía de Aufbau por Estabilidad Termodinámica.\n\n**Resolución:** El cobre promociona un electrón del subnivel 4s para completar la subcapa 3d10 (completamente llena). Su configuración real es $[\\text{Ar}] 4s^1 3d^{10}$. El orbital 4s contiene 1 electrón solitario, por lo que tiene exactamente 1 electrón desapareado (paramagnético)."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Conjuntos Válidos de Números Cuánticos",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál de los siguientes conjuntos de números cuánticos $(n, l, m_l, m_s)$ es FÍSICAMENTE IMPOSIBLE para un electrón en un átomo?",
            "opciones": [
                  "$n = 2, l = 2, m_l = 0, m_s = +\\frac{1}{2}$",
                  "$n = 3, l = 1, m_l = -1, m_s = -\\frac{1}{2}$",
                  "$n = 4, l = 0, m_l = 0, m_s = +\\frac{1}{2}$",
                  "$n = 3, l = 2, m_l = +2, m_s = -\\frac{1}{2}$"
            ],
            "correcta": "$n = 2, l = 2, m_l = 0, m_s = +\\frac{1}{2}$",
            "justificacion": "**Concepto Fundamental:** Restricciones Cuánticas en los Orbitales.\n\n**Resolución:** El número cuántico azimutal $l$ solo puede tomar valores enteros desde $0$ hasta $n - 1$. Si $n = 2$, los valores permitidos para $l$ son únicamente $0$ y $1$. El valor $l = 2$ es físicamente imposible para el nivel principal $2$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Ionización de Metales de Transición",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál es la configuración electrónica en el estado fundamental para el ion Hierro(II) $\\text{Fe}^{2+}$ ($Z = 26$) y cuántos electrones desapareados contiene?",
            "opciones": [
                  "$[\\text{Ar}] 3d^6$, con 4 electrones desapareados",
                  "$[\\text{Ar}] 4s^2 3d^4$, con 4 electrones desapareados",
                  "$[\\text{Ar}] 3d^6$, con 0 electrones desapareados",
                  "$[\\text{Ar}] 4s^1 3d^5$, con 6 electrones desapareados"
            ],
            "correcta": "$[\\text{Ar}] 3d^6$, con 4 electrones desapareados",
            "justificacion": "**Concepto Fundamental:** Pérdida Preferencial de Electrones 4s en Cationes.\n\n**Resolución:** El átomo neutro de Hierro tiene configuración $[\\text{Ar}] 4s^2 3d^6$. Al ionizarse a $\\text{Fe}^{2+}$, se pierden primero los dos electrones del orbital más externo ($4s$), quedando $[\\text{Ar}] 3d^6$. En los 5 orbitales $d$, al aplicar la regla de Hund hay 1 par apareado y 4 electrones con espines desapareados paralelos."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-cuantica"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-cuantica"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-cuantica"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-cuantica"],
  },
  {
    "id": "santiago-qgi-tabla-guide",
    "evaluationEventId": "santiago-qgi-parcial-1",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 9 / Chang Cap. 8: Tabla Periódica, Z_ef y Tendencias",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 9 de Petrucci (10ª Ed., pp. 360–394) y Cap. 8 de Chang (12ª Ed., pp. 326–367): carga nuclear efectiva Z_ef, radios atómicos e isoelectrónicos, energías de ionización, afinidad electrónica y carácter de óxidos."
},
    "phenomenonAndTheory": "### CAPÍTULO 9 (Petrucci pp. 360–394 · Chang pp. 326–367) · Carga Nuclear Efectiva y Radios\n\n• **Carga Nuclear Efectiva ($Z_{\\mathrm{ef}} = Z - S$):** Los electrones internos apantallan al núcleo de forma imperfecta ($S$), de modo que al avanzar de izquierda a derecha en un período $Z_{\\mathrm{ef}}$ aumenta sostenidamente contrayendo la nube electrónica (menor radio atómico).\n\n• **Series Isoelectrónicas de Iones:** Cationes como $\\mathrm{Mg^{2+}}$ y $\\mathrm{Na^+}$ tienen el mismo número de electrones que $\\mathrm{F^-}$ y $\\mathrm{O^{2-}}$ ($10\\,e^-$), pero mayor carga nuclear $Z$, por lo que a mayor $Z$ menor radio iónico.\n\n### IONIZACIÓN, AFINIDAD ELECTRÓNICA Y ÓXIDOS PERIÓDICOS\n\n• **Energías de Ionización Sucesivas y Afinidad Electrónica:** Arrancar un electrón de capa interna (core) dispara $EI$ en un orden de magnitud; pequeñas caídas ocurren entre grupos $2\\to 13$ ($ns^2$ vs $np^1$) y $15\\to 16$ (repulsión de apareamiento $p$). Además, el carácter de los óxidos del tercer período transita progresivamente de **básico** ($\\mathrm{Na_2O}, \\mathrm{MgO}$) a **anfótero** ($\\mathrm{Al_2O_3}, \\mathrm{BeO}$) y a **ácido** ($\\mathrm{SO_3}, \\mathrm{Cl_2O_7}$, *Ej. 8.6 Chang*).",
    "glossary": [
      {
            "term": "Carga Nuclear Efectiva (Z_ef)",
            "symbolOrUnit": "Z_{\\text{ef}} = Z - S",
            "definition": "Carga neta positiva del núcleo que experimenta realmente un electrón de valencia tras descontar el apantallamiento de electrones internos."
      },
      {
            "term": "Radio Atómico",
            "symbolOrUnit": "r_{\\text{at}} \\quad [\\mathrm{pm} \\text{ o } \\text{\\AA}]",
            "definition": "Mitad de la distancia internuclear entre dos átomos idénticos unidos por un enlace covalente simple."
      },
      {
            "term": "Serie Isoelectrónica",
            "symbolOrUnit": "\\text{Iones con igual número de } e^-",
            "definition": "Conjunto de átomos o iones que poseen exactamente la misma configuración y número de electrones (ej. N³⁻, O²⁻, F⁻, Na⁺, Mg²⁺)."
      },
      {
            "term": "Energía de Ionización (EI)",
            "symbolOrUnit": "\\mathrm{X}(g) \\to \\mathrm{X}^+(g) + e^-",
            "definition": "Energía mínima requerida para arrancar el electrón más débilmente unido a un átomo gaseoso en su estado fundamental."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Ecuación de Carga Nuclear Efectiva",
                  "latex": "Z_{\\text{ef}} = Z - S",
                  "application": "Calcular la fuerza de atracción efectiva sobre la capa de valencia según las reglas empíricas de Slater."
            },
            {
                  "name": "Tendencia del Radio en Series Isoelectrónicas",
                  "latex": "r \\propto \\frac{1}{Z} \\quad (\\text{a electrones constantes})",
                  "application": "A mayor número de protones Z, mayor contracción nuclear y menor radio iónico en especies isoelectrónicas."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Identificar la posición en la tabla (período y grupo) para los elementos a comparar.",
            "Paso 2: Al comparar radios atómicos neutros: aumenta hacia abajo en un grupo (más capas n) y aumenta hacia la izquierda en un período (menor Z_ef).",
            "Paso 3: Para series isoelectrónicas: contar los protones Z; el que tenga mayor Z siempre es el más pequeño.",
            "Paso 4: Para aniones vs átomo neutro: el anión siempre es mayor que el átomo neutro (mayor repulsión electrónica).",
            "Paso 5: Para cationes vs átomo neutro: el catión siempre es mucho menor (menor repulsión y pérdida de capa exterior)."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 1): Comparación Rigurosa de Radios en Serie Isoelectrónica",
            "problemStatement": "Ordene de menor a mayor radio iónico las siguientes especies isoelectrónicas con 10 electrones: O²⁻ (Z=8), F⁻ (Z=9), Na⁺ (Z=11) y Mg²⁺ (Z=12). Justifique formalmente su respuesta en términos de carga nuclear efectiva.",
            "deductiveSteps": [
                  "Paso 1: Todas las especies tienen exactamente 10 electrones con la configuración del Neón: 1s² 2s² 2p⁶.",
                  "Paso 2: Al tener la misma cantidad de electrones en el mismo nivel n = 2, la constante de apantallamiento S es prácticamente constante entre todos los iones.",
                  "Paso 3: Evaluamos el número de protones en el núcleo atómico: O²⁻ tiene Z = 8; F⁻ tiene Z = 9; Na⁺ tiene Z = 11; Mg²⁺ tiene Z = 12.",
                  "Paso 4: Evaluamos la carga nuclear efectiva Z_ef = Z - S: a mayor Z, mayor Z_ef. El Mg²⁺ tiene 12 protones atrayendo a los mismos 10 electrones, ejerciendo la máxima atracción coulombiana.",
                  "Paso 5: El núcleo de Mg²⁺ comprime fuertemente la nube electrónica hacia el centro, dándole el menor radio. Por el contrario, O²⁻ solo tiene 8 protones para frenar la repulsión de 10 electrones, hinchando la nube.",
                  "Paso 6: Orden de menor a mayor radio: Mg²⁺ < Na⁺ < F⁻ < O²⁻."
            ],
            "finalResult": "En especies isoelectrónicas, el radio iónico disminuye monotónicamente al aumentar el número atómico Z."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de creer que más carga positiva significa mayor radio",
            "correction": "Confundir masa o número atómico con radio; a mayor carga positiva nuclear, mayor es la contracción y menor el radio."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Por qué el radio atómico disminuye de izquierda a derecha a lo largo de un período en la tabla periódica?",
                  "back": "Porque aumenta la carga nuclear Z mientras los electrones se incorporan al mismo nivel cuántico n; el apantallamiento es imperfecto, Z_ef aumenta y contrae la nube electrónica."
            },
            {
                  "front": "¿Cuál es la regla para ordenar radios en una serie de iones isoelectrónicos?",
                  "back": "A igual número de electrones, el radio es inversamente proporcional a Z: a mayor número de protones en el núcleo, menor radio iónico."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Z_ef = Z - S",
                  "Radio Atómico",
                  "Serie Isoelectrónica",
                  "Energía de Ionización"
            ],
            "notes": [
                  "1. Z_ef aumenta de izquierda a derecha en un período.",
                  "2. Radio atómico aumenta hacia abajo y a la izquierda.",
                  "3. Especies isoelectrónicas: mayor Z = menor radio.",
                  "4. Cationes son más pequeños; aniones son más grandes."
            ],
            "summary": "Fundamento cuántico de las tendencias periódicas y cálculo de carga nuclear efectiva en la UCV."
      },
      "conceptMapNodes": "Tendencias Periódicas\n  ├── Carga Nuclear Efectiva: Z_ef = Z - S (Aumenta hacia la derecha)\n  ├── Radio Atómico: Crece hacia abajo e izquierda | Isoelectrónicos: menor radio a mayor Z\n  └── Energía de Ionización: Crece hacia arriba y a la derecha"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Series Isoelectrónicas y Radio",
            "tipo": "opcion_multiple",
            "pregunta": "Al comparar los iones isoelectrónicos $\\text{N}^{3-}$, $\\text{O}^{2-}$, $\\text{F}^{-}$ y $\\text{Na}^{+}$ (todos con 10 electrones), ¿cuál presenta el menor radio iónico y por qué?",
            "opciones": [
                  "$\\text{Na}^{+}$, porque posee el mayor número atómico ($Z = 11$) y mayor $Z_{\\text{ef}}$ atrayendo la nube con más fuerza",
                  "$\\text{N}^{3-}$, porque tiene la mayor carga negativa neta",
                  "$\\text{F}^{-}$, porque el flúor es el elemento con mayor electronegatividad",
                  "Todos tienen idéntico radio por poseer exactamente 10 electrones"
            ],
            "correcta": "$\\text{Na}^{+}$, porque posee el mayor número atómico ($Z = 11$) y mayor $Z_{\\text{ef}}$ atrayendo la nube con más fuerza",
            "justificacion": "**Concepto Fundamental:** Carga Nuclear Efectiva en Series Isoelectrónicas.\n\n**Resolución:** En especies isoelectrónicas el apantallamiento electrónico es similar. El sodio posee 11 protones atrayendo 10 electrones, lo que genera la mayor carga nuclear efectiva y contrae fuertemente la nube hacia el centro, haciéndolo el más pequeño de la serie."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Energías de Ionización Sucesivas",
            "tipo": "opcion_multiple",
            "pregunta": "Un elemento desconocido del período 3 presenta las siguientes energías de ionización sucesivas: $I_1 = 738\\,\\text{kJ/mol}$, $I_2 = 1450\\,\\text{kJ/mol}$, $I_3 = 7730\\,\\text{kJ/mol}$. ¿A qué grupo de la tabla periódica pertenece?",
            "opciones": [
                  "Al Grupo 2 (Alcalinotérreos, con 2 electrones de valencia)",
                  "Al Grupo 1 (Alcalinos, con 1 electrón de valencia)",
                  "Al Grupo 13 (Térreos, con 3 electrones de valencia)",
                  "Al Grupo 16 (Calcógenos)"
            ],
            "correcta": "Al Grupo 2 (Alcalinotérreos, con 2 electrones de valencia)",
            "justificacion": "**Concepto Fundamental:** Salto Abrupto en Energías de Ionización Sucesivas.\n\n**Resolución:** Entre $I_2$ ($1450\\,\\text{kJ/mol}$) e $I_3$ ($7730\\,\\text{kJ/mol}$) hay un salto brusco de más de 5 veces la energía. Esto indica que los dos primeros electrones pertenecían a la capa de valencia, y el tercer electrón proviene de un nivel interno cerrado de gas noble. Por tanto, el elemento tiene 2 electrones de valencia (Grupo 2, Magnesio)."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Variación Periódica del Radio",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál de los siguientes átomos neutros presenta el mayor radio atómico?",
            "opciones": [
                  "Potasio ($\\text{K}$, $Z = 19$)",
                  "Calcio ($\\text{Ca}$, $Z = 20$)",
                  "Sodio ($\\text{Na}$, $Z = 11$)",
                  "Bromo ($\\text{Br}$, $Z = 35$)"
            ],
            "correcta": "Potasio ($\\text{K}$, $Z = 19$)",
            "justificacion": "**Concepto Fundamental:** Tendencias del Radio Atómico en la Tabla Periódica.\n\n**Resolución:** El radio atómico aumenta hacia abajo en un grupo (el Potasio en el período 4 tiene más capas que el Sodio en el período 3) y aumenta hacia la izquierda en un período (el Potasio en el Grupo 1 tiene menor $Z_{\\text{ef}}$ que el Calcio en el Grupo 2 y el Bromo en el Grupo 17). Por tanto, el Potasio posee el mayor radio."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-tabla"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-tabla"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-tabla"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-tabla"],
  },
  {
    "id": "santiago-qgi-enlaces-guide",
    "evaluationEventId": "santiago-qgi-parcial-2",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 10 / Chang Cap. 9: Born-Haber, Lewis, Resonancia y Enlaces",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 10 de Petrucci (10ª Ed., pp. 395–448) y Cap. 9 de Chang (12ª Ed., pp. 368–411): energía reticular y ciclo de Born-Haber, electronegatividad, Lewis, carga formal, resonancia, octetos expandidos y entalpías de enlace."
},
    "phenomenonAndTheory": "### CAPÍTULO 10 (Petrucci pp. 395–448 · Chang pp. 368–411) · Enlace Iónico y Estructuras de Lewis\n\n• **Enlace Iónico y Ciclo de Born-Haber:** La energía reticular ($U_0$) mide la estabilidad del sólido cristalino gobernada por la Ley de Coulomb (mayor carga iónica y menor radio $\\implies$ mayor punto de fusión, *ej. $\\mathrm{CaO}\\;2590^\\circ\\mathrm{C}$ vs $\\mathrm{KI}\\;677^\\circ\\mathrm{C}$, Petrucci Ej. 12.8*). Se calcula indirectamente sumando etapas termoquímicas mediante Ley de Hess.\n\n• **Covalencia, Carga Formal y Resonancia:** Para discriminar estructuras de Lewis alternativas se minimizan las cargas formales ($\\mathrm{CF} = V - N - B/2$) dejando las negativas sobre el átomo más electronegativo. En híbridos de resonancia reales ($\\mathrm{O_3}, \\mathrm{SO_4^{2-}}, \\mathrm{CO_3^{2-}}$) todos los enlaces equivalentes tienen idéntico orden fraccionario y longitud.\n\n### EXCEPCIONES AL OCTETO Y ENERGÍAS DE ENLACE\n\n• **Octetos Incompletos, Radicales y Capa Expandida:** B y Be forman octetos incompletos ($\\mathrm{BF_3}$); especies impares como $\\mathrm{NO}$ quedan como radicales libres; elementos del período 3+ ($\\mathrm{P}, \\mathrm{S}, \\mathrm{Cl}, \\mathrm{Xe}$) expanden el octeto a 10–12 $e^-$. Además, $\\Delta H^\\circ_{\\mathrm{reac}} \\approx \\sum BE(\\mathrm{reactivos}) - \\sum BE(\\mathrm{productos})$ (*Ec. 9.3 Chang*).",
    "glossary": [
      {
            "term": "Ciclo de Born-Haber",
            "symbolOrUnit": "\\Delta H_f^\\circ = \\Delta H_{\\text{sub}} + \\frac{1}{2}D + EI + AE + U_0",
            "definition": "Ciclo termodinámico que desglosa la formación de un cristal iónico en etapas elementales para calcular la energía reticular."
      },
      {
            "term": "Carga Formal (CF)",
            "symbolOrUnit": "\\mathrm{CF} = V - N - \\frac{B}{2}",
            "definition": "Carga electrostática hipotética asignada a cada átomo en una estructura de Lewis asumiendo compartición equitativa."
      },
      {
            "term": "Octeto Expandido",
            "symbolOrUnit": "> 8\\, e^- \\text{ de valencia}",
            "definition": "Capacidad de elementos no metálicos del período 3 o superior para alojar más de 8 electrones utilizando orbitales d disponibles."
      },
      {
            "term": "Prefijo Multiplicativo IUPAC",
            "symbolOrUnit": "\\text{bis, tris, tetraquis}",
            "definition": "Prefijo que se antepone a aniones poliatómicos complejos para evitar ambigüedades numéricas en la nomenclatura sistemática."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Ecuación de Carga Formal",
                  "latex": "\\mathrm{CF} = V - N - \\frac{B}{2}",
                  "application": "V: electrones de valencia libres, N: electrones no enlazantes, B: electrones compartidos en enlaces."
            },
            {
                  "name": "Balance del Ciclo de Born-Haber",
                  "latex": "U_0 = \\Delta H_f^\\circ - \\left( \\Delta H_{\\text{sub}} + \\mathrm{EI} + \\frac{1}{2}D + \\mathrm{AE} \\right)",
                  "application": "Deducción de la energía reticular del cristal iónico a partir de magnitudes termoquímicas medibles."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Contar los electrones de valencia totales sumando los electrones de cada átomo (sumar carga si es anión, restar si es catión).",
            "Paso 2: Elegir el átomo central (el menos electronegativo, excepto el Hidrógeno que siempre es terminal).",
            "Paso 3: Unir los ligandos con enlaces simples y completar octetos de los átomos externos con pares libres.",
            "Paso 4: Colocar electrones sobrantes en el átomo central (octeto expandido si Z >= 15).",
            "Paso 5: Calcular cargas formales para minimizar cargas y evaluar resonancia.",
            "Paso 6: Para nomenclatura sistemática: usar bis, tris, tetraquis cuando el anión ya tiene prefijo numérico interior (ej. Fe2(SO4)3 = tris[tetraoxosulfato] de dihierro)."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 2): Estructura de Lewis del Ion Sulfato y Nomenclatura Sistemática",
            "problemStatement": "a) Dibuje la estructura de Lewis más representativa del ion sulfato SO4²⁻ justificando la expansión del octeto del Azufre mediante el cálculo de cargas formales; b) Escriba su nombre IUPAC sistemático estricto y el nombre sistemático de la sal Fe2(SO4)3.",
            "deductiveSteps": [
                  "Paso 1: Electrones de valencia: S (Grupo 16) = 6; 4 átomos de O (Grupo 16) = 4 * 6 = 24; carga 2- = 2. Total = 6 + 24 + 2 = 32 electrones (16 pares).",
                  "Paso 2: Estructura con solo enlaces simples (octeto estándar): S en el centro con 4 enlaces simples a cada O (8 electrones compartidos) y 3 pares libres en cada O (24 electrones no enlazantes). Cargas formales: Para cada O: CF = 6 - 6 - 2/2 = -1. Para el S: CF = 6 - 0 - 8/2 = +2. Esta estructura acumula demasiada separación de carga (+2 en S y cuatro cargas -1).",
                  "Paso 3: Expansión del octeto: Como el Azufre está en el período 3, puede formar dobles enlaces usando orbitales 3d vacíos. Convertimos dos pares libres de oxígeno en dobles enlaces S=O.",
                  "Paso 4: Cargas formales en la estructura expandida (dos enlaces dobles y dos simples): En los dos O con enlace doble: CF = 6 - 4 - 4/2 = 0. En los dos O con enlace simple: CF = 6 - 6 - 2/2 = -1. En el S central: CF = 6 - 0 - 12/2 = 0. Carga neta: 0 + 0 + (-1) + (-1) = -2. Esta estructura minimiza las cargas formales y es la más representativa.",
                  "Paso 5: Nomenclatura sistemática del ion SO4²⁻: Se nombra como tetraoxosulfato(2-) o tetraoxosulfato(VI).",
                  "Paso 6: Nomenclatura sistemática de Fe2(SO4)3: Al tener radical compuesto tetraoxosulfato, se utiliza el prefijo multiplicativo tris-: tris[tetraoxosulfato] de dihierro (o sulfato de hierro(III))."
            ],
            "finalResult": "La expansión del octeto reduce la carga formal del azufre a cero y los prefijos multiplicativos eliminan cualquier ambigüedad estequiométrica."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de intentar expandir octeto en elementos del período 2",
            "correction": "Intentar expandir el octeto en Carbono, Nitrógeno u Oxígeno; jamás pueden tener más de 8 electrones por carecer de orbitales d."
      },
      {
            "trap": "Trampa de nomenclatura de sales",
            "correction": "Llamar a Fe2(SO4)3 'tri-sulfato de di-hierro' en lugar de usar el prefijo multiplicativo canónico 'tris[tetraoxosulfato] de dihierro'."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál es la fórmula para calcular la carga formal de un átomo en una estructura de Lewis?",
                  "back": "CF = V - N - B/2, donde V son los electrones de valencia libres, N los no enlazantes y B los electrones en enlaces compartidos."
            },
            {
                  "front": "¿Por qué elementos como el Fósforo o el Azufre pueden expandir su octeto pero el Nitrógeno y el Oxígeno no?",
                  "back": "Porque P y S pertenecen al período 3 y tienen orbitales 3d accesibles para albergar más de 8 electrones, mientras que N y O solo tienen orbitales 2s y 2p."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Ciclo Born-Haber",
                  "Carga Formal",
                  "Octeto Expandido",
                  "Nomenclatura IUPAC"
            ],
            "notes": [
                  "1. U_0: Energía reticular en ciclo de Born-Haber.",
                  "2. CF = V - N - B/2 minimizada en la mejor estructura.",
                  "3. Período 3 en adelante puede tener 10 o 12 electrones.",
                  "4. Nomenclatura: Prefijos bis, tris, tetraquis para radicales poliatómicos."
            ],
            "summary": "Teoría del enlace químico, estructuras de Lewis, cargas formales y nomenclatura sistemática en la UCV."
      },
      "conceptMapNodes": "Enlaces Químicos\n  ├── Enlace Iónico: Red cristalina y Ciclo de Born-Haber\n  ├── Enlace Covalente: Lewis -> Carga Formal CF = V - N - B/2 -> Octeto Expandido (n >= 3)\n  └── Nomenclatura IUPAC: Prefijos multiplicativos bis/tris/tetraquis"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Cálculo de Carga Formal",
            "tipo": "opcion_multiple",
            "pregunta": "En la estructura de Lewis del ion monóxido de carbono $\\text{C}\\equiv\\text{O}$ con enlace triple y un par libre en cada átomo, ¿cuáles son las cargas formales del Carbono y del Oxígeno respectivamente?",
            "opciones": [
                  "Carbono: $-1$, Oxígeno: $+1$",
                  "Carbono: $0$, Oxígeno: $0$",
                  "Carbono: $+1$, Oxígeno: $-1$",
                  "Carbono: $-2$, Oxígeno: $+2$"
            ],
            "correcta": "Carbono: $-1$, Oxígeno: $+1$",
            "justificacion": "**Concepto Fundamental:** Cálculo de Cargas Formales $\\text{CF} = V - N - \\frac{B}{2}$.\n\n**Resolución:** El Carbono (Grupo 14) tiene $V = 4$. Posee 1 par libre ($N = 2$) y 3 enlaces ($B = 6$). Por tanto: $\\text{CF}(\\text{C}) = 4 - 2 - 6/2 = -1$. El Oxígeno (Grupo 16) tiene $V = 6$. Posee 1 par libre ($N = 2$) y 3 enlaces ($B = 6$). Por tanto: $\\text{CF}(\\text{O}) = 6 - 2 - 6/2 = +1$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Octetos Expandidos",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál de las siguientes moléculas NO PUEDE presentar octeto expandido bajo ninguna circunstancia?",
            "opciones": [
                  "Trifluoruro de nitrógeno ($\\text{NF}_3$)",
                  "Hexafluoruro de azufre ($\\text{SF}_6$)",
                  "Pentacloruro de fósforo ($\\text{PCl}_5$)",
                  "Tetrafluoruro de xenón ($\\text{XeF}_4$)"
            ],
            "correcta": "Trifluoruro de nitrógeno ($\\text{NF}_3$)",
            "justificacion": "**Concepto Fundamental:** Límite Cuántico del Segundo Período.\n\n**Resolución:** El nitrógeno pertenece al período 2 de la tabla periódica, donde el nivel principal $n = 2$ solo dispone de subniveles $2s$ y $2p$ (máximo 8 electrones). Al carecer de orbitales $d$, no puede expandir el octeto. En cambio, $\\text{S}$, $\\text{P}$ y $\\text{Xe}$ pertenecen a los períodos 3 o superiores y sí pueden expandir su capa de valencia."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Nomenclatura Sistemática IUPAC",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál es el nombre sistemático IUPAC canónico para el compuesto $\\text{Fe}_2(\\text{SO}_4)_3$ según las normas oficiales de la Escuela de Química de la UCV?",
            "opciones": [
                  "Tris[tetraoxosulfato] de dihierro",
                  "Tri-sulfato de di-hierro",
                  "Sulfato férrico anhidro simple",
                  "Tetraóxido de hierro y azufre"
            ],
            "correcta": "Tris[tetraoxosulfato] de dihierro",
            "justificacion": "**Concepto Fundamental:** Nomenclatura Sistemática con Prefijos Multiplicativos.\n\n**Resolución:** Cuando el anión poliatómico ya lleva un prefijo de cantidad en su estructura interior (como tetraoxo- en el radical tetraoxosulfato), la IUPAC y la cátedra de la UCV exigen utilizar prefijos multiplicativos griegos entre corchetes: *tris[tetraoxosulfato] de dihierro* para evitar confusiones."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-enlaces"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-enlaces"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-enlaces"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-enlaces"],
  },
  {
    "id": "santiago-qgi-geometria-guide",
    "evaluationEventId": "santiago-qgi-parcial-2",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 11 / Chang Cap. 10: RPECV, Hibridación y OM",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 11 de Petrucci (10ª Ed., pp. 449–497) y Cap. 10 de Chang (12ª Ed., pp. 412–464): geometría molecular RPECV, momento dipolar, hibridación sp–sp³d², enlaces σ/π, Orbitales Moleculares (OM) y deslocalización en benceno."
},
    "phenomenonAndTheory": "### CAPÍTULO 11 (Petrucci pp. 449–497 · Chang pp. 412–464) · Modelo RPECV y Polaridad\n\n• **Repulsión de Pares de Valencia y Momento Dipolar:** Los pares electrónicos de valencia se disponen minimizando repulsiones bajo la jerarquía Par Libre–Par Libre > Par Libre–Enlace > Enlace–Enlace. Distinguimos la geometría electrónica (todas las nubes) de la geometría molecular (núcleos atómicos), cuya asimetría suma vectorialmente un momento dipolar neto $\\mu \\neq 0$.\n\n### TEORÍA DE ENLACE DE VALENCIA Y ORBITALES MOLECULARES (OM)\n\n• **Hibridación y Enlaces Múltiples:** Combinando orbitales atómicos s, p y d surgen híbridos $sp$ (lineal), $sp^2$ (trigonal plana), $sp^3$ (tetraédrica), $sp^3d$ y $sp^3d^2$. Todo enlace sencillo es $\\sigma$; un doble enlace posee $1\\sigma + 1\\pi$ y un triple $1\\sigma + 2\\pi$. En el benceno $\\mathrm{C_6H_6}$, 6 orbitales $2p$ forman una nube $\\pi$ deslocalizada uniforme.\n\n• **Teoría de Orbitales Moleculares (OM):** Explica el paramagnetismo experimental de $\\mathrm{O_2}$ (dos electrones desapareados en $\\pi^*_{2p}$) y el orden de enlace $\\mathrm{OE} = \\frac{1}{2}(n_{\\mathrm{enl}} - n_{\\mathrm{antienl}})$, recordando la inversión $\\sigma_{2p}/\\pi_{2p}$ en diatómicas ligeras hasta $\\mathrm{N_2}$.",
    "glossary": [
      {
            "term": "Número Estérico (SN)",
            "symbolOrUnit": "\\mathrm{SN} = \\text{enlaces } \\sigma + \\text{pares libres}",
            "definition": "Suma total de átomos enlazados más los pares de electrones solitarios que rodean al átomo central."
      },
      {
            "term": "Geometría Molecular",
            "symbolOrUnit": "\\text{Forma tridimensional real}",
            "definition": "Disposición espacial únicamente de los átomos enlazados en la molécula, ignorando visualmente los pares libres."
      },
      {
            "term": "Momento Dipolar Neto",
            "symbolOrUnit": "\\vec{\\mu} = \\sum \\vec{\\mu}_i \\quad [\\text{Debye, D}]",
            "definition": "Suma vectorial de todos los dipolos de enlace individuales en el espacio tridimensional."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Número Estérico e Hibridación",
                  "latex": "\\mathrm{SN} = 2 \\,(sp), \\quad 3 \\,(sp^2), \\quad 4 \\,(sp^3), \\quad 5 \\,(sp^3d), \\quad 6 \\,(sp^3d^2)",
                  "application": "Deducir el esquema de hibridación del átomo central a partir del conteo de dominios de electrones."
            },
            {
                  "name": "Momento Dipolar Resultante",
                  "latex": "\\vec{\\mu} = q \\cdot \\vec{d}, \\quad \\vec{\\mu}_{\\text{neto}} = \\vec{0} \\implies \\text{No polar}",
                  "application": "Comprobar si la simetría de la molécula anula vectorialmente los dipolos polares individuales."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Dibujar la estructura de Lewis correcta minimizando cargas formales.",
            "Paso 2: Calcular el número estérico SN = (átomos enlazados) + (pares libres sobre el átomo central).",
            "Paso 3: Determinar la geometría electrónica básica (2: lineal, 3: trigonal plana, 4: tetraédrica, 5: bipiramidal trigonal, 6: octaédrica).",
            "Paso 4: Ubicar los pares libres en las posiciones de menor repulsión (en SN=5, siempre en posiciones ecuatoriales a 120°; en SN=6, en posiciones axiales opuestas a 180°).",
            "Paso 5: Nombrar la geometría molecular leyendo solo las posiciones de los átomos (balancín, forma de T, lineal, etc.).",
            "Paso 6: Sumar los vectores de enlace para determinar si el momento dipolar neto es nulo o no nulo."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 2): Geometría Molecular y Polaridad del Tetrafluoruro de Azufre (SF4)",
            "problemStatement": "Para la molécula de tetrafluoruro de azufre (SF4): a) Dibuje la estructura de Lewis; b) Determine el número estérico y la hibridación del átomo central; c) Indique la geometría de pares y la geometría molecular con los ángulos aproximados; d) Justifique si la molécula es polar o no polar.",
            "deductiveSteps": [
                  "Paso 1: Electrones de valencia: S (6) + 4 F (4 * 7 = 28) = 34 electrones (17 pares).",
                  "Paso 2: Estructura de Lewis: S enlazado a 4 átomos de F (8 electrones compartidos). Los 4 F completan sus octetos con 3 pares libres cada uno (24 electrones). Restan: 34 - (8 + 24) = 2 electrones (1 par libre) que se ubican en el átomo central de Azufre.",
                  "Paso 3: Número estérico: SN = 4 enlaces + 1 par libre = 5. Hibridación del S: sp³d.",
                  "Paso 4: Geometría de pares: Bipiramidal trigonal. Para minimizar repulsión, el par libre se ubica en el plano ecuatorial (interactúa a 120° con solo 2 enlaces axiales a 90°).",
                  "Paso 5: Geometría molecular: Al ocultar el par libre ecuatorial, los 4 átomos de flúor forman una estructura de Balancín (see-saw o subibaja).",
                  "Paso 6: Ángulos y polaridad: La repulsión del par libre comprime los enlaces axiales hacia adentro, haciendo que el ángulo axial sea menor a 180° (aprox. 173°) y el ecuatorial menor a 120° (aprox. 102°). Debido a esta asimetría angular, los dipolos de enlace S-F altamente polares no se cancelan vectorialmente: momento dipolar neto mu != 0. La molécula es POLAR."
            ],
            "finalResult": "En geometrías con SN = 5, los pares libres siempre prefieren posiciones ecuatoriales para minimizar la repulsión a 90 grados."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de confundir geometría de pares con geometría molecular",
            "correction": "Responder que el agua o el SF4 son 'tetraédricas'; el tetraedro es la geometría de pares, la geometría molecular del H2O es angular y del SF4 es balancín."
      },
      {
            "trap": "Trampa de posición en bipirámide trigonal",
            "correction": "Colocar el par libre en una posición axial en SN = 5; en posición axial tendría 3 repulsiones desfavorables a 90 grados."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Por qué en una geometría bipiramidal trigonal (SN = 5) los pares solitarios se ubican siempre en el plano ecuatorial?",
                  "back": "Porque en el plano ecuatorial solo tienen 2 vecinos a 90 grados y 2 a 120 grados, minimizando drásticamente la repulsión electrostática comparado con la posición axial."
            },
            {
                  "front": "¿Cuál es la geometría molecular de una especie con 4 enlaces y 2 pares libres (SN = 6, como el XeF4)?",
                  "back": "Cuadrada plana (los dos pares libres se ubican en posiciones axiales opuestas a 180 grados para anular sus repulsiones mutuas)."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Número Estérico SN",
                  "TRPEV / VSEPR",
                  "Balancín vs Cuadrada Plana",
                  "Polaridad Neta"
            ],
            "notes": [
                  "1. SN = Enlaces sigma + Pares libres.",
                  "2. Jerarquía: Par libre - Par libre > Par libre - Enlace > Enlace - Enlace.",
                  "3. SN = 5 con 1 par libre: Balancín (polar).",
                  "4. SN = 6 con 2 pares libres: Cuadrada plana (no polar)."
            ],
            "summary": "Determinación de geometrías moleculares espaciales, hibridación y momentos dipolares netos."
      },
      "conceptMapNodes": "Geometría Molecular TRPEV\n  ├── Número Estérico SN = Enlaces + Pares libres\n  ├── Repulsión: Pares libres distorsionan ángulos\n  └── Formas: Balancín (SN 5, 1 par) | Forma de T (SN 5, 2 pares) | Cuadrada plana (SN 6, 2 pares)"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Geometría TRPEV del SF4",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál es la geometría molecular real del tetrafluoruro de azufre ($\\text{SF}_4$) según el modelo de repulsión de pares de electrones de la capa de valencia (TRPEV)?",
            "opciones": [
                  "Balancín (o subibaja / see-saw)",
                  "Tetraédrica regular",
                  "Cuadrada plana",
                  "Piramidal trigonal"
            ],
            "correcta": "Balancín (o subibaja / see-saw)",
            "justificacion": "**Concepto Fundamental:** Geometría de Pares vs Geometría Molecular con $\\text{SN} = 5$.\n\n**Resolución:** El átomo central de Azufre (Grupo 16) tiene 6 electrones de valencia. Forma 4 enlaces simples con F (4 electrones) y le queda 1 par libre (2 electrones). El número estérico es $4 + 1 = 5$ (geometría de pares bipiramidal trigonal). El par libre se ubica en el plano ecuatorial a $120^\\circ$ para minimizar repulsión, dejando una geometría molecular de Balancín (see-saw)."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Geometría Cuadrada Plana del XeF4",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál es la geometría molecular y el momento dipolar neto del tetrafluoruro de xenón ($\\text{XeF}_4$)?",
            "opciones": [
                  "Cuadrada plana, no polar ($\\vec{\\mu} = 0$)",
                  "Tetraédrica, polar ($\\vec{\\mu} \\neq 0$)",
                  "Balancín, polar ($\\vec{\\mu} \\neq 0$)",
                  "Octaédrica perfecta, polar"
            ],
            "correcta": "Cuadrada plana, no polar ($\\vec{\\mu} = 0$)",
            "justificacion": "**Concepto Fundamental:** Disposición Axial de Pares Libres en $\\text{SN} = 6$.\n\n**Resolución:** El Xenón tiene 8 electrones de valencia. En $\\text{XeF}_4$ forma 4 enlaces y conserva 2 pares libres: $\\text{SN} = 4 + 2 = 6$ (geometría de pares octaédrica). Los dos pares libres se ubican en polos axiales opuestos a $180^\\circ$, cancelando su efecto. Los 4 átomos de Flúor forman una geometría cuadrada plana perfectamente simétrica, cancelando los dipolos de enlace: $\\vec{\\mu}_{\\text{neto}} = 0$ (molécula no polar)."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Distorsión Angular por Pares Libres",
            "tipo": "opcion_multiple",
            "pregunta": "En la serie de hidruros isoelectrónicos $\\text{CH}_4$, $\\text{NH}_3$ y $\\text{H}_2\\text{O}$ (todos con hibridación aproximada $sp^3$ y $\\text{SN} = 4$), ¿por qué el ángulo de enlace disminuye progresivamente ($109.5^\\circ \\to 107.3^\\circ \\to 104.5^\\circ$)?",
            "opciones": [
                  "Porque los pares libres ocupan un volumen mayor y ejercen mayor repulsión sobre los pares enlazantes adyacentes, cerrando el ángulo",
                  "Porque el hidrógeno cambia de estado de oxidación",
                  "Porque la masa del átomo central aumenta",
                  "Porque los enlaces dobles acortan la distancia interatómica"
            ],
            "correcta": "Porque los pares libres ocupan un volumen mayor y ejercen mayor repulsión sobre los pares enlazantes adyacentes, cerrando el ángulo",
            "justificacion": "**Concepto Fundamental:** Jerarquía de Repulsiones Angulares en TRPEV.\n\n**Resolución:** Los pares no enlazantes (solitarios) están atraídos por un solo núcleo atómico, extendiendo su nube de carga y ocupando mayor volumen angular. El metano tiene 0 pares libres ($109.5^\\circ$), el amoníaco tiene 1 par libre que comprime los enlaces a $107.3^\\circ$, y el agua tiene 2 pares libres que ejercen una repulsión aún mayor cerrando el ángulo a $104.5^\\circ$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-geometria"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-geometria"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-geometria"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-geometria"],
  },
  {
    "id": "santiago-qgi-estequiometria-guide",
    "evaluationEventId": "santiago-qgi-parcial-2",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 4 / Chang Cap. 3: Estequiometría, Combustión y Pureza",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 4 de Petrucci (10ª Ed., pp. 111–150) y Cap. 3 de Chang (12ª Ed., pp. 75–117): fórmulas empíricas por análisis de combustión, reactivo limitante, pureza mineral, rendimiento y reacciones consecutivas vs simultáneas."
},
    "phenomenonAndTheory": "### CAPÍTULO 4 (Petrucci pp. 111–150 · Chang pp. 75–117) · Composición, Combustión y Reactivo Limitante\n\n• **Fórmula Empírica, Molecular y Análisis de Combustión:** A partir de porcentajes en masa o de las masas de $\\mathrm{CO_2}$ y $\\mathrm{H_2O}$ recolectadas en combustión orgánica (Chang Secc. 3.6 / Petrucci Ej. Práctico p. 491), convertimos cada elemento a moles y dividimos entre el menor para obtener la fórmula empírica.\n\n• **Cuadros ICF, Pureza y Rendimiento:** Los minerales impuros requieren descontar masa inerte ($m_{\\mathrm{pura}} = m_{\\mathrm{bruta}}\\cdot \\%\\text{pureza}$) antes de dividir por masa molar. El **reactivo limitante** es el de menor razón $n_i / \\nu_i$, dictando el rendimiento teórico; el rendimiento porcentual compara masa experimental real frente a la teórica.\n\n• **Reacciones Consecutivas vs Simultáneas (Petrucci p. 138):** Solo se pueden sumar ecuaciones secuenciales eliminando **intermedios de reacción** producidos en una etapa y consumidos en la siguiente; las reacciones simultáneas independientes no se suman en una ecuación neta ficticia.",
    "glossary": [
      {
            "term": "Mol",
            "symbolOrUnit": "n = \\frac{m}{M} \\quad [\\mathrm{mol}]",
            "definition": "Cantidad de sustancia que contiene exactamente 6.022 x 10²³ entidades elementales (átomos, moléculas, iones)."
      },
      {
            "term": "Reactivo Limitante",
            "symbolOrUnit": "\\min\\left(\\frac{n_i}{c_i}\\right)",
            "definition": "Sustancia que se consume totalmente primero en la reacción química, deteniendo el proceso y fijando el rendimiento teórico."
      },
      {
            "term": "Pureza Porcentual",
            "symbolOrUnit": "\\%P = \\frac{m_{\\text{pura}}}{m_{\\text{muestra}}} \\times 100",
            "definition": "Fracción de masa de sustancia químicamente reactiva contenida en una muestra comercial o mineral impuro."
      },
      {
            "term": "Rendimiento Porcentual",
            "symbolOrUnit": "\\%R = \\frac{\\text{Rendimiento Real}}{\\text{Rendimiento Teórico}} \\times 100",
            "definition": "Porcentaje de producto realmente obtenido en el laboratorio frente al valor estequiométrico ideal calculado."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Conversión Masa a Moles",
                  "latex": "n = \\frac{m}{M}, \\quad m = n \\cdot M",
                  "application": "Transformar gramos pesados en balanza a moles moleculares mediante la masa molar."
            },
            {
                  "name": "Criterio de Reactivo Limitante",
                  "latex": "\\text{Cociente Molar} = \\frac{n_{\\text{reactivo}}}{\\text{Coeficiente Estequiométrico}}",
                  "application": "El reactivo con el menor cociente molar es el limitante indiscutible de la reacción."
            },
            {
                  "name": "Rendimiento Porcentual",
                  "latex": "\\%\\text{Rendimiento} = \\frac{m_{\\text{real}}}{m_{\\text{teórico}}} \\times 100\\%",
                  "application": "Comparar la masa obtenida experimentalmente en el laboratorio con el cálculo estequiométrico."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Escribir y verificar el balanceo estequiométrico de la ecuación química.",
            "Paso 2: Si el problema da pureza del mineral, multiplicar primero la masa de muestra por el porcentaje de pureza para obtener los gramos puros.",
            "Paso 3: Convertir todos los gramos de reactivos a moles dividiendo entre sus masas molares.",
            "Paso 4: Dividir los moles de cada reactivo entre su respectivo coeficiente en la ecuación balanceada.",
            "Paso 5: El reactivo con el menor cociente es el Reactivo Limitante. Descartar los otros para el cálculo de productos.",
            "Paso 6: Usar los moles del reactivo limitante para calcular los moles de producto y multiplicar por el porcentaje de rendimiento si aplica."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Guía Oficial de Química I): Síntesis de Magnetita con Pureza y Rendimiento",
            "problemStatement": "En la guía oficial de la UCV se plantea: Se hacen reaccionar 168.0 g de un mineral de hierro con 80.0% de pureza en Fe con 72.0 g de vapor de agua según: 3 Fe(s) + 4 H2O(g) -> Fe3O4(s) + 4 H2(g). a) Determine cuál es el reactivo limitante; b) Calcule la masa teórica de magnetita (Fe3O4) que se puede obtener; c) Si en el laboratorio se recolectaron 110.0 g de Fe3O4, calcule el rendimiento porcentual de la reacción. (Masas atómicas: Fe = 55.85 g/mol, H = 1.01 g/mol, O = 16.00 g/mol).",
            "deductiveSteps": [
                  "Paso 1: Masa pura de hierro: m(Fe puro) = 168.0 g * 0.80 = 134.4 g de Fe puro.",
                  "Paso 2: Moles disponibles: Moles de Fe = 134.4 g / 55.85 g/mol = 2.406 moles de Fe. Moles de H2O = 72.0 g / 18.02 g/mol = 3.996 moles de H2O.",
                  "Paso 3: Identificación del Reactivo Limitante: Para Fe: 2.406 / 3 = 0.802. Para H2O: 3.996 / 4 = 0.999. Como 0.802 < 0.999, el REACTIVO LIMITANTE ES EL HIERRO (Fe).",
                  "Paso 4: Moles teóricos de magnetita Fe3O4: Según la estequiometría: 3 moles de Fe producen 1 mol de Fe3O4. Moles de Fe3O4 = 2.406 moles Fe * (1 mol Fe3O4 / 3 moles Fe) = 0.802 moles de Fe3O4.",
                  "Paso 5: Masa molar de Fe3O4: M = 3(55.85) + 4(16.00) = 167.55 + 64.00 = 231.55 g/mol. Masa teórica: m_teórica = 0.802 moles * 231.55 g/mol = 185.7 g de Fe3O4.",
                  "Paso 6: Rendimiento porcentual: %R = (m_real / m_teórica) * 100 = (110.0 g / 185.7 g) * 100 = 59.2%."
            ],
            "finalResult": "El cálculo correcto requiere purificar la masa mineral antes de evaluar el cociente limitante y contrastar con el producto real."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de comparar gramos directamente",
            "correction": "Declarar reactivo limitante al que tiene menos gramos; la estequiometría opera en moles atómicos, no en gramos brutos."
      },
      {
            "trap": "Trampa de olvidar la pureza",
            "correction": "Usar los 168 g del mineral directamente en los cálculos molares sin descontar el 20% de ganga inerte."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cómo se identifica con certeza absoluta cuál es el reactivo limitante en una reacción química?",
                  "back": "Dividiendo los moles disponibles de cada reactivo entre su respectivo coeficiente estequiométrico; el menor cociente resultante identifica al reactivo limitante."
            },
            {
                  "front": "¿Qué fórmula define el rendimiento porcentual de una reacción química?",
                  "back": "%Rendimiento = (Cantidad Real Obtenida en Laboratorio / Cantidad Teórica Calculada por Estequiometría) x 100."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Mol = m / M",
                  "Cociente Molar Limitante",
                  "Descuento de Pureza",
                  "Rendimiento %"
            ],
            "notes": [
                  "1. Siempre balancear la ecuación primero.",
                  "2. Masa pura = Masa total * %Pureza.",
                  "3. Limitante: menor moles / coeficiente.",
                  "4. Todo cálculo de producto parte del limitante."
            ],
            "summary": "Cálculos estequiométricos fundamentales, balance de masas con reactivo limitante y rendimiento de reacción."
      },
      "conceptMapNodes": "Estequiometría\n  ├── Pureza: m_pura = m_muestra * %P\n  ├── Moles: n = m / M\n  └── Limitante: min(n_i / c_i) -> Rige la producción y el %Rendimiento"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Reactivo Limitante en Amoníaco",
            "tipo": "opcion_multiple",
            "pregunta": "Se mezclan $2.0\\,\\text{moles}$ de gas $\\text{N}_2$ con $3.0\\,\\text{moles}$ de gas $\\text{H}_2$ para sintetizar amoníaco según $\\text{N}_2(g) + 3\\,\\text{H}_2(g) \\to 2\\,\\text{NH}_3(g)$. ¿Cuántos moles de $\\text{NH}_3$ se pueden producir como máximo teórico?",
            "opciones": [
                  "$2.0\\,\\text{moles de } \\text{NH}_3$",
                  "$4.0\\,\\text{moles de } \\text{NH}_3$",
                  "$1.0\\,\\text{mol de } \\text{NH}_3$",
                  "$3.0\\,\\text{moles de } \\text{NH}_3$"
            ],
            "correcta": "$2.0\\,\\text{moles de } \\text{NH}_3$",
            "justificacion": "**Concepto Fundamental:** Determinación de Reactivo Limitante.\n\n**Resolución:** Comparamos los cocientes moles/coeficiente: Para $\\text{N}_2$: $2.0 / 1 = 2.0$. Para $\\text{H}_2$: $3.0 / 3 = 1.0$. Como $1.0 < 2.0$, el $\\text{H}_2$ es el reactivo limitante. Los $3.0$ moles de $\\text{H}_2$ producen teóricamente: $3.0\\,\\text{mol H}_2 \\times \\frac{2\\,\\text{mol NH}_3}{3\\,\\text{mol H}_2} = 2.0\\,\\text{moles de } \\text{NH}_3$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Pureza Mineral y Reactivo Limitante",
            "tipo": "opcion_multiple",
            "pregunta": "Una muestra de $100.0\\,\\text{g}$ de carbonato de calcio comercial $\\text{CaCO}_3$ ($M = 100.09\\,\\text{g/mol}$) con $90.0\\%$ de pureza se descompone térmicamente: $\\text{CaCO}_3(s) \\to \\text{CaO}(s) + \\text{CO}_2(g)$. ¿Cuántos moles de gas $\\text{CO}_2$ se liberan?",
            "opciones": [
                  "$0.90\\,\\text{moles de } \\text{CO}_2$",
                  "$1.00\\,\\text{mol de } \\text{CO}_2$",
                  "$0.45\\,\\text{moles de } \\text{CO}_2$",
                  "$90.0\\,\\text{moles de } \\text{CO}_2$"
            ],
            "correcta": "$0.90\\,\\text{moles de } \\text{CO}_2$",
            "justificacion": "**Concepto Fundamental:** Descuento de Pureza en Estequiometría.\n\n**Resolución:** Masa pura de $\\text{CaCO}_3 = 100.0\\,\\text{g} \\times 0.90 = 90.0\\,\\text{g}$. Moles puros de $\\text{CaCO}_3 = 90.0\\,\\text{g} / 100.09\\,\\text{g/mol} \\approx 0.90\\,\\text{moles}$. Según la estequiometría $1:1$, se liberan exactamente $0.90\\,\\text{moles de } \\text{CO}_2$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Cálculo de Rendimiento Porcentual",
            "tipo": "opcion_multiple",
            "pregunta": "En una reacción química el cálculo estequiométrico predice una masa teórica de $50.0\\,\\text{g}$ de producto, pero tras el proceso de filtración y secado en laboratorio se obtienen $42.5\\,\\text{g}$. ¿Cuál es el rendimiento porcentual?",
            "opciones": [
                  "$85.0\\%$",
                  "$92.5\\%$",
                  "$80.0\\%$",
                  "$117.6\\%$"
            ],
            "correcta": "$85.0\\%$",
            "justificacion": "**Concepto Fundamental:** Rendimiento Porcentual Experimental.\n\n**Resolución:** $\\%R = \\frac{\\text{Masa Real}}{\\text{Masa Teórica}} \\times 100 = \\frac{42.5\\,\\text{g}}{50.0\\,\\text{g}} \\times 100 = 85.0\\%$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-estequiometria"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-estequiometria"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-estequiometria"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-estequiometria"],
  },
  {
    "id": "santiago-qgi-disoluciones-reacciones-guide",
    "evaluationEventId": "santiago-qgi-parcial-3",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 5 / Chang Cap. 4: Acuosas, Valoraciones y Redox",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 5 de Petrucci (10ª Ed., pp. 151–191) y Cap. 4 de Chang (12ª Ed., pp. 118–171): electrolitos, precipitación y gravimetría, neutralización, dilución M_i V_i = M_f V_f, valoraciones KMnO4 y balanceo redox por ion-electrón."
},
    "phenomenonAndTheory": "### CAPÍTULO 5 (Petrucci pp. 151–191 · Chang pp. 118–171) · Disoluciones Acuosas y Gravimetría\n\n• **Electrolitos, Precipitación y Análisis Gravimétrico:** Los electrolitos fuertes se disocian al 100%. Aplicando reglas de solubilidad se eliminan los iones espectadores para escribir la ecuación iónica neta y cuantificar precipitados insolubles por gravimetría (Chang Secc. 4.6).\n\n• **Diluciones y Valoraciones Cuantitativas:** Al diluir se conservan los moles de soluto ($M_i V_i = M_f V_f$). En valoraciones ácido-base y redox (*ej. $\\mathrm{MnO_4^-}$ valorando $\\mathrm{Fe^{2+}}$ o $\\mathrm{C_2O_4^{2-}}$, Petrucci p. 181 & Chang p. 157*), la estequiometría en moles relaciona el volumen gastado de agente valorante con la masa del analito.\n\n### AJUSTE REDOX POR ION-ELECTRÓN\n\n• **Medio Ácido vs Medio Básico:** Se dividen semirreacciones de oxidación (pérdida $e^-$) y reducción (ganancia $e^-$): primero átomos distintos de O/H, luego O con $\\mathrm{H_2O}$, luego H con $\\mathrm{H^+}$ (en medio básico se neutralizan cada $\\mathrm{H^+}$ añadiendo $\\mathrm{OH^-}$ a ambos lados para formar $\\mathrm{H_2O}$), se igualan cargas con $e^-$ y se multiplican cruzadamente.",
    "glossary": [
      {
            "term": "Ecuación Iónica Neta",
            "symbolOrUnit": "\\text{Iones participantes reales}",
            "definition": "Ecuación que incluye exclusivamente a las especies químicas que participan directamente en la formación de precipitados, gases o electrolitos débiles."
      },
      {
            "term": "Semirreacción de Oxidación",
            "symbolOrUnit": "\\text{Pérdida de } e^- \\quad (\\text{Aumento de E.O.})",
            "definition": "Proceso donde una sustancia pierde electrones aumentando su estado de oxidación y actuando como agente reductor."
      },
      {
            "term": "Semirreacción de Reducción",
            "symbolOrUnit": "\\text{Ganancia de } e^- \\quad (\\text{Disminución de E.O.})",
            "definition": "Proceso donde una sustancia gana electrones reduciendo su estado de oxidación y actuando como agente oxidante."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Método Ion-Electrón (Medio Ácido)",
                  "latex": "\\text{Oxígenos con } \\mathrm{H_2O}, \\quad \\text{Hidrógenos con } \\mathrm{H^+}, \\quad \\text{Cargas con } e^-",
                  "application": "Secuencia estricta de balanceo en presencia de ácidos acuosos."
            },
            {
                  "name": "Conversión a Medio Básico",
                  "latex": "\\mathrm{H^+} + \\mathrm{OH^-} \\to \\mathrm{H_2O}",
                  "application": "Sumar a ambos lados tantos OH- como H+ haya presentes y simplificar moléculas de agua."
            },
            {
                  "name": "Ecuación de Dilución",
                  "latex": "C_1 V_1 = C_2 V_2",
                  "application": "Conservación de los moles de soluto al agregar solvente para preparar soluciones diluidas."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Asignar números de oxidación a todos los elementos para identificar quién se oxida y quién se reduce.",
            "Paso 2: Escribir las semirreacciones de oxidación y reducción en forma iónica (separando sales solubles y ácidos fuertes).",
            "Paso 3: Balancear átomos distintos de H y O.",
            "Paso 4: Balancear O agregando H2O en el lado deficitario.",
            "Paso 5: Balancear H agregando H+ en el lado deficitario.",
            "Paso 6: Balancear cargas eléctricas netas sumando electrones en el lado más positivo.",
            "Paso 7: Multiplicar las semirreacciones por factores mínimos para igualar los electrones transferidos y sumar cancelando términos repetidos."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 3): Balanceo Redox por Ion-Electrón en Medio Ácido",
            "problemStatement": "Balancee por el método del ion-electrón en medio ácido la siguiente reacción de laboratorio de la UCV: Dicromato de potasio con sulfato de hierro(II) en ácido sulfúrico: Cr2O7²⁻ + Fe²⁺ + H⁺ -> Cr³⁺ + Fe³⁺ + H2O. Identifique el agente oxidante y el agente reductor.",
            "deductiveSteps": [
                  "Paso 1: Asignamos estados de oxidación: En Cr2O7²⁻, el Cromo pasa de +6 a +3 (se reduce, agente oxidante). El Hierro pasa de Fe²⁺ a Fe³⁺ (se oxida, agente reductor).",
                  "Paso 2: Semirreacción de oxidación: Fe²⁺ -> Fe³⁺ + 1 e⁻.",
                  "Paso 3: Semirreacción de reducción (átomos distintos de O): Cr2O7²⁻ -> 2 Cr³⁺.",
                  "Paso 4: Balance de oxígeno: El lado izquierdo tiene 7 O, agregamos 7 H2O a la derecha: Cr2O7²⁻ -> 2 Cr³⁺ + 7 H2O.",
                  "Paso 5: Balance de hidrógeno: La derecha tiene 14 H, agregamos 14 H⁺ a la izquierda: Cr2O7²⁻ + 14 H⁺ -> 2 Cr³⁺ + 7 H2O.",
                  "Paso 6: Balance de cargas: Lado izquierdo: (-2) + (+14) = +12. Lado derecho: 2(+3) + 0 = +6. Para pasar de +12 a +6, sumamos 6 e⁻ a la izquierda: Cr2O7²⁻ + 14 H⁺ + 6 e⁻ -> 2 Cr³⁺ + 7 H2O.",
                  "Paso 7: Igualar electrones y sumar: Multiplicamos la semirreacción de oxidación por 6: 6 Fe²⁺ -> 6 Fe³⁺ + 6 e⁻. Sumamos ambas semirreacciones cancelando los 6 e⁻: Cr2O7²⁻ + 14 H⁺ + 6 Fe²⁺ -> 2 Cr³⁺ + 6 Fe³⁺ + 7 H2O."
            ],
            "finalResult": "El método ion-electrón garantiza la conservación simultánea de masa atómica y carga electrostática neta."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de balancear cargas sin balancear electrones",
            "correction": "Olvidar multiplicar las semirreacciones cruzadas para igualar los electrones antes de sumar."
      },
      {
            "trap": "Trampa de disociar electrolitos débiles",
            "correction": "Disociar ácidos débiles como HF o ácido acético en la ecuación iónica; los electrolitos débiles se escriben enteros en forma molecular."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuál es la diferencia entre un agente oxidante y un agente reductor?",
                  "back": "El agente oxidante provoca la oxidación de otra especie ganando electrones (él mismo se reduce); el agente reductor pierde electrones (él mismo se oxida)."
            },
            {
                  "front": "¿Cómo se balancean los oxígenos e hidrógenos en el método ion-electrón en medio ácido?",
                  "back": "Se añaden moléculas de H2O en el lado que carece de oxígeno, y luego iones H+ en el lado opuesto para balancear los hidrógenos."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Electrolitos Fuertes",
                  "Iones Espectadores",
                  "Ion-Electrón",
                  "Agente Oxidante"
            ],
            "notes": [
                  "1. Ecuación iónica neta elimina iones espectadores.",
                  "2. Oxidación = Pérdida de electrones; Reducción = Ganancia.",
                  "3. Medio ácido: H2O para oxígeno, H+ para hidrógeno.",
                  "4. Electrones transferidos deben cancelarse al sumar."
            ],
            "summary": "Reacciones acuosas, solubilidad y metodología del ion-electrón en disoluciones de la UCV."
      },
      "conceptMapNodes": "Reacciones Acuosas y Redox\n  ├── Acuosas: Precipitaciones -> Ecuación Iónica Neta\n  └── Redox: Ion-Electrón (Oxidación pierde e- | Reducción gana e-) -> Medio ácido (H2O, H+)"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Balanceo Redox Ion-Electrón",
            "tipo": "opcion_multiple",
            "pregunta": "En el balanceo de la semirreacción de reducción del ion permanganato en medio ácido: $\\text{MnO}_4^- \\to \\text{Mn}^{2+}$, ¿cuántos protones $\\text{H}^+$ y cuántos electrones $e^-$ se requieren en el lado de los reactivos?",
            "opciones": [
                  "$8\\,\\text{H}^+$ y $5\\,e^-$",
                  "$4\\,\\text{H}^+$ y $3\\,e^-$",
                  "$8\\,\\text{H}^+$ y $7\\,e^-$",
                  "$14\\,\\text{H}^+$ y $6\\,e^-$"
            ],
            "correcta": "$8\\,\\text{H}^+$ y $5\\,e^-$",
            "justificacion": "**Concepto Fundamental:** Balanceo de Semirreacción por Ion-Electrón.\n\n**Resolución:** Partimos de $\\text{MnO}_4^- \\to \\text{Mn}^{2+}$. Balanceamos 4 oxígenos añadiendo $4\\,\\text{H}_2\\text{O}$ a la derecha. Balanceamos 8 hidrógenos añadiendo $8\\,\\text{H}^+$ a la izquierda. Carga a la izquierda: $-1 + 8 = +7$. Carga a la derecha: $+2$. Para igualar cargas, sumamos $5\\,e^-$ a la izquierda: $\\text{MnO}_4^- + 8\\,\\text{H}^+ + 5\\,e^- \\to \\text{Mn}^{2+} + 4\\,\\text{H}_2\\text{O}$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Identificación de Agentes Redox",
            "tipo": "opcion_multiple",
            "pregunta": "En la reacción de laboratorio: $\\text{Zn}(s) + 2\\,\\text{HCl}(aq) \\to \\text{ZnCl}_2(aq) + \\text{H}_2(g)$, ¿cuál especie química actúa como agente reductor?",
            "opciones": [
                  "El Zinc metálico $\\text{Zn}(s)$, porque se oxida de $0$ a $+2$ cediendo electrones",
                  "El ion $\\text{H}^+$, porque se reduce",
                  "El ion cloruro $\\text{Cl}^-$, porque es un ion espectador",
                  "El gas hidrógeno $\\text{H}_2$"
            ],
            "correcta": "El Zinc metálico $\\text{Zn}(s)$, porque se oxida de $0$ a $+2$ cediendo electrones",
            "justificacion": "**Concepto Fundamental:** Agente Reductor vs Agente Oxidante.\n\n**Resolución:** El estado de oxidación del Zinc cambia de $0$ (sólido neutro) a $+2$ en $\\text{ZnCl}_2$. Al oxidarse perdiendo electrones, reduce a los protones $\\text{H}^+$ (que pasan de $+1$ a $0$ en $\\text{H}_2$), actuando como agente reductor."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Dilución de Reactivos Concentrados",
            "tipo": "opcion_multiple",
            "pregunta": "Se desea preparar $500\\,\\text{mL}$ de disolución acuosa de $\\text{HCl}$ $0.20\\,\\text{M}$ a partir de una disolución concentrada patrón de $\\text{HCl}$ $2.0\\,\\text{M}$. ¿Qué volumen de disolución concentrada debe pipetearse?",
            "opciones": [
                  "$50\\,\\text{mL}$",
                  "$25\\,\\text{mL}$",
                  "$100\\,\\text{mL}$",
                  "$5.0\\,\\text{mL}$"
            ],
            "correcta": "$50\\,\\text{mL}$",
            "justificacion": "**Concepto Fundamental:** Conservación de Moles en Diluciones $C_1 V_1 = C_2 V_2$.\n\n**Resolución:** Despejamos el volumen inicial: $V_1 = \\frac{C_2 V_2}{C_1} = \\frac{(0.20\\,\\text{M})(500\\,\\text{mL})}{2.0\\,\\text{M}} = \\frac{100}{2.0} = 50\\,\\text{mL}$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-disoluciones-reacciones"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-disoluciones-reacciones"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-disoluciones-reacciones"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-disoluciones-reacciones"],
  },
  {
    "id": "santiago-qgi-gases-guide",
    "evaluationEventId": "santiago-qgi-parcial-3",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 6 / Chang Cap. 5: Gases, Dalton, TCM y Van der Waals",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 6 de Petrucci (10ª Ed., pp. 192–240) y Cap. 5 de Chang (12ª Ed., pp. 172–229): gases ideales, densidad d = PM/RT, presiones parciales de Dalton sobre agua, Teoría Cinético-Molecular (v_rms), efusión de Graham y gases reales."
},
    "phenomenonAndTheory": "### CAPÍTULO 6 (Petrucci pp. 192–240 · Chang pp. 172–229) · Gases Ideales y Mezclas de Dalton\n\n• **Ecuación de Estado y Estequiometría Gaseosa:** Unificando Boyle, Charles y Avogadro resulta $PV = nRT$ ($R = 0.08206\\,\\mathrm{atm\\cdot L/(mol\\cdot K)} = 8.3145\\,\\mathrm{J/(mol\\cdot K)}$), permitiendo calcular densidad $d = PM/(RT)$ y masa molar experimental.\n\n• **Ley de Dalton y Gases sobre Agua:** La presión total suma las presiones parciales ($P_i = X_i P_T$). Al recoger un gas sobre agua en el laboratorio, se resta obligatoriamente la presión de vapor saturado del agua: $P_{\\mathrm{gas\\,seco}} = P_{\\mathrm{total}} - P_{\\mathrm{H_2O}}(T)$.\n\n### TEORÍA CINÉTICO-MOLECULAR Y GASES REALES DE VAN DER WAALS\n\n• **TCM y Efusión de Graham:** La energía cinética molar media solo depende de $T$ ($E_c = \\frac{3}{2}RT$), de modo que la rapidez cuadrática media $v_{\\mathrm{rms}} = \\sqrt{3RT/M}$ es mayor para gases ligeros; las tasas de efusión cumplen $r_1/r_2 = \\sqrt{M_2/M_1}$.\n\n• **Desviaciones de la Idealidad (Van der Waals):** A alta presión y baja temperatura fallan volumen despreciable y ausencia de atracciones; $(P + a n^2/V^2)(V - nb) = nRT$ corrige atracciones intermoleculares ($a$, dominante a baja $T$) y volumen excluido ($b$).",
    "glossary": [
      {
            "term": "Ecuación del Gas Ideal",
            "symbolOrUnit": "PV = nRT",
            "definition": "Ecuación de estado que relaciona presión (atm), volumen (L), moles y temperatura absoluta (K) con la constante R = 0.08206 atm L / mol K."
      },
      {
            "term": "Presión Parcial (Dalton)",
            "symbolOrUnit": "P_i = X_i P_{\\text{total}}",
            "definition": "Presión que ejerce un gas individual dentro de una mezcla gaseosa, proporcional a su fracción molar Xi."
      },
      {
            "term": "Gas Recolectado Sobre Agua",
            "symbolOrUnit": "P_{\\text{gas seco}} = P_{\\text{atm}} - P_{\\mathrm{H_2O}}(T)",
            "definition": "Corrección barométrica obligatoria para descontar la presión de vapor de agua saturada que se mezcla con el gas."
      },
      {
            "term": "Ley de Difusión de Graham",
            "symbolOrUnit": "\\frac{r_1}{r_2} = \\sqrt{\\frac{M_2}{M_1}}",
            "definition": "Relación inversamente proporcional entre la velocidad de difusión o efusión de un gas y la raíz cuadrada de su masa molar."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Ecuación General de los Gases Ideales",
                  "latex": "PV = nRT = \\frac{m}{M}RT \\implies \\rho = \\frac{PM}{RT}",
                  "application": "Calcular variables de estado, densidad o masa molar de cualquier gas en condiciones dadas."
            },
            {
                  "name": "Corrección de Dalton Sobre Agua",
                  "latex": "P_{\\text{gas}} = P_{\\text{total}} - P_{\\mathrm{H_2O}}^\\circ(T)",
                  "application": "Restar la presión de vapor de agua tabulada a la temperatura de trabajo del laboratorio."
            },
            {
                  "name": "Ecuación de Van der Waals (Gases Reales)",
                  "latex": "\\left( P + \\frac{n^2 a}{V^2} \\right) (V - nb) = nRT",
                  "application": "Modelar gases reales corrigiendo atracciones moleculares (a) y volumen co-propio ocupado (b)."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Convertir siempre la temperatura a Kelvin absolutos sumando 273.15 (T = t °C + 273.15).",
            "Paso 2: Convertir la presión a atmósferas (1 atm = 760 mmHg = 101325 Pa).",
            "Paso 3: Si el gas se recolecta sobre agua, buscar la presión de vapor de agua a esa temperatura y restarla de la presión barométrica total.",
            "Paso 4: Utilizar R = 0.08206 atm L / mol K cuando la presión esté en atmósferas y el volumen en litros.",
            "Paso 5: Para la ley de Graham: el gas más ligero siempre se mueve, difunde o escapa más rápido."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 3): Recolección de Oxígeno Sobre Agua en Laboratorio",
            "problemStatement": "En el laboratorio de Química I de la UCV, se descompone térmicamente clorato de potasio obteniéndose gas oxígeno (O2), el cual se recolecta sobre agua a 25.0 °C en una probeta invertida. El volumen medido es 450.0 mL y la presión barométrica en Caracas ese día es de 755.0 mmHg. Sabiendo que la presión de vapor del agua a 25.0 °C es 23.8 mmHg, calcule los gramos de O2 seco recolectados.",
            "deductiveSteps": [
                  "Paso 1: Presión seca de O2 por la ley de Dalton: P(O2) = P_total - P(H2O) = 755.0 mmHg - 23.8 mmHg = 731.2 mmHg.",
                  "Paso 2: Conversión de unidades a estándar: Presión: P = 731.2 mmHg / 760.0 mmHg/atm = 0.9621 atm. Volumen: V = 450.0 mL / 1000 mL/L = 0.4500 L. Temperatura: T = 25.0 + 273.15 = 298.15 K.",
                  "Paso 3: Moles de gas O2 usando PV = nRT: n = PV / (RT) = (0.9621 atm * 0.4500 L) / (0.08206 atm L / mol K * 298.15 K).",
                  "Paso 4: Evaluación numérica: n = 0.4329 / 24.466 = 0.01769 moles de O2.",
                  "Paso 5: Masa en gramos de O2: Masa molar de O2 = 2 * 16.00 = 32.00 g/mol. Masa = n * M = 0.01769 moles * 32.00 g/mol = 0.566 g de O2.",
                  "Paso 6: Redondeo de cifras significativas: La medida de volumen (450.0 mL) tiene 4 cifras y la presión tiene 4 cifras. Se reportan 0.566 g de O2."
            ],
            "finalResult": "Ignorar la presión de vapor del agua sobreestima falsamente la masa de gas recolectada en el laboratorio."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa de usar temperatura en grados Celsius",
            "correction": "Sustituir t = 25 °C en PV = nRT; la escala de los gases exige temperatura termodinámica absoluta en Kelvin."
      },
      {
            "trap": "Trampa de no restar el vapor de agua",
            "correction": "Usar la presión atmosférica directa como presión del gas; el gas recolectado está húmedo y saturado de vapor de agua."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Por qué debe restarse la presión de vapor de agua al recolectar un gas sobre una cuba hidroneumática?",
                  "back": "Porque el espacio gaseoso no contiene únicamente el gas producido, sino también moléculas de agua que se evaporaron hasta alcanzar el equilibrio líquido-vapor a esa temperatura."
            },
            {
                  "front": "¿Qué gas difunde más rápido según la ley de Graham: el amoníaco (NH3, M = 17 g/mol) o el cloruro de hidrógeno (HCl, M = 36.5 g/mol)?",
                  "back": "El amoníaco NH3, porque al tener menor masa molecular sus moléculas se desplazan a mayor velocidad promedio cuadrática (v es inversamente proporcional a la raíz cuadrada de M)."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "PV = nRT",
                  "P_gas = P_total - P_H2O",
                  "Ley de Graham",
                  "Van der Waals"
            ],
            "notes": [
                  "1. T siempre en Kelvin (T = °C + 273.15).",
                  "2. R = 0.08206 atm L / mol K.",
                  "3. Gases sobre agua: restar P_vapor de H2O.",
                  "4. Graham: velocidad inversamente proporcional a raíz de M."
            ],
            "summary": "Ecuaciones de estado de gases ideales y reales, leyes de Dalton y comportamiento cinético-molecular."
      },
      "conceptMapNodes": "Gases Ideales y Reales\n  ├── Ecuación de Estado: PV = nRT -> Densidad d = PM / RT\n  ├── Mezclas: Dalton P_total = sum(P_i) | Gases sobre agua: P_gas = P_barométrica - P_H2O(T)\n  └── Cinética: Graham (menor M difunde más rápido) | Reales: Van der Waals"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Gases Recolectados Sobre Agua",
            "tipo": "opcion_multiple",
            "pregunta": "Se recolecta gas nitrógeno sobre agua a $20^\\circ\\text{C}$ registrándose una presión barométrica total de $760\\,\\text{mmHg}$. Si la presión de vapor del agua a $20^\\circ\\text{C}$ es $17.5\\,\\text{mmHg}$, ¿cuál es la presión parcial del gas nitrógeno seco?",
            "opciones": [
                  "$742.5\\,\\text{mmHg}$",
                  "$777.5\\,\\text{mmHg}$",
                  "$760.0\\,\\text{mmHg}$",
                  "$17.5\\,\\text{mmHg}$"
            ],
            "correcta": "$742.5\\,\\text{mmHg}$",
            "justificacion": "**Concepto Fundamental:** Ley de Dalton para Gases Recolectados Sobre Agua.\n\n**Resolución:** Por la ley de Dalton: $P_{\\text{total}} = P_{\\text{gas}} + P_{\\text{vapor } \\text{H}_2\\text{O}} \\implies P_{\\text{N}_2} = 760.0\\,\\text{mmHg} - 17.5\\,\\text{mmHg} = 742.5\\,\\text{mmHg}$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Ley de Efusión de Graham",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuántas veces más rápido se difunde el gas helio ($\\text{He}$, $M = 4.0\\,\\text{g/mol}$) en comparación con el gas dióxido de azufre ($\\text{SO}_2$, $M = 64.0\\,\\text{g/mol}$) a la misma temperatura?",
            "opciones": [
                  "Exactamente $4.0$ veces más rápido",
                  "Exactamente $16.0$ veces más rápido",
                  "Exactamente $2.0$ veces más rápido",
                  "Ambos se difunden a la misma velocidad por ser gases"
            ],
            "correcta": "Exactamente $4.0$ veces más rápido",
            "justificacion": "**Concepto Fundamental:** Ley de Graham de Difusión Gaseosa.\n\n**Resolución:** La ley de Graham establece: $\\frac{r_{\\text{He}}}{r_{\\text{SO}_2}} = \\sqrt{\\frac{M_{\\text{SO}_2}}{M_{\\text{He}}}} = \\sqrt{\\frac{64.0}{4.0}} = \\sqrt{16} = 4.0$. El helio se difunde 4 veces más rápido."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Cálculo de Densidad de Gases",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál es la densidad del gas dióxido de carbono $\\text{CO}_2$ ($M = 44.01\\,\\text{g/mol}$) en condiciones normales de presión y temperatura (CNPT: $1.0\\,\\text{atm}$ y $273.15\\,\\text{K}$)?",
            "opciones": [
                  "$1.96\\,\\text{g/L}$",
                  "$0.51\\,\\text{g/L}$",
                  "$44.0\\,\\text{g/L}$",
                  "$2.85\\,\\text{g/L}$"
            ],
            "correcta": "$1.96\\,\\text{g/L}$",
            "justificacion": "**Concepto Fundamental:** Densidad de Gases Ideales $\\rho = \\frac{PM}{RT}$.\n\n**Resolución:** $\\rho = \\frac{(1.0\\,\\text{atm})(44.01\\,\\text{g/mol})}{(0.08206\\,\\text{atm L/mol K})(273.15\\,\\text{K})} = \\frac{44.01}{22.414} \\approx 1.963\\,\\text{g/L}$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-gases"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-gases"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-gases"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-gases"],
  },
  {
    "id": "santiago-qgi-termoquimica-guide",
    "evaluationEventId": "santiago-qgi-parcial-2",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 7 / Chang Cap. 6: Termoquímica, Calorimetría y Hess",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 7 de Petrucci (10ª Ed., pp. 241–293) y Cap. 6 de Chang (12ª Ed., pp. 230–273): primer principio ΔU = q + w, bombas calorimétricas vs presión constante (ΔH), relación ΔH = ΔU + RTΔn_g, Ley de Hess y entalpías de formación ΔH°_f."
},
    "phenomenonAndTheory": "### CAPÍTULO 7 (Petrucci pp. 241–293 · Chang pp. 230–273) · Primer Principio y Calorimetría\n\n• **Sistemas, Calor y Trabajo $P$-$V$:** Todo estudio termoquímico divide el universo en **sistema** (abierto, cerrado o aislado) y alrededores. El Primer Principio establece $\\Delta U = q + w$: calor absorbido por el sistema ($q > 0$, endotérmico) o trabajo realizado sobre el sistema ($w = -P_{\\mathrm{ext}}\\Delta V > 0$) elevan la energía interna.\n\n• **Bomba Calorimétrica ($q_v = \\Delta U$) vs Presión Constante ($q_p = \\Delta H$):** En una bomba calorimétrica rígida $\\Delta V = 0 \\implies q_v = \\Delta U$. En reacciones en matraz abierto a presión constante, la función de estado entalpía ($H = U + PV$) satisface $q_p = \\Delta H$. Para reacciones con gases ideales se relacionan mediante $\\Delta H = \\Delta U + RT\\,\\Delta n_g$, donde $\\Delta n_g = n_{\\mathrm{prod,g}} - n_{\\mathrm{react,g}}$ (*Chang Ej. 6.4*).\n\n### LEY DE HESS Y ENTALPÍAS ESTÁNDAR DE FORMACIÓN\n\n• **Propiedad Extensiva y Ley de Hess (Secc. 7.7 Petrucci / 6.6 Chang):** Como $H$ es función de estado, $\\Delta H$ es proporcional a los moles, cambia de signo al invertir la ecuación y se suma etapa por etapa independientemente del camino (*diagramas entálpicos de $\\mathrm{NO/NO_2}$, Fig. 7.17 Petrucci*).\n\n• **Cero Estándar de Referencia ($\\Delta H^\\circ_f$):** Todo elemento en su forma alotrópica más estable a $1\\,\\mathrm{atm}$ y $25^\\circ\\mathrm{C}$ tiene $\\Delta H^\\circ_f = 0$ (*ej. $\\mathrm{O_2(g)}=0$, $\\mathrm{C(grafito)}=0$, pero $\\mathrm{O_3(g)}=+142.2\\,\\mathrm{kJ/mol}$, Chang p. 253*). Así: $\\Delta H^\\circ_{\\mathrm{reac}} = \\sum n\\,\\Delta H^\\circ_f(\\mathrm{prod}) - \\sum m\\,\\Delta H^\\circ_f(\\mathrm{react})$.",
    "glossary": [
      {
            "term": "Primer Principio de la Termodinámica",
            "symbolOrUnit": "\\Delta U = q + w",
            "definition": "La variación de energía interna (función de estado) iguala la suma del calor y el trabajo transferidos (funciones de trayectoria)."
      },
      {
            "term": "Variación de Entalpía (ΔH)",
            "symbolOrUnit": "\\Delta H = \\Delta U + P\\Delta V = \\Delta U + RT\\Delta n_g",
            "definition": "Calor intercambiado a presión constante (q_p); negativa en procesos exotérmicos y positiva en endotérmicos."
      },
      {
            "term": "Calorimetría a Presión/Volumen Constante",
            "symbolOrUnit": "q = m\\,c_s\\,\\Delta T = C_{\\mathrm{cal}}\\,\\Delta T",
            "definition": "Cuantificación del calor de reacción midiendo ΔT en calorímetro de vasos o bomba calorimétrica aislada."
      },
      {
            "term": "Entalpía Estándar de Formación (ΔH°_f)",
            "symbolOrUnit": "\\Delta H^\\circ_f(\\text{elemento estable}) = 0",
            "definition": "Cambio entálpico al sintetizar 1 mol de sustancia a 1 atm y 25 °C a partir de sus elementos en su forma más estable."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Relación Entalpía–Energía Interna en Gases (Chang 6.10)",
                  "latex": "\\Delta H = \\Delta U + RT\\,\\Delta n_g \\iff \\Delta U = \\Delta H - RT\\,\\Delta n_g",
                  "application": "Convertir entre q_v de bomba calorimétrica y q_p con R = 8.3145 J/(mol·K) = 8.3145×10⁻³ kJ/(mol·K)."
            },
            {
                  "name": "Ley de Sumatoria Entálpica (Chang 6.18)",
                  "latex": "\\Delta H^\\circ_{\\mathrm{reac}} = \\sum n\\,\\Delta H^\\circ_f(\\mathrm{productos}) - \\sum m\\,\\Delta H^\\circ_f(\\mathrm{reactivos})",
                  "application": "Cálculo directo de calores de reacción desde tablas estándar de apéndices."
            },
            {
                  "name": "Balance Calorimétrico en Sistema Aislado",
                  "latex": "q_{\\mathrm{sistema}} + q_{\\mathrm{reacción}} = 0 \\implies q_{\\mathrm{reacción}} = -(m_{\\mathrm{agua}} c_s + C_{\\mathrm{cal}})\\Delta T",
                  "application": "Hallar ΔH o ΔU experimental en prácticas de laboratorio de calorimetría."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Recordar el convenio IUPAC universal: todo lo que ENTRA al sistema es (+), todo lo que SALE es (-).",
            "Paso 2: Al usar R en ΔU = ΔH - RTΔn_g, pasar SIEMPRE R a kJ/(mol·K) (0.0083145) para no sumar kJ con J.",
            "Paso 3 (Ley de Hess): Identificar dónde aparecen reactivos/productos buscados, multiplicar/invertir las etapas dadas y tachar intermedios antes de sumar ΔH."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Ejemplo 6.4 Chang (12ª Ed., p. 246): Conversión entre ΔH y ΔU para Combustión de CO",
            "problemStatement": "Calcule la variación de energía interna ΔU cuando 2 moles de CO(g) reaccionan con 1 mol de O₂(g) para formar 2 moles de CO₂(g) a 1 atm y 25 °C: 2 CO(g) + O₂(g) -> 2 CO₂(g), ΔH = -566.0 kJ/mol.",
            "deductiveSteps": [
                  "Paso 1 (Conteo estequiométrico de gases): Reactivos gaseosos = 2 + 1 = 3 mol; productos gaseosos = 2 mol => Δn_g = 2 - 3 = -1 mol.",
                  "Paso 2 (Conversión de R a kJ): R = 8.3145×10⁻³ kJ/(mol·K); T = 298.15 K ≈ 298 K.",
                  "Paso 3 (Sustitución en ΔU = ΔH - RTΔn_g): RTΔn_g = (8.3145×10⁻³)(298)(-1) = -2.48 kJ/mol.",
                  "Paso 4 (Resultado): ΔU = -566.0 - (-2.48) = -563.5 kJ/mol."
            ],
            "finalResult": "ΔU = -563.5 kJ/mol (ligeramente menos exotérmico que ΔH porque los alrededores comprimen el gas realizando trabajo sobre él)."
      },
      {
            "title": "Ejemplo Cap. 7.7 Petrucci (p. 268): Ley de Hess con Calores de Combustión de Hidrocarburos",
            "problemStatement": "Las entalpías estándar de combustión de acetileno C₂H₂(g), eteno C₂H₄(g) y etano C₂H₆(g) o reacciones de formación desde C(grafito)+H₂ son respectivamente +226.7, +52.3 y -84.7 kJ/mol. Calcule ΔH° de la hidrogenación C₂H₂(g) + 2 H₂(g) -> C₂H₆(g).",
            "deductiveSteps": [
                  "Paso 1: Escribimos las reacciones dadas: (1) 2C + H₂ -> C₂H₂ (ΔH₁ = +226.7 kJ); (2) 2C + 3H₂ -> C₂H₆ (ΔH₂ = -84.7 kJ).",
                  "Paso 2: Invertimos la reacción (1) para tener C₂H₂ como reactivo: C₂H₂ -> 2C + H₂ (ΔH = -226.7 kJ).",
                  "Paso 3: Sumamos con la ecuación (2) cancelando 2C y 1 H₂: C₂H₂ + 2 H₂ -> C₂H₆.",
                  "Paso 4: ΔH°_reac = -84.7 - 226.7 = -311.4 kJ/mol."
            ],
            "finalResult": "ΔH° = -311.4 kJ/mol (hidrogenación fuertemente exotérmica)."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Sumar J de RTΔn_g directamente con kJ de ΔH",
            "correction": "Dividir siempre 8.314 J/(mol·K) entre 1000 antes de sumarlo o restarlo a ΔH en kJ."
      },
      {
            "trap": "Asumir que ΔH°_f vale cero para formas inestables u átomos aislados (ej. H(g) o O₃(g))",
            "correction": "Solo vale cero en la forma elemental más estable a 1 atm y 25 °C (H₂(g), O₂(g), C(grafito), Br₂(l), I₂(s))."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Cuándo coincide exactamente el calor experimental medido en bomba calorimétrica con ΔH o ΔU?",
                  "back": "En bomba rígida a volumen constante q_v = ΔU; en calorímetro abierto a presión constante q_p = ΔH."
            },
            {
                  "front": "Según Chang Cap. 6, entre H₂O(l)->H₂O(g), H₂O(l)->H₂O(s) y H₂O(s)->H₂O(g), ¿cuál tiene la MENOR diferencia |ΔH - ΔU|?",
                  "back": "H₂O(l) -> H₂O(s), porque solo involucra fases condensadas donde Δn_g = 0 y el cambio de volumen PΔV es casi nulo."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "ΔU = q + w",
                  "ΔH vs ΔU",
                  "Calorimetría q = -mcΔT",
                  "Ley de Hess y ΔH°_f"
            ],
            "notes": [
                  "1. Trabajo de expansión w = -P_ext ΔV.",
                  "2. ΔH = ΔU + RTΔn_g (solo contar moles gaseosos).",
                  "3. Calorimetría: q_reac = -(q_agua + q_calorímetro).",
                  "4. Hess: ΔH°_reac = Σn ΔH°_f(prod) - Σm ΔH°_f(react)."
            ],
            "summary": "Fundamentos de termoquímica, calorimetría y Ley de Hess del Cap. 7 Petrucci y Cap. 6 Chang."
      },
      "conceptMapNodes": "Termoquímica (Petrucci Cap. 7 / Chang Cap. 6)\n  ├── 1ª Ley: ΔU = q + w | Bomba q_v = ΔU | Abierto q_p = ΔH\n  ├── Gases: ΔH = ΔU + RTΔn_g | Calorimetría q_reac = -C_tot ΔT\n  └── Hess y Estándar: ΔH° = Σn ΔH°_f(prod) - Σm ΔH°_f(react)"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Relación ΔH y ΔU en Gases (Chang Ej. 6.4)",
            "tipo": "opcion_multiple",
            "pregunta": "Para la combustión $2\\,\\mathrm{CO}(g) + \\mathrm{O}_2(g) \\to 2\\,\\mathrm{CO}_2(g)$ a $25^\\circ\\mathrm{C}$ ($298\\,\\mathrm{K}$) con $\\Delta H = -566.0\\,\\mathrm{kJ/mol}$, ¿cuánto vale $\\Delta U$?",
            "opciones": [
                  "$-563.5\\,\\mathrm{kJ/mol}$",
                  "$-568.5\\,\\mathrm{kJ/mol}$",
                  "$-566.0\\,\\mathrm{kJ/mol}$",
                  "$-571.0\\,\\mathrm{kJ/mol}$"
            ],
            "correcta": "$-563.5\\,\\mathrm{kJ/mol}$",
            "justificacion": "**Resolución:** $\\Delta n_g = 2 - 3 = -1$. Luego $\\Delta U = \\Delta H - RT\\Delta n_g = -566.0 - (0.008314)(298)(-1) = -566.0 + 2.48 = -563.5\\,\\mathrm{kJ/mol}$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Calorimetría de Bombas vs Presión Constante",
            "tipo": "opcion_multiple",
            "pregunta": "Cuando una reacción de combustión ocurre dentro de una bomba calorimétrica de acero cerrada y rígida de volumen fijo, ¿qué magnitud termodinámica mide directamente el calor liberado?",
            "opciones": [
                  "La variación de energía interna ($q_v = \\Delta U$)",
                  "La variación de entalpía estándar ($q_v = \\Delta H$)",
                  "Exclusivamente el trabajo de expansión $P\\Delta V$",
                  "La entropía absoluta de combustión"
            ],
            "correcta": "La variación de energía interna ($q_v = \\Delta U$)",
            "justificacion": "**Resolución (Petrucci Secc. 7.6):** A volumen constante $\\Delta V = 0 \\implies w = -P\\Delta V = 0$, luego $\\Delta U = q_v + 0 = q_v$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Entalpías Estándar de Formación (Chang Cap. 6)",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál de las siguientes especies posee una entalpía estándar de formación $\\Delta H^\\circ_f$ ESTRICTAMENTE distinta de cero a $1\\,\\mathrm{atm}$ y $25^\\circ\\mathrm{C}$?",
            "opciones": [
                  "$\\mathrm{O_3}(g)$ (ozono) y $\\mathrm{C}(\\mathrm{diamante})$",
                  "$\\mathrm{O_2}(g)$ (oxígeno molecular)",
                  "$\\mathrm{C}(\\mathrm{grafito})$",
                  "$\\mathrm{Br_2}(l)$ y $\\mathrm{N_2}(g)$"
            ],
            "correcta": "$\\mathrm{O_3}(g)$ (ozono) y $\\mathrm{C}(\\mathrm{diamante})$",
            "justificacion": "**Resolución (Chang p. 253):** Por convención, $\\Delta H^\\circ_f = 0$ aplica solo a la forma alotrópica más estable a $1\\,\\mathrm{atm}$ y $25^\\circ\\mathrm{C}$ ($\\mathrm{O_2}$, $\\mathrm{C_{grafito}}$, $\\mathrm{Br_2}(l)$); el ozono ($+142.2\\,\\mathrm{kJ/mol}$) y el diamante ($+1.9\\,\\mathrm{kJ/mol}$) tienen valores positivos."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-termoquimica"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-termoquimica"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-termoquimica"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-termoquimica"],
  },
  {
    "id": "santiago-qgi-intermoleculares-fases-guide",
    "evaluationEventId": "santiago-qgi-parcial-3",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 12 / Chang Cap. 11: Intermoleculares, Cristales y Fases",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 12 de Petrucci (10ª Ed., pp. 498–556) y Cap. 11 de Chang (12ª Ed., pp. 465–517): Van der Waals, puente de hidrógeno, Clausius-Clapeyron, tipos de cristales, Ley de Bragg y diagramas de fases H₂O/CO₂."
},
    "phenomenonAndTheory": "### CAPÍTULO 12 (Petrucci pp. 498–556 · Chang pp. 465–517) · Fuerzas Intermoleculares y Líquidos\n\n• **Fuerzas de Van der Waals y Enlace de Hidrógeno:** Las atracciones entre moléculas incluyen dipolo-dipolo, dipolo-dipolo inducido y fuerzas de dispersión de London (presentes en todas las moléculas y crecientes con la masa molar y polarizabilidad). El **enlace de hidrógeno** (H unido a $\\mathrm{F, O}$ o $\\mathrm{N}$) explica el elevado punto de ebullición del $\\mathrm{H_2O}$ ($100^\\circ\\mathrm{C}$ vs $-61^\\circ\\mathrm{C}$ en $\\mathrm{H_2S}$) y su densidad máxima a $3.98^\\circ\\mathrm{C}$ al colapsar la red abierta hexagonal del hielo.\n\n• **Presión de Vapor y Ecuación de Clausius-Clapeyron:** Un líquido hierve cuando su presión de vapor iguala la presión externa ($760\\,\\mathrm{mmHg}$ en punto de ebullición normal). La dependencia con temperatura obedece $\\ln(P_2/P_1) = -\\frac{\\Delta H_{\\mathrm{vap}}}{R}\\left(\\frac{1}{T_2} - \\frac{1}{T_1}\\right)$ (*Ej. Recapitulación Petrucci p. 546*).\n\n### CRISTALES, DIFRACCIÓN DE BRAGG Y DIAGRAMAS DE FASES\n\n• **Clasificación de Sólidos Cristalinos (Tabla 12.8 Petrucci):** (1) **Iónicos** ($\\mathrm{NaCl, CaO}$: duros, altos $T_f$, conductores fundidos); (2) **Red Covalente** (diamante, cuarzo $\\mathrm{SiO_2}$, grafito: enlaces covalentes extendidos, muy duros/refractarios); (3) **Metálicos** (ductilidad, electrones deslocalizados); (4) **Moleculares** ($\\mathrm{CO_2, I_2, H_2O}$: blandos, bajos $T_f$). Sus espaciados interplanares $d$ se miden por difracción de rayos X de Bragg ($n\\lambda = 2d\\operatorname{sen}\\theta$).\n\n• **Diagramas de Fases ($P$ vs $T$):** Muestran regiones sólido-líquido-vapor, **punto triple** (coexisten las tres fases: en agua $0.01^\\circ\\mathrm{C}$ y $0.006\\,\\mathrm{atm}$; en $\\mathrm{CO_2}$ a $5.2\\,\\mathrm{atm}$, por lo que sublima a $1\\,\\mathrm{atm}$) y **punto crítico**. En el agua la curva sólido-líquido tiene **pendiente negativa**: aumentar la presión funde el hielo.",
    "glossary": [
      {
            "term": "Fuerzas de Dispersión de London",
            "symbolOrUnit": "\\text{Dipolo instantáneo–inducido}",
            "definition": "Atracción universal debida a fluctuaciones de la nube electrónica; crece con el tamaño y polarizabilidad molecular."
      },
      {
            "term": "Ecuación de Clausius-Clapeyron",
            "symbolOrUnit": "\\ln\\frac{P_2}{P_1} = -\\frac{\\Delta H_{\\mathrm{vap}}}{R}\\left(\\frac{1}{T_2}-\\frac{1}{T_1}\\right)",
            "definition": "Relaciona la variación exponencial de la presión de vapor de equilibrio con la temperatura y la entalpía molar de vaporización."
      },
      {
            "term": "Ley de Difracción de Bragg",
            "symbolOrUnit": "n\\lambda = 2d\\operatorname{sen}\\theta",
            "definition": "Condición de interferencia constructiva de rayos X para medir la distancia d entre planos cristalinos."
      },
      {
            "term": "Punto Triple y Punto Crítico",
            "symbolOrUnit": "P_3, T_3 \\;\\text{ y }\\; P_c, T_c",
            "definition": "En el punto triple coexisten sólido, líquido y gas; sobre el punto crítico desaparece el menisco formando un fluido supercrítico."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Clausius-Clapeyron (Forma Dos Puntos, Petrucci 12.2 / Chang 11.5)",
                  "latex": "\\ln\\!\\left(\\frac{P_2}{P_1}\\right) = -\\frac{\\Delta H_{\\mathrm{vap}}}{R}\\left(\\frac{1}{T_2} - \\frac{1}{T_1}\\right)",
                  "application": "Permite hallar ΔH_vap en J/mol (con R = 8.3145 J/mol·K) o predecir el punto de ebullición a otra presión."
            },
            {
                  "name": "Difracción de Rayos X de Bragg (Chang 11.1)",
                  "latex": "2d\\operatorname{sen}\\theta = n\\lambda",
                  "application": "Determinar parámetros de red cristalina cúbica simple (1 átomo/celda), bcc (2) y fcc (4)."
            },
            {
                  "name": "Calor Total en Curvas de Calentamiento Multietapa",
                  "latex": "q_{\\mathrm{tot}} = \\sum m\\,c_s\\,\\Delta T + \\sum n\\,\\Delta H_{\\mathrm{fusión/vap}}",
                  "application": "Sumar calores sensibles sin cambio de fase con mesetas isotérmicas latentes."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Comparando sustancias para punto de ebullición, identificar primero red covalente/iónico >> puente de H > dipolo-dipolo > solo dispersión de London.",
            "Paso 2: En Clausius-Clapeyron, transformar temperaturas a Kelvin y recordar que ΔH_vap es siempre POSITIVO y debe estar en J/mol si usas R = 8.3145 J/(mol·K).",
            "Paso 3 (Diagramas P-T): Si P_triple > 1 atm (ej. CO₂ a 5.2 atm), a presión atmosférica ordinaria el sólido sublima directo a gas sin pasar por líquido."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Ejemplo de Recapitulación Cap. 12 Petrucci (p. 546): Clausius-Clapeyron en Hidracina N₂H₄",
            "problemStatement": "La hidracina (N₂H₄) tiene presión de vapor P₁ = 14.4 Torr a T₁ = 25.0 °C (298.2 K) y ebulle normalmente a T₂ = 113.5 °C (386.7 K, donde P₂ = 760 Torr). Calcule su entalpía molar de vaporización ΔH_vap.",
            "deductiveSteps": [
                  "Paso 1: Convertimos ambas temperaturas a Kelvin: T₁ = 298.2 K y T₂ = 386.7 K.",
                  "Paso 2: Aplicamos Clausius-Clapeyron: ln(760 / 14.4) = -(ΔH_vap / 8.3145) · (1/386.7 - 1/298.2).",
                  "Paso 3: ln(52.78) = 3.966 = -(ΔH_vap / 8.3145) · (-7.674×10⁻⁴ K⁻¹).",
                  "Paso 4: Despejamos ΔH_vap = (3.966 · 8.3145) / (7.674×10⁻⁴) = 4.30×10⁴ J/mol = 43.0 kJ/mol."
            ],
            "finalResult": "ΔH_vap(N₂H₄) = 43.0 kJ/mol."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Usar grados Celsius (°C) o kJ mezclados con R = 8.314 J/(mol·K) en Clausius-Clapeyron",
            "correction": "Un error clásico: 1/T debe ir siempre en Kelvin inversos K⁻¹ y ΔH_vap en Joules/mol si R = 8.3145 J/(mol·K)."
      },
      {
            "trap": "Suponer pendiente positiva sólido-líquido en todos los diagramas de fases",
            "correction": "En la mayoría de sustancias (CO₂, I₂) la pendiente sólido-líquido es positiva, pero en H₂O es NEGATIVA porque el hielo es menos denso que el agua líquida."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Por qué a temperatura ambiente el agua líquida es más densa que el hielo y alcanza su densidad máxima a 3.98 °C?",
                  "back": "En el hielo los enlaces de hidrógeno forman cavidades hexagonales abiertas; al fundirse colapsan permitiendo empaquetamiento más compacto hasta ~4 °C (Petrucci p. 504, Chang p. 477)."
            },
            {
                  "front": "¿Por qué el hielo seco (CO₂ sólido) sublima a 1 atm sin fundirse jamás en líquido?",
                  "back": "Porque el punto triple del CO₂ está a ~5.2 atm (> 1 atm), de modo que la isobara de 1 atm solo cruza la frontera sólido-gas."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Van der Waals vs Puente H",
                  "Clausius-Clapeyron",
                  "Cristales y Bragg",
                  "Diagramas de Fases P-T"
            ],
            "notes": [
                  "1. Puentes H exigen H unido a F, O o N.",
                  "2. Punto de ebullición normal: P_vapor = 760 mmHg.",
                  "3. Red covalente (C diamante, SiO₂) tiene mayores puntos de fusión que moleculares.",
                  "4. Curva S-L del H₂O tiene pendiente negativa; en CO₂ positiva."
            ],
            "summary": "Interacciones intermoleculares, estado sólido cristalino y diagramas de fases según Petrucci Cap. 12 y Chang Cap. 11."
      },
      "conceptMapNodes": "Intermoleculares, Cristales y Fases (Petrucci 12 / Chang 11)\n  ├── Fuerzas: London < Dipolo-Dipolo < Puente H (H-F/O/N)\n  ├── Equilibrio Líquido-Vapor: Clausius-Clapeyron ln(P₂/P₁)\n  └── Sólidos & Fases: Iónico | Covalente | Metálico | Molecular | Diagrama P-T"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Fuerzas Intermoleculares y Puentes de H (Chang Cap. 11)",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál es la razón estructural de que el agua ($\\mathrm{H_2O}$, $T_{\\mathrm{eb}} = 100^\\circ\\mathrm{C}$) hierva a temperatura mucho mayor que el $\\mathrm{HF}$ ($19.5^\\circ\\mathrm{C}$) pese a ser el flúor más electronegativo?",
            "opciones": [
                  "Cada molécula de $\\mathrm{H_2O}$ participa en promedio hasta en $4$ puentes de hidrógeno tridimensionales mientras el $\\mathrm{HF}$ forma cadenas lineales",
                  "El enlace covalente $\\mathrm{O-H}$ es intermolecular y no intramolecular",
                  "La masa molar del agua es muy superior a la del fluoruro de hidrógeno",
                  "El $\\mathrm{HF}$ es una molécula completamente apolar"
            ],
            "correcta": "Cada molécula de $\\mathrm{H_2O}$ participa en promedio hasta en $4$ puentes de hidrógeno tridimensionales mientras el $\\mathrm{HF}$ forma cadenas lineales",
            "justificacion": "**Resolución (Chang p. 472):** Al contar con 2 átomos H y 2 pares libres en el O, el agua forma una red tridimensional tetraédrica de 4 enlaces de hidrógeno promedio por molécula."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Tipos de Sólidos Cristalinos (Petrucci Tabla 12.8)",
            "tipo": "opcion_multiple",
            "pregunta": "Un sólido cristalino extremadamente duro, aislante eléctrico tanto en sólido como fundido y con punto de fusión superior a $1700^\\circ\\mathrm{C}$ (como el cuarzo $\\mathrm{SiO_2}$ o diamante) pertenece al tipo:",
            "opciones": [
                  "Sólido de red covalente",
                  "Sólido iónico",
                  "Sólido molecular polar",
                  "Sólido metálico"
            ],
            "correcta": "Sólido de red covalente",
            "justificacion": "**Resolución (Petrucci Tabla 12.8):** Los sólidos de red covalente están unidos en todo el cristal mediante enlaces covalentes continuos (sin iones móviles ni aun fundidos, a diferencia de los iónicos)."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Diagramas de Fases H₂O vs CO₂ (Chang 11.9 / Petrucci 12.4)",
            "tipo": "opcion_multiple",
            "pregunta": "En el diagrama de fases $P$ vs $T$ del agua, ¿qué provoca un aumento isotérmico de presión sobre el hielo cerca de $0^\\circ\\mathrm{C}$ y por qué?",
            "opciones": [
                  "Provoca la fusión del hielo en agua líquida debido a la pendiente negativa de la curva sólido-líquido (el líquido es más denso)",
                  "Solidifica el líquido porque todo aumento de presión favorece siempre la fase sólida",
                  "Produce sublimación directa al punto triple",
                  "No tiene ningún efecto porque el hielo es incompresible"
            ],
            "correcta": "Provoca la fusión del hielo en agua líquida debido a la pendiente negativa de la curva sólido-líquido (el líquido es más denso)",
            "justificacion": "**Resolución:** Como el agua líquida ocupa menor volumen por mol que el hielo, comprimir el hielo a temperatura constante cerca de $0^\\circ\\mathrm{C}$ desplaza el equilibrio hacia el estado líquido más compacto."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-intermoleculares-fases"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-intermoleculares-fases"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-intermoleculares-fases"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-intermoleculares-fases"],
  },
  {
    "id": "santiago-qgi-disoluciones-coligativas-guide",
    "evaluationEventId": "santiago-qgi-parcial-3",
    "guideMetadata": {
      "title": "Principios de Química I · Petrucci Cap. 13 / Chang Cap. 12: Disoluciones, Henry, Raoult y Coligativas",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Capítulo 13 de Petrucci (10ª Ed., pp. 557–601) y Cap. 12 de Chang (12ª Ed., pp. 518–561): concentraciones dependientes vs independientes de T, ΔH_disol, Ley de Henry, Raoult, ebulloscopía, crioscopía, ósmosis y van 't Hoff."
},
    "phenomenonAndTheory": "### CAPÍTULO 13 (Petrucci pp. 557–601 · Chang pp. 518–561) · Concentración, Solubilidad y Henry\n\n• **Escalas de Concentración y Temperatura (Secc. 13.2 Petrucci):** La **molaridad** ($M = n_{\\mathrm{sto}}/V_{\\mathrm{sol}}$) varía con la temperatura al dilatarse el volumen líquido, mientras la **molalidad** ($m = n_{\\mathrm{sto}}/m_{\\mathrm{svte\\,kg}}$) y la **fracción molar** ($X$) permanecen invariantes frente a cambios térmicos. En la solubilidad de gases, la **Ley de Henry** ($S_g = k_H P_g$) muestra que disolver más gas exige elevar su presión parcial y bajar la temperatura.\n\n### PROPIEDADES COLIGATIVAS Y FACTOR DE VAN 'T HOFF\n\n• **Efecto de Partículas Disueltas (Secc. 13.6–13.9):** Las cuatro propiedades coligativas dependen del número total de partículas de soluto, ampliadas en electrolitos por el factor $i$: (1) Descenso de presión de vapor (**Raoult**: $P_1 = X_1 P_1^\\circ$); (2) Aumento ebulloscópico $\\Delta T_b = i K_b m$; (3) Descenso crioscópico $\\Delta T_f = i K_f m$; (4) Presión osmótica $\\Pi = i M R T$, herramienta de máxima precisión para determinar masas molares de macromoléculas.",
    "glossary": [
      {
            "term": "Molaridad (M)",
            "symbolOrUnit": "M = \\frac{n_{\\text{soluto}}}{V_{\\text{disolución}} [\\mathrm{L}]}",
            "definition": "Concentración expresada en número de moles de soluto por litro de disolución total."
      },
      {
            "term": "Molalidad (m)",
            "symbolOrUnit": "m = \\frac{n_{\\text{soluto}}}{m_{\\text{disolvente}} [\\mathrm{kg}]}",
            "definition": "Concentración independiente de la temperatura expresada en moles de soluto por kilogramo de disolvente puro."
      },
      {
            "term": "Factor de van 't Hoff (i)",
            "symbolOrUnit": "i = \\frac{\\text{moles de partículas reales en disolución}}{\\text{moles de fórmula disuelta}}",
            "definition": "Número de iones disociados en solución ideal: i = 1 para no electrolitos (glucosa), i = 2 para NaCl, i = 3 para CaCl2, i = 4 para AlCl3."
      },
      {
            "term": "Presión Osmótica (Pi)",
            "symbolOrUnit": "\\Pi = i M R T",
            "definition": "Presión hidrostática requerida para detener el flujo espontáneo de disolvente a través de una membrana semipermeable."
      }
],
    "formulasAndStrategies": {
      "coreFormulas": [
            {
                  "name": "Descenso Crioscópico",
                  "latex": "\\Delta T_f = K_f \\cdot m \\cdot i, \\quad T_f = T_f^\\circ - \\Delta T_f",
                  "application": "Calcular el nuevo punto de congelación bajo cero de una solución acuosa (Kf = 1.86 °C kg/mol para agua)."
            },
            {
                  "name": "Aumento Ebulloscópico",
                  "latex": "\\Delta T_b = K_b \\cdot m \\cdot i, \\quad T_b = T_b^\\circ + \\Delta T_b",
                  "application": "Calcular la temperatura de ebullición superior a 100 °C (Kb = 0.512 °C kg/mol para agua)."
            },
            {
                  "name": "Presión Osmótica",
                  "latex": "\\Pi = i M R T",
                  "application": "Determinar masas molares de macromoléculas a partir de medidas de presión osmótica."
            }
      ],
      "mnemonicsAndPatterns": [
            "Paso 1: Identificar si el soluto es un no electrolito (i = 1, como glucosa, sacarosa o urea) o un electrolito (sales o ácidos fuertes disociados).",
            "Paso 2: Calcular el factor de van 't Hoff ideal i contando los iones producidos por unidad de fórmula (ej. Na2SO4 -> 2 Na+ + 1 SO4²- implica i = 3).",
            "Paso 3: Para crioscopía y ebulloscopía, utilizar estrictamente la Molalidad (moles de soluto / kg de agua), NO la Molaridad.",
            "Paso 4: Multiplicar Delta Tf = Kf * m * i y recordar que la temperatura de congelación es negativa: Tf = 0 - Delta Tf.",
            "Paso 5: Para ebullición, sumar al punto normal: Tb = 100 + Delta Tb."
      ]
},
    "stepByStepExamples": [
      {
            "title": "Problema Canónico UCV (Parcial 3): Descenso Crioscópico Comparativo con Factor de van 't Hoff",
            "problemStatement": "En el laboratorio se preparan disoluciones acuosas 0.10 m de cuatro sustancias distintas: a) Glucosa (C6H12O6); b) Cloruro de sodio (NaCl); c) Cloruro de calcio (CaCl2); d) Cloruro de aluminio (AlCl3). Calcule el punto de congelación exacto de cada una asumiendo comportamiento ideal (Kf del agua = 1.86 °C kg/mol) y ordénelas de mayor a menor punto de congelación.",
            "deductiveSteps": [
                  "Paso 1: Determinamos el factor de van 't Hoff i para cada sustancia: Glucosa: no electrolito => i = 1. NaCl: se disocia en Na+ + Cl- => i = 2. CaCl2: se disocia en Ca²⁺ + 2 Cl- => i = 3. AlCl3: se disocia en Al³⁺ + 3 Cl- => i = 4.",
                  "Paso 2: Como todas tienen la misma molalidad m = 0.10 mol/kg, el descenso crioscópico es Delta Tf = Kf * m * i = 1.86 * 0.10 * i = 0.186 * i °C.",
                  "Paso 3: Calculamos Delta Tf y la temperatura de congelación Tf = 0 - Delta Tf: Para Glucosa: Delta Tf = 0.186 * 1 = 0.186 °C => Tf = -0.186 °C. Para NaCl: Delta Tf = 0.186 * 2 = 0.372 °C => Tf = -0.372 °C. Para CaCl2: Delta Tf = 0.186 * 3 = 0.558 °C => Tf = -0.558 °C. Para AlCl3: Delta Tf = 0.186 * 4 = 0.744 °C => Tf = -0.744 °C.",
                  "Paso 4: Orden de mayor a menor punto de congelación (el valor más alto es el más cercano a cero): Tf(Glucosa) [-0.186 °C] > Tf(NaCl) [-0.372 °C] > Tf(CaCl2) [-0.558 °C] > Tf(AlCl3) [-0.744 °C]."
            ],
            "finalResult": "A mayor número de iones disociados, mayor es el descenso crioscópico y menor es la temperatura de congelación resultante."
      }
],
    "commonErrorsAlerts": [
      {
            "trap": "Trampa del factor de van 't Hoff en electrolitos",
            "correction": "Olvidar multiplicar por i en sales solubles como NaCl o CaCl2, tratando a todas las disoluciones como si fueran glucosa."
      },
      {
            "trap": "Trampa de signo en temperatura de congelación",
            "correction": "Reportar que el agua congela a +0.74 °C; el descenso significa que congela bajo cero (-0.74 °C)."
      }
],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
            {
                  "front": "¿Por qué una disolución 0.1 m de CaCl2 congela a menor temperatura que una disolución 0.1 m de NaCl?",
                  "back": "Porque CaCl2 genera 3 iones por unidad fórmula (i = 3) mientras que NaCl solo genera 2 iones (i = 2); al haber mayor concentración de partículas en solución, el descenso crioscópico Delta Tf = Kf * m * i es 1.5 veces mayor."
            },
            {
                  "front": "¿Por qué en crioscopía y ebulloscopía se usa Molalidad (m) en lugar de Molaridad (M)?",
                  "back": "Porque la molalidad relaciona moles con la masa de disolvente (kg), la cual no varía con la temperatura, mientras que el volumen de la disolución se dilata o contrae al cambiar la temperatura."
            }
      ],
      "cornellSynthesis": {
            "cues": [
                  "Propiedades Coligativas",
                  "Factor de van 't Hoff i",
                  "Descenso Crioscópico",
                  "Presión Osmótica"
            ],
            "notes": [
                  "1. Dependen del número de partículas, no de su identidad química.",
                  "2. i = iones disociados (1 para no electrolitos).",
                  "3. Delta Tf = Kf * m * i (congelación bajo cero).",
                  "4. Presión osmótica Pi = i M R T."
            ],
            "summary": "Termodinámica de disoluciones ideales, factor de van 't Hoff y cálculo riguroso de propiedades coligativas en la UCV."
      },
      "conceptMapNodes": "Propiedades Coligativas\n  ├── Raoult: Disminución de presión de vapor\n  ├── Ebulloscopía: Delta Tb = Kb * m * i  (Sube de 100 °C)\n  ├── Crioscopía: Delta Tf = Kf * m * i  (Baja de 0 °C)\n  └── Presión Osmótica: Pi = i M R T"
},
    "generatedQuestions": [
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Factor de van 't Hoff y Crioscopía",
            "tipo": "opcion_multiple",
            "pregunta": "¿Cuál de las siguientes disoluciones acuosas $0.10\\,\\text{m}$ registrará el punto de congelación más bajo (menor temperatura bajo cero)?",
            "opciones": [
                  "Cloruro de aluminio $\\text{AlCl}_3$ ($i \\approx 4$)",
                  "Cloruro de sodio $\\text{NaCl}$ ($i \\approx 2$)",
                  "Cloruro de calcio $\\text{CaCl}_2$ ($i \\approx 3$)",
                  "Glucosa $\\text{C}_6\\text{H}_{12}\\text{O}_6$ ($i = 1$)"
            ],
            "correcta": "Cloruro de aluminio $\\text{AlCl}_3$ ($i \\approx 4$)",
            "justificacion": "**Concepto Fundamental:** Descenso Crioscópico Proporcional a $m \\cdot i$.\n\n**Resolución:** El descenso crioscópico es $\\Delta T_f = K_f \\cdot m \\cdot i$. A igual molalidad ($0.10\\,\\text{m}$), la sal que produzca mayor número de iones disociados generará el mayor descenso de temperatura. $\\text{AlCl}_3$ se disocia en $1\\,\\text{Al}^{3+}$ y $3\\,\\text{Cl}^-$, dando $i = 4$. Esto produce el mayor $\\Delta T_f$ y por tanto el punto de congelación más bajo."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Ley de Raoult y Presión de Vapor",
            "tipo": "opcion_multiple",
            "pregunta": "A $25^\\circ\\text{C}$, la presión de vapor del agua pura es $23.8\\,\\text{mmHg}$. Se disuelven $0.50\\,\\text{moles}$ de glucosa (soluto no volátil) en $4.50\\,\\text{moles}$ de agua. Según la Ley de Raoult, ¿cuál es la presión de vapor de la disolución resultante?",
            "opciones": [
                  "$21.4\\,\\text{mmHg}$",
                  "$23.8\\,\\text{mmHg}$",
                  "$2.38\\,\\text{mmHg}$",
                  "$26.2\\,\\text{mmHg}$"
            ],
            "correcta": "$21.4\\,\\text{mmHg}$",
            "justificacion": "**Concepto Fundamental:** Ley de Raoult para Solutos No Volátiles.\n\n**Resolución:** La fracción molar del solvente agua es $X_{\\text{agua}} = \\frac{4.50}{0.50 + 4.50} = \\frac{4.50}{5.00} = 0.90$. La presión de vapor de la disolución es $P_{\\text{disolución}} = X_{\\text{agua}} \\cdot P_{\\text{agua}}^\\circ = 0.90 \\times 23.8\\,\\text{mmHg} = 21.42\\,\\text{mmHg} \\approx 21.4\\,\\text{mmHg}$."
      },
      {
            "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
            "tema": "Cálculo de Molalidad",
            "tipo": "opcion_multiple",
            "pregunta": "Se disuelven $18.0\\,\\text{g}$ de glucosa ($\\text{C}_6\\text{H}_{12}\\text{O}_6$, $M = 180.16\\,\\text{g/mol}$) en $200.0\\,\\text{g}$ de agua destilada. ¿Cuál es la molalidad ($m$) de la disolución?",
            "opciones": [
                  "$0.50\\,\\text{m}$ (o $\\text{mol/kg}$)",
                  "$0.10\\,\\text{m}$",
                  "$0.05\\,\\text{m}$",
                  "$0.90\\,\\text{m}$"
            ],
            "correcta": "$0.50\\,\\text{m}$ (o $\\text{mol/kg}$)",
            "justificacion": "**Concepto Fundamental:** Definición de Molalidad $m = \\frac{n_{\\text{soluto}}}{m_{\\text{solvente}} [\\mathrm{kg}]}$.\n\n**Resolución:** Moles de glucosa: $n = 18.0\\,\\text{g} / 180.16\\,\\text{g/mol} \\approx 0.10\\,\\text{moles}$. Masa de agua en kilogramos: $200.0\\,\\text{g} / 1000 = 0.200\\,\\text{kg}$. Molalidad: $m = \\frac{0.10\\,\\text{mol}}{0.200\\,\\text{kg}} = 0.50\\,\\text{mol/kg}$."
      }
],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-disoluciones-coligativas"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-disoluciones-coligativas"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-disoluciones-coligativas"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-disoluciones-coligativas"],
  },
  {
    "id": "santiago-qgi-nomenclatura-eb2026-guide",
    "evaluationEventId": "santiago-qgi-22026-quiz-1",
    "guideMetadata": {
      "title": "Principios de Química I · Guía PQI EB (2026) & Preparaduría 1: Nomenclatura Inorgánica y Diagnóstico de Fórmulas",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Síntesis oficial de la Unidad Docente de Principios de Química UCV (EB/eb 2025–2026) y los 3 talleres de Preparaduría N.° 1: 8 reglas de n.o., secuencia IUPAC, sistemas Sistemática/Stock/Tradicional/Ewens-Bassett, peróxidos, oxoácidos, sales ácidas, sales hidratadas y protocolo de corrección de fórmulas."
    },
    "phenomenonAndTheory": "### 1. Las 8 Reglas Oficiales del Número de Oxidación (Guía PQI EB 2026)\n\n• **Sustancias libres e iones monoatómicos:** Todo elemento libre ($\mathrm{Ca}, \mathrm{He}, \mathrm{N_2}, \mathrm{P_4}, \mathrm{S_8}, \mathrm{O_3}$) tiene $\\mathrm{n.o.} = 0$. Un ion monoatómico iguala su carga real ($\\mathrm{S^{2-}} = -2$, $\\mathrm{Zn^{2+}} = +2$).\n• **Hidrógeno y Oxígeno:** $\\mathrm{H}$ es $+1$ salvo en hidruros metálicos ($\\mathrm{NaH, CaH_2, MgH_2, PbH_2, FeH_3, SnH_4}$), donde es $-1$. $\\mathrm{O}$ es $-2$ salvo en peróxidos (dímero $\\mathrm{O_2^{2-}}$ como $\\mathrm{H_2O_2, Na_2O_2, CaO_2}$), donde es $-1$, y $+2$ en $\\mathrm{OF_2}$.\n• **Metales fijos y regla de suma nula:** Alcalinos (Grupo 1) siempre $+1$; alcalinotérreos (Grupo 2) siempre $+2$; $\\mathrm{F}$ siempre $-1$. En toda molécula neutra $\\sum \\nu_i (\\mathrm{n.o.})_i = 0$ y en un ion poliatómico iguala su carga neta.\n\n### 2. Secuencia Oficial IUPAC y Sistemas de Nomenclatura\n\n• **Secuencia de escritura binaria:** $\\mathrm{Ru - Xe - Kr - B - Si - C - Sb - As - P - N - H - Te - Se - S - At - I - Br - Cl - O - F}$. Si hay un metal, va siempre primero a la izquierda. Se lee de derecha a izquierda.\n• **Regla crítica de Stock en la cátedra UCV:** Cuando el catión posee número de oxidación constante (Grupos 1 y 2, $\\mathrm{Al^{3+}, Zn^{2+}, Cd^{2+}, Ag^+, NH_4^+}$), **no se escribe número romano** (ej. $\\mathrm{MgO}$: óxido de magnesio; $\\mathrm{Li_2SO_4}$: sulfato de litio).\n• **Peróxidos, Sales Ácidas y Sales Hidratadas:** El dímero peróxido $\\mathrm{O_2^{2-}}$ no se simplifica con cationes $+1$ ($\\mathrm{Na_2O_2}$) pero sí el subíndice externo con $+2$ ($\\mathrm{CaO_2}$). Los hidratos añaden prefijo multiplicativo + *hidratado* ($\\mathrm{Na_2CO_3 \\cdot 5H_2O}$, $\\mathrm{Co(NO_3)_2 \\cdot 6H_2O}$).",
    "glossary": [
      {
        "term": "Número de Oxidación vs. Valencia",
        "symbolOrUnit": "\\sum \\nu_i (\\mathrm{n.o.})_i = Q_{\\mathrm{total}}",
        "definition": "El n.o. lleva signo y es clave en compuestos ternarios/cuaternarios; la valencia es adimensional sin signo."
      },
      {
        "term": "Ion Dímero Peróxido",
        "symbolOrUnit": "\\mathrm{O_2^{2-}} \\; (\\mathrm{n.o.(O)} = -1)",
        "definition": "Enlace -O-O- en el cual cada oxígeno actúa con -1 (H2O2, Na2O2, CaO2, MgO2)."
      },
      {
        "term": "Nomenclatura de Ewens–Bassett",
        "symbolOrUnit": "\\mathrm{Cr_2O_7^{2-}}",
        "definition": "Indica entre paréntesis la carga neta total del ion con su signo: ion heptaoxodicromato(2-)."
      },
      {
        "term": "Hidrácido vs. Hidruro Gaseoso",
        "symbolOrUnit": "\\mathrm{HCl(ac)} \\;\\text{vs.}\\; \\mathrm{HCl(g)}",
        "definition": "En gas se nombra cloruro de hidrógeno; en disolución acuosa (ac/aq) pasa a ácido clorhídrico."
      }
    ],
    "formulasAndStrategies": {
      "coreFormulas": [
        {
          "name": "Protocolo de Corrección de Fórmulas UCV (3 Pasos)",
          "latex": "\\text{1) Carga del anión / H}^+ \\rightarrow \\text{2) Cruce y MCD} \\rightarrow \\text{3) Validez de n.o. del metal}",
          "application": "Detecta errores clásicos de examen como H2ClO3, K(HSO4)2, Al4(PO4)5, Cu2O3, Fe2O, Ca2O y MgH."
        },
        {
          "name": "Stock en Oxoácidos (Guía PQI EB pág. 5)",
          "latex": "\\text{ácido [prefijo]-oxo-[raíz]-ico (n.o. romano)}",
          "application": "Ejemplo: H2SO4 es ácido tetraoxosulfúrico (VI); HClO es ácido oxoclórico (I)."
        }
      ],
      "mnemonicsAndPatterns": [
        "Si un elemento tiene valencia fija (Grupos 1, 2, Al, Zn, Cd, Ag, NH4+), omite el número romano en Stock.",
        "Trampas de Hojas 2 y 3: Cu no tiene +3 (Cu2O3 es falsa), Fe no tiene +1 (Fe2O es falsa), Mg siempre es +2 (MgH -> MgH2).",
        "Diferencia clave en pizarra: MnO4- es permanganato (-1), mientras MnO4(2-) es manganato (-2); por eso PbMnO4 es manganato de plomo(II)."
      ]
    },
    "stepByStepExamples": [
      {
        "title": "Diagnóstico Integral de Fórmulas (Talleres 2 y 3 · Preparaduría 1)",
        "problemStatement": "Indique si las fórmulas asignadas K(HSO4)2, Al4(PO4)5, Cu2O3 y PbMnO4 son correctas; de no ser así, corríjalas y escriba su nombre.",
        "deductiveSteps": [
          "1. K(HSO4)2 -> Incorrecta: K+ es 1+ y el bisulfato HSO4- ya retiene un H+ por lo que su carga es 1-. Se neutralizan 1:1 en KHSO4 (bisulfato de potasio).",
          "2. Al4(PO4)5 -> Incorrecta: Al3+ y PO4(3-) tienen cargas de magnitud 3 y se simplifican 3:3 -> 1:1 en AlPO4 (fosfato de aluminio).",
          "3. Cu2O3 -> Incorrecta: el cobre solo tiene n.o. +1 y +2 en óxidos simples (nunca +3). Correcciones válidas: CuO (óxido cúprico) o Cu2O (óxido cuproso).",
          "4. PbMnO4 -> Correcta si el anión es manganato MnO4(2-) con Mn(+6) y Pb(+2): manganato de plomo(II). Si fuese permanganato sería Pb(MnO4)2."
        ],
        "finalResult": "KHSO4 (bisulfato de potasio), AlPO4 (fosfato de aluminio), CuO/Cu2O y PbMnO4 (manganato de plomo II)."
      }
    ],
    "commonErrorsAlerts": [
      {
        "trap": "Escribir Ba3(CO3)2 o Ca2O sin simplificar",
        "correction": "Cuando catión y anión tienen carga de igual magnitud (2+ y 2-), siempre se simplifica a BaCO3 y CaO."
      },
      {
        "trap": "Confundir Na2HSO3 como sal ácida válida",
        "correction": "HSO3- tiene carga 1-, por lo que con Na+ forma NaHSO3 (bisulfito de sodio), o bien la sal neutra Na2SO3 (sulfito de sodio)."
      }
    ],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
        {
          "front": "¿Cómo se corrige H2ClO3 y cuál es su nombre Stock según la Guía PQI EB?",
          "back": "HClO3 (el clorato ClO3- tiene carga 1- porque Cl es +5); nombre Stock: ácido trioxoclórico (V)."
        },
        {
          "front": "¿Cuál es la fórmula del tricloruro de cromo hexahidratado y del sulfato de sodio decahidratado?",
          "back": "CrCl3 · 6H2O y Na2SO4 · 10H2O."
        }
      ],
      "cornellSynthesis": {
        "cues": [
          "8 reglas n.o.",
          "Secuencia Ru...O-F",
          "Stock sin romano",
          "Corrección 3 pasos"
        ],
        "notes": [
          "1. Hidruros metálicos llevan H(-1); peróxidos llevan O(-1).",
          "2. Metales fijos (1, 2, Al, Zn, Cd, Ag) nunca llevan romano en Stock.",
          "3. Sales hidratadas unen n H2O con punto medio."
        ],
        "summary": "Dominio completo de formulación, oxianiones, hidratos y diagnóstico de trampas de los 3 talleres oficiales de PQ1 UCV."
      },
      "conceptMapNodes": "Nomenclatura PQ1 UCV\n  ├── Reglas n.o. (H ±1, O -2/-1, Suma = Q)\n  ├── Sistemas (Sistemática, Stock, Tradicional, Ewens-Bassett)\n  ├── Familias (Óxidos, Peróxidos, Hidruros, Hidróxidos, Oxoácidos, Oxisales, Hidratos)\n  └── Diagnóstico (Carga anión -> Cruce/MCD -> Validez del metal)"
    },
    "generatedQuestions": [
      {
        "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
        "tema": "Diagnóstico de Fórmulas (Hoja 3 UCV)",
        "tipo": "opcion_multiple",
        "pregunta": "Dada la fórmula asignada $\\mathrm{Al_4(PO_4)_5}$, ¿cuál es el diagnóstico y la corrección química exacta?",
        "opciones": [
          "Incorrecta: $\\mathrm{Al^{3+}}$ y $\\mathrm{PO_4^{3-}}$ se simplifican $3:3 \\to 1:1$, dando $\\mathrm{AlPO_4}$ (fosfato de aluminio)",
          "Correcta tal como está escrita",
          "Incorrecta: debe ser $\\mathrm{Al_3(PO_4)_2}$",
          "Incorrecta: debe ser $\\mathrm{Al_2(PO_4)_3}$"
        ],
        "correcta": "Incorrecta: $\\mathrm{Al^{3+}}$ y $\\mathrm{PO_4^{3-}}$ se simplifican $3:3 \\to 1:1$, dando $\\mathrm{AlPO_4}$ (fosfato de aluminio)",
        "justificacion": "**Concepto Fundamental:** Simplificación de cargas cruzadas.\n\n**Resolución:** El aluminio tiene estado fijo $+3$ y el ortofosfato $\\mathrm{PO_4^{3-}}$ tiene carga $-3$. Al tener igual magnitud, la fórmula empírica se simplifica a $\\mathrm{AlPO_4}$."
      },
      {
        "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
        "tema": "Peróxidos y Oxisales Ácidas (Guía PQI EB)",
        "tipo": "opcion_multiple",
        "pregunta": "¿Cuál es el nombre oficial de $\\mathrm{Fe(HSO_4)_2}$ y cuál es el n.o. del oxígeno en el peróxido $\\mathrm{CaO_2}$?",
        "opciones": [
          "Bisulfato ferroso / hidrogenosulfato de hierro(II); oxígeno con $\\mathrm{n.o.} = -1$",
          "Sulfato ferroso; oxígeno con $\\mathrm{n.o.} = -2$",
          "Bisulfito férrico; oxígeno con $\\mathrm{n.o.} = -1$",
          "Hidrogenosulfato de hierro(III); oxígeno con $\\mathrm{n.o.} = -2$"
        ],
        "correcta": "Bisulfato ferroso / hidrogenosulfato de hierro(II); oxígeno con $\\mathrm{n.o.} = -1$",
        "justificacion": "**Concepto Fundamental:** Sales ácidas y peróxidos.\n\n**Resolución:** Dos iones $\\mathrm{HSO_4^-}$ ($-1$) neutralizan a $\\mathrm{Fe^{2+}}$ ($+2$), resultando hidrogenosulfato de hierro(II) o bisulfato ferroso. En el peróxido $\\mathrm{CaO_2}$, $\\mathrm{Ca}$ es $+2$ y el dímero $\\mathrm{O_2^{2-}}$ asigna $-1$ a cada oxígeno."
      }
    ],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-atomos"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-medidas"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-medidas"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-medidas"],
  },
  {
    "id": "santiago-qgi-conversion-ponderales-guide",
    "evaluationEventId": "santiago-qgi-22026-parcial-1",
    "guideMetadata": {
      "title": "Principios de Química I · Tema 1, Cifras Significativas, Factores de Conversión y Leyes Ponderales",
      "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
      "summary": "Integración de Tema 1 (Jennifer Rosales), presentación de Cifras Significativas (Prof. Mary Araujo), los 50 ejercicios de Factores de Conversión al S.I. y la Guía de Leyes Ponderales (Lavoisier, Proust, Dalton y Reactivo Limitante)."
    },
    "phenomenonAndTheory": "### 1. Sistema Internacional (SI), Factores de Conversión y Cifras Significativas\n\n• **Unidades fundamentales SI:** Longitud ($\\mathrm{m}$), Masa ($\\mathrm{kg}$), Tiempo ($\\mathrm{s}$), Intensidad luminosa ($\\mathrm{cd}$), Corriente eléctrica ($\\mathrm{A}$), Temperatura ($\\mathrm{K}$) y Cantidad de sustancia ($\\mathrm{mol}$).\n• **Reglas de cifras significativas (Prof. Mary Araujo):** Todo dígito $\\neq 0$ y los ceros intermedios son significativos. Los ceros a la izquierda nunca cuentan. En números $> 1$, los ceros a la derecha del punto decimal sí cuentan. En producto/cociente manda el menor número de c.s.; en suma/resta manda el menor número de decimales.\n• **Factores de conversión compuestos:** Al convertir áreas o aceleraciones cuadráticas ($\\mathrm{cm^2 \\to m^2}$, $\\mathrm{min^2 \\to s^2}$), el factor lineal se eleva exactamente a la misma potencia ($1\\,\\mathrm{m^2} = 10^4\\,\\mathrm{cm^2}$, $1\\,\\mathrm{min^2} = 3600\\,\\mathrm{s^2}$).\n\n### 2. Leyes Ponderales y Reactivo Limitante\n\n• **Lavoisier (Conservación de la masa):** La masa total de reactivos consumidos iguala exactamente la masa de productos formados.\n• **Proust (Proporciones definidas):** Un compuesto puro conserva siempre fija la razón de masas entre sus elementos ($m_A/m_B = \\text{cte}$).\n• **Dalton (Proporciones múltiples):** Si dos elementos forman más de un compuesto, las masas de uno que se combinan con una masa fija del otro guardan una relación de números enteros pequeños (ej. $4:3$).",
    "glossary": [
      {
        "term": "Exactitud vs. Precisión",
        "symbolOrUnit": "\\bar{x} \\;\\text{vs.}\\; x_{\\mathrm{real}}",
        "definition": "La exactitud mide cercanía al valor verdadero; la precisión mide concordancia entre mediciones repetidas."
      },
      {
        "term": "Propiedades Intensivas vs. Extensivas",
        "symbolOrUnit": "\\rho = m/V",
        "definition": "Las intensivas (densidad, temperatura, color) no dependen de la masa; las extensivas (masa, volumen, longitud) sí."
      },
      {
        "term": "Reactivo Limitante",
        "symbolOrUnit": "\\text{Se consume } 100\\%",
        "definition": "Reactivo que se agota primero según la proporción fija de Proust y detiene la reacción."
      }
    ],
    "formulasAndStrategies": {
      "coreFormulas": [
        {
          "name": "Análisis Dimensional Encadenado",
          "latex": "\\text{unidad dada} \\times \\left(\\frac{\\text{unidad buscada}}{\\text{unidad dada}}\\right)^n = \\text{unidad buscada}",
          "application": "Convierte magnitudes compuestas como g/cm², mm/min² y cg·cm²/s² al Sistema Internacional."
        },
        {
          "name": "Proporción de Proust y Exceso",
          "latex": "P_{A/B} = \\frac{m_A}{m_B} = \\text{cte}, \\qquad m_{\\text{exceso}} = m_{\\text{inicial}} - m_{\\text{consumida}}",
          "application": "Identifica el reactivo limitante sin necesidad de masas molares cuando se da la proporción en masa."
        }
      ],
      "mnemonicsAndPatterns": [
        "1 g/cm³ = 1 g/mL = 1000 kg/m³; 1 ha = 10⁴ m²; T(K) = T(°C) + 273.",
        "Para hallar el limitante por proporciones ponderales, prueba cuánto de B exige todo A; si supera lo disponible, A está en exceso y B es el limitante."
      ]
    },
    "stepByStepExamples": [
      {
        "title": "Conversión Compuesta + Reactivo Limitante Ponderal (Fuentes PQ1)",
        "problemStatement": "a) Convierta 6,2 mm/min² a m/s². b) El compuesto NF3 tiene 19,7% de N y 80,3% de F. Determine la masa de NF3 formada con 10,0 g de N y 45,0 g de F.",
        "deductiveSteps": [
          "a) 1 mm = 10⁻³ m y 1 min² = (60 s)² = 3600 s². Entonces 6,2 × 10⁻³ / 3600 = 1,72 × 10⁻⁶ m/s².",
          "b) Por Proust, 19,7 g de N consumen 80,3 g de F. Luego 10,0 g de N exigen 10,0 × (80,3 / 19,7) = 40,8 g de F.",
          "Como disponemos de 45,0 g de F (sobran 4,2 g), el nitrógeno es el reactivo limitante.",
          "Por Lavoisier, la masa total de NF3 formada es 10,0 g + 40,8 g = 50,8 g."
        ],
        "finalResult": "a) 1,72 × 10⁻⁶ m/s²; b) 50,8 g de NF3 (N limitante, 4,2 g de F en exceso)."
      }
    ],
    "commonErrorsAlerts": [
      {
        "trap": "Sumar directamente 10,0 g + 45,0 g = 55,0 g en reactivo limitante",
        "correction": "La ley de conservación aplica solo a las masas que REALMENTE reaccionan según la proporción de Proust, nunca al exceso sobrante."
      },
      {
        "trap": "Olvidar elevar al cuadrado los prefijos en cm² o min²",
        "correction": "1 m = 100 cm implica 1 m² = 100² cm² = 10⁴ cm²."
      }
    ],
    "studyTechniquesHub": {
      "activeRecallFlashcards": [
        {
          "front": "¿A cuántos kg·m²/s² equivale 25 cg·cm²/s² (Bloque 4)?",
          "back": "25 × 10⁻⁵ kg × 10⁻⁴ m² / s² = 2,5 × 10⁻⁸ kg·m²/s²."
        },
        {
          "front": "¿Cuántas cifras significativas tiene 0,004050?",
          "back": "4 cifras significativas (el 4, el 0 intermedio, el 5 y el 0 final tras el decimal)."
        }
      ],
      "cornellSynthesis": {
        "cues": [
          "SI & Prefijos",
          "Cifras significativas",
          "Proust & Dalton",
          "Reactivo limitante"
        ],
        "notes": [
          "1. Todo factor de conversión con exponente afecta tanto al número como a la unidad.",
          "2. En Ley de Dalton, fijar la masa de un elemento revela fracciones enteras simples."
        ],
        "summary": "Base metrológica y ponderal calibrada con las guías oficiales de Química I UCV."
      },
      "conceptMapNodes": "Tema 1 & Leyes Ponderales\n  ├── Unidades SI & Prefijos (T a p)\n  ├── Cifras Significativas (Suma/Resta vs Mult/Div)\n  ├── Factores de Conversión (Bloques 1–5)\n  └── Ponderales (Lavoisier, Proust, Dalton, Limitante)"
    },
    "generatedQuestions": [
      {
        "area": "Principios de Química I · Código 3401 (UCV Ciencias)",
        "tema": "Factores de Conversión (Bloque 1)",
        "tipo": "opcion_multiple",
        "pregunta": "Al convertir $45\\,\\mathrm{m/s^2}$ a $\\mathrm{cm/min^2}$, ¿qué resultado se obtiene?",
        "opciones": [
          "$1.62 \\times 10^7\\,\\mathrm{cm/min^2}$",
          "$2.7 \\times 10^5\\,\\mathrm{cm/min^2}$",
          "$1.62 \\times 10^5\\,\\mathrm{cm/min^2}$",
          "$7.5 \\times 10^1\\,\\mathrm{cm/min^2}$"
        ],
        "correcta": "$1.62 \\times 10^7\\,\\mathrm{cm/min^2}$",
        "justificacion": "**Resolución:** $45 \\times 100\\,\\frac{\\mathrm{cm}}{\\mathrm{m}} \\times 3600\\,\\frac{\\mathrm{s^2}}{\\mathrm{min^2}} = 1.62 \\times 10^7\\,\\mathrm{cm/min^2}$."
      }
    ],
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG["santiago-qgi-propiedades"] ?? [],
    researchPrompts: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-medidas"]
      ? [SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-medidas"]]
      : [],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS["santiago-prompt-qgi-medidas"],
  }
];
