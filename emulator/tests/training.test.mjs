import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadBank } from '../server.mjs';
import { buildExam, buildFixedForm, domainTargets, isComplete, score, snapshotQuestions } from '../public/engine.js';
import { adaptiveForm, availableBank, incompatibleItem, progress, questionRevision, reserveForm, reviewQueue } from '../public/training.js';

const bank = await loadBank();
const byId = Object.fromEntries(bank.questions.map(q => [q.id, q]));
const ids = form => form.items.map(i => i.id);

test('a reservation is reproducible, unseen, balanced and excluded from drills', () => {
  const prior = [{ items: buildExam(bank, { seed: 1, totalItems: 15 }).items }];
  const form = reserveForm(bank, prior, 40);
  assert.deepEqual(form, reserveForm(bank, prior, 40));
  assert.equal(new Set(ids(form)).size, 60);
  assert.ok(prior[0].items.every(i => !ids(form).includes(i.id)));
  for (const [d, n] of Object.entries(domainTargets(60))) {
    assert.equal(form.items.filter(i => byId[i.id].domain === d).length, n);
  }
  const pool = availableBank(bank, { form });
  assert.equal(pool.questions.length, bank.questions.length - 60);
  for (const opts of [{}, { domainIds: ['D2'] }, { scenarioIds: ['S2'] }]) {
    const practice = buildExam(pool, { ...opts, seed: 5, totalItems: 60 });
    assert.ok(ids(practice).every(id => !ids(form).includes(id)));
  }
  assert.equal(reserveForm(bank, [{ items: bank.questions }], 1), null);
});

test('one question per family when an equivalent alternative is available', () => {
  for (let seed = 0; seed < 100; seed++) {
    const form = buildExam(bank, { seed });
    const qs = ids(form).map(id => byId[id]);
    const used = new Set(qs);
    const families = new Set(qs.map(q => q.family).filter(Boolean));
    assert.ok(qs.some(q => q.select === 2));
    for (const q of qs.filter(q => q.family && qs.some(x => q !== x && x.family === q.family))) {
      assert.ok(!bank.questions.some(x => x.scenario === q.scenario && x.domain === q.domain &&
        !used.has(x) && !families.has(x.family)), q.id + ' can be replaced');
    }
  }
});

test('partial multiple responses stay in the review queue until complete', () => {
  const form = buildFixedForm(bank, ['S1-18','S2-01','S1-15']);
  const session = { form, questions: snapshotQuestions(bank, form),
    flags: { 'S1-18': true, 'S1-15': true }, answers: { 'S1-18': [0], 'S2-01': [1] } };
  assert.deepEqual(reviewQueue(session, 'unans'), [0,2]);
  assert.deepEqual(reviewQueue(session, 'flag'), [0,2]);
  assert.equal(score(bank, form, session.answers).results[0].answered, false);
  assert.equal(isComplete(byId['S1-18'], []), false);
  session.answers['S1-18'].push(1);
  assert.deepEqual(reviewQueue(session, 'unans'), [2]);
  session.answers['S1-18'].pop();
  assert.deepEqual(reviewQueue(session, 'unans'), [0,2]);
});

test('legacy saves reject stale choices and missing questions, snapshots stay independent', () => {
  const id = 'S1-18', original = byId[id];
  const session = { form: buildFixedForm(bank, [id]), idx: 0 };
  assert.equal(incompatibleItem(session, byId), null);
  const shorter = { [id]: { ...original, options: original.options.slice(0,4) } };
  assert.equal(incompatibleItem(session, shorter), id);
  assert.equal(incompatibleItem(session, {}), id);
  assert.equal(incompatibleItem({ ...session, answers: { [id]: [0,0] } }, byId), id);
  assert.equal(incompatibleItem({ ...session, struck: { [id]: [5] } }, byId), id);
  session.questions = snapshotQuestions(bank, session.form);
  assert.equal(incompatibleItem(session, shorter), null);
  assert.equal(incompatibleItem(session, {}), null);
  assert.notEqual(questionRevision(original), questionRevision(shorter[id]));
});

test('adaptive practice uses other cases on weak tasks and respects recovered misses', () => {
  const history = [{ items: [{ id: 'S1-05', ok: false }, { id: 'S1-15', ok: true }] }];
  const form = adaptiveForm(bank, history, 9);
  const first = byId[form.items[0].id];
  const missed = byId['S1-05'];
  assert.ok(!history[0].items.some(item => item.id === first.id));
  assert.notEqual(first.scenario, missed.scenario);
  assert.notEqual(first.family, missed.family);
  for (const id of ids(form)) {
    assert.equal(byId[id].task, '2.2');
    assert.notEqual(id, 'S1-05');
  }
  history.push({ items: [{ id: 'S1-05', ok: true }] });
  assert.equal(adaptiveForm(bank, history, 9).items.length, 0);
});

test('legacy history counts as exposure without fabricating timing or mistake tags', () => {
  const stats = progress([{ items: [{ id: 'S1-05', ok: false }] }, { items: [
    { id: 'S1-05', ok: true, checked: true, elapsedSec: 8, answered: true, task: '2.2' },
    { id: 'S1-01', ok: false, elapsedSec: 22, answered: true, task: '1.4', mistakes: ['Prompt alone'] }
  ] }], byId);
  assert.deepEqual(stats.first, { total: 2, correct: 0 });
  assert.deepEqual(stats.levels, {});
  assert.deepEqual(stats.repeats, { total: 1, correct: 1 });
  assert.deepEqual(stats.domains.D2, { total: 1, correct: 0 });
  assert.deepEqual(stats.timing, { '1.4': { seconds: 22, count: 1 }, '2.2': { seconds: 8, count: 1 } });
  assert.deepEqual(stats.mistakes, [['Prompt alone', 1]]);
});

test('difficulty reports use first encounters and retain the original editorial estimate', () => {
  const stats = progress([{ items: [
    { id: 'S1-05', ok: false, difficulty: 'applied' },
    { id: 'S1-01', ok: false }
  ] }, { items: [
    { id: 'S1-05', ok: true, difficulty: 'demanding' },
    { id: 'S1-01', ok: true, difficulty: 'applied' },
    { id: 'S1-02', ok: true, difficulty: 'straightforward' }
  ] }], byId);
  assert.deepEqual(stats.levels, {
    applied: { correct: 0, total: 1 }, straightforward: { correct: 1, total: 1 }
  });
});

test('attempted errors take priority over skipped questions in adaptive practice', () => {
  const history = [{ items: [
    { id: 'S1-05', ok: false, answered: true, selected: [0] },
    { id: 'S1-03', ok: false, answered: false, selected: [] }
  ] }];
  assert.equal(byId[adaptiveForm(bank, history, 4, 1).items[0].id].task, '2.2');
});
