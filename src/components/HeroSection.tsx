import { ArrowUpRight, Compass, ShieldCheck } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { CatalogMetrics } from '../types/catalog';

interface HeroSectionProps {
  metrics: CatalogMetrics;
  updatedAt?: string;
  isLocalPreviewActive: boolean;
  onOpenGovernance: () => void;
  onOpenGuidedHelper: () => void;
  t: Translations;
}

export function HeroSection({
  metrics,
  updatedAt,
  isLocalPreviewActive,
  onOpenGovernance,
  onOpenGuidedHelper,
  t,
}: HeroSectionProps) {
  return (
    <section
      id="governance-section"
      aria-labelledby="hero-heading"
      className="hero-academy-surface organic-hero p-6 sm:p-8 lg:p-10 text-white relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#008C82] via-[#C2FE06] to-[#8B2EFF]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-24 w-[420px] h-[300px] rounded-full hero-breath-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-20 w-72 h-72 rounded-full ambient-orb-a opacity-80"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium">
            <span className="inline-flex items-center gap-2 text-[#C7E8ED]">
              <span className="relative inline-flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="catalog-live-ring absolute inline-flex h-full w-full rounded-full bg-[#C2FE06]" />
                <span className="catalog-live-dot relative inline-flex rounded-full h-2 w-2 bg-[#C2FE06]" />
              </span>
              <span>{t.brandDivision}</span>
            </span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-[#C2FE06]">{t.heroBadge}</span>
            {updatedAt && (
              <>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-mono-tabular text-[11px] text-white/65">
                  {t.catalogUpdatedLabel}: {updatedAt}
                </span>
              </>
            )}
            {isLocalPreviewActive && (
              <>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-[#FF3CAC] font-semibold">
                  {t.builderActivePreviewNotice}
                </span>
              </>
            )}
          </div>

          <div className="space-y-3">
            <h1
              id="hero-heading"
              className="text-2xl sm:text-3xl lg:text-[2.35rem] font-bold tracking-tight text-white leading-[1.12] [text-wrap:balance]"
            >
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-[15px] text-white/78 leading-relaxed max-w-xl">
              {t.heroSubtitle}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenGuidedHelper}
                data-testid="guided-helper-trigger"
                className="px-4 py-2 rounded-full bg-[#C2FE06] hover:bg-[#d2ff3f] text-[#002733] text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.helperTriggerBtn}</span>
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-x-7 gap-y-3 pt-4 border-t border-white/12">
            <div>
              <dt className="text-[11px] text-white/62">{t.metricAgentsLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#C2FE06] mt-0.5">
                {metrics.totalAgents}
              </dd>
            </div>
            <div className="sm:border-l sm:border-white/12 sm:pl-6">
              <dt className="text-[11px] text-white/62">{t.metricPromptsLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#7EE8DF] mt-0.5">
                {metrics.totalPrompts}
              </dd>
            </div>
            <div className="sm:border-l sm:border-white/12 sm:pl-6">
              <dt className="text-[11px] text-white/62">{t.metricLicensesLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-white mt-0.5">
                {metrics.licenseTierCount}
              </dd>
            </div>
            <div className="sm:border-l sm:border-white/12 sm:pl-6">
              <dt className="text-[11px] text-white/62">{t.metricLanguagesLabel}</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#C77DFF] mt-0.5">
                {metrics.languageCount}
              </dd>
            </div>
          </dl>
        </div>

        {/* Integrated Access Summary Column (De-boxed with clean hairline divider) */}
        <div className="lg:col-span-5 pt-5 border-t border-white/12 lg:pt-0 lg:border-t-0 lg:border-l lg:pl-8 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C2FE06] shrink-0" aria-hidden="true" />
              <h2 className="text-sm sm:text-base font-semibold text-white leading-snug">
                {t.accessBannerTitle}
              </h2>
            </div>

            <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">
              {t.accessBannerBody}
            </p>
          </div>

          <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5 font-mono-tabular">
              <div className="flex items-center gap-2">
                <span className="text-[#C2FE06] font-semibold">Premium:</span>
                <span className="text-white/90">{metrics.premiumCount}</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-[#7EE8DF] font-semibold">Chat:</span>
                <span className="text-white/90">{metrics.copilotChatCount}</span>
              </div>
              <div className="text-[11px] text-white/58">{t.accessBannerDomainTag}</div>
            </div>

            <button
              type="button"
              onClick={onOpenGovernance}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/18 text-xs font-semibold text-white inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
