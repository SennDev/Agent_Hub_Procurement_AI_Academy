import { useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Copy, ExternalLink } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { AgentItem, Language } from '../types/catalog';
import { inferLauncherType, validateAgentLaunchUrl } from '../utils/catalogLogic';
import { AgentBanner } from './AgentBanner';

interface AgentCardProps {
  agent: AgentItem;
  lang: Language;
  isPinned: boolean;
  onTogglePin: (agentId: string) => void;
  onSelect: (agent: AgentItem) => void;
  t: Translations;
}

export function AgentCard({
  agent,
  lang,
  isPinned,
  onTogglePin,
  onSelect,
  t,
}: AgentCardProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const urlPolicy = validateAgentLaunchUrl(agent.url);
  const safeAgentUrl = urlPolicy.normalizedUrl;
  const effectiveLauncher = inferLauncherType(safeAgentUrl, agent.launcherType);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(safeAgentUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <article
      data-testid={`agent-card-${agent.id}`}
      className="neu-card organic-card p-4 sm:p-5 flex flex-col h-full"
    >
      {/* 16:9 Organic Artwork Header */}
      <AgentBanner agent={agent} lang={lang} compact showLicenseBadge />

      {/* Calm Metadata Kicker + Discreet Pin Control */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70 min-w-0 truncate">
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
              : 'text-[#002733]/40 dark:text-[#F0F6F6]/40 hover:text-[#008C82] dark:hover:text-[#C2FE06]'
          }`}
        >
          <Bookmark
            className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Focused Title & 2-Line Description */}
      <div className="mt-1.5 flex-1">
        <h3 className="text-lg font-bold text-[#002733] dark:text-[#F0F6F6] leading-snug">
          {agent.title[lang]}
        </h3>
        <p className="mt-1.5 text-sm text-[#002733]/75 dark:text-[#F0F6F6]/72 leading-relaxed line-clamp-2">
          {agent.shortDescription[lang]}
        </p>
      </div>

      {/* Clean Action Footer with Authoritative Launcher & 1-Click Actions */}
      <div className="mt-4 pt-3.5 border-t border-[#002733]/8 dark:border-white/8 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide ${
              effectiveLauncher === 'teams'
                ? 'bg-[#8B2EFF]/12 dark:bg-[#C77DFF]/18 text-[#5E17B8] dark:text-[#DFB5FF]'
                : 'bg-[#008C82]/12 dark:bg-[#C2FE06]/14 text-[#006861] dark:text-[#C2FE06]'
            }`}
          >
            {t.launcherBadges[effectiveLauncher]}
          </span>
          <span className="text-[11px] font-medium text-[#002733]/60 dark:text-[#F0F6F6]/60 truncate">
            {t.launchers[effectiveLauncher]}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label={`${t.copyLinkBtn}: ${agent.title[lang]}`}
              title={copiedLink ? t.copiedBtn : t.copyLinkBtn}
              className="neu-btn w-8 h-8 rounded-full flex items-center justify-center text-[#002733] dark:text-[#F0F6F6] shrink-0 cursor-pointer"
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelect(agent)}
              aria-label={`${t.openAgentBtn}: ${agent.title[lang]}`}
              className="neu-btn px-3.5 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.openAgentBtn}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
            </button>
          </div>

          <a
            href={safeAgentUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.launchDirectBtn}: ${agent.title[lang]}`}
            className="neu-btn-primary px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>{t.launchDirectShortBtn}</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
