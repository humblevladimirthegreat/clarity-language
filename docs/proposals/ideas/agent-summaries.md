# Agent summaries: getting the rules to agents

**Status:** IDEA, 2026-12-03. Carried from the rejected plan `checkable-section-rules.md` (its units A1 to A5) through the *Later, not planned* list of `executable-grammar-tables.md`. User decisions kept from it: 2026-11-24, nothing tells an agent to rely on summaries until the build checks their forms against their sections; 2026-11-24 and 2026-11-25, the paid checks are approved at about 20 items each. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/proposals.md#audited-runs); the user audits the grammar afterwards.
**Related:** [agent summaries](../../meta/grammar-docs.md#agent-summaries), [english-helper.md](../../meta/procedures/english-helper.md), `scripts/lib/llms-txt.ts`, `src/retie/tokens.ts`, `src/parse/llm-prompt.ts`, `src/grammar/render.ts`; the unit briefs in `checkable-section-rules.md`.
**Decisions:** *audited*

## Problem

Each teaching section has a hand-written agent summary in an HTML comment, and now a generated row block beside it. Both state the section's rules densely, and almost nothing delivers them:

- an agent that wants a subsystem's rules reads its prose, page by page;
- the published agent files (`llms-full.txt`, the section files, the per-page copies) strip every HTML comment, so they carry no summary;
- the English helper prompt never sees them, though its drafts fail on exactly what they state: closed forms the prompt does not spell, and the order of a construction's words;
- `retie-docs` copies HTML comments unchanged, so a respelling leaves stale forms inside every summary and block, fixed by hand.

## Sketch

- **A dump.** `outline` prints each heading's summary; one call gives the summaries of a directory, a band or a list of pages in reading order, and `--through PAGE` gives everything taught up to a page, for a checkpoint writer's brief.
- **Published files.** Each heading's summary stays in the per-page copy as a `> Rules: …` line, and the full and section files reuse those copies.
- **The English helper.** An `anchor → summary` map joins the prompt context, so a draft gets the rules of the sections its cues point to.
- **Retie** treats the body of a summary or a block as prose, respelled with the same checks.
- **A paid check** of the helper with and without summaries, on the 20 items of the 2026-11-13 ablation, reusing the stored results.
- **Telling agents:** the `AGENTS.md` and agent-file lines that say to read a section's summary before its prose. Last, and only once the build checks the forms.

## Open questions

1. **Summary, block, or both.** The pilot found 37 facts only in the blocks and 68 only in the summaries. Options: (a) deliver both, side by side; (b) the block alone, once it is generated for every page; (c) the summary alone. **Recommendation: (medium)** (a): neither holds everything, and the summaries carry the usage notes that no row states.
2. **When.** Options: (a) now, on the summaries as they are; (b) after the tables cover most pages. **Recommendation: (medium)** the dump, the published files and retie now, since they read whatever exists; the *telling agents* lines after, since a generated block is what makes a section's forms checked.
