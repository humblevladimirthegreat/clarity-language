---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 10 follow-ups in the runner, in what the hooks, the token report and the checks say, and in the procedure notes.

*Its items are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: the runner's reload with two slots is runner machinery on the always-review list.

It is not cloud-safe, since the item on the host's sleep needs the user's own machine.

Two open stories edit files these items name: `hook-shell-reader` edits `scripts/hooks/context-threshold.mjs`, and `hygiene-split-conducting-backlog-tables` splits `docs/meta/procedures/conducting.md`. Neither has a priority, so this story does not wait on them, and the one built second rebases.

Parts, in order: Part 1, The runner; Part 2, Hooks, reports and checks; Part 3, The procedure notes and the ledger.

## Part 1: The runner

**Items:**

- 2026-12-24 (optimization-refill-2026-12-23-2, tips `tips-from_forms-drill-moves-by-parts.md` sketch 1): with `autoReload` on, a change to the runner's code on `main` holds a story between its phases until the other slot reaches a boundary too: 29 minutes in `forms-drill-moves-by-parts`, 16 in `summaries-data-homes` on the same day. `refreshLimits` in `scripts/run-queue.ts` (line 374) reads the code change (`codeChanged`) as a reload asked for. When the reload comes only from `autoReload` and another slot is busy, start the next phase on the launch code and keep the stale-code note, and reload before a new story starts or at a boundary where no other slot is busy. A reload somebody asked for, a story's `"reload": true` and a raised store version keep today's boundaries. Update `docs/meta/procedures/queues.md#reload` and add a test with two slots. Needs-user reason: "the runner's machinery".
- 2026-12-24 (optimization-refill-2026-12-23-2, tips `tips-from_forms-drill-at-boundary.md` sketch 1 and `tips-from_wizard-quest-models.md` sketch 2): the machine stopped for about 2 hours on 2026-12-23 (10:25 to 12:25) with stories under way, probably because the host slept (`tmp/state/machine-load.jsonl` has no sample between): about 120 critical-path minutes in each of two stories, and 285k and 470k weighted tokens, since the prompt cache expired. Set the host's sleep timeout to never on mains power, which both files recommend first; the other way is a wake request that `scripts/run-queue.ts` holds while it runs and releases when it exits, a crash included. The cause is inferred: the host's power log would settle it. Needs-user reasons: "a host setting, or the runner's machinery" and "a host power setting, or the runner's machinery".
- 2026-12-24 (retro of `summaries-templates.md`): the retro of a story that parked and resumed gets only the reports written after the resume: `moveRunState` in `scripts/lib/run-queue-park.ts` moves the earlier `<id>-phase-N.md` files to `docs/plans/run-state/<id>/`, the last phase deletes that folder in its last commit, and `phaseReports` in `scripts/lib/run-queue-phases.ts` and the report list in `scripts/lib/token-report-story.ts` (line 208) read only `tmp/state/full-runs/`. Here the retro pack and prompt lacked the reports of phases 1 and 2, with an *Inefficient* line each; `git show 950ba495b` still has them. Have the resume copy the reports back to `tmp/state/full-runs/`, or have both readers take the ones the branch's history holds.

**Files:** `scripts/run-queue.ts`, `docs/meta/procedures/queues.md`, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/token-report-story.ts`

## Part 2: Hooks, reports and checks

**Items:**

- 2026-12-24 (`follow-ups-refill-2026-12-23-2`, phase 1): an item under `## Items` of `docs/backlog/follow-ups.md` may cite a decision of an epic that is deleted later, and nothing says so until a refill quotes the item: `decisionProblems` in `scripts/lib/backlog-decision-check.ts` reads epics and stories only, so the refill's quote fails `scripts/backlog-data.test.ts`, though its rule is to quote word for word. Have the check read the **Source:** files too, so the story that closes the epic meets it, or say in `follow-ups.md#refill` that such a citation is corrected in the item before it is quoted.
- 2026-12-24 (optimization-refill-2026-12-23-2, tips `tips-from_conversation-follow-ups-2026-12-23.md` sketch 2): `verify -- --wait` prints only the baseline's line (`baselineLine`, called from `main` in `scripts/verify.ts`, line 806), whatever the caller waited for: for a scoped check it returned in 2 s, and after a full `verify` it did not give the result, about 57k weighted tokens in one run. Add a line after it that says a scoped check is not waited for (its result comes with its completion notice, or with one `until` loop on its output file), with a case in `scripts/verify.test.ts`. Having it print a full `verify`'s own summary line as well needs more, which the needs-user reason names: "the log never holds the summary line (scripts/verify.ts only prints it), and scripts/build.mjs lets the lock go before verify compares and prints, so --wait would also need the line written to the log and a second, bounded wait, which the sketch does not design".
- 2026-12-24 (optimization-refill-2026-12-23-2, tips `tips-from_permission-tool-word-roots.md` sketch 1): `compound-fill -- check command` prints `command | —` (free), though `yol` in `data/closed-words.csv` has that sense: `senseCoverage` in `src/compound-fill.ts` (line 72) looks at published roots, compounds and overlays, never closed words. A compound labelled *command* then gave 313 `engine-diff` differences, about 55k weighted tokens. Add a `closed` kind to `senseCoverage`, matched on the sense in `data/closed-words.csv`, so that `check` prints it and `draft` warns, not refuses; `candidates` in `scripts/compound-fill.ts` calls it too and would hide such words. Add a test in `src/compound-fill.test.ts`. Needs-user reason: "it changes what an existing command prints, which is not a kind on the unattended list".
- 2026-12-24 (retro of `knowledge-realizer-follow-ups-2026-12-24.md`): a commit made through a scratch script (`bash tmp/scratch/ci.sh "C2: …" PATHS`, whose body runs `git commit`) is not seen as one, since both readers test only the Bash command's own text. `commitDue` in `scripts/hooks/context-threshold.mjs` gave the owner no context report after its commits of C1 to C4, so it started C5 at 290k of 300k with no word of what was left, and `commitClusters` in `scripts/lib/token-report-clusters.ts` left the retro pack's *Cluster growth* at `no cluster commits`. Have the hook tell a commit by a moved `HEAD`, and have the report take the session's commits from `git log` by time when no command names them.

**Files:** `scripts/lib/backlog-decision-check.ts`, `scripts/verify.ts`, `src/compound-fill.ts`, `scripts/compound-fill.ts`, `scripts/hooks/context-threshold.mjs`, `scripts/lib/token-report-clusters.ts`

## Part 3: The procedure notes and the ledger

**Items:**

- 2026-12-24 (retro of `agent-ideas-refill-2026-12-23-3.md`): the refill's clean-up step 2 in `docs/backlog/epics/agent-ideas.md` runs `npm run page-refs -- <path>` for each idea file it removes, but `scripts/page-refs.ts` takes only grammar pages, meta pages and epics: for an idea file, removed or still there, it looks for `docs/grammar/<name>.md`, prints `missing` and exits 1, so the step finds no link. The owner used `git grep` instead. Have the step name `git grep -n '<name>' -- ':!docs/backlog' ':!docs/plans'`, or have `page-refs` take an idea's path.
- 2026-12-24 (retro of `summaries-templates.md`): `docs/meta/procedures/conducting.md` says two things about a work list of three or more cases of one recipe at preflight: *Preflight* (`#phases`) has the owner raise the approach check's decision, which is blocking, before any case is built, while `#decision-classes` calls the choice between a general fix and one case at a time autonomous before the work starts. Phase 1 followed the second and named the mismatch under *Incidents*. Make the two agree.
- 2026-12-24 (retro of `tooling-notes-follow-ups-2026-12-24.md`): `OPT-141` and `OPT-144` in `docs/meta/optimization-ledger.md` still watch `npm run grammar-rows -- --summary-only` and `--by-section`, which `72deea699` removed from `scripts/grammar-rows.ts`: their probes can now match only text that names the flags. Close `OPT-144`, whose change is gone, and cut the watch and probe of `OPT-141` to `outline -- --prose`, which stays.

**Files:** `docs/backlog/epics/agent-ideas.md`, `scripts/page-refs.ts`, `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md`

## Dropped

- 2026-12-24 (optimization-refill-2026-12-23-2, tips `tips-from_forms-drill-at-boundary.md` sketch 1 and `tips-from_wizard-quest-models.md` sketch 2): the machine stopped for about 2 hours on 2026-12-23 …: sent on to the idea `host-sleep-stops-the-runner.md`. The repo runs in a container with no Windows interop, so neither the host's setting, its power log nor a wake request can be reached from here; the setting is the user's to change.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix of a script has a test that shows it, the reload's with two slots
- Part 1: `npm test -- scripts/run-queue.test.ts scripts/run-queue-park.test.ts scripts/lib/token-report-story.test.ts` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fix of a script has a test that shows it
- Part 2: `npm test -- scripts/lib/backlog-decision-check.test.ts scripts/backlog-data.test.ts scripts/verify.test.ts src/compound-fill.test.ts scripts/hooks/context-threshold.test.ts scripts/lib/token-report-clusters.test.ts` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: `npm test -- scripts/backlog.test.ts scripts/page-refs.test.ts` passes
- `npm run verify -- --changed`
