# Tips from runner-follow-ups-2026-12-20

**Status:** IDEA (2026-12-21)

**Related:** `scripts/hooks/procedure-at-edit.mjs`, `scripts/verify.ts` (`importerTestsOf`), `docs/meta/testing.md#lean-tests`

## Problem

1. **A changed git call whose recording a scene reaches only through another module.** In phase 1, leaf C5 changed the store's open from `git fetch --no-tags origin refs/backlog/state` to `git ls-remote origin refs/backlog/state` (`scripts/lib/backlog-store-clone.ts`, `backlog-snapshot.ts`). It re-recorded the modules whose scenes import those files (`backlog-store-for`, `backlog-store-startup`, call 19), and its `verify --changed` passed (call 26). But the `cli-backlog` scene reaches the open through `scripts/backlog.ts`, and `verify --changed` selects only the tests that import a changed file directly (`importerTestsOf`), so `scripts/backlog.test.ts` did not run. The owner's full verify (call 42, 254 s) failed on that replay. The owner then re-recorded `cli-backlog`, fixed an assertion at `scripts/backlog.test.ts:1178`, reran the test and committed (calls 43 to 50): about **120k weighted tokens** at 130k to 137k context, plus about 2 minutes. It should have cost about 10k inside C5: one `grep -l` of `scripts/lib/git-answers/` for the old command, then one `record-git` of each module that grep named. The phase report's *Inefficient* line names it: "C5's brief did not ask for a grep of every git recording for the open's fetch."

No time cause reached 5 critical-path minutes. In C2, the slowest leaf, the first loaded run (call 25) left its six `timeout 240` busy loops attached to the call's output, so the call ran about 3.3 minutes. The leaves' scoped verifies took 290 to 340 s, but most of that was waiting for the two test slots, which is the slots' design.

## Sketch

1. **A path warning in the edit-time hook** for edits to `scripts/lib/git-scenes/*.ts`, in `scripts/hooks/procedure-at-edit.mjs`'s `WARNINGS`, beside `store` and `settings-key`. Suggested text: "git-scene: a changed git call also sits in the recordings of scenes that reach the module through another one (`cli-backlog` replays the store's open through `scripts/backlog.ts`). `verify --changed` selects only the direct importers, so `grep -l` `scripts/lib/git-answers/*.json` for the command you changed, and record each module it names before the scoped verify." Add a test row in the hook's test, using C5's path. Confidence **medium**: the warning fires on every scene edit, but it is once per session and short.
   **Tier:** unattended
   **Probe:** `edit scripts/lib/git-scenes/*.ts`
2. **`verify --changed` selects the tests whose scenes reach a changed module transitively.** This would replace the warning with a check: a scene file's import closure (not only its direct imports) counts for the test that replays it. It would catch this case on its own, but it could select many more tests per change (`scripts/backlog.ts` reaches most of the store). Confidence **low** until someone measures the selection's growth.
   **Tier:** deferred: a later retro finds a full verify or a gate failing on a git replay that a leaf's `verify --changed` passed after sketch 1 landed
   **Probe:** `report /recording.*outside (its|the) brief|re-record/i`

## Open questions

- Should sketch 1 name `npm run record-git -- --all --check` instead of the grep? `--all --check` misses nothing, but it records every scene again in memory, which a leaf may not want to run during a test-slot wait. **Recommendation:** the grep first, and `--all --check` only when the old command is too common to grep for. Confidence **medium**.

## Ledger watch

OPT-011: not exercised, none of the owner's four matched Bash calls ran to its timeout; the report-to-exit gap is not measured in a driver subagent
OPT-051: helped, diagnose-background fired 6 times, once a leaf; each leaf then waited on the background verify's output with one poll, and C2 ended its leftover busy loops by pid; no deny-stdin-read fire
OPT-060: not exercised, this was not a follow-ups refill; the owner read the first 14 lines of `follow-ups.md` only to append an item
OPT-065: helped, lookup-chain fired for owner af5ae109 at call 11 (chain 9 to 11, 29k); its later lookups came batched (calls 14, 33, 34 to 36 in one API call), and no later chain was flagged
OPT-071: helped, the nudge re-armed and fired a second time near call 33; no chain of three or more one-lookup turns came after it
OPT-085: not exercised, the owner started 6 leaves under a cap of 8, so no nudge was due; the memory guard stopped nothing
OPT-097: not exercised, all six leaves started in one wave under the cap
OPT-111: not exercised, C4 edited three runner UI tests and none replaced a global or broke a shard
OPT-118: helped, 10 test files edited by five leaves and the owner; no fixture named a real story, and no cite-backlog or `epic-folders.test.ts` failure in any scoped or full verify; no `sed -i` on JSON
OPT-120: helped, C2's and C5's multi-file test runs carried `--test-timeout=20000`; no test run sat until its Bash timeout
OPT-123: not exercised, the owner peaked at 145k context, under the trigger's 150k
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
