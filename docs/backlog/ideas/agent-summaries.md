# Agent summaries: getting the rules to agents

**Status:** IDEA, 2026-12-03. Carried from the rejected plan `checkable-section-rules.md` (its units A1 to A5) through the *Later, not planned* list of `executable-grammar-tables.md`. User decisions kept from it: 2026-11-24, nothing tells an agent to rely on summaries until the build checks their forms against their sections; 2026-11-24 and 2026-11-25, the paid checks are approved at about 20 items each. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/conducting.md#audited-runs); the user audits the grammar afterwards. 2026-12-05: the open questions were measured and rewritten, and the user accepted the recommendations of all three, each recorded under its question.
**Related:** [agent summaries](../../meta/grammar-docs.md#agent-summaries), [english-helper.md](../../meta/procedures/english-helper.md) ([batches](../../meta/procedures/english-helper.md#batches), [oracle ablations](../../meta/procedures/english-helper.md#oracle-ablations)), `scripts/outline.ts` (`--summaries`), `scripts/lint-agent-summaries.ts`, `src/lint/agent-summaries.ts`, `scripts/lib/llms-txt.ts`, `src/retie/tokens.ts`, `src/english-helper/llm-prompt.ts`, `src/parse/llm-prompt.ts`, `src/grammar/render.ts`; the unit briefs in `checkable-section-rules.md`.
**Decisions:** *audited*

## Problem

Each teaching section has a hand-written agent summary in an HTML comment, and now a generated row block beside it. Both state the section's rules densely, and almost nothing delivers them:

- an agent that wants a subsystem's rules reads its prose, page by page; `npm run outline -- FILE… --summaries` prints a file's summaries, but not in reading order, by band, or up to a page;
- the published agent files (`llms-full.txt`, the section files, the per-page copies) strip every HTML comment, so they carry no summary;
- the English helper prompt never sees them, though its drafts fail on exactly what they state: closed forms the prompt does not spell, and the order of a construction's words;
- `retie-docs` copies HTML comments unchanged, so a respelling leaves stale forms inside every summary, fixed by hand: on 2026-12-04, 22 respelled roots needed a commit of their own for 24 forms in summaries on 9 pages (`461afe85`). The summaries hold about 10,000 backticked forms.

The build parses every summary's forms (`lint-agent-summaries.ts`, since 2026-11-24), but nothing checks them against their section. On 2026-12-05, of 7,635 forms in the 418 stage-page summaries, 59 (0.8%) were not in their own section's text, in 34 summaries, many of them letter notation (`/th/`) or patterns with `…`.

How the two compare (2026-12-05): 418 stage sections have a summary (about 101k tokens), and 237 of them a row block (about 60k tokens); no section has a block and no summary. The 43 Claritish summaries and the 152 on recipe and top-level pages have no block, and get none, since a block comes only where a family has rows. A block is an engine listing: each row's slot, reading key and witnesses. Its `form` and `family` lines, the checked spellings with their English, are about 11k of the blocks' 67k tokens. The summary carries the meanings, the default, the contrasts and the cue, which no row states.

## Sketch

What is delivered is each section's summary, plus the `form` and `family` lines of its row block where it has one (decision 1).

- **A dump.** `outline --summaries` grows: one call gives the summaries of a directory, a band or a list of pages in reading order, and `--through PAGE` gives everything taught up to a page, for a checkpoint writer's brief. Each summary comes with its block's `form` and `family` lines.
- **Published files.** Each heading's summary stays in the per-page copy as a `> Rules: …` line, with its block's `form` and `family` lines, and the full and section files reuse those copies.
- **The English helper.** An `anchor → summary` map, with the form lines, joins the prompt context, so a draft gets the rules of the sections its cues point to.
- **Retie** treats the body of a summary as prose, respelled with the same checks. A block is generated, so it is written again from the respelled rows.
- **A forms check.** The build fails a summary form that is not in its section's text or row block, letter notation (`/th/`) and patterns with `…` aside. The 59 forms it finds today are fixed when it lands.
- **A paid check** of the helper with and without summaries, on 20 items of the 2026-12-01 batch, its stored drafts the plain side (decision 3).
- **Telling agents:** the `AGENTS.md` and agent-file lines that say to read a section's summary before its prose. They land with the forms check (decision 2).

## Open questions

1. **Summary, block, or both.** The pilot found 37 facts only in the blocks and 68 only in the summaries. (b) cannot happen: the 181 stage sections with no block, and every recipe and Claritish page, never get one ([problem](#problem)). Options: (a) deliver both whole, side by side; (b) the block alone; (c) the summary alone; (d) the summary, and the block's `form` and `family` lines. **Recommendation: (medium)** (d): the summary carries what a translator or a writer needs, and the form lines add the checked spellings and their English at a sixth of the block's size. The whole block stays on the page for engine work.
   - **Decided 2026-12-05 (user): (d).**
2. **When.** The user decision of 2026-11-24 holds the *telling agents* lines until the build checks summary forms against their sections. The build parses the forms, but checks none against its section. Options: (a) everything now, the *telling agents* lines with a new forms check; (b) the dump, the published files and retie now, and the *telling agents* lines after the tables cover most pages. **Recommendation: (medium)** (a): the forms check is the condition the 2026-11-24 decision names, and it is 59 forms (0.8%) from passing, whereas the tables put a block on only 237 of the 418 stage sections and on no other page.
   - **Decided 2026-12-05 (user): (a).**
3. **The paid check's baseline.** Options: (a) the 20 items of the 2026-11-13 ablation, its plain column as the baseline; (b) 20 items of the 2026-12-01 batch (40 items, listed for `--only` in [batches](../../meta/procedures/english-helper.md#batches)), its stored drafts as the plain side. **Recommendation: (high)** (b): the 2026-11-13 plain drafts came before the closed-forms section and the order rule, which already fixed much of what the summaries state, so comparing with them would credit the summaries with those gains. The 2026-12-01 batch cost $0.69 for 40 drafts, so the summaries side on 20 items costs about $0.35 to $0.50, within the approved size of about 20 items.
   - **Decided 2026-12-05 (user): (b).**
