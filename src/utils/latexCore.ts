/**
 * @file latexCore.ts
 * @description Núcleo puro de renderizado LaTeX/KaTeX (sin importaciones CSS para compatibilidad
 * tanto con Vite/React como con scripts de verificación en Node.js).
 */

import katex from 'katex';

/**
 * Escapa caracteres HTML peligrosos en segmentos de texto plano.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Envuelve comentarios parentéticos en prosa española ubicados tras espaciadores KaTeX
 * (`\quad`, `\qquad`, `\;`, `\,`) dentro de `\text{...}` para impedir que el modo matemático
 * elimine espacios o degrade tildes.
 */
function wrapPlainParentheticalsForKatex(latex: string): string {
  const spacerRe = /\\(?:quad|qquad|;|,)\s*\(/g;
  let result = '';
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = spacerRe.exec(latex)) !== null) {
    const parenStart = match.index + match[0].length - 1;
    let depth = 1;
    let i = parenStart + 1;
    while (i < latex.length && depth > 0) {
      if (latex[i] === '\\' && (latex[i + 1] === '(' || latex[i + 1] === ')')) {
        i += 2;
        continue;
      }
      if (latex[i] === '(') depth += 1;
      else if (latex[i] === ')') depth -= 1;
      i += 1;
    }

    if (depth !== 0) continue;

    const parenBlock = latex.slice(parenStart, i);
    const inner = parenBlock.slice(1, -1);
    const looksLikeSpanishProse =
      /[áéíóúÁÉÍÓÚñÑ]|[a-z]{3,}\s+[a-z]{2,}/i.test(inner) &&
      !/[\\=<>^_{}]/.test(inner);

    if (looksLikeSpanishProse) {
      result += latex.slice(cursor, parenStart) + `\\text{${parenBlock}}`;
      cursor = i;
      spacerRe.lastIndex = i;
    }
  }

  result += latex.slice(cursor);
  return result;
}

/**
 * Normaliza caracteres Unicode matemáticos, balancea llaves faltantes y corrige
 * comandos LaTeX rotos dentro de expresiones KaTeX preservando prosa dentro de `\text{...}`.
 */
export function sanitizeLatex(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  let cleaned = raw
    .trim()
    // 1. Eliminar delimitadores envolventes duplicados ($...$, $$...$$, \[...\], \(...\))
    .replace(/^\$\$([\s\S]*)\$\$$/, '$1')
    .replace(/^\$([\s\S]*)\$$/, '$1')
    .replace(/^\\\[([\s\S]*)\\\]$/, '$1')
    .replace(/^\\\(([\s\S]*)\\\)$/, '$1')
    .trim();

  // 2. Recuperar secuencias de escape JSON dañadas (\t -> tab, \f -> formfeed, \r -> CR, \b -> backspace)
  /* oxlint-disable no-control-regex */
  cleaned = cleaned
    .replace(/\text\{/g, '\\text{')
    .replace(/\textbf\{/g, '\\textbf{')
    .replace(/\textit\{/g, '\\textit{')
    .replace(/\frac\{/g, '\\frac{')
    .replace(/\right/g, '\\right')
    .replace(/\begin\{/g, '\\begin{');
  /* oxlint-enable no-control-regex */

  // Recuperar comandos específicos a los que les faltó backslash sin tocar subcadenas de palabras
  cleaned = cleaned
    .replace(/(?<![\\a-zA-Z])text\{/g, '\\text{')
    .replace(/(?<![\\a-zA-Z])mathrm\{/g, '\\mathrm{')
    .replace(/(?<![\\a-zA-Z])frac\{/g, '\\frac{')
    .replace(/(?<![\\a-zA-Z])rightleftharpoons\b/g, '\\rightleftharpoons')
    .replace(/(?<![\\a-zA-Z])rightarrow\b/g, '\\rightarrow');

  // 3. Normalizar símbolos matemáticos Unicode que a veces rompen el parser o se ven inconsistentes
  cleaned = cleaned
    .replace(/−/g, '-')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/≠/g, '\\neq ')
    .replace(/≈/g, '\\approx ')
    .replace(/±/g, '\\pm ')
    .replace(/∞/g, '\\infty ')
    .replace(/⇒/g, '\\implies ')
    .replace(/⇔/g, '\\iff ')
    .replace(/→/g, '\\rightarrow ')
    .replace(/←/g, '\\leftarrow ')
    .replace(/°/g, '^{\\circ}')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}');

  // 3b. Balancear llaves de cierre faltantes para prevenir fallos de parseo en KaTeX
  let openBraces = 0;
  for (let i = 0; i < cleaned.length; i += 1) {
    if (cleaned[i] === '\\' && (cleaned[i + 1] === '{' || cleaned[i + 1] === '}')) {
      i += 1;
      continue;
    }
    if (cleaned[i] === '{') openBraces += 1;
    else if (cleaned[i] === '}' && openBraces > 0) openBraces -= 1;
  }
  if (openBraces > 0) {
    cleaned += '}'.repeat(openBraces);
  }

  // 3c. Envolver notas parentéticas en español fuera de \text{...} para no colapsar espacios
  cleaned = wrapPlainParentheticalsForKatex(cleaned);

  // 4. REPARACIÓN CRÍTICA: KaTeX prohíbe _ y ^ dentro de \text{...}.
  // Convierte recursivamente \text{CH_{4}} o \text{m/s^2} en \mathrm{CH_{4}}
  let previous = '';
  while (previous !== cleaned) {
    previous = cleaned;
    cleaned = cleaned.replace(
      /\\text\{\s*([^{}]*?[_^][^{}]*?(?:\{[^{}]*\}[^{}]*)*)\s*\}/g,
      '\\mathrm{$1}'
    );
  }

  return cleaned;
}

/**
 * Detecta si una cadena corresponde a una oración en español en prosa
 * y no a una fórmula matemática o notación simbólica aislada.
 */
function isNaturalLanguageParagraph(text: string): boolean {
  if (!text) return false;
  // Si contiene macros estructurales explícitos de fórmulas KaTeX, compilar como expresión matemática
  if (
    /\\(?:text|mathrm|frac|sqrt|quad|qquad|rightarrow|longrightarrow|rightleftharpoons|implies|iff|Rightarrow|Leftarrow|Leftrightarrow|leftrightarrow|xrightarrow|xleftarrow|equiv|lor|land|vee|wedge|neg|forall|exists|nexists|sum|int|lim|vec|Delta|Sigma|mathbb|begin)\b/.test(
      text
    )
  ) {
    return false;
  }
  const spanishSentenceWords =
    /\b(el|la|los|las|un|una|unos|unas|de|del|en|para|por|con|que|como|es|son|se|al|su|sus|este|esta|estos|estas|cuando|donde|cual|entre|sobre|calcula|determina|indica|representa|significa|permite|indican)\b/i;

  const isWrappedInMath =
    (text.startsWith('$') && text.endsWith('$')) ||
    (text.startsWith('\\[') && text.endsWith('\\]')) ||
    (text.startsWith('\\(') && text.endsWith('\\)'));

  if (isWrappedInMath) return false;

  const words = text.trim().split(/\s+/);
  // Si tiene muchas palabras con artículos/preposiciones españoles, es prosa aunque incluya macros
  if (words.length >= 6 && spanishSentenceWords.test(text)) {
    return true;
  }
  // Oraciones medianas (4-5 palabras) con verbos o artículos claros sin igualdad/operadores de fórmula pura
  if (words.length >= 4 && spanishSentenceWords.test(text) && !/[=<>]/.test(text)) {
    return true;
  }
  return false;
}

/**
 * Determina si una cadena sin delimitadores `$` debe compilarse directamente con KaTeX
 * (por ejemplo, símbolos en glosarios, intervalos, ecuaciones o fórmulas químicas).
 */
function looksLikeStandaloneLatex(text: string): boolean {
  if (!text || text.length > 360) return false;
  if (isNaturalLanguageParagraph(text)) return false;

  // Excluir textos simples de unidades/palabras comunes sin estructura matemática real
  if (/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s.,:;()-]+$/.test(text)) {
    return false;
  }

  const hasLatexMacro =
    /\\(frac|sqrt|cdot|times|div|dots|quad|qquad|sum|int|lim|to|rightarrow|longrightarrow|rightleftharpoons|implies|iff|Rightarrow|Leftarrow|Leftrightarrow|leftrightarrow|xrightarrow|xleftarrow|equiv|lor|land|vee|wedge|neg|forall|exists|nexists|propto|left|right|vec|hat|bar|overline|Delta|Sigma|Omega|alpha|beta|gamma|theta|omega|phi|lambda|mu|pi|in|notin|subset|cup|cap|emptyset|neq|le|leq|ge|geq|approx|pm|infty|mathbb|mathrm|text|circ|sin|cos|tan|log|ln)\b/.test(
      text
    );
  const hasScript = /[A-Za-z0-9\])]\s*[_^]\s*(?:\{[^{}]+\}|[0-9a-zA-Z+-]+)/.test(text);
  const isCompactEquation =
    text.split(/\s+/).length <= 10 &&
    /[=<>≤≥≠≈]/.test(text) &&
    /[A-Za-z0-9)\\]/.test(text);

  return hasLatexMacro || hasScript || isCompactEquation;
}

/**
 * Convierte fallbacks de LaTeX en HTML semántico limpio (cero rojo `katex-error` ni comandos crudos).
 */
function buildSemanticFallbackHtml(latex: string): string {
  let out = latex
    .replace(
      /\\frac\{([^{}]+)\}\{([^{}]+)\}/g,
      '<span class="inline-flex flex-col items-center justify-center align-middle mx-1 text-xs"><span class="border-b border-current px-1">$1</span><span class="px-1">$2</span></span>'
    )
    .replace(/\\sqrt\{([^{}]+)\}/g, '&radic;($1)')
    .replace(/\\vec\{([^{}]+)\}/g, '$1&#8407;')
    .replace(/\\xrightarrow\{([^{}]*)\}/g, ' &rarr; ($1) ')
    .replace(/\\xleftarrow\{([^{}]*)\}/g, ' &larr; ($1) ')
    .replace(/\\longrightarrow|\\rightarrow|\\to\b/g, ' &rarr; ')
    .replace(/\\longleftarrow|\\leftarrow/g, ' &larr; ')
    .replace(/\\rightleftharpoons/g, ' &#8652; ')
    .replace(/\\implies|\\Rightarrow/g, ' &rArr; ')
    .replace(/\\Leftarrow/g, ' &lArr; ')
    .replace(/\\iff|\\Leftrightarrow/g, ' &hArr; ')
    .replace(/\\leftrightarrow/g, ' &harr; ')
    .replace(/\\equiv/g, ' &equiv; ')
    .replace(/\\lor\b|\\vee\b/g, ' &or; ')
    .replace(/\\land\b|\\wedge\b/g, ' &and; ')
    .replace(/\\neg\b/g, '&not;')
    .replace(/\\forall\b/g, '&forall;')
    .replace(/\\nexists\b/g, '&#8708;')
    .replace(/\\exists\b/g, '&exist;')
    .replace(/\\cdot/g, ' &sdot; ')
    .replace(/\\times/g, ' &times; ')
    .replace(/\\dots/g, '&hellip;')
    .replace(/\\qquad|\\quad/g, '&emsp;')
    .replace(/\\pm/g, '&plusmn;')
    .replace(/\\approx/g, '&asymp;')
    .replace(/\\neq/g, '&ne;')
    .replace(/\\leq?/g, '&le;')
    .replace(/\\geq?/g, '&ge;')
    .replace(/\\sum\b/g, '&Sigma;')
    .replace(/\\Delta/g, '&Delta;')
    .replace(/\\Sigma/g, '&Sigma;')
    .replace(/\\Omega/g, '&Omega;')
    .replace(/\\theta/g, '&theta;')
    .replace(/\\alpha/g, '&alpha;')
    .replace(/\\beta/g, '&beta;')
    .replace(/\\gamma/g, '&gamma;')
    .replace(/\\omega/g, '&omega;')
    .replace(/\\pi/g, '&pi;')
    .replace(/\\mu/g, '&mu;')
    .replace(/\\lambda/g, '&lambda;')
    .replace(/\\infty/g, '&infin;')
    .replace(/\\circ/g, '&deg;')
    .replace(/\\mathbb\{Z\}/g, '&#8484;')
    .replace(/\\mathbb\{R\}/g, '&#8477;')
    .replace(/\\mathbb\{N\}/g, '&#8469;')
    .replace(/\\mathbb\{Q\}/g, '&#8474;')
    .replace(/_\{([^}]+)\}|_([0-9a-zA-Z]+)/g, '<sub>$1$2</sub>')
    .replace(/\^\{([^}]+)\}|\^([0-9a-zA-Z+-?]+)/g, '<sup>$1$2</sup>')
    .replace(/\\(?:,|;|!|left|right)\b/g, ' ')
    .replace(/\\\\/g, '<br />');

  // Desenvolver recursivamente macros de estilo para no dejar llaves ni comandos si había superíndices dentro
  let prev = '';
  while (prev !== out) {
    prev = out;
    out = out.replace(/\\(?:mathrm|text|textbf|textit)\{([^{}]*)\}/g, '$1');
  }

  return out.replace(/[{}]/g, '');
}

/**
 * Compila una línea individual de LaTeX con KaTeX estricto y fallback semántico seguro.
 */
function renderSingleLatexLine(safeLine: string, displayMode: boolean): string {
  try {
    return katex.renderToString(safeLine, {
      displayMode,
      throwOnError: true,
      strict: 'ignore',
      trust: true,
    });
  } catch {
    return buildSemanticFallbackHtml(safeLine);
  }
}

/**
 * Renderiza una expresión LaTeX pura con KaTeX estricto, soporte para saltos de línea `\\`
 * de nivel superior y fallback semántico sin `katex-error`.
 */
export function renderLatexToHtml(
  latex: string,
  options: { displayMode?: boolean } = { displayMode: true }
): string {
  if (!latex) return '';

  // Protección si llega una oración en español en prosa en lugar de una expresión matemática
  if (isNaturalLanguageParagraph(latex)) {
    return renderLatex(latex, false);
  }

  const safeLatex = sanitizeLatex(latex);
  if (!safeLatex) return '';

  const isDisplay = options.displayMode ?? true;

  // Dividir saltos de línea LaTeX (`\\`) fuera de entornos matriciales/aligned
  if (!/\\begin\{/.test(safeLatex) && /(?<!\\)\\\\(?:\s*\[[^\]]*\])?(?:\s+|$|\\)/.test(safeLatex)) {
    const parts = safeLatex
      .split(/(?<!\\)\\\\(?:\s*\[[^\]]*\])?\s*/g)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length > 1) {
      const renderedParts = parts.map((p) => renderSingleLatexLine(p, isDisplay));
      return `<span class="inline-flex flex-col gap-1 align-top">${renderedParts
        .map((html) => `<span class="block">${html}</span>`)
        .join('')}</span>`;
    }
  }

  return renderSingleLatexLine(safeLatex, isDisplay);
}

// Caché en memoria para evitar re-compilaciones repetidas de KaTeX
const latexCache = new Map<string, string>();
const MAX_CACHE_SIZE = 2000;

/**
 * Sanitiza texto plano aplicando formato Markdown ligero y sustituyendo macros LaTeX sueltos
 * cuando quedaron fuera de delimitadores `$`.
 */
function formatPlainTextSegment(rawText: string): string {
  if (!rawText) return '';

  let t = rawText;

  // 0. Limpiar artefactos internos heredados
  t = t.replace(/#@|##@|#\s*@/g, '');
  t = t.replace(/@\[[^\]]+\]/g, '');
  t = t.replace(/\\\$/g, '$');

  // 1. Comandos de estilo LaTeX en prosa
  t = t.replace(/\\textit\{([^}]+)\}/g, '<em>$1</em>');
  t = t.replace(/\\textbf\{([^}]+)\}/g, '<strong>$1</strong>');
  t = t.replace(/\\emph\{([^}]+)\}/g, '<em>$1</em>');
  t = t.replace(/\\underline\{([^}]+)\}/g, '<u>$1</u>');
  t = t.replace(/\\mathrm\{([^}]+)\}/g, '$1');
  t = t.replace(/\\text\{([^}]+)\}/g, '$1');

  // 2. Markdown común
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // 2b. Encabezados markdown
  t = t.replace(
    /(?:^|\n)###\s+([^\n]+)/g,
    '<h4 class="font-bold text-slate-900 dark:text-white text-base mt-3 mb-1.5">$1</h4>'
  );
  t = t.replace(
    /(?:^|\n)##\s+([^\n]+)/g,
    '<h3 class="font-bold text-slate-900 dark:text-white text-lg mt-4 mb-2">$1</h3>'
  );
  t = t.replace(
    /(?:^|\n)#\s+([^\n]+)/g,
    '<h2 class="font-extrabold text-slate-900 dark:text-white text-xl mt-5 mb-2.5">$1</h2>'
  );

  // 2c. Citas destacadas
  t = t.replace(
    /(?:^|\n)&gt;\s*([^\n]+)/g,
    '<div class="my-2.5 pl-3.5 py-2 border-l-4 border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 rounded-r-xl text-slate-800 dark:text-slate-200 font-medium">$1</div>'
  );

  // 3. Reemplazo de comandos LaTeX sueltos en prosa no delimitada
  t = t.replace(
    /\\frac\{([^{}]+)\}\{([^{}]+)\}/g,
    '<span class="inline-flex flex-col items-center justify-center align-middle mx-1 text-xs"><span class="border-b border-current px-1">$1</span><span class="px-1">$2</span></span>'
  );
  t = t.replace(/\\sqrt\{([^{}]+)\}/g, '&radic;($1)');
  t = t.replace(/\\vec\{([^{}]+)\}/g, '$1&#8407;');
  t = t.replace(/\\dots/g, '&hellip;');
  t = t.replace(/\\quad/g, '&emsp;');
  t = t.replace(/\\cdot/g, '&sdot;');
  t = t.replace(/\\mathbb\{Z\}/g, '&#8484;');
  t = t.replace(/\\mathbb\{R\}/g, '&#8477;');
  t = t.replace(/\\mathbb\{N\}/g, '&#8469;');
  t = t.replace(/\\mathbb\{Q\}/g, '&#8474;');
  t = t.replace(/\\xrightarrow\{([^{}]*)\}/g, ' &rarr; ($1) ');
  t = t.replace(/\\xleftarrow\{([^{}]*)\}/g, ' &larr; ($1) ');
  t = t.replace(/\\longrightarrow/g, ' &rarr; ');
  t = t.replace(/\\longleftarrow/g, ' &larr; ');
  t = t.replace(/\\rightleftharpoons/g, ' &#8652; ');
  t = t.replace(/\\rightarrow|\\to\b/g, ' &rarr; ');
  t = t.replace(/\\leftarrow/g, ' &larr; ');
  t = t.replace(/\\implies|\\Rightarrow/g, ' &rArr; ');
  t = t.replace(/\\Leftarrow/g, ' &lArr; ');
  t = t.replace(/\\iff|\\Leftrightarrow/g, ' &hArr; ');
  t = t.replace(/\\leftrightarrow/g, ' &harr; ');
  t = t.replace(/\\equiv/g, ' &equiv; ');
  t = t.replace(/\\lor\b|\\vee\b/g, ' &or; ');
  t = t.replace(/\\land\b|\\wedge\b/g, ' &and; ');
  t = t.replace(/\\neg\b/g, '&not;');
  t = t.replace(/\\forall\b/g, '&forall;');
  t = t.replace(/\\nexists\b/g, '&#8708;');
  t = t.replace(/\\exists\b/g, '&exist;');
  t = t.replace(/\\sum\b/g, '&Sigma;');
  t = t.replace(/\\qquad/g, '&emsp;&emsp;');
  t = t.replace(/\\(?:;|,|!)/g, ' ');
  t = t.replace(/\\pm/g, '&plusmn;');
  t = t.replace(/\\times/g, '&times;');
  t = t.replace(/\\approx/g, '&asymp;');
  t = t.replace(/\\neq/g, '&ne;');
  t = t.replace(/\\le(?:q)?\b/g, '&le;');
  t = t.replace(/\\ge(?:q)?\b/g, '&ge;');
  t = t.replace(/\\in\b/g, '&isin;');
  t = t.replace(/\\notin\b/g, '&notin;');
  t = t.replace(/\\subset\b/g, '&sub;');
  t = t.replace(/\\cup\b/g, '&cup;');
  t = t.replace(/\\cap\b/g, '&cap;');
  t = t.replace(/\\emptyset\b/g, '&empty;');
  t = t.replace(/\\Delta\b/g, '&Delta;');
  t = t.replace(/\\Sigma\b/g, '&Sigma;');
  t = t.replace(/\\Omega\b/g, '&Omega;');
  t = t.replace(/\\pi\b/g, '&pi;');
  t = t.replace(/\\theta\b/g, '&theta;');
  t = t.replace(/\\alpha\b/g, '&alpha;');
  t = t.replace(/\\beta\b/g, '&beta;');
  t = t.replace(/\\gamma\b/g, '&gamma;');
  t = t.replace(/\\omega\b/g, '&omega;');
  t = t.replace(/\\mu\b/g, '&mu;');
  t = t.replace(/\\lambda\b/g, '&lambda;');
  t = t.replace(/\\infty\b/g, '&infin;');
  t = t.replace(/\\circ\b/g, '&deg;');
  t = t.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
  t = t.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>');

  // 4. Saltos de línea legibles en párrafos estructurados y limpieza de dólares triples residuales
  t = t.replace(/\r?\n/g, '<br />');
  t = t.replace(/(<\/(?:h2|h3|h4|div)>)\s*(?:<br\s*\/>)+/g, '$1');
  t = t.replace(/\${3,}/g, '$');

  return t;
}

/**
 * Repara delimitadores `$` sin cerrar ÚNICAMENTE en líneas con cantidad impar de `$` matemáticos,
 * evitando por completo dividir fórmulas válidas que contienen decimales, comas o dos puntos.
 */
function repairUnclosedMathDelimiters(text: string): string {
  if (!text.includes('$')) return text;

  const lines = text.split('\n');
  const repairedLines = lines.map((line) => {
    if (!line.includes('$')) return line;

    // Contar delimitadores simples `$` reales (ignorando `$$` y `\$`)
    const positions: number[] = [];
    for (let i = 0; i < line.length; i += 1) {
      if (line[i] === '\\' && line[i + 1] === '$') {
        i += 1;
        continue;
      }
      if (line[i] === '$' && line[i + 1] === '$') {
        i += 1;
        continue;
      }
      if (line[i] === '$') {
        positions.push(i);
      }
    }

    // Si los pares están balanceados, NO tocar nunca los delimitadores existentes
    if (positions.length % 2 === 0) {
      return line;
    }

    const lastDollarIdx = positions[positions.length - 1];
    const before = line.slice(0, lastDollarIdx);
    const tail = line.slice(lastDollarIdx + 1);

    // Descartar precios reales como "$120 dólares" sin operadores matemáticos
    if (/^\s*\d+(?:[.,]\d+)?\s+[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(tail) && !/[=+\-*/^_{}\\]/.test(tail)) {
      return line;
    }

    // Cerrar al final de la expresión matemática antes de puntuación final de línea
    const trimmedTail = tail.replace(/([.,;:]\s*|\s+)$/, '');
    const trailingPunct = tail.slice(trimmedTail.length);
    if (trimmedTail.length > 0 && /[=+\-*/^_{}\\]/.test(trimmedTail)) {
      return `${before}$${trimmedTail}$${trailingPunct}`;
    }

    return line;
  });

  return repairedLines.join('\n');
}

/**
 * Renderiza texto académico mixto (prosa en español + fórmulas `$...$`, `$$...$$`, `\(...\)`, `\[...\]`
 * o expresiones científicas independientes) mediante KaTeX y HTML seguro.
 */
export function renderLatex(content: string | undefined | null, displayMode: boolean = false): string {
  if (!content) return '';

  const trimmed = content.trim();
  if (!trimmed) return '';

  const cacheKey = `${displayMode ? 'D:' : 'I:'}${trimmed}`;
  const cached = latexCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  const computeResult = (): string => {
    // Bloque completo $$...$$ o \[...\]
    if (
      (trimmed.startsWith('$$') && trimmed.endsWith('$$')) ||
      (trimmed.startsWith('\\[') && trimmed.endsWith('\\]'))
    ) {
      const expr = trimmed.slice(2, -2);
      return renderLatexToHtml(expr, { displayMode: true });
    }

    // Bloque explícito para fórmulas puras
    if (displayMode && !isNaturalLanguageParagraph(trimmed)) {
      return renderLatexToHtml(trimmed, { displayMode: true });
    }

    // Normalizar triples dólares y reparar delimitadores solo cuando hay conteo impar
    let normalized = trimmed.replace(/\${3,}/g, '$');
    normalized = repairUnclosedMathDelimiters(normalized);

    const hasDollarMath = /(?<!\\)\$/.test(normalized);
    const hasBracketMath = normalized.includes('\\(') || normalized.includes('\\[');

    if (!hasDollarMath && !hasBracketMath) {
      if (looksLikeStandaloneLatex(normalized)) {
        return renderLatexToHtml(normalized, { displayMode: false });
      }
      return formatPlainTextSegment(escapeHtml(normalized));
    }

    // Contenido mixto con delimitadores matemáticos
    try {
      let htmlResult = '';
      const mathRegex = /(\$\$[\s\S]*?\$\$|(?<!\\)\$[^$\n]+?(?<!\\)\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = mathRegex.exec(normalized)) !== null) {
        const plainTextSegment = normalized.slice(lastIndex, match.index);
        if (plainTextSegment) {
          htmlResult += formatPlainTextSegment(escapeHtml(plainTextSegment));
        }

        const rawToken = match[0];
        let mathExpr = '';
        let isBlock = false;

        if (rawToken.startsWith('$$') && rawToken.endsWith('$$')) {
          mathExpr = rawToken.slice(2, -2).trim();
          isBlock = true;
        } else if (rawToken.startsWith('$') && rawToken.endsWith('$')) {
          const inner = rawToken.slice(1, -1).trim();
          if (/^\d+(?:[.,]\d+)?\s+[a-zA-ZáéíóúÁÉÍÓÚñÑ]{2,}/.test(inner) && !/[=+\-*/\\^_<>{}]/.test(inner)) {
            htmlResult += escapeHtml(rawToken);
            lastIndex = match.index + rawToken.length;
            continue;
          }
          mathExpr = inner;
          isBlock = false;
        } else if (rawToken.startsWith('\\[') && rawToken.endsWith('\\]')) {
          mathExpr = rawToken.slice(2, -2).trim();
          isBlock = true;
        } else if (rawToken.startsWith('\\(') && rawToken.endsWith('\\)')) {
          mathExpr = rawToken.slice(2, -2).trim();
          isBlock = false;
        }

        htmlResult += renderLatexToHtml(mathExpr, { displayMode: isBlock });
        lastIndex = match.index + rawToken.length;
      }

      if (lastIndex < normalized.length) {
        htmlResult += formatPlainTextSegment(escapeHtml(normalized.slice(lastIndex)));
      }

      return htmlResult;
    } catch {
      return formatPlainTextSegment(escapeHtml(normalized));
    }
  };

  const finalHtml = computeResult();

  if (latexCache.size >= MAX_CACHE_SIZE) {
    const firstKey = latexCache.keys().next().value;
    if (firstKey) latexCache.delete(firstKey);
  }
  latexCache.set(cacheKey, finalHtml);

  return finalHtml;
}

