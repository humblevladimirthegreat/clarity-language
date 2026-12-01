# English helper: spell the closed forms, show the frame

**Status:** IN PROGRESS: Phase 1 done (2026-11-13). Phase 2 done (2026-12-01, commit `8b2fe79`) except step 3 (deferred, below) and its paid run (blocked on open decision 1). Gate: `npm test` passed; recall `--check` passed. Checkpoint *self-contained* rose from 61.6% to 71.2%, characters per self-contained sentence are 30,855 (ceiling about 31,000), and the wild gap rate held at 4.8%. The baseline took the new median prompt (about +6,000 characters) once.

Settled decisions (2026-11-13, unless dated):
1. **Reach:** whole sheet, filled nearest first, lean rendering, capped at 6,000 characters (`PARADIGM_CAP`).
2. **Prompt size:** characters per self-contained sentence may rise to about 31,000 (raised from about 30,000 on 2026-12-01).
3. **Source:** the blocks are read from the cheat sheets.
4. **Forms no reach recovers:** no always-shown core block. They go to the helper's Next round.
5. **Stage cells** (agent, 2026-12-01): a cell naming two bands (`B / I`, `I–A`) counts as its lower one.

Next: open decision 1, then Phase 3.

**Follow-on:** `english-helper-jev-selection.md` (IDEA 2026-11-13, in `ideas/`; its Phase 1 waits on its decision 1) would have the Jev model rank the blocks under the same cap and widen the wanted frames. It builds on this proposal's selection and replaces none of it. Its Phase 1 reuses the dry measure, which now runs on top of a prompt that already shows the blocks: its *now* line includes them.

**Related:** [English helper quality](../../meta/procedures/english-helper.md) ([oracle ablations](../../meta/procedures/english-helper.md#oracle-ablations), [regression net](../../meta/procedures/english-helper.md#regression-net), [decisions](../../meta/procedures/english-helper.md#decisions)), [`src/english-helper/llm-prompt.ts`](../../../src/english-helper/llm-prompt.ts), [`src/english-helper/paradigms.ts`](../../../src/english-helper/paradigms.ts), [`scripts/english-helper-recall.ts`](../../../scripts/english-helper-recall.ts), [`scripts/english-helper-eval.ts`](../../../scripts/english-helper-eval.ts).

**Depends on:** nothing. **Order:** the deferred Phase 2 step 3 after Phase 1 of `english-helper-jev-selection.md`, or after that idea is rejected.

**Design authority:** none. Every change is tool code, or a prompt line that restates what a grammar page already teaches. A form or an order rule that no page states is a grammar gap: log it under Open decisions and leave it.

## What Phase 3 builds on

- **Closed forms in the prompt.** `closedFormLines(inputs, data)` in `llm-prompt.ts` gives the `## Closed forms` lines, which sit before the analysis. Its links are canonical (`data.canonical`, from the payload), but `promptLinks` and the `c:<id>` rule in `inputFeatures` still compare raw ids. Each shown row's sections are the rows of `data.paradigms` whose `lean` line is shown.
- **Frame shown** is 71.3% on checkpoint and 69.5% on doc. It moved from 71.6% with the item mix only, since Phase 2 changed no example. Before Phase 2, of the 798 checkpoint frames not shown, 16 were wanted, 20 had no example, and 762 were never wanted. Each wider wanted set would bring in part of the 762: canonical anchors on both sides 1, home page linked 126, home anchor linked by a shown block row 246, used by a doc example in a linked section 200, in a linked section or a shown block row's section 622. Rerun recall at the start of Phase 3 for today's breakdown: the recall script prints it on a full run, not under `--check`.
- Most misses are joins (`joins.md#right-close`, `join.o`, *and*-lists) and sakes (`sakes.md#met`), which the analysis reaches through another page: a rank join, for example, through `comparatives.md`.
- **Cue misses seen on the way**, for the Next round, not this proposal: *only when* links no restrictor section, and *taller than* links no comparative section.

## Design

### Frames

- **The order rule.** Replace the claim that `h` and `th` words may go anywhere (`writingRules` in `llm-prompt.ts`) with what the owning pages state: where a restrictor sits relative to the word it restricts (`restrictors.md`: occasion words first, `hal` last), that a rank join follows all the items it ranks, and that a multiplier follows its adjective. Each clause is copied from its page, with the section link in a code comment. If a page does not state the order plainly, that is a doc gap for Open decisions, not a rule to invent here.
- **Wider wanted set.** Phase 1 showed that reach is what fails, not weight. Keep the `c:<id>` feature, and also want each construction that a doc example uses in a linked section (weight 1) or in a shown block row's section (weight 0.5). Example sources (`page.md:line`) give each example's section and the sections that enclose it, and links are compared in canonical form. Rarity weighting already discounts structural constructions. Tune the two weights on *frame shown* and keep the example count as it is.
- **Free metric: frame shown.** For each reference answer, the share of its non-structural constructions that some example in the prompt also uses. Phase 3 guards it on checkpoint, from the `frame` record field. The breakdown of frames not shown stays in the report.

### How it is tested

| Part | Free | Paid |
|---|---|---|
| Frames | *Frame shown* up from 71.3%; nothing else past tolerance | per open decision 1 |
| Both parts | `--check` passes | per open decision 1 |

## Implementation plan

One phase remains, plus one deferred step. Phase 3 is one session in the orchestrator's own context with no subagents, because the work is a handful of source files that share one context. At its end the agent [consolidates the proposal](../../meta/procedures/proposals.md#consolidate). Commits follow the user's standing rule: the agent leaves the tree green and uncommitted unless told otherwise. This session's stop hook asks for a commit and push, which counts as being told.

### Phase 3: frames

1. Rewrite the order rule from the owning pages, and log any page that does not state its order.
2. Widen the wanted constructions as in Design. Add tests that a construction used by a linked section's example gets an example that uses it.
3. Guard *frame shown*: add a checkpoint `HEADLINE` entry that reads `frame`, then run `--write-baseline`.
4. Paid runs per open decision 1.
5. Update [english-helper.md](../../meta/procedures/english-helper.md): the new metric, the closed-forms section and the order rule in Next round items 1 and 2, rows in the ablation table, and Next round. Next round takes these follow-ups:
   - the 20 closed words that are on a sheet but never linked (act words `yom` and `yol`, say words `hwubam` and `hwuvam`, `grawal`, `howar`), as *feature not reached*
   - the 62 built forms on no sheet: stance and sake stacks, the ought, the instance ending, spans and number codes, each needing a speller or a frame
   - the two cue misses above
   - a trim of the fixed gloss reader core, which is half the prompt before the blocks (about 7,600 characters), to what the shown examples and blocks use

   Then delete this proposal, unless the deferred step is still waiting: then cut it to that step.

**Gate:** `npm test`, then recall `--check`. There are no grammar prose changes, so no style gate and no build beyond what `npm test` covers.

### Deferred: strip the Phase 1 scaffolding

After Phase 1 of `english-helper-jev-selection.md` has run, or that idea is rejected: remove the dry measure from the recall script (its report section and `english-helper-paradigm-reach.csv`), the `line` style and the `drop-largest` fill in `paradigms.ts`, and their tests. The frame breakdown stays. The dry measure reads both the full and the lean rendering and both fills, so none of the three can go before it does.

## Open decisions

1. **Paid runs.** The approved runs were on *the stored 20 items*, compared against the 2026-11-13 drafts. Those drafts and the list of the 20 items lived in `tmp/state/english-helper-eval/`, which is gitignored and does not survive a fresh container, and the list is recorded nowhere in the repo. So `oracle-gloss` after Phase 2, and `oracle-words` and a plain run after Phase 3, cannot run as approved.
   - **A. A new fixed 20.** Pick 20 checkpoint items, half self-contained on the pre-Phase-2 prompt and half not, and commit their `page.md:line` list to this proposal. Run `oracle-gloss` on the prompt before `8b2fe79` and on today's, about $4. After Phase 3, `oracle-words` and a plain run, each before and after, about $8.
   - **B. One plain run after Phase 3.** `--n 40 --seed 1`, about $4.50, compared with the 2026-11-04 batches (44% miss) for direction only, as Next round item 10 already plans. No per-part attribution.
   - **C. No paid run.** Rely on the free metrics.

   **Recommendation (medium):** B. Self-contained moved exactly as the dry measure predicted, and samples of 20 move by 5 points per item, so per-part attribution from them is weak. One run of 40 answers the goal that counts (translation miss falls) at about a third of A's cost. Commit the sampled list, whatever is chosen, so the next round can rerun the same items.

## Background

### Problem

The `--llm-prompt` prompt should let a translator write the Ageben with no other context. The oracle ablations of 2026-11-13 (20 checkpoint items, the same in each column) show where it falls short:

| Miss rate | Plain prompt | Right words given, unordered | Right gloss given, in order |
|---|---|---|---|
| All 20 | 55% | 30% | 50% |
| Self-contained (10) | 30% | 30% | 30% |
| Not self-contained (10) | 80% | 30% | 70% |

Two separate faults account for it.

1. **Closed forms the prompt never spells.** Given the whole plan as a gloss, the drafts still could not write `zol`, `grawal`, `gruodol`, `zayan`, `thobathem`, `hwubam`, `darl` or `zahelaln`. All eight are closed forms. Phase 2 addressed this with the closed-forms section.
2. **Order inside a construction.** With every right word handed over, 30% still missed, and four of those six misses were a wrong order. Both compared items go before a rank join (`zazozon zalazun zol gevunom`). `hal` after `herulal` reads *only when*, and bare `hal` reads *never*. A multiplier follows its adjective (`garolem hradol`). The prompt's writing rules say `h` and `th` words may go anywhere, which is wrong in these cases.

### Goals

- A closed form is in the prompt whenever the analysis reaches its subsystem at all, whichever row the cue hit.
- For each construction the analysis reaches, the prompt holds one example that shows its word order, and the writing rules say nothing false about order.
- Each part has a free metric that predicts its paid result, so later rounds can steer without a model call.
- Translation miss on checkpoint items falls, measured by a paid run.

### Non-goals

- No new forms, cues on grammar pages, or recipe rows. Those stay in the helper's ordinary [loop](../../meta/procedures/english-helper.md#the-loop).
- No change to what the helper is: it suggests, and never writes the sentence. No gloss compiler, no planning step in the reply, no whole-grammar prompt.
- Sentences where no slot reaches the subsystem at all. That is a cue or detector miss, and it stays on the worklist.
- Stage pages and cheat sheets are read, not edited.
