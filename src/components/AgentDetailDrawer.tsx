import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Layers,
  Shield,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Translations } from '../i18n/translations';
import { AgentItem, Language, LicenseProfile, PromptItem } from '../types/catalog';
import {
  DEFAULT_M365_CHAT_URL,
  getCopilotChatAlternativeForAgent,
  getRelatedPromptsForAgent,
  hasSharedTeamsAppContext,
  inferLauncherType,
  normalizePromptComplexity,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { copyTextToClipboard } from '../utils/clipboard';
import { AgentBanner } from './AgentBanner';

interface AgentDetailDrawerProps {
  agent: AgentItem | null;
  allAgents: AgentItem[];
  prompts: PromptItem[];
  lang: Language;
  licenseProfile?: LicenseProfile;
  isPinned: boolean;
  onTogglePin: (agentId: string) => void;
  onNavigateToPrompt: (promptCodeOrId: string) => void;
  onRecordRecent?: (type: 'agent' | 'prompt', id: string) => void;
  onNotifyToast?: (message: string) => void;
  t: Translations;
  onClose: () => void;
}

export function AgentDetailDrawer({
  agent,
  allAgents,
  prompts,
  lang,
  licenseProfile = 'all',
  isPinned,
  onTogglePin,
  onNavigateToPrompt,
  onRecordRecent,
  onNotifyToast,
  t,
  onClose,
}: AgentDetailDrawerProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPromptIdx, setCopiedPromptIdx] = useState<number | null>(null);
  const [copiedRelatedId, setCopiedRelatedId] = useState<string | null>(null);
  const [copiedChatAlt, setCopiedChatAlt] = useState(false);
  const [techNotesOpen, setTechNotesOpen] = useState(false);

  useEffect(() => {
    setCopiedLink(false);
    setCopiedPromptIdx(null);
    setCopiedRelatedId(null);
    setCopiedChatAlt(false);
    setTechNotesOpen(false);
  }, [agent?.id]);

  useEffect(() => {
    if (!agent) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [agent, onClose]);

  const relatedPrompts = useMemo(() => {
    if (!agent) return [];
    return getRelatedPromptsForAgent(agent, prompts, allAgents, 4);
  }, [agent, prompts, allAgents]);

  const chatAlternative = useMemo(() => {
    if (!agent || agent.license !== 'Copilot 365 (Premium)') return null;
    return getCopilotChatAlternativeForAgent(agent, prompts, allAgents, lang);
  }, [agent, prompts, allAgents, lang]);

  const isPremium = agent?.license === 'Copilot 365 (Premium)';
  const urlPolicy = useMemo(
    () => (agent ? validateAgentLaunchUrl(agent.url) : null),
    [agent]
  );
  const safeAgentUrl = urlPolicy?.normalizedUrl ?? DEFAULT_M365_CHAT_URL;
  const effectiveLauncher = agent
    ? inferLauncherType(safeAgentUrl, agent.launcherType)
    : 'm365';
  const launcherLabel = t.launchers[effectiveLauncher];
  const isTeamsSharedApp = hasSharedTeamsAppContext(safeAgentUrl);

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(safeAgentUrl);
    if (ok) {
      setCopiedLink(true);
      onNotifyToast?.(t.toastLinkCopied);
      setTimeout(() => setCopiedLink(false), 2200);
    } else {
      setCopiedLink(false);
    }
  };

  const handleCopySamplePrompt = async (promptText: string, index: number) => {
    const ok = await copyTextToClipboard(promptText);
    if (ok) {
      setCopiedPromptIdx(index);
      onNotifyToast?.(t.toastPromptCopied);
      setTimeout(
        () => setCopiedPromptIdx((prev) => (prev === index ? null : prev)),
        2000
      );
    } else {
      setCopiedPromptIdx(null);
    }
  };

  const handleCopyRelatedPrompt = async (prompt: PromptItem) => {
    const ok = await copyTextToClipboard(prompt.promptText[lang]);
    if (ok) {
      setCopiedRelatedId(prompt.id);
      onRecordRecent?.('prompt', prompt.id);
      onNotifyToast?.(t.toastPromptCopied);
      setTimeout(
        () => setCopiedRelatedId((prev) => (prev === prompt.id ? null : prev)),
        2000
      );
    } else {
      setCopiedRelatedId(null);
    }
  };

  const handleJumpToPrompt = (prompt: PromptItem) => {
    onRecordRecent?.('prompt', prompt.id);
    onClose();
    onNavigateToPrompt(prompt.code || prompt.id);
  };

  const handleCopyChatAlt = async () => {
    if (!chatAlternative) return;
    const ok = await copyTextToClipboard(chatAlternative.promptText);
    if (ok) {
      setCopiedChatAlt(true);
      if (chatAlternative.sourcePrompt) {
        onRecordRecent?.('prompt', chatAlternative.sourcePrompt.id);
      }
      onNotifyToast?.(t.toastPromptCopied);
      setTimeout(() => setCopiedChatAlt(false), 2200);
    } else {
      setCopiedChatAlt(false);
    }
  };

  return (
    <AnimatePresence>
      {agent && urlPolicy && (
        <motion.div
          key="agent-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex justify-end modal-backdrop-blur"
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-agent-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl h-full flex flex-col bg-[#F0F6F6] dark:bg-[#0B1920] text-[#002733] dark:text-[#F0F6F6] shadow-2xl border-l border-white/60 dark:border-white/10"
          >
            {/* Sticky Drawer Header */}
            <div className="liquid-glass drawer-nested-glass px-5 sm:px-7 py-4 border-b border-[#002733]/8 dark:border-white/10 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70 mb-1">
              <span className="font-mono-tabular font-semibold text-[#008C82] dark:text-[#C2FE06]">
                {agent.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{agent.domain?.[lang] || t.domains[agent.domainKey]}</span>
              <span aria-hidden="true">·</span>
              <span>{agent.category?.[lang] || t.categories[agent.categoryKey]}</span>
            </div>
            <h2
              id="drawer-agent-title"
              className="text-xl sm:text-2xl font-bold text-[#002733] dark:text-white leading-tight"
            >
              {agent.title[lang]}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onTogglePin(agent.id)}
              aria-pressed={isPinned}
              aria-label={isPinned ? t.unpinAgentLabel : t.pinAgentLabel}
              className={`neu-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer ${
                isPinned
                  ? 'text-[#008C82] dark:text-[#C2FE06]'
                  : 'text-[#002733]/65 dark:text-[#F0F6F6]/65'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.modalCloseLabel}
              className="neu-btn w-10 h-10 rounded-xl flex items-center justify-center text-[#002733] dark:text-[#F0F6F6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          <AgentBanner agent={agent} lang={lang} showLicenseBadge t={t} />

          <p className="text-sm sm:text-base text-[#002733]/85 dark:text-[#F0F6F6]/85 leading-relaxed">
            {agent.fullDescription[lang]}
          </p>

          {/* Ready-to-Use Copilot Chat Alternative for Premium Agents */}
          {isPremium && chatAlternative && (
            <div
              id="drawer-chat-alternative"
              data-testid="drawer-chat-alternative"
              className={`pl-3.5 sm:pl-4 border-l-2 py-1 space-y-2.5 ${
                licenseProfile === 'Copilot Chat'
                  ? 'border-[#008C82] dark:border-[#C2FE06]'
                  : 'border-[#008C82]/55 dark:border-[#C2FE06]/55'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <h3 className="text-xs font-bold text-[#006861] dark:text-[#C2FE06]">
                    {t.chatAltSectionTitle}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70">
                    {t.chatAltSectionSubtitle}
                  </p>
                </div>
                {chatAlternative.sourcePrompt && (
                  <button
                    type="button"
                    onClick={() => handleJumpToPrompt(chatAlternative.sourcePrompt!)}
                    className="font-mono-tabular text-[11px] font-bold text-[#8B2EFF] dark:text-[#C77DFF] hover:underline cursor-pointer shrink-0"
                  >
                    {chatAlternative.sourcePrompt.code || chatAlternative.sourcePrompt.id}
                  </button>
                )}
              </div>

              <p className="text-xs sm:text-[13px] text-[#002733]/88 dark:text-[#F0F6F6]/88 leading-relaxed neu-inset rounded-2xl p-3">
                {chatAlternative.promptText}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyChatAlt()}
                  data-testid="drawer-copy-chat-alt-btn"
                  className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedChatAlt ? (
                    <Check className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                  )}
                  <span>{copiedChatAlt ? t.copiedBtn : t.chatAltCopyBtn}</span>
                </button>

                <a
                  href={DEFAULT_M365_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="drawer-open-chat-alt-link"
                  className="neu-btn-ghost px-3 py-1.5 rounded-full text-xs font-semibold text-[#006861] dark:text-[#C2FE06] inline-flex items-center gap-1.5"
                >
                  <span>{t.chatAltOpenBtn}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {/* One-Click Copyable Sample Prompts */}
          {(agent.samplePrompts?.[lang] ?? []).length > 0 && (
            <div className="pt-4 border-t border-[#002733]/10 dark:border-white/10 space-y-2">
              <h3 className="text-xs font-semibold text-[#008C82] dark:text-[#C2FE06]">
                {t.samplePromptsTitle}
              </h3>

              <div className="divide-y divide-[#002733]/8 dark:divide-white/8">
                {agent.samplePrompts[lang].map((sample, idx) => {
                  const isCopied = copiedPromptIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
                    >
                      <p className="text-xs sm:text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85 leading-relaxed">
                        {sample}
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleCopySamplePrompt(sample, idx)}
                        aria-label={`${t.copyPromptBtn} ${idx + 1}`}
                        className="neu-btn-ghost px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" />
                            <span>{t.copiedBtn}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" />
                            <span>{t.copyPromptBtn}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Capabilities & Use Cases */}
          <div className="pt-4 border-t border-[#002733]/10 dark:border-white/10">
            <h3 className="text-xs font-semibold text-[#008C82] dark:text-[#C2FE06] mb-3">
              {t.useCasesTitle}
            </h3>
            <ul className="space-y-2">
              {(agent.useCases[lang] ?? []).map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bidirectional Agent -> Related Official Prompts from 139 Catalog */}
          {relatedPrompts.length > 0 && (
            <div
              data-testid="drawer-related-prompts"
              className="pt-4 border-t border-[#002733]/10 dark:border-white/10 space-y-2"
            >
              <h3 className="text-xs font-semibold text-[#8B2EFF] dark:text-[#C77DFF]">
                {t.drawerRelatedPromptsTitle} ({relatedPrompts.length})
              </h3>

              <div className="divide-y divide-[#002733]/8 dark:divide-white/8">
                {relatedPrompts.map((prompt) => {
                  const complexity = normalizePromptComplexity(prompt.complexity);
                  const isCopied = copiedRelatedId === prompt.id;
                  return (
                    <div
                      key={prompt.id}
                      className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-mono-tabular font-bold text-[#8B2EFF] dark:text-[#C77DFF]">
                            {prompt.code || prompt.id}
                          </span>
                          <span className="text-[#002733]/60 dark:text-[#F0F6F6]/60">
                            · {t.promptComplexities[complexity]}
                          </span>
                          <span className="text-[#002733]/60 dark:text-[#F0F6F6]/60">
                            · {prompt.recommendedTool}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#002733] dark:text-white leading-snug line-clamp-2">
                          {prompt.title[lang]}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleCopyRelatedPrompt(prompt)}
                          className="neu-btn-ghost px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isCopied ? (
                            <Check className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" />
                          ) : (
                            <Copy className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" />
                          )}
                          <span>{isCopied ? t.copiedBtn : t.copyPromptBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleJumpToPrompt(prompt)}
                          className="neu-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#5E17B8] dark:text-[#DFB5FF] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{t.drawerOpenInLibraryBtn}</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Deeper Metadata (Contact, License, Domain, Category) */}
          <dl className="pt-4 border-t border-[#002733]/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-[#002733]/65 dark:text-[#F0F6F6]/65 font-medium">
                <Shield
                  className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                  aria-hidden="true"
                />
                {t.licenseRequiredLabel}
              </dt>
              <dd className="font-bold text-[#002733] dark:text-white text-sm">
                {agent.license}
              </dd>
              <dd className="text-[11px] text-[#002733]/70 dark:text-[#F0F6F6]/70 leading-snug">
                {isPremium
                  ? t.licenseDescriptions.premium
                  : t.licenseDescriptions.chat}
              </dd>
            </div>

            <div className="space-y-2.5">
              <div>
                <dt className="flex items-center gap-1.5 text-[#002733]/65 dark:text-[#F0F6F6]/65 font-medium">
                  <User
                    className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                    aria-hidden="true"
                  />
                  {t.contactOwnerLabel}
                </dt>
                <dd className="font-semibold text-[#002733] dark:text-white text-sm mt-0.5">
                  {agent.contact}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#002733]/8 dark:border-white/10">
                <div>
                  <dt className="flex items-center gap-1 text-[#002733]/60 dark:text-[#F0F6F6]/60">
                    <Layers className="w-3 h-3" aria-hidden="true" />
                    {t.domainLabel}
                  </dt>
                  <dd className="font-medium text-[#002733] dark:text-[#F0F6F6] mt-0.5">
                    {agent.domain?.[lang] || t.domains[agent.domainKey]}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-[#002733]/60 dark:text-[#F0F6F6]/60">
                    <Tag className="w-3 h-3" aria-hidden="true" />
                    {t.categoryLabel}
                  </dt>
                  <dd className="font-medium text-[#002733] dark:text-[#F0F6F6] mt-0.5">
                    {agent.category?.[lang] || t.categories[agent.categoryKey]}
                  </dd>
                </div>
              </div>
            </div>
          </dl>

          {/* Compact Governance Note & Collapsible Technical Launch Notes */}
          <div className="pt-4 border-t border-[#002733]/10 dark:border-white/10 space-y-2">
            <p className="text-xs text-[#002733]/72 dark:text-[#F0F6F6]/72 leading-relaxed">
              {t.modalGovernanceNote}
            </p>

            <div>
              <button
                type="button"
                onClick={() => setTechNotesOpen((prev) => !prev)}
                aria-expanded={techNotesOpen}
                aria-controls="drawer-tech-notes-panel"
                data-testid="drawer-tech-notes-toggle"
                className="w-full py-2 flex items-center justify-between gap-3 text-left text-xs font-semibold text-[#002733] dark:text-white cursor-pointer hover:text-[#008C82] dark:hover:text-[#C2FE06] transition-colors"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.drawerTechNotesToggle}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#008C82] dark:text-[#C2FE06] shrink-0 transition-transform duration-200 ${
                    techNotesOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence initial={false}>
                {techNotesOpen && (
                  <motion.div
                    id="drawer-tech-notes-panel"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2.5 pb-1 space-y-3 border-t border-[#002733]/8 dark:border-white/10">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                          <span className="text-[#002733] dark:text-white">
                            {t.launchFallbackTitle}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-[#008C82] dark:text-[#C2FE06]">
                            {urlPolicy.approved ? (
                              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-[#FF3CAC] shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {urlPolicy.approved ? urlPolicy.host : t.launchTargetWarningLabel}
                            </span>
                          </span>
                        </div>
                        <p className="text-[11px] sm:text-xs text-[#002733]/75 dark:text-[#F0F6F6]/75 leading-relaxed">
                          {t.launchFallbackBody}
                        </p>
                      </div>

                      {isTeamsSharedApp && (
                        <div
                          data-testid="teams-shared-app-tip"
                          className="pl-3.5 border-l-2 border-[#8B2EFF] dark:border-[#C77DFF] space-y-1"
                        >
                          <p className="text-[11px] font-bold text-[#5E17B8] dark:text-[#DFB5FF]">
                            {t.teamsSharedTitle}
                          </p>
                          <p className="text-[11px] sm:text-xs text-[#002733]/80 dark:text-[#F0F6F6]/80 leading-relaxed">
                            {t.teamsSharedBody}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Launcher Bar */}
        <div className="drawer-nested-glass bg-[#F0F6F6]/94 dark:bg-[#0B1920]/94 sm:backdrop-blur-md px-5 sm:px-7 py-4 border-t border-[#002733]/10 dark:border-white/10 flex flex-col gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#002733] dark:text-[#F0F6F6]">
              {effectiveLauncher === 'teams' ? (
                <Users className="w-3.5 h-3.5 text-[#8B2EFF] dark:text-[#DFB5FF]" aria-hidden="true" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
              )}
              <span>{launcherLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-[#008C82] dark:text-[#C2FE06]">
              {urlPolicy.approved ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF3CAC] shrink-0" aria-hidden="true" />
              )}
              <span>
                {urlPolicy.approved ? t.launchTargetVerifiedLabel : t.launchTargetWarningLabel}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="neu-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                  <span>{t.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                  <span>{t.copyLinkBtn}</span>
                </>
              )}
            </button>

            <a
              href={safeAgentUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onRecordRecent?.('agent', agent.id)}
              className="group neu-btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap flex-1 sm:flex-initial"
            >
              <span>{t.launchDirectBtn}</span>
              <ExternalLink
                className="w-4 h-4 text-[#C2FE06] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

