import { ArrowRight, CheckCircle2, ShieldCheck, UserCheck } from 'lucide-react';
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
    <section aria-labelledby="m365-access-heading" className="view-settle space-y-8">
      {/* Top Corporate Tenant Governance Banner */}
      <div className="hero-academy-surface organic-hero p-6 sm:p-8 lg:p-10 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#008C82] via-[#C2FE06] to-[#8B2EFF]"
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#C2FE06]">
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

          <div className="lg:col-span-4 organic-panel bg-white/8 border border-white/14 p-5 space-y-2">
            <h2 className="text-sm font-semibold text-[#C2FE06]">
              {t.m365TenantTitle}
            </h2>
            <p className="text-xs text-white/80 leading-relaxed">
              {t.m365TenantBody}
            </p>
          </div>
        </div>
      </div>

      {/* License Tier Comparison */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white">
          {t.m365TierComparisonTitle}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Premium Card */}
          <div className="neu-card organic-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-[#002733] dark:text-white">
                  Copilot 365 (Premium)
                </h3>
                <span className="font-mono-tabular text-xs font-bold text-[#008C82] dark:text-[#C2FE06]">
                  {metrics.premiumCount} {t.agentsUnit}
                </span>
              </div>
              <p className="text-sm text-[#002733]/75 dark:text-[#F0F6F6]/75">
                {t.m365PremiumSummary}
              </p>
              <ul className="space-y-2.5 pt-1">
                {t.m365PremiumPointsTemplate.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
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

          {/* Copilot Chat Card */}
          <div className="neu-card organic-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-[#002733] dark:text-white">
                  Copilot Chat
                </h3>
                <span className="font-mono-tabular text-xs font-bold text-[#006861] dark:text-[#7EE8DF]">
                  {metrics.copilotChatCount} {t.agentsUnit}
                </span>
              </div>
              <p className="text-sm text-[#002733]/75 dark:text-[#F0F6F6]/75">
                {t.m365ChatSummary}
              </p>
              <ul className="space-y-2.5 pt-1">
                {t.m365ChatPointsTemplate.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#008C82] dark:text-[#7EE8DF] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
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

      {/* 3-Step Readiness Checklist */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white">
          {t.m365ReadinessTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.m365ReadinessSteps.map((step) => (
            <div
              key={step.title}
              className="neu-panel organic-panel p-5 space-y-2"
            >
              <h3 className="text-sm font-bold text-[#008C82] dark:text-[#C2FE06]">
                {step.title}
              </h3>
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
            <h2 className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {owners.map((entry) => (
            <div
              key={entry.contact}
              className="neu-panel organic-panel p-5 space-y-3"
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
