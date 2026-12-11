---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Stop `lint:meta-docs`'s content rules from warning on what is not history or tool output: an HTTP status on `site-redirects.md`, and the ledger's commit-message formats and the opportunity bar's thresholds on `optimizations.md`.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-notes.md` P1): the `lint:meta-docs` history check flags *301s* (HTTP 301 redirects) on `site-redirects.md` as a duration.
- 2026-12-09 (`meta-docs-always-loaded.md` P1): `lint:meta-docs` flags the `optimization-ledger: …` commit-message formats in `docs/meta/procedures/optimizations.md#applier` as `tool-output`, and its thresholds (50k, 5 minutes, 2 minutes) as `history`; both are false positives.

**State at the refill (2026-12-10):** `npm run -s lint:meta-docs -- docs/meta/site-redirects.md docs/meta/procedures/optimizations.md` prints 7 warnings: `site-redirects.md:16` *301s* (duration); `optimizations.md:206` *500k* (token count) and `:207` *30 minutes* (duration), the opportunity bar; and `optimizations.md:247, 256, 257, 264`, four `optimization-ledger: …` commit-message formats (tool-output). The thresholds the item names (50k, 5 minutes, 2 minutes) are on `.claude/agents/retro.md` and already in `CONTENT_ALLOW`; the bar's 500k and 30 minutes are the same kind of false positive today.

**The change.**

The rules match on text alone and cannot tell a threshold or a commit format from history or a log line, so use the mechanism built for this: `CONTENT_ALLOW` (`scripts/lib/meta-docs-content.ts` line 27), one entry per span, each limited to its page with `files` and carrying its `why`, as the retro thresholds' entries are. Do not loosen the regexes in `HISTORY_MARKERS` (line 51) or `toolOutput` (line 114): that would drop true findings on every page.

1. Add `{ rule: "history", span: "301s", files: ["docs/meta/site-redirects.md"], why: "an HTTP status, not a duration" }`.
2. Add `history` entries for `500k` and `30 minutes`, files `["docs/meta/procedures/optimizations.md"]`, why *the opportunity bar's threshold*.
3. Add four `tool-output` entries, files `["docs/meta/procedures/optimizations.md"]`, why *a commit-message format of the applier*, one per span exactly as the lint prints it (the span is matched whole: copy each from the warning line).
4. Rerun the lint on both pages; if a span prints differently from what you entered (`clip` shortens long spans), copy the printed form.

**Files:** `scripts/lib/meta-docs-content.ts`.

## Definition of Done

- `npm run -s lint:meta-docs -- docs/meta/site-redirects.md docs/meta/procedures/optimizations.md` prints `0 warning(s)`
- `npm test -- scripts/lib/meta-docs-content.test.ts` passes (its test *keeps the real allowlist to the pages its entries name* covers the new entries)
- `npm run verify -- --changed` passes
