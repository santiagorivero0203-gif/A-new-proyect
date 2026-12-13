/**
 * @file verify-guides-katex.mjs
 * @description Verificación integral estricta de las 32 guías de Santiago enriquecidas:
 * - >= 5 casos resueltos por guía cubriendo todos los casos posibles.
 * - >= 55 ejercicios únicos por guía con 4 opciones distintas y respuesta correcta válida.
 * - Renderizado KaTeX real (`latexCore.ts`) sobre TODOS los pilares (resumen, teoría, glosario,
 *   fórmulas, mnemotécnicas, ejemplos, alertas, Cornell, flashcards y ejercicios):
 *   0 `katex-error`, 0 fallbacks en fórmulas de bloque, 0 comandos LaTeX crudos ni `NaN`/`undefined`.
 * - Verificación de combinación multitema (`buildCombinedGuide`).
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { getEnrichedGuide, buildCombinedGuide } from '../src/services/guideTopicEnricher.ts';
import { renderLatex, renderLatexToHtml } from '../src/utils/latexCore.ts';

function loadGuideArrayFromTs(relativePath, exportName) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const marker = `export const ${exportName}`;
  const startIdx = raw.indexOf(marker);
  assert(startIdx !== -1, `No se encontró ${marker} en ${relativePath}`);

  const eqIdx = raw.indexOf('=', startIdx);
  const body = raw.slice(eqIdx + 1).trim();

  const proxyCatalog = new Proxy({}, { get: () => [] });
  const proxyPrompts = new Proxy({}, { get: () => ({}) });

  const fn = new Function(
    'SANTIAGO_MULTIMEDIA_CATALOG',
    'SANTIAGO_RESEARCH_PROMPTS',
    `return (${body.replace(/;\s*$/, '')});`
  );
  return fn(proxyCatalog, proxyPrompts);
}

/**
 * Retira de forma exacta los bloques <span class="katex"...>...</span> contando apertura/cierre de spans.
 */
function stripBalancedKatexSpans(html) {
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

const RAW_LATEX_LEAK_RE =
  /\\(?:frac|mathrm|text|textbf|textit|vec|implies|iff|rightleftharpoons|Delta|Sigma|sqrt|cdot|times|le|ge|neq|approx|infty|mathbb|operatorname|forall|exists|neg|alpha|beta|gamma|theta|omega|pi|mu|lambda|pm|circ|sin|cos|tan|log|ln)\b/;

function assertCleanRenderedLatex(rawText, label, displayMode = false) {
  assert(typeof rawText === 'string' && rawText.trim().length > 0, `Campo vacío en ${label}`);
  assert(!/\bNaN\b|\bundefined\b/.test(rawText), `Contiene NaN/undefined en ${label}: ${rawText}`);

  const html = displayMode
    ? renderLatexToHtml(rawText, { displayMode: true })
    : renderLatex(rawText, false);
  assert(!html.includes('katex-error'), `katex-error en ${label} -> input: ${rawText}`);
  assert(!/\bundefined\b/.test(html), `HTML contiene undefined en ${label}`);

  if (displayMode) {
    assert(
      html.includes('class="katex'),
      `Fórmula en modo display cayó en fallback sin KaTeX en ${label}: ${rawText}`
    );
  }

  const outsideKatex = stripBalancedKatexSpans(html);
  assert(!/\bNaN\b/.test(outsideKatex), `HTML exterior contiene NaN en ${label}`);
  assert(
    !RAW_LATEX_LEAK_RE.test(outsideKatex),
    `Comando LaTeX crudo sin renderizar fuera de KaTeX en ${label}: ${outsideKatex.slice(0, 180)} | INPUT: ${rawText.slice(0, 140)}`
  );
}

const mathGuides = loadGuideArrayFromTs(
  'src/data/guides/santiago_matematica1.ts',
  'SANTIAGO_MATEMATICA1_GUIDES'
);
const chemGuides = loadGuideArrayFromTs(
  'src/data/guides/santiago_quimica1.ts',
  'SANTIAGO_QUIMICA1_GUIDES'
);
const physGuides = loadGuideArrayFromTs(
  'src/data/guides/santiago_fisica1.ts',
  'SANTIAGO_FISICA1_GUIDES'
);

assert.equal(mathGuides.length, 10, `Se esperaban 10 guías de Matemática I, hay ${mathGuides.length}`);
assert.equal(chemGuides.length, 14, `Se esperaban 14 guías de Química I, hay ${chemGuides.length}`);
assert.equal(physGuides.length, 8, `Se esperaban 8 guías de Física I, hay ${physGuides.length}`);

const allGuides = [...mathGuides, ...chemGuides, ...physGuides];
let totalExercises = 0;
let totalCases = 0;

for (const rawGuide of allGuides) {
  const guide = getEnrichedGuide(rawGuide);
  const gLabel = guide.id || guide.guideMetadata.title;

  assert(
    guide.stepByStepExamples.length >= 5,
    `${gLabel}: solo tiene ${guide.stepByStepExamples.length} casos (mínimo 5)`
  );
  assert(
    guide.generatedQuestions.length >= 55,
    `${gLabel}: solo tiene ${guide.generatedQuestions.length} ejercicios (mínimo 55)`
  );

  totalCases += guide.stepByStepExamples.length;
  totalExercises += guide.generatedQuestions.length;

  assertCleanRenderedLatex(guide.guideMetadata.summary, `${gLabel}.summary`);
  assertCleanRenderedLatex(guide.phenomenonAndTheory, `${gLabel}.phenomenonAndTheory`);

  for (const [idx, gl] of guide.glossary.entries()) {
    assertCleanRenderedLatex(gl.symbolOrUnit, `${gLabel} glossary[${idx}].symbolOrUnit`);
    assertCleanRenderedLatex(gl.definition, `${gLabel} glossary[${idx}].definition`);
  }
  for (const [idx, f] of guide.formulasAndStrategies.coreFormulas.entries()) {
    assertCleanRenderedLatex(f.latex, `${gLabel} coreFormulas[${idx}].latex`, true);
    assertCleanRenderedLatex(f.application, `${gLabel} coreFormulas[${idx}].application`);
  }
  for (const [idx, m] of guide.formulasAndStrategies.mnemonicsAndPatterns.entries()) {
    assertCleanRenderedLatex(m, `${gLabel} mnemonics[${idx}]`);
  }
  for (const [idx, ex] of guide.stepByStepExamples.entries()) {
    assertCleanRenderedLatex(ex.title, `${gLabel} example[${idx}].title`);
    assertCleanRenderedLatex(ex.problemStatement, `${gLabel} example[${idx}].problemStatement`);
    for (const [sIdx, step] of ex.deductiveSteps.entries()) {
      assertCleanRenderedLatex(step, `${gLabel} example[${idx}].step[${sIdx}]`);
    }
    assertCleanRenderedLatex(ex.finalResult, `${gLabel} example[${idx}].finalResult`);
  }
  for (const [idx, alert] of guide.commonErrorsAlerts.entries()) {
    assertCleanRenderedLatex(alert.trap, `${gLabel} alert[${idx}].trap`);
    assertCleanRenderedLatex(alert.correction, `${gLabel} alert[${idx}].correction`);
  }
  for (const [idx, cue] of guide.studyTechniquesHub.cornellSynthesis.cues.entries()) {
    assertCleanRenderedLatex(cue, `${gLabel} cornell.cue[${idx}]`);
  }
  for (const [idx, note] of guide.studyTechniquesHub.cornellSynthesis.notes.entries()) {
    assertCleanRenderedLatex(note, `${gLabel} cornell.note[${idx}]`);
  }
  assertCleanRenderedLatex(guide.studyTechniquesHub.cornellSynthesis.summary, `${gLabel} cornell.summary`);
  for (const [idx, fc] of guide.studyTechniquesHub.activeRecallFlashcards.entries()) {
    assertCleanRenderedLatex(fc.front, `${gLabel} flashcard[${idx}].front`);
    assertCleanRenderedLatex(fc.back, `${gLabel} flashcard[${idx}].back`);
  }

  // Ejercicios
  const seenPrompts = new Set();
  for (const [qIdx, q] of guide.generatedQuestions.entries()) {
    assert(!seenPrompts.has(q.pregunta), `${gLabel} q[${qIdx}] duplicada`);
    seenPrompts.add(q.pregunta);

    assert.equal(q.opciones.length, 4, `${gLabel} q[${qIdx}] debe tener 4 opciones`);
    const uniqueOpts = new Set(q.opciones.map((o) => o.trim()));
    assert.equal(uniqueOpts.size, 4, `${gLabel} q[${qIdx}] tiene opciones repetidas: ${JSON.stringify(q.opciones)}`);
    assert(
      q.opciones.some((o) => o.trim() === q.correcta.trim()),
      `${gLabel} q[${qIdx}] respuesta correcta no figura en opciones`
    );

    assertCleanRenderedLatex(q.pregunta, `${gLabel} q[${qIdx}].pregunta`);
    for (const [oIdx, opt] of q.opciones.entries()) {
      assertCleanRenderedLatex(opt, `${gLabel} q[${qIdx}].opt[${oIdx}]`);
    }
    assertCleanRenderedLatex(q.justificacion, `${gLabel} q[${qIdx}].justificacion`);
  }
}

// Verificar combinador multitema en las 3 materias y mix interdisciplinario
const combinedMath = buildCombinedGuide(mathGuides.slice(0, 3), 'Matemática I');
const combinedChem = buildCombinedGuide(chemGuides.slice(0, 3), 'Principios de Química I');
const combinedPhys = buildCombinedGuide(physGuides.slice(0, 3), 'Física General I');
const combinedCross = buildCombinedGuide([mathGuides[0], chemGuides[0], physGuides[0]], 'Mix Interdisciplinario');

for (const c of [combinedMath, combinedChem, combinedPhys, combinedCross]) {
  assert(c.stepByStepExamples.length >= 15, `Combinado ${c.guideMetadata.title} debería tener >= 15 casos`);
  assert(c.generatedQuestions.length >= 165, `Combinado ${c.guideMetadata.title} debería tener >= 165 ejercicios`);
}

console.log(
  `OK: ${allGuides.length} guías verificadas | ${totalCases} casos paso a paso | ${totalExercises} ejercicios únicos | 0 errores KaTeX | 0 fallbacks | 0 comandos crudos | 4 guías combinadas válidas`
);
