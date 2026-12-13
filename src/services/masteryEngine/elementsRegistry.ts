/**
 * ==============================================================================
 * REGISTRO DE ELEMENTOS QUÍMICOS ESENCIALES Y GENERADOR DE PRÁCTICA AISLADA
 * ==============================================================================
 * Catálogo verificado de 53 elementos fundamentales en Química General y
 * Bachillerato, con 4 plantillas pedagógicas por elemento (~200+ variantes):
 * 1. Símbolo -> Nombre oficial IUPAC en español.
 * 2. Nombre y número atómico Z -> Símbolo químico (sensible a mayúsculas).
 * 3. Elemento -> Estados de oxidación habituales en compuestos inorgánicos.
 * 4. Elemento -> Familia periódica y clasificación metálica.
 * ==============================================================================
 */

import type { MasteryExerciseVariant } from '../../types/masteryEngine.types.ts';
import {
  buildFourOptions,
  formatHumanChemicalFormula,
  hashSeed,
  pickDistractors,
  shuffleDeterministic,
} from './seededRandom.ts';

/**
 * Definición química verificada de un elemento periódico.
 */
export interface EssentialElementEntry {
  z: number;
  symbol: string;
  name: string;
  latinRoot?: string;
  group: number;
  period: number;
  familyLabel: string;
  classification: 'Metal' | 'No metal' | 'Metaloide' | 'Gas noble';
  /** Estados de oxidación más frecuentes en química inorgánica general. */
  oxidationStates: readonly number[];
  /** Símbolos visualmente cercanos para construir distractores pedagógicos inteligentes. */
  confusableSymbols?: readonly string[];
  /** Nota sobre comportamiento anfótero o dual según la Tabla de Valencias UCV. */
  amphotericNote?: string;
}

/**
 * Definición oficial de cationes especiales y aniones poliatómicos (Tabla Cationes-Aniones UCV).
 */
export interface OfficialIonEntry {
  id: string;
  formulaPlain: string;
  formulaLatex: string;
  name: string;
  systematicName?: string;
  charge: number;
  kind: 'Catión' | 'Anión';
}

/**
 * Catálogo verificado de 53 elementos esenciales.
 */
export const ESSENTIAL_ELEMENTS_CATALOG: readonly EssentialElementEntry[] = [
  { z: 1, symbol: 'H', name: 'Hidrógeno', group: 1, period: 1, familyLabel: 'No metal (Hidrógeno)', classification: 'No metal', oxidationStates: [-1, 1], confusableSymbols: ['He', 'Hg', 'Hf'] },
  { z: 2, symbol: 'He', name: 'Helio', group: 18, period: 1, familyLabel: 'Gas noble (Grupo 18)', classification: 'Gas noble', oxidationStates: [0], confusableSymbols: ['H', 'Hg', 'Ne'] },
  { z: 3, symbol: 'Li', name: 'Litio', group: 1, period: 2, familyLabel: 'Alcalino (Grupo 1)', classification: 'Metal', oxidationStates: [1], confusableSymbols: ['Na', 'Be', 'La'] },
  { z: 4, symbol: 'Be', name: 'Berilio', group: 2, period: 2, familyLabel: 'Alcalinotérreo (Grupo 2)', classification: 'Metal', oxidationStates: [2], confusableSymbols: ['B', 'Ba', 'Bi', 'Br'] },
  { z: 5, symbol: 'B', name: 'Boro', group: 13, period: 2, familyLabel: 'Térreo (Grupo 13)', classification: 'Metaloide', oxidationStates: [3], confusableSymbols: ['Be', 'Br', 'Ba', 'Bi'] },
  { z: 6, symbol: 'C', name: 'Carbono', group: 14, period: 2, familyLabel: 'Carbonoide (Grupo 14)', classification: 'No metal', oxidationStates: [-4, 2, 4], confusableSymbols: ['Ca', 'Co', 'Cu', 'Cr'] },
  { z: 7, symbol: 'N', name: 'Nitrógeno', latinRoot: 'nitr', group: 15, period: 2, familyLabel: 'Nitrogenoide (Grupo 15)', classification: 'No metal', oxidationStates: [-3, 1, 2, 3, 4, 5], confusableSymbols: ['Na', 'Ni', 'Ne'] },
  { z: 8, symbol: 'O', name: 'Oxígeno', group: 16, period: 2, familyLabel: 'Calcógeno / Anfígeno (Grupo 16)', classification: 'No metal', oxidationStates: [-2, -1], confusableSymbols: ['Os', 'S', 'F'] },
  { z: 9, symbol: 'F', name: 'Flúor', group: 17, period: 2, familyLabel: 'Halógeno (Grupo 17)', classification: 'No metal', oxidationStates: [-1], confusableSymbols: ['Fe', 'P', 'Cl'] },
  { z: 10, symbol: 'Ne', name: 'Neón', group: 18, period: 2, familyLabel: 'Gas noble (Grupo 18)', classification: 'Gas noble', oxidationStates: [0], confusableSymbols: ['N', 'Ni', 'Na'] },
  { z: 11, symbol: 'Na', name: 'Sodio', latinRoot: 'natr', group: 1, period: 3, familyLabel: 'Alcalino (Grupo 1)', classification: 'Metal', oxidationStates: [1], confusableSymbols: ['S', 'N', 'Ni', 'K'] },
  { z: 12, symbol: 'Mg', name: 'Magnesio', group: 2, period: 3, familyLabel: 'Alcalinotérreo (Grupo 2)', classification: 'Metal', oxidationStates: [2], confusableSymbols: ['Mn', 'Hg', 'Al'] },
  { z: 13, symbol: 'Al', name: 'Aluminio', group: 13, period: 3, familyLabel: 'Térreo / Post-transición (Grupo 13)', classification: 'Metal', oxidationStates: [3], confusableSymbols: ['Ag', 'Au', 'Ar'] },
  { z: 14, symbol: 'Si', name: 'Silicio', group: 14, period: 3, familyLabel: 'Carbonoide (Grupo 14)', classification: 'Metaloide', oxidationStates: [-4, 4], confusableSymbols: ['S', 'Se', 'Sn', 'Sb'] },
  { z: 15, symbol: 'P', name: 'Fósforo', latinRoot: 'fosfor', group: 15, period: 3, familyLabel: 'Nitrogenoide (Grupo 15)', classification: 'No metal', oxidationStates: [-3, 3, 5], confusableSymbols: ['K', 'Pt', 'Pb', 'Pd'] },
  { z: 16, symbol: 'S', name: 'Azufre', latinRoot: 'sulfur', group: 16, period: 3, familyLabel: 'Calcógeno / Anfígeno (Grupo 16)', classification: 'No metal', oxidationStates: [-2, 2, 4, 6], confusableSymbols: ['Se', 'Si', 'Na', 'Sb'] },
  { z: 17, symbol: 'Cl', name: 'Cloro', group: 17, period: 3, familyLabel: 'Halógeno (Grupo 17)', classification: 'No metal', oxidationStates: [-1, 1, 3, 5, 7], confusableSymbols: ['C', 'Ca', 'Cr', 'Co'] },
  { z: 18, symbol: 'Ar', name: 'Argón', group: 18, period: 3, familyLabel: 'Gas noble (Grupo 18)', classification: 'Gas noble', oxidationStates: [0], confusableSymbols: ['Ag', 'Au', 'Al', 'As'] },
  { z: 19, symbol: 'K', name: 'Potasio', latinRoot: 'kal', group: 1, period: 4, familyLabel: 'Alcalino (Grupo 1)', classification: 'Metal', oxidationStates: [1], confusableSymbols: ['P', 'Kr', 'Na'] },
  { z: 20, symbol: 'Ca', name: 'Calcio', group: 2, period: 4, familyLabel: 'Alcalinotérreo (Grupo 2)', classification: 'Metal', oxidationStates: [2], confusableSymbols: ['C', 'Cd', 'Co', 'Cu'] },
  { z: 21, symbol: 'Sc', name: 'Escandio', group: 3, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [3], confusableSymbols: ['Se', 'Si', 'Sb'] },
  { z: 22, symbol: 'Ti', name: 'Titanio', group: 4, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 3, 4], confusableSymbols: ['Te', 'Tl', 'Fe'] },
  { z: 23, symbol: 'V', name: 'Vanadio', group: 5, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 3, 4, 5], confusableSymbols: ['Cr', 'Mn', 'Ti'], amphotericNote: 'Anfótero: actúa como metal con +2, +3 y como no metal con +4, +5.' },
  { z: 24, symbol: 'Cr', name: 'Cromo', group: 6, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 3, 6], confusableSymbols: ['C', 'Cl', 'Co', 'Cu'], amphotericNote: 'Anfótero: actúa como metal con +2, +3 (sales crómicas) y con +6 en cromatos y dicromatos.' },
  { z: 25, symbol: 'Mn', name: 'Manganeso', group: 7, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 3, 4, 6, 7], confusableSymbols: ['Mg', 'Fe', 'Zn'], amphotericNote: 'Anfótero: con +2, +3 es metal; con +4 forma MnO2, con +6 manganato y con +7 permanganato.' },
  { z: 26, symbol: 'Fe', name: 'Hierro', latinRoot: 'ferr', group: 8, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 3], confusableSymbols: ['F', 'Co', 'Ni'] },
  { z: 27, symbol: 'Co', name: 'Cobalto', group: 9, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 3], confusableSymbols: ['C', 'Cu', 'Ca', 'Cr'] },
  { z: 28, symbol: 'Ni', name: 'Níquel', group: 10, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 3], confusableSymbols: ['N', 'Na', 'Ne'] },
  { z: 29, symbol: 'Cu', name: 'Cobre', latinRoot: 'cupr', group: 11, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [1, 2], confusableSymbols: ['Co', 'Ca', 'C', 'Cr'] },
  { z: 30, symbol: 'Zn', name: 'Zinc', group: 12, period: 4, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2], confusableSymbols: ['Sn', 'Cd', 'Fe'] },
  { z: 31, symbol: 'Ga', name: 'Galio', group: 13, period: 4, familyLabel: 'Térreo / Post-transición (Grupo 13)', classification: 'Metal', oxidationStates: [3], confusableSymbols: ['Ge', 'Al', 'Ca'] },
  { z: 32, symbol: 'Ge', name: 'Germanio', group: 14, period: 4, familyLabel: 'Carbonoide (Grupo 14)', classification: 'Metaloide', oxidationStates: [2, 4], confusableSymbols: ['Ga', 'Se', 'Si'] },
  { z: 33, symbol: 'As', name: 'Arsénico', group: 15, period: 4, familyLabel: 'Nitrogenoide (Grupo 15)', classification: 'Metaloide', oxidationStates: [-3, 3, 5], confusableSymbols: ['Ar', 'Ag', 'Au', 'Sb'] },
  { z: 34, symbol: 'Se', name: 'Selenio', group: 16, period: 4, familyLabel: 'Calcógeno / Anfígeno (Grupo 16)', classification: 'No metal', oxidationStates: [-2, 4, 6], confusableSymbols: ['S', 'Si', 'Sn', 'Sc'] },
  { z: 35, symbol: 'Br', name: 'Bromo', group: 17, period: 4, familyLabel: 'Halógeno (Grupo 17)', classification: 'No metal', oxidationStates: [-1, 1, 3, 5, 7], confusableSymbols: ['B', 'Ba', 'Be', 'Bi'] },
  { z: 36, symbol: 'Kr', name: 'Kriptón', group: 18, period: 4, familyLabel: 'Gas noble (Grupo 18)', classification: 'Gas noble', oxidationStates: [0, 2], confusableSymbols: ['K', 'Xe', 'Ar'] },
  { z: 37, symbol: 'Rb', name: 'Rubidio', group: 1, period: 5, familyLabel: 'Alcalino (Grupo 1)', classification: 'Metal', oxidationStates: [1], confusableSymbols: ['Ra', 'Sr', 'Ba'] },
  { z: 38, symbol: 'Sr', name: 'Estroncio', group: 2, period: 5, familyLabel: 'Alcalinotérreo (Grupo 2)', classification: 'Metal', oxidationStates: [2], confusableSymbols: ['Sn', 'Sb', 'S', 'Se'] },
  { z: 46, symbol: 'Pd', name: 'Paladio', group: 10, period: 5, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 4], confusableSymbols: ['Pb', 'Pt', 'P'] },
  { z: 47, symbol: 'Ag', name: 'Plata', latinRoot: 'argent', group: 11, period: 5, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [1], confusableSymbols: ['Au', 'Al', 'Ar', 'Hg'] },
  { z: 48, symbol: 'Cd', name: 'Cadmio', group: 12, period: 5, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2], confusableSymbols: ['Ca', 'Co', 'Zn'] },
  { z: 50, symbol: 'Sn', name: 'Estaño', latinRoot: 'estann', group: 14, period: 5, familyLabel: 'Carbonoide / Post-transición (Grupo 14)', classification: 'Metal', oxidationStates: [2, 4], confusableSymbols: ['Sb', 'Sr', 'Si', 'Zn'] },
  { z: 51, symbol: 'Sb', name: 'Antimonio', latinRoot: 'estib', group: 15, period: 5, familyLabel: 'Nitrogenoide (Grupo 15)', classification: 'Metaloide', oxidationStates: [-3, 3, 5], confusableSymbols: ['Sn', 'Sr', 'S', 'Se'] },
  { z: 52, symbol: 'Te', name: 'Telurio', group: 16, period: 5, familyLabel: 'Calcógeno / Anfígeno (Grupo 16)', classification: 'Metaloide', oxidationStates: [-2, 4, 6], confusableSymbols: ['Ti', 'Se', 'Tl'] },
  { z: 53, symbol: 'I', name: 'Yodo', group: 17, period: 5, familyLabel: 'Halógeno (Grupo 17)', classification: 'No metal', oxidationStates: [-1, 1, 3, 5, 7], confusableSymbols: ['Br', 'Cl', 'F'] },
  { z: 54, symbol: 'Xe', name: 'Xenón', group: 18, period: 5, familyLabel: 'Gas noble (Grupo 18)', classification: 'Gas noble', oxidationStates: [0, 2, 4, 6], confusableSymbols: ['Kr', 'Ar', 'Ne'] },
  { z: 55, symbol: 'Cs', name: 'Cesio', group: 1, period: 6, familyLabel: 'Alcalino (Grupo 1)', classification: 'Metal', oxidationStates: [1], confusableSymbols: ['Ca', 'Cd', 'Rb'] },
  { z: 56, symbol: 'Ba', name: 'Bario', group: 2, period: 6, familyLabel: 'Alcalinotérreo (Grupo 2)', classification: 'Metal', oxidationStates: [2], confusableSymbols: ['B', 'Be', 'Br', 'Bi'] },
  { z: 78, symbol: 'Pt', name: 'Platino', group: 10, period: 6, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [2, 4], confusableSymbols: ['Pb', 'Pd', 'P', 'Ag'] },
  { z: 79, symbol: 'Au', name: 'Oro', latinRoot: 'aur', group: 11, period: 6, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [1, 3], confusableSymbols: ['Ag', 'Al', 'Ar', 'Hg'] },
  { z: 80, symbol: 'Hg', name: 'Mercurio', latinRoot: 'mercur', group: 12, period: 6, familyLabel: 'Metal de transición (Bloque d)', classification: 'Metal', oxidationStates: [1, 2], confusableSymbols: ['H', 'He', 'Mg', 'Ag'] },
  { z: 82, symbol: 'Pb', name: 'Plomo', latinRoot: 'plumb', group: 14, period: 6, familyLabel: 'Carbonoide / Post-transición (Grupo 14)', classification: 'Metal', oxidationStates: [2, 4], confusableSymbols: ['P', 'Pd', 'Pt', 'Sb'] },
  { z: 83, symbol: 'Bi', name: 'Bismuto', group: 15, period: 6, familyLabel: 'Nitrogenoide / Post-transición (Grupo 15)', classification: 'Metal', oxidationStates: [3, 5], confusableSymbols: ['B', 'Ba', 'Be', 'Br'], amphotericNote: 'Anfótero: +3 carácter básico, +5 carácter ácido (bismutatos).' },
];

/**
 * Catálogo oficial de cationes especiales y oxianiones/aniones poliatómicos
 * extraído de Tabla Cationes-Aniones.docx y Guía PQI EB (2026) pág. 6.
 */
export const OFFICIAL_POLYATOMIC_AND_SPECIAL_IONS: readonly OfficialIonEntry[] = [
  { id: 'ion-h3o', formulaPlain: 'H3O+', formulaLatex: '\\mathrm{H_3O^+}', name: 'Ion hidronio', systematicName: 'ion oxonio', charge: 1, kind: 'Catión' },
  { id: 'ion-nh4', formulaPlain: 'NH4+', formulaLatex: '\\mathrm{NH_4^+}', name: 'Ion amonio', systematicName: 'ion azanio', charge: 1, kind: 'Catión' },
  { id: 'ion-ph4', formulaPlain: 'PH4+', formulaLatex: '\\mathrm{PH_4^+}', name: 'Ion fosfonio', systematicName: 'ion fosfanio', charge: 1, kind: 'Catión' },
  { id: 'ion-hg2', formulaPlain: 'Hg2(2+)', formulaLatex: '\\mathrm{Hg_2^{2+}}', name: 'Ion mercurioso / mercurio (I)', charge: 2, kind: 'Catión' },
  { id: 'ion-o2-perox', formulaPlain: 'O2(2-)', formulaLatex: '\\mathrm{O_2^{2-}}', name: 'Ion peróxido', charge: -2, kind: 'Anión' },
  { id: 'ion-oh', formulaPlain: 'OH-', formulaLatex: '\\mathrm{OH^-}', name: 'Ion hidróxido (oxhidrilo)', charge: -1, kind: 'Anión' },
  { id: 'ion-cn', formulaPlain: 'CN-', formulaLatex: '\\mathrm{CN^-}', name: 'Ion cianuro', charge: -1, kind: 'Anión' },
  { id: 'ion-scn', formulaPlain: 'SCN-', formulaLatex: '\\mathrm{SCN^-}', name: 'Ion tiocianato', charge: -1, kind: 'Anión' },
  { id: 'ion-c2o4', formulaPlain: 'C2O4(2-)', formulaLatex: '\\mathrm{C_2O_4^{2-}}', name: 'Ion oxalato', charge: -2, kind: 'Anión' },
  { id: 'ion-acet', formulaPlain: 'CH3COO-', formulaLatex: '\\mathrm{CH_3COO^-}', name: 'Ion acetato', charge: -1, kind: 'Anión' },
  { id: 'ion-clo', formulaPlain: 'ClO-', formulaLatex: '\\mathrm{ClO^-}', name: 'Ion hipoclorito', systematicName: 'ion monoxoclorato (I)', charge: -1, kind: 'Anión' },
  { id: 'ion-clo2', formulaPlain: 'ClO2-', formulaLatex: '\\mathrm{ClO_2^-}', name: 'Ion clorito', systematicName: 'ion dioxoclorato (III)', charge: -1, kind: 'Anión' },
  { id: 'ion-clo3', formulaPlain: 'ClO3-', formulaLatex: '\\mathrm{ClO_3^-}', name: 'Ion clorato', systematicName: 'ion trioxoclorato (V)', charge: -1, kind: 'Anión' },
  { id: 'ion-clo4', formulaPlain: 'ClO4-', formulaLatex: '\\mathrm{ClO_4^-}', name: 'Ion perclorato', systematicName: 'ion tetraoxoclorato (VII)', charge: -1, kind: 'Anión' },
  { id: 'ion-io3', formulaPlain: 'IO3-', formulaLatex: '\\mathrm{IO_3^-}', name: 'Ion yodato', systematicName: 'ion trioxoyodato (V)', charge: -1, kind: 'Anión' },
  { id: 'ion-io4', formulaPlain: 'IO4-', formulaLatex: '\\mathrm{IO_4^-}', name: 'Ion peryodato', systematicName: 'ion tetraoxoyodato (VII)', charge: -1, kind: 'Anión' },
  { id: 'ion-no2', formulaPlain: 'NO2-', formulaLatex: '\\mathrm{NO_2^-}', name: 'Ion nitrito', systematicName: 'ion dioxonitrato (III)', charge: -1, kind: 'Anión' },
  { id: 'ion-no3', formulaPlain: 'NO3-', formulaLatex: '\\mathrm{NO_3^-}', name: 'Ion nitrato', systematicName: 'ion trioxonitrato (V)', charge: -1, kind: 'Anión' },
  { id: 'ion-so3', formulaPlain: 'SO3(2-)', formulaLatex: '\\mathrm{SO_3^{2-}}', name: 'Ion sulfito', systematicName: 'ion trioxosulfato (IV)', charge: -2, kind: 'Anión' },
  { id: 'ion-so4', formulaPlain: 'SO4(2-)', formulaLatex: '\\mathrm{SO_4^{2-}}', name: 'Ion sulfato', systematicName: 'ion tetraoxosulfato (VI)', charge: -2, kind: 'Anión' },
  { id: 'ion-hso3', formulaPlain: 'HSO3-', formulaLatex: '\\mathrm{HSO_3^-}', name: 'Ion bisulfito (hidrogenosulfito)', systematicName: 'ion hidrógeno trioxosulfato (IV)', charge: -1, kind: 'Anión' },
  { id: 'ion-hso4', formulaPlain: 'HSO4-', formulaLatex: '\\mathrm{HSO_4^-}', name: 'Ion bisulfato (hidrogenosulfato)', systematicName: 'ion hidrógeno tetraoxosulfato (VI)', charge: -1, kind: 'Anión' },
  { id: 'ion-s2o3', formulaPlain: 'S2O3(2-)', formulaLatex: '\\mathrm{S_2O_3^{2-}}', name: 'Ion tiosulfato', charge: -2, kind: 'Anión' },
  { id: 'ion-co3', formulaPlain: 'CO3(2-)', formulaLatex: '\\mathrm{CO_3^{2-}}', name: 'Ion carbonato', systematicName: 'ion trioxocarbonato (IV)', charge: -2, kind: 'Anión' },
  { id: 'ion-hco3', formulaPlain: 'HCO3-', formulaLatex: '\\mathrm{HCO_3^-}', name: 'Ion bicarbonato (hidrogenocarbonato)', systematicName: 'ion hidrógenotrioxocarbonato (IV)', charge: -1, kind: 'Anión' },
  { id: 'ion-po3', formulaPlain: 'PO3(3-)', formulaLatex: '\\mathrm{PO_3^{3-}}', name: 'Ion fosfito', charge: -3, kind: 'Anión' },
  { id: 'ion-po4', formulaPlain: 'PO4(3-)', formulaLatex: '\\mathrm{PO_4^{3-}}', name: 'Ion fosfato (ortofosfato)', systematicName: 'ion tetraoxofosfato (V)', charge: -3, kind: 'Anión' },
  { id: 'ion-hpo4', formulaPlain: 'HPO4(2-)', formulaLatex: '\\mathrm{HPO_4^{2-}}', name: 'Ion hidrogenofosfato (fosfato ácido)', charge: -2, kind: 'Anión' },
  { id: 'ion-h2po4', formulaPlain: 'H2PO4-', formulaLatex: '\\mathrm{H_2PO_4^-}', name: 'Ion fosfato diácido (dihidrogenofosfato)', systematicName: 'ion dihidrógenotetraoxofosfato (V)', charge: -1, kind: 'Anión' },
  { id: 'ion-cro4', formulaPlain: 'CrO4(2-)', formulaLatex: '\\mathrm{CrO_4^{2-}}', name: 'Ion cromato', systematicName: 'ion tetraoxocromato (VI)', charge: -2, kind: 'Anión' },
  { id: 'ion-cr2o7', formulaPlain: 'Cr2O7(2-)', formulaLatex: '\\mathrm{Cr_2O_7^{2-}}', name: 'Ion dicromato', systematicName: 'ion heptaoxodicromato(2-)', charge: -2, kind: 'Anión' },
  { id: 'ion-mno4-2', formulaPlain: 'MnO4(2-)', formulaLatex: '\\mathrm{MnO_4^{2-}}', name: 'Ion manganato', charge: -2, kind: 'Anión' },
  { id: 'ion-mno4', formulaPlain: 'MnO4-', formulaLatex: '\\mathrm{MnO_4^-}', name: 'Ion permanganato', systematicName: 'ion tetraoxomanganato (VII)', charge: -1, kind: 'Anión' },
  { id: 'ion-n3', formulaPlain: 'N3-', formulaLatex: '\\mathrm{N_3^-}', name: 'Ion azida', charge: -1, kind: 'Anión' },
  { id: 'ion-fe-cn-6-4', formulaPlain: '[Fe(CN)6]4-', formulaLatex: '\\mathrm{[Fe(CN)_6]^{4-}}', name: 'Ion ferrocianuro', charge: -4, kind: 'Anión' },
  { id: 'ion-fe-cn-6-3', formulaPlain: '[Fe(CN)6]3-', formulaLatex: '\\mathrm{[Fe(CN)_6]^{3-}}', name: 'Ion ferricianuro', charge: -3, kind: 'Anión' },
];

const ALL_FAMILY_LABELS: readonly string[] = Array.from(
  new Set(ESSENTIAL_ELEMENTS_CATALOG.map((el) => el.familyLabel))
);

/**
 * Formatea una lista de estados de oxidación de forma legible con signos (ej. "+2, +3").
 */
function formatOxidationList(states: readonly number[]): string {
  return states.map((s) => (s > 0 ? `+${s}` : String(s))).join(', ');
}

/**
 * Selecciona 3 elementos distractores priorizando símbolos parecidos para entrenar precisión.
 */
function pickConfusableElements(
  target: EssentialElementEntry,
  seed: number
): EssentialElementEntry[] {
  const priorityMatches = (target.confusableSymbols ?? [])
    .map((sym) => ESSENTIAL_ELEMENTS_CATALOG.find((el) => el.symbol === sym))
    .filter((el): el is EssentialElementEntry => Boolean(el && el.symbol !== target.symbol));

  const fallback = pickDistractors(
    ESSENTIAL_ELEMENTS_CATALOG,
    (el) => el.symbol === target.symbol || priorityMatches.some((p) => p.symbol === el.symbol),
    3,
    seed
  );

  return [...priorityMatches, ...fallback].slice(0, 3);
}

/**
 * Genera el banco completo de variantes de práctica aislada sobre elementos químicos.
 */
export function generateElementSoloVariants(sourcePackId: string): MasteryExerciseVariant[] {
  const variants: MasteryExerciseVariant[] = [];

  for (const el of ESSENTIAL_ELEMENTS_CATALOG) {
    const paddedZ = String(el.z).padStart(3, '0');
    const oxString = formatOxidationList(el.oxidationStates);
    const difficulty = el.z <= 20 ? 'Básico' : el.z <= 56 ? 'Intermedio' : 'Avanzado';

    // -------------------------------------------------------------------------
    // 1. Símbolo químico -> Nombre exacto del elemento
    // -------------------------------------------------------------------------
    {
      const seed = hashSeed(`elem-sym-${el.symbol}`);
      const distractors = pickConfusableElements(el, seed);
      const { options, correctOptionId } = buildFourOptions(
        { text: el.name },
        distractors.map((d) => ({ text: d.name })),
        seed
      );

      variants.push({
        id: `elem-sym-${paddedZ}`,
        seed,
        domain: 'ELEMENTS_SOLO',
        subject: 'Química',
        subtopic: 'Símbolo → Nombre',
        microSkillId: `elem:${el.symbol}:name`,
        difficulty,
        interactionKind: 'DIRECT_INPUT',
        promptText: `Identifica el nombre oficial del elemento químico cuyo símbolo es $\\mathrm{${el.symbol}}$ ($Z = ${el.z}$):`,
        featuredLatex: `\\mathrm{^{${el.z}}${el.symbol}}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [el.name],
        directInputPlaceholder: 'Ej. Hierro, Sodio, Potasio...',
        caseSensitiveFormula: false,
        explanationText: `El símbolo ${el.symbol} (Z = ${el.z}) corresponde a ${el.name}, ubicado en el periodo ${el.period} y grupo ${el.group}.`,
        stepByStepLatex: [
          `\\text{Símbolo dado: } \\mathrm{${el.symbol}} \\quad (Z = ${el.z})`,
          el.latinRoot
            ? `\\text{Raíz latina asociada: } \\textit{${el.latinRoot}-} \\rightarrow \\text{${el.name}}`
            : `\\text{Ubicación periódica: Grupo ${el.group}, Periodo ${el.period}}`,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 2. Nombre del elemento -> Símbolo químico exacto (sensible a mayúsculas)
    // -------------------------------------------------------------------------
    {
      const seed = hashSeed(`elem-name-${el.symbol}`);
      const distractors = pickConfusableElements(el, seed);
      const { options, correctOptionId } = buildFourOptions(
        { text: el.symbol, latex: `\\mathrm{${el.symbol}}` },
        distractors.map((d) => ({ text: d.symbol, latex: `\\mathrm{${d.symbol}}` })),
        seed
      );

      variants.push({
        id: `elem-name-${paddedZ}`,
        seed,
        domain: 'ELEMENTS_SOLO',
        subject: 'Química',
        subtopic: 'Nombre → Símbolo',
        microSkillId: `elem:${el.symbol}:symbol`,
        difficulty,
        interactionKind: 'DIRECT_INPUT',
        promptText: `Escribe o selecciona el símbolo químico IUPAC del elemento **${el.name}** (Grupo ${el.group}):`,
        featuredLatex: `\\text{${el.name}} \\quad (Z = ${el.z})`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [el.symbol],
        directInputPlaceholder: 'Respeta mayúscula inicial (ej. Fe, Na, Sn)',
        caseSensitiveFormula: true,
        explanationText: `Por convención IUPAC, la primera letra del símbolo siempre es mayúscula y la segunda (si existe) minúscula: ${el.symbol}.`,
        stepByStepLatex: [
          `\\text{Elemento: ${el.name} } (Z = ${el.z})`,
          `\\text{Símbolo exacto: } \\mathrm{${el.symbol}}`,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 3. Elemento -> Estados de oxidación habituales
    // -------------------------------------------------------------------------
    if (el.oxidationStates.some((s) => s !== 0)) {
      const seed = hashSeed(`elem-ox-${el.symbol}`);
      const oxPools = [
        [-1, 1],
        [1],
        [2],
        [3],
        [1, 2],
        [2, 3],
        [1, 3],
        [2, 4],
        [-2, 2, 4, 6],
        [-1, 1, 3, 5, 7],
        [-3, 3, 5],
        [-4, 2, 4],
        [2, 3, 6],
        [2, 3, 4, 6, 7],
      ];

      const distractorStrings = shuffleDeterministic(
        oxPools
          .map((pool) => formatOxidationList(pool))
          .filter((str) => str !== oxString),
        seed
      ).slice(0, 3);

      const { options, correctOptionId } = buildFourOptions(
        { text: oxString },
        distractorStrings.map((str) => ({ text: str })),
        seed
      );

      variants.push({
        id: `elem-ox-${paddedZ}`,
        seed,
        domain: 'ELEMENTS_SOLO',
        subject: 'Química',
        subtopic: 'Estados de Oxidación',
        microSkillId: `elem:${el.symbol}:oxidation`,
        difficulty: el.oxidationStates.length >= 3 ? 'Avanzado' : difficulty,
        interactionKind: 'MULTIPLE_CHOICE',
        promptText: `¿Cuáles son los estados de oxidación más frecuentes de **${el.name}** ($\\mathrm{${el.symbol}}$) en compuestos inorgánicos?`,
        featuredLatex: `\\mathrm{${el.symbol}} \\quad \\text{(${el.familyLabel})}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [oxString],
        explanationText: `${el.name} (${el.symbol}) pertenece al grupo ${el.group} (${el.familyLabel}) y actúa principalmente con estados de oxidación ${oxString}.${el.amphotericNote ? ` ${el.amphotericNote}` : ''}`,
        stepByStepLatex: [
          `\\text{Grupo periódico: } ${el.group} \\; \\text{(${el.classification})}`,
          `\\text{Estados de oxidación habituales: } ${oxString}`,
        ],
        sourcePackId,
      });
    }

    // -------------------------------------------------------------------------
    // 4. Elemento -> Familia periódica y clasificación
    // -------------------------------------------------------------------------
    {
      const seed = hashSeed(`elem-fam-${el.symbol}`);
      const distractors = pickDistractors(
        ALL_FAMILY_LABELS,
        (lbl) => lbl === el.familyLabel,
        3,
        seed
      );
      const { options, correctOptionId } = buildFourOptions(
        { text: el.familyLabel },
        distractors.map((lbl) => ({ text: lbl })),
        seed
      );

      variants.push({
        id: `elem-fam-${paddedZ}`,
        seed,
        domain: 'ELEMENTS_SOLO',
        subject: 'Química',
        subtopic: 'Familia Periódica',
        microSkillId: `elem:${el.symbol}:family`,
        difficulty,
        interactionKind: 'FLASH_DRILL',
        promptText: `¿A qué familia o grupo periódico pertenece el elemento **${el.name}** ($\\mathrm{${el.symbol}}$)?`,
        featuredLatex: `\\mathrm{${el.symbol}} \\quad (Z = ${el.z},\\; \\text{Periodo } ${el.period})`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [el.familyLabel, el.classification],
        explanationText: `${el.name} está en el grupo ${el.group} de la tabla periódica (${el.familyLabel}) y se clasifica como ${el.classification}.`,
        stepByStepLatex: [
          `\\text{Clasificación general: ${el.classification}}`,
          `\\text{Familia: ${el.familyLabel}}`,
        ],
        sourcePackId,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Cationes y Aniones Poliatómicos Oficiales (Tabla Cationes-Aniones UCV)
  // ---------------------------------------------------------------------------
  for (const ion of OFFICIAL_POLYATOMIC_AND_SPECIAL_IONS) {
    const chargeText = ion.charge > 0 ? `${ion.charge}+` : `${Math.abs(ion.charge)}-`;

    // 5a. Fórmula del Ion -> Nombre y Carga
    {
      const seed = hashSeed(`ion-name-${ion.id}`);
      const distractors = pickDistractors(
        OFFICIAL_POLYATOMIC_AND_SPECIAL_IONS,
        (other) => other.id === ion.id || other.name === ion.name,
        3,
        seed
      );
      const { options, correctOptionId } = buildFourOptions(
        { text: `${ion.name} (carga ${chargeText})` },
        distractors.map((d) => ({
          text: `${d.name} (carga ${d.charge > 0 ? `${d.charge}+` : `${Math.abs(d.charge)}-`})`,
        })),
        seed
      );

      variants.push({
        id: `elem-${ion.id}-name`,
        seed,
        domain: 'ELEMENTS_SOLO',
        subject: 'Química',
        subtopic: 'Cationes & Aniones UCV',
        microSkillId: `ion:${ion.id}:name`,
        difficulty: Math.abs(ion.charge) >= 2 ? 'Intermedio' : 'Básico',
        interactionKind: 'DIRECT_INPUT',
        promptText: `Identifica el nombre común y la carga neta del siguiente **${ion.kind}** oficial de la Tabla Cationes-Aniones:`,
        featuredLatex: ion.formulaLatex,
        options,
        correctOptionId,
        acceptedDirectAnswers: [ion.name, ion.name.replace(/^Ion\s+/i, ''), ...(ion.systematicName ? [ion.systematicName] : [])],
        directInputPlaceholder: 'Ej. Ion sulfato, Ion amonio, Permanganato...',
        caseSensitiveFormula: false,
        explanationText: `La especie $${ion.formulaLatex}$ corresponde a ${ion.name} con carga neta ${chargeText}${ion.systematicName ? ` (sistemática Guía EB: ${ion.systematicName})` : ''}.`,
        stepByStepLatex: [
          `${ion.formulaLatex} \\rightarrow \\text{${ion.name}}`,
          `\\text{Carga neta del ion: } ${chargeText}`,
        ],
        sourcePackId,
      });
    }

    // 5b. Nombre del Ion -> Fórmula y Carga Exacta
    {
      const seed = hashSeed(`ion-form-${ion.id}`);
      const distractors = pickDistractors(
        OFFICIAL_POLYATOMIC_AND_SPECIAL_IONS,
        (other) => other.id === ion.id || other.formulaLatex === ion.formulaLatex,
        3,
        seed
      );
      const { options, correctOptionId } = buildFourOptions(
        { text: formatHumanChemicalFormula(ion.formulaPlain), latex: ion.formulaLatex },
        distractors.map((d) => ({
          text: formatHumanChemicalFormula(d.formulaPlain),
          latex: d.formulaLatex,
        })),
        seed
      );

      variants.push({
        id: `elem-${ion.id}-form`,
        seed,
        domain: 'ELEMENTS_SOLO',
        subject: 'Química',
        subtopic: 'Fórmula de Iones Poliatómicos',
        microSkillId: `ion:${ion.id}:formula`,
        difficulty: Math.abs(ion.charge) >= 2 ? 'Intermedio' : 'Básico',
        interactionKind: 'FLASH_DRILL',
        promptText: `Selecciona la fórmula y carga exacta correspondiente al **${ion.name}**${ion.systematicName ? ` (*${ion.systematicName}*)` : ''}:`,
        featuredLatex: `\\text{${ion.name}}`,
        options,
        correctOptionId,
        acceptedDirectAnswers: [ion.formulaPlain, formatHumanChemicalFormula(ion.formulaPlain)],
        caseSensitiveFormula: true,
        explanationText: `El ${ion.name} se formula exactamente como $${ion.formulaLatex}$ (carga ${chargeText}).`,
        stepByStepLatex: [`\\text{${ion.name}} \\equiv ${ion.formulaLatex}`],
        sourcePackId,
      });
    }
  }

  return variants;
}

