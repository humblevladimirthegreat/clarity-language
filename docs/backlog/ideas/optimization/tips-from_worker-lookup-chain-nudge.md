# Tips from worker-lookup-chain-nudge

**Status:** IDEA, 2026-12-22, retro of `worker-lookup-chain-nudge.md` (1 phase, $2.08, 721k weighted, 18 min)

## Problem

1. **The phase owner traced a failure that was not the story's, one lookup a turn (about 156k weighted).** In P1, calls 42-53 (12 turns, each 11k to 15k, at 102k to 111k context) worked out why the phase-end `verify` said FAIL with 0 new errors and every job passed. The cause was a timing bug outside the story (`scripts/build.mjs` printing `(-0.4s)`, which the `STATUS` pattern in `scripts/lib/verify.ts` cannot read), and the owner logged it as a follow-up. The `lookup-chain` nudge fired again partway through (03:57, about call 44), and 9 more one-lookup turns came after it. The lookup should have cost about 25k: one batched read of `tmp/logs/verify-last.log` shows every job passed, and the follow-up can record what it showed. Tracing it to the line belongs to whoever fixes the follow-up.
2. **`optimization-ledger --check` names a lost commit but not the commit that replaced it (about 77k weighted).** In P1, calls 32-37 (6 turns at 87k to 94k context) chased nine `Applied`/`reverted` hashes (OPT-004 to OPT-011, OPT-013) that git no longer has. The owner checked them on main, looked at the check's source, ran a log search for each OPT id, and then mapped each hash by hand to main's `optimization OPT-NNN:` commit. `git log main --grep '^optimization OPT-NNN:'` gives that mapping in one call, so the check could print it, and the repair would have cost about 15k.

No time finding. The 7-minute gap at call 31 was `verify --wait` waiting for the phase's own start baseline, which held the heavy lock (saved 03:51). The 3.9-minute gap at call 41 was the one full `verify` that `land-story` needs.

## Sketch

1. **`.claude/agents/phase-owner.md`, *Rules that hold throughout*:** add one sentence: "A failure that is not your change's, such as a full `verify` that says FAIL with 0 new errors or a check that fails on `main` before your edit, gets one batched look; log it in `follow-ups.md` with what you saw, and do not trace it to its line." Confidence: medium.
   **Tier:** unattended
   **Probe:** `report /FAIL, 0 new|FAIL with 0 new|before any edit/i`
2. **`scripts/optimization-ledger.ts` (`check`, about line 421):** when a commit is unknown, append the commit on `main` whose subject starts `optimization <OPT-id>:` when there is one (`… is not a commit git knows; main has cc45598e optimization OPT-005: …`). Update the matching assertion in `scripts/optimization-ledger.test.ts:515`; nothing else reads the line. Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /optimization-ledger -- --check/` or `report /not a commit git knows|git no longer has/i`

## Open questions

- Sketch 2 could instead repair the hashes itself, behind a `--repoint` flag. **Recommendation:** only print the hint. Rewriting ledger lines is a write that the applier and the user should see in a diff (medium confidence).

## Ledger watch

OPT-011: not exercised, the matched `$f` and loop commands all returned at once, with no timeout and no leftover background task
OPT-051: not exercised, two heredoc calls (55, 56) were fed and returned at once, and no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, lookup-chain fired twice for the P1 owner (03:44, 03:57); one-lookup turns 32-36 (77k) and 45-53 (about 120k) still followed
OPT-071: no effect, the re-armed second fire (03:57, about call 44) was followed by 9 more one-lookup turns, about 120k weighted
OPT-118: not exercised, `context-threshold.test.ts` edits named no backlog file, made no rename, and passed `verify --changed`
OPT-123: not exercised, the owner's context peaked at 116k, below the 150k trigger
OPT-024: not exercised, probe matched nothing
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
