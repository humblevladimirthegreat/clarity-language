# Tips from the run of `rulings-solver-terms.md`

**Status:** IDEA, 2026-12-22
**Related:** `.claude/agents/phase-owner.md` (*Choosing your work*), the optimization ledger (OPT-061, OPT-109).

Two phases, no subagents: $8.46, 2.7M weighted tokens, 49 minutes, all of it on the critical path. P1 is session `5485e41b`, P2 is `c511363a`.

## Problem

1. **Phase 1 read the bodies of a cluster it then handed off** (tokens). While mapping, before its preflight commit, P1 read C3's code and pages in long slices: calls 14, 15, 17, 19, 21, 22, 24 and 30 (`special-values.md`, `translate-body.ts`, `solver.md`, `translate-phase.ts`, `translate.ts` 700-905, `phase.ts`, `core.ts`, `solve-questions.ts`). Their carry is about 165k weighted, and P1's context stood at 187k when it wrote the preflight handoff (call 31). P1 built C1 and C2 and handed C3 over. P2 then read most of the same ranges again to build it (calls 5, 7, 8, 13, 14, 21 and 22), a cost C3 needed.

   The handoff's line anchors and *Facts* for C3 did need some reading: about 50k for greps, `outline` and the named declarations. So **about 115k weighted was avoidable**, an estimate from the carry.

   `phase-owner.md` already says to size a cluster you may not finish from `grep` and `outline --cluster` alone (OPT-061, kept). The preflight forecast 2 phases, so the owner could expect to hand C3 off.

## Sketch

1. Count this under the opportunity `tips-from_generic-ui-host.md` opened, and add no text. The rule is in place and was not followed, and the nudge for a near cause (OPT-109) was reverted for no effect. A fix needs another shape, such as a read hook that answers a long read of a code file, before the preflight commit, with its outline. This run adds that long `sed -n` slices cost as much as whole reads, so such a hook would have to see both. Confidence: high on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 115k weighted tokens per run`

## Open questions

1. Is a slice read of a cluster that is handed off the same cause as a whole read wider than its use?
   - (a) one key for both
   - (b) a key of its own for the handed-off cluster

   **Recommendation:** (a), medium: both are bodies read while mapping, and one hook would serve both.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire in P1 on a `tsx` call left idle past its 120 s timeout; it named the idle pid, and the next call (59) killed it with no rerun; 0 `deny-stdin-read` fires, which did not catch the hang (about 2 min)
OPT-120: not exercised, its probe matched only the `diagnose-background` fire; no runner test file ran
OPT-127: helped, C1 was checked with `verify --changed` and its `npm test -- FILE` before its commit; neither owner used a full `verify` or `--since main` as a mid-phase check, and each phase's one full `verify` passed first time; P2's `--since main` (call 58, 2.6 min) came after it, once only the handoff was deleted
OPT-133: helped, both owners ran `grammar-rows -- --summaries` before any verify that read their page edits (P1 calls 50 and 52, P2 calls 50 and 51), and no verify failed on a summary sentence
OPT-134: helped, both owners refreshed the golden (P1 calls 50 and 52, P2 calls 50 and 51) and the row blocks, ran the confirm line, and started the full `verify` in a later call (P1 call 56, P2 call 56), which passed first time
OPT-135: helped, but only in P2: it chained the two diffs in the call the warning fired on (call 40, 2.6 min), then ran them side by side (calls 54 and 55), about 1 min saved; P1 had the warning at call 5 and still chained them at call 54 (2.4 min)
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
