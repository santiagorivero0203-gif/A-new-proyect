/**
 * @file RichChemText.tsx
 * @description Renderiza prosa pedagógica de química convirtiendo fórmulas e iones embebidos
 * (tanto en ASCII como con subíndices/superíndices Unicode) en componentes `<ChemFormula />`
 * semánticos, evitando comandos crudos o símbolos rotos, con soporte para `**negritas**`.
 */

import React from 'react';
import { normalizeEmbeddedChemFormula } from '../../lib/chemistry/formulaLexer';
import { ChemFormula } from './ChemFormula';

export interface RichChemTextProps {
  /** Texto pedagógico con posibles fórmulas químicas y marcado `**negrita**`. */
  text: string;
  /** Tamaño tipográfico para las fórmulas embebidas. */
  size?: 'xs' | 'sm' | 'md';
  /** Clase CSS adicional para el contenedor. */
  className?: string;
}

/** Fórmulas sin dígitos/paréntesis/cargas que deben renderizarse como fórmula y nunca son palabras en español. */
const DIGITLESS_COMPOUNDS = new Set([
  'HCl',
  'HF',
  'HBr',
  'HI',
  'NaCl',
  'NaF',
  'NaBr',
  'NaI',
  'KCl',
  'KBr',
  'KI',
  'NaH',
  'KH',
  'LiH',
  'CaO',
  'MgO',
  'BaO',
  'FeO',
  'CuO',
  'ZnO',
  'CoO',
  'NiO',
  'PbO',
  'SnO',
  'HgO',
  'AgCl',
  'AgBr',
  'AgI',
  'CuCl',
  'AlN',
  'BN',
  'CO',
]);

/** Palabras/siglas excluidas de detección química automática. */
const NON_CHEMICAL_TOKENS = new Set([
  'NO',
  'SI',
  'NI',
  'AL',
  'SE',
  'TE',
  'HE',
  'ES',
  'LA',
  'EL',
  'EN',
  'DE',
  'DEL',
  'UN',
  'CON',
  'SIN',
  'POR',
  'LOS',
  'LAS',
  'IUPAC',
  'UCV',
  'Stock',
  'MCD',
  'EO',
  'pH',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
]);

/**
 * Determina si un token aislado representa una fórmula o ion químico auténtico.
 */
function isValidChemicalToken(token: string): boolean {
  if (!token || NON_CHEMICAL_TOKENS.has(token)) return false;

  // Descartar prefijos/terminaciones con guion inicial o final salvo cargas explícitas
  if (token.startsWith('-') || /^\(\s*[IVX]+\s*\)$/.test(token)) return false;

  if (DIGITLESS_COMPOUNDS.has(token)) return true;

  // Fórmulas con dígitos, subíndices Unicode, paréntesis químicos, punto de hidrato o estado físico
  const hasChemDigits = /[₀-₉0-9]/.test(token) && /[A-Z]/.test(token);
  const hasCharge =
    /(?:\^?\d*[+-]|[⁰-⁹]*[⁺⁻])$/.test(token) &&
    /^[A-Z]/.test(token) &&
    !/^[A-Z]-$/.test(token); // Evitar letras sueltas como "A-" salvo H+, H-, F-, etc.

  const isCommonMonoatomicIon = /^(?:H|Li|Na|K|Rb|Cs|Ag|Cu|Au|F|Cl|Br|I|S|O|N|P|Fe|Mg|Ca|Ba|Zn|Al|Pb|Sn|Cr|Mn)(?:\^?\d*[+-]|[⁰-⁹]*[⁺⁻])$/.test(
    token
  );
  if (isCommonMonoatomicIon) return true;

  const hasHydrate = /·\d*H[2₂]O/.test(token);
  const hasState = /\((?:g|ac|l|s)\)$/.test(token);
  const hasChemGroup = /\([A-Z][A-Za-z0-9₀-₉]*\)/.test(token);

  return hasChemDigits || hasCharge || hasHydrate || hasState || hasChemGroup;
}

/**
 * Divide un segmento plano (sin `**negrita**`) en nodos de texto y `<ChemFormula />`.
 */
function renderPlainWithChemTokens(segment: string, size: 'xs' | 'sm' | 'md'): React.ReactNode[] {
  // Captura tokens candidatos de fórmulas químicas (evitando cortar palabras comunes o puntuación final)
  const tokenRegex =
    /(?<![A-Za-záéíóúÁÉÍÓÚñÑ0-9])([A-Z][A-Za-z0-9₀-₉()·]*(?:\^(?:\d*[+-]|[+-])|[⁰-⁹]+[⁺⁻]|[⁺⁻]|(?<=\d|[A-Za-z)])[+-])?(?:\((?:g|ac|l|s)\))?)(?![A-Za-záéíóúÁÉÍÓÚñÑ])/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(segment)) !== null) {
    let raw = match[1];
    let start = match.index;

    // Recortar signos finales de puntuación o paréntesis externos no emparejados
    while (raw.endsWith(')') && !/\((?:g|ac|l|s)\)$/.test(raw)) {
      const opens = (raw.match(/\(/g) || []).length;
      const closes = (raw.match(/\)/g) || []).length;
      if (closes > opens) {
        raw = raw.slice(0, -1);
      } else {
        break;
      }
    }

    if (!isValidChemicalToken(raw)) continue;

    if (start > lastIndex) {
      nodes.push(<React.Fragment key={`t-${keyIdx++}`}>{segment.slice(lastIndex, start)}</React.Fragment>);
    }

    const normalized = normalizeEmbeddedChemFormula(raw);
    nodes.push(
      <span key={`f-${keyIdx++}`} className="inline-flex items-baseline mx-0.5 align-baseline">
        <ChemFormula formula={normalized} size={size} />
      </span>
    );
    lastIndex = start + raw.length;
  }

  if (lastIndex < segment.length) {
    nodes.push(<React.Fragment key={`t-${keyIdx++}`}>{segment.slice(lastIndex)}</React.Fragment>);
  }

  return nodes;
}

/**
 * Componente editorial para texto pedagógico de Química con renderizado limpio de fórmulas inline.
 */
export const RichChemText: React.FC<RichChemTextProps> = ({
  text,
  size = 'sm',
  className = '',
}) => {
  if (!text) return null;

  // Separar segmentos en negrita `**...**` preservando renderizado de fórmulas dentro y fuera
  const boldParts = text.split(/(\*\*[^*]+\*\*)/g);

  return (
    <span className={className}>
      {boldParts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          const inner = part.slice(2, -2);
          return (
            <strong key={idx} className="font-bold">
              {renderPlainWithChemTokens(inner, size)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{renderPlainWithChemTokens(part, size)}</React.Fragment>;
      })}
    </span>
  );
};
