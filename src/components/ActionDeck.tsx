import { Check } from 'lucide-react';
import { StepDefinition, StepId } from '../game/steps';

interface ActionDeckProps {
  deck: StepDefinition[];
  completedStepIds: StepId[];
  shakingCardId: StepId | null;
  justValidatedId: StepId | null;
  disabled: boolean;
  onSelectStep: (stepId: StepId) => void;
}

function StepToolIllustration({ stepId }: { stepId: StepId }) {
  switch (stepId) {
    case 'cleaning':
      // Degreaser spray bottle + clean sheen
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <rect x="11" y="13" width="14" height="17" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <path d="M14 13V9h8v4" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
          <path d="M18 9l6-3" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
          <circle cx="28" cy="7" r="1.4" fill="#38bdf8" />
          <circle cx="31" cy="10" r="1.1" fill="#7dd3fc" />
          <line x1="14" y1="21" x2="22" y2="21" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'penetrant':
      // Red penetrant aerosol + droplet
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <rect x="9" y="12" width="13" height="18" rx="2.5" fill="#4c0519" stroke="#f43f5e" strokeWidth="1.8" />
          <rect x="12.5" y="8" width="6" height="4" rx="1" fill="#f43f5e" />
          <path d="M27 15c0 3.2-3 5.8-3 5.8s-3-2.6-3-5.8a3 3 0 0 1 6 0z" fill="#fb7185" />
          <line x1="12" y1="20" x2="19" y2="20" stroke="#fda4af" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'excess_removal':
      // Wiping cloth + water droplets
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <path
            d="M7 22c3-5 8-7 14-6 4 .7 6 3.5 8 6-4 3-9 4-14 3.5-3.5-.3-6-1.5-8-3.5z"
            fill="#134e4a"
            stroke="#2dd4bf"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 10l4-2M20 9l5-1" stroke="#99f6e4" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="26" cy="14" r="1.5" fill="#5eead4" />
        </svg>
      );
    case 'developer':
      // Chalk developer spray mist
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <rect x="8" y="13" width="11" height="17" rx="2.5" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.8" />
          <rect x="11" y="9" width="5" height="4" fill="#e2e8f0" />
          <circle cx="24" cy="11" r="1.4" fill="#f8fafc" />
          <circle cx="28" cy="14" r="1.8" fill="#e2e8f0" />
          <circle cx="25" cy="18" r="1.3" fill="#cbd5e1" />
          <circle cx="30" cy="19" r="1.4" fill="#f8fafc" />
        </svg>
      );
    case 'inspection':
      // Magnifying glass / inspection beam
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="8" fill="#451a03" fillOpacity="0.65" stroke="#fbbf24" strokeWidth="2" />
          <path d="M12 16l3-2 2 1 3-2" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="22" y1="22" x2="29" y2="29" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ActionDeck({
  deck,
  completedStepIds,
  shakingCardId,
  justValidatedId,
  disabled,
  onSelectStep,
}: ActionDeckProps) {
  return (
    <section
      aria-label="Actions du protocole de ressuage"
      className="w-full max-w-5xl mx-auto px-2"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {deck.map((step, index) => {
          const isCompleted = completedStepIds.includes(step.id);
          const isShaking = shakingCardId === step.id;
          const isValidated = justValidatedId === step.id;

          return (
            <button
              key={step.id}
              type="button"
              disabled={disabled || isCompleted}
              onClick={() => onSelectStep(step.id)}
              aria-label={`${step.title} — ${step.shortSubtitle}${isCompleted ? ' (validée)' : ''}`}
              className={`group relative overflow-hidden flex sm:flex-col items-center sm:items-start justify-between gap-3 p-4 rounded-xl border text-left transition-colors transition-transform duration-150 min-h-[76px] sm:min-h-[128px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                isShaking
                  ? 'animate-card-shake bg-[#2a1118] border-rose-500 text-rose-100'
                  : isCompleted
                  ? 'bg-[#0b1f1a] border-emerald-500/45 text-emerald-100 cursor-default'
                  : 'bg-[#141b25] border-slate-700/80 text-slate-100 hover:bg-[#1a2432] hover:border-slate-500 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
              } ${isValidated ? 'animate-card-success' : ''}`}
            >
              <div className="flex items-center justify-between w-full gap-2">
                <StepToolIllustration stepId={step.id} />

                {isCompleted ? (
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500 text-slate-950 shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                  </span>
                ) : (
                  <span className="font-mono-tabular text-xs font-semibold text-slate-500 group-hover:text-slate-300 transition-colors">
                    {index + 1}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 sm:flex-none sm:w-full">
                <div
                  className={`text-[15px] font-bold leading-snug tracking-tight ${
                    isCompleted ? 'text-emerald-100/80' : 'text-slate-50'
                  }`}
                >
                  {step.title}
                </div>
                <div
                  className={`text-xs font-medium mt-0.5 truncate ${
                    isCompleted ? 'text-emerald-300/60' : 'text-slate-400'
                  }`}
                >
                  {step.shortSubtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
