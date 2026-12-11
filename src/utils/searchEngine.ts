const MAX_SEARCH_LENGTH = 140;
const MAX_QUERY_TOKENS = 8;
const MAX_EXPANDED_TERMS = 14;

export function normalizeSearchTerm(value: string): string {
  return value
    .slice(0, MAX_SEARCH_LENGTH * 2)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Curated Volkswagen Purchasing (M-BZ) trilingual domain synonyms and abbreviations.
 * Each array represents terms that refer to the same operational intent across ES / EN / DE.
 */
const VW_PROCUREMENT_SYNONYM_CLUSTERS: readonly (readonly string[])[] = [
  ['rfq', 'rfi', 'rfp', 'cotizacion', 'cotizaciones', 'licitacion', 'licitaciones', 'quote', 'quotes', 'quotation', 'ausschreibung', 'angebot', 'angebote'],
  ['cbd', 'cost breakdown', 'desglose de costos', 'estructura de costos', 'kostenaufschlusselung', 'costo unitario', 'piece cost', 'stuckkosten'],
  ['vob', 'csc', 'comite', 'nominacion', 'nomination', 'vergabe', 'vergabegremium', 'sourcing committee', 'gremium'],
  ['incoterms', 'incoterm', 'fob', 'cif', 'ddp', 'exw', 'fca', 'dap', 'flete', 'logistica', 'freight', 'fracht'],
  ['cxp', 'ap', 'accounts payable', 'cuentas por pagar', 'kreditoren', 'kreditorenbuchhaltung', 'factura bloqueada', 'facturas bloqueadas', 'blocked invoice', 'rechnungssperre', 'factura', 'facturas', 'invoice', 'invoices', 'rechnung'],
  ['fx', 'tipo de cambio', 'divisa', 'divisas', 'moneda', 'currency', 'exchange rate', 'wechselkurs', 'wahrung', 'usd', 'eur', 'mxn', 'banda cambiaria'],
  ['bom', 'bill of materials', 'pieza', 'piezas', 'numero de parte', 'numeros de parte', 'part number', 'part numbers', 'teilenummer', 'teile', 'refacciones', 'postventa', 'aftersales', 'ersatzteile', 'duplicados', 'homologacion', 'stuckliste'],
  ['tooling', 'herramental', 'herramentales', 'molde', 'moldes', 'troquel', 'werkzeug', 'werkzeuge'],
  ['enas', 'plano', 'planos', 'drawing', 'drawings', 'zeichnung', 'zeichnungen', 'cad', 'carpeta tecnica', 'permisos'],
  ['pop', 'sop', 'procedimiento', 'normativa', 'politica', 'lineamiento', 'gobierno', 'governance', 'richtlinie', 'compliance', 'popeye', 'single source'],
  ['minuta', 'minutas', 'acta', 'actas', 'transcripcion', 'transcripciones', 'teams', 'reunion', 'reuniones', 'meeting', 'meetings', 'protokoll', 'transkript'],
  ['presentacion', 'presentaciones', 'ppt', 'powerpoint', 'deck', 'decks', 'slide', 'slides', 'diapositiva', 'lamina', 'folie', 'folien'],
  ['excel', 'tabla', 'tablas', 'spreadsheet', 'pivot', 'tabla dinamica', 'xlookup', 'vlookup', 'buscarv', 'formula', 'formulas', 'csv', 'matriz'],
  ['correo', 'correos', 'email', 'emails', 'mail', 'e-mail', 'inbox', 'bandeja'],
  ['urgente', 'urgentes', 'escalamiento', 'escalacion', 'escalation', 'dringend', 'critico', 'critical'],
  ['reclutador', 'reclutamiento', 'cv', 'entrevista', 'vacante', 'candidato', 'talento', 'recruiter', 'hiring', 'lebenslauf', 'recruiting'],
  ['grammar', 'gramatica', 'ortografia', 'spelling', 'traduccion', 'translate', 'ubersetzung', 'rechtschreibung', 'estilo'],
  ['contrato', 'contratos', 'contract', 'contracts', 'rahmenvertrag', 'vertrag', 'clausula', 'clause', 'negociacion', 'negotiation', 'verhandlung'],
  ['aluminio', 'aluminum', 'acero', 'steel', 'resina', 'resin', 'inflacion', 'inflation', 'materia prima', 'raw material', 'rohstoff'],
];

const SYNONYM_LOOKUP = new Map<string, readonly string[]>();
for (const cluster of VW_PROCUREMENT_SYNONYM_CLUSTERS) {
  for (const term of cluster) {
    const norm = normalizeSearchTerm(term);
    if (norm) {
      SYNONYM_LOOKUP.set(norm, cluster);
    }
  }
}

export function expandSearchTerms(rawQuery: string): string[] {
  const norm = normalizeSearchTerm(rawQuery).slice(0, MAX_SEARCH_LENGTH);
  if (!norm) return [];

  const results = new Set<string>([norm]);

  // Phrase-level synonym lookup (e.g., "factura bloqueada", "tipo de cambio", "cost breakdown")
  const phraseCluster = SYNONYM_LOOKUP.get(norm);
  if (phraseCluster) {
    for (const alias of phraseCluster) {
      results.add(alias);
      if (results.size >= MAX_EXPANDED_TERMS) break;
    }
  }

  // Token-level synonym expansion
  const tokens = norm.split(/[^a-z0-9]+/).filter(Boolean).slice(0, MAX_QUERY_TOKENS);
  for (const token of tokens) {
    const cluster = SYNONYM_LOOKUP.get(token);
    if (!cluster) continue;
    for (const alias of cluster) {
      results.add(alias);
      if (results.size >= MAX_EXPANDED_TERMS) break;
    }
    if (results.size >= MAX_EXPANDED_TERMS) break;
  }

  return Array.from(results);
}

/**
 * Bounded Damerau-Levenshtein distance with early cutoff.
 * Rejects length differences exceeding maxDist in O(1) to keep client search fast and immune to ReDoS.
 */
export function boundedDamerauDistance(
  source: string,
  target: string,
  maxDist: number
): number {
  if (source === target) return 0;
  const lenA = source.length;
  const lenB = target.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0)
  );
  for (let i = 0; i <= lenA; i += 1) dp[i][0] = i;
  for (let j = 0; j <= lenB; j += 1) dp[0][j] = j;

  for (let i = 1; i <= lenA; i += 1) {
    let rowMin = maxDist + 1;
    const chA = source[i - 1];
    for (let j = 1; j <= lenB; j += 1) {
      const chB = target[j - 1];
      const cost = chA === chB ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        chA === target[j - 2] &&
        source[i - 2] === chB
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }

  return dp[lenA][lenB];
}

function tokenizeWords(text: string): string[] {
  return text.split(/[^a-z0-9]+/).filter((w) => w.length >= 2);
}

function fuzzyMatchWordList(queryToken: string, candidateWords: string[]): boolean {
  if (queryToken.length < 4) return false;
  const maxDist = queryToken.length >= 7 ? 2 : 1;
  for (const word of candidateWords) {
    if (word.length < 3) continue;
    if (word.includes(queryToken)) return true;
    if (boundedDamerauDistance(queryToken, word, maxDist) <= maxDist) {
      return true;
    }
  }
  return false;
}

export interface SearchableEntryBuckets {
  code?: string;
  primaryTitles: string[];
  secondaryKeywords: string[];
  bodyFields: string[];
}

/**
 * Unified ranking scorer supporting:
 * 1) Exact code & literal ES/EN/DE substring hits
 * 2) Multi-word literal intersection
 * 3) Curated VW Procurement synonym/abbreviation expansion
 * 4) Bounded typo tolerance on query tokens >= 4 chars
 */
export function scoreCatalogEntry(
  rawQuery: string,
  buckets: SearchableEntryBuckets
): number {
  const q = normalizeSearchTerm(rawQuery).slice(0, MAX_SEARCH_LENGTH);
  if (!q) return 1;

  const codeNorm = buckets.code ? normalizeSearchTerm(buckets.code) : '';
  const primaryNorm = buckets.primaryTitles.map(normalizeSearchTerm).filter(Boolean);
  const secondaryNorm = buckets.secondaryKeywords.map(normalizeSearchTerm).filter(Boolean);
  const bodyNorm = buckets.bodyFields.map(normalizeSearchTerm).filter(Boolean);

  // Tier 1: Direct literal query match
  if (codeNorm === q || primaryNorm.some((t) => t === q)) return 120;
  if ((codeNorm && codeNorm.includes(q)) || primaryNorm.some((t) => t.startsWith(q))) {
    return 100;
  }
  if (primaryNorm.some((t) => t.includes(q))) return 85;
  if (secondaryNorm.some((k) => k.includes(q))) return 65;
  if (bodyNorm.some((b) => b.includes(q))) return 42;

  const combinedText = `${codeNorm} ${primaryNorm.join(' ')} ${secondaryNorm.join(' ')} ${bodyNorm.join(' ')}`;

  // Tier 2: Whole-phrase synonym lookup (e.g. "factura bloqueada" -> cxp/invoice/factura)
  const phraseAliases = SYNONYM_LOOKUP.get(q);
  if (phraseAliases) {
    for (const alias of phraseAliases) {
      if (primaryNorm.some((t) => t.includes(alias))) return 62;
      if (secondaryNorm.some((k) => k.includes(alias))) return 52;
      if (bodyNorm.some((b) => b.includes(alias))) return 34;
    }
  }

  // Tier 3: Token-level intersection with synonyms and light bounded fuzzy matching
  const queryTokens = tokenizeWords(q).slice(0, MAX_QUERY_TOKENS);
  if (queryTokens.length === 0) return 0;

  // Ignore ultra-short Spanish/English/German filler words when evaluating multi-word queries
  const significantTokens = queryTokens.filter((tok) => tok.length >= 3);
  const effectiveTokens = significantTokens.length > 0 ? significantTokens : queryTokens;

  const candidateWords = Array.from(new Set(tokenizeWords(combinedText)));

  let matchedCount = 0;
  let totalWeight = 0;

  for (const token of effectiveTokens) {
    if (combinedText.includes(token)) {
      matchedCount += 1;
      totalWeight += primaryNorm.some((t) => t.includes(token)) ? 18 : 12;
      continue;
    }

    const tokenCluster = SYNONYM_LOOKUP.get(token);
    let aliasHit = false;
    if (tokenCluster) {
      for (const alias of tokenCluster) {
        if (combinedText.includes(alias)) {
          aliasHit = true;
          break;
        }
      }
    }
    if (aliasHit) {
      matchedCount += 1;
      totalWeight += 10;
      continue;
    }

    if (fuzzyMatchWordList(token, candidateWords)) {
      matchedCount += 1;
      totalWeight += 7;
    }
  }

  if (matchedCount === effectiveTokens.length) {
    return 20 + Math.min(totalWeight, 55);
  }

  // Allow partial multi-word synonym/typo match if >= 2 meaningful tokens matched when query has >= 3 tokens
  if (effectiveTokens.length >= 3 && matchedCount >= Math.ceil(effectiveTokens.length * 0.67)) {
    return 18 + Math.min(totalWeight, 35);
  }

  return 0;
}
