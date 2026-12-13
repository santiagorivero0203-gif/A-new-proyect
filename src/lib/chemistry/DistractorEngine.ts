/**
 * @file DistractorEngine.ts
 * @description Motor de generación de distractores realistas basados en errores químicos frecuentes
 * y desafíos de "Cazador de Trampas" (`errorTag` trazable para retroalimentación quirúrgica).
 */

import { shuffleDeterministic, hashSeed } from '../../services/masteryEngine/seededRandom';
import type { CompoundAST, ErrorTag, NomenclatureSystemId } from './types';

export interface NameMCQOption {
  id: string;
  text: string;
  isCorrect: boolean;
  errorTag?: ErrorTag;
  feedback: string;
}

export interface FormulaMCQOption {
  id: string;
  formula: string;
  isCorrect: boolean;
  errorTag?: ErrorTag;
  feedback: string;
}

export interface TrapHunterChallenge {
  id: string;
  ast: CompoundAST;
  shownFormula: string;
  shownName: string;
  system: NomenclatureSystemId;
  isValidPair: boolean;
  faultTag?: ErrorTag;
  options: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
    errorTag?: ErrorTag;
  }>;
  explanation: string;
}

interface MutatedCandidate {
  value: string;
  errorTag: ErrorTag;
  feedback: string;
}

function collectNameMutations(ast: CompoundAST, system: NomenclatureSystemId): MutatedCandidate[] {
  const correct = ast.names[system] || ast.names.systematic;
  const out: MutatedCandidate[] = [];

  const pushMut = (val: string, tag: ErrorTag, fb: string) => {
    const trimmed = val.trim();
    if (trimmed && trimmed.toLowerCase() !== correct.toLowerCase()) {
      out.push({ value: trimmed, errorTag: tag, feedback: fb });
    }
  };

  // 1. Confusión -oso / -ico en Tradicional o Stock
  if (correct.includes('férrico')) {
    pushMut(correct.replace('férrico', 'ferroso'), 'wrong_valence_suffix', 'Confundiste la valencia +3 (-ico) con +2 (-oso).');
    pushMut(correct.replace('férrico', 'hiérrico'), 'missing_latin_root', 'En Tradicional el hierro exige la raíz latina "ferr-".');
  } else if (correct.includes('ferroso')) {
    pushMut(correct.replace('ferroso', 'férrico'), 'wrong_valence_suffix', 'Confundiste la valencia +2 (-oso) con +3 (-ico).');
    pushMut(correct.replace('ferroso', 'hierroso'), 'missing_latin_root', 'En Tradicional el hierro exige la raíz latina "ferr-".');
  } else if (correct.includes('cúprico')) {
    pushMut(correct.replace('cúprico', 'cuproso'), 'wrong_valence_suffix', 'Cobre con +2 usa -ico (cúprico); +1 sería cuproso.');
    pushMut(correct.replace('cúprico', 'cobrico'), 'missing_latin_root', 'En Tradicional el cobre usa la raíz latina "cupr-".');
  } else if (correct.includes('cuproso')) {
    pushMut(correct.replace('cuproso', 'cúprico'), 'wrong_valence_suffix', 'Cobre con +1 usa -oso (cuproso); +2 sería cúprico.');
  } else if (correct.includes('plúmbico')) {
    pushMut(correct.replace('plúmbico', 'plumboso'), 'wrong_valence_suffix', 'Plomo con +4 usa -ico (plúmbico); +2 sería plumboso.');
  }

  // 2. Error de número romano en Stock (confundir subíndice con valencia o añadir uno erróneo)
  if (system === 'stock') {
    if (correct.includes('(III)')) {
      pushMut(correct.replace('(III)', '(II)'), 'stock_subscript_as_roman', 'Cuidado: el número romano en Stock indica el estado de oxidación (+3), no el subíndice del átomo.');
      pushMut(correct.replace('(III)', '(IV)'), 'wrong_valence_suffix', 'Verifica la suma de cargas para el estado de oxidación real (+3).');
    } else if (correct.includes('(II)')) {
      pushMut(correct.replace('(II)', '(III)'), 'wrong_valence_suffix', 'El catión actúa con +2, no con +3.');
      pushMut(correct.replace('(II)', '(I)'), 'wrong_valence_suffix', 'El catión actúa con +2, no con +1.');
    } else if (correct.includes('(IV)')) {
      pushMut(correct.replace('(IV)', '(II)'), 'stock_subscript_as_roman', 'Recuerda simplificar/balancear las cargas: aquí actúa con +4.');
    }
  }

  // 3. Fluoruro de oxígeno nombrado como óxido
  if (ast.family === 'oxygen_fluoride') {
    pushMut('Monóxido de diflúor', 'oxygen_fluoride_as_oxide', 'El flúor es más electronegativo que el oxígeno: siempre va a la derecha como fluoruro.');
    pushMut('Óxido de flúor', 'oxygen_fluoride_as_oxide', 'Nunca se nombra como óxido de flúor; el oxígeno aquí tiene carga positiva.');
  }

  // 4. Hidrácidos gas vs acuoso
  if (ast.family === 'hydracid') {
    const st = ast.metadata?.state;
    if (st === 'g') {
      pushMut(
        correct.replace('Cloruro de hidrógeno', 'Ácido clorhídrico').replace('Sulfuro de dihidrógeno', 'Ácido sulfhídrico'),
        'hydracid_state_confusion',
        'El compuesto está en estado gaseoso (g), no en disolución acuosa (ac).'
      );
    } else {
      pushMut('Cloruro de hidrógeno', 'hydracid_state_confusion', 'En disolución acuosa (ac) adopta la nomenclatura de ácido "-hídrico".');
    }
  }

  // 5. Serie meta / piro / orto
  if (ast.family === 'oxoacid_special') {
    pushMut('Ácido metafosfórico', 'meta_piro_orto_confusion', 'Revisa cuántas moléculas de H₂O se suman al óxido: meta (+1), piro (+2), orto (+3).');
    pushMut('Ácido pirofosfórico', 'meta_piro_orto_confusion', 'La forma piro- posee dímero P₂ (H₄P₂O₇) por +2 H₂O.');
    pushMut('Ácido ortofosfórico', 'meta_piro_orto_confusion', 'La forma orto- corresponde a +3 H₂O (H₃PO₄).');
  }

  // 6. Peróxidos confundidos con óxidos comunes
  if (ast.family === 'peroxide') {
    pushMut(correct.replace('Peróxido', 'Óxido'), 'peroxide_simplified', 'Aquí el oxígeno forma el ion peróxido O₂²⁻ (-1), no un óxido común O²⁻.');
    pushMut(correct.replace('Peróxido', 'Superóxido'), 'wrong_valence_suffix', 'En peróxidos O actúa con -1 (O₂²⁻); los superóxidos usan O₂⁻ (-1/2).');
  }

  // 7. Prefijos sistemáticos bis-/tris- o mono-
  if (system === 'systematic') {
    if (correct.includes('Dióxido de carbono')) {
      pushMut('Dióxido de monocarbono', 'mono_prefix_error', 'En Sistemática IUPAC se omite el prefijo "mono-" en el segundo elemento.');
    }
    if (correct.startsWith('Bis(')) {
      pushMut(correct.replace('Bis(', 'Di('), 'mono_prefix_error', 'Cuando el ligando ya contiene prefijos numéricos se usa bis-/tris-/tetrakis-.');
    } else if (correct.startsWith('Tris(')) {
      pushMut(correct.replace('Tris(', 'Tri('), 'mono_prefix_error', 'En ligandos complejos con di-/tri-/tetra- el multiplicador externo es tris-, no tri-.');
    }
  }

  // 8. Respaldo genérico semántico coherente según familia
  const genericPool: MutatedCandidate[] = [
    {
      value: correct.includes('ato')
        ? correct.replace('ato', 'ito')
        : correct.includes('ito')
        ? correct.replace('ito', 'ato')
        : `${correct} (II)`,
      errorTag: 'wrong_valence_suffix',
      feedback: 'Revisa el estado de oxidación del átomo central (-oso/-ito vs. -ico/-ato).',
    },
    {
      value: correct.includes('Hidróxido')
        ? correct.replace('Hidróxido', 'Hidruro')
        : correct.includes('Óxido')
        ? correct.replace('Óxido', 'Peróxido')
        : `Monóxido ${correct.includes('de ') ? correct.slice(correct.indexOf('de ')) : `de ${ast.plainFormula}`}`,
      errorTag: 'wrong_charge_balance',
      feedback: 'Confunde la función química principal del compuesto.',
    },
    {
      value: correct.includes('tetraoxido')
        ? correct.replace('tetraoxido', 'trioxido')
        : correct.includes('trioxido')
        ? correct.replace('trioxido', 'dioxido')
        : `${correct} básico`,
      errorTag: 'mono_prefix_error',
      feedback: 'Conteo incorrecto de átomos o grupos funcionales en la fórmula.',
    },
  ];

  for (const g of genericPool) {
    if (out.length < 4) pushMut(g.value, g.errorTag, g.feedback);
  }

  return out;
}

/**
 * Construye exactamente 4 opciones únicas de Selección Múltiple para el modo Fórmula → Nombre.
 */
export function buildNameMCQOptions(
  ast: CompoundAST,
  system: NomenclatureSystemId,
  seed = 1
): NameMCQOption[] {
  const correctText = ast.names[system] || ast.names.systematic;
  const candidates = collectNameMutations(ast, system);
  const picked: NameMCQOption[] = [
    {
      id: 'opt-correct',
      text: correctText,
      isCorrect: true,
      feedback: `¡Exacto! "${correctText}" es la denominación oficial correcta.`,
    },
  ];

  const seenLower = new Set<string>([correctText.toLowerCase()]);
  for (const c of candidates) {
    if (picked.length >= 4) break;
    const key = c.value.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      picked.push({
        id: `opt-dist-${picked.length}`,
        text: c.value,
        isCorrect: false,
        errorTag: c.errorTag,
        feedback: c.feedback,
      });
    }
  }

  let padIdx = 1;
  while (picked.length < 4) {
    const fallback = `${correctText} (variante ${padIdx})`;
    if (!seenLower.has(fallback.toLowerCase())) {
      seenLower.add(fallback.toLowerCase());
      picked.push({
        id: `opt-pad-${padIdx}`,
        text: fallback,
        isCorrect: false,
        errorTag: 'generic_error',
        feedback: 'Opción incorrecta: verifica el sistema de nomenclatura y los estados de oxidación.',
      });
    }
    padIdx += 1;
  }

  return shuffleDeterministic(picked, hashSeed(`${seed}-${ast.plainFormula}-${system}`));
}

/**
 * Construye exactamente 4 opciones únicas para el modo Nombre → Fórmula.
 */
export function buildFormulaMCQOptions(ast: CompoundAST, seed = 1): FormulaMCQOption[] {
  const correct = ast.plainFormula;
  const picked: FormulaMCQOption[] = [
    {
      id: 'f-correct',
      formula: correct,
      isCorrect: true,
      feedback: `¡Correcto! ${correct} respeta el balance de cargas y las reglas IUPAC.`,
    },
  ];
  const seen = new Set<string>([correct]);

  const addDist = (formula: string, errorTag: ErrorTag, feedback: string) => {
    const f = formula.trim();
    if (f && !seen.has(f) && picked.length < 4) {
      seen.add(f);
      picked.push({ id: `f-dist-${picked.length}`, formula: f, isCorrect: false, errorTag, feedback });
    }
  };

  if (ast.family === 'peroxide') {
    if (correct === 'H2O2') addDist('HO', 'peroxide_simplified', '¡Trampa! Los peróxidos no simplifican su grupo O₂²⁻.');
    if (correct === 'Na2O2') addDist('NaO', 'peroxide_simplified', '¡Trampa! Na₂O₂ no puede simplificarse a NaO.');
    addDist(`${ast.metadata?.cationSymbol || 'Na'}O2`, 'wrong_charge_balance', 'Equilibrio de carga erróneo entre el catión y O₂²⁻.');
  }

  if (correct.includes('(') && !correct.endsWith('(g)') && !correct.endsWith('(ac)')) {
    addDist(correct.replace(/[()]/g, ''), 'missing_parentheses', 'Faltan los paréntesis obligatorios alrededor del grupo poliatómico.');
  }

  if (correct === 'OF2') {
    addDist('F2O', 'oxygen_fluoride_as_oxide', 'El flúor es más electronegativo que el oxígeno y siempre se escribe a la derecha.');
  }
  if (correct === 'CoO') {
    addDist('CO', 'case_sensitivity_error', 'CO es monóxido de carbono; cobalto se escribe Co.');
  } else if (correct === 'CO') {
    addDist('CoO', 'case_sensitivity_error', 'CoO es óxido de cobalto (II); monóxido de carbono es CO.');
  }

  if (correct.endsWith('(g)')) {
    addDist(correct.replace('(g)', '(ac)'), 'hydracid_state_confusion', 'El estado físico pedido era gaseoso (g), no acuoso (ac).');
  } else if (correct.endsWith('(ac)')) {
    addDist(correct.replace('(ac)', '(g)'), 'hydracid_state_confusion', 'En fase acuosa debe llevar (ac), no (g).');
  }

  // Mutaciones estequiométricas genéricas deterministas
  const swapped = correct.replace(/(\D)2(\D)3/, '$13$22').replace(/(\D)3/, '$12');
  addDist(swapped, 'wrong_charge_balance', 'Subíndices mal cruzados al equilibrar cargas.');
  addDist(`${correct.replace(/\d/g, '')}`, 'wrong_charge_balance', 'Omitiste subíndices indispensables para la neutralidad eléctrica.');
  addDist(correct.includes('O') ? correct.replace('O', 'O2') : `${correct}2`, 'wrong_charge_balance', 'Proporción de átomos incompatible con los estados de oxidación.');

  let k = 2;
  while (picked.length < 4) {
    addDist(`${correct}${k}`, 'wrong_charge_balance', 'Fórmula con balance de carga incorrecto.');
    k += 1;
  }

  return shuffleDeterministic(picked, hashSeed(`${seed}-formula-${correct}`));
}

/**
 * Construye un reto del modo "Cazador de Trampas" presentando un par Fórmula + Nombre
 * que puede ser 100% válido o contener un error real de examen para diagnosticar.
 */
export function buildTrapHunterChallenge(
  ast: CompoundAST,
  system: NomenclatureSystemId,
  seed = 1
): TrapHunterChallenge {
  const effectiveSys: NomenclatureSystemId =
    system === 'traditional' && !ast.names.traditional ? 'systematic' : system;
  const correctName = ast.names[effectiveSys] || ast.names.systematic;
  const s = hashSeed(`${seed}-${ast.plainFormula}-${effectiveSys}`);
  const shouldCorrupt = s % 2 === 1;

  const mutations = collectNameMutations(ast, effectiveSys);
  const chosenMut = mutations[s % Math.max(1, mutations.length)];

  if (!shouldCorrupt || !chosenMut) {
    const opts = shuffleDeterministic(
      [
        { id: 'valid', label: 'El par Fórmula + Nombre es 100% correcto', isCorrect: true },
        { id: 'wrong_val', label: 'Error en valencia o sufijo (-oso/-ico / romano)', isCorrect: false, errorTag: 'wrong_valence_suffix' as ErrorTag },
        { id: 'latin', label: 'Falta raíz latina o regla IUPAC de prefijos', isCorrect: false, errorTag: 'missing_latin_root' as ErrorTag },
        { id: 'state', label: 'Confusión entre fase gaseosa/acuosa o peróxido simplificado', isCorrect: false, errorTag: 'peroxide_simplified' as ErrorTag },
      ],
      s
    );
    return {
      id: `trap-${ast.id}-${s}`,
      ast,
      shownFormula: ast.plainFormula,
      shownName: correctName,
      system: effectiveSys,
      isValidPair: true,
      options: opts,
      explanation: `¡Par válido! ${ast.plainFormula} se nombra correctamente como "${correctName}".`,
    };
  }

  const faultLabelMap: Partial<Record<ErrorTag, string>> = {
    peroxide_simplified: 'Error de peróxido: simplificado o confundido con óxido común',
    wrong_valence_suffix: 'Error en estado de oxidación o sufijo (-oso/-ico / romano)',
    stock_subscript_as_roman: 'Usó el subíndice como número romano en Stock',
    missing_latin_root: 'No aplicó la raíz latina obligatoria en Tradicional',
    oxygen_fluoride_as_oxide: 'Nombró un fluoruro de oxígeno como si fuera un óxido',
    hydracid_state_confusion: 'Confundió el estado gaseoso (g) con disolución acuosa (ac)',
    meta_piro_orto_confusion: 'Confundió la hidratación meta- / piro- / orto-',
    mono_prefix_error: 'Error en prefijos multiplicativos IUPAC (mono-/bis-/tris-)',
  };

  const correctCauseLabel =
    faultLabelMap[chosenMut.errorTag] || 'Error conceptual de nomenclatura / estequiometría';

  const distractCauses = Object.entries(faultLabelMap)
    .filter(([tag]) => tag !== chosenMut.errorTag)
    .slice(0, 2)
    .map(([tag, label]) => ({
      id: `cause-${tag}`,
      label: label as string,
      isCorrect: false,
      errorTag: tag as ErrorTag,
    }));

  const opts = shuffleDeterministic(
    [
      { id: 'trap-hit', label: correctCauseLabel, isCorrect: true, errorTag: chosenMut.errorTag },
      { id: 'false-valid', label: 'El par Fórmula + Nombre es 100% correcto', isCorrect: false },
      ...distractCauses,
    ],
    s
  );

  return {
    id: `trap-${ast.id}-${s}`,
    ast,
    shownFormula: ast.plainFormula,
    shownName: chosenMut.value,
    system: effectiveSys,
    isValidPair: false,
    faultTag: chosenMut.errorTag,
    options: opts,
    explanation: `Trampa detectada: ${chosenMut.feedback} La forma correcta es "${correctName}".`,
  };
}

/**
 * Desafío estructurado para el modo interactivo "Balanceador de Cargas".
 */
export interface ChargeBalancerChallenge {
  ast: CompoundAST;
  cationFormula: string;
  cationCharge: number;
  anionFormula: string;
  anionCharge: number; // negativo, ej. -2
  isPeroxide: boolean;
}

/**
 * Construye un desafío de balanceador de cargas a partir de cualquier sal, óxido o hidróxido en AST.
 */
export function extractChargeBalancerChallenge(ast: CompoundAST): ChargeBalancerChallenge | null {
  const catSym = ast.metadata?.cationSymbol;
  const catOx = ast.metadata?.cationOxidation;
  const anCharge = ast.metadata?.anionCharge;
  if (!catSym || !catOx || !anCharge) return null;

  const catChargeStr = catOx === 1 ? '+' : `${catOx}+`;
  const catFormula =
    catSym === 'NH4' ? 'NH4+' : `${catSym}^${catChargeStr}`;

  let anFormula = 'O^2-';
  if (ast.family === 'peroxide') {
    anFormula = 'O2^2-';
  } else if (ast.family === 'hydroxide') {
    anFormula = 'OH-';
  } else if (ast.family === 'oxide_basic' || ast.family === 'oxide_acid') {
    anFormula = 'O^2-';
  } else if (ast.family === 'hydride_metal') {
    anFormula = 'H-';
  } else {
    // Extraer el token aniónico del AST o usar el anión explícito
    const groupToken = ast.tokens.find((t) => t.type === 'group');
    if (groupToken && groupToken.children) {
      const inner = groupToken.children
        .map((c) => `${c.symbol || ''}${c.subscript && c.subscript > 1 ? c.subscript : ''}`)
        .join('');
      const chAbs = Math.abs(anCharge);
      anFormula = `${inner}${chAbs === 1 ? '-' : `^${chAbs}-`}`;
    } else {
      const lastEl = [...ast.tokens].reverse().find((t) => t.type === 'element');
      if (lastEl?.symbol) {
        const chAbs = Math.abs(anCharge);
        anFormula = `${lastEl.symbol}${chAbs === 1 ? '-' : `^${chAbs}-`}`;
      }
    }
  }

  return {
    ast,
    cationFormula: catFormula,
    cationCharge: catOx,
    anionFormula: anFormula,
    anionCharge: anCharge,
    isPeroxide: ast.family === 'peroxide',
  };
}

