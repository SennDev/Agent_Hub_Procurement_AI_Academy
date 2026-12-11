export type Language = 'es' | 'en' | 'de';
export type ThemeMode = 'light' | 'dark';
export type LauncherType = 'm365' | 'teams';
export type WorkspaceTab = 'agents' | 'prompts' | 'governance';
export type PromptComplexity = 'basic' | 'intermediate' | 'advanced';

export interface LocalizedText {
  es: string;
  en: string;
  de: string;
}

export interface LocalizedList {
  es: string[];
  en: string[];
  de: string[];
}

export type DomainKey =
  | 'productivity-collaboration'
  | 'evaluation-sourcing'
  | 'knowledge-management'
  | 'market-intelligence'
  | 'data-infrastructure'
  | 'document-systems'
  | 'negotiation-contracts'
  | 'cost-analysis';

export type LicenseTier = 'Copilot 365 (Premium)' | 'Copilot Chat';

export type CategoryKey =
  | 'create'
  | 'edit'
  | 'understand'
  | 'ask'
  | 'research-verification'
  | 'negotiation-research'
  | 'general';

export type ArtworkTheme =
  | 'excel-grid'
  | 'urgent-radar'
  | 'executive-quill'
  | 'audio-transcript'
  | 'grammar-check'
  | 'parts-scanner'
  | 'talent-lens'
  | 'cxp-ledger'
  | 'fx-analytics'
  | 'enas-download'
  | 'popeye-beacon'
  | 'deck-audit';

export type PromptArtworkTheme =
  | 'data-grid'
  | 'mail-dispatch'
  | 'calendar-timeline'
  | 'deck-slides'
  | 'market-pulse'
  | 'strategy-compass'
  | 'knowledge-brief';

export type AccentColor = 'teal' | 'neon' | 'lime' | 'orchid';

export interface AgentItem {
  id: string;
  code: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  domain: LocalizedText;
  category: LocalizedText;
  domainKey: DomainKey;
  categoryKey: CategoryKey;
  samplePrompts: LocalizedList;
  useCases: LocalizedList;
  keywords: string[];
  license: LicenseTier;
  contact: string;
  url: string;
  launcherType: LauncherType;
  imageUrl: string;
  artworkTheme: ArtworkTheme;
  accentColor: AccentColor;
  isFeatured?: boolean;
}

export interface PromptItem {
  id: string;
  code?: string;
  title: LocalizedText;
  category: LocalizedText;
  categoryRaw?: string;
  domainKey: DomainKey;
  recommendedTool: LicenseTier;
  complexity?: PromptComplexity;
  promptText: LocalizedText;
  contextTip: LocalizedText;
  visualHint?: LocalizedText;
  artworkTheme?: PromptArtworkTheme;
  accentColor?: AccentColor;
  author: string;
}

export interface CatalogData {
  version: string;
  updatedAt: string;
  agents: AgentItem[];
  prompts: PromptItem[];
}

export type PurchasingTrackKey =
  | 'all'
  | 'series-sourcing'
  | 'spare-parts-aftersales'
  | 'cost-fx'
  | 'governance-productivity';

export interface AgentFilters {
  query: string;
  domain: DomainKey | 'all';
  license: LicenseTier | 'all';
  category: CategoryKey | 'all';
  launcher?: LauncherType | 'all';
  track?: PurchasingTrackKey;
  onlyPinned?: boolean;
}

export interface FacetOption<T extends string> {
  key: T;
  label: LocalizedText;
  count: number;
}

export interface DynamicFacets {
  domains: FacetOption<DomainKey>[];
  licenses: { key: LicenseTier; count: number }[];
  categories: FacetOption<CategoryKey>[];
  launchers: { key: LauncherType; count: number }[];
}

export interface PromptCategoryFacet {
  raw: string;
  label: LocalizedText;
  count: number;
}

export interface PromptFacets {
  domains: { key: DomainKey; count: number }[];
  categories: PromptCategoryFacet[];
  licenses: { key: LicenseTier; count: number }[];
}

export interface CatalogMetrics {
  totalAgents: number;
  premiumCount: number;
  copilotChatCount: number;
  totalPrompts: number;
  domainCount: number;
  licenseTierCount: number;
  languageCount: number;
}

export interface RecentItem {
  type: 'agent' | 'prompt';
  id: string;
  timestamp: number;
}

export type AgentViewMode = 'grid' | 'table';
export type PromptViewMode = 'cards' | 'compact';

export interface AgentsCatalogFile {
  version: string;
  updatedAt: string;
  promptCount?: number;
  agents: AgentItem[];
}

export interface PromptsCatalogFile {
  version: string;
  updatedAt: string;
  prompts: PromptItem[];
}

export type GuidedTaskGoal =
  | 'parts-bom'
  | 'fx-cost'
  | 'meetings-decks'
  | 'pop-governance'
  | 'emails-excel';

export type LicenseProfile = 'all' | LicenseTier;

export interface ResolvedKit {
  rawTokens: string[];
  agents: AgentItem[];
  prompts: PromptItem[];
  missingCount: number;
}

export interface CopilotChatAlternative {
  promptText: string;
  sourcePrompt?: PromptItem;
}

