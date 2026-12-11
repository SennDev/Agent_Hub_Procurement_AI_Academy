import { Clock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Translations } from '../i18n/translations';
import { AgentItem, Language, PromptItem, RecentItem } from '../types/catalog';
import { MICRO_FADE_TRANSITION } from '../utils/motionConfig';

interface RecentActivityStripProps {
  recentItems: RecentItem[];
  agents: AgentItem[];
  prompts: PromptItem[];
  lang: Language;
  t: Translations;
  onSelectAgent: (agent: AgentItem) => void;
  onNavigateToPrompt: (promptCodeOrId: string) => void;
  onClear: () => void;
}

export function RecentActivityStrip({
  recentItems,
  agents,
  prompts,
  lang,
  t,
  onSelectAgent,
  onNavigateToPrompt,
  onClear,
}: RecentActivityStripProps) {
  const agentMap = new Map(agents.map((a) => [a.id, a]));
  const promptMap = new Map(prompts.map((p) => [p.id, p]));

  const resolved = recentItems
    .map((entry) => {
      if (entry.type === 'agent') {
        const agent = agentMap.get(entry.id);
        return agent ? { kind: 'agent' as const, key: `agent:${agent.id}`, agent } : null;
      }
      const prompt = promptMap.get(entry.id);
      return prompt ? { kind: 'prompt' as const, key: `prompt:${prompt.id}`, prompt } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <AnimatePresence>
      {resolved.length > 0 && (
        <motion.section
          key="recent-activity-strip"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={MICRO_FADE_TRANSITION}
          aria-label={t.recentTitle}
          data-testid="recent-activity-strip"
          className="px-1 py-1 flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#002733]/60 dark:text-[#F0F6F6]/60 shrink-0">
              <Clock
                className="w-3.5 h-3.5 text-[#008C82] dark:text-[#C2FE06]"
                aria-hidden="true"
              />
              <span>{t.recentTitle}:</span>
            </span>

            <div className="flex flex-wrap items-center gap-1">
              {resolved.map((entry) =>
                entry.kind === 'agent' ? (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => onSelectAgent(entry.agent)}
                    className="press-scale neu-btn-ghost px-2.5 py-1 rounded-lg text-xs font-medium text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 max-w-[230px] cursor-pointer"
                  >
                    <span className="font-mono-tabular text-[11px] font-bold text-[#008C82] dark:text-[#C2FE06] shrink-0">
                      {entry.agent.code}
                    </span>
                    <span className="truncate">{entry.agent.title[lang]}</span>
                  </button>
                ) : (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() =>
                      onNavigateToPrompt(entry.prompt.code || entry.prompt.id)
                    }
                    className="press-scale neu-btn-ghost px-2.5 py-1 rounded-lg text-xs font-medium text-[#002733] dark:text-[#F0F6F6] inline-flex items-center gap-1.5 max-w-[230px] cursor-pointer"
                  >
                    <span className="font-mono-tabular text-[11px] font-bold text-[#8B2EFF] dark:text-[#C77DFF] shrink-0">
                      {entry.prompt.code || entry.prompt.id}
                    </span>
                    <span className="truncate">{entry.prompt.title[lang]}</span>
                  </button>
                )
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClear}
            aria-label={t.recentClearBtn}
            title={t.recentClearBtn}
            className="press-scale text-[11px] font-medium text-[#002733]/55 dark:text-[#F0F6F6]/55 hover:text-[#002733] dark:hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            <span>{t.recentClearBtn}</span>
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
