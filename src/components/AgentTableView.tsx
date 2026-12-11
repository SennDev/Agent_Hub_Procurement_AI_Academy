import { useState } from 'react';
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

interface AgentTableViewProps {
  agents: AgentItem[];
  lang: Language;
  licenseProfile?: LicenseProfile;
  pinnedIds: string[];
  onTogglePin: (agentId: string) => void;
  onSelect: (agent: AgentItem) => void;
  onRecordRecent?: (type: 'agent' | 'prompt', id: string) => void;
  onNotifyToast?: (message: string) => void;
  t: Translations;
}

export function AgentTableView({
  agents,
  lang,
  licenseProfile = 'all',
  pinnedIds,
  onTogglePin,
  onSelect,
  onRecordRecent,
  onNotifyToast,
  t,
}: AgentTableViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = async (agentId: string, url: string) => {
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedId(agentId);
      onNotifyToast?.(t.toastLinkCopied);
      setTimeout(() => setCopiedId((prev) => (prev === agentId ? null : prev)), 2000);
    }
  };

  const handleOpenDetails = (agent: AgentItem) => {
    onRecordRecent?.('agent', agent.id);
    onSelect(agent);
  };

  return (
    <div data-testid="agents-table" className="space-y-3">
      {/* Desktop Compact Neomorphic Table */}
      <div className="hidden md:block neu-panel organic-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#002733]/10 dark:border-white/10 text-[11px] font-semibold uppercase tracking-wider text-[#002733]/60 dark:text-[#F0F6F6]/60">
                <th scope="col" className="py-3.5 pl-5 pr-3 w-20">
                  {t.tableColCode}
                </th>
                <th scope="col" className="py-3.5 px-3">
                  {t.tableColAgent}
                </th>
                <th scope="col" className="py-3.5 px-3 w-44">
                  {t.tableColDomain}
                </th>
                <th scope="col" className="py-3.5 px-3 w-36">
                  {t.tableColLicense}
                </th>
                <th scope="col" className="py-3.5 pl-3 pr-5 text-right w-[270px]">
                  {t.tableColAction}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#002733]/8 dark:divide-white/8">
              {agents.map((agent) => {
                const isPinned = pinnedIds.includes(agent.id);
                const safeUrl = validateAgentLaunchUrl(agent.url).normalizedUrl;
                const launcher = inferLauncherType(safeUrl, agent.launcherType);
                const isPremium = agent.license === 'Copilot 365 (Premium)';
                const isCopied = copiedId === agent.id;

                return (
                  <tr
                    key={agent.id}
                    data-testid={`agent-row-${agent.id}`}
                    className="hover:bg-[#008C82]/[0.04] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-3 align-top">
                      <span className="font-mono-tabular text-xs font-bold text-[#008C82] dark:text-[#C2FE06]">
                        {agent.code}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 align-top min-w-0">
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(agent)}
                        className="text-left text-sm font-bold text-[#002733] dark:text-white hover:text-[#008C82] dark:hover:text-[#C2FE06] transition-colors cursor-pointer"
                      >
                        {agent.title[lang]}
                      </button>
                      <p className="mt-0.5 text-xs text-[#002733]/72 dark:text-[#F0F6F6]/70 line-clamp-1">
                        {agent.shortDescription[lang]}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 align-top text-xs text-[#002733]/80 dark:text-[#F0F6F6]/80">
                      <div className="font-medium truncate max-w-[165px]">
                        {agent.domain?.[lang] || t.domains[agent.domainKey]}
                      </div>
                      <div className="inline-flex items-center gap-1 mt-0.5 text-[11px] text-[#002733]/60 dark:text-[#F0F6F6]/60">
                        {launcher === 'teams' ? (
                          <Users className="w-3 h-3 text-[#8B2EFF] dark:text-[#C77DFF]" aria-hidden="true" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                        )}
                        <span>{t.launcherBadges[launcher]}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-top">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isPremium
                            ? 'bg-[#002733]/8 dark:bg-[#C2FE06]/15 text-[#006861] dark:text-[#C2FE06]'
                            : 'bg-[#8B2EFF]/10 dark:bg-[#C77DFF]/18 text-[#5D17B8] dark:text-[#E0B3FF]'
                        }`}
                      >
                        {isPremium
                          ? t.filterLicenseShort.premium
                          : t.filterLicenseShort.chat}
                      </span>
                      {licenseProfile === 'Copilot Chat' && isPremium && (
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(agent)}
                          className="block mt-1 text-[11px] font-semibold text-[#5E17B8] dark:text-[#DFB5FF] hover:underline cursor-pointer"
                        >
                          {t.chatAltViewBtn}
                        </button>
                      )}
                    </td>

                    <td className="py-3.5 pl-3 pr-5 align-top">
                      <div className="flex items-center justify-end gap-1.5">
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
                          className={`p-1.5 rounded-full cursor-pointer ${
                            isPinned
                              ? 'text-[#008C82] dark:text-[#C2FE06] bg-[#008C82]/12 dark:bg-[#C2FE06]/14'
                              : 'neu-btn-ghost text-[#002733]/50 dark:text-[#F0F6F6]/50 hover:text-[#008C82] dark:hover:text-[#C2FE06]'
                          }`}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleCopyLink(agent.id, safeUrl)}
                          aria-label={`${t.copyLinkBtn}: ${agent.title[lang]}`}
                          title={isCopied ? t.copiedBtn : t.copyLinkBtn}
                          className="neu-btn-ghost w-7 h-7 rounded-full flex items-center justify-center text-[#002733]/65 dark:text-[#F0F6F6]/65 hover:text-[#008C82] dark:hover:text-[#C2FE06] cursor-pointer"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDetails(agent)}
                          className="neu-btn px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <span>{t.openAgentBtn}</span>
                          <ArrowUpRight className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                        </button>

                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onRecordRecent?.('agent', agent.id)}
                          aria-label={`${t.launchDirectBtn}: ${agent.title[lang]}`}
                          className="neu-btn-primary px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>
                            {launcher === 'teams' ? t.launchTeamsBtn : t.launchM365Btn}
                          </span>
                          <ExternalLink className="w-3 h-3 text-[#C2FE06]" aria-hidden="true" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Compact Stacked Rows (Zero Horizontal Overflow) */}
      <div className="md:hidden space-y-2.5">
        {agents.map((agent) => {
          const isPinned = pinnedIds.includes(agent.id);
          const safeUrl = validateAgentLaunchUrl(agent.url).normalizedUrl;
          const launcher = inferLauncherType(safeUrl, agent.launcherType);
          const isPremium = agent.license === 'Copilot 365 (Premium)';

          return (
            <article
              key={agent.id}
              data-testid={`agent-mobile-row-${agent.id}`}
              className="neu-list-row organic-panel p-3.5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#002733]/65 dark:text-[#F0F6F6]/65">
                    <span className="font-mono-tabular font-bold text-[#008C82] dark:text-[#C2FE06]">
                      {agent.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">
                      {agent.domain?.[lang] || t.domains[agent.domainKey]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold">
                      {isPremium
                        ? t.filterLicenseShort.premium
                        : t.filterLicenseShort.chat}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#002733] dark:text-white leading-snug">
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(agent)}
                      className="text-left hover:text-[#008C82] dark:hover:text-[#C2FE06] cursor-pointer"
                    >
                      {agent.title[lang]}
                    </button>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onTogglePin(agent.id)}
                  aria-pressed={isPinned}
                  aria-label={isPinned ? t.unpinAgentLabel : t.pinAgentLabel}
                  className={`p-1.5 rounded-full shrink-0 cursor-pointer ${
                    isPinned
                      ? 'text-[#008C82] dark:text-[#C2FE06] bg-[#008C82]/12 dark:bg-[#C2FE06]/14'
                      : 'neu-btn-ghost text-[#002733]/45 dark:text-[#F0F6F6]/45'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenDetails(agent)}
                  className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{t.openAgentBtn}</span>
                  <ArrowUpRight className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                </button>

                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onRecordRecent?.('agent', agent.id)}
                  className="neu-btn-primary px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1"
                >
                  <span>
                    {launcher === 'teams' ? t.launchTeamsBtn : t.launchM365Btn}
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#C2FE06]" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
