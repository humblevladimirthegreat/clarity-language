# Tips from the run of `stance-word-b-jobs.md`

**Status:** IDEA, 2026-12-23. Written by the retro of the run (2 phases, $10.00, 54 minutes, 3.3M weighted tokens, no subagents).

## Problem

Both findings are a full `verify` that found what a check of seconds would have. The two overlap in no call.

1. **Leftovers of the merged rows, found by the full `verify`** (about 155k weighted tokens and 8 critical-path minutes avoidable). C1 replaced four row ids (`offsetHost`, `dateHost`, `countHost`, `intentionHost`) with `hostedJob`. The owner listed the files that name them before it edited (P1 calls 5 and 29), and nobody listed them again after.
   - **P1, calls 57 to 60** (21:17:02 to 21:22:22; 140k, 5.3 min). C1 was committed and the full `verify` was its first whole check. It failed after 233 s on three things: `src/grammar/agent-rulings.tsv` named `offsetHost`, two placement keys in `src/grammar/render-reserved.ts` had no row left, and the new `src/grammar/hosted-kinds.ts` was not literals only. The two test files that failed run in seconds. The fix itself was needed: about 40k and 1 minute. Avoidable: about 100k and 4.3 min.
   - **P2, calls 54 to 58** (21:42:11 to 21:47:42; 115k, 5.5 min). Call 52's grep named two files that still held old ids (D-10 and D-46 in `docs/meta/design-decisions.md`, a `why` in `src/grammar/intention/core.ts`). The owner sent the full `verify` in the same message as the call that read those hits, then stopped it 10 s later to fix them. The stop did not stop the build: `kill -TERM` on the `scripts/verify.ts` process left `build.mjs` running for its full 231 s with the checkout's lock, so the scoped check after it waited 3.2 min. The scoped check itself (92 s) was a Done item. Avoidable: about 55k and 3.6 min.
2. **A test that reaches the parser through other modules failed only in the full `verify`** (P2, calls 59 to 71; about 170k weighted tokens and 3.5 critical-path minutes avoidable). C2 refuses forms that parsed before. The owner ran eight test files it picked (call 42) and `engine-diff`, which reads the doc examples and corpora, not the sentences in test files. `src/interpret/translate-although.test.ts` held one such sentence (`zazozon vowurol thezem thomam blerulal.`), so the full `verify` failed (274 s, 191 s of it waiting for the heavy slot). Finding the cause, a scoped check and a second full `verify` (121 s) followed, at about 255k of context. The owner's own scan of quoted sentences (call 64) then found that one sentence in one call; run before the `verify`, it and the fix would have cost about 120k and 1 minute.

## Sketch

1. **Say it at the edit** (finding 1). In `scripts/hooks/procedure-at-edit.mjs`, add to the `grammar-row-edit` warning: "When a row id goes or is renamed, grep the old id over `src scripts data docs/meta docs/grammar` after the edits (`agent-rulings.tsv` and `design-decisions.md` name ids too), and read the hits before you start a verify. After a new file under `src/grammar/`, or a removed row, run `npm test -- src/lint/grammar-literals.test.ts src/grammar/render-reserved.test.ts` (seconds)." Add an assertion to that warning's test in `scripts/hooks/procedure-at-edit.test.ts`. The `phase-owner` file asks for a grep before sizing a respelling, but not for one after it. Confidence: high.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grep -[a-zA-Z]*r[^;]*(?:src scripts data|agent-rulings\.tsv)/` or `phase-owner: report /(?:stale|old|retired) ids?\b/`
2. **A stopped `verify` stops its build** (finding 1, the 3.2 min). `scripts/verify.ts` starts the build through `sh` and has no listener for SIGINT or SIGTERM outside `--snapshot`, so the build outlives it and keeps the lock. Start the full run's build in a way that does not block, forward both signals to it, and exit 128 + the number, as `build.mjs` does for its own jobs. Confidence: high on the cause (the heavy-run log shows the build asked at 21:42:13 and run for 230,684 ms), medium on the size of the change.
   - **Tier:** needs-user: a change to how the shared check runs and ends, which is no kind on the `unattended` list
   - **Probe:** `phase-owner: bash /\bkill -(?:TERM|INT|15|2)\b/`
3. **Select or scan the tests a refusal reaches** (finding 2). Same cause as the open opportunity. Two shapes, below. Confidence: medium.
   - **Tier:** opportunity: scoped-verify-misses-indirect-tests, about 170k weighted tokens and 3.5 critical-path minutes per run

## Open questions

1. **How should sketch 3 find such a test?**
   - (a) Widen what `verify -- --changed` selects, as the opportunity says: a short list of tests that pin what the engine writes, or every test that reaches the changed file. The short list named there (round trip, wizard pack) would not have held `translate-although.test.ts`.
   - (b) A flag on `engine-diff --diff` that also parses the quoted sentences in tracked `*.test.ts` files under the base and the changed tables, and lists those that parsed and now do not. A test that means to hold a rejected form was rejected before too, so it is not listed.

   **Recommendation:** (b) for a rule that refuses or accepts more, since it names the sentence and not only the test, and it runs where the owner already looks; keep (a) for changed values. Confidence: medium; its run time is not measured.

## Ledger watch

OPT-051: harm, 1 `deny-stdin-read` fire (P2, 21:52:58) on a `grep … $f` whose `f=$(grep -ln … | head -1)` in the same command names an existing file (`translate-although.ts`), so it would not have blocked; 1 retry, about 30k weighted; 0 `diagnose-background` fires, no heredoc call hung
OPT-060: not exercised, no follow-ups refill; the probe matched P2 adding one item to `follow-ups.md`
OPT-101: not exercised, no preflight parked; P1 listed deleted handoffs once (call 31) and opened none
OPT-152: not exercised, no *Machine stops* section; the heavy-run log accounts for the long waits (110 s behind `store-slice`, 191 s behind `store-admission`)
OPT-153: not exercised, no foreign-word fence was written; P2 ran `lint-md-balance.mjs` once among other lints (call 41), and no check failed on `lint md balance`
OPT-154: no effect, P1's C1 added a file and edited docs, but no `--lints` run came before its full `verify`, which failed on the `grammar rows` job and two tests (233 s)
OPT-161: not exercised, trigger not met: the full `verify` failed on `translate-although.test.ts`, which no recording step had run
OPT-168: not exercised, `outline --cluster` printed open follow-ups in P1 (calls 28 and 36; `follow-ups.md` lines 12 and 47), none of which the change fixed, and no owner widened the story
OPT-171: helped, P2 edited `scripts/grammar-exceptions.ts`, ran `lint:cli-entries` once before the commit (call 41), and no `verify` failed on it
OPT-172: helped, P2 ran both pinned tests before its first scoped verify (call 42, seconds, passed) and `round-trip -- --check` once, as a Done item; neither test failed in a full `verify`
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
