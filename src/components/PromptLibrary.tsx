import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Search, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  DomainKey,
  Language,
  PromptComplexity,
  PromptItem,
} from '../types/catalog';
import { filterPrompts, splitPromptVariables } from '../utils/catalogLogic';

interface PromptLibraryProps {
  prompts: PromptItem[];
  lang: Language;
  t: Translations;
}

const PROMPT_DOMAINS: DomainKey[] = [
  'evaluation-sourcing',
  'market-intelligence',
  'productivity-collaboration',
  'knowledge-management',
];

const COMPLEXITIES: ('all' | PromptComplexity)[] = ['all', 'quick', 'strategic'];

export function PromptLibrary({ prompts, lang, t }: PromptLibraryProps) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<DomainKey | 'all'>('all');
  const [complexity, setComplexity] = useState<'all' | PromptComplexity>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterPrompts(prompts, query, domain, lang, complexity),
    [prompts, query, domain, lang, complexity]
  );

  const handleCopyPrompt = async (prompt: PromptItem) => {
    try {
      await navigator.clipboard.writeText(prompt.promptText[lang]);
      setCopiedId(prompt.id);
      setTimeout(() => setCopiedId((prev) => (prev === prompt.id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section aria-labelledby="prompt-library-heading" className="view-settle space-y-6">
      {/* Unboxed Editorial Header + Compact Command Controls */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1
              id="prompt-library-heading"
              className="text-2xl sm:text-3xl font-bold text-[#002733] dark:text-white tracking-tight [text-wrap:balance]"
            >
              {t.promptSectionTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#002733]/75 dark:text-[#F0F6F6]/75 max-w-2xl">
              {t.promptSectionSubtitle}
            </p>
            <p className="text-xs text-[#008C82] dark:text-[#C2FE06] font-medium">
              {t.promptVariableHint}
            </p>
          </div>

          <p className="text-xs sm:text-sm font-mono-tabular text-[#002733]/70 dark:text-[#F0F6F6]/70 whitespace-nowrap">
            {t.showingCount}{' '}
            <span className="font-bold text-[#002733] dark:text-white">
              {filtered.length}
            </span>{' '}
            {t.ofTotal}{' '}
            <span className="font-semibold text-[#002733] dark:text-white">
              {prompts.length}
            </span>{' '}
            {t.promptsUnit}
          </p>
        </div>

        {/* Ergonomic Search + Domain & Complexity Pills */}
        <div className="liquid-glass organic-panel border border-white/80 dark:border-white/10 shadow-[0_8px_24px_-8px_var(--neu-shadow-dark)] p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="prompt-search-input" className="sr-only">
                {t.searchPlaceholder}
              </label>
              <input
                id="prompt-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="neu-inset w-full rounded-full pl-10 pr-10 py-2.5 text-xs sm:text-sm text-[#002733] dark:text-[#F0F6F6] placeholder:text-[#002733]/50 dark:placeholder:text-[#F0F6F6]/45 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear prompt search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#002733]/60 dark:text-[#F0F6F6]/60 hover:text-[#002733] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label={t.promptComplexityLabel}
              className="neu-inset p-1 rounded-full inline-flex items-center gap-0.5 self-start lg:self-auto shrink-0"
            >
              {COMPLEXITIES.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setComplexity(lvl)}
                  aria-pressed={complexity === lvl}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                    complexity === lvl
                      ? 'neu-btn-active font-semibold'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                  }`}
                >
                  {t.promptComplexities[lvl]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDomain('all')}
              aria-pressed={domain === 'all'}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                domain === 'all'
                  ? 'neu-btn-active font-semibold'
                  : 'neu-btn text-[#002733]/85 dark:text-[#F0F6F6]/85'
              }`}
            >
              {t.filterAll}
            </button>
            {PROMPT_DOMAINS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setDomain(key)}
                aria-pressed={domain === key}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                  domain === key
                    ? 'neu-btn-active font-semibold'
                    : 'neu-btn text-[#002733]/85 dark:text-[#F0F6F6]/85'
                }`}
              >
                {t.domains[key]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="neu-panel organic-panel p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#002733] dark:text-white">
            {t.emptyTitle}
          </h2>
          <p className="text-sm text-[#002733]/70 dark:text-[#F0F6F6]/70 max-w-md mx-auto">
            {t.emptyBody}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDomain('all');
              setComplexity('all');
            }}
            className="neu-btn-primary px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
          >
            {t.emptyResetBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((item) => {
            const isCopied = copiedId === item.id;
            const segments = splitPromptVariables(item.promptText[lang]);
            const lvl = item.complexity ?? 'quick';

            return (
              <article
                key={item.id}
                className="neu-card organic-card p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Quiet Unboxed Metadata Kicker */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-[#002733]/70 dark:text-[#F0F6F6]/70">
                      <span className="font-semibold text-[#008C82] dark:text-[#C2FE06]">
                        {t.domains[item.domainKey] ?? item.category[lang]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.promptComplexities[lvl]}</span>
                    </div>

                    <span className="font-mono-tabular text-[11px] font-semibold text-[#8B2EFF] dark:text-[#C77DFF]">
                      {item.recommendedTool}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-[#002733] dark:text-white">
                    {item.title[lang]}
                  </h2>

                  {/* Prompt Body with Highlighted [Variables] */}
                  <div className="neu-inset rounded-2xl p-4 text-xs sm:text-sm text-[#002733]/88 dark:text-[#F0F6F6]/88 leading-relaxed font-mono">
                    {segments.map((seg, idx) =>
                      seg.isVariable ? (
                        <mark
                          key={idx}
                          className="bg-[#008C82]/16 dark:bg-[#C2FE06]/18 text-[#006861] dark:text-[#C2FE06] font-semibold px-1.5 py-0.5 rounded-md"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={idx}>{seg.text}</span>
                      )
                    )}
                  </div>

                  <p className="text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70">
                    {item.contextTip[lang]}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#002733]/8 dark:border-white/10 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#002733]/65 dark:text-[#F0F6F6]/65 truncate">
                    {item.author}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(item)}
                      className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                          <span>{t.copiedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                          <span>{t.copyPromptBtn}</span>
                        </>
                      )}
                    </button>

                    <a
                      href="https://m365.cloud.microsoft:443/chat/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="neu-btn-primary px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{t.openCopilotChatBtn}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
