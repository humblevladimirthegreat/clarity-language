# Tips from the verify-and-token-report-fixes build

**Status:** IDEA, 2026-12-10. Written by the retro after `verify-and-token-report-fixes.md` was built in one interactive session (`0571eaf3`, 2026-12-11 03:05 to 03:41 UTC, $4.40, 1.5M weighted tokens), with one `worker` leaf for Part 3. There was no retro pack. The session ids came from the prompt.
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [worker.md](../../../../.claude/agents/worker.md), [meta-docs-content.ts](../../../../scripts/lib/meta-docs-content.ts), [token-report.test.ts](../../../../scripts/lib/token-report.test.ts), [token-report-session-cost.ts](../../../../scripts/lib/token-report-session-cost.ts)

## Problem

The owner session cost 1.2M over 68 calls, peaking at 159k of context. The Part 3 leaf cost 0.29M over 37 calls. Below the bar, and not findings: the full `verify` ran once before the rebase and once after it (195 s, then 362 s; one run with the rebase first would have saved about 3.3 min and 17k). The owner read all of `folder-tests.ts` and its test (6k, carried 42k), where slices would have cost about 10k. `test-doc-reads --write` took 7.6 min, which was the task.

**1. The leaf's file list left out an importer of the declarations it moved (about 120k weighted tokens).**

- **Where:** leaf calls 24 to 30 (69k). `move-decl` refused at call 26, because `token-report.mjs` imports `token-report-meta-reads.ts` with `import *`. Call 29 was a fallback script that also edited `token-report-misses.ts`, which was not on the leaf's list, and the auto-mode classifier denied it. The leaf then reported step 6 as undone. The owner redid step 6 in calls 47 to 54 (about 132k, at 141k to 148k of context) and made a second C3 commit.
- **Why:** the prompt's file list came from the story's step 6, which did not name `token-report-misses.ts` (it imports `oneLine`). One `npm run -s deps -- --importers scripts/lib/token-report-meta-reads.ts` before the brief would have found it. That check was OPT-014's change, which the ledger lists as `kept`. Commit `b30a59f0f` (*phase-owners C4c*) removed it from the prompt step of `conducting.md`. Nothing in `conducting.md` or `.claude/agents/` names `deps -- --importers` now.
- **What it should have cost:** one call of about 1k result before the brief. The leaf would then have finished step 6 at about 55k of context, about 40k in all.

**2. The Part 3 leaf's checks kept the owner idle for 5.9 minutes, about 5 of them avoidable.**

The owner committed Part 1 at 03:15:13 and had nothing to do until the leaf reported at 03:20:57. Part 2 had to wait for the leaf's tests. Three causes, in the order they cost:

- **a. The wait loop's pattern never matches (2.4 min).** `worker.md` (*Working*, last item) tells a worker to wait with `until grep -qE "verify: (PASS|FAIL)" <output file>`. A scoped run prints `verify --changed: PASS, …` (`scripts/verify.ts` line 447), which that pattern does not match. The scoped verify the leaf started at call 34 ended at 03:18:14. The loop (call 35) ran on until Bash moved it to the background at 03:20:40, and it kept running until 03:22:18, after the leaf had reported.
- **b. The same tests ran twice with no edit between (2.1 min).** Check 1 of the brief, `npm test` of the four test files (call 33, 127 s), ran just before check 4, `verify -- --changed` (call 34, 248 s). The scoped check also ran those four files, out of six. `worker.md` asks for both: *run `npm run verify -- --changed …` at the end, plus `npm test -- FILE` for code you changed*.
- **c. `token-report.test.ts` is slow (104 s alone, 127 to 153 s under load).** In the leaf it ran three times: call 10 (153 s, two of those minutes blocking), call 33, and inside call 34, where it was the longest of the six files. Each `--session` test spawns the report with its cwd at `REPO_ROOT`. The report's commit scan (`mainCommits`, `token-report-session-cost.ts` line 83) then runs `git log main --numstat` over the real repo's 6,462 commits since the fixtures' 2026-01-01 dates, which takes 4.2 s per spawn. The describe that holds them takes 57 s of the file's 104 s. The `--story` tests do not pay this, because they run in a temporary git repo.

## Sketch

**1.** Put the importers check back in step 2 (*The prompt*) of [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents), after *the files it may edit*. Suggested wording: *For a leaf that edits code, run `npm run -s deps -- --importers FILE` on each file its change edits, in one call, and `grep -rln` on each export it moves or renames. Add the importers its change touches to the list, since a leaf that stops on a missing file leaves the work to you at your larger context.* This restores OPT-014's kept change, so the ledger entry should name OPT-014 in its **Cause:**. Confidence: high.
**Tier:** unattended
**Probe:** `bash /move-decl|deps -- --importers/`

**2a.** In `.claude/agents/worker.md` (*Working*, last item), change both occurrences of `verify: (PASS|FAIL)` to `verify[^:]*: (PASS|FAIL)`, which matches `verify: FAIL`, `verify --changed: PASS` and `verify --since REV: FAIL`. Change the `span` of the `tool-output` exemption in `scripts/lib/meta-docs-content.ts` (line 40) to the same text, or `lint:meta-docs` flags the new span. Confidence: high.
**Tier:** unattended
**Probe:** `worker: bash /until grep -qE? "verify/`

**2b.** In `.claude/agents/worker.md` (*Working*, the *Check your work* item), replace *plus `npm test -- FILE` for code you changed* with: *it runs the tests that import a file you changed, so do not run `npm test` on those files just before it.* Confidence: medium. A test run while the work is under way still helps.
**Tier:** unattended
**Probe:** `worker: bash /verify -- --changed/`

**2c.** In `scripts/lib/token-report.test.ts`, run the `--session` and `--agent main` spawns (the `run` and `runWith` helpers near line 71) with their cwd in a temporary `git init` repo that has an empty `main`, as the `--story` describe does (line 317). The commit scan then reads a few commits, not 6,462. Expected: the file drops from about 104 s to about 50 s, and every scoped check that touches the token report saves about a minute. Confidence: medium, since the 57 s is measured but the share the git scan causes is estimated from its 4.2 s per spawn.
**Tier:** needs-user: a change to a test's fixtures, not a kind the unattended list names
**Probe:** `bash /token-report\.test\.ts/`

## Open questions

1. **How should 2c keep the commit scan off the real repo?** (a) A temporary repo as the cwd, a change to the tests only. (b) An environment variable that points `mainCommits` at another checkout, a new knob in the report. (c) Bounding the scan by the sessions' last timestamp as well, which would also speed up the real report. But `git log --until` filters on the committer date, and a commit rebased after its session would drop out. **Recommendation:** (a). Confidence: medium.
2. **Should `move-decl` accept an `import *` importer that never uses the moved names?** It refused because the language service cannot see into `token-report.mjs`. A text search for `<namespace>.<name>` would have shown that no moved name was used there. **Recommendation:** not yet. With sketch 1, the leaf would have had the file and could have used the fallback script that `code-layout.md` describes. Confidence: low, from one run.

## Ledger watch

`optimization-ledger --triage verify-and-token-report-fixes` found no session for this interactive build and ruled out every probed entry. Two probes do match the session (`hook diagnose-background`, and `verify -- --wait` in the session that acted as phase owner), so those two are judged below. The rest are copied from the triage.

OPT-026: not exercised, no runner session in an interactive build
OPT-051: helped, diagnose-background fired 4 times (owner 1, Part 3 leaf 3); none was followed by a `ps` or a manual output poll, and after the fire on its wait loop (03:20:40) the leaf read the output once and reported; no deny-stdin-read fire, and none of about 12 heredoc calls ran to its timeout
OPT-058: helped, the owner read Part 1's files while the start baseline ran (275 s), then made one `verify -- --wait` call (call 25, about 2.8 min), with no `tail` or `cat` of the baseline log or task output
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
