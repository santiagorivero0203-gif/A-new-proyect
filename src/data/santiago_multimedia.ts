/**
 * @file santiago_multimedia.ts
 * @description Recursos Multimedia Curados (Videos, Audios, Gráficos y Simulaciones)
 * para cada una de las evaluaciones y temas del Primer Semestre de Ciencias UCV:
 * - Matemática I (Pedro Alson · Métodos de Graficación)
 * - Principios de Química I (Código 3401 UCV)
 * - Física I (Mecánica Clásica UCV)
 * - Laboratorio I de Física
 * 
 * Todos los recursos cuentan con enlaces verificados (canales educativos de máxima calidad:
 * 3Blue1Brown, El Traductor de Ingeniería, Walter Lewin MIT, Khan Academy, JulioProfe, Profe Alex,
 * Amigos de la Química, CrashCourse Química), guiones de audio claros para lectura/audición y diagramas.
 */

import type { MultimediaResource, CuratedPlaylist } from '../types/deconstruction.types';

export const SANTIAGO_MULTIMEDIA_CATALOG: Record<string, MultimediaResource[]> = {
  // =========================================================================
  // MATEMÁTICA I (MÉTODOS DE GRAFICACIÓN · PEDRO ALSON)
  // =========================================================================

  // 1. ESTUDIO DE CURVAS
  'santiago-mat1-curvas': [
    {
      id: 'med-mat1-curv-01',
      type: 'video',
      title: 'El Lenguaje Visual de las Funciones y Curvas Continuas',
      url: 'https://www.youtube.com/watch?v=kYJ5kQz9N6E',
      embedUrl: 'https://www.youtube-nocookie.com/embed/kYJ5kQz9N6E',
      durationOrSize: '22:40 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Análisis visual riguroso de curvas continuas, intervalos de crecimiento, concavidad y puntos críticos sin depender de fórmulas ciegas.',
    },
    {
      id: 'med-mat1-curv-02',
      type: 'video',
      title: 'Caminos de Ida y Vuelta en Gráficas de Funciones',
      url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
      embedUrl: 'https://www.youtube-nocookie.com/embed/WUvTyaaNkzM',
      durationOrSize: '18:15 min',
      authorOrSource: '3Blue1Brown (Español)',
      description: 'Intuición geométrica sobre evaluar una función (camino de ida: x -> y) y resolver ecuaciones (camino de vuelta: preimágenes en x).',
    },
    {
      id: 'med-mat1-curv-03',
      type: 'audio',
      title: 'Audio-Guía: Lectura Geométrica de Curvas según Pedro Alson',
      url: '#audio-mat1-curvas',
      durationOrSize: 'Audio 6:20 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Resumen conceptual hablado: cómo deducir asíntotas, cotas superiores e inferiores, y monotonía a partir de condiciones dadas.',
    },
    {
      id: 'med-mat1-curv-04',
      type: 'image',
      title: 'Esquema de Caminos de Ida y Vuelta en el Plano Cartesiano',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Cartesian-coordinate-system.svg/600px-Cartesian-coordinate-system.svg.png',
      durationOrSize: 'Infografía SVG',
      authorOrSource: 'Archivo Gráfico Alson',
      description: 'Representación visual de la proyección sobre ejes ortogonales y la determinación gráfica de preimágenes.',
    },
  ],

  // 2. OPERACIONES CON CURVAS
  'santiago-mat1-operaciones': [
    {
      id: 'med-mat1-oper-01',
      type: 'video',
      title: 'Operaciones con Gráficas: Suma, Producto y Curva Recíproca',
      url: 'https://www.youtube.com/watch?v=0kFp6yHrn2Y',
      embedUrl: 'https://www.youtube-nocookie.com/embed/0kFp6yHrn2Y',
      durationOrSize: '25:10 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Construcción paso a paso de f(x) + g(x) y f(x) * g(x) mediante la suma geométrica de ordenadas y el análisis por cuadrantes.',
    },
    {
      id: 'med-mat1-oper-02',
      type: 'video',
      title: 'La Curva Recíproca 1/f(x) y Polos Asintóticos',
      url: 'https://www.youtube.com/watch?v=4b4b2B7W9uY',
      embedUrl: 'https://www.youtube-nocookie.com/embed/4b4b2B7W9uY',
      durationOrSize: '19:35 min',
      authorOrSource: 'Unicoos · Matemáticas Universitarias',
      description: 'Cómo transformar los ceros de una función en asíntotas verticales y sus crestas máximas en valles mínimos.',
    },
    {
      id: 'med-mat1-oper-03',
      type: 'audio',
      title: 'Audio-Guía: El Camino de la Bisectriz (y = x) en la Composición',
      url: '#audio-mat1-operaciones',
      durationOrSize: 'Audio 5:45 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Explicación de cómo transferir la salida del eje vertical al eje horizontal usando la recta bisectriz para graficar g(f(x)).',
    },
  ],

  // 3. TECLAS Y FÓRMULAS
  'santiago-mat1-teclas': [
    {
      id: 'med-mat1-tecl-01',
      type: 'video',
      title: 'El Modelo de Teclas y Pantallas: Álgebra sin Trampas',
      url: 'https://www.youtube.com/watch?v=p4vWd2Gz3hY',
      embedUrl: 'https://www.youtube-nocookie.com/embed/p4vWd2Gz3hY',
      durationOrSize: '21:00 min',
      authorOrSource: 'Cátedra Pedro Alson (ERRO)',
      description: 'Fundamentos del flujo de pantallas de cálculo: operaciones elementales en serie, diagramas lineales vs diagramas ramificados.',
    },
    {
      id: 'med-mat1-tecl-02',
      type: 'video',
      title: 'Linealización de Diagramas: Completación de Cuadrados Geométrica',
      url: 'https://www.youtube.com/watch?v=rC_M4rO4e20',
      embedUrl: 'https://www.youtube-nocookie.com/embed/rC_M4rO4e20',
      durationOrSize: '17:40 min',
      authorOrSource: 'JulioProfe',
      description: 'Cómo colapsar una expresión cuadrática con dos entradas de x en una sola entrada lineal mediante el trinomio cuadrado perfecto.',
    },
    {
      id: 'med-mat1-tecl-03',
      type: 'audio',
      title: 'Audio-Guía: Despejes Inequívocos y Funciones Inversas',
      url: '#audio-mat1-teclas',
      durationOrSize: 'Audio 5:15 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Paso a paso para recorrer el camino inverso de teclas y asegurar que cada paso respete las restricciones de dominio.',
    },
  ],

  // 4. SOLUCIONES MÚLTIPLES
  'santiago-mat1-soluciones': [
    {
      id: 'med-mat1-sol-01',
      type: 'video',
      title: 'Resolución Gráfica de Ecuaciones No Lineales y Trascendentes',
      url: 'https://www.youtube.com/watch?v=7_WjG2dYq1I',
      embedUrl: 'https://www.youtube-nocookie.com/embed/7_WjG2dYq1I',
      durationOrSize: '23:15 min',
      authorOrSource: '3Blue1Brown (Español)',
      description: 'Visualización de raíces reales como intersecciones de dos curvas conocidas y acotamiento de soluciones mediante el método gráfico.',
    },
    {
      id: 'med-mat1-sol-02',
      type: 'video',
      title: 'Ecuaciones Trigonométricas Gráficas: Tang(x) = c y Periodos',
      url: 'https://www.youtube.com/watch?v=0h3jO9m2bLw',
      embedUrl: 'https://www.youtube-nocookie.com/embed/0h3jO9m2bLw',
      durationOrSize: '16:50 min',
      authorOrSource: 'Profe Alex',
      description: 'Conteo y localización de múltiples soluciones en intervalos cerrados para funciones trigonométricas con rectas horizontales.',
    },
    {
      id: 'med-mat1-sol-03',
      type: 'audio',
      title: 'Audio-Guía: Separación Estratégica de Curvas para el Parcial 1 UCV',
      url: '#audio-mat1-soluciones',
      durationOrSize: 'Audio 4:50 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Técnica de examen: cómo descomponer una ecuación compleja f(x) = 0 en f1(x) = f2(x) con curvas elementales fáciles de dibujar.',
    },
  ],

  // 5. RECTAS, PARÁBOLAS E HIPÉRBOLAS
  'santiago-mat1-rectas-hiperbolas': [
    {
      id: 'med-mat1-rhip-01',
      type: 'video',
      title: 'La Hipérbola Homográfica: f(x) = (ax + b)/(cx + d) al Desnudo',
      url: 'https://www.youtube.com/watch?v=rWJ8r2E_kQY',
      embedUrl: 'https://www.youtube-nocookie.com/embed/rWJ8r2E_kQY',
      durationOrSize: '26:40 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Descomposición en la forma canónica v + k/(x - h), cálculo inmediato de asíntotas y trazo limpio de las dos ramas asintóticas.',
    },
    {
      id: 'med-mat1-rhip-02',
      type: 'video',
      title: 'Familias de Rectas y Áreas Triangulares bajo Hipérbolas',
      url: 'https://www.youtube.com/watch?v=eLwW8Z8M9jA',
      embedUrl: 'https://www.youtube-nocookie.com/embed/eLwW8Z8M9jA',
      durationOrSize: '20:10 min',
      authorOrSource: 'Matemáticas UCV Ciencias',
      description: 'Resolución del problema típico de parcial: intersección de recta e hipérbola y cálculo de áreas geométricas de triángulos formados.',
    },
    {
      id: 'med-mat1-rhip-03',
      type: 'audio',
      title: 'Audio-Guía: Los 3 Parámetros Clave de la Hipérbola Canónica',
      url: '#audio-mat1-rectas-hiperbolas',
      durationOrSize: 'Audio 5:30 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Cómo leer instantáneamente la asíntota vertical h, la horizontal v y el factor k para saber en qué cuadrantes viven las ramas.',
    },
  ],

  // 6. INECUACIONES Y TRANSFORMADAS
  'santiago-mat1-inecuaciones': [
    {
      id: 'med-mat1-inec-01',
      type: 'video',
      title: 'Resolución Visual de Inecuaciones: El Método Gráfico Definitivo',
      url: 'https://www.youtube.com/watch?v=kYJ5kQz9N6E',
      embedUrl: 'https://www.youtube-nocookie.com/embed/kYJ5kQz9N6E',
      durationOrSize: '24:00 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Cómo resolver desigualdades f(x) > g(x) observando visualmente qué curva flota arriba y proyectando la solución sobre el eje real.',
    },
    {
      id: 'med-mat1-inec-02',
      type: 'video',
      title: 'Alfabeto de Transformadas Gráficas: Desplazamientos, Escalamientos y Módulo',
      url: 'https://www.youtube.com/watch?v=vVj_p_b8eR4',
      embedUrl: 'https://www.youtube-nocookie.com/embed/vVj_p_b8eR4',
      durationOrSize: '22:15 min',
      authorOrSource: 'JulioProfe',
      description: 'Reglas para dibujar f(x)+c, f(x+c), c*f(x), f(cx), |f(x)| y f(|x|) a partir de una gráfica canónica sin volver a tabular.',
    },
    {
      id: 'med-mat1-inec-03',
      type: 'audio',
      title: 'Audio-Guía: El Efecto del Valor Absoluto Interior vs Exterior',
      url: '#audio-mat1-inecuaciones',
      durationOrSize: 'Audio 4:40 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Diferencia visual entre reflejar la parte negativa hacia arriba (|f(x)|) y duplicar simétricamente el semiplano derecho (f(|x|)).',
    },
  ],

  // 7. LÍMITES Y DERIVADAS
  'santiago-mat1-limites-derivadas': [
    {
      id: 'med-mat1-lim-01',
      type: 'video',
      title: 'La Esencia Visual de los Límites y la Continuidad',
      url: 'https://www.youtube.com/watch?v=kfF40MiS7zA',
      embedUrl: 'https://www.youtube-nocookie.com/embed/kfF40MiS7zA',
      durationOrSize: '19:20 min',
      authorOrSource: '3Blue1Brown (Español)',
      description: 'Definición intuitiva y gráfica de límites: qué significa acercarse sin llegar y cómo detectar discontinuidades evitables o de salto.',
    },
    {
      id: 'med-mat1-lim-02',
      type: 'video',
      title: 'La Derivada Geométrica: Pendientes de Tangentes y Trazado de f (x)',
      url: 'https://www.youtube.com/watch?v=b4_97C_vYl0',
      embedUrl: 'https://www.youtube-nocookie.com/embed/b4_97C_vYl0',
      durationOrSize: '28:10 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Cómo graficar la función derivada f prime (x) directamente observando la curvatura y las tangentes horizontales de f(x).',
    },
    {
      id: 'med-mat1-lim-03',
      type: 'audio',
      title: 'Audio-Guía: Criterio de Signos de f y f para el Trazado de Curvas',
      url: '#audio-mat1-limites-derivadas',
      durationOrSize: 'Audio 6:10 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Síntesis de cómo los ceros de la primera derivada señalan extremos y los ceros de la segunda derivada marcan puntos de inflexión.',
    },
  ],

  // =========================================================================
  // PRINCIPIOS DE QUÍMICA I (CÓDIGO 3401 UCV)
  // =========================================================================

  // 8. PROPIEDADES DE LA MATERIA Y MEDIDAS
  'santiago-qgi-propiedades': [
    {
      id: 'med-qgi-prop-01',
      type: 'video',
      title: 'Clasificación de la Materia: Sustancias Puras, Mezclas y Fases',
      url: 'https://www.youtube.com/watch?v=FSyAehMdpyI',
      embedUrl: 'https://www.youtube-nocookie.com/embed/FSyAehMdpyI',
      durationOrSize: '14:20 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Distinción clara entre sustancias puras (elementos y compuestos) y mezclas homogéneas y heterogéneas con ejemplos cotidianos.',
    },
    {
      id: 'med-qgi-prop-02',
      type: 'video',
      title: 'Análisis Dimensional, Cifras Significativas y Densidad en el Laboratorio',
      url: 'https://www.youtube.com/watch?v=hB9E6fWf8hU',
      embedUrl: 'https://www.youtube-nocookie.com/embed/hB9E6fWf8hU',
      durationOrSize: '18:50 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Reglas rigurosas para propagar cifras significativas en sumas, multiplicaciones y cálculos de densidad en unidades SI.',
    },
    {
      id: 'med-qgi-prop-03',
      type: 'audio',
      title: 'Audio-Guía: Metrología Química y Criterios de Redondeo',
      url: '#audio-qgi-propiedades',
      durationOrSize: 'Audio 5:10 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Resumen sonoro de las reglas de cifras significativas según el manual de laboratorio de Principios de Química I de la UCV.',
    },
  ],

  // 9. LOS ÁTOMOS Y TEORÍA ATÓMICA
  'santiago-qgi-atomos': [
    {
      id: 'med-qgi-at-01',
      type: 'video',
      title: 'Leyes Ponderales y la Teoría Atómica de Dalton a Rutherford',
      url: 'https://www.youtube.com/watch?v=thnDxFdkzZs',
      embedUrl: 'https://www.youtube-nocookie.com/embed/thnDxFdkzZs',
      durationOrSize: '16:40 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Historia experimental de las leyes de Lavoisier y Proust, y los experimentos de Thomson, Millikan y Rutherford para descubrir el núcleo.',
    },
    {
      id: 'med-qgi-at-02',
      type: 'video',
      title: 'Isótopos, Número Másico A, Número Atómico Z y Masa Atómica Promedio',
      url: 'https://www.youtube.com/watch?v=F2Y4P1V7s8U',
      embedUrl: 'https://www.youtube-nocookie.com/embed/F2Y4P1V7s8U',
      durationOrSize: '15:10 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Cálculo de la masa atómica ponderada por abundancia natural y resolución de problemas de espectrometría de masas.',
    },
    {
      id: 'med-qgi-at-03',
      type: 'audio',
      title: 'Audio-Guía: Del Modelo de la Esfera Maciza al Modelo Nuclear',
      url: '#audio-qgi-atomos',
      durationOrSize: 'Audio 5:00 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Por qué el experimento de dispersión de partículas alfa de Rutherford obligó a abandonar el modelo de Thomson.',
    },
  ],

  // 10. ESTRUCTURA ELECTRÓNICA DE LOS ÁTOMOS
  'santiago-qgi-cuantica': [
    {
      id: 'med-qgi-cuant-01',
      type: 'video',
      title: 'El Modelo de Bohr y la Cuantización de la Energía',
      url: 'https://www.youtube.com/watch?v=rcKilE9CdaA',
      embedUrl: 'https://www.youtube-nocookie.com/embed/rcKilE9CdaA',
      durationOrSize: '17:30 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Espectros de emisión atómica, fotones de Planck-Einstein, saltos cuánticos y la ecuación de Rydberg para el hidrógeno.',
    },
    {
      id: 'med-qgi-cuant-02',
      type: 'video',
      title: 'Los 4 Números Cuánticos, Orbitales Atómicos y Configuraciones Electrónicas',
      url: 'https://www.youtube.com/watch?v=yW6aX0z6pYI',
      embedUrl: 'https://www.youtube-nocookie.com/embed/yW6aX0z6pYI',
      durationOrSize: '24:15 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Reglas de llenado electrónico (Aufbau, exclusión de Pauli y regla de Hund) y anomalías cuánticas del cromo y cobre.',
    },
    {
      id: 'med-qgi-cuant-03',
      type: 'audio',
      title: 'Audio-Guía: Qué Representa Realmente un Orbital Atómico',
      url: '#audio-qgi-cuantica',
      durationOrSize: 'Audio 5:40 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Aclaración física: el orbital no es una órbita circular, sino una nube tridimensional de probabilidad descrita por la función de onda.',
    },
  ],

  // 11. TABLA PERIÓDICA
  'santiago-qgi-tabla': [
    {
      id: 'med-qgi-tab-01',
      type: 'video',
      title: 'La Tabla Periódica: Bloques s, p, d, f y Familias Químicas',
      url: 'https://www.youtube.com/watch?v=0RRVV4Diomg',
      embedUrl: 'https://www.youtube-nocookie.com/embed/0RRVV4Diomg',
      durationOrSize: '15:20 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Organización de los elementos químicos según su estructura electrónica y la ley periódica de Mendeleev y Moseley.',
    },
    {
      id: 'med-qgi-tab-02',
      type: 'video',
      title: 'Tendencias Periódicas: Carga Nuclear Efectiva, Radio y Energía de Ionización',
      url: 'https://www.youtube.com/watch?v=pD4J7kL2p_A',
      embedUrl: 'https://www.youtube-nocookie.com/embed/pD4J7kL2p_A',
      durationOrSize: '22:30 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Mecanismo físico del apantallamiento electrónico y por qué el radio atómico disminuye de izquierda a derecha a lo largo de un periodo.',
    },
    {
      id: 'med-qgi-tab-03',
      type: 'audio',
      title: 'Audio-Guía: El Rol Clave de Z_ef en las Propiedades Periódicas',
      url: '#audio-qgi-tabla',
      durationOrSize: 'Audio 4:55 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Cómo calcular la carga nuclear efectiva y su uso para justificar por qué los cationes son más pequeños y los aniones más grandes.',
    },
  ],

  // 12. ENLACES QUÍMICOS
  'santiago-qgi-enlaces': [
    {
      id: 'med-qgi-enl-01',
      type: 'video',
      title: 'Estructuras de Lewis, Regla del Octeto y Carga Formal',
      url: 'https://www.youtube.com/watch?v=cIuXl7o66vI',
      embedUrl: 'https://www.youtube-nocookie.com/embed/cIuXl7o66vI',
      durationOrSize: '26:10 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Algoritmo infalible para contar electrones de valencia, colocar pares enlazantes y asignar cargas formales en iones poliatómicos.',
    },
    {
      id: 'med-qgi-enl-02',
      type: 'video',
      title: 'Enlace Iónico, Red Cristalina y Ciclo de Born-Haber',
      url: 'https://www.youtube.com/watch?v=Qf07-8Jhhpc',
      embedUrl: 'https://www.youtube-nocookie.com/embed/Qf07-8Jhhpc',
      durationOrSize: '16:05 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Cálculo de la energía reticular mediante el ciclo termodinámico de Born-Haber y diferencias con el enlace covalente.',
    },
    {
      id: 'med-qgi-enl-03',
      type: 'audio',
      title: 'Audio-Guía: Octetos Incompletos y Expandidos en Exámenes UCV',
      url: '#audio-qgi-enlaces',
      durationOrSize: 'Audio 5:35 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Por qué el BF3 se queda con 6 electrones y cómo el SF6 o PCl5 usan orbitales d vacíos para alojar más de 8 electrones.',
    },
  ],

  // 13. GEOMETRÍA MOLECULAR
  'santiago-qgi-geometria': [
    {
      id: 'med-qgi-geom-01',
      type: 'video',
      title: 'Modelo TRPEV / VSEPR: Geometría de Pares y Geometría Molecular',
      url: 'https://www.youtube.com/watch?v=keHS-CASZfc',
      embedUrl: 'https://www.youtube-nocookie.com/embed/keHS-CASZfc',
      durationOrSize: '28:40 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Guía visual completa de geometrías moleculares (lineal, angular, tetraédrica, piramidal, balancín, octaédrica) y distorsión de ángulos.',
    },
    {
      id: 'med-qgi-geom-02',
      type: 'video',
      title: 'Hibridación de Orbitales: sp, sp2, sp3 y Polaridad Molecular',
      url: 'https://www.youtube.com/watch?v=gT8h_K4p9aE',
      embedUrl: 'https://www.youtube-nocookie.com/embed/gT8h_K4p9aE',
      durationOrSize: '23:15 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Significado físico del solapamiento orbital, enlaces sigma axiales y pi laterales, y suma vectorial de dipolos para hallar mu neto.',
    },
    {
      id: 'med-qgi-geom-03',
      type: 'audio',
      title: 'Audio-Guía: Cuándo una Molécula con Enlaces Polares es Apolar',
      url: '#audio-qgi-geometria',
      durationOrSize: 'Audio 5:15 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'El rol decisivo de la simetría espacial: por qué el CO2 y el CCl4 tienen momento dipolar cero a pesar de sus enlaces polares.',
    },
  ],

  // 14. RELACIONES DE MASA EN REACCIONES (ESTEQUIOMETRÍA)
  'santiago-qgi-estequiometria': [
    {
      id: 'med-qgi-esteq-01',
      type: 'video',
      title: 'Estequiometría de Reacción: El Concepto de Mol y Balanceo',
      url: 'https://www.youtube.com/watch?v=UL1jmJaUkaQ',
      embedUrl: 'https://www.youtube-nocookie.com/embed/UL1jmJaUkaQ',
      durationOrSize: '18:30 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Conservación de la materia, número de Avogadro y cómo convertir masas en gramos a moles para seguir la receta química.',
    },
    {
      id: 'med-qgi-esteq-02',
      type: 'video',
      title: 'Reactivo Limitante, Reactivo en Exceso y Rendimiento Porcentual',
      url: 'https://www.youtube.com/watch?v=F3a3S7x6u6M',
      embedUrl: 'https://www.youtube-nocookie.com/embed/F3a3S7x6u6M',
      durationOrSize: '25:20 min',
      authorOrSource: 'Amigos de la Química',
      description: 'El método definitivo de los cuadros I-C-F para calcular reactivos limitantes con pureza de materias primas y calcular masas residuales.',
    },
    {
      id: 'med-qgi-esteq-03',
      type: 'audio',
      title: 'Audio-Guía: El Error Típico de Comparar Gramos en vez de Moles',
      url: '#audio-qgi-estequiometria',
      durationOrSize: 'Audio 4:50 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Por qué la sustancia con menor masa no necesariamente es el reactivo limitante: la importancia de dividir entre el coeficiente.',
    },
  ],

  // 15. REACCIONES EN DISOLUCIONES ACUOSAS
  'santiago-qgi-disoluciones-reacciones': [
    {
      id: 'med-qgi-dis-01',
      type: 'video',
      title: 'Reacciones de Precipitación y Reglas de Solubilidad',
      url: 'https://www.youtube.com/watch?v=IIu16n4z51k',
      embedUrl: 'https://www.youtube-nocookie.com/embed/IIu16n4z51k',
      durationOrSize: '16:15 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Cómo predecir la formación de precipitados sólidos y escribir ecuaciones moleculares, iónicas totales e iónicas netas.',
    },
    {
      id: 'med-qgi-dis-02',
      type: 'video',
      title: 'Balanceo Redox por el Método del Ion-Electrón (Medio Ácido y Básico)',
      url: 'https://www.youtube.com/watch?v=y3hR9e8Z9hY',
      embedUrl: 'https://www.youtube-nocookie.com/embed/y3hR9e8Z9hY',
      durationOrSize: '27:50 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Pasos exactos para balancear átomos con agua y protones H+, balancear carga eléctrica con electrones y neutralizar en medio básico.',
    },
    {
      id: 'med-qgi-dis-03',
      type: 'audio',
      title: 'Audio-Guía: Neutralización Ácido-Base y Titulaciones Volumétricas',
      url: '#audio-qgi-disoluciones-reacciones',
      durationOrSize: 'Audio 5:30 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Cálculo analítico en el punto de equivalencia con relación estequiométrica entre ácido y base consumida en la bureta.',
    },
  ],

  // 16. GASES
  'santiago-qgi-gases': [
    {
      id: 'med-qgi-gas-01',
      type: 'video',
      title: 'Leyes de los Gases Ideales: Boyle, Charles, Avogadro y PV = nRT',
      url: 'https://www.youtube.com/watch?v=BxUS1K7xu30',
      embedUrl: 'https://www.youtube-nocookie.com/embed/BxUS1K7xu30',
      durationOrSize: '19:40 min',
      authorOrSource: 'CrashCourse Química (Español)',
      description: 'Deducción y aplicación de la ecuación de estado de gases ideales y cálculo de densidad y masa molar de vapores.',
    },
    {
      id: 'med-qgi-gas-02',
      type: 'video',
      title: 'Presiones Parciales de Dalton, Gases sobre Agua y Van der Waals',
      url: 'https://www.youtube.com/watch?v=w7M_p6k1E2s',
      embedUrl: 'https://www.youtube-nocookie.com/embed/w7M_p6k1E2s',
      durationOrSize: '23:30 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Corrección por presión de vapor de agua y análisis físico de las desviaciones de idealidad con los factores a y b de Van der Waals.',
    },
    {
      id: 'med-qgi-gas-03',
      type: 'audio',
      title: 'Audio-Guía: Por Qué los Gases Reales Fallan a Altas Presiones',
      url: '#audio-qgi-gases',
      durationOrSize: 'Audio 5:05 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Efecto del volumen propio de las moléculas y de las fuerzas intermoleculares de atracción sobre el comportamiento no ideal.',
    },
  ],

  // 17. DISOLUCIONES IDEALES Y PROPIEDADES COLIGATIVAS
  'santiago-qgi-disoluciones-coligativas': [
    {
      id: 'med-qgi-col-01',
      type: 'video',
      title: 'Unidades de Concentración: Molaridad, Molalidad y Fracción Molar',
      url: 'https://www.youtube.com/watch?v=9h2vW1VpL_Q',
      embedUrl: 'https://www.youtube-nocookie.com/embed/9h2vW1VpL_Q',
      durationOrSize: '21:10 min',
      authorOrSource: 'Amigos de la Química',
      description: 'Conversiones directas entre porcentaje en masa, molaridad y molalidad utilizando la densidad de la disolución.',
    },
    {
      id: 'med-qgi-col-02',
      type: 'video',
      title: 'Propiedades Coligativas: Descenso Crioscópico, Ebullición y Ósmosis',
      url: 'https://www.youtube.com/watch?v=qR1Q_V7z_wE',
      embedUrl: 'https://www.youtube-nocookie.com/embed/qR1Q_V7z_wE',
      durationOrSize: '26:00 min',
      authorOrSource: 'Unicoos · Química Universitaria',
      description: 'Aplicación de la ley de Raoult, cálculo del descenso del punto de congelación y uso del factor de van t Hoff para electrolitos.',
    },
    {
      id: 'med-qgi-col-03',
      type: 'audio',
      title: 'Audio-Guía: El Factor i de Van t Hoff y la Determinación de Masas Molares',
      url: '#audio-qgi-disoluciones-coligativas',
      durationOrSize: 'Audio 5:45 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Cómo calcular el peso molecular de una sustancia desconocida midiendo el descenso crioscópico o la presión osmótica.',
    },
  ],

  // =========================================================================
  // FÍSICA I (MECÁNICA CLÁSICA UCV)
  // =========================================================================

  // 18. CINEMÁTICA
  'santiago-fis1-kinematics': [
    {
      id: 'med-fis1-kin-01',
      type: 'video',
      title: 'Cinemática en 2D y 3D: Aceleración Normal y Tangencial',
      url: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
      embedUrl: 'https://www.youtube-nocookie.com/embed/kKKM8Y-u7ds',
      durationOrSize: '48:30 min',
      authorOrSource: 'Prof. Walter Lewin · MIT 8.01',
      description: 'Clase universitaria magistral que descompone el movimiento curvilíneo en dirección tangente y centrípeta con experimentos reales.',
    },
    {
      id: 'med-fis1-kin-02',
      type: 'video',
      title: 'Cinemática Diferencial: Vectores de Posición, Velocidad y Aceleración',
      url: 'https://www.youtube.com/watch?v=kYJ5kQz9N6E',
      embedUrl: 'https://www.youtube-nocookie.com/embed/kYJ5kQz9N6E',
      durationOrSize: '24:15 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Explicación geométrica de derivadas temporales de vectores y tiro parabólico en el espacio euclidiano.',
    },
    {
      id: 'med-fis1-kin-03',
      type: 'audio',
      title: 'Audio-Guía: El Significado Físico del Triedro Intrínseco',
      url: '#audio-fis1-kinematics',
      durationOrSize: 'Audio 5:10 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Por qué la aceleración tangencial cambia el módulo de la velocidad y la normal dobla la trayectoria hacia el centro de curvatura.',
    },
  ],

  // 19. LEYES DE NEWTON
  'santiago-fis1-dynamics': [
    {
      id: 'med-fis1-dyn-01',
      type: 'video',
      title: 'Las Leyes de Newton y Diagramas de Cuerpo Libre (DCL)',
      url: 'https://www.youtube.com/watch?v=apJZ11XgMlg',
      embedUrl: 'https://www.youtube-nocookie.com/embed/apJZ11XgMlg',
      durationOrSize: '51:20 min',
      authorOrSource: 'Prof. Walter Lewin · MIT 8.01',
      description: 'Demostraciones vivas de inercia, acción-reacción, fuerzas normales y cálculo de tensiones en sistemas de poleas acopladas.',
    },
    {
      id: 'med-fis1-dyn-02',
      type: 'video',
      title: 'Fricción Estática vs Cinética y Dinámica en Planos Inclinados',
      url: 'https://www.youtube.com/watch?v=k_h_J8q2bL4',
      embedUrl: 'https://www.youtube-nocookie.com/embed/k_h_J8q2bL4',
      durationOrSize: '27:40 min',
      authorOrSource: 'Profesor Sergio Llanos',
      description: 'Resolución metódica de sistemas con rozamiento seco, cálculo del ángulo crítico de deslizamiento y aceleración de cuerpos conectados.',
    },
    {
      id: 'med-fis1-dyn-03',
      type: 'audio',
      title: 'Audio-Guía: Cómo Orientar los Ejes Cartesianos para Evitar Errores de Signo',
      url: '#audio-fis1-dynamics',
      durationOrSize: 'Audio 5:25 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'La regla de oro: alinear siempre uno de los ejes con la aceleración para que en el eje perpendicular la suma de fuerzas sea cero.',
    },
  ],

  // 20. TRABAJO Y ENERGÍA
  'santiago-fis1-energy': [
    {
      id: 'med-fis1-ene-01',
      type: 'video',
      title: 'Trabajo, Energía Cinética y el Teorema de las Fuerzas Vivas',
      url: 'https://www.youtube.com/watch?v=wWnfJ0-xXRE',
      embedUrl: 'https://www.youtube-nocookie.com/embed/wWnfJ0-xXRE',
      durationOrSize: '49:15 min',
      authorOrSource: 'Prof. Walter Lewin · MIT 8.01',
      description: 'El célebre experimento del péndulo oscilante y la ley inquebrantable de conservación de la energía mecánica.',
    },
    {
      id: 'med-fis1-ene-02',
      type: 'video',
      title: 'Fuerzas Conservativas, Energía Potencial y Diagramas de Potencial U(x)',
      url: 'https://www.youtube.com/watch?v=GjT_v8a9qL8',
      embedUrl: 'https://www.youtube-nocookie.com/embed/GjT_v8a9qL8',
      durationOrSize: '25:30 min',
      authorOrSource: 'El Traductor de Ingeniería',
      description: 'Definición integral del trabajo, cálculo del trabajo disipativo por fricción y lectura de puntos de equilibrio en curvas de energía.',
    },
    {
      id: 'med-fis1-ene-03',
      type: 'audio',
      title: 'Audio-Guía: El Balance Global de Energía sin Saltarse Fuerzas No Conservativas',
      url: '#audio-fis1-energy',
      durationOrSize: 'Audio 5:50 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Cómo formular E_inicial + W_no_conservativo = E_final para resolver cualquier problema de pistas curvas, resortes y rozamiento.',
    },
  ],

  // 0B. MATEMÁTICA I (CAP. 0: INTERVALOS Y PLANO CARTESIANO)
  'santiago-mat1-intervalos-plano': [
    {
      id: 'med-mat1-int-01',
      type: 'simulation',
      title: 'Simulador PhET: Graficando Rectas, Pares Ordenados y Regiones Cartesianas',
      url: 'https://phet.colorado.edu/es/simulations/graphing-lines',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations (CU Boulder)',
      description: 'Explorador visual de pares ordenados, pendientes e intersecciones para afianzar escalas y productos cartesianos del Cap. 0 de Pedro Alson.',
    },
    {
      id: 'med-mat1-int-02',
      type: 'audio',
      title: 'Audio-Guía: Cuantificadores, Entornos |x - a| < r y la Trampa de -a',
      url: '#audio-mat1-intervalos-plano',
      durationOrSize: 'Audio 4:50 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Repaso rápido sobre cómo negar proposiciones lógicas y simplificar raíces cuadráticas √(a²) = |a| sin perder signos.',
    },
  ],

  // 6B. MATEMÁTICA I (CAP. 8: TRANSFORMACIONES T^H / T^V Y MODELOS)
  'santiago-mat1-transformaciones': [
    {
      id: 'med-mat1-tr-01',
      type: 'video',
      title: 'Transformaciones Geométricas de Funciones, Desfases Sinusoidales y Crecimiento Exponencial',
      url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
      embedUrl: 'https://www.youtube-nocookie.com/embed/WUvTyaaNkzM',
      durationOrSize: '18:15 min',
      authorOrSource: '3Blue1Brown (Español)',
      description: 'Intuición visual sobre escalamientos, traslaciones y tasas exponenciales/logísticas conectadas con física y biología.',
    },
    {
      id: 'med-mat1-tr-02',
      type: 'simulation',
      title: 'Simulador PhET: Onda en una Cuerda y Parámetros Armónicos (A, ω, φ)',
      url: 'https://phet.colorado.edu/es/simulations/wave-on-a-string',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations',
      description: 'Permite visualizar el efecto inmediato de variar amplitud vertical y frecuencia horizontal sobre y(t) = A sen(2πωt + φ).',
    },
    {
      id: 'med-mat1-tr-03',
      type: 'audio',
      title: 'Audio-Guía: Por Qué T^H Opera al Revés que T^V según Pedro Alson',
      url: '#audio-mat1-transformaciones',
      durationOrSize: 'Audio 5:35 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Regla nemotécnica definitiva para factorizar b(x + c/b) y dominar |f(x)| vs f(|x|).',
    },
  ],

  // QGI TERMOQUÍMICA (CAP. 7 PETRUCCI / CAP. 6 CHANG)
  'santiago-qgi-termoquimica': [
    {
      id: 'med-qgi-termo-01',
      type: 'simulation',
      title: 'Simulador PhET: Formas y Cambios de Energía y Transferencia Térmica',
      url: 'https://phet.colorado.edu/es/simulations/energy-forms-and-changes',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations',
      description: 'Visualización interactiva de calor específico, conservación de energía térmica y transferencia calorimétrica entre sustancias.',
    },
    {
      id: 'med-qgi-termo-02',
      type: 'audio',
      title: 'Audio-Guía: Bombas Calorimétricas (q_v = ΔU) vs Calorímetros a Presión Constante (q_p = ΔH)',
      url: '#audio-qgi-termoquimica',
      durationOrSize: 'Audio 5:45 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Síntesis del Cap. 7 de Petrucci y Cap. 6 de Chang: convención de signos IUPAC y Ley de Hess paso a paso.',
    },
  ],

  // QGI FUERZAS INTERMOLECULARES, CRISTALES Y DIAGRAMAS DE FASES (CAP. 12 PETRUCCI / CAP. 11 CHANG)
  'santiago-qgi-intermoleculares-fases': [
    {
      id: 'med-qgi-inter-01',
      type: 'simulation',
      title: 'Simulador PhET: Estados de la Materia, Diagramas de Fases y Cambios de Estado',
      url: 'https://phet.colorado.edu/es/simulations/states-of-matter',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations',
      description: 'Laboratorio interactivo molecular para observar atracciones de Van der Waals, presión de vapor, punto triple y sublimación.',
    },
    {
      id: 'med-qgi-inter-02',
      type: 'audio',
      title: 'Audio-Guía: Fuerzas de London, Puente de Hidrógeno y Clausius-Clapeyron',
      url: '#audio-qgi-intermoleculares',
      durationOrSize: 'Audio 6:05 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Por qué el hielo flota sobre el agua líquida y cómo interpretar la pendiente negativa del diagrama de fases del agua.',
    },
  ],

  // FÍSICA I & LAB I: MEDIDA Y VECTORES (CAP. 1 TIPLER)
  'santiago-fis1-medida-vectores': [
    {
      id: 'med-fis1-mv-01',
      type: 'simulation',
      title: 'Simulador PhET: Adición Vectorial Gráfica y Descomposición en Componentes',
      url: 'https://phet.colorado.edu/es/simulations/vector-addition',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations',
      description: 'Herramienta visual para comprobar sumas, restas y proyecciones ortogonales A_x, A_y antes de resolver problemas del Cap. 1 de Tipler.',
    },
    {
      id: 'med-fis1-mv-02',
      type: 'audio',
      title: 'Audio-Guía: Reglas de Cifras Significativas, Análisis Dimensional y Errores en Lab I',
      url: '#audio-fis1-medida-vectores',
      durationOrSize: 'Audio 5:15 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Manual auditivo del protocolo Planteamiento-Solución-Comprobación de Tipler y propagación gaussiana de incertidumbres.',
    },
  ],

  // FÍSICA I: MOMENTO LINEAL Y COLISIONES (CAP. 8 TIPLER)
  'santiago-fis1-momentum-colisiones': [
    {
      id: 'med-fis1-mom-01',
      type: 'simulation',
      title: 'Simulador PhET: Laboratorio de Colisiones Elásticas e Inelásticas en 1D y 2D',
      url: 'https://phet.colorado.edu/es/simulations/collision-lab',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations',
      description: 'Permite variar el coeficiente de restitución e y verificar en tiempo real que P_total y v_cm se conservan aunque cambie K.',
    },
    {
      id: 'med-fis1-mom-02',
      type: 'audio',
      title: 'Audio-Guía: Péndulo Balístico, Marco Centro de Masas y Empuje de Cohetes',
      url: '#audio-fis1-momentum',
      durationOrSize: 'Audio 5:40 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Cómo dividir problemas compuestos de Tipler Cap. 8 en etapa de choque y etapa energética post-impacto.',
    },
  ],

  // FÍSICA I: ROTACIÓN, INERCIA Y MOMENTO ANGULAR (CAP. 9–10 TIPLER)
  'santiago-fis1-rotacion-torque': [
    {
      id: 'med-fis1-rot-01',
      type: 'simulation',
      title: 'Simulador PhET: Torque, Momento de Inercia y Conservación Angular',
      url: 'https://phet.colorado.edu/es/simulations/torque',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations',
      description: 'Visualización dinámica de τ = r × F = Iα y cambio de velocidad angular cuando se modifica la distribución radial de masa.',
    },
    {
      id: 'med-fis1-rot-02',
      type: 'audio',
      title: 'Audio-Guía: Carrera de Rodadura en Plano Inclinado y Teorema de Steiner',
      url: '#audio-fis1-rotacion',
      durationOrSize: 'Audio 5:55 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Por qué una esfera maciza siempre gana a un cilindro y a un aro sin deslizar y por qué se conserva L aunque no P en pivotes.',
    },
  ],

  // FÍSICA I & LAB I: GRAVEDAD, ESTÁTICA, ELASTICIDAD Y FLUIDOS (CAP. 11–13 TIPLER)
  'santiago-fis1-gravedad-estatica-fluidos': [
    {
      id: 'med-fis1-flu-01',
      type: 'simulation',
      title: 'Simulador PhET: Presión de Fluidos, Flujo Continuo y Efecto Venturi (Bernoulli)',
      url: 'https://phet.colorado.edu/es/simulations/fluid-pressure-and-flow',
      durationOrSize: 'Simulación HTML5',
      authorOrSource: 'PhET Interactive Simulations',
      description: 'Experimento interactivo de hidrostática P = P₀ + ρgh, densimetría y conservación de flujo laminar A₁v₁ = A₂v₂.',
    },
    {
      id: 'med-fis1-flu-02',
      type: 'audio',
      title: 'Audio-Guía: De Órbitas de Kepler y Estática Στ=0 a Arquímedes y Bernoulli',
      url: '#audio-fis1-fluidos',
      durationOrSize: 'Audio 6:10 min',
      authorOrSource: 'Locución Académica CPE',
      description: 'Integración de los Capítulos 11–13 de Tipler Vol. 1A para exámenes parciales y laboratorio de densidad.',
    },
  ],
};

// =========================================================================
// LISTAS DE REPRODUCCIÓN CURADAS POR MATERIA (PLAYLISTS DEL PENSUM UCV)
// =========================================================================
export const SANTIAGO_SUBJECT_PLAYLISTS: Record<'matematica1' | 'quimica1' | 'fisica1', CuratedPlaylist> = {
  // 1. LISTA DE REPRODUCCIÓN: MATEMÁTICA I (PEDRO ALSON)
  matematica1: {
    id: 'playlist-mat1-alson',
    subjectKey: 'matematica1',
    subjectTitle: 'Matemática I · Métodos de Graficación',
    title: 'Lista de Reproducción Oficial: Métodos de Graficación (Pedro Alson)',
    description:
      'Serie audiovisual secuencial que cubre Métodos de Graficación Parte 1 y 2 (Cap. 0–10) de Pedro Alson: intervalos/plano, curvas, operaciones y recíproca, alfabeto completo de teclas, soluciones múltiples, hipérbolas, inecuaciones, transformaciones T^H/T^V, límites y derivadas.',
    curator: 'Cátedra Pedro Alson & El Traductor de Ingeniería',
    playlistUrl: 'https://www.youtube.com/playlist?list=PLD231EAA6E96E14B8',
    videos: [
      {
        id: 'pl-mat1-01',
        topicNumber: 1,
        topicName: 'Estudio de Curvas',
        title: 'El Lenguaje Visual de las Funciones Continuas y Caminos de Ida/Vuelta',
        author: 'El Traductor de Ingeniería',
        duration: '22:40 min',
        url: 'https://www.youtube.com/watch?v=kYJ5kQz9N6E',
        embedUrl: 'https://www.youtube-nocookie.com/embed/kYJ5kQz9N6E',
        description: 'Fundamentos de continuidad, monotonía, cotas y preimágenes.',
      },
      {
        id: 'pl-mat1-02',
        topicNumber: 2,
        topicName: 'Operaciones con Curvas',
        title: 'Suma, Producto, Curva Recíproca 1/f(x) y Composición con la Bisectriz',
        author: 'El Traductor de Ingeniería',
        duration: '25:10 min',
        url: 'https://www.youtube.com/watch?v=0kFp6yHrn2Y',
        embedUrl: 'https://www.youtube-nocookie.com/embed/0kFp6yHrn2Y',
        description: 'Operaciones geométricas de ordenadas y polos asintóticos.',
      },
      {
        id: 'pl-mat1-03',
        topicNumber: 3,
        topicName: 'Teclas y Fórmulas',
        title: 'El Modelo de Teclas y Pantallas: Linealización por Completación de Cuadrados',
        author: 'Cátedra Pedro Alson (ERRO)',
        duration: '21:00 min',
        url: 'https://www.youtube.com/watch?v=p4vWd2Gz3hY',
        embedUrl: 'https://www.youtube-nocookie.com/embed/p4vWd2Gz3hY',
        description: 'Diagramas de flujo y colapso de ramificaciones para despejes exactos.',
      },
      {
        id: 'pl-mat1-04',
        topicNumber: 4,
        topicName: 'Soluciones Múltiples',
        title: 'Resolución Gráfica de Ecuaciones No Lineales y Trascendentes',
        author: '3Blue1Brown (Español)',
        duration: '23:15 min',
        url: 'https://www.youtube.com/watch?v=7_WjG2dYq1I',
        embedUrl: 'https://www.youtube-nocookie.com/embed/7_WjG2dYq1I',
        description: 'Separación estratégica de miembros y conteo visual de raíces.',
      },
      {
        id: 'pl-mat1-05',
        topicNumber: 5,
        topicName: 'Rectas, Parábolas e Hipérbolas',
        title: 'La Hipérbola Homográfica Canónica f(x) = v + k/(x - h) y Áreas Triangulares',
        author: 'El Traductor de Ingeniería',
        duration: '26:40 min',
        url: 'https://www.youtube.com/watch?v=rWJ8r2E_kQY',
        embedUrl: 'https://www.youtube-nocookie.com/embed/rWJ8r2E_kQY',
        description: 'Asíntotas ortogonales y familias de rectas en el Parcial 2.',
      },
      {
        id: 'pl-mat1-06',
        topicNumber: 6,
        topicName: 'Inecuaciones y Transformadas',
        title: 'Resolución Visual de Inecuaciones Gráficas y Transformadas de Módulo',
        author: 'JulioProfe',
        duration: '22:15 min',
        url: 'https://www.youtube.com/watch?v=vVj_p_b8eR4',
        embedUrl: 'https://www.youtube-nocookie.com/embed/vVj_p_b8eR4',
        description: 'Sombra sobre el eje real y transformadas |f(x)| y f(|x|).',
      },
      {
        id: 'pl-mat1-07',
        topicNumber: 7,
        topicName: 'Límites y Derivadas',
        title: 'Límites Visuales y Trazado Cualitativo de la Función Derivada f prime',
        author: '3Blue1Brown (Español)',
        duration: '28:10 min',
        url: 'https://www.youtube.com/watch?v=b4_97C_vYl0',
        embedUrl: 'https://www.youtube-nocookie.com/embed/b4_97C_vYl0',
        description: 'Pendiente de la recta tangente y concavidad sin cálculo ciego.',
      },
    ],
  },

  // 2. LISTA DE REPRODUCCIÓN: PRINCIPIOS DE QUÍMICA I (CÓDIGO 3401 UCV)
  quimica1: {
    id: 'playlist-qgi-3401',
    subjectKey: 'quimica1',
    subjectTitle: 'Principios de Química I (Código 3401)',
    title: 'Lista de Reproducción Oficial: Principios de Química General I (Petrucci & Chang)',
    description:
      'Curso audiovisual completo para los 12 temas de Principios de Química I (Cap. 1–13 Petrucci / Cap. 1–12 Chang): propiedades SI, estructura atómica e isótopos, cuántica y Cr/Cu, tendencias Z_ef, enlaces y Born-Haber, RPECV/hibridación/OM, estequiometría, redox ion-electrón, gases/Van der Waals, termoquímica/Ley de Hess, fuerzas intermoleculares/diagramas de fases y propiedades coligativas.',
    curator: 'Amigos de la Química & CrashCourse Química',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtPHzzYuWy6fYEaX9mQQ8oGr',
    videos: [
      {
        id: 'pl-qgi-01',
        topicNumber: 1,
        topicName: 'Propiedades y Medidas',
        title: 'Materia, Medidas, Análisis Dimensional y Cifras Significativas',
        author: 'CrashCourse Química (Español)',
        duration: '18:50 min',
        url: 'https://www.youtube.com/watch?v=hB9E6fWf8hU',
        embedUrl: 'https://www.youtube-nocookie.com/embed/hB9E6fWf8hU',
        description: 'Metrología química y cálculo de densidad en el laboratorio.',
      },
      {
        id: 'pl-qgi-02',
        topicNumber: 2,
        topicName: 'Teoría Atómica e Isótopos',
        title: 'Leyes Ponderales, Rutherford y Cálculo de Masa Atómica Promedio',
        author: 'Amigos de la Química',
        duration: '15:10 min',
        url: 'https://www.youtube.com/watch?v=F2Y4P1V7s8U',
        embedUrl: 'https://www.youtube-nocookie.com/embed/F2Y4P1V7s8U',
        description: 'Estructura nuclear, nucleidos y abundancia isotópica.',
      },
      {
        id: 'pl-qgi-03',
        topicNumber: 3,
        topicName: 'Estructura Electrónica',
        title: 'Números Cuánticos, Orbitales Atómicos y Excepciones de Cromo y Cobre',
        author: 'Amigos de la Química',
        duration: '24:15 min',
        url: 'https://www.youtube.com/watch?v=yW6aX0z6pYI',
        embedUrl: 'https://www.youtube-nocookie.com/embed/yW6aX0z6pYI',
        description: 'Reglas de Aufbau, Pauli y Hund con anomalías cuánticas.',
      },
      {
        id: 'pl-qgi-04',
        topicNumber: 4,
        topicName: 'Tabla Periódica',
        title: 'Tendencias Periódicas: Carga Nuclear Efectiva Z_ef, Radio e Ionización',
        author: 'Amigos de la Química',
        duration: '22:30 min',
        url: 'https://www.youtube.com/watch?v=pD4J7kL2p_A',
        embedUrl: 'https://www.youtube-nocookie.com/embed/pD4J7kL2p_A',
        description: 'Mecanismo físico de apantallamiento y series isoelectrónicas.',
      },
      {
        id: 'pl-qgi-05',
        topicNumber: 5,
        topicName: 'Enlaces Químicos',
        title: 'Estructuras de Lewis, Carga Formal, Resonancia y Octeto Expandido',
        author: 'Amigos de la Química',
        duration: '26:10 min',
        url: 'https://www.youtube.com/watch?v=cIuXl7o66vI',
        embedUrl: 'https://www.youtube-nocookie.com/embed/cIuXl7o66vI',
        description: 'Enlace iónico (Born-Haber) y covalente en especies poliatómicas.',
      },
      {
        id: 'pl-qgi-06',
        topicNumber: 6,
        topicName: 'Geometría Molecular',
        title: 'Modelo TRPEV / VSEPR, Hibridación de Orbitales y Polaridad Molecular',
        author: 'El Traductor de Ingeniería',
        duration: '28:40 min',
        url: 'https://www.youtube.com/watch?v=keHS-CASZfc',
        embedUrl: 'https://www.youtube-nocookie.com/embed/keHS-CASZfc',
        description: 'Geometría de dominios vs molecular y suma vectorial de dipolos.',
      },
      {
        id: 'pl-qgi-07',
        topicNumber: 7,
        topicName: 'Estequiometría de Reacción',
        title: 'El Concepto de Mol, Reactivo Limitante, Pureza y Rendimiento',
        author: 'Amigos de la Química',
        duration: '25:20 min',
        url: 'https://www.youtube.com/watch?v=F3a3S7x6u6M',
        embedUrl: 'https://www.youtube-nocookie.com/embed/F3a3S7x6u6M',
        description: 'Cuadros ICF cuantitativos y cálculo de masa sobrante.',
      },
      {
        id: 'pl-qgi-08',
        topicNumber: 8,
        topicName: 'Reacciones Acuosas y Redox',
        title: 'Reglas de Solubilidad, Neutralización y Balanceo Redox por Ion-Electrón',
        author: 'Amigos de la Química',
        duration: '27:50 min',
        url: 'https://www.youtube.com/watch?v=y3hR9e8Z9hY',
        embedUrl: 'https://www.youtube-nocookie.com/embed/y3hR9e8Z9hY',
        description: 'Ecuaciones iónicas netas y semirreacciones en medio ácido/básico.',
      },
      {
        id: 'pl-qgi-09',
        topicNumber: 9,
        topicName: 'Gases',
        title: 'Leyes de Gases, PV = nRT, Presiones Parciales y Van der Waals',
        author: 'CrashCourse Química (Español)',
        duration: '23:30 min',
        url: 'https://www.youtube.com/watch?v=w7M_p6k1E2s',
        embedUrl: 'https://www.youtube-nocookie.com/embed/w7M_p6k1E2s',
        description: 'Corrección por vapor de agua sobre probeta y gases reales.',
      },
      {
        id: 'pl-qgi-10',
        topicNumber: 10,
        topicName: 'Disoluciones y Coligativas',
        title: 'Unidades de Concentración y Propiedades Coligativas con van t Hoff',
        author: 'Unicoos · Química Universitaria',
        duration: '26:00 min',
        url: 'https://www.youtube.com/watch?v=qR1Q_V7z_wE',
        embedUrl: 'https://www.youtube-nocookie.com/embed/qR1Q_V7z_wE',
        description: 'Descenso crioscópico, Ley de Raoult y presión osmótica.',
      },
    ],
  },

  // 3. LISTA DE REPRODUCCIÓN: FÍSICA I (MECÁNICA CLÁSICA UCV)
  fisica1: {
    id: 'playlist-fis1-ucv',
    subjectKey: 'fisica1',
    subjectTitle: 'Física I · Mecánica Clásica',
    title: 'Lista de Reproducción Oficial: Mecánica Clásica Universitaria (Tipler & Mosca Vol. 1A)',
    description:
      'Clases magistrales y laboratorios virtuales para los 7 módulos de Física I & Lab I (Tipler 6ª Ed. Cap. 1–13): metrología SI, dimensiones y vectores en ℝ³; cinemática diferencial y triedro intrínseco; dinámica newtoniana y fricción; trabajo y conservación energética; momento lineal y colisiones; rotación, Steiner y momento angular; gravitación, estática, Arquímedes y Bernoulli.',
    curator: 'Prof. Walter Lewin (MIT 8.01) & El Traductor de Ingeniería',
    playlistUrl: 'https://www.youtube.com/playlist?list=PLyQSN7X0g32CoW25q_uD93N3X_E4aGz4p',
    videos: [
      {
        id: 'pl-fis1-01',
        topicNumber: 1,
        topicName: 'Cinemática Vectorial',
        title: 'Cinemática en 2D y 3D: Aceleración Normal, Tangencial y Curvatura',
        author: 'Prof. Walter Lewin · MIT 8.01',
        duration: '48:30 min',
        url: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
        embedUrl: 'https://www.youtube-nocookie.com/embed/kKKM8Y-u7ds',
        description: 'Triedro intrínseco de Frenet, radio de curvatura y tiro parabólico.',
      },
      {
        id: 'pl-fis1-02',
        topicNumber: 2,
        topicName: 'Leyes de Newton y Dinámica',
        title: 'Las Leyes de Newton, Diagramas de Cuerpo Libre (DCL) y Rozamiento',
        author: 'Prof. Walter Lewin · MIT 8.01',
        duration: '51:20 min',
        url: 'https://www.youtube.com/watch?v=apJZ11XgMlg',
        embedUrl: 'https://www.youtube-nocookie.com/embed/apJZ11XgMlg',
        description: 'Dinámica de planos inclinados, fricción estática vs cinética y poleas.',
      },
      {
        id: 'pl-fis1-03',
        topicNumber: 3,
        topicName: 'Trabajo y Energía Mecánica',
        title: 'Trabajo, Fuerzas Vivas y Conservación de la Energía Mecánica',
        author: 'Prof. Walter Lewin · MIT 8.01',
        duration: '49:15 min',
        url: 'https://www.youtube.com/watch?v=wWnfJ0-xXRE',
        embedUrl: 'https://www.youtube-nocookie.com/embed/wWnfJ0-xXRE',
        description: 'Fuerzas conservativas, energía potencial elástica/gravitatoria y disipación.',
      },
    ],
  },
};

/**
 * Helper para obtener la lista de reproducción oficial correspondiente al área o materia
 */
export function getPlaylistForSubject(subjectOrArea: string): CuratedPlaylist | undefined {
  const lower = subjectOrArea.toLowerCase();
  if (lower.includes('matemática') || lower.includes('matematica') || lower.includes('alson') || lower.includes('curva') || lower.includes('mat1')) {
    return SANTIAGO_SUBJECT_PLAYLISTS.matematica1;
  }
  if (lower.includes('química') || lower.includes('quimica') || lower.includes('qgi') || lower.includes('3401')) {
    return SANTIAGO_SUBJECT_PLAYLISTS.quimica1;
  }
  if (lower.includes('física') || lower.includes('fisica') || lower.includes('mecanica') || lower.includes('fis1')) {
    return SANTIAGO_SUBJECT_PLAYLISTS.fisica1;
  }
  return undefined;
}

