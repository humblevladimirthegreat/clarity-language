# Tips from lock-drift-checks-folders

**Status:** IDEA, 2026-12-26 (retro of `lock-drift-checks-folders.md`). Watch lines only: no cause reached 50k avoidable weighted tokens or 5 avoidable critical-path minutes.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 5 heredoc calls by the owner, none hung or ran to its timeout
OPT-065: no effect, 1 `lookup-chain` fire (P1 call 26, after the lookup turns of calls 24 to 26, 57k where one turn would have cost about 24k); the 3 calls left held no lookup, so nothing shows a changed habit
OPT-071: not exercised, no chain of three or more turns came after the one fire, so no second nudge was due
OPT-101: not exercised, no parked handoff; the probe matched a grep of `package.json` for the script's name
OPT-123: not exercised, trigger not met: the one lookup chain near 150k context was 3 turns (calls 24 to 26, 57k), under 10 turns and 200k
OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy lock was waited on for 0 minutes
OPT-154: no effect, the owner ran `--changed --lints` (call 21, 62 s) and it passed, so it caught nothing; the one lint failure came from `lint:fallbacks` run by name (call 20); C1 was committed on that pass and on named tests (calls 17 and 21) with no full scoped check, and the full `verify` then passed
OPT-161: not exercised, trigger not met: `test-doc-reads -- --write` (call 18) named no failing test, and the full `verify` passed
OPT-190: not exercised, no solver code; the probe matched a 7 ms timing of `lockDrift` (call 18)
OPT-195: not exercised, no list of examples to sort; the probe matched edit scripts in `tmp/scratch/`
OPT-208: helped, the `git-scene` warning fired at call 15, and the owner recorded the scene (call 16) and ran `git-answers.test.ts` (call 17) before the commit (call 22); no second recording, and the full `verify` passed
OPT-228: not exercised, the owner sized no cluster with `outline --cluster`, and the phase ended at 157k of 300k
OPT-245: not exercised, the owner recorded its changed tests (call 18) before its `--changed --lints` run, and ran no full scoped check
OPT-251: not exercised, no `nudge-broken-baseline` fire and no leaves; the probe matched `npm-ci.mjs` in text the owner wrote
OPT-252: not exercised, the baseline did not stop at `tsc` (0 error keys); the probe matched text the owner wrote
OPT-257: not exercised, the same: `verify -- --wait` (call 20) reported a baseline with 0 error keys
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
