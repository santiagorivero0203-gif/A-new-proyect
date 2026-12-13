/**
 * @file answerNormalizer.ts
 * @description Validador inteligente para entradas del estudiante en Fórmulas y Nombres.
 * - En Fórmulas: estricto en capitalización (`Co` ≠ `CO`, `CoO` ≠ `CO`), detecta simplificación ilegal
 *   de peróxidos (`HO`, `NaO`) y omisión de paréntesis (`CaOH2`, `Fe2SO43`).
 * - En Nombres: tolerante con mayúsculas/espacios, distingue errores menores de tildes y valida equivalencias IUPAC.
 */

import { diagnoseAttemptWithExceptions } from '../../data/chemistry/exceptionsRegistry';
import { extractElementSymbolsFromTokens, parseFormulaToTokens } from './formulaLexer';
import type { CompoundAST, NomenclatureSystemId, ValidationResult } from './types';

function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeNameCanonical(str: string, keepAccents: boolean): string {
  let s = str.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!keepAccents) {
    s = stripAccents(s);
  }
  // Normalizar espacios alrededor de paréntesis y corchetes: "hierro(iii)" <-> "hierro (iii)"
  s = s.replace(/\[/g, '(').replace(/\]/g, ')');
  s = s.replace(/\s*\(\s*/g, ' (').replace(/\s*\)\s*/g, ') ').trim().replace(/\s+/g, ' ');
  return s;
}

/**
 * Normaliza variaciones benignas de entrada de fórmulas (`CuSO4.5H2O` -> `CuSO4·5H2O`),
 * conservando intacta la distinción entre mayúsculas y minúsculas de los símbolos químicos.
 */
export function normalizeFormulaSpacing(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/[.*•]/g, '·')
    .replace(/\(aq\)/gi, '(ac)');
}

/**
 * Valida la fórmula escrita por el estudiante contra un `CompoundAST`, detectando con precisión
 * quirúrgica errores de capitalización (`Co` vs `CO`, `CoO` vs `CO`), paréntesis o peróxidos.
 */
export function validateFormulaAnswer(
  userInput: string,
  expected: CompoundAST
): ValidationResult {
  const cleanInput = normalizeFormulaSpacing(userInput);
  const cleanExpected = normalizeFormulaSpacing(expected.plainFormula);

  if (!cleanInput) {
    return {
      isCorrect: false,
      status: 'incorrect',
      errorTag: 'generic_error',
      feedback: 'Escribe o construye una fórmula química antes de verificar.',
    };
  }

  // Coincidencia exacta
  if (cleanInput === cleanExpected) {
    return {
      isCorrect: true,
      status: 'correct',
      feedback: `¡Exacto! La fórmula ${expected.plainFormula} cumple con el cruce de valencias y las reglas IUPAC.`,
      matchedSystem: 'systematic',
    };
  }

  // 1. Verificar si la discrepancia es ÚNICAMENTE de capitalización (ej. CoO vs CO / coo / HF vs Hf)
  if (cleanInput.toLowerCase() === cleanExpected.toLowerCase()) {
    const inputTokens = parseFormulaToTokens(cleanInput);
    const expectedTokens = expected.tokens;
    const inputSyms = extractElementSymbolsFromTokens(inputTokens);
    const expectedSyms = extractElementSymbolsFromTokens(expectedTokens);

    return {
      isCorrect: false,
      status: 'case_warning',
      errorTag: 'case_sensitivity_error',
      feedback: `¡Cuidado con las mayúsculas químicas! Escribiste "${cleanInput}" (símbolos: ${inputSyms.join(', ')}) en lugar de "${cleanExpected}" (${expectedSyms.join(', ')}). Recuerda: Co es cobalto, mientras CO es monóxido de carbono (C + O).`,
    };
  }

  // Detección explícita Co vs CO aunque cambie estequiometría (ej. escribir "CO" cuando se esperaba "CoO" o viceversa)
  if (
    (cleanExpected === 'CoO' && cleanInput === 'CO') ||
    (cleanExpected === 'CO' && (cleanInput === 'Co' || cleanInput === 'CoO'))
  ) {
    return {
      isCorrect: false,
      status: 'case_warning',
      errorTag: 'case_sensitivity_error',
      feedback:
        cleanExpected === 'CoO'
          ? 'Atención: CO es monóxido de carbono (carbono + oxígeno), mientras el óxido de cobalto (II) requiere "Co" en mayúscula-minúscula seguido de "O": CoO.'
          : 'Atención: "Co" es el símbolo del cobalto metálico; el monóxido de carbono lleva C y O ambas en mayúscula: CO.',
    };
  }

  // 2. Diagnóstico por excepciones ejecutables (peróxidos simplificados HO/NaO, etc.)
  const exceptionDiag = diagnoseAttemptWithExceptions(cleanInput, expected);
  if (exceptionDiag) {
    return {
      isCorrect: false,
      status: 'incorrect',
      errorTag: exceptionDiag.errorTag,
      feedback: exceptionDiag.hint,
    };
  }

  // 3. Omisión de paréntesis alrededor de grupos poliatómicos (ej. CaOH2 o Fe2SO43)
  const expectedNoParens = cleanExpected.replace(/[()]/g, '');
  if (cleanExpected.includes('(') && !cleanInput.includes('(') && cleanInput.toLowerCase() === expectedNoParens.toLowerCase()) {
    return {
      isCorrect: false,
      status: 'incorrect',
      errorTag: 'missing_parentheses',
      feedback: `Faltan los paréntesis del grupo poliatómico. Sin paréntesis (${cleanInput}) el subíndice exterior no multiplica a todo el grupo: la escritura correcta es ${expected.plainFormula}.`,
    };
  }

  // 4. Hidrato omitiendo el punto o el agua
  if (expected.family === 'hydrate' && !cleanInput.includes('·') && cleanExpected.split('·')[0] === cleanInput) {
    return {
      isCorrect: false,
      status: 'incorrect',
      errorTag: 'missing_hydrate_prefix',
      feedback: `Falta indicar las moléculas de agua de hidratación después del punto (·): ${expected.plainFormula}.`,
    };
  }

  return {
    isCorrect: false,
    status: 'incorrect',
    errorTag: 'wrong_charge_balance',
    feedback: `Fórmula incorrecta. La escritura estequiométrica correcta es ${expected.plainFormula}. Revisa la neutralidad de cargas y los paréntesis.`,
  };
}

const SYSTEM_LABEL_MAP: Record<NomenclatureSystemId, string> = {
  systematic: 'Sistemática (IUPAC)',
  stock: 'Stock',
  traditional: 'Tradicional',
};

/**
 * Clasifica a qué sistemas de nomenclatura pertenece un alias aceptado,
 * evitando que un nombre Tradicional pase por válido en Sistemática (y viceversa).
 */
function resolveAliasAllowedSystems(
  aliasNoAccents: string,
  expected: CompoundAST
): NomenclatureSystemId[] {
  const isRedundantRoman =
    /\((i|ii|iii|iv)\)/i.test(aliasNoAccents) && !expected.names.stock.includes('(');
  if (isRedundantRoman) {
    return ['stock'];
  }

  if (
    /^(azano|fosfano|arsano|estibano|borano|silano|metano)$/.test(aliasNoAccents)
  ) {
    return ['systematic', 'traditional'];
  }

  if (
    /^(bis|tris|tetrakis)\[/.test(aliasNoAccents) ||
    aliasNoAccents.startsWith('mono') ||
    aliasNoAccents.startsWith('difluoruro') ||
    aliasNoAccents.startsWith('trihidruro') ||
    aliasNoAccents.startsWith('tetrahidruro') ||
    aliasNoAccents.includes('(2-)') ||
    aliasNoAccents.includes('(1-)') ||
    aliasNoAccents.includes('dinitrogeno') ||
    aliasNoAccents === 'oxidano'
  ) {
    return ['systematic'];
  }

  if (
    aliasNoAccents.startsWith('bicarbonato') ||
    aliasNoAccents.startsWith('bisulfato') ||
    aliasNoAccents.startsWith('bisulfuro') ||
    aliasNoAccents.startsWith('hiperoxido') ||
    aliasNoAccents.startsWith('sulfato doble') ||
    aliasNoAccents.startsWith('hidroxicloruro')
  ) {
    return ['traditional', 'stock'];
  }

  return ['traditional'];
}

/**
 * Valida un nombre escrito por el estudiante para un compuesto y sistema objetivo (`systematic`, `stock`, `traditional`)
 * o aceptando cualquiera de los 3 si no se fija sistema.
 */
export function validateNameAnswer(
  userInput: string,
  expected: CompoundAST,
  targetSystem?: NomenclatureSystemId,
  options: { strictAccents?: boolean } = {}
): ValidationResult {
  const raw = userInput.trim();
  if (!raw) {
    return {
      isCorrect: false,
      status: 'incorrect',
      errorTag: 'generic_error',
      feedback: 'Escribe un nombre antes de comprobar tu respuesta.',
    };
  }

  const candidatePairs: Array<{ sys: NomenclatureSystemId; name: string }> = [];
  if (targetSystem) {
    const primary = expected.names[targetSystem];
    if (primary) candidatePairs.push({ sys: targetSystem, name: primary });
  } else {
    candidatePairs.push({ sys: 'systematic', name: expected.names.systematic });
    candidatePairs.push({ sys: 'stock', name: expected.names.stock });
    if (expected.names.traditional) {
      candidatePairs.push({ sys: 'traditional', name: expected.names.traditional });
    }
  }

  const userWithAccents = normalizeNameCanonical(raw, true);
  const userNoAccents = normalizeNameCanonical(raw, false);

  // 1. Coincidencia exacta con acentos
  for (const cand of candidatePairs) {
    if (userWithAccents === normalizeNameCanonical(cand.name, true)) {
      return {
        isCorrect: true,
        status: 'correct',
        feedback: `¡Correcto! "${cand.name}" cumple rigurosamente con la nomenclatura.`,
        matchedSystem: cand.sys,
      };
    }
  }

  // 2. Coincidencia sin acentos o en alias aceptados del sistema objetivo
  for (const cand of candidatePairs) {
    if (userNoAccents === normalizeNameCanonical(cand.name, false)) {
      if (options.strictAccents) {
        return {
          isCorrect: false,
          status: 'accent_warning',
          errorTag: 'generic_error',
          feedback: `El concepto es correcto, pero en modo tildes estrictas revisa la acentuación exacta: "${cand.name}".`,
        };
      }
      return {
        isCorrect: true,
        status: 'accent_warning',
        feedback: `¡Correcto! Aceptado, pero recuerda cuidar la tilde ortográfica: "${cand.name}".`,
        matchedSystem: cand.sys,
      };
    }
  }

  // Revisar alias aceptados respetando aislamiento estricto de sistema cuando `targetSystem` está fijado
  let matchedOtherSystemAlias: NomenclatureSystemId | null = null;
  for (const alias of expected.names.acceptedAliases) {
    const aliasNoAccents = normalizeNameCanonical(alias, false);
    if (userNoAccents === aliasNoAccents) {
      const allowedSystems = resolveAliasAllowedSystems(aliasNoAccents, expected);
      if (targetSystem && !allowedSystems.includes(targetSystem)) {
        matchedOtherSystemAlias = allowedSystems[0];
        continue;
      }

      // Detectar aviso suave de romano redundante en Stock (exclusivo de Stock o modo libre)
      const hasRedundantRoman =
        /\((i|ii|iii|iv)\)/i.test(userNoAccents) && !expected.names.stock.includes('(');
      if (hasRedundantRoman) {
        return {
          isCorrect: true,
          status: 'correct_with_tip',
          errorTag: 'stock_redundant_roman',
          feedback: `¡Bien! Pero recuerda que como este metal tiene un único estado de oxidación, en Stock estricto se omite el número romano: "${expected.names.stock}".`,
          matchedSystem: 'stock',
        };
      }

      return {
        isCorrect: true,
        status: 'correct',
        feedback: `¡Correcto! Equivalencia válida aceptada (${alias}).`,
        matchedSystem: targetSystem || allowedSystems[0] || 'traditional',
      };
    }
  }

  // 3. Diagnóstico quirúrgico vía Bóveda de Excepciones
  const exceptionDiag = diagnoseAttemptWithExceptions(raw, expected);
  if (exceptionDiag) {
    return {
      isCorrect: false,
      status: 'incorrect',
      errorTag: exceptionDiag.errorTag,
      feedback: exceptionDiag.hint,
    };
  }

  // 4. Si eligió un nombre (o alias) perteneciente a un sistema distinto al solicitado
  if (targetSystem) {
    const otherSystems: NomenclatureSystemId[] = (['systematic', 'stock', 'traditional'] as const).filter(
      (s) => s !== targetSystem
    );
    for (const s of otherSystems) {
      const otherName = expected.names[s];
      if (otherName && userNoAccents === normalizeNameCanonical(otherName, false)) {
        return {
          isCorrect: false,
          status: 'incorrect',
          errorTag: 'generic_error',
          feedback: `Ese nombre corresponde al sistema ${SYSTEM_LABEL_MAP[s]}, pero se te pidió en ${SYSTEM_LABEL_MAP[targetSystem]}: "${expected.names[targetSystem]}".`,
        };
      }
    }
    if (matchedOtherSystemAlias) {
      return {
        isCorrect: false,
        status: 'incorrect',
        errorTag: 'generic_error',
        feedback: `Ese nombre corresponde al sistema ${SYSTEM_LABEL_MAP[matchedOtherSystemAlias]}, pero se te pidió en ${SYSTEM_LABEL_MAP[targetSystem]}: "${expected.names[targetSystem]}".`,
      };
    }
  }

  const expectedDisplay = targetSystem
    ? expected.names[targetSystem] || expected.names.systematic
    : expected.names.systematic;

  return {
    isCorrect: false,
    status: 'incorrect',
    errorTag: 'generic_error',
    feedback: `Respuesta incorrecta. Se esperaba "${expectedDisplay}".`,
  };
}

