import { useEffect, useRef, useState } from 'react';
import {
  InspectionLight,
  PartId,
  WorkpiecePhase,
  getPartById,
} from '../game/steps';
import { TechnicianHandOverlay } from './TechnicianHandOverlay';

interface WorkpieceStageProps {
  partId: PartId;
  phase: WorkpiecePhase;
  lightMode: InspectionLight;
  animationNonce: number;
  errorFlashNonce: number;
  isPlaying: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  gravity: number;
  shape: 'circle' | 'rect';
  rotation: number;
  vRot: number;
}

function getDefaultDefectCenter(partId: PartId): { x: number; y: number } {
  switch (partId) {
    case 'plate':
      return { x: 408, y: 168 };
    case 'cylinder':
      return { x: 493, y: 178 };
    case 'flange':
      return { x: 488, y: 152 };
  }
}

export function WorkpieceStage({
  partId,
  phase,
  lightMode,
  animationNonce,
  errorFlashNonce,
  isPlaying,
}: WorkpieceStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  const partMeta = getPartById(partId);
  const defaultCenter = getDefaultDefectCenter(partId);
  const [loupePos, setLoupePos] = useState<{ x: number; y: number }>(defaultCenter);
  const [isHovering, setIsHovering] = useState(false);

  // Snap loupe onto active part's defect when part changes or inspection activates
  useEffect(() => {
    setLoupePos(getDefaultDefectCenter(partId));
  }, [partId, phase]);

  // Spawn realistic step-matched Canvas2D spray/powder/confetti particles
  useEffect(() => {
    if (animationNonce === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const pool = particlesRef.current;

    const addParticle = (p: Particle) => {
      if (pool.length < 220) pool.push(p);
    };

    if (phase === 'cleaned') {
      for (let i = 0; i < 65; i++) {
        addParticle({
          x: w * 0.22 + Math.random() * w * 0.56,
          y: h * 0.25 + Math.random() * h * 0.42,
          vx: (Math.random() - 0.3) * 4.2,
          vy: (Math.random() - 0.5) * 2.2,
          size: 1.5 + Math.random() * 3,
          alpha: 0.85,
          decay: 0.018 + Math.random() * 0.014,
          color: Math.random() > 0.35 ? '#7dd3fc' : '#e0f2fe',
          gravity: -0.01,
          shape: 'circle',
          rotation: 0,
          vRot: 0,
        });
      }
    } else if (phase === 'penetrated') {
      const dyeColor = lightMode === 'uv' ? '#bef264' : '#f43f5e';
      const dyeAlt = lightMode === 'uv' ? '#84cc16' : '#fb7185';
      for (let i = 0; i < 88; i++) {
        addParticle({
          x: w * 0.25 + Math.random() * w * 0.5,
          y: h * 0.1 + Math.random() * h * 0.16,
          vx: (Math.random() - 0.5) * 2.4,
          vy: 2.3 + Math.random() * 4.2,
          size: 2 + Math.random() * 3.8,
          alpha: 0.92,
          decay: 0.015 + Math.random() * 0.014,
          color: Math.random() > 0.3 ? dyeColor : dyeAlt,
          gravity: 0.08,
          shape: 'circle',
          rotation: 0,
          vRot: 0,
        });
      }
    } else if (phase === 'excess_removed') {
      for (let i = 0; i < 60; i++) {
        addParticle({
          x: w * 0.2 + Math.random() * w * 0.55,
          y: h * 0.25 + Math.random() * h * 0.42,
          vx: 2.4 + Math.random() * 4.5,
          vy: (Math.random() - 0.5) * 1.8,
          size: 1.8 + Math.random() * 3,
          alpha: 0.85,
          decay: 0.02 + Math.random() * 0.015,
          color: Math.random() > 0.4 ? '#5eead4' : '#f8fafc',
          gravity: 0.03,
          shape: 'circle',
          rotation: 0,
          vRot: 0,
        });
      }
    } else if (phase === 'revealed') {
      for (let i = 0; i < 95; i++) {
        addParticle({
          x: w * 0.22 + Math.random() * w * 0.56,
          y: h * 0.14 + Math.random() * h * 0.35,
          vx: (Math.random() - 0.5) * 1.6,
          vy: 0.6 + Math.random() * 1.8,
          size: 2 + Math.random() * 4.2,
          alpha: 0.88,
          decay: 0.011 + Math.random() * 0.01,
          color: Math.random() > 0.2 ? '#f8fafc' : '#cbd5e1',
          gravity: 0.015,
          shape: 'circle',
          rotation: 0,
          vRot: 0,
        });
      }
    } else if (phase === 'inspected') {
      const palette =
        lightMode === 'uv'
          ? ['#a3e635', '#c084fc', '#38bdf8', '#f8fafc']
          : ['#10b981', '#fbbf24', '#38bdf8', '#f43f5e', '#f8fafc'];
      for (let i = 0; i < 110; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 6.2;
        addParticle({
          x: defaultCenter.x,
          y: defaultCenter.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.1,
          size: 4 + Math.random() * 4.5,
          alpha: 1,
          decay: 0.009 + Math.random() * 0.008,
          color: palette[i % palette.length],
          gravity: 0.11,
          shape: 'rect',
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.22,
        });
      }
    }
  }, [phase, animationNonce, lightMode, defaultCenter.x, defaultCenter.y]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;
    const tick = () => {
      if (!running) return;
      const pool = particlesRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = pool.length - 1; i >= 0; i--) {
        const p = pool[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.alpha -= p.decay;
        p.rotation += p.vRot;

        if (p.alpha <= 0) {
          pool.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'inspected' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 800;
    const relY = ((e.clientY - rect.top) / rect.height) * 380;
    setLoupePos({
      x: Math.max(150, Math.min(650, relX)),
      y: Math.max(85, Math.min(285, relY)),
    });
  };

  const isDirty = phase === 'initial';
  const hasPenetrantFilm = phase === 'penetrated';
  const hasDefectDye =
    phase === 'penetrated' ||
    phase === 'excess_removed' ||
    phase === 'revealed' ||
    phase === 'inspected';
  const hasDeveloper = phase === 'revealed' || phase === 'inspected';
  const isInspected = phase === 'inspected';

  // Color tokens shift between White Light (crimson on white) and UV Wood's Lamp (fluorescent lime on dark violet)
  const isUv = lightMode === 'uv';
  const dyeColor = isUv ? '#a3e635' : hasDeveloper ? '#be123c' : '#f43f5e';
  const bleedColor = isUv ? '#bef264' : '#f43f5e';
  const poolColor = isUv ? '#84cc16' : '#e11d48';
  const activeClipId =
    partId === 'plate'
      ? 'url(#plateTopClip)'
      : partId === 'cylinder'
      ? 'url(#cylinderBodyClip)'
      : 'url(#flangeFaceClip)';

  return (
    <div
      ref={stageRef}
      data-testid="workpiece-stage"
      data-phase={phase}
      data-part={partId}
      data-light={lightMode}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={() => {
        setIsHovering(false);
        if (phase === 'inspected') setLoupePos(getDefaultDefectCenter(partId));
      }}
      className={`relative w-full max-w-4xl mx-auto rounded-2xl border overflow-hidden transition-colors duration-300 ${
        isUv ? 'bg-[#090717]' : 'bg-[#0e141c]'
      } ${
        errorFlashNonce > 0 && isPlaying
          ? 'border-slate-700/80'
          : isInspected
          ? isUv
            ? 'border-violet-400/60 shadow-[0_0_50px_-15px_rgba(167,139,250,0.35)]'
            : 'border-amber-400/50 shadow-[0_0_50px_-15px_rgba(251,191,36,0.28)]'
          : 'border-slate-800/90 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]'
      }`}
    >
      {/* Subtle lab inspection grid background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage: isUv
            ? 'radial-gradient(circle at 50% 44%, rgba(139,92,246,0.18), transparent 64%), linear-gradient(to right, rgba(167,139,250,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,139,250,0.06) 1px, transparent 1px)'
            : 'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.12), transparent 62%), linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 36px 36px, 36px 36px',
        }}
      />

      {/* Quiet part material caption inside top-left of lab viewport */}
      <div className="absolute top-3 left-4 z-20 pointer-events-none flex items-center gap-2 text-xs text-slate-400">
        <span className="font-semibold text-slate-200">{partMeta.name}</span>
        <span aria-hidden="true">·</span>
        <span>{partMeta.material}</span>
      </div>

      {/* Interactive SVG Mechanical Workpiece + Technician Hand */}
      <svg
        viewBox="0 0 800 380"
        className="relative z-10 w-full h-auto block select-none"
        role="img"
        aria-label={`${partMeta.name} en ${partMeta.material} soumise au contrôle par ressuage`}
      >
        <defs>
          {/* Brushed machined plate steel */}
          <linearGradient id="metalTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="32%" stopColor="#94a3b8" />
            <stop offset="58%" stopColor="#cbd5e1" />
            <stop offset="82%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          <linearGradient id="metalFrontGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="45%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>

          {/* Cylindrical lathe-turned shaft shading (vertical circumference light) */}
          <linearGradient id="cylinderLatheGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="22%" stopColor="#94a3b8" />
            <stop offset="38%" stopColor="#e2e8f0" />
            <stop offset="65%" stopColor="#64748b" />
            <stop offset="88%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>

          {/* Stepped weld collar shading */}
          <linearGradient id="collarLatheGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="20%" stopColor="#cbd5e1" />
            <stop offset="35%" stopColor="#f8fafc" />
            <stop offset="68%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>

          {/* Circular flange radial machined aluminum */}
          <radialGradient id="flangeTopGrad" cx="46%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="45%" stopColor="#94a3b8" />
            <stop offset="85%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#475569" />
          </radialGradient>

          {/* Matte White Developer or UV Darkroom Developer */}
          <linearGradient id="developerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isUv ? '#1f1638' : '#f8fafc'} />
            <stop offset="55%" stopColor={isUv ? '#17102b' : '#f1f5f9'} />
            <stop offset="100%" stopColor={isUv ? '#120c24' : '#e2e8f0'} />
          </linearGradient>

          {/* Penetrant film pool */}
          <radialGradient id="penetrantPoolGrad" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor={poolColor} stopOpacity="0.92" />
            <stop offset="68%" stopColor={poolColor} stopOpacity="0.72" />
            <stop offset="100%" stopColor={poolColor} stopOpacity="0" />
          </radialGradient>

          <pattern id="brushedGrain" width="12" height="4" patternUnits="userSpaceOnUse">
            <line x1="0" y1="1" x2="12" y2="1" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1" />
            <line x1="0" y1="3" x2="12" y2="3" stroke="#0f172a" strokeOpacity="0.08" strokeWidth="1" />
          </pattern>

          <radialGradient id="loupeBeamGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isUv ? '#c084fc' : '#fef9c3'} stopOpacity="0.34" />
            <stop offset="65%" stopColor={isUv ? '#9333ea' : '#fde047'} stopOpacity="0.14" />
            <stop offset="100%" stopColor={isUv ? '#7e22ce' : '#fde047'} stopOpacity="0" />
          </radialGradient>

          {/* Clip paths per part format */}
          <clipPath id="plateTopClip">
            <polygon points="150,76 650,76 692,262 108,262" />
          </clipPath>

          <clipPath id="cylinderBodyClip">
            <path d="M135,134 L295,134 L310,114 L490,114 L505,134 L665,134 A22,50 0 0,1 665,234 L505,234 L490,254 L310,254 L295,234 L135,234 A22,50 0 0,1 135,134 Z" />
          </clipPath>

          <clipPath id="flangeFaceClip">
            <ellipse cx="400" cy="176" rx="228" ry="104" />
          </clipPath>

          <filter id="bleedBlur" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <filter id="oilBlur" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        {/* PART 1: MACHINED RECTANGULAR PLATE */}
        {partId === 'plate' && (
          <g>
            <ellipse cx="400" cy="316" rx="305" ry="26" fill="#020617" opacity="0.72" />
            <polygon
              points="108,262 692,262 686,298 114,298"
              fill="url(#metalFrontGrad)"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <line x1="108" y1="262" x2="692" y2="262" stroke="#cbd5e1" strokeOpacity="0.45" strokeWidth="1.5" />
            <polygon
              points="150,76 650,76 692,262 108,262"
              fill="url(#metalTopGrad)"
              stroke="#94a3b8"
              strokeWidth="1.5"
            />
            <polygon points="150,76 650,76 692,262 108,262" fill="url(#brushedGrain)" />
            <polygon
              points="182,150 618,150 626,196 174,196"
              fill="#475569"
              fillOpacity="0.22"
              stroke="#334155"
              strokeOpacity="0.4"
              strokeWidth="1"
            />
            {[
              { cx: 186, cy: 102 },
              { cx: 614, cy: 102 },
              { cx: 152, cy: 234 },
              { cx: 648, cy: 234 },
            ].map((hole, idx) => (
              <g key={idx}>
                <ellipse
                  cx={hole.cx}
                  cy={hole.cy}
                  rx="18"
                  ry="11"
                  fill="#1e293b"
                  stroke="#cbd5e1"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                />
                <ellipse cx={hole.cx} cy={hole.cy + 1.5} rx="11.5" ry="6.5" fill="#090d12" />
              </g>
            ))}
          </g>
        )}

        {/* PART 2: STEPPED CYLINDRICAL SHAFT / WELDED TUBE */}
        {partId === 'cylinder' && (
          <g>
            <ellipse cx="400" cy="296" rx="285" ry="24" fill="#020617" opacity="0.72" />
            {/* Left shaft section */}
            <path
              d="M135,134 L300,134 L300,234 L135,234 A22,50 0 0,1 135,134 Z"
              fill="url(#cylinderLatheGrad)"
              stroke="#64748b"
              strokeWidth="1.4"
            />
            {/* Right shaft section */}
            <path
              d="M500,134 L665,134 A22,50 0 0,1 665,234 L500,234 Z"
              fill="url(#cylinderLatheGrad)"
              stroke="#64748b"
              strokeWidth="1.4"
            />
            {/* Right elliptical end face */}
            <ellipse
              cx="665"
              cy="184"
              rx="22"
              ry="50"
              fill="#334155"
              stroke="#94a3b8"
              strokeWidth="1.4"
            />
            <ellipse cx="665" cy="184" rx="10" ry="24" fill="#0f172a" stroke="#475569" strokeWidth="1" />

            {/* Central stepped collar + chamfered transitions */}
            <polygon points="295,134 312,114 312,254 295,234" fill="#475569" stroke="#64748b" strokeWidth="1.2" />
            <rect
              x="312"
              y="114"
              width="176"
              height="140"
              fill="url(#collarLatheGrad)"
              stroke="#94a3b8"
              strokeWidth="1.4"
            />
            <polygon points="488,114 505,134 505,234 488,254" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            {/* Machined keyway slot on left shaft */}
            <rect x="175" y="168" width="90" height="16" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          </g>
        )}

        {/* PART 3: CIRCULAR AEROSPACE FLANGE */}
        {partId === 'flange' && (
          <g>
            <ellipse cx="400" cy="306" rx="236" ry="30" fill="#020617" opacity="0.72" />
            {/* 3D cylindrical flange skirt */}
            <path
              d="M172,176 L172,208 A228,104 0 0,0 628,208 L628,176 Z"
              fill="url(#metalFrontGrad)"
              stroke="#475569"
              strokeWidth="1.5"
            />
            {/* Top machined circular face */}
            <ellipse
              cx="400"
              cy="176"
              rx="228"
              ry="104"
              fill="url(#flangeTopGrad)"
              stroke="#cbd5e1"
              strokeOpacity="0.65"
              strokeWidth="1.6"
            />
            <ellipse
              cx="400"
              cy="176"
              rx="192"
              ry="84"
              fill="none"
              stroke="#475569"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            {/* 6 Radial bolt holes */}
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const bx = 400 + Math.cos(rad) * 158;
              const by = 176 + Math.sin(rad) * 68;
              return (
                <g key={deg}>
                  <ellipse
                    cx={bx}
                    cy={by}
                    rx="16"
                    ry="9.5"
                    fill="#1e293b"
                    stroke="#cbd5e1"
                    strokeOpacity="0.45"
                    strokeWidth="1.1"
                  />
                  <ellipse cx={bx} cy={by + 1.5} rx="10" ry="5.5" fill="#090d12" />
                </g>
              );
            })}
            {/* Central machined bore + inner wall */}
            <ellipse
              cx="400"
              cy="176"
              rx="70"
              ry="34"
              fill="#334155"
              stroke="#cbd5e1"
              strokeOpacity="0.55"
              strokeWidth="1.4"
            />
            <ellipse cx="400" cy="184" rx="58" ry="26" fill="#090d12" />
          </g>
        )}

        {/* CLIPPED SURFACE LAYERS (Oil -> Penetrant Pool -> White Developer -> Defect Bleed -> Wipes) */}
        <g clipPath={activeClipId}>
          {/* PHASE 0: Organic workshop grease & oil streaks */}
          <g
            style={{
              opacity: isDirty ? 1 : 0,
              transition: 'opacity 650ms ease-out',
            }}
          >
            <g filter="url(#oilBlur)">
              <path
                d="M235,148 C275,112 365,128 415,152 C465,176 540,132 578,168 C595,184 550,224 472,216 C405,210 340,235 282,202 C240,178 215,166 235,148 Z"
                fill="#1c1917"
                opacity="0.72"
              />
              <path
                d="M315,134 C370,122 440,148 510,138 C535,154 495,188 430,184 C368,180 302,168 315,134 Z"
                fill="#451a03"
                opacity="0.42"
              />
              <path
                d="M195,198 Q310,165 445,204 T610,178"
                fill="none"
                stroke="#0c0a09"
                strokeWidth="18"
                strokeLinecap="round"
                opacity="0.48"
              />
            </g>
            {[
              [260, 138],
              [342, 168],
              [412, 149],
              [488, 192],
              [535, 146],
              [298, 206],
              [456, 214],
              [378, 184],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r={1.8 + (i % 3) * 0.8} fill="#1c1917" opacity="0.78" />
            ))}
          </g>

          {/* PHASE 2: Penetrant Surface Film */}
          <g
            style={{
              opacity: hasPenetrantFilm ? 1 : 0,
              transition: 'opacity 650ms ease-out',
            }}
          >
            <ellipse cx="400" cy="176" rx="225" ry="92" fill="url(#penetrantPoolGrad)" />
            <ellipse cx="415" cy="168" rx="150" ry="56" fill={poolColor} opacity="0.42" />
          </g>

          {/* PHASE 4 & 5: Matte White Developer Chalk Layer (or UV darkroom surface) */}
          <g
            style={{
              opacity: hasDeveloper ? 0.94 : 0,
              transition: 'opacity 750ms ease-out',
            }}
          >
            <rect x="80" y="55" width="640" height="260" fill="url(#developerGrad)" />
            <ellipse
              cx="400"
              cy="176"
              rx="235"
              ry="92"
              fill={isUv ? '#2e1065' : '#ffffff'}
              opacity={isUv ? 0.25 : 0.48}
            />
          </g>

          {/* Re-cut flange center bore hole cleanly above developer layer so bore stays hollow */}
          {partId === 'flange' && (
            <g>
              <ellipse
                cx="400"
                cy="176"
                rx="70"
                ry="34"
                fill="none"
                stroke={hasDeveloper && !isUv ? '#cbd5e1' : '#94a3b8'}
                strokeWidth="1.5"
              />
              <ellipse cx="400" cy="184" rx="58" ry="26" fill="#090d12" />
            </g>
          )}

          {/* PART-SPECIFIC DEFECTS: Hairline silhouette when cleaned (barely visible), then Penetrant + Blotter Bleed */}
          {partId === 'plate' && (
            <>
              <path
                d="M348,186 L374,173 L392,178 L421,161 L443,167 L468,152 M392,178 L404,191"
                fill="none"
                stroke="#0f172a"
                strokeWidth="1.3"
                strokeLinecap="round"
                style={{ opacity: phase === 'cleaned' ? 0.16 : 0, transition: 'opacity 400ms' }}
              />
              {hasDeveloper && (
                <g className="animate-bleed-halo">
                  <path
                    d="M348,186 L374,173 L392,178 L421,161 L443,167 L468,152 M392,178 L404,191"
                    fill="none"
                    stroke={bleedColor}
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#bleedBlur)"
                    opacity={isUv ? 0.85 : 0.72}
                  />
                </g>
              )}
              {hasDefectDye && (
                <path
                  key={`plate-crack-${phase === 'penetrated' ? 'anim' : 'solid'}`}
                  d="M348,186 L374,173 L392,178 L421,161 L443,167 L468,152 M392,178 L404,191"
                  fill="none"
                  stroke={dyeColor}
                  strokeWidth={hasDeveloper ? 4.4 : 3.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={phase === 'penetrated' ? 'animate-capillary' : ''}
                />
              )}
            </>
          )}

          {partId === 'cylinder' && (
            <>
              {/* Cluster of 6 weld porosities along the stepped collar fillet */}
              {[
                { cx: 486, cy: 152, r: 3.4 },
                { cx: 494, cy: 165, r: 4.1 },
                { cx: 499, cy: 179, r: 3.2 },
                { cx: 484, cy: 186, r: 3.8 },
                { cx: 503, cy: 194, r: 3.0 },
                { cx: 491, cy: 205, r: 3.6 },
              ].map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={pt.r * 0.65}
                    fill="#0f172a"
                    style={{ opacity: phase === 'cleaned' ? 0.2 : 0, transition: 'opacity 400ms' }}
                  />
                  {hasDeveloper && (
                    <circle
                      cx={pt.cx}
                      cy={pt.cy}
                      r={pt.r * 2.2}
                      fill={bleedColor}
                      filter="url(#bleedBlur)"
                      className="animate-bleed-halo"
                      opacity={isUv ? 0.85 : 0.7}
                    />
                  )}
                  {hasDefectDye && (
                    <circle
                      cx={pt.cx}
                      cy={pt.cy}
                      r={hasDeveloper ? pt.r : pt.r * 0.85}
                      fill={dyeColor}
                    />
                  )}
                </g>
              ))}
            </>
          )}

          {partId === 'flange' && (
            <>
              <path
                d="M454,162 L478,151 L497,155 L522,139"
                fill="none"
                stroke="#0f172a"
                strokeWidth="1.3"
                strokeLinecap="round"
                style={{ opacity: phase === 'cleaned' ? 0.16 : 0, transition: 'opacity 400ms' }}
              />
              {hasDeveloper && (
                <g className="animate-bleed-halo">
                  <path
                    d="M454,162 L478,151 L497,155 L522,139"
                    fill="none"
                    stroke={bleedColor}
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#bleedBlur)"
                    opacity={isUv ? 0.85 : 0.72}
                  />
                </g>
              )}
              {hasDefectDye && (
                <path
                  key={`flange-crack-${phase === 'penetrated' ? 'anim' : 'solid'}`}
                  d="M454,162 L478,151 L497,155 L522,139"
                  fill="none"
                  stroke={dyeColor}
                  strokeWidth={hasDeveloper ? 4.4 : 3.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={phase === 'penetrated' ? 'animate-capillary' : ''}
                />
              )}
            </>
          )}

          {/* Specular wipe band on Step 1 & Step 3 */}
          {(phase === 'cleaned' || phase === 'excess_removed') && (
            <g key={`wipe-${animationNonce}`} className="animate-wipe-sweep pointer-events-none">
              <rect
                x="180"
                y="65"
                width="95"
                height="220"
                rx="14"
                fill={phase === 'cleaned' ? '#38bdf8' : '#2dd4bf'}
                fillOpacity="0.24"
              />
              <line
                x1="270"
                y1="65"
                x2="270"
                y2="285"
                stroke="#ffffff"
                strokeOpacity="0.75"
                strokeWidth="3"
              />
            </g>
          )}

          {/* Optical Inspection Scan Sweep on Step 5 */}
          {isInspected && (
            <g key={`scan-${animationNonce}`} className="animate-scan-sweep pointer-events-none">
              <rect
                x="80"
                y="65"
                width="76"
                height="220"
                fill={isUv ? '#c084fc' : '#fef08a'}
                fillOpacity="0.22"
              />
              <line
                x1="118"
                y1="65"
                x2="118"
                y2="285"
                stroke={isUv ? '#c084fc' : '#fde047'}
                strokeWidth="2.5"
                strokeOpacity="0.9"
              />
            </g>
          )}
        </g>

        {/* REALISTIC GLOVED TECHNICIAN HAND OVERLAY PERFORMING EACH ACTION */}
        <TechnicianHandOverlay
          phase={phase}
          animationNonce={animationNonce}
          lightMode={lightMode}
        />

        {/* PHASE 5: Interactive Inspection Loupe & Defect Callout */}
        {isInspected && (
          <g className="pointer-events-none">
            <circle cx={loupePos.x} cy={loupePos.y} r="90" fill="url(#loupeBeamGrad)" />
            <circle
              cx={loupePos.x}
              cy={loupePos.y}
              r="54"
              fill="none"
              stroke={isUv ? '#c084fc' : '#fbbf24'}
              strokeWidth="2"
              strokeDasharray="6 4"
              opacity={isHovering ? 0.95 : 0.78}
            />

            <g transform={`translate(${defaultCenter.x}, ${defaultCenter.y})`}>
              <rect
                x="-64"
                y="-34"
                width="128"
                height="68"
                rx="8"
                fill="none"
                stroke={isUv ? '#a3e635' : '#e11d48'}
                strokeWidth="2"
              />
              <line
                x1="0"
                y1="-34"
                x2="0"
                y2="-52"
                stroke={isUv ? '#c084fc' : '#fbbf24'}
                strokeWidth="1.5"
              />
              <rect
                x="-112"
                y="-90"
                width="224"
                height="38"
                rx="7"
                fill="#090d12"
                stroke={isUv ? '#c084fc' : '#fbbf24'}
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="-73"
                textAnchor="middle"
                fill={isUv ? '#e9d5ff' : '#fef08a'}
                fontSize="11.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.05em"
              >
                {`DÉFAUT : ${partMeta.defectTitle.toUpperCase()}`}
              </text>
              <text
                x="0"
                y="-59"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {partMeta.defectMeasure}
              </text>
            </g>
          </g>
        )}
      </svg>

      {/* Canvas2D Particle Overlay */}
      <canvas
        ref={canvasRef}
        width={800}
        height={380}
        aria-hidden="true"
        className="absolute inset-0 z-20 w-full h-full pointer-events-none"
      />
    </div>
  );
}
