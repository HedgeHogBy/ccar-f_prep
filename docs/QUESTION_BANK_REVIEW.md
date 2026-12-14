# CCAR-F question bank review

14 December 2026 · 300 questions · [Original item-by-item assessment](QUESTION_REVIEW.csv)

## Revision results

**All 18 priority cases and all 120 other flagged cases have been revised.** Comparing the bank with the original CSV confirms that the remaining 162 stems are unchanged. The edit retained all IDs, task assignments, response formats and answer positions. The CSV preserves the wording and recommendations from before this edit. It contains answer clues.

| Scenario | Priority fixes | Other edits | Current straightforward | Applied | Demanding |
|---|---:|---:|---:|---:|---:|
| Customer support | 4 | 22 | 11 | 32 | 7 |
| Code generation | 4 | 19 | 11 | 34 | 5 |
| Research | 3 | 17 | 14 | 31 | 5 |
| Developer productivity | 2 | 24 | 15 | 29 | 6 |
| Continuous integration | 4 | 17 | 12 | 29 | 9 |
| Extraction | 1 | 21 | 12 | 32 | 6 |
| **Total** | **18** | **120** | **75** | **187** | **38** |

### What changed in the priority cases

| Items | Decision now tested |
|---|---|
| S1-02, S1-18 | Retain the existing payment tool, check approval for the specific order and amount, and distinguish payment authority from reporting and communication duties. |
| S1-16, S1-49 | Select the required recorder from five available tools. In the carrier case, preserve a valid policy finding and recover only the missing parcel evidence. |
| S2-13, S2-16 | Fork two planning discussions from the same analysis. Install a personal variant without changing the shared skill or hiding its command. |
| S2-20, S2-21 | Scope guidance to Terraform activity while excluding sibling projects. Separate command hints from validation that prevents file creation. |
| S3-04, S3-17, S3-21 | Distinguish tool inventory from permission checks, partition duplicated analysis across parallel assignments and capture both observation period and source location. |
| S4-13, S4-23 | Enforce a call ceiling across concurrent requests. Route pages using verified directory data even when no individual is on call. |
| S5-03, S5-31 | Preserve discussion across line moves and distinguish new occurrences. Use the reviewed file line and side for new GitHub integrations. |
| S5-15, S5-17 | Measure errors among automatic posts and check daily review capacity. Pass producer and consumer evidence through a limited integration context. |
| S6-07 | Save the printed amount, independent calculation and discrepancy before any ERP call. |

### Wording and form checks

| Measure | Before | Revised | [Public examples](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=28) |
|---|---:|---:|---:|
| Mean stem length | 56.9 | 54.5 | 54.0 |
| Median stem length | 56 | 55 | 46 |
| Mean words including choices | 122.5 | 121.4 | 124.5 |
| Stems under 45 words | 4/300 | 52/300 | 6/12 |
| Stems of at least 70 words | 7/300 | 18/300 | 3/12 |
| Direct address | 8/300 | 140/300 | 11/12 |
| Single-answer keys predicted by writing style alone | 30.4% | 29.8% | — |

The average reading load is close to the guide. The bank still has a narrower range of stem lengths and uses direct address less often. The style check influenced editing, so the small change in its result is a diagnostic only.

Running `npm run audit -- --forms` from `emulator/` reached all 300 questions across 1,000 fresh forms. No tagged pair appeared together. Each form averaged 2.5 close parallels to the guide's examples. The score report separates first attempts on these cases from other first attempts, without assuming that anyone has read the guide.

The average form contained 15.0 straightforward, 37.9 applied and 7.1 demanding items. The demanding count ranged from 0 to 15. The emulator records the estimated level with each attempt and shows first-attempt accuracy by level in History. Difficulty remains an editorial estimate. The draw uses the published content weights and has no difficulty quota pending independent learner data. All 300 additional draws across the 15 scenario combinations met the domain targets exactly.

## Original assessment before revision

The rest of this document records the earlier bank, the issues that led to the edits and the proposed examples. The ratings below apply only to that version.

**My estimate against the public examples is 7/10 for wording and 8/10 for difficulty.** These are editorial ratings of resemblance. They cannot establish a percentage match to a live exam, an equivalent score or a probability of passing. The practice bank is useful for timed preparation. Its main weaknesses are repetitive sentence patterns, choices that are too easy to eliminate and a small set of questions with competing interpretations.

I read all 300 stems and their 1,225 answer choices, inspected the proposed keys, and checked the rationales behind the main disputed cases. I used the [November 2026 CCAR-F guide, section 9](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=28), which describes its 12 practice questions as illustrations of exam format and difficulty. Those examples cover four scenarios and are all single-answer. There is less evidence for judging the wording of the developer productivity and extraction scenarios or the frequency and difficulty of Select TWO items. The [exam specification](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=2) confirms that multiple-response items exist. No local first-attempt results were available for calibration. I made no changes to the questions or scoring during this review.

## Decisions for the next edit

**Keep 162, tune 120 and revise 18 first.** A tune means the intended decision is sound but the phrasing, evidence or a competing choice could be better. A priority revision means the scoring premise, technical wording or independence of the choices warrants a second look. It does not imply 18 incorrect keys.

| Scenario | Straightforward | Applied | Demanding | Close wording | Keep | Tune | Revise first |
|---|---:|---:|---:|---:|---:|---:|---:|
| S1 · Customer support | 18 | 28 | 4 | 31 | 24 | 22 | 4 |
| S2 · Code generation | 16 | 33 | 1 | 33 | 27 | 19 | 4 |
| S3 · Research | 17 | 30 | 3 | 35 | 30 | 17 | 3 |
| S4 · Developer productivity | 18 | 29 | 3 | 32 | 24 | 24 | 2 |
| S5 · Continuous integration | 12 | 30 | 8 | 38 | 29 | 17 | 4 |
| S6 · Extraction | 16 | 29 | 5 | 36 | 28 | 21 | 1 |
| **Total** | **97** | **179** | **24** | **205** | **162** | **120** | **18** |

I treated a straightforward item as a direct fact or one clearly signalled decision. Applied items require selecting between credible approaches using facts in the case. Demanding items require combining constraints, tracking dependencies or distinguishing closely related technical behaviours. I assessed the reasoning intended by the question separately from ambiguity in its wording. A difficult product detail may be less representative than a simpler design decision.

For wording, I rated 205 items close, 80 serviceable and 15 in need of clarification. A close item has a natural problem statement, a clear decision and options that fit the same question. Serviceable items often repeat the desired answer in the stem, have one conspicuously weak distractor or sound more like a tutorial. The CSV gives the judgement and a reason for every item. It contains answer clues, so use it after practice.

## How the wording compares

| Measure | Public examples | Current bank |
|---|---:|---:|
| Questions | 12 | 300 |
| Average words in stem and all options | 124.5 | 122.5 |
| Average stem length | 54.0 | 56.9 |
| Median stem length | 46 | 56 |
| Median option length | 17.5 | 16 |
| Stems under 45 words | 6 of 12 | 4 of 300 |
| Stems of at least 70 words | 3 of 12 | 7 of 300 |
| Direct address using *you*, *your* or *you’ve* | 11 of 12 | 8 of 300 |
| Stems starting with *A* or *An* | 1 of 12 | 112 of 300 |

I counted whitespace-separated words, excluding question numbers, answer labels, explanations and shared scenario text. The median is the mean of the middle two lengths for an even-sized set. In the [public examples](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=28), the stem lengths by question are 39, 50, 42, 39, 33, 77, 91, 33, 84, 38, 63 and 59 words. That puts the previously quoted figure of about 55 words closer to the **mean** than the median. The project's current minimum median of 48 would reject these 12 examples using this method. The sample is too small to set hard distribution quotas.

- **Restore a candidate's point of view.** For S3-38, start with the task of producing a report using only filings available on a cutoff date. Show the two date fields and the mistaken filing. Ask what you would change first. Keep third-person narration where a team decision or incident report benefits from it.
- **Vary the amount of evidence.** The newest 140 stems range from 43 to 69 words. Use shorter prompts for specific configuration choices, such as S5-39. Give harder questions a short trace, two distinct inputs or conflicting operational constraints, such as a late response from an earlier commit. The average reading load is already close.
- **Make wrong options fail for a specific reason.** S2-31 offers alphabetical investigation order. A more credible alternative would rank by failure frequency, ignoring investigation cost. For S4-35, offer the exact reproducer on a different revision or a faster build that omits an affected profile. For S6-36, compare a key-aware JSON diff with a validator that checks only the new schema.
- **Avoid turning answer length into a new target.** The existing style audit scored 30.4% on 275 single-answer items using punctuation, digits and common words, compared with 25% chance. This is a useful diagnostic. It cannot detect a plainly irrelevant alternative or a correct choice that simply restates the requirement.

One correction for the study material is worth making at the same time. The [preparation guide](PREPARATION_GUIDE.md) and [research notes](research/official-sources.md) say 11 out of 12 sample keys are A. In the linked v1.1 guide I counted **10 A and 2 B**, with B on [question 2](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=29) and [question 7](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=32). Remove the answer-position advice or correct the count. The emulator already shuffles the options.

## How the difficulty compares

Using the same judgement on the guide, I classify examples 4, 5, 7 and 10 as straightforward, 1, 2, 3, 6, 8, 11 and 12 as applied, and 9 as demanding. That rough 4/7/1 split looks similar to the bank's 97/179/24. Reclassifying one public example moves its share by over eight percentage points. The guide provides no reason to force this mix on a real sitting.

**The typical decision is close. Some forms are easier to solve by elimination.** Among the 140 additions I rated 54 straightforward (39%), versus 43 among the first 160 IDs (27%, including the eight revised cases). Several newer stems supply the solution and ask the reader to recognise it. Stronger examples worth using as models include S1-17 for matching concurrent results, S3-18 for cost-constrained recovery, S4-20 for separating conversation and file state, S5-13 for partial batch failures, and S6-41 for a seemingly safe transformation that corrupts legacy identifiers.

The bank covers all 30 task statements. The counts of 81, 54, 60, 60 and 45 match the [published domain proportions](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=3). Content balance alone does not ensure equally difficult mocks.

- Across 1,000 fresh 60-item forms, the mean counts were 19.46 straightforward, 36.06 applied and 4.49 demanding. Individual forms ranged from **0 to 12 demanding items**. Combinations S1/S2/S3/S4 and S1/S3/S5/S6 averaged 2.51 and 6.66 respectively. This is a consequence of the editorial labels and current draw algorithm.
- **995 of 1,000 forms included a priority revision**, averaging 3.87 per form. Five of 25 Select TWO questions were flagged for priority revision, compared with 13 of 275 single-answer items. Review these pairs for independence before adjusting their frequency.
- No tagged related pair appeared together in those fresh forms. Seeing a close analogue of a public example during preparation can still inflate apparent readiness. Tag examples such as S1-04, S3-01, S3-13, S5-01 and S5-14 for exposure reporting. Use a fresh variation to measure transfer.
- First address the priority cases. Then add demanding alternatives in S2 and S4, especially cases about competing scopes, tool permissions and incomplete execution traces. Prefer realistic tradeoffs over more obscure flags. Consider balancing forms by difficulty only after collecting independent learner results.

## The 18 priority revisions

These are ordered by how frequently I saw them across seeds 1–1,000. The changes are proposals for the next editing pass.

| Item | Forms | Problem and proposed fix |
|---|---:|---|
| S2-21 | 290 | An argument hint improves discoverability but does not validate resource names. Require argument checks and a stop before files are created. Compare S2-42 and the [skills reference](https://code.claude.com/docs/en/skills#pass-arguments-to-skills). |
| S2-20 | 285 | The stem requires edit-only loading. A read can also activate a path rule. Ask about working on matching files in the tree. See [Claude Code memory](https://code.claude.com/docs/en/memory#path-specific-rules). |
| S3-04 | 283 | The [SDK documents different names in startup and call events](https://code.claude.com/docs/en/agent-sdk/subagents). Check both Task and Agent, or provide a normalised inventory, before inferring that a [deny rule hid the tool](https://code.claude.com/docs/en/agent-sdk/permissions). |
| S2-16 | 280 | A shared skill with an optional verbose argument can keep its concise default. Specify that no shared files may change if a separate personal skill is the intended answer. |
| S1-18 | 269 | There are three plausible mandatory controls, including disclosure. State that the two funded controls must prevent unauthorised money movement, or give impact data to rank all three. |
| S6-07 | 265 | Keeping the printed total and recalculating it downstream also satisfies the question. Require the discrepancy and both totals to exist before ERP submission. |
| S3-21 | 263 | A report published in 2026 may describe a 2024 observation. Require observation period separately from publication date and source location. |
| S5-15 | 248 | Specify the fraction of posted comments that are incorrect. Require validation that the chosen threshold also leaves at most 30 findings a day for triage. |
| S3-17 | 244 | Shared sources can support independent analyses. Specify duplicated questions and a requirement to keep both lines of work parallel. Otherwise a shared fetch cache can solve the stated cost problem. |
| S1-02 | 229 | The proposed pair of replacement tools could enforce the refund ceiling. State whether the small-refund tool validates the limit, or whether the existing tool must be retained. |
| S1-49 | 217 | Both keys restate that coverage depends on establishing a loss. Make one choice about preserving completed policy evidence and the other about recovering only missing carrier evidence. |
| S4-13 | 201 | Repeated calls could catch the only runaway described. Show an alternating loop and state a maximum allowed spend or call count. |
| S5-31 | 198 | Label the diff-position integration as a legacy adapter or use file line and side. [GitHub's review comment API](https://docs.github.com/en/rest/pulls/comments#create-a-review-comment-for-a-pull-request) is retiring the position parameter. |
| S5-17 | 170 | The full PR is viable for two small files. State that the complete change exceeds the integration pass budget or that it must use only structured handoffs. |
| S5-03 | 166 | Asking for unresolved findings can still repost the same comments. Separate detection from publication and require stable matching and updating existing threads. |
| S4-23 | 112 | A schema cannot identify the correct owner. Establish that the underlying directory lookup is accurate and show an example of a parsing error, or require source verification. |
| S1-16 | 85 | The scenario names four tools and this item introduces a fifth. Specify the full inventory or say that the original four tools remain available alongside the outcome recorder. |
| S2-13 | 68 | If both attempts edit the checkout, a [conversation fork and a worktree](https://code.claude.com/docs/en/cli-reference) address distinct concerns. Scope the task to comparing plans or include isolated file state in the key. |

## Two example rewrites

These are original suggestions. Both keep the underlying learning objective.

### S5-03 · Avoid duplicate review comments

Your reviewer runs on each push. A finding remains valid after its line moves and its explanation changes slightly. The author wants the existing discussion preserved, a new comment for a newly introduced defect, and no repeated notification for an unchanged finding. What should the publishing step do?

- A. Give the model prior comments and publish each issue it still considers unresolved.
- B. Match findings to existing threads using stable issue and code context, updating changed threads and opening only new ones.
- C. Suppress every finding previously reported for the same file and rule until the author resolves the original thread.
- D. Deduplicate using the current line number and full comment text, preserving the earlier thread for reference.

**Best answer B.** Prior context helps the reviewer, but the publishing step must distinguish a moved issue from a new defect. C loses separate defects in the same file. D treats a new line number or wording as a new issue.

### S6-07 · Reconciliation before submission

Your extraction service must hold mismatched invoices for review before any ERP call. An auditor must see the printed amount, the independently calculated amount and the reason for the hold in the saved extraction record. Which design meets those requirements?

- A. Preserve the printed total and line items, then have the ERP return discrepancies for the review queue.
- B. Let the model emit both totals and a conflict flag, routing on that flag without recalculating the amounts.
- C. Preserve the printed amount, compute the total from extracted charges in code and save both amounts and the comparison before routing.
- D. Recompute the amount in code and replace the total before submission, keeping the difference in an operational log.

**Best answer C.** A checks too late. B does not independently verify the arithmetic. D removes the original amount from the record that the auditor needs.

## Verification and next measurement

The distribution estimates use the current `buildExam` with integer seeds 1–1,000 and no prior exposure. I joined the selected IDs to the editorial ratings in the CSV. The existing `npm run audit -- --forms` from `emulator/` also confirmed exact domain counts in 300 fresh draws across all 15 scenario combinations. The wording statistics are specific to this revision.

For a stronger difficulty estimate, recruit learners who have not seen the keys. Mix fresh cases with the public practice questions, record prior exposure, and compare first-attempt accuracy, response time and which wrong answers attract informed learners. Start with the items flagged here. Have an independent reviewer choose a key without seeing the intended one. If capable reviewers consistently defend a second option, fix the premise before using the scores to assess readiness. The [published scoring method](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=36) uses standard setting and equating, so emulator percentages alone cannot establish a live pass prediction.
