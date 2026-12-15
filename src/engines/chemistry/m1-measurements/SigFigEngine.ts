/**
 * @file SigFigEngine.ts
 * @description Motor determinista de Cifras Significativas y Reglas de Redondeo (M1):
 * clasifica dígito a dígito ceros iniciales, cautivos, finales con/sin punto decimal y mantisa
 * científica; evalúa redondeo en suma/resta (decimales) vs producto/cociente (cifras significativas).
 */

import type { CausalStep, ChemValidationResult } from '../core/types';

export type SigFigDigitRole =
  | 'nonzero'
  | 'leading_zero'
  | 'captive_zero'
  | 'trailing_zero_sig'
  | 'trailing_zero_ambiguous'
  | 'exponent'
  | 'non_digit';

export interface AnalyzedDigitToken {
  char: string;
  index: number;
  isDigit: boolean;
  isSignificant: boolean;
  role: SigFigDigitRole;
}

export interface SigFigAnalysis {
  rawNumber: string;
  mantissa: string;
  count: number;
  digits: AnalyzedDigitToken[];
  significantIndices: number[];
  steps: CausalStep[];
}

export interface RoundingOperation {
  id: string;
  kind: 'add_sub' | 'mul_div';
  a: string;
  b: string;
  operator: '+' | '-' | '×' | '÷';
}

export interface RoundingEvaluation {
  exactValue: number;
  roundedResult: string;
  limitingRuleValue: number;
  wrongRuleAlternative: string;
  steps: CausalStep[];
}

/**
 * Analiza cualquier número en notación decimal o científica (`e`/`E`) y determina exactamente
 * qué dígitos son significativos y el rol físico de cada cero.
 */
export function analyzeSigFigs(rawInput: string): SigFigAnalysis {
  const rawNumber = rawInput.trim();
  const expMatch = /^([^eE]+)([eE].*)$/.exec(rawNumber);
  const mantissa = expMatch ? expMatch[1] : rawNumber;
  const hasDecimal = mantissa.includes('.');

  // Índices de dígitos distintos de cero dentro de la mantissa
  const digitIndicesInMantissa: number[] = [];
  let firstNonZeroIdx = -1;
  let lastNonZeroIdx = -1;

  for (let i = 0; i < mantissa.length; i++) {
    const ch = mantissa[i];
    if (ch >= '0' && ch <= '9') {
      digitIndicesInMantissa.push(i);
      if (ch !== '0') {
        if (firstNonZeroIdx === -1) firstNonZeroIdx = i;
        lastNonZeroIdx = i;
      }
    }
  }

  const digits: AnalyzedDigitToken[] = [];
  const significantIndices: number[] = [];

  for (let i = 0; i < rawNumber.length; i++) {
    const ch = rawNumber[i];
    if (i >= mantissa.length) {
      digits.push({
        char: ch,
        index: i,
        isDigit: ch >= '0' && ch <= '9',
        isSignificant: false,
        role: 'exponent',
      });
      continue;
    }

    if (ch < '0' || ch > '9') {
      digits.push({
        char: ch,
        index: i,
        isDigit: false,
        isSignificant: false,
        role: 'non_digit',
      });
      continue;
    }

    if (ch !== '0') {
      digits.push({
        char: ch,
        index: i,
        isDigit: true,
        isSignificant: true,
        role: 'nonzero',
      });
      significantIndices.push(i);
      continue;
    }

    // Es un dígito '0' dentro de la mantissa
    if (firstNonZeroIdx === -1) {
      // Caso especial "0.00" -> solo el último cero si hubiera decimales o ninguno significativa en 0 exacto
      digits.push({
        char: ch,
        index: i,
        isDigit: true,
        isSignificant: false,
        role: 'leading_zero',
      });
      continue;
    }

    if (i < firstNonZeroIdx) {
      digits.push({
        char: ch,
        index: i,
        isDigit: true,
        isSignificant: false,
        role: 'leading_zero',
      });
    } else if (i < lastNonZeroIdx) {
      digits.push({
        char: ch,
        index: i,
        isDigit: true,
        isSignificant: true,
        role: 'captive_zero',
      });
      significantIndices.push(i);
    } else {
      // Cero final (después del último dígito distinto de cero)
      const isSig = hasDecimal;
      digits.push({
        char: ch,
        index: i,
        isDigit: true,
        isSignificant: isSig,
        role: isSig ? 'trailing_zero_sig' : 'trailing_zero_ambiguous',
      });
      if (isSig) significantIndices.push(i);
    }
  }

  const count = significantIndices.length;
  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Identificar el primer dígito distinto de cero en "${rawNumber}"`,
      because:
        'Todo cero a la izquierda del primer dígito no nulo solo posiciona la coma decimal y jamás es cifra significativa.',
      lawId: 'sig_figs_rules',
      expression: `Mantisa útil: ${mantissa}`,
    },
    {
      stepNumber: 2,
      action: 'Evaluar ceros cautivos y ceros finales según presencia de punto decimal',
      because: hasDecimal
        ? 'Como existe punto decimal explícito, tanto los ceros cautivos como los ceros finales a la derecha cuentan como significativos.'
        : 'Sin punto decimal explícito, los ceros finales se consideran no significativos por ambigüedad de escala.',
      lawId: 'sig_figs_rules',
      expression: `Total = ${count} cifra(s) significativa(s)`,
    },
  ];

  return { rawNumber, mantissa, count, digits, significantIndices, steps };
}

/**
 * Valida la selección directa de dígitos significativos sobre un número (`SigFigHighlighter`).
 */
export function validateSigFigSelection(
  rawNumber: string,
  selectedIndices: readonly number[]
): ChemValidationResult {
  const analysis = analyzeSigFigs(rawNumber);
  const expectedSet = new Set(analysis.significantIndices);
  const userSet = new Set(selectedIndices);

  const isExact =
    expectedSet.size === userSet.size &&
    [...expectedSet].every((idx) => userSet.has(idx));

  if (isExact) {
    return {
      isCorrect: true,
      verdictTitle: `¡Exacto! ${rawNumber} tiene ${analysis.count} cifras significativas`,
      summary: `Identificaste correctamente cada dígito significativo sin caer en las trampas de los ceros.`,
      steps: analysis.steps,
      appliedLawIds: ['sig_figs_rules'],
    };
  }

  const pickedLeadingZero = [...userSet].some(
    (idx) => analysis.digits[idx]?.role === 'leading_zero'
  );
  if (pickedLeadingZero) {
    return {
      isCorrect: false,
      errorTag: 'leading_zero_trap',
      verdictTitle: 'Trampa clásica: los ceros a la izquierda NO son significativos',
      summary: `Marcaste uno o más ceros iniciales en "${rawNumber}". Al reescribir en notación científica esos ceros desaparecen; solo tienen ${analysis.count} CS.`,
      steps: analysis.steps,
      appliedLawIds: ['sig_figs_rules'],
    };
  }

  const missedCaptive = analysis.digits.some(
    (d) => d.role === 'captive_zero' && !userSet.has(d.index)
  );
  if (missedCaptive) {
    return {
      isCorrect: false,
      errorTag: 'captive_zero_missed',
      verdictTitle: 'Omitiste un cero cautivo (entre dígitos distintos de cero)',
      summary: `Todo cero atrapado entre dígitos no nulos siempre es significativo. "${rawNumber}" posee ${analysis.count} CS.`,
      steps: analysis.steps,
      appliedLawIds: ['sig_figs_rules'],
    };
  }

  return {
    isCorrect: false,
    errorTag: 'trailing_zero_trap',
    verdictTitle: 'Error en los ceros finales o sin punto decimal',
    summary: analysis.mantissa.includes('.')
      ? `Como "${rawNumber}" tiene punto decimal, los ceros finales a la derecha SÍ son significativos (${analysis.count} CS).`
      : `Sin punto decimal explícito en "${rawNumber}", los ceros finales no cuentan (${analysis.count} CS).`,
    steps: analysis.steps,
    appliedLawIds: ['sig_figs_rules'],
  };
}

function countDecimals(raw: string): number {
  const mantissa = raw.trim().split(/[eE]/)[0];
  const dot = mantissa.indexOf('.');
  return dot === -1 ? 0 : mantissa.length - dot - 1;
}

function roundToFixedClean(value: number, decimals: number): string {
  const factor = 10 ** Math.max(0, decimals);
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return decimals > 0 ? rounded.toFixed(decimals) : String(Math.round(rounded));
}

function roundToSigFigsClean(value: number, sigFigs: number): string {
  if (value === 0) return '0';
  const d = Math.ceil(Math.log10(Math.abs(value)));
  const power = sigFigs - d;
  const magnitude = 10 ** power;
  const shifted = Math.round((value + Number.EPSILON) * magnitude) / magnitude;
  if (power > 0) {
    return shifted.toFixed(power);
  }
  return String(Math.round(shifted));
}

/**
 * Evalúa una operación aritmética aplicando la regla de decimales (suma/resta)
 * o la de menor cantidad de cifras significativas (producto/cociente).
 */
export function evaluateRoundingOperation(op: RoundingOperation): RoundingEvaluation {
  const na = Number(op.a);
  const nb = Number(op.b);
  let exactValue = 0;
  if (op.operator === '+') exactValue = na + nb;
  else if (op.operator === '-') exactValue = na - nb;
  else if (op.operator === '×') exactValue = na * nb;
  else exactValue = na / nb;

  const minDecimals = Math.min(countDecimals(op.a), countDecimals(op.b));
  const minSigFigs = Math.min(analyzeSigFigs(op.a).count, analyzeSigFigs(op.b).count);

  const roundedResult =
    op.kind === 'add_sub'
      ? roundToFixedClean(exactValue, minDecimals)
      : roundToSigFigsClean(exactValue, minSigFigs);

  const wrongRuleAlternative =
    op.kind === 'add_sub'
      ? roundToSigFigsClean(exactValue, minSigFigs)
      : roundToFixedClean(exactValue, minDecimals);

  const limitingRuleValue = op.kind === 'add_sub' ? minDecimals : minSigFigs;

  const steps: CausalStep[] = [
    {
      stepNumber: 1,
      action: `Calcular el valor exacto de ${op.a} ${op.operator} ${op.b}`,
      because: 'Nunca se redondea en pasos intermedios; primero obtenemos la magnitud completa.',
      lawId: 'rounding_add_vs_mul',
      expression: `Valor bruto = ${Number(exactValue.toPrecision(8))}`,
    },
    {
      stepNumber: 2,
      action:
        op.kind === 'add_sub'
          ? `Aplicar regla de suma/resta: conservar ${minDecimals} decimal(es)`
          : `Aplicar regla de multiplicación/división: conservar ${minSigFigs} cifra(s) significativa(s)`,
      because:
        op.kind === 'add_sub'
          ? `El operando menos preciso dicta la posición decimal (${countDecimals(op.a)} vs ${countDecimals(op.b)} decimales).`
          : `En productos y cocientes manda el factor con menos cifras significativas (${analyzeSigFigs(op.a).count} vs ${analyzeSigFigs(op.b).count} CS).`,
      lawId: 'rounding_add_vs_mul',
      expression: `Resultado redondeado = ${roundedResult}`,
    },
  ];

  return {
    exactValue,
    roundedResult,
    limitingRuleValue,
    wrongRuleAlternative,
    steps,
  };
}

/**
 * Valida la respuesta redondeada del usuario y detecta si confundió las reglas entre suma y producto.
 */
export function validateRoundingAnswer(
  op: RoundingOperation,
  userAnswer: string
): ChemValidationResult {
  const evalRes = evaluateRoundingOperation(op);
  const cleanUser = userAnswer.trim().replace(',', '.');

  if (cleanUser === evalRes.roundedResult) {
    return {
      isCorrect: true,
      verdictTitle: `¡Redondeo exacto (${evalRes.roundedResult})!`,
      summary:
        op.kind === 'add_sub'
          ? `Aplicaste correctamente el límite de ${evalRes.limitingRuleValue} decimal(es).`
          : `Aplicaste correctamente el límite de ${evalRes.limitingRuleValue} cifra(s) significativa(s).`,
      steps: evalRes.steps,
      appliedLawIds: ['rounding_add_vs_mul'],
    };
  }

  if (
    evalRes.wrongRuleAlternative !== evalRes.roundedResult &&
    cleanUser === evalRes.wrongRuleAlternative
  ) {
    return {
      isCorrect: false,
      errorTag: 'add_vs_mul_rounding_confusion',
      verdictTitle: 'Confundiste la regla de suma/resta con la de multiplicación/división',
      summary:
        op.kind === 'add_sub'
          ? `Usaste cifras significativas totales en una suma/resta; aquí mandan los decimales (${evalRes.limitingRuleValue} dec. → ${evalRes.roundedResult}).`
          : `Usaste decimales en un producto/cociente; aquí mandan las cifras significativas (${evalRes.limitingRuleValue} CS → ${evalRes.roundedResult}).`,
      steps: evalRes.steps,
      appliedLawIds: ['rounding_add_vs_mul'],
    };
  }

  return {
    isCorrect: false,
    errorTag: 'sigfig_rounding_mismatch',
    verdictTitle: `Se esperaba ${evalRes.roundedResult}`,
    summary: `Verifica el número exacto de ${op.kind === 'add_sub' ? 'decimales' : 'cifras significativas'} y recuerda conservar los ceros finales requeridos.`,
    steps: evalRes.steps,
    appliedLawIds: ['rounding_add_vs_mul'],
  };
}

/** Banco determinista para `SigFigHighlighter`. */
export function generateSigFigChallenge(seed: number): string {
  const samples = [
    '0.004050',
    '1200',
    '1200.',
    '6.022e23',
    '0.0508',
    '40.00',
    '10050',
  ];
  return samples[Math.abs(Math.trunc(seed)) % samples.length];
}

/** Banco determinista para redondeo en operaciones mixtas. */
export function generateRoundingChallenge(seed: number): RoundingOperation {
  const ops: readonly RoundingOperation[] = [
    { id: 'rnd-1', kind: 'add_sub', a: '12.11', b: '18.0', operator: '+' },
    { id: 'rnd-2', kind: 'mul_div', a: '12.11', b: '1.5', operator: '×' },
    { id: 'rnd-3', kind: 'mul_div', a: '4.56', b: '1.4', operator: '×' },
    { id: 'rnd-4', kind: 'add_sub', a: '102.50', b: '1.2', operator: '-' },
    { id: 'rnd-5', kind: 'mul_div', a: '25.0', b: '3.200', operator: '÷' },
  ];
  return ops[Math.abs(Math.trunc(seed)) % ops.length];
}
