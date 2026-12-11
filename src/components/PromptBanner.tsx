import { memo } from 'react';
import { AccentColor, Language, PromptArtworkTheme, PromptItem } from '../types/catalog';
import { Translations } from '../i18n/translations';
import { normalizePromptComplexity } from '../utils/catalogLogic';

interface PromptBannerProps {
  prompt: PromptItem;
  lang: Language;
  t: Translations;
}

const BANNER_THEMES: Record<
  AccentColor,
  {
    bgFrom: string;
    bgTo: string;
    primary: string;
    secondary: string;
    gridStroke: string;
  }
> = {
  teal: {
    bgFrom: '#002733',
    bgTo: '#004A59',
    primary: '#008C82',
    secondary: '#C2FE06',
    gridStroke: 'rgba(240, 246, 246, 0.08)',
  },
  neon: {
    bgFrom: '#1E0B4D',
    bgTo: '#2E136B',
    primary: '#C77DFF',
    secondary: '#C2FE06',
    gridStroke: 'rgba(199, 125, 255, 0.1)',
  },
  lime: {
    bgFrom: '#002733',
    bgTo: '#0C3B46',
    primary: '#C2FE06',
    secondary: '#008C82',
    gridStroke: 'rgba(194, 254, 6, 0.09)',
  },
  orchid: {
    bgFrom: '#1E0B4D',
    bgTo: '#002733',
    primary: '#C77DFF',
    secondary: '#7EE8DF',
    gridStroke: 'rgba(199, 125, 255, 0.09)',
  },
};

function renderPromptArtwork(
  theme: PromptArtworkTheme,
  colors: (typeof BANNER_THEMES)['teal']
) {
  switch (theme) {
    case 'data-grid':
      return (
        <g transform="translate(278, 12)">
          <rect x="0" y="6" width="110" height="72" rx="8" fill="rgba(255,255,255,0.06)" stroke={colors.primary} strokeWidth="1.2" />
          <rect x="0" y="6" width="110" height="16" rx="8" fill={colors.primary} fillOpacity="0.28" />
          <line x1="36" y1="22" x2="36" y2="74" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <line x1="72" y1="22" x2="72" y2="74" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <line x1="8" y1="40" x2="102" y2="40" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <line x1="8" y1="57" x2="102" y2="57" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <rect x="40" y="27" width="28" height="8" rx="2.5" fill={colors.secondary} />
          <rect x="76" y="44" width="22" height="8" rx="2.5" fill={colors.primary} />
          <rect x="12" y="61" width="20" height="8" rx="2.5" fill="rgba(255,255,255,0.4)" />
        </g>
      );

    case 'mail-dispatch':
      return (
        <g transform="translate(276, 16)">
          <rect x="14" y="10" width="88" height="56" rx="8" fill="rgba(255,255,255,0.07)" stroke={colors.secondary} strokeWidth="1.3" />
          <path d="M16 14 L58 42 L100 14" fill="none" stroke={colors.primary} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="98" cy="14" r="9" fill={colors.bgFrom} stroke={colors.secondary} strokeWidth="1.5" />
          <path d="M94 14 L97 17 L103 11" fill="none" stroke={colors.secondary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="28" y1="52" x2="72" y2="52" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'calendar-timeline':
      return (
        <g transform="translate(280, 14)">
          <rect x="6" y="10" width="96" height="64" rx="8" fill="rgba(255,255,255,0.06)" stroke={colors.primary} strokeWidth="1.2" />
          <rect x="6" y="10" width="96" height="16" rx="8" fill={colors.primary} fillOpacity="0.3" />
          <circle cx="28" cy="10" r="3" fill={colors.secondary} />
          <circle cx="80" cy="10" r="3" fill={colors.secondary} />
          <rect x="16" y="34" width="38" height="10" rx="3" fill={colors.secondary} fillOpacity="0.9" />
          <rect x="60" y="34" width="32" height="10" rx="3" fill="rgba(255,255,255,0.22)" />
          <rect x="16" y="50" width="24" height="10" rx="3" fill="rgba(255,255,255,0.22)" />
          <rect x="46" y="50" width="46" height="10" rx="3" fill={colors.primary} fillOpacity="0.65" />
        </g>
      );

    case 'deck-slides':
      return (
        <g transform="translate(274, 14)">
          <rect x="18" y="4" width="84" height="54" rx="7" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <rect x="6" y="14" width="92" height="58" rx="8" fill={colors.bgFrom} stroke={colors.primary} strokeWidth="1.4" />
          <rect x="16" y="24" width="44" height="7" rx="3" fill="#FFFFFF" fillOpacity="0.85" />
          <rect x="16" y="38" width="28" height="24" rx="4" fill={colors.primary} fillOpacity="0.35" stroke={colors.secondary} strokeWidth="1" />
          <rect x="52" y="40" width="36" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" />
          <rect x="52" y="51" width="26" height="5" rx="2.5" fill={colors.secondary} fillOpacity="0.85" />
        </g>
      );

    case 'market-pulse':
      return (
        <g transform="translate(270, 14)">
          <line x1="12" y1="68" x2="114" y2="68" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <path
            d="M14 60 C34 56, 44 34, 62 42 C78 50, 92 22, 112 16"
            fill="none"
            stroke={colors.secondary}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="62" cy="42" r="4" fill={colors.primary} stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="112" cy="16" r="5" fill={colors.secondary} />
          <rect x="20" y="16" width="38" height="16" rx="5" fill="rgba(255,255,255,0.08)" stroke={colors.primary} strokeWidth="1" />
        </g>
      );

    case 'strategy-compass':
      return (
        <g transform="translate(334, 48)">
          <circle r="34" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <circle r="22" fill={colors.primary} fillOpacity="0.16" stroke={colors.primary} strokeWidth="1.4" />
          <polygon points="0,-16 6,0 0,16 -6,0" fill={colors.secondary} />
          <circle r="3.5" fill={colors.bgFrom} stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="-56" y="-20" width="24" height="10" rx="3" fill="rgba(255,255,255,0.16)" />
          <rect x="-52" y="8" width="20" height="10" rx="3" fill={colors.primary} fillOpacity="0.45" />
        </g>
      );

    case 'knowledge-brief':
    default:
      return (
        <g transform="translate(282, 14)">
          <rect x="8" y="8" width="84" height="64" rx="8" fill="rgba(255,255,255,0.06)" stroke={colors.primary} strokeWidth="1.3" />
          <rect x="20" y="20" width="34" height="7" rx="3" fill={colors.secondary} />
          <rect x="20" y="34" width="58" height="5" rx="2.5" fill="rgba(255,255,255,0.6)" />
          <rect x="20" y="45" width="48" height="5" rx="2.5" fill="rgba(255,255,255,0.38)" />
          <rect x="20" y="56" width="52" height="5" rx="2.5" fill={colors.primary} fillOpacity="0.8" />
        </g>
      );
  }
}

export const PromptBanner = memo(function PromptBanner({ prompt, lang, t }: PromptBannerProps) {
  const accent = prompt.accentColor ?? 'teal';
  const colors = BANNER_THEMES[accent] ?? BANNER_THEMES.teal;
  const theme = prompt.artworkTheme ?? 'knowledge-brief';
  const isPremium = prompt.recommendedTool === 'Copilot 365 (Premium)';
  const complexity = normalizePromptComplexity(prompt.complexity);
  const code = prompt.code || prompt.id.toUpperCase();

  return (
    <div
      className="organic-banner relative overflow-hidden select-none text-white p-4 sm:px-5 sm:py-4"
      style={{
        background: `linear-gradient(135deg, ${colors.bgFrom} 0%, ${colors.bgTo} 100%)`,
      }}
    >
      {/* Top VW Academy Gradient Hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[3px]"
        style={{
          background: `linear-gradient(90deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
        }}
      />

      {/* Deterministic SVG Motif Layer */}
      <svg
        viewBox="0 0 400 96"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`prompt-dots-${prompt.id}`}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill={colors.gridStroke} />
          </pattern>
        </defs>
        <rect width="400" height="96" fill={`url(#prompt-dots-${prompt.id})`} />
        {renderPromptArtwork(theme, colors)}
      </svg>

      {/* Readable Scrim so Title & Metadata Remain High-Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(0, 26, 34, 0.92) 0%, rgba(0, 26, 34, 0.78) 68%, rgba(0, 26, 34, 0.34) 100%)',
        }}
      />

      <div className="relative z-10 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-x-3 gap-y-1 text-[11px] pr-4 sm:pr-6">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
            <span className="font-mono-tabular font-bold tracking-wider text-white">
              {code}
            </span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span className="font-semibold text-[#C2FE06] truncate">
              {t.domains[prompt.domainKey]}
            </span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span className="text-white/75 font-medium truncate">
              {prompt.category[lang]}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-[11px]">
            <span className="font-medium text-white/80">
              {t.promptComplexities[complexity]}
            </span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span
              className={`font-mono-tabular font-semibold ${
                isPremium ? 'text-[#C2FE06]' : 'text-[#7EE8DF]'
              }`}
            >
              {isPremium
                ? t.filterLicenseShort.premium
                : t.filterLicenseShort.chat}
            </span>
          </div>
        </div>

        <h2 className="pr-10 sm:pr-24 text-base sm:text-lg font-bold text-white leading-snug tracking-tight">
          {prompt.title[lang]}
        </h2>
      </div>
    </div>
  );
});
