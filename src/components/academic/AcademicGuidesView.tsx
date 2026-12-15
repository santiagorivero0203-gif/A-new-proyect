import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Atom,
  Calculator,
  CheckSquare,
  Compass,
  Download,
  Layers,
  Square,
} from 'lucide-react';
import { getEnrichedGuide, buildCombinedGuide } from '../../services/guideTopicEnricher';
import { useAuth } from '../../context/AuthContext';
import {
  simadiBankService,
  type SimadiGuide,
} from '../../services/simadiBankService';
import { geminiService } from '../../services/geminiService';
import type { DeconstructedAcademicGuide } from '../../types/deconstruction.types';
import { convertDeconstructedToQuestions } from '../../types/deconstruction.types';
import { DeconstructedGuideView } from './DeconstructedGuideView';
import {
  BookOpenIcon,
  PlayIcon,
  XIcon,
  SparklesIcon,
  TrashIcon,
  AtomIcon,
} from '../common/Icons';
import { EmptyState } from '../common/EmptyState';
import type { Question } from '../../types/exam.types';
import { renderLatex, renderLatexToHtml } from '../../utils/latexRenderer';
import {
  ALL_MAFE_DECONSTRUCTED_GUIDES,
  ALL_MAFE_QUESTIONS,
  DESIGN_THEORY_QUESTIONS,
  MODERN_DESIGN_HISTORY_QUESTIONS,
  NOTION_COLOR_QUESTIONS,
  NOTION_MATH_QUESTIONS,
} from '../../data/mafe_curriculum_hub';
import {
  ALL_ANDRES_DECONSTRUCTED_GUIDES,
  ALL_ANDRES_QUESTIONS,
  ANDRES_INTEGRAL_EXAM_QUESTIONS,
} from '../../data/andres_curriculum_hub';
import {
  getSimulatorQuestionsForGuide,
  type AndresGuideKey,
} from '../../data/andres';
import {
  SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES,
  SANTIAGO_SEMESTER_1_QUESTIONS,
} from '../../data/santiago_curriculum_hub';
import {
  exportGuideToPdf,
  exportSimadiGuideToPdf,
  OFFICIAL_NOTION_PDF_LINKS,
} from '../../utils/documentExport';
import {
  getWrittenExamForGuide,
  getWrittenExamsForProfile,
} from '../../data/writtenExams';
import type { WrittenExamDocument } from '../../types/writtenExamDocument.types';
import { WrittenExamDocumentModal } from '../exams/WrittenExamDocumentModal';
import { ShareQuizButton } from '../common/ShareQuizButton';
import {
  NomenclatureMasterHub,
  type NomenclatureHubTab,
} from '../chemistry/NomenclatureMasterHub';
import type { ModuleWorkspaceTab } from '../chemistry/shared/ModuleWorkspaceShell';
import {
  CHEMISTRY_MODULES_CATALOG,
  type ChemistryModuleId,
} from '../../engines/chemistry/core/types';
import { PhysicsTrainerShell } from '../../modules/physics-trainer/components/PhysicsTrainerShell';
import type { TrainerTabId } from '../../modules/physics-trainer/hooks/usePhysicsSession';

export interface AcademicGuidesViewProps {
  onStartExamWithQuestions?: (questions: Question[], title: string) => void;
}

type CategoryTab =
  | 'ALL'
  | 'mafe_curriculum'
  | 'andres_curriculum'
  | 'santiago_curriculum'
  | 'ucv_ciencias'
  | 'verbal'
  | 'logico'
  | 'ciencia'
  | 'TOPIC_SELECTOR'
  | 'AI_DECONSTRUCTED';

type DetailTab = 'THEORY' | 'EXAMS' | 'REFERENCES';

export const AcademicGuidesView: React.FC<AcademicGuidesViewProps> = ({
  onStartExamWithQuestions,
}) => {
  const { user, academicProfile } = useAuth();
  // Determinar perfil activo
  const isMafe =
    academicProfile === 'mafe_diseno_ucab' || user?.academic_profile === 'mafe_diseno_ucab';
  const isAndres =
    academicProfile === 'andres_bachillerato_1' || user?.academic_profile === 'andres_bachillerato_1';
  const isSantiago =
    academicProfile === 'santiago_fisica_ucv' || user?.academic_profile === 'santiago_fisica_ucv';

  // Por defecto, mostrar PRIMERO lo personalizado del perfil del estudiante
  const defaultTab: CategoryTab = isMafe
    ? 'mafe_curriculum'
    : isAndres
    ? 'andres_curriculum'
    : isSantiago
    ? 'santiago_curriculum'
    : 'ALL';
  const [activeTab, setActiveTab] = useState<CategoryTab>(defaultTab);
  const [selectedGuide, setSelectedGuide] = useState<SimadiGuide | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>('THEORY');
  // Filtro temático de asignaturas exclusivo para Andrés Rivero
  const [andresSubjectFilter, setAndresSubjectFilter] = useState<
    'TODAS' | 'Matemática' | 'Biología' | 'Física' | 'Castellano' | 'Diseño'
  >('TODAS');
  // Navegación en 2 etapas para Santiago Rivero: 3 materias separadas -> temas / combinador
  const [santiagoSubjectStage, setSantiagoSubjectStage] = useState<
    null | 'MATEMATICA' | 'QUIMICA' | 'FISICA' | 'COMBINAR_TODAS'
  >(null);
  const [selectedTopicIdsToCombine, setSelectedTopicIdsToCombine] = useState<string[]>([]);
  // Filtro temático exclusivo para María Fernanda (Diseño Integral UCAB)
  const [mafeSubjectFilter, setMafeSubjectFilter] = useState<
    'TODAS' | 'HISTORIA_TEORIA' | 'COLOR' | 'MATEMATICA'
  >('TODAS');

  // Estado para Guías Deconstruidas (inicializa directo desde Calendario sin setState en useEffect)
  const [selectedDeconstructedGuide, setSelectedDeconstructedGuide] =
    useState<DeconstructedAcademicGuide | null>(() => {
      if (typeof sessionStorage === 'undefined') return null;
      const autoGuideId = sessionStorage.getItem('cpe_auto_open_guide_id');
      if (!autoGuideId) return null;
      sessionStorage.removeItem('cpe_auto_open_guide_id');
      return (
        SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.find((g) => g.id === autoGuideId) ||
        ALL_ANDRES_DECONSTRUCTED_GUIDES.find((g) => g.id === autoGuideId) ||
        ALL_MAFE_DECONSTRUCTED_GUIDES.find((g) => g.id === autoGuideId) ||
        null
      );
    });
  const [selectedWrittenExamDoc, setSelectedWrittenExamDoc] =
    useState<WrittenExamDocument | null>(null);
  const [chemistryHubLaunch, setChemistryHubLaunch] = useState<{
    moduleId: ChemistryModuleId;
    tab: NomenclatureHubTab;
    workspaceTab: ModuleWorkspaceTab;
    openFirstPartial?: boolean;
  } | null>(null);
  const [physicsTrainerTab, setPhysicsTrainerTab] =
    useState<TrainerTabId | null>(null);

  // Estado del Selector de Temas
  const [selectedArea, setSelectedArea] = useState<string>('Razonamiento Lógico Numérico');
  const [selectedTopic, setSelectedTopic] = useState<string>('Teoría de Números (MCM/MCD)');
  const [questionCount, setQuestionCount] = useState<number>(10);

  // Obtener guías oficiales de la base
  const guides = simadiBankService.getAllGuides(
    activeTab === 'TOPIC_SELECTOR' || activeTab === 'AI_DECONSTRUCTED' || activeTab === 'mafe_curriculum' || activeTab === 'andres_curriculum' || activeTab === 'santiago_curriculum'
      ? 'ALL'
      : activeTab
  );

  // Obtener guías deconstruidas filtradas estrictamente según el estudiante activo
  const userDeconstructed = user ? geminiService.getDeconstructedGuides(user.id) : [];
  const deconstructedGuides = isMafe
    ? [
        ...ALL_MAFE_DECONSTRUCTED_GUIDES,
        ...userDeconstructed.filter(
          (g) =>
            !g.id?.startsWith('mafe-') &&
            !g.id?.startsWith('santiago-') &&
            !g.id?.startsWith('andres-') &&
            g.discipline !== 'science'
        ),
      ]
    : isAndres
    ? [
        ...ALL_ANDRES_DECONSTRUCTED_GUIDES,
        ...userDeconstructed.filter(
          (g) =>
            !g.id?.startsWith('andres-') &&
            !g.id?.startsWith('santiago-') &&
            !g.id?.startsWith('mafe-')
        ),
      ]
    : isSantiago
    ? [
        ...SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES,
        ...userDeconstructed.filter(
          (g) =>
            !g.id?.startsWith('santiago-') &&
            !g.id?.startsWith('mafe-') &&
            !g.id?.startsWith('andres-')
        ),
      ]
    : userDeconstructed.filter(
        (g) =>
          !g.id?.startsWith('mafe-') &&
          !g.id?.startsWith('santiago-') &&
          !g.id?.startsWith('andres-')
      );

  // Datos para el selector de temas
  const areasSummary = simadiBankService.getAreasSummary();
  const topicsForCurrentArea = simadiBankService.getTopicsByArea(selectedArea);

  // Lanzar práctica desde una guía simadi
  const handleStartPracticeFromGuide = (guide: SimadiGuide) => {
    const questions = simadiBankService.getQuestionsForGuide(guide, 10);
    if (onStartExamWithQuestions) {
      onStartExamWithQuestions(questions, `Práctica: ${guide.title}`);
    }
  };

  /**
   * Tarjeta principal de Nomenclatura Química Total (M2B) + catálogo completo de Entrenadores
   * Especiales Interactivos y Guías Descriptivas de Principios de Química I (M1–M8).
   * Nunca se muestra en perfiles exclusivos de Diseño (`isMafe`).
   */
  const renderNomenclatureSpecialCard = () => {
    const otherChemModules = CHEMISTRY_MODULES_CATALOG.filter(
      (m) => m.id !== 'm2b_nomenclature'
    );
    return (
      <div className="space-y-4">
        <div className="p-5 rounded-3xl bg-white border border-blue-200/90 shadow-soft-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] border border-blue-200 text-[10px] font-mono font-bold uppercase">
                M2B · Guía Interactiva Especial · AST + 118 Elementos
              </span>
            </div>
            <h4 className="text-base font-extrabold text-slate-900">
              Nomenclatura Química Total: Aprender, Excepciones y Simulador Infinito
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
              Domina los 3 sistemas (IUPAC, Stock, Tradicional), Modo Rayos X, Tabla Periódica con Modo Examen, Balanceador de Cargas, Cazador de Trampas y ChemPad móvil.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setChemistryHubLaunch({
                  moduleId: 'm2b_nomenclature',
                  tab: 'learn',
                  workspaceTab: 'learn',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer transition-all"
            >
              📘 Aprender
            </button>
            <button
              type="button"
              onClick={() =>
                setChemistryHubLaunch({
                  moduleId: 'm2b_nomenclature',
                  tab: 'simulator',
                  workspaceTab: 'learn',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold shadow-soft cursor-pointer transition-all"
            >
              ♾️ Simulador Infinito
            </button>
            <button
              type="button"
              onClick={() =>
                setChemistryHubLaunch({
                  moduleId: 'm2b_nomenclature',
                  tab: 'exceptions',
                  workspaceTab: 'learn',
                })
              }
              className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold cursor-pointer transition-all"
            >
              ⚠️ Excepciones
            </button>
            <button
              type="button"
              onClick={() =>
                setChemistryHubLaunch({
                  moduleId: 'm2b_nomenclature',
                  tab: 'progress',
                  workspaceTab: 'learn',
                })
              }
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-all"
            >
              📊 Progreso
            </button>
          </div>
        </div>

        {/* Catálogo de Entrenadores Interactivos + Guías Descriptivas M1–M8 */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                Entrenadores Especiales de Principios de Química I · Unidades I–IV
              </span>
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                Guías Descriptivas Paso a Paso + Lienzos Interactivos de Cada Tema
              </h4>
            </div>
            <button
              type="button"
              onClick={() =>
                setChemistryHubLaunch({
                  moduleId: 'm1_measurements',
                  tab: 'learn',
                  workspaceTab: 'learn',
                  openFirstPartial: true,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold shrink-0 cursor-pointer transition-all"
            >
              🎓 Simulacro 1er Parcial (Temas 1–4)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {otherChemModules.map((mod) => (
              <div
                key={mod.id}
                className="p-4 rounded-2xl bg-slate-50/85 border border-slate-200/80 flex flex-col justify-between gap-3 hover:border-[#0F52BA]/40 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#0F52BA] border border-blue-200/70 text-[10px] font-mono font-bold">
                      {mod.code}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {mod.evaluationTag}
                    </span>
                  </div>
                  <h5 className="text-xs font-extrabold text-slate-900 leading-snug">
                    {mod.title.replace(`${mod.code}. `, '')}
                  </h5>
                  <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-3">
                    {mod.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setChemistryHubLaunch({
                        moduleId: mod.id,
                        tab: 'learn',
                        workspaceTab: 'learn',
                      })
                    }
                    className="py-2 px-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer transition-all"
                  >
                    📘 Guía
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setChemistryHubLaunch({
                        moduleId: mod.id,
                        tab: 'learn',
                        workspaceTab: 'practice',
                      })
                    }
                    className="py-2 px-2 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-[11px] font-bold cursor-pointer transition-all"
                  >
                    ⚡ Practicar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderPhysicsTrainerSpecialCard = () => (
    <div className="p-5 rounded-3xl bg-white border border-indigo-200/90 shadow-soft-md flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#0F52BA] border border-indigo-200 text-[10px] font-mono font-bold uppercase">
            Entrenador Especial · Tipler &amp; Mosca Caps. 1–3 · Cero Cálculo
          </span>
        </div>
        <h4 className="text-base font-extrabold text-slate-900">
          Cinemática y Vectores Pro: 24 Arquetipos, Puente de Vectores y 5 Mecánicas de Fichas
        </h4>
        <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
          Modo Dual (Guiado / Solo Datos / Examen Limpio), más de 1,500 problemas deterministas, validación angular de cuadrantes y fichas SVG.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setPhysicsTrainerTab('kinematics')}
          className="px-3.5 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold shadow-soft cursor-pointer transition-all"
        >
          ⚡ Cinemática
        </button>
        <button
          type="button"
          onClick={() => setPhysicsTrainerTab('vectors')}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer transition-all"
        >
          🧭 Vectores
        </button>
        <button
          type="button"
          onClick={() => setPhysicsTrainerTab('flashcards')}
          className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[#0F52BA] text-xs font-bold cursor-pointer transition-all"
        >
          🃏 Fichas Pro
        </button>
      </div>
    </div>
  );

  // Lanzar práctica desde el selector de temas
  const handleStartPracticeFromTopic = () => {
    if (!selectedTopic) return;
    const questions = simadiBankService.getQuestionsByTopic(selectedTopic, questionCount);
    if (onStartExamWithQuestions) {
      onStartExamWithQuestions(questions, `Práctica Temática: ${selectedTopic}`);
    }
  };

  // Lanzar examen desde una guía deconstruida
  const handleStartExamFromDeconstructed = (guide: DeconstructedAcademicGuide) => {
    if (!onStartExamWithQuestions) return;
    if (guide.id?.startsWith('andres-')) {
      const directAndres = getSimulatorQuestionsForGuide(guide.id as AndresGuideKey);
      if (directAndres && directAndres.length > 0) {
        onStartExamWithQuestions(
          directAndres,
          `Simulación: ${guide.guideMetadata.title}`
        );
        return;
      }
    }

    const enriched = getEnrichedGuide(guide);
    let questions = convertDeconstructedToQuestions(
      enriched.generatedQuestions || [],
      enriched.guideMetadata.title,
      user?.academic_profile
    );

    // Salvaguarda: si la guía no produjo preguntas, enlazar directamente con su banco oficial
    if (!questions || questions.length === 0) {
      if (guide.id === 'mafe-historia-diseno-moderno-1890-1980') {
        questions = [...MODERN_DESIGN_HISTORY_QUESTIONS];
      } else if (guide.id === 'mafe-design-theory-official') {
        questions = [...DESIGN_THEORY_QUESTIONS];
      } else if (guide.id === 'mafe-color-clase4-ucab') {
        questions = [...NOTION_COLOR_QUESTIONS];
      } else if (guide.id === 'mafe-math-design-ucab') {
        questions = [...NOTION_MATH_QUESTIONS];
      } else if (guide.id?.startsWith('santiago-mat1-')) {
        questions = SANTIAGO_SEMESTER_1_QUESTIONS.filter((q) => q.subject === 'Matemática');
      } else if (guide.id?.startsWith('santiago-qgi-')) {
        questions = SANTIAGO_SEMESTER_1_QUESTIONS.filter((q) => q.subject === 'Química');
      } else if (guide.id?.startsWith('santiago-fis1-') || guide.id?.startsWith('santiago-lab1-')) {
        questions = SANTIAGO_SEMESTER_1_QUESTIONS.filter((q) => q.subject === 'Física');
      } else {
        questions = isSantiago
          ? SANTIAGO_SEMESTER_1_QUESTIONS.slice(0, 10)
          : isAndres
          ? ANDRES_INTEGRAL_EXAM_QUESTIONS
          : ALL_MAFE_QUESTIONS.slice(0, 10);
      }
    }

    onStartExamWithQuestions(
      questions,
      `Simulación: ${guide.guideMetadata.title}`
    );
  };

  const handleDeleteDeconstructed = (guideId: string) => {
    if (!user) return;
    if (window.confirm('¿Deseas eliminar esta guía deconstruida de tu centro de estudio?')) {
      geminiService.deleteDeconstructedGuide(guideId, user.id);
      // Forzar render cambiando de estado sutilmente
      setActiveTab('AI_DECONSTRUCTED');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Encabezado Limpio con Acento Cobalto */}
      <div className="pb-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight font-sans">
            {isMafe
              ? 'Guías Oficiales UCAB · Diseño Integral'
              : isSantiago
              ? 'Guías Universitarias · Facultad de Ciencias UCV'
              : 'Guías Académicas & Motor de Deconstrucción'}
          </h2>
          <span className="text-xs text-slate-500 font-mono mt-0.5 block">
            {isMafe
              ? `${ALL_MAFE_DECONSTRUCTED_GUIDES.length} guías de diseño en pantalla completa • Descarga directa en PDF`
              : isSantiago
              ? `${SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.length} guías Semestre I en pantalla completa • Gráficas, Química y Física Animada`
              : `${deconstructedGuides.length} guías deconstruidas en pantalla completa • Descarga en PDF`}
          </span>
        </div>

        {/* Pestañas de Categoría aisladas estrictamente por estudiante */}
        {isAndres ? (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200/70 dark:border-blue-900/40">
            {[
              { id: 'TODAS', label: `📚 Todas (${ALL_ANDRES_DECONSTRUCTED_GUIDES.length})` },
              { id: 'Matemática', label: '📐 Matemática (3)' },
              { id: 'Biología', label: '🔬 Biología (2)' },
              { id: 'Física', label: '⚡ Física (2)' },
              { id: 'Castellano', label: '📖 Castellano & Fe (3)' },
              { id: 'Diseño', label: '💻 Diseño & Informática (2)' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setAndresSubjectFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  andresSubjectFilter === f.id
                    ? 'bg-[#0070d1] text-white shadow-soft-sm font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        ) : isMafe ? (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-rose-50/70 rounded-2xl border border-rose-200/70">
            <button
              onClick={() => setActiveTab('mafe_curriculum')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'mafe_curriculum'
                  ? 'bg-rose-600 text-white shadow-soft-sm font-bold'
                  : 'text-rose-800 hover:bg-rose-100'
              }`}
            >
              <span>🎨 Mi Programa UCAB ({ALL_MAFE_DECONSTRUCTED_GUIDES.length} Guías)</span>
            </button>
            <button
              onClick={() => setActiveTab('AI_DECONSTRUCTED')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'AI_DECONSTRUCTED'
                  ? 'bg-slate-900 text-white shadow-soft-sm font-bold'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>Mis Guías IA ({deconstructedGuides.length})</span>
            </button>
          </div>
        ) : isSantiago ? (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/70">
            <button
              onClick={() => setActiveTab('santiago_curriculum')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'santiago_curriculum'
                  ? 'bg-[#0F52BA] text-white shadow-soft-sm font-bold'
                  : 'text-[#0F52BA] bg-blue-50/80 hover:bg-blue-100 border border-blue-200/80'
              }`}
            >
              <span>{`⚛️ Semestre I Ciencias UCV (${SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.length} Guías)`}</span>
            </button>
            <button
              onClick={() => setActiveTab('ucv_ciencias')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'ucv_ciencias'
                  ? 'bg-[#0F52BA] text-white shadow-soft-sm font-bold'
                  : 'text-blue-700 bg-blue-50/70 hover:bg-blue-100 border border-blue-200/60'
              }`}
            >
              <AtomIcon className="w-3.5 h-3.5" />
              <span>Curso UCV (7 Módulos)</span>
            </button>
            <button
              onClick={() => setActiveTab('AI_DECONSTRUCTED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'AI_DECONSTRUCTED'
                  ? 'bg-slate-900 text-white shadow-soft-sm font-bold'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>Mis Guías IA ({deconstructedGuides.length})</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/70">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'ALL'
                  ? 'bg-white text-slate-900 shadow-soft-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas ({guides.length})
            </button>
            <button
              onClick={() => setActiveTab('verbal')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'verbal'
                  ? 'bg-white text-slate-900 shadow-soft-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Verbal
            </button>
            <button
              onClick={() => setActiveTab('logico')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'logico'
                  ? 'bg-white text-slate-900 shadow-soft-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lógico & Matemático
            </button>
            <button
              onClick={() => setActiveTab('ciencia')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'ciencia'
                  ? 'bg-white text-slate-900 shadow-soft-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ciencias
            </button>
            <button
              onClick={() => setActiveTab('TOPIC_SELECTOR')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'TOPIC_SELECTOR'
                  ? 'bg-slate-900 text-white shadow-soft-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Selector de Temas
            </button>
            <button
              onClick={() => setActiveTab('AI_DECONSTRUCTED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'AI_DECONSTRUCTED'
                  ? 'bg-[#0F52BA] text-white shadow-soft-sm font-bold'
                  : 'text-[#0F52BA] hover:bg-blue-50'
              }`}
            >
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>Análisis con IA ({deconstructedGuides.length})</span>
            </button>
          </div>
        )}
      </div>


      {/* VISTA 0C: PROGRAMA EXCLUSIVO DE SANTIAGO RIVERO (SEMESTRE I · CIENCIAS UCV) */}
      {activeTab === 'santiago_curriculum' && (() => {
        const mathGuides = SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.filter((g) =>
          g.guideMetadata.area.toLowerCase().includes('matemática i')
        );
        const chemGuides = SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.filter((g) =>
          g.guideMetadata.area.toLowerCase().includes('química i')
        );
        const physGuides = SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.filter((g) =>
          g.guideMetadata.area.toLowerCase().includes('física')
        );

        const stageGuides =
          santiagoSubjectStage === 'MATEMATICA'
            ? mathGuides
            : santiagoSubjectStage === 'QUIMICA'
            ? chemGuides
            : santiagoSubjectStage === 'FISICA'
            ? physGuides
            : SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES;

        const stageTitle =
          santiagoSubjectStage === 'MATEMATICA'
            ? 'Matemática I · Pedro Alson'
            : santiagoSubjectStage === 'QUIMICA'
            ? 'Principios de Química I'
            : santiagoSubjectStage === 'FISICA'
            ? 'Física General I & Lab I'
            : 'Combinador Interdisciplinario (3 Materias)';

        const toggleCombineSelection = (guideId?: string) => {
          if (!guideId) return;
          setSelectedTopicIdsToCombine((prev) =>
            prev.includes(guideId) ? prev.filter((id) => id !== guideId) : [...prev, guideId]
          );
        };

        const selectedGuidesToCombine = SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.filter(
          (g) => g.id && selectedTopicIdsToCombine.includes(g.id)
        );

        return (
          <div className="space-y-6 animate-fadeIn">
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-blue-950 via-[#0a1835] to-slate-900 border-2 border-blue-600/40 shadow-soft-lg flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/40 font-mono">
                    Licenciatura en Física · Facultad de Ciencias UCV
                  </span>
                  <span className="text-[10px] font-mono text-slate-300">
                    3 Materias • {SANTIAGO_SEMESTER_1_DECONSTRUCTED_GUIDES.length} Temas • 60+ Ejercicios y Todos los Casos por Guía
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight font-sans">
                  Mi Centro Académico · Primer Semestre UCV
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  Selecciona una materia para explorar sus temas individuales con gráficas animadas, fórmulas KaTeX nítidas y simuladores, o marca varios temas para combinarlos en una sola guía de pantalla completa.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onStartExamWithQuestions?.(
                      SANTIAGO_SEMESTER_1_QUESTIONS,
                      'Primer Semestre UCV · Simulacro Integral (Matemática I + Química I + Física I)'
                    )
                  }
                  className="bg-[#0F52BA] hover:bg-[#0c4194] active:scale-[0.97] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-[0_0_20px_rgba(15,82,186,0.5)] flex items-center gap-1.5 transition-all cursor-pointer border border-blue-400/30"
                >
                  <PlayIcon className="w-3.5 h-3.5 text-white" />
                  <span>Simular Examen Semestre I ({SANTIAGO_SEMESTER_1_QUESTIONS.length})</span>
                </button>
              </div>
            </div>

            {/* ETAPA 1: LAS 3 MATERIAS POR SEPARADO + ACCESO A COMBINADOR GLOBAL */}
            {santiagoSubjectStage === null ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Tarjeta 1: Matemática I */}
                  <button
                    type="button"
                    onClick={() => {
                      setSantiagoSubjectStage('MATEMATICA');
                      setSelectedTopicIdsToCombine([]);
                    }}
                    className="group text-left p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-[#0F52BA] shadow-soft hover:shadow-soft-lg transition-all flex flex-col justify-between space-y-5 cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/80 text-[#0F52BA] flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Calculator className="w-6 h-6" />
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] text-[11px] font-mono font-bold">
                          {mathGuides.length} Temas • {mathGuides.length * 60}+ Ejercicios
                        </span>
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Matemática I
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Método de Pedro Alson (P. 1–2): intervalos, plano cartesiano, curvas, rectas e hipérbolas, inecuaciones, transformaciones, límites y derivadas con graficador animado.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-[#0F52BA]">
                      <span>Elegir tema o combinar</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </button>

                  {/* Tarjeta 2: Principios de Química I */}
                  <button
                    type="button"
                    onClick={() => {
                      setSantiagoSubjectStage('QUIMICA');
                      setSelectedTopicIdsToCombine([]);
                    }}
                    className="group text-left p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-emerald-600 shadow-soft hover:shadow-soft-lg transition-all flex flex-col justify-between space-y-5 cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Atom className="w-6 h-6" />
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-mono font-bold">
                          {chemGuides.length} Temas • {chemGuides.length * 60}+ Ejercicios
                        </span>
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Principios de Química I
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Petrucci &amp; Chang: estructura atómica, cuántica, tabla periódica, enlaces, VSEPR, nomenclatura EB-2026, estequiometría, gases ideales, disoluciones y termoquímica.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-700">
                      <span>Elegir tema o combinar</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </button>

                  {/* Tarjeta 3: Física General I & Lab I */}
                  <button
                    type="button"
                    onClick={() => {
                      setSantiagoSubjectStage('FISICA');
                      setSelectedTopicIdsToCombine([]);
                    }}
                    className="group text-left p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-600 shadow-soft hover:shadow-soft-lg transition-all flex flex-col justify-between space-y-5 cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-indigo-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Compass className="w-6 h-6" />
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-mono font-bold">
                          {physGuides.length} Temas • {physGuides.length * 60}+ Ejercicios
                        </span>
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Física General I &amp; Lab I
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Tipler-Mosca Vol. 1A: medidas, vectores y rotación, cinemática, leyes de Newton, trabajo y energía, momento lineal, torque y fluidos con problemas animados y formulario.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-700">
                      <span>Elegir tema o combinar</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </button>
                </div>

                {/* Acceso rápido al Combinador Interdisciplinario */}
                <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-white border border-slate-200 text-[#0F52BA]">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        ¿Prefieres combinar temas de distintas materias al mismo tiempo?
                      </h4>
                      <p className="text-xs text-slate-500">
                        Abre el selector global para mezclar temas de Matemática I, Química I y Física I en una sola guía de estudio y examen.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSantiagoSubjectStage('COMBINAR_TODAS');
                      setSelectedTopicIdsToCombine([]);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold shrink-0 cursor-pointer transition-all"
                  >
                    Combinar entre las 3 materias →
                  </button>
                </div>

                {/* Acceso directo a la Guía Interactiva Especial de Nomenclatura Química */}
                {renderNomenclatureSpecialCard()}

                {/* Acceso directo al Entrenador Especial de Cinemática y Vectores (Tipler & Mosca) */}
                {renderPhysicsTrainerSpecialCard()}
              </div>
            ) : (
              /* ETAPA 2: SELECCIÓN DE TEMAS O COMBINACIÓN DE TEMAS DENTRO DE LA MATERIA */
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 shadow-soft-xs flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSantiagoSubjectStage(null);
                        setSelectedTopicIdsToCombine([]);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Volver a las 3 Materias</span>
                    </button>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {stageTitle}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {stageGuides.length} temas disponibles • Toca un tema para abrir en pantalla completa o marca casillas para combinar
                      </p>
                    </div>
                  </div>

                  {/* Cambio rápido entre materias sin salir */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'MATEMATICA', label: 'Matemática I' },
                        { id: 'QUIMICA', label: 'Química I' },
                        { id: 'FISICA', label: 'Física I' },
                        { id: 'COMBINAR_TODAS', label: 'Todas' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSantiagoSubjectStage(m.id)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          santiagoSubjectStage === m.id
                            ? 'bg-[#0F52BA] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Barra de Guía Interactiva Especial de Nomenclatura */}
                {santiagoSubjectStage === 'QUIMICA' && renderNomenclatureSpecialCard()}

                {/* Barra de Entrenador Especial de Cinemática y Vectores */}
                {santiagoSubjectStage === 'FISICA' && renderPhysicsTrainerSpecialCard()}

                {selectedGuidesToCombine.length > 0 && (
                  <div className="p-4 rounded-2xl bg-blue-50 border-2 border-[#0F52BA]/40 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-5 h-5 text-[#0F52BA] shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">
                          {selectedGuidesToCombine.length} {selectedGuidesToCombine.length === 1 ? 'tema marcado' : 'temas marcados para combinar'}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          {selectedGuidesToCombine.length < 2
                            ? 'Marca al menos 1 tema más para generar una Guía Combinada.'
                            : selectedGuidesToCombine.map((g) => g.guideMetadata.title).join(' + ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedTopicIdsToCombine([])}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        Limpiar
                      </button>
                      {selectedGuidesToCombine.length >= 2 && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const combined = buildCombinedGuide(selectedGuidesToCombine, stageTitle);
                              setSelectedDeconstructedGuide(combined);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-soft cursor-pointer"
                          >
                            <BookOpenIcon className="w-3.5 h-3.5 text-blue-400" />
                            <span>Abrir Guía Combinada Pantalla Completa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const combined = buildCombinedGuide(selectedGuidesToCombine, stageTitle);
                              const qs = convertDeconstructedToQuestions(
                                combined.generatedQuestions,
                                combined.guideMetadata.title,
                                user?.academic_profile
                              );
                              onStartExamWithQuestions?.(qs, combined.guideMetadata.title);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] text-white text-xs font-bold flex items-center gap-1.5 shadow-soft cursor-pointer"
                          >
                            <PlayIcon className="w-3.5 h-3.5 text-white" />
                            <span>Examen Combinado</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Grid de Temas de la Materia Elegida */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {stageGuides.map((rawGuide) => {
                    const guide = getEnrichedGuide(rawGuide);
                    const multimediaCount = guide.multimediaResources?.length || 0;
                    const hasPrompts = guide.researchPrompts && guide.researchPrompts.length > 0;
                    const isChecked = Boolean(guide.id && selectedTopicIdsToCombine.includes(guide.id));

                    return (
                      <div
                        key={guide.id}
                        className={`p-5 rounded-3xl bg-white dark:bg-slate-900 transition-all shadow-soft flex flex-col justify-between space-y-4 border ${
                          isChecked
                            ? 'border-[#0F52BA] ring-2 ring-[#0F52BA]/30'
                            : 'border-blue-200/90 dark:border-blue-900/40 hover:border-[#0F52BA]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => toggleCombineSelection(guide.id)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                                isChecked
                                  ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50 hover:text-[#0F52BA]'
                              }`}
                              title="Marcar para combinar con otros temas"
                            >
                              {isChecked ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                              <span>{isChecked ? 'Seleccionado' : 'Combinar'}</span>
                            </button>

                            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                              {guide.generatedQuestions?.length || 0} Ejercicios • {guide.stepByStepExamples?.length || 0} Casos
                            </span>
                          </div>

                          <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/80 text-[#0F52BA] dark:text-blue-300 font-mono">
                            {guide.guideMetadata.area}
                          </span>

                          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug font-sans">
                            {guide.guideMetadata.title}
                          </h3>

                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 font-sans">
                            {guide.guideMetadata.summary}
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {multimediaCount > 0 && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200/70 font-mono flex items-center gap-1">
                                <span>🎬</span>
                                <span>{multimediaCount} Multimedia</span>
                              </span>
                            )}
                            {hasPrompts && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 font-mono flex items-center gap-1">
                                <span>📋</span>
                                <span>Prompt IA</span>
                              </span>
                            )}
                          </div>

                          <div className="pt-1 flex flex-wrap gap-1 text-[10px] font-mono text-slate-400">
                            <span>• {guide.glossary?.length || 0} términos</span>
                            <span>• {guide.formulasAndStrategies?.coreFormulas?.length || 0} fórmulas</span>
                            <span>• {guide.studyTechniquesHub?.activeRecallFlashcards?.length || 0} flashcards</span>
                          </div>
                        </div>

                        {/* Barra de Acciones y Descarga Exclusiva en PDF */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => exportGuideToPdf(guide)}
                              className="flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 text-[#0F52BA] dark:text-blue-300 border border-blue-200/90 dark:border-blue-800/60 flex items-center justify-center gap-1.5 transition-all shadow-soft-xs active:scale-[0.98] cursor-pointer"
                              title="Descargar o Guardar como PDF de alta resolución"
                            >
                              <span>📄 Descargar PDF</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedDeconstructedGuide(guide)}
                              className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-black text-white flex items-center justify-center gap-1.5 transition-all shadow-soft cursor-pointer active:scale-[0.98]"
                            >
                              <BookOpenIcon className="w-3.5 h-3.5 text-blue-400" />
                              <span>Ver Guía Pantalla Completa</span>
                            </button>

                            <button
                              onClick={() => handleStartExamFromDeconstructed(guide)}
                              className="py-2 px-3.5 rounded-xl text-xs font-bold bg-[#0F52BA] hover:bg-[#0c4194] text-white shadow-soft flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
                              title="Simular examen con 60+ preguntas de este tema"
                            >
                              <PlayIcon className="w-3.5 h-3.5 text-white" />
                              <span>Examen</span>
                            </button>

                            {guide.id && (
                              <ShareQuizButton
                                descriptor={{ kind: 'GUIDE', guideId: guide.id }}
                                shareTitle={`Quiz: ${guide.guideMetadata.title}`}
                                variant="icon"
                              />
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const doc = getWrittenExamForGuide(
                                guide.id,
                                `${guide.guideMetadata.title} ${guide.guideMetadata.area}`,
                                'santiago_fisica_ucv'
                              );
                              if (doc) setSelectedWrittenExamDoc(doc);
                            }}
                            className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-800/60 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                            title="Abrir Guía Previa y Evaluación Escrita (Formato Hoja de Examen 100 Pts)"
                          >
                            <span>📋 Hoja de Examen Escrito (100 pts)</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* VISTA 0: PROGRAMA EXCLUSIVO DE MARÍA FERNANDA (DISEÑO INTEGRAL UCAB) */}
      {activeTab === 'mafe_curriculum' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-rose-50 via-white to-pink-50/50 border-2 border-rose-200/80 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300/80 font-mono">
                  Personalizado para María Fernanda Valderrama
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Escuela de Diseño Integral UCAB • {ALL_MAFE_DECONSTRUCTED_GUIDES.length} Guías Oficiales Deconstruidas • {ALL_MAFE_QUESTIONS.length} Reactivos Calibrados
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight font-sans">
                Mi Centro Académico &amp; Exámenes de Diseño
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                Temario exclusivo de Diseño Integral UCAB: Historia del Diseño Moderno (1890–1980), Teoría del Diseño (Semiótica, Gestalt, Usabilidad, Actor-Red), Teoría del Color (Clase 4) y Matemática Aplicada al Diseño. Lectura inmersiva en pantalla completa y descarga exclusiva en PDF.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() =>
                  onStartExamWithQuestions?.(
                    ALL_MAFE_QUESTIONS,
                    'Diseño UCAB · Simulacro General (Todas las Guías)'
                  )
                }
                className="bg-rose-600 hover:bg-rose-700 active:scale-[0.97] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-soft flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <PlayIcon className="w-3.5 h-3.5 text-white" />
                <span>Simular Examen Completo ({ALL_MAFE_QUESTIONS.length})</span>
              </button>
            </div>
          </div>

          {/* Filtros exclusivos de Diseño UCAB */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/80 w-fit">
            {[
              { id: 'TODAS', label: `Todas UCAB (${ALL_MAFE_DECONSTRUCTED_GUIDES.length})` },
              { id: 'HISTORIA_TEORIA', label: 'Historia & Teoría del Diseño' },
              { id: 'COLOR', label: 'Color & Percepción' },
              { id: 'MATEMATICA', label: 'Matemática del Diseño' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setMafeSubjectFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  mafeSubjectFilter === f.id
                    ? 'bg-rose-600 text-white shadow-soft-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Grid de las Guías Oficiales Deconstruidas de María Fernanda */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ALL_MAFE_DECONSTRUCTED_GUIDES.filter((guide) => {
              if (mafeSubjectFilter === 'TODAS') return true;
              const hay = `${guide.id} ${guide.guideMetadata.area} ${guide.guideMetadata.title}`.toLowerCase();
              if (mafeSubjectFilter === 'HISTORIA_TEORIA') {
                return hay.includes('historia') || hay.includes('design-theory') || hay.includes('teoría');
              }
              if (mafeSubjectFilter === 'COLOR') return hay.includes('color');
              return hay.includes('math') || hay.includes('matemática');
            }).map((guide) => {
              const validNotionPdfs = (
                guide.id && OFFICIAL_NOTION_PDF_LINKS[guide.id] ? OFFICIAL_NOTION_PDF_LINKS[guide.id] : []
              ).filter((p) => p.url.toLowerCase().endsWith('.pdf'));

              return (
              <div
                key={guide.id}
                className="p-5 rounded-3xl bg-white border border-rose-200/90 hover:border-rose-400 transition-all shadow-soft flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-mono">
                      {guide.guideMetadata.area}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">
                      {guide.generatedQuestions?.length || 0} Reactivos
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug font-sans">
                    {guide.guideMetadata.title}
                  </h3>

                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 font-sans">
                    {guide.guideMetadata.summary}
                  </p>

                  <div className="pt-1 flex flex-wrap gap-1 text-[10px] font-mono text-slate-400">
                    <span>• {guide.glossary?.length || 0} términos</span>
                    <span>• {guide.formulasAndStrategies?.coreFormulas?.length || 0} modelos</span>
                    <span>• {guide.studyTechniquesHub?.activeRecallFlashcards?.length || 0} flashcards</span>
                  </div>
                </div>

                {/* Barra de Acciones y Descarga Exclusiva en PDF */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => exportGuideToPdf(guide)}
                      className="flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-[#0F52BA] border border-blue-200/90 flex items-center justify-center gap-1.5 transition-all shadow-soft-xs active:scale-[0.98] cursor-pointer"
                      title="Descargar o Guardar como PDF de alta resolución"
                    >
                      <span>📄 Descargar PDF</span>
                    </button>

                    {validNotionPdfs.length > 0 && (
                      <a
                        href={validNotionPdfs[0].url}
                        target="_blank"
                        rel="noreferrer"
                        download={validNotionPdfs[0].filename}
                        className="py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 flex items-center justify-center gap-1 transition-all shadow-soft-xs active:scale-[0.98] cursor-pointer"
                        title="Abrir o descargar PDF original de clase"
                      >
                        <span>PDF Original</span>
                      </a>
                    )}
                  </div>

                    {validNotionPdfs.length > 1 && (
                      <div className="pt-2 border-t border-slate-100 space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Guías originales en PDF ({validNotionPdfs.length} archivos):
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {validNotionPdfs.map((pdf, pIdx) => (
                            <a
                              key={pIdx}
                              href={pdf.url}
                              target="_blank"
                              rel="noreferrer"
                              download={pdf.filename}
                              className="text-[10px] font-medium px-2 py-1 rounded-md bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-300 transition-colors flex items-center gap-1 shadow-soft-2xs cursor-pointer"
                              title={pdf.label}
                            >
                              <span>📄</span>
                              <span className="truncate max-w-[130px]">{pdf.label.replace(/\s*\(PDF\)/i, '')}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedDeconstructedGuide(guide)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-black text-white flex items-center justify-center gap-1.5 transition-all shadow-soft cursor-pointer active:scale-[0.98]"
                    >
                      <BookOpenIcon className="w-3.5 h-3.5 text-rose-400" />
                      <span>Ver Pantalla Completa</span>
                    </button>

                    <button
                      onClick={() => handleStartExamFromDeconstructed(guide)}
                      className="py-2 px-3.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-soft flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
                      title="Simular examen con preguntas de esta guía"
                    >
                      <PlayIcon className="w-3.5 h-3.5 text-white" />
                      <span>Simular</span>
                    </button>

                    {guide.id && (
                      <ShareQuizButton
                        descriptor={{ kind: 'GUIDE', guideId: guide.id }}
                        shareTitle={`Quiz: ${guide.guideMetadata.title}`}
                        variant="icon"
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const doc = getWrittenExamForGuide(
                        guide.id,
                        `${guide.guideMetadata.title} ${guide.guideMetadata.area}`,
                        'mafe_diseno_ucab'
                      );
                      if (doc) setSelectedWrittenExamDoc(doc);
                    }}
                    className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300/80 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Abrir Guía Previa y Evaluación Escrita (Formato Hoja de Examen 100 Pts)"
                  >
                    <span>📋 Hoja de Examen Escrito (100 pts)</span>
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VISTA 0B: PROGRAMA EXCLUSIVO DE ANDRÉS RIVERO (1ER AÑO DE BACHILLERATO) */}
      {(isAndres || activeTab === 'andres_curriculum') && (
        <div className="space-y-6 animate-fadeIn">
          {/* Banner de Presentación PlayStation / Gemini Dark */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#0a1128] via-[#0d1527] to-[#050811] border border-[#0070d1]/40 shadow-[0_4px_24px_rgba(0,112,209,0.15)] flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#0070d1]/20 text-[#38bdf8] border border-[#0070d1]/50 font-mono">
                  Personalizado para Andrés Rivero · 1er Año Bachillerato
                </span>
                <span className="text-[10px] font-mono text-slate-300">
                  Colegio Consolación • {ALL_ANDRES_DECONSTRUCTED_GUIDES.length} Guías Oficiales en 7 Pilares • {ALL_ANDRES_QUESTIONS.length} Reactivos
                </span>
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight font-sans flex items-center gap-2">
                <span>Mis Guías Temáticas Deconstruidas</span>
                <span className="text-xs font-normal text-[#38bdf8] font-mono px-2 py-0.5 rounded-md bg-blue-950/60 border border-blue-800/40">
                  {andresSubjectFilter === 'TODAS'
                    ? `Mostrando las ${ALL_ANDRES_DECONSTRUCTED_GUIDES.length} guías oficiales`
                    : `Filtro: ${andresSubjectFilter}`}
                </span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                Guías de estudio estructuradas con el Método de 7 Pilares (Conceptos clave, Fórmulas, Ejemplos resueltos, Errores comunes, Mnemotecnias, Cornell, Flashcards y Examen de 14–20 preguntas por tema). Lectura inmersiva en pantalla completa y descarga exclusiva en PDF.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() =>
                  onStartExamWithQuestions?.(
                    ANDRES_INTEGRAL_EXAM_QUESTIONS,
                    '1er Año Bachillerato · Gran Simulacro Integral (Todas las Unidades)'
                  )
                }
                className="bg-gradient-to-r from-[#00439c] to-[#0070d1] hover:from-[#003882] hover:to-[#005fb3] active:scale-[0.97] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-[0_0_20px_rgba(0,112,209,0.4)] flex items-center gap-1.5 transition-all cursor-pointer border border-[#38bdf8]/30"
              >
                <PlayIcon className="w-3.5 h-3.5 text-white" />
                <span>Simular Examen Integral ({ANDRES_INTEGRAL_EXAM_QUESTIONS.length})</span>
              </button>
            </div>
          </div>

          {/* Grid de las 12 Guías Deconstruidas para Andrés */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ALL_ANDRES_DECONSTRUCTED_GUIDES.filter((guide) => {
              if (andresSubjectFilter === 'TODAS') return true;
              return guide.guideMetadata.area.toLowerCase().includes(andresSubjectFilter.toLowerCase());
            }).map((guide) => (
              <div
                key={guide.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#0d1527] border border-slate-200/90 dark:border-blue-900/40 hover:border-[#0070d1] dark:hover:border-[#38bdf8] transition-all shadow-soft flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/80 text-[#0070d1] dark:text-[#38bdf8] font-mono border border-blue-200 dark:border-blue-800/40">
                      {guide.guideMetadata.area}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/50 dark:border-emerald-800/40">
                      {guide.generatedQuestions?.length || 5} Reactivos
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug font-sans">
                    {guide.guideMetadata.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 font-sans">
                    {guide.guideMetadata.summary}
                  </p>

                  <div className="pt-1 flex flex-wrap gap-1 text-[10px] font-mono text-slate-400 dark:text-slate-500">
                    <span>• {guide.glossary?.length || 0} términos</span>
                    <span>• {guide.formulasAndStrategies?.coreFormulas?.length || 0} modelos</span>
                    <span>• {guide.studyTechniquesHub?.activeRecallFlashcards?.length || 0} flashcards</span>
                  </div>
                </div>

                {/* Barra de Acciones y Descarga Exclusiva en PDF */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => exportGuideToPdf(guide)}
                      className="flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 text-[#0F52BA] dark:text-[#38bdf8] border border-blue-200/90 dark:border-blue-800/50 flex items-center justify-center gap-1.5 transition-all shadow-soft-xs active:scale-[0.98] cursor-pointer"
                      title="Descargar o Guardar como PDF de alta resolución"
                    >
                      <span>📄 Descargar PDF</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedDeconstructedGuide(guide)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-black dark:bg-[#131d36] dark:hover:bg-[#1a2747] text-white flex items-center justify-center gap-1.5 transition-all shadow-soft cursor-pointer active:scale-[0.98] border border-transparent dark:border-blue-800/30"
                    >
                      <BookOpenIcon className="w-3.5 h-3.5 text-[#38bdf8]" />
                      <span>Ver Guía</span>
                    </button>

                    <button
                      onClick={() => handleStartExamFromDeconstructed(guide)}
                      className="py-2 px-3.5 rounded-xl text-xs font-bold bg-[#0070d1] hover:bg-[#005fb3] text-white shadow-soft flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
                      title="Simular examen completo con todas las preguntas de esta guía"
                    >
                      <PlayIcon className="w-3.5 h-3.5 text-white" />
                      <span>Examen ({guide.generatedQuestions?.length || 16})</span>
                    </button>

                    {guide.id && (
                      <ShareQuizButton
                        descriptor={{ kind: 'GUIDE', guideId: guide.id }}
                        shareTitle={`Quiz: ${guide.guideMetadata.title}`}
                        variant="icon"
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const doc = getWrittenExamForGuide(
                        guide.id,
                        `${guide.guideMetadata.title} ${guide.guideMetadata.area}`,
                        'andres_bachillerato_1'
                      );
                      if (doc) setSelectedWrittenExamDoc(doc);
                    }}
                    className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-800/50 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Abrir Guía de Estudio Previa y Evaluación Escrita (Formato Hoja de Examen 100 Pts)"
                  >
                    <span>📋 Hoja de Examen Escrito (100 pts)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VISTA 1: GUÍAS ANALIZADAS POR GEMINI IA (7 PILARES) */}
      {activeTab === 'AI_DECONSTRUCTED' ? (
        <div className="space-y-6">
          {deconstructedGuides.length === 0 ? (
            <EmptyState
              title="Aún no tienes guías generadas con IA"
              description="Sube tus apuntes, fotos o archivos para analizarlos en 7 pilares pedagógicos con fórmulas, flashcards y banco de preguntas oficial."
              className="max-w-2xl mx-auto"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {deconstructedGuides.map((guide) => (
                <div
                  key={guide.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-blue-400 transition-all shadow-soft flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-[#0F52BA] font-mono">
                        {guide.guideMetadata.area || 'Deconstrucción IA'}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">
                        {guide.generatedQuestions?.length || 0} Preguntas
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug font-sans">
                      {guide.guideMetadata.title}
                    </h3>

                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 font-sans">
                      {guide.guideMetadata.summary}
                    </p>

                    <div className="pt-1 flex flex-wrap gap-1 text-[10px] font-mono text-slate-400">
                      <span>• {guide.glossary?.length || 0} términos SI</span>
                      <span>• {guide.formulasAndStrategies?.coreFormulas?.length || 0} fórmulas</span>
                      <span>• {guide.studyTechniquesHub?.activeRecallFlashcards?.length || 0} flashcards</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => setSelectedDeconstructedGuide(guide)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex-1 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <BookOpenIcon className="w-3.5 h-3.5 text-[#0F52BA]" />
                      <span>Ver Guía 7 Pilares</span>
                    </button>

                    <button
                      onClick={() => handleStartExamFromDeconstructed(guide)}
                      className="bg-[#0F52BA] hover:bg-[#0c4396] text-white text-xs font-bold py-1.5 px-3 rounded-xl shadow-soft flex items-center justify-center gap-1.5 transition-colors"
                      title="Simular examen con preguntas de esta guía"
                    >
                      <PlayIcon className="w-3.5 h-3.5 text-white" />
                      <span>Simular</span>
                    </button>

                    {guide.id && (
                      <ShareQuizButton
                        descriptor={{ kind: 'GUIDE', guideId: guide.id }}
                        shareTitle={`Quiz: ${guide.guideMetadata.title}`}
                        variant="icon"
                      />
                    )}

                    <button
                      onClick={() => guide.id && handleDeleteDeconstructed(guide.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Eliminar guía"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'TOPIC_SELECTOR' ? (
        /* VISTA 2: SELECTOR DE TEMAS POR ÁREA */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Columna Izquierda: Áreas Generales */}
            <div className="lg:col-span-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
                Áreas de Estudio
              </h3>
              {areasSummary.map(({ area, totalQuestions }) => {
                const isSelected = selectedArea === area;
                return (
                  <button
                    key={area}
                    onClick={() => {
                      setSelectedArea(area);
                      const top = simadiBankService.getTopicsByArea(area)[0];
                      if (top) setSelectedTopic(top.topic);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-white border-[#0F52BA] ring-1 ring-[#0F52BA]/20 shadow-soft-sm text-slate-900'
                        : 'bg-white/70 border-slate-200/80 hover:bg-white text-slate-700'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold font-sans">{area}</p>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {totalQuestions} preguntas
                      </p>
                    </div>
                    <span className="text-slate-400 text-xs">→</span>
                  </button>
                );
              })}
            </div>

            {/* Columna Derecha: Temas Específicos del Área */}
            <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-soft space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-sans">
                    Temas en {selectedArea}
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">
                    Selecciona un tema para practicar preguntas oficiales
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-mono">Preguntas:</span>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="input-clean py-1 px-2.5 text-xs font-mono rounded-lg w-20"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              {/* Grid de Temas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                {topicsForCurrentArea.map(({ topic, count }) => {
                  const isChosen = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      onClick={() => setSelectedTopic(topic)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                        isChosen
                          ? 'bg-blue-50/70 border-[#0F52BA] text-slate-900 ring-1 ring-[#0F52BA]/20'
                          : 'bg-slate-50/60 border-slate-200/70 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span className="text-xs font-medium line-clamp-1">{topic}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-semibold shrink-0 ml-2">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Botón de Lanzamiento de Práctica */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-mono">
                  Tema activo: <strong className="text-slate-800">{selectedTopic}</strong>
                </span>

                <button
                  onClick={handleStartPracticeFromTopic}
                  disabled={!selectedTopic}
                  className="bg-[#0F52BA] hover:bg-[#0c4396] text-white text-xs font-bold py-2 px-4 rounded-xl shadow-soft flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <PlayIcon className="w-3.5 h-3.5 text-white" />
                  <span>Practicar este Tema ({questionCount} Preguntas)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : guides.length === 0 ? (
        <EmptyState
          title="No hay guías disponibles en esta categoría"
          description="Selecciona otra categoría en la barra superior o utiliza el Selector de Temas por Área."
        />
      ) : (
        /* VISTA 3: GRID DE GUÍAS DE ESTUDIO OFICIALES */
        <div className="space-y-6">
          {!isMafe && !isAndres && !isSantiago && (activeTab === 'ALL' || activeTab === 'ciencia' || activeTab === 'ucv_ciencias') &&
            renderNomenclatureSpecialCard()}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {guides.map((guide) => (
            <div
              key={guide.id}
              className="app-card p-5 flex flex-col justify-between hover:border-slate-300 transition-all bg-white border border-slate-200/80 shadow-soft space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono">
                    {guide.categoryLabel.split('&')[0].trim()}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {guide.pastExams.length} ejercicios
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug font-sans">
                  {guide.title}
                </h3>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                  {guide.content}
                </p>

                {guide.references.length > 0 && (
                  <div className="pt-1">
                    <span className="text-[10px] font-mono text-slate-400">
                      Doc: {guide.references[0].guideName}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setSelectedGuide(guide);
                    setDetailTab('THEORY');
                  }}
                  className="btn-secondary text-xs py-1.5 px-3 flex-1 flex items-center justify-center gap-1.5"
                >
                  <BookOpenIcon className="w-3.5 h-3.5 text-slate-600" />
                  <span>Ver Guía</span>
                </button>

                <button
                  onClick={() => handleStartPracticeFromGuide(guide)}
                  className="bg-[#0F52BA] hover:bg-[#0c4396] text-white text-xs font-bold py-1.5 px-3 rounded-xl shadow-soft flex items-center justify-center gap-1.5 transition-colors"
                  title="Practicar preguntas de este tema"
                >
                  <PlayIcon className="w-3.5 h-3.5 text-white" />
                  <span>Practicar</span>
                </button>
              </div>
            </div>
          ))}
          </div>
        </div>
      )}

      {/* LECTOR PANTALLA COMPLETA DE GUÍA OFICIAL (SIMADI via Portal sobre toda la ventana) */}
      {selectedGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9999] w-screen h-screen bg-[#f8fafc] flex flex-col overflow-hidden">
          {/* Cabecera Pantalla Completa */}
          <div className="px-4 sm:px-8 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <span className="text-[11px] font-mono text-[#0F52BA] font-bold uppercase">
                {selectedGuide.categoryLabel}
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 font-sans mt-0.5 truncate">
                {selectedGuide.title}
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => exportSimadiGuideToPdf(selectedGuide)}
                className="py-2 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0F52BA] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Descargar o Guardar como PDF oficial"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PDF</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Cerrar guía"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Pestañas del Detalle */}
          <div className="px-4 sm:px-8 pt-2 border-b border-slate-200 bg-white flex items-center gap-3 shrink-0">
            <button
              onClick={() => setDetailTab('THEORY')}
              className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                detailTab === 'THEORY'
                  ? 'border-[#0F52BA] text-[#0F52BA] font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Teoría & Estrategias
            </button>

            <button
              onClick={() => setDetailTab('EXAMS')}
              className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                detailTab === 'EXAMS'
                  ? 'border-[#0F52BA] text-[#0F52BA] font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Ejemplos de Examen ({selectedGuide.pastExams.length})
            </button>

            <button
              onClick={() => setDetailTab('REFERENCES')}
              className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                detailTab === 'REFERENCES'
                  ? 'border-[#0F52BA] text-[#0F52BA] font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Referencias ({selectedGuide.references.length})
            </button>
          </div>

          {/* Contenido Scrolleable Amplio */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-14 py-8">
            <div className="max-w-5xl mx-auto space-y-5">
              {detailTab === 'THEORY' && (
                <div
                  className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-soft prose prose-base max-w-none text-slate-800 leading-relaxed font-sans space-y-4"
                  dangerouslySetInnerHTML={{ __html: renderLatexToHtml(selectedGuide.theory) }}
                />
              )}

              {detailTab === 'EXAMS' && (
                <div className="space-y-4">
                  {selectedGuide.pastExams.map((exam, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-soft-xs space-y-3 text-sm"
                    >
                      <div
                        className="font-semibold text-slate-900 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: renderLatex(exam.pregunta, false) }}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {exam.opciones.map((opt, oIdx) => {
                          const isCorrect = opt.trim() === exam.correcta.trim();
                          return (
                            <div
                              key={oIdx}
                              className={`p-3 rounded-xl border text-xs font-mono flex items-center justify-between ${
                                isCorrect
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                                  : 'bg-slate-50 border-slate-200 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 flex-1">
                                <span className="font-semibold">{String.fromCharCode(65 + oIdx)})</span>
                                <span dangerouslySetInnerHTML={{ __html: renderLatex(opt, false) }} />
                              </div>
                              {isCorrect && <span className="ml-1 text-emerald-600 font-bold">✓</span>}
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 space-y-1 text-xs">
                        <strong className="text-slate-900">Resolución Paso a Paso:</strong>
                        <div
                          className="leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: renderLatex(exam.resolucion, false) }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === 'REFERENCES' && (
                <div className="space-y-3">
                  {selectedGuide.references.map((ref, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between text-xs shadow-soft-2xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#0F52BA]">📄</span>
                        <span className="font-semibold text-slate-800">{ref.guideName}</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">{ref.pages}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pie de Acción */}
          <div className="px-4 sm:px-8 py-3.5 border-t border-slate-200 flex items-center justify-between bg-white shrink-0">
            <span className="text-xs text-slate-400 font-mono">
              {selectedGuide.practiceTopics.join(' • ')}
            </span>

            <button
              onClick={() => {
                handleStartPracticeFromGuide(selectedGuide);
                setSelectedGuide(null);
              }}
              className="bg-[#0F52BA] hover:bg-[#0c4396] text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-soft flex items-center gap-2 transition-colors cursor-pointer"
            >
              <PlayIcon className="w-3.5 h-3.5 text-white" />
              <span>Practicar este Tema Ahora</span>
            </button>
          </div>
        </div>,
          document.body
        )}

      {/* LECTOR PANTALLA COMPLETA DE GUÍA HIPER-COMPLEJA DECONSTRUIDA CON IA */}
      {selectedDeconstructedGuide && (
        <DeconstructedGuideView
          key={selectedDeconstructedGuide.id || selectedDeconstructedGuide.guideMetadata.title}
          guide={selectedDeconstructedGuide}
          onClose={() => setSelectedDeconstructedGuide(null)}
          onStartExamWithQuestions={(qs, title) => {
            setSelectedDeconstructedGuide(null);
            if (onStartExamWithQuestions) {
              onStartExamWithQuestions(qs, title);
            }
          }}
        />
      )}

      {selectedWrittenExamDoc && (
        <WrittenExamDocumentModal
          document={selectedWrittenExamDoc}
          availableDocuments={getWrittenExamsForProfile(selectedWrittenExamDoc.profileId)}
          onSelectDocument={(doc) => setSelectedWrittenExamDoc(doc)}
          onClose={() => setSelectedWrittenExamDoc(null)}
        />
      )}

      {chemistryHubLaunch && !isMafe && (
        <NomenclatureMasterHub
          initialTab={chemistryHubLaunch.tab}
          initialModuleId={chemistryHubLaunch.moduleId}
          initialWorkspaceTab={chemistryHubLaunch.workspaceTab}
          initialOpenFirstPartial={chemistryHubLaunch.openFirstPartial}
          onClose={() => setChemistryHubLaunch(null)}
        />
      )}

      {physicsTrainerTab && !isMafe && (
        <PhysicsTrainerShell
          initialTab={physicsTrainerTab}
          isFullscreenPortal
          onClose={() => setPhysicsTrainerTab(null)}
        />
      )}
    </div>
  );
};
