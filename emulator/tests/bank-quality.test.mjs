// Guards against "test-wiseness" cues that let you pass without knowing the material.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadBank } from '../server.mjs';
import { styleAudit } from '../scripts/style-audit.mjs';
import { mistakeTips } from '../public/training.js';

const { questions } = await loadBank();
test('closely related decisions stay grouped for mock selection', () => {
  const byId = new Map(questions.map(q => [q.id, q]));
  for (const [a, b] of [
    ['S1-27', 'S1-49'], ['S2-08', 'S2-37'], ['S1-50', 'S6-12'], ['S1-15', 'S5-23'],
    ['S2-27', 'S4-19'], ['S2-20', 'S4-07'], ['S2-04', 'S6-25'], ['S2-14', 'S5-33'],
    ['S5-03', 'S5-38'], ['S5-06', 'S5-36'],
  ]) {
    assert.ok(byId.get(a)?.family, a);
    assert.equal(byId.get(a).family, byId.get(b)?.family, a + ' and ' + b);
  }
});

test('a shared two-word opening never singles out just the two correct options', () => {
  const opening = o => o.text.toLowerCase().split(/\s+/).slice(0, 2).join(' ');
  for (const q of questions.filter(q => q.select === 2)) {
    const [a, b] = q.options.filter(o => o.correct).map(opening);
    if (a === b) assert.ok(q.options.some(o => !o.correct && opening(o) === a),
      q.id + ' gives the pair a unique opening: ' + a);
  }
});

test('questions have distinct stems and answer sets across the bank', () => {
  const normalize = s => s.toLowerCase().match(/[\p{L}\p{N}]+/gu).join(' ');
  const answers = new Map();
  const stems = [];
  for (const q of questions) {
    const key = JSON.stringify(q.options.map(o => normalize(o.text)).sort());
    assert.ok(!answers.has(key), `${q.id} repeats the choices of ${answers.get(key)}`);
    answers.set(key, q.id);

    // Catch lightly edited copies even when names, numbers or punctuation change.
    const words = normalize(q.stem).split(' ');
    const phrases = new Set(words.slice(2).map((_, i) => words.slice(i, i + 3).join(' ')));
    for (const other of stems) {
      let shared = 0;
      for (const phrase of phrases) if (other.phrases.has(phrase)) shared++;
      const overlap = 2 * shared / (phrases.size + other.phrases.size);
      assert.ok(overlap < 0.7, `${q.id} and ${other.id} share ${Math.round(100 * overlap)}% of their three-word phrases`);
    }
    stems.push({ id: q.id, phrases });
  }
});

test('writing style alone does not predict most single-answer keys', () => {
  const { accuracy } = styleAudit(questions);
  assert.ok(accuracy <= 0.40, `Style-only accuracy is ${(accuracy * 100).toFixed(1)}%. Inspect npm run audit -- --ids.`);
});

test('distractor analytics cover every wrong choice in the bundled bank', () => {
  for (const q of questions) {
    for (const o of q.options) {
      if (o.correct) assert.ok(!o.trap, q.id);
      else assert.ok(mistakeTips[o.trap], q.id + ': missing tip for ' + o.trap);
    }
  }
});
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return (s[Math.floor((s.length - 1) / 2)] + s[Math.floor(s.length / 2)]) / 2;
};

test('correct option is not systematically the longest', () => {
  const longest = questions.filter((q) => {
    const L = q.options.map((o) => words(o.text)); const max = Math.max(...L);
    return L.filter((x) => x === max).length === 1 && q.options[L.indexOf(max)].correct;
  }).length;
  const rate = longest / questions.length;
  // With 4–5 options and no bias this sits near 20–25%; allow some slack.
  assert.ok(rate <= 0.35, `correct answer is the unique longest option in ${(rate * 100).toFixed(0)}% of items`);
});

test('correct and wrong options have similar length', () => {
  const ratios = questions.map((q) => {
    const c = q.options.filter((o) => o.correct).map((o) => words(o.text));
    const w = q.options.filter((o) => !o.correct).map((o) => words(o.text));
    return (c.reduce((a, b) => a + b) / c.length) / (w.reduce((a, b) => a + b) / w.length);
  });
  const m = median(ratios);
  assert.ok(m >= 0.8 && m <= 1.25, `median correct/wrong length ratio is ${m.toFixed(2)}`);
});

test('wrong options are substantive (no throwaway one-liners)', () => {
  const short = questions.flatMap((q) => q.options.filter((o) => !o.correct && words(o.text) < 8).map(() => q.id));
  assert.ok(short.length <= questions.length * 0.05, `${short.length} wrong options under 8 words: ${[...new Set(short)].slice(0, 10).join(', ')}`);
});

test('every option has a rationale', () => {
  const missing = questions.flatMap((q) => q.options.filter((o) => !o.why).map(() => q.id));
  assert.deepEqual(missing, []);
});

// The 12 public examples average 54 stem words, median 46. These broad
// editorial checks guard against drift in the larger practice bank.
const { scenarios } = await loadBank();

test('question length and voice vary across the practice bank', () => {
  const lens = questions.map((q) => words(q.stem));
  const m = median(lens);
  assert.ok(m >= 48 && m <= 65, `median question length is ${m} words (target 48–65)`);
  const mean = lens.reduce((a, b) => a + b) / lens.length;
  assert.ok(mean >= 48 && mean <= 60, `mean question length is ${mean} words`);
  assert.ok(lens.filter(n => n < 45).length >= 0.1 * lens.length, 'too few concise decisions');
  assert.ok(lens.filter(n => n >= 70).length >= 0.04 * lens.length, 'too few extended cases');
  assert.ok(questions.filter(q => /\byour?\b/i.test(q.stem)).length >= 0.3 * questions.length,
    'too few questions address the candidate directly');
  const long = lens.filter((l) => l >= 60).length / lens.length;
  assert.ok(long >= 0.3 && long <= 0.6, `${(long * 100).toFixed(0)}% of questions are 60+ words (target 30–60%)`);
  assert.ok(Math.min(...lens) >= 25, `shortest question is ${Math.min(...lens)} words`);
});

test('the bank records difficulty estimates and covers each public example once', () => {
  const samples = [];
  for (const q of questions) {
    assert.ok(['straightforward','applied','demanding'].includes(q.difficulty), q.id);
    if (q.guideSample != null) samples.push(q.guideSample);
  }
  assert.deepEqual(samples.sort((a,b) => a-b), Array.from({length: 12}, (_,i) => i+1));
});

test('answer options are about as long as the official ones', () => {
  const lens = questions.flatMap((q) => q.options.map((o) => words(o.text)));
  const m = median(lens);
  assert.ok(m >= 14 && m <= 24, `median option length is ${m} words (target 14–24)`);
});

test('scenario intros stay short; detail belongs in the question', () => {
  for (const s of scenarios) assert.ok(words(s.context) <= 65, `${s.id} intro is ${words(s.context)} words`);
});
