# CCAR-F prep kit

A local toolkit for preparing for the **Claude Certified Architect – Foundations (CCAR-F)** exam.

| What | Where |
|---|---|
| How to prepare: blueprint, answer heuristics, study plan, exam-day tips, from official docs and real takers | [docs/PREPARATION_GUIDE.md](docs/PREPARATION_GUIDE.md) |
| Comparison of existing prep solutions | [docs/COMPARISON.md](docs/COMPARISON.md) |
| Raw research notes with sources | [docs/research/](docs/research/) |
| Local exam emulator | [emulator/](emulator/) |
| Latest revisions and the 300-item reassessment | [docs/QUESTION_BANK_REASSESSMENT.md](docs/QUESTION_BANK_REASSESSMENT.md) |
| Original 300-item review | [docs/QUESTION_BANK_REVIEW.md](docs/QUESTION_BANK_REVIEW.md) |

## Run the emulator

Requires Node 18+. No dependencies to install.

```bash
cd emulator && npm start
```

Then open <http://127.0.0.1:4317>. Set the `PORT` environment variable to change the port.

```bash
cd emulator && npm test
```

```bash
cd emulator && npm run validate
```

Run `npm test` for the engine, bank, training and UI regression tests. Run `npm run validate` for question coverage. From `emulator/`, run `npm run audit -- --ids` to inspect wording clues or `npm run audit -- --forms` to simulate 1,000 sequences and all 15 scenario combinations.

## Exam behaviour the emulator reproduces

| Real exam (official guide v1.1 + taker reports) | Emulator |
|---|---|
| 60 items, 120 min, clock doesn't pause | ✅ countdown, warnings at 15/5/1 min, auto-submit at 0. The clock keeps running if you close the tab, and the session resumes on reload |
| 4 scenarios drawn at random from 6; items framed by a scenario | ✅ random 4-of-6 draw, items grouped in scenario blocks, scenario text shown on each item |
| Domain weights 27/18/20/20/15 | ✅ greedy blueprint-weighted selection within the drawn scenarios |
| Multiple choice + multiple response ("Select TWO") | ✅ counts partial selections as incomplete, with no partial credit |
| Confidentiality agreement before the exam | ✅ simulated NDA screen (declining ends the session) |
| Flag for review, review screen, move back and forth | ✅ flag (`F`), review grid by scenario, filters for flagged/unanswered |
| End exam, then no return | ✅ double confirmation, then locked |
| Scaled score 100–1000, pass 720 | ✅ approximate scaling. The raw cut is configurable (default 72%) because the real cut is unpublished |
| Score report with % per domain | ✅ by domain, scenario and task statement, plus a weakest-domain drill |
| Answer options shuffled | ✅ per form, reproducible from the seed |
| Option elimination | ✅ right-click an option to strike it through |

## Training without spoiling a mock

1. Choose **Reserve unseen mock** before practicing. This sets aside a balanced 60-question form, leaving 240 questions available in a new bank. The next full exam uses that form. Declining the simulated agreement preserves it. Finishing the exam or releasing the questions ends the reservation.
2. Use **Practice set**, **Domain drill** or **Scenario drill**. Check answer unlocks after all required choices are selected. **Adaptive practice** serves different questions on missed tasks, prioritising attempted errors, new items and different scenarios. **Retry missed** repeats the original items.
3. **History & weak areas** separates first appearances from repeats across all completed modes. It shows first-attempt accuracy by domain and estimated difficulty, common mistakes and time by task. Feedback time, hidden tabs and review time are excluded from active question time. The exam clock still runs. Practice reports show accuracy. Only a full exam reports a simulated pass or fail.
4. **Review answers** identifies 12 cases that closely parallel decisions in the public examples. The score report separates first attempts on those cases from other first attempts. If you have studied the guide, the second group can help you judge how well you apply the same principles to different situations.

Reservations are local to the same browser profile and origin. History is shared by clients of the same local server. An item counts as previously encountered whenever it appeared on a completed form, including unanswered questions. A revision of a familiar ID still counts as a repeat. If the remaining unseen questions cannot fill four balanced scenarios, the app leaves regular mocks available and explains why reservation failed.

## The question bank

The bank contains **300 original practice questions**, with 50 in each of the six scenarios. There are 275 single-answer and 25 Select TWO questions. All 1,225 answer options include a rationale. Every one of the 30 task statements has at least six questions. The bank follows the [published domain weights](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=3).

| Domain | Guide weight | Bank | Mock target |
|---|---:|---:|---:|
| Agentic Architecture & Orchestration | 27% | 81 | 16 |
| Tool Design & MCP Integration | 18% | 54 | 11 |
| Claude Code Configuration & Workflows | 20% | 60 | 12 |
| Prompt Engineering & Structured Output | 20% | 60 | 12 |
| Context Management & Reliability | 15% | 45 | 9 |

In 1,000 seeded sequences of three regular mocks, the second averaged 0.13 repeated questions and the third averaged 2.49. Without a reservation, three 30-item practice sets followed by a full exam produced 8.2 familiar items on average. A reserved form keeps its IDs out of the practice pool. Familiar concepts may still appear in different cases.

The engine draws four scenarios and targets 16/11/12/12/9 items by domain. It first fills a 60% minimum per domain, favours recent-item avoidance, then exchanges questions to improve coverage. Paired exchanges can remove closely related questions while preserving scenario counts, domain counts and freshness. These are selection preferences when the pool is constrained. All 300 fresh draws tested across the 15 combinations matched the exact counts. No tagged family appeared twice in the 1,000 fresh forms sampled. These targets approximate the guide’s weights.

Options are shuffled in every mode, including the missed-questions drill, so an answer's position never gives it away. An unfinished session saves a copy of its questions and scenario descriptions, so if the bank is updated before you resume, it is still displayed and scored against the version you started. A session saved by an older version, without that copy, can be discarded or resumed as unverified practice if its saved choices still fit. Incompatible saves identify the changed item and offer a restart. Unverified scores stay out of history.

### Quality checks

The [12 public examples in the exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=28) provide a reference for wording and reading load. Counts use whitespace-separated words and exclude answer labels, explanations and scenario introductions. The practice questions use original cases. Their difficulty has not been calibrated against live exam items.

`npm test` checks for repeated answer sets even when reordered, and flags pairs of stems with at least 70% overlap in three-word phrases using the Sørensen–Dice coefficient. Editorial review also looks for different stories that test the same decision. The tests in `tests/bank-quality.test.mjs` check the limits below.

| Check | Official samples | This bank | Test limit |
|---|---|---|---|
| Question text, average words | 54 | 54.1 | 48–60 |
| Question text, median words | 46 | 54.5 | 48–65 |
| Questions under 45 words | 6/12 | 57/300 | ≥ 10% |
| Questions of 60+ words | 4/12 | 101/300 | 30–60% |
| Questions of 70+ words | 3/12 | 18/300 | ≥ 4% |
| Direct address using you or your | 11/12 | 160/300 | ≥ 30% |
| Answer option, median words | 17.5 | 16 | 14–24 |
| Words per question (text + options) | 124.5 | 120.5 | — |
| Scenario intro, words | ~50 | ~40 | ≤ 65 |
| Correct answer is the single longest option | — | 14% | ≤ 35% |
| Correct ÷ wrong option length (median) | — | 0.98 | 0.8–1.25 |
| Wrong options under 8 words | none | 0 | ≤ 5% |

**How the questions are written**, following the official samples and takers' reports:
- **Detail lives in the question, not the scenario intro.** Questions restate the situation with concrete metrics, targets, tool names, log lines and constraints. Scenario intros are short framing.
- **Several plausible answers.** The wrong options are mostly real techniques, such as few-shot examples, prompt-based rules, classifiers, retries, caching, a bigger context window or consensus voting. They're wrong because the question states a constraint that rules them out: "zero tolerance", "no new infrastructure", "API can't change", "a 4-minute target", "one file to maintain". The closest distractors solve one part of the task while missing a stated constraint.

**Wording audit.** A classifier trained on five scenarios at a time predicted the correct answer on the held-out scenario with 34.9% accuracy across 275 single-answer questions, splitting credit for ties. It uses punctuation, a digit indicator and common words. Random selection averages 25%. The previous result was 29.8%. This increase suggests some wording cues remain. The test flags overall rates above 40%. A separate check flags a shared two-word opening used exclusively by the two correct options on a Select TWO item.

### Measuring first attempts

From `emulator/`, run `npm run first-attempts` for a local JSON report. To combine independent learners' results, use one complete, chronological history per learner, for example `npm run first-attempts -- data/learner-a.json data/learner-b.json`. Use separate histories from consenting learners and keep them private. A shared server history cannot distinguish individuals. The report stays local and contains answer clues.

The report separates single-answer and Select TWO questions. Accuracy and median active seconds use complete answers on first encounters. Incomplete answers are counted separately. Each question lists the most frequently chosen wrong option, including ties. Older or unknown revisions count as prior exposure and are excluded from the measurements. These are submitted choices, which can include changes before submission. The app cannot detect prior study elsewhere. Record familiarity with the guide separately and compare groups before drawing conclusions about difficulty.

**Add questions** by dropping any `*.json` file into `emulator/questions/`:

```json
{ "questions": [ {
  "id": "MY-001", "scenario": "S1", "domain": "D1", "task": "1.4",
  "select": 1, "difficulty": "applied",
  "stem": "Markdown text with `code`…",
  "options": [ { "text": "Choice A", "correct": true, "why": "…" },
               { "text": "Choice B", "why": "…", "trap": "Prompt alone" },
               { "text": "Choice C", "why": "…", "trap": "Weak enforcement" },
               { "text": "Choice D", "why": "…", "trap": "Ignored constraint" } ],
  "explanation": "…", "ref": "Exam Guide task 1.4" } ] }
```

Use a shared optional `family` value for cases testing the same decision. Tag each wrong option with a `trap` describing the specific reasoning error. For multi-response items set `select` to 2, flag both correct choices and ask for two choices in the stem. Run `npm run validate` and `npm test` afterwards. Scenarios and domains are defined in `questions/00-blueprint.json`.

Choose `straightforward`, `applied` or `demanding` for the editorial difficulty estimate. The optional `guideSample` identifies the closest practice case for each of the 12 public examples. Neither field affects scoring. History in `emulator/data/history.json` (git-ignored) records these labels alongside the question revision, selected option indices, timing, feedback and mistake tags. In-progress sessions and reservations are stored in the browser’s localStorage.
