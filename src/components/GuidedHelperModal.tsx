import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  ExternalLink,
  FileCheck2,
  Mail,
  Presentation,
  RotateCcw,
  Shield,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Translations } from '../i18n/translations';
import {
  AgentItem,
  GuidedTaskGoal,
  Language,
  LicenseTier,
  PromptItem,
} from '../types/catalog';
import {
  normalizePromptComplexity,
  recommendForGuidedHelper,
  validateAgentLaunchUrl,
} from '../utils/catalogLogic';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  BACKDROP_TRANSITION,
  MICRO_FADE_TRANSITION,
  OVERLAY_SPRING,
  useBodyScrollLock,
} from '../utils/motionConfig';
import { AnimatedCopyIcon } from './MotionPrimitives';

interface GuidedHelperModalProps {
  isOpen: boolean;
  onClose: () => void;
  agents: AgentItem[];
  prompts: PromptItem[];
  lang: Language;
  t: Translations;
  onSelectAgent: (agent: AgentItem) => void;
  onNavigateToPrompt: (promptCodeOrId: string) => void;
  onRecordRecent: (type: 'agent' | 'prompt', id: string) => void;
  onNotifyToast: (message: string) => void;
}

const GOAL_ORDER: GuidedTaskGoal[] = [
  'parts-bom',
  'fx-cost',
  'meetings-decks',
  'pop-governance',
  'emails-excel',
];

function GoalIcon({ goal }: { goal: GuidedTaskGoal }) {
  switch (goal) {
    case 'parts-bom':
      return <Wrench className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />;
    case 'fx-cost':
      return <Calculator className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />;
    case 'meetings-decks':
      return <Presentation className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />;
    case 'pop-governance':
      return <FileCheck2 className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />;
    case 'emails-excel':
      return <Mail className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />;
  }
}

export function GuidedHelperModal({
  isOpen,
  onClose,
  agents,
  prompts,
  lang,
  t,
  onSelectAgent,
  onNavigateToPrompt,
  onRecordRecent,
  onNotifyToast,
}: GuidedHelperModalProps) {
  const [selectedGoal, setSelectedGoal] = useState<GuidedTaskGoal | null>(null);
  const [selectedLicense, setSelectedLicense] = useState<LicenseTier | null>(null);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const recommendation = useMemo(() => {
    if (!selectedGoal || !selectedLicense) return null;
    return recommendForGuidedHelper(selectedGoal, selectedLicense, agents, prompts);
  }, [selectedGoal, selectedLicense, agents, prompts]);

  const handleReset = () => {
    setSelectedGoal(null);
    setSelectedLicense(null);
    setCopiedPromptId(null);
  };

  const handleCopyPrompt = async (prompt: PromptItem) => {
    const ok = await copyTextToClipboard(prompt.promptText[lang]);
    if (ok) {
      setCopiedPromptId(prompt.id);
      onRecordRecent('prompt', prompt.id);
      onNotifyToast(t.toastPromptCopied);
      setTimeout(() => {
        setCopiedPromptId((prev) => (prev === prompt.id ? null : prev));
      }, 1800);
    } else {
      setCopiedPromptId(null);
    }
  };

  const stepNumber = !selectedGoal ? 1 : !selectedLicense ? 2 : 3;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="guided-helper-backdrop"
          data-testid="guided-helper-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 modal-backdrop-blur"
          onClick={onClose}
        >
          <motion.div
            key="guided-helper-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guided-helper-title"
            data-testid="guided-helper-modal"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={OVERLAY_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-[#F0F6F6] dark:bg-[#0B1920] text-[#002733] dark:text-[#F0F6F6] border border-white/80 dark:border-white/12 shadow-2xl overflow-hidden flex flex-col max-h-[86vh]"
          >
            {/* Header */}
            <div className="liquid-glass drawer-nested-glass px-5 sm:px-6 py-4 border-b border-[#002733]/10 dark:border-white/10 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-0.5">
            <h2
              id="guided-helper-title"
              className="text-lg sm:text-xl font-bold text-[#002733] dark:text-white leading-tight"
            >
              {t.helperTitle}
            </h2>
            <p className="text-xs text-[#002733]/70 dark:text-[#F0F6F6]/70">
              {t.helperSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.pwaCloseBtn}
            className="press-scale neu-btn w-9 h-9 rounded-full flex items-center justify-center text-[#002733] dark:text-[#F0F6F6] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-6 space-y-4">
          {/* Unboxed Typographic Step Indicator */}
          <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular pb-2.5 border-b border-[#002733]/8 dark:border-white/8">
            <div className="flex items-center gap-2.5">
              <span
                className={`font-bold ${
                  stepNumber === 1
                    ? 'text-[#002733] dark:text-white underline underline-offset-4 decoration-2 decoration-[#008C82] dark:decoration-[#C2FE06]'
                    : 'text-[#008C82] dark:text-[#C2FE06]'
                }`}
              >
                01
              </span>
              <span aria-hidden="true" className="text-[#002733]/30 dark:text-white/25">
                ·
              </span>
              <span
                className={`font-bold ${
                  stepNumber === 2
                    ? 'text-[#002733] dark:text-white underline underline-offset-4 decoration-2 decoration-[#008C82] dark:decoration-[#C2FE06]'
                    : stepNumber > 2
                      ? 'text-[#008C82] dark:text-[#C2FE06]'
                      : 'text-[#002733]/40 dark:text-[#F0F6F6]/40'
                }`}
              >
                02
              </span>
              <span aria-hidden="true" className="text-[#002733]/30 dark:text-white/25">
                ·
              </span>
              <span
                className={`font-bold ${
                  stepNumber === 3
                    ? 'text-[#002733] dark:text-white underline underline-offset-4 decoration-2 decoration-[#008C82] dark:decoration-[#C2FE06]'
                    : 'text-[#002733]/40 dark:text-[#F0F6F6]/40'
                }`}
              >
                03
              </span>
            </div>

            {(selectedGoal || selectedLicense) && (
              <div className="flex items-center gap-1.5">
                {selectedLicense && (
                  <button
                    type="button"
                    onClick={() => setSelectedLicense(null)}
                    className="neu-btn-ghost px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                    <span>{t.helperBackBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="neu-btn-ghost px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                  <span>{t.helperResetBtn}</span>
                </button>
              </div>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {/* STEP 1: Select Procurement Task Goal */}
            {stepNumber === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={MICRO_FADE_TRANSITION}
                className="space-y-3"
                data-testid="guided-helper-step-1"
              >
              <h3 className="text-sm sm:text-base font-bold text-[#002733] dark:text-white">
                {t.helperStep1Title}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GOAL_ORDER.map((goal) => {
                  const copy = t.helperGoals[goal];
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setSelectedGoal(goal)}
                      data-testid={`helper-goal-${goal}`}
                      className="neu-card organic-panel p-4 text-left flex items-start gap-3 cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#008C82]/12 dark:bg-[#C2FE06]/14 flex items-center justify-center shrink-0 mt-0.5">
                        <GoalIcon goal={goal} />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="text-sm font-bold text-[#002733] dark:text-white leading-snug">
                          {copy.title}
                        </div>
                        <p className="text-xs text-[#002733]/72 dark:text-[#F0F6F6]/72 leading-relaxed">
                          {copy.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              </motion.div>
            )}

            {/* STEP 2: Select Active License Tier */}
            {stepNumber === 2 && selectedGoal && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={MICRO_FADE_TRANSITION}
                className="space-y-4"
                data-testid="guided-helper-step-2"
              >
              <div className="flex items-center justify-between gap-2 text-xs pb-2 border-b border-[#002733]/8 dark:border-white/8">
                <span className="inline-flex items-center gap-2 font-semibold text-[#008C82] dark:text-[#C2FE06]">
                  <GoalIcon goal={selectedGoal} />
                  <span>{t.helperGoals[selectedGoal].title}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedGoal(null)}
                  className="text-[11px] font-semibold text-[#008C82] dark:text-[#C2FE06] hover:underline cursor-pointer"
                >
                  {t.helperBackBtn}
                </button>
              </div>

              <h3 className="text-sm sm:text-base font-bold text-[#002733] dark:text-white">
                {t.helperStep2Title}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setSelectedLicense('Copilot Chat')}
                  data-testid="helper-license-chat"
                  className="neu-card organic-panel p-4 sm:p-5 text-left space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#002733] dark:text-white">
                      {t.helperLicenseOptions.chatTitle}
                    </span>
                    <Shield className="w-4 h-4 text-[#008C82] dark:text-[#C2FE06]" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-[#002733]/75 dark:text-[#F0F6F6]/75 leading-relaxed">
                    {t.helperLicenseOptions.chatDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedLicense('Copilot 365 (Premium)')}
                  data-testid="helper-license-premium"
                  className="neu-card organic-panel p-4 sm:p-5 text-left space-y-2 cursor-pointer border-[#8B2EFF]/30 dark:border-[#C77DFF]/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#002733] dark:text-white">
                      {t.helperLicenseOptions.premiumTitle}
                    </span>
                    <Sparkles className="w-4 h-4 text-[#8B2EFF] dark:text-[#C77DFF]" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-[#002733]/75 dark:text-[#F0F6F6]/75 leading-relaxed">
                    {t.helperLicenseOptions.premiumDesc}
                  </p>
                </button>
              </div>
              </motion.div>
            )}

            {/* STEP 3: Tailored License-Compatible Recommendations */}
            {stepNumber === 3 && recommendation && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={MICRO_FADE_TRANSITION}
                className="space-y-5 pb-1"
                data-testid="guided-helper-results"
              >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#006861] dark:text-[#C2FE06]">
                  {t.helperGoals[recommendation.goal].title}
                </span>
                <span aria-hidden="true" className="text-[#002733]/35 dark:text-white/30">
                  ·
                </span>
                <span className="font-semibold text-[#5E17B8] dark:text-[#DFB5FF]">
                  {recommendation.license}
                </span>
              </div>

              {/* Compatible Agents */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#008C82] dark:text-[#C2FE06]">
                  {t.helperCompatibleAgentsTitle}
                </h3>

                {recommendation.compatibleAgents.length === 0 ? (
                  <p
                    data-testid="helper-no-chat-agents-note"
                    className="pl-3.5 border-l-2 border-[#008C82] dark:border-[#C2FE06] py-1 text-xs sm:text-sm text-[#002733]/85 dark:text-[#F0F6F6]/85 leading-relaxed"
                  >
                    {t.helperNoChatAgentsNote}
                  </p>
                ) : (
                  <div className="divide-y divide-[#002733]/8 dark:divide-white/8 border-y border-[#002733]/8 dark:border-white/8">
                    {recommendation.compatibleAgents.map((agent) => {
                      const safeUrl = validateAgentLaunchUrl(agent.url).normalizedUrl;
                      return (
                        <div
                          key={agent.id}
                          data-testid={`helper-agent-${agent.id}`}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono-tabular font-bold text-[#008C82] dark:text-[#C2FE06]">
                                {agent.code}
                              </span>
                              <span className="font-bold text-[#002733] dark:text-white">
                                {agent.title[lang]}
                              </span>
                            </div>
                            <p className="text-xs text-[#002733]/72 dark:text-[#F0F6F6]/72 line-clamp-2">
                              {agent.shortDescription[lang]}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onRecordRecent('agent', agent.id);
                                onClose();
                                onSelectAgent(agent);
                              }}
                              className="neu-btn px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                            >
                              {t.openAgentBtn}
                            </button>
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => onRecordRecent('agent', agent.id)}
                              className="group neu-btn-primary px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <span>{t.launchDirectShortBtn}</span>
                              <ExternalLink className="w-3 h-3 text-[#C2FE06] icon-nudge-ne" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Honest Premium-only Specialist Notice when Copilot Chat selected */}
              {recommendation.premiumOnlyAgents.length > 0 && (
                <div
                  data-testid="helper-premium-warning"
                  className="pl-3.5 border-l-2 border-[#8B2EFF] dark:border-[#C77DFF] space-y-1.5 py-0.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#5E17B8] dark:text-[#DFB5FF]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.helperPremiumWarningTitle}</span>
                  </div>
                  <p className="text-xs text-[#002733]/78 dark:text-[#F0F6F6]/78 leading-relaxed">
                    {t.helperPremiumWarningBody}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                    {recommendation.premiumOnlyAgents.map((agent) => (
                      <button
                        key={agent.id}
                        type="button"
                        onClick={() => {
                          onRecordRecent('agent', agent.id);
                          onClose();
                          onSelectAgent(agent);
                        }}
                        className="text-xs font-semibold text-[#5E17B8] dark:text-[#DFB5FF] hover:underline cursor-pointer"
                      >
                        <span className="font-mono-tabular">{agent.code}</span> · {agent.title[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* License-Compatible Starter Prompts */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#8B2EFF] dark:text-[#C77DFF]">
                  {t.helperStarterPromptsTitle} ({recommendation.starterPrompts.length})
                </h3>

                <div className="divide-y divide-[#002733]/8 dark:divide-white/8 border-y border-[#002733]/8 dark:border-white/8">
                  {recommendation.starterPrompts.map((prompt) => {
                    const complexity = normalizePromptComplexity(prompt.complexity);
                    const isCopied = copiedPromptId === prompt.id;

                    return (
                      <div
                        key={prompt.id}
                        data-testid={`helper-prompt-${prompt.code || prompt.id}`}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="font-mono-tabular font-bold text-[#8B2EFF] dark:text-[#C77DFF]">
                              {prompt.code || prompt.id}
                            </span>
                            <span className="text-[#002733]/65 dark:text-[#F0F6F6]/65">
                              · {t.promptComplexities[complexity]}
                            </span>
                            <span className="text-[#002733]/65 dark:text-[#F0F6F6]/65">
                              · {prompt.recommendedTool}
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-[#002733] dark:text-white">
                            {prompt.title[lang]}
                          </div>
                          <p className="text-xs text-[#002733]/72 dark:text-[#F0F6F6]/72 line-clamp-2">
                            {prompt.promptText[lang]}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleCopyPrompt(prompt)}
                            className="neu-btn px-2.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <AnimatedCopyIcon
                              copied={isCopied}
                              className="w-3.5 h-3.5"
                              copyClassName="text-[#008C82] dark:text-[#C2FE06]"
                            />
                            <span>{isCopied ? t.copiedBtn : t.copyPromptBtn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onRecordRecent('prompt', prompt.id);
                              onClose();
                              onNavigateToPrompt(prompt.code || prompt.id);
                            }}
                            className="neu-btn-primary px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <span>{t.cmdPaletteJumpPrompt}</span>
                            <ArrowRight className="w-3 h-3 text-[#C2FE06]" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
