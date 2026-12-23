# Tips from permission-tool-word-roots

**Status:** IDEA, 2026-12-23 (retro of `permission-tool-word-roots.md`).
**Related:** `scripts/compound-fill.ts`, `src/parse/gloss-inverse.ts`, `data/closed-words.csv`

One phase, one phase owner (`a6afe7f3`), no subagents: 35 tool calls, 19 API calls, 490k weighted, $1.61, 25 min. The story's effort (`high`) fitted: its design was settled, and the owner chose how to build it.

## Problem

1. **A new compound took a closed word's label, and only `engine-diff` and `round-trip` showed it** (P1, calls 13 to 31): **about 55k weighted avoidable, and about 2 critical-path minutes**. It should have cost one line of output at call 13.
   - Call 13 ran `compound-fill -- check command …`, which printed `command | —` (free), though `data/closed-words.csv` gives `yol` the sense *command*. `senseCoverage`, which `check` calls, looks at published roots, compounds and overlays, never closed words.
   - The owner committed the compound as *command*. `engine-diff` (call 22) then gave 313 differences, 281 of them spelling changes such as `yuloweludahol` for `yol`, and `round-trip -- --check` (call 23) rose on many keys.
   - The rework: finding and changing the label (call 24, 21k), three generators and a second `engine-diff` and `round-trip` (calls 25 and 26, 18k), part of the turn testing why the lints had passed (call 27), and part of the turn logging it (call 31). The minutes run from 14:49:21 to 14:51:20.
   - The owner's urgent follow-up on `glossCollisions` would make the lint fail on such a label, but only after the row is written. It does not change what `check` says while the label is being chosen.

## Sketch

1. **Have `compound-fill -- check` report closed words.** Add a `closed` kind to `senseCoverage`, matched on the sense in `data/closed-words.csv`, so `check command` prints `closed: command (yol)`. `draft` can warn on the same hit. `candidates` calls `senseCoverage` too and hides covered words, so it would hide these as well. Files: `scripts/compound-fill.ts`, the module that holds `senseCoverage`, and its test. Confidence: high that it catches this case, medium that the cause comes up often (one run so far).
   **Tier:** `needs-user: it changes what an existing command prints, which is not a kind on the unattended list`
   **Probe:** `phase-owner: bash /compound-fill -- (check|draft)/`

## Open questions

1. **Should a closed-word hit block a draft or only warn?** (a) Warn: a closed word's sense and a root's can share an English word when their built glosses never meet. (b) An error, so `draft --write` refuses the row. **Recommendation:** (a), and leave the refusal to the lint in the follow-up, which compares the built glosses (medium confidence).

## Ledger watch

OPT-051: not exercised, the owner's heredoc calls ran with no hang; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-127: not exercised, the phase had one cluster, so no check between clusters came up; the full `verify` (call 29) passed first time, and the one `--since main` (call 34, 265 s) came after it, for a follow-up line and the handoff's deletion
OPT-148: not exercised, no test run hung; call 34 carried `timeout 300` and `--test-timeout`, and call 19 ran two test folders under `timeout 600`
OPT-149: no effect, the owner ran `engine-diff` (call 22) with no `verify -- --changed` before C1's commit (call 20), only `npm test` on its folders (call 19); the full `verify` passed first time, so it forced no repeat, and the second `engine-diff` came from the label, which the lexicon lints passed
OPT-152: not exercised, the pack names no machine stop; another checkout's builds in the heavy-run log account for the 4.4 min of heavy-lock waits
OPT-154: not exercised, the owner ran no `verify -- --changed`; the probe matched the handoff's text
OPT-161: not exercised, trigger not met: `test-doc-reads -- --write` (call 20) named no failing test, and the full `verify` passed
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
OPT-101: not exercised, probe matched nothing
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
OPT-153: not exercised, probe matched nothing
OPT-155: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
