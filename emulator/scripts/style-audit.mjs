// Keep this predictor fixed across revisions. It checks for obvious writing
// cues in single-answer options, not whether the technical keys are sound.
const count = (arr, pred) => arr.filter(pred).length;
const common = 'a an the of to with without but and or then so because if since in on only all every each always never more less by for from at before after when as it its will can could should would';
const features = [
  /\(/, /:/, /;/, /,/, /\d/, /"/, /\x60/, /\//, /\./, /–/, /-/,
  ...common.split(' ').map(w => new RegExp('\\b'+w+'\\b', 'i'))
];


// Conditional logistic regression with L2 penalty. No stem, topic words, IDs, explanations,
// position, or length among the predictors. Each item contributes one choice set.
const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i], 0);
function fit(train) {
  const w = features.map(() => 0);
  for (let step=0; step<200; step++) {
    const grad = w.map(x => -x);
    for (const q of train) {
      const scores = q.options.map(x => dot(w,x));
      const max = Math.max(...scores);
      const exp = scores.map(s => Math.exp(s - max));
      const sum = exp.reduce((a,b) => a+b, 0);
      for (let j=0; j<exp.length; j++) {
        const err = Number(j === q.key) - exp[j]/sum;
        for (let k=0; k<w.length; k++) grad[k] += err*q.options[j][k];
      }
    }
    const rate = Math.min(0.01, 1.25/train.length);
    for (let k=0; k<w.length; k++) w[k] += rate*grad[k];
  }
  return w;
}

export function styleAudit(questions) {
  const items = questions.filter(q => (q.select ?? 1) === 1).map(q => ({
    scenario: q.scenario, key: q.options.findIndex(o => o.correct),
    options: q.options.map(o => features.map(re => Number(re.test(o.text))))
  }));
  const scenarios = [...new Set(items.map(q => q.scenario))];
  if (scenarios.length < 2) throw new Error('Need at least two scenarios with single-answer items.');
  const rows = [];
  let total=0;
  for (const s of scenarios) {
    const w = fit(items.filter(q => q.scenario !== s));
    const test = items.filter(q => q.scenario === s);
    let right=0;
    for (const q of test) {
      const scores = q.options.map(x => dot(w,x));
      const max = Math.max(...scores);
      if (scores[q.key] === max) right += 1/count(scores, score => score === max);
    }
    rows.push({ scenario: s, correct: right, total: test.length });
    total += right;
  }
  return { rows, accuracy: total / items.length, correct: total, total: items.length };
}
