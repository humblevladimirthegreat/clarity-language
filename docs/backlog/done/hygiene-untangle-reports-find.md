---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ],
  "kind": "untangle",
  "audit": "review"
}
---
Split five functions whose cognitive complexity is over 50 into named steps, output unchanged: three of the token report and two of `find.mjs`.

It is not cloud-safe: its proof runs the token report over this machine's transcripts.

**Findings:**

- `smells: src/find/pass.ts:413: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 51 to the 50 allowed.`
- `smells: src/find/rewrite.ts:158: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 128 to the 50 allowed.`
- `smells: scripts/lib/token-report-misses.ts:277: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 113 to the 50 allowed.`
- `smells: scripts/lib/token-report-parse.ts:491: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 120 to the 50 allowed.`
- `smells: scripts/token-report.mjs:316: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 106 to the 50 allowed.`

**The change.** For each function: read it whole first, name its steps by what its comments say they do, and make each step a function of its own beside it, until none is over 50. Keep each step's order and early returns. A step takes the state it changes as a parameter; where several steps share it, one object holds it. Steps 1 to 4 are one cluster and 5 to 7 another.

1. Before the first edit, save the report's output for one finished story and one fixed range of dates (`npm run token-report -- --story <id>`, and `--since DATE --until DATE`) under `tmp/scratch/`, each with every view the edits touch.
2. `scripts/lib/token-report-parse.ts:491`, `analyse` (120, lines 490-686): the loop over the transcript's lines (545 to 634) holds a branch per line kind; each branch is a step. `flagCall` (509) and `flagResult` (530) are closures over the pass's maps and lists, and move out with the object that holds them.
3. `scripts/lib/token-report-misses.ts:277`, `transcriptMisses` (113, lines 262-418): the print of a selection (from 298), the read of a range (from 337) and the loop over the calls (from 366) are its three steps, over the state kept for each page.
4. `scripts/token-report.mjs:316`, `tokenReport` (106, lines 311-541): one step per view its comments name (`--around`, `--session`, `--story`, `--meta-reads`, the agent filters), after the options are read. Its thrown `Refusal` and `Ended` still end the call where they do now. Then compare the saved outputs: no line differs.
5. Run `npm run engine-diff -- --save --reuse` before the first edit of `src/find/`.
6. `src/find/rewrite.ts:158`, `spliceWord` (128): a step per word family it splices, each pushing its edits through `need` (164); `failed` and `edits` are the state they share.
7. `src/find/pass.ts:413`, `matchFile` (51): one step out is enough.

**Files:** `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-misses.ts`, `scripts/token-report.mjs`, `src/find/rewrite.ts`, `src/find/pass.ts`

## Definition of Done

- `npm run -s hygiene -- --check smells` lists none of the story's files.
- The token report's saved outputs of step 1 are identical after the last edit.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
