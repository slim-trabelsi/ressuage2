import { Check } from 'lucide-react';
import { OFFICIAL_STEPS, StepId } from '../game/steps';

interface StepProgressRailProps {
  completedStepIds: StepId[];
  currentStepIndex: number;
}

export function StepProgressRail({
  completedStepIds,
  currentStepIndex,
}: StepProgressRailProps) {
  return (
    <nav
      aria-label="Progression des 5 étapes du ressuage"
      className="w-full max-w-5xl mx-auto px-2"
    >
      <ol className="grid grid-cols-5 gap-2 sm:gap-3">
        {OFFICIAL_STEPS.map((step, idx) => {
          const isCompleted = completedStepIds.includes(step.id);
          const isCurrent = idx === currentStepIndex;

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className={`relative flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-colors duration-200 ${
                isCompleted
                  ? 'bg-[#0b231d] border-emerald-500/45 text-emerald-200'
                  : isCurrent
                  ? 'bg-[#192230] border-slate-500/70 text-slate-100'
                  : 'bg-[#0f151e] border-slate-800/80 text-slate-500'
              }`}
            >
              <span
                className={`font-mono-tabular flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0 transition-colors ${
                  isCompleted
                    ? 'bg-emerald-500 text-slate-950'
                    : isCurrent
                    ? 'bg-slate-100 text-slate-950'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                ) : (
                  step.order
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate">
                  {isCompleted ? step.railTitle : `Étape ${step.order}`}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
