# Tips from the registry-leaf-entries run

**Status:** IDEA, 2026-12-11. Written by the retro after `npm run run-queue` ran `registry-leaf-entries.md` in two phases, one opus phase owner each, with three worker leaves (C1 in P1; C4 and C5 in P2). Phase 1 parked once for the user's decisions, and the 647-minute hold that followed is theirs, not the run's.
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $18.05 and 6.3M weighted tokens. P1 took 33 minutes and P2 took 35. The heavy lock held P1 up for 4.4 minutes over 3 runs. File closure shows 1 call and 1k tokens. Shared reads total 66k carry, and the owner read all of those files first.

### Tokens

1. **A bulk migration committed before a trial on one page, then reverted and reapplied** (about 150k weighted). In P1, owner `15830036` wrote the C2 migration script and ran it over every grammar page (calls 42 to 45, the last a rerun to fold long notes). It committed the pages at call 73, and only then ran `verify -- --changed`. The lints (`lint ageben`, `page readers`, md balance, forward links) read the new `checkpoint` front matter as page prose. Calls 74 to 77 diagnosed this (about 80k). The owner then committed the reader moves and reverted the page migration (call 78, 30k), and checked that the next phase could reapply the revert (call 83, 24k). P2 (`045eb3f0`) re-read the C2 diff (call 6, 23k), reverted the revert (call 19), and reopened three files P1 had closed (`src/lint/page-front-matter.ts`, `docs/meta/procedures/drill-generation.md`, `docs/meta/grammar-docs.md`; calls 20 and 52, about 20k). Both phase reports name the waste. Running the script on one page and then `verify -- --changed` would have cost about 30k. That run would have shown the lint problem before the 124-page commit, so P1 could have made the lints skip the front matter first, or left C2 whole for P2.

### Time

2. **The gate reruns the full checks that the owner's passing full verify just ran** (about 7 critical-path minutes; cause key `gate-reruns-owner-verify`). At the end of P1, owner `15830036` ran the full `npm run verify` (call 89, which sits in an 8.4-minute gap with nothing else running). It then committed only the handoff and the follow-ups. The runner's gate and rebase took the next 7.0 minutes between the sessions, running the full `npm test` and `verify -- --since main` on the same code. P2's full verify (call 97) is not part of this finding: it built `dist/` for the D8 comparison.

## Sketch

1. **Trial a bulk migration on one file.** Add one sentence to `.claude/agents/phase-owner.md`, at the end of *Choosing your work*: "A script that writes a new kind of text into many files (front matter keys, a marker, a new table) runs on one file first, with `npm run verify -- --changed`, before it runs on all of them; in `registry-leaf-entries` P1 the lints read new front matter as prose only after all 124 pages were committed, and the migration was reverted." This is about 2 lines in one file. Confidence medium.
   **Tier:** unattended **Probe:** `phase-owner: bash /migrat/i` or `phase-owner: report /revert/i`
2. **Let the gate reuse the owner's passing full verify.** This is the open opportunity's fix: `phaseGate` (`scripts/lib/run-queue-phases.ts`) skips its runs when `tmp/state/verify-last-full.json` passed and the changes since its `head` touch only `docs/backlog/`, `docs/plans/` and `tmp/`. Confidence medium.
   **Tier:** opportunity: gate-reruns-owner-verify, about 7 critical-path minutes per run

## Open questions

1. **Where the trial rule goes.** (a) `.claude/agents/phase-owner.md`, which covers only owners; (b) `conducting.md` *Script bulk mechanical work*, whose `<!-- when: task=own-phase, run-leaf -->` reaches leaves too. **Recommendation:** (a) for now. In this run the owner made the mistake, and that change is unattended. Move it to (b) if a later retro finds a leaf doing the same. Confidence medium.

## Ledger watch

OPT-025: not exercised, no grammar rows job; the 7 matched `verify-last.log` lookups (C1 calls 61, 68, 69; C5 43, 44) followed a failing test, tsc errors and job lists, none a `no verdict` sentence
OPT-026: not exercised, the story's sessions are the two phase owners and their leaves; no runner transcript was in the pack
OPT-046: not exercised, no unbaselined note; the matched lookups were C1 reading its own failing `main-commit-scan` test and job list, and C5 its own tsc errors
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; about 19 matched heredoc calls (C1 worker, owners) ran with no timeout
OPT-063: helped, 3 leaves (C1, C4, C5) re-read 66k carry, against about 138k for one leaf in the earlier run; the owners read none of the leaves' own files before the hand-off, and the re-reads were the story (28k), `page-front-matter.ts` that P2 kept for C2 (18k), and `.gitattributes`/`.npmrc`/`package.json` P1 read for its own `yaml` install (10k)
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-058: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
