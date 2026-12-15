/**
 * @file lawsRegistry.ts
 * @description Bóveda unificada de Leyes, Principios y Trampas de Examen de Principios de Química I.
 * Alimenta tanto las tarjetas teóricas como los pasos causales (`CausalStep`) y popovers
 * de retroalimentación tras cada ejercicio.
 */

import type { ChemistryModuleId, LawPrincipleRecord } from '../../engines/chemistry/core/types.ts';

/** Catálogo maestro de leyes y principios químico-físicos. */
export const LAWS_REGISTRY: readonly LawPrincipleRecord[] = [
  // ================= M3: TEORÍA CUÁNTICA Y ESTRUCTURA ELECTRÓNICA =================
  {
    id: 'pauli_exclusion',
    moduleId: 'm3_quantum',
    title: 'Principio de Exclusión de Pauli',
    authorAndYear: 'Wolfgang Pauli (1925)',
    statement:
      'En un mismo átomo no pueden existir dos electrones con los cuatro números cuánticos (n, ℓ, mℓ, ms) exactamente iguales.',
    whyItHappens:
      'Como cada orbital queda definido por (n, ℓ, mℓ), solo admite dos electrones como máximo, y deben poseer espines antiparalelos (+1/2 y -1/2; ↑↓).',
    formulaLatex: '(n_1, \\ell_1, m_{\\ell 1}, m_{s1}) \\neq (n_2, \\ell_2, m_{\\ell 2}, m_{s2})',
    examTrap:
      'Dibujar dos flechas apuntando en el mismo sentido (↑↑ o ↓↓) dentro de una misma caja orbital.',
    relatedErrorTags: ['pauli_violation'],
  },
  {
    id: 'hund_rule',
    moduleId: 'm3_quantum',
    title: 'Regla de Máxima Multiplicidad de Hund',
    authorAndYear: 'Friedrich Hund (1927)',
    statement:
      'Al llenar orbitales degenerados de igual energía (como los 3 orbitales p o los 5 orbitales d), los electrones ocupan primero orbitales vacíos por separado con espines paralelos antes de aparearse.',
    whyItHappens:
      'Ubicar electrones en orbitales espacialmente distintos minimiza la repulsión electrostática e⁻–e⁻ y estabiliza el átomo por energía de intercambio.',
    examTrap:
      'Aparear los primeros dos electrones en 2pₓ (↑↓ _ _) mientras 2pᵧ y 2pz permanecen vacíos.',
    relatedErrorTags: ['hund_violation'],
  },
  {
    id: 'aufbau_principle',
    moduleId: 'm3_quantum',
    title: 'Principio de Construcción (Aufbau / Moeller)',
    authorAndYear: 'Niels Bohr & Erwin Madelung',
    statement:
      'En el estado basal, los electrones ocupan los subniveles en orden creciente de energía (aproximadamente n + ℓ creciente; a igual n + ℓ, menor n primero).',
    whyItHappens:
      'El orbital 4s (n+ℓ = 4+0 = 4) penetra más cerca del núcleo que 3d (n+ℓ = 3+2 = 5), por lo que en átomos neutros se llena 4s antes de 3d.',
    examTrap:
      'Saltar al subnivel 4s antes de cerrar completamente 3p⁶, o llenar 3d¹⁰ antes que 4s² en elementos sin anomalía como Fe o Ti.',
    relatedErrorTags: ['aufbau_violation'],
  },
  {
    id: 'config_anomalies_cr_cu',
    moduleId: 'm3_quantum',
    title: 'Anomalías por Estabilidad de Subniveles Semillenos y Llenos',
    authorAndYear: 'Evidencia espectroscópica IUPAC',
    statement:
      'El Cromo (Z=24: [Ar] 3d⁵ 4s¹) y el Cobre (Z=29: [Ar] 3d¹⁰ 4s¹), junto con Mo, Ag y Au, promueven un electrón ns hacia (n-1)d.',
    whyItHappens:
      'Las configuraciones d⁵ (exactamente semillena) y d¹⁰ (completamente llena) poseen distribución esférica simétrica de carga y máxima energía de intercambio.',
    formulaLatex: '\\text{Cr}: [\\text{Ar}]\\,3d^5 4s^1 \\quad | \\quad \\text{Cu}: [\\text{Ar}]\\,3d^{10} 4s^1',
    examTrap:
      'Aplicar Aufbau mecánicamente escribiendo [Ar] 3d⁴ 4s² para Cr o [Ar] 3d⁹ 4s² para Cu.',
    relatedErrorTags: ['config_anomaly_missed'],
  },
  {
    id: 'transition_cation_4s_loss',
    moduleId: 'm3_quantum',
    title: 'Orden de Ionización en Cationes del Bloque d',
    statement:
      'Al formar cationes de metales de transición (ej. Fe²⁺, Cu²⁺, Cr³⁺), se pierden primero los electrones del nivel principal n más externo (4s) antes que los electrones (n-1)d.',
    whyItHappens:
      'Una vez ocupados los orbitales 3d, el apantallamiento y el aumento de Z elevan la energía promedio del orbital 4s por encima del 3d, volviendo al 4s más externo y fácil de arrancar.',
    formulaLatex: '\\text{Fe} ([\\text{Ar}]\\,3d^6 4s^2) \\xrightarrow{-2e^-} \\text{Fe}^{2+} ([\\text{Ar}]\\,3d^6)',
    examTrap:
      'Arrancar 2 electrones de 3d para dejar Fe²⁺ como [Ar] 3d⁴ 4s² (¡falso!).',
    relatedErrorTags: ['transition_cation_4s_trap'],
  },
  {
    id: 'planck_quantization',
    moduleId: 'm3_quantum',
    title: 'Cuantización de la Energía de Planck y Ondas EM',
    authorAndYear: 'Max Planck (1900)',
    statement:
      'La energía electromagnética se emite o absorbe en paquetes discretos llamados cuantos o fotones proporcionales a la frecuencia.',
    whyItHappens:
      'A escala atómica la energía no varía de forma continua sino en múltiplos enteros de hν; mayor frecuencia implica menor longitud de onda y mayor energía por fotón.',
    formulaLatex: 'c = \\lambda \\nu \\quad ; \\quad E = h\\nu = \\frac{hc}{\\lambda}',
    examTrap:
      'Olvidar convertir longitudes de onda de nanómetros (nm) a metros (1 nm = 10⁻⁹ m) antes de dividir hc/λ.',
    relatedErrorTags: ['nm_to_m_error'],
  },
  {
    id: 'photoelectric_effect',
    moduleId: 'm3_quantum',
    title: 'Efecto Fotoeléctrico de Einstein',
    authorAndYear: 'Albert Einstein (1905)',
    statement:
      'Un metal solo expulsa fotoelectrones si la energía del fotón incidente (hν) supera la función trabajo umbral (W = hν₀); el exceso aparece como energía cinética del electrón.',
    whyItHappens:
      'Cada electrón absorbe un único fotón: aumentar la intensidad incrementa el número de electrones emitidos, pero solo aumentar la frecuencia incrementa su energía cinética máxima.',
    formulaLatex: 'h\\nu = W + KE_{\\max} = W + \\frac{1}{2}m_e v^2',
    examTrap:
      'Mezclar unidades (W en eV con hν en J) sin convertir mediante 1 eV = 1.602×10⁻¹⁹ J.',
    relatedErrorTags: ['unit_conversion_error', 'nm_to_m_error'],
  },
  {
    id: 'bohr_transitions',
    moduleId: 'm3_quantum',
    title: 'Modelo Cuantizado de Bohr para el Hidrógeno',
    authorAndYear: 'Niels Bohr (1913)',
    statement:
      'El electrón del átomo H ocupa órbitas estacionarias discretas; al saltar entre ni y nf emite o absorbe un fotón igual a la diferencia energética.',
    whyItHappens:
      'En niveles más cercanos al núcleo la energía es más negativa (más estable). Bajar hacia ni > nf libera un fotón (ΔE < 0, emisión); subir exige absorber un fotón (ΔE > 0).',
    formulaLatex: '\\Delta E = R_H \\left(\\frac{1}{n_i^2} - \\frac{1}{n_f^2}\\right)',
    examTrap:
      'Invertir los signos entre emisión y absorción, o calcular una frecuencia negativa pasando ΔE < 0 sin valor absoluto.',
    relatedErrorTags: ['bohr_sign_error'],
  },
  {
    id: 'de_broglie_duality',
    moduleId: 'm3_quantum',
    title: 'Dualidad Onda-Partícula de De Broglie',
    authorAndYear: 'Louis de Broglie (1924)',
    statement:
      'Toda partícula en movimiento con masa m y rapidez v lleva asociada una longitud de onda material inversamente proporcional a su momento lineal.',
    whyItHappens:
      'Solo para masas diminutas (electrones, protones) la longitud de onda resulta comparable con dimensiones atómicas; en objetos macroscópicos h/(mv) es indetectable.',
    formulaLatex: '\\lambda = \\frac{h}{m v}',
    examTrap:
      'Dejar la masa en gramos (g) o en uma en lugar de kilogramos (kg), arrojando longitudes de onda 1000 veces erróneas.',
    relatedErrorTags: ['g_to_kg_error'],
  },
  {
    id: 'heisenberg_uncertainty',
    moduleId: 'm3_quantum',
    title: 'Principio de Incertidumbre de Heisenberg',
    authorAndYear: 'Werner Heisenberg (1927)',
    statement:
      'Es imposible determinar simultáneamente y con precisión arbitraria la posición exacta y el momento lineal de una partícula subatómica.',
    whyItHappens:
      'Medir la posición de un electrón requiere fotones de longitud de onda muy corta (alta energía), cuyo choque perturba inevitablemente su velocidad.',
    formulaLatex: '\\Delta x \\cdot \\Delta p \\ge \\frac{h}{4\\pi}',
    examTrap:
      'Olvidar dividir entre 4π o usar Δv sin multiplicar por la masa m (Δp = m·Δv).',
    relatedErrorTags: ['heisenberg_factor_error'],
  },

  // ================= M4: TABLA PERIÓDICA Y PROPIEDADES ATÓMICAS =================
  {
    id: 'effective_nuclear_charge',
    moduleId: 'm4_periodic',
    title: 'Carga Nuclear Efectiva (Zef) y Apantallamiento',
    statement:
      'La atracción real que experimenta un electrón de valencia es menor que la carga nuclear total Z debido a la repulsión de los electrones internos (Zef = Z - σ).',
    whyItHappens:
      'Al avanzar de izquierda a derecha en un mismo periodo, los protones aumentan pero los electrones agregados caen en la misma capa y se apantallan mal entre sí: Zef crece y el radio se contrae.',
    formulaLatex: 'Z_{\\text{ef}} = Z - \\sigma',
    examTrap:
      'Suponer que en un periodo el átomo crece al sumar electrones; en realidad se encoge por el aumento sostenido de Zef.',
    relatedErrorTags: ['radius_trend_reversed'],
  },
  {
    id: 'ionization_energy_jumps',
    moduleId: 'm4_periodic',
    title: 'Energías de Ionización Sucesivas e Inversiones (Be/B, N/O)',
    statement:
      'IE1 tiende a aumentar de izquierda a derecha, con inversiones reales Be > B y N > O. Además, IE2 muestra un salto abismal al intentar romper la configuración de gas noble del nivel interno.',
    whyItHappens:
      'El B empieza 2p¹ (más apantallado que 2s² de Be) y el O aparea dos electrones en el mismo 2p (repulsión adicional frente a 2p³ semilleno del N). En IE2, Na⁺ o K⁺ tienen configuración de gas noble intacta.',
    examTrap:
      'Ordenar B > Be o O > N en IE1, o olvidar que IE2 del Na/K supera ampliamente la de sus vecinos del periodo siguiente.',
    relatedErrorTags: ['ie1_anomaly_missed', 'ie2_core_jump_missed'],
  },
  {
    id: 'electronegativity_not_isolated_atomic',
    moduleId: 'm4_periodic',
    title: 'Electronegatividad como Propiedad Enlazada (Distinción de Cátedra)',
    authorAndYear: 'Linus Pauling (1932)',
    statement:
      'La electronegatividad mide la tendencia relativa de un átomo a atraer densidad electrónica DENTRO de un enlace químico; NO es una propiedad atómica aislada medible en fase gaseosa como IE o AE.',
    whyItHappens:
      'Por eso la escala de Pauling es adimensional y los gases nobles sin tendencia a enlazar (He, Ne, Ar) no tienen un valor asignado en tablas convencionales.',
    examTrap:
      'Confundir afinidad electrónica (energía de un átomo gaseoso aislado al captar 1 e⁻) con electronegatividad (tendencia dentro de un enlace).',
    relatedErrorTags: ['electronegativity_vs_ea_confusion'],
  },
  {
    id: 'magnetism_unpaired_electrons',
    moduleId: 'm4_periodic',
    title: 'Paramagnetismo vs. Diamagnetismo',
    statement:
      'Las especies con uno o más electrones desapareados son atraídas débilmente por campos magnéticos (paramagnéticas); las especies con todos sus electrones apareados son ligeramente repelidas (diamagnéticas).',
    whyItHappens:
      'Cada electrón desapareado aporta un momento dipolar magnético neto por espín sin cancelar; cuando los dos electrones comparten un orbital ↑↓, sus campos magnéticos se anulan.',
    examTrap:
      'Clasificar Fe²⁺ ([Ar] 3d⁶ → 4 desapareados) como diamagnético o confundir Zn²⁺ ([Ar] 3d¹⁰ → 0 desapareados) como paramagnético.',
    relatedErrorTags: ['magnetism_misclassified'],
  },

  // ================= M2B: NOMENCLATURA + OTRAS UNIDADES (REFERENCIAS CAUSALES) =================
  {
    id: 'iupac_red_book_stock',
    moduleId: 'm2b_nomenclature',
    title: 'Reglas del Libro Rojo IUPAC y Omisión de Stock',
    statement:
      'En nomenclatura Stock se indica con números romanos el estado de oxidación del catión únicamente cuando posee más de un estado posible; se omite en valencias fijas (G1, G2, Al, Zn, Cd, Ag).',
    whyItHappens:
      'Evita redundancias cuando solo existe un compuesto estequiométrico posible entre el metal y el anión.',
    examTrap:
      'Escribir "óxido de calcio (II)" o colocar el subíndice de la fórmula como número romano.',
    relatedErrorTags: ['stock_redundant_roman', 'subscript_as_roman'],
  },
  {
    id: 'lavoisier_conservation',
    moduleId: 'm2a_atoms_ponderal',
    title: 'Ley de Conservación de la Masa',
    authorAndYear: 'Antoine Lavoisier (1789)',
    statement:
      'En toda reacción química ordinaria la masa total de las sustancias reaccionantes es igual a la masa total de los productos formados.',
    whyItHappens:
      'Los átomos no se crean ni se destruyen durante un cambio químico; únicamente se reordenan sus enlaces.',
    examTrap:
      'Resolver masas estequiométricas usando directamente coeficientes no balanceados o gramos sin pasar por moles.',
    relatedErrorTags: ['mass_not_conserved'],
  },
  {
    id: 'proust_definite_proportions',
    moduleId: 'm2a_atoms_ponderal',
    title: 'Ley de las Proporciones Definidas',
    authorAndYear: 'Joseph Proust (1799)',
    statement:
      'Un compuesto químico puro contiene siempre los mismos elementos combinados en la misma proporción fija en masa, sin importar su origen.',
    whyItHappens:
      'Cada unidad fórmula posee una estequiometría atómica constante (ej. el agua siempre tiene 11.19% H y 88.81% O en masa).',
    examTrap:
      'Confundir proporciones definidas (un mismo compuesto) con proporciones múltiples de Dalton (dos compuestos distintos con los mismos elementos).',
    relatedErrorTags: ['ponderal_law_confusion'],
  },
  {
    id: 'dalton_multiple_proportions',
    moduleId: 'm2a_atoms_ponderal',
    title: 'Ley de las Proporciones Múltiples',
    authorAndYear: 'John Dalton (1803)',
    statement:
      'Cuando dos elementos se combinan para formar más de un compuesto distinto, las masas de uno que se unen a una masa fija del otro guardan una relación de números enteros sencillos.',
    whyItHappens:
      'Los átomos indivisibles en reacciones químicas se combinan en razones enteras pequeñas (ej. 1 átomo de C con 1 O en CO vs 2 O en CO₂, relación 1:2).',
    examTrap:
      'Olvidar fijar la masa del primer elemento (dividir B/A en ambos compuestos) antes de calcular la razón entre los dos.',
    relatedErrorTags: ['ponderal_law_confusion', 'dalton_ratio_error'],
  },
  {
    id: 'atomic_number_isotopes',
    moduleId: 'm2a_atoms_ponderal',
    title: 'Identidad Atómica (Z), Isótopos (A) e Iones (q)',
    statement:
      'El número atómico Z (= protones) define al elemento; el número másico A = p⁺ + n⁰ suma nucleones; la carga neta es q = p⁺ − e⁻.',
    whyItHappens:
      'Cambiar neutrones produce isótopos del mismo elemento con igual química; cambiar electrones genera cationes (+ por pérdida) o aniones (− por ganancia).',
    formulaLatex: 'A = p^+ + n^0 \\quad ; \\quad q = Z - e^-',
    examTrap:
      'Sumar la carga positiva del catión al número de electrones (en Fe²⁺ hay 26 − 2 = 24 e⁻, nunca 28 e⁻).',
    relatedErrorTags: ['cation_electron_sign_trap', 'mass_number_neutron_confusion'],
  },
  {
    id: 'avogadro_mole_empirical',
    moduleId: 'm2a_atoms_ponderal',
    title: 'Mol, Constante de Avogadro y Fórmula Empírica/Molecular',
    authorAndYear: 'Amedeo Avogadro (1811)',
    statement:
      'Un mol contiene exactamente 6.022×10²³ entidades elementales. La fórmula empírica expresa la razón molar entera mínima y la molecular es un múltiplo entero n = M_molar / M_empírica.',
    whyItHappens:
      'La masa en gramos no refleja conteos atómicos directamente porque cada elemento tiene distinta masa molar; dividir entre la masa atómica traduce porcentajes a moles comparables.',
    formulaLatex: 'n_{\\text{moles}} = \\frac{m}{M} \\quad ; \\quad \\text{Fórmula Molecular} = n \\times \\text{Fórmula Empírica}',
    examTrap:
      'Redondear precipitadamente cocientes como 1.50 o 1.33 al entero más cercano en lugar de multiplicar toda la fórmula por 2 o por 3.',
    relatedErrorTags: ['empirical_rounding_error'],
  },

  // ================= M1: MATERIA Y MEDIDAS =================
  {
    id: 'sig_figs_rules',
    moduleId: 'm1_measurements',
    title: 'Reglas de Cifras Significativas (Ceros)',
    statement:
      'Son significativos todos los dígitos distintos de cero, los ceros cautivos entre dígitos válidos y los ceros finales únicamente si existe punto decimal explícito. Los ceros a la izquierda nunca son significativos.',
    whyItHappens:
      'Los ceros iniciales (0.004050) solo ubican la coma decimal y desaparecen al escribir notación científica (4.050×10⁻³); el cero final tras decimal certifica precisión experimental.',
    examTrap:
      'Contar los ceros a la izquierda en 0.004050 (tiene 4 CS, no 6 o 7) u olvidar que 1200 sin punto decimal se toma con 2 CS.',
    relatedErrorTags: ['leading_zero_trap', 'trailing_zero_trap', 'captive_zero_missed'],
  },
  {
    id: 'rounding_add_vs_mul',
    moduleId: 'm1_measurements',
    title: 'Propagación y Redondeo: Suma/Resta vs. Producto/Cociente',
    statement:
      'En sumas y restas el resultado conserva el menor número de DECIMALES; en multiplicaciones y divisiones conserva el menor número de CIFRAS SIGNIFICATIVAS.',
    whyItHappens:
      'Al sumar alinear comas decimales, la incertidumbre absoluta más gruesa fija el último decimal confiable; al multiplicar domina la incertidumbre relativa (cifras totales).',
    examTrap:
      'Aplicar el criterio de cifras significativas a una suma (12.11 + 18.0 = 30.1 por 1 decimal, aunque 30.1 tenga 3 CS).',
    relatedErrorTags: ['add_vs_mul_rounding_confusion'],
  },
  {
    id: 'dimensional_cancellation',
    moduleId: 'm1_measurements',
    title: 'Método del Factor Unitario (Análisis Dimensional)',
    statement:
      'Cualquier magnitud puede multiplicarse por fracciones equivalentes unitarias orientando cada factor para cancelar algebraicamente la unidad previa hasta obtener la deseada.',
    whyItHappens:
      'Cada factor equivale numéricamente a 1 (ej. 1000 g / 1 kg), preservando la cantidad física mientras transforma su escala de medida.',
    formulaLatex: '\\text{Unidad}_A \\times \\frac{\\text{Unidad}_B}{\\text{Unidad}_A} = \\text{Unidad}_B',
    examTrap:
      'Invertir un factor de conversión (multiplicar en lugar de dividir) o olvidar elevar al cubo el factor al convertir cm³ a m³ (1 m³ = 10⁶ cm³).',
    relatedErrorTags: ['inverted_conversion_factor'],
  },
  {
    id: 'density_intensive_property',
    moduleId: 'm1_measurements',
    title: 'Densidad como Propiedad Intensiva y Escalas Térmicas',
    statement:
      'La densidad ρ = m / V es una propiedad intensiva independiente de la cantidad de muestra (a T constante). La escala absoluta Kelvin se relaciona mediante K = °C + 273.15.',
    whyItHappens:
      'Al duplicar la masa de una sustancia pura también se duplica su volumen, dejando invariante la razón masa/volumen.',
    formulaLatex: '\\rho = \\frac{m}{V} \\quad ; \\quad T(\\text{K}) = T(^\\circ\\text{C}) + 273.15',
    examTrap:
      'Suponer que un trozo más grande de aluminio tiene mayor densidad, o mezclar cm³/mL con litros sin convertir.',
    relatedErrorTags: ['density_extensive_trap', 'inverted_conversion_factor'],
  },
  {
    id: 'formal_charge_minimization',
    moduleId: 'm5_bonding',
    title: 'Minimización de Carga Formal en Estructuras de Lewis',
    statement:
      'Entre estructuras de Lewis válidas para una misma especie, domina la de menor magnitud de cargas formales y carga negativa sobre el átomo más electronegativo.',
    whyItHappens:
      'Menor separación de cargas reduce la energía electrostática interna de la molécula.',
    formulaLatex: 'CF = V - \\left(L + \\frac{1}{2}B\\right)',
    examTrap:
      'Contar pares enlazantes completos en vez de la mitad (B/2) al restar de los electrones de valencia V.',
    relatedErrorTags: ['formal_charge_error'],
  },
  {
    id: 'vsepr_repulsion_order',
    moduleId: 'm6_geometry',
    title: 'Jerarquía de Repulsiones RPECV',
    statement:
      'La repulsión entre dominios electrónicos alrededor del átomo central decrece en el orden: par libre–par libre (LP–LP) > par libre–par enlazante (LP–BP) > par enlazante–par enlazante (BP–BP).',
    whyItHappens:
      'Un par solitario está atraído por un solo núcleo, ocupando un volumen angular más ancho que comprime los ángulos de enlace.',
    examTrap:
      'Confundir geometría electrónica (cuenta pares libres + enlaces) con geometría molecular (solo posiciones atómicas).',
    relatedErrorTags: ['vsepr_geometry_confusion'],
  },
  {
    id: 'ideal_gas_kelvin',
    moduleId: 'm8_states_matter',
    title: 'Ley de los Gases Ideales y Escala Absoluta Kelvin',
    statement:
      'La presión, volumen, moles y temperatura absoluta de un gas ideal satisfacen PV = nRT, siendo la temperatura en Kelvin proporcional a la energía cinética promedio.',
    whyItHappens:
      'A 0 °C las moléculas aún poseen energía térmica; solo el cero absoluto (0 K = -273.15 °C) anula la energía cinética traslacional.',
    formulaLatex: 'PV = nRT \\quad ; \\quad T(\\text{K}) = T(^\\circ\\text{C}) + 273.15',
    examTrap:
      'Sustituir grados Celsius directamente en PV = nRT o en las leyes de Charles y Gay-Lussac.',
    relatedErrorTags: ['celsius_instead_of_kelvin'],
  },
  {
    id: 'octet_exceptions',
    moduleId: 'm5_bonding',
    title: 'Excepciones Reales a la Regla del Octeto',
    statement:
      'Existen tres excepciones válidas al octeto: octeto incompleto (Be, B, Al como BF₃ con 6 e⁻), moléculas con número impar de electrones (NO, NO₂) y octeto expandido usando orbitales d/hipervalencia a partir del periodo n ≥ 3 (PCl₅, SF₆, XeF₄).',
    whyItHappens:
      'Los elementos del periodo 2 (C, N, O, F) solo tienen orbitales 2s y 2p (máximo 8 e⁻) y jamás expanden su octeto; a partir de n = 3 el volumen atómico permite acomodar 10 o 12 electrones de enlace.',
    examTrap:
      'Intentar forzar un doble enlace B=F en BF₃ (generando carga formal +1 sobre F, ¡imposible!) o expandir el octeto del nitrógeno a 10 e⁻.',
    relatedErrorTags: ['octet_rule_violation'],
  },
  {
    id: 'resonance_hybrids',
    moduleId: 'm5_bonding',
    title: 'Híbridos de Resonancia y Deslocalización Electrónica',
    statement:
      'Cuando dos o más estructuras de Lewis válidas difieren únicamente en la posición de electrones π o pares libres sin mover núcleos (ej. O₃, NO₃⁻, CO₃²⁻), la molécula real es un promedio ponderado con enlaces de orden fraccionario idéntico.',
    whyItHappens:
      'Deslocalizar los electrones π sobre varios núcleos disminuye la energía cinética y estabiliza el ion o molécula.',
    examTrap:
      'Creer que el ozono O₃ alterna rápidamente entre enlace simple y doble; ambos enlaces O–O miden exactamente igual (orden 1.5).',
    relatedErrorTags: ['resonance_misconception'],
  },
  {
    id: 'bond_polarity_delta_en',
    moduleId: 'm5_bonding',
    title: 'Clasificación del Enlace por Diferencia de Electronegatividad (Δχ)',
    statement:
      'Un enlace covalente es apolar si Δχ < 0.4, covalente polar si 0.4 ≤ Δχ < 1.7 y predominantemente iónico cuando Δχ ≥ 1.7 (o entre metal alcalino/alcalinotérreo y no metal).',
    whyItHappens:
      'Una mayor asimetría en Δχ desplaza la densidad electrónica hacia el átomo más electronegativo creando polos δ⁺ y δ⁻.',
    formulaLatex: '\\Delta \\chi = |\\chi_A - \\chi_B|',
    examTrap:
      'Asumir que HCl o HF son iónicos solo por ser ácidos fuertes; ambos poseen enlace covalente polar en fase molecular.',
    relatedErrorTags: ['bond_type_mismatch'],
  },
  {
    id: 'dipole_symmetry_cancellation',
    moduleId: 'm6_geometry',
    title: 'Simetría Molecular y Cancelación Vectorial de Dipolos',
    statement:
      'Una molécula con enlaces polares puede ser APOLAR en conjunto si su geometría es simétrica sin pares libres asimétricos (ej. CO₂ lineal, BF₃ trigonal plana, CCl₄ tetraédrica, SF₆ octaédrica, XeF₄ cuadrada plana).',
    whyItHappens:
      'El momento dipolar neto μ es la suma vectorial de todos los dipolos de enlace; disposiciones perfectamente simétricas suman exactamente cero.',
    examTrap:
      'Responder que CO₂ o XeF₄ son polares solo porque los enlaces C=O o Xe–F individualmente son polares.',
    relatedErrorTags: ['dipole_symmetry_missed'],
  },
  {
    id: 'equation_atomic_balance',
    moduleId: 'm7_stoichiometry_redox',
    title: 'Balanceo Estequiométrico por Conservación Atómica',
    statement:
      'Los coeficientes estequiométricos enteros mínimos igualan el número exacto de átomos de cada elemento en reactivos y productos sin alterar jamás los subíndices químicos.',
    whyItHappens:
      'Cambiar subíndices transformaría la identidad química de las sustancias; solo los coeficientes escalan cantidades molares.',
    examTrap:
      'Dejar coeficientes múltiplos no reducidos (ej. 2 H₂ + O₂ vs 4 H₂ + 2 O₂) o alterar la fórmula de H₂O a H₂O₂ para cuadrar oxígenos.',
    relatedErrorTags: ['mass_not_conserved', 'non_minimal_coefficients'],
  },
  {
    id: 'limiting_reagent_stoichiometry',
    moduleId: 'm7_stoichiometry_redox',
    title: 'Reactivo Limitante, Pureza y Porcentaje de Rendimiento',
    statement:
      'El reactivo limitante es aquel que produce la MENOR cantidad teórica de producto según la relación molar balanceada. La pureza reduce la masa reactiva inicial y el rendimiento experimental escala el producto obtenido.',
    whyItHappens:
      'Una vez consumido el reactivo limitante la reacción se detiene inevitablemente aunque sobre el reactivo en exceso.',
    formulaLatex: '\\%\\,\\text{Rendimiento} = \\frac{\\text{Rendimiento real}}{\\text{Rendimiento teórico}} \\times 100',
    examTrap:
      'Elegir como reactivo limitante al que tiene menor masa en gramos sin convertir previamente a moles ni dividir entre su coeficiente.',
    relatedErrorTags: ['limiting_reagent_missed', 'purity_or_yield_error'],
  },
  {
    id: 'redox_electron_transfer',
    moduleId: 'm7_stoichiometry_redox',
    title: 'Transferencia Electrónica RedOx (Oxidante vs. Reductor)',
    statement:
      'La especie cuyo estado de oxidación AUMENTA se oxida (cede e⁻) y actúa como agente REDUCTOR; la especie cuyo estado de oxidación DISMINUYE se reduce (gana e⁻) y actúa como agente OXIDANTE.',
    whyItHappens:
      'La conservación de carga exige que los electrones perdidos en la oxidación sean idénticos a los ganados en la reducción.',
    examTrap:
      'Llamar "agente oxidante" al elemento que se oxida; recuerda que el agente oxidante es quien provoca la oxidación del otro reduciéndose él mismo.',
    relatedErrorTags: ['oxidizing_vs_reducing_swap', 'oxidation_state_error'],
  },
  {
    id: 'graham_effusion_law',
    moduleId: 'm8_states_matter',
    title: 'Ley de Efusión y Difusión de Graham',
    authorAndYear: 'Thomas Graham (1848)',
    statement:
      'A igualdad de temperatura y presión, las velocidades de efusión de dos gases son inversamente proporcionales a la raíz cuadrada de sus masas molares.',
    whyItHappens:
      'Como ½mv² promedio depende solo de T, las moléculas más ligeras se mueven a mayor velocidad térmica media para igualar la energía cinética.',
    formulaLatex: '\\frac{r_1}{r_2} = \\sqrt{\\frac{M_2}{M_1}}',
    examTrap:
      'Invertir las masas molares bajo la raíz cuadrada (colocar √(M₁/M₂)) o olvidar extraer la raíz cuadrada.',
    relatedErrorTags: ['graham_inversion_error'],
  },
  {
    id: 'intermolecular_boiling_point',
    moduleId: 'm8_states_matter',
    title: 'Fuerzas Intermoleculares y Puntos de Ebullición',
    statement:
      'En líquidos moleculares, la intensidad intermolecular crece típicamente en el orden: dispersión de London < dipolo–dipolo < puentes de hidrógeno (H unido a N, O o F) < ión–dipolo.',
    whyItHappens:
      'A mayor atracción entre moléculas vecinas, se requiere mayor energía térmica para vencer la cohesión líquida y pasar a vapor.',
    examTrap:
      'Suponer que H₂S hierve a mayor temperatura que H₂O por tener mayor masa molar; H₂O forma puentes de hidrógeno tridimensionales.',
    relatedErrorTags: ['imf_ranking_error'],
  },
  {
    id: 'phase_diagram_triple_critical',
    moduleId: 'm8_states_matter',
    title: 'Diagramas de Fases P–T: Punto Triple y Punto Crítico',
    statement:
      'Las curvas de un diagrama P–T representan equilibrios bifásicos; el punto triple marca el único par (T, P) donde coexisten sólido, líquido y gas en equilibrio; sobre el punto crítico existe un fluido supercrítico indistinguible.',
    whyItHappens:
      'En el agua, la pendiente negativa de la curva sólido–líquido refleja que el hielo es menos denso que el agua líquida y funde bajo alta presión.',
    examTrap:
      'Confundir el punto triple (coexistencia de las 3 fases) con el punto crítico (fin de la curva líquido–vapor).',
    relatedErrorTags: ['phase_diagram_landmark_error'],
  },
];

const LAWS_MAP = new Map(LAWS_REGISTRY.map((l) => [l.id, l]));

/** Obtiene una ficha de ley/principio por ID exacto. */
export function getLawById(id: string): LawPrincipleRecord | undefined {
  return LAWS_MAP.get(id);
}

/** Lista todas las leyes pertenecientes a un módulo curricular (`m1`..`m8`). */
export function getLawsByModule(moduleId: ChemistryModuleId): LawPrincipleRecord[] {
  return LAWS_REGISTRY.filter((l) => l.moduleId === moduleId);
}

/** Busca todas las leyes vinculadas a un `error_tag` concreto del simulador. */
export function getLawsByErrorTag(errorTag: string): LawPrincipleRecord[] {
  return LAWS_REGISTRY.filter((l) => l.relatedErrorTags.includes(errorTag));
}
