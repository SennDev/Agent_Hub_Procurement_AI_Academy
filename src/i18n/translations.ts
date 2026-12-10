import {
  CategoryKey,
  DomainKey,
  Language,
  LauncherType,
  PromptComplexity,
  PurchasingTrackKey,
  ThemeMode,
} from '../types/catalog';

export interface Translations {
  brandDivision: string;
  brandSubdivision: string;
  navAgents: string;
  navPrompts: string;
  navGovernance: string;
  navAgentsShort: string;
  navPromptsShort: string;
  navGovernanceShort: string;
  themeLabel: string;
  themes: Record<ThemeMode, string>;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroGovernanceCta: string;
  metricAgentsLabel: string;
  metricPromptsLabel: string;
  metricLicensesLabel: string;
  metricLanguagesLabel: string;
  accessBannerTitle: string;
  accessBannerBody: string;
  accessBannerDomainTag: string;
  searchPlaceholder: string;
  promptSearchPlaceholder: string;
  searchShortcutHint: string;
  filterDomainLabel: string;
  filterLicenseLabel: string;
  filterCategoryLabel: string;
  filterLauncherLabel: string;
  launcherFilters: Record<'all' | LauncherType, string>;
  launcherBadges: Record<LauncherType, string>;
  filterTrackLabel: string;
  tracks: Record<PurchasingTrackKey, string>;
  filterAll: string;
  filterLicenseShort: {
    all: string;
    premium: string;
    chat: string;
  };
  filterPinnedOnly: string;
  pinnedCountLabel: string;
  pinAgentLabel: string;
  unpinAgentLabel: string;
  pinnedBadge: string;
  clearFilters: string;
  showingCount: string;
  ofTotal: string;
  agentsUnit: string;
  promptsUnit: string;
  openAgentBtn: string;
  launchDirectBtn: string;
  launchDirectShortBtn: string;
  launchers: Record<LauncherType, string>;
  launchTargetVerifiedLabel: string;
  launchTargetWarningLabel: string;
  launchFallbackTitle: string;
  launchFallbackBody: string;
  teamsSharedTitle: string;
  teamsSharedBody: string;
  catalogUpdatedLabel: string;
  copyLinkBtn: string;
  copiedBtn: string;
  contactOwnerLabel: string;
  licenseRequiredLabel: string;
  domainLabel: string;
  categoryLabel: string;
  samplePromptsTitle: string;
  useCasesTitle: string;
  modalGovernanceNote: string;
  modalCloseLabel: string;
  emptyTitle: string;
  emptyBody: string;
  emptyResetBtn: string;
  promptSectionTitle: string;
  promptSectionSubtitle: string;
  promptVariableHint: string;
  promptGovernanceTip: string;
  promptTemplateLabel: string;
  promptFillVarsBtn: string;
  promptFillVarsHideBtn: string;
  promptCopyPopulatedBtn: string;
  promptCopyRawBtn: string;
  promptResetVarsBtn: string;
  promptVarInputHint: string;
  promptSessionMemoryHint: string;
  promptClearSessionVarsBtn: string;
  promptPinLabel: string;
  promptUnpinLabel: string;
  promptRecommendedAgentLabel: string;
  promptCopyAndOpenBtn: string;
  promptComplexityLabel: string;
  promptComplexities: Record<'all' | PromptComplexity, string>;
  copyPromptBtn: string;
  openCopilotChatBtn: string;
  promptShowMoreBtn: string;
  promptShowAllBtn: string;
  promptEmptyTitle: string;
  promptEmptyBody: string;
  m365Title: string;
  m365Subtitle: string;
  m365TenantTitle: string;
  m365TenantBody: string;
  m365TierComparisonTitle: string;
  m365PremiumSummary: string;
  m365PremiumPointsTemplate: string[];
  m365ChatSummary: string;
  m365ChatPointsTemplate: string[];
  m365ReadinessTitle: string;
  m365ReadinessSteps: { title: string; detail: string }[];
  m365OwnersTitle: string;
  m365OwnersSubtitle: string;
  m365BackToCatalogBtn: string;
  footerQuickLinksTitle: string;
  footerGovernanceLabel: string;
  footerAttribution: string;
  footerSecurityNote: string;
  builderTitle: string;
  builderSubtitle: string;
  builderZeroUploadBadge: string;
  builderEntryAgent: string;
  builderEntryPrompt: string;
  builderModeForm: string;
  builderModeImport: string;
  builderEditExistingLabel: string;
  builderCreateNewAgentOption: string;
  builderCreateNewPromptOption: string;
  builderLivePreview: string;
  builderSnippetTitle: string;
  builderPromptSnippetTitle: string;
  builderCopySnippetBtn: string;
  builderDownloadCatalogBtn: string;
  builderAddToPreviewBtn: string;
  builderUpdatePreviewBtn: string;
  builderResetOfficialBtn: string;
  builderFieldId: string;
  builderFieldCode: string;
  builderFieldTitle: string;
  builderFieldShortDesc: string;
  builderFieldFullDesc: string;
  builderFieldDomain: string;
  builderFieldCategory: string;
  builderFieldLicense: string;
  builderFieldLauncher: string;
  builderFieldContact: string;
  builderFieldUrl: string;
  builderFieldKeywords: string;
  builderFieldSamplePrompt: string;
  builderFieldPromptTitle: string;
  builderFieldPromptBody: string;
  builderFieldPromptTip: string;
  builderFieldPromptComplexity: string;
  builderSuccessApply: string;
  builderSuccessReset: string;
  builderErrorParse: string;
  builderErrorInvalidUrl: string;
  builderErrorUnapprovedHost: string;
  builderApprovedHostsHint: string;
  builderActivePreviewNotice: string;
  pwaInstallBtn: string;
  pwaInstallIosBtn: string;
  pwaIosTitle: string;
  pwaIosStep1: string;
  pwaIosStep2: string;
  pwaOfflineBanner: string;
  pwaCloseBtn: string;
  adminTabPaste: string;
  adminTabUpload: string;
  adminInputPlaceholder: string;
  adminUploadDropLabel: string;
  adminLoadTemplateBtn: string;
  adminApplyPreviewBtn: string;
  domains: Record<DomainKey, string>;
  categories: Record<CategoryKey, string>;
  licenseDescriptions: {
    premium: string;
    chat: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  es: {
    brandDivision: 'Procurement Academy',
    brandSubdivision: 'Procurement AI Academy · Equipo M-BZ',
    navAgents: 'Catálogo de Agentes',
    navPrompts: 'Biblioteca de Prompts',
    navGovernance: 'Acceso M365',
    navAgentsShort: 'Agentes',
    navPromptsShort: 'Prompts',
    navGovernanceShort: 'Acceso M365',
    themeLabel: 'Apariencia',
    themes: {
      light: 'Claro',
      dark: 'Oscuro',
    },
    heroBadge: 'Iniciativa Equipo M-BZ · Volkswagen',
    heroTitle: 'Hub Oficial de Agentes IA para Compras',
    heroSubtitle:
      'Descubre, comprende y lanza asistentes oficiales de Microsoft 365 Copilot diseñados para acelerar el sourcing, análisis FX y productividad operativa.',
    heroGovernanceCta: 'Guía de acceso @vw.com.mx',
    metricAgentsLabel: 'Agentes Oficiales',
    metricPromptsLabel: 'Prompts Curados',
    metricLicensesLabel: 'Niveles de Licencia',
    metricLanguagesLabel: 'Idiomas Nativos',
    accessBannerTitle: 'Acceso Corporativo & Gobernanza M365',
    accessBannerBody:
      'Requiere cuenta activa @vw.com.mx (o tenant M365 del Grupo Volkswagen) y la licencia indicada en la ficha del agente. Usuarios externos no podrán autenticarse.',
    accessBannerDomainTag: '@vw.com.mx · Microsoft 365',
    searchPlaceholder: 'Buscar agente, tarea, FX, Excel o contacto...',
    promptSearchPlaceholder: 'Buscar entre {totalPrompts} prompts por título, código, tarea o categoría...',
    searchShortcutHint: '⌘K / /',
    filterDomainLabel: 'Dominio',
    filterLicenseLabel: 'Licencia M365',
    filterCategoryLabel: 'Categoría',
    filterLauncherLabel: 'Entorno',
    launcherFilters: {
      all: 'Todos',
      teams: 'Teams',
      m365: 'M365',
    },
    launcherBadges: {
      teams: 'Teams',
      m365: 'M365 Copilot',
    },
    filterTrackLabel: 'Rol / Track Compras',
    tracks: {
      all: 'Todos los roles',
      'series-sourcing': 'Series & Sourcing',
      'spare-parts-aftersales': 'Refacciones / Postventa',
      'cost-fx': 'Costos & FX',
      'governance-productivity': 'Gobernanza & Productividad',
    },
    filterAll: 'Todos',
    filterLicenseShort: {
      all: 'Todos',
      premium: 'Premium',
      chat: 'Chat',
    },
    filterPinnedOnly: 'Fijados',
    pinnedCountLabel: 'fijados',
    pinAgentLabel: 'Fijar agente en favoritos',
    unpinAgentLabel: 'Quitar de favoritos',
    pinnedBadge: 'Fijado',
    clearFilters: 'Limpiar',
    showingCount: 'Mostrando',
    ofTotal: 'de',
    agentsUnit: 'agentes',
    promptsUnit: 'prompts',
    openAgentBtn: 'Ver ficha',
    launchDirectBtn: 'Lanzar agente',
    launchDirectShortBtn: 'Lanzar',
    launchers: {
      m365: 'Abre en M365 Copilot',
      teams: 'Abre en Microsoft Teams',
    },
    launchTargetVerifiedLabel: 'Destino corporativo verificado',
    launchTargetWarningLabel: 'Enlace redirigido al entorno M365 aprobado',
    launchFallbackTitle: '¿Bloqueo al abrir el enlace?',
    launchFallbackBody:
      'Si tu navegador o el cliente de Teams bloquea la apertura directa, haz clic en «Copiar enlace», abre tu perfil corporativo (@vw.com.mx) en Edge/Chrome o Teams y pega la URL directamente.',
    teamsSharedTitle: 'Nota para apps compartidas en Microsoft Teams',
    teamsSharedBody:
      'Este agente usa un contexto compartido de Teams (TaosSharedApp / canal corporativo). Inicia sesión en tu cliente de Microsoft Teams con tu cuenta @vw.com.mx; si el navegador solicita permiso o no redirige, copia el enlace y ábrelo directamente dentro de Teams.',
    catalogUpdatedLabel: 'Actualizado',
    copyLinkBtn: 'Copiar enlace',
    copiedBtn: 'Copiado',
    contactOwnerLabel: 'Responsable / Contacto',
    licenseRequiredLabel: 'Licencia Requerida',
    domainLabel: 'Dominio',
    categoryLabel: 'Categoría',
    samplePromptsTitle: 'Prompts de ejemplo listos para usar',
    useCasesTitle: 'Capacidades y casos de uso',
    modalGovernanceNote:
      'Requiere sesión activa con tu cuenta corporativa @vw.com.mx (o tenant del Grupo Volkswagen). Los usuarios externos sin licencia asignada no podrán abrir el asistente.',
    modalCloseLabel: 'Cerrar panel de detalles',
    emptyTitle: 'Sin agentes para esta búsqueda',
    emptyBody:
      'No encontramos agentes que coincidan con tus filtros actuales. Restablece la selección para ver todo el catálogo oficial.',
    emptyResetBtn: 'Restablecer filtros',
    promptSectionTitle: 'Biblioteca Oficial de Prompts de Compras',
    promptSectionSubtitle:
      'Plantillas curadas por el equipo M-BZ listas para copiar, personalizar en las variables resaltadas y ejecutar en Microsoft 365 Copilot.',
    promptVariableHint:
      'Reemplaza las variables resaltadas ([corchetes] o <ángulos>) antes de enviar en Copilot.',
    promptGovernanceTip:
      'Uso exclusivo dentro del tenant M365 Volkswagen (@vw.com.mx); ningún texto se envía a servidores externos.',
    promptTemplateLabel: 'Prompt listo para usar',
    promptFillVarsBtn: 'Personalizar',
    promptFillVarsHideBtn: 'Ocultar campos',
    promptCopyPopulatedBtn: 'Copiar listo',
    promptCopyRawBtn: 'Copiar plantilla',
    promptResetVarsBtn: 'Limpiar',
    promptVarInputHint: 'Escribe aquí los valores para reemplazar las variables antes de copiar:',
    promptSessionMemoryHint: 'Memoria de sesión activa (se reutiliza entre prompts comunes)',
    promptClearSessionVarsBtn: 'Limpiar sesión',
    promptPinLabel: 'Fijar prompt en favoritos',
    promptUnpinLabel: 'Quitar prompt de favoritos',
    promptRecommendedAgentLabel: 'Agente sugerido',
    promptCopyAndOpenBtn: 'Copiar y abrir',
    promptComplexityLabel: 'Nivel',
    promptComplexities: {
      all: 'Todos',
      basic: 'Básico',
      intermediate: 'Intermedio',
      advanced: 'Avanzado',
    },
    copyPromptBtn: 'Copiar prompt',
    openCopilotChatBtn: 'Abrir Copilot Chat',
    promptShowMoreBtn: 'Mostrar más',
    promptShowAllBtn: 'Ver todos',
    promptEmptyTitle: 'Sin prompts para estos filtros',
    promptEmptyBody:
      'Ningún prompt coincide con la combinación actual de búsqueda, dominio, categoría, nivel o licencia.',
    m365Title: 'Acceso Corporativo M365 y Preparación',
    m365Subtitle:
      'Verifica requisitos de cuenta, compara niveles de licencia y contacta a los responsables M-BZ antes de lanzar un asistente.',
    m365TenantTitle: 'Identidad Corporativa Obligatoria (@vw.com.mx)',
    m365TenantBody:
      'Todos los agentes operan dentro del entorno protegido de Microsoft 365 del Grupo Volkswagen. Ningún archivo o conversación sale del tenant corporativo.',
    m365TierComparisonTitle: 'Comparativa de Licencias M365',
    m365PremiumSummary: 'Acceso completo a agentes con conexión a Outlook, Excel, Teams y archivos internos.',
    m365PremiumPointsTemplate: [
      'Indispensable para {premiumCount} de los {totalAgents} agentes oficiales del catálogo',
      'Permite adjuntar hojas de cálculo, correos de Outlook y minutas',
      'Respeta permisos y políticas de confidencialidad Volkswagen',
    ],
    m365ChatSummary: 'Disponible de base con cuenta corporativa activa para redacción y análisis general.',
    m365ChatPointsTemplate: [
      'Habilitado para {chatCount} agentes oficiales sin licencia adicional y prompts compatibles',
      'Ideal para consultas rápidas y mejora de prompts de Compras',
      'Sin costo adicional de licencia Premium sobre cuenta @vw.com.mx',
    ],
    m365ReadinessTitle: 'Lista de verificación en 3 pasos',
    m365ReadinessSteps: [
      {
        title: '01. Inicia sesión con tu cuenta @vw.com.mx',
        detail: 'Asegúrate de haber iniciado sesión en Microsoft 365 o Microsoft Teams con tu usuario corporativo antes de abrir un enlace.',
      },
      {
        title: '02. Valida tu nivel de licencia',
        detail: 'Revisa si el agente requiere Copilot 365 (Premium) o Copilot Chat en la esquina superior de cada tarjeta.',
      },
      {
        title: '03. Solicita soporte al equipo M-BZ si ves un bloqueo',
        detail: 'Si el entorno muestra acceso restringido, contacta al responsable M-BZ indicado abajo o en la ficha del agente.',
      },
    ],
    m365OwnersTitle: 'Directorio de Responsables (Equipo M-BZ)',
    m365OwnersSubtitle: 'Contactos internos responsables del mantenimiento y acceso de los agentes oficiales.',
    m365BackToCatalogBtn: 'Explorar Catálogo de Agentes',
    footerQuickLinksTitle: 'Navegación',
    footerGovernanceLabel: 'Gobernanza y Versión',
    footerAttribution: 'Procurement Academy · División Procurement AI Academy (Equipo M-BZ)',
    footerSecurityNote:
      'Arquitectura 100% cliente sin backend: ningún dato corporativo de Volkswagen sale del navegador.',
    builderTitle: 'Constructor de Catálogo (Modo Mantenedor)',
    builderSubtitle:
      'Crea nuevas fichas trilingües de Agentes o Prompts, previsualiza en vivo y copia el código listo para src/data/catalog.json.',
    builderZeroUploadBadge: '100% Local · Modo Mantenedor',
    builderEntryAgent: 'Nuevo Agente',
    builderEntryPrompt: 'Nuevo Prompt',
    builderModeForm: 'Formulario Trilingüe',
    builderModeImport: 'Importar JSON / CSV',
    builderEditExistingLabel: 'Cargar o editar ficha existente',
    builderCreateNewAgentOption: '+ Crear nuevo agente',
    builderCreateNewPromptOption: '+ Crear nuevo prompt',
    builderLivePreview: 'Vista previa en vivo',
    builderSnippetTitle: 'JSON listo para catalog.json (agents)',
    builderPromptSnippetTitle: 'JSON listo para catalog.json (prompts)',
    builderCopySnippetBtn: 'Copiar JSON',
    builderDownloadCatalogBtn: 'Descargar catalog.json',
    builderAddToPreviewBtn: 'Probar en catálogo local',
    builderUpdatePreviewBtn: 'Guardar cambios en catálogo local',
    builderResetOfficialBtn: 'Restaurar catálogo oficial',
    builderFieldId: 'ID único (slug)',
    builderFieldCode: 'Código (ej. AG-13)',
    builderFieldTitle: 'Título del agente',
    builderFieldShortDesc: 'Descripción corta',
    builderFieldFullDesc: 'Descripción detallada',
    builderFieldDomain: 'Dominio de negocio',
    builderFieldCategory: 'Acción / Categoría',
    builderFieldLicense: 'Licencia M365',
    builderFieldLauncher: 'Entorno de lanzamiento',
    builderFieldContact: 'Contacto M-BZ',
    builderFieldUrl: 'Enlace corporativo M365 / Teams (https://)',
    builderFieldKeywords: 'Palabras clave (separadas por coma)',
    builderFieldSamplePrompt: 'Prompt de ejemplo',
    builderFieldPromptTitle: 'Título del prompt',
    builderFieldPromptBody: 'Plantilla del prompt (usa [variables] o <variables>)',
    builderFieldPromptTip: 'Consejo de uso',
    builderFieldPromptComplexity: 'Complejidad',
    builderSuccessApply: 'Catálogo actualizado localmente en este navegador.',
    builderSuccessReset: 'Se restauró el catálogo oficial.',
    builderErrorParse: 'No se pudo interpretar el contenido JSON o CSV.',
    builderErrorInvalidUrl: 'La URL del agente debe iniciar con https:// y tener un dominio válido.',
    builderErrorUnapprovedHost:
      'Dominio no permitido. Solo se aceptan enlaces HTTPS corporativos (m365.cloud.microsoft, teams.microsoft.com, copilot.microsoft.com o *.vw.com.mx).',
    builderApprovedHostsHint:
      'Dominios permitidos: m365.cloud.microsoft · teams.microsoft.com · copilot.microsoft.com · *.vw.com.mx',
    builderActivePreviewNotice: 'Vista previa local activa',
    pwaInstallBtn: 'Instalar app',
    pwaInstallIosBtn: 'Instalar en iOS',
    pwaIosTitle: 'Instalar en iPhone / iPad',
    pwaIosStep1: 'Toca el botón Compartir en la barra de Safari.',
    pwaIosStep2: 'Desliza y selecciona «Agregar a inicio».',
    pwaOfflineBanner: 'Modo sin conexión — usando catálogo en caché local.',
    pwaCloseBtn: 'Cerrar',
    adminTabPaste: 'Pegar JSON o CSV',
    adminTabUpload: 'Cargar archivo (.json / .csv)',
    adminInputPlaceholder: 'Pega aquí un objeto o arreglo JSON de agentes, o filas CSV...',
    adminUploadDropLabel: 'Selecciona un archivo .json o .csv desde tu equipo',
    adminLoadTemplateBtn: 'Cargar catálogo actual',
    adminApplyPreviewBtn: 'Aplicar vista previa local',
    domains: {
      'productivity-collaboration': 'Productividad & Colaboración',
      'evaluation-sourcing': 'Evaluación & Sourcing',
      'knowledge-management': 'Gestión del Conocimiento',
      'market-intelligence': 'Inteligencia de Mercado',
      'data-infrastructure': 'Datos & Infraestructura',
      'document-systems': 'Gestión Documental / Sistemas',
      'negotiation-contracts': 'Negociación & Contratos',
      'cost-analysis': 'Análisis de Costos',
    },
    categories: {
      create: 'Crear',
      edit: 'Editar',
      understand: 'Entender',
      ask: 'Preguntar',
      'research-verification': 'Inv. y Verificación',
      'negotiation-research': 'Inv. para Negociación',
      general: 'General',
    },
    licenseDescriptions: {
      premium: 'Requiere licencia Microsoft 365 Copilot (Premium) con contexto corporativo.',
      chat: 'Disponible con acceso corporativo estándar Microsoft 365 Copilot Chat.',
    },
  },
  en: {
    brandDivision: 'Procurement Academy',
    brandSubdivision: 'Procurement AI Academy · M-BZ Team',
    navAgents: 'Agent Catalog',
    navPrompts: 'Prompt Library',
    navGovernance: 'M365 Access',
    navAgentsShort: 'Agents',
    navPromptsShort: 'Prompts',
    navGovernanceShort: 'M365 Access',
    themeLabel: 'Appearance',
    themes: {
      light: 'Light',
      dark: 'Dark',
    },
    heroBadge: 'M-BZ Team Initiative · Volkswagen',
    heroTitle: 'Official Procurement AI Agent Hub',
    heroSubtitle:
      'Discover, understand, and launch official Microsoft 365 Copilot assistants built to accelerate sourcing, FX analysis, and operational productivity.',
    heroGovernanceCta: '@vw.com.mx access guide',
    metricAgentsLabel: 'Official Agents',
    metricPromptsLabel: 'Curated Prompts',
    metricLicensesLabel: 'License Tiers',
    metricLanguagesLabel: 'Native Languages',
    accessBannerTitle: 'Corporate Access & M365 Governance',
    accessBannerBody:
      'Requires an active @vw.com.mx account (or Volkswagen Group M365 tenant) and the license tier shown on each card. External accounts cannot authenticate.',
    accessBannerDomainTag: '@vw.com.mx · Microsoft 365',
    searchPlaceholder: 'Search agent, task, FX, Excel, or owner...',
    promptSearchPlaceholder: 'Search across {totalPrompts} prompts by title, code, task, or category...',
    searchShortcutHint: '⌘K / /',
    filterDomainLabel: 'Domain',
    filterLicenseLabel: 'M365 License',
    filterCategoryLabel: 'Category',
    filterLauncherLabel: 'Environment',
    launcherFilters: {
      all: 'All',
      teams: 'Teams',
      m365: 'M365',
    },
    launcherBadges: {
      teams: 'Teams',
      m365: 'M365 Copilot',
    },
    filterTrackLabel: 'Purchasing Role / Track',
    tracks: {
      all: 'All roles',
      'series-sourcing': 'Series & Sourcing',
      'spare-parts-aftersales': 'Spare Parts / Aftersales',
      'cost-fx': 'Cost & FX Analysis',
      'governance-productivity': 'Governance & Productivity',
    },
    filterAll: 'All',
    filterLicenseShort: {
      all: 'All',
      premium: 'Premium',
      chat: 'Chat',
    },
    filterPinnedOnly: 'Pinned',
    pinnedCountLabel: 'pinned',
    pinAgentLabel: 'Pin agent to favorites',
    unpinAgentLabel: 'Remove from favorites',
    pinnedBadge: 'Pinned',
    clearFilters: 'Clear',
    showingCount: 'Showing',
    ofTotal: 'of',
    agentsUnit: 'agents',
    promptsUnit: 'prompts',
    openAgentBtn: 'View details',
    launchDirectBtn: 'Launch agent',
    launchDirectShortBtn: 'Launch',
    launchers: {
      m365: 'Opens in M365 Copilot',
      teams: 'Opens in Microsoft Teams',
    },
    launchTargetVerifiedLabel: 'Verified corporate target',
    launchTargetWarningLabel: 'Fallback applied to approved M365 host',
    launchFallbackTitle: 'Link blocked or opening outside Teams?',
    launchFallbackBody:
      'If your browser or Teams client blocks the direct handoff, click "Copy link", switch to your @vw.com.mx corporate Edge/Chrome profile or Teams session, and paste the URL directly.',
    teamsSharedTitle: 'Microsoft Teams shared-app note',
    teamsSharedBody:
      'This assistant uses a shared Teams app context (TaosSharedApp / corporate workspace). Make sure you are signed into Microsoft Teams with your @vw.com.mx account; if the browser stalls, copy the link and open it inside desktop Teams.',
    catalogUpdatedLabel: 'Updated',
    copyLinkBtn: 'Copy link',
    copiedBtn: 'Copied',
    contactOwnerLabel: 'Point of Contact / Owner',
    licenseRequiredLabel: 'Required License',
    domainLabel: 'Business Domain',
    categoryLabel: 'Category',
    samplePromptsTitle: 'Ready-to-use example prompts',
    useCasesTitle: 'Capabilities & use cases',
    modalGovernanceNote:
      'Requires an active @vw.com.mx corporate account (or Volkswagen Group M365 tenant) with the designated license. External users cannot authenticate.',
    modalCloseLabel: 'Close agent details drawer',
    emptyTitle: 'No agents match these filters',
    emptyBody:
      'No agents matched your current search or filter selection. Reset filters to restore the full official catalog.',
    emptyResetBtn: 'Reset filters',
    promptSectionTitle: 'Official Procurement Prompt Library',
    promptSectionSubtitle:
      'Field-tested templates curated by M-BZ, ready to copy, customize at the highlighted placeholders, and run inside Microsoft 365 Copilot.',
    promptVariableHint:
      'Replace highlighted placeholders ([brackets] or <angle brackets>) before sending in Copilot.',
    promptGovernanceTip:
      'For internal use inside Volkswagen M365 (@vw.com.mx tenant); no prompt data is ever sent outside your browser.',
    promptTemplateLabel: 'Ready-to-use prompt',
    promptFillVarsBtn: 'Fill variables',
    promptFillVarsHideBtn: 'Hide fields',
    promptCopyPopulatedBtn: 'Copy populated',
    promptCopyRawBtn: 'Copy template',
    promptResetVarsBtn: 'Clear',
    promptVarInputHint: 'Enter values below to populate placeholders before copying:',
    promptSessionMemoryHint: 'Session memory active (reused across matching placeholders)',
    promptClearSessionVarsBtn: 'Clear session',
    promptPinLabel: 'Pin prompt to favorites',
    promptUnpinLabel: 'Remove prompt from favorites',
    promptRecommendedAgentLabel: 'Suggested agent',
    promptCopyAndOpenBtn: 'Copy & Open',
    promptComplexityLabel: 'Complexity',
    promptComplexities: {
      all: 'All',
      basic: 'Basic',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },
    copyPromptBtn: 'Copy prompt',
    openCopilotChatBtn: 'Open Copilot Chat',
    promptShowMoreBtn: 'Show more',
    promptShowAllBtn: 'Show all',
    promptEmptyTitle: 'No prompts match these filters',
    promptEmptyBody:
      'No prompt matched your current search, domain, category, complexity, or license filter.',
    m365Title: 'M365 Corporate Access & Readiness',
    m365Subtitle:
      'Verify corporate account requirements, compare license tiers, and reach out to M-BZ owners before launching an assistant.',
    m365TenantTitle: 'Mandatory Corporate Identity (@vw.com.mx)',
    m365TenantBody:
      'All agents operate exclusively inside Volkswagen Group’s protected Microsoft 365 tenant. No files or prompts ever leave the corporate boundary.',
    m365TierComparisonTitle: 'M365 License Tier Comparison',
    m365PremiumSummary: 'Full grounding across Outlook, Excel, Teams, and internal corporate files.',
    m365PremiumPointsTemplate: [
      'Required for {premiumCount} of the {totalAgents} official Purchasing catalog agents',
      'Supports attached supplier PDFs, Outlook threads, and spreadsheets',
      'Enforces Volkswagen Group information classification policies',
    ],
    m365ChatSummary: 'Included with standard corporate accounts for fast drafting and general reasoning.',
    m365ChatPointsTemplate: [
      'Covers {chatCount} standard-tier official agents plus compatible prompts',
      'Ideal for quick prompt templates and narrative review',
      'No additional Premium license assignment needed for @vw.com.mx',
    ],
    m365ReadinessTitle: '3-Step Access Readiness Checklist',
    m365ReadinessSteps: [
      {
        title: '01. Sign in with your @vw.com.mx account',
        detail: 'Verify you are signed into Microsoft 365 or Microsoft Teams with your corporate credentials prior to launching any agent.',
      },
      {
        title: '02. Match your M365 license tier',
        detail: 'Check whether the assistant requires Copilot 365 (Premium) or standard Copilot Chat on the top-right badge.',
      },
      {
        title: '03. Reach M-BZ support if access is blocked',
        detail: 'If Microsoft displays a tenant or permission prompt, contact the M-BZ owner listed below or in the agent drawer.',
      },
    ],
    m365OwnersTitle: 'M-BZ Agent Owners Directory',
    m365OwnersSubtitle: 'Internal Purchasing contacts responsible for maintaining each official assistant.',
    m365BackToCatalogBtn: 'Browse Agent Catalog',
    footerQuickLinksTitle: 'Navigation',
    footerGovernanceLabel: 'Governance & Release',
    footerAttribution: 'Procurement Academy · Procurement AI Academy Division (M-BZ Team)',
    footerSecurityNote:
      '100% client-side zero-backend architecture: no corporate data ever leaves your browser.',
    builderTitle: 'Catalog Entry Builder (Maintainer Mode)',
    builderSubtitle:
      'Author trilingual Agent or Prompt entries, preview live in your browser, and copy ready-to-paste JSON for src/data/catalog.json.',
    builderZeroUploadBadge: '100% Local · Maintainer Mode',
    builderEntryAgent: 'New Agent',
    builderEntryPrompt: 'New Prompt',
    builderModeForm: 'Trilingual Form',
    builderModeImport: 'Import JSON / CSV',
    builderEditExistingLabel: 'Load or edit existing entry',
    builderCreateNewAgentOption: '+ Create new agent',
    builderCreateNewPromptOption: '+ Create new prompt',
    builderLivePreview: 'Live Card Preview',
    builderSnippetTitle: 'Ready-to-paste catalog.json (agents)',
    builderPromptSnippetTitle: 'Ready-to-paste catalog.json (prompts)',
    builderCopySnippetBtn: 'Copy JSON',
    builderDownloadCatalogBtn: 'Download catalog.json',
    builderAddToPreviewBtn: 'Preview in local hub',
    builderUpdatePreviewBtn: 'Save edits in local hub',
    builderResetOfficialBtn: 'Restore official catalog',
    builderFieldId: 'Unique ID (slug)',
    builderFieldCode: 'Code (e.g. AG-13)',
    builderFieldTitle: 'Agent title',
    builderFieldShortDesc: 'Short description',
    builderFieldFullDesc: 'Full description',
    builderFieldDomain: 'Business domain',
    builderFieldCategory: 'Action / Category',
    builderFieldLicense: 'M365 License',
    builderFieldLauncher: 'Launcher environment',
    builderFieldContact: 'M-BZ Contact',
    builderFieldUrl: 'Corporate M365 / Teams URL (https://)',
    builderFieldKeywords: 'Intent keywords (comma-separated)',
    builderFieldSamplePrompt: 'Example prompt',
    builderFieldPromptTitle: 'Prompt title',
    builderFieldPromptBody: 'Prompt template (use [variables] or <variables>)',
    builderFieldPromptTip: 'Usage tip',
    builderFieldPromptComplexity: 'Complexity',
    builderSuccessApply: 'Local preview catalog updated in this browser.',
    builderSuccessReset: 'Official catalog restored.',
    builderErrorParse: 'Could not parse JSON or CSV input.',
    builderErrorInvalidUrl: 'Agent URL must start with https:// and include a valid domain.',
    builderErrorUnapprovedHost:
      'Unapproved domain. Only corporate HTTPS hosts are allowed (m365.cloud.microsoft, teams.microsoft.com, copilot.microsoft.com, or *.vw.com.mx).',
    builderApprovedHostsHint:
      'Allowlisted hosts: m365.cloud.microsoft · teams.microsoft.com · copilot.microsoft.com · *.vw.com.mx',
    builderActivePreviewNotice: 'Local preview active',
    pwaInstallBtn: 'Install app',
    pwaInstallIosBtn: 'Install on iOS',
    pwaIosTitle: 'Install on iPhone / iPad',
    pwaIosStep1: 'Tap the Share button in the Safari toolbar.',
    pwaIosStep2: 'Scroll down and tap "Add to Home Screen".',
    pwaOfflineBanner: 'Offline Mode — using locally cached catalog.',
    pwaCloseBtn: 'Close',
    adminTabPaste: 'Paste JSON or CSV',
    adminTabUpload: 'Load file (.json / .csv)',
    adminInputPlaceholder: 'Paste a catalog JSON object, agents array, or CSV rows...',
    adminUploadDropLabel: 'Select a .json or .csv file from your computer',
    adminLoadTemplateBtn: 'Load current catalog',
    adminApplyPreviewBtn: 'Apply local preview',
    domains: {
      'productivity-collaboration': 'Productivity & Collaboration',
      'evaluation-sourcing': 'Evaluation & Sourcing',
      'knowledge-management': 'Knowledge Management',
      'market-intelligence': 'Market Intelligence',
      'data-infrastructure': 'Data & Infrastructure',
      'document-systems': 'Document Management / Systems',
      'negotiation-contracts': 'Negotiation & Contracts',
      'cost-analysis': 'Cost Analysis',
    },
    categories: {
      create: 'Create',
      edit: 'Edit',
      understand: 'Understand',
      ask: 'Ask',
      'research-verification': 'Research & Verification',
      'negotiation-research': 'Negotiation Research',
      general: 'General',
    },
    licenseDescriptions: {
      premium: 'Requires an assigned Microsoft 365 Copilot (Premium) license with corporate data grounding.',
      chat: 'Available with standard corporate Microsoft 365 Copilot Chat access.',
    },
  },
  de: {
    brandDivision: 'Procurement Academy',
    brandSubdivision: 'Procurement AI Academy · Team M-BZ',
    navAgents: 'Agenten-Katalog',
    navPrompts: 'Prompt-Bibliothek',
    navGovernance: 'M365-Zugang',
    navAgentsShort: 'Agenten',
    navPromptsShort: 'Prompts',
    navGovernanceShort: 'M365-Zugang',
    themeLabel: 'Design',
    themes: {
      light: 'Hell',
      dark: 'Dunkel',
    },
    heroBadge: 'M-BZ Team-Initiative · Volkswagen',
    heroTitle: 'Offizieller KI-Agenten-Hub für den Einkauf',
    heroSubtitle:
      'Entdecken, verstehen und starten Sie offizielle Microsoft 365 Copilot-Assistenten für Sourcing, FX-Analysen und operative Produktivität.',
    heroGovernanceCta: '@vw.com.mx Zugangsleitfaden',
    metricAgentsLabel: 'Offizielle Agenten',
    metricPromptsLabel: 'Kuratierte Prompts',
    metricLicensesLabel: 'Lizenzstufen',
    metricLanguagesLabel: 'Sprachen',
    accessBannerTitle: 'Unternehmenszugang & M365-Governance',
    accessBannerBody:
      'Erfordert ein aktives @vw.com.mx-Konto (oder Volkswagen Konzern M365-Tenant) sowie die angegebene Lizenz. Externe Konten sind gesperrt.',
    accessBannerDomainTag: '@vw.com.mx · Microsoft 365',
    searchPlaceholder: 'Agent, Aufgabe, FX, Excel oder Kontakt...',
    promptSearchPlaceholder: 'In {totalPrompts} Prompts nach Titel, Code, Aufgabe oder Kategorie suchen...',
    searchShortcutHint: '⌘K / /',
    filterDomainLabel: 'Bereich',
    filterLicenseLabel: 'M365-Lizenz',
    filterCategoryLabel: 'Kategorie',
    filterLauncherLabel: 'Umgebung',
    launcherFilters: {
      all: 'Alle',
      teams: 'Teams',
      m365: 'M365',
    },
    launcherBadges: {
      teams: 'Teams',
      m365: 'M365 Copilot',
    },
    filterTrackLabel: 'Einkaufs-Rolle / Track',
    tracks: {
      all: 'Alle Rollen',
      'series-sourcing': 'Serie & Sourcing',
      'spare-parts-aftersales': 'Ersatzteile / Aftersales',
      'cost-fx': 'Kosten & FX-Analyse',
      'governance-productivity': 'Governance & Produktivität',
    },
    filterAll: 'Alle',
    filterLicenseShort: {
      all: 'Alle',
      premium: 'Premium',
      chat: 'Chat',
    },
    filterPinnedOnly: 'Angeheftet',
    pinnedCountLabel: 'angeheftet',
    pinAgentLabel: 'Agent anheften',
    unpinAgentLabel: 'Aus Favoriten entfernen',
    pinnedBadge: 'Angeheftet',
    clearFilters: 'Zurücksetzen',
    showingCount: 'Angezeigt:',
    ofTotal: 'von',
    agentsUnit: 'Agenten',
    promptsUnit: 'Prompts',
    openAgentBtn: 'Details',
    launchDirectBtn: 'Agent starten',
    launchDirectShortBtn: 'Starten',
    launchers: {
      m365: 'Öffnet in M365 Copilot',
      teams: 'Öffnet in Microsoft Teams',
    },
    launchTargetVerifiedLabel: 'Verifiziertes Unternehmensziel',
    launchTargetWarningLabel: 'Fallback auf genehmigte M365-Domain aktiv',
    launchFallbackTitle: 'Link blockiert oder Teams startet nicht?',
    launchFallbackBody:
      'Falls Ihr Browser oder Teams die direkte Übergabe blockiert, klicken Sie auf „Link kopieren“, melden Sie sich mit @vw.com.mx in Ihrem Unternehmensbrowser an und fügen Sie die URL direkt ein.',
    teamsSharedTitle: 'Hinweis für geteilte Teams-Apps',
    teamsSharedBody:
      'Dieser Assistent nutzt einen geteilten Microsoft-Teams-Kontext (TaosSharedApp / Arbeitsbereich). Melden Sie sich vorab mit Ihrem @vw.com.mx-Konto in Teams an oder öffnen Sie den kopierten Link direkt im Desktop-Client.',
    catalogUpdatedLabel: 'Stand',
    copyLinkBtn: 'Link kopieren',
    copiedBtn: 'Kopiert',
    contactOwnerLabel: 'Ansprechpartner / Owner',
    licenseRequiredLabel: 'Erforderliche Lizenz',
    domainLabel: 'Bereich',
    categoryLabel: 'Kategorie',
    samplePromptsTitle: 'Sofort nutzbare Beispiel-Prompts',
    useCasesTitle: 'Funktionen & Anwendungsfälle',
    modalGovernanceNote:
      'Erfordert ein aktives @vw.com.mx-Unternehmenskonto (oder Volkswagen Konzern M365-Tenant) mit entsprechender Lizenz. Externe Konten sind nicht zugelassen.',
    modalCloseLabel: 'Detailansicht schließen',
    emptyTitle: 'Keine passenden Agenten gefunden',
    emptyBody:
      'Für Ihre aktuelle Suche oder Filterauswahl wurden keine Agenten gefunden. Setzen Sie die Filter zurück, um alle Agenten anzuzeigen.',
    emptyResetBtn: 'Filter zurücksetzen',
    promptSectionTitle: 'Offizielle Einkaufs-Prompt-Bibliothek',
    promptSectionSubtitle:
      'Vom Team M-BZ geprüfte Vorlagen zum direkten Kopieren, Anpassen der hervorgehobenen Platzhalter und Ausführen in Microsoft 365 Copilot.',
    promptVariableHint:
      'Passen Sie hervorgehobene Platzhalter ([eckig] oder <spitz>) vor dem Senden in Copilot an.',
    promptGovernanceTip:
      'Nur zur internen Nutzung im Volkswagen M365-Tenant (@vw.com.mx); es werden keine Daten an externe Server gesendet.',
    promptTemplateLabel: 'Einsatzbereiter Prompt',
    promptFillVarsBtn: 'Variablen ausfüllen',
    promptFillVarsHideBtn: 'Felder ausblenden',
    promptCopyPopulatedBtn: 'Ausgefüllt kopieren',
    promptCopyRawBtn: 'Vorlage kopieren',
    promptResetVarsBtn: 'Leeren',
    promptVarInputHint: 'Werte eingeben, um Platzhalter vor dem Kopieren direkt zu ersetzen:',
    promptSessionMemoryHint: 'Sitzungsspeicher aktiv (wird für gleiche Platzhalter übernommen)',
    promptClearSessionVarsBtn: 'Sitzung leeren',
    promptPinLabel: 'Prompt anheften',
    promptUnpinLabel: 'Prompt lösen',
    promptRecommendedAgentLabel: 'Empfohlener Agent',
    promptCopyAndOpenBtn: 'Kopieren & Öffnen',
    promptComplexityLabel: 'Stufe',
    promptComplexities: {
      all: 'Alle',
      basic: 'Basis',
      intermediate: 'Fortgeschritten',
      advanced: 'Experte',
    },
    copyPromptBtn: 'Prompt kopieren',
    openCopilotChatBtn: 'Copilot Chat öffnen',
    promptShowMoreBtn: 'Mehr anzeigen',
    promptShowAllBtn: 'Alle anzeigen',
    promptEmptyTitle: 'Keine passenden Prompts gefunden',
    promptEmptyBody:
      'Kein Prompt entspricht der aktuellen Kombination aus Suche, Bereich, Kategorie, Stufe oder Lizenz.',
    m365Title: 'M365 Unternehmenszugang & Bereitschaft',
    m365Subtitle:
      'Prüfen Sie Kontoanforderungen, vergleichen Sie Lizenzstufen und kontaktieren Sie bei Bedarf die M-BZ-Verantwortlichen.',
    m365TenantTitle: 'Verpflichtende Unternehmensidentität (@vw.com.mx)',
    m365TenantBody:
      'Alle Agenten laufen geschützt innerhalb des Microsoft 365-Tenants des Volkswagen Konzerns. Es verlassen keine Daten den geschützten Bereich.',
    m365TierComparisonTitle: 'Vergleich der M365-Lizenzstufen',
    m365PremiumSummary: 'Volle Integration mit Outlook, Excel, Teams und internen Konzerndateien.',
    m365PremiumPointsTemplate: [
      'Erforderlich für {premiumCount} der {totalAgents} offiziellen Einkaufs-Agenten',
      'Unterstützt angehängte Angebote, Outlook-Verläufe und Excel-Tabellen',
      'Folgt den Datenschutz- und Vertraulichkeitsrichtlinien von Volkswagen',
    ],
    m365ChatSummary: 'Standardmäßig im Unternehmenskonto für schnelle Entwürfe und Analysen enthalten.',
    m365ChatPointsTemplate: [
      'Deckt {chatCount} Standard-Agenten sowie kompatible Einkaufs-Prompts ab',
      'Ideal für kuratierte Einkaufs-Prompts und Textprüfung',
      'Keine zusätzliche Premium-Lizenz für @vw.com.mx erforderlich',
    ],
    m365ReadinessTitle: '3-Schritte-Checkliste vor dem Start',
    m365ReadinessSteps: [
      {
        title: '01. Mit @vw.com.mx-Konto anmelden',
        detail: 'Stellen Sie sicher, dass Sie in Microsoft 365 oder Teams mit Ihrem Unternehmenskonto angemeldet sind.',
      },
      {
        title: '02. Lizenzstufe abgleichen',
        detail: 'Prüfen Sie anhand der Kennzeichnung oben rechts auf jeder Karte, ob Copilot 365 (Premium) oder Copilot Chat benötigt wird.',
      },
      {
        title: '03. M-BZ-Support bei Sperre kontaktieren',
        detail: 'Bei Zugriffsbeschränkungen wenden Sie sich an den jeweiligen M-BZ-Ansprechpartner unten oder in der Detailansicht.',
      },
    ],
    m365OwnersTitle: 'Verzeichnis der M-BZ-Ansprechpartner',
    m365OwnersSubtitle: 'Interne Einkaufs-Verantwortliche für Pflege und Freigabe der offiziellen Agenten.',
    m365BackToCatalogBtn: 'Zum Agenten-Katalog',
    footerQuickLinksTitle: 'Navigation',
    footerGovernanceLabel: 'Governance & Version',
    footerAttribution: 'Procurement Academy · Bereich Procurement AI Academy (Team M-BZ)',
    footerSecurityNote:
      '100 % Client-seitige Architektur ohne Backend: Es verlassen keine Unternehmensdaten Ihren Browser.',
    builderTitle: 'Katalog-Builder (Maintainer-Modus)',
    builderSubtitle:
      'Erstellen Sie mehrsprachige Agenten- oder Prompt-Einträge für eine lokale Vorschau und kopieren Sie das JSON für src/data/catalog.json.',
    builderZeroUploadBadge: '100 % Lokal · Maintainer-Modus',
    builderEntryAgent: 'Neuer Agent',
    builderEntryPrompt: 'Neuer Prompt',
    builderModeForm: 'Dreisprachiges Formular',
    builderModeImport: 'JSON / CSV importieren',
    builderEditExistingLabel: 'Bestehenden Eintrag laden / bearbeiten',
    builderCreateNewAgentOption: '+ Neuen Agenten erstellen',
    builderCreateNewPromptOption: '+ Neuen Prompt erstellen',
    builderLivePreview: 'Live-Kartenvorschau',
    builderSnippetTitle: 'Fertiges JSON für catalog.json (agents)',
    builderPromptSnippetTitle: 'Fertiges JSON für catalog.json (prompts)',
    builderCopySnippetBtn: 'JSON kopieren',
    builderDownloadCatalogBtn: 'catalog.json herunterladen',
    builderAddToPreviewBtn: 'Lokal im Hub testen',
    builderUpdatePreviewBtn: 'Änderungen lokal speichern',
    builderResetOfficialBtn: 'Offiziellen Katalog herstellen',
    builderFieldId: 'Eindeutige ID (Slug)',
    builderFieldCode: 'Code (z. B. AG-13)',
    builderFieldTitle: 'Agenten-Titel',
    builderFieldShortDesc: 'Kurzbeschreibung',
    builderFieldFullDesc: 'Detailbeschreibung',
    builderFieldDomain: 'Geschäftsbereich',
    builderFieldCategory: 'Aktion / Kategorie',
    builderFieldLicense: 'M365-Lizenz',
    builderFieldLauncher: 'Start-Umgebung',
    builderFieldContact: 'M-BZ-Kontakt',
    builderFieldUrl: 'Unternehmens-URL (https:// M365 / Teams)',
    builderFieldKeywords: 'Stichwörter (kommagetrennt)',
    builderFieldSamplePrompt: 'Beispiel-Prompt',
    builderFieldPromptTitle: 'Prompt-Titel',
    builderFieldPromptBody: 'Prompt-Vorlage ([Variablen] oder <Variablen>)',
    builderFieldPromptTip: 'Anwendungshinweis',
    builderFieldPromptComplexity: 'Komplexität',
    builderSuccessApply: 'Lokale Katalogvorschau im Browser aktualisiert.',
    builderSuccessReset: 'Offizieller Katalog wiederhergestellt.',
    builderErrorParse: 'JSON oder CSV konnte nicht geparst werden.',
    builderErrorInvalidUrl: 'Die Agenten-URL muss mit https:// beginnen und eine gültige Domain enthalten.',
    builderErrorUnapprovedHost:
      'Domain nicht freigegeben. Erlaubt sind nur HTTPS-Unternehmensziele (m365.cloud.microsoft, teams.microsoft.com, copilot.microsoft.com oder *.vw.com.mx).',
    builderApprovedHostsHint:
      'Freigegebene Domains: m365.cloud.microsoft · teams.microsoft.com · copilot.microsoft.com · *.vw.com.mx',
    builderActivePreviewNotice: 'Lokale Vorschau aktiv',
    pwaInstallBtn: 'App installieren',
    pwaInstallIosBtn: 'Auf iOS installieren',
    pwaIosTitle: 'Auf iPhone / iPad installieren',
    pwaIosStep1: 'Tippen Sie in Safari auf „Teilen“.',
    pwaIosStep2: 'Wählen Sie „Zum Home-Bildschirm“.',
    pwaOfflineBanner: 'Offline-Modus — lokal zwischengespeicherter Katalog aktiv.',
    pwaCloseBtn: 'Schließen',
    adminTabPaste: 'JSON oder CSV einfügen',
    adminTabUpload: 'Datei laden (.json / .csv)',
    adminInputPlaceholder: 'Fügen Sie hier JSON oder CSV-Zeilen ein...',
    adminUploadDropLabel: 'Wählen Sie eine .json- oder .csv-Datei von Ihrem Computer',
    adminLoadTemplateBtn: 'Aktuellen Katalog laden',
    adminApplyPreviewBtn: 'Lokale Vorschau anwenden',
    domains: {
      'productivity-collaboration': 'Produktivität & Zusammenarbeit',
      'evaluation-sourcing': 'Bewertung & Sourcing',
      'knowledge-management': 'Wissensmanagement',
      'market-intelligence': 'Marktintelligenz',
      'data-infrastructure': 'Daten & Infrastruktur',
      'document-systems': 'Dokumentenmanagement / Systeme',
      'negotiation-contracts': 'Verhandlung & Verträge',
      'cost-analysis': 'Kostenanalyse',
    },
    categories: {
      create: 'Erstellen',
      edit: 'Bearbeiten',
      understand: 'Verstehen',
      ask: 'Fragen',
      'research-verification': 'Recherche & Prüfung',
      'negotiation-research': 'Verhandlungsrecherche',
      general: 'Allgemein',
    },
    licenseDescriptions: {
      premium: 'Erfordert eine zugewiesene Microsoft 365 Copilot (Premium)-Lizenz mit Unternehmensdatenkontext.',
      chat: 'Verfügbar mit standardmäßigem Microsoft 365 Copilot Chat-Zugang für Unternehmenskonten.',
    },
  },
};
