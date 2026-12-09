import { Translations } from '../i18n/translations';
import { ThemeMode, WorkspaceTab } from '../types/catalog';
import { resolvePublicAssetUrl } from '../utils/catalogLogic';
import { PWAInstallButton } from './PWAControls';

interface FooterProps {
  theme: ThemeMode;
  catalogVersion: string;
  onSelectTab: (tab: WorkspaceTab) => void;
  onBrandEmblemClick: () => void;
  t: Translations;
}

export function Footer({
  theme,
  catalogVersion,
  onSelectTab,
  onBrandEmblemClick,
  t,
}: FooterProps) {
  const logoSrc = resolvePublicAssetUrl(
    theme === 'dark'
      ? '/assets/aistudio/Procurement_AI_Academy_Blanco_Lima_fondo_oscuro_ac4ad424.png'
      : '/assets/aistudio/Procurement_AI_Academy_Azul_fondo_claro_b4d15d58.png'
  );

  const jumpToTab = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 mt-14 border-t border-[#002733]/8 dark:border-white/10 bg-[#E9F1F1]/65 dark:bg-[#071116]/80 backdrop-blur-sm">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left: Brand & Governance Attribution (5 rapid clicks on emblem opens Stealth Builder) */}
          <div className="space-y-2.5 max-w-xl">
            <button
              type="button"
              onClick={onBrandEmblemClick}
              className="inline-flex items-center rounded-lg cursor-pointer"
              aria-label="Procurement AI Academy"
            >
              <img
                src={logoSrc}
                alt="Volkswagen Procurement AI Academy"
                className="h-8 w-auto object-contain"
              />
            </button>
            <p className="text-xs sm:text-sm font-semibold text-[#002733] dark:text-[#F0F6F6]">
              {t.footerAttribution}
            </p>
            <p className="text-xs text-[#002733]/70 dark:text-[#F0F6F6]/68 leading-relaxed">
              {t.accessBannerBody}
            </p>
            <p className="text-xs text-[#008C82] dark:text-[#C2FE06] font-medium">
              {t.footerSecurityNote}
            </p>
          </div>

          {/* Right: Lightweight Tab Links & Release Info (no duplicate language/theme controls) */}
          <div className="flex flex-col md:items-end gap-4 shrink-0">
            <nav
              aria-label={t.footerQuickLinksTitle}
              className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#002733]/80 dark:text-[#F0F6F6]/80"
            >
              <button
                type="button"
                onClick={() => jumpToTab('agents')}
                className="hover:text-[#008C82] dark:hover:text-[#C2FE06] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.navAgents}
              </button>
              <button
                type="button"
                onClick={() => jumpToTab('prompts')}
                className="hover:text-[#008C82] dark:hover:text-[#C2FE06] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.navPrompts}
              </button>
              <button
                type="button"
                onClick={() => jumpToTab('governance')}
                className="hover:text-[#008C82] dark:hover:text-[#C2FE06] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.navGovernance}
              </button>
            </nav>

            <div className="flex flex-wrap items-center md:justify-end gap-3">
              <PWAInstallButton t={t} />
              <div className="text-[11px] text-[#002733]/60 dark:text-[#F0F6F6]/55 md:text-right space-y-0.5">
                <p className="font-semibold">{t.footerGovernanceLabel}</p>
                <p className="font-mono-tabular">
                  v{catalogVersion} · @vw.com.mx · M365 Copilot
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
