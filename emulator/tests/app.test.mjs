// Exercise the real event handlers with a small in-memory document.
// No test writes to learner storage or starts a server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadBank } from '../server.mjs';
import { buildFixedForm, snapshotQuestions } from '../public/engine.js';

const bank = await loadBank();
const key = 'ccarf.session.v1';
let run = 0;
async function page(t, { mode = 'exam', ids = ['S1-18'], state = {}, home = false, bankNow = bank } = {}) {
  const elements = new Map(), storage = new Map(), posts = [], timers = new Map();
  let time = Date.now(), counter = 0;
  const form = buildFixedForm(bank, ids, {seed: 9});
  if (!home) storage.set(key, JSON.stringify({
    mode, form, questions: snapshotQuestions(bank, form), answers: {}, flags: {}, struck: {}, checked: {},
    idx: 0, screen: 'exam', startedAt: time, deadline: time + 7200000, timeLimitMin: 120, ...state
  }));

  function get(id) {
    if (!elements.has(id)) {
      const classes = new Set(id === 'modal' ? ['hidden'] : []);
      elements.set(id, {
        innerHTML: '', dataset: {}, listeners: {},
        classList: {
          add: k => classes.add(k), remove: k => classes.delete(k),
          contains: k => classes.has(k), toggle: (k,v) => v ? classes.add(k) : classes.delete(k)
        },
        querySelector: get,
        addEventListener(name, fn) { this.listeners[name] = fn; },
        click(dataset = {}) {
          this.dataset = dataset;
          this.onclick?.();
          this.listeners.click?.({ currentTarget: this });
        }
      });
    }
    return elements.get(id);
  }

  const originalNow = Date.now;
  Date.now = () => time;
  t.after(() => { Date.now = originalNow; });
  const globals = {
    document: {
      getElementById: get, querySelectorAll: selector => [get(selector)],
      querySelector: selector => get(selector.replace('#modal-card ', '')),
      addEventListener: (name, fn) => get('document').addEventListener(name, fn)
    },
    window: { addEventListener() {} },
    localStorage: {
      getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k)
    },
    fetch: async (url, opts) => {
      if (opts?.method === 'POST') posts.push(JSON.parse(opts.body));
      return { ok: true, json: async () => url.endsWith('/bank') ? bankNow : [] };
    },
    setTimeout() {},
    setInterval(fn) { timers.set(++counter, fn); return counter; },
    clearInterval(id) { timers.delete(id); }
  };
  globals.window.scrollTo = () => {};
  for (const [k,v] of Object.entries(globals)) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, k);
    Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
    t.after(() => {
      if (prior) Object.defineProperty(globalThis, k, prior);
      else delete globalThis[k];
    });
  }
  await import('../public/app.js?test=' + (++run));
  await new Promise(resolve => setImmediate(resolve));
  return {
    get, posts, storage, html: () => get('app').innerHTML,
    pick: opt => get('[data-opt]').click({ opt }),
    press: key => get('document').listeners.keydown({ key, target: { tagName: 'BODY' } }),
    session: () => JSON.parse(storage.get(key) || 'null'),
    advance(ms) { time += ms; },
    tick() { for (const fn of [...timers.values()]) fn(); }
  };
}

test('Select TWO remains incomplete in practice via mouse and keyboard', async t => {
  const p = await page(t, { mode: 'practice' });
  p.pick(0);
  assert.match(p.html(), /data-check disabled/);
  p.press('Enter');
  p.get('[data-check]').click();
  assert.ok(!p.session().checked['S1-18']);
  p.get('[data-review]').click();
  assert.match(p.html(), /0 of 1 answered/);
  p.get('[data-end]').click();
  assert.match(p.get('modal-card').innerHTML, /<strong>1<\/strong> unanswered/);
  p.get('[data-x]').click();
  p.get('[data-first]').click({ first: 'unans' });
  p.pick(1);
  p.press('Enter');
  assert.equal(p.session().checked['S1-18'], true);
  p.get('[data-review]').click();
  p.get('[data-end]').click();
  p.get('[data-ok]').click();
  assert.equal(p.posts[0].correct, 1);
  assert.equal(p.posts[0].items[0].checked, true);
  assert.match(p.html(), /Practice accuracy/);
  assert.doesNotMatch(p.html(), /Simulated score/);
});

test('guide comparisons appear after scoring without hinting at answers during a mock', async t => {
  const p = await page(t, { ids: ['S1-01', 'S1-02'] });
  assert.doesNotMatch(p.html(), /guide example|estimated difficulty/i);
  const q = p.session().questions['S1-01'];
  p.pick(q.options.findIndex(o => o.correct));
  p.get('[data-review]').click();
  assert.doesNotMatch(p.html(), /guide example|estimated difficulty/i);
  p.get('[data-end]').click();
  p.get('[data-ok]').click();
  p.get('[data-ok]').click();
  assert.equal(p.posts[0].items[0].guideSample, 1);
  assert.equal(p.posts[0].items[0].difficulty, q.difficulty);
  assert.equal(p.posts[0].items[1].guideSample, undefined);
  assert.match(p.html(), /First attempts 1\/2 \(similar to guide examples 1\/1 · other cases 0\/1\)/);
  p.get('[data-answers]').click();
  assert.match(p.html(), /Similar decision to public guide example 1/);
  p.get('[data-home]').click();
  p.get('[data-go]').click({go: 'history'});
  assert.match(p.html(), /First-attempt accuracy by estimated difficulty/);
});

test('expiry closes pending confirmation and stale click cannot submit again', async t => {
  const p = await page(t, { state: { screen: 'review' } });
  p.get('[data-end]').click();
  p.get('[data-ok]').click();
  assert.match(p.get('modal-card').innerHTML, /Are you sure/);
  p.advance(7200000);
  p.tick();
  assert.ok(p.get('modal').classList.contains('hidden'));
  p.get('[data-ok]').click();
  assert.equal(p.posts.length, 1);
  assert.equal(p.posts[0].timeUp, true);
  assert.equal(p.session(), null);
});

test('a late selection cannot change a timed-out answer sheet', async t => {
  const p = await page(t);
  p.advance(7200100);
  p.pick(0);
  assert.deepEqual(p.posts[0].items[0].selected, []);
  assert.equal(p.posts[0].durationSec, 7200);
});

test('resuming hours later caps the duration at the deadline', async t => {
  const p = await page(t, { state: { startedAt: Date.now()-10800000, deadline: Date.now()-3600000 } });
  assert.equal(p.posts[0].durationSec, 7200);
  assert.equal(p.posts[0].timeUp, true);
});

test('reviewing flagged items skips unflagged ones in both directions', async t => {
  const p = await page(t, { ids: ['S1-01','S1-02','S1-03'], state: {
    screen: 'review', flags: { 'S1-01': true, 'S1-03': true }
  } });
  p.get('[data-first]').click({first:'flag'});
  p.press('n');
  assert.equal(p.session().idx, 2);
  p.press('p');
  assert.equal(p.session().idx, 0);
});

test('active timing excludes review, hidden tabs and feedback', async t => {
  const p = await page(t, { mode: 'practice', ids: ['S1-01'] });
  const visibility = p.get('document').listeners.visibilitychange;
  p.advance(3000);
  document.hidden = true; visibility();
  p.advance(8000);
  document.hidden = false; visibility();
  p.advance(2000);
  p.pick(1);
  p.press('Enter');
  p.advance(4000);
  p.get('[data-review]').click();
  p.advance(6000);
  p.get('[data-end]').click();
  p.get('[data-ok]').click();
  assert.equal(p.posts[0].items[0].elapsedSec, 5);
  assert.deepEqual(p.posts[0].items[0].mistakes, ['Prompt alone']);
});

test('practice and reserved exam use disjoint questions until the exam is submitted', async t => {
  const p = await page(t, { home: true });
  p.get('[data-reserve]').click();
  const reserved = JSON.parse(p.storage.get('ccarf.reserved.v1'));
  const protectedIds = new Set(reserved.form.items.map(i => i.id));
  assert.equal(protectedIds.size, 60);
  p.get('pn').value = '60';
  p.get('[data-start]').click({ start:'practice' });
  assert.ok(p.session().form.items.every(i => !protectedIds.has(i.id)));
  p.get('[data-review]').click();
  p.get('[data-end]').click();
  p.get('[data-ok]').click();
  p.get('[data-home]').click();
  p.get('[data-start]').click({ start:'exam' });
  assert.deepEqual(p.session().form, reserved.form);
  p.get('[data-accept]').click();
  p.advance(7200000); p.tick();
  assert.equal(p.storage.has('ccarf.reserved.v1'), false);
  assert.ok(p.posts[1].items.every(i => i.first));
});

test('a removed choice in a legacy session offers discard and never renders stale options', async t => {
  const bankNow = { ...bank, questions: bank.questions.map(q =>
    q.id === 'S1-18' ? { ...q, options:q.options.slice(0,4) } : q) };
  const p = await page(t, { bankNow, state: {questions: undefined} });
  assert.match(p.get('modal-card').innerHTML, /Cannot reopen.*S1-18/);
  p.get('[data-ok]').click();
  assert.equal(p.session(), null);
  assert.equal(p.posts.length, 0);
});
