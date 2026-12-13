/**
 * ==============================================================================
 * TALLER INTERACTIVO DE DIAGNÓSTICO Y CORRECCIÓN DE FÓRMULAS UCV (PQ1)
 * ==============================================================================
 * Basado en Preparaduría N.° 1 (Luis Campos) y Hojas Oficiales 2 y 3 PQ1:
 * Entrena el protocolo oficial de 3 pasos para diagnosticar si una fórmula
 * química dada es correcta o mal escrita, corregirla y nombrarla.
 * ==============================================================================
 */

import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, FlaskConical, ShieldAlert, Shuffle, XCircle } from 'lucide-react';
import { OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS } from '../../../services/masteryEngine/nomenclatureGenerator';
import { normalizeFormulaText } from '../../../services/masteryEngine/seededRandom';
import { renderLatex } from '../../../utils/latexRenderer';

/**
 * Taller interactivo de verificación y corrección de fórmulas químicas (Hojas 2 y 3 UCV).
 */
export const FormulaDiagnosticWorkshop: React.FC = () => {
  const [index, setIndex] = useState<number>(() =>
    Math.floor(Math.random() * OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS.length)
  );
  const [userValidityChoice, setUserValidityChoice] = useState<boolean | null>(null);
  const [correctionInput, setCorrectionInput] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);
  const [score, setScore] = useState<{ done: number; correct: number }>({
    done: 0,
    correct: 0,
  });

  const item = OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS[index] ?? OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS[0];
  if (!item) return null;

  const isExactSuccess = (() => {
    if (!checked || userValidityChoice === null) return false;
    if (userValidityChoice !== item.isValid) return false;
    if (item.isValid) return true;
    const normUser = normalizeFormulaText(correctionInput, true);
    const normExpected = normalizeFormulaText(item.correctedFormulaPlain, true);
    return normUser === normExpected;
  })();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (checked || userValidityChoice === null) return;
    const rightValidity = userValidityChoice === item.isValid;
    const rightFormula =
      item.isValid ||
      normalizeFormulaText(correctionInput, true) ===
        normalizeFormulaText(item.correctedFormulaPlain, true);
    const passed = rightValidity && rightFormula;
    setChecked(true);
    setScore((prev) => ({
      done: prev.done + 1,
      correct: prev.correct + (passed ? 1 : 0),
    }));
  };

  const goTo = (nextIdx: number) => {
    const wrapped =
      (nextIdx + OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS.length) %
      OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS.length;
    setIndex(wrapped);
    setUserValidityChoice(null);
    setCorrectionInput('');
    setChecked(false);
  };

  return (
    <div className="app-card p-6 bg-white border border-slate-200/80 shadow-soft rounded-3xl space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#0F52BA] text-[11px] font-bold mb-1.5">
            <FlaskConical className="w-3.5 h-3.5" />
            Protocolo Oficial PQ1 · Hojas de Ejercicios 2 y 3
          </span>
          <h4 className="text-lg font-bold text-slate-900 font-display">
            Diagnóstico y Corrección de Fórmulas Mal Escritas
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Verifica la carga del anión, el cruce de subíndices y si el estado de oxidación del metal existe realmente.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-mono font-bold">
            Aciertos: {score.correct}/{score.done}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#0F52BA] text-xs font-mono font-bold">
            {index + 1} / {OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS.length}
          </span>
        </div>
      </div>

      {/* Fórmula Asignada */}
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>Fuente: {item.sourceLabel}</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(Math.floor(Math.random() * OFFICIAL_FORMULA_DIAGNOSTIC_ITEMS.length))}
              className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0F52BA] font-sans font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              title="Saltar a un ejercicio aleatorio"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Aleatorio</span>
            </button>
            <button
              onClick={() => goTo(index - 1)}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => goTo(index + 1)}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="Siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-2">
          <p className="text-xs font-semibold text-slate-500">
            ¿La fórmula asignada a este compuesto es químicamente correcta?
          </p>
          <div
            className="text-3xl font-bold text-slate-900 py-2"
            dangerouslySetInnerHTML={{
              __html: renderLatex(item.givenFormulaLatex, true),
            }}
          />
        </div>

        <form onSubmit={handleCheck} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={checked}
              onClick={() => setUserValidityChoice(true)}
              className={`py-3 px-4 rounded-2xl border text-xs font-bold transition-all ${
                userValidityChoice === true
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-300'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              ✓ Es Correcta tal como está
            </button>
            <button
              type="button"
              disabled={checked}
              onClick={() => setUserValidityChoice(false)}
              className={`py-3 px-4 rounded-2xl border text-xs font-bold transition-all ${
                userValidityChoice === false
                  ? 'bg-amber-50 border-amber-500 text-amber-900 ring-1 ring-amber-300'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              ✗ Es Incorrecta (requiere corrección)
            </button>
          </div>

          {userValidityChoice === false && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Escribe la fórmula corregida (sensible a mayúsculas):
              </label>
              <input
                type="text"
                value={correctionInput}
                disabled={checked}
                onChange={(e) => setCorrectionInput(e.target.value)}
                placeholder="Ej. Al2(SO4)3, KHSO4, MgH2..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0F52BA]"
              />
            </div>
          )}

          {!checked && (
            <button
              type="submit"
              disabled={
                userValidityChoice === null ||
                (userValidityChoice === false && !correctionInput.trim())
              }
              className="w-full py-3 rounded-xl bg-[#0F52BA] hover:bg-[#0c4194] disabled:opacity-40 text-white text-xs font-bold transition-all"
            >
              Verificar Diagnóstico
            </button>
          )}
        </form>

        {checked && (
          <div
            className={`p-5 rounded-2xl border space-y-3 ${
              isExactSuccess
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-rose-50/70 border-rose-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isExactSuccess ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-900">
                  <span>{item.isValid ? 'Fórmula VÁLIDA:' : 'Fórmula INCORRECTA → Corrección:'}</span>
                  <span
                    className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-sm"
                    dangerouslySetInnerHTML={{
                      __html: renderLatex(item.correctedFormulaLatex, false),
                    }}
                  />
                  {!item.isValid && (
                    <span className="text-[11px] font-mono font-normal text-slate-500">
                      (teclado: {item.correctedFormulaPlain})
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => goTo(index + 1)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-800">
              <span className="font-bold">Nombre oficial:</span>
              <span>{item.officialName}</span>
            </div>

            <div className="p-3 rounded-xl bg-white/80 border border-slate-200/70 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{item.justification}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

