/**
 * ==============================================================================
 * REGISTRO MODULAR DE FUENTES ACADÉMICAS (CURRICULUM SOURCE PACKS)
 * ==============================================================================
 * Registra el paquete oficial verificado con las fuentes del estudiante:
 * - PQ1 (3401): Guía PQI EB (2026), Preparaduría 1 (Hojas 1–3), Tabla de Valencias,
 *   Tabla Cationes-Aniones, Factores de Conversión, Cifras Significativas y Leyes Ponderales.
 * - Matemática I (8206): Métodos de Graficación (Pedro Alson) y 3 Juegos de Parciales.
 * - Física General I (2106): Cronograma 2-2026 y Guía 1 de Vectores (Alfaro-Monger).
 * ==============================================================================
 */

import type { CurriculumSourcePack } from '../../types/masteryEngine.types.ts';

const DEFAULT_BASE_SOURCE_PACK: CurriculumSourcePack = {
  id: 'base-cpe-ciencias-v1',
  title: 'Motor Base Ciencias & Matemática',
  courseCode: 'CPE-CORE',
  subject: 'Mixto',
  status: 'BASE_ENGINE',
  preferredNomenclatureSystems: ['STOCK', 'IUPAC', 'TRADITIONAL'],
  intervalStyle: 'PAREN',
  notes: 'Arquitectura procedural base sin calibración de cátedra específica.',
};

const UCV_CIENCIAS_2026_SOURCE_PACK: CurriculumSourcePack = {
  id: 'ucv-ciencias-2-2026',
  title: 'Fuentes Oficiales UCV Ciencias 2-2026 (PQ1 3401 · Mate I 8206 · Física I 2106)',
  courseCode: 'UCV-2-2026',
  subject: 'Mixto',
  status: 'SOURCE_VERIFIED',
  preferredNomenclatureSystems: ['STOCK', 'IUPAC', 'TRADITIONAL'],
  intervalStyle: 'PAREN',
  notes:
    'Calibrado con Guía PQI EB (2026), Preparaduría 1 (Talleres 1–3), Factores de Conversión y Leyes Ponderales, Métodos de Graficación y Juegos de Parciales de Pedro Alson, y Guía 1 de Vectores de Física General I.',
};

const registeredPacks = new Map<string, CurriculumSourcePack>([
  [DEFAULT_BASE_SOURCE_PACK.id, DEFAULT_BASE_SOURCE_PACK],
  [UCV_CIENCIAS_2026_SOURCE_PACK.id, UCV_CIENCIAS_2026_SOURCE_PACK],
]);

let activePackId: string = UCV_CIENCIAS_2026_SOURCE_PACK.id;

/**
 * Devuelve todas las fuentes curriculares registradas en el motor.
 */
export function getSourcePacks(): CurriculumSourcePack[] {
  return Array.from(registeredPacks.values());
}

/**
 * Obtiene la fuente curricular actualmente activa.
 */
export function getActiveSourcePack(): CurriculumSourcePack {
  return registeredPacks.get(activePackId) ?? UCV_CIENCIAS_2026_SOURCE_PACK;
}

/**
 * Registra o actualiza una fuente curricular.
 */
export function registerCurriculumSourcePack(pack: CurriculumSourcePack): void {
  registeredPacks.set(pack.id, pack);
}

/**
 * Cambia la fuente activa si existe en el registro.
 */
export function setActiveSourcePack(packId: string): CurriculumSourcePack {
  if (registeredPacks.has(packId)) {
    activePackId = packId;
  }
  return getActiveSourcePack();
}
