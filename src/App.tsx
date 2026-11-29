import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  InspectionLight,
  OFFICIAL_STEPS,
  PartId,
  StepId,
  WORKPIECE_PARTS,
  computeAccuracyPercent,
  createInitialGame,
  evaluateStepChoice,
  formatElapsedSeconds,
  getPartById,
  selectWorkpiecePart,
  setInspectionLight,
  startGame,
} from './game/steps';
import { ActionDeck } from './components/ActionDeck';
import { PartSelectorBar } from './components/PartSelectorBar';
import { StepProgressRail } from './components/StepProgressRail';
import { WorkpieceStage } from './components/WorkpieceStage';
import { playErrorFx, playStepFx } from './utils/soundFx';
import { downloadStandaloneHtmlFile } from './utils/exportStandaloneHtml';

function isAutoStartRequested(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [game, setGame] = useState(() => createInitialGame(isAutoStartRequested()));
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [shakingCardId, setShakingCardId] = useState<StepId | null>(null);
  const [justValidatedId, setJustValidatedId] = useState<StepId | null>(null);
  const [animationNonce, setAnimationNonce] = useState(0);
  const [errorFlashNonce, setErrorFlashNonce] = useState(0);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'neutral' | 'error' | 'success';
    text: string;
  }>({
    type: 'neutral',
    text: 'Demandez au public la première opération du protocole.',
  });

  const shakeTimerRef = useRef<number | null>(null);
  const validTimerRef = useRef<number | null>(null);
  const victoryTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.body.dataset.state = game.screen;
  }, [game.screen]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (validTimerRef.current) window.clearTimeout(validTimerRef.current);
      if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const clearPendingTimers = useCallback(() => {
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    if (validTimerRef.current) window.clearTimeout(validTimerRef.current);
    if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
  }, []);

  const handleStart = useCallback(() => {
    setGame((prev) => startGame(prev));
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const handleReset = useCallback(() => {
    clearPendingTimers();
    setShakingCardId(null);
    setJustValidatedId(null);
    setAnimationNonce(0);
    setErrorFlashNonce(0);
    setFeedbackBanner({
      type: 'neutral',
      text: 'Demandez au public la première opération du protocole.',
    });
    setGame((prev) =>
      createInitialGame(true, Date.now(), Math.random, prev.partId, prev.lightMode)
    );
  }, [clearPendingTimers]);

  const handleSelectPart = useCallback(
    (partId: PartId) => {
      clearPendingTimers();
      setShakingCardId(null);
      setJustValidatedId(null);
      setAnimationNonce(0);
      setErrorFlashNonce(0);
      setFeedbackBanner({
        type: 'neutral',
        text: 'Nouvelle pièce chargée : quelle est la première étape ?',
      });
      setGame((prev) => selectWorkpiecePart(prev, partId));
    },
    [clearPendingTimers]
  );

  const handleNextPart = useCallback(() => {
    const currentIdx = WORKPIECE_PARTS.findIndex((p) => p.id === game.partId);
    const nextPart = WORKPIECE_PARTS[(currentIdx + 1) % WORKPIECE_PARTS.length];
    handleSelectPart(nextPart.id);
  }, [game.partId, handleSelectPart]);

  const handleToggleLight = useCallback((mode: InspectionLight) => {
    setGame((prev) => setInspectionLight(prev, mode));
  }, []);

  const handleSelectStep = useCallback(
    (stepId: StepId) => {
      setGame((prev) => {
        const result = evaluateStepChoice(prev, stepId);

        if (!result.isCorrect) {
          if (prev.completedStepIds.includes(stepId) || prev.screen !== 'playing') {
            return prev;
          }

          playErrorFx(muted);
          setShakingCardId(stepId);
          setErrorFlashNonce((n) => n + 1);
          setFeedbackBanner({
            type: 'error',
            text: 'Oups, pas tout de suite ! Essayez une autre étape.',
          });

          if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
          shakeTimerRef.current = window.setTimeout(() => {
            setShakingCardId(null);
          }, 520);

          return result.nextState;
        }

        const completedStep = result.completedStep!;
        const stepIdx = completedStep.order - 1;
        playStepFx(stepIdx, muted);

        setJustValidatedId(completedStep.id);
        setAnimationNonce((n) => n + 1);
        setFeedbackBanner({
          type: 'success',
          text: `${completedStep.order}. ${completedStep.title} — ${completedStep.stageTagline}`,
        });

        if (validTimerRef.current) window.clearTimeout(validTimerRef.current);
        validTimerRef.current = window.setTimeout(() => {
          setJustValidatedId(null);
        }, 650);

        if (result.nextState.currentStepIndex >= OFFICIAL_STEPS.length) {
          if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
          victoryTimerRef.current = window.setTimeout(() => {
            setGame((curr) =>
              curr.currentStepIndex >= OFFICIAL_STEPS.length
                ? { ...curr, screen: 'gameover' }
                : curr
            );
          }, 2200);
        }

        return result.nextState;
      });
    },
    [muted]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (game.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStart();
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        setMuted((v) => !v);
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        if (game.screen !== 'title') {
          handleReset();
        }
        return;
      }

      if (game.screen === 'playing' && ['1', '2', '3', '4', '5'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const card = game.deckOrder[idx];
        if (card) {
          handleSelectStep(card.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game.screen, game.deckOrder, handleStart, handleReset, handleSelectStep]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const activePart = getPartById(game.partId);
  const accuracy = computeAccuracyPercent(game.attempts, game.mistakes);
  const elapsed = formatElapsedSeconds(game.startedAtMs, game.completedAtMs);

  return (
    <div className="min-h-screen w-full bg-[#090d12] text-slate-100 flex flex-col justify-between px-4 sm:px-6 lg:px-8 py-4">
      {/* Compact Presenter Utility Bar */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap">
            Ressuage CND
          </span>
          <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="text-xs sm:text-sm text-slate-400 hidden sm:inline truncate">
            3 pièces · Gestes techniques animés
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={downloadStandaloneHtmlFile}
            title="Télécharger un fichier HTML autonome pour votre présentation"
            aria-label="Exporter HTML autonome"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-800 bg-[#121822] text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">HTML autonome</span>
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-800 bg-[#121822] text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Quitter le plein écran' : 'Mode plein écran'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-800 bg-[#121822] text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {game.screen !== 'title' && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Réinitialiser la simulation"
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-slate-800 bg-[#121822] text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Réinitialiser</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center gap-3.5 sm:gap-4 my-2.5">
        {game.screen === 'title' ? (
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-5 py-2">
            <div className="text-center max-w-2xl space-y-2">
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white text-balance">
                Les 5 étapes du ressuage
              </h1>
              <p className="text-base sm:text-lg text-slate-400">
                3 pièces industrielles · Défauts cachés à révéler en direct
              </p>
            </div>

            <WorkpieceStage
              partId={game.partId}
              phase="initial"
              lightMode={game.lightMode}
              animationNonce={0}
              errorFlashNonce={0}
              isPlaying={false}
            />

            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={handleStart}
                className="px-8 py-4 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-[0.99] text-white font-display font-bold text-lg tracking-tight shadow-[0_12px_32px_-8px_rgba(225,29,72,0.55)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 whitespace-nowrap"
              >
                Lancer la simulation
              </button>
              <p className="text-xs text-slate-500">
                Entrée ou Espace pour démarrer · Touches 1–5 pendant le jeu
              </p>
            </div>
          </div>
        ) : (
          <>
            <PartSelectorBar
              activePartId={game.partId}
              lightMode={game.lightMode}
              onSelectPart={handleSelectPart}
              onToggleLight={handleToggleLight}
            />

            <StepProgressRail
              completedStepIds={game.completedStepIds}
              currentStepIndex={game.currentStepIndex}
            />

            <div className="text-center space-y-1 px-2">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {game.currentStepIndex >= OFFICIAL_STEPS.length
                  ? `Défaut révélé : ${activePart.defectTitle}`
                  : 'Quelle est l’étape suivante ?'}
              </h1>

              <p
                role="status"
                aria-live="polite"
                className={`text-sm sm:text-base font-medium transition-colors duration-200 min-h-[24px] ${
                  feedbackBanner.type === 'error'
                    ? 'text-rose-400 font-semibold'
                    : feedbackBanner.type === 'success'
                    ? 'text-emerald-400 font-semibold'
                    : 'text-slate-400'
                }`}
              >
                {feedbackBanner.text}
              </p>
            </div>

            <WorkpieceStage
              partId={game.partId}
              phase={game.workpiecePhase}
              lightMode={game.lightMode}
              animationNonce={animationNonce}
              errorFlashNonce={errorFlashNonce}
              isPlaying={game.screen === 'playing'}
            />

            <ActionDeck
              deck={game.deckOrder}
              completedStepIds={game.completedStepIds}
              shakingCardId={shakingCardId}
              justValidatedId={justValidatedId}
              disabled={game.screen !== 'playing'}
              onSelectStep={handleSelectStep}
            />
          </>
        )}
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="w-full max-w-5xl mx-auto text-center text-xs text-slate-600 pt-1">
        <span>Touches 1–5 pour sélectionner</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>M pour le son</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>R pour recommencer</span>
      </footer>

      {/* Victory Summary Modal */}
      {game.screen === 'gameover' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-700/90 bg-[#101722] p-7 text-center shadow-2xl">
            <p className="font-mono-tabular text-xs font-bold tracking-widest text-amber-400 mb-1.5">
              DÉFAUT DÉTECTÉ · {activePart.name.toUpperCase()}
            </p>
            <h2
              id="victory-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight"
            >
              {activePart.defectTitle}
            </h2>
            <p className="text-sm text-slate-400 mt-1.5">
              {activePart.defectDetail} · {activePart.defectMeasure}
            </p>

            <div className="grid grid-cols-3 gap-3 my-6">
              <div className="rounded-xl border border-slate-800 bg-[#090d12] p-3">
                <div className="font-mono-tabular text-xl font-bold text-emerald-400">
                  {accuracy}%
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Précision</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090d12] p-3">
                <div className="font-mono-tabular text-xl font-bold text-slate-100">
                  {game.mistakes}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Erreurs</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090d12] p-3">
                <div className="font-mono-tabular text-xl font-bold text-sky-400">
                  {elapsed}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Durée</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={handleNextPart}
                className="flex-1 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap"
              >
                Pièce suivante
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-3 rounded-xl border border-slate-700 hover:border-slate-500 bg-slate-900 text-slate-200 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Rejouer
              </button>
              <button
                type="button"
                onClick={() => setGame((g) => ({ ...g, screen: 'playing' }))}
                className="px-4 py-3 rounded-xl border border-slate-800 hover:border-slate-600 bg-[#090d12] text-slate-300 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Observer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
