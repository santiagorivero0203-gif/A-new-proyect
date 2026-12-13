/**
 * @file AdvancedFlashcardDeck.tsx
 * @description Orquestador de estudio espaciado (Fallado / Dudoso / Fácil) y filtros
 * para las 5 mecánicas interactivas de Fichas Pro + generadores procedurales infinitos.
 */

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Infinity as InfinityIcon,
  Layers,
  Shuffle,
} from 'lucide-react';
import { FLASHCARD_MECHANIC_META } from '../../constants.ts';
import {
  BASE_INTERACTIVE_FLASHCARDS,
  generateProceduralEquationSelectorCard,
  generateProceduralQuadrantCard,
} from '../../data/interactiveFlashcards.ts';
import { drawRandomSeed, SeededRandom } from '../../engine/prng.ts';
import type {
  FlashcardMechanic,
  FlashcardProgressRecord,
  FlashcardReviewRating,
  InteractiveFlashcard,
  PhysicsSection,
} from '../../types.ts';
import { EquationSelectorCard } from './EquationSelectorCard.tsx';
import { GraphVisualCard } from './GraphVisualCard.tsx';
import { PitfallRadarCard } from './PitfallRadarCard.tsx';
import { QuadrantCompassCard } from './QuadrantCompassCard.tsx';
import { StatementTranslatorCard } from './StatementTranslatorCard.tsx';

export interface AdvancedFlashcardDeckProps {
  progressMap: Record<string, FlashcardProgressRecord>;
  onRateCard: (cardId: string, rating: FlashcardReviewRating) => void;
  initialMechanicFilter?: 'all' | FlashcardMechanic;
}

const MECHANICS_LIST: FlashcardMechanic[] = [
  'equation-selector',
  'pitfall-radar',
  'quadrant-compass',
  'statement-translator',
  'graph-visual',
];

/**
 * Mazo interactivo de reflejos físicos con repetición espaciada y modo infinito.
 */
export const AdvancedFlashcardDeck: React.FC<AdvancedFlashcardDeckProps> = ({
  progressMap,
  onRateCard,
  initialMechanicFilter = 'all',
}) => {
  const [sectionFilter, setSectionFilter] = useState<'all' | PhysicsSection>('all');
  const [mechanicFilter, setMechanicFilter] = useState<'all' | FlashcardMechanic>(
    initialMechanicFilter
  );
  const [deckSeed, setDeckSeed] = useState<number>(() => drawRandomSeed());
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hasAnsweredCurrent, setHasAnsweredCurrent] = useState<boolean>(false);
  const [proceduralSeed, setProceduralSeed] = useState<number | null>(null);
  const [proceduralKind, setProceduralKind] = useState<'quadrant' | 'equation'>('quadrant');

  const filteredCards: InteractiveFlashcard[] = useMemo(() => {
    const base = BASE_INTERACTIVE_FLASHCARDS.filter((card) => {
      if (sectionFilter !== 'all' && card.section !== sectionFilter) return false;
      if (mechanicFilter !== 'all' && card.mechanic !== mechanicFilter) return false;
      return true;
    });

    // Ordenar primero las fichas falladas/dudosas o no vistas, manteniendo variedad con deckSeed
    const rng = new SeededRandom(deckSeed, 404);
    const shuffled = rng.shuffle(base);
    return shuffled.sort((a, b) => {
      const pa = progressMap[a.id]?.easeScore ?? 1.5;
      const pb = progressMap[b.id]?.easeScore ?? 1.5;
      return pa - pb;
    });
  }, [sectionFilter, mechanicFilter, deckSeed, progressMap]);

  const activeCard: InteractiveFlashcard | null = useMemo(() => {
    if (proceduralSeed !== null) {
      return proceduralKind === 'quadrant'
        ? generateProceduralQuadrantCard(proceduralSeed)
        : generateProceduralEquationSelectorCard(proceduralSeed);
    }
    if (filteredCards.length === 0) return null;
    const safeIdx = ((currentIndex % filteredCards.length) + filteredCards.length) % filteredCards.length;
    return filteredCards[safeIdx];
  }, [proceduralSeed, proceduralKind, filteredCards, currentIndex]);

  const handleNext = () => {
    setHasAnsweredCurrent(false);
    if (proceduralSeed !== null) {
      setProceduralSeed(drawRandomSeed());
      return;
    }
    setCurrentIndex((prev) => prev + 1);
  };

  const handlePrev = () => {
    setHasAnsweredCurrent(false);
    setProceduralSeed(null);
    setCurrentIndex((prev) => (prev - 1 < 0 ? Math.max(0, filteredCards.length - 1) : prev - 1));
  };

  const handleLaunchInfinite = (kind: 'quadrant' | 'equation') => {
    setProceduralKind(kind);
    setProceduralSeed(drawRandomSeed());
    setHasAnsweredCurrent(false);
  };

  const handleRate = (rating: FlashcardReviewRating) => {
    if (!activeCard) return;
    onRateCard(activeCard.id, rating);
    handleNext();
  };

  return (
    <div className="space-y-5">
      {/* Barra de filtros y generadores procedurales infinitos */}
      <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-soft-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'kinematics', 'vectors'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  setSectionFilter(sec);
                  setProceduralSeed(null);
                  setCurrentIndex(0);
                  setHasAnsweredCurrent(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  sectionFilter === sec && proceduralSeed === null
                    ? 'bg-slate-900 text-white dark:bg-[#0F52BA]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {sec === 'all' ? 'Todo' : sec === 'kinematics' ? 'Cinemática' : 'Vectores'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleLaunchInfinite('quadrant')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                proceduralSeed !== null && proceduralKind === 'quadrant'
                  ? 'bg-[#0F52BA] text-white'
                  : 'bg-blue-50 text-[#0F52BA] border border-blue-200 hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
              }`}
            >
              <InfinityIcon className="w-3.5 h-3.5" />
              <span>Brújula Infinita</span>
            </button>

            <button
              type="button"
              onClick={() => handleLaunchInfinite('equation')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                proceduralSeed !== null && proceduralKind === 'equation'
                  ? 'bg-[#0F52BA] text-white'
                  : 'bg-blue-50 text-[#0F52BA] border border-blue-200 hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
              }`}
            >
              <InfinityIcon className="w-3.5 h-3.5" />
              <span>Selector Infinito</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProceduralSeed(null);
                setDeckSeed(drawRandomSeed());
                setCurrentIndex(0);
                setHasAnsweredCurrent(false);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Barajar mazo</span>
            </button>
          </div>
        </div>

        {/* Selector de las 5 mecánicas */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMechanicFilter('all');
              setProceduralSeed(null);
              setCurrentIndex(0);
              setHasAnsweredCurrent(false);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
              mechanicFilter === 'all' && proceduralSeed === null
                ? 'bg-[#0F52BA] text-white'
                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700'
            }`}
          >
            Todas ({BASE_INTERACTIVE_FLASHCARDS.length})
          </button>

          {MECHANICS_LIST.map((mech) => {
            const meta = FLASHCARD_MECHANIC_META[mech];
            return (
              <button
                key={mech}
                type="button"
                onClick={() => {
                  setMechanicFilter(mech);
                  setProceduralSeed(null);
                  setCurrentIndex(0);
                  setHasAnsweredCurrent(false);
                }}
                title={meta.description}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                  mechanicFilter === mech && proceduralSeed === null
                    ? 'bg-[#0F52BA] text-white'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700'
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tarjeta activa */}
      {activeCard ? (
        <div className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 shadow-soft space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0F52BA]" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {FLASHCARD_MECHANIC_META[activeCard.mechanic].label}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 tabular-nums">
              {proceduralSeed !== null ? (
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F52BA] font-bold">
                  Modo Infinito · #{proceduralSeed}
                </span>
              ) : (
                <span>
                  Ficha {(currentIndex % filteredCards.length) + 1} / {filteredCards.length}
                </span>
              )}
            </div>
          </div>

          {activeCard.mechanic === 'equation-selector' && (
            <EquationSelectorCard
              key={activeCard.id}
              prompt={activeCard.prompt}
              payload={activeCard.payload}
              explanation={activeCard.explanation}
              onAnswered={() => setHasAnsweredCurrent(true)}
            />
          )}

          {activeCard.mechanic === 'pitfall-radar' && (
            <PitfallRadarCard
              key={activeCard.id}
              prompt={activeCard.prompt}
              payload={activeCard.payload}
              explanation={activeCard.explanation}
              onAnswered={() => setHasAnsweredCurrent(true)}
            />
          )}

          {activeCard.mechanic === 'quadrant-compass' && (
            <QuadrantCompassCard
              key={activeCard.id}
              prompt={activeCard.prompt}
              payload={activeCard.payload}
              explanation={activeCard.explanation}
              onAnswered={() => setHasAnsweredCurrent(true)}
            />
          )}

          {activeCard.mechanic === 'statement-translator' && (
            <StatementTranslatorCard
              key={activeCard.id}
              prompt={activeCard.prompt}
              payload={activeCard.payload}
              explanation={activeCard.explanation}
              onAnswered={() => setHasAnsweredCurrent(true)}
            />
          )}

          {activeCard.mechanic === 'graph-visual' && (
            <GraphVisualCard
              key={activeCard.id}
              prompt={activeCard.prompt}
              payload={activeCard.payload}
              explanation={activeCard.explanation}
              onAnswered={() => setHasAnsweredCurrent(true)}
            />
          )}

          {/* Barra inferior de Repetición Espaciada y Navegación */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500">
                Repetición espaciada:
              </span>
              <button
                type="button"
                onClick={() => handleRate('failed')}
                className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold cursor-pointer"
              >
                Fallado
              </button>
              <button
                type="button"
                onClick={() => handleRate('doubtful')}
                className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
              >
                Dudoso
              </button>
              <button
                type="button"
                onClick={() => handleRate('easy')}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer"
              >
                Fácil
              </button>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              {proceduralSeed === null && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Anterior</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{hasAnsweredCurrent ? 'Siguiente ficha' : 'Saltar'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 text-center text-sm text-slate-500">
          No hay fichas que coincidan con esa combinación de filtros. Selecciona <strong>Todo</strong> para ver el mazo completo.
        </div>
      )}
    </div>
  );
};
