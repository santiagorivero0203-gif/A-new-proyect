/**
 * @file FirstPartialExamSimulator.tsx
 * @description Simulacro Integrado de 1er Parcial de Principios de Química I (Temas 1–4:
 * M1 Medidas + M2A Átomos/Ponderales + M2B Nomenclatura + M3 Cuántica + M4 Tabla Periódica).
 * Incluye cronómetro configurable, bloqueo automático de `PeriodicTableDrawer` en Modo Examen
 * (`onExamLockChange(true)`) y reporte causal por módulo al finalizar.
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  EyeOff,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { recordChemistryMasteryAttempt } from '../../../engines/chemistry/core/masteryTracker';
import type { CausalStep, ChemistryModuleId } from '../../../engines/chemistry/core/types';
import { analyzeSigFigs, evaluateRoundingOperation } from '../../../engines/chemistry/m1-measurements/SigFigEngine';
import { buildIsotopeSpec } from '../../../engines/chemistry/m2a-atoms-ponderal/IsotopeEngine';
import { generateMoleFormulaChallenge } from '../../../engines/chemistry/m2a-atoms-ponderal/MoleFormulaEngine';
import { formatSpeciesConfig } from '../../../engines/chemistry/m3-quantum/ElectronConfigEngine';
import { countElectronsMatchingConstraint } from '../../../engines/chemistry/m3-quantum/QuantumNumbersEngine';
import { analyzeSpeciesMagnetism } from '../../../engines/chemistry/m4-periodic/MagnetismEngine';
import { generatePeriodicOrderingChallenge } from '../../../engines/chemistry/m4-periodic/PeriodicTrendsEngine';
import { generateCompound } from '../../../lib/chemistry/CompoundGenerator';
import { buildNameMCQOptions } from '../../../lib/chemistry/DistractorEngine';
import { RichChemText } from '../RichChemText';

export interface FirstPartialExamSimulatorProps {
  userId: string;
  onExamLockChange: (locked: boolean) => void;
  onExit: () => void;
  onMasteryRecorded?: () => void;
}

interface PartialExamQuestion {
  id: string;
  moduleId: ChemistryModuleId;
  moduleLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  steps: CausalStep[];
}

function buildPartialExamQuestions(totalCount: number, seedBase: number): PartialExamQuestion[] {
  const pool: PartialExamQuestion[] = [];

  // M1: Cifras significativas y redondeo
  const sigTarget = '0.004050';
  const sigCount = analyzeSigFigs(sigTarget).count;
  pool.push({
    id: 'ex-m1-sig',
    moduleId: 'm1_measurements',
    moduleLabel: 'M1 · Cifras Significativas',
    prompt: `¿Cuántas cifras significativas tiene la medición experimental ${sigTarget} g?`,
    options: ['2 cifras', `${sigCount} cifras`, '6 cifras', '7 cifras'],
    correctIndex: 1,
    explanation: `En ${sigTarget}, los ceros a la izquierda no cuentan, pero el cero cautivo (405) y el cero final tras punto decimal sí son significativos (4 CS).`,
    steps: analyzeSigFigs(sigTarget).steps,
  });

  const rndOp = { id: 'ex-rnd', kind: 'add_sub' as const, a: '12.11', b: '18.0', operator: '+' as const };
  const rndEval = evaluateRoundingOperation(rndOp);
  pool.push({
    id: 'ex-m1-rnd',
    moduleId: 'm1_measurements',
    moduleLabel: 'M1 · Propagación de Redondeo',
    prompt: 'Al efectuar 12.11 + 18.0 con cifras significativas correctas, el resultado redondeado es:',
    options: ['30', rndEval.roundedResult, '30.11', '30.110'],
    correctIndex: 1,
    explanation: `En suma/resta manda el menor número de DECIMALES (18.0 tiene 1 decimal → ${rndEval.roundedResult}).`,
    steps: rndEval.steps,
  });

  pool.push({
    id: 'ex-m1-dim',
    moduleId: 'm1_measurements',
    moduleLabel: 'M1 · Análisis Dimensional',
    prompt: 'Al convertir una densidad de 13.6 g/cm³ a kg/m³, el valor resultante es:',
    options: ['13.6 kg/m³', '0.0136 kg/m³', '13 600 kg/m³', '136 kg/m³'],
    correctIndex: 2,
    explanation: '13.6 g/cm³ × (1 kg / 1000 g) × (10⁶ cm³ / 1 m³) = 13 600 kg/m³.',
    steps: [
      {
        stepNumber: 1,
        action: 'Multiplicar por 1 kg/1000 g y por 10⁶ cm³/m³',
        because: 'El factor cúbico 1 m³ = 10⁶ cm³ domina sobre 10⁻³ kg/g.',
        lawId: 'dimensional_cancellation',
        expression: '13.6 × 1000 = 13 600 kg/m³',
      },
    ],
  });

  // M2A: Isótopos, ponderales y fórmula empírica
  const fe2 = buildIsotopeSpec(26, 56, 2);
  pool.push({
    id: 'ex-m2a-iso',
    moduleId: 'm2a_atoms_ponderal',
    moduleLabel: 'M2A · Isótopos e Iones',
    prompt: `¿Cuántos protones, neutrones y electrones posee la especie ⁵⁶₂₆Fe²⁺?`,
    options: [
      '26 p⁺, 30 n⁰, 28 e⁻',
      `${fe2.protons} p⁺, ${fe2.neutrons} n⁰, ${fe2.electrons} e⁻`,
      '26 p⁺, 56 n⁰, 24 e⁻',
      '24 p⁺, 32 n⁰, 26 e⁻',
    ],
    correctIndex: 1,
    explanation: 'Z = 26 protones; n⁰ = 56 − 26 = 30; al tener carga 2+, perdió 2 e⁻ → 26 − 2 = 24 e⁻.',
    steps: [
      {
        stepNumber: 1,
        action: 'Aplicar A = p⁺ + n⁰ y q = Z − e⁻',
        because: 'Los cationes se forman perdiendo electrones, nunca sumando carga positiva.',
        lawId: 'atomic_number_isotopes',
        expression: '26 p⁺, 30 n⁰, 24 e⁻',
      },
    ],
  });

  const molCh = generateMoleFormulaChallenge(seedBase % 2);
  pool.push({
    id: 'ex-m2a-mol',
    moduleId: 'm2a_atoms_ponderal',
    moduleLabel: 'M2A · Fórmula Molecular',
    prompt: molCh.prompt,
    options: [
      `Empírica: ${molCh.expectedEmpirical} | Molecular: ${molCh.expectedMolecular}`,
      `Empírica: ${molCh.expectedMolecular} | Molecular: ${molCh.expectedEmpirical}`,
      `Empírica: C2H4O2 | Molecular: C4H8O4`,
      `Empírica: CHO | Molecular: C3H3O3`,
    ],
    correctIndex: 0,
    explanation: `Se divide % entre masa atómica, se escala a enteros (${molCh.expectedEmpirical}) y se multiplica por n = M / M_emp (${molCh.expectedMolecular}).`,
    steps: molCh.steps,
  });

  // M2B: Nomenclatura Inorgánica procedural
  for (let k = 0; k < 4; k++) {
    const ast = generateCompound({ includeExceptions: true }, seedBase * 17 + k + 5);
    const sys = k % 2 === 0 ? 'stock' : 'systematic';
    const mcq = buildNameMCQOptions(ast, sys, seedBase + k);
    const correctIdx = mcq.findIndex((o) => o.isCorrect);
    pool.push({
      id: `ex-m2b-${k}-${ast.plainFormula}`,
      moduleId: 'm2b_nomenclature',
      moduleLabel: 'M2B · Nomenclatura',
      prompt: `Selecciona el nombre correcto en nomenclatura ${sys === 'stock' ? 'Stock' : 'Sistemática IUPAC'} para la fórmula ${ast.plainFormula}:`,
      options: mcq.map((o) => o.text),
      correctIndex: correctIdx >= 0 ? correctIdx : 0,
      explanation: ast.derivationSteps.join(' '),
      steps: [
        {
          stepNumber: 1,
          action: `Nombrar ${ast.plainFormula} en ${sys === 'stock' ? 'Stock' : 'IUPAC Sistemática'}`,
          because: ast.derivationSteps[0] ?? 'Aplicación de las reglas del Libro Rojo IUPAC.',
          lawId: 'iupac_red_book_stock',
          expression: mcq[correctIdx >= 0 ? correctIdx : 0]?.text,
        },
      ],
    });
  }

  // M3: Cuántica (Cr/Cu, Fe2+, números cuánticos, Bohr)
  const crCfg = formatSpeciesConfig(24, 0).condensedAscii;
  const fe2Cfg = formatSpeciesConfig(26, 2).condensedAscii;
  pool.push({
    id: 'ex-m3-cr',
    moduleId: 'm3_quantum',
    moduleLabel: 'M3 · Anomalías Aufbau',
    prompt: '¿Cuál es la configuración electrónica basal experimental del Cromo neutro (Cr, Z = 24)?',
    options: ['[Ar] 4s2 3d4', crCfg, '[Ar] 3d6', '[Ar] 4s1 3d4 4p1'],
    correctIndex: 1,
    explanation: 'El Cr promueve un electrón 4s al 3d para estabilizar dos subniveles exactamente semillenos ([Ar] 4s1 3d5).',
    steps: [
      {
        stepNumber: 1,
        action: 'Promover 4s → 3d en Z = 24',
        because: '3d⁵ 4s¹ minimiza repulsión y maximiza energía de intercambio.',
        lawId: 'config_anomalies_cr_cu',
        expression: crCfg,
      },
    ],
  });

  pool.push({
    id: 'ex-m3-fe2',
    moduleId: 'm3_quantum',
    moduleLabel: 'M3 · Ionización en Bloque d',
    prompt: '¿Cuál es la configuración electrónica correcta del catión Fe²⁺ (Z = 26)?',
    options: ['[Ar] 4s2 3d4', fe2Cfg, '[Ar] 4s1 3d5', '[Ar] 3d4'],
    correctIndex: 1,
    explanation: 'Los metales de transición 3d pierden primero los electrones externos 4s antes de tocar el subnivel 3d.',
    steps: [
      {
        stepNumber: 1,
        action: 'Extraer 2 e⁻ de 4s² del hierro neutro',
        because: 'n = 4 está más alejado del núcleo que 3d.',
        lawId: 'transition_cation_4s_loss',
        expression: fe2Cfg,
      },
    ],
  });

  const qConstraint = countElectronsMatchingConstraint({ n: 4, ml: 1 });
  pool.push({
    id: 'ex-m3-qcnt',
    moduleId: 'm3_quantum',
    moduleLabel: 'M3 · Números Cuánticos',
    prompt: '¿Cuántos electrones como máximo pueden poseer n = 4 y mℓ = +1 en un átomo?',
    options: ['2 electrones', '4 electrones', `${qConstraint.count} electrones`, '10 electrones'],
    correctIndex: 2,
    explanation: 'En n = 4 hay mℓ = +1 en los subniveles 4p, 4d y 4f (3 orbitales × 2 espines = 6 electrones).',
    steps: qConstraint.steps,
  });

  pool.push({
    id: 'ex-m3-qtuple',
    moduleId: 'm3_quantum',
    moduleLabel: 'M3 · Cuartetos Permitidos',
    prompt: '¿Cuál de los siguientes cuartetos (n, ℓ, mℓ, ms) es físicamente IMPOSIBLE?',
    options: [
      '(3, 2, -1, -1/2)',
      '(4, 3, -3, +1/2)',
      '(2, 2, 0, +1/2)',
      '(1, 0, 0, -1/2)',
    ],
    correctIndex: 2,
    explanation: 'Para n = 2, ℓ solo puede valer 0 o 1 (0 ≤ ℓ ≤ n − 1). No existe subnivel 2d (ℓ = 2).',
    steps: [
      {
        stepNumber: 1,
        action: 'Verificar ℓ ≤ n − 1',
        because: 'Un nivel principal n tiene exactamente n subniveles.',
        lawId: 'pauli_exclusion',
        expression: 'n=2 ⇒ ℓ ∈ {0, 1}',
      },
    ],
  });

  // M4: Tendencias periódicas y Magnetismo
  const ie1Set = generatePeriodicOrderingChallenge(0, 'ie1');
  pool.push({
    id: 'ex-m4-ie1',
    moduleId: 'm4_periodic',
    moduleLabel: 'M4 · Inversiones IE₁',
    prompt: 'Orden correcto de MENOR a MAYOR 1ª Energía de Ionización (IE₁) para Be, B, C, N y O:',
    options: [
      'Be < B < C < N < O',
      ie1Set.expectedAscending.join(' < '),
      'O < N < C < B < Be',
      'B < Be < C < N < O',
    ],
    correctIndex: 1,
    explanation: 'Existen dos inversiones clásicas por subnivel: Be (2s²) > B (2p¹) y N (2p³ semilleno) > O (2p⁴ apareado).',
    steps: [
      {
        stepNumber: 1,
        action: 'Aplicar inversiones Grupo 2/13 y 15/16',
        because: '2p¹ está más apantallado que 2s² y 2p⁴ introduce repulsión de apareamiento.',
        lawId: 'ionization_energy_jumps',
        expression: 'B < Be < C < O < N',
      },
    ],
  });

  const ie2Set = generatePeriodicOrderingChallenge(0, 'ie2');
  pool.push({
    id: 'ex-m4-ie2',
    moduleId: 'm4_periodic',
    moduleLabel: 'M4 · 2ª Ionización (IE₂)',
    prompt: '¿Cuál es el orden creciente correcto de 2ª Energía de Ionización (IE₂) entre Ca, Sc, Cu, Br y Kr?',
    options: [
      ie2Set.expectedAscending.join(' < '),
      'Kr < Br < Cu < Sc < Ca',
      'Ca < Sc < Br < Kr < Cu',
      'Sc < Ca < Cu < Br < Kr',
    ],
    correctIndex: 0,
    explanation: 'Valores experimentales (kJ/mol): Ca⁺ (1145) < Sc⁺ (1235) < Cu⁺ (1958, capa 3d¹⁰ cerrada) < Br⁺ (2103) < Kr⁺ (2350, mayor Zef).',
    steps: [
      {
        stepNumber: 1,
        action: 'Comparar estabilidad del ion M⁺ al perder su 2º electrón',
        because: 'Cu⁺ posee 3d¹⁰ completo (salto alto) pero menor Zef efectivo que Br⁺ y Kr⁺.',
        lawId: 'ionization_energy_jumps',
        expression: 'Ca < Sc < Cu < Br < Kr',
      },
    ],
  });

  const feMag = analyzeSpeciesMagnetism(26, 2);
  pool.push({
    id: 'ex-m4-mag',
    moduleId: 'm4_periodic',
    moduleLabel: 'M4 · Propiedades Magnéticas',
    prompt: 'Respecto a su comportamiento magnético, los iones Fe²⁺ (Z=26) y Zn²⁺ (Z=30) son respectivamente:',
    options: [
      `Fe²⁺ paramagnético (${feMag.unpairedElectrons} e⁻ desapareados) y Zn²⁺ diamagnético (0 desapareados)`,
      'Ambos diamagnéticos al perder los 2 electrones 4s',
      'Fe²⁺ diamagnético y Zn²⁺ paramagnético',
      'Ambos paramagnéticos con 2 electrones desapareados',
    ],
    correctIndex: 0,
    explanation: 'Fe²⁺ = [Ar] 3d⁶ conserva 4 electrones desapareados (paramagnético); Zn²⁺ = [Ar] 3d¹⁰ tiene los 5 orbitales 3d llenos (diamagnético).',
    steps: feMag.steps,
  });

  pool.push({
    id: 'ex-m4-en',
    moduleId: 'm4_periodic',
    moduleLabel: 'M4 · Distinción de Cátedra',
    prompt: '¿Por qué la electronegatividad NO se clasifica estrictamente como una propiedad periódica atómica aislada?',
    options: [
      'Porque se mide únicamente en estado sólido metálico',
      'Porque mide la atracción relativa de electrones DENTRO de un enlace químico, no en un átomo gaseoso aislado',
      'Porque solo depende del número de neutrones del núcleo',
      'Porque es idéntica numéricamente a la primera afinidad electrónica',
    ],
    correctIndex: 1,
    explanation: 'IE y AE se miden en átomos gaseosos aislados; la electronegatividad de Pauling solo tiene sentido cuando el átomo está enlazado.',
    steps: [
      {
        stepNumber: 1,
        action: 'Diferenciar propiedades atómicas aisladas vs propiedad en enlace',
        because: 'Por eso He, Ne y Ar no poseen valor convencional en Pauling.',
        lawId: 'electronegativity_not_isolated_atomic',
      },
    ],
  });

  // Repetir con más variantes de M2B / M3 si totalCount === 20
  let extraIdx = 10;
  while (pool.length < totalCount) {
    const ast = generateCompound({ includeExceptions: true }, seedBase * 31 + extraIdx);
    const mcq = buildNameMCQOptions(ast, 'traditional', seedBase + extraIdx);
    const cIdx = mcq.findIndex((o) => o.isCorrect);
    pool.push({
      id: `ex-extra-${extraIdx}-${ast.plainFormula}`,
      moduleId: 'm2b_nomenclature',
      moduleLabel: 'M2B · Nomenclatura Integrada',
      prompt: `¿Cuál es la denominación válida para ${ast.plainFormula}?`,
      options: mcq.map((o) => o.text),
      correctIndex: cIdx >= 0 ? cIdx : 0,
      explanation: ast.derivationSteps.join(' '),
      steps: [],
    });
    extraIdx++;
  }

  return pool.slice(0, totalCount);
}

/**
 * Simulacro integrado de 1er Parcial con Modo Examen forzado en Tabla Periódica.
 */
export const FirstPartialExamSimulator: React.FC<FirstPartialExamSimulatorProps> = ({
  userId,
  onExamLockChange,
  onExit,
  onMasteryRecorded,
}) => {
  const [questionCount, setQuestionCount] = useState<10 | 15 | 20>(15);
  const [phase, setPhase] = useState<'setup' | 'running' | 'results'>('setup');
  const [seedBase, setSeedBase] = useState<number>(1);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(30 * 60);

  const questions = useMemo(
    () => buildPartialExamQuestions(questionCount, seedBase),
    [questionCount, seedBase]
  );

  // Bloqueo automático de ayudas de Tabla Periódica mientras el examen corre
  useEffect(() => {
    onExamLockChange(phase === 'running');
    return () => onExamLockChange(false);
  }, [phase, onExamLockChange]);

  // Cronómetro regresivo
  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase('results');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const startExam = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(questionCount * 90);
    setPhase('running');
  };

  const finishExam = () => {
    setPhase('results');
    for (const q of questions) {
      const chosen = answers[q.id];
      const ok = chosen === q.correctIndex;
      void recordChemistryMasteryAttempt({
        userId,
        moduleId: q.moduleId,
        subtopic: 'first_partial_exam',
        isCorrect: ok,
        errorTag: ok ? null : `partial_${q.moduleId}`,
      });
    }
    onMasteryRecorded?.();
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  if (phase === 'setup') {
    return (
      <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-soft space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA] flex items-center gap-1.5">
              <EyeOff className="w-3.5 h-3.5" />
              <span>Simulacro Cronometrado · Temas 1–4</span>
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Simulacro Integrado de 1er Parcial
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Combina preguntas de <strong>M1 (Cifras y Unidades)</strong>,{' '}
              <strong>M2A (Isótopos y Fórmula Empírica)</strong>,{' '}
              <strong>M2B (Nomenclatura)</strong>, <strong>M3 (Cuántica)</strong> y{' '}
              <strong>M4 (Tendencias y Magnetismo)</strong>.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            Al iniciar, la <strong>Tabla Periódica flotante se bloqueará en Modo Examen</strong>:
            ocultará valencias, configuraciones, nombres y tendencias, dejando solo Z, símbolo y masa atómica.
          </span>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-700 block">
            Longitud del simulacro:
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {([10, 15, 20] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setQuestionCount(cnt)}
                className={`min-h-[52px] p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                  questionCount === cnt
                    ? 'bg-[#0F52BA] border-[#0F52BA] text-white shadow-soft-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white'
                }`}
              >
                <span className="text-base font-extrabold block">{cnt} preguntas</span>
                <span className="text-[10px] opacity-80">{cnt * 1.5} minutos</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
          >
            Volver a módulos
          </button>

          <button
            type="button"
            onClick={startExam}
            className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold flex items-center gap-2 shadow-soft cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Comenzar 1er Parcial</span>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    const score = questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const pct = Math.round((score / questions.length) * 100);

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-soft flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0F52BA] text-white flex items-center justify-center shadow-soft">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
                Resultado del Simulacro · 1er Parcial
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {score} / {questions.length} aciertos ({pct}%)
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSeedBase((s) => s + 1);
                setPhase('setup');
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#0F52BA] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nuevo simulacro</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const picked = answers[q.id];
            const ok = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className={`p-5 rounded-3xl border space-y-2 ${
                  ok
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-rose-50/50 border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-500">
                      Pregunta {idx + 1} · {q.moduleLabel}
                    </span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      <RichChemText text={q.prompt} size="sm" />
                    </p>
                  </div>
                  {ok ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </div>

                <p className="text-xs text-slate-700">
                  <strong>Correcta:</strong> <RichChemText text={q.options[q.correctIndex]} size="xs" />
                  {!ok && picked !== undefined && (
                    <span className="ml-2 text-rose-700">
                      (Tu respuesta: <RichChemText text={q.options[picked]} size="xs" />)
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>Explicación:</strong> <RichChemText text={q.explanation} size="xs" />
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Barra de estado del parcial */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-soft-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-800">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white">
            Modo Examen Activo
          </span>
          <span>
            Pregunta {currentIdx + 1} / {questions.length} ({answeredCount} resp.)
          </span>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-xs font-mono font-extrabold text-amber-900 tabular-nums">
          <Clock className="w-3.5 h-3.5" />
          <span>{formattedTime}</span>
        </div>
      </div>

      {/* Tarjeta de pregunta actual */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/85 shadow-soft space-y-5">
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F52BA]">
            {currentQ.moduleLabel}
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
            <RichChemText text={currentQ.prompt} size="md" />
          </h3>
        </div>

        <div className="space-y-2.5">
          {currentQ.options.map((opt, oIdx) => {
            const selected = answers[currentQ.id] === oIdx;
            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: oIdx }))}
                className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  selected
                    ? 'bg-blue-50 border-[#0F52BA] text-[#0F52BA] ring-2 ring-[#0F52BA]/20'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white'
                }`}
              >
                <RichChemText text={opt} size="sm" />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={currentIdx >= questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-slate-900 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </div>

          <button
            type="button"
            onClick={finishExam}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0F52BA] hover:bg-[#0d459d] text-white text-xs font-bold shadow-soft cursor-pointer"
          >
            Entregar Parcial y Ver Nota
          </button>
        </div>
      </div>
    </div>
  );
};
