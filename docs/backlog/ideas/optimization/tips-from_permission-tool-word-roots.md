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
