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
Make the token report and the ledger's `--triage` refuse bad windows, say plainly what they did not read, print a ledger status as the page writes it, and read Bash commands the way the meta-reads view does.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`retro-pack.md` P1): `scripts/token-report.mjs` now compares `--since`/`--until` as Dates (`listTranscripts` in `scripts/lib/token-report-parse.ts`), so an unparseable value filters nothing instead of failing; `parseArgs` should refuse a value `new Date()` cannot read.
- 2026-12-09 (`meta-docs-reads-report.md` P1): `npm run token-report -- --meta-reads --agent X` with no `--since` reads every date of every project folder of the repo (gigabytes), by the existing rule for `--agent`; refuse it without a window, or default the window as the plain view does.
- 2026-12-09 (`meta-docs-reads-report.md` P1): under `--meta-reads` with no `--dir`, `--session` or `--story`, the *No API calls* message of `scripts/token-report.mjs` prints every project folder's path on one line (140 today); print their count and the repo instead.
- 2026-12-08 (`retro-pack.md` P4): `--triage` shows a dormant entry's status as `dormant (was deferred (…))` (`entryStatusLabel` in `scripts/optimization-ledger.ts`) rather than as the page writes it, `dormant (was deferred: …)`; print the page's text.
- 2026-12-08 (`retro-pack.md` P4): `npm run -s optimization-ledger -- --triage <id>` on a story whose transcripts are not on this machine (`simplify-page-fixes`, `parse-cli-rejection-id`) matches nothing and says nothing about it; print a line naming the story's missing sessions (`StoryRun.missing` in `scripts/lib/token-report-story.ts`), so a `not exercised` verdict from such a story is not taken at face value.
- 2026-12-09 (`meta-docs-reads-report.md` P1): `bashReadPaths` (`scripts/lib/ledger-probe.ts`) reads the words of a heredoc body as `cat` operands and does not split a command at line breaks, so a ledger `read` probe can match too much or too little; drop heredoc bodies and split at line breaks first, as `bashPrints` (`scripts/lib/token-report-meta-reads.ts`) does.

**State at the refill (2026-12-11):** every item still holds. `parseArgs` in `scripts/token-report.mjs` (line 178) stores `--since` and `--until` as strings, and line 312 turns them into `Date`s unchecked; line 225 empties `since` for `--agent`, `--session`, `--show` and `--story`, and lines 315 to 318 read every repo folder (`repoProjectDirs`) under `--meta-reads` with no `--dir` or `--session`; line 367 prints `readDirs.join(", ")`. `entryStatusLabel` is at `scripts/optimization-ledger.ts` line 444; `readStoryEvidence` (line 651) calls `resolveStory` and drops its `missing` list (`StoryRun.missing`, `scripts/lib/token-report-story.ts` line 42, filled at line 175); `triageLines` is at line 609. `bashReadPaths` is at `scripts/lib/ledger-probe.ts` line 200; `oneLine` in `scripts/lib/token-report-meta-reads.ts` (line 40) already drops heredoc bodies and turns line breaks into `;`.

**The change.**

1. `scripts/token-report.mjs` `parseArgs` (line 178): refuse with exit 2 and one line (`--since takes a date such as 2026-12-01, not "X"`) a `--since` or `--until` value for which `new Date(value)` is invalid; the default `until` of `"9999"` stays as it is.
2. Same function: refuse `--meta-reads` with `--agent` and no `--since` (exit 2, a line saying `--meta-reads --agent reads every folder of the repo: give it --since`), rather than defaulting a window, since a silent 7-day window would hide the agent's older reads. Keep line 225 for the other views.
3. `scripts/token-report.mjs` line 367: when `readDirs` has more than one folder, print their count and the repo (`No API calls in 140 project folders of <repo> between …`) instead of the joined paths; one folder still prints its path.
4. `scripts/optimization-ledger.ts` `entryStatusLabel` (line 444): print a dormant entry as `dormant (was deferred: <trigger>)`, the page's text; check the page's form against an entry in `docs/meta/optimization-ledger.md` and match it exactly.
5. `scripts/optimization-ledger.ts` `readStoryEvidence` (line 651): return the run's `missing` sessions with the evidence (a field on `ProbeEvidence`, `scripts/lib/ledger-probe.ts` line 48, or beside it), and have `triageLines` (line 609) print one line under `## Ledger triage` when any is missing: `N sessions of <id> have no transcript on this machine (<ids>): a "not exercised" below may be wrong`.
6. `scripts/lib/ledger-probe.ts` `bashReadPaths` (line 200): run the command through `oneLine` (export it from `scripts/lib/token-report-meta-reads.ts` if needed, or move `HEREDOC` and `oneLine` into `ledger-probe.ts` and import them back) before `bashSimpleCommands`, so heredoc bodies are dropped and each line break splits a command.
7. Tests: `scripts/lib/token-report.test.ts` (or the file that tests `parseArgs`' refusals) for steps 1 and 2; `scripts/optimization-ledger.test.ts` for steps 4 and 5 (with `storyEvidence` injected through `MainOptions`); `scripts/lib/ledger-probe.test.ts` for step 6, a heredoc whose body holds `cat x.md` reading nothing, and two `cat` lines in one command each read.

**Files:** `scripts/token-report.mjs`, `scripts/optimization-ledger.ts`, `scripts/lib/ledger-probe.ts`, `scripts/lib/token-report-meta-reads.ts`, and their tests named above.

## Definition of Done

- `npm test -- scripts/lib/token-report.test.ts scripts/optimization-ledger.test.ts scripts/lib/ledger-probe.test.ts scripts/lib/token-report-meta-reads.test.ts` passes, with the new cases above.
- `npm run -s token-report -- --since notadate` exits 2 with one line naming the value.
- `npm run -s token-report -- --meta-reads --agent main` exits 2 and names `--since`.
- `npm run verify -- --changed` passes.
