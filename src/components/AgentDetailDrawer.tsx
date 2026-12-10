import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Layers,
  Shield,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { AgentItem, Language } from '../types/catalog';
import {
  hasSharedTeamsAppContext,
  inferLauncherType,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { AgentBanner } from './AgentBanner';

interface AgentDetailDrawerProps {
  agent: AgentItem | null;
  lang: Language;
  isPinned: boolean;
  onTogglePin: (agentId: string) => void;
  t: Translations;
  onClose: () => void;
}

export function AgentDetailDrawer({
  agent,
  lang,
  isPinned,
  onTogglePin,
  t,
  onClose,
}: AgentDetailDrawerProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPromptIdx, setCopiedPromptIdx] = useState<number | null>(null);

  useEffect(() => {
    setCopiedLink(false);
    setCopiedPromptIdx(null);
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

  if (!agent) return null;

  const isPremium = agent.license === 'Copilot 365 (Premium)';
  const urlPolicy = validateAgentLaunchUrl(agent.url);
  const safeAgentUrl = urlPolicy.normalizedUrl;
  const effectiveLauncher = inferLauncherType(safeAgentUrl, agent.launcherType);
  const launcherLabel = t.launchers[effectiveLauncher];
  const isTeamsSharedApp = hasSharedTeamsAppContext(safeAgentUrl);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(safeAgentUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleCopyPrompt = async (promptText: string, index: number) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedPromptIdx(index);
      setTimeout(() => setCopiedPromptIdx((prev) => (prev === index ? null : prev)), 2000);
    } catch {
      setCopiedPromptIdx(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#002733]/50 dark:bg-black/60 backdrop-blur-sm transition-opacity duration-200"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-agent-title"
        onClick={(e) => e.stopPropagation()}
        className="drawer-enter w-full max-w-xl h-full flex flex-col bg-[#F0F6F6] dark:bg-[#0B1920] text-[#002733] dark:text-[#F0F6F6] shadow-2xl border-l border-white/60 dark:border-white/10"
      >
        {/* Sticky Drawer Header */}
        <div className="liquid-glass px-5 sm:px-7 py-4 border-b border-[#002733]/8 dark:border-white/10 flex items-start justify-between gap-4 shrink-0">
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
          <AgentBanner agent={agent} lang={lang} showLicenseBadge />

          <p className="text-sm sm:text-base text-[#002733]/85 dark:text-[#F0F6F6]/85 leading-relaxed">
            {agent.fullDescription[lang]}
          </p>

          {/* One-Click Copyable Sample Prompts */}
          {(agent.samplePrompts?.[lang] ?? []).length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                  aria-hidden="true"
                />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06]">
                  {t.samplePromptsTitle}
                </h3>
              </div>

              <div className="space-y-2.5">
                {agent.samplePrompts[lang].map((sample, idx) => {
                  const isCopied = copiedPromptIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="neu-inset rounded-xl p-3.5 flex items-start justify-between gap-3"
                    >
                      <p className="text-xs sm:text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85 leading-relaxed">
                        {sample}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(sample, idx)}
                        aria-label={`${t.copyPromptBtn} ${idx + 1}`}
                        className="neu-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#002733] dark:text-[#F0F6F6] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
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
          <div className="neu-panel rounded-2xl p-4 sm:p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#008C82] dark:text-[#C2FE06] mb-3">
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

          {/* Deeper Metadata (Contact, License, Domain, Category) */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="neu-panel rounded-xl p-3.5">
              <dt className="flex items-center gap-1.5 text-[#002733]/65 dark:text-[#F0F6F6]/65 font-medium mb-1">
                <Shield
                  className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                  aria-hidden="true"
                />
                {t.licenseRequiredLabel}
              </dt>
              <dd className="font-bold text-[#002733] dark:text-white text-sm">
                {agent.license}
              </dd>
              <dd className="mt-1 text-[11px] text-[#002733]/70 dark:text-[#F0F6F6]/70 leading-snug">
                {isPremium
                  ? t.licenseDescriptions.premium
                  : t.licenseDescriptions.chat}
              </dd>
            </div>

            <div className="neu-panel rounded-xl p-3.5 space-y-2.5">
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

          {/* M365 Access Governance & Launch Fallback Helper */}
          <div className="space-y-2.5">
            <p className="text-xs text-[#002733]/80 dark:text-[#F0F6F6]/80 leading-relaxed bg-[#F3EEFF]/80 dark:bg-[#1E0B4D]/55 border border-[#8B2EFF]/20 dark:border-[#C77DFF]/25 rounded-xl px-4 py-3">
              {t.modalGovernanceNote}
            </p>

            <div className="neu-inset rounded-xl px-4 py-3 space-y-1.5 border border-[#008C82]/20 dark:border-[#C2FE06]/20">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="text-[#002733] dark:text-white">{t.launchFallbackTitle}</span>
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
                className="rounded-xl px-4 py-3 space-y-1 bg-[#8B2EFF]/8 dark:bg-[#8B2EFF]/18 border border-[#8B2EFF]/25 dark:border-[#C77DFF]/30"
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
        </div>

        {/* Sticky Bottom Launcher Bar */}
        <div className="liquid-glass px-5 sm:px-7 py-4 border-t border-[#002733]/8 dark:border-white/10 flex flex-col gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#002733] dark:text-[#F0F6F6]">
              {launcherLabel}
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
              className="neu-btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap flex-1 sm:flex-initial"
            >
              <span>{t.launchDirectBtn}</span>
              <ExternalLink className="w-4 h-4 text-[#C2FE06]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
