/**
 * ==============================================================================
 * ORQUESTADOR CENTRAL DEL MOTOR DE DOMINIO PROCEDURAL (500+ VARIANTES)
 * ==============================================================================
 * Unifica los cuatro dominios de entrenamiento intensivo:
 * - ELEMENTS_SOLO (Elementos Químicos Aislados)
 * - NOMENCLATURE (Nomenclatura Inorgánica: Stock, IUPAC, Tradicional y Fórmulas)
 * - FUNCTIONS_ANALYSIS (Dominio, Rango, Cortes, Paridad e Imágenes de f(x))
 * - CARTESIAN_GRAPHS (Lectura e Interacción en el Plano Cartesiano SVG)
 *
 * Incluye:
 * - Caché determinista en memoria por configuración de fuente activa.
 * - Algoritmo de Repetición Espaciada SM-2 por micro-habilidad (isomórfico).
 * - Validador simbólico para modo Escritura Directa.
 * - Adaptador directo al tipo Question[] del Simulador de Exámenes.
 * ==============================================================================
 */

import type { Question } from '../../types/exam.types.ts';
import type {
  MasteryCatalogStats,
  MasteryDashboardSummary,
  MasteryDifficulty,
  MasteryDomain,
  MasteryExerciseVariant,
  MasteryQueryFilter,
  SkillMasteryRecord,
} from '../../types/masteryEngine.types.ts';
import { generateElementSoloVariants } from './elementsRegistry.ts';
import {
  generateCartesianGraphVariants,
  generateFunctionsAnalysisVariants,
} from './functionsAndGraphsGenerator.ts';
import { generateNomenclatureVariants } from './nomenclatureGenerator.ts';
import { generateConversionsAndPonderalVariants } from './conversionsAndPonderalGenerator.ts';
import { generateVectorsPhysicsVariants } from './vectorsPhysicsGenerator.ts';
import {
  expandCartesianGraphsBank,
  expandConversionsAndPonderalBank,
  expandElementsSoloBank,
  expandFunctionsAnalysisBank,
  expandNomenclatureBank,
  expandVectorsPhysicsBank,
} from './massiveBankExpander.ts';
import {
  hashSeed,
  normalizeFormulaText,
  normalizeSpanishText,
  shuffleDeterministic,
} from './seededRandom.ts';
import { getActiveSourcePack } from './sourcePacksRegistry.ts';

const MASTERY_STORAGE_PREFIX = 'cpe_';
const MASTERY_STORAGE_SUFFIX = '_mastery_engine_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

let cachedSignature = '';
let cachedVariants: MasteryExerciseVariant[] = [];

function getStorageKey(userId: string): string {
  return `${MASTERY_STORAGE_PREFIX}${userId || 'default'}${MASTERY_STORAGE_SUFFIX}`;
}

function readSkillMap(userId: string): Record<string, SkillMasteryRecord> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSkillMap(userId: string, records: Record<string, SkillMasteryRecord>): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(records));
  } catch {
    // Ignorar errores de cuota de almacenamiento local
  }
}

/**
 * Construye o recupera de caché el catálogo completo del motor según la fuente activa.
 */
function ensureCatalog(): MasteryExerciseVariant[] {
  const pack = getActiveSourcePack();
  const signature = `${pack.id}::${pack.intervalStyle}::${pack.preferredNomenclatureSystems.join(',')}`;

  if (cachedSignature === signature && cachedVariants.length > 0) {
    return cachedVariants;
  }

  const all: MasteryExerciseVariant[] = [
    ...generateElementSoloVariants(pack.id),
    ...expandElementsSoloBank(pack.id),
    ...generateNomenclatureVariants(pack.id, pack.preferredNomenclatureSystems),
    ...expandNomenclatureBank(pack.id),
    ...generateConversionsAndPonderalVariants(pack.id),
    ...expandConversionsAndPonderalBank(pack.id),
    ...generateFunctionsAnalysisVariants(pack.id, pack.intervalStyle),
    ...expandFunctionsAnalysisBank(pack.id, pack.intervalStyle),
    ...generateCartesianGraphVariants(pack.id),
    ...expandCartesianGraphsBank(pack.id),
    ...generateVectorsPhysicsVariants(pack.id),
    ...expandVectorsPhysicsBank(pack.id),
  ];

  cachedSignature = signature;
  cachedVariants = all;
  return cachedVariants;
}

/**
 * Servicio público del Motor de Dominio Procedural y Repetición Espaciada.
 */
export const masteryEngineService = {
  /**
   * Fuerza la regeneración del catálogo (útil al registrar o activar una nueva fuente).
   */
  invalidateCache(): void {
    cachedSignature = '';
    cachedVariants = [];
  },

  /**
   * Retorna todas las variantes del catálogo aplicando filtros opcionales.
   */
  getAllVariants(filter?: MasteryQueryFilter): MasteryExerciseVariant[] {
    const all = ensureCatalog();
    if (!filter) return all;

    const q = filter.searchQuery ? normalizeSpanishText(filter.searchQuery) : '';

    return all.filter((v) => {
      if (filter.domain && v.domain !== filter.domain) return false;
      if (filter.subject && v.subject !== filter.subject) return false;
      if (filter.difficulty && v.difficulty !== filter.difficulty) return false;
      if (filter.subtopic && v.subtopic !== filter.subtopic) return false;
      if (filter.interactionKind && v.interactionKind !== filter.interactionKind) return false;
      if (q) {
        const haystack = normalizeSpanishText(
          `${v.promptText} ${v.subtopic} ${v.featuredLatex ?? ''} ${v.acceptedDirectAnswers.join(' ')}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  },

  /**
   * Retorna estadísticas cuantitativas del catálogo activo (conteos por dominio y dificultad).
   */
  getCatalogStats(): MasteryCatalogStats {
    const all = ensureCatalog();
    const byDomain: Record<MasteryDomain, number> = {
      ELEMENTS_SOLO: 0,
      NOMENCLATURE: 0,
      CONVERSIONS_AND_PONDERAL: 0,
      FUNCTIONS_ANALYSIS: 0,
      CARTESIAN_GRAPHS: 0,
      VECTORS_PHYSICS: 0,
    };
    const byDifficulty: Record<MasteryDifficulty, number> = {
      Básico: 0,
      Intermedio: 0,
      Avanzado: 0,
    };
    const microSkills = new Set<string>();

    for (const v of all) {
      byDomain[v.domain] += 1;
      byDifficulty[v.difficulty] += 1;
      microSkills.add(v.microSkillId);
    }

    return {
      totalVariants: all.length,
      uniqueMicroSkills: microSkills.size,
      byDomain,
      byDifficulty,
      activeSourcePack: getActiveSourcePack(),
    };
  },

  /**
   * Lista los subtemas disponibles para un dominio (o todos) junto a su cantidad exacta de variantes.
   */
  getSubtopicsForDomain(domain?: MasteryDomain): Array<{ subtopic: string; count: number }> {
    const all = ensureCatalog();
    const counts = new Map<string, number>();
    for (const v of all) {
      if (!domain || v.domain === domain) {
        counts.set(v.subtopic, (counts.get(v.subtopic) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([subtopic, count]) => ({ subtopic, count }))
      .sort((a, b) => b.count - a.count || a.subtopic.localeCompare(b.subtopic, 'es'));
  },

  /**
   * Extrae un lote adaptativo priorizando micro-habilidades vencidas en SM-2,
   * puntos débiles (menor masteryScore) y ejercicios aún no practicados ni repetidos.
   */
  getAdaptiveBatch(
    userId: string,
    options?: MasteryQueryFilter & {
      limit?: number;
      sessionSeed?: number;
      excludeVariantIds?: ReadonlySet<string>;
    }
  ): MasteryExerciseVariant[] {
    const limit = options?.limit ?? 20;
    const pool = this.getAllVariants(options);
    if (pool.length === 0) return [];

    const skillMap = readSkillMap(userId);
    const now = Date.now();
    const baseSeed = options?.sessionSeed ?? hashSeed(`${userId}-${pool.length}`);
    const preShuffled = shuffleDeterministic(pool, baseSeed);
    const excluded = options?.excludeVariantIds;

    const scored = preShuffled.map((variant, idx) => {
      const rec = skillMap[variant.microSkillId];
      let priority = 0;

      if (!rec) {
        // Aún sin practicar: prioridad media-alta para descubrir cobertura
        priority = 60;
      } else if (rec.nextReviewMs <= now) {
        // Vencida en SM-2: máxima prioridad más déficit de dominio
        priority = 120 + (100 - rec.masteryScore);
      } else if (rec.masteryScore < 80) {
        // Aún en consolidación
        priority = 80 + (100 - rec.masteryScore);
      } else {
        // Dominada: menor prioridad
        priority = 10 + (100 - rec.masteryScore);
      }

      if (excluded && excluded.has(variant.id)) {
        // Evitar repetir variantes ya mostradas en sesiones consecutivas mientras haya otras
        priority -= 250;
      }

      return { variant, priority, tieBreaker: idx };
    });

    scored.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.tieBreaker - b.tieBreaker;
    });

    return scored.slice(0, limit).map((item) => item.variant);
  },

  /**
   * Valida una respuesta escrita en modo Escritura Directa.
   */
  checkDirectAnswer(variant: MasteryExerciseVariant, rawInput: string): boolean {
    const trimmed = rawInput.trim();
    if (!trimmed) return false;

    if (variant.caseSensitiveFormula) {
      const userNorm = normalizeFormulaText(trimmed, true);
      return variant.acceptedDirectAnswers.some(
        (ans) => normalizeFormulaText(ans, true) === userNorm
      );
    }

    const userTextNorm = normalizeSpanishText(trimmed);
    const userFormulaNorm = normalizeFormulaText(trimmed, false);
    return variant.acceptedDirectAnswers.some(
      (ans) =>
        normalizeSpanishText(ans) === userTextNorm ||
        normalizeFormulaText(ans, false) === userFormulaNorm
    );
  },

  /**
   * Registra un intento de respuesta y actualiza los parámetros SM-2 de la micro-habilidad.
   */
  recordAttempt(
    userId: string,
    variant: MasteryExerciseVariant,
    isCorrect: boolean
  ): SkillMasteryRecord {
    const skillMap = readSkillMap(userId);
    const now = Date.now();
    const prev = skillMap[variant.microSkillId];

    const attempts = (prev?.attempts ?? 0) + 1;
    const correct = (prev?.correct ?? 0) + (isCorrect ? 1 : 0);
    const streak = isCorrect ? (prev?.streak ?? 0) + 1 : 0;

    // Ajuste simplificado del algoritmo SM-2 (calidad q = 5 si acierta, q = 2 si falla)
    const quality = isCorrect ? 5 : 2;
    const prevEf = prev?.easeFactor ?? 2.5;
    const nextEf = Math.max(
      1.3,
      Number((prevEf + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
    );

    let intervalDays = 1;
    if (!isCorrect) {
      intervalDays = 0; // Repaso inmediato
    } else if (streak === 1) {
      intervalDays = 1;
    } else if (streak === 2) {
      intervalDays = 3;
    } else {
      intervalDays = Math.min(30, Math.round((prev?.intervalDays || 2) * nextEf));
    }

    const accuracy = Math.round((correct / attempts) * 100);
    const streakBonus = Math.min(20, streak * 5);
    const masteryScore = isCorrect
      ? Math.min(100, Math.round(accuracy * 0.8 + streakBonus))
      : Math.max(0, Math.round((prev?.masteryScore ?? 40) * 0.7));

    const updated: SkillMasteryRecord = {
      microSkillId: variant.microSkillId,
      domain: variant.domain,
      subtopic: variant.subtopic,
      attempts,
      correct,
      streak,
      easeFactor: nextEf,
      intervalDays,
      nextReviewMs: now + intervalDays * DAY_MS,
      lastPracticedMs: now,
      masteryScore,
    };

    skillMap[variant.microSkillId] = updated;
    writeSkillMap(userId, skillMap);
    return updated;
  },

  /**
   * Devuelve el tablero consolidado de progreso SM-2 del estudiante.
   */
  getUserMasteryOverview(userId: string): MasteryDashboardSummary {
    const skillMap = readSkillMap(userId);
    const records = Object.values(skillMap);
    const now = Date.now();

    const byDomain: MasteryDashboardSummary['byDomain'] = {
      ELEMENTS_SOLO: { attempts: 0, correct: 0, averageMastery: 0 },
      NOMENCLATURE: { attempts: 0, correct: 0, averageMastery: 0 },
      CONVERSIONS_AND_PONDERAL: { attempts: 0, correct: 0, averageMastery: 0 },
      FUNCTIONS_ANALYSIS: { attempts: 0, correct: 0, averageMastery: 0 },
      CARTESIAN_GRAPHS: { attempts: 0, correct: 0, averageMastery: 0 },
      VECTORS_PHYSICS: { attempts: 0, correct: 0, averageMastery: 0 },
    };

    const domainCounts: Record<MasteryDomain, number> = {
      ELEMENTS_SOLO: 0,
      NOMENCLATURE: 0,
      CONVERSIONS_AND_PONDERAL: 0,
      FUNCTIONS_ANALYSIS: 0,
      CARTESIAN_GRAPHS: 0,
      VECTORS_PHYSICS: 0,
    };
    const domainMasterySums: Record<MasteryDomain, number> = {
      ELEMENTS_SOLO: 0,
      NOMENCLATURE: 0,
      CONVERSIONS_AND_PONDERAL: 0,
      FUNCTIONS_ANALYSIS: 0,
      CARTESIAN_GRAPHS: 0,
      VECTORS_PHYSICS: 0,
    };

    let masteredSkillsCount = 0;
    let dueForReviewCount = 0;
    let totalAttempts = 0;
    let masterySum = 0;

    for (const rec of records) {
      totalAttempts += rec.attempts;
      masterySum += rec.masteryScore;
      if (rec.masteryScore >= 85) masteredSkillsCount += 1;
      if (rec.nextReviewMs <= now) dueForReviewCount += 1;

      byDomain[rec.domain].attempts += rec.attempts;
      byDomain[rec.domain].correct += rec.correct;
      domainCounts[rec.domain] += 1;
      domainMasterySums[rec.domain] += rec.masteryScore;
    }

    (Object.keys(byDomain) as MasteryDomain[]).forEach((dom) => {
      const count = domainCounts[dom];
      byDomain[dom].averageMastery = count > 0 ? Math.round(domainMasterySums[dom] / count) : 0;
    });

    const weakestSkills = [...records]
      .filter((r) => r.masteryScore < 85)
      .sort((a, b) => a.masteryScore - b.masteryScore)
      .slice(0, 5);

    return {
      totalTrackedSkills: records.length,
      masteredSkillsCount,
      dueForReviewCount,
      globalMasteryScore: records.length > 0 ? Math.round(masterySum / records.length) : 0,
      totalAttempts,
      weakestSkills,
      byDomain,
    };
  },

  /**
   * Reinicia el progreso SM-2 guardado para el usuario indicado.
   */
  resetUserMasteryProgress(userId: string): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(getStorageKey(userId));
  },

  /**
   * Adapta cualquier lote de variantes al formato Question[] de SimulatorEngine
   * para lanzar simulacros cronometrados con el motor principal de exámenes.
   */
  toExamSimulatorQuestions(variants: readonly MasteryExerciseVariant[]): Question[] {
    return variants.map((v) => ({
      id: v.id,
      subject: v.subject,
      topic: v.subtopic,
      difficulty: v.difficulty,
      targetProfiles: ['santiago_fisica_ucv', 'prima_bachillerato_5', 'andres_bachillerato_1'],
      questionText: v.promptText,
      latexFormula: v.featuredLatex,
      cartesianScene: v.cartesianScene,
      options: v.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        latex: opt.latex,
      })),
      correctOptionId: v.correctOptionId,
      explanation: v.explanationText,
      explanationLatex: v.stepByStepLatex.join(' \\\\ '),
      explanationStepsLatex: v.stepByStepLatex,
      sourceExam: `Motor Procedural (${v.sourcePackId})`,
    }));
  },
};

