# Tips from wizard-log

**Status:** IDEA, 2026-12-23 (retro of `wizard-log.md`).

Two phases, each one phase owner with no subagents (`c9d4f66e`, `60a62cca`): 55 API calls, 2.7M weighted, $8.87, 48 min. The story's size (2 phases) and effort (`high`) fitted.

## Problem

Tokens:

1. **Both owners read code bodies wide before their first code edit**, all by `cat` and `sed -n` in Bash: about 360k of carry, where about 190k would do, so **about 170k weighted avoidable** (medium confidence).
   - **P1, calls 11 to 16 and 23 (about 131k of carry):** nearly all of `src/game` and its tests. P1 edited none of it: its one cluster, C1, touched only `src/interpret/`. Outlines and the declarations its design rests on would have cost about 40k.
   - **P1, calls 19, 21 and 22 (about 46k):** long ranges of `run.ts` and `host.ts` in `src/interpret/`, also not edited. About 15k would do.
   - P1 reached 196k of context before its preflight commit. After C1 it had 68k left for C2, sized at 107k, so it handed off, and P2 read the same game files again.
   - **P2, calls 7, 9, 11 and 12 (about 104k):** `engine.ts`, `verbs.ts` and `host.ts` whole. The handoff said to read `host.ts` from line 300 and only parts of `verbs.ts`. Following it would have saved about 35k.
   - **P2, calls 14, 16 and 17 (about 80k):** `log.ts`, a closed file, nearly whole, and 330 lines of the interpreter's `host.ts`. The handoff's *Facts* already described what C1 had added to the log. P2 did edit `log.ts` in the end, for a bug it found at call 44, so only about 15k of this counts as avoidable.

Time:

2. **Each phase's closing full `verify` waited for the shared heavy slot**: **about 8.3 critical-path minutes**, with nothing else for the owner to do.
   - **P1 (call 38, waited on at call 40): 3.7 min**, behind the start baseline of `summaries-rehome-advanced` and then a build of `forms-composed-members`.
   - **P2 (call 50): 4.6 min**, behind the start baseline of `scoped-lints-from-build-jobs`, which had asked 19 seconds earlier.
   - First come, first served held both times. The runs themselves took 3.6 and 3.3 min.

## Sketch

1. **Something firmer than a sentence for wide reads while mapping.** `.claude/agents/phase-owner.md` (*Choosing your work*) already says to read no file whole until you edit it, and to read a cluster's bodies only when you start it. Both owners went past it, and a nudge for a near cause was reverted for no effect. The ledger's fix still fits: before the preflight commit, a hook answers a long read of a code file, by Read, `cat` or `sed -n`, with its outline. It should cover `cat`, which made most of the reads here. Confidence: high on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 170k weighted tokens per run`
2. **No new fix for the slot wait.** Letting a closing `verify` pass waiting baselines would have saved nothing here, since both baselines had asked first. A second slot was turned down on memory and CPU (`check-admission-queue.md`). This records the cost under its key. Confidence: high on the cost.
   **Tier:** `opportunity: heavy-slot-wait, 8.3 critical-path minutes per run`

## Open questions

- **Should the hook of sketch 1 deny the read, or let it through with the outline added?** Denying saves the tokens but can block a read the design needs; adding the outline costs a little more and may be ignored, as the nudge was. **Recommendation:** deny once per file, with the outline in the reason, and let a second read of that file through. Confidence: low. A new deny hook is the user's to decide.

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire in either phase; the matched heredoc calls (about 22) ran with no timeout
OPT-101: not exercised, no parked handoff; P1's `git log` over `docs/plans/active/` (call 4) was one part of its first lookup, before an ordinary preflight handoff
OPT-139: no effect, 1 fire in each phase (P1 call 36, P2 call 48), each on a call that already joined `page-readers -- --write` to the scoped verify with `;`; both verifies passed, and no later scoped verify ran to show a change
OPT-142: helped, 1 fire (P2 call 31, a fix script joined by `;` to typecheck and tests); the next 6 edit scripts (calls 35, 38, 41, 42, 45, 46) were joined with `&&`, though the docs script of call 48 used `;` again; no script failed in front of a check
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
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
