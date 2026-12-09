import { ArrowUpRight, Bookmark } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { AgentItem, Language } from '../types/catalog';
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

      {/* Clean Action Row with Smart Launcher Indicator */}
      <div className="mt-4 pt-3.5 border-t border-[#002733]/8 dark:border-white/8 flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium text-[#002733]/55 dark:text-[#F0F6F6]/55 truncate">
          {t.launchers[agent.launcherType ?? 'm365']}
        </span>

        <button
          type="button"
          onClick={() => onSelect(agent)}
          aria-label={`${t.openAgentBtn}: ${agent.title[lang]}`}
          className="neu-btn-primary px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t.openAgentBtn}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
