/**
 * @file CompoundGenerator.ts
 * @description Motor procedural determinista de compuestos inorgánicos basados en AST (`CompoundAST`).
 * Cubre las 22 familias químicas (Niveles 0 a 3), aplica cruce de valencias con `gcd(x, y)`,
 * respeta la no simplificación de peróxidos/superóxidos e integra automáticamente la Bóveda de Excepciones.
 */

import { EXCEPTIONS_REGISTRY } from '../../data/chemistry/exceptionsRegistry';
import { gcd, hashSeed } from '../../services/masteryEngine/seededRandom';
import { annotateTokensWithRoles, parseFormulaToTokens, serializeTokensToPlain } from './formulaLexer';
import {
  attachGreekPrefix,
  capitalize,
  formatAcidicNonMetalAdjective,
  formatTraditionalCationAdjective,
  getElementSpec,
  getIonSpec,
  GREEK_PREFIXES,
  synthesizeBinaryOxideNames,
  synthesizeBinarySaltNames,
  synthesizeHydroxideNames,
  synthesizeOxosaltNames,
  synthesizeOxygenFluorideNames,
  toRomanNumeral,
} from './NameSynthesizer';
import type {
  CompoundAST,
  CompoundFamily,
  ErrorTag,
  FormulaToken,
  GeneratorConfig,
  PolyatomicIonSpec,
  SynthesizedNames,
} from './types';

function computeAppliedExceptions(ast: CompoundAST): string[] {
  return EXCEPTIONS_REGISTRY.filter((rule) => rule.matchesCompound(ast)).map((r) => r.id);
}

function finalizeAST(base: Omit<CompoundAST, 'appliedExceptions'>): CompoundAST {
  const full: CompoundAST = {
    ...base,
    appliedExceptions: [],
  };
  return {
    ...full,
    appliedExceptions: computeAppliedExceptions(full),
  };
}

// ============================================================================
// CONSTRUCTORES QUÍMICOS DETERMINISTAS POR FAMILIA
// ============================================================================

export function buildBinaryOxideAST(
  symbol: string,
  oxidation: number,
  mode: 'oxide_basic' | 'oxide_acid' | 'oxide_neutral'
): CompoundAST {
  const divisor = gcd(oxidation, 2);
  const elSub = 2 / divisor;
  const oxSub = oxidation / divisor;
  const el = getElementSpec(symbol);

  const rawFormula = `${symbol}${elSub > 1 ? elSub : ''}O${oxSub > 1 ? oxSub : ''}`;
  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: [symbol],
    oxidationBySymbol: { [symbol]: oxidation, O: -2 },
  });

  const names = synthesizeBinaryOxideNames({
    elementSymbol: symbol,
    elementSubscript: elSub,
    oxygenSubscript: oxSub,
    elementOxidation: oxidation,
    mode,
  });

  const steps = [
    `Identificamos ${el?.name || symbol} con estado de oxidación +${oxidation} y Oxígeno con -2.`,
    `Cruzamos valencias: ${symbol} recibe subíndice 2 y O recibe subíndice ${oxidation}.`,
    divisor > 1
      ? `Simplificamos por MCD(${oxidation}, 2) = ${divisor} → ${rawFormula}.`
      : `No admite simplificación adicional → ${rawFormula}.`,
    `Verificamos neutralidad: (${elSub})(+${oxidation}) + (${oxSub})(-2) = 0.`,
  ];

  return finalizeAST({
    id: `ast-${mode}-${rawFormula}`,
    family: mode,
    tokens,
    plainFormula: rawFormula,
    names,
    derivationSteps: steps,
    difficulty: mode === 'oxide_neutral' ? 2 : oxidation > 3 ? 2 : 1,
    metadata: { cationSymbol: symbol, cationOxidation: oxidation },
  });
}

export function buildPeroxideOrSuperoxideAST(
  symbol: string,
  oxidation: number,
  mode: 'peroxide' | 'superoxide'
): CompoundAST {
  const el = getElementSpec(symbol);
  if (mode === 'peroxide') {
    // Grupo peroxo O2^2- tiene carga -2 indivisible
    const divisor = gcd(oxidation, 2);
    const elSub = 2 / divisor;
    const o2Count = oxidation / divisor;
    const oTotal = o2Count * 2;
    const rawFormula = `${symbol}${elSub > 1 ? elSub : ''}O${oTotal}`;
    const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
      cationSymbols: [symbol],
      oxidationBySymbol: { [symbol]: oxidation, O: -1 },
    });
    const names = synthesizeBinaryOxideNames({
      elementSymbol: symbol,
      elementSubscript: elSub,
      oxygenSubscript: oTotal,
      elementOxidation: oxidation,
      mode: 'peroxide',
    });

    const steps = [
      `En un peróxido el anión es el grupo indivisible O₂²⁻ (donde cada O tiene estado -1).`,
      `Combinamos ${symbol}(+${oxidation}) con O₂²⁻ (carga total -2).`,
      divisor > 1
        ? `Simplificamos el coeficiente externo con el grupo O₂²⁻ (${symbol}₂(O₂)₂ → ${rawFormula}) SIN romper el puente O–O.`
        : `Cruzamos valencias manteniendo intacto el subíndice 2 del grupo O₂²⁻ → ${rawFormula}.`,
    ];

    return finalizeAST({
      id: `ast-peroxide-${rawFormula}`,
      family: 'peroxide',
      tokens,
      plainFormula: rawFormula,
      names,
      derivationSteps: steps,
      difficulty: 3,
      metadata: { cationSymbol: symbol, cationOxidation: oxidation },
    });
  }

  // Superóxido: ion O2^- (carga -1, O con -1/2)
  const o2Sub = oxidation;
  const oTotal = o2Sub * 2;
  const rawFormula = o2Sub === 1 ? `${symbol}O2` : `${symbol}(O2)${o2Sub}`;
  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: [symbol],
    oxidationBySymbol: { [symbol]: oxidation, O: -0.5 },
  });
  const names = synthesizeBinaryOxideNames({
    elementSymbol: symbol,
    elementSubscript: 1,
    oxygenSubscript: oTotal,
    elementOxidation: oxidation,
    mode: 'superoxide',
  });

  return finalizeAST({
    id: `ast-superoxide-${rawFormula}`,
    family: 'superoxide',
    tokens,
    plainFormula: rawFormula,
    names,
    derivationSteps: [
      `En superóxidos el anión es el ion superoxo O₂⁻ (carga -1, estado medio del oxígeno -1/2).`,
      `Se combina ${el?.name || symbol}(+${oxidation}) con ${o2Sub} ion(es) O₂⁻ → ${rawFormula}.`,
    ],
    difficulty: 4,
    metadata: { cationSymbol: symbol, cationOxidation: oxidation },
  });
}

export function buildOxygenFluorideAST(oSub: number, fSub: number): CompoundAST {
  const rawFormula = `${oSub > 1 ? `O${oSub}` : 'O'}F${fSub}`;
  const oOx = oSub === 1 ? 2 : 1;
  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: ['O'],
    oxidationBySymbol: { O: oOx, F: -1 },
  });

  return finalizeAST({
    id: `ast-of-${rawFormula}`,
    family: 'oxygen_fluoride',
    tokens,
    plainFormula: rawFormula,
    names: synthesizeOxygenFluorideNames(oSub, fSub),
    derivationSteps: [
      `El flúor (χ = 3.98) es más electronegativo que el oxígeno (χ = 3.44), por lo que va a la derecha con -1.`,
      `Para neutralizar ${fSub} F(-1), el oxígeno actúa excepcionalmente con +${oOx} → ${rawFormula}.`,
      `No es un óxido de flúor, sino un fluoruro de oxígeno.`,
    ],
    difficulty: 3,
    metadata: { cationSymbol: 'O', cationOxidation: oOx },
  });
}

export function buildHydrideAST(
  symbol: string,
  oxidation: number,
  mode: 'hydride_metal' | 'hydride_volatile'
): CompoundAST {
  const el = getElementSpec(symbol);
  const elName = el ? el.name.toLowerCase() : symbol.toLowerCase();

  if (mode === 'hydride_metal') {
    const rawFormula = `${symbol}H${oxidation > 1 ? oxidation : ''}`;
    const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
      cationSymbols: [symbol],
      oxidationBySymbol: { [symbol]: oxidation, H: -1 },
    });
    const sysPrefix = attachGreekPrefix(oxidation, 'hidruro', oxidation > 1);
    const names = synthesizeBinarySaltNames({
      cationSymbol: symbol,
      cationSub: 1,
      cationOx: oxidation,
      anionSymbol: 'H',
      anionSub: oxidation,
    });
    names.systematic = `${capitalize(sysPrefix)} de ${elName}`;
    return finalizeAST({
      id: `ast-hydride-${rawFormula}`,
      family: 'hydride_metal',
      tokens,
      plainFormula: rawFormula,
      names,
      derivationSteps: [
        `Frente a metales, el hidrógeno actúa como anión hidruro H⁻ (estado -1).`,
        `Con ${elName}(+${oxidation}) se requieren ${oxidation} átomos de H → ${rawFormula}.`,
      ],
      difficulty: 1,
      metadata: { cationSymbol: symbol, cationOxidation: oxidation },
    });
  }

  // Hidruros volátiles (Grupos 13, 14, 15)
  const hCount = Math.abs(oxidation);
  const rawFormula = `${symbol}H${hCount > 1 ? hCount : ''}`;
  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: [symbol],
    oxidationBySymbol: { [symbol]: oxidation, H: 1 },
  });

  const volatileMap: Record<string, SynthesizedNames> = {
    BH3: { systematic: 'Trihidruro de boro', stock: 'Hidruro de boro', traditional: 'Borano', acceptedAliases: ['borano', 'borina', 'trihidruro de boro'] },
    CH4: { systematic: 'Tetrahidruro de carbono', stock: 'Hidruro de carbono (IV)', traditional: 'Metano', acceptedAliases: ['metano', 'tetrahidruro de carbono'] },
    SiH4: { systematic: 'Tetrahidruro de silicio', stock: 'Hidruro de silicio', traditional: 'Silano', acceptedAliases: ['silano', 'tetrahidruro de silicio'] },
    NH3: { systematic: 'Trihidruro de nitrógeno', stock: 'Hidruro de nitrógeno (III)', traditional: 'Amoníaco', acceptedAliases: ['amoníaco', 'amoniaco', 'azano', 'trihidruro de nitrógeno'] },
    PH3: { systematic: 'Trihidruro de fósforo', stock: 'Hidruro de fósforo (III)', traditional: 'Fosfano (fosfina)', acceptedAliases: ['fosfano', 'fosfina', 'trihidruro de fósforo'] },
    AsH3: { systematic: 'Trihidruro de arsénico', stock: 'Hidruro de arsénico (III)', traditional: 'Arsano (arsina)', acceptedAliases: ['arsano', 'arsina', 'trihidruro de arsénico'] },
    SbH3: { systematic: 'Trihidruro de antimonio', stock: 'Hidruro de antimonio (III)', traditional: 'Estibano (estibina)', acceptedAliases: ['estibano', 'estibina', 'trihidruro de antimonio'] },
  };

  const names = volatileMap[rawFormula] || {
    systematic: `${capitalize(attachGreekPrefix(hCount, 'hidruro', true))} de ${elName}`,
    stock: `Hidruro de ${elName} (${toRomanNumeral(hCount)})`,
    traditional: elName,
    acceptedAliases: [],
  };

  return finalizeAST({
    id: `ast-hvol-${rawFormula}`,
    family: 'hydride_volatile',
    tokens,
    plainFormula: rawFormula,
    names,
    derivationSteps: [
      `Hidruro no metálico volátil de los grupos 13–15: el H se escribe a la derecha por convención IUPAC.`,
      `Posee nombre sistemático IUPAC (${names.systematic}) y nombre sustitutivo/común retenido (${names.traditional || names.systematic}).`,
    ],
    difficulty: 2,
    metadata: { cationSymbol: symbol, cationOxidation: oxidation },
  });
}

export function buildHydracidAST(nonMetal: string, state: 'g' | 'ac'): CompoundAST {
  const charge = nonMetal === 'S' || nonMetal === 'Se' || nonMetal === 'Te' ? 2 : 1;
  const rawFormula = `H${charge > 1 ? charge : ''}${nonMetal}(${state})`;
  const stemMap: Record<string, string> = {
    F: 'fluor',
    Cl: 'clor',
    Br: 'brom',
    I: 'yod',
    S: 'sulf',
    Se: 'selen',
    Te: 'telur',
  };
  const uroStemMap: Record<string, string> = {
    F: 'fluoruro',
    Cl: 'cloruro',
    Br: 'bromuro',
    I: 'yoduro',
    S: 'sulfuro',
    Se: 'seleniuro',
    Te: 'telururo',
  };
  const stem = stemMap[nonMetal] || nonMetal.toLowerCase();
  const uroName = uroStemMap[nonMetal] || `${stem}uro`;

  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: ['H'],
    oxidationBySymbol: { H: 1, [nonMetal]: -charge },
  });

  const names: SynthesizedNames =
    state === 'g'
      ? {
          systematic: `${capitalize(uroName)} de ${charge > 1 ? 'dihidrógeno' : 'hidrógeno'}`,
          stock: `${capitalize(uroName)} de hidrógeno`,
          traditional: `${capitalize(uroName)} de hidrógeno`,
          acceptedAliases: [
            `mono${uroName} de ${charge > 1 ? 'dihidrógeno' : 'hidrógeno'}`,
          ],
        }
      : {
          systematic: `${capitalize(uroName)} de ${charge > 1 ? 'dihidrógeno' : 'hidrógeno'} (acuoso)`,
          stock: `Ácido ${stem}hídrico`,
          traditional: `Ácido ${stem}hídrico`,
          acceptedAliases: [`acido ${stem}hidrico`],
        };

  return finalizeAST({
    id: `ast-hydracid-${nonMetal}-${state}`,
    family: 'hydracid',
    tokens,
    plainFormula: rawFormula,
    names,
    derivationSteps: [
      `H(+1) se combina con ${nonMetal}(-${charge}) → fórmula base H${charge > 1 ? charge : ''}${nonMetal}.`,
      state === 'g'
        ? `Al estar en fase gaseosa (g), se nombra como halogenuro/calcogenuro de hidrógeno: ${names.systematic}.`
        : `Al encontrarse en disolución acuosa (ac), libera protones H⁺ y adopta el sufijo "-hídrico": ${names.traditional}.`,
    ],
    difficulty: 2,
    metadata: { cationSymbol: 'H', cationOxidation: 1, state },
  });
}

export function buildBinarySaltAST(
  cationSymbol: string,
  cationOx: number,
  anionSymbol: string,
  anionValence: number,
  isNonMetalPair = false
): CompoundAST {
  const divisor = gcd(cationOx, anionValence);
  const catSub = anionValence / divisor;
  const anSub = cationOx / divisor;
  const rawFormula = `${cationSymbol}${catSub > 1 ? catSub : ''}${anionSymbol}${anSub > 1 ? anSub : ''}`;

  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: [cationSymbol],
    oxidationBySymbol: { [cationSymbol]: cationOx, [anionSymbol]: -anionValence },
  });

  const names = synthesizeBinarySaltNames({
    cationSymbol,
    cationSub: catSub,
    cationOx,
    anionSymbol,
    anionSub: anSub,
    isNonMetalPair,
  });

  return finalizeAST({
    id: `ast-${isNonMetalPair ? 'bnm' : 'bsalt'}-${rawFormula}`,
    family: isNonMetalPair ? 'binary_nonmetal' : 'binary_salt',
    tokens,
    plainFormula: rawFormula,
    names,
    derivationSteps: [
      `Catión/elemento menos electronegativo: ${cationSymbol}(+${cationOx}); anión más electronegativo: ${anionSymbol}(-${anionValence}).`,
      `Cruce simplificado por MCD(${cationOx}, ${anionValence}) = ${divisor} → ${rawFormula}.`,
    ],
    difficulty: isNonMetalPair ? 2 : cationOx > 2 ? 2 : 1,
    metadata: { cationSymbol, cationOxidation: cationOx, anionCharge: -anionValence },
  });
}

export function buildHydroxideAST(symbol: string, oxidation: number): CompoundAST {
  const rawFormula = oxidation === 1 ? `${symbol}OH` : `${symbol}(OH)${oxidation}`;
  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: [symbol],
    oxidationBySymbol: { [symbol]: oxidation, O: -2, H: 1 },
  });

  return finalizeAST({
    id: `ast-hydroxide-${rawFormula}`,
    family: 'hydroxide',
    tokens,
    plainFormula: rawFormula,
    names: synthesizeHydroxideNames(symbol, oxidation),
    derivationSteps: [
      `Combinamos el catión metálico ${symbol}(+${oxidation}) con el ion hidróxido OH⁻ (carga -1).`,
      oxidation > 1
        ? `Como se necesitan ${oxidation} grupos OH⁻, encerramos OH entre paréntesis → ${rawFormula}.`
        : `Relación 1:1 sin paréntesis → ${rawFormula}.`,
    ],
    difficulty: oxidation > 1 ? 2 : 1,
    metadata: { cationSymbol: symbol, cationOxidation: oxidation, anionId: 'oh', anionCharge: -1 },
  });
}

export function buildOxosaltOrAcidSaltAST(
  cationSymbol: string,
  cationOx: number,
  ionId: string
): CompoundAST {
  const ion = getIonSpec(ionId);
  if (!ion) {
    throw new Error(`Ion poliatómico desconocido: ${ionId}`);
  }
  const anChargeAbs = Math.abs(ion.charge);
  const divisor = gcd(cationOx, anChargeAbs);
  const catSub = anChargeAbs / divisor;
  const anSub = cationOx / divisor;

  const catPart =
    cationSymbol === 'NH4'
      ? catSub > 1
        ? `(NH4)${catSub}`
        : 'NH4'
      : `${cationSymbol}${catSub > 1 ? catSub : ''}`;

  const rawIonPlain = ion.plainFormula.replace(/\^?\d*[+-]$/, '');
  const anPart = anSub > 1 ? `(${rawIonPlain})${anSub}` : rawIonPlain;
  const rawFormula = `${catPart}${anPart}`;

  const tokens = annotateTokensWithRoles(parseFormulaToTokens(rawFormula), {
    cationSymbols: cationSymbol === 'NH4' ? ['N', 'H'] : [cationSymbol],
    oxidationBySymbol: {
      ...(cationSymbol !== 'NH4' ? { [cationSymbol]: cationOx } : { N: -3 }),
      ...(ion.centralSymbol && ion.centralOxidation !== undefined
        ? { [ion.centralSymbol]: ion.centralOxidation }
        : {}),
      O: -2,
      H: 1,
    },
  });

  const names = synthesizeOxosaltNames({
    cationSymbol,
    cationSub: catSub,
    cationOx,
    ion,
    ionSub: anSub,
  });

  const isAcidSalt = ion.id === 'hco3' || ion.id === 'hso4' || ion.id === 'hpo4' || ion.id === 'h2po4' || ion.id === 'hs';
  const family: CompoundFamily =
    ion.id === 's2o3'
      ? 'thio_compound'
      : isAcidSalt
      ? 'acid_salt'
      : 'oxosalt';

  return finalizeAST({
    id: `ast-${family}-${rawFormula}`,
    family,
    tokens,
    plainFormula: rawFormula,
    names,
    derivationSteps: [
      `Catión ${cationSymbol}(+${cationOx}) + anión ${ion.plainFormula} (carga ${ion.charge}).`,
      `MCD(${cationOx}, ${anChargeAbs}) = ${divisor} → subíndice catión = ${catSub}, subíndice anión = ${anSub}.`,
      anSub > 1
        ? `Al multiplicar un ion poliatómico por ${anSub}, son obligatorios los paréntesis → ${rawFormula}.`
        : `Fórmula neutra equilibrada → ${rawFormula}.`,
    ],
    difficulty: isAcidSalt || anSub > 1 || ion.centralSymbol === 'Mn' || ion.centralSymbol === 'Cr' ? 3 : 2,
    metadata: {
      cationSymbol,
      cationOxidation: cationOx,
      anionId: ion.id,
      anionCharge: ion.charge,
    },
  });
}

/**
 * Construye oxácidos simples, especiales (meta/piro/orto), polioxácidos, tioácidos y peroxoácidos.
 */
export function buildOxoacidAST(spec: {
  plainFormula: string;
  family: CompoundFamily;
  centralSymbol: string;
  centralOxidation: number;
  systematic: string;
  stock: string;
  traditional: string;
  acceptedAliases?: string[];
  steps: string[];
  difficulty: 1 | 2 | 3 | 4;
}): CompoundAST {
  const tokens = annotateTokensWithRoles(parseFormulaToTokens(spec.plainFormula), {
    cationSymbols: ['H'],
    oxidationBySymbol: {
      H: 1,
      [spec.centralSymbol]: spec.centralOxidation,
      O: -2,
    },
  });

  return finalizeAST({
    id: `ast-${spec.family}-${spec.plainFormula}`,
    family: spec.family,
    tokens,
    plainFormula: spec.plainFormula,
    names: {
      systematic: spec.systematic,
      stock: spec.stock,
      traditional: spec.traditional,
      acceptedAliases: spec.acceptedAliases || [],
    },
    derivationSteps: spec.steps,
    difficulty: spec.difficulty,
    metadata: { cationSymbol: spec.centralSymbol, cationOxidation: spec.centralOxidation },
  });
}

/** Construye sales básicas, dobles o compuestos hidratados y especiales (Nivel 3). */
export function buildQuaternarySpecialAST(spec: {
  plainFormula: string;
  family: 'basic_salt' | 'double_salt' | 'hydrate' | 'thio_compound' | 'peroxo_acid' | 'oxoacid' | 'oxide_neutral';
  cationSymbols: string[];
  oxidationBySymbol: Record<string, number>;
  systematic: string;
  stock: string;
  traditional?: string;
  acceptedAliases?: string[];
  steps: string[];
  difficulty?: 1 | 2 | 3 | 4;
  hydrateWaterCount?: number;
}): CompoundAST {
  const tokens = annotateTokensWithRoles(parseFormulaToTokens(spec.plainFormula), {
    cationSymbols: spec.cationSymbols,
    oxidationBySymbol: spec.oxidationBySymbol,
  });

  return finalizeAST({
    id: `ast-${spec.family}-${spec.plainFormula}`,
    family: spec.family,
    tokens,
    plainFormula: spec.plainFormula,
    names: {
      systematic: spec.systematic,
      stock: spec.stock,
      traditional: spec.traditional,
      acceptedAliases: spec.acceptedAliases || [],
    },
    derivationSteps: spec.steps,
    difficulty: spec.difficulty ?? 4,
    metadata: {
      cationSymbol: spec.cationSymbols[0],
      cationOxidation: spec.oxidationBySymbol[spec.cationSymbols[0]],
      hydrateWaterCount: spec.hydrateWaterCount,
    },
  });
}

// ============================================================================
// CATÁLOGO VERIFICADO DE COMPUESTOS CRÍTICOS Y ESPECIALES + GENERADOR PROCEDURAL
// ============================================================================

const KNOWN_COMPOUND_BUILDERS: Record<string, () => CompoundAST> = {
  H2O2: () => buildPeroxideOrSuperoxideAST('H', 1, 'peroxide'),
  Na2O2: () => buildPeroxideOrSuperoxideAST('Na', 1, 'peroxide'),
  K2O2: () => buildPeroxideOrSuperoxideAST('K', 1, 'peroxide'),
  BaO2: () => buildPeroxideOrSuperoxideAST('Ba', 2, 'peroxide'),
  KO2: () => buildPeroxideOrSuperoxideAST('K', 1, 'superoxide'),
  OF2: () => buildOxygenFluorideAST(1, 2),
  O2F2: () => buildOxygenFluorideAST(2, 2),
  CO: () => buildBinaryOxideAST('C', 2, 'oxide_neutral'),
  CO2: () => buildBinaryOxideAST('C', 4, 'oxide_acid'),
  NO: () => buildBinaryOxideAST('N', 2, 'oxide_neutral'),
  N2O: () => buildBinaryOxideAST('N', 1, 'oxide_neutral'),
  NO2: () => buildBinaryOxideAST('N', 4, 'oxide_neutral'),
  CoO: () => buildBinaryOxideAST('Co', 2, 'oxide_basic'),
  Co2O3: () => buildBinaryOxideAST('Co', 3, 'oxide_basic'),
  Fe2O3: () => buildBinaryOxideAST('Fe', 3, 'oxide_basic'),
  FeO: () => buildBinaryOxideAST('Fe', 2, 'oxide_basic'),
  CuO: () => buildBinaryOxideAST('Cu', 2, 'oxide_basic'),
  Cu2O: () => buildBinaryOxideAST('Cu', 1, 'oxide_basic'),
  Na2O: () => buildBinaryOxideAST('Na', 1, 'oxide_basic'),
  Al2O3: () => buildBinaryOxideAST('Al', 3, 'oxide_basic'),
  CrO3: () => buildBinaryOxideAST('Cr', 6, 'oxide_acid'),
  Mn2O7: () => buildBinaryOxideAST('Mn', 7, 'oxide_acid'),
  SO3: () => buildBinaryOxideAST('S', 6, 'oxide_acid'),
  SO2: () => buildBinaryOxideAST('S', 4, 'oxide_acid'),
  BH3: () => buildHydrideAST('B', 3, 'hydride_volatile'),
  CH4: () => buildHydrideAST('C', -4, 'hydride_volatile'),
  SiH4: () => buildHydrideAST('Si', -4, 'hydride_volatile'),
  NH3: () => buildHydrideAST('N', -3, 'hydride_volatile'),
  PH3: () => buildHydrideAST('P', -3, 'hydride_volatile'),
  AsH3: () => buildHydrideAST('As', -3, 'hydride_volatile'),
  SbH3: () => buildHydrideAST('Sb', -3, 'hydride_volatile'),
  H2O: () =>
    buildQuaternarySpecialAST({
      plainFormula: 'H2O',
      family: 'oxide_neutral',
      cationSymbols: ['H'],
      oxidationBySymbol: { H: 1, O: -2 },
      systematic: 'Monóxido de dihidrógeno',
      stock: 'Óxido de hidrógeno',
      traditional: 'Agua (oxidano)',
      acceptedAliases: ['agua', 'oxidano', 'monóxido de dihidrógeno'],
      steps: ['H(+1) con O(-2) forma la molécula neutra de agua (nombre trivial retenido IUPAC).'],
      difficulty: 1,
    }),
  HMnO4: () =>
    buildOxoacidAST({
      plainFormula: 'HMnO4',
      family: 'oxoacid',
      centralSymbol: 'Mn',
      centralOxidation: 7,
      systematic: 'Tetraoxidomanganato de hidrógeno',
      stock: 'Ácido tetraoxomangánico (VII)',
      traditional: 'Ácido permangánico',
      acceptedAliases: ['tetraoxidomanganato(1-) de hidrógeno'],
      steps: [
        'Mn₂O₇ (+7) + H₂O → H₂Mn₂O₈ → HMnO₄ (el manganeso +7 actúa con carácter ácido).',
        'Su anión asociado MnO₄⁻ origina los permanganatos.',
      ],
      difficulty: 3,
    }),
  NaH: () => buildHydrideAST('Na', 1, 'hydride_metal'),
  CaH2: () => buildHydrideAST('Ca', 2, 'hydride_metal'),
  'HCl(g)': () => buildHydracidAST('Cl', 'g'),
  'HCl(ac)': () => buildHydracidAST('Cl', 'ac'),
  'H2S(g)': () => buildHydracidAST('S', 'g'),
  'H2S(ac)': () => buildHydracidAST('S', 'ac'),
  'HF(ac)': () => buildHydracidAST('F', 'ac'),
  'HBr(g)': () => buildHydracidAST('Br', 'g'),
  'Fe2(SO4)3': () => buildOxosaltOrAcidSaltAST('Fe', 3, 'so4'),
  'Ca(ClO2)2': () => buildOxosaltOrAcidSaltAST('Ca', 2, 'clo2'),
  KMnO4: () => buildOxosaltOrAcidSaltAST('K', 1, 'mno4'),
  K2Cr2O7: () => buildOxosaltOrAcidSaltAST('K', 1, 'cr2o7'),
  Na2CrO4: () => buildOxosaltOrAcidSaltAST('Na', 1, 'cro4'),
  NaHCO3: () => buildOxosaltOrAcidSaltAST('Na', 1, 'hco3'),
  KH2PO4: () => buildOxosaltOrAcidSaltAST('K', 1, 'h2po4'),
  Na2HPO4: () => buildOxosaltOrAcidSaltAST('Na', 1, 'hpo4'),
  NaHS: () => buildOxosaltOrAcidSaltAST('Na', 1, 'hs'),
  Na2S2O3: () => buildOxosaltOrAcidSaltAST('Na', 1, 's2o3'),
  'Al(OH)3': () => buildHydroxideAST('Al', 3),
  'Fe(OH)3': () => buildHydroxideAST('Fe', 3),
  'Cu(OH)2': () => buildHydroxideAST('Cu', 2),
  'Ca(OH)2': () => buildHydroxideAST('Ca', 2),
  NaCl: () => buildBinarySaltAST('Na', 1, 'Cl', 1, false),
  FeCl3: () => buildBinarySaltAST('Fe', 3, 'Cl', 1, false),
  CCl4: () => buildBinarySaltAST('C', 4, 'Cl', 1, true),
  H2SO4: () =>
    buildOxoacidAST({
      plainFormula: 'H2SO4',
      family: 'oxoacid',
      centralSymbol: 'S',
      centralOxidation: 6,
      systematic: 'Tetraoxidosulfato de dihidrógeno',
      stock: 'Ácido tetraoxosulfúrico (VI)',
      traditional: 'Ácido sulfúrico',
      acceptedAliases: ['tetraoxidosulfato(2-) de dihidrógeno'],
      steps: ['SO₃ (+6) + H₂O → H₂SO₄.', 'El azufre actúa con su valencia mayor (+6): sufijo -ico → ácido sulfúrico.'],
      difficulty: 2,
    }),
  HNO3: () =>
    buildOxoacidAST({
      plainFormula: 'HNO3',
      family: 'oxoacid',
      centralSymbol: 'N',
      centralOxidation: 5,
      systematic: 'Trioxidonitrato de hidrógeno',
      stock: 'Ácido trioxonítrico (V)',
      traditional: 'Ácido nítrico',
      acceptedAliases: ['trioxidonitrato(1-) de hidrógeno'],
      steps: ['N₂O₅ (+5) + H₂O → H₂N₂O₆ → HNO₃.', 'El nitrógeno actúa con +5 (valencia mayor entre +3/+5) → ácido nítrico.'],
      difficulty: 2,
    }),
  H3PO4: () =>
    buildOxoacidAST({
      plainFormula: 'H3PO4',
      family: 'oxoacid_special',
      centralSymbol: 'P',
      centralOxidation: 5,
      systematic: 'Tetraoxidofosfato de trihidrógeno',
      stock: 'Ácido tetraoxofosfórico (V)',
      traditional: 'Ácido ortofosfórico',
      acceptedAliases: ['ácido fosfórico', 'acido fosforico', 'ácido ortofosfórico'],
      steps: ['Hidratación máxima del P₂O₅: P₂O₅ + 3 H₂O → H₆P₂O₈ → H₃PO₄.', 'Por convención IUPAC/tradicional, "ácido ortofosfórico" puede abreviarse a "ácido fosfórico".'],
      difficulty: 3,
    }),
  HPO3: () =>
    buildOxoacidAST({
      plainFormula: 'HPO3',
      family: 'oxoacid_special',
      centralSymbol: 'P',
      centralOxidation: 5,
      systematic: 'Trioxidofosfato de hidrógeno',
      stock: 'Ácido trioxofosfórico (V)',
      traditional: 'Ácido metafosfórico',
      acceptedAliases: ['ácido metafosfórico'],
      steps: ['Hidratación mínima: P₂O₅ + 1 H₂O → H₂P₂O₆ → HPO₃.', '1 molécula de agua recibe el prefijo meta- → ácido metafosfórico.'],
      difficulty: 3,
    }),
  H4P2O7: () =>
    buildOxoacidAST({
      plainFormula: 'H4P2O7',
      family: 'oxoacid_special',
      centralSymbol: 'P',
      centralOxidation: 5,
      systematic: 'Heptaoxidodifosfato de tetrahidrógeno',
      stock: 'Ácido heptaoxodifosfórico (V)',
      traditional: 'Ácido pirofosfórico',
      acceptedAliases: ['ácido difosfórico', 'acido difosforico', 'ácido pirofosfórico'],
      steps: ['Hidratación intermedia: P₂O₅ + 2 H₂O → H₄P₂O₇.', '2 moléculas de H₂O originan el prefijo piro- (o di-) → ácido pirofosfórico.'],
      difficulty: 3,
    }),
  H2Cr2O7: () =>
    buildOxoacidAST({
      plainFormula: 'H2Cr2O7',
      family: 'polyoxoacid',
      centralSymbol: 'Cr',
      centralOxidation: 6,
      systematic: 'Heptaoxidodicromato de dihidrógeno',
      stock: 'Ácido heptaoxodicrómico (VI)',
      traditional: 'Ácido dicrómico',
      acceptedAliases: ['ácido dicrómico'],
      steps: ['Condensación de 2 CrO₃ + 1 H₂O → H₂Cr₂O₇ (Cr actúa como no metal ácido con +6).'],
      difficulty: 3,
    }),
  H2S2O7: () =>
    buildOxoacidAST({
      plainFormula: 'H2S2O7',
      family: 'polyoxoacid',
      centralSymbol: 'S',
      centralOxidation: 6,
      systematic: 'Heptaoxidodisulfato de dihidrógeno',
      stock: 'Ácido heptaoxodisulfúrico (VI)',
      traditional: 'Ácido disulfúrico',
      acceptedAliases: ['ácido pirosulfúrico', 'ácido disulfúrico'],
      steps: ['2 SO₃ + H₂O → H₂S₂O₇ (polioxácido por dímero de azufre +6).'],
      difficulty: 3,
    }),
  H2S2O3: () =>
    buildOxoacidAST({
      plainFormula: 'H2S2O3',
      family: 'thio_compound',
      centralSymbol: 'S',
      centralOxidation: 2,
      systematic: 'Trioxidotiosulfato de dihidrógeno',
      stock: 'Ácido trioxotiosulfúrico',
      traditional: 'Ácido tiosulfúrico',
      acceptedAliases: ['ácido tiosulfúrico'],
      steps: ['Se sustituye un oxígeno del H₂SO₄ por azufre: H₂SO₄ (-O, +S) → H₂S₂O₃ (prefijo tio-).'],
      difficulty: 4,
    }),
  H2SO5: () =>
    buildOxoacidAST({
      plainFormula: 'H2SO5',
      family: 'peroxo_acid',
      centralSymbol: 'S',
      centralOxidation: 6,
      systematic: 'Trioxidoperoxidosulfato de dihidrógeno',
      stock: 'Ácido trioxoperoxosulfúrico (VI)',
      traditional: 'Ácido peroxosulfúrico',
      acceptedAliases: ['ácido peroxomonosulfúrico', 'ácido de caro'],
      steps: ['Sustitución de un grupo oxo O²⁻ por un puente peroxo O₂²⁻ en el ácido sulfúrico: H₂SO₄ → H₂SO₅.'],
      difficulty: 4,
    }),
  'Cu(OH)Cl': () =>
    buildQuaternarySpecialAST({
      plainFormula: 'Cu(OH)Cl',
      family: 'basic_salt',
      cationSymbols: ['Cu'],
      oxidationBySymbol: { Cu: 2, O: -2, H: 1, Cl: -1 },
      systematic: 'Cloruro hidróxido de cobre (II)',
      stock: 'Hidroxicloruro de cobre (II)',
      traditional: 'Cloruro básico cúprico',
      acceptedAliases: ['cloruro basico de cobre (ii)', 'hidroxicloruro cúprico'],
      steps: ['Sustitución parcial de OH⁻ del Cu(OH)₂ por Cl⁻: Cu²⁺ + OH⁻ + Cl⁻ → carga neta 0 → Cu(OH)Cl.'],
      difficulty: 4,
    }),
  'KAl(SO4)2': () =>
    buildQuaternarySpecialAST({
      plainFormula: 'KAl(SO4)2',
      family: 'double_salt',
      cationSymbols: ['K', 'Al'],
      oxidationBySymbol: { K: 1, Al: 3, S: 6, O: -2 },
      systematic: 'Bis[tetraoxidosulfato] de aluminio y potasio',
      stock: 'Sulfato doble de aluminio y potasio',
      traditional: 'Sulfato alumínico potásico',
      acceptedAliases: ['sulfato de aluminio y potasio', 'sulfato doble de potasio y aluminio'],
      steps: ['Suma de cationes: K(+1) + Al(+3) = +4; requiere 2 aniones sulfato SO₄²⁻ (-4) → KAl(SO₄)₂.'],
      difficulty: 4,
    }),
  'CuSO4·5H2O': () =>
    buildQuaternarySpecialAST({
      plainFormula: 'CuSO4·5H2O',
      family: 'hydrate',
      cationSymbols: ['Cu'],
      oxidationBySymbol: { Cu: 2, S: 6, O: -2, H: 1 },
      systematic: 'Tetraoxidosulfato de cobre (II) pentahidratado',
      stock: 'Sulfato de cobre (II) pentahidratado',
      traditional: 'Sulfato cúprico pentahidratado',
      acceptedAliases: ['sulfato de cobre(ii) pentahidratado', 'sulfato de cobre (ii) - 5 - agua'],
      steps: ['Sal anhidra CuSO₄ (Cu²⁺ + SO₄²⁻) coordinada con 5 moléculas de agua de cristalización → CuSO₄·5H₂O.'],
      difficulty: 3,
      hydrateWaterCount: 5,
    }),
};

/**
 * Construye o devuelve al instante el `CompoundAST` completo para cualquier fórmula conocida crítica.
 */
export function buildKnownCompoundAST(plainFormula: string): CompoundAST | null {
  const builder = KNOWN_COMPOUND_BUILDERS[plainFormula];
  return builder ? builder() : null;
}

/**
 * Lista completa de fórmulas verificadas de alta relevancia curricular disponibles de forma directa.
 */
export function getAllCuratedCompounds(): CompoundAST[] {
  return Object.values(KNOWN_COMPOUND_BUILDERS).map((fn) => fn());
}

// ============================================================================
// TABLAS PARAMÉTRICAS PROCEDURALES POR FAMILIA (GENERACIÓN INFINITA)
// ============================================================================

const METALS_BASIC = [
  ['Li', 1], ['Na', 1], ['K', 1], ['Ca', 2], ['Mg', 2], ['Ba', 2], ['Al', 3], ['Zn', 2], ['Ag', 1],
  ['Fe', 2], ['Fe', 3], ['Cu', 1], ['Cu', 2], ['Pb', 2], ['Pb', 4], ['Sn', 2], ['Sn', 4],
  ['Co', 2], ['Co', 3], ['Ni', 2], ['Ni', 3], ['Cr', 2], ['Cr', 3], ['Mn', 2], ['Au', 1], ['Au', 3],
] as const;

const NON_METALS_ACID = [
  ['Cl', 1], ['Cl', 3], ['Cl', 5], ['Cl', 7],
  ['Br', 1], ['Br', 3], ['Br', 5],
  ['I', 1], ['I', 5], ['I', 7],
  ['S', 2], ['S', 4], ['S', 6],
  ['N', 3], ['N', 5], ['C', 4], ['P', 3], ['P', 5], ['Cr', 6], ['Mn', 7],
] as const;

const HALIDES_AND_CHALCOGENS = [
  ['F', 1], ['Cl', 1], ['Br', 1], ['I', 1], ['S', 2], ['Se', 2], ['N', 3],
] as const;

const OXO_ION_IDS = [
  'no2', 'no3', 'so3', 'so4', 'co3', 'po4', 'clo', 'clo2', 'clo3', 'clo4', 'mno4', 'cro4', 'cr2o7',
] as const;

const ACID_SALT_ION_IDS = ['hco3', 'hso4', 'hpo4', 'h2po4', 'hs'] as const;

const HYDRATE_PAIRS: Array<{ cat: string; ox: number; ion: string; waters: number; ionTrad: string }> = [
  { cat: 'Cu', ox: 2, ion: 'so4', waters: 5, ionTrad: 'Sulfato' },
  { cat: 'Ca', ox: 2, ion: 'so4', waters: 2, ionTrad: 'Sulfato' },
  { cat: 'Mg', ox: 2, ion: 'so4', waters: 7, ionTrad: 'Sulfato' },
  { cat: 'Na', ox: 1, ion: 'co3', waters: 10, ionTrad: 'Carbonato' },
  { cat: 'Co', ox: 2, ion: 'no3', waters: 6, ionTrad: 'Nitrato' },
  { cat: 'Fe', ox: 2, ion: 'so4', waters: 7, ionTrad: 'Sulfato' },
  { cat: 'Ba', ox: 2, ion: 'oh', waters: 8, ionTrad: 'Hidróxido' },
];

function buildProceduralOxoacid(symbol: string, ox: number): CompoundAST {
  const specs: Record<string, { f: string; sys: string; st: string; tr: string }> = {
    'Cl:1': { f: 'HClO', sys: 'Oxidoclorato de hidrógeno', st: 'Ácido oxoclórico (I)', tr: 'Ácido hipocloroso' },
    'Cl:3': { f: 'HClO2', sys: 'Dioxidoclorato de hidrógeno', st: 'Ácido dioxoclórico (III)', tr: 'Ácido cloroso' },
    'Cl:5': { f: 'HClO3', sys: 'Trioxidoclorato de hidrógeno', st: 'Ácido trioxoclórico (V)', tr: 'Ácido clórico' },
    'Cl:7': { f: 'HClO4', sys: 'Tetraoxidoclorato de hidrógeno', st: 'Ácido tetraoxoclórico (VII)', tr: 'Ácido perclórico' },
    'Br:5': { f: 'HBrO3', sys: 'Trioxidobromato de hidrógeno', st: 'Ácido trioxobrómico (V)', tr: 'Ácido brómico' },
    'I:5': { f: 'HIO3', sys: 'Trioxidoyodato de hidrógeno', st: 'Ácido trioxoyódico (V)', tr: 'Ácido yódico' },
    'S:4': { f: 'H2SO3', sys: 'Trioxidosulfato de dihidrógeno', st: 'Ácido trioxosulfúrico (IV)', tr: 'Ácido sulfuroso' },
    'S:6': { f: 'H2SO4', sys: 'Tetraoxidosulfato de dihidrógeno', st: 'Ácido tetraoxosulfúrico (VI)', tr: 'Ácido sulfúrico' },
    'N:3': { f: 'HNO2', sys: 'Dioxidonitrato de hidrógeno', st: 'Ácido dioxonítrico (III)', tr: 'Ácido nitroso' },
    'N:5': { f: 'HNO3', sys: 'Trioxidonitrato de hidrógeno', st: 'Ácido trioxonítrico (V)', tr: 'Ácido nítrico' },
    'C:4': { f: 'H2CO3', sys: 'Trioxidocarbonato de dihidrógeno', st: 'Ácido trioxocarbónico (IV)', tr: 'Ácido carbónico' },
  };
  const key = `${symbol}:${ox}`;
  const found = specs[key];
  if (found) {
    return buildOxoacidAST({
      plainFormula: found.f,
      family: 'oxoacid',
      centralSymbol: symbol,
      centralOxidation: ox,
      systematic: found.sys,
      stock: found.st,
      traditional: found.tr,
      steps: [
        `El átomo central ${symbol} actúa con estado de oxidación +${ox}.`,
        `Se asigna el sufijo tradicional correspondiente (${formatAcidicNonMetalAdjective(symbol, ox)}) → ${found.tr}.`,
      ],
      difficulty: 2,
    });
  }
  return KNOWN_COMPOUND_BUILDERS.H2SO4();
}

function deterministicPick<T>(arr: readonly T[], rngVal: number): T {
  return arr[Math.abs(rngVal) % arr.length];
}

function nextInt(state: { s: number }): number {
  state.s = (state.s * 1664525 + 1013904223) >>> 0;
  return state.s;
}

const ALL_FAMILIES: readonly CompoundFamily[] = [
  'oxide_basic', 'oxide_acid', 'peroxide', 'superoxide', 'hydride_metal',
  'hydracid', 'hydride_volatile', 'binary_salt', 'binary_nonmetal', 'hydroxide',
  'oxoacid', 'oxoacid_special', 'polyoxoacid', 'oxosalt', 'acid_salt',
  'basic_salt', 'double_salt', 'hydrate', 'thio_compound', 'peroxo_acid',
  'oxide_neutral', 'oxygen_fluoride',
];

const ERROR_TAG_FAMILY_BOOST: Partial<Record<ErrorTag, CompoundFamily[]>> = {
  peroxide_simplified: ['peroxide', 'superoxide'],
  oxygen_fluoride_as_oxide: ['oxygen_fluoride'],
  hydracid_state_confusion: ['hydracid'],
  meta_piro_orto_confusion: ['oxoacid_special'],
  missing_hydrate_prefix: ['hydrate'],
  acid_salt_prefix_error: ['acid_salt'],
  missing_parentheses: ['hydroxide', 'oxosalt'],
  mono_prefix_error: ['hydroxide', 'oxosalt'],
  missing_latin_root: ['oxide_basic', 'hydroxide', 'binary_salt', 'oxosalt'],
  case_sensitivity_error: ['oxide_basic', 'oxide_neutral'],
  stock_redundant_roman: ['oxide_basic', 'hydroxide', 'binary_salt', 'oxosalt'],
};

const LATIN_ROOT_METALS = [
  ['Fe', 2], ['Fe', 3], ['Cu', 1], ['Cu', 2], ['Au', 1], ['Au', 3], ['Pb', 2], ['Pb', 4], ['Sn', 2], ['Sn', 4],
] as const;

const FIXED_VALENCE_COMMON_METALS = [
  ['Na', 1], ['K', 1], ['Ca', 2], ['Mg', 2], ['Al', 3], ['Zn', 2], ['Ag', 1],
] as const;

const COBALT_STATES = [['Co', 2], ['Co', 3]] as const;

/**
 * Genera de forma determinista un compuesto químico `CompoundAST` conforme a la configuración dada.
 */
export function generateCompound(config: GeneratorConfig = {}, seed = 2026): CompoundAST {
  const mixedSeed = hashSeed(`${seed}-${config.families?.join(',') || 'all'}-${config.focusElement || ''}`);
  const rng = { s: (mixedSeed ^ 0x9e3779b9) >>> 0 || 1 };
  const excludedSet =
    config.excludePlainFormulas && config.excludePlainFormulas.length > 0
      ? new Set(config.excludePlainFormulas)
      : null;

  // Si se pide una excepción concreta, priorizar sus familias asociadas
  let allowedFamilies: CompoundFamily[] = config.families && config.families.length > 0
    ? [...config.families]
    : [...ALL_FAMILIES];

  if (config.focusExceptionId) {
    const rule = EXCEPTIONS_REGISTRY.find((r) => r.id === config.focusExceptionId);
    if (rule) {
      allowedFamilies = [...rule.practiceFamilies];
    }
  }

  if (config.includeExceptions === false) {
    allowedFamilies = allowedFamilies.filter(
      (f) => f !== 'peroxide' && f !== 'superoxide' && f !== 'oxygen_fluoride' && f !== 'oxide_neutral'
    );
    if (allowedFamilies.length === 0) allowedFamilies = ['oxide_basic', 'hydroxide', 'oxosalt'];
  }

  // Combinar ponderación adaptativa por familia (`weaknessWeights`) y por `error_tag` (`weakErrorTags`)
  const combinedWeights: Record<string, number> = { ...(config.weaknessWeights ?? {}) };
  if (config.weakErrorTags) {
    for (const [tag, rawBoost] of Object.entries(config.weakErrorTags)) {
      const boost = Math.max(1, Math.min(5, Math.round(rawBoost ?? 0)));
      const targetFamilies = ERROR_TAG_FAMILY_BOOST[tag as ErrorTag];
      if (!targetFamilies || boost <= 0) continue;
      for (const fam of targetFamilies) {
        combinedWeights[fam] = Math.min(8, (combinedWeights[fam] ?? 1) + boost);
      }
    }
  }

  let chosenFamily: CompoundFamily;
  if (Object.keys(combinedWeights).length > 0) {
    const weightedPool: CompoundFamily[] = [];
    for (const fam of allowedFamilies) {
      const w = Math.max(1, Math.min(8, Math.round(combinedWeights[fam] ?? 1)));
      for (let k = 0; k < w; k += 1) weightedPool.push(fam);
    }
    chosenFamily = deterministicPick(weightedPool, nextInt(rng));
  } else {
    chosenFamily = deterministicPick(allowedFamilies, nextInt(rng));
  }

  // Si se enfoca un elemento puntual (ej. desde la Tabla Periódica) o un errorTag específico de catión
  const focusSym = config.focusElement;
  const pickMetal = (): [string, number] => {
    if (focusSym) {
      const el = getElementSpec(focusSym);
      const pos = el?.oxidationStates.filter((o) => o.value > 0 && o.role !== 'acidic') || [];
      if (pos.length > 0) {
        const picked = deterministicPick(pos, nextInt(rng));
        return [focusSym, picked.value];
      }
    }
    if (config.weakErrorTags?.missing_latin_root && nextInt(rng) % 10 < 7) {
      const lm = deterministicPick(LATIN_ROOT_METALS, nextInt(rng));
      return [lm[0], lm[1]];
    }
    if (config.weakErrorTags?.stock_redundant_roman && nextInt(rng) % 10 < 7) {
      const fm = deterministicPick(FIXED_VALENCE_COMMON_METALS, nextInt(rng));
      return [fm[0], fm[1]];
    }
    if (config.weakErrorTags?.case_sensitivity_error && nextInt(rng) % 10 < 7) {
      const co = deterministicPick(COBALT_STATES, nextInt(rng));
      return [co[0], co[1]];
    }
    const m = deterministicPick(METALS_BASIC, nextInt(rng));
    return [m[0], m[1]];
  };

  let fallbackCandidate: CompoundAST | null = null;
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const fam = attempt === 0 ? chosenFamily : deterministicPick(allowedFamilies, nextInt(rng));
    let candidate: CompoundAST;

    switch (fam) {
      case 'oxide_basic': {
        const [sym, ox] = pickMetal();
        candidate = buildBinaryOxideAST(sym, ox, 'oxide_basic');
        break;
      }
      case 'oxide_acid': {
        const nm = deterministicPick(NON_METALS_ACID, nextInt(rng));
        candidate = buildBinaryOxideAST(nm[0], nm[1], 'oxide_acid');
        break;
      }
      case 'oxide_neutral': {
        candidate = deterministicPick(
          [
            KNOWN_COMPOUND_BUILDERS.CO(),
            KNOWN_COMPOUND_BUILDERS.NO(),
            KNOWN_COMPOUND_BUILDERS.N2O(),
            KNOWN_COMPOUND_BUILDERS.NO2(),
          ],
          nextInt(rng)
        );
        break;
      }
      case 'peroxide': {
        const perMetals = [['H', 1], ['Li', 1], ['Na', 1], ['K', 1], ['Ba', 2], ['Ca', 2], ['Mg', 2]] as const;
        const p = deterministicPick(perMetals, nextInt(rng));
        candidate = buildPeroxideOrSuperoxideAST(p[0], p[1], 'peroxide');
        break;
      }
      case 'superoxide': {
        const supMetals = [['K', 1], ['Na', 1], ['Li', 1], ['Ba', 2], ['Ca', 2]] as const;
        const p = deterministicPick(supMetals, nextInt(rng));
        candidate = buildPeroxideOrSuperoxideAST(p[0], p[1], 'superoxide');
        break;
      }
      case 'oxygen_fluoride': {
        candidate = nextInt(rng) % 2 === 0 ? buildOxygenFluorideAST(1, 2) : buildOxygenFluorideAST(2, 2);
        break;
      }
      case 'hydride_metal': {
        const hMetals = [['Li', 1], ['Na', 1], ['K', 1], ['Ca', 2], ['Mg', 2], ['Al', 3], ['Fe', 2], ['Fe', 3]] as const;
        const p = deterministicPick(hMetals, nextInt(rng));
        candidate = buildHydrideAST(p[0], p[1], 'hydride_metal');
        break;
      }
      case 'hydride_volatile': {
        const volSpecs = [
          KNOWN_COMPOUND_BUILDERS.NH3(),
          KNOWN_COMPOUND_BUILDERS.PH3(),
          KNOWN_COMPOUND_BUILDERS.CH4(),
          buildHydrideAST('Si', -4, 'hydride_volatile'),
          buildHydrideAST('As', -3, 'hydride_volatile'),
          buildHydrideAST('Sb', -3, 'hydride_volatile'),
          buildHydrideAST('B', 3, 'hydride_volatile'),
        ];
        candidate = deterministicPick(volSpecs, nextInt(rng));
        break;
      }
      case 'hydracid': {
        const nm = deterministicPick(['F', 'Cl', 'Br', 'I', 'S', 'Se', 'Te'] as const, nextInt(rng));
        const st = nextInt(rng) % 2 === 0 ? 'g' : 'ac';
        candidate = buildHydracidAST(nm, st);
        break;
      }
      case 'binary_salt': {
        const [cat, ox] = pickMetal();
        const an = deterministicPick(HALIDES_AND_CHALCOGENS, nextInt(rng));
        candidate = buildBinarySaltAST(cat, ox, an[0], an[1], false);
        break;
      }
      case 'binary_nonmetal': {
        const nmPairs: Array<[string, number, string, number]> = [
          ['C', 4, 'Cl', 1], ['P', 3, 'Cl', 1], ['P', 5, 'Cl', 1], ['S', 6, 'F', 1], ['B', 3, 'F', 1], ['Si', 4, 'Cl', 1],
        ];
        const p = deterministicPick(nmPairs, nextInt(rng));
        candidate = buildBinarySaltAST(p[0], p[1], p[2], p[3], true);
        break;
      }
      case 'hydroxide': {
        const [cat, ox] = pickMetal();
        candidate = buildHydroxideAST(cat, ox);
        break;
      }
      case 'oxoacid': {
        const oxoPairs = [
          ['Cl', 1], ['Cl', 3], ['Cl', 5], ['Cl', 7],
          ['S', 4], ['S', 6], ['N', 3], ['N', 5], ['C', 4], ['Br', 5], ['I', 5],
        ] as const;
        const p = deterministicPick(oxoPairs, nextInt(rng));
        candidate = buildProceduralOxoacid(p[0], p[1]);
        break;
      }
      case 'oxoacid_special': {
        const specials = [
          KNOWN_COMPOUND_BUILDERS.H3PO4(),
          KNOWN_COMPOUND_BUILDERS.HPO3(),
          KNOWN_COMPOUND_BUILDERS.H4P2O7(),
          buildOxoacidAST({
            plainFormula: 'H3AsO4',
            family: 'oxoacid_special',
            centralSymbol: 'As',
            centralOxidation: 5,
            systematic: 'Tetraoxidoarsenato de trihidrógeno',
            stock: 'Ácido tetraoxoarsénico (V)',
            traditional: 'Ácido ortoarsénico',
            acceptedAliases: ['ácido arsénico', 'acido arsenico', 'ácido ortoarsénico'],
            steps: ['As₂O₅ + 3 H₂O → H₆As₂O₈ → H₃AsO₄ (forma orto; se abrevia como ácido arsénico).'],
            difficulty: 3,
          }),
          buildOxoacidAST({
            plainFormula: 'HAsO3',
            family: 'oxoacid_special',
            centralSymbol: 'As',
            centralOxidation: 5,
            systematic: 'Trioxidoarsenato de hidrógeno',
            stock: 'Ácido trioxoarsénico (V)',
            traditional: 'Ácido metaarsénico',
            acceptedAliases: ['ácido metaarsénico'],
            steps: ['As₂O₅ + 1 H₂O → H₂As₂O₆ → HAsO₃ (forma meta del arsénico +5).'],
            difficulty: 3,
          }),
          buildOxoacidAST({
            plainFormula: 'H4As2O7',
            family: 'oxoacid_special',
            centralSymbol: 'As',
            centralOxidation: 5,
            systematic: 'Heptaoxidodiarsenato de tetrahidrógeno',
            stock: 'Ácido heptaoxodiarsénico (V)',
            traditional: 'Ácido piroarsénico',
            acceptedAliases: ['ácido diarsénico', 'ácido piroarsénico'],
            steps: ['As₂O₅ + 2 H₂O → H₄As₂O₇ (forma piro-/di- del arsénico +5).'],
            difficulty: 3,
          }),
          buildOxoacidAST({
            plainFormula: 'H3SbO4',
            family: 'oxoacid_special',
            centralSymbol: 'Sb',
            centralOxidation: 5,
            systematic: 'Tetraoxidoantimoniato de trihidrógeno',
            stock: 'Ácido tetraoxoantimónico (V)',
            traditional: 'Ácido ortoantimónico',
            acceptedAliases: ['ácido antimónico', 'acido antimonico', 'ácido ortoantimónico'],
            steps: ['Sb₂O₅ + 3 H₂O → H₆Sb₂O₈ → H₃SbO₄ (forma orto del antimonio +5).'],
            difficulty: 3,
          }),
          buildOxoacidAST({
            plainFormula: 'H4SiO4',
            family: 'oxoacid_special',
            centralSymbol: 'Si',
            centralOxidation: 4,
            systematic: 'Tetraoxidosilicato de tetrahidrógeno',
            stock: 'Ácido tetraoxosilícico (IV)',
            traditional: 'Ácido ortosilícico',
            acceptedAliases: ['ácido ortosilícico'],
            steps: ['SiO₂ + 2 H₂O → H₄SiO₄ (forma orto del silicio +4).'],
            difficulty: 3,
          }),
          buildOxoacidAST({
            plainFormula: 'H2SiO3',
            family: 'oxoacid_special',
            centralSymbol: 'Si',
            centralOxidation: 4,
            systematic: 'Trioxidosilicato de dihidrógeno',
            stock: 'Ácido trioxosilícico (IV)',
            traditional: 'Ácido metasilícico',
            acceptedAliases: ['ácido metasilícico'],
            steps: ['SiO₂ + 1 H₂O → H₂SiO₃ (forma meta del silicio +4).'],
            difficulty: 3,
          }),
          buildOxoacidAST({
            plainFormula: 'HBO2',
            family: 'oxoacid_special',
            centralSymbol: 'B',
            centralOxidation: 3,
            systematic: 'Dioxidoborato de hidrógeno',
            stock: 'Ácido dioxobórico (III)',
            traditional: 'Ácido metabórico',
            acceptedAliases: ['ácido metabórico'],
            steps: ['B₂O₃ + 1 H₂O → H₂B₂O₄ → HBO₂ (forma meta del boro +3).'],
            difficulty: 3,
          }),
          buildOxoacidAST({
            plainFormula: 'H3BO3',
            family: 'oxoacid_special',
            centralSymbol: 'B',
            centralOxidation: 3,
            systematic: 'Trioxidoborato de trihidrógeno',
            stock: 'Ácido trioxobórico (III)',
            traditional: 'Ácido ortobórico',
            acceptedAliases: ['ácido bórico', 'acido borico'],
            steps: ['B₂O₃ + 3 H₂O → H₆B₂O₆ → H₃BO₃ (forma orto; "orto-" suele omitirse como ácido bórico).'],
            difficulty: 3,
          }),
        ];
        candidate = deterministicPick(specials, nextInt(rng));
        break;
      }
      case 'polyoxoacid': {
        const polySpecs = [
          KNOWN_COMPOUND_BUILDERS.H2Cr2O7(),
          KNOWN_COMPOUND_BUILDERS.H2S2O7(),
          buildOxoacidAST({
            plainFormula: 'H2S3O10',
            family: 'polyoxoacid',
            centralSymbol: 'S',
            centralOxidation: 6,
            systematic: 'Decaoxidotrisulfato de dihidrógeno',
            stock: 'Ácido decaoxotrisulfúrico (VI)',
            traditional: 'Ácido trisulfúrico',
            acceptedAliases: ['ácido trisulfúrico'],
            steps: ['3 SO₃ + H₂O → H₂S₃O₁₀ (polioxácido trímero de azufre +6).'],
            difficulty: 4,
          }),
          buildOxoacidAST({
            plainFormula: 'H2B4O7',
            family: 'polyoxoacid',
            centralSymbol: 'B',
            centralOxidation: 3,
            systematic: 'Heptaoxidotetraborato de dihidrógeno',
            stock: 'Ácido heptaoxotetrabórico (III)',
            traditional: 'Ácido tetrabórico',
            acceptedAliases: ['ácido tetrabórico'],
            steps: ['2 B₂O₃ + H₂O → H₂B₄O₇ (condensación tetramérica del boro +3; origina el bórax).'],
            difficulty: 4,
          }),
        ];
        candidate = deterministicPick(polySpecs, nextInt(rng));
        break;
      }
      case 'oxosalt': {
        const [cat, ox] = pickMetal();
        const ionId = deterministicPick(OXO_ION_IDS, nextInt(rng));
        candidate = buildOxosaltOrAcidSaltAST(cat, ox, ionId);
        break;
      }
      case 'acid_salt': {
        const [cat, ox] = pickMetal();
        const ionId = deterministicPick(ACID_SALT_ION_IDS, nextInt(rng));
        candidate = buildOxosaltOrAcidSaltAST(cat, ox, ionId);
        break;
      }
      case 'basic_salt': {
        const bSalts = [
          KNOWN_COMPOUND_BUILDERS['Cu(OH)Cl'](),
          buildQuaternarySpecialAST({
            plainFormula: 'Mg(OH)NO3',
            family: 'basic_salt',
            cationSymbols: ['Mg'],
            oxidationBySymbol: { Mg: 2, O: -2, H: 1, N: 5 },
            systematic: 'Hidróxido nitrato de magnesio',
            stock: 'Hidroxinitrato de magnesio',
            traditional: 'Nitrato básico de magnesio',
            steps: ['Mg²⁺ (+2) + OH⁻ (-1) + NO₃⁻ (-1) = carga neta 0 → Mg(OH)NO₃.'],
            difficulty: 4,
          }),
          buildQuaternarySpecialAST({
            plainFormula: 'Ca(OH)Cl',
            family: 'basic_salt',
            cationSymbols: ['Ca'],
            oxidationBySymbol: { Ca: 2, O: -2, H: 1, Cl: -1 },
            systematic: 'Cloruro hidróxido de calcio',
            stock: 'Hidroxicloruro de calcio',
            traditional: 'Cloruro básico de calcio',
            steps: ['Ca²⁺ (+2) + OH⁻ (-1) + Cl⁻ (-1) = 0 → Ca(OH)Cl.'],
            difficulty: 4,
          }),
        ];
        candidate = deterministicPick(bSalts, nextInt(rng));
        break;
      }
      case 'double_salt': {
        const dSalts = [
          KNOWN_COMPOUND_BUILDERS['KAl(SO4)2'](),
          buildQuaternarySpecialAST({
            plainFormula: 'KNaSO4',
            family: 'double_salt',
            cationSymbols: ['K', 'Na'],
            oxidationBySymbol: { K: 1, Na: 1, S: 6, O: -2 },
            systematic: 'Tetraoxidosulfato de potasio y sodio',
            stock: 'Sulfato doble de potasio y sodio',
            traditional: 'Sulfato de potasio y sodio',
            steps: ['K⁺ (+1) + Na⁺ (+1) = +2; equilibra 1 ion SO₄²⁻ (-2) → KNaSO₄.'],
            difficulty: 4,
          }),
          buildQuaternarySpecialAST({
            plainFormula: 'KNaCO3',
            family: 'double_salt',
            cationSymbols: ['K', 'Na'],
            oxidationBySymbol: { K: 1, Na: 1, C: 4, O: -2 },
            systematic: 'Trioxidocarbonato de potasio y sodio',
            stock: 'Carbonato doble de potasio y sodio',
            traditional: 'Carbonato de potasio y sodio',
            steps: ['K⁺ (+1) + Na⁺ (+1) = +2; equilibra 1 ion CO₃²⁻ (-2) → KNaCO₃.'],
            difficulty: 4,
          }),
        ];
        candidate = deterministicPick(dSalts, nextInt(rng));
        break;
      }
      case 'hydrate': {
        const h = deterministicPick(HYDRATE_PAIRS, nextInt(rng));
        const anhydrous =
          h.ion === 'oh'
            ? buildHydroxideAST(h.cat, h.ox)
            : buildOxosaltOrAcidSaltAST(h.cat, h.ox, h.ion);
        const waterWord = GREEK_PREFIXES[h.waters] || `${h.waters}-`;
        const hydrateSuffix = `${waterWord}hidratado`;
        const plain = `${anhydrous.plainFormula}·${h.waters}H2O`;
        candidate = buildQuaternarySpecialAST({
          plainFormula: plain,
          family: 'hydrate',
          cationSymbols: [h.cat],
          oxidationBySymbol: { [h.cat]: h.ox, S: 6, C: 4, N: 5, O: -2, H: 1 },
          systematic: `${anhydrous.names.systematic} ${hydrateSuffix}`,
          stock: `${anhydrous.names.stock} ${hydrateSuffix}`,
          traditional: `${anhydrous.names.traditional || anhydrous.names.stock} ${hydrateSuffix}`,
          steps: [
            `Construimos la sal base neutra: ${anhydrous.plainFormula} (${anhydrous.names.stock}).`,
            `Añadimos ${h.waters} moléculas de agua de cristalización (·${h.waters}H₂O) con el sufijo "${hydrateSuffix}".`,
          ],
          difficulty: 3,
          hydrateWaterCount: h.waters,
        });
        break;
      }
      case 'thio_compound': {
        candidate = nextInt(rng) % 2 === 0 ? KNOWN_COMPOUND_BUILDERS.H2S2O3() : KNOWN_COMPOUND_BUILDERS.Na2S2O3();
        break;
      }
      case 'peroxo_acid': {
        candidate =
          nextInt(rng) % 2 === 0
            ? KNOWN_COMPOUND_BUILDERS.H2SO5()
            : buildOxoacidAST({
                plainFormula: 'H2S2O8',
                family: 'peroxo_acid',
                centralSymbol: 'S',
                centralOxidation: 6,
                systematic: 'Hexaoxidoperoxodisulfato de dihidrógeno',
                stock: 'Ácido hexaoxoperoxodisulfúrico (VI)',
                traditional: 'Ácido peroxodisulfúrico',
                acceptedAliases: ['ácido peroxodisulfúrico'],
                steps: ['Dos unidades HSO₄⁻ enlazadas por puente peroxo (–O–O–) → H₂S₂O₈.'],
                difficulty: 4,
              });
        break;
      }
    }

    if (!fallbackCandidate) fallbackCandidate = candidate;
    if (excludedSet && excludedSet.has(candidate.plainFormula) && attempt < 15) {
      continue;
    }

    if (
      config.difficulty &&
      config.difficulty !== 'all' &&
      candidate.difficulty !== config.difficulty &&
      attempt < 10
    ) {
      continue;
    }
    return candidate;
  }

  return fallbackCandidate ?? KNOWN_COMPOUND_BUILDERS['Fe2(SO4)3']();
}

/**
 * Genera un lote único de compuestos sin repetir fórmulas planas.
 */
export function generateCompoundBatch(
  config: GeneratorConfig = {},
  count = 10,
  seed = 2026
): CompoundAST[] {
  const seen = new Set<string>();
  const batch: CompoundAST[] = [];
  let cursor = hashSeed(`${seed}-${JSON.stringify(config.families || [])}-${config.focusElement || ''}`);

  for (let i = 0; i < count * 8 && batch.length < count; i += 1) {
    cursor = (cursor + 7919) >>> 0;
    const ast = generateCompound(config, cursor);
    if (!seen.has(ast.plainFormula)) {
      seen.add(ast.plainFormula);
      batch.push(ast);
    }
  }
  return batch;
}

export function getIonTraditionalLabel(ion: PolyatomicIonSpec, cationSym: string, cationOx: number): string {
  return `${capitalize(ion.traditionalName)} ${formatTraditionalCationAdjective(cationSym, cationOx)}`;
}

export function serializeFormulaAST(tokens: readonly FormulaToken[]): string {
  return serializeTokensToPlain(tokens);
}
