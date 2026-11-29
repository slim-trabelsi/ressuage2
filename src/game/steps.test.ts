import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OFFICIAL_STEPS,
  WORKPIECE_PARTS,
  createInitialGame,
  startGame,
  selectWorkpiecePart,
  setInspectionLight,
  evaluateStepChoice,
  shuffleDeck,
  computeAccuracyPercent,
  formatElapsedSeconds,
  getPartById,
} from './steps';

test('OFFICIAL_STEPS enforces the 5 canonical dye penetrant inspection steps', () => {
  assert.equal(OFFICIAL_STEPS.length, 5);
  assert.deepEqual(
    OFFICIAL_STEPS.map((s) => s.id),
    ['cleaning', 'penetrant', 'excess_removal', 'developer', 'inspection']
  );
  assert.deepEqual(
    OFFICIAL_STEPS.map((s) => s.phaseAfter),
    ['cleaned', 'penetrated', 'excess_removed', 'revealed', 'inspected']
  );
});

test('WORKPIECE_PARTS defines 3 distinct parts with unique defect profiles', () => {
  assert.equal(WORKPIECE_PARTS.length, 3);
  assert.deepEqual(
    WORKPIECE_PARTS.map((p) => p.id),
    ['plate', 'cylinder', 'flange']
  );
  const titles = new Set(WORKPIECE_PARTS.map((p) => p.defectTitle));
  assert.equal(titles.size, 3);
  assert.equal(getPartById('cylinder').defectTitle, 'Porosités en grappe');
  assert.equal(getPartById('flange').defectTitle, 'Crique radiale');
});

test('shuffleDeck never returns the trivial 1-2-3-4-5 sequence', () => {
  const shuffled = shuffleDeck(OFFICIAL_STEPS, () => 0.99);
  const isAscending = shuffled.every((s, i) => s.order === i + 1);
  assert.equal(isAscending, false);
  assert.equal(shuffled.length, 5);
});

test('selectWorkpiecePart resets progress, switches part, and reshuffles deck', () => {
  let state = createInitialGame(true, 1000, () => 0.2, 'plate');
  state = evaluateStepChoice(state, 'cleaning', 2000).nextState;
  assert.equal(state.currentStepIndex, 1);

  state = selectWorkpiecePart(state, 'cylinder', 3000, () => 0.7);
  assert.equal(state.partId, 'cylinder');
  assert.equal(state.currentStepIndex, 0);
  assert.equal(state.workpiecePhase, 'initial');
  assert.equal(state.completedStepIds.length, 0);
  assert.equal(state.screen, 'playing');
});

test('setInspectionLight toggles between white and uv modes', () => {
  let state = createInitialGame(true, 1000);
  assert.equal(state.lightMode, 'white');
  state = setInspectionLight(state, 'uv');
  assert.equal(state.lightMode, 'uv');
});

test('wrong choices keep workpiece phase unchanged and increment mistakes', () => {
  let state = createInitialGame(true, 1000, () => 0.42);
  const wrong = evaluateStepChoice(state, 'developer', 1500);
  assert.equal(wrong.isCorrect, false);
  assert.equal(wrong.expectedStepId, 'cleaning');
  assert.equal(wrong.nextState.workpiecePhase, 'initial');
  assert.equal(wrong.nextState.currentStepIndex, 0);
  assert.equal(wrong.nextState.mistakes, 1);
});

test('full 5-step correct progression unlocks phases in sequence and computes metrics', () => {
  let state = createInitialGame(false, 0, () => 0.3, 'flange');
  state = startGame(state, 10_000);
  state = evaluateStepChoice(state, 'penetrant', 11_000).nextState;

  const expectedSequence = [
    'cleaning',
    'penetrant',
    'excess_removal',
    'developer',
    'inspection',
  ] as const;

  for (let i = 0; i < expectedSequence.length; i++) {
    const res = evaluateStepChoice(state, expectedSequence[i], 12_000 + i * 2000);
    assert.equal(res.isCorrect, true);
    state = res.nextState;
    assert.equal(state.workpiecePhase, OFFICIAL_STEPS[i].phaseAfter);
  }

  assert.equal(state.partId, 'flange');
  assert.equal(state.completedStepIds.length, 5);
  assert.equal(computeAccuracyPercent(state.attempts, state.mistakes), 83);
  assert.equal(formatElapsedSeconds(state.startedAtMs, state.completedAtMs), '10s');
});
