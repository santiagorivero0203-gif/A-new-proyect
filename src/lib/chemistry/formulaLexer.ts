/**
 * @file formulaLexer.ts
 * @description Lexer y serializador determinista bidireccional entre cadenas químicas limpias
 * (ej. "Fe2(SO4)3", "SO4^2-", "CuSO4·5H2O", "HCl(ac)") y árboles `FormulaToken[]`.
 * No depende de LaTeX ni produce sintaxis cruda tipo `$H_2O$`.
 */

import type { FormulaToken, TokenIonRole } from './types';

interface ParsedStep {
  tokens: FormulaToken[];
  nextIndex: number;
}

function readDigits(input: string, start: number): { value: number | undefined; next: number } {
  let idx = start;
  while (idx < input.length && /\d/.test(input[idx])) {
    idx += 1;
  }
  if (idx === start) return { value: undefined, next: start };
  return { value: Number(input.slice(start, idx)), next: idx };
}

function readTrailingCharge(input: string, start: number): { charge: string | undefined; next: number } {
  if (start >= input.length) return { charge: undefined, next: start };
  let idx = start;
  if (input[idx] === '^') {
    idx += 1;
    // Puede venir como ^2-, ^2+, ^-, ^+, o ^{2-}
    if (input[idx] === '{') {
      const close = input.indexOf('}', idx);
      if (close !== -1) {
        return { charge: input.slice(idx + 1, close), next: close + 1 };
      }
    }
    const m = /^(\d*[+-]|[+-]\d*)/.exec(input.slice(idx));
    if (m) {
      return { charge: m[1], next: idx + m[1].length };
    }
    return { charge: undefined, next: start };
  }

  // Carga directa al final del string (ej. "NH4+", "OH-", "SO4^2-")
  if ((input[idx] === '+' || input[idx] === '-') && idx === input.length - 1) {
    return { charge: input[idx], next: idx + 1 };
  }
  return { charge: undefined, next: start };
}

function parseSegment(input: string, startIndex: number, stopChar?: string): ParsedStep {
  const tokens: FormulaToken[] = [];
  let i = startIndex;

  while (i < input.length) {
    const ch = input[i];
    if (stopChar && ch === stopChar) {
      return { tokens, nextIndex: i + 1 };
    }

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // Estado físico al final: (g), (ac), (aq), (l), (s)
    if (ch === '(') {
      const tailSlice = input.slice(i);
      const stateMatch = /^\((g|ac|aq|l|s)\)/i.exec(tailSlice);
      if (stateMatch) {
        const rawState = stateMatch[1].toLowerCase() === 'aq' ? 'ac' : stateMatch[1].toLowerCase();
        tokens.push({ type: 'state', text: `(${rawState})` });
        i += stateMatch[0].length;
        continue;
      }

      const inner = parseSegment(input, i + 1, ')');
      i = inner.nextIndex;
      const { value: sub, next: afterSub } = readDigits(input, i);
      i = afterSub;
      const { charge, next: afterCharge } = readTrailingCharge(input, i);
      i = afterCharge;
      tokens.push({
        type: 'group',
        children: inner.tokens,
        subscript: sub && sub > 1 ? sub : undefined,
        charge,
      });
      continue;
    }

    // Punto de hidrato (· o .)
    if (ch === '·' || ch === '.' || ch === '*') {
      i += 1;
      // Leer posible coeficiente estequiométrico del agua de hidratación (ej. 5H2O)
      const { value: waterCoeff, next: afterCoeff } = readDigits(input, i);
      i = afterCoeff;
      tokens.push({
        type: 'hydrateDot',
        text: waterCoeff ? `·${waterCoeff}` : '·',
      });
      continue;
    }

    // Elemento químico: Letra mayúscula seguida de cero o más minúsculas (o minúscula huérfana para detección de error)
    if (/[A-Za-z]/.test(ch)) {
      let symEnd = i + 1;
      if (/[A-Z]/.test(ch)) {
        while (symEnd < input.length && /[a-z]/.test(input[symEnd])) {
          symEnd += 1;
        }
      } else {
        while (symEnd < input.length && /[a-z]/.test(input[symEnd])) {
          symEnd += 1;
        }
      }
      const symbol = input.slice(i, symEnd);
      i = symEnd;

      const { value: sub, next: afterSub } = readDigits(input, i);
      i = afterSub;

      // Manejar caso como SO42- sin intercalar ^ solo si viene explícitamente con ^ o signo final
      const { charge, next: afterCharge } = readTrailingCharge(input, i);
      i = afterCharge;

      tokens.push({
        type: 'element',
        symbol,
        subscript: sub && sub > 1 ? sub : undefined,
        charge,
      });
      continue;
    }

    // Cargas sueltas remanentes
    const { charge, next } = readTrailingCharge(input, i);
    if (charge && tokens.length > 0) {
      tokens[tokens.length - 1] = { ...tokens[tokens.length - 1], charge };
      i = next;
      continue;
    }

    i += 1;
  }

  return { tokens, nextIndex: i };
}

/**
 * Convierte una cadena de fórmula química (ej. "Fe2(SO4)3", "CuSO4·5H2O", "SO4^2-")
 * en un arreglo de tokens estructurados AST.
 */
export function parseFormulaToTokens(formula: string): FormulaToken[] {
  if (!formula || typeof formula !== 'string') return [];
  const trimmed = formula.trim();
  if (!trimmed) return [];
  return parseSegment(trimmed, 0).tokens;
}

/**
 * Serializa un arreglo de tokens AST a su forma canónica de texto plano (ej. "Fe2(SO4)3").
 */
export function serializeTokensToPlain(tokens: readonly FormulaToken[]): string {
  return tokens
    .map((t) => {
      if (t.type === 'hydrateDot') {
        return t.text || '·';
      }
      if (t.type === 'state') {
        return t.text || '';
      }
      if (t.type === 'group') {
        const inner = serializeTokensToPlain(t.children || []);
        const sub = t.subscript && t.subscript > 1 ? `${t.subscript}` : '';
        const chg = t.charge ? (t.charge.length > 1 ? `^${t.charge}` : t.charge) : '';
        return `(${inner})${sub}${chg}`;
      }
      const sym = t.symbol || '';
      const sub = t.subscript && t.subscript > 1 ? `${t.subscript}` : '';
      const chg = t.charge
        ? t.charge.length > 1 || /^\d/.test(t.charge)
          ? `^${t.charge}`
          : t.charge
        : '';
      return `${sym}${sub}${chg}`;
    })
    .join('');
}

/**
 * Aplica roles iónicos (`cation`/`anion`) y estados de oxidación conocidos a un árbol de tokens.
 */
export function annotateTokensWithRoles(
  tokens: readonly FormulaToken[],
  options?: {
    cationSymbols?: string[];
    oxidationBySymbol?: Record<string, number>;
  }
): FormulaToken[] {
  const catSet = new Set(options?.cationSymbols || []);
  const oxMap = options?.oxidationBySymbol || {};

  const walk = (list: readonly FormulaToken[], inheritedRole?: TokenIonRole): FormulaToken[] =>
    list.map((token) => {
      if (token.type === 'group') {
        return {
          ...token,
          role: inheritedRole ?? token.role ?? 'anion',
          children: walk(token.children || [], inheritedRole ?? token.role ?? 'anion'),
        };
      }
      if (token.type === 'element' && token.symbol) {
        const computedRole: TokenIonRole =
          inheritedRole ?? token.role ?? (catSet.has(token.symbol) ? 'cation' : 'anion');
        return {
          ...token,
          role: computedRole,
          oxidationState: oxMap[token.symbol] ?? token.oxidationState,
        };
      }
      return { ...token };
    });

  return walk(tokens);
}

/**
 * Extrae todos los símbolos de elementos presentes en un arreglo de tokens respetando mayúsculas/minúsculas.
 */
export function extractElementSymbolsFromTokens(tokens: readonly FormulaToken[]): string[] {
  const symbols: string[] = [];
  for (const t of tokens) {
    if (t.type === 'element' && t.symbol) {
      symbols.push(t.symbol);
    } else if (t.type === 'group' && t.children) {
      symbols.push(...extractElementSymbolsFromTokens(t.children));
    }
  }
  return symbols;
}

const UNICODE_CHEM_TO_ASCII_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '-',
};

/**
 * Normaliza subíndices y superíndices Unicode de una fórmula química hacia formato ASCII compatible
 * con el lexer AST de `<ChemFormula />` (ej. `O₂²⁻` → `O2^2-`, `Ba₂(O₂)₂` → `Ba2(O2)2`).
 */
export function normalizeEmbeddedChemFormula(rawToken: string): string {
  let out = '';
  let inSup = false;

  for (let i = 0; i < rawToken.length; i += 1) {
    const ch = rawToken[i];
    const isSupDigit = '⁰¹²³⁴⁵⁶⁷⁸⁹'.includes(ch);
    const isSupSign = ch === '⁺' || ch === '⁻';
    const isSubDigit = '₀₁₂₃₄₅₆₇₈₉'.includes(ch);

    if (isSupDigit || isSupSign) {
      if (!inSup) {
        out += '^';
        inSup = true;
      }
      out += UNICODE_CHEM_TO_ASCII_MAP[ch] ?? ch;
    } else {
      if (inSup) {
        inSup = false;
      }
      out += isSubDigit ? (UNICODE_CHEM_TO_ASCII_MAP[ch] ?? ch) : ch;
    }
  }

  return out;
}

