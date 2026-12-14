// Opt-in local report. Each history represents one learner, in completion order.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadBank } from '../server.mjs';
import { questionRevision } from '../public/training.js';

function summary(items) {
  const answered = items.filter(i => i.answered);
  const times = answered.map(i => i.elapsedSec).filter(Number.isFinite).sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const correct = answered.filter(i => i.ok).length;
  return {
    answered: answered.length, incomplete: items.length - answered.length, correct,
    accuracy: answered.length ? correct / answered.length : null,
    medianSeconds: times.length ? (times[mid] + times[Math.floor((times.length - 1) / 2)]) / 2 : null,
  };
}

export function firstAttempts(questions, histories) {
  const rows = new Map(questions.map(q => [q.id, { q, revision: questionRevision(q), items: [] }]));
  let repeats = 0, outdated = 0;
  for (const history of histories) {
    const seen = new Set();
    for (const attempt of history) for (const item of attempt.items || []) {
      // Earlier versions and skips still count as exposure to this ID.
      const repeat = seen.has(item.id) || item.first === false;
      seen.add(item.id);
      if (repeat) { repeats++; continue; }
      const row = rows.get(item.id);
      if (!row || row.revision !== item.revision) { outdated++; continue; }
      row.items.push(item);
    }
  }

  const used = [...rows.values()].filter(row => row.items.length);
  const formats = [1, 2].map(select => {
    const group = used.filter(({ q }) => (q.select ?? 1) === select);
    return { select, ...summary(group.flatMap(row => row.items)) };
  });
  const results = used.map(({ q, items }) => {
    // History stores original option indices, even when display order differs.
    const votes = q.options.map((o, index) => o.correct ? 0 :
      items.filter(i => i.answered && i.selected?.includes(index)).length);
    const count = Math.max(...votes);
    return {
      id: q.id, select: q.select ?? 1, guideSample: q.guideSample ?? null, ...summary(items),
      mostChosenWrong: q.options.flatMap((o, i) => count && votes[i] === count ? [{ text: o.text, count }] : []),
    };
  });
  return { histories: histories.length, excluded: { repeats, outdated }, formats, results };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const paths = process.argv.slice(2);
  const bank = await loadBank();
  if (bank.errors.length) throw new Error(bank.errors.join('\n'));
  const histories = [];
  for (const path of paths.length ? paths : [new URL('../data/history.json', import.meta.url)]) {
    try {
      const history = JSON.parse(await readFile(path, 'utf8'));
      if (!Array.isArray(history)) throw new Error('Expected a history array in ' + path);
      histories.push(history);
    } catch (error) {
      if (paths.length || error.code !== 'ENOENT') throw error;
    }
  }
  console.log(JSON.stringify(firstAttempts(bank.questions, histories), null, 2));
}
