/**
 * ==============================================================================
 * SISTEMA DE ENLACES COMPARTIBLES POR QUIZ (URLS DETERMINISTAS SIN SESIÓN)
 * ==============================================================================
 * Codifica y resuelve enlaces independientes para cualquier quiz o evaluación:
 * - TAILORED: `?quiz=<examId>[&n=<count>]` (Mafe, Santiago, Andrés y Prima).
 * - PROCEDURAL: `?pquiz=<domain>&n=<count>&seed=<seed>[&diff=<diff>][&sub=<subtopic>]`
 *   (Motor Procedural de 5,014 variantes con semilla exacta para compartir el mismo lote).
 * - GUIDE: `?guideQuiz=<guideId>[&n=<count>]` (Guías deconstruidas en 7 pilares).
 * - SUBJECT: `?subjectQuiz=<subject>&n=<count>[&profile=<profile>][&seed=<seed>]`.
 * - UCV: `?ucvQuiz=<integral|diagnostic|module>[&mod=<moduleId>][&n=<count>]`.
 * ==============================================================================
 */

import type { AcademicSubject, Question } from '../types/exam.types';
import type {
  MasteryDifficulty,
  MasteryDomain,
} from '../types/masteryEngine.types';
import { convertDeconstructedToQuestions } from '../types/deconstruction.types';
import {
  ALL_ANDRES_DECONSTRUCTED_GUIDES,
  ALL_ANDRES_QUESTIONS,
  ANDRES_TAILORED_EXAMS,
} from '../data/andres_curriculum_hub';
import { getSimulatorQuestionsForGuide, type AndresGuideKey } from '../data/andres';
import {
  ALL_MAFE_DECONSTRUCTED_GUIDES,
  ALL_MAFE_QUESTIONS,
  DESIGN_THEORY_QUESTIONS,
  MODERN_DESIGN_HISTORY_QUESTIONS,
  NOTION_COLOR_QUESTIONS,
  NOTION_MATH_QUESTIONS,
} from '../data/mafe_curriculum_hub';
import {
  SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES,
  SANTIAGO_SEMESTER_1_QUESTIONS,
} from '../data/santiago_curriculum_hub';
import { UCV_CURRICULUM_MODULES, UCV_EXAM_BANK } from '../data/ucv_intro_course_data';
import {
  PROFILE_TAILORED_EXAMS,
  QUESTION_BANK,
  getQuestionsForProfile,
  getQuestionsForTailoredExam,
} from '../lib/questionBank';
import { masteryEngineService } from '../services/masteryEngine/index';
import { shuffleDeterministic } from '../services/masteryEngine/seededRandom';
import { getEnrichedGuide } from '../services/guideTopicEnricher';

/** Dominios aceptados en enlaces del Motor Procedural. */
export type ProceduralShareDomain = 'ALL_DOMAINS' | MasteryDomain;

/** Descriptor estructurado de un quiz compartible por URL. */
export type SharedQuizDescriptor =
  | {
      kind: 'TAILORED';
      examId: string;
      count?: number;
    }
  | {
      kind: 'PROCEDURAL';
      domain: ProceduralShareDomain;
      count: number;
      seed: number;
      difficulty?: MasteryDifficulty;
      subtopic?: string;
    }
  | {
      kind: 'GUIDE';
      guideId: string;
      count?: number;
    }
  | {
      kind: 'SUBJECT';
      subject: AcademicSubject | 'TODAS';
      profileId?: string;
      count: number;
      seed?: number;
    }
  | {
      kind: 'UCV';
      ucvKind: 'integral' | 'diagnostic' | 'module';
      moduleId?: string;
      count?: number;
    };

/** Quiz completamente resuelto y listo para ejecutarse con o sin sesión iniciada. */
export interface ResolvedSharedQuiz {
  descriptor: SharedQuizDescriptor;
  title: string;
  subtitle: string;
  badge: string;
  subjectLabel: string;
  durationMinutes: number;
  questions: Question[];
  shareUrl: string;
}

const VALID_PROCEDURAL_DOMAINS: ReadonlySet<ProceduralShareDomain> = new Set([
  'ALL_DOMAINS',
  'ELEMENTS_SOLO',
  'NOMENCLATURE',
  'CONVERSIONS_AND_PONDERAL',
  'FUNCTIONS_ANALYSIS',
  'CARTESIAN_GRAPHS',
  'VECTORS_PHYSICS',
]);

const VALID_DIFFICULTIES: ReadonlySet<MasteryDifficulty> = new Set([
  'Básico',
  'Intermedio',
  'Avanzado',
]);

const VALID_SUBJECTS: ReadonlySet<string> = new Set([
  'TODAS',
  'Matemática',
  'Física',
  'Química',
  'Biología',
  'Castellano',
  'Diseño',
]);

const DOMAIN_LABELS: Record<ProceduralShareDomain, string> = {
  ALL_DOMAINS: 'Todos los Temas (Mixto)',
  ELEMENTS_SOLO: 'Elementos & Iones',
  NOMENCLATURE: 'Nomenclatura Química PQ1',
  CONVERSIONS_AND_PONDERAL: 'Conversiones S.I. & Ponderales',
  FUNCTIONS_ANALYSIS: 'Funciones f(x), Límites y Derivadas',
  CARTESIAN_GRAPHS: 'Plano Cartesiano SVG',
  VECTORS_PHYSICS: 'Vectores & Rotación de Ejes (Física I)',
};

function clampQuestionCount(raw: string | null, fallback: number, max = 100): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(max, Math.round(parsed));
}

/**
 * Construye una URL compartible absoluta para el descriptor de quiz indicado.
 */
export function buildQuizShareUrl(
  descriptor: SharedQuizDescriptor,
  baseUrl?: string
): string {
  const originBase =
    baseUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://cpe.local/');

  const params = new URLSearchParams();

  switch (descriptor.kind) {
    case 'TAILORED':
      params.set('quiz', descriptor.examId);
      if (descriptor.count && descriptor.count > 0) {
        params.set('n', String(descriptor.count));
      }
      break;

    case 'PROCEDURAL':
      params.set('pquiz', descriptor.domain);
      params.set('n', String(Math.max(1, Math.min(100, descriptor.count))));
      params.set('seed', String(descriptor.seed));
      if (descriptor.difficulty) {
        params.set('diff', descriptor.difficulty);
      }
      if (descriptor.subtopic && descriptor.subtopic !== 'ALL') {
        params.set('sub', descriptor.subtopic);
      }
      break;

    case 'GUIDE':
      params.set('guideQuiz', descriptor.guideId);
      if (descriptor.count && descriptor.count > 0) {
        params.set('n', String(descriptor.count));
      }
      break;

    case 'SUBJECT':
      params.set('subjectQuiz', descriptor.subject);
      params.set('n', String(Math.max(1, Math.min(100, descriptor.count))));
      if (descriptor.profileId) {
        params.set('profile', descriptor.profileId);
      }
      if (descriptor.seed) {
        params.set('seed', String(descriptor.seed));
      }
      break;

    case 'UCV':
      params.set('ucvQuiz', descriptor.ucvKind);
      if (descriptor.moduleId) {
        params.set('mod', descriptor.moduleId);
      }
      if (descriptor.count && descriptor.count > 0) {
        params.set('n', String(descriptor.count));
      }
      break;
  }

  return `${originBase}?${params.toString()}`;
}

/**
 * Parsea la cadena de búsqueda de la URL (`window.location.search`) y extrae un
 * descriptor de quiz compartible válido, o `null` si no existe.
 */
export function parseQuizShareParams(search: string): SharedQuizDescriptor | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);

  const examId = params.get('quiz');
  if (examId) {
    const countRaw = params.get('n');
    return {
      kind: 'TAILORED',
      examId,
      count: countRaw ? clampQuestionCount(countRaw, 10) : undefined,
    };
  }

  const pDomain = params.get('pquiz') as ProceduralShareDomain | null;
  if (pDomain && VALID_PROCEDURAL_DOMAINS.has(pDomain)) {
    const count = clampQuestionCount(params.get('n'), 15);
    const seedRaw = Number(params.get('seed'));
    const seed = Number.isFinite(seedRaw) ? seedRaw : 101;
    const diffRaw = params.get('diff') as MasteryDifficulty | null;
    const difficulty =
      diffRaw && VALID_DIFFICULTIES.has(diffRaw) ? diffRaw : undefined;
    const subtopic = params.get('sub') || undefined;
    return {
      kind: 'PROCEDURAL',
      domain: pDomain,
      count,
      seed,
      difficulty,
      subtopic,
    };
  }

  const guideId = params.get('guideQuiz');
  if (guideId) {
    const countRaw = params.get('n');
    return {
      kind: 'GUIDE',
      guideId,
      count: countRaw ? clampQuestionCount(countRaw, 20) : undefined,
    };
  }

  const subjRaw = params.get('subjectQuiz');
  if (subjRaw && VALID_SUBJECTS.has(subjRaw)) {
    const count = clampQuestionCount(params.get('n'), 15);
    const profileId = params.get('profile') || undefined;
    const seedRaw = Number(params.get('seed'));
    return {
      kind: 'SUBJECT',
      subject: subjRaw as AcademicSubject | 'TODAS',
      profileId,
      count,
      seed: Number.isFinite(seedRaw) && seedRaw > 0 ? seedRaw : 2026,
    };
  }

  const ucvKind = params.get('ucvQuiz');
  if (ucvKind === 'integral' || ucvKind === 'diagnostic' || ucvKind === 'module') {
    const countRaw = params.get('n');
    return {
      kind: 'UCV',
      ucvKind,
      moduleId: params.get('mod') || undefined,
      count: countRaw ? clampQuestionCount(countRaw, 15) : undefined,
    };
  }

  return null;
}

/**
 * Resuelve cualquier descriptor compartible en su lote completo de preguntas, título y metadatos.
 */
export function resolveSharedQuiz(
  descriptor: SharedQuizDescriptor,
  baseUrl?: string
): ResolvedSharedQuiz | null {
  const shareUrl = buildQuizShareUrl(descriptor, baseUrl);

  if (descriptor.kind === 'TAILORED') {
    const allTailored = [...PROFILE_TAILORED_EXAMS, ...ANDRES_TAILORED_EXAMS];
    const found = allTailored.find((ex) => ex.id === descriptor.examId);
    if (!found) return null;

    let questions = getQuestionsForTailoredExam(found);
    if (
      found.profileId === 'santiago_fisica_ucv' &&
      !found.fixedQuestionIds?.length &&
      descriptor.count
    ) {
      const procedural = masteryEngineService.toExamSimulatorQuestions(
        masteryEngineService.getAdaptiveBatch('shared_guest', {
          subject:
            found.targetSubject === 'Matemática' ||
            found.targetSubject === 'Física' ||
            found.targetSubject === 'Química'
              ? found.targetSubject
              : undefined,
          limit: descriptor.count,
          sessionSeed: 2026,
        })
      );
      if (procedural.length > 0) {
        questions = procedural;
      }
    }

    const limit = descriptor.count
      ? Math.max(1, Math.min(descriptor.count, questions.length))
      : questions.length;
    const finalQuestions = questions.slice(0, limit);

    return {
      descriptor,
      title: found.title,
      subtitle: found.subtitle,
      badge: found.badge,
      subjectLabel: found.targetSubject,
      durationMinutes: Math.max(10, Math.round((finalQuestions.length / Math.max(1, found.questionCount)) * found.durationMinutes)),
      questions: finalQuestions,
      shareUrl,
    };
  }

  if (descriptor.kind === 'PROCEDURAL') {
    const batch = masteryEngineService.getAdaptiveBatch('shared_guest', {
      domain: descriptor.domain === 'ALL_DOMAINS' ? undefined : descriptor.domain,
      difficulty: descriptor.difficulty,
      subtopic: descriptor.subtopic,
      limit: descriptor.count,
      sessionSeed: descriptor.seed,
    });
    if (batch.length === 0) return null;

    const questions = masteryEngineService.toExamSimulatorQuestions(batch);
    const domainTitle = DOMAIN_LABELS[descriptor.domain];
    return {
      descriptor,
      title: descriptor.subtopic
        ? `${domainTitle} · ${descriptor.subtopic}`
        : `Quiz Procedural: ${domainTitle}`,
      subtitle: `${questions.length} reactivos calibrados (5,014 variantes UCV Ciencias)`,
      badge: descriptor.difficulty ? `Nivel ${descriptor.difficulty}` : 'Motor Procedural',
      subjectLabel: questions[0]?.subject ?? 'Matemática',
      durationMinutes: Math.max(10, questions.length * 2),
      questions,
      shareUrl,
    };
  }

  if (descriptor.kind === 'GUIDE') {
    const allGuides = [
      ...ALL_MAFE_DECONSTRUCTED_GUIDES,
      ...SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES,
      ...ALL_ANDRES_DECONSTRUCTED_GUIDES,
    ];
    const guide = allGuides.find((g) => g.id === descriptor.guideId);
    if (!guide) return null;

    let questions: Question[] = [];
    if (guide.id?.startsWith('andres-')) {
      questions = getSimulatorQuestionsForGuide(guide.id as AndresGuideKey);
    } else if (guide.id === 'mafe-historia-diseno-moderno-1890-1980') {
      questions = [...MODERN_DESIGN_HISTORY_QUESTIONS];
    } else if (guide.id === 'mafe-design-theory-official') {
      questions = [...DESIGN_THEORY_QUESTIONS];
    } else if (guide.id === 'mafe-color-clase4-ucab') {
      questions = [...NOTION_COLOR_QUESTIONS];
    } else if (guide.id === 'mafe-math-design-ucab') {
      questions = [...NOTION_MATH_QUESTIONS];
    } else {
      const enriched = getEnrichedGuide(guide);
      questions = convertDeconstructedToQuestions(
        enriched.generatedQuestions || [],
        enriched.guideMetadata.title,
        enriched.userId as any
      );
      if (questions.length === 0) {
        if (guide.id?.startsWith('santiago-mat1-')) {
          questions = SANTIAGO_SEMESTER_1_QUESTIONS.filter((q) => q.subject === 'Matemática');
        } else if (guide.id?.startsWith('santiago-qgi-')) {
          questions = SANTIAGO_SEMESTER_1_QUESTIONS.filter((q) => q.subject === 'Química');
        } else if (guide.id?.startsWith('santiago-fis1-') || guide.id?.startsWith('santiago-lab1-')) {
          questions = SANTIAGO_SEMESTER_1_QUESTIONS.filter((q) => q.subject === 'Física');
        }
      }
    }

    if (questions.length === 0) return null;
    const finalQuestions = descriptor.count
      ? questions.slice(0, Math.min(descriptor.count, questions.length))
      : questions;

    return {
      descriptor,
      title: `Quiz de Guía: ${guide.guideMetadata.title}`,
      subtitle: guide.guideMetadata.area,
      badge: 'Guía 7 Pilares',
      subjectLabel: finalQuestions[0]?.subject ?? 'Diseño',
      durationMinutes: Math.max(10, finalQuestions.length * 2),
      questions: finalQuestions,
      shareUrl,
    };
  }

  if (descriptor.kind === 'SUBJECT') {
    let pool: Question[] = [];
    if (descriptor.profileId === 'mafe_diseno_ucab') {
      pool = [...ALL_MAFE_QUESTIONS];
    } else if (descriptor.profileId === 'andres_bachillerato_1') {
      pool =
        descriptor.subject === 'TODAS'
          ? [...ALL_ANDRES_QUESTIONS]
          : ALL_ANDRES_QUESTIONS.filter(
              (q) => q.subject.toLowerCase() === descriptor.subject.toLowerCase()
            );
    } else if (
      descriptor.profileId === 'santiago_fisica_ucv' &&
      (descriptor.subject === 'TODAS' ||
        descriptor.subject === 'Matemática' ||
        descriptor.subject === 'Física' ||
        descriptor.subject === 'Química')
    ) {
      pool = masteryEngineService.toExamSimulatorQuestions(
        masteryEngineService.getAdaptiveBatch('shared_guest', {
          subject: descriptor.subject === 'TODAS' ? undefined : descriptor.subject,
          limit: descriptor.count,
          sessionSeed: descriptor.seed ?? 2026,
        })
      );
    } else if (descriptor.profileId) {
      pool = getQuestionsForProfile(
        descriptor.profileId,
        descriptor.subject === 'TODAS' ? undefined : descriptor.subject,
        undefined,
        descriptor.count
      );
    } else {
      pool =
        descriptor.subject === 'TODAS'
          ? [...QUESTION_BANK]
          : QUESTION_BANK.filter(
              (q) => q.subject.toLowerCase() === descriptor.subject.toLowerCase()
            );
    }

    if (pool.length === 0) pool = [...QUESTION_BANK];
    const shuffled = shuffleDeterministic(pool, descriptor.seed ?? 2026);
    const finalQuestions = shuffled.slice(0, Math.min(descriptor.count, shuffled.length));

    return {
      descriptor,
      title:
        descriptor.subject === 'TODAS'
          ? `Quiz Multidisciplinar (${finalQuestions.length} Preguntas)`
          : `Quiz de ${descriptor.subject} (${finalQuestions.length} Preguntas)`,
      subtitle: 'Práctica temática compartida con explicación al finalizar',
      badge: descriptor.subject === 'TODAS' ? 'Multidisciplinar' : descriptor.subject,
      subjectLabel: descriptor.subject === 'TODAS' ? 'Mixto' : descriptor.subject,
      durationMinutes: Math.max(15, finalQuestions.length * 2),
      questions: finalQuestions,
      shareUrl,
    };
  }

  // descriptor.kind === 'UCV'
  if (descriptor.ucvKind === 'integral') {
    const count = Math.min(descriptor.count ?? 30, UCV_EXAM_BANK.length);
    return {
      descriptor,
      title: 'Simulacro Integral: Curso Introductorio Ciencias UCV',
      subtitle: 'Unidades UA I, UA II y UA III completas',
      badge: 'Curso UCV',
      subjectLabel: 'Física',
      durationMinutes: 60,
      questions: UCV_EXAM_BANK.slice(0, count),
      shareUrl,
    };
  }

  if (descriptor.ucvKind === 'diagnostic') {
    const count = Math.min(descriptor.count ?? 15, UCV_EXAM_BANK.length);
    return {
      descriptor,
      title: 'Evaluación Diagnóstica Inicial - Ciencias UCV',
      subtitle: 'Hito Día 1 · Facultad de Ciencias UCV',
      badge: 'Diagnóstico UCV',
      subjectLabel: 'Matemática',
      durationMinutes: 35,
      questions: UCV_EXAM_BANK.slice(0, count),
      shareUrl,
    };
  }

  const targetMod =
    UCV_CURRICULUM_MODULES.find((m) => m.id === descriptor.moduleId) ||
    UCV_CURRICULUM_MODULES[0];
  const unitClean = targetMod.unit.replace('_', ' ');
  const matching = UCV_EXAM_BANK.filter(
    (q) =>
      (q.sourceExam && q.sourceExam.includes(unitClean)) ||
      targetMod.title.toLowerCase().includes(q.topic.toLowerCase()) ||
      targetMod.summary.toLowerCase().includes(q.topic.toLowerCase())
  );
  const pool = matching.length >= 3 ? matching : UCV_EXAM_BANK;
  const count = Math.min(descriptor.count ?? 5, pool.length);

  return {
    descriptor,
    title: `Quiz Modular UCV: ${targetMod.title}`,
    subtitle: targetMod.summary,
    badge: unitClean,
    subjectLabel: 'Matemática',
    durationMinutes: 15,
    questions: pool.slice(0, count),
    shareUrl,
  };
}

/**
 * Copia el enlace del quiz al portapapeles usando Clipboard API o fallback seguro.
 */
export async function copyQuizShareLink(
  descriptor: SharedQuizDescriptor
): Promise<{ url: string; copied: boolean }> {
  const url = buildQuizShareUrl(descriptor);
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return { url, copied: true };
    } catch {
      // Continuar con fallback de textarea
    }
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return { url, copied: ok };
    } catch {
      return { url, copied: false };
    }
  }

  return { url, copied: false };
}

/**
 * Invoca la hoja nativa de compartir del dispositivo si está disponible; si no, copia el link.
 */
export async function nativeShareQuizLink(
  descriptor: SharedQuizDescriptor,
  shareTitle?: string
): Promise<{ url: string; shared: boolean }> {
  const url = buildQuizShareUrl(descriptor);
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: shareTitle || 'Quiz de Práctica · Centro de Productividad Estudiantil',
        text: `Resuelve este quiz interactivo: ${shareTitle || 'Práctica Calibrada'}`,
        url,
      });
      return { url, shared: true };
    } catch {
      // Si el usuario cancela o no soporta el payload, intentar copiar
    }
  }
  const { copied } = await copyQuizShareLink(descriptor);
  return { url, shared: copied };
}

/**
 * Limpia los parámetros de quiz compartido de la barra de direcciones sin recargar la página.
 */
export function clearQuizShareParamsFromUrl(): void {
  if (typeof window === 'undefined') return;
  const cleanUrl = `${window.location.origin}${window.location.pathname}`;
  window.history.replaceState({}, document.title, cleanUrl);
}
