#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const ROOT_DIR = process.cwd();
const DEFAULT_CATALOG_PATH = path.resolve(ROOT_DIR, 'src/data/catalog.json');
const DEFAULT_AGENTS_PATH = path.resolve(ROOT_DIR, 'src/data/agents.json');
const DEFAULT_PROMPTS_PATH = path.resolve(ROOT_DIR, 'src/data/prompts.json');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');

const APPROVED_CORPORATE_HOSTS = [
  'teams.microsoft.com',
  'm365.cloud.microsoft',
  'copilot.microsoft.com',
  'vw.com.mx',
];

const DOMAIN_KEYS = [
  'productivity-collaboration',
  'evaluation-sourcing',
  'knowledge-management',
  'market-intelligence',
  'data-infrastructure',
  'document-systems',
  'negotiation-contracts',
  'cost-analysis',
];

const CATEGORY_KEYS = [
  'create',
  'edit',
  'understand',
  'ask',
  'research-verification',
  'negotiation-research',
  'general',
];

const AGENT_THEMES = [
  'excel-grid',
  'urgent-radar',
  'executive-quill',
  'audio-transcript',
  'grammar-check',
  'parts-scanner',
  'talent-lens',
  'cxp-ledger',
  'fx-analytics',
  'enas-download',
  'popeye-beacon',
  'deck-audit',
];

const PROMPT_THEMES = [
  'data-grid',
  'mail-dispatch',
  'calendar-timeline',
  'deck-slides',
  'market-pulse',
  'strategy-compass',
  'knowledge-brief',
];

const ACCENT_COLORS = ['teal', 'neon', 'lime', 'orchid'];

function isApprovedCorporateHttpsUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || !parsed.hostname) return false;
    const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
    return APPROVED_CORPORATE_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}

const LocalizedTextSchema = z.object({
  es: z.string().trim().min(1),
  en: z.string().trim().min(1),
  de: z.string().trim().min(1),
});

const LocalizedArraySchema = z.object({
  es: z.array(z.string().trim().min(1)).min(1),
  en: z.array(z.string().trim().min(1)).min(1),
  de: z.array(z.string().trim().min(1)).min(1),
});

const AgentSchema = z.object({
  id: z.string().trim().min(1),
  code: z.string().trim().min(1),
  domainKey: z.enum(DOMAIN_KEYS),
  domain: LocalizedTextSchema,
  categoryKey: z.enum(CATEGORY_KEYS),
  category: LocalizedTextSchema,
  title: LocalizedTextSchema,
  shortDescription: LocalizedTextSchema,
  fullDescription: LocalizedTextSchema,
  useCases: LocalizedArraySchema,
  samplePrompts: LocalizedArraySchema,
  license: z.enum(['Copilot 365 (Premium)', 'Copilot Chat']),
  contact: z.string().trim().min(1),
  url: z
    .string()
    .refine((val) => val === val.trim(), {
      message: 'Agent URL must not contain leading or trailing whitespace',
    })
    .refine(isApprovedCorporateHttpsUrl, {
      message: `Agent URL must use https:// and belong to allowlisted hosts (${APPROVED_CORPORATE_HOSTS.join(', ')})`,
    }),
  launcherType: z.enum(['m365', 'teams']),
  imageUrl: z.string().trim().min(1),
  artworkTheme: z.enum(AGENT_THEMES),
  accentColor: z.enum(ACCENT_COLORS),
  keywords: z.array(z.string().trim().min(1)).min(1),
});

const PromptSchema = z.object({
  id: z.string().trim().min(1),
  code: z.string().trim().min(1).optional(),
  title: LocalizedTextSchema,
  category: LocalizedTextSchema,
  categoryRaw: z.string().trim().min(1).optional(),
  domainKey: z.enum(DOMAIN_KEYS),
  recommendedTool: z.enum(['Copilot 365 (Premium)', 'Copilot Chat']),
  complexity: z.enum(['basic', 'intermediate', 'advanced']).optional(),
  promptText: LocalizedTextSchema,
  contextTip: LocalizedTextSchema,
  visualHint: LocalizedTextSchema.optional(),
  artworkTheme: z.enum(PROMPT_THEMES).optional(),
  accentColor: z.enum(ACCENT_COLORS).optional(),
  author: z.string().trim().min(1),
});

const CatalogSchema = z.object({
  version: z.string().trim().min(1),
  updatedAt: z.string().trim().min(1),
  agents: z.array(AgentSchema).min(1),
  prompts: z.array(PromptSchema).min(1),
});

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) rows.push(row);
  }
  return rows;
}

function norm(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function slugify(value, fallbackIdx) {
  const base = norm(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${fallbackIdx + 1}`;
}

function inferDomainKey(raw) {
  const n = norm(raw);
  if (DOMAIN_KEYS.includes(n)) return n;
  if (n.includes('eval') || n.includes('sourcing')) return 'evaluation-sourcing';
  if (n.includes('cost') || n.includes('fx')) return 'cost-analysis';
  if (n.includes('market') || n.includes('intel')) return 'market-intelligence';
  if (n.includes('data') || n.includes('datos') || n.includes('infra')) return 'data-infrastructure';
  if (n.includes('doc') || n.includes('enas') || n.includes('sistem')) return 'document-systems';
  if (n.includes('negoci') || n.includes('contrat')) return 'negotiation-contracts';
  if (n.includes('conoc') || n.includes('know') || n.includes('wissen')) return 'knowledge-management';
  return 'productivity-collaboration';
}

function inferCategoryKey(raw) {
  const n = norm(raw);
  if (CATEGORY_KEYS.includes(n)) return n;
  if (n.includes('creat') || n.includes('crear') || n.includes('erstell')) return 'create';
  if (n.includes('edit') || n.includes('bearb')) return 'edit';
  if (n.includes('understand') || n.includes('entend') || n.includes('versteh')) return 'understand';
  if (n.includes('ask') || n.includes('pregunt') || n.includes('frag')) return 'ask';
  if (n.includes('negoci')) return 'negotiation-research';
  if (n.includes('verif') || n.includes('research') || n.includes('inv')) return 'research-verification';
  return 'general';
}

function inferComplexity(raw) {
  const n = norm(raw);
  if (n === 'advanced' || n === 'avanzado' || n === 'experte' || n === 'strategic') {
    return 'advanced';
  }
  if (n === 'intermediate' || n === 'intermedio' || n === 'fortgeschritten') {
    return 'intermediate';
  }
  return 'basic';
}

function inferLicense(raw) {
  const n = norm(raw);
  return n.includes('premium') || n.includes('365')
    ? 'Copilot 365 (Premium)'
    : 'Copilot Chat';
}

function parseArgs(argv) {
  const opts = {
    catalogPath: DEFAULT_CATALOG_PATH,
    inputPath: null,
    type: 'auto',
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--catalog' && argv[i + 1]) {
      opts.catalogPath = path.resolve(ROOT_DIR, argv[++i]);
    } else if (arg === '--input' && argv[i + 1]) {
      opts.inputPath = path.resolve(ROOT_DIR, argv[++i]);
    } else if (arg === '--type' && argv[i + 1]) {
      opts.type = argv[++i];
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    }
  }
  return opts;
}

function validateCatalog(catalog) {
  const parsed = CatalogSchema.safeParse(catalog);
  if (!parsed.success) {
    console.error('❌ Catalog Zod schema validation failed:');
    for (const issue of parsed.error.issues) {
      console.error(`  - [${issue.path.join('.')}] ${issue.message}`);
    }
    return false;
  }

  const agentIds = new Set();
  const agentCodes = new Set();
  const titleIds = new Map();
  const promptIds = new Set();
  const promptCodes = new Set();
  const extraErrors = [];

  for (const agent of parsed.data.agents) {
    if (agentIds.has(agent.id)) extraErrors.push(`Duplicate agent id: ${agent.id}`);
    agentIds.add(agent.id);

    if (agentCodes.has(agent.code)) extraErrors.push(`Duplicate agent code: ${agent.code}`);
    agentCodes.add(agent.code);

    const parsedUrl = new URL(agent.url);
    const host = parsedUrl.hostname.toLowerCase();
    const expectedLauncher =
      host === 'teams.microsoft.com' || host.endsWith('.teams.microsoft.com')
        ? 'teams'
        : 'm365';
    if (agent.launcherType !== expectedLauncher) {
      extraErrors.push(
        `Launcher mismatch for ${agent.id}: host "${host}" expects "${expectedLauncher}" but found "${agent.launcherType}"`
      );
    }

    const titleId = parsedUrl.searchParams.get('titleId')?.trim();
    if (titleId) {
      if (titleIds.has(titleId)) {
        extraErrors.push(
          `Duplicate titleId "${titleId}" across agents ${titleIds.get(titleId)} and ${agent.id}`
        );
      } else {
        titleIds.set(titleId, agent.id);
      }
    }

    if (agent.imageUrl.includes('..') || agent.imageUrl.startsWith('//')) {
      extraErrors.push(`Unsafe agent imageUrl path: ${agent.imageUrl} (${agent.id})`);
    } else if (agent.imageUrl.startsWith('/assets/')) {
      const localPath = path.join(PUBLIC_DIR, agent.imageUrl.replace(/^\/+/, ''));
      if (!fs.existsSync(localPath)) {
        extraErrors.push(`Missing brand asset in public/: ${agent.imageUrl} (${agent.id})`);
      }
    }
  }

  for (const prompt of parsed.data.prompts) {
    if (promptIds.has(prompt.id)) extraErrors.push(`Duplicate prompt id: ${prompt.id}`);
    promptIds.add(prompt.id);
    if (prompt.code) {
      if (promptCodes.has(prompt.code)) extraErrors.push(`Duplicate prompt code: ${prompt.code}`);
      promptCodes.add(prompt.code);
    }
  }

  if (extraErrors.length > 0) {
    console.error('❌ Catalog integrity checks failed:');
    for (const err of extraErrors) {
      console.error(`  - ${err}`);
    }
    return false;
  }

  return true;
}

function syncCsvIntoCatalog(catalog, csvText, forcedType) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('CSV input must contain a header row and at least one data row.');
  }

  const headers = rows[0].map(norm);
  const col = (...names) => headers.findIndex((h) => names.some((n) => h === n || h.includes(n)));

  const hasUrlCol = col('url', 'enlace', 'link') !== -1;
  const hasPromptBodyCol = col('prompt_es', 'prompttext', 'prompt', 'plantilla') !== -1;
  const targetType =
    forcedType === 'agents' || forcedType === 'prompts'
      ? forcedType
      : hasPromptBodyCol && !hasUrlCol
        ? 'prompts'
        : 'agents';

  const getCell = (row, idx) => (idx >= 0 && row[idx] ? row[idx].trim() : '');

  if (targetType === 'agents') {
    const idIdx = col('id');
    const codeIdx = col('code', 'codigo');
    const titleEsIdx = col('title_es', 'titulo_es', 'title', 'nombre', 'agente');
    const titleEnIdx = col('title_en');
    const titleDeIdx = col('title_de');
    const descEsIdx = col('shortdescription_es', 'short_es', 'description', 'descripcion');
    const descEnIdx = col('shortdescription_en', 'short_en');
    const descDeIdx = col('shortdescription_de', 'short_de');
    const fullEsIdx = col('fulldescription_es', 'full_es');
    const fullEnIdx = col('fulldescription_en', 'full_en');
    const fullDeIdx = col('fulldescription_de', 'full_de');
    const domainIdx = col('domainkey', 'domain', 'dominio');
    const catIdx = col('categorykey', 'category', 'categoria');
    const licIdx = col('license', 'licencia');
    const contactIdx = col('contact', 'contacto', 'owner');
    const urlIdx = col('url', 'enlace', 'link');
    const imgIdx = col('imageurl', 'image', 'imagen');

    const map = new Map(catalog.agents.map((a) => [a.id, a]));
    let addedOrUpdated = 0;

    for (let i = 1; i < rows.length; i += 1) {
      const row = rows[i];
      const titleEs = getCell(row, titleEsIdx);
      if (!titleEs) continue;

      const id = getCell(row, idIdx) || slugify(titleEs, catalog.agents.length + i);
      const existing = map.get(id);
      const rawUrl = getCell(row, urlIdx) || existing?.url || '';
      if (!isApprovedCorporateHttpsUrl(rawUrl)) {
        throw new Error(
          `Row ${i + 1} (${id}) has invalid or unapproved URL: "${rawUrl}". Allowed hosts: ${APPROVED_CORPORATE_HOSTS.join(', ')}`
        );
      }

      const domainKey = inferDomainKey(getCell(row, domainIdx) || existing?.domainKey || 'productivity-collaboration');
      const categoryKey = inferCategoryKey(getCell(row, catIdx) || existing?.categoryKey || 'general');
      const shortEs = getCell(row, descEsIdx) || existing?.shortDescription.es || titleEs;
      const fullEs = getCell(row, fullEsIdx) || existing?.fullDescription.es || shortEs;
      const parsedUrlHost = new URL(rawUrl).hostname.toLowerCase();

      map.set(id, {
        id,
        code: getCell(row, codeIdx) || existing?.code || `AG-${String(map.size + 1).padStart(2, '0')}`,
        domainKey,
        domain: existing?.domain ?? { es: domainKey, en: domainKey, de: domainKey },
        categoryKey,
        category: existing?.category ?? { es: categoryKey, en: categoryKey, de: categoryKey },
        title: {
          es: titleEs,
          en: getCell(row, titleEnIdx) || existing?.title.en || titleEs,
          de: getCell(row, titleDeIdx) || existing?.title.de || titleEs,
        },
        shortDescription: {
          es: shortEs,
          en: getCell(row, descEnIdx) || existing?.shortDescription.en || shortEs,
          de: getCell(row, descDeIdx) || existing?.shortDescription.de || shortEs,
        },
        fullDescription: {
          es: fullEs,
          en: getCell(row, fullEnIdx) || existing?.fullDescription.en || fullEs,
          de: getCell(row, fullDeIdx) || existing?.fullDescription.de || fullEs,
        },
        useCases: existing?.useCases ?? {
          es: [shortEs],
          en: [getCell(row, descEnIdx) || shortEs],
          de: [getCell(row, descDeIdx) || shortEs],
        },
        samplePrompts: existing?.samplePrompts ?? {
          es: [`Ayúdame con ${titleEs}`],
          en: [`Assist me with ${getCell(row, titleEnIdx) || titleEs}`],
          de: [`Unterstütze mich bei ${getCell(row, titleDeIdx) || titleEs}`],
        },
        license: inferLicense(getCell(row, licIdx) || existing?.license || 'Copilot 365 (Premium)'),
        contact: getCell(row, contactIdx) || existing?.contact || 'Equipo M-BZ',
        url: rawUrl,
        launcherType: parsedUrlHost.includes('teams.microsoft.com') ? 'teams' : 'm365',
        imageUrl: getCell(row, imgIdx) || existing?.imageUrl || `/agents/${id}.png`,
        artworkTheme: existing?.artworkTheme ?? AGENT_THEMES[map.size % AGENT_THEMES.length],
        accentColor: existing?.accentColor ?? 'teal',
        keywords: existing?.keywords ?? [titleEs.toLowerCase(), domainKey],
      });
      addedOrUpdated += 1;
    }

    return {
      count: addedOrUpdated,
      type: 'agents',
      catalog: {
        ...catalog,
        updatedAt: new Date().toISOString().slice(0, 10),
        agents: Array.from(map.values()),
      },
    };
  }

  const idIdx = col('id');
  const codeIdx = col('code', 'codigo');
  const titleEsIdx = col('title_es', 'titulo_es', 'title', 'titulo', 'nombre');
  const titleEnIdx = col('title_en');
  const titleDeIdx = col('title_de');
  const promptEsIdx = col('prompt_es', 'prompttext_es', 'prompt', 'plantilla');
  const promptEnIdx = col('prompt_en', 'prompttext_en');
  const promptDeIdx = col('prompt_de', 'prompttext_de');
  const tipEsIdx = col('tip_es', 'contexttip_es', 'tip', 'consejo', 'description', 'descripcion');
  const tipEnIdx = col('tip_en', 'contexttip_en');
  const tipDeIdx = col('tip_de', 'contexttip_de');
  const domainIdx = col('domainkey', 'domain', 'dominio');
  const catIdx = col('category', 'categoria');
  const compIdx = col('complexity', 'complejidad', 'nivel');
  const licIdx = col('recommendedtool', 'license', 'licencia');
  const authorIdx = col('author', 'autor', 'contact');

  const map = new Map(catalog.prompts.map((p) => [p.id, p]));
  let addedOrUpdated = 0;

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const promptEs = getCell(row, promptEsIdx);
    const titleEs = getCell(row, titleEsIdx) || `Prompt ${i}`;
    if (!promptEs) continue;

    const id = getCell(row, idIdx) || `pr-${slugify(titleEs, map.size + i)}`;
    const existing = map.get(id);
    const catEs = getCell(row, catIdx) || existing?.category.es || 'General';
    const tipEs =
      getCell(row, tipEsIdx) ||
      existing?.contextTip.es ||
      'Personaliza las variables resaltadas antes de enviar en Copilot.';

    map.set(id, {
      id,
      code: getCell(row, codeIdx) || existing?.code || `PR-${String(map.size + 1).padStart(3, '0')}`,
      title: {
        es: titleEs,
        en: getCell(row, titleEnIdx) || existing?.title.en || titleEs,
        de: getCell(row, titleDeIdx) || existing?.title.de || titleEs,
      },
      category: existing?.category ?? { es: catEs, en: catEs, de: catEs },
      categoryRaw: catEs,
      domainKey: inferDomainKey(getCell(row, domainIdx) || existing?.domainKey || 'evaluation-sourcing'),
      recommendedTool: inferLicense(getCell(row, licIdx) || existing?.recommendedTool || 'Copilot Chat'),
      complexity: inferComplexity(getCell(row, compIdx) || existing?.complexity || 'basic'),
      promptText: {
        es: promptEs,
        en: getCell(row, promptEnIdx) || existing?.promptText.en || promptEs,
        de: getCell(row, promptDeIdx) || existing?.promptText.de || promptEs,
      },
      contextTip: {
        es: tipEs,
        en: getCell(row, tipEnIdx) || existing?.contextTip.en || tipEs,
        de: getCell(row, tipDeIdx) || existing?.contextTip.de || tipEs,
      },
      artworkTheme: existing?.artworkTheme ?? PROMPT_THEMES[map.size % PROMPT_THEMES.length],
      accentColor: existing?.accentColor ?? 'teal',
      author: getCell(row, authorIdx) || existing?.author || 'Equipo M-BZ',
    });
    addedOrUpdated += 1;
  }

  return {
    count: addedOrUpdated,
    type: 'prompts',
    catalog: {
      ...catalog,
      updatedAt: new Date().toISOString().slice(0, 10),
      prompts: Array.from(map.values()),
    },
  };
}

function writeSyncedCatalogFiles(catalog, catalogPath) {
  const formattedCatalog = `${JSON.stringify(catalog, null, 2)}\n`;
  fs.writeFileSync(catalogPath, formattedCatalog, 'utf8');

  if (path.resolve(catalogPath) === DEFAULT_CATALOG_PATH) {
    const agentsFile = {
      version: catalog.version,
      updatedAt: catalog.updatedAt,
      promptCount: catalog.prompts.length,
      agents: catalog.agents,
    };
    const promptsFile = {
      version: catalog.version,
      updatedAt: catalog.updatedAt,
      prompts: catalog.prompts,
    };
    fs.writeFileSync(DEFAULT_AGENTS_PATH, `${JSON.stringify(agentsFile, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PROMPTS_PATH, `${JSON.stringify(promptsFile, null, 2)}\n`, 'utf8');
  }
}

function validateModularCatalogParity(catalog) {
  if (!fs.existsSync(DEFAULT_AGENTS_PATH) || !fs.existsSync(DEFAULT_PROMPTS_PATH)) {
    console.error('❌ Modular catalog files src/data/agents.json or src/data/prompts.json are missing.');
    return false;
  }

  const agentsFile = JSON.parse(fs.readFileSync(DEFAULT_AGENTS_PATH, 'utf8'));
  const promptsFile = JSON.parse(fs.readFileSync(DEFAULT_PROMPTS_PATH, 'utf8'));
  const modularErrors = [];

  if (JSON.stringify(agentsFile.agents) !== JSON.stringify(catalog.agents)) {
    modularErrors.push('src/data/agents.json agents array diverges from src/data/catalog.json');
  }
  if (JSON.stringify(promptsFile.prompts) !== JSON.stringify(catalog.prompts)) {
    modularErrors.push('src/data/prompts.json prompts array diverges from src/data/catalog.json');
  }
  if (
    typeof agentsFile.promptCount === 'number' &&
    agentsFile.promptCount !== promptsFile.prompts.length
  ) {
    modularErrors.push(
      `src/data/agents.json promptCount (${agentsFile.promptCount}) does not match prompts.json (${promptsFile.prompts.length})`
    );
  }

  if (modularErrors.length > 0) {
    console.error('❌ Modular catalog parity checks failed:');
    for (const err of modularErrors) {
      console.error(`  - ${err}`);
    }
    return false;
  }
  return true;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.catalogPath)) {
    console.error(`❌ Catalog file not found: ${opts.catalogPath}`);
    process.exit(1);
  }

  const currentCatalog = JSON.parse(fs.readFileSync(opts.catalogPath, 'utf8'));

  if (opts.inputPath) {
    if (!fs.existsSync(opts.inputPath)) {
      console.error(`❌ CSV input file not found: ${opts.inputPath}`);
      process.exit(1);
    }
    const csvText = fs.readFileSync(opts.inputPath, 'utf8');
    const result = syncCsvIntoCatalog(currentCatalog, csvText, opts.type);

    if (!validateCatalog(result.catalog)) {
      process.exit(1);
    }

    if (!opts.dryRun) {
      writeSyncedCatalogFiles(result.catalog, opts.catalogPath);
      console.log(
        `✅ Synced ${result.count} ${result.type} rows into ${path.relative(ROOT_DIR, opts.catalogPath)} (and modular agents.json / prompts.json)`
      );
    } else {
      console.log(
        `✅ Dry run valid: ${result.count} ${result.type} rows would sync cleanly.`
      );
    }
    return;
  }

  if (!validateCatalog(currentCatalog)) {
    process.exit(1);
  }
  if (path.resolve(opts.catalogPath) === DEFAULT_CATALOG_PATH && !validateModularCatalogParity(currentCatalog)) {
    process.exit(1);
  }

  console.log(
    `✅ Catalog validated: ${currentCatalog.agents.length} agents, ${currentCatalog.prompts.length} prompts (v${currentCatalog.version}).`
  );
}

main();
