import { memo, useState } from 'react';
import { Translations } from '../i18n/translations';
import { AgentItem, ArtworkTheme, Language } from '../types/catalog';
import { isSafeImageUrl, isValidHttpsUrl, resolvePublicAssetUrl } from '../utils/catalogLogic';

interface AgentBannerProps {
  agent: AgentItem;
  lang: Language;
  compact?: boolean;
  showLicenseBadge?: boolean;
  t?: Translations;
}

const AVAILABLE_BANNERS = new Set<string>(
  typeof __AVAILABLE_AGENT_BANNERS__ !== 'undefined' ? __AVAILABLE_AGENT_BANNERS__ : []
);

const PALETTE_THEMES: Record<
  AgentItem['accentColor'],
  {
    bgFrom: string;
    bgTo: string;
    primary: string;
    secondary: string;
    highlight: string;
    gridStroke: string;
  }
> = {
  teal: {
    bgFrom: '#002733',
    bgTo: '#004A59',
    primary: '#008C82',
    secondary: '#C2FE06',
    highlight: '#F0F6F6',
    gridStroke: 'rgba(240, 246, 246, 0.08)',
  },
  neon: {
    bgFrom: '#1E0B4D',
    bgTo: '#311473',
    primary: '#8B2EFF',
    secondary: '#C77DFF',
    highlight: '#F3EEFF',
    gridStroke: 'rgba(199, 125, 255, 0.1)',
  },
  lime: {
    bgFrom: '#002733',
    bgTo: '#0B3540',
    primary: '#C2FE06',
    secondary: '#008C82',
    highlight: '#FFFFFF',
    gridStroke: 'rgba(194, 254, 6, 0.09)',
  },
  orchid: {
    bgFrom: '#1E0B4D',
    bgTo: '#002733',
    primary: '#C77DFF',
    secondary: '#8B2EFF',
    highlight: '#F3EEFF',
    gridStroke: 'rgba(199, 125, 255, 0.09)',
  },
};

function renderThemeIllustration(
  theme: ArtworkTheme,
  colors: (typeof PALETTE_THEMES)['teal']
) {
  switch (theme) {
    case 'excel-grid':
      return (
        <g>
          {/* Isometric 3D spreadsheet grid */}
          <g transform="translate(115, 28)">
            <rect x="0" y="18" width="170" height="106" rx="10" fill="rgba(255,255,255,0.06)" stroke={colors.primary} strokeWidth="1.5" />
            <rect x="0" y="18" width="170" height="24" rx="10" fill={colors.primary} fillOpacity="0.35" />
            {[0, 1, 2, 3].map((row) => (
              <line key={row} x1="12" y1={56 + row * 17} x2="158" y2={56 + row * 17} stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
            ))}
            {[45, 95, 132].map((col) => (
              <line key={col} x1={col} y1="42" x2={col} y2="118" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            ))}
            {/* Floating active cells */}
            <rect x="49" y="45" width="42" height="10" rx="3" fill={colors.secondary} />
            <rect x="99" y="62" width="29" height="10" rx="3" fill={colors.primary} />
            <rect x="136" y="79" width="18" height="10" rx="3" fill={colors.secondary} fillOpacity="0.85" />
            <rect x="14" y="96" width="27" height="10" rx="3" fill="rgba(255,255,255,0.35)" />
          </g>
          {/* Floating data block */}
          <g transform="translate(262, 18)">
            <rect x="0" y="0" width="42" height="28" rx="6" fill={colors.bgFrom} stroke={colors.secondary} strokeWidth="1.5" />
            <path d="M10 18 L17 11 L23 15 L32 7" fill="none" stroke={colors.secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'urgent-radar':
      return (
        <g>
          {/* Radar circles */}
          <g transform="translate(200, 90)">
            <circle r="58" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            <circle r="40" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
            <circle r="22" fill="rgba(194,254,6,0.08)" stroke={colors.primary} strokeWidth="1.5" />
            <path d="M0 0 L42 -34 A54 54 0 0 1 52 12 Z" fill={colors.primary} fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5" fill={colors.primary} />
            {/* Priority envelope target */}
            <g transform="translate(28, -32)">
              <rect x="-14" y="-10" width="28" height="20" rx="4" fill={colors.bgFrom} stroke="#FF3CAC" strokeWidth="1.8" />
              <path d="M-13 -8 L0 2 L13 -8" fill="none" stroke="#FF3CAC" strokeWidth="1.6" />
            </g>
            {/* Secondary envelope */}
            <g transform="translate(-44, 18)">
              <rect x="-12" y="-8" width="24" height="16" rx="3" fill={colors.bgFrom} stroke={colors.secondary} strokeWidth="1.4" />
              <path d="M-11 -6 L0 1 L11 -6" fill="none" stroke={colors.secondary} strokeWidth="1.3" />
            </g>
          </g>
        </g>
      );

    case 'executive-quill':
      return (
        <g>
          {/* Corporate envelope */}
          <g transform="translate(110, 48)">
            <rect x="0" y="16" width="150" height="84" rx="10" fill="rgba(255,255,255,0.06)" stroke={colors.secondary} strokeWidth="1.4" />
            <path d="M4 20 L75 64 L146 20" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
            {/* Luminous written lines */}
            <line x1="22" y1="74" x2="105" y2="74" stroke={colors.secondary} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="22" y1="85" x2="82" y2="85" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" />
          </g>
          {/* Modern stylus/quill nib */}
          <g transform="translate(238, 22) rotate(24)">
            <path d="M24 0 L38 14 L18 68 L6 72 L10 58 Z" fill={colors.primary} fillOpacity="0.9" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="21" cy="36" r="3" fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'audio-transcript':
      return (
        <g>
          {/* Soundwaves on left */}
          <g transform="translate(76, 90)">
            {[-28, -42, -20, -50, -34, -18, -38].map((h, idx) => (
              <rect
                key={idx}
                x={idx * 12}
                y={h / 2}
                width="6"
                height={Math.abs(h)}
                rx="3"
                fill={idx % 2 === 0 ? colors.primary : colors.secondary}
              />
            ))}
          </g>
          {/* Transformation arrow */}
          <path d="M170 90 L196 90" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeDasharray="3 3" />
          <path d="M192 85 L199 90 L192 95" fill="none" stroke={colors.secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Structured minutes sheet */}
          <g transform="translate(212, 34)">
            <rect x="0" y="0" width="112" height="112" rx="10" fill="rgba(255,255,255,0.07)" stroke={colors.primary} strokeWidth="1.5" />
            {[24, 46, 68, 90].map((y, idx) => (
              <g key={y}>
                <circle cx="20" cy={y} r="4" fill={idx === 0 ? colors.secondary : colors.primary} />
                <rect x="32" y={y - 3} width={idx === 1 ? 56 : 64} height="6" rx="3" fill="rgba(255,255,255,0.5)" />
              </g>
            ))}
          </g>
        </g>
      );

    case 'grammar-check':
      return (
        <g>
          {/* Sculpted Aa typographic block */}
          <g transform="translate(92, 36)">
            <rect x="0" y="0" width="128" height="106" rx="14" fill="rgba(255,255,255,0.06)" stroke={colors.primary} strokeWidth="1.5" />
            <text x="26" y="68" fill="#FFFFFF" fontSize="48" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              Aa
            </text>
            <line x1="26" y1="84" x2="102" y2="84" stroke={colors.secondary} strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Verification badge */}
          <g transform="translate(258, 88)">
            <circle r="34" fill={colors.bgFrom} stroke={colors.primary} strokeWidth="2.5" />
            <circle r="24" fill={colors.primary} fillOpacity="0.2" />
            <path d="M-11 1 L-3 9 L13 -9" fill="none" stroke="#C2FE06" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'parts-scanner':
      return (
        <g>
          {/* Precision automotive gear */}
          <g transform="translate(158, 90)">
            <circle r="36" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="8" strokeDasharray="12 6" />
            <circle r="22" fill="rgba(0,140,130,0.22)" stroke={colors.primary} strokeWidth="2.5" />
            <circle r="8" fill={colors.bgFrom} stroke="#FFFFFF" strokeWidth="2" />
          </g>
          {/* Laser scanner beam */}
          <line x1="108" y1="90" x2="212" y2="90" stroke={colors.secondary} strokeWidth="2.5" />
          <rect x="116" y="40" width="84" height="100" rx="8" fill="none" stroke={colors.secondary} strokeWidth="1.2" strokeDasharray="6 4" />
          {/* Sorted SKU code tags */}
          <g transform="translate(232, 48)">
            {[0, 28, 56].map((y, idx) => (
              <g key={y} transform={`translate(0, ${y})`}>
                <rect x="0" y="0" width="96" height="20" rx="5" fill="rgba(255,255,255,0.08)" stroke={idx === 1 ? colors.secondary : 'rgba(255,255,255,0.22)'} strokeWidth="1" />
                <rect x="8" y="6" width="44" height="8" rx="2" fill="rgba(255,255,255,0.65)" />
                <circle cx="82" cy="10" r="3.5" fill={idx === 1 ? colors.secondary : colors.primary} />
              </g>
            ))}
          </g>
        </g>
      );

    case 'talent-lens':
      return (
        <g>
          {/* Candidate cards */}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${96 + i * 42}, ${42 + (i === 1 ? -6 : 6)})`}>
              <rect x="0" y="0" width="76" height="96" rx="9" fill={i === 1 ? 'rgba(139,46,255,0.25)' : 'rgba(255,255,255,0.07)'} stroke={i === 1 ? colors.secondary : 'rgba(255,255,255,0.2)'} strokeWidth="1.4" />
              <circle cx="38" cy="28" r="11" fill={i === 1 ? colors.secondary : 'rgba(255,255,255,0.35)'} />
              <rect x="16" y="48" width="44" height="6" rx="3" fill="rgba(255,255,255,0.65)" />
              <rect x="20" y="62" width="36" height="5" rx="2.5" fill="rgba(255,255,255,0.3)" />
              <rect x="24" y="75" width="28" height="5" rx="2.5" fill={colors.primary} />
            </g>
          ))}
          {/* Analytical lens */}
          <g transform="translate(256, 108)">
            <circle r="28" fill="rgba(30,11,77,0.65)" stroke="#C2FE06" strokeWidth="2.5" />
            <line x1="20" y1="20" x2="36" y2="36" stroke="#C2FE06" strokeWidth="4" strokeLinecap="round" />
            <path d="M-9 1 L-2 8 L10 -6" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'cxp-ledger':
      return (
        <g>
          {/* Digital invoice card */}
          <g transform="translate(96, 36)">
            <rect x="0" y="0" width="118" height="108" rx="10" fill="rgba(255,255,255,0.07)" stroke={colors.primary} strokeWidth="1.5" />
            <rect x="14" y="16" width="42" height="8" rx="3" fill={colors.secondary} />
            <line x1="14" y1="38" x2="104" y2="38" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <rect x="14" y="50" width="60" height="6" rx="3" fill="rgba(255,255,255,0.45)" />
            <rect x="84" y="50" width="20" height="6" rx="3" fill={colors.primary} />
            <rect x="14" y="66" width="52" height="6" rx="3" fill="rgba(255,255,255,0.35)" />
            <rect x="84" y="66" width="20" height="6" rx="3" fill={colors.primary} />
            <rect x="14" y="84" width="90" height="10" rx="4" fill="rgba(0,140,130,0.35)" />
          </g>
          {/* Connected verification seal */}
          <line x1="214" y1="90" x2="246" y2="90" stroke={colors.secondary} strokeWidth="2" strokeDasharray="4 3" />
          <g transform="translate(274, 90)">
            <polygon points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14" fill="rgba(0,140,130,0.28)" stroke={colors.secondary} strokeWidth="2" />
            <path d="M-9 0 L-2 7 L11 -7" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'fx-analytics':
      return (
        <g>
          {/* Trend curve */}
          <path
            d="M72 126 C118 122, 140 72, 188 86 C232 98, 256 48, 326 42"
            fill="none"
            stroke={colors.primary}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M72 126 C118 122, 140 72, 188 86 C232 98, 256 48, 326 42 L326 144 L72 144 Z"
            fill={colors.primary}
            fillOpacity="0.12"
          />
          {/* Currency nodes */}
          {[
            { x: 108, y: 54, label: 'USD' },
            { x: 196, y: 44, label: 'EUR' },
            { x: 282, y: 104, label: 'MXN' },
          ].map((node, idx) => (
            <g key={node.label} transform={`translate(${node.x}, ${node.y})`}>
              <rect x="-24" y="-14" width="48" height="28" rx="8" fill={colors.bgFrom} stroke={idx === 0 ? colors.primary : '#FFFFFF'} strokeWidth="1.5" />
              <text x="0" y="4" textAnchor="middle" fill={idx === 0 ? colors.primary : '#FFFFFF'} fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                {node.label}
              </text>
            </g>
          ))}
        </g>
      );

    case 'enas-download':
      return (
        <g>
          {/* Server folder housing */}
          <g transform="translate(106, 38)">
            <path d="M0 14 C0 6 6 0 14 0 L68 0 L82 16 L174 16 C182 16 188 22 188 30 L188 94 C188 102 182 108 174 108 L14 108 C6 108 0 102 0 94 Z" fill="rgba(255,255,255,0.07)" stroke={colors.primary} strokeWidth="1.8" />
            <line x1="18" y1="36" x2="170" y2="36" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
            {/* Aerodynamic download arrow */}
            <g transform="translate(94, 70)">
              <circle r="24" fill={colors.primary} fillOpacity="0.22" stroke={colors.secondary} strokeWidth="1.8" />
              <path d="M0 -11 L0 9 M-8 2 L0 10 L8 2" fill="none" stroke={colors.secondary} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </g>
      );

    case 'popeye-beacon':
      return (
        <g>
          {/* Optical lighthouse / beacon beam */}
          <polygon points="132,76 310,30 310,132" fill={colors.primary} fillOpacity="0.16" />
          <g transform="translate(116, 82)">
            <circle r="26" fill="rgba(139,46,255,0.28)" stroke={colors.secondary} strokeWidth="2" />
            <circle r="11" fill="#C2FE06" />
          </g>
          {/* SOP manual */}
          <g transform="translate(216, 44)">
            <rect x="0" y="0" width="96" height="92" rx="8" fill={colors.bgFrom} stroke={colors.secondary} strokeWidth="1.6" />
            <rect x="14" y="16" width="38" height="8" rx="3" fill="#C2FE06" />
            <rect x="14" y="34" width="68" height="5" rx="2.5" fill="rgba(255,255,255,0.55)" />
            <rect x="14" y="48" width="58" height="5" rx="2.5" fill="rgba(255,255,255,0.4)" />
            <rect x="14" y="62" width="64" height="5" rx="2.5" fill="rgba(255,255,255,0.4)" />
          </g>
        </g>
      );

    case 'deck-audit':
      return (
        <g>
          {/* Executive slide card */}
          <g transform="translate(92, 34)">
            <rect x="0" y="0" width="186" height="110" rx="10" fill="rgba(255,255,255,0.07)" stroke={colors.primary} strokeWidth="1.6" />
            <rect x="16" y="16" width="92" height="10" rx="3" fill="#FFFFFF" fillOpacity="0.85" />
            <rect x="16" y="38" width="66" height="52" rx="6" fill="rgba(199,125,255,0.22)" stroke={colors.primary} strokeWidth="1" />
            <rect x="94" y="40" width="74" height="8" rx="3" fill="rgba(255,255,255,0.45)" />
            <rect x="94" y="56" width="62" height="8" rx="3" fill="rgba(255,255,255,0.3)" />
            <rect x="94" y="72" width="68" height="8" rx="3" fill={colors.secondary} fillOpacity="0.6" />
          </g>
          {/* Quality approval seal */}
          <g transform="translate(290, 56)">
            <circle r="22" fill={colors.bgFrom} stroke="#C2FE06" strokeWidth="2.2" />
            <path d="M-7 1 L-2 6 L8 -5" fill="none" stroke="#C2FE06" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );
  }
}

export const AgentBanner = memo(function AgentBanner({
  agent,
  lang,
  compact = false,
  showLicenseBadge = false,
  t,
}: AgentBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const colors = PALETTE_THEMES[agent.accentColor] ?? PALETTE_THEMES.teal;
  const isPremium = agent.license === 'Copilot 365 (Premium)';
  const shortLicenseLabel = isPremium
    ? t?.filterLicenseShort.premium ?? 'Premium'
    : t?.filterLicenseShort.chat ?? 'Chat';

  const isCustomNonLocal =
    Boolean(agent.imageUrl) &&
    !agent.imageUrl.startsWith('/agents/') &&
    isSafeImageUrl(agent.imageUrl) &&
    (isValidHttpsUrl(agent.imageUrl) || agent.imageUrl.startsWith('/assets/'));

  const shouldRenderImg =
    !imgFailed && (AVAILABLE_BANNERS.has(agent.imageUrl) || isCustomNonLocal);

  if (shouldRenderImg) {
    return (
      <div className="aspect-video w-full overflow-hidden organic-banner relative bg-[#002733] select-none">
        <img
          src={resolvePublicAssetUrl(agent.imageUrl)}
          alt={agent.title[lang]}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
        {showLicenseBadge && (
          <div className="absolute top-3 right-3">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold sm:backdrop-blur-md ring-1 ring-white/15 ${
                isPremium
                  ? 'bg-[#002733]/75 text-[#C2FE06] border border-[#C2FE06]/30'
                  : 'bg-[#1E0B4D]/78 text-[#F3EEFF] border border-[#C77DFF]/35'
              }`}
            >
              {shortLicenseLabel}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="aspect-video w-full overflow-hidden organic-banner relative select-none"
      style={{
        background: `linear-gradient(135deg, ${colors.bgFrom} 0%, ${colors.bgTo} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 400 180"
        className="w-full h-full block"
        role="img"
        aria-label={agent.title[lang]}
      >
        <defs>
          <pattern
            id={`dots-${agent.id}-${compact ? 'c' : 'f'}`}
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill={colors.gridStroke} />
          </pattern>
        </defs>
        <rect
          width="400"
          height="180"
          fill={`url(#dots-${agent.id}-${compact ? 'c' : 'f'})`}
        />
        {/* Subtle ambient glow */}
        <circle
          cx="320"
          cy="30"
          r="95"
          fill={colors.primary}
          fillOpacity="0.08"
        />
        {renderThemeIllustration(agent.artworkTheme, colors)}
      </svg>

      {showLicenseBadge && (
        <div className="absolute top-3 right-3">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold sm:backdrop-blur-md ring-1 ring-white/15 ${
              isPremium
                ? 'bg-[#002733]/75 text-[#C2FE06] border border-[#C2FE06]/30'
                : 'bg-[#1E0B4D]/78 text-[#F3EEFF] border border-[#C77DFF]/35'
            }`}
          >
            {shortLicenseLabel}
          </span>
        </div>
      )}
    </div>
  );
});
