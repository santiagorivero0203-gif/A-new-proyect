/**
 * @file ChemInput.tsx
 * @description Entrada de fórmulas químicas asistida (mobile-first) con vista previa en vivo mediante
 * `<ChemFormula />`, alerta de capitalización (`Co` vs `CO`) y `ChemPad` táctil de una sola mano.
 */

import React, { useRef, useState } from 'react';
import { Delete, Grid, Keyboard } from 'lucide-react';
import { ChemFormula } from './ChemFormula';
import { RichChemText } from './RichChemText';

export interface ChemInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  onSubmit?: () => void;
  onOpenPeriodicTable?: () => void;
  placeholder?: string;
  disabled?: boolean;
  /** Muestra aviso contextual si el usuario teclea cadenas ambiguas como "co" o "coo". */
  caseHint?: string | null;
}

const QUICK_ELEMENTS = ['H', 'O', 'N', 'S', 'C', 'Cl', 'Na', 'Fe', 'K', 'Ca'] as const;
const QUICK_SYMBOLS = ['(', ')', '·', '2', '3', '4', '5', '+', '-', '(g)', '(ac)'] as const;

/**
 * Campo de entrada química inteligente con teclado accesorio `ChemPad`.
 */
export const ChemInput: React.FC<ChemInputProps> = ({
  value,
  onChange,
  onSubmit,
  onOpenPeriodicTable,
  placeholder = 'Ej. Fe2(SO4)3, NaHCO3, CuSO4·5H2O...',
  disabled = false,
  caseHint,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [showPad, setShowPad] = useState<boolean>(true);

  const insertToken = (snippet: string) => {
    if (disabled) return;
    const el = inputRef.current;
    if (!el) {
      onChange(`${value}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = `${value.slice(0, start)}${snippet}${value.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleSmartBackspace = () => {
    if (disabled || !value) return;
    if (value.endsWith('(ac)') || value.endsWith('(aq)')) {
      onChange(value.slice(0, -4));
      return;
    }
    if (value.endsWith('(g)')) {
      onChange(value.slice(0, -3));
      return;
    }
    onChange(value.slice(0, -1));
  };

  return (
    <div className="space-y-3">
      {/* Visor limpio en tiempo real */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between min-h-[56px]">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 shrink-0 mr-3">
          Vista previa
        </span>
        <div className="flex-1 text-right overflow-x-auto">
          {value.trim() ? (
            <ChemFormula formula={value} size="lg" className="text-slate-900" />
          ) : (
            <span className="text-xs text-slate-400 italic">Tu fórmula formateada aparecerá aquí</span>
          )}
        </div>
      </div>

      {/* Input principal */}
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onSubmit) {
              e.preventDefault();
              onSubmit();
            }
          }}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={placeholder}
          className="flex-1 px-4 py-3 rounded-2xl bg-white border border-slate-300 focus:border-[#0F52BA] focus:ring-2 focus:ring-[#0F52BA]/20 text-sm font-mono font-bold text-slate-900 focus:outline-none transition-all"
        />
        <button
          type="button"
          onClick={() => setShowPad((p) => !p)}
          className={`p-3 rounded-2xl border transition-colors cursor-pointer shrink-0 ${
            showPad
              ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
          title="Mostrar/ocultar ChemPad móvil"
        >
          <Keyboard className="w-4 h-4" />
        </button>
      </div>

      {caseHint && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-900">
          <RichChemText text={caseHint} size="xs" />
        </div>
      )}

      {/* ChemPad táctil para una mano */}
      {showPad && (
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SYMBOLS.map((sym) => (
              <button
                key={sym}
                type="button"
                disabled={disabled}
                onClick={() => insertToken(sym)}
                className="min-w-[36px] h-9 px-2.5 rounded-xl bg-white hover:bg-blue-50 active:scale-95 border border-slate-200 text-xs font-mono font-bold text-slate-800 transition-all cursor-pointer shadow-soft-sm"
              >
                {sym}
              </button>
            ))}
            <button
              type="button"
              disabled={disabled}
              onClick={handleSmartBackspace}
              className="h-9 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 active:scale-95 border border-rose-200 text-xs font-bold text-rose-800 flex items-center gap-1 cursor-pointer ml-auto"
              title="Borrado inteligente"
            >
              <Delete className="w-3.5 h-3.5" />
              <span>Borrar</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/60">
            {QUICK_ELEMENTS.map((el) => (
              <button
                key={el}
                type="button"
                disabled={disabled}
                onClick={() => insertToken(el)}
                className="h-8 px-2.5 rounded-xl bg-white hover:bg-blue-50 active:scale-95 border border-slate-200 text-xs font-sans font-extrabold text-[#0F52BA] transition-all cursor-pointer"
              >
                {el}
              </button>
            ))}

            {onOpenPeriodicTable && (
              <button
                type="button"
                disabled={disabled}
                onClick={onOpenPeriodicTable}
                className="h-8 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer ml-auto"
              >
                <Grid className="w-3 h-3" />
                <span>Tabla 118</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

