/**
 * @file mafe_modern_design_history.ts
 * @description Módulo oficial de la materia "Teoría e Historia del Diseño" (UCAB · Prof. Jaime Cruz):
 * "La evolución del diseño moderno / 1890–1980" para el perfil de María Fernanda Valderrama
 * (Escuela de Arquitectura · Licenciatura en Diseño Integral UCAB).
 *
 * Fuente primaria verificada: Guía oficial UCAB (7 páginas, Bloques I y II + Glosario completo):
 * - Bloque I (1890–1939): Crisis del ornamento y ética material (Adolf Loos, Deutsche Werkbund),
 *   racionalización industrial y sistematización corporativa (Taylorismo, Fordismo, Peter Behrens & AEG),
 *   y vanguardias pedagógicas (De Stijl, VKhUTEMAS y La Bauhaus).
 * - Bloque II (1945–1980): Escenario geopolítico bipolar de Guerra Fría (EE.UU. Machine Art / IBM RAMAC 305
 *   vs. URSS Sputnik / VNIITE), Styling / Populuxe / Obsolescencia Programada vs. Dieter Rams & Braun
 *   (10 Principios del Buen Diseño), Interiorismo (Planta Abierta / Ideal Escandinavo), Estilo Tipográfico
 *   Internacional (Suizo) y la guerra de las siluetas en moda (Christian Dior vs. Mary Quant).
 */

import type { Question } from '../types/exam.types';
import type {
  DeconstructedAcademicGuide,
  DeconstructedQuestion,
} from '../types/deconstruction.types';

/** Perfil destino exclusivo de María Fernanda Valderrama (UCAB). */
const MAFE_PROFILE = 'mafe_diseno_ucab' as const;

/** Capítulos temáticos utilizados en los reportes por tema del simulador. */
export const MODERN_DESIGN_CHAPTERS = {
  B1_ORNAMENTO: 'Bloque I · Crisis del Ornamento y Ética Material (1890–1939)',
  B1_INDUSTRIA: 'Bloque I · Racionalización Industrial y AEG',
  B1_VANGUARDIAS: 'Bloque I · Vanguardias Pedagógicas (De Stijl, VKhUTEMAS, Bauhaus)',
  B2_GEOPOLITICA: 'Bloque II · Guerra Fría: EE.UU. vs. URSS (1945–1980)',
  B2_CONSUMO_RAMS: 'Bloque II · Populuxe, Styling y los 10 Principios de Dieter Rams',
  B2_INTERIOR_GRAFICO_MODA: 'Bloque II · Interiorismo, Estilo Suizo y Dior vs. Quant',
} as const;

const {
  B1_ORNAMENTO,
  B1_INDUSTRIA,
  B1_VANGUARDIAS,
  B2_GEOPOLITICA,
  B2_CONSUMO_RAMS,
  B2_INTERIOR_GRAFICO_MODA,
} = MODERN_DESIGN_CHAPTERS;

/**
 * Construye las 4 opciones estándar (A–D) de un reactivo de selección simple.
 */
function buildOptions(texts: [string, string, string, string]) {
  const letters = ['a', 'b', 'c', 'd'] as const;
  return texts.map((text, i) => ({ id: `opt-${letters[i]}`, text }));
}

// =====================================================================
// BLOQUE I — EL NACIMIENTO DEL DISEÑO MODERNO (1890–1939) [17 PREGUNTAS]
// =====================================================================
export const MODERN_DESIGN_BLOCK1_QUESTIONS: Question[] = [
  {
    id: 'mafe-hd-01',
    subject: 'Diseño',
    topic: B1_ORNAMENTO,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'Entre 1890 y 1930 nació el diseño moderno cuando dejó de entenderse como un mero estilo decorativo para transformarse en un problema interconectado de:',
    options: buildOptions([
      'Cultura material, lógica industrial y metodología pedagógica donde producto, espacio y comunicación comparten un ADN visual unificado.',
      'Escultura expresionista individual y artesanía medieval financiada por gremios reales.',
      'Marketing cosmético centrado en la obsolescencia programada anual.',
      'Reproducción artesanal de motivos biomórficos y botánicos en palacios europeos.',
    ]),
    correctOptionId: 'opt-a',
    explanation:
      '**Concepto Fundamental:** El Diseño Integral moderno articula cultura material, lógica industrial y metodología pedagógica.\n\n**Resolución:** Entre 1890 y 1930 el diseñador pasa a proyectar sistemas visuales, funcionales, comunicativos y espaciales acordes a su contexto histórico, socioeconómico y tecnológico.',
  },
  {
    id: 'mafe-hd-02',
    subject: 'Diseño',
    topic: B1_ORNAMENTO,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      '¿Cuál fue la causa principal por la que estilos biomórficos de finales del siglo XIX como el Art Nouveau entraron en una profunda crisis de viabilidad?',
    options: buildOptions([
      'Fueron prohibidos por la exposición Machine Art del MoMA.',
      'Sus complejas formas inspiradas en la naturaleza exigían excesivo trabajo manual, chocando frontalmente con los costos industriales y el mercado masivo emergente.',
      'Carecían de suficiente colorido primario para la impresión tipográfica.',
      'Utilizaban exclusivamente líneas rectas ortogonales que rechazaba la burguesía.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** La transición hacia el diseño moderno responde a la incompatibilidad económica entre la ornamentación artesanal y la producción en serie.\n\n**Resolución:** El Art Nouveau requería horas intensivas de manufactura manual incompatible con el abaratamiento y la estandarización industrial.',
  },
  {
    id: 'mafe-hd-03',
    subject: 'Diseño',
    topic: B1_ORNAMENTO,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'En su célebre ensayo de 1908 «El ornamento es un delito» (publicado en Los superfluos), ¿qué exige el principio de «Sinceridad Material» postulado por Adolf Loos?',
    options: buildOptions([
      'Aplicar molduras de escayola sobre el hormigón para educar el gusto popular.',
      'Ocultar los materiales nobles bajo esmaltes brillantes inspirados en el automóvil estadounidense.',
      'Que el valor real de un objeto resida en la calidad intrínseca de su materia prima (veta de la madera, pureza del cuero, textura del mármol) y no en decoración postiza.',
      'Emplear únicamente acero tubular cromado en todo objeto doméstico.',
    ]),
    correctOptionId: 'opt-c',
    explanation:
      '**Concepto Fundamental:** Para Adolf Loos, la decoración añadida constituye un desperdicio injustificado de trabajo, material y capital cultural.\n\n**Resolución:** La sinceridad material defiende mostrar la nobleza propia de la materia prima sin "tatuarla" con ornamentos postizos.',
  },
  {
    id: 'mafe-hd-04',
    subject: 'Diseño',
    topic: B1_ORNAMENTO,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      '¿Cómo diferenció categóricamente Adolf Loos el papel del arte frente al del diseño utilitario (coches, vasos, maletas)?',
    options: buildOptions([
      'Afirmó que ambos deben provocar al espectador rompiendo con cualquier tradición.',
      'Señaló que el arte tiene el deber de provocar e incomodar, mientras que el diseño utilitario debe ser modesto, conservador, tranquilizador y evolucionar orgánicamente.',
      'Sostuvo que el diseño utilitario pertenece a las bellas artes superiores y el arte a la industria pesada.',
      'Definió que solo el arte puede usar formas geométricas y que el diseño debe ser biomórfico.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** Loos separa la esfera estética de ruptura (arte) de la esfera funcional cotidiana (diseño utilitario).\n\n**Resolución:** Mientras el arte incomoda y cuestiona la cultura, los objetos de uso diario han de ser discretos, modestos y tranquilos.',
  },
  {
    id: 'mafe-hd-05',
    subject: 'Diseño',
    topic: B1_ORNAMENTO,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'Fundada en Múnich en 1907, la Deutsche Werkbund estableció una alianza entre artistas, arquitectos, fabricantes y comerciantes con el doble propósito de:',
    options: buildOptions([
      'Construir viviendas colectivas exclusivamente en la Unión Soviética.',
      'Rechazar toda maquinaria industrial para restaurar los talleres artesanales medievales.',
      'Mejorar la competitividad exportadora alemana frente al mercado anglosajón y combatir el afeamiento del entorno reconciliando cultura formal y fabricación en serie.',
      'Impulsar la obsolescencia programada mediante aletas de tiburón y colores pastel.',
    ]),
    correctOptionId: 'opt-c',
    explanation:
      '**Concepto Fundamental:** La Deutsche Werkbund (1907) vinculó por primera vez calidad formal y estrategia económica industrial a escala nacional.\n\n**Resolución:** Su meta económica era competir globalmente en exportaciones y su misión cultural dignificar el entorno industrializado.',
  },
  {
    id: 'mafe-hd-06',
    subject: 'Diseño',
    topic: B1_INDUSTRIA,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'La Gestión Científica del Trabajo desarrollada por Frederick Taylor (Taylorismo) influyó en la estética de los espacios funcionales y de las cocinas mínimas de los años 20 y 30 porque introdujo:',
    options: buildOptions([
      'La división matemática extrema de las tareas productivas y la optimización biométrica de cada movimiento del obrero.',
      'La inclusión de adornos victoriano-burgueses en la línea fabril.',
      'La eliminación del cronómetro y del trabajo estandarizado en las fábricas.',
      'El uso exclusivo de maderas escandinavas en la industria pesada.',
    ]),
    correctOptionId: 'opt-a',
    explanation:
      '**Concepto Fundamental:** El Taylorismo impuso una mística de la eficiencia cronometrada y ergonómica.\n\n**Resolución:** Al medir científicamente desplazamientos y tiempos de trabajo, esa lógica se trasladó a la vivienda racionalista y a la optimización espacial de las cocinas mínimas.',
  },
  {
    id: 'mafe-hd-07',
    subject: 'Diseño',
    topic: B1_INDUSTRIA,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      '¿Qué hitos definieron el modelo del Fordismo implementado por Henry Ford con el lanzamiento del Ford Model T en 1908?',
    options: buildOptions([
      'La personalización anual cosmética con cromados vistosos para cada cliente.',
      'La línea de ensamblaje móvil continua, la estandarización de piezas intercambiables y un único chasis universal para democratizar el consumo reduciendo costos.',
      'La producción de prototipos de lujo hechos a mano en pequeños talleres alemanes.',
      'La alianza con el VNIITE soviético para diseñar taxis experimentales.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El Fordismo perfeccionó la producción en masa mediante modelo único y piezas intercambiables.\n\n**Resolución:** La cadena móvil redujo drásticamente los costos del Model T (1908), masificando el automóvil mediante la uniformidad.',
  },
  {
    id: 'mafe-hd-08',
    subject: 'Diseño',
    topic: B1_INDUSTRIA,
    difficulty: 'Avanzado',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'Al asumir la dirección visual de la compañía eléctrica AEG (1907–1914), Peter Behrens construyó una identidad corporativa integral pionera al unificar qué tres áreas:',
    options: buildOptions([
      'Moda (corsetería), joyería Art Nouveau y mobiliario escandinavo.',
      'Pintura al óleo, escultura clásica y música dodecafónica.',
      'Arquitectura (Fábrica de Turbinas 1909), Producto (hervidores octogonales de latón/níquel con sólidos platónicos e intercambiables) y Comunicación (logotipos, papelería y catálogos).',
      'Carteles Constructivistas Lengiz, viviendas seriadas en Moscú y tipografía Helvetica.',
    ]),
    correctOptionId: 'opt-c',
    explanation:
      '**Concepto Fundamental:** Peter Behrens en la AEG creó el primer gran sistema de identidad corporativa total.\n\n**Resolución:** Coordinó edificio industrial (Fábrica de Turbinas de Berlín), objetos domésticos estandarizados (hervidores octogonales con asas de ébano) y comunicación gráfica de marca.',
  },
  {
    id: 'mafe-hd-09',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'El movimiento holandés De Stijl (1917–1931), enraizado en la teosofía y la matemática plástica de Schoenmaekers, se restringió exclusivamente a los siguientes elementos formales:',
    options: buildOptions([
      'Curvas orgánicas, colores pastel y recubrimientos cromados.',
      'Líneas rectas puramente ortogonales, intersecciones planas, colores primarios puros (rojo, amarillo, azul) y no-colores (blanco, negro, gris).',
      'Tipografías con serifa y grabados naturalistas en blanco y negro.',
      'Fotografía objetiva combinada con tipografía Sans-Serif en cuadrícula asimétrica.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** De Stijl buscaba una armonía universal objetiva mediante la reducción matemática extrema.\n\n**Resolución:** Rechazó el individualismo artesanal limitando su sintaxis visual a ortogonales, primarios (rojo, amarillo, azul) y no-colores (blanco, negro, gris).',
  },
  {
    id: 'mafe-hd-10',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      '¿Qué tríada de autores y obras demuestra que De Stijl aplicó la misma sintaxis abstracta escalable desde el lienzo hasta la arquitectura y el mobiliario?',
    options: buildOptions([
      'Walter Gropius (Fagus), Josef Albers (mesas nido) y Marianne Brandt (tetera).',
      'Piet Mondrian (pintura), Vilmos Huszár (diseño gráfico) y Gerrit Rietveld (Silla Roja y Azul de 1918 y Casa Schröder de 1924).',
      'Alexander Rodchenko (Lengiz), Liubov Popova (Prozodezhda) y Ladovsky (espacio).',
      'Josef Müller-Brockmann (Neue Grafik), Massimo Vignelli (American Airlines) y Dieter Rams (SK4).',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** En De Stijl, una misma lógica ortogonal y cromática rige una pintura, una pieza gráfica, una silla y un edificio.\n\n**Resolución:** Mondrian en pintura, Huszár en gráfica y Rietveld con la Silla Roja y Azul (1918) y la Casa Schröder (1924) materializaron esa escalabilidad.',
  },
  {
    id: 'mafe-hd-11',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'En los Talleres Superiores de Arte y Técnica del Estado Soviético en Moscú (VKhUTEMAS, 1920–1930), ¿cuál era el propósito político-social central de integrar artes de caballete y oficios industriales?',
    options: buildOptions([
      'Alimentar el consumo de lujo de la corte imperial europea.',
      'Objetivizar el arte mediante Constructivismo y Racionalismo para enlazar la creación formal con la producción industrial masiva y construir el nuevo Estado socialista.',
      'Reemplazar los oficios industriales por pintura impresionista al aire libre.',
      'Desarrollar campañas de Styling automotriz para General Motors.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** VKhUTEMAS defendió el utilitarismo social de la forma al servicio de las masas soviéticas.\n\n**Resolución:** Impulsado por el Constructivismo (Rodchenko, Tatlin) y el Racionalismo, unió artes y talleres técnicos (metal, textil, madera, cerámica, arquitectura) con enfoque estatal.',
  },
  {
    id: 'mafe-hd-12',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Avanzado',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      '¿Cuáles eran los cuatro ejes del Curso Propedéutico / Básico obligatorio (de 2 años) en VKhUTEMAS y sus respectivos referentes teóricos?',
    options: buildOptions([
      '1. Semiótica (Saussure), 2. Denotación (Barthes), 3. Affordance (Norman), 4. Mediador (Latour).',
      '1. Gráfica (Rodchenko: línea como fuerza constructiva), 2. Color (Popova/Vesnin: percepción cromática objetiva), 3. Volumen (Korolev: tectónica 3D) y 4. Espacio (Ladovsky: análisis psicotécnico del vacío).',
      '1. Planta Abierta, 2. Estilo Suizo, 3. New Look, 4. Streamlining.',
      '1. Hierro, 2. Vidrio, 3. Ébano, 4. Latón octogonal.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El Curso Propedéutico de VKhUTEMAS sistematizó objetivamente la pedagogía perceptiva previa a la especialización.\n\n**Resolución:** Rodchenko (Gráfica), Popova/Vesnin (Color científico), Korolev (Volumen) y Ladovsky (Espacio psicotécnico) integraron sus cuatro pilares.',
  },
  {
    id: 'mafe-hd-13',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'En las aplicaciones sociales reales de VKhUTEMAS, ¿qué diseñó Liubov Popova y qué editaron Rodchenko junto a Varvara Stepanova?',
    options: buildOptions([
      'Popova diseñó la Casa Schröder; Rodchenko y Stepanova pintaron cuadros neoplasticistas.',
      'Popova diseñó el vestido de noche «New Look»; Rodchenko creó la identidad de American Airlines.',
      'Popova proyectó la indumentaria de trabajo funcional «Prozodezhda»; Rodchenko y Stepanova realizaron afiches de comunicación masiva para la editorial Lengiz.',
      'Popova fundó la Deutsche Werkbund; Rodchenko construyó el ordenador IBM RAMAC 305.',
    ]),
    correctOptionId: 'opt-c',
    explanation:
      '**Concepto Fundamental:** VKhUTEMAS llevó la teoría geométrica constructivista a la ropa obrera y la gráfica de masas.\n\n**Resolución:** La *Prozodezhda* de Popova respondió a necesidades prácticas de la clase trabajadora, y los carteles para *Lengiz* consolidaron el fotomontaje y la gráfica constructivista.',
  },
  {
    id: 'mafe-hd-14',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'Fundada por Walter Gropius en 1919 (Weimar, luego trasladada a Dessau hasta 1933), ¿cómo estructuró La Bauhaus su sistema pedagógico tras superar su etapa inicial expresionista?',
    options: buildOptions([
      'Exclusivamente mediante clases teóricas de historia del arte medieval sin talleres.',
      'Con un Curso Básico (Vorlehre) codificado de medio año sobre materiales, color y representación, previo a 3 años de talleres para formar al diseñador industrial de prototipos.',
      'Eliminando la arquitectura para concentrarse únicamente en moda femenina.',
      'Sustituyendo los talleres de madera y metal por estudios de publicidad televisiva.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** La Bauhaus transformó el debate entre arte e industria en un currículo codificado universal.\n\n**Resolución:** Del origen expresionista pasó al *Sistema* (*Vorlehre* de 6 meses en piedra, madera, metal, textiles, color, vidrio y barro + 3 años de taller) cuyo *Resultado* fue la profesión del diseñador moderno de prototipos.',
  },
  {
    id: 'mafe-hd-15',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      '¿Qué conjunto de obras icónicas pertenece directamente a la producción de talleres y maestros de La Bauhaus?',
    options: buildOptions([
      'Silla Roja y Azul (Rietveld), Casa Schröder y afiches de Lengiz.',
      'Tocadiscos SK4, radio T3 y los 10 principios de Braun.',
      'Mesas nido moduladas (Josef Albers), tetera de metal pulido y ébano (Marianne Brandt), cuna de geometría pura (Peter Keler) y Silla Barcelona (Mies van der Rohe y Lilly Reich).',
      'Fábrica de Turbinas de AEG (1909) y hervidores octogonales de Peter Behrens.',
    ]),
    correctOptionId: 'opt-c',
    explanation:
      '**Concepto Fundamental:** Los talleres de Weimar y Dessau generaron prototipos emblemáticos en mobiliario, metalurgia y arquitectura.\n\n**Resolución:** Albers (mesas nido), Brandt (tetera de metal y ébano), Keler (cuna geométrica) y Mies van der Rohe junto a Lilly Reich (Silla Barcelona) resumen ese legado.',
  },
  {
    id: 'mafe-hd-16',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      '¿Qué fue el «Ballet Triádico» (Triadisches Ballett, 1922) creado en la Bauhaus por Oskar Schlemmer?',
    options: buildOptions([
      'Un manual impreso sobre retículas tipográficas publicado en Suiza.',
      'Una obra escénica de 12 bailes y 18 vestuarios geométricos que exploraron la física del espacio y la figura humana.',
      'Un programa soviético de construcción rápida de viviendas en Moscú.',
      'Una coreografía textil diseñada para presentar la minifalda en Londres.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El taller escénico de la Bauhaus aplicó geometría y cinética al cuerpo humano en el espacio.\n\n**Resolución:** En el *Ballet Triádico* (1922), Schlemmer articuló 12 danzas y 18 trajes escultóricos geométricos.',
  },
  {
    id: 'mafe-hd-17',
    subject: 'Diseño',
    topic: B1_VANGUARDIAS,
    difficulty: 'Avanzado',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque I',
    questionText:
      'Al comparar Bauhaus, VKhUTEMAS y De Stijl en el cuadro de síntesis de vanguardias, ¿cómo se distinguen sus filosofías fundamentales respectivas?',
    options: buildOptions([
      'Bauhaus = Síntesis racionalista (arte + técnica industrial para prototipos); VKhUTEMAS = Utilitarismo social (crear para sostener el Estado y transformar las masas); De Stijl = Armonía matemática universal por reducción ortogonal.',
      'Bauhaus = Obsolescencia programada; VKhUTEMAS = Estilo Suizo; De Stijl = Art Nouveau.',
      'Las tres defendieron la decoración biomórfica artesanal frente a la máquina.',
      'De Stijl fundó el Curso Propedéutico soviético y Bauhaus rechazó los prototipos.',
    ]),
    correctOptionId: 'opt-a',
    explanation:
      '**Concepto Fundamental:** Las tres escuelas comparten vocación industrial/abstracta pero difieren en su fin último.\n\n**Resolución:** Bauhaus consolidó la profesión del diseñador de prototipos; VKhUTEMAS institucionalizó el Curso Propedéutico bajo utilitarismo estatal; De Stijl demostró la escalabilidad matemática pintura-silla-edificio.',
  },
];

// =====================================================================
// BLOQUE II — GUERRA FRÍA, POSGUERRA Y GLOSARIO (1945–1980) [18 PREGUNTAS]
// =====================================================================
export const MODERN_DESIGN_BLOCK2_QUESTIONS: Question[] = [
  {
    id: 'mafe-hd-18',
    subject: 'Diseño',
    topic: B2_GEOPOLITICA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'Según la periodización de posguerra (1945–1980), ¿qué respuesta formal e industrial caracteriza respectivamente a 1945–1950, 1950–1960, 1960–1970 y 1970–1980?',
    options: buildOptions([
      '1945–50 Funcionalidad estricta (Reconstrucción) → 1950–60 Obsolescencia y Populuxe (Boom Americano) → 1960–70 Materiales efímeros y rebelión visual (Revolución Pop) → 1970–80 Ironía, pluralismo y marca (Postmodernidad).',
      '1945–50 Postmodernidad → 1950–60 Art Nouveau → 1960–70 Funcionalidad estricta → 1970–80 Fordismo.',
      '1945–60 Estilo Suizo exclusivamente y 1960–80 retorno a la Deutsche Werkbund.',
      'Austeridad lineal sin cambios hasta 1980 en ambos bloques por igual.',
    ]),
    correctOptionId: 'opt-a',
    explanation:
      '**Concepto Fundamental:** Cada década de la Guerra Fría tradujo tensiones geopolíticas, económicas y generacionales en lenguaje visual.\n\n**Resolución:** De la austeridad de Reconstrucción (1945–50) se pasó al Boom Americano/Populuxe (50s), a la Revolución Pop juvenil (60s) y finalmente al pluralismo e ironía del Lifestyle postmoderno (70–80s).',
  },
  {
    id: 'mafe-hd-19',
    subject: 'Diseño',
    topic: B2_GEOPOLITICA,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      '¿Qué hito precursor ocurrió en la exposición «Machine Art» organizada por el MoMA de Nueva York en 1934?',
    options: buildOptions([
      'Se prohibió exhibir piezas fabricadas en metal o acero.',
      'Componentes industriales cotidianos (rodamientos, resortes, hélices) fueron elevados a la categoría de arte culto, validando la precisión geométrica y la producción en masa estadounidense.',
      'Se presentaron por primera vez los vestidos «New Look» de Christian Dior.',
      'Se lanzó la primera edición de la revista tipográfica suiza Neue Grafik.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** «Machine Art» (MoMA, 1934) legitimó museísticamente la estética pura de la máquina.\n\n**Resolución:** Al exponer resortes, hélices y rodamientos sobre pedestales, reemplazó el valor del ornamento artesanal por la exactitud geométrica industrial.',
  },
  {
    id: 'mafe-hd-20',
    subject: 'Diseño',
    topic: B2_GEOPOLITICA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      '¿Cómo reflejó el ordenador IBM RAMAC 305 (1956, primero con disco duro de cabeza móvil) la estética corporativa estadounidense de alta tecnología?',
    options: buildOptions([
      'Mediante tuberías expuestas y adornos cromados estilo automóvil Detroit.',
      'Con líneas puras, gabinetes racionales y el ocultamiento de la complejidad mecánica para proyectar eficiencia clínica e inteligencia institucional.',
      'Aplicando madera escandinava sin barniz y textiles artesanales.',
      'Siguiendo la paleta primaria ortogonal de Piet Mondrian en cada teclado.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El diseño corporativo estadounidense de alta tecnología proyectó orden, control y autoridad institucional.\n\n**Resolución:** El IBM RAMAC 305 encerró sus complejos mecanismos en gabinetes limpios y racionales, cerrando su complejidad mecánica ante el usuario.',
  },
  {
    id: 'mafe-hd-21',
    subject: 'Diseño',
    topic: B2_GEOPOLITICA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'Frente al confort individual estadounidense, ¿qué ejemplos documentados muestran el funcionalismo de Estado y la carrera espacial en la respuesta soviética (URSS)?',
    options: buildOptions([
      'El Ford Model T, los hervidores AEG y el tocadiscos Braun SK4.',
      'La Fábrica de Turbinas de Berlín y la Silla Roja y Azul.',
      'El satélite Sputnik (1957), barrios de viviendas seriadas en Moscú (años 70) y proyectos del VNIITE como el Taxi experimental soviético, la radio portátil Saigak y mobiliario técnico modular.',
      'La exposición Machine Art del MoMA y la identidad de American Airlines.',
    ]),
    correctOptionId: 'opt-c',
    explanation:
      '**Concepto Fundamental:** La URSS priorizó necesidades colectivas y supremacía aeroespacial/estatal frente al consumo individual.\n\n**Resolución:** Sputnik (1957), vivienda habitacional seriada y los desarrollos del instituto *VNIITE* (Taxi experimental, radio *Saigak*, mobiliario modular) encarnan esa orientación.',
  },
  {
    id: 'mafe-hd-22',
    subject: 'Diseño',
    topic: B2_CONSUMO_RAMS,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'Tras el Streamlining de los años 30–40, ¿en qué consistió el «Styling» introducido en los años 50 por Harley Earl en General Motors?',
    options: buildOptions([
      'En incorporar colores pastel, cromo masivo y aletas de tiburón en los vehículos para convertir el rediseño cosmético en una herramienta de marketing.',
      'En reducir el tamaño del automóvil a un único chasis negro sin pintura durante 20 años.',
      'En eliminar cualquier adorno superficial aplicando el ensayo de Adolf Loos.',
      'En diseñar carrocerías exclusivamente para transporte público soviético.',
    ]),
    correctOptionId: 'opt-a',
    explanation:
      '**Concepto Fundamental:** El *Styling* convierte el aspecto exterior en motor psicológico de deseo y diferenciación anual.\n\n**Resolución:** Harley Earl sustituyó la prioridad meramente funcional/aerodinámica por acabados vistosos (pastel, cromo, aletas de tiburón).',
  },
  {
    id: 'mafe-hd-23',
    subject: 'Diseño',
    topic: B2_CONSUMO_RAMS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      '¿Cómo se articulan el «Efecto Populuxe» (1954–1964) y la estrategia comercial de la «Obsolescencia Programada»?',
    options: buildOptions([
      'Fabricar objetos eternos que jamás cambian de apariencia.',
      'El Efecto Populuxe masifica acabados vistosos de "lujo populista" mientras la Obsolescencia Programada fuerza la recompra continua cambiando únicamente la estética superficial año tras año.',
      'Prohibir el uso de plásticos y cromados para proteger el medio ambiente.',
      'Sistematizar retículas tipográficas para catálogos científicos.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** Populuxe (lujo + populismo) + Styling sostuvieron el ciclo de consumo desechable estadounidense.\n\n**Resolución:** Hacer que el producto del año anterior luzca visualmente "viejo" impulsa al consumidor a reemplazar objetos que siguen funcionando perfectamente.',
  },
  {
    id: 'mafe-hd-24',
    subject: 'Diseño',
    topic: B2_CONSUMO_RAMS,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'En Alemania Occidental, frente al consumismo cosmético estadounidense, ¿qué piezas emblemáticas de Dieter Rams y la firma Braun fijaron el canon del «Buen Diseño»?',
    options: buildOptions([
      'La silla Barcelona y las mesas nido de cristal.',
      'El tocadiscos Braun SK4 (apodado «Ataúd de Blancanieves» por su cubierta de plástico transparente) y las radios portátiles T3.',
      'El Buick con aletas de tiburón y el ordenador IBM RAMAC 305.',
      'La tetera de ébano de Marianne Brandt y la radio portátil Saigak.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** Dieter Rams convirtió a Braun en referente de simplicidad geométrica, sobriedad y claridad funcional.\n\n**Resolución:** El Braun SK4 («Ataúd de Blancanieves») y las radios portátiles T3 eliminaron adornos innecesarios demostrando durabilidad visual.',
  },
  {
    id: 'mafe-hd-25',
    subject: 'Diseño',
    topic: B2_CONSUMO_RAMS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'Dentro de los 10 principios del buen diseño de Dieter Rams (finales de los 70), ¿qué exigen específicamente los principios #5 («Discreto») y #6 («Honesto»)?',
    options: buildOptions([
      'Que el objeto brille como una escultura monumental y parezca más caro de lo que es.',
      'Que los productos sean herramientas neutras y sobrias (no esculturas decorativas) para permitir la libre expresión del usuario, y que no aparenten ser más potentes o valiosos ni manipulen con promesas falsas.',
      'Que solo empleen materiales reciclados provenientes de la industria militar.',
      'Que cambien de carcasa cada temporada para dinamizar las ventas.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** Rams concibe el producto como herramienta silenciosa y ética.\n\n**Resolución:** Principio #5 (Discreto): sobriedad para no invadir al usuario como obra decorativa. Principio #6 (Honesto): transparencia real sobre sus capacidades sin promesas infladas.',
  },
  {
    id: 'mafe-hd-26',
    subject: 'Diseño',
    topic: B2_CONSUMO_RAMS,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      '¿Qué principios de Dieter Rams combaten directamente la obsolescencia programada (#7) y el impacto de la contaminación física/visual (#9)?',
    options: buildOptions([
      'El buen diseño es estético (#3) e innovador (#1).',
      'El buen diseño es duradero (#7: evita modas pasajeras y nunca parece anticuado) y respetuoso con el medio ambiente (#9: minimiza contaminación física/visual y optimiza recursos en todo su ciclo de vida).',
      'El buen diseño sigue el Efecto Populuxe y maximiza el cromo.',
      'El buen diseño oculta sus funciones tras letreros ambiguos.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** Rams formula una ética proyectual antidesperdicio décadas antes de la sostenibilidad contemporánea.\n\n**Resolución:** Atemporalidad (#7) + responsabilidad ecológica de ciclo completo y contención de contaminación visual (#9) se oponen frontalmente al consumo desechable.',
  },
  {
    id: 'mafe-hd-27',
    subject: 'Diseño',
    topic: B2_CONSUMO_RAMS,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      '¿Cuál es la famosa máxima alemana del 10.º principio de Dieter Rams («El buen diseño es el menor diseño posible»)?',
    options: buildOptions([
      '«Form follows ornament».',
      '«Weniger, aber besser» (Menos, pero mejor): concentrarse en los aspectos esenciales sin sobrecargar el objeto con ornamentos o funciones innecesarias.',
      '«More is more» (Más es más).',
      '«Derroche es distinción».',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El décimo principio resume la depuración radical de lo esencial.\n\n**Resolución:** *«Weniger, aber besser»* ("Menos, pero mejor") sintetiza la renuncia a todo ornamento o función superflua.',
  },
  {
    id: 'mafe-hd-28',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'Al emanciparse el interiorismo como profesión independiente a partir de los años 50 (ej. Royal College of Art de Londres), ¿qué transformación trajo el modelo de «Planta Abierta (Mid-Century Open Plan)»?',
    options: buildOptions([
      'Multiplicó los pasillos cerrados y habitaciones segregadas propias de la mansión victoriana.',
      'Eliminó muros innecesarios para integrar fluida y democráticamente áreas sociales y privadas.',
      'Prohibió el uso de muebles modulables y sofás-cama.',
      'Impuso exclusivamente paredes recubiertas de papel floral biomórfico.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** La Planta Abierta democratizó el espacio doméstico de posguerra.\n\n**Resolución:** Sustituyó la estricta compartimentación jerárquica victoriana de los años 20 por ambientes integrados, flexibles y luminosos.',
  },
  {
    id: 'mafe-hd-29',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'En el interiorismo flexible de posguerra, ¿qué aportes realizaron George Nelson, Florence Knoll y el Ideal Escandinavo (Trienales de Milán)?',
    options: buildOptions([
      'Nelson diseñó divisores de ambiente y mobiliario flexible; Florence Knoll fusionó mobiliario y arquitectura de interiores; el Ideal Escandinavo masificó maderas naturales para un estilo cálido, accesible y sin clases.',
      'Nelson creó el Ford Model T; Knoll fundó De Stijl; Escandinavia impuso el plástico fluorescente Pop.',
      'Todos rechazaron la madera natural en favor del hierro forjado artesanal.',
      'Se dedicaron únicamente al diseño de vestuario teatral para Oskar Schlemmer.',
    ]),
    correctOptionId: 'opt-a',
    explanation:
      '**Concepto Fundamental:** Tres fuerzas moldearon el hogar compacto moderno: modularidad (Nelson), integración espacial (Knoll) y calidez democrática en madera (Ideal Escandinavo).\n\n**Resolución:** Juntos hicieron viables viviendas más pequeñas sin perder dignidad estética ni flexibilidad funcional.',
  },
  {
    id: 'mafe-hd-30',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      '¿Qué objetivo fundamental persiguió el Estilo Tipográfico Internacional (Estilo Suizo), adoptado globalmente por instituciones como el MIT?',
    options: buildOptions([
      'La ornamentación caligráfica subjetiva y la persuasión emocional barroca.',
      'La claridad absoluta y la universalidad comunicativa, rechazando la ornamentación y la persuasión subjetiva.',
      'El rescate exclusivo de tipografías góticas alemanas del siglo XIX.',
      'Sustituir toda fotografía real por ilustraciones románticas a mano.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El Estilo Suizo convierte el diseño gráfico en un sistema objetivo de transmisión informativa.\n\n**Resolución:** Su adopción en centros científicos y tecnológicos como el MIT se debió a su legibilidad universal y rigor estructural.',
  },
  {
    id: 'mafe-hd-31',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      '¿Cuáles son los tres pilares técnicos codificados del Estilo Tipográfico Internacional (Estilo Suizo)?',
    options: buildOptions([
      'Tipografías con serifas ornamentales, justificación forzada simétrica e ilustración fantástica.',
      'Cuadrícula matemática (Josef Müller-Brockmann), tipografía Sans-Serif lineal (Helvetica o Univers, años 50, alineada a la izquierda con bandera irregular derecha) y Fotografía Objetiva.',
      'Líneas curvas biomórficas, colores terciarios apagados y texto manuscrito.',
      'Fotomontaje propagandístico soviético sin retícula.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** Retícula + Sans-Serif limpia + Fotografía Objetiva componen la gramática del Estilo Suizo.\n\n**Resolución:** La alineación izquierda con bandera derecha conserva el espaciado natural entre palabras evitando "ríos" blancos y favoreciendo la lectura fluida.',
  },
  {
    id: 'mafe-hd-32',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'Entre los exponentes clave del Estilo Tipográfico Internacional, ¿qué papel desempeñaron Josef Müller-Brockmann, la revista Neue Grafik y Massimo Vignelli?',
    options: buildOptions([
      'Müller-Brockmann codificó la retícula en «Sistemas de retículas», Neue Grafik difundió el estilo mundialmente y Vignelli diseñó la identidad corporativa de American Airlines.',
      'Müller-Brockmann inventó la minifalda; Vignelli creó el tocadiscos Braun SK4.',
      'Publicaron los ensayos originales de Adolf Loos en 1908 en Viena.',
      'Fueron los líderes del movimiento holandés De Stijl en 1917.',
    ]),
    correctOptionId: 'opt-a',
    explanation:
      '**Concepto Fundamental:** Estos tres referentes llevaron la retícula suiza de los carteles de Zúrich a la identidad corporativa global.\n\n**Resolución:** *Sistemas de retículas* (Müller-Brockmann), la revista *Neue Grafik* y American Airlines (Vignelli) son hitos obligatorios de examen.',
  },
  {
    id: 'mafe-hd-33',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'En la «guerra de las siluetas en moda» (1947 vs. 1965), ¿cómo definía el «New Look» de Christian Dior (1947) su silueta, consumo material e ideología?',
    options: buildOptions([
      'Silueta A-line andrógina, mínimo consumo de tela e ideología juvenil anticonceptiva.',
      'Silueta reloj de arena (hombros estrechos, cintura de avispa con corsetería estructurada), derroche textil (hasta 50 metros de tela por vestido) y nostalgia aristocrática tras el racionamiento bélico.',
      'Indumentaria obrera unisex fabricada en lona industrial (Prozodezhda).',
      'Traje geométrico rígido de escenografía para el Ballet Triádico.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El «New Look» (París, 1947) representó una rebelión romántica y opulenta contra la escasez de la guerra.\n\n**Resolución:** Con corsetería estructurada y hasta 50 metros de tela por vestido, devolvió a París el protagonismo desde la nostalgia aristocrática.',
  },
  {
    id: 'mafe-hd-34',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Intermedio',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II',
    questionText:
      'En contraste directo con Dior, ¿qué significó la minifalda de Mary Quant (Londres, 1965)?',
    options: buildOptions([
      'Un retorno a la corsetería estructurada de la corte francesa.',
      'Una silueta A-line geométrica, corta y andrógina con mínimo consumo textil, nacida de la explosión demográfica, la revolución Pop, la píldora anticonceptiva y la libertad decidida por la juventud.',
      'Un uniforme militar de austeridad de posguerra entre 1945 y 1950.',
      'Una prenda exclusiva de alta costura inaccesible para el mercado joven.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** Mary Quant trasladó la geometría mínima y la contracultura juvenil londinense al cuerpo femenino.\n\n**Resolución:** Silueta A-line, economía textil accesible y autonomía juvenil (píldora anticonceptiva, revolución Pop) enfrentaron el modelo burgués de posguerra.',
  },
  {
    id: 'mafe-hd-35',
    subject: 'Diseño',
    topic: B2_INTERIOR_GRAFICO_MODA,
    difficulty: 'Básico',
    targetProfiles: [MAFE_PROFILE],
    sourceExam: 'Historia del Diseño Moderno (1890–1980) · Bloque II · Glosario',
    questionText:
      'De acuerdo con el glosario oficial de la guía «La evolución del diseño moderno / 1890–1980», el concepto de «Diseño Integral» se define exactamente como:',
    options: buildOptions([
      'El retoque estético superficial de carrocerías y electrodomésticos sin modificar su estructura.',
      'Un problema interconectado de cultura material, lógica industrial y metodología pedagógica donde el producto, el espacio y la comunicación comparten un ADN visual unificado.',
      'La separación absoluta entre arquitectura, diseño gráfico e indumentaria.',
      'La copia literal de ornamentos naturales para elevar el valor comercial del objeto.',
    ]),
    correctOptionId: 'opt-b',
    explanation:
      '**Concepto Fundamental:** El concepto de Diseño Integral vertebra todo el curso desde la introducción hasta el glosario final.\n\n**Resolución:** Reúne cultura material + lógica industrial + pedagogía proyectual unificando producto, espacio y comunicación.',
  },
];

/** Banco completo de 35 preguntas oficiales sobre Historia del Diseño Moderno (1890–1980). */
export const MODERN_DESIGN_HISTORY_QUESTIONS: Question[] = [
  ...MODERN_DESIGN_BLOCK1_QUESTIONS,
  ...MODERN_DESIGN_BLOCK2_QUESTIONS,
];

function toDeconstructedQuestions(questions: Question[]): DeconstructedQuestion[] {
  return questions.map((q) => ({
    area: 'Diseño · Teoría e Historia del Diseño UCAB',
    tema: q.topic,
    tipo: 'opcion_multiple',
    pregunta: q.questionText,
    opciones: q.options.map((o) => o.text),
    correcta: q.options.find((o) => o.id === q.correctOptionId)?.text ?? q.options[0].text,
    justificacion: q.explanation,
  }));
}

// =====================================================================
// GUÍA DECONSTRUIDA EN 7 PILARES — LA EVOLUCIÓN DEL DISEÑO MODERNO (1890–1980)
// =====================================================================
export const MAFE_MODERN_DESIGN_HISTORY_GUIDE: DeconstructedAcademicGuide = {
  id: 'mafe-historia-diseno-moderno-1890-1980',
  userId: MAFE_PROFILE,
  sourceType: 'document',
  discipline: 'design',
  createdAt: '2026-12-06T00:00:00.000Z',
  guideMetadata: {
    title: 'La evolución del diseño moderno / 1890–1980 (Entreguerras, Guerra Fría & Glosario)',
    area: 'Diseño · Teoría e Historia del Diseño UCAB (Jaime Cruz)',
    summary:
      'Guía oficial completa de la Escuela de Arquitectura y Diseño UCAB. Recorre el nacimiento del diseño moderno entre 1890 y 1939 (Adolf Loos, Deutsche Werkbund, Taylorismo, Fordismo, Peter Behrens/AEG, De Stijl, VKhUTEMAS, Bauhaus) y la bipolaridad de la Guerra Fría 1945–1980 (Machine Art/IBM vs. URSS/VNIITE, Styling/Populuxe vs. 10 Principios de Dieter Rams, Planta Abierta, Estilo Suizo y Dior vs. Quant).',
  },

  // PILAR 1 — Marco teórico y fenómeno histórico
  phenomenonAndTheory: [
    '**BLOQUE I · EL NACIMIENTO DEL DISEÑO MODERNO EN ENTREGUERRAS (1890–1939)**',
    '• **Crisis del ornamento y ética material:** La producción artesanal biomórfica del *Art Nouveau* chocó con el costo industrial y el mercado masivo. **Adolf Loos** (*El ornamento es un delito*, 1908) postuló la *Sinceridad Material* (valor en veta de madera, cuero o mármol sin decoración postiza) y separó el arte provocador del diseño utilitario modesto. En 1907, la **Deutsche Werkbund** (Múnich) alió artistas, fabricantes y comerciantes para competir globalmente dignificando la fabricación en serie.',
    '• **Racionalización industrial y AEG:** En EE.UU., el **Taylorismo** (optimización biométrica de movimientos → cocinas mínimas) y el **Fordismo** (cadena móvil, piezas intercambiables, Ford Model T en 1908) redefinieron la manufactura. En Alemania, **Peter Behrens** en la **AEG (1907–1914)** unificó por primera vez Arquitectura (Fábrica de Turbinas 1909), Producto (hervidores octogonales de sólidos platónicos) y Comunicación (logotipos y catálogos).',
    '• **Tres vanguardias pedagógicas fundacionales:**',
    '  – **De Stijl (Países Bajos, 1917–1931):** reducción matemática ortogonal, primarios (rojo, amarillo, azul) y no-colores; escalable de la pintura de Mondrian y gráfica de Huszár a la Silla Roja y Azul (1918) y Casa Schröder (1924) de Rietveld.',
    '  – **VKhUTEMAS (URSS, 1920–1930):** constructivismo estatal soviético; Curso Propedéutico de 2 años con Gráfica (Rodchenko), Color (Popova/Vesnin), Volumen (Korolev) y Espacio (Ladovsky). Obras sociales: ropa *Prozodezhda* (Popova) y carteles *Lengiz* (Rodchenko/Stepanova).',
    '  – **La Bauhaus (Alemania, 1919–1933):** Walter Gropius (Weimar → Dessau). *Vorlehre* de medio año + 3 años de talleres para formar diseñadores de prototipos (mesas nido de Albers, tetera de Brandt, cuna de Keler, Silla Barcelona de Mies/Reich y *Ballet Triádico* de Schlemmer en 1922).',
    '',
    '**BLOQUE II · EL DISEÑO EN LA GUERRA FRÍA Y POSGUERRA (1945–1980)**',
    '• **Escenario bipolar:** De 1945–50 (Reconstrucción, funcionalidad) a 1950–60 (Boom Americano: Populuxe/Obsolescencia), 1960–70 (Revolución Pop) y 1970–80 (Postmodernidad). **EE.UU.** consolidó la estética corporativa (*Machine Art* MoMA 1934; *IBM RAMAC 305* 1956); la **URSS** contrapuso el funcionalismo estatal (Sputnik 1957, viviendas seriadas, *VNIITE*: Taxi experimental, radio *Saigak*).',
    '• **Consumo vs. Buen Diseño:** **Harley Earl** (General Motors) introdujo el *Styling* (pastel, cromo, aletas), el *Efecto Populuxe* (1954–1964) y la *Obsolescencia Programada*. **Dieter Rams** en **Braun** (SK4 «Ataúd de Blancanieves», radio T3) respondió con sus **10 Principios del Buen Diseño**, culminando en *«Weniger, aber besser»* (Menos, pero mejor).',
    '• **Interiorismo, Gráfica y Moda:** En interiores triunfó la *Planta Abierta* (George Nelson, Florence Knoll y el *Ideal Escandinavo*). En gráfica, el **Estilo Suizo** (*cuadrícula matemática* de Müller-Brockmann, *Helvetica/Univers*, fotografía objetiva, *Neue Grafik*, Vignelli en American Airlines). En moda, opulencia del **«New Look»** (Christian Dior, 1947: cintura avispa y 50 m de tela) frente a la **minifalda** contracultural (Mary Quant, 1965: silueta A-line geométrica).',
  ].join('\n'),

  // PILAR 2 — Glosario Oficial Completo (18 términos de la pág. 7)
  glossary: [
    { term: 'Art Nouveau', symbolOrUnit: 'Fin s. XIX', definition: 'Movimiento decorativo biomórfico inspirado en la naturaleza; entró en crisis frente a los costos industriales.' },
    { term: 'Ballet Triádico', symbolOrUnit: '1922', definition: 'Obra de Oskar Schlemmer en la Bauhaus con 12 bailes y 18 vestuarios geométricos sobre el espacio y la figura humana.' },
    { term: 'Bauhaus', symbolOrUnit: '1919–1933', definition: 'Escuela alemana fundada por Walter Gropius (Weimar/Dessau) que unió arte, arquitectura y manufactura de prototipos.' },
    { term: 'De Stijl', symbolOrUnit: '1917–1931', definition: 'Movimiento holandés centrado en líneas ortogonales, primarios puros (rojo, amarillo, azul) y no-colores (blanco, negro, gris).' },
    { term: 'Deutsche Werkbund', symbolOrUnit: 'Múnich, 1907', definition: 'Alianza entre artistas, arquitectos, fabricantes y comerciantes para elevar la exportación alemana y dignificar la serie.' },
    { term: 'Diseño Integral', symbolOrUnit: 'Concepto Clave', definition: 'Problema interconectado de cultura material, lógica industrial y pedagogía con ADN visual unificado en producto, espacio y comunicación.' },
    { term: 'Efecto Populuxe', symbolOrUnit: '1954–1964', definition: 'Lujo populista estadounidense basado en cromados, pastel y aletas masivas sobre bienes de consumo.' },
    { term: 'Estilo Tipográfico Internacional', symbolOrUnit: 'Estilo Suizo', definition: 'Corriente gráfica basada en retículas matemáticas, tipografía sans-serif (Helvetica/Univers) y fotografía objetiva.' },
    { term: 'Fordismo', symbolOrUnit: 'Model T, 1908', definition: 'Producción en masa mediante línea móvil continua y piezas intercambiables sobre un chasis único universal.' },
    { term: 'Machine Art', symbolOrUnit: 'MoMA, 1934', definition: 'Exposición en Nueva York que elevó rodamientos, resortes y hélices industriales a arte culto.' },
    { term: 'Obsolescencia Programada', symbolOrUnit: 'Marketing', definition: 'Estrategia comercial que fuerza la recompra anual cambiando solo la estética superficial del producto.' },
    { term: 'Planta Abierta (Open Plan)', symbolOrUnit: 'Años 50', definition: 'Modelo de interiorismo que elimina muros innecesarios integrando áreas sociales y privadas.' },
    { term: 'Prozodezhda', symbolOrUnit: 'VKhUTEMAS', definition: 'Vestuario funcional y geométrico para la clase obrera soviética proyectado por Liubov Popova.' },
    { term: 'Sinceridad Material', symbolOrUnit: 'Adolf Loos', definition: 'Principio ético de 1908: el valor del objeto reside en la calidad de su materia prima sin ornamentación postiza.' },
    { term: 'Styling', symbolOrUnit: 'Harley Earl / GM', definition: 'Rediseño cosmético de objetos industriales para estimular psicológicamente la compra como herramienta de marketing.' },
    { term: 'Taylorismo', symbolOrUnit: 'Eficiencia', definition: 'Gestión científica que optimiza biométricamente cada movimiento productivo; inspiró las cocinas mínimas.' },
    { term: 'VKhUTEMAS', symbolOrUnit: 'URSS, 1920–1930', definition: 'Talleres estatales en Moscú que unieron creación formal constructivista con producción industrial socialista.' },
    { term: 'Vorlehre', symbolOrUnit: 'Curso Básico', definition: 'Curso inicial obligatorio de 6 meses en la Bauhaus sobre materiales, herramientas y representación previa al taller.' },
  ],

  // PILAR 3 — Ejes comparativos y principios
  formulasAndStrategies: {
    coreFormulas: [
      {
        name: 'Fórmula de Identidad Corporativa Total (Peter Behrens · AEG)',
        latex: '$$\\text{Identidad AEG} = \\text{Arquitectura (Turbinas)} + \\text{Producto (Estandarizado)} + \\text{Comunicación (Gráfica)}$$',
        application: 'Modelo pionero de coherencia visual entre edificio fabril, objeto doméstico y papelería comercial.',
      },
      {
        name: 'Gramática del Estilo Tipográfico Internacional (Suizo)',
        latex: '$$\\text{Estilo Suizo} = \\text{Cuadrícula Matemática} + \\text{Sans-Serif (Helvetica/Univers)} + \\text{Fotografía Objetiva}$$',
        application: 'Alineación izquierda con bandera derecha para máxima legibilidad y neutralidad informativa.',
      },
      {
        name: 'Máxima #10 del Buen Diseño (Dieter Rams)',
        latex: '$$\\text{«Weniger, aber besser»} \\;\\equiv\\; \\text{Menos, pero mejor}$$',
        application: 'Eliminar ornamentos y funciones accesorias; oponerse al Styling y a la obsolescencia programada.',
      },
    ],
    mnemonicsAndPatterns: [
      'AEG (Behrens) = 3 patas: Arquitectura + Producto + Comunicación.',
      'De Stijl = 3 primarios (Rojo, Amarillo, Azul) + 3 no-colores (Blanco, Negro, Gris) + Ortogonales.',
      'VKhUTEMAS (4 ejes del Propedéutico) = Gráfica (Rodchenko) · Color (Popova/Vesnin) · Volumen (Korolev) · Espacio (Ladovsky).',
      'Guerra Fría en décadas: 45-50 Funcionalidad → 50-60 Populuxe → 60-70 Pop/Efímero → 70-80 Ironía Postmoderna.',
      'Moda bipolar: Dior 1947 (50 m tela, corsé, nostalgia) vs. Quant 1965 (A-line mínima, Londres, píldora y juventud).',
    ],
  },

  // PILAR 4 — Casos comparativos resueltos
  stepByStepExamples: [
    {
      title: 'Comparativa de examen: Styling (General Motors) vs. Buen Diseño (Dieter Rams / Braun)',
      problemStatement:
        'Un parcial pide contrastar la filosofía proyectual del sector automotriz estadounidense de los años 50 con la respuesta industrial de Alemania Occidental.',
      deductiveSteps: [
        '1. EE.UU. (Harley Earl en GM): aplica el Styling (colores pastel, cromo masivo, aletas de tiburón) generando el Efecto Populuxe (1954–64) y la Obsolescencia Programada.',
        '2. Alemania (Dieter Rams en Braun): formula 10 principios éticos (Innovador, Útil, Estético, Comprensible, Discreto, Honesto, Duradero, Minucioso, Ecológico y Menos/Mejor).',
        '3. Evidencia material: frente al reemplazo anual estadounidense, el Braun SK4 («Ataúd de Blancanieves») y la radio T3 permanecen atemporales.',
      ],
      finalResult: 'Styling busca renovar superficialmente el deseo anual; Rams busca herramientas discretas, honestas y duraderas.',
    },
    {
      title: 'Comparativa de escuelas pioneras: Bauhaus vs. VKhUTEMAS vs. De Stijl',
      problemStatement:
        'Distingue rápidamente la filosofía y el legado global de cada vanguardia de entreguerras sin mezclar nombres ni obras.',
      deductiveSteps: [
        '1. Bauhaus (1919–33, Gropius): síntesis racionalista para prototipos; Vorlehre (6 meses); obras de Albers, Brandt, Keler, Mies/Reich y Schlemmer.',
        '2. VKhUTEMAS (1920–30, Moscú): utilitarismo social estatal; Curso Propedéutico de 2 años en 4 ejes; Prozodezhda (Popova) y afiches Lengiz (Rodchenko/Stepanova).',
        '3. De Stijl (1917–31, Holanda): armonía matemática ortogonal escalable de Mondrian y Huszár a la Casa Schröder de Rietveld.',
      ],
      finalResult: 'Cada escuela aportó una pieza del diseño moderno: prototipo industrial (Bauhaus), pedagogía estatal (VKhUTEMAS) y sistema escalable (De Stijl).',
    },
  ],

  // PILAR 5 — Trampas frecuentes
  commonErrorsAlerts: [
    {
      trap: '**Trampa 1:** atribuir el *Vorlehre* (6 meses) a VKhUTEMAS o el Curso Propedéutico de 2 años a la Bauhaus.',
      correction: 'En la **Bauhaus** el *Vorlehre* dura **medio año** (previo a 3 años de talleres). En **VKhUTEMAS** el Curso Propedéutico dura **2 años** (Gráfica, Color, Volumen, Espacio).',
    },
    {
      trap: '**Trampa 2:** confundir *Machine Art* (1934) con el *Efecto Populuxe* (1954–1964).',
      correction: '*Machine Art* (MoMA 1934) exaltaba la precisión geométrica limpia de piezas técnicas como arte; *Populuxe* y *Styling* (años 50) apostaron por el lujo cromado superficial.',
    },
    {
      trap: '**Trampa 3:** olvidar que para Adolf Loos el arte y el diseño tienen deberes opuestos.',
      correction: 'Para Loos, el arte **provoca e incomoda**; el diseño utilitario debe ser **modesto, conservador y tranquilizador**.',
    },
  ],

  // PILAR 6 — Active Recall & Cornell
  studyTechniquesHub: {
    activeRecallFlashcards: [
      { front: '¿Qué ensayo publicó Adolf Loos en 1908 y qué principio postuló?', back: '«El ornamento es un delito» (en Los superfluos); postuló la Sinceridad Material.' },
      { front: '¿Qué tres áreas unificó Peter Behrens en la AEG (1907–1914)?', back: 'Arquitectura (Fábrica de Turbinas 1909), Producto (hervidores octogonales) y Comunicación (logotipos y catálogos).' },
      { front: '¿Cómo se llamaba el vestuario obrero diseñado por Liubov Popova en VKhUTEMAS?', back: 'Prozodezhda.' },
      { front: '¿Qué obras emblemáticas representan la Bauhaus en metal, mobiliario y escena?', back: 'Tetera (Brandt), Mesas nido (Albers), Cuna (Keler), Silla Barcelona (Mies y Lilly Reich) y Ballet Triádico (Schlemmer, 1922).' },
      { front: '¿Por qué llamaron «Ataúd de Blancanieves» al tocadiscos Braun SK4 de Dieter Rams?', back: 'Por su cubierta de plástico transparente sobre un chasis geométrico puro en metal blanco y madera.' },
      { front: 'Nombra los 3 pilares del Estilo Tipográfico Internacional (Suizo)', back: 'Cuadrícula matemática (Müller-Brockmann), tipografía Sans-Serif (Helvetica/Univers alineada a la izquierda) y Fotografía Objetiva.' },
    ],
    cornellSynthesis: {
      cues: [
        'Crisis 1890–1914 (Loos, Werkbund, Behrens)',
        'Producción EEUU (Taylor vs. Ford)',
        '3 Escuelas (De Stijl, VKhUTEMAS, Bauhaus)',
        'Bipolaridad 1945–1980 (EE.UU. vs. URSS)',
        'Styling/Populuxe vs. Dieter Rams (10 Principios)',
        'Interiorismo, Estilo Suizo y Moda',
      ],
      notes: [
        'Sinceridad material y rechazo al artificio artesanal del Art Nouveau; Alemania alía industria y forma (Werkbund 1907, AEG 1907–14).',
        'Taylorismo mide movimientos obreros (cocinas mínimas); Fordismo estandariza ensamblaje y chasis único (Model T 1908).',
        'De Stijl (ortogonal/primarios), VKhUTEMAS (Propedéutico 2 años, Estado socialista) y Bauhaus (Vorlehre 6 meses, prototipos).',
        'EE.UU.: Machine Art (1934), IBM RAMAC 305 (1956), Styling de Harley Earl y Populuxe. URSS: Sputnik (1957), vivienda seriada y VNIITE.',
        'Dieter Rams en Braun responde con «Weniger, aber besser» (duradero, discreto, honesto y ecológico).',
        'Interiorismo de Planta Abierta (Nelson, Knoll, Escandinavo); Estilo Suizo (Müller-Brockmann, Vignelli); Dior 1947 vs. Quant 1965.',
      ],
      summary:
        'Entre 1890 y 1980 el diseño pasó de cuestionar moralmente el ornamento artesanal (Loos) e institucionalizar la pedagogía industrial (Bauhaus, VKhUTEMAS, De Stijl) a dividirse en la Guerra Fría entre el consumo superficial (Styling/Populuxe), la ética sobria (Rams), los sistemas reticular-corporativos (Estilo Suizo) y la ruptura juvenil (Quant/Pop).',
    },
    conceptMapNodes: [
      'LA EVOLUCIÓN DEL DISEÑO MODERNO (1890–1980)',
      '├── BLOQUE I · Entreguerras (1890–1939)',
      '│   ├── Ética Material → Adolf Loos (1908) · Deutsche Werkbund (1907)',
      '│   ├── Industria → Taylorismo · Fordismo (1908) · Behrens / AEG (1907–14)',
      '│   └── Escuelas → De Stijl (1917–31) · VKhUTEMAS (1920–30) · Bauhaus (1919–33)',
      '└── BLOQUE II · Posguerra y Guerra Fría (1945–1980)',
      '    ├── Geopolítica → EE.UU. (Machine Art, IBM RAMAC 305) vs. URSS (Sputnik, VNIITE)',
      '    ├── Producto → Styling / Populuxe / Obsolescencia vs. Dieter Rams / Braun (SK4, T3)',
      '    └── Espacio / Gráfica / Moda → Planta Abierta (Nelson, Knoll) · Estilo Suizo · Dior vs. Quant',
    ].join('\n'),
  },

  // PILAR 7 — Autoevaluación completa (35 preguntas fieles al PDF)
  generatedQuestions: toDeconstructedQuestions(MODERN_DESIGN_HISTORY_QUESTIONS),
};

