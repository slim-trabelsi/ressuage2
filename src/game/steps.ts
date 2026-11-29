export type StepId =
  | 'cleaning'
  | 'penetrant'
  | 'excess_removal'
  | 'developer'
  | 'inspection';

export type WorkpiecePhase =
  | 'initial'
  | 'cleaned'
  | 'penetrated'
  | 'excess_removed'
  | 'revealed'
  | 'inspected';

export type PartId = 'plate' | 'cylinder' | 'flange';
export type InspectionLight = 'white' | 'uv';
export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface WorkpiecePart {
  id: PartId;
  index: number;
  name: string;
  shortLabel: string;
  material: string;
  defectTitle: string;
  defectDetail: string;
  defectMeasure: string;
}

export const WORKPIECE_PARTS: readonly WorkpiecePart[] = [
  {
    id: 'plate',
    index: 1,
    name: 'Plaque usinée',
    shortLabel: 'Plaque',
    material: 'Acier inoxydable 316L',
    defectTitle: 'Fissure de fatigue',
    defectDetail: 'Ligne continue débouchante en zone de contrainte',
    defectMeasure: 'Longueur : 14,2 mm',
  },
  {
    id: 'cylinder',
    index: 2,
    name: 'Arbre cylindrique',
    shortLabel: 'Cylindre',
    material: 'Alliage Titane Ti-6Al-4V',
    defectTitle: 'Porosités en grappe',
    defectDetail: 'Points alignés le long du congé de raccordement',
    defectMeasure: '6 cavités · Ø 0,6–1,4 mm',
  },
  {
    id: 'flange',
    index: 3,
    name: 'Bride circulaire',
    shortLabel: 'Bride',
    material: 'Aluminium aéronautique 7075',
    defectTitle: 'Crique radiale',
    defectDetail: 'Amorçage de rupture depuis l’alésage central',
    defectMeasure: 'Longueur : 9,8 mm',
  },
] as const;

export function getPartById(partId: PartId): WorkpiecePart {
  return WORKPIECE_PARTS.find((p) => p.id === partId) ?? WORKPIECE_PARTS[0];
}

export interface StepDefinition {
  id: StepId;
  order: number;
  title: string;
  railTitle: string;
  shortSubtitle: string;
  stageTagline: string;
  phaseAfter: WorkpiecePhase;
  accentHex: string;
}

export const OFFICIAL_STEPS: readonly StepDefinition[] = [
  {
    id: 'cleaning',
    order: 1,
    title: 'Nettoyage préalable',
    railTitle: 'Nettoyage',
    shortSubtitle: 'Dégraissage de surface',
    stageTagline: 'Dégraissage solvant et essuyage : surface propre et sèche',
    phaseAfter: 'cleaned',
    accentHex: '#38BDF8',
  },
  {
    id: 'penetrant',
    order: 2,
    title: 'Pénétration',
    railTitle: 'Pénétrant',
    shortSubtitle: 'Application du pénétrant',
    stageTagline: 'Pulvérisation et infiltration par capillarité (10–20 min)',
    phaseAfter: 'penetrated',
    accentHex: '#F43F5E',
  },
  {
    id: 'excess_removal',
    order: 3,
    title: "Élimination de l'excès",
    railTitle: 'Excès',
    shortSubtitle: 'Rinçage de surface',
    stageTagline: 'Essuyage contrôlé sans vider le défaut',
    phaseAfter: 'excess_removed',
    accentHex: '#2DD4BF',
  },
  {
    id: 'developer',
    order: 4,
    title: 'Révélation',
    railTitle: 'Révélateur',
    shortSubtitle: 'Révélateur · Effet buvard',
    stageTagline: 'Poudre blanche : remontée capillaire du défaut',
    phaseAfter: 'revealed',
    accentHex: '#E2E8F0',
  },
  {
    id: 'inspection',
    order: 5,
    title: 'Inspection / Lecture',
    railTitle: 'Lecture',
    shortSubtitle: 'Visualisation du défaut',
    stageTagline: 'Examen optique et caractérisation de l’indication',
    phaseAfter: 'inspected',
    accentHex: '#FBBF24',
  },
] as const;

export interface GameSnapshot {
  screen: ScreenMode;
  partId: PartId;
  lightMode: InspectionLight;
  currentStepIndex: number; // 0..5 (5 = all complete)
  completedStepIds: StepId[];
  workpiecePhase: WorkpiecePhase;
  deckOrder: StepDefinition[];
  attempts: number;
  mistakes: number;
  startedAtMs: number | null;
  completedAtMs: number | null;
}

export interface ChoiceResult {
  isCorrect: boolean;
  expectedStepId: StepId | null;
  nextState: GameSnapshot;
  completedStep: StepDefinition | null;
}

/**
 * Returns a shuffled copy of OFFICIAL_STEPS that is guaranteed not to be
 * in exact ascending 1..5 order (so the audience cannot read answers left-to-right).
 */
export function shuffleDeck(
  steps: readonly StepDefinition[] = OFFICIAL_STEPS,
  rng: () => number = Math.random
): StepDefinition[] {
  const copy = [...steps];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  const isSorted = copy.every((s, idx) => s.order === idx + 1);
  if (isSorted && copy.length > 1) {
    const first = copy[0];
    copy[0] = copy[copy.length - 1];
    copy[copy.length - 1] = first;
  }
  return copy;
}

export function createInitialGame(
  autoStart = false,
  nowMs = Date.now(),
  rng: () => number = Math.random,
  partId: PartId = 'plate',
  lightMode: InspectionLight = 'white'
): GameSnapshot {
  return {
    screen: autoStart ? 'playing' : 'title',
    partId,
    lightMode,
    currentStepIndex: 0,
    completedStepIds: [],
    workpiecePhase: 'initial',
    deckOrder: shuffleDeck(OFFICIAL_STEPS, rng),
    attempts: 0,
    mistakes: 0,
    startedAtMs: autoStart ? nowMs : null,
    completedAtMs: null,
  };
}

export function startGame(state: GameSnapshot, nowMs = Date.now()): GameSnapshot {
  return {
    ...state,
    screen: 'playing',
    startedAtMs: state.startedAtMs ?? nowMs,
  };
}

export function selectWorkpiecePart(
  state: GameSnapshot,
  partId: PartId,
  nowMs = Date.now(),
  rng: () => number = Math.random
): GameSnapshot {
  return createInitialGame(
    state.screen !== 'title',
    nowMs,
    rng,
    partId,
    state.lightMode
  );
}

export function setInspectionLight(
  state: GameSnapshot,
  lightMode: InspectionLight
): GameSnapshot {
  return {
    ...state,
    lightMode,
  };
}

export function evaluateStepChoice(
  state: GameSnapshot,
  chosenId: StepId,
  nowMs = Date.now()
): ChoiceResult {
  if (state.screen !== 'playing' || state.currentStepIndex >= OFFICIAL_STEPS.length) {
    return {
      isCorrect: false,
      expectedStepId: null,
      nextState: state,
      completedStep: null,
    };
  }

  if (state.completedStepIds.includes(chosenId)) {
    return {
      isCorrect: false,
      expectedStepId: OFFICIAL_STEPS[state.currentStepIndex].id,
      nextState: state,
      completedStep: null,
    };
  }

  const expected = OFFICIAL_STEPS[state.currentStepIndex];

  if (chosenId !== expected.id) {
    return {
      isCorrect: false,
      expectedStepId: expected.id,
      completedStep: null,
      nextState: {
        ...state,
        attempts: state.attempts + 1,
        mistakes: state.mistakes + 1,
      },
    };
  }

  const nextIndex = state.currentStepIndex + 1;
  const isFinished = nextIndex >= OFFICIAL_STEPS.length;

  return {
    isCorrect: true,
    expectedStepId: expected.id,
    completedStep: expected,
    nextState: {
      ...state,
      currentStepIndex: nextIndex,
      completedStepIds: [...state.completedStepIds, expected.id],
      workpiecePhase: expected.phaseAfter,
      attempts: state.attempts + 1,
      completedAtMs: isFinished ? nowMs : state.completedAtMs,
    },
  };
}

export function computeAccuracyPercent(attempts: number, mistakes: number): number {
  if (attempts <= 0) return 100;
  const correct = Math.max(0, attempts - mistakes);
  return Math.round((correct / attempts) * 100);
}

export function formatElapsedSeconds(
  startedAtMs: number | null,
  completedAtMs: number | null
): string {
  if (startedAtMs === null || completedAtMs === null) return '0s';
  const totalSec = Math.max(1, Math.round((completedAtMs - startedAtMs) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
}
