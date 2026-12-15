/**
 * @file problemGenerator.ts
 * @description Orquestador determinista del motor de ejercicios físicos (>1,500 variantes).
 * Genera problemas por dominio, dificultad, arquetipo y semilla, y reconstruye
 * cualquier problema exactamente a partir de su ID compartible (`ARCH-vX-sY`).
 */

import type {
  ArchetypeDefinition,
  DifficultyLevel,
  GeneratedProblem,
  PhysicsDomain,
  PhysicsSection,
} from '../types.ts';
import {
  ALL_ARCHETYPES,
  ARCHETYPES_BY_ID,
  getArchetypesByFilter,
} from './archetypes/index.ts';
import { drawRandomSeed, SeededRandom } from './prng.ts';

/** Parámetros de configuración para generar un problema físico. */
export interface GenerateProblemOptions {
  section?: PhysicsSection;
  domain?: PhysicsDomain;
  domains?: readonly PhysicsDomain[];
  difficulty?: DifficultyLevel;
  archetypeId?: string;
  variantIndex?: number;
  excludeVariantIndex?: number;
  seed?: number;
  excludeProblemIds?: ReadonlySet<string> | readonly string[];
}

/** Opciones para construir un mazo barajado antirracha de arquetipos físicos. */
export interface ShuffledDeckOptions {
  section?: PhysicsSection;
  domain?: PhysicsDomain;
  domains?: readonly PhysicsDomain[];
  difficulty?: DifficultyLevel;
  archetypeId?: string;
  seed?: number;
  avoidFirstArchetypeId?: string;
  avoidFirstDomain?: PhysicsDomain;
}

/** Resultado parseado de un identificador compartible de problema. */
export interface ParsedProblemId {
  archetypeId: string;
  variantIndex: number;
  seed: number;
}

/** Resumen de capacidad combinatoria del catálogo de 24 arquetipos. */
export interface CatalogCapacitySummary {
  totalArchetypes: number;
  vectorsArchetypes: number;
  kinematicsArchetypes: number;
  totalVariants: number;
  estimatedUniqueProblems: number;
}

/**
 * Parsea un ID compartible con formato `${archetypeId}-v${variantIndex}-s${seed}`
 * (ejemplo: `K2D5-v1-s482910`).
 */
export function parseProblemId(problemId: string): ParsedProblemId | null {
  const clean = problemId.trim().toUpperCase();
  const match = clean.match(/^([A-Z0-9]+)-V(\d+)-S(\d+)$/);
  if (!match) return null;
  const archetypeId = match[1];
  const variantIndex = Number(match[2]);
  const seed = Number(match[3]);
  if (!ARCHETYPES_BY_ID.has(archetypeId) || !Number.isFinite(seed)) {
    return null;
  }
  return { archetypeId, variantIndex, seed };
}

/**
 * Regenera exactamente un `GeneratedProblem` a partir de su ID determinista.
 * Retorna `null` si el identificador no coincide con un arquetipo válido.
 */
export function generateProblemById(problemId: string): GeneratedProblem | null {
  const parsed = parseProblemId(problemId);
  if (!parsed) return null;
  const archetype = ARCHETYPES_BY_ID.get(parsed.archetypeId);
  if (!archetype) return null;
  return archetype.generate(parsed.seed, parsed.variantIndex);
}

/**
 * Genera un `GeneratedProblem` determinista respetando filtros y evitando repeticiones recientes.
 */
export function generateProblem(options: GenerateProblemOptions = {}): GeneratedProblem {
  let pool = getArchetypesByFilter({
    section: options.section,
    domain: options.domain,
    domains: options.domains,
    difficulty: options.difficulty,
    archetypeId: options.archetypeId,
  });

  // Fallback seguro por si una combinación exacta de filtros queda vacía
  if (pool.length === 0 && options.difficulty !== undefined) {
    pool = getArchetypesByFilter({
      section: options.section,
      domain: options.domain,
      domains: options.domains,
      archetypeId: options.archetypeId,
    });
  }
  if (pool.length === 0) {
    pool = [...ALL_ARCHETYPES];
  }

  const excludedSet: ReadonlySet<string> = options.excludeProblemIds
    ? options.excludeProblemIds instanceof Set
      ? options.excludeProblemIds
      : new Set(options.excludeProblemIds)
    : new Set();

  const baseSeed = options.seed ?? drawRandomSeed();

  for (let attempt = 0; attempt < 16; attempt++) {
    const attemptSeed = baseSeed + attempt * 131;
    const rng = new SeededRandom(attemptSeed, 991);
    const chosenArchetype =
      options.archetypeId && ARCHETYPES_BY_ID.has(options.archetypeId)
        ? ARCHETYPES_BY_ID.get(options.archetypeId)!
        : rng.pick(pool);

    let variantIndex =
      options.variantIndex !== undefined
        ? ((options.variantIndex % chosenArchetype.variantsCount) +
            chosenArchetype.variantsCount) %
          chosenArchetype.variantsCount
        : rng.int(0, chosenArchetype.variantsCount - 1);

    if (
      options.variantIndex === undefined &&
      options.excludeVariantIndex !== undefined &&
      chosenArchetype.variantsCount > 1 &&
      variantIndex === options.excludeVariantIndex
    ) {
      variantIndex = (variantIndex + 1 + (attempt % (chosenArchetype.variantsCount - 1))) % chosenArchetype.variantsCount;
    }

    const candidate = chosenArchetype.generate(attemptSeed, variantIndex);
    if (!excludedSet.has(candidate.id) || attempt === 15) {
      return candidate;
    }
  }

  // Inalcanzable por la guarda `attempt === 15`, respaldo tipado estricto
  return pool[0].generate(baseSeed, 0);
}

/**
 * Construye una baraja completamente desordenada de arquetipos (Fisher-Yates + intercalado
 * antirracha de dominios) para recorrer todo el temario sin secuencias repetitivas.
 */
export function buildShuffledArchetypeDeck(options: ShuffledDeckOptions = {}): string[] {
  let pool = getArchetypesByFilter({
    section: options.section,
    domain: options.domain,
    domains: options.domains,
    difficulty: options.difficulty,
    archetypeId: options.archetypeId,
  });

  if (pool.length === 0 && options.difficulty !== undefined) {
    pool = getArchetypesByFilter({
      section: options.section,
      domain: options.domain,
      domains: options.domains,
      archetypeId: options.archetypeId,
    });
  }
  if (pool.length === 0) {
    pool = [...ALL_ARCHETYPES];
  }

  const rng = new SeededRandom(options.seed ?? drawRandomSeed(), 313);
  const remaining: ArchetypeDefinition[] = rng.shuffle(pool);
  const ordered: ArchetypeDefinition[] = [];

  while (remaining.length > 0) {
    const isFirst = ordered.length === 0;
    const prev = ordered[ordered.length - 1];
    let pickIdx = 0;

    if (isFirst) {
      const diffIdx = remaining.findIndex(
        (item) =>
          item.id !== options.avoidFirstArchetypeId &&
          item.domain !== options.avoidFirstDomain
      );
      if (diffIdx >= 0) {
        pickIdx = diffIdx;
      } else {
        const altArchIdx = remaining.findIndex(
          (item) => item.id !== options.avoidFirstArchetypeId
        );
        if (altArchIdx >= 0) pickIdx = altArchIdx;
      }
    } else if (prev) {
      // Alternar tanto dominio como nivel de dificultad siempre que queden candidatos distintos
      const bothDiffIdx = remaining.findIndex(
        (item) => item.domain !== prev.domain && item.difficulty !== prev.difficulty
      );
      if (bothDiffIdx >= 0) {
        pickIdx = bothDiffIdx;
      } else {
        const diffDomainIdx = remaining.findIndex((item) => item.domain !== prev.domain);
        if (diffDomainIdx >= 0) pickIdx = diffDomainIdx;
      }
    }

    const [picked] = remaining.splice(pickIdx, 1);
    ordered.push(picked);
  }

  return ordered.map((a) => a.id);
}

/**
 * Calcula las métricas reales de volumen del catálogo de Física I.
 */
export function getCatalogCapacitySummary(): CatalogCapacitySummary {
  const vectorsArchetypes = ALL_ARCHETYPES.filter((a) => a.section === 'vectors').length;
  const kinematicsArchetypes = ALL_ARCHETYPES.filter((a) => a.section === 'kinematics').length;
  const totalVariants = ALL_ARCHETYPES.reduce((acc, a) => acc + a.variantsCount, 0);
  // Cada variante tiene al menos 25–30 combinaciones paramétricas limpias distintas
  const estimatedUniqueProblems = totalVariants * 25;

  return {
    totalArchetypes: ALL_ARCHETYPES.length,
    vectorsArchetypes,
    kinematicsArchetypes,
    totalVariants,
    estimatedUniqueProblems,
  };
}
