# CCAR-F question bank reassessment

14 December 2026 · [Assessment of all 300 items before this revision](QUESTION_REASSESSMENT.csv) · [Earlier review](QUESTION_BANK_REVIEW.md)

## Revision results

**All 9 priority questions were fixed, 56 were refined and 9 were replaced.** The 74 targeted items have new stems and choices. The other 226 retain their wording, with six receiving only new grouping metadata. IDs, answer positions, response formats, task assignments and scenario counts are unchanged. Existing history continues to count earlier encounters with these IDs. This includes the nine replacements.

| Priority items | What changed |
|---|---|
| S1-18, S1-47 | Five comparable payment checks use the stated $500 policy. The settlement case gives the investigation outcome and the processor's acceptance date. |
| S3-46, S4-32 | Handoffs must preserve page citations and progress, or separate reproduction evidence from completed patch checks. |
| S4-07, S4-16 | Billing instructions must stay out of unrelated sessions. The debugging case requires space for a full trace and a durable record of excluded causes. |
| S4-34, S5-37, S6-28 | The transaction log identifies the successful attempt. CI has saved evidence before reaching its limit. Separate executions can return the same file. |

| Replacement | Decision in the new question |
|---|---|
| S1-28 | Choose the next action after an order lookup while enforcing payment policy. |
| S4-28 | Scope personal instructions across repositories. |
| S4-39 | Use the deployment catalog and issue tracker together to trace a live build. |
| S5-33 | Share a tracker configuration while keeping credentials and an experimental server private. |
| S5-36 | Supply test fixture conventions for the target branch when the PR also changes guidance. |
| S5-38 | Recheck a prior finding after a caller changes, accounting for an unchanged caller. |
| S5-39 | Compare dismissal rates by code pattern and prompt version. This also covers the feedback loop in task 4.4. |
| S6-35 | Give the agent a compact catalog of current supplier formats. |
| S6-43 | Require an extraction call when the document type is still unknown. |

**Mock verification.** The four pairs identified below appeared together on 210 of 1,000 fresh forms before the edit and zero after it, using the same seeds. All 300 questions appeared at least once. None of the 67 tagged pairs appeared together. All 300 additional forms across the 15 scenario combinations met the exact domain targets. The engine can still allow related items when its alternatives are constrained. The bank validation and all 46 tests passed.

**What remains uncertain.** The current estimates are 69 straightforward, 192 applied and 39 demanding. Fresh mocks averaged 7.3 demanding items. No difficulty quota was added. The wording classifier rose from 29.8% to 34.9% across single-answer items, with the highest result in extraction at 19/45. This suggests a remaining risk of answer cues. The [first-attempt report](../README.md#measuring-first-attempts) supports comparisons using current revisions. No independent learner results were available. The [public examples](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=28) remain the reference for wording and difficulty.

## Assessment before this revision

The following ratings, counts, proposed rewrites and CSV describe the bank that led to these edits. They contain answer clues.

**Estimated resemblance to the public exam examples is 8/10 for wording and 8/10 for difficulty.** Wording has improved from the earlier 7/10. The difficulty estimate stays at 8/10. Stronger choices have made several cases more useful, but a few easy eliminations remain and some sets demand more technical recall than the public examples. I would use this bank for timed practice and diagnosis. I would give the most weight to first attempts on unfamiliar cases.

These are editorial judgments. The [November 2026 guide, section 9](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=28) provides 12 examples intended to illustrate format and difficulty. All 12 have one answer and cover only four scenarios. Evidence is thinner for developer productivity, extraction and multiple-response questions. The [exam specification](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=2) confirms multiple-response items without publishing their frequency. The [scoring section](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=35) describes formal standard setting and equating. The ratings below cannot establish live question overlap, an equivalent score or the probability of passing.

## What I would change

**Keep 226, refine 56, address 9 first, and treat 9 as supplemental practice.** I read every current stem and all 1,225 choices, selected the best answer or pair with the key markers hidden, then compared selections with the stored keys. All 300 matched. I checked the rationales for disputed cases. This was a repeat review by the same assistant with prior familiarity, so the agreement measures consistency only. An independent reviewer or a learner could still reasonably defend an alternative.

Of the previous 18 priority cases, I would now keep 14, polish S1-49, S2-20 and S5-17, and revisit S1-18. Among the remaining eight current priority cases, six came from the 120 tuned items and two from the 162 unchanged items. S3-04 now checks both names for the delegation tool. S5-03 handles moved findings, S5-15 defines the error denominator and S6-07 requires reconciliation before submission.

| Scenario | Straightforward | Applied | Demanding | Keep | Refine | Priority | Supplemental |
|---|---:|---:|---:|---:|---:|---:|---:|
| S1 · Support | 12 | 32 | 6 | 38 | 9 | 2 | 1 |
| S2 · Code generation | 15 | 30 | 5 | 40 | 10 | 0 | 0 |
| S3 · Research | 8 | 32 | 10 | 40 | 9 | 1 | 0 |
| S4 · Developer productivity | 18 | 28 | 4 | 36 | 8 | 4 | 2 |
| S5 · Continuous integration | 9 | 29 | 12 | 37 | 8 | 1 | 4 |
| S6 · Extraction | 9 | 34 | 7 | 35 | 12 | 1 | 2 |
| **Total** | **71** | **185** | **44** | **226** | **56** | **9** | **9** |

The CSV gives a reason for each judgment and includes the current stems. It contains answer clues. “Close” means the stem and choices read like a credible exam decision, “Serviceable” indicates an opportunity to improve phrasing or competing answers, and “Revise” identifies the highest-priority wording or fairness risks. I rated 241 close, 50 serviceable and 9 revise. A well-written item can still need spacing from its near twin or belong in supplemental practice.

## Nine priorities

“Forms” counts appearances in 1,000 fresh 60-item mocks, seeds 1–1,000. At least one priority case appeared on 854 forms. The revisions below would make the intended keys easier to defend and the distractors harder to dismiss.

| Item | Forms | Problem | Smallest useful revision |
|---|---:|---|---|
| [S1-18](../emulator/questions/s1-s3-extra.json#L16) | 268 | The $500 threshold appears only in an answer. Three alternatives concern discounts, receipts or reporting, making the two payment controls conspicuous. | Put the threshold in the case. Offer five pre-payment checks, including plausible checks bound to the wrong entity. See the example below. |
| [S4-34](../emulator/questions/s4-cases.json#L66) | 226 | The final value cannot identify the writer. “Commit log” could mean Git history or a record of database writes. | State that exactly one attempt committed and the transaction log maps it to a request ID. Keep the flag change between attempts. |
| [S1-47](../emulator/questions/s1-cases.json#L234) | 217 | The rationale assumes acceptance supersedes the mandatory same-day rejection investigation. The policy never says whether the investigation was completed. | Show a closed rejection investigation and the new acceptance timestamp, or limit immediate investigation to unresolved rejections. |
| [S4-32](../emulator/questions/s4-cases.json#L40) | 203 | Only the two correct options are instructions. A wrong option explicitly describes its own omission. | Write all five as handoff contents. Make each incorrect bundle plausible on first reading. See the example below. |
| [S3-46](../emulator/questions/s3-cases.json#L210) | 193 | A restart point plus the list of extracted figures could avoid repeat work. The option loses citations, yet the question asks only about resuming. | Specify completed pages 1–24, resumption at 25 and a requirement to preserve page citations without rereading. |
| [S5-37](../emulator/questions/s5-cases.json#L162) | 181 | The item leaves open whether the caller received the confirmed finding before the turn limit. | Add “The job has saved the first finding as a workflow artifact.” Keep termination and coverage reporting as the decision. The [CLI reference](https://code.claude.com/docs/en/cli-reference) defines the turn cap. |
| [S4-07](../emulator/questions/s4-devprod.json#L76) | 150 | A root guide with an explicitly scoped billing exception could meet the behavioural goal. | Require automatic loading inside billing and no billing instructions in sessions outside it. See [Claude Code instruction loading](https://code.claude.com/docs/en/memory#how-claudemd-files-load). |
| [S4-16](../emulator/questions/s4-devprod.json#L184) | 129 | The two keyed options refer to one another. All three wrong options retain or append bulky evidence. | Ask which evidence must survive and how to reduce context. Offer compact summaries that omit a ruled-out cause or lose access to the supporting trace. |
| [S6-28](../emulator/questions/s6-cases.json#L16) | 58 | A redelivered result can have the same execution ID. Counting distinct executions could then address the exact incident. | Show two separate executions of file A, one each of B and C, and none of D. Four execution IDs now unambiguously fail to demonstrate four-file coverage. |

Four of 25 Select TWO questions are priorities, compared with five of 275 single-answer questions. This is a reason to inspect how pairs are written. It provides no evidence about the live proportion of Select TWO questions. Also revise S2-20, where the correct answers alone begin with “Commit a”, and S4-21, where one choice largely addresses both failures.

## Wording

| Measure | Guide examples | Bank before the edit | Current bank |
|---|---:|---:|---:|
| Mean stem length | 54.0 | 56.9 | 54.5 |
| Median stem length | 46 | 56 | 55 |
| Mean words including all choices | 124.5 | 122.5 | 121.4 |
| Median choice length | 17.5 | 16 | 16 |
| Fewer than 45 stem words | 6/12 | 4/300 | 52/300 |
| At least 70 stem words | 3/12 | 7/300 | 18/300 |
| Direct address using *you* or *your* | 11/12 | 8/300 | 140/300 |
| Starts with *A* or *An* | 1/12 | 112/300 | 78/300 |

The mean reading load is close. Variation is still noticeably smaller. In the 275 single-answer items, the shortest and longest complete questions contain 81 and 157 words. In the 12 examples the range is 70–190. The median gap between the shortest and longest choice in one item is three words here and five in the guide. Let real alternatives take the space they need.

**The editing pass is detectable by voice.** Among the revised 138, 136 address the candidate directly and 51 have fewer than 45 words. Among the unchanged 162, only four use direct address and just one is under 45 words. A learner can notice a change in writing style even within one scenario. Start with the unedited cases that have extra setup. For example, shorten S3-38 to “You need filings public by March 31. The search returns a December filing published in May. Both archive filters are labelled ‘date’. Which change would prevent this result?” Keep third-person incident reports when they are the natural way to present evidence.

The existing style-only classifier scored **29.8%** across 275 single-answer questions, versus 30.4% previously and 25% chance. It uses punctuation, digits and common words, holding out each scenario in turn. It excludes multiple-response questions and cannot detect the linked choices above. The small change after repeated editing against this test is weak evidence. I would stop optimizing that number.

## Difficulty and coverage

Straightforward cases turn on one clearly indicated rule. Applied cases use facts to distinguish credible approaches. Demanding cases require reasoning across constraints, time, identity or dependencies. The judgment concerns the decision itself. Ambiguity and obscure syntax do not earn a higher difficulty rating.

- Applying the same rubric to the examples gives **4 straightforward, 7 applied and 1 demanding**. Public questions 4, 5, 7 and 10 are straightforward and 9 is demanding. The bank's single-answer subset is **68, 173 and 34**. I would expect the central experience to be broadly similar, with a somewhat heavier concentration of multi-constraint decisions in CI and research. One example changes the public proportion by 8.3 percentage points.
- The 12 closest bank analogues score **3, 8 and 1** on the same rubric. The analogues are intentionally similar and should carry less weight when judging transfer after studying the guide. In contrast, 10 of the 25 Select TWO items are demanding in this review. Their difficulty is harder to benchmark.
- The stored labels are **75, 187 and 38**. This pass agrees on 224 of 300, and every disagreement is one level. Using the stored labels, the middle 90% of fresh forms contained roughly 4–11 demanding items. Only one of 1,000 had none. Using this review's ratings, the corresponding interval was 5–13, with a mean of 8.9. I would collect independent first attempts before imposing fixed difficulty quotas.
- Keep **S1-24, S2-28, S3-48, S4-35, S5-13 and S6-41** as models. The wrong choices fail for distinct reasons involving policy dates, rollback versions, dependent evidence, build profiles, batch deadlines or legacy IDs. Those distinctions supply difficulty without relying on longer prose.

### Four pairs that still appear together

The audit found zero collisions among **already tagged** families. A manual comparison found four additional pairs worth separating. At least one of these four appeared together on **210 of 1,000** fresh forms. Counts overlap. Each pair uses distinct text to test a similar decision.

| Pair | Forms together | Recommendation |
|---|---:|---|
| S2-08 and S2-37 | 104 | Both start from a 900-line memory file and end in scoped rules. Keep S2-37 and make S2-08 a conflicting import diagnosis, or add S2-08 to the existing family. |
| S1-27 and S1-49 | 61 | Both use partial carrier evidence and an alternate lookup. Ask one about a failed payment-history source, retaining only the other carrier case. |
| S1-50 and S6-12 | 36 | Both require oversampling and weighting. Keep the stronger numeric case and ask the other about detecting errors among apparently safe automatic decisions. |
| S1-15 and S5-23 | 32 | Both distinguish a valid empty result from a timeout. Have one test per-item recovery from a mixed result, or keep these on separate mocks. |

### Move some recall into supplemental practice

I would keep S1-28, S4-28, S4-39, S5-33, S5-36, S5-38, S5-39, S6-35 and S6-43 available for study. These are editorial flags for depth of recall. This recommendation reflects how much detail the public examples require. It makes no prediction about individual live items. In 221 of 1,000 fresh forms, two or more of the four flagged CI switch questions appeared together. The [CLI reference](https://code.claude.com/docs/en/cli-reference) supports the distinctions. The [guide's CI tasks](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=16) give greater prominence to non-interactive execution, structured findings, prior review context and project standards.

Use the space for decisions that have thinner coverage even though all 30 task codes appear. Preserve the domain mix by exchanging cases within a domain.

- **3.6, CI.** Replace one switch-identification case with a test generator that receives the tests but lacks the target branch's fixture conventions. How should the workflow supply them without trusting rules introduced in the proposed diff?
- **4.4, validation and feedback.** Ask what to log when two code patterns share a finding category but only one is usually dismissed. Compare a stable pattern identifier linked to reviewer disposition with file-level and severity-only aggregation. The [guide explicitly names this feedback loop](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=18).
- **5.1, long context.** Extend the middle-page failure in S6-14 to a single-request constraint. Compare a concise front-loaded summary and labelled evidence sections with simple repetition or larger output budgets. The [guide addresses positional effects](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=20).

## Two example rewrites

These are proposals for the next edit. They do not change the running emulator.

### S1-18 · Payment authorization

An audit found that verification for one account was reused for an order owned by another. A second refund for $750 relied on approval for a smaller payment on the same order. Your policy requires a verified order owner for every refund and Tier 2 approval of the exact refund for amounts over $500. Which TWO checks should the payment service perform before issuing credit?

- A. Match the verified account from the identity service to the owner returned for the requested order.
- B. Match the order number to the most recent order discussed in the verified conversation.
- C. Match the approval for a refund over $500 to the proposed order and amount in the approval service.
- D. Match the proposed amount to the unused balance on any approval issued for that customer.
- E. Match the proposed order to an approved order and accept any amount below the original purchase price.

**A and C.** All five actions are checks at the right stage. The candidate must identify what the evidence actually authorizes.

### S4-32 · Reproducible handoff

A teammate has a clean checkout and access to shared CI artifacts, but cannot open your session or working directory. They need to reproduce a reported failure on its original revision and finish evaluating your patch without repeating completed checks. Which TWO records should you send?

- A. The patch artifact, latest branch name and aggregate pass count across all supported environments.
- B. The affected commit, failing input, reproduction command and expected and observed results.
- C. The incident link, reproduction command for the latest branch and current CI summary.
- D. The patch artifact, results for each environment tested and remaining verification steps.
- E. The original commit, stack trace and path to the failing fixture in your local checkout.

**B and D.** The first record reproduces the original failure. The second gives the recipient a usable patch and a precise stopping point. Grammar no longer identifies the pair.

## Verification and limits

I counted whitespace-separated words, excluding numbering, option letters, explanations and the shared scenario. I compared the current stems by ID with the [original CSV](QUESTION_REVIEW.csv). All 138 previously flagged stems changed and all 162 other stems stayed the same. The assessment CSV retains both the bank estimate and this review's estimate without changing the app.

From `emulator/`, `npm run validate` confirmed 50 questions per scenario, 25 multiple-response items and domain totals of 81/54/60/60/45. All 42 tests passed. `npm run audit -- --forms` reached all 300 IDs in the 1,000 fresh draws and matched exact domain targets in 300 additional draws across all 15 scenario combinations. For the new counts, join each `buildExam(bank, { seed })` result for seeds 1–1,000 to the review CSV by ID. Count a pair only when both IDs appear. Domain proportions follow the [published blueprint](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf#page=3).

Targeted technical checks included [SDK output replacement](https://code.claude.com/docs/en/agent-sdk/hooks) for S1-09, [subagent naming](https://code.claude.com/docs/en/agent-sdk/subagents) and [tool permissions](https://code.claude.com/docs/en/agent-sdk/permissions) for S3-04, [forced selection and strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/implement-tool-use) for S3-15 and S6-01, and [batch expiration](https://platform.claude.com/docs/en/build-with-claude/batch-processing) for S6-09. These checks complement the editorial review. I did not run every proposed API configuration.

There were no local learner results to calibrate against. For the next measurement, ask unfamiliar learners to attempt fresh single-answer cases alongside the public examples in a mixed order. Record prior exposure, first-choice accuracy, time and the most attractive incorrect option. Evaluate Select TWO separately. Have an independent reviewer try to defend the runner-up in each priority case before using those cases as readiness evidence.
