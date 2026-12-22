# Tips from engine-follow-ups-2026-12-22

**Status:** IDEA, 2026-12-22, retro of `engine-follow-ups-2026-12-22.md` (2 phases, $12.45, 4.6M weighted, 64 min)

## Problem

1. **A grammar row edit went to `verify --changed` without the expand-rows golden rewrite (about 81k weighted, 2.8 min).** In P1, calls 97-99 edited row 93's note in `src/grammar/restrictors/core.ts` (and `src/grammar/knowing/channels.ts`, call 64) and ran `grammar-rows --render --write`. The scoped verify at call 103 failed on `src/grammar/expand-rows.test.ts` (2.8 min gap). Calls 104-106 (about 60k at 182k context) then grepped the log and the test to find the golden before call 107 rewrote it with `UPDATE_GOLDEN=1`. `docs/meta/grammar-tables.md#rows` (and its step 5 of adding a row) names that rewrite, but no edit-time warning delivers it when a row file under `src/grammar/` is edited. The `realize` warning in `scripts/hooks/procedure-at-edit.mjs` covers `src/grammar/joins/` only. It should have cost just the rewrite and its diff read (calls 107-108, about 42k, under a minute), with no failed verify.

No time finding. The second failed scoped verify (call 110, the coverage ratchet's doubled words) found a real fault in the change. Each phase's one full `verify` (P1 call 167, P2 call 118) is the landing check. P2's second `sweep --diff` after the `allReadings` miss cost about 4 min, below the bar. P1 began C3 at 221k context with 79k left of its 300k threshold, which the rules allow, and its probes found the deeper cause that P2 used.

## Sketch

1. **`scripts/hooks/procedure-at-edit.mjs`:** add a path warning `grammar-row-golden`, with `applies: (path) => /^src\/grammar\/[^/]+\/[^/]+\.ts$/.test(path) && !path.endsWith(".test.ts")`. Its text: "A row edit here changes `src/grammar/fixtures/expand-rows.jsonl`: after `npm run -s grammar-rows -- --render --write`, rewrite the golden with `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` and read its diff before `verify --changed` (grammar-tables.md#rows)." Add a case to its test with `src/grammar/restrictors/core.ts`. Confidence: medium (the generated files beside the row folders, such as `*.generated.ts`, sit at `src/grammar/` top level and are not matched).
   **Tier:** unattended
   **Probe:** `edit src/grammar/*/*.ts`

## Open questions

- The reminder could instead be a line that `grammar-rows --render --write` prints when the expanded rows differ from the golden. **Recommendation:** the path warning. It reaches the owner before the first verify and needs no change to the script's output (medium confidence).

## Ledger watch

OPT-011: not exercised, the matched `$f`/loop and heredoc calls in both owners returned at once; no Bash call ran to its timeout, no kill or `tail -f`
OPT-051: not exercised, about 11 heredoc calls across P1 and P2 were fed and returned at once; no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, lookup-chain fired 4 times (P1 14:31 and 14:33, P2 15:11 and 15:18); after them, P1's one-lookup chain at calls 130-132 cost 60k, and P2's chains at calls 22-25, 36-38 and 110-114 cost 36k, 24k and 80k
OPT-071: no effect, after the re-armed second fire (P1 14:33, P2 15:18), the one-lookup chains of 3 or more turns still cost 60k (P1 calls 130-132) and 80k (P2 calls 110-114, five greps for where `Name:` is documented)
OPT-118: not exercised, P2's two `scripts/lib/sweep.test.ts` edits (calls 55-56) held Ageben fixtures, named no backlog file, made no rename, and passed `verify --changed` (call 82)
OPT-123: not exercised, trigger not met: past 150k context, the longest one-search runs were 5 turns (80k, P2 calls 110-114) and 3 turns (60k, P1 calls 130-132), against 10 turns and 200k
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
OPT-130: not exercised, probe matched nothing

## Sizes

- `grammar-follow-ups-2026-12-22` (size 1): left alone. It is grammar prose wording and parser rejections, not engine reading and solver fixes.
- `realizer-follow-ups-2026-12-22` (size 1): left alone. It is gloss, realizer, stamp and game items, a different kind of work. The overrun here came from C3's deeper cause (a question's asker through nested readings), which it will not meet.
- No story outside the epic does the same kind of work.
