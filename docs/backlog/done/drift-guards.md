---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Add lint rules for the drift that follow-ups keep finding by hand, fix everything they find today, and give meta pages the reference lister that grammar pages have. The drift: a retired name left in comments and notes, a doc cited by step or row number, a plan cited from code, and an allowlist entry that no longer matches anything. The lister lets a trim find what cites the section it cuts.

**Design authority:** none (tooling and editor notes: it adds checks and changes no output).

One follow-ups refill (2026-12-11) took about 25 items of these kinds. Someone found each one by reading, and each kind will come back: a rename leaves its old name in comments, a trim leaves cites to text that is gone, and an allowlist outlives the page it excused. The 11 items below are the new rules' first findings. Each is fixed in the step that makes its rule pass, and so is every other hit the rules find.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P4): comments still name a story's state file where the state is the store's record now: `scripts/run-queue.ts` (58-59, 177, 256, 290, 408, 880, 985, 1017, 1025, 1051, 1189, 1220), `scripts/lib/runner-status.ts` (155), `scripts/lib/run-queue-slots.ts` (234, 248), `scripts/lib/run-queue-phases.ts` (476, 667, 674), `scripts/lib/run-queue-standing.ts` (18), `scripts/token-report.mjs` (48).
- 2026-12-10 (`backlog-store-cloud.md` P2): `scripts/lib/run-story-deps.ts` lines 1 and 117 cite `run-story-in-cloud.md, section 3` from code; a comment cites no story, so cite the section of `cloud-runs.md` that holds it now.
- 2026-12-10 (`backlog-store-cloud.md` P3): `scripts/lib/run-queue-slots.ts` (lines 233-235) and `scripts/lib/runner-lock.ts` (line 141) cite the plans `cloud-launch-hold.md#spec` and `run-story-in-cloud.md` from code; cite the sections of `docs/meta/procedures/cloud-runs.md` instead.
- 2026-12-10 (`backlog-store-parks.md` P4): the header comment of `scripts/run-queue.ts` (about lines 58-60) says each status change commits the story file and its state file, and that a stop commits it; under the store neither commits.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): the comment at line 71 of `scripts/optimize.ts` names step 6 of *The applier* (`docs/meta/procedures/optimizations.md`) for the result file, which is step 7.
- 2026-12-09 (`meta-docs-lint-references.md` P1): `scripts/retie-docs.ts` (lines 54 and 127) and `scripts/regloss-docs.ts` (line 16) still name the deleted folder *docs/examples* as a default path; drop it from both.
- 2026-12-09 (`meta-docs-notes.md` P1): the `Class.member` and `Class.name` entries of `scripts/lib/meta-docs-identifiers.ts` (lines 60-61) cover text no longer on `code-layout.md`; remove them.
- 2026-12-09 (`meta-docs-notes.md` P1): `scripts/plan-units.ts` line 64 cites `learning-levels.md#units`, principle 3, for the unit size bounds, which the page now leaves to what `plan-units` prints; name the constant.
- 2026-12-10 (`backlog-store-switch.md` P2): comments still describe `scripts/token-report.mjs` as plain `node` loading TypeScript with `tsImport` (`scripts/lib/token-report-retro.ts` lines 4-5, `scripts/lib/full-runs-line.ts` line 4, `scripts/lib/session-agents.ts` line 3); it registers `tsx` itself now and imports the modules directly.
- 2026-12-09 (`meta-docs-engine-solver-realizer.md` P1): `src/interpret/solve-questions.ts` line 235 cites row 5 of `docs/meta/solver.md#holders-and-say-words` for a note the trimmed page no longer states (a `z` / `d` / `b` say word's `Who` is its role filler); the comment states the note itself, so the cite can go.
- 2026-12-09 (`meta-docs-notes.md` P1): `src/spec/readback.ts` line 2 cites `ageben-spec.md#implementation-and-read-back`, *step 3*; that section has no numbered steps.

**State at the story (2026-12-10):**
- `lint:meta-docs` (`scripts/lint-meta-docs.ts`) keeps its reference rules in `REFERENCE_RULES` (line 99). Its `code-cites` rule (`scripts/lib/meta-docs-code-cites.ts`) reads the comments, strings and test names under `src/` and `scripts/` (`loadCodeCites`, line 166; `testFileRanges`, line 82). It checks only a `.md` name that resolves to a meta page (`META`, line 35), so a cite of a plan, or of a section by its number, passes.
- The rules' allowlists are `CODE_CITES_ALLOW` (`meta-docs-code-cites.ts` line 27), `PATHS_ALLOW` (`meta-docs-paths.ts` line 28), `COMMANDS_ALLOW` (`meta-docs-commands.ts` line 16), `CONTENT_ALLOW` (`meta-docs-content.ts` line 27) and `IDENTIFIER_ALLOW` (`meta-docs-identifiers.ts` line 52). Only `CONTENT_ALLOW` has a test tying its entries to pages (*keeps the real allowlist to the pages its entries name*).
- `npm run page-refs` (`scripts/page-refs.ts`) takes only a grammar page.
- `grep -rIc 'state file'` finds about 70 hits under `scripts/`, 8 under `src/`, 6 under `docs/meta/` and 25 in the epics. Some are right: the store migration (`scripts/lib/backlog-legacy.ts`, `scripts/lib/backlog-migrate.ts`) and `scripts/token-report.mjs` still read a legacy state file.

## Part 1: retired terms

1. **The list.** Add `RETIRED_TERMS` to a new `scripts/lib/meta-docs-retired.ts`. Each entry holds a `term` (a string, or a regex where a bare word would hit a live name), `use` (what to say instead), `since` (the date it was retired) and `exempt` (repo paths where the old term is still right, each with its reason).
2. **The rule.** Add `retired-terms` to `REFERENCE_RULES`, so a finding fails the lint. It prints `file:line: retired-terms: <span> (say: <use>)`. It reads:
   - the lint's own pages (`loadMetaPages`);
   - the comments, strings and test names `loadCodeCites` reads under `src/` and `scripts/`, with the same test-file ranges;
   - the epics in `docs/backlog/epics/`.

   It never reads history: the record files of `meta-docs.md#record-files` (the optimization ledger among them), `docs/backlog/done/`, `docs/backlog/ideas/`, `docs/backlog/follow-ups.md`, `docs/backlog/agent-decisions.md`, or anything under `docs/plans/`.
3. **The first terms.** Add a term only when every hit is fixed or exempt in this story:
   - `docs/examples`: the folder is gone; drop the path. Fixes `scripts/regloss-docs.ts` line 16 (`roots`) and the help text in `scripts/retie-docs.ts` line 122.
   - `tsImport`: `token-report.mjs` registers `tsx` and imports the modules directly. Fixes `scripts/lib/token-report-retro.ts` lines 4 to 5 and any other hit.
   - A story's `state file`: say the story's record in the store. Go through each hit by what the code beside it does, not by its words. A file that still reads a legacy state file goes under `exempt` with its reason; every other hit says *record*. In `scripts/run-queue.ts`'s header (lines 58 to 61), a status change and a stop write the record in the store and commit nothing. In `scripts/token-report.mjs` (line 56), say *record, or the state file of a story that still has one*, as `backlog.md` does.
   - Then measure `the planner` and `conductor` as words, not `conducting.md` or `conduct.ts`, outside the history files. Add either term only if this story can fix every remaining hit. Otherwise leave it out and list its count and its files in the handoff for the user. A term that something current still uses is not retired.
4. **Where the rule is taught.** In `docs/meta/meta-docs.md`, add a `retired-terms` row to the table in *What the build checks*. Below it, add one sentence: a change that retires a name (a file, a folder, a role, a concept) adds it to `RETIRED_TERMS` in the same commit, with what to say instead.

## Part 2: cites, allowlists and references

5. **Cites by number.** Add `cite-number` to `code-cites`. In code under `src/` and `scripts/`, it flags a cite (a `CITE` match) that shares its sentence (up to `TERM_END`) with `step N`, `row N`, `principle N`, `item N`, `part N` or `section N`, before or after the cite. The fix names the id of the section that holds the point, or the constant or function that does, with no number. Meta pages are out of its scope: they cite a numbered step of a list on purpose (`[the loop](queues.md#the-loop), step 2`). Its first findings:
   - `scripts/optimize.ts` line 71 (step 6 of *The applier*);
   - `scripts/plan-units.ts` line 64 (principle 3; name `MIN_SIZE_K` and `MAX_SIZE_K`);
   - `src/interpret/solve-questions.ts` line 235 (row 5; the comment already states the note, so the cite goes);
   - `src/spec/readback.ts` line 2 (step 3; the section has no numbered steps).
6. **Cites of plans and stories.** Add `cite-backlog` to `code-cites`. A comment under `src/` or `scripts/` must not name a file under `docs/backlog/` or `docs/plans/`, by path or by its bare filename when one exists in any of their folders, `done/` included. Strings are out of scope, so the backlog's own code and its test fixtures, which handle such files as data, are left alone. The fix cites the section of the meta page that holds the rule now; find it with `grep -n` on the cited rule's words. Its first findings: `scripts/lib/run-story-deps.ts` lines 1 and 119, `scripts/lib/run-queue-slots.ts` line 252, `scripts/lib/runner-lock.ts` line 143, `scripts/lib/run-queue-phases.ts` line 419 and `scripts/lib/run-queue-modes.ts` line 109 (`grep -rn 'run-story-in-cloud\|cloud-launch-hold' scripts`).
7. **Unused allowlist entries.** Add `allow-unused` to `REFERENCE_RULES`. It flags an entry of any rule's allowlist, `RETIRED_TERMS`' `exempt` lists included, that passed no finding in this run. It runs only when the lint reads every page, since a run on named files may skip the page an entry excuses. ESLint reports unused disable comments the same way. Remove the entries it finds, starting with `Class.member` and `Class.name` in `IDENTIFIER_ALLOW` (`meta-docs-identifiers.ts` lines 60 and 61). If `CONTENT_ALLOW`'s page test now checks the same thing, drop the test.
8. **References into a meta page.** Have `npm run page-refs` take a meta page too: `page-refs -- docs/meta/<page>.md [--id ID]`. For a meta page it lists the links and cites from the meta pages, `AGENTS.md`, the agent definitions and the epics, and the cites in code (the `code-cites` scanner, which already resolves them), printed in the same groups as a grammar page's. Update the header comment of `scripts/page-refs.ts` (lines 2 to 10), and add `scripts/page-refs.test.ts` with a fixture meta page and one cite of each kind.
9. **Trims.** In `docs/meta/meta-docs.md`, add one sentence after the table in *Cut or move*: before you cut a statement from a section, run `npm run page-refs` on the section's id, and a code comment that cites the section for that statement either takes the statement or loses the cite. Add `cite-number`, `cite-backlog` and `allow-unused` rows to *What the build checks*. If the section goes over `SECTION_TOKEN_CAP`, shorten rows rather than raising its record.

**Files:** `scripts/lint-meta-docs.ts`, `scripts/lint-meta-docs.test.ts`, `scripts/lib/meta-docs-retired.ts` (new), `scripts/lib/meta-docs-retired.test.ts` (new), `scripts/lib/meta-docs-code-cites.ts`, `scripts/lib/meta-docs-code-cites.test.ts`, `scripts/lib/meta-docs-identifiers.ts`, `scripts/lib/meta-docs-content.ts`, `scripts/lib/meta-docs-content.test.ts`, `scripts/lib/meta-docs-paths.ts`, `scripts/lib/meta-docs-commands.ts`, `scripts/page-refs.ts`, `scripts/page-refs.test.ts` (new), `docs/meta/meta-docs.md`, and the comments each rule's first run lists (among them `scripts/run-queue.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-modes.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/run-story-deps.ts`, `scripts/token-report.mjs`, `scripts/lib/token-report-retro.ts`, `scripts/regloss-docs.ts`, `scripts/retie-docs.ts`, `scripts/optimize.ts`, `scripts/plan-units.ts`, `src/interpret/solve-questions.ts`, `src/spec/readback.ts`, and the epics the `state file` sweep names).

## Definition of Done

- `npm test -- scripts/lib/meta-docs-retired.test.ts scripts/lib/meta-docs-code-cites.test.ts scripts/lint-meta-docs.test.ts scripts/page-refs.test.ts` passes, with a case for each new rule: a finding, an exempt or allowlisted hit, and a history file or string that is not read.
- `npm run lint:meta-docs` passes on the whole tree, with `retired-terms`, `cite-number`, `cite-backlog` and `allow-unused` among its rules.
- `grep -rn 'run-story-in-cloud\|cloud-launch-hold\|docs/examples\|tsImport' scripts src` prints nothing.
- `grep -n 'Class.member\|Class.name' scripts/lib/meta-docs-identifiers.ts` prints nothing.
- `npm run -s page-refs -- docs/meta/procedures/cloud-runs.md` lists the cites in `scripts/lib/run-story-deps.ts`.
- The handoff lists the count and files of `the planner` and `conductor` if either was left out of `RETIRED_TERMS`.
- `npm run verify -- --changed` passes.
