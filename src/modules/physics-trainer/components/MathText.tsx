/**
 * @file MathText.tsx
 * @description Renderizador seguro de prosa científica + expresiones LaTeX inline (`$...$`)
 * o display (`$$...$$`) mediante `renderLatex` (KaTeX) sin fugas de código crudo.
 */

import React, { useMemo } from 'react';
import { renderLatex } from '../../../utils/latexRenderer.ts';

export interface MathTextProps {
  text: string;
  display?: boolean;
  className?: string;
}

/**
 * Renderiza texto con expresiones LaTeX mediante KaTeX de forma memoizada.
 */
export const MathText: React.FC<MathTextProps> = ({
  text,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => renderLatex(text, display), [text, display]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
