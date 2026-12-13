/**
 * Script de auditoría matemática, química y estructural del Motor Procedural.
 * Verifica integridad de las 500+ variantes deterministas usando Node.js v24.
 */
import assert from 'node:assert/strict';
import { masteryEngineService } from '../src/services/masteryEngine/index.ts';
import {
  MODERN_DESIGN_BLOCK1_QUESTIONS,
  MODERN_DESIGN_BLOCK2_QUESTIONS,
  MODERN_DESIGN_HISTORY_QUESTIONS,
} from '../src/data/mafe_modern_design_history.ts';

const stats = masteryEngineService.getCatalogStats();
const all = masteryEngineService.getAllVariants();

console.log('=== AUDITORÍA DEL MOTOR DE DOMINIO PROCEDURAL ===');
console.log('Paquete activo:', stats.activeSourcePack.id, `(${stats.activeSourcePack.status})`);
console.log('Total de variantes generadas:', stats.totalVariants);
console.log('Micro-habilidades únicas:', stats.uniqueMicroSkills);
console.log('Desglose por dominio:', stats.byDomain);
console.log('Desglose por dificultad:', stats.byDifficulty);

assert.equal(stats.activeSourcePack.id, 'ucv-ciencias-2-2026', 'El paquete activo debe ser ucv-ciencias-2-2026');
assert.equal(stats.activeSourcePack.status, 'SOURCE_VERIFIED', 'El paquete activo debe estar SOURCE_VERIFIED');
assert.ok(stats.totalVariants >= 5000, `Se esperaban >= 5000 variantes, se obtuvieron ${stats.totalVariants}`);

const uniqueIds = new Set(all.map((v) => v.id));
assert.equal(uniqueIds.size, all.length, 'Existen IDs duplicados en el catálogo');

for (const domain of [
  'ELEMENTS_SOLO',
  'NOMENCLATURE',
  'CONVERSIONS_AND_PONDERAL',
  'FUNCTIONS_ANALYSIS',
  'CARTESIAN_GRAPHS',
  'VECTORS_PHYSICS',
]) {
  assert.ok(
    stats.byDomain[domain] >= 600,
    `Dominio ${domain} tiene menos de 600 variantes (${stats.byDomain[domain]})`
  );
}

for (const v of all) {
  const combined = `${v.promptText} ${v.featuredLatex ?? ''} ${v.explanationText} ${v.stepByStepLatex.join(' ')}`;
  assert.ok(!/\bNaN\b/.test(combined), `NaN detectado en ${v.id}`);
  assert.ok(!/\bundefined\b/.test(combined), `undefined detectado en ${v.id}`);
  assert.ok(!combined.includes('x - -'), `Signo doble "x - -" en ${v.id}`);
  assert.ok(!combined.includes('+ -'), `Signo doble "+ -" en ${v.id}`);
  assert.ok(!/10\^\([^)]+\)/.test(combined), `Exponente crudo 10^(...) en ${v.id}`);
  const promptStripped = v.promptText.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g, '');
  const explStripped = v.explanationText.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g, '');
  assert.ok(!/\\mathrm\{/.test(promptStripped), `\\mathrm sin delimitadores $ en promptText de ${v.id}`);
  assert.ok(!/\\mathrm\{/.test(explStripped), `\\mathrm sin delimitadores $ en explanationText de ${v.id}`);
  assert.ok(!/(?<!\\)mathrm\{/.test(combined), `mathrm sin barra invertida en ${v.id}`);

  assert.equal(v.options.length, 4, `Variante ${v.id} no tiene 4 opciones (${v.options.length})`);
  const optKeys = new Set(v.options.map((o) => `${o.text}::${o.latex ?? ''}`));
  assert.equal(optKeys.size, 4, `Opciones duplicadas en ${v.id}`);

  const hasCorrect = v.options.some((o) => o.id === v.correctOptionId);
  assert.ok(hasCorrect, `correctOptionId inválido en ${v.id}`);

  if (v.cartesianScene) {
    const totalPoints = v.cartesianScene.curves.reduce(
      (acc, c) => acc + c.segments.reduce((sAcc, s) => sAcc + s.points.length, 0),
      0
    );
    const totalVectors = (v.cartesianScene.vectors ?? []).length;
    assert.ok(
      totalPoints >= 10 || totalVectors >= 1,
      `Escena cartesiana sin puntos ni vectores suficientes en ${v.id}`
    );
  }
}

// Prueba rápida de validación directa
const feSym = all.find((v) => v.id === 'elem-name-026');
assert.ok(feSym, 'Falta elem-name-026 (Hierro)');
assert.equal(masteryEngineService.checkDirectAnswer(feSym, 'Fe'), true);
assert.equal(masteryEngineService.checkDirectAnswer(feSym, 'fe'), false);

const feOx = all.find((v) => v.id === 'nom-form-ox-fe-3');
assert.ok(feOx, 'Falta nom-form-ox-fe-3 (Fe2O3)');
assert.equal(masteryEngineService.checkDirectAnswer(feOx, 'Fe2O3'), true);
assert.equal(masteryEngineService.checkDirectAnswer(feOx, 'Fe₂O₃'), true);

// Verificación de adaptación hacia SimulatorEngine (sin "Ver expresión" y conservando gráficas)
const adaptedQuestions = masteryEngineService.toExamSimulatorQuestions(all);
assert.equal(adaptedQuestions.length, all.length, 'toExamSimulatorQuestions debe conservar todas las variantes');
for (let i = 0; i < adaptedQuestions.length; i += 1) {
  const q = adaptedQuestions[i];
  const src = all[i];
  for (const opt of q.options) {
    assert.notEqual(opt.text, 'Ver expresión', `Texto placeholder detectado en ${q.id}`);
    assert.ok(
      Boolean(opt.text?.trim() || opt.latex?.trim()),
      `Opción vacía en ${q.id}`
    );
  }
  if (src.cartesianScene) {
    assert.ok(q.cartesianScene, `Se perdió cartesianScene al adaptar ${q.id}`);
  }
  assert.ok(
    Array.isArray(q.explanationStepsLatex),
    `Falta explanationStepsLatex al adaptar ${q.id}`
  );
}

// Verificación integral del banco nuevo de Mafe (Evolución del diseño moderno 1890-1980)
assert.equal(MODERN_DESIGN_BLOCK1_QUESTIONS.length, 17, 'Bloque I de Mafe debe tener 17 preguntas');
assert.equal(MODERN_DESIGN_BLOCK2_QUESTIONS.length, 18, 'Bloque II de Mafe debe tener 18 preguntas');
assert.equal(MODERN_DESIGN_HISTORY_QUESTIONS.length, 35, 'Banco completo de Diseño Moderno debe tener 35 preguntas');

const mafeIds = new Set();
for (const q of MODERN_DESIGN_HISTORY_QUESTIONS) {
  assert.ok(!mafeIds.has(q.id), `ID duplicado en Diseño Moderno: ${q.id}`);
  mafeIds.add(q.id);
  assert.equal(q.options.length, 4, `Pregunta ${q.id} debe tener 4 opciones`);
  assert.equal(new Set(q.options.map((o) => o.text)).size, 4, `Opciones duplicadas en ${q.id}`);
  assert.ok(q.options.some((o) => o.id === q.correctOptionId), `correctOptionId inválido en ${q.id}`);
  assert.ok(q.explanation.trim().length > 20, `Explicación insuficiente en ${q.id}`);
  const combined = `${q.questionText} ${q.explanation} ${q.options.map((o) => o.text).join(' ')}`;
  assert.ok(!/\bNaN\b/.test(combined) && !/\bundefined\b/.test(combined), `Valor inválido en ${q.id}`);
}

console.log('✓ Auditoría completada: 100% de invariantes, simulador y quiz de Mafe (Diseño Moderno) superados.');

