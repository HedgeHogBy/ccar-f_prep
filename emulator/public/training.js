import { EXAM, buildExam, buildFixedForm, domainTargets, isComplete, rng, shuffle } from './engine.js';

export const mistakeTips = {
  'Prompt alone': 'Identify the requirement the prompt cannot guarantee and where it can be checked.',
  'Weak enforcement': 'Check whether the operation is blocked before it takes effect.',
  'Ignored constraint': 'Underline the hard limits and test the proposed solution against each one.',
  'Tool contract': 'Check what the caller must send and what the receiving system can infer from the response.',
  'Unnecessary complexity': 'Look for a smaller change that addresses the observed failure directly.',
  'Unnecessary infrastructure': 'Check whether an existing integration or configuration already handles this.',
  'Lost evidence': 'Trace which facts need to survive every transformation and handoff.',
  'Missed escalation': 'Look for a customer request or policy exception that requires a human.',
  'Uncalibrated confidence': 'Check the proposed threshold against labelled examples before trusting it.',
  'Context overload': 'Decide which details can be filtered or summarised before they reach the main conversation.',
  'Incomplete coverage': 'List the cases that the proposed solution would skip.',
  'Unverified assumption': 'Find the specific evidence in the question that would justify the decision.',
  'Unnecessary escalation': 'Consider which clarification or recovery step is available before handoff.',
  'Too much access': 'List the minimum permissions that the task requires.',
  'Misleading success': 'Separate a confirmed empty result from an incomplete or failed operation.',
  'Blind retry': 'Classify the failure and decide what would change on the next attempt.',
  'Wrong scope': 'Check which user, project, files or agent the change would affect.',
  'Manual overhead': 'Look for a single maintained source that automatically reaches the right users.',
  'Unsupported configuration': 'Check the documented behaviour of the exact flag, setting or tool.',
  'Stale context': 'Identify what changed and refresh the evidence before reusing prior work.',
  'Unclear instructions': 'Define the decision boundary and illustrate it with contrasting cases.',
  'Latency risk': 'Compare the required deadline with the worst-case processing time.',
  'Missing validation': 'Identify what must be verified before trusting the output.',
  'Incomplete selection': 'Check the required choice count before leaving each multiple-response item.',
  'Unanswered': 'Use Review unanswered before submitting a timed exam.',
};

// Exposure is conservative: changing the wording of a familiar question
// should not make it "unseen". Old history entries have only id and ok.
export function priorItems(history) {
  const prior = new Map();
  for (const attempt of history) {
    for (const item of attempt.items || []) {
      prior.delete(item.id); // Keep insertion order aligned with the latest attempt.
      prior.set(item.id, item);
    }
  }
  return prior;
}

export function questionRevision(q) {
  const content = JSON.stringify([q.stem, q.select ?? 1, q.options.map(o => [o.text, !!o.correct])]);
  let hash = 2166136261;
  for (const char of content) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  return (hash >>> 0).toString(16);
}

export function availableBank(bank, reservation) {
  if (!reservation) return bank;
  const held = new Set(reservation.form.items.map(it => it.id));
  return { ...bank, questions: bank.questions.filter(q => !held.has(q.id)) };
}

// Try four-scenario draws without replacement. Never silently fill a reserved
// form with repeats or with fewer than 60 items when a bank is nearly exhausted.
export function reserveForm(bank, history, seed) {
  const prior = priorItems(history);
  const fresh = { ...bank, questions: bank.questions.filter(q => !prior.has(q.id)) };
  const per = EXAM.totalItems / EXAM.scenariosPerExam;
  const ids = bank.scenarios.map(s => s.id).filter(id =>
    fresh.questions.filter(q => q.scenario === id).length >= per);
  const combos = [];
  function walk(start, group) {
    if (group.length === EXAM.scenariosPerExam) { combos.push(group); return; }
    for (let i = start; i < ids.length; i++) walk(i + 1, [...group, ids[i]]);
  }
  walk(0, []);
  const targets = domainTargets(EXAM.totalItems);
  const byId = new Map(fresh.questions.map(q => [q.id, q]));
  for (const scenarioIds of shuffle(combos, rng(seed))) {
    const form = buildExam(fresh, { seed, scenarioIds });
    if (Object.entries(targets).every(([d, n]) =>
      form.items.filter(it => byId.get(it.id).domain === d).length === n)) return form;
  }
  return null;
}

export function incompatibleItem(session, bankById) {
  const items = session?.form?.items;
  if (!Array.isArray(items) || !items.length || !Array.isArray(session.form.scenarios)
      || !Number.isInteger(session.idx) || !items[session.idx]) return 'saved form';
  const seen = new Set();
  for (const it of items) {
    const id = it?.id;
    const q = session.questions ? session.questions[id] : bankById[id];
    if (!q || q.id !== id || seen.has(id) || !session.form.scenarios.includes(q.scenario)
        || !Array.isArray(q.options)) return id || 'saved item';
    seen.add(id);
    const valid = a => Array.isArray(a) && new Set(a).size === a.length &&
      a.every(i => Number.isInteger(i) && i >= 0 && i < q.options.length);
    const selected = session.answers?.[id] ?? [];
    if (!valid(it.optionOrder) || it.optionOrder.length !== q.options.length
        || !valid(selected) || selected.length > (q.select ?? 1)
        || !valid(session.struck?.[id] ?? [])) return id;
  }
  return null;
}

export function reviewQueue(s, filter) {
  return s.form.items.flatMap(({ id }, index) => {
    const match = filter === 'flag' ? s.flags[id] : filter === 'unans'
      ? !isComplete(s.questions[id], s.answers[id]) : true;
    return match ? [index] : [];
  });
}

// Target recent misses with different questions from the same task. Prefer
// entirely unseen cases, then new settings and different decision families.
export function adaptiveForm(bank, history, seed, limit = 10) {
  const prior = priorItems(history);
  const byId = new Map(bank.questions.map(q => [q.id, q]));
  const skipped = i => i.answered === false && !i.selected?.length;
  const misses = [...prior.values()].reverse().filter(i => !i.ok && byId.has(i.id))
    .sort((a,b) => Number(skipped(a)) - Number(skipped(b)))
    .map(i => byId.get(i.id));
  const candidates = shuffle(bank.questions, rng(seed));
  const chosen = new Set();
  const tasks = [...new Set(misses.map(q => q.task))];
  while (chosen.size < limit) {
    const before = chosen.size;
    for (const task of tasks) {
      const wrong = misses.filter(q => q.task === task);
      const rank = q => (prior.has(q.id) ? 4 : 0)
        + (q.family && wrong.some(w => w.family === q.family) ? 2 : 0)
        + (wrong.some(w => w.scenario === q.scenario) ? 1 : 0);
      const best = candidates.filter(q => q.task === task && !chosen.has(q.id)
        && prior.get(q.id)?.ok !== false).sort((a,b) => rank(a) - rank(b))[0];
      if (best) chosen.add(best.id);
      if (chosen.size >= limit) break;
    }
    if (before === chosen.size) break;
  }
  return buildFixedForm(bank, [...chosen], { seed });
}

export function attemptItems(s, prior) {
  return s.result.results.map(({id, ok, answered}) => {
    const q = s.questions[id];
    const selected = s.answers[id] || [];
    const mistakes = new Set(selected.flatMap(i => {
      const option = q.options[i];
      return !option.correct && option.trap ? [option.trap] : [];
    }));
    if (!answered) mistakes.add(selected.length ? 'Incomplete selection' : 'Unanswered');
    return { id, ok, answered, revision: questionRevision(q), domain: q.domain, task: q.task,
      ...(q.guideSample && { guideSample: q.guideSample }),
      ...(q.difficulty && { difficulty: q.difficulty }),
      selected, mistakes: [...mistakes], flagged: !!s.flags[id], checked: !!s.checked[id],
      elapsedSec: Math.round((s.itemMs[id] || 0) / 1000), first: !prior.has(id) };
  });
}

// Recompute first encounters in chronological order so older histories work.
// Do not guess missing timing, selected distractors or scores by task.
export function progress(history, byId = {}) {
  const seen = new Set(), first = { correct: 0, total: 0 }, repeats = { correct: 0, total: 0 };
  const domains = {}, mistakes = new Map(), timing = {}, levels = {};
  for (const h of history) for (const item of h.items || []) {
    const fresh = !seen.has(item.id);
    seen.add(item.id);
    const group = fresh ? first : repeats;
    group.total++; if (item.ok) group.correct++;
    const d = item.domain || byId[item.id]?.domain;
    if (fresh && d) {
      const v = domains[d] ??= { correct: 0, total: 0 };
      v.total++; if (item.ok) v.correct++;
    }
    // Use the estimate saved on that attempt, never the current version of an old item.
    if (fresh && ['straightforward', 'applied', 'demanding'].includes(item.difficulty)) {
      const v = levels[item.difficulty] ??= { correct: 0, total: 0 };
      v.total++; if (item.ok) v.correct++;
    }
    if (item.answered && item.task && Number.isFinite(item.elapsedSec)) {
      const t = timing[item.task] ??= { seconds: 0, count: 0 };
      t.seconds += item.elapsedSec; t.count++;
    }
    for (const tag of item.mistakes || []) mistakes.set(tag, (mistakes.get(tag) || 0) + 1);
  }
  return { first, repeats, domains, levels, timing, mistakes: [...mistakes].sort((a,b) => b[1] - a[1]) };
}
