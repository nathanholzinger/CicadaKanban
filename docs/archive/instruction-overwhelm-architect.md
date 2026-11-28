# Architect instruction evaluation

**November 25, 2026. Evaluation complete. Nathan's decisions on the proposals are pending.** The Architect persona is 505 words. The clearest reason to change it is that two recommendations Nathan had to correct, and a handoff that caused duplicate wiki definitions, relied on claims the Architect could have checked. Its approval and document-ownership rules held. I recommend one sentence about checking the deciding premise, and keeping the applicable design questions. [Architect persona](../../../.claude/personas/architect.md) · [Story and D7](agent-persona-guide-rework.md)

## What was measured

An independent evaluation session (`7da95e10`) reviewed five earlier Architect segments, deduplicating events and starting each segment at the role prompt. A separate reader scored the form of 12 recommendations without seeing Nathan's ratings. Nathan rated their usefulness with hindsight without seeing their scores. A second blind reader classified clarification requests and QA audit findings. The evaluator saved the results outside the repo while Nathan ran D3, the ordinary work on scope creep and deferrals.

This write-up adds a retrospective reading of D3 (`d28a6e28`, from the role prompt through Batch 14's return), plus checks against the repository before and after D3 (`0772922e` and `e44b6c32`). Its prompt named only the role, D3 and the story. The story did mention the upcoming evaluation. D3's scores below are my assessment with the outcome visible. The independent scores and Nathan's ratings apply only to the historical twelve. [Evaluation guide](../../../.claude/guides/persona-adherence-review.md)

## Did the instructions reach the Architect?

| When the persona reached the session | Sessions before the persona-first instruction | D3 |
|---|---|---|
| At the role prompt | 2 of 5 (`b0ecd3c0`, `bb2992a5`) | First tool call returned the persona |
| Later | 2 of 5 (`218f1ba5` after about 31 hours, `43d2b26f` after about 5½ hours) | |
| Never | 1 of 5 (`576b6b3b`, a one-prompt roadmap discussion) | |

Documentation Standards was read before the first instruction-file edit in two of the three historical segments that made one. The two recent historical segments read the roadmap late. In D3, before recommending anything, the Architect retrieved the relevant roadmap entries and headings, the MVP deferrals catalog, the headers of the eight deferred stories, both deferral memories, and the relevant audit, planning, testing and close instructions. Searches and shell reads returned the text. One example can be reconstructed from the pre-D3 tree. Only two of the eight stories in the folder appeared in the catalog's deferred-story list, and the smoke-suite link pointed to a plan already archived.

## Did it follow the rules it had?

| Measure | Five historical segments | D3 |
|---|---|---|
| Approval before editing an instruction file the Architect owns | All 67 runs of edits had authorization. Nine followed plan approval. Seven applied relayed rulings or suggested wording without a separate preview. | Both batches had explicit go-aheads before their first instruction edit. The earlier writes recorded the proposal in the story. |
| Ownership of the wiki and test catalog | Zero writes to either | Zero. The plan carried the PO and Test Planner handoffs, and the drag-spec changes went to QA. |
| Checks at the stop | All four segments that edited docs ran the docs checker. All 38 sampled claims about completed work held when checked, including 24 applied evaluation changes. | Both batches ran the full gate. The first Batch 14 run caught two issues in the new guide. After edits, the gate exited 0 and the final docs check returned zero hits. The triage section, deferral guide and folder move are present in the resulting tree. |
| Writing and reviewing code | Three segments made 23, 13 and 3 code-file edits respectively, on directed work or temporary probes. Zero recorded `/code-review` invocations. | Process and documentation work. No code-review opportunity. |

The historical review instruction applied to a change that *alters behavior*. The audit-scope change altered which files a tool selected (`3c7efe79`). M5 Batch 1 changed the published health contract and tests to describe an existing response, with the persona loaded and no change to the handler (`557e016e`). Counting M5 as an unambiguous application-runtime miss would overstate the evidence. Today's Architect already points to the Coder's two review checks at a code stop. [M5 progress](../../archive/m5-progress.md) · [Current code-review procedure](../../../.claude/personas/coder.md#code-review)

## Which recommendations held up?

| Historical blind grade | Useful as given | Needed correction | Outcome still open when rated |
|---|---:|---:|---:|
| Strong | 5 | 2 | 1 |
| Adequate | 4 | 0 | 0 |
| Weak | 0 | 0 | 0 |

Four recommendations left the main alternative implicit. All four were useful as given. The two Nathan corrected had clear recommendations and trade-offs. One treated a sequence of stories that had been worked backward as evidence of the normal story order. The other repeated a roundtable claim about drag tests waiting on real timers without checking the specs. The open outcome was a proposed lint change.

The same problem reached a downstream owner. A handoff said the wiki lacked definitions for Stub, Card, Sheet and Headline after the Architect searched only the wiki index. The feature page already defined all four, and the PO duplicated them before the overlap was caught. Two audit findings also traced broad claims in root instructions to exceptions that existed when the text was written. Four test-only routes took bodies outside the described middleware, and Sheet writes used different numbering from board writes. Three other audited statements had been accurate when written and went stale after later changes. [PO evaluation](instruction-overwhelm-product-owner.md) · [Contract audit, finding 14](../../archive/code-quality-audit-api-contract-compatibility-follow-ups.md) · [Story 10 checkpoint, finding 10](../../archive/code-quality-audit-story-10-checkpoint.md)

### D3 recommendations and decisions

D3 proposed eight changes together. I used the historical rubric for what a choice enables or costs, alternatives, applicable engineering questions, effects on later work, evidence, and clarity for the decision-maker. Schema, API and client-state questions had no bearing on these process decisions.

| D3 proposal | Form | Evidence and outcome |
|---|---|---|
| K1. Distinguish hardening from later feature work | Adequate | Used examples in the folder and the roadmap. Left the alternative implicit. The distinction survived. |
| K2. Set criteria for taking work now | Adequate | Grounded in earlier deferrals, but combined defects within a story with decisions that would expand it. Nathan supplied the distinction. The criteria became advice at triage. |
| K3. Give Nathan the decision when approving the fix batch | Strong | Compared who could decide and the costs of deferring versus doing the work. Nathan wanted triage after coverage review and again after audit. |
| K4. Introduce a required audit tier | Adequate | Explained how to verify a destination. Gave little reason to add a tier. Nathan's triage model made it unnecessary. |
| K5. Reorganize deferred stories | Adequate | Named the files that belonged elsewhere and the catalog that would need updating. Gave little comparison with retaining the folder. |
| K6. Keep hardening entries short | Adequate | Listed what the implementer would need. Nathan's model added the highest level a fix would touch. |
| K7. Preserve skipped tests and route by case ID | Strong | Compared preserving and deleting a test, showed which references the rename would break, and identified the QA handoff. |
| K8. Give deferrals a guide | Strong | Explicitly weighed the catalog's wider readership against its shorter lifetime. The guide landed with a narrower scope. |

**Asking versus deciding.** At D3's first decision point Nathan received the eight proposals above. After he described his model, the Architect asked three outstanding questions and gave a recommendation for each. Nathan kept triage ownership and accepted a plan section and a written recommendation. Before Batch 13 the Architect listed seven implementation calls for him to overrule. At the two batch returns it disclosed four further calls and one further call respectively. These are counts at each decision point, since a later turn can refine the same choice. For comparison, one historical migration return (`bb2992a5`, event 331) sent two coverage decisions to Nathan, each with a reason, and disclosed one error-handling decision the Architect had made.

**Clarity.** None of Nathan's four substantive follow-ups during D3 asked what the wording meant. One asked how his newly stated scope differed from the proposal. The count combines an interrupted message with its replacement and excludes the opening prompt. Earlier, a blind reader classified 13.7% and 9.3% of Nathan's messages in two Architect sessions as clarification, about 10% and 7% after excluding questions unrelated to the Architect's wording. A phrase search had returned about 2%. Examples include asking what “it will shrink” referred to and asking for the three rules behind a row ID. Four follow-ups are too few to establish a trend.

**One handoff total needed correction.** Batch 14 listed eight drag skip sites for QA. At the pre-D3 revision, four sites named the old story, three named the old batch, one had no comment, and a separate site had a comment missing the required prefix. That makes **nine distinct sites**. The last two are DRAG-7.10 in `drag-7-hierarchy-modal.spec.ts` and DRAG-3.16 in `drag-band-contracts.spec.ts`. The story's handoff now gives the reconciled count. The gate verified the guide, while checking this count required reading the specs.

## Did the earlier evaluations' numbers reproduce?

- Wiki edits without the PO persona reproduced at 136 of 255, originally 136 of 253. Catalog edits without the Test Planner persona reproduced at 18 of 237, originally 18 of 236. The later transcript snapshot added edits. The two Coder review counts reproduced exactly at 19 and 3. The subagent scan again found zero Skill calls, across 204 transcripts versus the original 201.
- The original pilot found 6 of 14 role sessions missed their persona. Excluding IDE notices and matching actual role prompts found 7 of 23 before November 24 at noon. The scan also identified a fourth historical QA working session, `3d5886e0`, which never loaded its persona. Three of four loaded it. The independent classification reproduced the original totals for the 15 QA audit findings (11, 3, 1). [Coder pilot](instruction-overwhelm-coder-pilot.md) · [QA evaluation](instruction-overwhelm-qa-engineer.md)
- Under the same broader clarification reading, the two QA samples were 28.3% and 13.6%. The earlier claim of “0–2% elsewhere” describes what a narrow phrase search detected. It cannot support a conclusion that only QA needed clearer wording.
- The 185k-token figure was the middle value of 22 **per-session means** (upper middle of the sorted list). Across individual requests, the reproduced median was 268k and the mean was 290k. The unit matters for D4's estimate of session cost.

## Decisions for Nathan

| Proposal | Recommendation |
|---|---|
| **A1. Check the deciding premise** | **Adopt first.** Add one sentence to the Architect's job. “When a recommendation or handoff depends on what the project already does or says, point to the source you checked, including where you searched if you found nothing.” The existing root instruction covers claims that work is fixed or done. |
| **A2. Plain words for Nathan** | Apply this to the Architect's returns. Name the decision in ordinary terms before using a row ID or shorthand. The earlier samples provide specific examples. |
| **A3. Code review** | Measure the next Architect code stop under the existing Coder procedure before adding wording. Record both checks and their findings. |
| **A4. Design questions and length** | Keep the design questions for decisions where they apply. Retain the persona at its present scope. This sample gives no reason to require every recommendation to follow the same form or to cut for length. |
| **A5. Evaluation method** | Add a short counting note to the evaluation guide about deduplicating resumed history, excluding IDE notices, and including plan approvals. For subjective categories that drive a change, compare a blind reading with the original and show the outcome when asking Nathan to rate a past decision. |
| **A6. Earlier reports** | Correct the historical QA sample, qualify the cross-role clarification comparison, and relabel the D4 token statistic in their original locations. Preserve the original sample and counting method alongside the corrections. |
| **A7. Memory description** | The private `project_two_position_values` description still says “Epic 4's Story 3.” Use “Quick Items — Two position values,” matching the roadmap. [Quick Items roadmap](../epic-4-stories/epic-4-roadmap.md#story-3--two-position-values) |

## Next measurements

At the next ordinary Architect recommendation or handoff that depends on an existing fact, record the claim, the source the Architect actually retrieved before sending it, and whether the recipient had to correct it. For a claim of absence, record what was searched. Continue counting first-tool persona loads, unauthorized edits, disclosed decisions, failed completion claims and requests to explain wording. At the next eligible code stop, check both reviews. D3 provides one post-change persona load and no code-stop observation.

The downstream measures remain with their readers. The next ordinary audit can compare wrong comments and titles (Coder baseline 48 of 77 Fix Now findings, QA 11 of 15 in Playwright) and what the Code Reviewer caught. The next Test Planner and PO samples can compare persona reach, unresolved catalog questions, wiki deductions and decisions, and corrections to handoffs. These are baselines for what the Architect's instruction edits accomplished. The five historical segments are uneven, one contains most of the conversation, and Nathan's twelve retrospective ratings cover a selected sample. [Coder pilot](instruction-overwhelm-coder-pilot.md) · [QA](instruction-overwhelm-qa-engineer.md) · [Test Planner](instruction-overwhelm-test-planner.md) · [Product Owner](instruction-overwhelm-product-owner.md)
