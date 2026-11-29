import { InspectionLight, PartId, WORKPIECE_PARTS } from '../game/steps';
import { Sun, Flashlight } from 'lucide-react';

interface PartSelectorBarProps {
  activePartId: PartId;
  lightMode: InspectionLight;
  onSelectPart: (partId: PartId) => void;
  onToggleLight: (mode: InspectionLight) => void;
}

export function PartSelectorBar({
  activePartId,
  lightMode,
  onSelectPart,
  onToggleLight,
}: PartSelectorBarProps) {
  return (
    <div className="w-full max-w-5xl mx-auto px-2 flex flex-wrap items-center justify-between gap-3">
      {/* 3 Mechanical Workpiece Selector */}
      <div
        role="group"
        aria-label="Choix de la pièce mécanique"
        className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-800 bg-[#0e141c]"
      >
        {WORKPIECE_PARTS.map((part) => {
          const isActive = part.id === activePartId;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => onSelectPart(part.id)}
              aria-pressed={isActive}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-100 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <span className="font-mono-tabular mr-1.5 opacity-70">{part.index}.</span>
              {part.name}
            </button>
          );
        })}
      </div>

      {/* White Light vs UV Blacklight Toggle */}
      <div
        role="group"
        aria-label="Mode d'éclairage d'inspection"
        className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-800 bg-[#0e141c]"
      >
        <button
          type="button"
          onClick={() => onToggleLight('white')}
          aria-pressed={lightMode === 'white'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            lightMode === 'white'
              ? 'bg-amber-400 text-slate-950'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Sun className="w-3.5 h-3.5" aria-hidden="true" />
          Lumière blanche
        </button>
        <button
          type="button"
          onClick={() => onToggleLight('uv')}
          aria-pressed={lightMode === 'uv'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            lightMode === 'uv'
              ? 'bg-violet-500 text-white'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Flashlight className="w-3.5 h-3.5" aria-hidden="true" />
          Lampe UV
        </button>
      </div>
    </div>
  );
}
