import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { CatalogMetrics } from '../types/catalog';

interface HeroSectionProps {
  metrics: CatalogMetrics;
  updatedAt?: string;
  isLocalPreviewActive: boolean;
  onOpenGovernance: () => void;
  t: Translations;
}

export function HeroSection({
  metrics,
  updatedAt,
  isLocalPreviewActive,
  onOpenGovernance,
  t,
}: HeroSectionProps) {
  return (
    <section
      id="governance-section"
      aria-labelledby="hero-heading"
      className="hero-academy-surface organic-hero p-5 sm:p-7 lg:p-9 text-white relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#008C82] via-[#C2FE06] to-[#8B2EFF]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-20 w-72 h-72 rounded-full ambient-orb-a opacity-90"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
            <span className="text-[#C7E8ED]">{t.brandDivision}</span>
            <span className="text-[#C2FE06]">{t.heroBadge}</span>
            {updatedAt && (
              <span className="font-mono-tabular text-[11px] text-white/65">
                {t.catalogUpdatedLabel}: {updatedAt}
              </span>
            )}
            {isLocalPreviewActive && (
              <span className="text-[#FF3CAC] font-semibold">
                {t.builderActivePreviewNotice}
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            <h1
              id="hero-heading"
              className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight text-white leading-[1.14] [text-wrap:balance]"
            >
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-[15px] text-white/80 leading-relaxed max-w-2xl">
              {t.heroSubtitle}
            </p>
          </div>

          <dl className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-x-7 gap-y-3 pt-3 border-t border-white/12">
            <div>
              <dt className="text-[11px] text-white/65">{t.metricAgentsLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#C2FE06] mt-0.5">
                {metrics.totalAgents}
              </dd>
            </div>
            <div className="sm:border-l sm:border-white/12 sm:pl-6">
              <dt className="text-[11px] text-white/65">{t.metricPromptsLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#7EE8DF] mt-0.5">
                {metrics.totalPrompts}
              </dd>
            </div>
            <div className="sm:border-l sm:border-white/12 sm:pl-6">
              <dt className="text-[11px] text-white/65">{t.metricLicensesLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-white mt-0.5">
                {metrics.licenseTierCount}
              </dd>
            </div>
            <div className="sm:border-l sm:border-white/12 sm:pl-6">
              <dt className="text-[11px] text-white/65">{t.metricLanguagesLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#C77DFF] mt-0.5">
                {metrics.languageCount}
              </dd>
            </div>
          </dl>
        </div>

        {/* Sculptural Right Access Readiness Card */}
        <div className="lg:col-span-5 flex flex-col justify-between organic-panel bg-white/7 backdrop-blur-md border border-white/14 p-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#008C82]/28 border border-[#008C82]/50 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#C2FE06]" aria-hidden="true" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-white leading-snug">
                {t.accessBannerTitle}
              </h2>
            </div>

            <p className="text-xs text-white/78 leading-relaxed">
              {t.accessBannerBody}
            </p>
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5 font-mono-tabular">
              <div className="flex items-center gap-2">
                <span className="text-[#C2FE06] font-semibold">Premium:</span>
                <span className="text-white/85">{metrics.premiumCount}</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-[#7EE8DF] font-semibold">Chat:</span>
                <span className="text-white/85">{metrics.copilotChatCount}</span>
              </div>
              <div className="text-[11px] text-white/60">{t.accessBannerDomainTag}</div>
            </div>

            <button
              type="button"
              onClick={onOpenGovernance}
              className="px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{t.heroGovernanceCta}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#C2FE06]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
