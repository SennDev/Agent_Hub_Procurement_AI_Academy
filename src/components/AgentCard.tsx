import { memo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Sparkles,
  Users,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { AgentItem, Language, LicenseProfile } from '../types/catalog';
import { inferLauncherType, validateAgentLaunchUrl } from '../utils/catalogLogic';
import { copyTextToClipboard } from '../utils/clipboard';
import { AgentBanner } from './AgentBanner';

interface AgentCardProps {
  agent: AgentItem;
  lang: Language;
  licenseProfile?: LicenseProfile;
  isPinned: boolean;
  onTogglePin: (agentId: string) => void;
  onSelect: (agent: AgentItem) => void;
  onRecordRecent?: (type: 'agent' | 'prompt', id: string) => void;
  onNotifyToast?: (message: string) => void;
  t: Translations;
}

export const AgentCard = memo(function AgentCard({
  agent,
  lang,
  licenseProfile = 'all',
  isPinned,
  onTogglePin,
  onSelect,
  onRecordRecent,
  onNotifyToast,
  t,
}: AgentCardProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const urlPolicy = validateAgentLaunchUrl(agent.url);
  const safeAgentUrl = urlPolicy.normalizedUrl;
  const effectiveLauncher = inferLauncherType(safeAgentUrl, agent.launcherType);

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(safeAgentUrl);
    if (ok) {
      setCopiedLink(true);
      onNotifyToast?.(t.toastLinkCopied);
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      setCopiedLink(false);
    }
  };

  const handleOpenDetails = () => {
    onRecordRecent?.('agent', agent.id);
    onSelect(agent);
  };

  return (
    <article
      data-testid={`agent-card-${agent.id}`}
      data-accent={agent.accentColor}
      className="neu-card organic-card p-5 flex flex-col h-full"
    >
      {/* 16:9 Organic Artwork Header */}
      <AgentBanner agent={agent} lang={lang} compact showLicenseBadge t={t} />

      {/* Calm Metadata Kicker + Discreet Pin Control */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-[#002733]/68 dark:text-[#F0F6F6]/68 min-w-0 truncate">
          <span className="font-mono-tabular font-semibold text-[#002733]/78 dark:text-[#F0F6F6]/82 shrink-0">
            {agent.code}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#008C82] dark:text-[#C2FE06] truncate">
            {agent.domain?.[lang] || t.domains[agent.domainKey]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">
            {agent.category?.[lang] || t.categories[agent.categoryKey]}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onTogglePin(agent.id)}
          aria-pressed={isPinned}
          aria-label={
            isPinned
              ? `${t.unpinAgentLabel}: ${agent.title[lang]}`
              : `${t.pinAgentLabel}: ${agent.title[lang]}`
          }
          title={isPinned ? t.unpinAgentLabel : t.pinAgentLabel}
          className={`p-1.5 rounded-full transition-colors shrink-0 cursor-pointer ${
            isPinned
              ? 'text-[#008C82] dark:text-[#C2FE06] bg-[#008C82]/12 dark:bg-[#C2FE06]/14'
              : 'neu-btn-ghost text-[#002733]/45 dark:text-[#F0F6F6]/45 hover:text-[#008C82] dark:hover:text-[#C2FE06]'
          }`}
        >
          <Bookmark
            className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Focused Title & Concise Description */}
      <div className="mt-1.5 flex-1">
        <h3 className="text-lg font-bold text-[#002733] dark:text-[#F0F6F6] leading-snug tracking-tight">
          <button
            type="button"
            onClick={handleOpenDetails}
            className="text-left hover:text-[#008C82] dark:hover:text-[#C2FE06] transition-colors cursor-pointer"
          >
            {agent.title[lang]}
          </button>
        </h3>
        <p className="mt-1.5 text-sm text-[#002733]/74 dark:text-[#F0F6F6]/72 leading-relaxed line-clamp-2">
          {agent.shortDescription[lang]}
        </p>
      </div>

      {/* Clean Action Footer with Launcher Cue & Clear CTA */}
      <div className="mt-4 pt-3.5 border-t border-[#002733]/8 dark:border-white/8 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#002733]/72 dark:text-[#F0F6F6]/75">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            {effectiveLauncher === 'teams' ? (
              <Users
                className="w-3.5 h-3.5 text-[#8B2EFF] dark:text-[#C77DFF] shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Sparkles
                className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="truncate">{t.launchers[effectiveLauncher]}</span>
          </div>

          {licenseProfile === 'Copilot Chat' &&
            agent.license === 'Copilot 365 (Premium)' && (
              <button
                type="button"
                onClick={handleOpenDetails}
                data-testid={`agent-card-chat-alt-${agent.id}`}
                className="text-[11px] font-semibold text-[#5E17B8] dark:text-[#DFB5FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.requiresPremiumHint} · {t.chatAltViewBtn}
              </button>
            )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label={`${t.copyLinkBtn}: ${agent.title[lang]}`}
              title={copiedLink ? t.copiedBtn : t.copyLinkBtn}
              className="neu-btn-ghost w-8 h-8 rounded-full flex items-center justify-center text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#008C82] dark:hover:text-[#C2FE06] shrink-0 cursor-pointer"
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenDetails}
              aria-label={`${t.openAgentBtn}: ${agent.title[lang]}`}
              className="group neu-btn px-3.5 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.openAgentBtn}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          <a
            href={safeAgentUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onRecordRecent?.('agent', agent.id)}
            aria-label={`${t.launchDirectBtn}: ${agent.title[lang]}`}
            className="group neu-btn-primary px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>
              {effectiveLauncher === 'teams' ? t.launchTeamsBtn : t.launchM365Btn}
            </span>
            <ExternalLink
              className="w-3.5 h-3.5 text-[#C2FE06] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </article>
  );
});
