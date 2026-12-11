import {
  CategoryKey,
  DomainKey,
  GuidedTaskGoal,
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
  cmdPaletteBtn: string;
  cmdPaletteTitle: string;
  cmdPalettePlaceholder: string;
  cmdPaletteAgentsGroup: string;
  cmdPalettePromptsGroup: string;
  cmdPaletteEmpty: string;
  cmdPaletteHintNav: string;
  cmdPaletteHintEnter: string;
  cmdPaletteHintEsc: string;
  cmdPaletteJumpPrompt: string;
  mobileFiltersBtn: string;
  promptViewCards: string;
  promptViewCompact: string;
  copyPromptLinkBtn: string;
  toastLinkCopied: string;
  toastPromptCopied: string;
  toastPromptLinkCopied: string;
  drawerTechNotesToggle: string;
  drawerRelatedPromptsTitle: string;
  drawerOpenInLibraryBtn: string;
  recentTitle: string;
  recentClearBtn: string;
  recentTypeAgent: string;
  recentTypePrompt: string;
  helperTriggerBtn: string;
  helperTitle: string;
  helperSubtitle: string;
  helperStep1Title: string;
  helperStep2Title: string;
  helperResultsTitle: string;
  helperBackBtn: string;
  helperResetBtn: string;
  helperCompatibleAgentsTitle: string;
  helperNoChatAgentsNote: string;
  helperPremiumWarningTitle: string;
  helperPremiumWarningBody: string;
  helperStarterPromptsTitle: string;
  helperGoals: Record<GuidedTaskGoal, { title: string; subtitle: string }>;
  helperLicenseOptions: {
    chatTitle: string;
    chatDesc: string;
    premiumTitle: string;
    premiumDesc: string;
  };
  studioTitle: string;
  studioSubtitle: string;
  studioLoginTitle: string;
  studioLoginSubtitle: string;
  studioPasswordLabel: string;
  studioPasswordPlaceholder: string;
  studioUnlockBtn: string;
  studioLockBtn: string;
  studioBackToHubBtn: string;
  studioInvalidPasswordError: string;
  studioRateLimitNotice: string;
  studioSessionActiveNote: string;
  studioSetupTitle: string;
  studioSetupBody: string;
  studioSetupPasswordLabel: string;
  studioSetupConfirmLabel: string;
  studioSetupMismatchError: string;
  studioSetupMinLengthError: string;
  studioSetupCreateBtn: string;
  studioGeneratedHashLabel: string;
  studioCatalogListTitle: string;
  studioCatalogSearchPlaceholder: string;
  builderFieldUseCases: string;
  builderFieldImageUrl: string;
  builderFieldArtworkTheme: string;
  builderFieldAccentColor: string;
  builderLauncherAutoHint: string;
  githubPublishToggleTitle: string;
  githubPublishSubtitle: string;
  githubTokenSecurityNotice: string;
  githubOwnerLabel: string;
  githubRepoLabel: string;
  githubBranchLabel: string;
  githubCommitMsgLabel: string;
  githubTokenLabel: string;
  githubTokenPlaceholder: string;
  githubPublishBtn: string;
  githubPublishingBtn: string;
  githubPublishSuccess: string;
  githubViewCommitBtn: string;
  githubPublishErrors: {
    'invalid-target': string;
    'missing-token': string;
    'invalid-token': string;
    'permission-denied': string;
    'repo-not-found': string;
    conflict: string;
    'network-error': string;
  };
  skipToContent: string;
  agentViewGrid: string;
  agentViewTable: string;
  launchTeamsBtn: string;
  launchM365Btn: string;
  promptsLoadingLabel: string;
  tableColCode: string;
  tableColAgent: string;
  tableColDomain: string;
  tableColLicense: string;
  tableColAction: string;
  studioWizardStep1: string;
  studioWizardStep2: string;
  studioWizardStep3: string;
  studioWizardStep4: string;
  studioNextStepBtn: string;
  studioPrevStepBtn: string;
  studioPasteUrlHint: string;
  studioUrlDetectedLabel: string;
  studioBaseLangLabel: string;
  studioTranslateOptionalBtn: string;
  studioSingleLangHint: string;
  studioOpenGithubIssueBtn: string;
  studioGithubIssueHint: string;
  studioGithubIssueConfigHint: string;
  myLicenseLabel: string;
  myLicenseAll: string;
  myLicenseChat: string;
  myLicensePremium: string;
  requiresPremiumHint: string;
  chatCompatibleBadge: string;
  chatAltViewBtn: string;
  chatAltSectionTitle: string;
  chatAltSectionSubtitle: string;
  chatAltCopyBtn: string;
  chatAltOpenBtn: string;
  shareKitBtn: string;
  toastKitCopied: string;
  sharedKitBannerTitle: string;
  sharedKitCountTemplate: string;
  sharedKitFilterBtn: string;
  sharedKitShowAllBtn: string;
  sharedKitMergeBtn: string;
  sharedKitDismissBtn: string;
  sharedKitMergedToast: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  es: {
    brandDivision: 'Procurement Academy',
    brandSubdivision: 'Procurement AI Academy · Equipo M-BZ',
    navAgents: 'Agentes',
    navPrompts: 'Prompts',
    navGovernance: 'Acceso M365',
    navAgentsShort: 'Agentes',
    navPromptsShort: 'Prompts',
    navGovernanceShort: 'Acceso M365',
    themeLabel: 'Apariencia',
    themes: {
      light: 'Claro',
      dark: 'Oscuro',
    },
    heroBadge: 'Equipo M-BZ · Volkswagen',
    heroTitle: 'Agentes IA de Compras',
    heroSubtitle:
      'Asistentes oficiales de Microsoft 365 Copilot para compras, análisis FX y operación diaria.',
    heroGovernanceCta: 'Guía @vw.com.mx',
    metricAgentsLabel: 'Agentes',
    metricPromptsLabel: 'Prompts',
    metricLicensesLabel: 'Licencias',
    metricLanguagesLabel: 'Idiomas',
    accessBannerTitle: 'Cuenta @vw.com.mx',
    accessBannerBody:
      'Inicia sesión con tu cuenta @vw.com.mx y verifica la licencia indicada en la ficha.',
    accessBannerDomainTag: '@vw.com.mx · Copilot 365',
    searchPlaceholder: 'Buscar agente, FX, Excel o responsable...',
    promptSearchPlaceholder: 'Buscar entre {totalPrompts} prompts...',
    searchShortcutHint: '⌘K',
    filterDomainLabel: 'Dominio',
    filterLicenseLabel: 'Licencia',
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
    filterTrackLabel: 'Rol',
    tracks: {
      all: 'Todos',
      'series-sourcing': 'Series & Sourcing',
      'spare-parts-aftersales': 'Postventa',
      'cost-fx': 'Costos & FX',
      'governance-productivity': 'Gobernanza',
    },
    filterAll: 'Todos',
    filterLicenseShort: {
      all: 'Todas',
      premium: 'Premium',
      chat: 'Chat',
    },
    filterPinnedOnly: 'Fijados',
    pinnedCountLabel: 'fijados',
    pinAgentLabel: 'Fijar agente',
    unpinAgentLabel: 'Quitar de fijados',
    pinnedBadge: 'Fijado',
    clearFilters: 'Limpiar',
    showingCount: 'Mostrando',
    ofTotal: 'de',
    agentsUnit: 'agentes',
    promptsUnit: 'prompts',
    openAgentBtn: 'Ficha',
    launchDirectBtn: 'Abrir agente',
    launchDirectShortBtn: 'Abrir',
    launchers: {
      m365: 'M365 Copilot',
      teams: 'Microsoft Teams',
    },
    launchTargetVerifiedLabel: 'Destino verificado',
    launchTargetWarningLabel: 'Enlace ajustado al entorno M365',
    launchFallbackTitle: '¿No abre directo en Teams?',
    launchFallbackBody:
      'Copia el enlace e ingrésalo desde tu perfil corporativo @vw.com.mx en Edge o Microsoft Teams.',
    teamsSharedTitle: 'App compartida en Microsoft Teams',
    teamsSharedBody:
      'Este agente abre dentro de un canal compartido (TaosSharedApp). Asegúrate de tener sesión iniciada con tu cuenta @vw.com.mx.',
    catalogUpdatedLabel: 'Actualizado',
    copyLinkBtn: 'Copiar enlace',
    copiedBtn: 'Copiado',
    contactOwnerLabel: 'Responsable',
    licenseRequiredLabel: 'Licencia',
    domainLabel: 'Dominio',
    categoryLabel: 'Categoría',
    samplePromptsTitle: 'Ejemplos rápidos',
    useCasesTitle: 'Para qué sirve',
    modalGovernanceNote:
      'Disponible solo con cuenta @vw.com.mx (tenant M365 Volkswagen) y la licencia indicada.',
    modalCloseLabel: 'Cerrar ficha',
    emptyTitle: 'Sin resultados',
    emptyBody: 'No hay agentes que coincidan con los filtros actuales.',
    emptyResetBtn: 'Ver todos',
    promptSectionTitle: 'Biblioteca de Prompts',
    promptSectionSubtitle:
      'Plantillas del equipo M-BZ listas para adaptar en [variables] y usar en Copilot.',
    promptVariableHint: 'Edita las [variables] antes de enviar en Copilot.',
    promptGovernanceTip: 'Uso interno en tenant M365 @vw.com.mx.',
    promptTemplateLabel: 'Plantilla',
    promptFillVarsBtn: 'Personalizar',
    promptFillVarsHideBtn: 'Ocultar',
    promptCopyPopulatedBtn: 'Copiar listo',
    promptCopyRawBtn: 'Copiar base',
    promptResetVarsBtn: 'Limpiar',
    promptVarInputHint: 'Completa los campos para actualizar la plantilla:',
    promptSessionMemoryHint: 'Campos guardados en esta sesión',
    promptClearSessionVarsBtn: 'Limpiar sesión',
    promptPinLabel: 'Fijar prompt',
    promptUnpinLabel: 'Quitar de fijados',
    promptRecommendedAgentLabel: 'Agente',
    promptCopyAndOpenBtn: 'Copiar y abrir',
    promptComplexityLabel: 'Nivel',
    promptComplexities: {
      all: 'Todos',
      basic: 'Básico',
      intermediate: 'Intermedio',
      advanced: 'Avanzado',
    },
    copyPromptBtn: 'Copiar',
    openCopilotChatBtn: 'Abrir Copilot',
    promptShowMoreBtn: 'Ver más',
    promptShowAllBtn: 'Ver todos',
    promptEmptyTitle: 'Sin prompts',
    promptEmptyBody: 'No hay prompts para esta búsqueda o filtros.',
    m365Title: 'Acceso M365',
    m365Subtitle: 'Requisitos de cuenta @vw.com.mx, licencias y contactos M-BZ.',
    m365TenantTitle: 'Cuenta @vw.com.mx',
    m365TenantBody:
      'Todo corre dentro del tenant M365 del Grupo Volkswagen; nada sale del entorno corporativo.',
    m365TierComparisonTitle: 'Licencias disponibles',
    m365PremiumSummary: 'Conecta con Outlook, Excel, Teams y archivos internos.',
    m365PremiumPointsTemplate: [
      '{premiumCount} de {totalAgents} agentes del catálogo',
      'Adjunta Excel, correos Outlook y minutas',
      'Datos bajo políticas del Grupo Volkswagen',
    ],
    m365ChatSummary: 'Incluido con tu cuenta @vw.com.mx para redacción y consulta general.',
    m365ChatPointsTemplate: [
      '{chatCount} agentes estándar y prompts compatibles',
      'Ideal para redactar y analizar texto directo',
      'Sin licencia adicional requerida',
    ],
    m365ReadinessTitle: 'Antes de abrir un agente',
    m365ReadinessSteps: [
      {
        title: '01. Sesión @vw.com.mx',
        detail: 'Inicia sesión en Microsoft 365 o Teams con tu cuenta corporativa.',
      },
      {
        title: '02. Licencia',
        detail: 'Confirma si el agente pide Copilot 365 (Premium) o Copilot Chat.',
      },
      {
        title: '03. Soporte M-BZ',
        detail: 'Si ves un bloqueo de acceso, escribe al responsable de la ficha.',
      },
    ],
    m365OwnersTitle: 'Responsables M-BZ',
    m365OwnersSubtitle: 'Contactos internos de mantenimiento y acceso por agente.',
    m365BackToCatalogBtn: 'Ir al catálogo',
    footerQuickLinksTitle: 'Secciones',
    footerGovernanceLabel: 'Catálogo',
    footerAttribution: 'Procurement Academy · Equipo M-BZ',
    footerSecurityNote:
      '100% local en tu navegador · Sin servidor externo · Uso interno @vw.com.mx',
    builderTitle: 'Editor de Catálogo (Mantenedor)',
    builderSubtitle:
      'Edita o crea fichas trilingües y copia el JSON listo para src/data/catalog.json.',
    builderZeroUploadBadge: 'Solo local · Mantenedor',
    builderEntryAgent: 'Nuevo Agente',
    builderEntryPrompt: 'Nuevo Prompt',
    builderModeForm: 'Formulario',
    builderModeImport: 'Importar JSON / CSV',
    builderEditExistingLabel: 'Editar entrada existente',
    builderCreateNewAgentOption: '+ Nuevo agente',
    builderCreateNewPromptOption: '+ Nuevo prompt',
    builderLivePreview: 'Vista previa',
    builderSnippetTitle: 'JSON para catalog.json (agents)',
    builderPromptSnippetTitle: 'JSON para catalog.json (prompts)',
    builderCopySnippetBtn: 'Copiar JSON',
    builderDownloadCatalogBtn: 'Descargar catalog.json',
    builderAddToPreviewBtn: 'Probar en vista local',
    builderUpdatePreviewBtn: 'Guardar en vista local',
    builderResetOfficialBtn: 'Restaurar oficial',
    builderFieldId: 'ID (slug)',
    builderFieldCode: 'Código (ej. AG-13)',
    builderFieldTitle: 'Título',
    builderFieldShortDesc: 'Resumen corto',
    builderFieldFullDesc: 'Descripción completa',
    builderFieldDomain: 'Dominio',
    builderFieldCategory: 'Categoría',
    builderFieldLicense: 'Licencia M365',
    builderFieldLauncher: 'Entorno',
    builderFieldContact: 'Responsable M-BZ',
    builderFieldUrl: 'URL M365 / Teams (https://)',
    builderFieldKeywords: 'Palabras clave (coma)',
    builderFieldSamplePrompt: 'Ejemplo de prompt',
    builderFieldPromptTitle: 'Título del prompt',
    builderFieldPromptBody: 'Texto de plantilla ([variables] o <variables>)',
    builderFieldPromptTip: 'Nota práctica',
    builderFieldPromptComplexity: 'Nivel',
    builderSuccessApply: 'Vista local actualizada en este navegador.',
    builderSuccessReset: 'Catálogo oficial restaurado.',
    builderErrorParse: 'No se pudo leer el JSON o CSV.',
    builderErrorInvalidUrl: 'La URL debe empezar con https:// y tener un dominio válido.',
    builderErrorUnapprovedHost:
      'Solo se permiten enlaces HTTPS a m365.cloud.microsoft, teams.microsoft.com, copilot.microsoft.com o *.vw.com.mx.',
    builderApprovedHostsHint:
      'Hosts permitidos: m365.cloud.microsoft · teams.microsoft.com · copilot.microsoft.com · *.vw.com.mx',
    builderActivePreviewNotice: 'Vista local activa',
    pwaInstallBtn: 'Instalar',
    pwaInstallIosBtn: 'Instalar en iOS',
    pwaIosTitle: 'Instalar en iPhone / iPad',
    pwaIosStep1: 'Toca Compartir en Safari.',
    pwaIosStep2: 'Elige «Agregar a inicio».',
    pwaOfflineBanner: 'Sin conexión · Catálogo en caché local.',
    pwaCloseBtn: 'Cerrar',
    adminTabPaste: 'Pegar JSON / CSV',
    adminTabUpload: 'Subir archivo',
    adminInputPlaceholder: 'Pega aquí JSON o filas CSV...',
    adminUploadDropLabel: 'Selecciona un archivo .json o .csv',
    adminLoadTemplateBtn: 'Cargar catálogo actual',
    adminApplyPreviewBtn: 'Aplicar vista previa',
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
      premium: 'Requiere Copilot 365 (Premium) con acceso a archivos y correo corporativo.',
      chat: 'Disponible con Copilot Chat estándar en cuenta @vw.com.mx.',
    },
    cmdPaletteBtn: 'Buscar (⌘K)',
    cmdPaletteTitle: 'Buscar agente o prompt',
    cmdPalettePlaceholder: 'Buscar agente, código PR-001, FX, Excel o responsable...',
    cmdPaletteAgentsGroup: 'Agentes',
    cmdPalettePromptsGroup: 'Prompts',
    cmdPaletteEmpty: 'Sin coincidencias para esta búsqueda.',
    cmdPaletteHintNav: 'Mover',
    cmdPaletteHintEnter: 'Abrir',
    cmdPaletteHintEsc: 'Cerrar',
    cmdPaletteJumpPrompt: 'Ir al prompt',
    mobileFiltersBtn: 'Filtros',
    promptViewCards: 'Tarjetas',
    promptViewCompact: 'Lista',
    copyPromptLinkBtn: 'Copiar enlace',
    toastLinkCopied: 'Enlace copiado',
    toastPromptCopied: 'Prompt copiado',
    toastPromptLinkCopied: 'Enlace del prompt copiado',
    drawerTechNotesToggle: 'Notas técnicas de apertura',
    drawerRelatedPromptsTitle: 'Prompts relacionados',
    drawerOpenInLibraryBtn: 'Abrir',
    recentTitle: 'Recientes',
    recentClearBtn: 'Limpiar',
    recentTypeAgent: 'Agente',
    recentTypePrompt: 'Prompt',
    helperTriggerBtn: '¿Qué herramienta necesito hoy?',
    helperTitle: '¿Qué herramienta necesito hoy?',
    helperSubtitle: 'Elige tu objetivo y tu licencia para ver qué usar.',
    helperStep1Title: '1. ¿Qué necesitas resolver?',
    helperStep2Title: '2. ¿Qué licencia tienes?',
    helperResultsTitle: 'Opciones recomendadas',
    helperBackBtn: 'Atrás',
    helperResetBtn: 'Reiniciar',
    helperCompatibleAgentsTitle: 'Agentes disponibles',
    helperNoChatAgentsNote:
      'Los agentes para esta tarea piden Copilot 365 (Premium). Abajo tienes prompts listos para Copilot Chat.',
    helperPremiumWarningTitle: 'Requiere Copilot 365 (Premium)',
    helperPremiumWarningBody:
      'Estos especialistas no abren solo con Copilot Chat; confirma tu licencia antes de lanzarlos.',
    helperStarterPromptsTitle: 'Prompts para empezar',
    helperGoals: {
      'parts-bom': {
        title: 'Piezas, BOM y ENAS',
        subtitle: 'Números de parte, duplicados y descargas técnicas.',
      },
      'fx-cost': {
        title: 'FX, costos y facturas CXP',
        subtitle: 'Divisas, inflación de materiales y cuentas por pagar.',
      },
      'meetings-decks': {
        title: 'Minutas y presentaciones',
        subtitle: 'Transcripciones de Teams, acuerdos y revisión de slides.',
      },
      'pop-governance': {
        title: 'Gobernanza POP y talento',
        subtitle: 'Procedimientos POP, políticas y vacantes.',
      },
      'emails-excel': {
        title: 'Correos y tablas Excel',
        subtitle: 'Redacción ejecutiva, Outlook urgente y matrices Excel.',
      },
    },
    helperLicenseOptions: {
      chatTitle: 'Copilot Chat',
      chatDesc: 'Incluido con @vw.com.mx para redacción y consulta general.',
      premiumTitle: 'Copilot 365 (Premium)',
      premiumDesc: 'Acceso completo a Outlook, Teams, Excel y documentos internos.',
    },
    studioTitle: 'Studio de Catálogo',
    studioSubtitle: 'Publica o edita agentes y prompts sin servidor externo.',
    studioLoginTitle: 'Acceso de mantenedor',
    studioLoginSubtitle: 'Ingresa la clave configurada para desbloquear el Studio en esta sesión.',
    studioPasswordLabel: 'Clave de acceso',
    studioPasswordPlaceholder: 'Ingresa la clave',
    studioUnlockBtn: 'Desbloquear Studio',
    studioLockBtn: 'Cerrar sesión',
    studioBackToHubBtn: 'Volver al catálogo',
    studioInvalidPasswordError: 'Clave incorrecta. Verifica e intenta de nuevo.',
    studioRateLimitNotice: 'Demasiados intentos fallidos. Espera {seconds}s antes de reintentar.',
    studioSessionActiveNote: 'Sesión activa solo en esta pestaña',
    studioSetupTitle: 'Configurar clave inicial (vista local)',
    studioSetupBody:
      'No hay hash VITE_ADMIN_HASH en esta compilación. Define una clave temporal para esta sesión (se verifica con SHA-256 con sal; nunca se guarda en texto plano).',
    studioSetupPasswordLabel: 'Nueva clave (mín. 8 caracteres)',
    studioSetupConfirmLabel: 'Confirmar clave',
    studioSetupMismatchError: 'Las claves no coinciden.',
    studioSetupMinLengthError: 'Usa al menos 8 caracteres.',
    studioSetupCreateBtn: 'Crear hash de sesión y entrar',
    studioGeneratedHashLabel: 'Copia este valor en VITE_ADMIN_HASH (.env o GitHub Secrets):',
    studioCatalogListTitle: 'Entradas del catálogo',
    studioCatalogSearchPlaceholder: 'Filtrar por código o título...',
    builderFieldUseCases: 'Casos de uso (uno por línea)',
    builderFieldImageUrl: 'Imagen (/agents/... o https://)',
    builderFieldArtworkTheme: 'Motivo visual',
    builderFieldAccentColor: 'Acento de color',
    builderLauncherAutoHint: 'Detectado desde el dominio de la URL.',
    githubPublishToggleTitle: 'Publicar directo a GitHub',
    githubPublishSubtitle:
      'Actualiza src/data/catalog.json vía API REST de GitHub para reconstruir GitHub Pages.',
    githubTokenSecurityNotice:
      'Tu token permanece solo en memoria mientras esta pestaña esté abierta y nunca se guarda.',
    githubOwnerLabel: 'Usuario / Org',
    githubRepoLabel: 'Repositorio',
    githubBranchLabel: 'Rama',
    githubCommitMsgLabel: 'Mensaje de commit',
    githubTokenLabel: 'Fine-Grained PAT (Contents: Read & Write)',
    githubTokenPlaceholder: 'github_pat_...',
    githubPublishBtn: 'Publicar en GitHub',
    githubPublishingBtn: 'Publicando...',
    githubPublishSuccess: 'Archivo src/data/catalog.json actualizado en GitHub.',
    githubViewCommitBtn: 'Ver commit',
    githubPublishErrors: {
      'invalid-target': 'Revisa usuario, repositorio o rama de GitHub.',
      'missing-token': 'Ingresa un token temporal de GitHub para publicar.',
      'invalid-token': 'Token rechazado o expirado (401).',
      'permission-denied': 'El token no tiene permiso Contents: Write sobre el repositorio (403).',
      'repo-not-found': 'No se encontró el repositorio, rama o ruta src/data/catalog.json.',
      conflict: 'El archivo cambió en la rama remota (409). Recarga e intenta de nuevo.',
      'network-error': 'Error de red al conectar con api.github.com.',
    },
    skipToContent: 'Ir al contenido',
    agentViewGrid: 'Tarjetas',
    agentViewTable: 'Tabla',
    launchTeamsBtn: 'Abre en Teams',
    launchM365Btn: 'Abre en M365',
    promptsLoadingLabel: 'Cargando prompts...',
    tableColCode: 'Código',
    tableColAgent: 'Agente',
    tableColDomain: 'Dominio',
    tableColLicense: 'Licencia',
    tableColAction: 'Acción',
    studioWizardStep1: 'URL',
    studioWizardStep2: 'Contenido',
    studioWizardStep3: 'Clasificación',
    studioWizardStep4: 'Vista previa',
    studioNextStepBtn: 'Siguiente',
    studioPrevStepBtn: 'Anterior',
    studioPasteUrlHint:
      'Pega el enlace oficial de Teams o M365 Copilot para detectar entorno y titleId.',
    studioUrlDetectedLabel: 'Entorno detectado',
    studioBaseLangLabel: 'Idioma base',
    studioTranslateOptionalBtn: 'Traducciones opcionales (EN / DE)',
    studioSingleLangHint:
      'Solo necesitas completar 1 idioma; los demás toman el mismo texto si quedan vacíos.',
    studioOpenGithubIssueBtn: 'Enviar vía GitHub Issue',
    studioGithubIssueHint: 'Abre un Issue prellenado en GitHub sin necesitar token PAT.',
    studioGithubIssueConfigHint:
      'Indica usuario y repositorio abajo en «Publicar directo a GitHub» para habilitar el Issue.',
    myLicenseLabel: 'Mi licencia',
    myLicenseAll: 'Todas',
    myLicenseChat: 'Copilot Chat',
    myLicensePremium: 'Premium',
    requiresPremiumHint: 'Requiere Premium',
    chatCompatibleBadge: 'Compatible Chat',
    chatAltViewBtn: 'Alt. Chat',
    chatAltSectionTitle: 'Alternativa lista para Copilot Chat',
    chatAltSectionSubtitle:
      'Si aún no tienes licencia Premium, usa este prompt directo en Copilot Chat:',
    chatAltCopyBtn: 'Copiar prompt Chat',
    chatAltOpenBtn: 'Abrir Copilot Chat',
    shareKitBtn: 'Copiar kit',
    toastKitCopied: 'Enlace del kit copiado',
    sharedKitBannerTitle: 'Kit compartido',
    sharedKitCountTemplate: '{agents} agentes · {prompts} prompts',
    sharedKitFilterBtn: 'Ver solo este kit',
    sharedKitShowAllBtn: 'Ver todo el catálogo',
    sharedKitMergeBtn: 'Guardar en fijados',
    sharedKitDismissBtn: 'Cerrar kit',
    sharedKitMergedToast: 'Kit guardado en tus fijados',
  },
  en: {
    brandDivision: 'Procurement Academy',
    brandSubdivision: 'Procurement AI Academy · M-BZ Team',
    navAgents: 'Agents',
    navPrompts: 'Prompts',
    navGovernance: 'M365 Access',
    navAgentsShort: 'Agents',
    navPromptsShort: 'Prompts',
    navGovernanceShort: 'M365 Access',
    themeLabel: 'Theme',
    themes: {
      light: 'Light',
      dark: 'Dark',
    },
    heroBadge: 'M-BZ Team · Volkswagen',
    heroTitle: 'Purchasing AI Agents',
    heroSubtitle:
      'Official Microsoft 365 Copilot assistants for sourcing, FX analysis, and daily purchasing work.',
    heroGovernanceCta: '@vw.com.mx guide',
    metricAgentsLabel: 'Agents',
    metricPromptsLabel: 'Prompts',
    metricLicensesLabel: 'Licenses',
    metricLanguagesLabel: 'Languages',
    accessBannerTitle: '@vw.com.mx account',
    accessBannerBody:
      'Sign in with @vw.com.mx and check the license listed on each card.',
    accessBannerDomainTag: '@vw.com.mx · Copilot 365',
    searchPlaceholder: 'Search agent, FX, Excel, or owner...',
    promptSearchPlaceholder: 'Search {totalPrompts} prompts...',
    searchShortcutHint: '⌘K',
    filterDomainLabel: 'Domain',
    filterLicenseLabel: 'License',
    filterCategoryLabel: 'Category',
    filterLauncherLabel: 'App',
    launcherFilters: {
      all: 'All',
      teams: 'Teams',
      m365: 'M365',
    },
    launcherBadges: {
      teams: 'Teams',
      m365: 'M365 Copilot',
    },
    filterTrackLabel: 'Role',
    tracks: {
      all: 'All',
      'series-sourcing': 'Series & Sourcing',
      'spare-parts-aftersales': 'Aftersales',
      'cost-fx': 'Cost & FX',
      'governance-productivity': 'Governance',
    },
    filterAll: 'All',
    filterLicenseShort: {
      all: 'All',
      premium: 'Premium',
      chat: 'Chat',
    },
    filterPinnedOnly: 'Pinned',
    pinnedCountLabel: 'pinned',
    pinAgentLabel: 'Pin agent',
    unpinAgentLabel: 'Unpin agent',
    pinnedBadge: 'Pinned',
    clearFilters: 'Clear',
    showingCount: 'Showing',
    ofTotal: 'of',
    agentsUnit: 'agents',
    promptsUnit: 'prompts',
    openAgentBtn: 'Details',
    launchDirectBtn: 'Open agent',
    launchDirectShortBtn: 'Open',
    launchers: {
      m365: 'M365 Copilot',
      teams: 'Microsoft Teams',
    },
    launchTargetVerifiedLabel: 'Verified target',
    launchTargetWarningLabel: 'Adjusted to approved M365 host',
    launchFallbackTitle: 'Link blocked outside Teams?',
    launchFallbackBody:
      'Copy the link and paste it into your @vw.com.mx Edge profile or desktop Microsoft Teams.',
    teamsSharedTitle: 'Microsoft Teams shared app',
    teamsSharedBody:
      'This agent runs inside a shared Teams workspace (TaosSharedApp). Sign into Teams with your @vw.com.mx account first.',
    catalogUpdatedLabel: 'Updated',
    copyLinkBtn: 'Copy link',
    copiedBtn: 'Copied',
    contactOwnerLabel: 'Owner',
    licenseRequiredLabel: 'License',
    domainLabel: 'Domain',
    categoryLabel: 'Category',
    samplePromptsTitle: 'Quick examples',
    useCasesTitle: 'What it covers',
    modalGovernanceNote:
      'Internal use only with a @vw.com.mx account (VW Group M365 tenant) and required license.',
    modalCloseLabel: 'Close details',
    emptyTitle: 'No matches',
    emptyBody: 'No agents match the current filters.',
    emptyResetBtn: 'Show all',
    promptSectionTitle: 'Prompt Library',
    promptSectionSubtitle:
      'M-BZ templates ready to adapt at [placeholders] and run in Copilot.',
    promptVariableHint: 'Fill in [placeholders] before sending in Copilot.',
    promptGovernanceTip: 'Internal use inside @vw.com.mx M365 tenant.',
    promptTemplateLabel: 'Template',
    promptFillVarsBtn: 'Customize',
    promptFillVarsHideBtn: 'Hide',
    promptCopyPopulatedBtn: 'Copy filled',
    promptCopyRawBtn: 'Copy raw',
    promptResetVarsBtn: 'Clear',
    promptVarInputHint: 'Fill values below to update the prompt:',
    promptSessionMemoryHint: 'Saved for this session',
    promptClearSessionVarsBtn: 'Clear session',
    promptPinLabel: 'Pin prompt',
    promptUnpinLabel: 'Unpin prompt',
    promptRecommendedAgentLabel: 'Agent',
    promptCopyAndOpenBtn: 'Copy & Open',
    promptComplexityLabel: 'Level',
    promptComplexities: {
      all: 'All',
      basic: 'Basic',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },
    copyPromptBtn: 'Copy',
    openCopilotChatBtn: 'Open Copilot',
    promptShowMoreBtn: 'Show more',
    promptShowAllBtn: 'Show all',
    promptEmptyTitle: 'No prompts',
    promptEmptyBody: 'No prompts match these filters.',
    m365Title: 'M365 Access',
    m365Subtitle: 'Account rules, license tiers, and M-BZ owners.',
    m365TenantTitle: '@vw.com.mx Account',
    m365TenantBody:
      'All assistants stay inside Volkswagen Group’s M365 tenant; nothing leaves the corporate boundary.',
    m365TierComparisonTitle: 'License tiers',
    m365PremiumSummary: 'Connects with Outlook, Excel, Teams, and internal files.',
    m365PremiumPointsTemplate: [
      '{premiumCount} of {totalAgents} catalog agents',
      'Works with Excel sheets, Outlook threads, and files',
      'Follows VW Group data policies',
    ],
    m365ChatSummary: 'Included with @vw.com.mx for general drafting and reasoning.',
    m365ChatPointsTemplate: [
      '{chatCount} standard agents plus compatible prompts',
      'Great for quick drafting and text review',
      'No extra license required',
    ],
    m365ReadinessTitle: 'Before launching',
    m365ReadinessSteps: [
      {
        title: '01. @vw.com.mx sign-in',
        detail: 'Sign into Microsoft 365 or Teams with your corporate account.',
      },
      {
        title: '02. License tier',
        detail: 'Check whether the card asks for Copilot 365 (Premium) or Copilot Chat.',
      },
      {
        title: '03. M-BZ support',
        detail: 'If access is restricted, reach out to the owner listed on the card.',
      },
    ],
    m365OwnersTitle: 'M-BZ Owners',
    m365OwnersSubtitle: 'Purchasing contacts for maintenance and access support.',
    m365BackToCatalogBtn: 'Browse agents',
    footerQuickLinksTitle: 'Sections',
    footerGovernanceLabel: 'Catalog',
    footerAttribution: 'Procurement Academy · M-BZ Team',
    footerSecurityNote:
      '100% browser-only · No external backend · @vw.com.mx internal use',
    builderTitle: 'Catalog Editor (Maintainer)',
    builderSubtitle:
      'Edit or add trilingual entries and copy clean JSON for src/data/catalog.json.',
    builderZeroUploadBadge: 'Local only · Maintainer',
    builderEntryAgent: 'New Agent',
    builderEntryPrompt: 'New Prompt',
    builderModeForm: 'Form',
    builderModeImport: 'Import JSON / CSV',
    builderEditExistingLabel: 'Edit existing entry',
    builderCreateNewAgentOption: '+ New agent',
    builderCreateNewPromptOption: '+ New prompt',
    builderLivePreview: 'Live preview',
    builderSnippetTitle: 'JSON for catalog.json (agents)',
    builderPromptSnippetTitle: 'JSON for catalog.json (prompts)',
    builderCopySnippetBtn: 'Copy JSON',
    builderDownloadCatalogBtn: 'Download catalog.json',
    builderAddToPreviewBtn: 'Preview locally',
    builderUpdatePreviewBtn: 'Save local edits',
    builderResetOfficialBtn: 'Reset official',
    builderFieldId: 'ID (slug)',
    builderFieldCode: 'Code (e.g. AG-13)',
    builderFieldTitle: 'Title',
    builderFieldShortDesc: 'Short summary',
    builderFieldFullDesc: 'Full description',
    builderFieldDomain: 'Domain',
    builderFieldCategory: 'Category',
    builderFieldLicense: 'M365 License',
    builderFieldLauncher: 'App',
    builderFieldContact: 'M-BZ Owner',
    builderFieldUrl: 'M365 / Teams URL (https://)',
    builderFieldKeywords: 'Keywords (comma-separated)',
    builderFieldSamplePrompt: 'Example prompt',
    builderFieldPromptTitle: 'Prompt title',
    builderFieldPromptBody: 'Template ([variables] or <variables>)',
    builderFieldPromptTip: 'Practical tip',
    builderFieldPromptComplexity: 'Level',
    builderSuccessApply: 'Local preview updated in this browser.',
    builderSuccessReset: 'Official catalog restored.',
    builderErrorParse: 'Could not parse JSON or CSV input.',
    builderErrorInvalidUrl: 'URL must start with https:// and have a valid domain.',
    builderErrorUnapprovedHost:
      'Only corporate HTTPS links are allowed (m365.cloud.microsoft, teams.microsoft.com, copilot.microsoft.com, or *.vw.com.mx).',
    builderApprovedHostsHint:
      'Allowed hosts: m365.cloud.microsoft · teams.microsoft.com · copilot.microsoft.com · *.vw.com.mx',
    builderActivePreviewNotice: 'Local preview active',
    pwaInstallBtn: 'Install',
    pwaInstallIosBtn: 'Install on iOS',
    pwaIosTitle: 'Install on iPhone / iPad',
    pwaIosStep1: 'Tap Share in Safari.',
    pwaIosStep2: 'Choose "Add to Home Screen".',
    pwaOfflineBanner: 'Offline · Using cached catalog.',
    pwaCloseBtn: 'Close',
    adminTabPaste: 'Paste JSON / CSV',
    adminTabUpload: 'Upload file',
    adminInputPlaceholder: 'Paste JSON or CSV rows here...',
    adminUploadDropLabel: 'Choose a .json or .csv file',
    adminLoadTemplateBtn: 'Load current catalog',
    adminApplyPreviewBtn: 'Apply preview',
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
      premium: 'Requires Copilot 365 (Premium) with corporate file and mailbox access.',
      chat: 'Available with standard Copilot Chat on @vw.com.mx accounts.',
    },
    cmdPaletteBtn: 'Search (⌘K)',
    cmdPaletteTitle: 'Search agents & prompts',
    cmdPalettePlaceholder: 'Search agent, code PR-001, FX, Excel, or owner...',
    cmdPaletteAgentsGroup: 'Agents',
    cmdPalettePromptsGroup: 'Prompts',
    cmdPaletteEmpty: 'No agents or prompts found.',
    cmdPaletteHintNav: 'Move',
    cmdPaletteHintEnter: 'Open',
    cmdPaletteHintEsc: 'Close',
    cmdPaletteJumpPrompt: 'Open',
    mobileFiltersBtn: 'Filters',
    promptViewCards: 'Cards',
    promptViewCompact: 'List',
    copyPromptLinkBtn: 'Copy link',
    toastLinkCopied: 'Link copied',
    toastPromptCopied: 'Prompt copied',
    toastPromptLinkCopied: 'Prompt link copied',
    drawerTechNotesToggle: 'Launch notes',
    drawerRelatedPromptsTitle: 'Related prompts',
    drawerOpenInLibraryBtn: 'Open',
    recentTitle: 'Recent',
    recentClearBtn: 'Clear',
    recentTypeAgent: 'Agent',
    recentTypePrompt: 'Prompt',
    helperTriggerBtn: 'Which tool do I need today?',
    helperTitle: 'Which tool do I need today?',
    helperSubtitle: 'Pick your task and license to see what fits.',
    helperStep1Title: '1. What are you working on?',
    helperStep2Title: '2. Which license do you have?',
    helperResultsTitle: 'Recommended options',
    helperBackBtn: 'Back',
    helperResetBtn: 'Start over',
    helperCompatibleAgentsTitle: 'Ready to open',
    helperNoChatAgentsNote:
      'Agents for this task require Copilot 365 (Premium). Use the Copilot Chat prompts below instead.',
    helperPremiumWarningTitle: 'Requires Copilot 365 (Premium)',
    helperPremiumWarningBody:
      'These specialist agents are not included in Copilot Chat alone.',
    helperStarterPromptsTitle: 'Starter prompts',
    helperGoals: {
      'parts-bom': {
        title: 'Parts, BOM & ENAS',
        subtitle: 'Part cleanup, duplicates, and technical files.',
      },
      'fx-cost': {
        title: 'FX, Cost & CXP Invoices',
        subtitle: 'Currencies, material inflation, and payables.',
      },
      'meetings-decks': {
        title: 'Meetings & Decks',
        subtitle: 'Teams transcripts, minutes, and slide checks.',
      },
      'pop-governance': {
        title: 'POP Governance & Talent',
        subtitle: 'SOP policies, governance, and hiring profiles.',
      },
      'emails-excel': {
        title: 'Emails & Excel',
        subtitle: 'Executive mails, Outlook triage, and Excel tables.',
      },
    },
    helperLicenseOptions: {
      chatTitle: 'Copilot Chat',
      chatDesc: 'Included with @vw.com.mx for general drafting and Chat prompts.',
      premiumTitle: 'Copilot 365 (Premium)',
      premiumDesc: 'Full access to Outlook, Teams, Excel, and internal files.',
    },
    studioTitle: 'Catalog Studio',
    studioSubtitle: 'Publish or edit agents and prompts without a backend.',
    studioLoginTitle: 'Maintainer Sign-In',
    studioLoginSubtitle: 'Enter the configured passphrase to unlock Catalog Studio for this session.',
    studioPasswordLabel: 'Passphrase',
    studioPasswordPlaceholder: 'Enter passphrase',
    studioUnlockBtn: 'Unlock Studio',
    studioLockBtn: 'Lock session',
    studioBackToHubBtn: 'Back to catalog',
    studioInvalidPasswordError: 'Incorrect passphrase. Please try again.',
    studioRateLimitNotice: 'Too many failed attempts. Wait {seconds}s before trying again.',
    studioSessionActiveNote: 'Session unlocked for this browser tab only',
    studioSetupTitle: 'First-Run Passphrase Setup (Local Preview)',
    studioSetupBody:
      'No VITE_ADMIN_HASH is configured in this build. Set a session passphrase below (verified via salted SHA-256; never stored in plaintext).',
    studioSetupPasswordLabel: 'New passphrase (min. 8 chars)',
    studioSetupConfirmLabel: 'Confirm passphrase',
    studioSetupMismatchError: 'Passphrases do not match.',
    studioSetupMinLengthError: 'Use at least 8 characters.',
    studioSetupCreateBtn: 'Create session hash & enter',
    studioGeneratedHashLabel: 'Copy this into VITE_ADMIN_HASH (.env or GitHub Secrets):',
    studioCatalogListTitle: 'Catalog entries',
    studioCatalogSearchPlaceholder: 'Filter entries by code or title...',
    builderFieldUseCases: 'Use cases (one per line)',
    builderFieldImageUrl: 'Image path (/agents/... or https://)',
    builderFieldArtworkTheme: 'Artwork motif',
    builderFieldAccentColor: 'Accent color',
    builderLauncherAutoHint: 'Automatically detected from URL hostname.',
    githubPublishToggleTitle: 'Publish directly to GitHub',
    githubPublishSubtitle:
      'Commit src/data/catalog.json via GitHub REST API to trigger a GitHub Pages rebuild.',
    githubTokenSecurityNotice:
      'Your token stays strictly in component memory for this session and is never persisted.',
    githubOwnerLabel: 'Owner / Org',
    githubRepoLabel: 'Repository',
    githubBranchLabel: 'Branch',
    githubCommitMsgLabel: 'Commit message',
    githubTokenLabel: 'Fine-Grained PAT (Contents: Read & Write)',
    githubTokenPlaceholder: 'github_pat_...',
    githubPublishBtn: 'Publish to GitHub',
    githubPublishingBtn: 'Publishing...',
    githubPublishSuccess: 'src/data/catalog.json committed to GitHub.',
    githubViewCommitBtn: 'View commit',
    githubPublishErrors: {
      'invalid-target': 'Check the GitHub owner, repository, or branch name.',
      'missing-token': 'Paste a session-only GitHub token to publish.',
      'invalid-token': 'Token rejected or expired (401).',
      'permission-denied': 'Token lacks Contents: Write permission on this repository (403).',
      'repo-not-found': 'Repository, branch, or src/data/catalog.json could not be found.',
      conflict: 'Remote branch changed (409). Refresh and retry.',
      'network-error': 'Network error connecting to api.github.com.',
    },
    skipToContent: 'Skip to content',
    agentViewGrid: 'Cards',
    agentViewTable: 'Table',
    launchTeamsBtn: 'Open in Teams',
    launchM365Btn: 'Open in M365',
    promptsLoadingLabel: 'Loading prompts...',
    tableColCode: 'Code',
    tableColAgent: 'Agent',
    tableColDomain: 'Domain',
    tableColLicense: 'License',
    tableColAction: 'Action',
    studioWizardStep1: 'URL',
    studioWizardStep2: 'Content',
    studioWizardStep3: 'Classify',
    studioWizardStep4: 'Preview',
    studioNextStepBtn: 'Next',
    studioPrevStepBtn: 'Back',
    studioPasteUrlHint:
      'Paste the official Teams or M365 Copilot link to auto-detect launcher and titleId.',
    studioUrlDetectedLabel: 'Detected app',
    studioBaseLangLabel: 'Base language',
    studioTranslateOptionalBtn: 'Optional translations',
    studioSingleLangHint:
      'Only 1 language is required; remaining locales fall back automatically if left blank.',
    studioOpenGithubIssueBtn: 'Submit via GitHub Issue',
    studioGithubIssueHint: 'Opens a pre-filled GitHub Issue with no PAT token required.',
    studioGithubIssueConfigHint:
      'Set GitHub owner and repository below under "Publish directly to GitHub" to enable the Issue link.',
    myLicenseLabel: 'My license',
    myLicenseAll: 'All',
    myLicenseChat: 'Copilot Chat',
    myLicensePremium: 'Premium',
    requiresPremiumHint: 'Requires Premium',
    chatCompatibleBadge: 'Chat ready',
    chatAltViewBtn: 'Chat alt',
    chatAltSectionTitle: 'Ready-to-use Copilot Chat alternative',
    chatAltSectionSubtitle:
      'No Premium license? Run this tailored prompt directly in Copilot Chat:',
    chatAltCopyBtn: 'Copy Chat prompt',
    chatAltOpenBtn: 'Open Copilot Chat',
    shareKitBtn: 'Share kit',
    toastKitCopied: 'Kit link copied',
    sharedKitBannerTitle: 'Shared kit',
    sharedKitCountTemplate: '{agents} agents · {prompts} prompts',
    sharedKitFilterBtn: 'Filter to kit',
    sharedKitShowAllBtn: 'Show full catalog',
    sharedKitMergeBtn: 'Save to pinned',
    sharedKitDismissBtn: 'Dismiss kit',
    sharedKitMergedToast: 'Saved kit to your pinned items',
  },
  de: {
    brandDivision: 'Procurement Academy',
    brandSubdivision: 'Procurement AI Academy · Team M-BZ',
    navAgents: 'Agenten',
    navPrompts: 'Prompts',
    navGovernance: 'M365-Zugang',
    navAgentsShort: 'Agenten',
    navPromptsShort: 'Prompts',
    navGovernanceShort: 'M365-Zugang',
    themeLabel: 'Design',
    themes: {
      light: 'Hell',
      dark: 'Dunkel',
    },
    heroBadge: 'Team M-BZ · Volkswagen',
    heroTitle: 'KI-Agenten für den Einkauf',
    heroSubtitle:
      'Offizielle Microsoft 365 Copilot-Assistenten für Sourcing, FX-Analysen und den Einkaufsalltag.',
    heroGovernanceCta: '@vw.com.mx Leitfaden',
    metricAgentsLabel: 'Agenten',
    metricPromptsLabel: 'Prompts',
    metricLicensesLabel: 'Lizenzen',
    metricLanguagesLabel: 'Sprachen',
    accessBannerTitle: '@vw.com.mx-Konto',
    accessBannerBody:
      'Mit @vw.com.mx anmelden und die jeweils angegebene Lizenz prüfen.',
    accessBannerDomainTag: '@vw.com.mx · Copilot 365',
    searchPlaceholder: 'Agent, FX, Excel oder Kontakt suchen...',
    promptSearchPlaceholder: '{totalPrompts} Prompts durchsuchen...',
    searchShortcutHint: '⌘K',
    filterDomainLabel: 'Bereich',
    filterLicenseLabel: 'Lizenz',
    filterCategoryLabel: 'Kategorie',
    filterLauncherLabel: 'App',
    launcherFilters: {
      all: 'Alle',
      teams: 'Teams',
      m365: 'M365',
    },
    launcherBadges: {
      teams: 'Teams',
      m365: 'M365 Copilot',
    },
    filterTrackLabel: 'Rolle',
    tracks: {
      all: 'Alle',
      'series-sourcing': 'Serie & Sourcing',
      'spare-parts-aftersales': 'Aftersales',
      'cost-fx': 'Kosten & FX',
      'governance-productivity': 'Governance',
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
    unpinAgentLabel: 'Nicht mehr anheften',
    pinnedBadge: 'Angeheftet',
    clearFilters: 'Leeren',
    showingCount: 'Angezeigt:',
    ofTotal: 'von',
    agentsUnit: 'Agenten',
    promptsUnit: 'Prompts',
    openAgentBtn: 'Details',
    launchDirectBtn: 'Agent öffnen',
    launchDirectShortBtn: 'Öffnen',
    launchers: {
      m365: 'M365 Copilot',
      teams: 'Microsoft Teams',
    },
    launchTargetVerifiedLabel: 'Geprüftes Ziel',
    launchTargetWarningLabel: 'Auf genehmigte M365-Domain geleitet',
    launchFallbackTitle: 'Link startet nicht direkt?',
    launchFallbackBody:
      'Kopieren Sie den Link und öffnen Sie ihn mit Ihrem @vw.com.mx-Konto in Edge oder Microsoft Teams.',
    teamsSharedTitle: 'Geteilte Teams-App',
    teamsSharedBody:
      'Dieser Agent läuft in einem geteilten Teams-Bereich (TaosSharedApp). Melden Sie sich vorab mit @vw.com.mx in Teams an.',
    catalogUpdatedLabel: 'Stand',
    copyLinkBtn: 'Link kopieren',
    copiedBtn: 'Kopiert',
    contactOwnerLabel: 'Kontakt',
    licenseRequiredLabel: 'Lizenz',
    domainLabel: 'Bereich',
    categoryLabel: 'Kategorie',
    samplePromptsTitle: 'Beispiele',
    useCasesTitle: 'Einsatzbereiche',
    modalGovernanceNote:
      'Nur intern mit @vw.com.mx-Konto (VW Konzern M365-Tenant) und passender Lizenz nutzbar.',
    modalCloseLabel: 'Details schließen',
    emptyTitle: 'Keine Treffer',
    emptyBody: 'Keine Agenten für diese Filterauswahl.',
    emptyResetBtn: 'Alle zeigen',
    promptSectionTitle: 'Prompt-Bibliothek',
    promptSectionSubtitle:
      'M-BZ-Vorlagen zum Anpassen an [Platzhaltern] für Copilot.',
    promptVariableHint: '[Platzhalter] vor dem Senden in Copilot ausfüllen.',
    promptGovernanceTip: 'Interne Nutzung im @vw.com.mx M365-Tenant.',
    promptTemplateLabel: 'Vorlage',
    promptFillVarsBtn: 'Ausfüllen',
    promptFillVarsHideBtn: 'Ausblenden',
    promptCopyPopulatedBtn: 'Ausgefüllt kopieren',
    promptCopyRawBtn: 'Basis kopieren',
    promptResetVarsBtn: 'Leeren',
    promptVarInputHint: 'Werte eingeben, um Platzhalter zu ersetzen:',
    promptSessionMemoryHint: 'Für diese Sitzung gemerkt',
    promptClearSessionVarsBtn: 'Sitzung leeren',
    promptPinLabel: 'Prompt anheften',
    promptUnpinLabel: 'Nicht mehr anheften',
    promptRecommendedAgentLabel: 'Agent',
    promptCopyAndOpenBtn: 'Kopieren & Öffnen',
    promptComplexityLabel: 'Stufe',
    promptComplexities: {
      all: 'Alle',
      basic: 'Basis',
      intermediate: 'Fortgeschritten',
      advanced: 'Experte',
    },
    copyPromptBtn: 'Kopieren',
    openCopilotChatBtn: 'Copilot öffnen',
    promptShowMoreBtn: 'Mehr zeigen',
    promptShowAllBtn: 'Alle zeigen',
    promptEmptyTitle: 'Keine Prompts',
    promptEmptyBody: 'Keine Prompts für diese Filterauswahl.',
    m365Title: 'M365-Zugang',
    m365Subtitle: 'Kontoanforderungen, Lizenzstufen und M-BZ-Kontakte.',
    m365TenantTitle: '@vw.com.mx-Konto',
    m365TenantBody:
      'Alles bleibt innerhalb des geschützten M365-Tenants des Volkswagen Konzerns.',
    m365TierComparisonTitle: 'Lizenzstufen',
    m365PremiumSummary: 'Bindet Outlook, Excel, Teams und interne Dateien ein.',
    m365PremiumPointsTemplate: [
      '{premiumCount} von {totalAgents} Katalog-Agenten',
      'Nutzt Excel-Tabellen, Outlook-Mails und Anhänge',
      'Gemäß VW-Datenschutzrichtlinien',
    ],
    m365ChatSummary: 'Im @vw.com.mx-Konto für Entwürfe und schnelle Fragen enthalten.',
    m365ChatPointsTemplate: [
      '{chatCount} Standard-Agenten plus kompatible Prompts',
      'Ideal für Textprüfung und schnelle Analysen',
      'Keine Zusatzlizenz nötig',
    ],
    m365ReadinessTitle: 'Vor dem Start',
    m365ReadinessSteps: [
      {
        title: '01. @vw.com.mx-Anmeldung',
        detail: 'In Microsoft 365 oder Teams mit dem Unternehmenskonto anmelden.',
      },
      {
        title: '02. Lizenz prüfen',
        detail: 'Auf der Karte prüfen, ob Copilot 365 (Premium) oder Copilot Chat gilt.',
      },
      {
        title: '03. M-BZ-Kontakt',
        detail: 'Bei Zugriffssperren den jeweiligen Ansprechpartner anschreiben.',
      },
    ],
    m365OwnersTitle: 'M-BZ-Verantwortliche',
    m365OwnersSubtitle: 'Ansprechpartner für Pflege und Freigabe pro Agent.',
    m365BackToCatalogBtn: 'Zu den Agenten',
    footerQuickLinksTitle: 'Bereiche',
    footerGovernanceLabel: 'Katalog',
    footerAttribution: 'Procurement Academy · Team M-BZ',
    footerSecurityNote:
      '100 % lokal im Browser · Kein externes Backend · @vw.com.mx intern',
    builderTitle: 'Katalog-Editor (Maintainer)',
    builderSubtitle:
      'Einträge dreisprachig bearbeiten und JSON für src/data/catalog.json kopieren.',
    builderZeroUploadBadge: 'Nur lokal · Maintainer',
    builderEntryAgent: 'Neuer Agent',
    builderEntryPrompt: 'Neuer Prompt',
    builderModeForm: 'Formular',
    builderModeImport: 'JSON / CSV importieren',
    builderEditExistingLabel: 'Eintrag bearbeiten',
    builderCreateNewAgentOption: '+ Neuer Agent',
    builderCreateNewPromptOption: '+ Neuer Prompt',
    builderLivePreview: 'Vorschau',
    builderSnippetTitle: 'JSON für catalog.json (agents)',
    builderPromptSnippetTitle: 'JSON für catalog.json (prompts)',
    builderCopySnippetBtn: 'JSON kopieren',
    builderDownloadCatalogBtn: 'catalog.json laden',
    builderAddToPreviewBtn: 'Lokal testen',
    builderUpdatePreviewBtn: 'Lokal speichern',
    builderResetOfficialBtn: 'Zurücksetzen',
    builderFieldId: 'ID (Slug)',
    builderFieldCode: 'Code (z. B. AG-13)',
    builderFieldTitle: 'Titel',
    builderFieldShortDesc: 'Kurztext',
    builderFieldFullDesc: 'Beschreibung',
    builderFieldDomain: 'Bereich',
    builderFieldCategory: 'Kategorie',
    builderFieldLicense: 'M365-Lizenz',
    builderFieldLauncher: 'App',
    builderFieldContact: 'M-BZ-Kontakt',
    builderFieldUrl: 'M365- / Teams-URL (https://)',
    builderFieldKeywords: 'Stichwörter (Komma)',
    builderFieldSamplePrompt: 'Beispiel-Prompt',
    builderFieldPromptTitle: 'Prompt-Titel',
    builderFieldPromptBody: 'Vorlage ([Variablen] oder <Variablen>)',
    builderFieldPromptTip: 'Hinweis',
    builderFieldPromptComplexity: 'Stufe',
    builderSuccessApply: 'Lokale Vorschau im Browser aktualisiert.',
    builderSuccessReset: 'Offizieller Katalog wiederhergestellt.',
    builderErrorParse: 'JSON oder CSV konnte nicht gelesen werden.',
    builderErrorInvalidUrl: 'URL muss mit https:// beginnen und eine gültige Domain haben.',
    builderErrorUnapprovedHost:
      'Nur HTTPS-Unternehmenslinks erlaubt (m365.cloud.microsoft, teams.microsoft.com, copilot.microsoft.com oder *.vw.com.mx).',
    builderApprovedHostsHint:
      'Erlaubte Hosts: m365.cloud.microsoft · teams.microsoft.com · copilot.microsoft.com · *.vw.com.mx',
    builderActivePreviewNotice: 'Lokale Vorschau aktiv',
    pwaInstallBtn: 'Installieren',
    pwaInstallIosBtn: 'Auf iOS laden',
    pwaIosTitle: 'Auf iPhone / iPad installieren',
    pwaIosStep1: 'In Safari auf „Teilen“ tippen.',
    pwaIosStep2: '„Zum Home-Bildschirm“ wählen.',
    pwaOfflineBanner: 'Offline · Lokaler Katalog aktiv.',
    pwaCloseBtn: 'Schließen',
    adminTabPaste: 'JSON / CSV einfügen',
    adminTabUpload: 'Datei wählen',
    adminInputPlaceholder: 'JSON oder CSV-Zeilen einfügen...',
    adminUploadDropLabel: '.json- oder .csv-Datei auswählen',
    adminLoadTemplateBtn: 'Aktuellen Katalog laden',
    adminApplyPreviewBtn: 'Vorschau anwenden',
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
      premium: 'Erfordert Copilot 365 (Premium) mit Zugriff auf Mails und Konzerndateien.',
      chat: 'Verfügbar mit Copilot Chat im @vw.com.mx-Konto.',
    },
    cmdPaletteBtn: 'Suchen (⌘K)',
    cmdPaletteTitle: 'Agenten & Prompts durchsuchen',
    cmdPalettePlaceholder: 'Nach Agent, Code PR-001, FX, Excel oder Kontakt suchen...',
    cmdPaletteAgentsGroup: 'Agenten',
    cmdPalettePromptsGroup: 'Prompts',
    cmdPaletteEmpty: 'Keine Treffer gefunden.',
    cmdPaletteHintNav: 'Wählen',
    cmdPaletteHintEnter: 'Öffnen',
    cmdPaletteHintEsc: 'Schließen',
    cmdPaletteJumpPrompt: 'Öffnen',
    mobileFiltersBtn: 'Filter',
    promptViewCards: 'Karten',
    promptViewCompact: 'Liste',
    copyPromptLinkBtn: 'Link kopieren',
    toastLinkCopied: 'Link kopiert',
    toastPromptCopied: 'Prompt kopiert',
    toastPromptLinkCopied: 'Prompt-Link kopiert',
    drawerTechNotesToggle: 'Start-Hinweise',
    drawerRelatedPromptsTitle: 'Passende Prompts',
    drawerOpenInLibraryBtn: 'Öffnen',
    recentTitle: 'Zuletzt',
    recentClearBtn: 'Leeren',
    recentTypeAgent: 'Agent',
    recentTypePrompt: 'Prompt',
    helperTriggerBtn: 'Welches Tool brauche ich heute?',
    helperTitle: 'Welches Tool brauche ich heute?',
    helperSubtitle: 'Aufgabe und Lizenz wählen für passende Empfehlungen.',
    helperStep1Title: '1. Wobei brauchen Sie Unterstützung?',
    helperStep2Title: '2. Welche Lizenz nutzen Sie?',
    helperResultsTitle: 'Passende Empfehlungen',
    helperBackBtn: 'Zurück',
    helperResetBtn: 'Neu starten',
    helperCompatibleAgentsTitle: 'Verfügbare Agenten',
    helperNoChatAgentsNote:
      'Für diese Aufgabe ist Copilot 365 (Premium) nötig. Nutzen Sie direkt die passenden Copilot-Chat-Prompts unten.',
    helperPremiumWarningTitle: 'Erfordert Copilot 365 (Premium)',
    helperPremiumWarningBody:
      'Diese Spezial-Agenten sind nicht mit Copilot Chat allein nutzbar.',
    helperStarterPromptsTitle: 'Prompts zum Start',
    helperGoals: {
      'parts-bom': {
        title: 'Teile, BOM & ENAS',
        subtitle: 'Teilenummern, Duplikate und technische Dateien.',
      },
      'fx-cost': {
        title: 'FX, Kosten & CXP-Rechnungen',
        subtitle: 'Wechselkurse, Inflation und Kreditorenprüfung.',
      },
      'meetings-decks': {
        title: 'Meetings & Präsentationen',
        subtitle: 'Teams-Transkripte, Protokolle und Folien-Check.',
      },
      'pop-governance': {
        title: 'POP-Governance & Recruiting',
        subtitle: 'Richtlinien, Gremien und Stellenprofile.',
      },
      'emails-excel': {
        title: 'E-Mails & Excel',
        subtitle: 'Korrespondenz, dringende Mails und Excel-Tabellen.',
      },
    },
    helperLicenseOptions: {
      chatTitle: 'Copilot Chat',
      chatDesc: 'Im @vw.com.mx-Konto für Entwürfe und kompatible Prompts enthalten.',
      premiumTitle: 'Copilot 365 (Premium)',
      premiumDesc: 'Vollzugriff auf Outlook, Teams, Excel und interne Dateien.',
    },
    studioTitle: 'Katalog-Studio',
    studioSubtitle: 'Agenten und Prompts ohne externes Backend bearbeiten oder veröffentlichen.',
    studioLoginTitle: 'Maintainer-Anmeldung',
    studioLoginSubtitle: 'Passwort eingeben, um das Katalog-Studio für diese Sitzung freizuschalten.',
    studioPasswordLabel: 'Zugangspasswort',
    studioPasswordPlaceholder: 'Passwort eingeben',
    studioUnlockBtn: 'Studio entsperren',
    studioLockBtn: 'Sitzung sperren',
    studioBackToHubBtn: 'Zurück zum Katalog',
    studioInvalidPasswordError: 'Falsches Passwort. Bitte erneut prüfen.',
    studioRateLimitNotice: 'Zu viele Fehlversuche. Bitte {seconds}s warten.',
    studioSessionActiveNote: 'Nur für diesen Browser-Tab freigeschaltet',
    studioSetupTitle: 'Ersteinrichtung (Lokale Vorschau)',
    studioSetupBody:
      'Kein VITE_ADMIN_HASH in diesem Build hinterlegt. Legen Sie ein Sitzungspasswort fest (gesalzener SHA-256-Hash; kein Klartext).',
    studioSetupPasswordLabel: 'Neues Passwort (mind. 8 Zeichen)',
    studioSetupConfirmLabel: 'Passwort bestätigen',
    studioSetupMismatchError: 'Passwörter stimmen nicht überein.',
    studioSetupMinLengthError: 'Mindestens 8 Zeichen verwenden.',
    studioSetupCreateBtn: 'Hash erstellen & öffnen',
    studioGeneratedHashLabel: 'In VITE_ADMIN_HASH (.env oder GitHub Secrets) einfügen:',
    studioCatalogListTitle: 'Katalog-Einträge',
    studioCatalogSearchPlaceholder: 'Nach Code oder Titel filtern...',
    builderFieldUseCases: 'Anwendungsfälle (einer pro Zeile)',
    builderFieldImageUrl: 'Bildpfad (/agents/... oder https://)',
    builderFieldArtworkTheme: 'Grafik-Motiv',
    builderFieldAccentColor: 'Akzentfarbe',
    builderLauncherAutoHint: 'Automatisch über die URL-Domain erkannt.',
    githubPublishToggleTitle: 'Direkt auf GitHub veröffentlichen',
    githubPublishSubtitle:
      'Schreibt src/data/catalog.json per GitHub REST API und startet den GitHub-Pages-Build neu.',
    githubTokenSecurityNotice:
      'Ihr Token bleibt ausschließlich im Arbeitsspeicher dieses Tabs und wird nie gespeichert.',
    githubOwnerLabel: 'Owner / Org',
    githubRepoLabel: 'Repository',
    githubBranchLabel: 'Branch',
    githubCommitMsgLabel: 'Commit-Nachricht',
    githubTokenLabel: 'Fine-Grained PAT (Contents: Read & Write)',
    githubTokenPlaceholder: 'github_pat_...',
    githubPublishBtn: 'Auf GitHub veröffentlichen',
    githubPublishingBtn: 'Veröffentliche...',
    githubPublishSuccess: 'src/data/catalog.json erfolgreich auf GitHub aktualisiert.',
    githubViewCommitBtn: 'Commit ansehen',
    githubPublishErrors: {
      'invalid-target': 'Bitte GitHub-Owner, Repository und Branch prüfen.',
      'missing-token': 'Bitte ein temporäres GitHub-Token eingeben.',
      'invalid-token': 'Token ungültig oder abgelaufen (401).',
      'permission-denied': 'Token hat keine Contents:Write-Berechtigung (403).',
      'repo-not-found': 'Repository, Branch oder src/data/catalog.json nicht gefunden.',
      conflict: 'Remote-Datei wurde geändert (409). Bitte neu laden.',
      'network-error': 'Netzwerkfehler beim Verbinden mit api.github.com.',
    },
    skipToContent: 'Zum Inhalt springen',
    agentViewGrid: 'Karten',
    agentViewTable: 'Tabelle',
    launchTeamsBtn: 'In Teams öffnen',
    launchM365Btn: 'In M365 öffnen',
    promptsLoadingLabel: 'Prompts werden geladen...',
    tableColCode: 'Code',
    tableColAgent: 'Agent',
    tableColDomain: 'Bereich',
    tableColLicense: 'Lizenz',
    tableColAction: 'Aktion',
    studioWizardStep1: 'URL',
    studioWizardStep2: 'Inhalt',
    studioWizardStep3: 'Einordnung',
    studioWizardStep4: 'Vorschau',
    studioNextStepBtn: 'Weiter',
    studioPrevStepBtn: 'Zurück',
    studioPasteUrlHint:
      'Offiziellen Teams- oder M365-Link einfügen, um App und titleId zu erkennen.',
    studioUrlDetectedLabel: 'Erkannte App',
    studioBaseLangLabel: 'Basissprache',
    studioTranslateOptionalBtn: 'Optionale Übersetzungen',
    studioSingleLangHint:
      'Nur 1 Sprache nötig; übrige Sprachen übernehmen den Text automatisch bei Leerlassen.',
    studioOpenGithubIssueBtn: 'Als GitHub-Issue senden',
    studioGithubIssueHint: 'Öffnet ein vorausgefülltes GitHub-Issue ohne PAT-Token.',
    studioGithubIssueConfigHint:
      'Owner und Repository unten unter „Direkt auf GitHub veröffentlichen“ eintragen.',
    myLicenseLabel: 'Meine Lizenz',
    myLicenseAll: 'Alle',
    myLicenseChat: 'Copilot Chat',
    myLicensePremium: 'Premium',
    requiresPremiumHint: 'Premium nötig',
    chatCompatibleBadge: 'Chat-fähig',
    chatAltViewBtn: 'Chat-Alt.',
    chatAltSectionTitle: 'Fertige Copilot-Chat-Alternative',
    chatAltSectionSubtitle:
      'Keine Premium-Lizenz? Diesen Prompt direkt in Copilot Chat nutzen:',
    chatAltCopyBtn: 'Chat-Prompt kopieren',
    chatAltOpenBtn: 'Copilot Chat öffnen',
    shareKitBtn: 'Kit teilen',
    toastKitCopied: 'Kit-Link kopiert',
    sharedKitBannerTitle: 'Geteiltes Kit',
    sharedKitCountTemplate: '{agents} Agenten · {prompts} Prompts',
    sharedKitFilterBtn: 'Nur Kit zeigen',
    sharedKitShowAllBtn: 'Alles zeigen',
    sharedKitMergeBtn: 'Zu Angehefteten speichern',
    sharedKitDismissBtn: 'Kit schließen',
    sharedKitMergedToast: 'Kit zu Angehefteten hinzugefügt',
  },
};
