---
{
  "epic": "follow-ups.md",
  "after": [
    "lean-tests-trim-tooling"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review",
  "effort": "high"
}
---
Fixes the token report, the optimization ledger and run stats, led by an urgent item: for a queue run `optimization-ledger --triage` reads no session, so a retro takes *not exercised* as true for entries it never saw.

Parts, in order: 1. Token report and ledger: story sessions; 2. Token report: read and edit counting; 3. Run stats: checks and casts; 4. Run records: one session misnamed.

## Part 1: Token report and ledger: story sessions

**Items:**

- 2026-12-08 (`retro-pack.md` P4): `resolveStory` (`scripts/lib/token-report-story.ts`) never lists the runner session that drove a story, so a `runner:` probe clause can never match and OPT-026 in `docs/meta/optimization-ledger.md` has no probe; add the runner session to a story's sessions (the session whose `full-runs.jsonl` lines launched the story's conductors), then give OPT-026 its probe.
- 2026-12-09 (`meta-docs-reads-report.md` P1): `npm run token-report -- --meta-reads` types a main session from `tmp/state/full-runs.jsonl`, which holds no line for a story still running, so that story's planner and conductor are counted under `session`; read the running story's sessions too, or say in the closing line that `session` includes them.
- 2026-12-11 (`verify-and-token-report-fixes.md`): `entryStatusLabel` (`scripts/optimization-ledger.ts`, line 447) prints a plain deferred entry as `deferred (<trigger>)`, while the page writes `deferred: <trigger>`; print the page's text, as the dormant case now does with `wasText`.
- 2026-12-10 (retro of `verify-and-token-report-fixes.md`): `npm run -s optimization-ledger -- --triage <id>` on a story built in session (no `full-runs.jsonl` line and no session in its state) reads no session and still lists every probed entry under *Ruled out by their probes*. For this story it ruled out OPT-051, although `diagnose-background` fired 4 times. `token-report --story` says *No transcript of story … matches* in the same case. Print one line when the story resolves to no session, or take `--session <ids>`, so a `not exercised` from such a story is not taken at face value.
- 2026-12-11 (retro of `interactive-claims.md`): the retro pack's *Hook fires* (`hookFires` in `scripts/lib/token-report-parse.ts`) and `optimization-ledger --triage` (`scripts/lib/ledger-probe.ts:249`) read only the main checkout's `tmp/state/hook-fires.jsonl`, but a queue run's hooks log to the run worktree's own copy, which `scripts/fold-run-state.ts` folds in only at the merge, after the retro. So this run's pack said *none* while the run worktree logged 64 fires, among them 3 `lookup-chain` (one per phase owner) and 8 `diagnose-background`, and OPT-065's `hook` probe matched nothing. Read the run worktree's log too when it differs from the main checkout's.
- 2026-12-11 (retro of `simplify-hooks-relations-landmarks.md`): for a queue run, `npm run -s optimization-ledger -- --triage <id>` reads the main checkout's `tmp/state/full-runs.jsonl`, which has no line for the story until `scripts/fold-run-state.ts` folds the run worktree's state in at the merge, after the retro. So it matches no session, and every probed entry lands under *Ruled out by their probes*: its `bash`, `read`, `edit` and `report` clauses as well as its `hook` clauses. In this run, OPT-061's `phase-owner: report` clause matches phase 1's *Inefficient* line, and OPT-051's `phase-owner: bash /<</` matches dozens of calls. Read the run worktree's `full-runs.jsonl` too, as the pack's token report already does. This is wider than the hook-fires item above, from the retro of `interactive-claims.md`.
- 2026-12-13 (`lean-tests-recorded-git`, session build): `scripts/token-report.d.mts` types `tokenReport`'s io without `git`, `gitRaw` and `gitInput`, so the tests that pass a scene's runners spread them past the type check; add the three fields.

**State at the refill:** all seven still hold. `resolveStory` (`scripts/lib/token-report-story.ts` line 140) takes its sessions only from the store's `sessions` and the `<id>.md` / `opt-<id>.md` run lines (lines 147-157); no run line records the runner session that launched the phase owners, and OPT-026 (`docs/meta/optimization-ledger.md` line 911) still has no **Probe:**. `--meta-reads` types a main session by `sessionRoles(mainRoot)` (`scripts/token-report.mjs` lines 443-445; `sessionRoles` at `token-report-story.ts` line 209 reads only the main checkout's `tmp/state/full-runs.jsonl`). `entryStatusLabel` (`scripts/optimization-ledger.ts` line 429) still prints `deferred (${status.trigger})`. `readStoryEvidence` (`optimization-ledger.ts` line 714) calls `resolveStory(mainCheckout(mainRoot), id)` with no checkout, so a queue run's own `tmp/state` is never read, and `triageLines` (line 601) prints no line when the story resolved to no session. `storyEvidence` (`scripts/lib/ledger-probe.ts` line 250) and `token-report.mjs` line 370 (`hookFireLog`) read only the main checkout's `tmp/state/hook-fires.jsonl`. `scripts/token-report.d.mts` line 9 types `io` without `git`, `gitRaw` and `gitInput`, which `tokenReport` destructures at `scripts/token-report.mjs` line 290. (The NUL padding item 91 named is handled: `parseJsonl` drops leading NULs.)

**The change.**

1. `scripts/lib/token-report-story.ts`, `sessionRoles` (line 209): also read the `tmp/state/full-runs.jsonl` of every worktree `git worktree list --porcelain` names (parse it with `parseWorktrees`, `scripts/lib/worktree-gc.ts` line 40, through the module's `GitRun`), main's lines first, so a running story's planner and phase owners get their roles. Chosen over only rewording the closing line, since the same read gives the right types; keep the closing line (`scripts/lib/token-report-meta-reads.ts` line 205) as it is.
2. `scripts/optimization-ledger.ts`, `readStoryEvidence` (line 714): pass `checkoutRoot(process.cwd())` (`token-report-story.ts` line 68) as `resolveStory`'s `checkout`, as `token-report.mjs` line 341 does, so a triage run in the run worktree before the fold reads that worktree's `full-runs.jsonl`, phase reports and sessions.
3. Hook fires from both logs: give `storyEvidence` (`ledger-probe.ts` line 233) the list of hook-fire logs to read (the main checkout's, then the checkout's when it is another folder), and read each with `hookFires` (`scripts/lib/token-report-parse.ts` line 720), keeping a fire once by its time, session and hook. In `token-report.mjs` line 370, when `HOOK_FIRE_LOG` is unset, read the checkout's log beside the main one the same way for *Hook fires* (lines 462, 490, 492).
4. No session: add `sessions: number` beside `missing` on the evidence `readStoryEvidence` returns, and have `triageLines` print, under the heading, `<story> resolves to no session on this machine: every "not exercised" below is unverified` when it is 0. A `--session` flag is not added.
5. `entryStatusLabel` (`optimization-ledger.ts` line 431): print `deferred: <trigger>`, the page's text.
6. The runner session (item 2): in `resolveStory`, after the sessions are known, scan the main transcripts of `repoProjectDirs` written inside the story's window (first run line's `start` to the last `end`, skipping older files by mtime as `windowTranscripts` at line 225 does) for a Bash call whose command runs `npm run conduct -- <id>`; add each such session with role `runner` (no run line). Then give OPT-026 its probe in `docs/meta/optimization-ledger.md` line 911: `` **Probe:** `runner: read docs/meta/procedures/queues.md` ``, and run `npm run -s optimization-ledger -- --check`.
7. `scripts/token-report.d.mts` line 9: add `git?: GitRun; gitRaw?: GitRun; gitInput?: GitInputRun` (the types of `scripts/lib/git-run.ts`) to `io`, and drop any spread the tests used to pass them past the type check.
8. Tests: one per step in `scripts/lib/token-report-story.test.ts`, `scripts/optimization-ledger.test.ts` and `scripts/lib/ledger-probe.test.ts` on fixture folders (two checkouts' `tmp/state`, a runner transcript with a `conduct` call); record any git scene a new git call needs (`npm run record-git -- <module>`).
9. Keeping in step (`optimizations.md#keeping-in-step`): one sentence in `docs/meta/procedures/optimizations.md#ledger-script`'s `--triage` bullet that it reads the run worktree's state beside the main checkout's and says when the story resolves to no session.

**Files:** `scripts/lib/token-report-story.ts`, `scripts/optimization-ledger.ts`, `scripts/lib/ledger-probe.ts`, `scripts/token-report.mjs`, `scripts/token-report.d.mts`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/optimizations.md`, and their tests (`scripts/lib/token-report-story.test.ts`, `scripts/optimization-ledger.test.ts`, `scripts/lib/ledger-probe.test.ts`); a git scene and answers under `scripts/lib/git-scenes/` and `scripts/lib/git-answers/` if one is added.

## Part 2: Token report: read and edit counting

**Items:**

- 2026-12-09 (`meta-docs-briefs-by-task.md` P1): the misses of `scripts/lib/token-report-misses.ts` do not see a page read with `head`, `tail` or `grep`, or with a `sed -n` that prints by pattern, and a ranged read that touches a few lines of a section counts the section's full size.
- 2026-12-11 (`follow-ups-refill-2026-12-11.md` P1): `scripts/lib/token-report-misses.ts` still parses `brief-*.md` files (`BRIEF_FILE`, `readBrief`), though no brief file is written since `brief.ts` was removed (96898f8f6); likely dead code.
- 2026-12-11 (retro of `simplify-reference-forms.md`): `editPath` in `scripts/lib/token-report-clusters.ts` (line 61) sees only Edit and Write calls, so for a phase owner that edits through Bash (`sed -i`, Python heredocs) `firstEdit` finds nothing and the *Cluster growth* start runs to the first cluster commit. In P1 the start absorbed all of C1 (78 calls, 22k to 185k), and C1's span measured 5 calls and a 0k read. Count a Bash write of a repo path outside `docs/plans/` and `tmp/` (as `isWrite` in `scripts/hooks/count-calls.mjs` does) as the first edit.

**State at the refill:** all three hold. `transcriptMisses` (`scripts/lib/token-report-misses.ts` line 111) sees a Read, `cat` (line 242), a resolver call and a `sed -n` by line numbers (`sedRanges`, line 85, which returns none for a pattern script); `head`, `tail` and `grep` are not read. `readLines` (line 194) adds the whole size of each section it overlaps (line 205). The brief code is still there: `BRIEF_FILE` (line 42), `briefLeftOut` (line 53), `brief` (lines 123-124, 144), `readBrief` (lines 157-181) and the Read branch at lines 220-223; no `brief-*.md` has been written since 96898f8f6 (2026-12-10), and the misses view only feeds the retro pack of the story just run (`token-report-retro.ts` line 85). `editPath` (`scripts/lib/token-report-clusters.ts` line 61) sees only `EDITS` tools, so `firstEdit` (line 123) misses a Bash write. (The heredoc item, `callReads` reading `cat > f <<EOF` bodies, is already fixed: it returns no read.)

**The change.**

1. `token-report-misses.ts`, Bash branch (lines 236-252): read `head` and `tail` the way `callReads` (`scripts/lib/token-report-closure.ts` line 55) does: `head` as lines 1 to N (`headLines`, line 41 there; export it), `tail -n N` as the page's last N lines and a bare `tail` as the last 10. A `grep` of a page reads the lines its pattern matches (a JS `RegExp` of the pattern, `-F` as a literal, `-i` case-blind; a pattern that does not compile is skipped); a `sed -n '/A/,/B/p'` reads from the first line matching A to the next matching B, and a `sed -n '/A/p'` the lines matching A. Each goes through `readLines`.
2. `readLines` (line 194): count a section's tokens in proportion to the lines of it the read took (`tokens × overlap lines / section lines`, rounded up), not its full size; a read that covers the whole section counts it whole as now.
3. Remove the brief code: `BRIEF_FILE`, `BriefLeftOut`, `briefLeftOut`, `brief` and its use at line 144, `readBrief`, the Read branch at lines 220-223, the module comment's brief sentences (lines 1 and 100-103), and the `briefLeftOut` tests in `scripts/lib/token-report-misses.test.ts` (lines 98-118). Removing it is chosen over keeping it for old transcripts: a retro reads only the run just finished, and none since 2026-12-10 has a brief.
4. `token-report-clusters.ts`, `editPath` (line 61): for a Bash call `isWrite` (`scripts/hooks/count-calls.mjs` line 54) matches, return the repo path it writes: a `sed -i` file operand, the word after `>` or `>>`, or the path literal in a Python `open(…, "w")`; when it names none, return a path outside `docs/plans/` so the call counts. `firstEdit` then skips a write under `docs/plans/` or `tmp/` as it skips plans today (widen its test to `tmp/` too).
5. Tests in `scripts/lib/token-report-misses.test.ts` and `scripts/lib/token-report-clusters.test.ts`: a `head`, a `tail -n`, a `grep` and a `sed -n` by pattern each give their misses; a ranged read of 5 lines of a 100-line section counts about 5%; a `sed -i` on `scripts/x.ts` starts the cluster span, and one on `tmp/scratch/y` does not.

**Files:** `scripts/lib/token-report-misses.ts`, `scripts/lib/token-report-closure.ts` (export `headLines`), `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-misses.test.ts`, `scripts/lib/token-report-clusters.test.ts`.

## Part 3: Run stats: checks and casts

**Items:**

- 2026-12-11 (`backlog-store-types.md` P5): `scripts/lib/token-report-session-cost.test.ts:80` builds its lines `as RunLine[]` (`satisfies` fits now that `RunLine` is the schema's type), and `scripts/lib/run-stats-backfill.test.ts:118` keeps an `as unknown` no longer needed.
- 2026-12-12 (`fail-loudly-runner-reports` P1): `storyEpic` and `gitPlanPhases` in `scripts/run-stats.ts` now throw on a story file or plan that does not parse, with no test, since both are private to the script.

**State at the refill:** both hold, at new lines. `scripts/lib/token-report-session-cost.test.ts` line 108 builds its lines `as RunLine[]`; `scripts/lib/run-stats-backfill.test.ts` line 117 keeps `as unknown`. In `scripts/run-stats.ts`, `storyEpic` (line 116, private) throws on a story file that does not parse (line 124) and `gitPlanPhases` (line 133, now exported) on a plan that does not parse (line 144); no test file names either.

**The change.**

1. `token-report-session-cost.test.ts` line 108: `satisfies RunLine[]` in place of `as RunLine[]`; `run-stats-backfill.test.ts` line 117: drop `as unknown` (keep it only if `tsc` then fails, and say why in the handoff).
2. Export `storyEpic` from `scripts/run-stats.ts` and add `scripts/run-stats.test.ts`: a story file with broken frontmatter in a temp folder throws naming the file; `gitPlanPhases` on a recorded scene whose `<id>.md: planned` commit holds a plan that does not parse throws naming `<hash>:docs/plans/ready/<id>.md` (a new scene `scripts/lib/git-scenes/run-stats.ts`, recorded with `npm run record-git -- run-stats`).

**Files:** `scripts/run-stats.ts`, `scripts/run-stats.test.ts` (new), `scripts/lib/git-scenes/run-stats.ts` (new), `scripts/lib/git-answers/run-stats.json` (new), `scripts/lib/token-report-session-cost.test.ts`, `scripts/lib/run-stats-backfill.test.ts`.

## Part 4: Run records: one session misnamed

**Items:**

- 2026-12-11 (retro of `cli-spec-lint.md`): the store's `spent` entry for `cli-spec-lint` and its line with role `interactive` in the main checkout's `tmp/state/full-runs.jsonl` (run `cli-spec-lint@2026-12-11T20:14:07.442Z`, `cost_usd` 0.40) name session `c104682a-d557-42aa-9935-b839c7464f03`. That session is unrelated: the claim guessed the newest transcript. The build was session `2c8139bf-06ee-4b21-ad73-1b448540094e` ($9.4 priced). Correct both, so that `token-report --story cli-spec-lint` and the cost totals read the right session.

**State at the refill:** holds. The main checkout's `tmp/state/full-runs.jsonl` still has one line naming `c104682a-d557-42aa-9935-b839c7464f03` and none naming `2c8139bf-06ee-4b21-ad73-1b448540094e`; `npm run backlog -- show cli-spec-lint` does not print `spent`, and no backlog command corrects a `spent` session.

**The change.**

1. In the main checkout, replace the session id on the `cli-spec-lint@2026-12-11T20:14:07.442Z` line of `tmp/state/full-runs.jsonl` with `2c8139bf-06ee-4b21-ad73-1b448540094e`, and its `cost_usd` with the transcript's priced cost (`npm run -s token-report -- --session 2c8139bf-06ee-4b21-ad73-1b448540094e`).
2. Correct the store's `spent` entry of `cli-spec-lint` the same way through the store's own command for a spent entry, sent from a one-off probe under `tmp/scratch/` as `runner` (the way the `removed` command was sent in item 19's case); no code change.

**Files:** none tracked (`tmp/state/full-runs.jsonl` and the local backlog store of the main checkout).

## Definition of Done

- Part 1: `npm test -- scripts/lib/token-report-story.test.ts scripts/optimization-ledger.test.ts scripts/lib/ledger-probe.test.ts`
- Part 1: `npm run -s optimization-ledger -- --check`
- Part 2: `npm test -- scripts/lib/token-report-misses.test.ts scripts/lib/token-report-clusters.test.ts scripts/lib/token-report-retro.test.ts`
- Part 3: `npm test -- scripts/run-stats.test.ts scripts/lib/token-report-session-cost.test.ts scripts/lib/run-stats-backfill.test.ts`
- Part 3: `npm run record-git -- run-stats --check`
- Part 4: `npm run -s token-report -- --story cli-spec-lint` names session `2c8139bf` and no `c104682a`
- Part 4: `npm run backlog -- doctor`
- `npm run verify -- --changed`
