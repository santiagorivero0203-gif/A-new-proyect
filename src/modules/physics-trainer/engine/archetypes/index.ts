/**
 * @file index.ts
 * @description Registro central de los 24 arquetipos deterministas de `physics-trainer`
 * (V1–V5, K1D1–K1D6, FF1–FF6, K2D1–K2D7).
 */

import type {
  ArchetypeDefinition,
  DifficultyLevel,
  PhysicsDomain,
  PhysicsSection,
} from '../../types.ts';
import { FREE_FALL_ARCHETYPES } from './freefall.archetypes.ts';
import { KINEMATICS_1D_ARCHETYPES } from './kinematics1d.archetypes.ts';
import { KINEMATICS_2D_ARCHETYPES } from './kinematics2d.archetypes.ts';
import { VECTORS_ARCHETYPES } from './vectors.archetypes.ts';

/** Lista maestra inmutable de los 24 arquetipos físicos oficiales. */
export const ALL_ARCHETYPES: readonly ArchetypeDefinition[] = [
  ...VECTORS_ARCHETYPES,
  ...KINEMATICS_1D_ARCHETYPES,
  ...FREE_FALL_ARCHETYPES,
  ...KINEMATICS_2D_ARCHETYPES,
];

/** Mapa indexado por ID (`V1`, `K1D4`, `FF6`, `K2D5`, etc.). */
export const ARCHETYPES_BY_ID: ReadonlyMap<string, ArchetypeDefinition> = new Map(
  ALL_ARCHETYPES.map((arch) => [arch.id, arch])
);

/** Opciones de filtrado de arquetipos. */
export interface ArchetypeFilterOptions {
  section?: PhysicsSection;
  domain?: PhysicsDomain;
  domains?: readonly PhysicsDomain[];
  difficulty?: DifficultyLevel;
  archetypeId?: string;
}

/**
 * Filtra los 24 arquetipos según sección, dominio(s), dificultad o ID específico.
 */
export function getArchetypesByFilter(
  options: ArchetypeFilterOptions = {}
): ArchetypeDefinition[] {
  return ALL_ARCHETYPES.filter((arch) => {
    if (options.archetypeId && arch.id !== options.archetypeId) return false;
    if (options.section && arch.section !== options.section) return false;
    if (options.domain && arch.domain !== options.domain) return false;
    if (options.domains && options.domains.length > 0 && !options.domains.includes(arch.domain)) {
      return false;
    }
    if (options.difficulty && arch.difficulty !== options.difficulty) return false;
    return true;
  });
}

export {
  VECTORS_ARCHETYPES,
  KINEMATICS_1D_ARCHETYPES,
  FREE_FALL_ARCHETYPES,
  KINEMATICS_2D_ARCHETYPES,
};
