/**
 * @file santiago_curriculum_hub.ts
 * @description Centro Oficial de Contenidos Académicos para Santiago Rivero
 * (Facultad de Ciencias · Escuela de Física · Universidad Central de Venezuela - UCV).
 *
 * Arquitectura modular y escalable para el PRIMER SEMESTRE (Semestre I):
 * 1. Materias Oficiales de la Escuela de Física UCV (Pensum 2023):
 *    - Matemática I (Cátedra Pedro Alson · Métodos de Graficación) [5 créditos]
 *    - Principios de Química I (Código 3401 · Escuela de Química UCV) [5 créditos]
 *    - Física I (Mecánica Clásica · Escuela de Física UCV) [5 créditos]
 *    - Laboratorio I de Física (Metrología, Incertidumbres y Riel de Aire) [3 créditos]
 * 2. Calendario de Evaluaciones Base (Parciales, Talleres e Informes de Laboratorio)
 *    con enlace a Guía Deconstruida, Recursos Multimedia y Prompt de Investigación
 * 3. Tareas y Sesiones de Estudio con Backward Scheduling (Alertas escalonadas de 10, 7 y 3 días)
 * 4. Veintiocho Guías Académicas Deconstruidas en 7 Pilares (`SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES`),
 *    respaldadas por los 6 textos base integrados: Pedro Alson (Métodos de Graficación P. 1–2),
 *    Ralph Petrucci (Química General 10ª Ed.), Raymond Chang (Química 12ª Ed.) y Tipler-Mosca (Vol. 1A + Solutions Manual).
 * 5. Banco de Reactivos Calibrados para Nivel Universitario Semestre I (`SANTIAGO_SEMESTER_1_QUESTIONS`)
 * 6. Modelos de Examen Preconfigurados (`SANTIAGO_SEMESTER_1_TAILORED_EXAMS`)
 * 7. Motor de Ingesta Dinámica (`ingestSantiagoSemester1Data`)
 */

import type { Question } from '../types/exam.types';
import type { DeconstructedAcademicGuide } from '../types/deconstruction.types';
import type { EvaluationEvent, StudyReminder, ClassScheduleBlock } from '../types/academicPlanner.types';
import { SANTIAGO_RESEARCH_PROMPTS } from './santiago_prompts';
import { SANTIAGO_MULTIMEDIA_CATALOG } from './santiago_multimedia';
export { SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES } from './santiago_guides';

export const SANTIAGO_PROFILE = 'santiago_fisica_ucv' as const;


// =====================================================================
// 1. MATERIAS OFICIALES DEL PRIMER SEMESTRE (PENSUM FÍSICA UCV 2023)
// =====================================================================
export interface SantiagoSemesterSubject {
  code: string;
  name: string;
  department: string;
  credits: number;
  description: string;
  typicalEvalStructure: string;
  section?: string;
  professor?: string;
  classroom?: string;
}

export const SANTIAGO_SEMESTER_1_SUBJECTS: SantiagoSemesterSubject[] = [
  {
    code: '8206',
    name: 'Matemática I (8206 · Métodos de Graficación)',
    department: 'Departamento de Matemáticas · Facultad de Ciencias UCV',
    credits: 5,
    section: 'U8',
    professor: 'Prof. Guillermo González',
    classroom: 'Aula 08',
    description:
      'Coincide íntegramente con Métodos de Graficación Parte 1 (Cap. 0–5) y Parte 2 (Cap. 6–10) de Pedro Alson: intervalos y plano cartesiano, estudio geométrico de curvas, suma/producto/recíproca/composición, Alfabeto Gráfico de teclas completo y biyectividad, soluciones múltiples y extremos, rectas e hipérbolas v + k/(x - h), inecuaciones 1D/2D y bisección, transformaciones T^H/T^V con modelos de ondas/logística, límites laterales en teclas y derivadas/diferenciales Δx → dx.',
    typicalEvalStructure: '3 Parciales (25% c/u) + Taller de Graficación y Operaciones (15%) + Quices (10%).',
  },
  {
    code: '3401',
    name: 'Principios de Química I (3401)',
    department: 'Escuela de Química · Instituto de Ciencias de la Tierra UCV',
    credits: 5,
    section: 'U1',
    professor: 'Prof. Mary Araujo',
    classroom: 'Aula 06',
    description:
      'Basado en Petrucci (10ª Ed., Cap. 1–13) y Chang (12ª Ed., Cap. 1–12): materia, SI y cifras significativas; átomos, isótopos y nomenclatura; estequiometría, combustión y reactivo limitante; reacciones acuosas y redox ion-electrón; gases ideales/reales; termoquímica (calorimetría, ΔH vs ΔU, Ley de Hess); mecánica cuántica; tendencias periódicas y Z_ef; enlace Born-Haber/Lewis; geometría RPECV, hibridación y Orbitales Moleculares; fuerzas intermoleculares, Clausius-Clapeyron, sólidos y diagramas de fases; disoluciones y propiedades coligativas.',
    typicalEvalStructure: '3 Parciales (25% c/u) + Informe de Laboratorio (15%) + Quices de Entrada (10%).',
  },
  {
    code: '2106',
    name: 'Física General I (2106)',
    department: 'Escuela de Física · Departamento de Física Aplicada y Teórica UCV',
    credits: 5,
    section: 'U1',
    professor: 'Prof. Gabriele Alfaro Monger',
    classroom: 'Aula 03 (Mar/Mié/Jue) · Aula 02 (Vie)',
    description:
      'Basado en Tipler & Mosca (6ª Ed., Vol. 1A Cap. 1–13) y Solutions Manual oficial ([SSM]): medida, análisis dimensional y vectores en ℝ³; cinemática diferencial/integral, proyectiles, velocidad relativa y triedro intrínseco (a_t, a_n, ρ); dinámica de Newton, fricción, peraltes, arrastre y centro de masas; trabajo, energía y curvas U(x); conservación del momento lineal, colisiones 1D/2D y cohetes; rotación, Steiner, rodadura y momento angular; gravitación de Kepler, estática, elasticidad (Young) e hidrodinámica de Arquímedes y Bernoulli.',
    typicalEvalStructure: '3 Parciales (25% c/u) + Taller / Proyecto Mecánico (15%) + Quices (10%).',
  },
  {
    code: '2104',
    name: 'Laboratorio I de Física (2104)',
    department: 'Laboratorios Docentes de Física · Pabellón 2 UCV',
    credits: 3,
    section: 'Docencia Experimental',
    professor: 'Departamento de Física Aplicada',
    classroom: 'Pabellón 2 · Laboratorios de Física',
    description:
      'Instrumentación metrológica (calibrador vernier, tornillo micrométrico, cronómetros digitales y fotoceldas), teoría de medición y cifras significativas, propagación de incertidumbres sistemáticas y aleatorias por Gauss, ajuste lineal por mínimos cuadrados y redacción formal de informes científicos.',
    typicalEvalStructure: 'Informe #1 Densidades (25%) + Informe #2 Riel de Aire (25%) + Examen Práctico en Estaciones (30%) + Quices de Entrada (20%).',
  },
];

// =====================================================================
// 2. CALENDARIO DE EVALUACIONES ENRIQUECIDO CON GUÍAS, MULTIMEDIA Y PROMPTS
// =====================================================================
export const SANTIAGO_SEMESTER_1_DEFAULT_EVALUATIONS: EvaluationEvent[] = [
  // --- PRINCIPIOS DE QUÍMICA I (CÓDIGO 3401 · SEMESTRE 2-2026) ---
  {
    id: 'santiago-qgi-22026-quiz-1',
    title: 'Quiz 1 de Principios de Química I: Nomenclatura Química Inorgánica',
    subject: 'Química',
    date: '2026-12-02',
    time: '08:00 AM',
    type: 'QUIZ',
    weightPercentage: 10,
    location: 'Facultad de Ciencias UCV · Secciones U1 y U2',
    topics: [
      'Sustancias simples, alótropos y especies diatómicas',
      'Hidruros metálicos/covalentes, óxidos, peróxidos e hidróxidos',
      'Oxoácidos, aniones poliátomicos y oxisales neutras/ácidas/hidratadas',
      'Diagnóstico y corrección de fórmulas (Hojas 1–3 PQ1 EB 2026)',
    ],
    notes: 'Quiz oficial de 2 pts (10%) de 8:00 a 9:00 AM según Programa 2-2026 (Prof. Jennifer Rosales / Mary Araujo).',
    guideId: 'santiago-qgi-nomenclatura-eb2026-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-qgi-propiedades'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-qgi-medidas'],
  },
  {
    id: 'santiago-qgi-22026-parcial-1',
    title: '1er Examen Parcial PQ1 (Temas 1–4): Materia, Conversiones, Leyes Ponderales y Átomo',
    subject: 'Química',
    date: '2026-12-16',
    time: '07:00 AM',
    type: 'PARCIAL',
    weightPercentage: 15,
    location: 'Facultad de Ciencias UCV · Secciones U1 y U2',
    topics: [
      'Clasificación de la materia, propiedades intensivas/extensivas y cifras significativas',
      'Conversiones de unidades S.I. y notación científica (50 ejercicios guía)',
      'Leyes ponderales (Lavoisier, Proust, Dalton), fórmula empírica/molecular y reactivo limitante',
      'Estructura atómica, isótopos y balanceo básico de ecuaciones químicas',
    ],
    notes: '1er Examen (3 pts · 15%) de 7:00 a 9:00 AM. Llevar calculadora científica y tabla periódica limpia.',
    guideId: 'santiago-qgi-conversion-ponderales-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-qgi-propiedades'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-qgi-medidas'],
  },
  {
    id: 'santiago-qgi-22026-parcial-2',
    title: '2do Examen Parcial PQ1 (Temas 5–6): Estructura Cuántica y Tabla Periódica',
    subject: 'Química',
    date: '2027-01-20',
    time: '07:00 AM',
    type: 'PARCIAL',
    weightPercentage: 15,
    location: 'Facultad de Ciencias UCV · Secciones U1 y U2',
    topics: [
      'Cuantización de Planck, efecto fotoeléctrico y modelo de Bohr',
      'Números cuánticos (n, l, ml, ms) y orbitales atómicos',
      'Configuraciones electrónicas (Aufbau, Pauli, Hund) y anomalías de Cr y Cu',
      'Carga nuclear efectiva (Z_ef) y tendencias periódicas (radio, EI, AE)',
    ],
    notes: '2do Examen (3 pts · 15%) de 7:00 a 9:00 AM.',
    guideId: 'santiago-qgi-cuantica-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-qgi-cuantica'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-qgi-medidas'],
  },
  {
    id: 'santiago-qgi-22026-parcial-3',
    title: '3er Examen Parcial PQ1 (Tema 7): Enlace Químico, Lewis y Geometría TRPEV',
    subject: 'Química',
    date: '2027-02-10',
    time: '07:00 AM',
    type: 'PARCIAL',
    weightPercentage: 20,
    location: 'Facultad de Ciencias UCV · Secciones U1 y U2',
    topics: [
      'Enlace iónico, energía reticular y ciclo de Born-Haber',
      'Estructuras de Lewis, carga formal, resonancia y octeto expandido',
      'Geometría molecular TRPEV/VSEPR y polaridad de moléculas',
      'Hibridación (sp, sp2, sp3, sp3d, sp3d2) y enlaces sigma/pi',
    ],
    notes: '3er Examen (4 pts · 20%) de 7:00 a 9:00 AM.',
    guideId: 'santiago-qgi-estequiometria-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-qgi-estequiometria'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-qgi-estequiometria'],
  },
  {
    id: 'santiago-qgi-22026-parcial-4',
    title: '4to Examen Parcial PQ1 (Tema 8): Estequiometría de Reacción y Gases',
    subject: 'Química',
    date: '2027-02-24',
    time: '07:00 AM',
    type: 'PARCIAL',
    weightPercentage: 20,
    location: 'Facultad de Ciencias UCV · Secciones U1 y U2',
    topics: [
      'Estequiometría de reacción, reactivo limitante, pureza y rendimiento',
      'Gases ideales (PV = nRT), mezcla de gases y presiones parciales de Dalton',
      'Estequiometría con gases recogidos sobre agua',
    ],
    notes: '4to Examen (4 pts · 20%) de 7:00 a 9:00 AM.',
    guideId: 'santiago-qgi-estequiometria-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-qgi-estequiometria'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-qgi-estequiometria'],
  },
  {
    id: 'santiago-qgi-22026-parcial-5',
    title: '5to Examen Parcial PQ1 (Temas 9–11): Disoluciones, Coligativas y Equilibrio',
    subject: 'Química',
    date: '2027-03-10',
    time: '07:00 AM',
    type: 'PARCIAL',
    weightPercentage: 20,
    location: 'Facultad de Ciencias UCV · Secciones U1 y U2',
    topics: [
      'Concentraciones físicas y químicas (M, m, N, fracción molar)',
      'Reacciones acuosas, solubilidad y balanceo redox ion-electrón',
      'Propiedades coligativas y factor de van t Hoff',
    ],
    notes: '5to Examen (4 pts · 20%) de 7:00 a 9:00 AM.',
    guideId: 'santiago-qgi-disoluciones-reacciones-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-qgi-disoluciones-reacciones'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-qgi-disoluciones'],
  },

  // --- FÍSICA GENERAL I (CÓDIGO 2106 · PROF. GABRIELE ALFARO MONGER · 2-2026) ---
  {
    id: 'santiago-fis1-22026-parcial-1',
    title: 'Parcial #1 de Física General I: Medidas, Vectores y Movimiento 1D',
    subject: 'Física',
    date: '2026-12-15',
    time: '11:00 AM',
    type: 'PARCIAL',
    weightPercentage: 20,
    location: 'Facultad de Ciencias UCV · Aula 03',
    topics: [
      'Cantidades físicas, análisis dimensional y conversión de unidades',
      'Suma y resta gráfica de vectores (métodos del triángulo y paralelogramo)',
      'Vectores en ejes rotados (32°) e invariancia de norma |A + B|',
      'Cinemática rectilínea 1D (MRU, MRUA y caída libre)',
    ],
    notes: 'Parcial #1 oficial (20%) · Martes 11:00 AM–1:00 PM según Cronograma 02-2026.',
    guideId: 'santiago-fis1-guia1-vectores-rotacion-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-fis1-kinematics'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-lab1-density'],
  },
  {
    id: 'santiago-fis1-22026-parcial-2',
    title: 'Parcial #2 de Física General I: Movimiento 2D, Graficación y Leyes de Newton',
    subject: 'Física',
    date: '2027-02-02',
    time: '11:00 AM',
    type: 'PARCIAL',
    weightPercentage: 30,
    location: 'Facultad de Ciencias UCV · Aula 03',
    topics: [
      'Cinemática en 2D, tiro parabólico y movimiento circular',
      'Graficación cinemática x(t), v(t), a(t) y pendientes/áreas',
      'Diagramas de cuerpo libre (DCL), leyes de Newton, poleas y fricción',
    ],
    notes: 'Parcial #2 oficial (30%) · Martes 11:00 AM–1:00 PM según Cronograma 02-2026.',
    guideId: 'santiago-fis1-dynamics-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-fis1-dynamics'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-fis1-newton'],
  },
  {
    id: 'santiago-fis1-22026-proyecto',
    title: 'Proyecto Experimental de Física General I (Campus Virtual)',
    subject: 'Física',
    date: '2027-02-26',
    time: '11:59 PM',
    type: 'PROYECTO',
    weightPercentage: 5,
    location: 'Campus Virtual UCV',
    topics: [
      'Modelado físico y validación experimental de leyes mecánicas',
      'Procesamiento gráfico de datos y análisis de discrepancia',
    ],
    notes: 'Cierre oficial de entrega en Campus Virtual el viernes 26 de febrero de 2027 (5%).',
    guideId: 'santiago-fis1-kinematics-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-fis1-kinematics'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-lab1-airtrack'],
  },
  {
    id: 'santiago-fis1-22026-talleres',
    title: 'Evaluación Continua Física General I: Talleres, Lecciones y Quices',
    subject: 'Física',
    date: '2027-03-05',
    time: '11:00 AM',
    type: 'TALLER',
    weightPercentage: 15,
    location: 'Facultad de Ciencias UCV · Aula 03 / Aula 02',
    topics: [
      'Resolución de Guías de Problemas y quices semanales en aula',
      'Prácticas dirigidas de vectores, cinemática, dinámica y energía',
    ],
    notes: 'Cierre de calificación continua de talleres, lecciones y quices (15%).',
    guideId: 'santiago-fis1-guia1-vectores-rotacion-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-fis1-kinematics'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-fis1-newton'],
  },
  {
    id: 'santiago-fis1-22026-parcial-3',
    title: 'Parcial #3 de Física General I: Centro de Masa, Trabajo, Energía e Incertidumbres',
    subject: 'Física',
    date: '2027-03-09',
    time: '11:00 AM',
    type: 'PARCIAL',
    weightPercentage: 30,
    location: 'Facultad de Ciencias UCV · Aula 03',
    topics: [
      'Dinámica de sistemas de partículas y centro de masa',
      'Teorema del trabajo y la energía cinética, fuerzas conservativas y fricción',
      'Propagación de incertidumbres y análisis experimental de datos',
    ],
    notes: 'Parcial #3 oficial (30%) · Martes 11:00 AM–1:00 PM según Cronograma 02-2026.',
    guideId: 'santiago-fis1-energy-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-fis1-energy'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-fis1-energia'],
  },

  // --- MATEMÁTICA I (CÓDIGO 8206 · CÁTEDRA PEDRO ALSON · 2-2026) ---
  {
    id: 'santiago-mat1-22026-pp-1',
    title: 'Prueba Práctica 1 Matemática I (Cap. 1–3): Teclas, Curvas y Caminos',
    subject: 'Matemática',
    date: '2026-11-25',
    time: '08:00 AM',
    type: 'TALLER',
    weightPercentage: 5,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Estudio geométrico de curvas, monotonía y cotas',
      'Caminos de ida/vuelta y modelo de teclas y pantallas',
    ],
    notes: 'Prueba Práctica 1 (5%) de Capítulos 1–3.',
    guideId: 'santiago-mat1-curvas-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-curvas'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-mat1-curvas'],
  },
  {
    id: 'santiago-mat1-22026-parcial-1',
    title: 'Examen Parcial 1 Matemática I (Cap. 1–3): Curvas, Inversa y Compuesta',
    subject: 'Matemática',
    date: '2026-11-27',
    time: '08:00 AM',
    type: 'PARCIAL',
    weightPercentage: 15,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Trazado por etapas de curvas (a + b/(x-h), |f(x)|, √(f(x)))',
      'Composición gráfica h(f(g(a))) con bisectriz y = x',
      'Soluciones múltiples y biyectividad de funciones',
    ],
    notes: 'Parcial 1 oficial (15%) según Planificación Mate I.',
    guideId: 'santiago-mat1-juego-parciales-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-curvas'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-mat1-curvas'],
  },
  {
    id: 'santiago-mat1-22026-pp-2',
    title: 'Prueba Práctica 2 Matemática I (Cap. 4–5): Operaciones Gráficas e Inecuaciones',
    subject: 'Matemática',
    date: '2026-12-15',
    time: '08:00 AM',
    type: 'TALLER',
    weightPercentage: 5,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Suma, producto y recíproca gráfica de curvas',
      'Inecuaciones con valor absoluto |ax + b| < r y lectura visual f(x) >= g(x)',
    ],
    notes: 'Prueba Práctica 2 (5%) de Capítulos 4–5.',
    guideId: 'santiago-mat1-operaciones-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-operaciones'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-mat1-operaciones'],
  },
  {
    id: 'santiago-mat1-22026-parcial-2',
    title: 'Examen Parcial 2 Matemática I (Cap. 4–6): Hipérbolas, Curvas Compuestas e Inecuaciones',
    subject: 'Matemática',
    date: '2026-12-16',
    time: '09:30 AM',
    type: 'PARCIAL',
    weightPercentage: 15,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Descomposición de hipérbolas homográficas v + k/(x - h)',
      'Curvas compuestas Ln(|1 + 1/x|), e^(1/(|x|-3)) y sen(x)/(|x|-1)',
      'Inecuaciones racionales y dominio de expresiones compuestas',
    ],
    notes: 'Parcial 2 oficial (15%) de Capítulos 4–6 (Juego de Parciales Alson).',
    guideId: 'santiago-mat1-rectas-hiperbolas-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-rectas-hiperbolas'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-mat1-inecuaciones'],
  },
  {
    id: 'santiago-mat1-22026-pp-3',
    title: 'Prueba Práctica 3 Matemática I (Cap. 7–8): Límites y Continuidad',
    subject: 'Matemática',
    date: '2027-01-29',
    time: '08:00 AM',
    type: 'TALLER',
    weightPercentage: 10,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Límites laterales e indeterminaciones 0/0, ∞/∞ y ∞ - ∞',
      'Continuidad por tramos y clasificación de discontinuidades',
    ],
    notes: 'Prueba Práctica 3 (10%) de Capítulos 7–8.',
    guideId: 'santiago-mat1-juego-parciales-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-limites-derivadas'],
    researchPrompt: SANTIAGO_RESEARCH_PROMPTS['santiago-prompt-mat1-inecuaciones'],
  },
  {
    id: 'santiago-mat1-22026-parcial-3',
    title: 'Examen Parcial 3 Matemática I (Cap. 7–8): Límites, Asíntotas y Continuidad',
    subject: 'Matemática',
    date: '2027-02-12',
    time: '08:00 AM',
    type: 'PARCIAL',
    weightPercentage: 20,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Cálculo analítico y gráfico de límites notables y trigonométricos',
      'Estudio completo de continuidad y derivabilidad en funciones a trozos',
      'Asíntotas verticales, horizontales y oblicuas',
    ],
    notes: 'Parcial 3 oficial (20%) de Capítulos 7–8.',
    guideId: 'santiago-mat1-limites-derivadas-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-limites-derivadas'],
  },
  {
    id: 'santiago-mat1-22026-pp-4',
    title: 'Prueba Práctica 4 Matemática I (Cap. 9–10): Derivadas y Recta Tangente',
    subject: 'Matemática',
    date: '2027-03-03',
    time: '08:00 AM',
    type: 'TALLER',
    weightPercentage: 10,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Regla de la cadena, derivación implícita y orden superior',
      'Recta tangente y normal en un punto de la curva',
    ],
    notes: 'Prueba Práctica 4 (10%) de Capítulos 9–10.',
    guideId: 'santiago-mat1-limites-derivadas-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-limites-derivadas'],
  },
  {
    id: 'santiago-mat1-22026-parcial-4',
    title: 'Examen Parcial 4 Matemática I (Cap. 9–10): Derivación, Trazado de f\'(x) y Optimización',
    subject: 'Matemática',
    date: '2027-03-05',
    time: '08:00 AM',
    type: 'PARCIAL',
    weightPercentage: 20,
    location: 'Facultad de Ciencias UCV · Aula 08',
    topics: [
      'Derivadas de orden superior (f\'\', f^(iv)) y regla de L\'Hôpital',
      'Trazado cualitativo de f\'(x) a partir de la curva f(x)',
      'Extremos locales, concavidad, puntos de inflexión y optimización geométrica',
    ],
    notes: 'Parcial 4 oficial (20%) de Capítulos 9–10.',
    guideId: 'santiago-mat1-juego-parciales-guide',
    multimediaResources: SANTIAGO_MULTIMEDIA_CATALOG['santiago-mat1-limites-derivadas'],
  },
];

// =====================================================================
// 2.1. HORARIO SEMANAL OFICIAL DE CLASES (CIENCIAS UCV - SEMESTRE I)
// =====================================================================
/**
 * Horario semanal oficial digitalizado para Santiago Rivero (Facultad de Ciencias · UCV).
 *
 * Materias inscritas:
 * - (3401) Principios de Química I: Lunes, Miércoles, Viernes (07:00 - 09:00) | Aula 06 | Prof. Mary Araujo (* U1)
 * - (2106) Física General I: Martes, Miércoles, Jueves (11:00 - 13:00, Aula 03) y Viernes (11:00 - 13:00, Aula 02) | Prof. Gabriele Alfaro Monger (* U1)
 * - (8206) Matemática I: Lunes, Martes, Miércoles, Jueves (13:00 - 15:00) | Aula 08 | Prof. Guillermo González (* U8)
 */
export const SANTIAGO_SEMESTER_1_CLASS_SCHEDULE: ClassScheduleBlock[] = [
  // --- (3401) - PRINCIPIOS QUIMICA I ---
  {
    id: 'santiago-cls-3401-lun',
    subject: 'Principios de Química I (3401)',
    dayOfWeek: 'LUNES',
    startTime: '07:00',
    endTime: '09:00',
    classroom: 'Aula 06',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Mary Araujo (* U1)',
    modality: 'PRESENCIAL',
    colorTag: 'blue',
  },
  {
    id: 'santiago-cls-3401-mie',
    subject: 'Principios de Química I (3401)',
    dayOfWeek: 'MIERCOLES',
    startTime: '07:00',
    endTime: '09:00',
    classroom: 'Aula 06',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Mary Araujo (* U1)',
    modality: 'PRESENCIAL',
    colorTag: 'blue',
  },
  {
    id: 'santiago-cls-3401-vie',
    subject: 'Principios de Química I (3401)',
    dayOfWeek: 'VIERNES',
    startTime: '07:00',
    endTime: '09:00',
    classroom: 'Aula 06',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Mary Araujo (* U1)',
    modality: 'PRESENCIAL',
    colorTag: 'blue',
  },

  // --- (2106) - FÍSICA GENERAL I ---
  {
    id: 'santiago-cls-2106-mar',
    subject: 'Física General I (2106)',
    dayOfWeek: 'MARTES',
    startTime: '11:00',
    endTime: '13:00',
    classroom: 'Aula 03',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Gabriele Alfaro Monger (* U1)',
    modality: 'PRESENCIAL',
    colorTag: 'indigo',
  },
  {
    id: 'santiago-cls-2106-mie',
    subject: 'Física General I (2106)',
    dayOfWeek: 'MIERCOLES',
    startTime: '11:00',
    endTime: '13:00',
    classroom: 'Aula 03',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Gabriele Alfaro Monger (* U1)',
    modality: 'PRESENCIAL',
    colorTag: 'indigo',
  },
  {
    id: 'santiago-cls-2106-jue',
    subject: 'Física General I (2106)',
    dayOfWeek: 'JUEVES',
    startTime: '11:00',
    endTime: '13:00',
    classroom: 'Aula 03',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Gabriele Alfaro Monger (* U1)',
    modality: 'PRESENCIAL',
    colorTag: 'indigo',
  },
  {
    id: 'santiago-cls-2106-vie',
    subject: 'Física General I (2106)',
    dayOfWeek: 'VIERNES',
    startTime: '11:00',
    endTime: '13:00',
    classroom: 'Aula 02',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Gabriele Alfaro Monger (* U1)',
    modality: 'PRESENCIAL',
    colorTag: 'indigo',
  },

  // --- (8206) - MATEMATICA I ---
  {
    id: 'santiago-cls-8206-lun',
    subject: 'Matemática I (8206)',
    dayOfWeek: 'LUNES',
    startTime: '13:00',
    endTime: '15:00',
    classroom: 'Aula 08',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Guillermo González (* U8)',
    modality: 'PRESENCIAL',
    colorTag: 'amber',
  },
  {
    id: 'santiago-cls-8206-mar',
    subject: 'Matemática I (8206)',
    dayOfWeek: 'MARTES',
    startTime: '13:00',
    endTime: '15:00',
    classroom: 'Aula 08',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Guillermo González (* U8)',
    modality: 'PRESENCIAL',
    colorTag: 'amber',
  },
  {
    id: 'santiago-cls-8206-mie',
    subject: 'Matemática I (8206)',
    dayOfWeek: 'MIERCOLES',
    startTime: '13:00',
    endTime: '15:00',
    classroom: 'Aula 08',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Guillermo González (* U8)',
    modality: 'PRESENCIAL',
    colorTag: 'amber',
  },
  {
    id: 'santiago-cls-8206-jue',
    subject: 'Matemática I (8206)',
    dayOfWeek: 'JUEVES',
    startTime: '13:00',
    endTime: '15:00',
    classroom: 'Aula 08',
    building: 'Facultad de Ciencias UCV',
    professor: 'Prof. Guillermo González (* U8)',
    modality: 'PRESENCIAL',
    colorTag: 'amber',
  },
];

// =====================================================================
// 3. RECORDATORIOS DE ESTUDIO CON BACKWARD SCHEDULING (10, 7, 3 DÍAS)
// =====================================================================
export const SANTIAGO_SEMESTER_1_DEFAULT_REMINDERS: StudyReminder[] = [
  {
    id: 'rem-santiago-sem1-01',
    title: 'Repaso intensivo de Cinemática ℝ³ (10 días antes del Parcial 1 de Física I)',
    subject: 'Física',
    dueDate: '2026-11-10',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-02',
    title: 'Revisión de cálculos del Informe #1 de Física (Densidad e Incertidumbres de Gauss)',
    subject: 'Física',
    dueDate: '2026-11-14',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-03',
    title: 'Resolver batería de Estudio de Curvas y Caminos de Ida/Vuelta (Matemática I)',
    subject: 'Matemática',
    dueDate: '2026-11-18',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-04',
    title: 'Práctica de números cuánticos y configuraciones de Cr/Cu (Química I)',
    subject: 'Química',
    dueDate: '2026-11-20',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-05',
    title: 'Regresión lineal por mínimos cuadrados para el Informe #2 de Riel de Aire',
    subject: 'Física',
    dueDate: '2026-12-11',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-06',
    title: 'Práctica de DCL con fricción estática máxima para Parcial 2 de Física I',
    subject: 'Física',
    dueDate: '2026-12-15',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-07',
    title: 'Cuadros ICF de Reactivo Limitante y Estructuras de Lewis TRPEV (Química I)',
    subject: 'Química',
    dueDate: '2027-01-04',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-08',
    title: 'División polinómica de Hipérbolas Canónicas e Inecuaciones Gráficas (Matemática I)',
    subject: 'Matemática',
    dueDate: '2027-01-09',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-09',
    title: 'Balanceo Redox por Ion-Electrón en medio ácido y gases sobre agua (Química I)',
    subject: 'Química',
    dueDate: '2027-01-23',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'rem-santiago-sem1-10',
    title: 'Trazado cualitativo de la función derivada f prime a partir de f (Matemática I)',
    subject: 'Matemática',
    dueDate: '2027-01-30',
    priority: 'ALTA',
    completed: false,
    createdAt: '2026-11-01T12:00:00Z',
  },
];

// =====================================================================
// 4. BANCO DE REACTIVOS CALIBRADOS PARA PRIMER SEMESTRE UCV
// =====================================================================
export { SANTIAGO_SEMESTER_1_QUESTIONS } from './santiago_questions';

// =====================================================================
// 5. MODELOS DE EXAMEN PRECONFIGURADOS PARA PRIMER SEMESTRE UCV
// =====================================================================
export const SANTIAGO_SEMESTER_1_TAILORED_EXAMS = [
  {
    id: 'exam-santiago-sem1-mat1-parcial1',
    profileId: SANTIAGO_PROFILE,
    title: 'Matemática I · Parcial 1: Estudio de Curvas & Soluciones Múltiples',
    subtitle: 'Facultad de Ciencias UCV · Cátedra Pedro Alson',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Matemática I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Caminos de ida y vuelta, monotonía estricta, cotas superiores e inferiores, curva recíproca 1/f y conteo visual de soluciones en ecuaciones no lineales.',
    targetSubject: 'Matemática' as const,
    targetTopicKeyword: 'Curvas',
  },
  {
    id: 'exam-santiago-sem1-mat1-parcial2',
    profileId: SANTIAGO_PROFILE,
    title: 'Matemática I · Parcial 2: Hipérbolas Homográficas & Inecuaciones',
    subtitle: 'Facultad de Ciencias UCV · Cátedra Pedro Alson',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Matemática I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Descomposición de hipérbolas canónicas v + k/(x - h), familias de rectas, áreas de triángulos bajo curvas e inecuaciones gráficas con módulo.',
    targetSubject: 'Matemática' as const,
    targetTopicKeyword: 'Hipérbolas',
  },
  {
    id: 'exam-santiago-sem1-qgi-parcial1',
    profileId: SANTIAGO_PROFILE,
    title: 'Principios de Química I · Parcial 1: Cuántica, Configuración & Tabla',
    subtitle: 'Facultad de Ciencias UCV · Escuela de Química (Código 3401)',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Química I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Cifras significativas y densidad, números cuánticos, reglas de Aufbau y Hund con anomalías de Cr/Cu, y carga nuclear efectiva Z_ef en series isoelectrónicas.',
    targetSubject: 'Química' as const,
    targetTopicKeyword: 'Cuántica',
  },
  {
    id: 'exam-santiago-sem1-qgi-parcial2',
    profileId: SANTIAGO_PROFILE,
    title: 'Principios de Química I · Parcial 2: Enlace, TRPEV & Estequiometría',
    subtitle: 'Facultad de Ciencias UCV · Escuela de Química (Código 3401)',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Química I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Estructuras de Lewis con octeto expandido, cargas formales, geometría molecular TRPEV, polaridad y cálculos de reactivo limitante y rendimiento.',
    targetSubject: 'Química' as const,
    targetTopicKeyword: 'Estequiometría',
  },
  {
    id: 'exam-santiago-sem1-qgi-parcial3',
    profileId: SANTIAGO_PROFILE,
    title: 'Principios de Química I · Parcial 3: Redox, Gases & Coligativas',
    subtitle: 'Facultad de Ciencias UCV · Escuela de Química (Código 3401)',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Química I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Balanceo por ion-electrón en medio ácido, gases recolectados sobre agua con ley de Dalton, y cálculo crioscópico con factor de van t Hoff.',
    targetSubject: 'Química' as const,
    targetTopicKeyword: 'Redox',
  },
  {
    id: 'exam-santiago-sem1-fis1-parcial1',
    profileId: SANTIAGO_PROFILE,
    title: 'Física I · Parcial 1: Cinemática Vectorial en ℝ³',
    subtitle: 'Facultad de Ciencias UCV · Escuela de Física',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Física I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Vectores de posición, velocidad y aceleración, triedro intrínseco (a_t y a_n), radio de curvatura y tiro parabólico tridimensional.',
    targetSubject: 'Física' as const,
    targetTopicKeyword: 'Cinemática',
  },
  {
    id: 'exam-santiago-sem1-fis1-parcial2',
    profileId: SANTIAGO_PROFILE,
    title: 'Física I · Parcial 2: Leyes de Newton & Dinámica de Rozamiento',
    subtitle: 'Facultad de Ciencias UCV · Escuela de Física',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Física I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Diagramas de cuerpo libre en planos inclinados, fricción estática y cinética, y sistemas de masas acopladas con poleas ideales.',
    targetSubject: 'Física' as const,
    targetTopicKeyword: 'Dinámica',
  },
  {
    id: 'exam-santiago-sem1-fis1-parcial3',
    profileId: SANTIAGO_PROFILE,
    title: 'Física I · Parcial 3: Trabajo, Energía & Fuerzas Conservativas',
    subtitle: 'Facultad de Ciencias UCV · Escuela de Física',
    durationMinutes: 60,
    questionCount: 6,
    badge: 'Física I UCV',
    colorScheme: 'indigo' as const,
    description:
      'Integral de línea del trabajo, teorema de fuerzas vivas, energía potencial gravitatoria y elástica, y balance con trabajo no conservativo.',
    targetSubject: 'Física' as const,
    targetTopicKeyword: 'Energía',
  },
  {
    id: 'exam-santiago-sem1-simulacro-integral',
    profileId: SANTIAGO_PROFILE,
    title: 'Simulacro Integral Semestre I (Matemática I + Química I + Física I)',
    subtitle: 'Batería Multidisciplinaria Completa · Facultad de Ciencias UCV',
    durationMinutes: 90,
    questionCount: 15,
    badge: 'Simulacro Semestre I',
    colorScheme: 'indigo' as const,
    description:
      'Evaluación universitaria de máxima exigencia que integra los conceptos analíticos fundamentales de las tres materias del primer semestre.',
    targetSubject: 'Física' as const,
  },
];

// =====================================================================
// 6. MOTOR DE INGESTA DINÁMICA DE SÍLABOS Y EVALUACIONES (BULK INGESTOR)
// =====================================================================
export interface SantiagoCurriculumInputPayload {
  subjects?: Array<{
    name: string;
    code?: string;
    professor?: string;
    topics?: string[];
  }>;
  evaluations?: Array<{
    subject: string;
    title: string;
    date: string;
    time?: string;
    type?: 'PARCIAL' | 'QUIZ' | 'TALLER' | 'ENTREGA' | 'PROYECTO' | 'RECUPERACION';
    weightPercentage: number;
    location?: string;
    topics?: string[];
    notes?: string;
  }>;
  guides?: DeconstructedAcademicGuide[];
  questions?: Question[];
}

export function ingestSantiagoSemester1Data(
  payload: SantiagoCurriculumInputPayload,
  userId: string = 'santiago_fisica_ucv'
): { evaluationsImported: number; remindersGenerated: number; guidesRegistered: number } {
  const eventsKey = `cpe_${userId}_events_clean_v1`;
  const remindersKey = `cpe_${userId}_reminders_clean_v1`;

  let currentEvents: EvaluationEvent[] = [];
  try {
    const raw = localStorage.getItem(eventsKey);
    if (raw) currentEvents = JSON.parse(raw);
  } catch {
    currentEvents = [];
  }

  let currentReminders: StudyReminder[] = [];
  try {
    const raw = localStorage.getItem(remindersKey);
    if (raw) currentReminders = JSON.parse(raw);
  } catch {
    currentReminders = [];
  }

  let evaluationsImported = 0;
  let remindersGenerated = 0;

  if (payload.evaluations && Array.isArray(payload.evaluations)) {
    payload.evaluations.forEach((item, idx) => {
      const isDuplicate = currentEvents.some(
        (e) =>
          e.subject.toLowerCase() === item.subject.toLowerCase() &&
          e.title.toLowerCase() === item.title.toLowerCase()
      );

      if (!isDuplicate) {
        const newEvent: EvaluationEvent = {
          id: `santiago-eval-dyn-${Date.now()}-${idx}`,
          title: item.title,
          subject: item.subject,
          date: item.date,
          time: item.time || '08:00 AM',
          type: item.type || 'PARCIAL',
          weightPercentage: Number(item.weightPercentage) || 0,
          location: item.location || 'Facultad de Ciencias UCV',
          topics: item.topics || [],
          notes: item.notes || 'Primer Semestre UCV · Escuela de Física',
        };
        currentEvents.push(newEvent);
        evaluationsImported++;

        const remTitle = `Alerta de Estudio: Repaso para ${item.title} (${item.subject})`;
        currentReminders.push({
          id: `santiago-rem-dyn-${Date.now()}-${idx}`,
          title: remTitle,
          subject: item.subject,
          dueDate: item.date,
          priority: 'ALTA',
          completed: false,
          createdAt: new Date().toISOString(),
        });
        remindersGenerated++;
      }
    });

    localStorage.setItem(eventsKey, JSON.stringify(currentEvents));
    localStorage.setItem(remindersKey, JSON.stringify(currentReminders));
  }

  return {
    evaluationsImported,
    remindersGenerated,
    guidesRegistered: payload.guides?.length || 0,
  };
}
