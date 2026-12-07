---
{
  "status": "merging",
  "epic": "follow-ups.md",
  "priority": 2,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "tooling",
  "audit": "review"
}
---
Two bugs in report and lint scripts, where a script reads less than its question needs. Each is a small change under `scripts/` with a test that shows it. Labeled `review` because the `tooling` kind's tier is `review`.

## Items

1. - 2026-12-03 (`grammar-newcomer-rewrite.md` P31): `npm run verify -- --changed` on terminology.md alone fails `lint ageben` with about 300 false findings (every link a *missing page*, every Teach cell *must link a grammar page*): the scoped run loads only the changed page, so `src/lint/terminology-docs.ts` sees no other page. The whole-corpus `lint:ageben` passes.
2. - 2026-12-06 (retro of `word-rejection-ids.md`): `npm run token-report -- --session <id> --agent <x> --calls` selects subagent transcripts only (`scripts/token-report.mjs`, the `selected` filter), so a retro cannot list the calls of a planner's or a conductor's own transcript by cost as `.claude/agents/retro.md` steps 2 and 6 ask; `--agent main` answers *No transcript … matches*, though `--show main:<from>-<to>` works.

## Change

1. **The terminology lint in a scoped run.** `scripts/lint-ageben-docs.ts` fills `pageMarkdown` (about line 380, set near line 560) with the pages of the run only. When `terminology.md` is among them, `lintTerminology` (`src/lint/terminology-docs.ts`, called near line 583) checks its links and Teach cells against `pageMarkdown`, so in a scoped run every other page looks missing. Give `lintTerminology` every grammar page's Markdown whatever the scope: read the pages the scoped run did not load from disk (only for this lint, so the other lints stay scoped), or pass it the set of page names and anchors from the whole tree. A scoped run on `terminology.md` alone must report what the whole-corpus run reports for that page, and nothing more. Add a test in `src/lint/terminology-docs.test.ts` or a test of the scoped CLI path that shows a scoped run finds no false *missing page*.
2. **`token-report --agent main`.** In `scripts/token-report.mjs`, `selected` (about line 408) returns `x.sub && …` once `--agent` is given, so a session's main transcript (the planner's or conductor's own) can never be picked, and `--agent main` matches nothing. Make `--agent main` select the main transcript of each session `--session` names (the transcript with `x.sub` false), so `--session <id> --agent main --calls` lists the main transcript's calls by cost, the way `--show main:<from>-<to>` already addresses it. Update the usage comment at the top of the file (lines 1 to 40) to name `main`. The script has no test file; add one (`scripts/token-report.test.ts`, or a test that runs the script on a small fixture transcript folder) showing that `--agent main` selects the main transcript and another `--agent` value still selects subagents only.

## Files

`scripts/lint-ageben-docs.ts`, `src/lint/terminology-docs.ts` (if its signature changes), `src/lint/terminology-docs.test.ts`, `scripts/token-report.mjs`, a new test for it.

**Definition of Done:** `npm test -- src/lint/terminology-docs.test.ts` and the new token-report test pass; `npm run -s lint:ageben -- docs/grammar/terminology.md` (the scoped form `verify --changed` runs) reports no *missing page* finding; `npm run -s lint:ageben` passes as before; `npm run verify -- --changed` passes with no new errors.
