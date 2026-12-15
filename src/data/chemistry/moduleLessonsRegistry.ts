/**
 * @file moduleLessonsRegistry.ts
 * @description Guías descriptivas progresivas y ejemplos resueltos paso a paso para cada módulo
 * de Principios de Química I (M1, M2A, M3, M4, M5, M6, M7, M8). Alimenta a `<RichModuleLearnView />`
 * con matrices comparativas, reglas, trampas de examen y salto directo a los entrenadores.
 */

import type { ChemistryModuleId } from '../../engines/chemistry/core/types';

export interface WorkedExampleSpec {
  id: string;
  title: string;
  formulaOrExpression: string;
  steps: string[];
  takeaway: string;
  lawId: string;
}

export interface ModuleLessonChapter {
  id: string;
  badge: string;
  title: string;
  summary: string;
  coreConcept: string;
  keyFormulas: string[];
  comparisonTable: {
    headers: string[];
    rows: string[][];
  };
  workedExamples: WorkedExampleSpec[];
  examTraps: string[];
  practiceCanvasId: string;
  practiceButtonLabel: string;
}

export const MODULE_LESSONS_REGISTRY: Readonly<
  Partial<Record<ChemistryModuleId, readonly ModuleLessonChapter[]>>
> = {
  m1_measurements: [
    {
      id: 'm1-ch1',
      badge: 'Bloque 1',
      title: 'Materia, Propiedades y Cifras Significativas',
      summary: 'Distinción entre sustancias/mezclas, propiedades intensivas vs extensivas y reglas exactas de ceros.',
      coreConcept:
        'Las propiedades intensivas (densidad, punto de ebullición, temperatura) no dependen de cuánta muestra tomes; las extensivas (masa, volumen) sí. Toda medición experimental comunica su precisión a través de sus cifras significativas (CS): los ceros a la izquierda solo posicionan la coma y nunca cuentan, los cautivos siempre cuentan y los finales solo si existe punto decimal explícito.',
      keyFormulas: [
        '0.004050 → 4 CS (4, 0 cautivo, 5, 0 final decimal)',
        '1200 → 2 CS (ambigüedad sin punto) | 1200. → 4 CS',
        'Notación científica: a × 10ⁿ (solo cuenta la mantisa a)',
      ],
      comparisonTable: {
        headers: ['Tipo de cero / ejemplo', 'Ejemplo', '¿Es significativo?', 'Razón física'],
        rows: [
          ['Ceros a la izquierda', '0.0045', 'No (2 CS)', 'Solo ubican el punto decimal (4.5×10⁻³)'],
          ['Cero cautivo', '1008', 'Sí (4 CS)', 'Está atrapado entre dígitos no nulos'],
          ['Cero final con decimal', '25.00', 'Sí (4 CS)', 'Certifica precisión instrumental hasta centésimas'],
          ['Cero final sin decimal', '4500', 'No por defecto (2 CS)', 'Se reescribe como 4.5×10³ o 4.50×10³'],
        ],
      },
      workedExamples: [
        {
          id: 'm1-ex1',
          title: 'Conteo preciso en 0.004050 g',
          formulaOrExpression: '0.004050',
          steps: [
            'Descartamos los tres ceros iniciales (0.00) porque solo fijan la magnitud 10⁻³.',
            'El primer dígito significativo es 4.',
            'El 0 entre 4 y 5 es cautivo → significativo.',
            'El 0 final aparece después del punto decimal → significativo. Total: 4 CS.',
          ],
          takeaway: 'En notación científica equivale a 4.050×10⁻³, revelando de inmediato sus 4 CS.',
          lawId: 'sig_figs_rules',
        },
        {
          id: 'm1-ex2',
          title: 'Densidad de muestra partida a la mitad',
          formulaOrExpression: 'ρ = m / V',
          steps: [
            'Un bloque de aluminio de 27.0 g ocupa 10.0 cm³ → ρ = 27.0 / 10.0 = 2.70 g/cm³.',
            'Si cortas la mitad (13.5 g en 5.0 cm³), masa y volumen caen por igual: ρ = 2.70 g/cm³.',
          ],
          takeaway: 'La densidad es una propiedad intensiva característica de la sustancia a T constante.',
          lawId: 'density_intensive_property',
        },
      ],
      examTraps: [
        'Contar los ceros iniciales en 0.004050 como si aportaran precisión.',
        'Creer que al duplicar el volumen de agua pura se duplica su densidad.',
      ],
      practiceCanvasId: 'sigfigs',
      practiceButtonLabel: 'Practicar en Inspector de Cifras Significativas',
    },
    {
      id: 'm1-ch2',
      badge: 'Bloque 2',
      title: 'Propagación de Incertidumbre y Redondeo',
      summary: 'Regla de decimales en suma/resta frente a regla de CS en multiplicación/división.',
      coreConcept:
        'Al combinar mediciones experimentales nunca redondees los pasos intermedios. Al finalizar: en sumas y restas manda el término con MENOR número de decimales; en multiplicaciones y divisiones manda el factor con MENOR número de cifras significativas.',
      keyFormulas: [
        'Suma/Resta: min(decimales de los operandos)',
        'Multiplicación/División: min(CS de los factores)',
        'Números exactos (conversiones 1 kg = 1000 g, conteos): infinitas CS',
      ],
      comparisonTable: {
        headers: ['Operación', 'Ejemplo bruto', 'Criterio dominante', 'Resultado correcto'],
        rows: [
          ['Suma', '12.11 + 18.0 = 30.11', 'Mínimo de decimales (1 dec.)', '30.1'],
          ['Resta', '102.50 − 1.2 = 101.30', 'Mínimo de decimales (1 dec.)', '101.3'],
          ['Producto', '4.56 × 1.4 = 6.384', 'Mínimo de CS (2 CS)', '6.4'],
          ['Cociente', '25.0 ÷ 3.200 = 7.8125', 'Mínimo de CS (3 CS)', '7.81'],
        ],
      },
      workedExamples: [
        {
          id: 'm1-ex3',
          title: 'Operación mixta con factor de conversión exacto',
          formulaOrExpression: '(12.11 × 1.5) = 18.165 → 18',
          steps: [
            '12.11 tiene 4 CS; 1.5 tiene 2 CS.',
            'El resultado bruto es 18.165.',
            'Como es multiplicación, conservamos 2 CS → 18 (¡no 18.2!).',
          ],
          takeaway: 'No apliques la regla de decimales (18.2) cuando la operación principal es un producto.',
          lawId: 'rounding_add_vs_mul',
        },
      ],
      examTraps: [
        'Limitar el redondeo de un producto usando un factor de conversión exacto (ej. 1000 g/kg).',
        'Confundir decimales (suma/resta) con cifras significativas totales (producto/cociente).',
      ],
      practiceCanvasId: 'sigfigs',
      practiceButtonLabel: 'Practicar Redondeo Mixto',
    },
    {
      id: 'm1-ch3',
      badge: 'Bloque 3',
      title: 'Análisis Dimensional y Escalas de Temperatura',
      summary: 'Cancelación algebraica de factores unitarios, potencias cúbicas (cm³ → m³) y Kelvin.',
      coreConcept:
        'Cada conversión es una multiplicación por 1 escrita de modo que la unidad vieja quede en posición opuesta (numerador vs denominador) y se cancele. Al convertir áreas o volúmenes debes elevar también el factor numérico al cuadrado o al cubo: 1 m = 100 cm implica 1 m³ = 10⁶ cm³.',
      keyFormulas: [
        'T(K) = T(°C) + 273.15',
        'T(°F) = 9/5 · T(°C) + 32',
        '1 m³ = (100 cm)³ = 10⁶ cm³ = 1000 L',
      ],
      comparisonTable: {
        headers: ['Conversión', 'Factor correcto', 'Factor trampa invertido'],
        rows: [
          ['g → kg', '1 kg / 1000 g', '1000 g / 1 kg'],
          ['cm³ (denom.) → m³', '10⁶ cm³ / 1 m³', '100 cm³ / 1 m³ (¡sin elevar al cubo!)'],
          ['nm → m', '10⁻⁹ m / 1 nm', '10⁹ m / 1 nm'],
        ],
      },
      workedExamples: [
        {
          id: 'm1-ex4',
          title: 'Conversión de densidad del mercurio',
          formulaOrExpression: '13.6 g/cm³ → 13 600 kg/m³',
          steps: [
            '13.6 g/cm³ × (1 kg / 1000 g) cancela gramos.',
            '× (10⁶ cm³ / 1 m³) cancela cm³ del denominador.',
            '13.6 × 10⁶ / 10³ = 13.6 × 10³ = 13 600 kg/m³.',
          ],
          takeaway: 'Cualquier densidad en g/cm³ equivale a multiplicar por 1000 para pasar a kg/m³.',
          lawId: 'dimensional_cancellation',
        },
      ],
      examTraps: [
        'Convertir cm³ a m³ multiplicando por 100 en lugar de 10⁶.',
        'Invertir la fracción unitaria multiplicando por 1000 en lugar de dividir.',
      ],
      practiceCanvasId: 'dimensional',
      practiceButtonLabel: 'Abrir Constructor Dimensional',
    },
  ],

  m2a_atoms_ponderal: [
    {
      id: 'm2a-ch1',
      badge: 'Bloque 1',
      title: 'Estructura Atómica, Isótopos e Iones',
      summary: 'Relaciones exactas entre número atómico Z, número másico A, protones, neutrones y carga.',
      coreConcept:
        'Un átomo queda definido por Z (número de protones en el núcleo). Dos átomos con igual Z y distinto número de neutrones n⁰ son isótopos (cambia A = p⁺ + n⁰, pero conservan su comportamiento químico). Al ganar o perder electrones cambia la carga neta q = p⁺ − e⁻.',
      keyFormulas: [
        'Z = número de protones (p⁺)',
        'A = p⁺ + n⁰ ⇒ n⁰ = A − Z',
        'Carga q = Z − e⁻ ⇒ e⁻ = Z − q',
      ],
      comparisonTable: {
        headers: ['Especie', 'Z', 'A', 'p⁺', 'n⁰', 'e⁻'],
        rows: [
          ['⁵⁶₂₆Fe²⁺', '26', '56', '26', '30', '24'],
          ['³⁵₁₇Cl⁻', '17', '35', '17', '18', '18'],
          ['¹⁴₆C', '6', '14', '6', '8', '6'],
          ['²⁷₁₃Al³⁺', '13', '27', '13', '14', '10'],
        ],
      },
      workedExamples: [
        {
          id: 'm2a-ex1',
          title: 'Inventario completo de ⁵⁶₂₆Fe²⁺',
          formulaOrExpression: 'Fe (Z=26, A=56, q=+2)',
          steps: [
            'Protones p⁺ = Z = 26.',
            'Neutrones n⁰ = 56 − 26 = 30.',
            'Electrones e⁻ = 26 − (+2) = 24 (un catión +2 perdió 2 electrones).',
          ],
          takeaway: 'Cargas positivas significan DÉFICIT de electrones; cargas negativas significan EXCESO.',
          lawId: 'atomic_number_isotopes',
        },
      ],
      examTraps: [
        'Sumar 26 + 2 = 28 e⁻ en Fe²⁺ en lugar de restar.',
        'Confundir el número másico A (56) con la cantidad de neutrones (30).',
      ],
      practiceCanvasId: 'isotopes',
      practiceButtonLabel: 'Practicar Isótopos con Overlay Nuclear',
    },
    {
      id: 'm2a-ch2',
      badge: 'Bloque 2',
      title: 'Leyes Ponderales Clásicas',
      summary: 'Conservación de Lavoisier, Proporciones Definidas de Proust y Proporciones Múltiples de Dalton.',
      coreConcept:
        'Las tres leyes ponderales fundaron la teoría atómica moderna: Lavoisier garantiza masa total invariante en sistemas cerrados; Proust demuestra que un compuesto puro siempre mantiene su composición porcentual fija; Dalton explica por qué dos elementos que forman distintos compuestos (CO vs CO₂) lo hacen en razones enteras sencillas.',
      keyFormulas: [
        'Lavoisier: Σ m(reactivos) = Σ m(productos)',
        'Proust: m_A / m_B = constante para un mismo compuesto',
        'Dalton: razón (m_B/m_A)₁ / (m_B/m_A)₂ = n / d entero',
      ],
      comparisonTable: {
        headers: ['Ley', 'Autor', 'Cuántos compuestos compara', 'Criterio clave'],
        rows: [
          ['Conservación de masa', 'Lavoisier', 'Reacción química cerrada', 'Suma reactivos = suma productos'],
          ['Proporciones definidas', 'Proust', '1 mismo compuesto (varias muestras)', 'Misma razón en masa (%) siempre'],
          ['Proporciones múltiples', 'Dalton', '2+ compuestos distintos de iguales elementos', 'Masa B fija por 1 g de A da enteros (1:2, 2:3)'],
        ],
      },
      workedExamples: [
        {
          id: 'm2a-ex2',
          title: 'Proporciones múltiples entre H₂O y H₂O₂',
          formulaOrExpression: 'H2O vs H2O2',
          steps: [
            'En H₂O se combinan 8.00 g de O por cada 1.00 g de H.',
            'En H₂O₂ se combinan 16.00 g de O por cada 1.00 g de H.',
            'Cociente = 16.00 / 8.00 = 2 : 1 (razón entera sencilla de Dalton).',
          ],
          takeaway: 'Fija primero la masa de un elemento antes de dividir las masas del segundo.',
          lawId: 'dalton_multiple_proportions',
        },
      ],
      examTraps: [
        'Confundir la ley de Proust (un compuesto) con la de Dalton (dos compuestos distintos).',
      ],
      practiceCanvasId: 'ponderal',
      practiceButtonLabel: 'Resolver Leyes Ponderales',
    },
    {
      id: 'm2a-ch3',
      badge: 'Bloque 3',
      title: 'Mol, Avogadro y Fórmula Empírica / Molecular',
      summary: 'De composición centesimal en gramos a razón molar mínima entera y fórmula real.',
      coreConcept:
        'Como átomos distintos pesan distinto, jamás compares porcentajes en masa directamente. Asume 100 g de muestra, divide cada masa entre su masa atómica para obtener moles, divide todo entre el menor número de moles y multiplica si queda un decimal característico (.5 × 2, .33 × 3). Finalmente n = M_molar / M_empírica.',
      keyFormulas: [
        'n(mol) = masa (g) / Masa Molar (g/mol)',
        'N(entidades) = n · N_A (6.022×10²³ mol⁻¹)',
        'Fórmula Molecular = n × Fórmula Empírica',
      ],
      comparisonTable: {
        headers: ['Decimal tras dividir por el menor', 'Multiplicar toda la fórmula por', 'Ejemplo real'],
        rows: [
          ['≈ .00 (ej. 1.00, 2.00)', '× 1', 'CH₂O'],
          ['≈ .50 (ej. 1.00 : 2.50)', '× 2', 'P₂O₅ (P₄O₁₀ molecular)'],
          ['≈ .33 o .67', '× 3', 'Fe₃O₄'],
          ['≈ .25 o .75', '× 4', 'C₄H₉'],
        ],
      },
      workedExamples: [
        {
          id: 'm2a-ex3',
          title: 'Deducción de Glucosa (M = 180.16 g/mol)',
          formulaOrExpression: 'CH2O → C6H12O6',
          steps: [
            '40.0 g C / 12.011 = 3.33 mol; 6.7 g H / 1.008 = 6.65 mol; 53.3 g O / 15.999 = 3.33 mol.',
            'Dividimos entre 3.33 → C₁H₂O₁ (Empírica = CH₂O, M_emp = 30.03 g/mol).',
            'n = 180.16 / 30.03 = 6 → Fórmula molecular C₆H₁₂O₆.',
          ],
          takeaway: 'La masa molar experimental distingue compuestos con idéntica fórmula empírica (ej. CH₂O vs C₆H₁₂O₆).',
          lawId: 'avogadro_mole_empirical',
        },
      ],
      examTraps: [
        'Redondear 2.50 a 3 en lugar de multiplicar ambos subíndices por 2.',
      ],
      practiceCanvasId: 'ponderal',
      practiceButtonLabel: 'Practicar Fórmula Empírica y Molecular',
    },
  ],

  m3_quantum: [
    {
      id: 'm3-ch1',
      badge: 'Bloque 1',
      title: 'Cuantización, Efecto Fotoeléctrico, Bohr y De Broglie',
      summary: 'Ecuaciones de radiación electromagnética, transiciones atómicas y dualidad onda-partícula.',
      coreConcept:
        'La energía radiante viaja en paquetes discretos E = hν = hc/λ. En el efecto fotoeléctrico cada fotón interactúa 1 a 1 con un electrón: debe superar la función trabajo W para arrancarlo y darle energía cinética KEmax. Bohr explica las líneas espectrales del H mediante saltos discretos entre niveles n, mientras De Broglie y Heisenberg fijan el límite ondulatorio de la materia.',
      keyFormulas: [
        'c = λ · ν  |  E = hν = hc/λ',
        'Efecto fotoeléctrico: hν = W + KEmax',
        'Bohr: ΔE = R_H · (1/nᵢ² − 1/n_f²)',
        'De Broglie: λ = h / (m · v)  |  Heisenberg: Δx · Δp ≥ h / (4π)',
      ],
      comparisonTable: {
        headers: ['Fenómeno', 'Ecuación', 'Unidad crítica de parcial'],
        rows: [
          ['Fotón Planck', 'E = hc/λ', 'λ debe convertirse de nm a m (×10⁻⁹)'],
          ['Fotoeléctrico', 'KE = hc/λ − W', 'Convertir W de eV a J (×1.602×10⁻¹⁹)'],
          ['Bohr emisión vs absorción', 'ΔE = R_H(1/nᵢ² − 1/n_f²)', 'n_f < nᵢ ⇒ ΔE < 0 (emisión); n_f > nᵢ ⇒ ΔE > 0'],
          ['De Broglie', 'λ = h/(mv)', 'Masa m obligatoria en kg (nunca en g)'],
        ],
      },
      workedExamples: [
        {
          id: 'm3-ex1',
          title: 'Transición de Balmer n=4 → n=2 en H',
          formulaOrExpression: 'ΔE = -4.09×10⁻¹⁹ J',
          steps: [
            'Como n_f = 2 < nᵢ = 4, el electrón desciende liberando energía (emisión).',
            'ΔE = 2.180×10⁻¹⁸ · (1/16 − 1/4) = 2.180×10⁻¹⁸ · (−3/16) = −4.087×10⁻¹⁹ J.',
            'Para hallar λ del fotón emitido se usa |ΔE| = hc/λ → λ ≈ 486 nm (azul-cian).',
          ],
          takeaway: 'El signo de ΔE indica emisión (−) o absorción (+); la longitud de onda siempre es positiva.',
          lawId: 'bohr_transitions',
        },
      ],
      examTraps: [
        'Sustituir λ en nanómetros sin multiplicar por 10⁻⁹.',
        'Dejar la masa del electrón o partícula en gramos en lugar de kilogramos en De Broglie.',
      ],
      practiceCanvasId: 'quantum_math',
      practiceButtonLabel: 'Resolver Ecuaciones Cuánticas',
    },
    {
      id: 'm3-ch2',
      badge: 'Bloque 2',
      title: 'Los 4 Números Cuánticos y Restricciones',
      summary: 'Significado geométrico de (n, ℓ, mℓ, ms), cuartetos imposibles y conteo por restricción.',
      coreConcept:
        'Cada electrón queda descrito por cuatro coordenadas cuantizadas: n ≥ 1 (capa/tamaño), 0 ≤ ℓ ≤ n−1 (subnivel/forma: s=0, p=1, d=2, f=3), −ℓ ≤ mℓ ≤ +ℓ (orientación espacial, 2ℓ+1 orbitales) y ms = ±1/2 (espín intrínseco).',
      keyFormulas: [
        'Subniveles en nivel n: exactamente n (ℓ = 0..n−1)',
        'Orbitales por subnivel: 2ℓ + 1 | Máx. e⁻ por nivel n: 2n²',
        'Pauli: máximo 2 e⁻ por orbital (espines antiparalelos ↑↓)',
      ],
      comparisonTable: {
        headers: ['Subnivel', 'ℓ', 'Valores mℓ', 'Orbitales', 'Capacidad máx.'],
        rows: [
          ['s', '0', '0', '1', '2 e⁻'],
          ['p', '1', '−1, 0, +1', '3', '6 e⁻'],
          ['d', '2', '−2, −1, 0, +1, +2', '5', '10 e⁻'],
          ['f', '3', '−3, −2, −1, 0, +1, +2, +3', '7', '14 e⁻'],
        ],
      },
      workedExamples: [
        {
          id: 'm3-ex2',
          title: '¿Cuántos e⁻ comparten n = 4 y mℓ = +1?',
          formulaOrExpression: 'n=4, mℓ=+1 → 6 e⁻',
          steps: [
            'En n = 4 existen ℓ = 0 (4s), 1 (4p), 2 (4d) y 3 (4f).',
            '4s (ℓ=0) solo admite mℓ=0 (descartado).',
            '4p, 4d y 4f incluyen cada uno un orbital con mℓ = +1 (3 orbitales).',
            '3 orbitales × 2 espines (+1/2 y −1/2) = 6 electrones como máximo.',
          ],
          takeaway: 'Siempre lista qué valores de ℓ alcanzan el mℓ pedido antes de multiplicar por 2 espines.',
          lawId: 'pauli_exclusion',
        },
      ],
      examTraps: [
        'Aceptar cuartetos como (2, 2, 0, +1/2): no existe 2d porque ℓ debe ser < n.',
      ],
      practiceCanvasId: 'quantum_tuples',
      practiceButtonLabel: 'Practicar Números Cuánticos',
    },
    {
      id: 'm3-ch3',
      badge: 'Bloque 3',
      title: 'Aufbau, Hund, Anomalías Cr/Cu y Cationes 3d',
      summary: 'Diagramas orbitales, estabilización d⁵/d¹⁰ y extracción prioritaria de electrones ns.',
      coreConcept:
        'Para átomos basales se llena según Moeller/Aufbau respetando Pauli y la Regla de Hund (un electrón ↑ en cada orbital degenerado antes de aparear). En Cr, Cu, Mo, Ag y Au un electrón ns salta a (n−1)d para lograr subniveles semillenos (d⁵) o llenos (d¹⁰). Al formar cationes de transición SIEMPRE salen primero los electrones ns (4s antes que 3d).',
      keyFormulas: [
        'Cr (Z=24): [Ar] 4s¹ 3d⁵  |  Cu (Z=29): [Ar] 4s¹ 3d¹⁰',
        'Fe ([Ar] 4s² 3d⁶) → Fe²⁺ ([Ar] 3d⁶) → Fe³⁺ ([Ar] 3d⁵)',
        'Cu ([Ar] 4s¹ 3d¹⁰) → Cu⁺ ([Ar] 3d¹⁰) → Cu²⁺ ([Ar] 3d⁹)',
      ],
      comparisonTable: {
        headers: ['Especie', 'Configuración real', 'Error común de examen'],
        rows: [
          ['Cr (neutro)', '[Ar] 4s¹ 3d⁵', '[Ar] 4s² 3d⁴ (ignora anomalía d⁵)'],
          ['Cu (neutro)', '[Ar] 4s¹ 3d¹⁰', '[Ar] 4s² 3d⁹ (ignora anomalía d¹⁰)'],
          ['Fe²⁺', '[Ar] 3d⁶', '[Ar] 4s² 3d⁴ (arranca 3d antes que 4s)'],
          ['Cr³⁺', '[Ar] 3d³', '[Ar] 4s¹ 3d²'],
        ],
      },
      workedExamples: [
        {
          id: 'm3-ex3',
          title: 'Configuración de Fe²⁺ vs Fe³⁺',
          formulaOrExpression: 'Fe²⁺ = [Ar] 3d⁶',
          steps: [
            'Fe neutro (Z=26): [Ar] 4s² 3d⁶.',
            'Para formar Fe²⁺ se retiran primero los 2 e⁻ de n=4 (orbital 4s) → [Ar] 3d⁶.',
            'Para Fe³⁺ se extrae un 3er electrón de 3d → [Ar] 3d⁵ (5 electrones desapareados muy estables).',
          ],
          takeaway: 'En cationes d, vacía siempre 4s antes de tocar un solo electrón 3d.',
          lawId: 'transition_cation_4s_loss',
        },
      ],
      examTraps: [
        'Quitar electrones del subnivel 3d en lugar de 4s al ionizar Fe, Mn, Cu o Cr.',
        'Aparear electrones en 2pₓ dejando vacío 2pz (violación de Hund).',
      ],
      practiceCanvasId: 'orbital_boxes',
      practiceButtonLabel: 'Abrir Lienzo de Cajas Orbitales',
    },
  ],

  m4_periodic: [
    {
      id: 'm4-ch1',
      badge: 'Bloque 1',
      title: 'Carga Nuclear Efectiva (Zef) y Radios',
      summary: 'Contracción horizontal por Zef creciente, crecimiento vertical por capa n y radios iónicos.',
      coreConcept:
        'Un electrón de valencia no siente la carga total +Z del núcleo porque las capas internas apantallan (Zef = Z − σ). Al avanzar a la derecha en un periodo, Z suma protones pero los nuevos electrones van a la misma capa apantallando poco → Zef crece y el radio atómico se encoge. Los cationes son siempre mucho menores que su átomo neutro y los aniones mayores.',
      keyFormulas: [
        'Zef = Z − σ (apantallamiento)',
        'Radio atómico: crece hacia abajo (↑n) y hacia la izquierda (↓Zef)',
        'Serie isoelectrónica (O²⁻ > F⁻ > Na⁺ > Mg²⁺): menor Z tiene mayor radio',
      ],
      comparisonTable: {
        headers: ['Especie', 'Radio experimental (pm)', 'Explicación física'],
        rows: [
          ['Li → F (Periodo 2)', '167 pm → 42 pm', 'Misma capa n=2 con Zef en aumento continuo'],
          ['F → I (Grupo 17)', '42 pm → 115 pm', 'Aumenta n=2 → 5 (capas externas más alejadas)'],
          ['Fe → Fe²⁺ → Fe³⁺', 'Decrece fuertemente', 'Se pierde capa 4s y queda igual Z atrayendo menos e⁻'],
        ],
      },
      workedExamples: [
        {
          id: 'm4-ex1',
          title: 'Ordenamiento de serie isoelectrónica de 10 e⁻',
          formulaOrExpression: 'Mg²⁺ < Na⁺ < Ne < F⁻ < O²⁻',
          steps: [
            'Todas las especies tienen exactamente 10 electrones ([Ne]).',
            'A mayor carga nuclear Z (Mg=12 vs O=8), mayor atracción sobre los mismos 10 electrones.',
            'Por tanto Mg²⁺ es el más pequeño y O²⁻ el más expandido.',
          ],
          takeaway: 'En iones isoelectrónicos, gana en tamaño el que tenga MENOR número atómico Z.',
          lawId: 'effective_nuclear_charge',
        },
      ],
      examTraps: [
        'Pensar que añadir electrones dentro de un mismo periodo aumenta el radio atómico.',
      ],
      practiceCanvasId: 'periodic_board',
      practiceButtonLabel: 'Practicar Ordenamiento Periódico',
    },
    {
      id: 'm4-ch2',
      badge: 'Bloque 2',
      title: 'Energías de Ionización Sucesivas e Inversiones',
      summary: 'Inversiones cuánticas reales en IE₁ (Be > B, N > O) y saltos bruscos de capa interna en IE₂.',
      coreConcept:
        'IE₁ crece de izquierda a derecha pero presenta dos quiebres famosos explicados por orbitales: el Grupo 2 (s²) supera al Grupo 13 (p¹, más apantallado y alejado) y el Grupo 15 (p³ semilleno) supera al Grupo 16 (p⁴, donde el cuarto electrón sufre repulsión al aparearse). En IE₂ se ioniza al catión M⁺: si M⁺ ya tiene gas noble (Na⁺, K⁺) o capa 3d¹⁰ llena (Cu⁺), IE₂ se dispara.',
      keyFormulas: [
        'Inversiones Periodo 2: Be (899) > B (801)  |  N (1402) > O (1314) kJ/mol',
        'Inversiones Periodo 3: Mg (738) > Al (578)  |  P (1012) > S (1000) kJ/mol',
        'Serie clásica IE₂: Ca (1145) < Sc (1235) < Cu (1958) < Br (2103) < Kr (2350)',
      ],
      comparisonTable: {
        headers: ['Comparación', 'Valor IE₁ / IE₂ (kJ/mol)', 'Razón cuántica'],
        rows: [
          ['Be vs B (IE₁)', '899 vs 801', '2p¹ del B está más apantallado que 2s² del Be'],
          ['N vs O (IE₁)', '1402 vs 1314', '2p⁴ del O introduce repulsión de par en el mismo orbital'],
          ['Na vs Mg (IE₂)', '4562 vs 1451', 'Na⁺ = [Ne] rompe capa interna cerrada; Mg⁺ pierde 3s¹ externo'],
        ],
      },
      workedExamples: [
        {
          id: 'm4-ex2',
          title: 'Orden de IE₂ entre Ca, Sc, Cu, Br y Kr',
          formulaOrExpression: 'Ca < Sc < Cu < Br < Kr',
          steps: [
            'Ca⁺ ([Ar] 4s¹) y Sc⁺ ([Ar] 3d¹ 4s¹) pierden su 2º electrón de 4s con energía moderada (1145 y 1235 kJ/mol).',
            'Cu⁺ ([Ar] 3d¹⁰) debe romper una capa d¹⁰ cerrada (salto hasta 1958 kJ/mol).',
            'Br⁺ (2103) y Kr⁺ (2350) poseen Zef muy superior sobre la capa 4p, liderando la serie.',
          ],
          takeaway: 'Para analizar IE₂ escribe SIEMPRE primero la configuración del catión M⁺.',
          lawId: 'ionization_energy_jumps',
        },
      ],
      examTraps: [
        'Ordenar IE₁ linealmente sin invertir Be/B ni N/O.',
        'Olvidar el salto de gas noble en IE₂ para alcalinos (Na, K).',
      ],
      practiceCanvasId: 'periodic_board',
      practiceButtonLabel: 'Practicar Inversiones IE₁ e IE₂',
    },
    {
      id: 'm4-ch3',
      badge: 'Bloque 3',
      title: 'Magnetismo y Distinción sobre Electronegatividad',
      summary: 'Paramagnetismo por electrones desapareados y por qué la electronegatividad exige enlace.',
      coreConcept:
        'Toda especie con al menos 1 electrón desapareado presenta momento magnético neto y es atraída por campos magnéticos (paramagnética); si todos están apareados es diamagnética. Además, por rigor de cátedra, recuerda que IE y AE son propiedades de átomos gaseosos aislados, mientras que la electronegatividad (Pauling) mide atracción electrónica DENTRO de un enlace químico.',
      keyFormulas: [
        'Paramagnética: n(desapareados) ≥ 1  (ej. Fe²⁺ = 3d⁶ → 4 desapareados)',
        'Diamagnética: n(desapareados) = 0   (ej. Zn²⁺ = 3d¹⁰, Cu⁺ = 3d¹⁰)',
      ],
      comparisonTable: {
        headers: ['Propiedad', '¿Átomo gaseoso aislado?', 'Unidad', 'Gases nobles inertes'],
        rows: [
          ['Energía de Ionización (IE)', 'Sí (X(g) → X⁺(g) + e⁻)', 'kJ/mol', 'Valores máximos de cada periodo'],
          ['Afinidad Electrónica (AE)', 'Sí (X(g) + e⁻ → X⁻(g))', 'kJ/mol', 'Cercana a 0 / endotérmica'],
          ['Electronegatividad (χ)', 'NO (solo enlazado A–B)', 'Adimensional', 'Sin valor asignado (He, Ne, Ar)'],
        ],
      },
      workedExamples: [
        {
          id: 'm4-ex3',
          title: 'Contraste magnético Fe²⁺ vs Cu⁺',
          formulaOrExpression: 'Fe²⁺ (4 ↑) vs Cu⁺ (0 ↑)',
          steps: [
            'Fe²⁺ pierde los 2 electrones 4s → [Ar] 3d⁶. En 5 cajas d hay 1 par (↑↓) y 4 desapareados (↑) → Paramagnético.',
            'Cu⁺ pierde el electrón 4s¹ → [Ar] 3d¹⁰. Las 5 cajas d están llenas (↑↓) → Diamagnético.',
          ],
          takeaway: 'Cuidado con Cu⁺ (diamagnético) vs Cu²⁺ ([Ar] 3d⁹ → 1 desapareado, paramagnético).',
          lawId: 'magnetism_unpaired_electrons',
        },
      ],
      examTraps: [
        'Definir electronegatividad como energía liberada por un átomo aislado al captar 1 electrón (eso es AE).',
      ],
      practiceCanvasId: 'periodic_board',
      practiceButtonLabel: 'Practicar Magnetismo y Matrices',
    },
  ],

  m5_bonding: [
    {
      id: 'm5-ch1',
      badge: 'Bloque 1',
      title: 'Tipos de Enlace y Símbolos de Lewis',
      summary: 'Fuerzas intramoleculares vs intermoleculares, Δχ de Pauling y enlace covalente dativo.',
      coreConcept:
        'Las fuerzas intramoleculares mantienen unidos a los átomos dentro de una molécula o red (iónico, covalente, metálico); son mucho más fuertes que las fuerzas intermoleculares entre moléculas vecinas. Según la diferencia de electronegatividad Δχ = |χA − χB| clasificamos el enlace en covalente apolar (< 0.4), covalente polar (0.4–1.7) o predominantemente iónico (≥ 1.7). En el enlace covalente coordinado o dativo, ambos electrones del par compartido provienen de un mismo átomo donador (ej. NH₃ + H⁺ → NH₄⁺).',
      keyFormulas: [
        'Δχ < 0.4 → Covalente apolar | 0.4 ≤ Δχ < 1.7 → Covalente polar | Δχ ≥ 1.7 → Iónico',
        'Orden de enlace = pares compartidos entre dos átomos (1 simple, 2 doble, 3 triple)',
        'Fuerza de enlace: Triple > Doble > Simple  |  Longitud: Simple > Doble > Triple',
      ],
      comparisonTable: {
        headers: ['Tipo de enlace', 'Mecanismo electrónico', 'Ejemplo representativo', 'Conductividad / estado'],
        rows: [
          ['Iónico', 'Transferencia total → red cristalina', 'NaCl, MgO', 'Sólidos altos pf; conducen fundidos o en (ac)'],
          ['Covalente polar', 'Compartición asimétrica (δ⁺/δ⁻)', 'H₂O, HCl, NH₃', 'Moléculas discretas; no conducen puros'],
          ['Covalente apolar', 'Compartición simétrica', 'N₂, O₂, CH₄', 'Gases o líquidos volátiles'],
          ['Metálico', 'Nube electrónica deslocalizada', 'Fe, Cu, Al', 'Conductores eléctricos/térmicos en sólido'],
        ],
      },
      workedExamples: [
        {
          id: 'm5-ex1',
          title: 'Enlace dativo en el ion amonio NH₄⁺',
          formulaOrExpression: 'NH3 + H+ → NH4+',
          steps: [
            'El N en NH₃ aporta el par libre completo hacia el orbital 1s vacío de H⁺.',
            'Una vez formado NH₄⁺, los cuatro enlaces N–H son químicamente equivalentes entre sí.',
          ],
          takeaway: 'El enlace coordinado/dativo solo difiere en su origen, no en sus propiedades finales.',
          lawId: 'bond_polarity_delta_en',
        },
      ],
      examTraps: [
        'Clasificar HCl como iónico por ser ácido fuerte; en fase pura tiene enlace covalente polar (Δχ = 0.96).',
      ],
      practiceCanvasId: 'lewis_canvas',
      practiceButtonLabel: 'Construir Estructuras de Lewis',
    },
    {
      id: 'm5-ch2',
      badge: 'Bloque 2',
      title: 'Carga Formal y Criterio de Estructura Dominante',
      summary: 'Cálculo exacto CF = V − (L_e + B/2) y selección entre estructuras de Lewis alternativas.',
      coreConcept:
        'La carga formal (CF) compara los electrones de valencia del átomo libre (V) con los que "controla" en la estructura de Lewis (sus electrones no enlazantes L_e más la mitad de los electrones compartidos B/2). La suma de todas las CF debe igualar exactamente la carga neta de la molécula o ion. Entre varias estructuras válidas, domina aquella con cargas formales mínimas (cercanas a 0) y cargas negativas sobre los átomos más electronegativos.',
      keyFormulas: [
        'CF = V − (L_e + ½ B) = V − (2·pares_libres + orden_enlaces)',
        'Σ CF(átomos) = Carga neta de la especie',
      ],
      comparisonTable: {
        headers: ['Especie', 'Alternativa A (octetos estrictos)', 'Alternativa B (mínima CF)', 'Cuál domina'],
        rows: [
          ['SO₄²⁻', 'S²⁺ con 4 enlaces simples O⁻', 'S(0) con 2 S=O y 2 S–O⁻', 'B (menor separación de cargas)'],
          ['BF₃', 'B⁻=F⁺ (doble enlace)', '3 enlaces simples B–F (CF=0 en F)', 'B (el flúor jamás lleva CF positiva)'],
          ['CO₂', 'O⁺≡C–O⁻', 'O=C=O (todas CF = 0)', 'O=C=O (cero carga formal)'],
        ],
      },
      workedExamples: [
        {
          id: 'm5-ex2',
          title: 'Cargas formales en el ion nitrato NO₃⁻',
          formulaOrExpression: 'N(+1), O(=) 0, dos O(−) −1',
          steps: [
            'Total de e⁻ de valencia = 5 + 3(6) + 1 = 24 e⁻.',
            'N central tiene 4 enlaces y 0 pares libres → CF(N) = 5 − (0 + 4) = +1.',
            'Un O con doble enlace y 2 pares libres → CF(O) = 6 − (4 + 2) = 0.',
            'Dos O con enlace simple y 3 pares libres → CF(O) = 6 − (6 + 1) = −1. Suma = +1 − 1 − 1 = −1.',
          ],
          takeaway: 'El nitrógeno (periodo 2) NO puede tener 5 enlaces para bajar su CF a 0 porque violaría su límite de 8 e⁻.',
          lawId: 'formal_charge_minimization',
        },
      ],
      examTraps: [
        'Restar el total de electrones de enlace B en lugar de la mitad B/2 al calcular la carga formal.',
        'Colocar carga formal positiva sobre el flúor.',
      ],
      practiceCanvasId: 'lewis_canvas',
      practiceButtonLabel: 'Calcular Cargas Formales Inline',
    },
    {
      id: 'm5-ch3',
      badge: 'Bloque 3',
      title: 'Resonancia y Tres Excepciones del Octeto',
      summary: 'Híbridos deslocalizados (O₃, CO₃²⁻), octeto incompleto (BF₃), radicales impares (NO) y octeto expandido (SF₆).',
      coreConcept:
        'Cuando puedes dibujar más de una estructura de Lewis moviendo solo pares π o libres (O₃, NO₃⁻, CO₃²⁻), la molécula real es un híbrido de resonancia único. Además, la regla del octeto tiene 3 excepciones fundamentales: octeto incompleto en Be/B/Al, electrones impares (NO, NO₂) y octeto expandido exclusivo de elementos del periodo n ≥ 3 (PCl₅, SF₆, XeF₄).',
      keyFormulas: [
        'Octeto incompleto: BeCl₂ (4 e⁻), BF₃ (6 e⁻)',
        'Electrón impar: NO (11 e⁻), NO₂ (17 e⁻) → paramagnéticos',
        'Octeto expandido (n ≥ 3): PCl₅ (10 e⁻), SF₆ (12 e⁻)',
      ],
      comparisonTable: {
        headers: ['Excepción', 'Periodo permitido', 'Ejemplos clave', 'Nota de parcial'],
        rows: [
          ['Octeto incompleto', 'n = 2, 3 (Be, B, Al)', 'BeCl₂, BF₃, AlCl₃', 'Actúan como ácidos de Lewis (aceptan pares)'],
          ['Electrón impar', 'Cualquiera con suma impar', 'NO, NO₂', 'Siempre son especies paramagnéticas'],
          ['Octeto expandido', 'Solo n ≥ 3 (P, S, Cl, Br, I, Xe)', 'PCl₅, SF₆, SF₄, XeF₄', 'Nunca posible en C, N, O ni F'],
        ],
      },
      workedExamples: [
        {
          id: 'm5-ex3',
          title: 'Por qué ambos enlaces del ozono O₃ miden igual',
          formulaOrExpression: 'O=O–O ↔ O–O=O',
          steps: [
            'Cada estructura contribuyente tiene un enlace doble y uno simple.',
            'El híbrido real promedia ambos enlaces con orden de enlace efectivo 1.5.',
          ],
          takeaway: 'La resonancia no es un equilibrio rápido entre dos formas; es una sola estructura deslocalizada.',
          lawId: 'resonance_hybrids',
        },
      ],
      examTraps: [
        'Intentar expandir el octeto del nitrógeno en NO₃⁻ a 10 electrones para hacer CF(N) = 0.',
      ],
      practiceCanvasId: 'lewis_canvas',
      practiceButtonLabel: 'Practicar Octetos y Resonancia',
    },
  ],

  m6_geometry: [
    {
      id: 'm6-ch1',
      badge: 'Bloque 1',
      title: 'Modelo RPECV: Dominios Electrónicos y Repulsión',
      summary: 'Conteo AXmEn y jerarquía de repulsión LP–LP > LP–BP > BP–BP sobre ángulos de enlace.',
      coreConcept:
        'Los pares de electrones alrededor del átomo central se repelen y se disponen lo más lejos posible. Para contar dominios totales: cada enlace simple, doble o triple cuenta como UN único dominio enlazante (X), y cada par solitario cuenta como un dominio no enlazante (E). Un par solitario ocupa más volumen angular que un enlace, comprimiendo los ángulos reales (CH₄ 109.5° → NH₃ 107° → H₂O 104.5°).',
      keyFormulas: [
        'Dominios totales = m (átomos ligados) + n (pares libres centrales)',
        'Repulsión: LP–LP > LP–BP > BP–BP',
      ],
      comparisonTable: {
        headers: ['Dominios (m+n)', 'Geometría Electrónica', 'Ángulo base', 'Notación sin pares libres'],
        rows: [
          ['2', 'Lineal', '180°', 'AX₂ (CO₂, BeCl₂)'],
          ['3', 'Trigonal plana', '120°', 'AX₃ (BF₃, NO₃⁻)'],
          ['4', 'Tetraédrica', '109.5°', 'AX₄ (CH₄, NH₄⁺)'],
          ['5', 'Bipiramidal trigonal', '90° axial / 120° ecuat.', 'AX₅ (PCl₅)'],
          ['6', 'Octaédrica', '90°', 'AX₆ (SF₆)'],
        ],
      },
      workedExamples: [
        {
          id: 'm6-ex1',
          title: 'Compresión angular en CH₄ → NH₃ → H₂O',
          formulaOrExpression: '109.5° → 107° → 104.5°',
          steps: [
            'Las tres moléculas tienen 4 dominios (geometría electrónica tetraédrica).',
            'CH₄ (0 pares libres) conserva 109.5° exactos.',
            'NH₃ (1 par libre) comprime a 107° y H₂O (2 pares libres) comprime hasta 104.5°.',
          ],
          takeaway: 'A más pares libres sobre el átomo central, menor ángulo entre los enlaces restantes.',
          lawId: 'vsepr_repulsion_order',
        },
      ],
      examTraps: [
        'Contar un enlace doble o triple como 2 o 3 dominios en lugar de 1 dominio espacial.',
      ],
      practiceCanvasId: 'vsepr_inspector',
      practiceButtonLabel: 'Abrir Inspector RPECV',
    },
    {
      id: 'm6-ch2',
      badge: 'Bloque 2',
      title: 'Geometría Electrónica vs. Geometría Molecular',
      summary: 'Cómo los pares libres transforman el nombre geométrico observable para 3, 4, 5 y 6 dominios.',
      coreConcept:
        'La geometría electrónica ubica TODOS los dominios (incluidos los pares libres invisiblemente presentes); la geometría molecular describe solo la forma dibujada por los núcleos atómicos. Cuando hay pares libres sobre el átomo central, ambas geometrías tienen NOMBRES DISTINTOS (ej. AX₂E₂ → electrónica tetraédrica, molecular angular). En geometría bipiramidal trigonal (5 dominios), los pares libres siempre prefieren posiciones ecuatoriales (120°) donde hay menos repulsiones a 90°.',
      keyFormulas: [
        'AX₄E → Balancín (SF₄)  |  AX₃E₂ → Forma de T (ClF₃)  |  AX₂E₃ → Lineal (XeF₂)',
        'AX₅E → Piramidal cuadrada (BrF₅)  |  AX₄E₂ → Cuadrada plana (XeF₄)',
      ],
      comparisonTable: {
        headers: ['Notación', 'Geometría Electrónica', 'Geometría Molecular', 'Ejemplo'],
        rows: [
          ['AX₂E', 'Trigonal plana', 'Angular (~119°)', 'SO₂, O₃'],
          ['AX₃E', 'Tetraédrica', 'Piramidal trigonal (~107°)', 'NH₃, H₃O⁺'],
          ['AX₂E₂', 'Tetraédrica', 'Angular (~104.5°)', 'H₂O'],
          ['AX₄E', 'Bipiramidal trigonal', 'Balancín', 'SF₄'],
          ['AX₃E₂', 'Bipiramidal trigonal', 'Forma de T', 'ClF₃'],
          ['AX₄E₂', 'Octaédrica', 'Cuadrada plana (90°)', 'XeF₄'],
        ],
      },
      workedExamples: [
        {
          id: 'm6-ex2',
          title: 'Por qué XeF₂ es Lineal aunque tiene 5 dominios',
          formulaOrExpression: 'XeF₂ = AX₂E₃',
          steps: [
            'Xe aporta 8 e⁻ + 2 de F = 10 e⁻ enlazantes/libres → 2 enlaces Xe–F y 3 pares libres.',
            'Los 3 pares libres ocupan los 3 vértices ecuatoriales a 120° en la bipirámide trigonal.',
            'Los 2 flúores quedan exactamente opuestos en posiciones axiales → geometría molecular Lineal (180°).',
          ],
          takeaway: 'En 5 dominios los pares solitarios siempre ocupan primero el plano ecuatorial.',
          lawId: 'vsepr_repulsion_order',
        },
      ],
      examTraps: [
        'Responder que la geometría molecular del agua es tetraédrica (esa es su geometría electrónica).',
      ],
      practiceCanvasId: 'vsepr_inspector',
      practiceButtonLabel: 'Clasificar Geometrías RPECV',
    },
    {
      id: 'm6-ch3',
      badge: 'Bloque 3',
      title: 'Momento Dipolar Neto y Polaridad Molecular',
      summary: 'Diferencia entre enlace polar y molécula polar mediante simetría espacial.',
      coreConcept:
        'Un enlace covalente entre átomos diferentes genera un dipolo eléctrico individual. Sin embargo, la polaridad global de la molécula depende de la suma vectorial en 3D. Geometrías totalmente simétricas con ligandos idénticos (AX₂ lineal, AX₃ trigonal plana, AX₄ tetraédrica, AX₅ bipiramidal, AX₆ octaédrica, AX₂E₃ lineal, AX₄E₂ cuadrada plana) cancelan sus dipolos resultando APOLARES.',
      keyFormulas: [
        'μ_neto = Σ μ_i (suma vectorial 3D)',
        'Apolares clásicas con enlaces polares: CO₂, BF₃, CCl₄, PCl₅, SF₆, XeF₂, XeF₄',
        'Polares clásicas por asimetría o par libre: H₂O, NH₃, SO₂, SF₄, ClF₃, HCN',
      ],
      comparisonTable: {
        headers: ['Molécula', '¿Enlaces polares?', 'Simetría espacial', 'Polaridad neta'],
        rows: [
          ['CO₂', 'Sí (C=O)', 'Lineal simétrica (180°)', 'Apolar (μ = 0)'],
          ['SO₂', 'Sí (S=O)', 'Angular por 1 par libre', 'Polar (μ ≠ 0)'],
          ['BF₃', 'Sí (B–F)', 'Trigonal plana simétrica', 'Apolar (μ = 0)'],
          ['XeF₄', 'Sí (Xe–F)', 'Cuadrada plana (pares libres opuestos)', 'Apolar (μ = 0)'],
          ['HCN', 'Sí (C≡N)', 'Lineal pero extremos distintos (H vs N)', 'Polar (μ ≠ 0)'],
        ],
      },
      workedExamples: [
        {
          id: 'm6-ex3',
          title: 'Contraste CO₂ vs SO₂ y BF₃ vs NH₃',
          formulaOrExpression: 'CO₂ (apolar) vs SO₂ (polar)',
          steps: [
            'En CO₂ no hay pares libres en el carbono → ángulo 180° → los dos dipolos C=O se anulan.',
            'En SO₂ el azufre retiene 1 par libre → ángulo ~119° → la suma vectorial apunta hacia los oxígenos (μ ≠ 0).',
          ],
          takeaway: 'Tener enlaces polares NO basta para hacer polar a una molécula; verifica siempre la simetría.',
          lawId: 'dipole_symmetry_cancellation',
        },
      ],
      examTraps: [
        'Clasificar XeF₄ o CO₂ como polares sin dibujar la cancelación opuesta de sus vectores.',
      ],
      practiceCanvasId: 'vsepr_inspector',
      practiceButtonLabel: 'Evaluar Polaridad Vectorial',
    },
  ],

  m7_stoichiometry_redox: [
    {
      id: 'm7-ch1',
      badge: 'Bloque 1',
      title: 'Balanceo de Ecuaciones (Tanteo y Algebraico)',
      summary: 'Conservación atómica exacta y obtención de coeficientes enteros mínimos.',
      coreConcept:
        'Toda reacción química reordena átomos sin crearlos ni destruirlos. Ajustamos coeficientes enteros delante de cada fórmula hasta que la cantidad de átomos de cada elemento coincida exactamente a ambos lados, reduciendo finalmente por el máximo común divisor para expresar coeficientes mínimos.',
      keyFormulas: [
        'Átomos_izq(E) = Átomos_der(E)  para todo elemento E',
        'MCD(coeficientes) = 1 (coeficientes mínimos enteros)',
      ],
      comparisonTable: {
        headers: ['Estrategia de tanteo', 'Orden recomendado', 'Ejemplo'],
        rows: [
          ['Combustiones CₓHᵧ + O₂', '1º C → 2º H → 3º O (duplicar si O queda impar)', '2 C₄H₁₀ + 13 O₂ → 8 CO₂ + 10 H₂O'],
          ['Ácido–Base', 'Metal → No metal → Grupos OH/H → O', '2 H₃PO₄ + 3 Ca(OH)₂ → Ca₃(PO₄)₂ + 6 H₂O'],
          ['RedOx metálico', 'Balancear metal y luego halógenos/O/H', 'Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂'],
        ],
      },
      workedExamples: [
        {
          id: 'm7-ex1',
          title: 'Truco de semicoeficiente en combustión del butano',
          formulaOrExpression: '2 C4H10 + 13 O2 → 8 CO2 + 10 H2O',
          steps: [
            '1 C₄H₁₀ exige 4 CO₂ (para C) y 5 H₂O (para H).',
            'Oxígenos a la derecha = 4(2) + 5(1) = 13 → requeriría 13/2 O₂.',
            'Multiplicamos toda la ecuación por 2 para eliminar fracciones: [2, 13, 8, 10].',
          ],
          takeaway: 'Usar fracciones temporales (13/2 O₂) y multiplicar al final evita bucles de tanteo.',
          lawId: 'equation_atomic_balance',
        },
      ],
      examTraps: [
        'Dejar coeficientes duplicados como [2, 6, 4, 6] en lugar de [1, 3, 2, 3].',
      ],
      practiceCanvasId: 'balance',
      practiceButtonLabel: 'Abrir Balanceador Inline',
    },
    {
      id: 'm7-ch2',
      badge: 'Bloque 2',
      title: 'Reactivo Limitante, Pureza y Rendimiento',
      summary: 'Cálculo estequiométrico riguroso cuando hay reactivos impuros, en exceso o pérdidas.',
      coreConcept:
        'Para saber qué reactivo se acaba primero nunca compares gramos brutos: convierte masas puras a moles (descontando % de pureza inicial) y divide cada cantidad molar entre su coeficiente estequiométrico. El menor cociente es el reactivo limitante y gobierna el rendimiento teórico de todos los productos. Al final, multiplica por (% Rendimiento / 100) para obtener la masa real.',
      keyFormulas: [
        'Masa pura = Masa muestra × (% pureza / 100)',
        'Criterio limitante: menor valor de [n_puro / coeficiente]',
        'Rendimiento real = Rendimiento teórico × (% rendimiento / 100)',
      ],
      comparisonTable: {
        headers: ['Etapa', 'Dato que interviene', 'Error típico'],
        rows: [
          ['1. Pureza', 'Reactivos comerciales impuros', 'Usar la masa sucia total sin multiplicar por % pureza'],
          ['2. Limitante', 'Cociente moles / coeficiente', 'Elegir el de menos gramos sin pasar por moles'],
          ['3. Rendimiento', 'Producto real vs teórico', 'Dividir entre 0.80 cuando el rendimiento es 80%'],
        ],
      },
      workedExamples: [
        {
          id: 'm7-ex2',
          title: 'Limitante en N₂ + 3 H₂ → 2 NH₃ (80% rend.)',
          formulaOrExpression: '56 g N₂ + 10 g H₂ → 45.05 g NH₃',
          steps: [
            'Moles de N₂ = 56.0 / 28.014 = 2.00 mol (÷1 = 2.00).',
            'Moles de H₂ = 10.0 / 2.016 = 4.96 mol (÷3 = 1.653 → LIMITANTE aunque tenga más moles totales).',
            'Teórico NH₃ = 4.96 × (2/3) × 17.031 = 56.32 g; al 80% real = 45.05 g.',
          ],
          takeaway: 'Incluso teniendo más moles de H₂ (4.96 vs 2.00), la estequiometría 3:1 convierte a H₂ en limitante.',
          lawId: 'limiting_reagent_stoichiometry',
        },
      ],
      examTraps: [
        'Comparar moles totales sin dividir cada reactivo por su coeficiente estequiométrico.',
      ],
      practiceCanvasId: 'limiting',
      practiceButtonLabel: 'Resolver Reactivo Limitante',
    },
    {
      id: 'm7-ch3',
      badge: 'Bloque 3',
      title: 'Transferencia Electrónica RedOx y Disoluciones',
      summary: 'Números de oxidación, agente oxidante vs reductor y estequiometría en molaridad (M).',
      coreConcept:
        'En una reacción RedOx un elemento aumenta su estado de oxidación (se OXIDA cediendo e⁻ = agente REDUCTOR) y otro disminuye su estado de oxidación (se REDUCE ganando e⁻ = agente OXIDANTE). En disoluciones acuosas los moles se obtienen mediante n = Molaridad (mol/L) × Volumen (L).',
      keyFormulas: [
        'Oxidación = ↑ estado de oxidación (pierde e⁻) → Agente Reductor',
        'Reducción = ↓ estado de oxidación (gana e⁻) → Agente Oxidante',
        'Molaridad M = n(soluto) / V(disolución en L)',
      ],
      comparisonTable: {
        headers: ['Término', '¿Qué le ocurre a sus e⁻?', 'Cambio en estado de ox.', 'Ejemplo en KMnO₄ + Fe²⁺'],
        rows: [
          ['Especie que se oxida', 'Pierde electrones', 'Aumenta (+2 → +3)', 'Fe²⁺'],
          ['Especie que se reduce', 'Gana electrones', 'Disminuye (+7 → +2)', 'Mn en MnO₄⁻'],
          ['Agente oxidante', 'Se reduce a sí mismo', 'Oxida al otro', 'KMnO₄ / MnO₄⁻'],
          ['Agente reductor', 'Se oxida a sí mismo', 'Reduce al otro', 'Fe²⁺'],
        ],
      },
      workedExamples: [
        {
          id: 'm7-ex3',
          title: 'Identificar estados y agentes en KMnO₄',
          formulaOrExpression: 'K(+1) Mn(+7) O₄(−2)',
          steps: [
            'K(+1) + Mn + 4(−2) = 0 ⇒ Mn = +7.',
            'Al pasar a Mn²⁺ (+2), el Mn ganó 5 e⁻: KMnO₄ se reduce y actúa como AGENTE OXIDANTE.',
          ],
          takeaway: 'El agente oxidante SIEMPRE contiene al elemento cuyo número de oxidación disminuye.',
          lawId: 'redox_electron_transfer',
        },
      ],
      examTraps: [
        'Intercambiar agente oxidante con especie que se oxida.',
      ],
      practiceCanvasId: 'redox',
      practiceButtonLabel: 'Practicar RedOx Rayos X',
    },
  ],

  m8_states_matter: [
    {
      id: 'm8-ch1',
      badge: 'Bloque 1',
      title: 'Gases Ideales, Leyes Empíricas y Graham',
      summary: 'PV=nRT, escala absoluta Kelvin, presión parcial de Dalton y velocidad de efusión.',
      coreConcept:
        'Un gas ideal cumple PV = nRT, donde T debe expresarse OBLIGATORIAMENTE en Kelvin (K = °C + 273.15) porque la energía cinética promedio ½mv² es directamente proporcional a T absoluta. La Ley de Graham establece que moléculas más ligeras se mueven y efunden más rápido en proporción inversa a la raíz de sus masas molares.',
      keyFormulas: [
        'PV = nRT  (R = 0.08206 atm·L / mol·K)',
        'Combinada: P₁V₁/T₁ = P₂V₂/T₂  (T en Kelvin)',
        'Dalton: P_total = Σ P_i  |  Graham: r₁/r₂ = √(M₂/M₁)',
      ],
      comparisonTable: {
        headers: ['Ley', 'Variables constantes', 'Relación matemática'],
        rows: [
          ['Boyle–Mariotte', 'n, T', 'P₁V₁ = P₂V₂ (inversamente prop.)'],
          ['Charles', 'n, P', 'V₁/T₁ = V₂/T₂ (T en K)'],
          ['Avogadro', 'P, T', 'V₁/n₁ = V₂/n₂ (1 mol STP ≈ 22.4 L)'],
          ['Graham', 'P, T', 'r₁/r₂ = √(M₂/M₁)'],
        ],
      },
      workedExamples: [
        {
          id: 'm8-ex1',
          title: 'Por qué H₂ efunde 4 veces más rápido que O₂',
          formulaOrExpression: 'r(H₂)/r(O₂) = √(32/2) = 4.0',
          steps: [
            'Masa molar H₂ = 2.0 g/mol; O₂ = 32.0 g/mol.',
            'Como tienen igual energía cinética promedio (½ m v²) a igual T, r(H₂)/r(O₂) = √(32.0 / 2.0) = √16 = 4.0.',
          ],
          takeaway: 'El gas menos denso siempre va como la respuesta más veloz (numerador mayor en masa bajo la raíz).',
          lawId: 'graham_effusion_law',
        },
      ],
      examTraps: [
        'Sustituir °C directamente en PV = nRT o en V₁/T₁ = V₂/T₂ (¡error clásico!).',
        'Invertir las masas molares en Graham obteniendo 0.25 en vez de 4.0.',
      ],
      practiceCanvasId: 'gases',
      practiceButtonLabel: 'Resolver Problemas de Gases',
    },
    {
      id: 'm8-ch2',
      badge: 'Bloque 2',
      title: 'Fuerzas Intermoleculares y Propiedades de Líquidos',
      summary: 'London, dipolo–dipolo, puentes de hidrógeno e impacto sobre ebullición, viscosidad y presión de vapor.',
      coreConcept:
        'Mientras los enlaces covalentes mantienen unidos átomos dentro de una molécula, las fuerzas intermoleculares determinan a qué temperatura funde o hierve una sustancia. Fuerzas más intensas elevan el punto de ebullición, la viscosidad y la tensión superficial, y reducen la presión de vapor.',
      keyFormulas: [
        'Intensidad: Dispersión de London < Dipolo–Dipolo < Puentes de H (N–H, O–H, F–H) < Ión–Dipolo',
        '↑ Fuerza intermolecular ⇒ ↑ Punto de ebullición  y  ↓ Presión de vapor',
      ],
      comparisonTable: {
        headers: ['Fuerza intermolecular', 'Dónde aparece', 'Factor que la intensifica'],
        rows: [
          ['Dispersión de London', 'TODAS las moléculas (única en apolares)', 'Mayor masa molar / número de e⁻ (polarizabilidad: I₂ > F₂)'],
          ['Dipolo–Dipolo', 'Moléculas polares sin N–H/O–H/F–H', 'Mayor momento dipolar μ (HCl, SO₂)'],
          ['Puentes de hidrógeno', 'H unido covalentemente a N, O o F', 'Múltiples sitios donadores/aceptores (H₂O, NH₃, HF)'],
        ],
      },
      workedExamples: [
        {
          id: 'm8-ex2',
          title: 'Anomalía de ebullición del agua (H₂O vs H₂S)',
          formulaOrExpression: 'H₂O (100 °C) >> H₂S (−60 °C)',
          steps: [
            'Aunque H₂S es casi el doble de pesado (34 vs 18 g/mol), solo tiene dipolo–dipolo y London.',
            'Cada molécula de H₂O forma hasta 4 puentes de hidrógeno O–H···O, disparando su punto de ebullición.',
          ],
          takeaway: 'En hidruros de N, O y F los puentes de hidrógeno dominan por encima de la masa molar.',
          lawId: 'intermolecular_boiling_point',
        },
      ],
      examTraps: [
        'Creer que H₂S tiene mayor punto de ebullición que H₂O solo por tener mayor masa molar.',
      ],
      practiceCanvasId: 'imf',
      practiceButtonLabel: 'Clasificar Fuerzas Intermoleculares',
    },
    {
      id: 'm8-ch3',
      badge: 'Bloque 3',
      title: 'Cambios de Estado y Diagramas de Fases P–T',
      summary: 'Curvas de equilibrio sólido–líquido–vapor, Punto Triple, Punto Crítico y fluido supercrítico.',
      coreConcept:
        'Un diagrama P–T resume en qué estado estable existe una sustancia pura según su presión y temperatura. Las fronteras muestran equilibrio entre dos fases: el punto triple es la intersección única donde coexisten sólido, líquido y gas; el punto crítico (Tc, Pc) marca el fin de la curva líquido–vapor, por encima del cual existe un fluido supercrítico.',
      keyFormulas: [
        'Curva Sólido–Líquido: fusión/solidificación (pendiente negativa en H₂O)',
        'Curva Líquido–Gas: termina en el Punto Crítico (Tc, Pc)',
        'Curva Sólido–Gas: sublimación / deposición',
      ],
      comparisonTable: {
        headers: ['Elemento del diagrama', 'Significado físico', 'Condición térmica/presión'],
        rows: [
          ['Región Sólida', 'Red ordenada rígida', 'Baja T, media/alta P'],
          ['Región Líquida', 'Fluido condensado incomprensible', 'Entre curva fusión y vaporización'],
          ['Punto Triple', 'Coexistencia simultánea S = L = G', 'Par único (T_triple, P_triple)'],
          ['Punto Crítico', 'Desaparece menisco líquido–vapor', 'T_c, P_c límite superior'],
        ],
      },
      workedExamples: [
        {
          id: 'm8-ex3',
          title: 'Por qué el hielo patina bajo presión (pendiente negativa H₂O)',
          formulaOrExpression: 'dP/dT < 0 en sólido–líquido',
          steps: [
            'En la mayoría de sustancias el sólido es más denso (pendiente positiva).',
            'En el agua el hielo ocupa más volumen que el líquido: aumentar la presión a ~0 °C favorece al líquido más denso.',
          ],
          takeaway: 'Aumentar P a T constante siempre favorece a la fase más densa.',
          lawId: 'phase_diagram_triple_critical',
        },
      ],
      examTraps: [
        'Confundir el punto triple (unión de las 3 curvas) con el punto crítico (extremo superior de L–V).',
      ],
      practiceCanvasId: 'phase_diagram',
      practiceButtonLabel: 'Explorar Diagrama P–T Interactivo',
    },
  ],
};
