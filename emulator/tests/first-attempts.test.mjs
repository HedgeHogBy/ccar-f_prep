import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstAttempts } from '../scripts/first-attempts.mjs';
import { questionRevision } from '../public/training.js';

const single = { id: 'one', stem: 'Pick one', options: [
  { text: 'a', correct: true }, { text: 'b' }, { text: 'c' },
] };
const pair = { id: 'two', select: 2, stem: 'Pick two', options: [
  ...single.options, { text: 'd', correct: true },
] };
const answer = (q, selected, ok, elapsedSec) => ({
  id: q.id, revision: questionRevision(q), selected, ok, elapsedSec,
  answered: selected.length === (q.select ?? 1),
});

test('first encounters are per learner, with separate formats, omissions and tied distractors', () => {
  const report = firstAttempts([single, pair], [
    [{ items: [answer(single, [1], false, 12), answer(pair, [1], false, 9)] },
      { items: [answer(pair, [0, 3], true, 4)] }],
    [{ items: [answer(single, [0], true, 0), answer(pair, [1, 2], false, 18)] }],
  ]);
  assert.deepEqual(report.formats, [
    { select: 1, answered: 2, incomplete: 0, correct: 1, accuracy: 0.5, medianSeconds: 6 },
    { select: 2, answered: 1, incomplete: 1, correct: 0, accuracy: 0, medianSeconds: 18 },
  ]);
  assert.deepEqual(report.results[0].mostChosenWrong, [{ text: 'b', count: 1 }]);
  assert.deepEqual(report.results[1].mostChosenWrong, [{ text: 'b', count: 1 }, { text: 'c', count: 1 }]);
});

test('legacy and revised questions establish prior exposure without mixing answer keys', () => {
  const current = answer(single, [0], true, 12);
  const report = firstAttempts([single], [
    [{ items: [{ id: single.id }] }, { items: [current] }],
    [{ items: [{ ...current, revision: 'previous' }] }, { items: [current] }],
    [{ items: [{ ...current, first: false }] }],
  ]);
  assert.deepEqual(report.excluded, { repeats: 3, outdated: 2 });
  assert.deepEqual(report.results, []);
  assert.equal(report.formats[0].accuracy, null);
  assert.equal(report.formats[0].medianSeconds, null);
});
