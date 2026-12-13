/**
 * @file documentExport.ts
 * @description Utilidad para la generación y exportación exclusiva a PDF imprimible de alta resolución
 * con renderizado KaTeX completo para guías académicas deconstruidas, guías SIMADI y PDFs oficiales.
 *
 * Cumple con:
 * 1. Exportación exclusiva a PDF mediante diálogo de impresión A4 (sin descargas HTML ni Word .doc).
 * 2. Renderizado real de fórmulas matemáticas y químicas mediante KaTeX (`renderLatex`) e inyección
 *    de las hojas de estilo activas del documento para fidelidad visual sin depender solo de CDN.
 * 3. Descarga directa de los PDFs oficiales originales alojados en `/documents/mafe_notion_guides/`.
 */

import type { DeconstructedAcademicGuide } from '../types/deconstruction.types';
import type { SimadiGuide } from '../services/simadiBankService';
import { renderLatex } from './latexRenderer';

/**
 * Mapeo de guías oficiales a sus archivos PDF descargables en `public/documents/mafe_notion_guides/`
 */
export const OFFICIAL_NOTION_PDF_LINKS: Record<string, { label: string; filename: string; url: string }[]> = {
  'mafe-color-clase4-ucab': [
    {
      label: 'Clase #4 Color UCAB — Documento Original (PDF)',
      filename: 'EB_LICDISUCAB_COLOR_CLASE4_OCT_09_2026.pdf',
      url: '/documents/mafe_notion_guides/EB_LICDISUCAB_COLOR_CLASE4_OCT_09_2026.pdf',
    },
  ],
  'mafe-math-guia1-geometria': [
    {
      label: 'Guía 1 Teórica: Punto, Recta y Espacio (PDF)',
      filename: 'Guia_teorica__1._Punto_recta_y_espacio_V1.3.pdf',
      url: '/documents/mafe_notion_guides/Guia_teorica__1._Punto_recta_y_espacio_V1.3.pdf',
    },
  ],
  'mafe-math-guia2-rectas': [
    {
      label: 'Guía 2 Teórica: Rectas & Retículas (PDF)',
      filename: 'Guia_Teorica__2.__Rectas_(1).pdf',
      url: '/documents/mafe_notion_guides/Guia_Teorica__2.__Rectas_(1).pdf',
    },
  ],
  'mafe-math-guia3-sistemas-teoria': [
    {
      label: 'Guía 3 Teórica: Sistemas de Ecuaciones (PDF)',
      filename: 'Guia_teorica__3._Sistema_de_ecuaciones_(3).pdf',
      url: '/documents/mafe_notion_guides/Guia_teorica__3._Sistema_de_ecuaciones_(3).pdf',
    },
  ],
  'mafe-math-guia3-sistemas-ejercicios': [
    {
      label: 'Guía 3 Ejercicios: Sistemas de Ecuaciones (PDF)',
      filename: 'Guia_de_ejercicios__3._Sistema_de_ecuaciones_(3).pdf',
      url: '/documents/mafe_notion_guides/Guia_de_ejercicios__3._Sistema_de_ecuaciones_(3).pdf',
    },
  ],
  'mafe-math-guia4-angulos-teoria': [
    {
      label: 'Guía 4 Teórica: Ángulos y Paralelas (PDF)',
      filename: 'Guia_teorica__4_._Angulos_._V1.3_(1).pdf',
      url: '/documents/mafe_notion_guides/Guia_teorica__4_._Angulos_._V1.3_(1).pdf',
    },
  ],
  'mafe-math-guia4-angulos-ejercicios': [
    {
      label: 'Guía 4 Ejercicios: Ángulos y Rampas (PDF)',
      filename: 'Guia_de_ejercicios__4._Angulos.V1.2_(2).pdf',
      url: '/documents/mafe_notion_guides/Guia_de_ejercicios__4._Angulos.V1.2_(2).pdf',
    },
  ],
  'mafe-math-design-ucab': [
    {
      label: 'Guía 1 Teórica: Punto, Recta y Espacio (PDF)',
      filename: 'Guia_teorica__1._Punto_recta_y_espacio_V1.3.pdf',
      url: '/documents/mafe_notion_guides/Guia_teorica__1._Punto_recta_y_espacio_V1.3.pdf',
    },
    {
      label: 'Guía 2 Teórica: Rectas & Retículas (PDF)',
      filename: 'Guia_Teorica__2.__Rectas_(1).pdf',
      url: '/documents/mafe_notion_guides/Guia_Teorica__2.__Rectas_(1).pdf',
    },
    {
      label: 'Guía 3 Teórica: Sistemas de Ecuaciones (PDF)',
      filename: 'Guia_teorica__3._Sistema_de_ecuaciones_(3).pdf',
      url: '/documents/mafe_notion_guides/Guia_teorica__3._Sistema_de_ecuaciones_(3).pdf',
    },
    {
      label: 'Guía 3 Ejercicios: Sistemas de Ecuaciones (PDF)',
      filename: 'Guia_de_ejercicios__3._Sistema_de_ecuaciones_(3).pdf',
      url: '/documents/mafe_notion_guides/Guia_de_ejercicios__3._Sistema_de_ecuaciones_(3).pdf',
    },
    {
      label: 'Guía 4 Teórica: Ángulos y Paralelas (PDF)',
      filename: 'Guia_teorica__4_._Angulos_._V1.3_(1).pdf',
      url: '/documents/mafe_notion_guides/Guia_teorica__4_._Angulos_._V1.3_(1).pdf',
    },
    {
      label: 'Guía 4 Ejercicios: Ángulos y Rampas (PDF)',
      filename: 'Guia_de_ejercicios__4._Angulos.V1.2_(2).pdf',
      url: '/documents/mafe_notion_guides/Guia_de_ejercicios__4._Angulos.V1.2_(2).pdf',
    },
  ],
};

/**
 * Escapa caracteres XML/HTML en textos que no pasan por el compilador KaTeX.
 */
function escapeXml(unsafe: string): string {
  if (!unsafe) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Recopila las hojas de estilo y bloques `<style>` del documento principal para que KaTeX
 * y las tipografías carguen dentro del iframe de impresión incluso sin conexión externa.
 */
function collectHeadStylesHtml(): string {
  if (typeof document === 'undefined') return '';
  const chunks: string[] = [];
  document.head.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
    chunks.push(node.outerHTML);
  });
  return chunks.join('\n');
}

/**
 * Formatea el texto de la teoría para la exportación directa a PDF con jerarquía limpia y KaTeX real.
 */
function formatTheoryToPdfHtml(text: string): string {
  if (!text) return '';
  const sanitized = text
    .replace(/#@|##@|#\s*@/g, '')
    .replace(/@\[[^\]]+\]/g, '')
    .trim();

  const lines = sanitized.split('\n');
  return lines
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return '<div style="height: 6px;"></div>';

      // Encabezados
      if (trimmed.startsWith('###') || trimmed.startsWith('**CAPÍTULO') || trimmed.startsWith('##')) {
        const cleanTitle = trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
        return `<h3 style="background-color: #eff6ff; color: #1e40af; border-left: 4px solid #3b82f6; padding: 6px 12px; border-radius: 4px; margin-top: 14px; margin-bottom: 8px; font-size: 11.5pt;">${renderLatex(cleanTitle, false)}</h3>`;
      }

      // Callouts / Reglas destacadas (> o &gt;)
      if (trimmed.startsWith('>') || trimmed.startsWith('&gt;')) {
        const callout = trimmed.replace(/^(?:>|&gt;)\s*/, '');
        return `<div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 8px 12px; border-radius: 4px; margin: 8px 0; color: #78350f; font-size: 9.5pt;">💡 <strong>Regla / Nota Clave:</strong> ${renderLatex(callout, false)}</div>`;
      }

      // Bullets
      if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('* ')) {
        const content = trimmed.replace(/^[•\-*]\s*/, '');
        return `<li style="margin-left: 20px; margin-bottom: 4px; color: #334155; font-size: 9.5pt;">${renderLatex(content, false)}</li>`;
      }

      return `<p style="margin-bottom: 6px; color: #1e293b; line-height: 1.55; font-size: 9.5pt;">${renderLatex(trimmed, false)}</p>`;
    })
    .join('');
}

/**
 * Envía un documento HTML de alta resolución al diálogo nativo de impresión / Guardar como PDF
 * mediante un iframe aislado (nunca descarga `.html` ni `.doc`).
 */
export function printHtmlAsPdf(htmlContent: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    if (document.body.contains(iframe)) {
      document.body.removeChild(iframe);
    }
    return;
  }

  doc.open();
  doc.write(htmlContent);
  doc.close();
  iframe.contentWindow?.focus();

  setTimeout(() => {
    try {
      iframe.contentWindow?.print();
    } catch (err) {
      console.error('Error al imprimir PDF:', err);
      const printWin = window.open('', '_blank', 'width=1024,height=840');
      if (printWin) {
        printWin.document.open();
        printWin.document.write(htmlContent);
        printWin.document.close();
        printWin.focus();
        setTimeout(() => printWin.print(), 300);
      }
    } finally {
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 2500);
    }
  }, 450);
}

/**
 * Genera un documento PDF académico impecable a partir de los 7 pilares de una guía deconstruida
 * y abre automáticamente el diálogo de impresión / Guardar como PDF de alta resolución.
 */
export function exportGuideToPdf(guide: DeconstructedAcademicGuide): void {
  const {
    discipline,
    guideMetadata,
    phenomenonAndTheory,
    glossary,
    formulasAndStrategies,
    stepByStepExamples,
    commonErrorsAlerts,
    studyTechniquesHub,
    generatedQuestions,
  } = guide;

  const inheritedStyles = collectHeadStylesHtml();

  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>${escapeXml(guideMetadata.title)} · Guía Oficial PDF</title>
  ${inheritedStyles}
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <style>
    @page {
      size: A4 portrait;
      margin: 16mm 14mm 16mm 14mm;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .page-break {
        page-break-before: always;
      }
      .avoid-break {
        page-break-inside: avoid;
        break-inside: avoid;
      }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      font-size: 9.5pt;
      line-height: 1.5;
      color: #1e293b;
      background: #ffffff !important;
      margin: 0;
      padding: 0;
    }
    h1 {
      font-size: 17pt;
      color: #0f172a;
      border-bottom: 2.5px solid #0f52ba;
      padding-bottom: 6px;
      margin-top: 0;
      margin-bottom: 8px;
    }
    h2 {
      font-size: 12pt;
      color: #0f52ba;
      margin-top: 18px;
      margin-bottom: 8px;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 3px;
    }
    .badge {
      display: inline-block;
      background-color: #dbeafe;
      color: #1e40af;
      padding: 3px 8px;
      font-size: 8pt;
      font-weight: bold;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }
    .meta-box {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px 12px;
      margin-bottom: 14px;
      font-size: 9pt;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: 9pt;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 6px 8px;
      text-align: left;
    }
    th {
      background-color: #f1f5f9;
      color: #0f172a;
      font-weight: 600;
    }
    .card {
      border: 1px solid #e2e8f0;
      background-color: #ffffff;
      border-radius: 6px;
      padding: 9px 12px;
      margin-bottom: 8px;
    }
    .formula-display {
      background-color: #f8fafc;
      padding: 8px 12px;
      margin: 6px 0;
      border-left: 3px solid #0f52ba;
      border-radius: 4px;
      text-align: center;
      overflow-x: auto;
    }
    .alert-card {
      background-color: #fff1f2;
      border: 1px solid #fecdd3;
      border-left: 4px solid #e11d48;
      border-radius: 6px;
      padding: 9px 12px;
      margin-bottom: 8px;
    }
    .step-card {
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 9px 12px;
      margin-bottom: 8px;
    }
    .footer {
      margin-top: 24px;
      border-top: 1px solid #e2e8f0;
      padding-top: 8px;
      font-size: 8pt;
      color: #94a3b8;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="badge">Guía Oficial Deconstruida · 7 Pilares Pedagógicos</div>
  <h1>${escapeXml(guideMetadata.title)}</h1>

  <div class="meta-box">
    <strong>Área de Estudio:</strong> ${escapeXml(guideMetadata.area)} &nbsp;|&nbsp;
    <strong>Disciplina:</strong> ${escapeXml(discipline || 'Ciencias & Humanidades')} &nbsp;|&nbsp;
    <strong>Fecha de Generación:</strong> ${new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
    <p style="margin: 6px 0 0 0; color: #475569; font-style: italic;">${renderLatex(guideMetadata.summary || '', false)}</p>
  </div>

  <h2>1. Núcleo Teórico y Sustancia de Estudio</h2>
  <div>${formatTheoryToPdfHtml(phenomenonAndTheory)}</div>

  ${glossary && glossary.length > 0 ? `
  <div class="avoid-break">
    <h2>2. Glosario Técnico y Notación Rigurosa</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 24%;">Término</th>
          <th style="width: 22%;">Símbolo / Unidad / Autor</th>
          <th style="width: 54%;">Definición Conceptual de Examen</th>
        </tr>
      </thead>
      <tbody>
        ${glossary.map((item) => `
          <tr>
            <td><strong>${renderLatex(item.term, false)}</strong></td>
            <td>${renderLatex(item.symbolOrUnit || '-', false)}</td>
            <td>${renderLatex(item.definition, false)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
  ` : ''}

  ${formulasAndStrategies ? `
  <div class="avoid-break">
    <h2>3. Fórmulas, Patrones & Reglas Mnemotécnicas</h2>
    ${formulasAndStrategies.coreFormulas && formulasAndStrategies.coreFormulas.length > 0 ? `
      <div>
        ${formulasAndStrategies.coreFormulas.map((f) => `
          <div class="card avoid-break">
            <strong style="color: #0f172a; font-size: 10pt;">${escapeXml(f.name)}</strong>
            <div class="formula-display">
              ${renderLatex(f.latex, true)}
            </div>
            <p style="margin: 2px 0; color: #475569; font-size: 8.5pt;"><strong>Aplicación en Examen:</strong> ${renderLatex(f.application, false)}</p>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${formulasAndStrategies.mnemonicsAndPatterns && formulasAndStrategies.mnemonicsAndPatterns.length > 0 ? `
      <div style="margin-top: 10px;">
        <strong style="font-size: 9.5pt; color: #334155;">Trucos Mnemotécnicos de Evocación:</strong>
        <ul style="margin-top: 4px; padding-left: 18px;">
          ${formulasAndStrategies.mnemonicsAndPatterns.map((m: string) => `
            <li style="margin-bottom: 3px; font-size: 9pt;">${renderLatex(m, false)}</li>
          `).join('')}
        </ul>
      </div>
    ` : ''}
  </div>
  ` : ''}

  ${stepByStepExamples && stepByStepExamples.length > 0 ? `
  <div class="avoid-break">
    <h2>4. Metodología de Resolución Paso a Paso</h2>
    ${stepByStepExamples.map((ex, idx) => `
      <div class="step-card avoid-break">
        <strong style="color: #0f172a;">Caso Representativo #${idx + 1}: ${renderLatex(ex.title || `Caso ${idx + 1}`, false)}</strong>
        <p style="margin: 4px 0; color: #334155;"><strong>Planteamiento:</strong> ${renderLatex(ex.problemStatement, false)}</p>
        <div style="margin-top: 6px; padding-left: 12px; border-left: 2px solid #3b82f6;">
          ${(ex.deductiveSteps || []).map((st: string) => `<p style="margin: 3px 0; font-size: 9pt;">${renderLatex(st, false)}</p>`).join('')}
        </div>
        <p style="margin: 6px 0 0 0; color: #047857; font-weight: bold;">Resultado y Análisis Crítico: ${renderLatex(ex.finalResult, false)}</p>
      </div>
    `).join('')}
  </div>
  ` : ''}

  ${commonErrorsAlerts && commonErrorsAlerts.length > 0 ? `
  <div class="avoid-break">
    <h2>5. Alertas de Examen & Errores Frecuentes</h2>
    ${commonErrorsAlerts.map((err) => `
      <div class="alert-card avoid-break">
        <strong style="color: #be123c;">⚠️ Trampa Típica:</strong> ${renderLatex(err.trap, false)}
        <p style="margin: 4px 0 0 0; color: #047857;"><strong>Corrección Estratégica:</strong> ${renderLatex(err.correction, false)}</p>
      </div>
    `).join('')}
  </div>
  ` : ''}

  ${studyTechniquesHub ? `
  <div class="avoid-break">
    <h2>6. Técnicas de Retención & Active Recall</h2>
    ${studyTechniquesHub.cornellSynthesis ? `
      <div class="card avoid-break">
        <strong style="color: #0f172a;">Estructura de Notas Cornell</strong>
        <div style="display: flex; gap: 12px; margin-top: 6px;">
          <div style="width: 35%; border-right: 1px solid #cbd5e1; padding-right: 8px;">
            <span style="font-size: 8pt; font-weight: bold; color: #64748b; text-transform: uppercase;">Pistas / Cues:</span>
            <ul style="padding-left: 14px; margin: 4px 0;">
              ${(studyTechniquesHub.cornellSynthesis.cues || []).map((cue: string) => `<li style="font-size: 8.5pt;">${renderLatex(cue, false)}</li>`).join('')}
            </ul>
          </div>
          <div style="width: 65%;">
            <span style="font-size: 8pt; font-weight: bold; color: #64748b; text-transform: uppercase;">Apuntes Principales:</span>
            <div style="font-size: 8.5pt; margin-top: 4px;">
              ${(studyTechniquesHub.cornellSynthesis.notes || []).map((n: string) => `<p style="margin: 2px 0;">${renderLatex(n, false)}</p>`).join('')}
            </div>
          </div>
        </div>
        <div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #cbd5e1; font-size: 8.5pt; color: #334155;">
          <strong>Resumen de Cierre:</strong> ${renderLatex(studyTechniquesHub.cornellSynthesis.summary || '', false)}
        </div>
      </div>
    ` : ''}

    ${studyTechniquesHub.activeRecallFlashcards && studyTechniquesHub.activeRecallFlashcards.length > 0 ? `
      <div style="margin-top: 10px;">
        <strong style="font-size: 9.5pt; color: #334155;">Tarjetas de Evocación Activa (Flashcards):</strong>
        <div style="margin-top: 6px;">
          ${studyTechniquesHub.activeRecallFlashcards.slice(0, 10).map((card, idx) => `
            <div class="card avoid-break" style="font-size: 8.5pt; margin-bottom: 6px;">
              <span style="font-weight: bold; color: #0f52ba;">Q${idx + 1}: ${renderLatex(card.front, false)}</span>
              <p style="margin: 3px 0 0 0; color: #334155;"><strong>R:</strong> ${renderLatex(card.back, false)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}
  </div>
  ` : ''}

  ${generatedQuestions && generatedQuestions.length > 0 ? `
  <div class="avoid-break page-break">
    <h2>7. Banco de Preguntas Calibradas de Examen (${generatedQuestions.length} Reactivos)</h2>
    ${generatedQuestions.map((q, idx) => `
      <div class="card avoid-break" style="margin-bottom: 10px;">
        <p style="margin: 0 0 6px 0; font-weight: bold; color: #0f172a;">${idx + 1}. [${escapeXml(q.tema || 'Evaluación')}] ${renderLatex(q.pregunta, false)}</p>
        <div style="padding-left: 12px;">
          ${q.opciones.map((opt, oIdx) => {
            const letter = ['A', 'B', 'C', 'D'][oIdx] || String(oIdx + 1);
            const isCorrect = opt.trim().toLowerCase() === (q.correcta || '').trim().toLowerCase();
            return `
              <div style="margin: 2px 0; font-size: 9pt; ${isCorrect ? 'color: #047857; font-weight: bold;' : 'color: #475569;'}">
                ${letter}) ${renderLatex(opt, false)} ${isCorrect ? '✓ [Opción Correcta]' : ''}
              </div>
            `;
          }).join('')}
        </div>
        <div style="background-color: #f8fafc; border-left: 3px solid #64748b; padding: 4px 8px; font-size: 8.5pt; margin-top: 6px; color: #334155;">
          <strong>Justificación Pedagógica:</strong> ${renderLatex(q.justificacion, false)}
        </div>
      </div>
    `).join('')}
  </div>
  ` : ''}

  <div class="footer">
    Documento oficial generado por la Plataforma Académica · Formato Imprimible / Guardar como PDF.
  </div>
</body>
</html>`;

  printHtmlAsPdf(htmlContent);
}

/**
 * Exporta a PDF imprimible una guía oficial del catálogo SIMADI / Admisión.
 */
export function exportSimadiGuideToPdf(guide: SimadiGuide): void {
  const inheritedStyles = collectHeadStylesHtml();
  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>${escapeXml(guide.title)} · Guía PDF</title>
  ${inheritedStyles}
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <style>
    @page { size: A4 portrait; margin: 16mm 14mm; }
    @media print { body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; background: #fff !important; font-size: 9.5pt; line-height: 1.55; }
    h1 { font-size: 16pt; color: #0f172a; border-bottom: 2px solid #0f52ba; padding-bottom: 6px; }
    h2 { font-size: 11.5pt; color: #0f52ba; margin-top: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; }
    .card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; margin-bottom: 10px; page-break-inside: avoid; }
  </style>
</head>
<body>
  <div style="font-size: 8pt; font-weight: bold; color: #0f52ba; text-transform: uppercase;">${escapeXml(guide.categoryLabel)}</div>
  <h1>${escapeXml(guide.title)}</h1>
  <p style="color: #475569;">${renderLatex(guide.content, false)}</p>
  <h2>1. Teoría & Estrategias</h2>
  <div>${formatTheoryToPdfHtml(guide.theory)}</div>
  ${guide.pastExams.length > 0 ? `
    <h2>2. Ejemplos Resueltos de Examen (${guide.pastExams.length})</h2>
    ${guide.pastExams.map((ex, i) => `
      <div class="card">
        <p style="margin: 0 0 6px 0;"><strong>${i + 1}.</strong> ${renderLatex(ex.pregunta, false)}</p>
        <div style="padding-left: 10px; margin-bottom: 6px;">
          ${ex.opciones.map((o, j) => `<div style="margin: 2px 0; ${o.trim() === ex.correcta.trim() ? 'color: #047857; font-weight: bold;' : ''}">${String.fromCharCode(65 + j)}) ${renderLatex(o, false)} ${o.trim() === ex.correcta.trim() ? '✓' : ''}</div>`).join('')}
        </div>
        <div style="background: #f8fafc; padding: 6px 8px; border-left: 3px solid #0f52ba; font-size: 8.8pt;">
          <strong>Resolución:</strong> ${renderLatex(ex.resolucion, false)}
        </div>
      </div>
    `).join('')}
  ` : ''}
</body>
</html>`;

  printHtmlAsPdf(htmlContent);
}
