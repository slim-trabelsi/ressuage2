import { InspectionLight, WorkpiecePhase } from '../game/steps';

interface TechnicianHandOverlayProps {
  phase: WorkpiecePhase;
  animationNonce: number;
  lightMode: InspectionLight;
}

/**
 * Renders an animated, shaded blue-nitrile gloved technician hand performing
 * the real physical CND gesture for the active step over the SVG workpiece.
 */
export function TechnicianHandOverlay({
  phase,
  animationNonce,
  lightMode,
}: TechnicianHandOverlayProps) {
  if (animationNonce === 0 || phase === 'initial') return null;

  // Shared blue nitrile glove SVG defs
  const gloveDefs = (
    <defs>
      <linearGradient id="gloveMain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="48%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#075985" />
      </linearGradient>
      <linearGradient id="gloveShadow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#0c4a6e" />
      </linearGradient>
      <linearGradient id="sprayConeRed" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="sprayConeWhite" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.62" />
        <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="torchConeLight" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop
          offset="0%"
          stopColor={lightMode === 'uv' ? '#a855f7' : '#fef08a'}
          stopOpacity="0.55"
        />
        <stop
          offset="100%"
          stopColor={lightMode === 'uv' ? '#7e22ce' : '#fde047'}
          stopOpacity="0"
        />
      </linearGradient>
      <filter id="handDropShadow" x="-20%" y="-20%" width="150%" height="150%">
        <feDropShadow dx="0" dy="10" stdDeviation="6" floodColor="#020617" floodOpacity="0.55" />
      </filter>
    </defs>
  );

  // Step 1: Gloved hand wiping grease away with lint-free microfiber cloth
  if (phase === 'cleaned') {
    return (
      <g
        key={`hand-clean-${animationNonce}`}
        className="animate-hand-wipe pointer-events-none"
        filter="url(#handDropShadow)"
      >
        {gloveDefs}
        <g transform="translate(335, 118)">
          {/* Folded white-cyan microfiber cloth under palm */}
          <path
            d="M12,48 C24,38 78,36 102,46 C110,56 104,78 86,82 C58,86 24,84 8,74 C2,64 4,54 12,48 Z"
            fill="#e0f2fe"
            stroke="#7dd3fc"
            strokeWidth="1.8"
          />
          <path
            d="M18,62 Q58,56 96,64"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Gloved forearm & wrist cuff */}
          <path
            d="M78,10 L132,-26 L154,6 L96,42 Z"
            fill="url(#gloveShadow)"
            stroke="#0284c7"
            strokeWidth="1.2"
          />
          {/* Palm & curled fingers pressing cloth */}
          <path
            d="M28,38 C32,22 52,14 74,16 C92,18 102,32 94,48 C88,58 76,60 66,56 C56,62 42,60 36,54 C26,54 24,46 28,38 Z"
            fill="url(#gloveMain)"
            stroke="#7dd3fc"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Thumb pressing side */}
          <path
            d="M26,40 C16,44 14,56 26,60 C34,62 42,54 40,46"
            fill="url(#gloveMain)"
            stroke="#7dd3fc"
            strokeOpacity="0.4"
            strokeWidth="1.1"
          />
          {/* Finger knuckle creases */}
          <path d="M50,24 L46,44 M64,22 L60,46 M78,24 L74,46" stroke="#075985" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        </g>
      </g>
    );
  }

  // Step 2: Gloved hand spraying crimson penetrant aerosol
  if (phase === 'penetrated') {
    return (
      <g
        key={`hand-pen-${animationNonce}`}
        className="animate-hand-spray pointer-events-none"
        filter="url(#handDropShadow)"
      >
        {gloveDefs}
        <g transform="translate(360, 42)">
          {/* Aerosol spray mist cone */}
          <polygon points="10,70 -36,158 58,158" fill="url(#sprayConeRed)" />

          {/* Red penetrant aerosol can */}
          <g transform="rotate(-14 38 45)">
            <rect
              x="22"
              y="18"
              width="34"
              height="68"
              rx="6"
              fill="#9f1239"
              stroke="#fb7185"
              strokeWidth="1.6"
            />
            <rect x="26" y="34" width="26" height="24" rx="2" fill="#f43f5e" opacity="0.85" />
            {/* Nozzle cap */}
            <rect x="31" y="7" width="16" height="11" rx="2" fill="#f1f5f9" />
            <circle cx="29" cy="12" r="2.2" fill="#0f172a" />
          </g>

          {/* Gloved hand gripping can + index finger on nozzle */}
          <path
            d="M52,22 L116,12 L124,48 L56,58 Z"
            fill="url(#gloveShadow)"
          />
          <path
            d="M32,4 C44,0 58,6 68,20 C76,34 74,56 58,64 C46,68 32,64 28,54 C24,42 36,36 48,34 C46,24 38,14 28,12 C22,10 24,6 32,4 Z"
            fill="url(#gloveMain)"
            stroke="#7dd3fc"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Index finger pressing nozzle */}
          <path
            d="M35,5 C30,5 28,10 35,13 L50,16"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      </g>
    );
  }

  // Step 3: Gloved hand wiping excess penetrant cleanly with damp absorbent wipe
  if (phase === 'excess_removed') {
    return (
      <g
        key={`hand-excess-${animationNonce}`}
        className="animate-hand-wipe pointer-events-none"
        filter="url(#handDropShadow)"
      >
        {gloveDefs}
        <g transform="translate(335, 118)">
          {/* Damp absorbent wipe showing faint picked-up crimson edge */}
          <path
            d="M10,50 C26,38 80,38 104,48 C110,60 102,80 84,83 C54,87 22,84 8,74 C2,64 4,56 10,50 Z"
            fill="#f8fafc"
            stroke="#2dd4bf"
            strokeWidth="1.8"
          />
          <path
            d="M18,74 Q54,80 90,72"
            fill="none"
            stroke="#fb7185"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Gloved hand & wrist */}
          <path d="M78,10 L134,-24 L154,8 L96,42 Z" fill="url(#gloveShadow)" />
          <path
            d="M28,38 C34,22 54,14 76,17 C92,19 102,34 94,48 C88,58 76,60 66,56 C56,62 42,60 36,54 C26,54 24,46 28,38 Z"
            fill="url(#gloveMain)"
            stroke="#7dd3fc"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path d="M50,24 L46,44 M64,22 L60,46 M78,24 L74,46" stroke="#075985" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        </g>
      </g>
    );
  }

  // Step 4: Gloved hand spraying matte white developer powder
  if (phase === 'revealed') {
    return (
      <g
        key={`hand-dev-${animationNonce}`}
        className="animate-hand-spray pointer-events-none"
        filter="url(#handDropShadow)"
      >
        {gloveDefs}
        <g transform="translate(360, 42)">
          <polygon points="10,70 -44,162 66,162" fill="url(#sprayConeWhite)" />

          {/* White developer aerosol can */}
          <g transform="rotate(-14 38 45)">
            <rect
              x="22"
              y="18"
              width="34"
              height="68"
              rx="6"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.6"
            />
            <rect x="26" y="34" width="26" height="22" rx="2" fill="#0f172a" opacity="0.82" />
            <rect x="31" y="7" width="16" height="11" rx="2" fill="#334155" />
            <circle cx="29" cy="12" r="2.2" fill="#f8fafc" />
          </g>

          <path d="M52,22 L116,12 L124,48 L56,58 Z" fill="url(#gloveShadow)" />
          <path
            d="M32,4 C44,0 58,6 68,20 C76,34 74,56 58,64 C46,68 32,64 28,54 C24,42 36,36 48,34 C46,24 38,14 28,12 C22,10 24,6 32,4 Z"
            fill="url(#gloveMain)"
            stroke="#7dd3fc"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        </g>
      </g>
    );
  }

  // Step 5: Gloved hand holding inspection lamp (White or UV torch) sweeping over defect
  return (
    <g
      key={`hand-insp-${animationNonce}`}
      className="animate-hand-inspect pointer-events-none"
      filter="url(#handDropShadow)"
    >
      {gloveDefs}
      <g transform="translate(375, 58)">
        {/* Optical torch beam */}
        <polygon points="10,58 -48,148 72,148" fill="url(#torchConeLight)" />

        {/* CND Inspection Torch */}
        <g transform="rotate(-18 22 36)">
          <rect
            x="10"
            y="8"
            width="24"
            height="48"
            rx="5"
            fill="#1e293b"
            stroke={lightMode === 'uv' ? '#c084fc' : '#fbbf24'}
            strokeWidth="1.8"
          />
          <rect
            x="7"
            y="50"
            width="30"
            height="10"
            rx="3"
            fill={lightMode === 'uv' ? '#9333ea' : '#f59e0b'}
          />
        </g>

        {/* Gloved hand gripping inspection torch */}
        <path d="M36,24 L98,10 L108,44 L40,56 Z" fill="url(#gloveShadow)" />
        <path
          d="M14,16 C28,10 46,14 54,28 C60,40 54,54 38,56 C22,58 10,48 10,34 C10,24 10,18 14,16 Z"
          fill="url(#gloveMain)"
          stroke="#7dd3fc"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </g>
    </g>
  );
}
