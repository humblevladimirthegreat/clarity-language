---
{
  "status": "finishing",
  "epic": "optimization.md",
  "priority": 11,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "lookup",
  "audit": "auto"
}
---
Keep each Markdown markup key's next position in `transformMarkdown`, so that `nextMarkup` stops rescanning a page for every key at every step. The walk finds the same spans, so no output changes.

**The change.** `nextMarkup(input, from)` (`src/retie/tokens.ts` lines 312-323) runs `input.indexOf(key, from)` for each of six keys (`` ``` ``, `~~~`, `<!--`, `` ` ``, `![`, `[`) each time `transformMarkdown` steps past a piece of prose (line 211). A key that is absent, or far ahead, is scanned to that point, or to the end of the page, again on every step, so a page costs O(steps × length).

1. In `transformMarkdown`, keep a local `nextAt: number[]`, one entry per key, unset at first, and pass it to `nextMarkup`.
2. `nextMarkup` rescans key *k* only when its cached position is unset or below `from`. A key cached as absent (-1) stays absent, since `input` does not change during one call. It returns what it returns today, including `from + 1` when the nearest key sits at `from`.
3. Each recursive call (link labels, summary bodies, a quoted Markdown span) walks its own substring and gets its own array.
4. Use no module-level cache: the browser entries reach `tokens.ts`, and a cache keyed by the input string would have to compare strings.
5. Add `src/retie/tokens.test.ts` (no test file calls `transformMarkdown` directly today) with a test that compares `forEachMarkdownCodeSpan` output (index, kind, info, marker and text of each span) with a reference walk that uses the old `nextMarkup`, on every `docs/**/*.md` page and on a fixture with fences, `~~~` fences, comments, nested backticks, links and images.

**Evidence.** Measured on the shared 12-core machine, 2026-12-08, with CPU profiles (`--cpu-prof`, summed by function):

- In `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache` (18.6 s wall, 17.9 s of samples), `nextMarkup` has 992 ms of self time (5.5%), the largest self time outside the parser. `transformMarkdown` (11.4 s inclusive) reaches it through `forEachMarkdownCodeSpan` in `src/lint/ageben-docs.ts` and `src/lint/agent-summaries.ts`, and through `src/retie/markdown.ts` and `src/retie/drift.ts` (retie-docs).
- A copy of `tokens.ts` with the cache took one `forEachMarkdownCodeSpan` pass over all 482 Markdown files under `docs/` (7.2 MB, 71,343 spans) from 792 ms to 125 ms, and every span was identical.

**Files:** `src/retie/tokens.ts`, new `src/retie/tokens.test.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > tmp/scratch/markup-lint-before.txt 2>&1`; `npx --no-install tsx scripts/lint-agent-summaries.ts > tmp/scratch/markup-summaries-before.txt 2>&1`.
- After it: the same two commands to `-after` files, and `cmp` of each pair prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test` (it includes the new `src/retie/tokens.test.ts`).
- To re-measure (not a check): `time (npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > /dev/null 2>&1)`, before and after; expect about 1 s off.
