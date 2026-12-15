/**
 * @file chemistryCore.test.ts
 * @description Suite de pruebas unitarias (Fase 1) para el núcleo determinista de nomenclatura química.
 * Verifica los 9 casos críticos obligatorios de examen universitario, el catálogo de 118 elementos,
 * el lexer de fórmulas y el normalizador estricto.
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import elementsJson from '../../../data/chemistry/elements.json';
import ionsJson from '../../../data/chemistry/polyatomicIons.json';
import {
  getElectronConfiguration,
  getElementBlock,
  getPeriodicGridPosition,
  IUPAC_GROUPS,
} from '../electronConfig';
import { InteractivePeriodicTable } from '../../../components/tools/InteractivePeriodicTable';
import { EXCEPTIONS_REGISTRY } from '../../../data/chemistry/exceptionsRegistry';
import {
  MONOATOMIC_IONS_CATALOG,
  SYSTEMATIC_PREFIX_TABLE,
} from '../../../data/chemistry/curriculumLessons';
import {
  buildKnownCompoundAST,
  generateCompound,
  generateCompoundBatch,
} from '../CompoundGenerator';
import {
  normalizeEmbeddedChemFormula,
  parseFormulaToTokens,
  serializeTokensToPlain,
} from '../formulaLexer';
import { validateFormulaAnswer, validateNameAnswer } from '../answerNormalizer';
import {
  buildFormulaMCQOptions,
  buildNameMCQOptions,
  buildTrapHunterChallenge,
} from '../DistractorEngine';
import {
  buildBreakdownForMasterySpec,
  buildBreakdownFromAST,
} from '../pedagogicalBreakdown';
import { renderLatex, renderLatexToHtml } from '../../../utils/latexCore';
import { masteryEngineService } from '../../../services/masteryEngine';
import { QUESTION_BANK } from '../../../lib/questionBank';
import { SANTIAGO_SEMESTER_1_QUESTIONS } from '../../../data/santiago_questions';
import type { CompoundFamily } from '../types';

describe('Fase 1 — Catálogo Químico Base (118 Elementos, Iones y Excepciones)', () => {
  it('contiene exactamente los 118 elementos IUPAC con Z único del 1 al 118', () => {
    expect(elementsJson).toHaveLength(118);
    const numbers = elementsJson.map((e) => e.atomicNumber);
    expect(new Set(numbers).size).toBe(118);
    expect(numbers[0]).toBe(1);
    expect(numbers[117]).toBe(118);
  });

  it('incluye los 19 iones poliatómicos esenciales, catálogo monoatómico, prefijos 1..10 y 10 excepciones', () => {
    const ionFormulas = ionsJson.map((i) => i.plainFormula);
    const required19Ions = [
      'OH-', 'CN-', 'NH4+', 'NO2-', 'NO3-', 'SO3^2-', 'SO4^2-', 'CO3^2-', 'HCO3-', 'PO4^3-',
      'ClO-', 'ClO2-', 'ClO3-', 'ClO4-', 'MnO4-', 'CrO4^2-', 'Cr2O7^2-', 'S2O3^2-', 'CH3COO-',
    ];
    for (const req of required19Ions) {
      expect(ionFormulas).toContain(req);
    }
    expect(MONOATOMIC_IONS_CATALOG.some((i) => i.kind === 'cation' && i.plainFormula === 'Fe^3+')).toBe(true);
    expect(MONOATOMIC_IONS_CATALOG.some((i) => i.kind === 'anion' && i.plainFormula === 'S^2-')).toBe(true);
    expect(SYSTEMATIC_PREFIX_TABLE).toHaveLength(10);
    expect(SYSTEMATIC_PREFIX_TABLE[7].simple).toBe('octa-');
    expect(SYSTEMATIC_PREFIX_TABLE[8].simple).toBe('nona-');
    expect(SYSTEMATIC_PREFIX_TABLE[9].simple).toBe('deca-');
    expect(EXCEPTIONS_REGISTRY.length).toBeGreaterThanOrEqual(10);
  });

  it('conserva el round-trip exacto del lexer AST en fórmulas complejas', () => {
    const samples = ['Fe2(SO4)3', 'SO4^2-', 'CuSO4·5H2O', 'HCl(ac)', 'K2Cr2O7', 'Ca(ClO2)2', 'NH4+'];
    for (const s of samples) {
      const tokens = parseFormulaToTokens(s);
      expect(serializeTokensToPlain(tokens)).toBe(s);
    }
  });
});

describe('Fase 1 — Verificación de los 9 Casos Críticos Obligatorios', () => {
  it('Caso 1: H2O2 y Na2O2 no simplifican el enlace peroxo; BaO2 simplifica relación externa', () => {
    const h2o2 = buildKnownCompoundAST('H2O2')!;
    const na2o2 = buildKnownCompoundAST('Na2O2')!;
    const bao2 = buildKnownCompoundAST('BaO2')!;

    expect(h2o2.plainFormula).toBe('H2O2');
    expect(na2o2.plainFormula).toBe('Na2O2');
    expect(bao2.plainFormula).toBe('BaO2');
    expect(h2o2.appliedExceptions).toContain('peroxide_no_simplify');

    const badHO = validateFormulaAnswer('HO', h2o2);
    expect(badHO.isCorrect).toBe(false);
    expect(badHO.errorTag).toBe('peroxide_simplified');

    const badNaO = validateFormulaAnswer('NaO', na2o2);
    expect(badNaO.isCorrect).toBe(false);
    expect(badNaO.errorTag).toBe('peroxide_simplified');
  });

  it('Caso 2: OF2 es fluoruro de oxígeno (O = +2), jamás óxido de flúor', () => {
    const of2 = buildKnownCompoundAST('OF2')!;
    expect(of2.family).toBe('oxygen_fluoride');
    expect(of2.names.systematic.toLowerCase()).toBe('difluoruro de oxígeno');
    expect(of2.appliedExceptions).toContain('oxygen_fluorides');

    const oxToken = of2.tokens.find((t) => t.symbol === 'O');
    expect(oxToken?.oxidationState).toBe(2);

    const trap = validateNameAnswer('óxido de flúor', of2, 'systematic');
    expect(trap.isCorrect).toBe(false);
    expect(trap.errorTag).toBe('oxygen_fluoride_as_oxide');
  });

  it('Caso 3: Fe2(SO4)3 respeta paréntesis, raíz latina férrico, Stock (III) y tris IUPAC', () => {
    const feSulf = buildKnownCompoundAST('Fe2(SO4)3')!;
    expect(feSulf.plainFormula).toBe('Fe2(SO4)3');
    expect(feSulf.names.traditional).toBe('Sulfato férrico');
    expect(feSulf.names.stock).toBe('Sulfato de hierro (III)');
    expect(feSulf.names.systematic.toLowerCase()).toContain('tris');
    expect(feSulf.appliedExceptions).toContain('latin_roots_traditional');
    expect(feSulf.appliedExceptions).toContain('multiplicative_bis_tris');

    const noParens = validateFormulaAnswer('Fe2SO43', feSulf);
    expect(noParens.isCorrect).toBe(false);
    expect(noParens.errorTag).toBe('missing_parentheses');

    const noLatin = validateNameAnswer('sulfato hiérrico', feSulf, 'traditional');
    expect(noLatin.isCorrect).toBe(false);
    expect(noLatin.errorTag).toBe('missing_latin_root');
  });

  it('Caso 4: KMnO4 (+7) y K2Cr2O7 (+6) manejan multivalentes en estado ácido', () => {
    const kmno4 = buildKnownCompoundAST('KMnO4')!;
    const k2cr2o7 = buildKnownCompoundAST('K2Cr2O7')!;

    expect(kmno4.names.stock).toBe('Permanganato de potasio');
    expect(kmno4.appliedExceptions).toContain('amphoteric_multivalent');
    expect(kmno4.tokens.find((t) => t.symbol === 'Mn')?.oxidationState).toBe(7);

    expect(k2cr2o7.names.stock).toBe('Dicromato de potasio');
    expect(k2cr2o7.appliedExceptions).toContain('amphoteric_multivalent');
    expect(k2cr2o7.tokens.find((t) => t.symbol === 'Cr')?.oxidationState).toBe(6);
  });

  it('Caso 5: H3PO4 vs HPO3 vs H4P2O7 (serie orto/meta/piro y aceptación de ácido fosfórico)', () => {
    const h3po4 = buildKnownCompoundAST('H3PO4')!;
    const hpo3 = buildKnownCompoundAST('HPO3')!;
    const h4p2o7 = buildKnownCompoundAST('H4P2O7')!;

    expect(h3po4.names.traditional).toBe('Ácido ortofosfórico');
    expect(hpo3.names.traditional).toBe('Ácido metafosfórico');
    expect(h4p2o7.names.traditional).toBe('Ácido pirofosfórico');

    // Convención obligatoria: aceptar tanto ácido fosfórico como ácido ortofosfórico
    expect(validateNameAnswer('ácido fosfórico', h3po4, 'traditional').isCorrect).toBe(true);
    expect(validateNameAnswer('ácido ortofosfórico', h3po4, 'traditional').isCorrect).toBe(true);

    const confusedMeta = validateNameAnswer('ácido metafosfórico', h3po4, 'traditional');
    expect(confusedMeta.isCorrect).toBe(false);
    expect(confusedMeta.errorTag).toBe('meta_piro_orto_confusion');
  });

  it('Caso 6: HCl(g) vs HCl(ac) diferencian estado gaseoso y disolución acuosa', () => {
    const hclG = buildKnownCompoundAST('HCl(g)')!;
    const hclAc = buildKnownCompoundAST('HCl(ac)')!;

    expect(hclG.names.traditional).toBe('Cloruro de hidrógeno');
    expect(hclAc.names.traditional).toBe('Ácido clorhídrico');

    const badGas = validateNameAnswer('ácido clorhídrico', hclG, 'traditional');
    expect(badGas.isCorrect).toBe(false);
    expect(badGas.errorTag).toBe('hydracid_state_confusion');

    const badAq = validateNameAnswer('cloruro de hidrógeno', hclAc, 'traditional');
    expect(badAq.isCorrect).toBe(false);
    expect(badAq.errorTag).toBe('hydracid_state_confusion');
  });

  it('Caso 7: NaHCO3 (sal ácida) acepta hidrogenocarbonato de sodio y bicarbonato de sodio', () => {
    const nahco3 = buildKnownCompoundAST('NaHCO3')!;
    expect(nahco3.family).toBe('acid_salt');
    expect(validateNameAnswer('hidrogenocarbonato de sodio', nahco3, 'stock').isCorrect).toBe(true);
    expect(validateNameAnswer('bicarbonato de sodio', nahco3, 'traditional').isCorrect).toBe(true);
  });

  it('Caso 8: CuSO4·5H2O (hidrato) normaliza punto y valida pentahidratado', () => {
    const hydrate = buildKnownCompoundAST('CuSO4·5H2O')!;
    expect(hydrate.family).toBe('hydrate');
    expect(hydrate.names.stock).toBe('Sulfato de cobre (II) pentahidratado');
    expect(hydrate.names.traditional).toBe('Sulfato cúprico pentahidratado');

    // Acepta entrada con punto normal "." o punto medio "·"
    expect(validateFormulaAnswer('CuSO4.5H2O', hydrate).isCorrect).toBe(true);
    expect(validateFormulaAnswer('CuSO4·5H2O', hydrate).isCorrect).toBe(true);
  });

  it('Caso 9: CoO vs CO detecta estrictamente errores de capitalización sin falsos positivos', () => {
    const coo = buildKnownCompoundAST('CoO')!;
    const co = buildKnownCompoundAST('CO')!;

    expect(validateFormulaAnswer('CoO', coo).isCorrect).toBe(true);
    const badCase1 = validateFormulaAnswer('coo', coo);
    expect(badCase1.isCorrect).toBe(false);
    expect(badCase1.status).toBe('case_warning');
    expect(badCase1.errorTag).toBe('case_sensitivity_error');

    const badCase2 = validateFormulaAnswer('CO', coo);
    expect(badCase2.isCorrect).toBe(false);
    expect(badCase2.status).toBe('case_warning');
    expect(badCase2.errorTag).toBe('case_sensitivity_error');

    const badCase3 = validateFormulaAnswer('Co', co);
    expect(badCase3.isCorrect).toBe(false);
    expect(badCase3.status).toBe('case_warning');
    expect(badCase3.errorTag).toBe('case_sensitivity_error');
  });
});

describe('Fase 1 — Cobertura Generativa Procedural de las 22 Familias', () => {
  it('genera ASTs válidos y sin errores para cada una de las 22 familias químicas', () => {
    const families: CompoundFamily[] = [
      'oxide_basic', 'oxide_acid', 'peroxide', 'superoxide', 'hydride_metal',
      'hydracid', 'hydride_volatile', 'binary_salt', 'binary_nonmetal', 'hydroxide',
      'oxoacid', 'oxoacid_special', 'polyoxoacid', 'oxosalt', 'acid_salt',
      'basic_salt', 'double_salt', 'hydrate', 'thio_compound', 'peroxo_acid',
      'oxide_neutral', 'oxygen_fluoride',
    ];

    for (const fam of families) {
      const ast = generateCompound({ families: [fam] }, 42);
      expect(ast.family).toBe(fam);
      expect(ast.plainFormula.length).toBeGreaterThan(1);
      expect(ast.names.systematic.length).toBeGreaterThan(2);
      expect(ast.tokens.length).toBeGreaterThan(0);
    }

    const batch = generateCompoundBatch({ difficulty: 'all' }, 20, 999);
    expect(batch.length).toBe(20);
  });

  it('genera 4 opciones únicas y desafíos de Cazador de Trampas trazables por errorTag', () => {
    const feSulf = buildKnownCompoundAST('Fe2(SO4)3')!;
    const nameOpts = buildNameMCQOptions(feSulf, 'traditional', 101);
    expect(nameOpts).toHaveLength(4);
    expect(new Set(nameOpts.map((o) => o.text)).size).toBe(4);
    expect(nameOpts.filter((o) => o.isCorrect)).toHaveLength(1);

    const h2o2 = buildKnownCompoundAST('H2O2')!;
    const formOpts = buildFormulaMCQOptions(h2o2, 202);
    expect(formOpts).toHaveLength(4);
    expect(new Set(formOpts.map((o) => o.formula)).size).toBe(4);
    expect(formOpts.some((o) => o.formula === 'HO' && o.errorTag === 'peroxide_simplified')).toBe(true);

    const trap = buildTrapHunterChallenge(feSulf, 'traditional', 303);
    expect(trap.options).toHaveLength(4);
    expect(trap.options.filter((o) => o.isCorrect)).toHaveLength(1);
  });

  it('cubre los 7 hidruros volátiles, H2O, HMnO4, oxácidos especiales As/Sb/B y polioxácidos di/tri/tetra', () => {
    for (const f of ['BH3', 'CH4', 'SiH4', 'NH3', 'PH3', 'AsH3', 'SbH3', 'H2O', 'HMnO4']) {
      const ast = buildKnownCompoundAST(f);
      expect(ast).not.toBeNull();
      expect(ast!.plainFormula).toBe(f);
    }

    const specialFormulas = new Set(
      generateCompoundBatch({ families: ['oxoacid_special'] }, 11, 777).map((a) => a.plainFormula)
    );
    expect(specialFormulas.has('H3AsO4') || specialFormulas.has('H3SbO4') || specialFormulas.has('HBO2')).toBe(true);

    const polyFormulas = new Set(
      generateCompoundBatch({ families: ['polyoxoacid'] }, 4, 888).map((a) => a.plainFormula)
    );
    expect(polyFormulas.has('H2S3O10')).toBe(true);
    expect(polyFormulas.has('H2B4O7')).toBe(true);
  });

  it('valida aislamiento estricto de sistemas, aviso de romano redundante en Stock, tildes y pesos weakErrorTags', () => {
    const na2o = buildKnownCompoundAST('Na2O')!;
    const stockTip = validateNameAnswer('óxido de sodio (I)', na2o, 'stock');
    expect(stockTip.isCorrect).toBe(true);
    expect(stockTip.status).toBe('correct_with_tip');
    expect(stockTip.errorTag).toBe('stock_redundant_roman');

    const h3po4 = buildKnownCompoundAST('H3PO4')!;
    const crossSys = validateNameAnswer('ácido fosfórico', h3po4, 'systematic');
    expect(crossSys.isCorrect).toBe(false);

    const fe2o3 = buildKnownCompoundAST('Fe2O3')!;
    const looseAccent = validateNameAnswer('oxido ferrico', fe2o3, 'traditional', { strictAccents: false });
    expect(looseAccent.isCorrect).toBe(true);
    expect(looseAccent.status).toBe('accent_warning');

    const strictAccent = validateNameAnswer('oxido ferrico', fe2o3, 'traditional', { strictAccents: true });
    expect(strictAccent.isCorrect).toBe(false);
    expect(strictAccent.status).toBe('accent_warning');

    const peroxideWeighted = Array.from({ length: 12 }, (_, i) =>
      generateCompound({ weakErrorTags: { peroxide_simplified: 5 } }, 1000 + i * 17)
    );
    expect(
      peroxideWeighted.some((c) => c.family === 'peroxide' || c.family === 'superoxide')
    ).toBe(true);

    const latinWeighted = Array.from({ length: 12 }, (_, i) =>
      generateCompound(
        { families: ['oxide_basic'], weakErrorTags: { missing_latin_root: 5 } },
        2000 + i * 29
      )
    );
    expect(
      latinWeighted.some((c) => c.appliedExceptions.includes('latin_roots_traditional'))
    ).toBe(true);
  });
});

/** Retira bloques KaTeX balanceados para auditar fugas reales de LaTeX fuera de KaTeX. */
function stripKatexSpansForAudit(html: string): string {
  let out = '';
  let i = 0;
  const openMarker = '<span class="katex';
  while (i < html.length) {
    const start = html.indexOf(openMarker, i);
    if (start === -1) {
      out += html.slice(i);
      break;
    }
    out += html.slice(i, start);
    let depth = 0;
    let j = start;
    while (j < html.length) {
      if (html.startsWith('<span', j)) {
        depth += 1;
        j += 5;
      } else if (html.startsWith('</span>', j)) {
        depth -= 1;
        j += 7;
        if (depth === 0) break;
      } else {
        j += 1;
      }
    }
    i = j;
  }
  return out;
}

describe('Renderizado Limpio de Fórmulas y Explicaciones Pedagógicas en Exámenes', () => {
  it('renderLatex / renderLatexToHtml manejan llaves truncadas, flechas, \\lor, saltos \\\\ y prosa en español', () => {
    const unbalancedIon = renderLatex('\\text{Ion hidronio} \\;\\equiv\\; \\mathrm{H_3O^{?}', false);
    expect(unbalancedIon).toContain('class="katex');
    expect(unbalancedIon).not.toContain('katex-error');
    expect(stripKatexSpansForAudit(unbalancedIon)).not.toMatch(/\\[a-zA-Z]+/);

    const arrowStep = renderLatex(
      '\\text{Cargas: } (+3) \\text{ y } (-2) \\xrightarrow{\\text{cruce + MCD}} \\mathrm{Fe_2(SO_4)_3}',
      false
    );
    expect(arrowStep).toContain('class="katex');
    expect(stripKatexSpansForAudit(arrowStep)).not.toMatch(/\\xrightarrow|\\text|\\mathrm/);

    const logicOrStep = renderLatex('x + 4 < -1 \\;\\lor\\; x + 4 > 1', false);
    expect(logicOrStep).toContain('class="katex');
    expect(stripKatexSpansForAudit(logicOrStep)).not.toContain('\\lor');

    const multiline = renderLatexToHtml(
      '\\text{Paso 1: } (+3) \\quad (\\text{Catión}) \\\\ \\text{Paso 2: } 2(+3) + 3(-2) = 0',
      { displayMode: true }
    );
    expect(multiline).toContain('class="katex');
    expect(stripKatexSpansForAudit(multiline)).not.toContain('\\\\');

    const spanishParenthetical = renderLatex('\\mathrm{SO_3} \\quad (Óxido no metálico)', false);
    expect(spanishParenthetical).toContain('class="katex');
    expect(spanishParenthetical).toContain('Óxido');
  });

  it('buildBreakdownFromAST y buildBreakdownForMasterySpec explican tipo de compuesto y porqué de prefijos/sufijos', () => {
    const targets = ['H2O2', 'Fe2(SO4)3', 'NaCl', 'Ca(OH)2', 'H3PO4', 'NaHCO3', 'CuSO4·5H2O'];
    for (const formula of targets) {
      const ast = buildKnownCompoundAST(formula)!;
      const bd = buildBreakdownFromAST(ast);
      expect(bd.familyLabel.length).toBeGreaterThan(3);
      expect(bd.compoundTypeExplanation.length).toBeGreaterThan(20);
      expect(bd.prefixAndSuffixRationale.systematic).toBeTruthy();
      expect(bd.prefixAndSuffixRationale.stock).toBeTruthy();
      expect(bd.compactExamParagraphLatex).toContain('**Tipo de compuesto:**');
      expect(bd.compactExamParagraphLatex).toContain('**Por qué usa estos prefijos/sufijos:**');
    }

    const feBreakdown = buildBreakdownFromAST(buildKnownCompoundAST('Fe2(SO4)3')!);
    expect(feBreakdown.prefixAndSuffixRationale.systematic?.toLowerCase()).toContain('tris');
    expect(feBreakdown.prefixAndSuffixRationale.stock).toContain('(III)');
    expect(feBreakdown.prefixAndSuffixRationale.traditional?.toLowerCase()).toContain('ferr-');

    const specBd = buildBreakdownForMasterySpec({
      formulaPlain: 'Fe2O3',
      formulaLatex: '\\mathrm{Fe_2O_3}',
      familyLabel: 'Óxido metálico',
      stockName: 'Óxido de hierro (III)',
      iupacName: 'Trióxido de dihierro',
      traditionalName: 'Óxido férrico',
      centralSymbol: 'Fe',
      centralElementName: 'Hierro',
      centralOxidationState: 3,
      chargeBalanceLatex: '2(+3) + 3(-2) = 0',
      focusSystem: 'STOCK',
    });
    expect(specBd.compactExamParagraphLatex).toContain('Óxido metálico');
    expect(specBd.compactExamParagraphLatex).toContain('(III)');
    expect(specBd.compactExamParagraphLatex).toContain('ferr-');
    expect(specBd.structuredStepsLatex.every((s) => !renderLatex(s, false).includes('katex-error'))).toBe(true);
  });

  it('normalizeEmbeddedChemFormula convierte subíndices y superíndices Unicode al formato ChemFormula', () => {
    expect(normalizeEmbeddedChemFormula('O₂²⁻')).toBe('O2^2-');
    expect(normalizeEmbeddedChemFormula('Ba₂(O₂)₂')).toBe('Ba2(O2)2');
    expect(normalizeEmbeddedChemFormula('NH₄⁺')).toBe('NH4^+');
    expect(normalizeEmbeddedChemFormula('CuSO4·5H2O')).toBe('CuSO4·5H2O');
  });

  it('barrido completo de las 5,000+ variantes y bancos de examen con 0 fugas KaTeX y 0 fórmulas planas', () => {
    const allVariants = masteryEngineService.getAllVariants();
    expect(allVariants.length).toBeGreaterThan(5000);

    const checkRendered = (raw: string, display = false): string | null => {
      if (!raw) return null;
      const html = renderLatex(raw, display);
      if (html.includes('katex-error')) return `katex-error en ${raw}`;
      const outside = stripKatexSpansForAudit(html).replace(/<[^>]+>/g, '').replace(/`[^`]+`/g, '');
      if (/\\[a-zA-Z]+/.test(outside)) return `comando crudo "${outside}" en ${raw}`;
      if (/\\\\/.test(outside)) return `doble barra cruda "${outside}" en ${raw}`;
      if (/[A-Za-z0-9\])]_[0-9a-zA-Z{]|\^[0-9+-{]/.test(outside)) {
        return `sub/superíndice crudo "${outside}" en ${raw}`;
      }
      if (/\b(?:[A-Z][a-z]?\d+(?:[A-Z][a-z]?\d*)+|[A-Z][a-z]?\([A-Z][a-z]?\d*\)\d+|OH-)\b/.test(outside)) {
        return `fórmula sin formatear "${outside}" en ${raw}`;
      }
      return null;
    };

    const failures: string[] = [];
    for (const v of allVariants) {
      for (const err of [
        checkRendered(v.promptText, false),
        v.featuredLatex ? checkRendered(v.featuredLatex, true) : null,
        checkRendered(v.explanationText, false),
        ...v.stepByStepLatex.map((s) => checkRendered(s, false)),
      ]) {
        if (err) failures.push(`${v.id}: ${err}`);
      }
    }

    for (const q of [...QUESTION_BANK, ...SANTIAGO_SEMESTER_1_QUESTIONS]) {
      for (const err of [
        checkRendered(q.questionText, false),
        checkRendered(q.explanation, false),
        q.explanationLatex ? checkRendered(q.explanationLatex, true) : null,
        ...(q.explanationStepsLatex ?? []).map((s) => checkRendered(s, false)),
      ]) {
        if (err) failures.push(`${q.id}: ${err}`);
      }
    }

    expect(failures).toEqual([]);
  }, 90000);

  it('variabilidad aleatoria y anti-repetición en generateCompound y masteryEngineService.getAdaptiveBatch', () => {
    const generated = new Set<string>();
    const excluded: string[] = [];
    for (let i = 0; i < 12; i++) {
      const seed = 10000 + i * 7331;
      const ast = generateCompound(
        { excludePlainFormulas: excluded },
        seed
      );
      expect(excluded).not.toContain(ast.plainFormula);
      generated.add(ast.plainFormula);
      excluded.push(ast.plainFormula);
    }
    expect(generated.size).toBe(12);

    const batchA = masteryEngineService.getAdaptiveBatch('test-user-randomness', {
      domain: 'NOMENCLATURE',
      limit: 12,
      sessionSeed: 123456,
    });
    const batchB = masteryEngineService.getAdaptiveBatch('test-user-randomness', {
      domain: 'NOMENCLATURE',
      limit: 12,
      sessionSeed: 789012,
    });
    expect(batchA.length).toBe(12);
    expect(batchB.length).toBe(12);
    expect(batchA.map((v) => v.id)).not.toEqual(batchB.map((v) => v.id));

    const excludedSet = new Set(batchA.map((v) => v.id));
    const batchAfterExclude = masteryEngineService.getAdaptiveBatch('test-user-randomness', {
      domain: 'NOMENCLATURE',
      limit: 12,
      sessionSeed: 123456,
      excludeVariantIds: excludedSet,
    });
    const overlap = batchAfterExclude.filter((v) => excludedSet.has(v.id));
    expect(overlap).toEqual([]);
  });

  it('explica el origen de cada elemento (símbolo, etimología/raíz latina y rol) en fórmulas AST y MasterySpec', () => {
    const cases: Array<{ formula: string; expectedSymbols: string[]; expectedFragment: RegExp }> = [
      {
        formula: 'Fe2(SO4)3',
        expectedSymbols: ['Fe', 'S', 'O'],
        expectedFragment: /ferrum/i,
      },
      {
        formula: 'CuSO4·5H2O',
        expectedSymbols: ['Cu', 'S', 'O', 'H'],
        expectedFragment: /cuprum/i,
      },
      {
        formula: 'NaHCO3',
        expectedSymbols: ['Na', 'H', 'C', 'O'],
        expectedFragment: /natrium/i,
      },
      {
        formula: 'H2O2',
        expectedSymbols: ['H', 'O'],
        expectedFragment: /hidr[oó]geno/i,
      },
      {
        formula: 'OF2',
        expectedSymbols: ['O', 'F'],
        expectedFragment: /fluere|fl[uú]or/i,
      },
    ];

    for (const c of cases) {
      const ast = buildKnownCompoundAST(c.formula);
      expect(ast).not.toBeNull();
      if (!ast) continue;
      const bd = buildBreakdownFromAST(ast);
      const symbolsFound = bd.elementsOrigin.map((e) => e.symbol);
      for (const sym of c.expectedSymbols) {
        expect(symbolsFound).toContain(sym);
      }
      expect(bd.elementsOriginSummary.length).toBeGreaterThan(20);
      expect(bd.compactExamParagraphLatex).toContain('Origen de cada elemento:');
      expect(bd.elementsOriginSummary).toMatch(c.expectedFragment);
      expect(renderLatex(bd.compactExamParagraphLatex, false)).not.toContain('katex-error');
    }

    const specBd = buildBreakdownForMasterySpec({
      formulaPlain: 'AgNO3',
      formulaLatex: '\\mathrm{AgNO_3}',
      familyLabel: 'Oxisal neutra (nitrato de plata)',
      stockName: 'nitrato de plata',
      iupacName: 'trioxidonitrato(V) de plata',
      traditionalName: 'nitrato argéntico',
      centralSymbol: 'Ag',
      centralElementName: 'plata',
      centralOxidationState: 1,
      isFixedValence: true,
      chargeBalanceLatex: '(+1) + (+5) + 3(-2) = 0',
    });
    expect(specBd.elementsOrigin.map((e) => e.symbol)).toEqual(expect.arrayContaining(['Ag', 'N', 'O']));
    expect(specBd.elementsOriginSummary).toMatch(/argentum/i);
    expect(specBd.compactExamParagraphLatex).toContain('Origen de cada elemento:');
  });

  it('organiza los 118 elementos IUPAC sin solapamientos en 18 grupos y 7 periodos + bloque f y configura electrones', () => {
    expect(IUPAC_GROUPS).toHaveLength(18);

    const occupied = new Map<string, number>();
    for (const el of elementsJson as Array<(typeof elementsJson)[number] & { category: 'alkali_metal' }>) {
      const pos = getPeriodicGridPosition(el as unknown as import('../types').ChemicalElement);
      expect(pos.col).toBeGreaterThanOrEqual(2);
      expect(pos.col).toBeLessThanOrEqual(19);
      if (el.atomicNumber >= 57 && el.atomicNumber <= 71) {
        expect(pos.row).toBe(10);
        expect(pos.col).toBeGreaterThanOrEqual(5);
        expect(pos.block).toBe('f');
      } else if (el.atomicNumber >= 89 && el.atomicNumber <= 103) {
        expect(pos.row).toBe(11);
        expect(pos.col).toBeGreaterThanOrEqual(5);
        expect(pos.block).toBe('f');
      } else {
        expect(pos.row).toBeGreaterThanOrEqual(2);
        expect(pos.row).toBeLessThanOrEqual(8);
        expect(pos.row).toBe(el.period + 1);
        expect(pos.col).toBe(el.group + 1);
      }
      const key = `${pos.row}:${pos.col}`;
      expect(occupied.has(key), `Colisión en ${key} entre Z=${occupied.get(key)} y Z=${el.atomicNumber}`).toBe(false);
      occupied.set(key, el.atomicNumber);

      const cfg = getElectronConfiguration(el.atomicNumber);
      expect(cfg).not.toBe('—');
      expect(cfg.length).toBeGreaterThanOrEqual(3);
    }

    expect(occupied.size).toBe(118);
    expect(getElectronConfiguration(1)).toBe('1s¹');
    expect(getElectronConfiguration(2)).toBe('1s²');
    expect(getElectronConfiguration(24)).toBe('[Ar] 3d⁵ 4s¹');
    expect(getElectronConfiguration(26)).toBe('[Ar] 3d⁶ 4s²');
    expect(getElectronConfiguration(29)).toBe('[Ar] 3d¹⁰ 4s¹');
    expect(getElectronConfiguration(47)).toBe('[Kr] 4d¹⁰ 5s¹');
    expect(getElectronConfiguration(79)).toBe('[Xe] 4f¹⁴ 5d¹⁰ 6s¹');
    expect(getElectronConfiguration(118)).toBe('[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶');
    expect(getElementBlock({ atomicNumber: 2, group: 18 } as unknown as import('../types').ChemicalElement)).toBe('s');

    const html = renderToStaticMarkup(React.createElement(InteractivePeriodicTable));
    expect(html).toContain('18');
    expect(html).toContain('57–71');
    expect(html).toContain('89–103');
    expect(html).toContain('Lantánidos (57–71)');
    expect(html).toContain('Actínidos (89–103)');
    expect(html).toContain('Og');
    expect(html).toContain('Lu');
    expect(html).toContain('Lr');
  });
});

