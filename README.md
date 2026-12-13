# CCAR-F prep kit

A local toolkit for preparing for the **Claude Certified Architect – Foundations (CCAR-F)** exam.

| What | Where |
|---|---|
| How to prepare: blueprint, answer heuristics, study plan, exam-day tips, from official docs and real takers | [docs/PREPARATION_GUIDE.md](docs/PREPARATION_GUIDE.md) |
| Comparison of existing prep solutions | [docs/COMPARISON.md](docs/COMPARISON.md) |
| Raw research notes with sources | [docs/research/](docs/research/) |
| Local exam emulator | [emulator/](emulator/) |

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

1. Choose **Reserve unseen mock** before practicing. This sets aside a balanced 60-question form, leaving 100 questions available in a new bank. The next full exam uses that form. Declining the simulated agreement preserves it. Finishing the exam or releasing the questions ends the reservation.
2. Use **Practice set**, **Domain drill** or **Scenario drill**. Check answer unlocks after all required choices are selected. **Adaptive practice** serves different questions on missed tasks, prioritising attempted errors, new items and different scenarios. **Retry missed** repeats the original items.
3. **History & weak areas** separates first appearances from repeats across all completed modes. It shows first-attempt domain accuracy, common mistakes and time by task. Feedback time, hidden tabs and review time are excluded from active question time. The exam clock still runs. Practice reports show accuracy. Only a full exam reports a simulated pass or fail.

Reservations are local to the same browser profile and origin. History is shared by clients of the same local server. An item counts as previously encountered whenever it appeared on a completed form, including unanswered questions. A revision of a familiar ID still counts as a repeat. If the remaining unseen questions cannot fill four balanced scenarios, the app leaves regular mocks available and explains why reservation failed.

## The question bank

There are **160 original questions** (23–28 per scenario, 11 of them multiple-response), written against the public exam guide's 30 task statements. Every option has a "why" rationale. They are **not** real exam items. Anthropic's policy forbids sharing those, so dump material is deliberately excluded.

In 1,000 seeded sequences of three regular mocks, the second averaged 10.9 repeated questions and the third averaged 32.8. Without a reservation, three 30-item practice sets followed by a full exam produced 23.7 familiar items on average. A reserved form keeps its IDs out of the practice pool. Familiar concepts may still appear in different cases.

The engine draws four scenarios and targets 16/11/12/12/9 items by domain. It first fills a 60% minimum per domain, favours recent-item avoidance, then exchanges questions to improve coverage. Paired exchanges can remove closely related questions while preserving scenario counts, domain counts and freshness. These are selection preferences when the pool is constrained. All 300 fresh draws tested across the 15 combinations matched the exact counts. No tagged family appeared twice in the 1,000 fresh forms sampled. These targets approximate the guide’s weights.

Options are shuffled in every mode, including the missed-questions drill, so an answer's position never gives it away. An unfinished session saves a copy of its questions and scenario descriptions, so if the bank is updated before you resume, it is still displayed and scored against the version you started. A session saved by an older version, without that copy, can be discarded or resumed as unverified practice if its saved choices still fit. Incompatible saves identify the changed item and offer a restart. Unverified scores stay out of history.

### Quality checks

The bank is calibrated against the 12 official sample questions in the exam guide (v1.1). Their lengths were measured from the PDF and are accurate to about ±10%. `npm test` includes `tests/bank-quality.test.mjs`, which fails the build if any of these drift:

| Check | Official samples | This bank | Test limit |
|---|---|---|---|
| Question text, median words | ~55 | 55 | 48–65 |
| Questions of 60+ words | ~40% | 32% (max 100) | 30–60% |
| Answer option, average words | ~18 | 17 | median 14–24 |
| Words per question (text + options) | ~125–130 | 125 | — |
| Words per 60-item exam | ~7,800–8,000 | ~7,500 | — |
| Scenario intro, words | ~50 | ~40 | ≤ 65 |
| Correct answer is the single longest option | not systematic | 16% | ≤ 35% |
| Correct ÷ wrong option length (median) | ≈ 1 | 0.98 | 0.8–1.25 |
| Wrong options under 8 words | none | 0 | ≤ 5% |

**How the questions are written**, following the official samples and takers' reports:
- **Detail lives in the question, not the scenario intro.** Questions restate the situation with concrete metrics, targets, tool names, log lines and constraints. Scenario intros are short framing.
- **Several plausible answers.** The wrong options are mostly real techniques, such as few-shot examples, prompt-based rules, classifiers, retries, caching, a bigger context window or consensus voting. They're wrong because the question states a constraint that rules them out: "zero tolerance", "no new infrastructure", "API can't change", "a 4-minute target", "one file to maintain". The closest distractors solve one part of the task while missing a stated constraint.

**Wording audit.** A classifier trained on five scenarios at a time predicted 46 of 149 single-answer keys (30.9%) on the remaining scenarios, down from 94 of 138 (68.1%) before revision. It uses punctuation, a digit indicator and common words. Random selection averages 25%. The test flags rates above 40% as an editorial warning. The questions have been edited in response to this diagnostic. Use independent learner trials to measure difficulty and calibration. The [public samples](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=28) provide a reference for style and content.

**Add questions** by dropping any `*.json` file into `emulator/questions/`:

```json
{ "questions": [ {
  "id": "MY-001", "scenario": "S1", "domain": "D1", "task": "1.4",
  "select": 1,
  "stem": "Markdown text with `code`…",
  "options": [ { "text": "Choice A", "correct": true, "why": "…" },
               { "text": "Choice B", "why": "…", "trap": "Prompt alone" },
               { "text": "Choice C", "why": "…", "trap": "Weak enforcement" },
               { "text": "Choice D", "why": "…", "trap": "Ignored constraint" } ],
  "explanation": "…", "ref": "Exam Guide task 1.4" } ] }
```

Use a shared optional `family` value for cases testing the same decision. Tag each wrong option with a `trap` describing the specific reasoning error. For multi-response items set `select` to 2, flag both correct choices and ask for two choices in the stem. Run `npm run validate` and `npm test` afterwards. Scenarios and domains are defined in `questions/00-blueprint.json`.

History is stored in `emulator/data/history.json` (git-ignored). History includes the question revision, selected option indices, timing, feedback and mistake tags. In-progress sessions and reservations are stored in the browser’s localStorage.
