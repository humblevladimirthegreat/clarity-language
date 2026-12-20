---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "trim",
  "audit": "review"
}
---
Bring five engine and tool pages under `docs/meta/` back within their size records: set a record for the three pages that have none, whose size is content each owns, trim `flashcards.md` back under its record, and raise the record of `parser-pipeline.md`, page by page as below.

**Findings:**

- `meta-size: docs/meta/agent-permissions.md:1: file-size: docs/meta/agent-permissions.md (3651 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/design-search.md:1: file-size: docs/meta/design-search.md (10467 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/flashcards.md:1: file-size: docs/meta/flashcards.md (2276 tokens, past its record of 2200 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/parser-pipeline.md:1: file-size: docs/meta/parser-pipeline.md (2080 tokens, past its record of 1600 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/structure-highlighting.md:1: file-size: docs/meta/structure-highlighting.md (2480 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`


**The change.** Each page's fix, and why:

1. `docs/meta/agent-permissions.md` (3651 tokens, no record): set its record with `npm run lint:meta-docs -- --record docs/meta/agent-permissions.md`. The page is the one spec of the agent permission check (`src/agent/permissions/`), routed to by its own row in `AGENTS.md`; no section of it is one most of its readers skip.
2. `docs/meta/structure-highlighting.md` (2480 tokens, no record): set its record the same way, for the same reason: it is the one spec of `src/highlight/`, and its sections (the marks, grammar pages, the Inspect page) each serve the readers its `AGENTS.md` row sends.
3. `docs/meta/design-search.md` (10467 tokens, no record): set its record with `npm run lint:meta-docs -- --record docs/meta/design-search.md`. Its `AGENTS.md` row routes each of its sections to it as the design search's own topic (cost, frequency, the form space, moves, the oracle, the backtest, the audit, feature mode, spending, the dossier), and a page split off it would need a row of its own in `AGENTS.md`'s *Editor notes* table, whose section and file are both past their caps.

4. `docs/meta/flashcards.md` (2276 tokens, record 2200): trim about 80 tokens by cutting a sentence another page keeps or linking to it, adding no rule and dropping none. When no sentence can go without dropping a rule, raise the record with `--record`, the reason being the *Ageben notes* section the four note modules cite (commit `3409fa00c`).
5. `docs/meta/parser-pipeline.md` (2080 tokens, record 1600): raise the record with `npm run lint:meta-docs -- --record docs/meta/parser-pipeline.md`. The growth is *Lookahead cache* (60-70, ~644 tokens), added by `round-trip-disk-caches` and `tooling-follow-ups-2026-12-17`: the parser's own DFA cache, which the page owns, and too small for a page of its own.

**Files:** `docs/meta/flashcards.md`, `scripts/lib/meta-docs-sizes.json`

## Definition of Done

- `npm run -s hygiene -- --check meta-size` lists none of the story's files.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes, run once, last.
