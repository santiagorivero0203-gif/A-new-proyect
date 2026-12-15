/**
 * @file ChemFormula.tsx
 * @description Renderizador HTML semántico puro de fórmulas e iones químicos (`<span>`, `<sub>`, `<sup>`).
 * Reemplaza cualquier código LaTeX crudo (`$H_2O$`, `\ce{...}`) con tipografía tabular nítida,
 * apilamiento vertical `inline-grid` para subíndice + carga simultáneos (`SO4^2-`) y Modo Rayos X didáctico.
 */

import React, { useMemo } from 'react';
import { parseFormulaToTokens } from '../../lib/chemistry/formulaLexer';
import type { CompoundAST, FormulaToken } from '../../lib/chemistry/types';

export type ChemFormulaSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ChemFormulaOverlayConfig {
  /** Modo de escritura directa sobre el compuesto: estados encima de átomos, coeficiente frontal o nuclear (A/Z/q). */
  mode: 'top-atoms' | 'coefficient' | 'nuclear';
  /** Valores indexados por clave de slot (`atom-0` / `coeff` / `A`, `Z`, `q`). */
  values: Record<string, string>;
  onChange: (slotKey: string, nextValue: string) => void;
  statuses?: Record<string, 'correct' | 'wrong' | 'neutral'>;
  placeholder?: string;
}

export interface ChemFormulaProps {
  /** AST preconstruido (prioritario cuando existe para mostrar Rayos X completos). */
  ast?: CompoundAST;
  /** Cadena limpia alternativa (ej. "Fe2(SO4)3", "SO4^2-", "CuSO4·5H2O", "HCl(ac)"). */
  formula?: string;
  /** Activa el Modo Rayos X: colorea catión/anión y flota los estados de oxidación encima de cada elemento. */
  showXRay?: boolean;
  /** Modo visual o editable directo sobre la fórmula (`static` o `editable-overlay`). */
  mode?: 'static' | 'editable-overlay';
  /** Configuración de slots táctiles encima/delante/alrededor de la fórmula. */
  interactiveOverlay?: ChemFormulaOverlayConfig;
  /** Escala tipográfica adaptable móvil/escritorio. */
  size?: ChemFormulaSize;
  className?: string;
}

const SIZE_CLASSES: Record<ChemFormulaSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg sm:text-xl',
  xl: 'text-2xl sm:text-3xl',
};

function formatOxidationTag(ox: number): string {
  if (ox === -0.5) return '-½';
  return ox > 0 ? `+${ox}` : `${ox}`;
}

function getRoleTintClass(role: FormulaToken['role'], showXRay: boolean): string {
  if (!showXRay) return '';
  if (role === 'cation') return 'text-[#0F52BA]';
  if (role === 'anion') return 'text-emerald-700';
  return 'text-slate-700';
}

const ScriptStack: React.FC<{ subscript?: number; charge?: string }> = ({ subscript, charge }) => {
  const hasSub = Boolean(subscript && subscript > 1);
  if (hasSub && charge) {
    return (
      <span className="inline-grid grid-rows-2 items-center leading-none ml-[0.04em] text-[0.68em] align-middle">
        <sup className="row-start-1 font-bold not-italic leading-none translate-y-[0.05em]">
          {charge}
        </sup>
        <sub className="row-start-2 font-semibold leading-none -translate-y-[0.05em]">
          {subscript}
        </sub>
      </span>
    );
  }
  return (
    <>
      {hasSub && (
        <sub className="text-[0.72em] font-semibold leading-none align-sub ml-[0.02em]">
          {subscript}
        </sub>
      )}
      {charge && (
        <sup className="text-[0.68em] font-bold leading-none align-super ml-[0.04em]">
          {charge}
        </sup>
      )}
    </>
  );
};

function getOverlayInputTone(status?: 'correct' | 'wrong' | 'neutral'): string {
  if (status === 'correct') return 'bg-emerald-50 border-emerald-400 text-emerald-900';
  if (status === 'wrong') return 'bg-rose-50 border-rose-400 text-rose-900';
  return 'bg-white border-slate-300 text-slate-900 focus:border-[#0F52BA]';
}

const TokenRenderer: React.FC<{
  token: FormulaToken;
  showXRay: boolean;
  overlay?: ChemFormulaOverlayConfig;
  atomCounter?: { current: number };
}> = ({ token, showXRay, overlay, atomCounter }) => {
  if (token.type === 'hydrateDot') {
    return (
      <span className="mx-0.5 font-semibold text-sky-700" aria-label="punto de hidratación">
        {token.text || '·'}
      </span>
    );
  }

  if (token.type === 'state') {
    return (
      <span className="ml-0.5 text-[0.72em] font-semibold italic text-slate-500 align-baseline">
        {token.text}
      </span>
    );
  }

  if (token.type === 'group') {
    const tint = getRoleTintClass(token.role, showXRay);
    return (
      <span className={`inline-flex items-baseline ${tint}`}>
        <span className="text-slate-500 font-normal">(</span>
        {(token.children || []).map((child, idx) => (
          <TokenRenderer
            key={idx}
            token={child}
            showXRay={showXRay}
            overlay={overlay}
            atomCounter={atomCounter}
          />
        ))}
        <span className="text-slate-500 font-normal">)</span>
        <ScriptStack subscript={token.subscript} charge={token.charge} />
      </span>
    );
  }

  // Token elemental individual
  const atomIdx = atomCounter ? atomCounter.current++ : 0;
  const slotKey = `atom-${atomIdx}`;
  const isTopEditable = overlay?.mode === 'top-atoms';
  const tint = getRoleTintClass(token.role, showXRay);
  const hasOxBadge = !isTopEditable && showXRay && token.oxidationState !== undefined;

  return (
    <span className={`inline-flex items-baseline ${tint}`}>
      <span className="relative inline-flex flex-col items-center">
        {isTopEditable && overlay && (
          <input
            type="text"
            value={overlay.values[slotKey] ?? ''}
            onChange={(e) => overlay.onChange(slotKey, e.target.value)}
            placeholder={overlay.placeholder ?? '?'}
            aria-label={`Valor sobre ${token.symbol || 'átomo'}`}
            className={`min-w-[44px] min-h-[44px] w-11 h-11 mb-1 px-1 rounded-xl border text-center text-xs font-mono font-bold tabular-nums focus:outline-none ${getOverlayInputTone(
              overlay.statuses?.[slotKey]
            )}`}
          />
        )}
        {hasOxBadge && (
          <span
            className={`px-1 rounded text-[0.52em] font-mono font-bold leading-tight mb-0.5 select-none ${
              token.role === 'cation'
                ? 'bg-blue-50 text-[#0F52BA] border border-blue-200/80'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
            }`}
          >
            {formatOxidationTag(token.oxidationState!)}
          </span>
        )}
        <span>{token.symbol}</span>
      </span>

      <ScriptStack subscript={token.subscript} charge={token.charge} />
    </span>
  );
};

/**
 * Componente editorial de renderizado químico determinista y accesible.
 */
export const ChemFormula: React.FC<ChemFormulaProps> = ({
  ast,
  formula,
  showXRay = false,
  mode = 'static',
  interactiveOverlay,
  size = 'md',
  className = '',
}) => {
  const tokens = useMemo(() => {
    if (ast?.tokens && ast.tokens.length > 0) return ast.tokens;
    if (formula) return parseFormulaToTokens(formula);
    return [];
  }, [ast, formula]);

  if (tokens.length === 0) {
    return null;
  }

  const activeOverlay =
    mode === 'editable-overlay' || interactiveOverlay ? interactiveOverlay : undefined;
  const atomCounter = { current: 0 };

  if (activeOverlay?.mode === 'nuclear') {
    const firstSymbol = tokens.find((t) => t.type === 'element')?.symbol || formula || 'X';
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-sans font-bold tabular-nums ${SIZE_CLASSES[size]} ${className}`}
        aria-label={`Notación nuclear editable de ${firstSymbol}`}
      >
        <span className="inline-flex flex-col gap-1">
          <input
            type="text"
            inputMode="numeric"
            value={activeOverlay.values.A ?? ''}
            onChange={(e) => activeOverlay.onChange('A', e.target.value)}
            placeholder="A"
            aria-label={`Número másico A de ${firstSymbol}`}
            className={`min-w-[44px] min-h-[44px] w-12 h-11 px-1 rounded-xl border text-center text-xs font-mono font-bold focus:outline-none ${getOverlayInputTone(
              activeOverlay.statuses?.A
            )}`}
          />
          <input
            type="text"
            inputMode="numeric"
            value={activeOverlay.values.Z ?? ''}
            onChange={(e) => activeOverlay.onChange('Z', e.target.value)}
            placeholder="Z"
            aria-label={`Número atómico Z de ${firstSymbol}`}
            className={`min-w-[44px] min-h-[44px] w-12 h-11 px-1 rounded-xl border text-center text-xs font-mono font-bold focus:outline-none ${getOverlayInputTone(
              activeOverlay.statuses?.Z
            )}`}
          />
        </span>
        <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 px-1">
          {firstSymbol}
        </span>
        <input
          type="text"
          value={activeOverlay.values.q ?? ''}
          onChange={(e) => activeOverlay.onChange('q', e.target.value)}
          placeholder="q"
          aria-label={`Carga neta q de ${firstSymbol}`}
          className={`self-start min-w-[44px] min-h-[44px] w-11 h-11 px-1 rounded-xl border text-center text-xs font-mono font-bold focus:outline-none ${getOverlayInputTone(
            activeOverlay.statuses?.q
          )}`}
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-baseline font-sans font-bold tracking-tight tabular-nums ${
        showXRay || activeOverlay?.mode === 'top-atoms' ? 'pt-3' : ''
      } ${SIZE_CLASSES[size]} ${className}`}
      aria-label={ast?.plainFormula || formula}
    >
      {activeOverlay?.mode === 'coefficient' && (
        <input
          type="text"
          inputMode="numeric"
          value={activeOverlay.values.coeff ?? ''}
          onChange={(e) => activeOverlay.onChange('coeff', e.target.value)}
          placeholder={activeOverlay.placeholder ?? '1'}
          aria-label={`Coeficiente estequiométrico de ${ast?.plainFormula || formula || 'compuesto'}`}
          className={`min-w-[44px] min-h-[44px] w-11 h-11 mr-1.5 px-1 rounded-xl border text-center text-sm font-mono font-extrabold self-center focus:outline-none ${getOverlayInputTone(
            activeOverlay.statuses?.coeff
          )}`}
        />
      )}
      {tokens.map((token, idx) => (
        <TokenRenderer
          key={idx}
          token={token}
          showXRay={showXRay}
          overlay={activeOverlay}
          atomCounter={atomCounter}
        />
      ))}
    </span>
  );
};
