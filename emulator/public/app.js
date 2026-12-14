import { EXAM, buildExam, buildFixedForm, snapshotQuestions, withSnapshot, score, isCorrect, isComplete } from './engine.js';
import { priorItems, availableBank, reserveForm, incompatibleItem, reviewQueue, adaptiveForm, attemptItems, progress, mistakeTips } from './training.js';

const $app = document.getElementById('app');
const LS_SESSION = 'ccarf.session.v1';
const LS_RESERVED = 'ccarf.reserved.v1';
const LS_SETTINGS = 'ccarf.settings.v1';
const LETTERS = 'ABCDEFGH';

const S = {
  bank: null, byId: {}, history: [], screen: 'home', reservation: null, session: null, timer: null, warned: {},
  settings: { rawCut: EXAM.defaultRawCut, avoidRecent: true, practiceTimer: false, ...JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}') },
};

// ---------- utils ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function md(s) {
  const blocks = [];
  let t = esc(s).replace(/```(\w*)\n?([\s\S]*?)```/g, (_, _l, code) => { blocks.push(`<pre><code>${code.replace(/\n$/, '')}</code></pre>`); return `\u0000${blocks.length - 1}\u0000`; });
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.split(/\n{2,}/).map((p) => {
    if (/^\u0000\d+\u0000$/.test(p.trim())) return p;
    const lines = p.split('\n');
    if (lines.every((l) => /^\s*- /.test(l))) return `<ul>${lines.map((l) => `<li>${l.replace(/^\s*- /, '')}</li>`).join('')}</ul>`;
    return `<p>${p.replace(/\n/g, '<br>')}</p>`;
  }).join('');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[i]);
}
const fmtTime = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const pct = (c, t) => (t ? Math.round((100 * c) / t) : 0);
const domName = (id) => S.bank.domains.find((d) => d.id === id)?.name || id;
const scen = (id) => (S.session?.scenarios || S.bank.scenarios).find((s) => s.id === id);
// Questions as they were when the current session started (see snapshotQuestions).
const qOf = (id) => S.session?.questions?.[id] || S.byId[id];
function save() {
  if (S.session?.result) return;
  if (S.session) localStorage.setItem(LS_SESSION, JSON.stringify(S.session));
  else localStorage.removeItem(LS_SESSION);
}
function stored(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); }
  catch { return {}; }
}
const newSeed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
const practiceBank = () => availableBank(S.bank, S.reservation);
const saveSettings = () => localStorage.setItem(LS_SETTINGS, JSON.stringify(S.settings));
function toast(msg, ms = 4000) { const el = document.getElementById('toast'); el.innerHTML = `<div class="t">${esc(msg)}</div>`; setTimeout(() => { el.innerHTML = ''; }, ms); }
function modal(html, bind) {
  const m = document.getElementById('modal'); document.getElementById('modal-card').innerHTML = html; m.classList.remove('hidden');
  const close = () => m.classList.add('hidden');
  bind?.(document.getElementById('modal-card'), close);
  return close;
}
const confirmModal = (title, body, okLabel, onOk, danger = false) => modal(
  `<h3>${esc(title)}</h3><div>${body}</div><div class="row" style="margin-top:18px"><span class="spacer"></span><button data-x>Cancel</button><button class="${danger ? 'danger' : 'primary'}" data-ok>${esc(okLabel)}</button></div>`,
  (el, close) => { el.querySelector('[data-x]').onclick = close; el.querySelector('[data-ok]').onclick = () => { close(); onOk(); }; });

async function api(path, opts) { const r = await fetch(path, opts); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); }

// ---------- boot ----------
async function boot() {
  try { S.bank = await api('/api/bank'); } catch (e) { $app.innerHTML = `<div class="wrap"><div class="card"><h2>Could not load the question bank</h2><p>${esc(e.message)}</p><p>Start the app with <code>npm start</code> inside <code>emulator/</code> and open the printed URL.</p></div></div>`; return; }
  S.byId = Object.fromEntries(S.bank.questions.map((q) => [q.id, q]));
  try { S.history = await api('/api/history'); } catch { S.history = []; }
  S.reservation = stored(LS_RESERVED);
  if (S.reservation && (incompatibleItem(S.reservation, S.byId)
      || S.reservation.form.items.length !== EXAM.totalItems || !S.reservation.questions)) {
    S.reservation = null;
    localStorage.removeItem(LS_RESERVED);
    toast('The reserved form is damaged. Reserve a new mock before practicing.');
  }
  const saved = stored(LS_SESSION);
  if (!saved || saved.result) { render(); return; }
  const problem = incompatibleItem(saved, S.byId);
  if (problem) {
    render();
    confirmModal('Cannot reopen this session',
      '<p>The saved question or choices for ' + esc(problem) + ' have changed. Discard this session to start again. Your history is safe.</p>',
      'Discard session', () => { localStorage.removeItem(LS_SESSION); render(); }, true);
    return;
  }
  const resume = () => {
    S.session = saved;
    saved.scenarios ??= S.bank.scenarios;
    saved.attemptId ??= 'legacy-' + saved.form.seed + '-' + saved.startedAt;
    saved.itemMs ??= {};
    saved.rawCut ??= S.settings.rawCut;
    saved.checked ??= {}; saved.flags ??= {}; saved.struck ??= {}; saved.answers ??= {};
    for (const { id } of saved.form.items) {
      if (!isComplete(saved.questions[id], saved.answers[id])) delete saved.checked[id];
    }
    S.screen = saved.screen || 'exam';
    save();
    if (saved.deadline && Date.now() >= saved.deadline) { finish(true); return; }
    toast(saved.unverified ? 'Resumed as unverified practice. Results stay out of history.'
      : 'Resumed your unfinished session.' + (saved.deadline ? ' The clock kept running.' : ''));
    render();
  };
  if (saved.questions) { resume(); return; }
  render();
  confirmModal('Unfinished session from an older version',
    '<p>The original answer key was not saved. Continue with the current questions as unverified practice, or discard the session. No score will be saved.</p>',
    'Continue as unverified', () => {
      saved.unverified = true;
      saved.questions = snapshotQuestions(S.bank, saved.form);
      resume();
    });
  const discard = document.querySelector('#modal-card [data-x]');
  discard.textContent = 'Discard session';
  discard.addEventListener('click', () => { localStorage.removeItem(LS_SESSION); toast('Discarded the old session.'); });
}

// ---------- session lifecycle ----------
function recentIds() {
  const ids = new Set();
  S.history.slice(-2).forEach((h) => h.items?.forEach((i) => ids.add(i.id)));
  return ids;
}
function missedIds() {
  const prior = priorItems(S.history);
  return practiceBank().questions.filter(q => prior.get(q.id)?.ok === false).map(q => q.id);
}
function reserve() {
  const form = reserveForm(S.bank, S.history, newSeed());
  if (!form) { toast('Too few unseen questions for a balanced 60-item form. Regular mocks are still available.', 6500); return; }
  S.reservation = { form, idx: 0, questions: snapshotQuestions(S.bank, form), scenarios: S.bank.scenarios };
  localStorage.setItem(LS_RESERVED, JSON.stringify(S.reservation));
  render();
}
function release() {
  S.reservation = null;
  localStorage.removeItem(LS_RESERVED);
}

function start(mode, opts = {}) {
  const seed = newSeed(), bank = practiceBank();
  const reserved = mode === 'exam' && S.reservation;
  let form;
  if (reserved) form = reserved.form;
  else if (mode === 'missed') form = buildFixedForm(bank, missedIds(), { seed });
  else if (mode === 'adaptive') form = adaptiveForm(bank, S.history, seed);
  else form = buildExam(bank, { seed, avoid: S.settings.avoidRecent ? recentIds() : new Set(), ...opts });
  if (!form.items.length) { toast('No questions match that selection.'); return; }
  if (mode === 'exam' && (form.items.length !== EXAM.totalItems || form.scenarios.length !== EXAM.scenariosPerExam)) {
    toast('This bank cannot fill a complete exam. Use practice mode instead.'); return;
  }
  const timed = mode === 'exam' || S.settings.practiceTimer;
  const minutes = mode === 'exam' ? EXAM.minutes : Math.round((form.items.length * EXAM.minutes) / EXAM.totalItems);
  S.session = {
    mode, form, questions: reserved?.questions || snapshotQuestions(bank, form),
    scenarios: reserved?.scenarios || bank.scenarios, reserved: !!reserved, itemMs: {},
    rawCut: S.settings.rawCut, attemptId: Date.now() + '-' + seed,
    answers: {}, flags: {}, struck: {}, checked: {}, idx: 0,
    timeLimitMin: timed ? minutes : null, deadline: null, startedAt: null,
    screen: mode === 'exam' ? 'nda' : 'exam', label: reserved ? 'Reserved mock' : opts.label || ''
  };
  S.warned = {};
  if (mode !== 'exam') beginClock();
  S.screen = S.session.screen;
  save(); render();
}
function beginClock() {
  const s = S.session; s.startedAt = Date.now();
  if (s.timeLimitMin) s.deadline = s.startedAt + s.timeLimitMin * 60000;
}
// Active reading time excludes hidden tabs, feedback and review. The wall
// clock for a timed sitting keeps running independently.
let reading = null;
function pauseReading() {
  if (!reading) return;
  const { s, id, since } = reading;
  const end = Math.min(Date.now(), s.deadline || Infinity);
  s.itemMs[id] = (s.itemMs[id] || 0) + Math.max(0, end - since);
  reading = null;
}
function resumeReading() {
  const s = S.session;
  if (reading || S.screen !== 'exam' || !s || s.result || document.hidden) return;
  const id = s.form.items[s.idx].id;
  if (!s.checked[id]) reading = { s, id, since: Date.now() };
}
function go(screen) {
  pauseReading();
  S.screen = screen;
  if (S.session) S.session.screen = screen;
  save(); render();
}

function active() {
  const s = S.session;
  if (!s || s.result) return false;
  if (s.deadline && Date.now() >= s.deadline) { finish(true); return false; }
  return true;
}

function finish(timeUp = false) {
  const s = S.session;
  if (!s || s.result) return;
  pauseReading(); stopTimer();
  document.getElementById('modal').classList.add('hidden');
  const now = Date.now();
  s.timeUp = timeUp || !!(s.deadline && now >= s.deadline);
  s.endedAt = Math.min(now, s.deadline || Infinity);
  s.result = score(withSnapshot(S.bank, s.questions), s.form, s.answers, s.rawCut);
  const items = attemptItems(s, priorItems(S.history));
  s.result.items = items;
  const attempt = {
    attemptId: s.attemptId, at: new Date(s.endedAt).toISOString(), mode: s.mode, label: s.label,
    seed: s.form.seed, scenarios: s.form.scenarios, rawCut: s.rawCut,
    durationSec: Math.round((s.endedAt - (s.startedAt || s.endedAt)) / 1000), timeUp: s.timeUp,
    ...(s.mode === 'exam' && { scaled: s.result.scaled, passed: s.result.passed }),
    correct: s.result.correct, total: s.result.total,
    perDomain: s.result.perDomain, perScenario: s.result.perScenario, items,
    flagged: items.filter(i => i.flagged).length,
  };
  if (s.reserved) release();
  localStorage.removeItem(LS_SESSION);
  if (!s.unverified && !S.history.some(h => h.attemptId === s.attemptId)) {
    S.history.push(attempt);
    api('/api/history', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(attempt) })
      .catch(() => toast('Could not save this result to disk. It is available until reload.'));
  }
  S.screen = 'result';
  render();
}

// ---------- timer ----------
function startTimer() {
  stopTimer();
  if (!S.session?.deadline) return;
  const tick = () => {
    const left = S.session.deadline - Date.now();
    const el = document.getElementById('timer');
    if (el) { el.textContent = fmtTime(left); el.classList.toggle('low', left <= 5 * 60000); }
    for (const m of [15, 5, 1]) if (left <= m * 60000 && !S.warned[m] && S.session.timeLimitMin > m) { S.warned[m] = true; toast(`${m} minute${m > 1 ? 's' : ''} remaining`); }
    if (left <= 0) { toast('Time has expired. Your exam has been submitted.', 6000); finish(true); }
  };
  S.timer = setInterval(tick, 1000); tick();
}
function stopTimer() { if (S.timer) clearInterval(S.timer); S.timer = null; }

// ---------- render ----------
function render() {
  pauseReading(); stopTimer();
  const views = { home, nda, exam, review, result, answers, history };
  $app.innerHTML = (views[S.screen] || home)();
  bind[S.screen]?.();
  if (['exam', 'review'].includes(S.screen)) startTimer();
  resumeReading();
  window.scrollTo(0, 0);
}

function home() {
  const b = practiceBank(), last = S.history.filter((h) => h.mode === 'exam').slice(-1)[0];
  const counts = (key) => Object.fromEntries([...new Set(b.questions.map((q) => q[key]))].map((k) => [k, b.questions.filter((q) => q[key] === k).length]));
  const sc = counts('scenario'), dc = counts('domain');
  const missed = missedIds().length;
  const adaptive = missed && adaptiveForm(b, S.history, 1).items.length;
  const reserved = S.reservation;
  const reservedSeen = reserved && priorCount(reserved.form);
  return `<div class="wrap">
    <h1>CCAR-F Exam Emulator</h1>
    <p class="muted">Claude Certified Architect – Foundations. An unofficial simulator built from the public exam guide (v1.1). All questions are original and are not real exam items.</p>
    ${b.errors.length ? `<div class="card fail"><strong>Question bank problems:</strong><ul>${b.errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
    <div class="card diagnostic">
      <div><h2>${reserved ? 'Reserved mock exam' : 'Full exam simulation'}</h2>
      <p>60 questions · 120 minutes · 4 scenarios · Feedback after submission</p>
      <p class="small muted">${reserved
        ? (reservedSeen ? reservedSeen + ' previously seen items. ' : '') + 'These 60 questions are excluded from all practice until you finish or release this mock.'
        : 'Start now or protect 60 unseen questions for a later readiness check. The simulated passing score is 720.'}</p></div>
      <div class="actions"><button class="primary" data-start="exam">${reserved ? 'Start reserved exam' : 'Start exam'}</button>
      ${reserved ? '<button data-release>Release questions</button>' : '<button data-reserve>Reserve unseen mock</button>'}</div>
    </div>
    <div class="grid">
      <div class="card mode"><h3>Practice set</h3><p>Same draw logic with instant per-option feedback. Choose the size.</p>
        <div class="row"><select id="pn"><option>15</option><option selected>30</option><option>60</option></select><button data-start="practice">Start</button></div></div>
      <div class="card mode"><h3>Domain drill</h3><p>Questions from one domain across all scenarios, with feedback.</p>
        <select id="dd">${b.domains.map((d) => `<option value="${d.id}">${d.id} ${esc(d.name)} (${dc[d.id] || 0})</option>`).join('')}</select><button data-start="domain">Drill domain</button></div>
      <div class="card mode"><h3>Scenario drill</h3><p>Every question in one scenario, with feedback.</p>
        <select id="sd">${b.scenarios.map((s) => `<option value="${s.id}">${esc(s.title)} (${sc[s.id] || 0})</option>`).join('')}</select><button data-start="scenario">Drill scenario</button></div>
      <div class="card mode"><h3>Adaptive practice</h3><p>${adaptive ? 'Try ' + adaptive + ' different cases on tasks you missed. Unseen questions come first.' : 'Unlock related cases after a miss when other questions on that task are available.'}</p><button data-start="adaptive" ${adaptive ? '' : 'disabled'}>Practice weak tasks</button></div>
      <div class="card mode"><h3>Missed questions</h3><p>Questions you got wrong on their most recent attempt (${missed}).</p><button data-start="missed" ${missed ? '' : 'disabled'}>Retry missed</button></div>
      <div class="card mode"><h3>History & weak areas</h3><p>${S.history.length} attempt${S.history.length === 1 ? '' : 's'}${last ? ` · last exam ${last.scaled} (${last.passed ? 'PASS' : 'FAIL'})` : ''}.</p><button data-go="history">Open</button></div>
    </div>
    <div class="card"><h3>Settings</h3>
      <div class="row"><label>Assumed raw cut score <input type="number" id="cut" min="0.5" max="0.9" step="0.01" value="${S.settings.rawCut}"></label>
      <span class="muted small">Anthropic doesn't publish the raw % that maps to 720. The default assumes 72%. Raise it to practise with a safety margin.</span></div>
      <label class="chk"><input type="checkbox" id="avoid" ${S.settings.avoidRecent ? 'checked' : ''}> Avoid questions seen in the last 2 attempts when possible</label>
      <label class="chk"><input type="checkbox" id="ptimer" ${S.settings.practiceTimer ? 'checked' : ''}> Timer in practice modes (2 min per item)</label>
    </div>
    <div class="card small muted">Bank: ${S.bank.questions.length} questions · ${b.questions.length} available for practice across ${b.scenarios.length} scenarios. Add more by dropping JSON files in <code>emulator/questions/</code>.
      Keyboard: <span class="kbd">A</span>–<span class="kbd">E</span> or <span class="kbd">1</span>–<span class="kbd">5</span> select · <span class="kbd">→</span>/<span class="kbd">N</span> next · <span class="kbd">←</span>/<span class="kbd">P</span> previous · <span class="kbd">F</span> flag · <span class="kbd">R</span> review screen · right-click an option to strike it out.</div>
  </div>`;
}

function priorCount(form) {
  const seen = priorItems(S.history);
  return form.items.filter(it => seen.has(it.id)).length;
}

function nda() {
  return `<div class="wrap"><div class="card">
    <h2>Candidate agreement</h2>
    <p>The real exam opens with a confidentiality agreement (NDA) that you must accept before starting. If you decline, the session ends and the fee is forfeited. This simulation reproduces that step.</p>
    <p class="muted">Previously encountered items in this form: ${priorCount(S.session.form)} of ${S.session.form.items.length}.</p>
    <ul>
      <li>The exam contains <strong>${S.session.form.items.length} items</strong> and you have <strong>${S.session.timeLimitMin} minutes</strong>. The clock starts when you accept and <strong>does not pause</strong>.</li>
      <li>Items are grouped by <strong>scenario</strong>. You'll get ${S.session.form.scenarios.length} of the 6 scenarios, chosen at random. Each scenario sets the production context for its items.</li>
      <li>Some items need more than one answer, and the item says how many. There's <strong>no partial credit</strong> in this simulation.</li>
      <li>You can flag items, move freely between them, and use the review screen before you end the exam. Once you end it, you can't go back.</li>
      <li>No notes, second monitor, phone, watch or headphones. Rehearse it the way you'll take it.</li>
      <li>Unanswered items are scored as incorrect, so answer every item.</li>
    </ul>
    <div class="row"><button class="danger" data-decline>Decline</button><span class="spacer"></span><button class="primary" data-accept>I accept · Begin exam</button></div>
  </div></div>`;
}

function topbar() {
  const s = S.session, it = s.form.items[s.idx];
  const label = { exam: 'CCAR-F · Claude Certified Architect – Foundations', practice: 'Practice set', domain: 'Domain drill', scenario: 'Scenario drill', missed: 'Missed questions', adaptive: 'Adaptive practice' }[s.mode];
  return `<div class="topbar"><span class="title">${esc(label)}</span><span class="spacer"></span>
    ${S.screen === 'exam' ? `<span>Item ${s.idx + 1} of ${s.form.items.length}</span>
    <button data-flag class="${s.flags[it.id] ? 'flagged' : ''}">⚑ ${s.flags[it.id] ? 'Flagged' : 'Flag for review'}</button>` : ''}
    ${s.deadline ? `<span>Time remaining <span class="timer" id="timer">${fmtTime(s.deadline - Date.now())}</span></span>` : ''}</div>`;
}

function optionHtml(q, it, i, displayPos, { reveal, selected, struck, multi }) {
  const o = q.options[i]; const isSel = selected.includes(i);
  let cls = 'opt'; if (isSel) cls += ' selected'; if (struck.includes(i)) cls += ' struck';
  if (reveal) cls += o.correct ? ' correct' : isSel ? ' wrong' : '';
  return `<div class="${cls}" tabindex="0" data-opt="${i}" role="${multi ? 'checkbox' : 'radio'}" aria-checked="${isSel}">
    <input type="${multi ? 'checkbox' : 'radio'}" ${isSel ? 'checked' : ''} aria-hidden="true" tabindex="-1"><span class="letter">${LETTERS[displayPos]}.</span>
    <div class="otext">${md(o.text)}${reveal && o.why ? `<div class="why ${o.correct ? 'ok' : 'bad'}">${o.correct ? '✔ ' : '✘ '}${md(o.why)}</div>` : ''}</div></div>`;
}

// When the answer is wrong, spell out why each picked option fails and why the correct one wins.
function mistakeSummary(q, it, sel) {
  if (isCorrect(q, sel)) return '';
  const letter = (i) => LETTERS[it.optionOrder.indexOf(i)];
  const line = (i, ok) => `<li><strong>${letter(i)}</strong>: ${md(q.options[i].why || (ok ? 'Correct.' : 'Incorrect.'))}</li>`;
  const wrongPicks = sel.filter((i) => !q.options[i].correct);
  const missed = q.options.map((o, i) => (o.correct && !sel.includes(i) ? i : -1)).filter((i) => i >= 0);
  return `<div class="mistake">
    ${!sel.length ? '<p class="fail">You left this item unanswered. It is scored as incorrect.</p>' : ''}
    ${wrongPicks.length ? `<p class="fail"><strong>Why your choice is wrong:</strong></p><ul>${wrongPicks.map((i) => line(i, false)).join('')}</ul>` : ''}
    ${missed.length ? `<p class="pass"><strong>Why the correct answer${missed.length > 1 ? 's are' : ' is'} better:</strong></p><ul>${missed.map((i) => line(i, true)).join('')}</ul>` : ''}
  </div>`;
}

function questionBody(q, it, { reveal }) {
  const s = S.session, sel = s.answers[q.id] || [], struck = s.struck[q.id] || [], need = q.select || 1, multi = need > 1;
  const sc = scen(q.scenario);
  const prev = s.form.items[s.idx - 1];
  const newScenario = !prev || qOf(prev.id).scenario !== q.scenario;
  return `<details class="scenario" ${newScenario || S.screen === 'answers' ? 'open' : ''}><summary>Scenario: ${esc(sc?.title)}</summary><div class="body">${md(sc?.context)}</div></details>
    <div class="stem">${md(q.stem)}</div>
    ${multi ? `<div class="instr" role="status">${sel.length} of ${need} selected</div>` : ''}
    ${it.optionOrder.map((i, pos) => optionHtml(q, it, i, pos, { reveal, selected: sel, struck, multi })).join('')}
    ${reveal ? `<div class="explain"><strong>${isCorrect(q, sel) ? '<span class="pass">Correct</span>' : '<span class="fail">Incorrect</span>'}</strong>${mistakeSummary(q, it, sel)} <span class="muted small">${esc(q.domain)} ${esc(domName(q.domain))}${q.task ? ` · Task ${esc(q.task)}` : ''}${q.guideSample ? ` · Similar decision to public guide example ${esc(q.guideSample)}` : ''}</span>${md(q.explanation)}${q.ref ? `<div class="small muted">Reference: ${esc(q.ref)}</div>` : ''}</div>` : ''}`;
}

function exam() {
  const s = S.session, it = s.form.items[s.idx], q = qOf(it.id);
  const practice = s.mode !== 'exam', reveal = practice && s.checked[q.id];
  const first = s.idx === (s.queue?.[0] ?? 0);
  const last = s.idx === (s.queue?.at(-1) ?? s.form.items.length - 1);
  const position = s.queue ? `<p class="muted small">${s.filter === 'flag' ? 'Flagged' : 'Incomplete'} review · ${s.queue.indexOf(s.idx) + 1} of ${s.queue.length}</p>` : '';
  return `${topbar()}<div class="exam">${position}${questionBody(q, it, { reveal })}</div>
    <div class="bottombar"><button data-prev ${first ? 'disabled' : ''}>◀ Previous</button>
      <button data-review>Review screen</button><span class="spacer"></span>
      ${practice && !reveal ? `<button data-check ${isComplete(q, s.answers[q.id]) ? '' : 'disabled'}>Check answer</button>` : ''}
      ${last ? `<button class="primary" data-review>Review & end</button>` : `<button class="primary" data-next>Next ▶</button>`}</div>`;
}

function review() {
  const s = S.session, items = s.form.items;
  const unanswered = reviewQueue(s, 'unans').length;
  const flagged = items.filter((i) => s.flags[i.id]).length;
  const blocks = s.form.scenarios.map((sid) => {
    const its = items.map((it, idx) => ({ it, idx })).filter(({ it }) => qOf(it.id).scenario === sid);
    if (!its.length) return '';
    return `<h3>${esc(scen(sid)?.title)}</h3><div class="navgrid">${its.map(({ it, idx }) => {
      const a = isComplete(qOf(it.id), s.answers[it.id]); let c = a ? 'answered' : s.answers[it.id]?.length ? 'partial' : ''; if (s.flags[it.id]) c += ' flag';
      if (s.mode !== 'exam' && s.checked[it.id]) c += isCorrect(qOf(it.id), s.answers[it.id]) ? ' ok' : ' no';
      return `<button class="${c}" data-goto="${idx}" title="${a ? 'Answered' : 'Unanswered'}${s.flags[it.id] ? ', flagged' : ''}">${idx + 1}</button>`;
    }).join('')}</div>`;
  }).join('');
  return `${topbar()}<div class="exam"><h2>Review screen</h2>
    <p class="legend small muted"><span>■ answered</span><span>□ unanswered (includes partial selections)</span><span>⚑ flagged</span></p>
    <p>${items.length - unanswered} of ${items.length} answered · <strong>${unanswered}</strong> unanswered · <strong>${flagged}</strong> flagged</p>
    <div class="row" style="margin-bottom:14px"><button data-first="all">Review all</button><button data-first="flag" ${flagged ? '' : 'disabled'}>Review flagged</button><button data-first="unans" ${unanswered ? '' : 'disabled'}>Review unanswered</button></div>
    <div class="card">${blocks}</div></div>
    <div class="bottombar"><button data-back>◀ Return to item ${s.idx + 1}</button><span class="spacer"></span><button class="danger" data-end>End exam</button></div>`;
}

function bars(map, nameFn, weights) {
  return `<table><tr><th>Area</th><th style="width:40%">Correct</th><th>%</th><th>Items</th>${weights ? '<th>Weight</th>' : ''}</tr>${Object.entries(map).sort().map(([k, v]) => {
    const p = pct(v.correct, v.total);
    return `<tr><td>${esc(nameFn(k))}</td><td><div class="bar ${p < 70 ? 'weak' : ''}"><div style="width:${p}%"></div></div></td><td>${p}%</td><td>${v.correct}/${v.total}</td>${weights ? `<td>${Math.round((weights[k] || 0) * 100)}%</td>` : ''}</tr>`;
  }).join('')}</table>`;
}

function summaryLine(items) {
  const fresh = items.filter(i => i.first);
  const repeat = items.filter(i => !i.first);
  const accuracy = list => list.filter(i => i.ok).length + '/' + list.length;
  let first = fresh.length && 'First attempts ' + accuracy(fresh);
  // Compare only first encounters. A topic match does not imply the learner saw the guide.
  const similar = fresh.filter(i => i.guideSample);
  if (similar.length) {
    const other = fresh.filter(i => !i.guideSample);
    first += ' (similar to guide examples ' + accuracy(similar)
      + (other.length ? ' · other cases ' + accuracy(other) : '') + ')';
  }
  return [first, repeat.length && 'Repeats ' + accuracy(repeat)].filter(Boolean).join(' · ');
}

function insights(data) {
  const times = Object.entries(data.timing).map(([task, t]) => ({
    task, seconds: Math.round(t.seconds / t.count), count: t.count
  })).sort((a,b) => b.seconds - a.seconds).slice(0, 3);
  const mistakes = data.mistakes.slice(0, 4);
  if (!times.length && !mistakes.length) return '';
  return `<div class="card"><h3>Practice insights</h3>
    ${mistakes.length ? `<h4>Common mistakes</h4>
      <ul>${mistakes.map(([tag, n]) => `<li><strong>${esc(tag)} · ${n} ${n === 1 ? 'item' : 'items'}</strong>
        <div class="muted small">${esc(mistakeTips[tag])}</div></li>`).join('')}</ul>
      <p class="muted small">Counts use tagged choices and incomplete answers. Review why each choice failed before retrying.</p>` : ''}
    ${times.length ? `<h4>Slowest tasks</h4><ul>${times.map(t => `<li>Task ${esc(t.task)} · ${t.seconds}s per item (${t.count} answered)</li>`).join('')}</ul>
      <p class="muted small">Active time on completed items. Excludes hidden tabs, feedback and time on the review screen.</p>` : ''}
  </div>`;
}

function result() {
  const s = S.session, r = s.result, mins = Math.round((s.endedAt - (s.startedAt || s.endedAt)) / 60000);
  const exam = s.mode === 'exam' && !s.unverified;
  const data = progress([{ items: r.items }]);
  const weakest = Object.entries(r.perDomain).filter(([,v]) => v.total >= 3 && v.correct < v.total).sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total)[0];
  return `<div class="wrap">
    <div class="card"><div class="muted small">Score report · ${new Date(s.endedAt).toLocaleString()}${s.timeUp ? ' · <strong class="fail">time expired</strong>' : ''}${s.unverified ? ' · <strong class="fail">unverified: started on an older bank version, not saved to history</strong>' : ''}</div>
      ${exam ? `<p class="big ${r.passed ? 'pass' : 'fail'}">${r.passed ? 'PASS' : 'FAIL'}</p>
      <h2 style="margin:4px 0">Simulated score · ${r.scaled} / 1000 (passing: ${EXAM.passScaled})</h2>`
      : `<h2>Practice accuracy · ${pct(r.correct, r.total)}%</h2>`}
      <p><strong>${summaryLine(r.items)}</strong></p>
      <p class="muted">${r.correct}/${r.total} correct (${pct(r.correct, r.total)}%) · ${mins} min used${s.timeLimitMin ? ` of ${s.timeLimitMin}` : ''} · scenarios: ${s.form.scenarios.map((x) => esc(scen(x)?.title)).join(', ')}</p>
      ${exam ? `<p class="small muted">The simulation assumes a raw cut of ${Math.round(s.rawCut * 100)}%. The official conversion is unpublished. Familiar items can inflate this result.</p>` : ''}
      ${weakest ? `<p>Practice next: <strong>${esc(weakest[0])} ${esc(domName(weakest[0]))}</strong>. <button data-drill="${weakest[0]}">Drill it now</button></p>` : ''}
      ${Object.values(r.perDomain).some(v => v.total < 3) ? '<p class="muted small">Domains with fewer than three items have too little evidence for a recommendation.</p>' : ''}
      ${!s.unverified && adaptiveForm(practiceBank(), S.history, 1).items.length ? '<button data-adaptive>Try different cases on missed tasks</button>' : ''}
    </div>
    ${insights(data)}
    <div class="card"><h3>Performance by domain</h3>${bars(r.perDomain, (k) => `${k} ${domName(k)}`, EXAM.weights)}</div>
    <div class="card"><h3>Performance by scenario</h3>${bars(r.perScenario, (k) => scen(k)?.title || k)}</div>
    <div class="card"><h3>Performance by task statement</h3>${bars(r.perTask, (k) => k)}</div>
    <div class="row"><button class="primary" data-answers>Review answers & explanations</button><button data-home>Back to home</button></div>
  </div>`;
}

function answers() {
  const s = S.session, filter = s.answerFilter || 'all';
  const list = s.form.items.map((it, idx) => ({ it, idx, q: qOf(it.id), ok: isCorrect(qOf(it.id), s.answers[it.id]) }))
    .filter((x) => filter === 'all' || (filter === 'wrong' ? !x.ok : s.flags[x.it.id]));
  const keep = s.idx; let out = '';
  for (const x of list) { s.idx = x.idx; out += `<div class="card"><div class="muted small">Item ${x.idx + 1} · ${esc(x.it.id)} · ${s.result.items[x.idx].elapsedSec}s active${s.flags[x.it.id] ? ' · ⚑ flagged' : ''}</div>${questionBody(x.q, x.it, { reveal: true })}</div>`; }
  s.idx = keep;
  return `<div class="wrap"><div class="row"><h2>Answer review</h2><span class="spacer"></span>
    <select id="af"><option value="all" ${filter === 'all' ? 'selected' : ''}>All items</option><option value="wrong" ${filter === 'wrong' ? 'selected' : ''}>Incorrect only</option><option value="flag" ${filter === 'flag' ? 'selected' : ''}>Flagged only</option></select>
    <button data-result>Score report</button><button data-home>Home</button></div>${out || '<p>Nothing to show.</p>'}</div>`;
}

function history() {
  const h = S.history.slice().reverse();
  const stats = progress(S.history, S.byId);
  const metric = v => v.total ? pct(v.correct,v.total) + '% (' + v.correct + '/' + v.total + ')' : 'No attempts';
  const exams = S.history.filter((a) => a.mode === 'exam');
  const spark = exams.slice(-20).map((a) => a.scaled);
  const W = 600, H = 120, pts = spark.map((v, i) => `${spark.length > 1 ? (i * W) / (spark.length - 1) : W / 2},${H - ((v - 100) / 900) * H}`).join(' ');
  const cutY = H - ((720 - 100) / 900) * H;
  return `<div class="wrap"><div class="row"><h2>History</h2><span class="spacer"></span><button data-home>Home</button><button class="danger" data-clear ${h.length ? '' : 'disabled'}>Clear history</button></div>
    <div class="card"><h3>Accuracy by exposure</h3><div class="row"><strong>First attempts · ${metric(stats.first)}</strong><span>Repeats · ${metric(stats.repeats)}</span></div>
    <p class="muted small">First appearance of each question ID across all completed modes. Edits to familiar questions still count as repeats.</p></div>
    ${Object.keys(stats.levels).length ? `<div class="card"><h3>First-attempt accuracy by estimated difficulty</h3>
      <div class="row">${['straightforward', 'applied', 'demanding'].filter(k => stats.levels[k])
        .map(k => `<span>${k[0].toUpperCase()+k.slice(1)} · ${metric(stats.levels[k])}</span>`).join('')}</div>
      <p class="muted small">These editorial estimates describe the reasoning each case requires. Only attempts saved with an estimate appear here.</p></div>` : ''}
    ${insights(stats)}
    ${spark.length ? `<div class="card"><h3>Full-exam scaled scores (last ${spark.length})</h3><svg viewBox="-10 -10 ${W + 20} ${H + 20}" style="width:100%;max-height:170px">
      <line x1="0" x2="${W}" y1="${cutY}" y2="${cutY}" stroke="var(--bad)" stroke-dasharray="4 4"/><text x="${W}" y="${cutY - 4}" text-anchor="end" font-size="11" fill="var(--bad)">720</text>
      <polyline fill="none" stroke="var(--brand)" stroke-width="2.5" points="${pts}"/>${spark.map((v, i) => { const [x, y] = pts.split(' ')[i].split(','); return `<circle cx="${x}" cy="${y}" r="4" fill="${v >= 720 ? 'var(--ok)' : 'var(--bad)'}"><title>${v}</title></circle>`; }).join('')}</svg></div>` : ''}
    ${Object.keys(stats.domains).length ? `<div class="card"><h3>First-attempt accuracy by domain</h3>${bars(stats.domains, (k) => `${k} ${domName(k)}`, EXAM.weights)}</div>` : ''}
    <div class="card"><table><tr><th>When</th><th>Mode</th><th>Score</th><th>Correct</th><th>Time</th><th>Flagged</th></tr>
    ${h.map((a) => `<tr><td>${new Date(a.at).toLocaleString()}</td><td>${esc(a.mode)}${a.label ? ` · ${esc(a.label)}` : ''}</td><td class="${a.mode === 'exam' ? (a.passed ? 'pass' : 'fail') : ''}">${a.mode === 'exam' ? a.scaled : pct(a.correct,a.total) + '%'}${a.mode === 'exam' && a.rawCut ? ' (cut ' + Math.round(100*a.rawCut) + '%)' : ''}${a.timeUp ? ' ⏱' : ''}</td><td>${a.correct}/${a.total}${a.items?.[0]?.first != null ? '<br><small>' + summaryLine(a.items) + '</small>' : ''}</td><td>${Math.round(a.durationSec / 60)} min</td><td>${a.flagged ?? ''}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">No attempts yet.</td></tr>'}</table></div></div>`;
}

// ---------- events ----------
const on = (sel, fn) => document.querySelectorAll(sel).forEach((el) => el.addEventListener('click', fn));
function select(i) {
  if (!active()) return;
  const s = S.session, q = qOf(s.form.items[s.idx].id);
  if (s.mode !== 'exam' && s.checked[q.id]) return;
  const need = q.select || 1; let cur = s.answers[q.id] || [];
  if (need === 1) cur = [i];
  else if (cur.includes(i)) cur = cur.filter((x) => x !== i);
  else if (cur.length < need) cur = [...cur, i];
  else { toast(`This item needs exactly ${need} selections. Deselect one first.`, 2500); return; }
  s.answers[q.id] = cur; s.struck[q.id] = (s.struck[q.id] || []).filter((x) => x !== i);
  save(); render();
}
function move(d) {
  if (!active()) return;
  const s = S.session;
  const n = (s.queue ? s.queue.indexOf(s.idx) : s.idx) + d;
  if (n < 0) return;
  if (n >= (s.queue || s.form.items).length) { go('review'); return; }
  s.idx = s.queue ? s.queue[n] : n;
  go('exam');
}

function checkAnswer() {
  if (!active()) return;
  const s = S.session, id = s.form.items[s.idx].id;
  if (s.mode === 'exam' || !isComplete(qOf(id), s.answers[id])) return;
  pauseReading();
  s.checked[id] = true; save(); render();
}

const bind = {
  home() {
    on('[data-reserve]', reserve);
    on('[data-release]', () => confirmModal('Release the reserved mock?',
      '<p>All reserved questions will become available for practice.</p>', 'Release', () => { release(); render(); }));
    on('[data-go]', (e) => go(e.currentTarget.dataset.go));
    on('[data-start]', (e) => {
      const k = e.currentTarget.dataset.start;
      if (S.session && !S.session.result) { toast('Finish or abandon your current session first.'); return; }
      if (k === 'exam') start('exam');
      if (k === 'practice') start('practice', { totalItems: Number(document.getElementById('pn').value), label: `${document.getElementById('pn').value} items` });
      if (k === 'domain') { const d = document.getElementById('dd').value; start('domain', { domainIds: [d], totalItems: 999, label: d }); }
      if (k === 'scenario') { const sc = document.getElementById('sd').value; start('scenario', { scenarioIds: [sc], totalItems: 999, label: scen(sc)?.title }); }
      if (k === 'adaptive') start('adaptive');
      if (k === 'missed') start('missed', { label: 'missed' });
    });
    document.getElementById('cut').onchange = (e) => {
      S.settings.rawCut = Math.min(0.9, Math.max(0.5, Number(e.target.value) || EXAM.defaultRawCut));
      e.target.value = S.settings.rawCut;
      saveSettings();
    };
    document.getElementById('avoid').onchange = (e) => { S.settings.avoidRecent = e.target.checked; saveSettings(); };
    document.getElementById('ptimer').onchange = (e) => { S.settings.practiceTimer = e.target.checked; saveSettings(); };
  },
  nda() {
    on('[data-accept]', () => { beginClock(); go('exam'); });
    on('[data-decline]', () => confirmModal('Decline the agreement?', '<p>On the real exam, declining ends the session and the fee is forfeited.</p>', 'Decline & exit', () => { S.session = null; save(); go('home'); }, true));
  },
  exam() {
    const s = S.session;
    document.querySelectorAll('[data-opt]').forEach((el) => {
      el.addEventListener('click', () => select(Number(el.dataset.opt)));
      el.addEventListener('contextmenu', (ev) => { ev.preventDefault(); if (!active()) return; const q = s.form.items[s.idx].id, i = Number(el.dataset.opt); const st = s.struck[q] || []; s.struck[q] = st.includes(i) ? st.filter((x) => x !== i) : [...st, i]; save(); render(); });
    });
    on('[data-prev]', () => move(-1)); on('[data-next]', () => move(1)); on('[data-review]', () => go('review'));
    on('[data-flag]', () => { if (!active()) return; const id = s.form.items[s.idx].id; s.flags[id] = !s.flags[id]; save(); render(); });
    on('[data-check]', checkAnswer);
  },
  review() {
    const s = S.session;
    on('[data-goto]', (e) => { s.queue = null; s.idx = Number(e.currentTarget.dataset.goto); go('exam'); });
    on('[data-back]', () => go('exam'));
    on('[data-first]', (e) => {
      const k = e.currentTarget.dataset.first;
      const matches = reviewQueue(s, k);
      if (matches.length) {
        s.filter = k;
        s.queue = k === 'all' ? null : matches;
        s.idx = matches[0]; go('exam');
      }
    });
    on('[data-end]', () => {
      if (!active()) return;
      const un = reviewQueue(s, 'unans').length;
      const fl = s.form.items.filter((i) => s.flags[i.id]).length;
      confirmModal('End exam?', `<p>You have <strong>${un}</strong> unanswered and <strong>${fl}</strong> flagged items.</p><p>Once you end the exam you can't return to any item.</p>`, 'End exam', () => {
        if (s.mode === 'exam') confirmModal('Are you sure?', '<p>This is your final confirmation. Your exam will be submitted for scoring.</p>', 'Yes, end and score', () => finish(false), true);
        else finish(false);
      }, true);
    });
  },
  result() {
    on('[data-answers]', () => go('answers')); on('[data-home]', () => { S.session = null; save(); go('home'); });
    on('[data-adaptive]', () => start('adaptive'));
    on('[data-drill]', (e) => { const d = e.currentTarget.dataset.drill; S.session = null; save(); start('domain', { domainIds: [d], totalItems: 999, label: d }); });
  },
  answers() {
    on('[data-result]', () => go('result')); on('[data-home]', () => { S.session = null; save(); go('home'); });
    document.getElementById('af').onchange = (e) => { S.session.answerFilter = e.target.value; render(); };
  },
  history() {
    on('[data-home]', () => go('home'));
    on('[data-clear]', () => confirmModal('Clear all history?', '<p>This permanently deletes every saved attempt in <code>data/history.json</code>.</p>', 'Delete history', async () => { await api('/api/history', { method: 'DELETE' }); S.history = []; render(); }, true));
  },
};

document.addEventListener('keydown', (e) => {
  if (!document.getElementById('modal').classList.contains('hidden')) { if (e.key === 'Escape') document.getElementById('modal').classList.add('hidden'); return; }
  if (S.screen !== 'exam' || e.metaKey || e.ctrlKey || e.altKey || /input|select|textarea/i.test(e.target.tagName)) return;
  if (!active()) return;
  const s = S.session, it = s.form.items[s.idx], k = e.key.toLowerCase();
  if ((k === ' ' || k === 'enter') && e.target.dataset?.opt !== undefined) {
    e.preventDefault(); select(Number(e.target.dataset.opt)); return;
  }
  // A–E and 1–8 select options; F is reserved for flagging.
  let pos = 'abcde'.indexOf(k); if (/^[1-8]$/.test(k)) pos = Number(k) - 1;
  if (pos >= 0 && pos < it.optionOrder.length) { select(it.optionOrder[pos]); return; }
  if (k === 'arrowright' || k === 'n') move(1);
  else if (k === 'arrowleft' || k === 'p') move(-1);
  else if (k === 'f') { s.flags[it.id] = !s.flags[it.id]; save(); render(); }
  else if (k === 'r') go('review');
  else if (k === 'enter' && e.target.tagName !== 'BUTTON') checkAnswer();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pauseReading(); if (S.session) save(); }
  else if (active()) resumeReading();
});
window.addEventListener('pagehide', () => { pauseReading(); if (S.session) save(); });
window.addEventListener('beforeunload', (e) => { if (S.session && !S.session.result && S.session.mode === 'exam' && S.session.startedAt) { e.preventDefault(); e.returnValue = ''; } });

boot();
