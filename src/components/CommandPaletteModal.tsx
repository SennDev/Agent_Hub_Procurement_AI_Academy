import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Translations } from '../i18n/translations';
import { AgentItem, Language, LicenseProfile, PromptItem } from '../types/catalog';
import {
  inferLauncherType,
  searchCatalogGlobally,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  BACKDROP_TRANSITION,
  OVERLAY_SPRING,
  useBodyScrollLock,
} from '../utils/motionConfig';
import { AnimatedCopyIcon } from './MotionPrimitives';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  agents: AgentItem[];
  prompts: PromptItem[];
  lang: Language;
  licenseProfile?: LicenseProfile;
  t: Translations;
  onSelectAgent: (agent: AgentItem) => void;
  onNavigateToPrompt: (promptCodeOrId: string) => void;
  onRecordRecent: (type: 'agent' | 'prompt', id: string) => void;
  onNotifyToast: (message: string) => void;
}

type PaletteEntry =
  | { kind: 'agent'; agent: AgentItem }
  | { kind: 'prompt'; prompt: PromptItem };

export function CommandPaletteModal({
  isOpen,
  onClose,
  agents,
  prompts,
  lang,
  licenseProfile = 'all',
  t,
  onSelectAgent,
  onNavigateToPrompt,
  onRecordRecent,
  onNotifyToast,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);

  useBodyScrollLock(isOpen);

  const results = useMemo(
    () => searchCatalogGlobally(query, agents, prompts, lang, 6, 8, licenseProfile),
    [query, agents, prompts, lang, licenseProfile]
  );

  const flatEntries = useMemo<PaletteEntry[]>(() => {
    const list: PaletteEntry[] = [];
    for (const agent of results.agents) {
      list.push({ kind: 'agent', agent });
    }
    for (const prompt of results.prompts) {
      list.push({ kind: 'prompt', prompt });
    }
    return list;
  }, [results]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setCopiedPromptId(null);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const activeEl = optionRefs.current[activeIndex];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const activateEntry = useCallback(
    (entry: PaletteEntry) => {
      if (entry.kind === 'agent') {
        onRecordRecent('agent', entry.agent.id);
        onSelectAgent(entry.agent);
        onClose();
      } else {
        onRecordRecent('prompt', entry.prompt.id);
        onNavigateToPrompt(entry.prompt.code || entry.prompt.id);
        onClose();
      }
    },
    [onRecordRecent, onSelectAgent, onNavigateToPrompt, onClose]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (flatEntries.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % flatEntries.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + flatEntries.length) % flatEntries.length);
      } else if (e.key === 'Enter') {
        const target = flatEntries[activeIndex];
        if (target) {
          e.preventDefault();
          activateEntry(target);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, flatEntries, activeIndex, onClose, activateEntry]);

  const handleCopyPrompt = async (prompt: PromptItem) => {
    const ok = await copyTextToClipboard(prompt.promptText[lang]);
    if (ok) {
      setCopiedPromptId(prompt.id);
      onRecordRecent('prompt', prompt.id);
      onNotifyToast(t.toastPromptCopied);
      setTimeout(() => {
        setCopiedPromptId((prev) => (prev === prompt.id ? null : prev));
      }, 1800);
    } else {
      setCopiedPromptId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cmd-palette-backdrop"
          data-testid="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-6 modal-backdrop-blur"
          onClick={onClose}
        >
          <motion.div
            key="cmd-palette-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t.cmdPaletteTitle}
            data-testid="command-palette-modal"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={OVERLAY_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-[#F0F6F6] dark:bg-[#0B1920] text-[#002733] dark:text-[#F0F6F6] border border-white/80 dark:border-white/12 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
        {/* Top Search Field */}
        <div className="p-3.5 sm:p-4 border-b border-[#002733]/10 dark:border-white/10 flex items-center gap-2.5 bg-white/55 dark:bg-[#10212A]/80">
          <Search
            className="w-4.5 h-4.5 text-[#008C82] dark:text-[#C2FE06] shrink-0 ml-1"
            aria-hidden="true"
          />
          <label htmlFor="global-command-palette-input" className="sr-only">
            {t.cmdPaletteTitle}
          </label>
          <input
            ref={inputRef}
            id="global-command-palette-input"
            data-testid="command-palette-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.cmdPalettePlaceholder}
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-[15px] font-medium text-[#002733] dark:text-white placeholder:text-[#002733]/48 dark:placeholder:text-[#F0F6F6]/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.pwaCloseBtn}
            className="press-scale neu-btn w-8 h-8 rounded-full flex items-center justify-center text-[#002733] dark:text-[#F0F6F6] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unified Results Container */}
        <div
          role="listbox"
          aria-label={t.cmdPaletteTitle}
          className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4"
        >
          {flatEntries.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#002733]/65 dark:text-[#F0F6F6]/65">
              {t.cmdPaletteEmpty}
            </div>
          ) : (
            <>
              {results.agents.length > 0 && (
                <div className="space-y-1.5">
                  <div className="px-2 text-xs font-semibold text-[#008C82] dark:text-[#C2FE06]">
                    {t.cmdPaletteAgentsGroup} ({results.agents.length})
                  </div>

                  <div className="space-y-1.5">
                    {results.agents.map((agent, idx) => {
                      const isSelected = activeIndex === idx;
                      const safeUrl = validateAgentLaunchUrl(agent.url).normalizedUrl;
                      const launcher = inferLauncherType(safeUrl, agent.launcherType);

                      return (
                        <div
                          key={agent.id}
                          ref={(el) => {
                            optionRefs.current[idx] = el;
                          }}
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => activateEntry({ kind: 'agent', agent })}
                          data-testid={`cmd-agent-${agent.id}`}
                          className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#008C82]/14 dark:bg-[#C2FE06]/14 ring-1 ring-[#008C82]/45 dark:ring-[#C2FE06]/45'
                              : 'hover:bg-[#002733]/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono-tabular text-[11px] font-bold text-[#008C82] dark:text-[#C2FE06]">
                                {agent.code}
                              </span>
                              <span className="text-sm font-bold text-[#002733] dark:text-white truncate">
                                {agent.title[lang]}
                              </span>
                              <span aria-hidden="true" className="text-[#002733]/35 dark:text-white/30">
                                ·
                              </span>
                              <span className="text-[11px] font-medium text-[#002733]/65 dark:text-[#F0F6F6]/65">
                                {t.launcherBadges[launcher]}
                              </span>
                            </div>
                            <p className="text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70 truncate">
                              {agent.shortDescription[lang]}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRecordRecent('agent', agent.id);
                              }}
                              aria-label={`${t.launchDirectBtn}: ${agent.title[lang]}`}
                              className="group neu-btn px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1"
                            >
                              <span>{t.launchDirectShortBtn}</span>
                              <ExternalLink
                                className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06] icon-nudge-ne"
                                aria-hidden="true"
                              />
                            </a>
                            <ArrowRight
                              className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.prompts.length > 0 && (
                <div className="space-y-1.5">
                  <div className="px-2 text-xs font-semibold text-[#8B2EFF] dark:text-[#C77DFF]">
                    {t.cmdPalettePromptsGroup} ({results.prompts.length})
                  </div>

                  <div className="space-y-1.5">
                    {results.prompts.map((prompt, pIdx) => {
                      const flatIdx = results.agents.length + pIdx;
                      const isSelected = activeIndex === flatIdx;
                      const isCopied = copiedPromptId === prompt.id;

                      return (
                        <div
                          key={prompt.id}
                          ref={(el) => {
                            optionRefs.current[flatIdx] = el;
                          }}
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => activateEntry({ kind: 'prompt', prompt })}
                          data-testid={`cmd-prompt-${prompt.code || prompt.id}`}
                          className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#8B2EFF]/12 dark:bg-[#C77DFF]/15 ring-1 ring-[#8B2EFF]/40 dark:ring-[#C77DFF]/45'
                              : 'hover:bg-[#002733]/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono-tabular text-[11px] font-bold text-[#8B2EFF] dark:text-[#C77DFF]">
                                {prompt.code || prompt.id}
                              </span>
                              <span className="text-sm font-bold text-[#002733] dark:text-white truncate">
                                {prompt.title[lang]}
                              </span>
                              <span aria-hidden="true" className="text-[#002733]/35 dark:text-white/30">
                                ·
                              </span>
                              <span className="text-[11px] font-medium text-[#002733]/65 dark:text-[#F0F6F6]/65">
                                {prompt.recommendedTool}
                              </span>
                            </div>
                            <p className="text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70 truncate">
                              {prompt.promptText[lang]}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleCopyPrompt(prompt);
                              }}
                              aria-label={`${t.copyPromptBtn}: ${prompt.title[lang]}`}
                              className="neu-btn px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <AnimatedCopyIcon
                                copied={isCopied}
                                className="w-3 h-3"
                                copyClassName="text-[#008C82] dark:text-[#C2FE06]"
                              />
                              <span>{isCopied ? t.copiedBtn : t.copyPromptBtn}</span>
                            </button>
                            <ArrowRight
                              className="w-4 h-4 text-[#8B2EFF] dark:text-[#C77DFF]"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Keyboard Hints */}
        <div className="px-4 py-2.5 border-t border-[#002733]/10 dark:border-white/10 bg-white/45 dark:bg-[#09151B]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#002733]/65 dark:text-[#F0F6F6]/65 font-mono-tabular">
          <div className="flex items-center gap-3">
            <span>↑ ↓ {t.cmdPaletteHintNav}</span>
            <span>↵ {t.cmdPaletteHintEnter}</span>
            <span>Esc {t.cmdPaletteHintEsc}</span>
          </div>
          <span>
            {agents.length} {t.agentsUnit} · {prompts.length} {t.promptsUnit}
          </span>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
