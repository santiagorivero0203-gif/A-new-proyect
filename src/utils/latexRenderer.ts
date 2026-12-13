/**
 * @file latexRenderer.ts
 * @description Punto de entrada de renderizado LaTeX/KaTeX con estilos CSS incluidos para la interfaz React.
 * Re-exporta las funciones puras desde `latexCore.ts`.
 */

import 'katex/dist/katex.min.css';

export { sanitizeLatex, renderLatexToHtml, renderLatex } from './latexCore';
