import { Moon, Search, Sun } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { Translations } from '../i18n/translations';
import { Language, ThemeMode, WorkspaceTab } from '../types/catalog';
import { resolvePublicAssetUrl } from '../utils/catalogLogic';
import { PILL_SPRING } from '../utils/motionConfig';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  activeTab: WorkspaceTab;
  isStudioOpen?: boolean;
  onChangeTab: (tab: WorkspaceTab) => void;
  onBrandEmblemClick: () => void;
  onOpenCommandPalette: () => void;
  t: Translations;
}

const LANGUAGES: Language[] = ['es', 'en', 'de'];

export function Header({
  lang,
  onChangeLang,
  theme,
  onChangeTheme,
  activeTab,
  isStudioOpen = false,
  onChangeTab,
  onBrandEmblemClick,
  onOpenCommandPalette,
  t,
}: HeaderProps) {
  const logoSrc = resolvePublicAssetUrl(
    theme === 'dark'
      ? '/assets/aistudio/Procurement_AI_Academy_Blanco_Lima_fondo_oscuro_ac4ad424.png'
      : '/assets/aistudio/Procurement_AI_Academy_Azul_fondo_claro_b4d15d58.png'
  );

  const navItems: { key: WorkspaceTab; label: string; shortLabel: string }[] = [
    { key: 'agents', label: t.navAgents, shortLabel: t.navAgentsShort },
    { key: 'prompts', label: t.navPrompts, shortLabel: t.navPromptsShort },
    { key: 'governance', label: t.navGovernance, shortLabel: t.navGovernanceShort },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 neu-btn-primary px-4 py-2 rounded-full text-xs font-semibold"
      >
        {t.skipToContent}
      </a>
      <header className="sticky top-2.5 sm:top-4 z-30 px-3 sm:px-6 lg:px-10 pointer-events-none">
        <div className="max-w-[1380px] mx-auto pointer-events-auto">
          <div className="liquid-glass-pill rounded-full px-3.5 sm:px-5 h-13 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
            {/* Left: Brand Emblem (Home + 5-click stealth maintainer unlock) */}
            <button
              type="button"
              onClick={onBrandEmblemClick}
              className="press-scale relative flex items-center shrink-0 rounded-full px-1.5 py-0.5 cursor-pointer"
              aria-label="Procurement AI Academy — Agent Hub"
            >
              <img
                src={logoSrc}
                alt="Volkswagen Procurement AI Academy"
                className="relative h-6 sm:h-8 w-auto object-contain"
              />
            </button>

          {/* Center: Floating Pill Tabs */}
          <LayoutGroup id="header-desktop-nav">
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center p-1 rounded-full neu-inset gap-1"
            >
              {navItems.map((item) => {
                const isActive = !isStudioOpen && activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onChangeTab(item.key)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative px-4 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-white font-semibold'
                        : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layout="position"
                        layoutId="header-nav-pill"
                        style={{ borderRadius: 9999 }}
                        transition={PILL_SPRING}
                        aria-hidden="true"
                        className="neu-btn-active absolute inset-0 rounded-full"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* Right: Quick Find + Compact Light/Dark Switch + ES | EN | DE Selector */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label={t.cmdPaletteTitle}
              title={t.cmdPaletteBtn}
              data-testid="header-command-palette-btn"
              className="neu-inset px-2 sm:px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-[#002733]/80 dark:text-[#F0F6F6]/85 hover:text-[#002733] dark:hover:text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <Search
                className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                aria-hidden="true"
              />
              <span className="hidden xl:inline font-mono-tabular">⌘K</span>
            </button>

            <LayoutGroup id="header-theme-switch">
              <div
                role="group"
                aria-label={t.themeLabel}
                className="neu-inset p-0.5 sm:p-1 rounded-full flex items-center gap-0.5 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  aria-pressed={theme === 'light'}
                  aria-label={t.themes.light}
                  title={t.themes.light}
                  className={`relative px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
                    theme === 'light'
                      ? 'text-white'
                      : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  {theme === 'light' && (
                    <motion.span
                      layout="position"
                      layoutId="header-theme-pill"
                      style={{ borderRadius: 9999 }}
                      transition={PILL_SPRING}
                      aria-hidden="true"
                      className="neu-btn-active absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden lg:inline">{t.themes.light}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  aria-label={t.themes.dark}
                  title={t.themes.dark}
                  className={`relative px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
                    theme === 'dark'
                      ? 'text-white'
                      : 'text-[#002733]/70 dark:text-[#F0F6F6]/70 hover:text-[#002733] dark:hover:text-white'
                  }`}
                >
                  {theme === 'dark' && (
                    <motion.span
                      layout="position"
                      layoutId="header-theme-pill"
                      style={{ borderRadius: 9999 }}
                      transition={PILL_SPRING}
                      aria-hidden="true"
                      className="neu-btn-active absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden lg:inline">{t.themes.dark}</span>
                  </span>
                </button>
              </div>
            </LayoutGroup>

            <LayoutGroup id="header-lang-switch">
              <div
                role="group"
                aria-label="Language selector"
                className="neu-inset p-0.5 sm:p-1 rounded-full flex items-center gap-0.5 shrink-0"
              >
                {LANGUAGES.map((code) => {
                  const isActive = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeLang(code)}
                      aria-pressed={isActive}
                      className={`relative px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'text-white'
                          : 'text-[#002733]/75 dark:text-[#F0F6F6]/75 hover:text-[#002733] dark:hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layout="position"
                          layoutId="header-lang-pill"
                          style={{ borderRadius: 9999 }}
                          transition={PILL_SPRING}
                          aria-hidden="true"
                          className="neu-btn-active absolute inset-0 rounded-full"
                        />
                      )}
                      <span className="relative z-10">{code.toUpperCase()}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        </div>

        {/* Compact Floating Sub-Pill on Mobile */}
        <LayoutGroup id="header-mobile-nav">
          <nav
            aria-label="Mobile navigation"
            className="md:hidden mt-2 mx-auto w-fit max-w-full liquid-glass-pill rounded-full p-1 flex items-center justify-center gap-1"
          >
            {navItems.map((item) => {
              const isActive = !isStudioOpen && activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onChangeTab(item.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-3.5 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-[#002733]/75 dark:text-[#F0F6F6]/75'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layout="position"
                      layoutId="mobile-nav-pill"
                      style={{ borderRadius: 9999 }}
                      transition={PILL_SPRING}
                      aria-hidden="true"
                      className="neu-btn-active absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </LayoutGroup>
        </div>
      </header>
    </>
  );
}
