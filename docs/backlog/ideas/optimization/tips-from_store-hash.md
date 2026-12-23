# Tips from the run of `store-hash.md`

**Status:** IDEA, 2026-12-23

The run took two phases, $9.83 and 47 minutes, with no subagents. One cause passed the threshold in tokens, none in time.

## Problem

1. **P1 read code bodies wider than their use while mapping** (`owner-reads-code-whole-while-mapping`, an open opportunity). Before its preflight commit the owner (`dfd98692`) made these reads, all by `cat` and `sed -n` in Bash:
   - calls 10 and 11: nearly all of `src/interpret/equal.ts` (52k of carry), of which it edited only `canonicalReadings`
   - calls 15 and 16: most of `src/realize/meaning.ts` (30k), which it never edited
   - call 17: `rule-map.ts`, `entry-type.ts` and more (23k), for cluster C4
   - calls 22 and 26: outlines and ranges of the solver (43k), also for C4

   C4 then went to P2 (`1fb72aa7`), which read `rule-map.ts` (call 11) and the same range of `solve-questions.ts` (call 19) again. The seven calls carried about 148k weighted tokens, where outlines and the declarations C1 to C3 used would have cost about 65k: about 80k avoidable (medium confidence on the cause, low on the total). P1's own *Inefficient* line names the same reads.

## Sketch

1. Add this sighting to the open opportunity. Its **Fix size:** already holds the likely fix, a read hook that answers a long read of a code file before the preflight commit with the file's outline. The rule is already in `.claude/agents/phase-owner.md`, and a nudge for a near cause was reverted for no effect, so another sentence would not help. Confidence: low on that fix.

   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 80k weighted tokens per run`

## Open questions

None new. Whether to add the deny hook is the user's decision, as the opportunity says.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call ran to its timeout
OPT-060: not exercised, no follow-ups refill; the owners read `follow-ups.md` only around the item this story settled
OPT-152: not exercised, no *Machine stops* section; the 4.4 min of lock waits in P1 stood beside a running baseline of `permissions-follow-ups-2026-12-23`
OPT-154: harm, by its **Harm:** line: P2 committed C4 on a `--changed --lints` pass (call 43, 37 s) and its own tests, with no full scoped check; no failure got through, since the full `verify` started right after the commit passed (144 s). P1 ran no `--lints`, and its three scoped checks passed first time (66, 69 and 76 s)
OPT-161: not exercised, trigger not met: no full `verify` failed (P1 199 s and 101 s, P2 144 s)
OPT-168: helped, `outline --cluster` printed the open item on `src/knowledge/admission.ts` (`follow-ups.md` line 52); P1 settled it within C3 and P2 removed it, with no item met after the full `verify` and no widening
OPT-171: helped, both owners ran `lint:cli-entries` once before committing `scripts/pack-hashes.ts` (P1 call 42, P2 call 43), and no `verify` failed on it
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
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-172: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
