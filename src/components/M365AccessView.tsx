import { ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { AgentItem, CatalogMetrics, Language } from '../types/catalog';
import { deriveOwnerDirectory } from '../utils/catalogLogic';

interface M365AccessViewProps {
  agents: AgentItem[];
  metrics: CatalogMetrics;
  updatedAt?: string;
  lang: Language;
  onGoToAgents: (licenseFilter?: 'Copilot 365 (Premium)' | 'Copilot Chat') => void;
  t: Translations;
}

export function M365AccessView({
  agents,
  metrics,
  updatedAt,
  lang,
  onGoToAgents,
  t,
}: M365AccessViewProps) {
  const owners = deriveOwnerDirectory(agents);
  const interpolatePoint = (tpl: string) =>
    tpl
      .replace('{premiumCount}', String(metrics.premiumCount))
      .replace('{totalAgents}', String(metrics.totalAgents))
      .replace('{chatCount}', String(metrics.copilotChatCount));

  return (
    <section aria-labelledby="m365-access-heading" className="view-settle space-y-10">
      {/* Top Corporate Tenant Governance Banner (De-boxed integrated right column) */}
      <div className="hero-academy-surface organic-hero p-6 sm:p-8 lg:p-10 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#008C82] via-[#C2FE06] to-[#8B2EFF]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-20 w-[380px] h-[260px] rounded-full hero-breath-glow"
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#C2FE06]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{t.accessBannerDomainTag}</span>
              </span>
              {updatedAt && (
                <span className="font-mono-tabular text-[11px] font-medium text-white/65">
                  · {t.catalogUpdatedLabel}: {updatedAt}
                </span>
              )}
            </div>
            <h1
              id="m365-access-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]"
            >
              {t.m365Title}
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
              {t.m365Subtitle}
            </p>
          </div>

          <div className="lg:col-span-5 pt-5 border-t border-white/12 lg:pt-0 lg:border-t-0 lg:border-l lg:pl-8 space-y-2">
            <h2 className="text-sm font-semibold text-[#C2FE06]">
              {t.m365TenantTitle}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              {t.m365TenantBody}
            </p>
          </div>
        </div>
      </div>

      {/* Unified Side-by-Side License Comparison (Clean hairline comparison, zero checkmark clutter) */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white tracking-tight">
          {t.m365TierComparisonTitle}
        </h2>

        <div className="neu-panel organic-card overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#002733]/10 dark:divide-white/10">
          {/* Copilot 365 (Premium) Column */}
          <div className="p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-bold text-[#002733] dark:text-white">
                  Copilot 365 (Premium)
                </h3>
                <span className="font-mono-tabular text-xs font-bold text-[#008C82] dark:text-[#C2FE06] shrink-0">
                  {metrics.premiumCount} {t.agentsUnit}
                </span>
              </div>
              <p className="text-sm text-[#002733]/75 dark:text-[#F0F6F6]/75 leading-relaxed">
                {t.m365PremiumSummary}
              </p>
              <ul className="divide-y divide-[#002733]/8 dark:divide-white/8 border-t border-[#002733]/8 dark:border-white/8">
                {t.m365PremiumPointsTemplate.map((point, idx) => (
                  <li
                    key={idx}
                    className="py-2.5 text-xs sm:text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85 flex items-baseline gap-2.5"
                  >
                    <span className="font-mono-tabular text-[11px] font-bold text-[#008C82] dark:text-[#C2FE06] shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{interpolatePoint(point)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onGoToAgents('Copilot 365 (Premium)')}
              className="neu-btn-primary self-start px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Copilot 365 (Premium)</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
            </button>
          </div>

          {/* Copilot Chat Column */}
          <div className="p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-bold text-[#002733] dark:text-white">
                  Copilot Chat
                </h3>
                <span className="font-mono-tabular text-xs font-bold text-[#006861] dark:text-[#7EE8DF] shrink-0">
                  {metrics.copilotChatCount} {t.agentsUnit}
                </span>
              </div>
              <p className="text-sm text-[#002733]/75 dark:text-[#F0F6F6]/75 leading-relaxed">
                {t.m365ChatSummary}
              </p>
              <ul className="divide-y divide-[#002733]/8 dark:divide-white/8 border-t border-[#002733]/8 dark:border-white/8">
                {t.m365ChatPointsTemplate.map((point, idx) => (
                  <li
                    key={idx}
                    className="py-2.5 text-xs sm:text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85 flex items-baseline gap-2.5"
                  >
                    <span className="font-mono-tabular text-[11px] font-bold text-[#008C82] dark:text-[#7EE8DF] shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{interpolatePoint(point)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onGoToAgents('Copilot Chat')}
              className="neu-btn self-start px-4 py-2 rounded-full text-xs font-semibold text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Copilot Chat</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Step Readiness Strip (Editorial Neomorphic Rows) */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white tracking-tight">
          {t.m365ReadinessTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
          {t.m365ReadinessSteps.map((step, idx) => (
            <div
              key={step.title}
              className="neu-list-row organic-panel p-5 space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded-md neu-inset text-[#008C82] dark:text-[#C2FE06]">
                  0{idx + 1}
                </span>
                <h3 className="text-sm font-bold text-[#002733] dark:text-white">
                  {step.title.replace(/^0\d\.\s*/, '')}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#002733]/78 dark:text-[#F0F6F6]/78 leading-relaxed">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* M-BZ Owners Directory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white tracking-tight">
              {t.m365OwnersTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#002733]/70 dark:text-[#F0F6F6]/70">
              {t.m365OwnersSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGoToAgents()}
            className="neu-btn-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>{t.m365BackToCatalogBtn}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {owners.map((entry) => (
            <div
              key={entry.contact}
              className="neu-panel organic-panel p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <UserCheck
                    className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-[#002733] dark:text-white truncate">
                    {entry.contact}
                  </h3>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-[#008C82] dark:text-[#C2FE06] shrink-0">
                  {entry.agentIds.length} {t.agentsUnit}
                </span>
              </div>

              <p className="text-xs text-[#002733]/75 dark:text-[#F0F6F6]/75 leading-relaxed">
                {entry.agentTitles.map((title) => title[lang]).join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
