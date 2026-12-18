# Tips from rulings-realizer-variants-claims-frames

**Status:** IDEA, 2026-12-18, the retro of `rulings-realizer-variants-claims-frames.md` (2 phases, $15.43, 5.7M weighted).
**Related:** [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs), [realize.ts](../../../../scripts/realize.ts), [conducting.md](../../../meta/procedures/conducting.md#same-fix-again)

## Problem

1. **The P1 owner searched for its context threshold and the phase cap.** In P1 (`aa5bfb22`), calls 34 to 43 (10 calls, 124k to 134k context) went into the search. The owner tried `echo $PHASE_OWNER_CONTEXT`, which is empty for an owner that runs as a subagent of the driver session. It then tried `run-queue --status`, the launch's `.request.json`, a grep for `phaseCap` across the repo's JSON (which hit `scripts/lib/git-answers/backlog-store-backup.json`), `queues.md` and `DEFAULT_PHASE_CAP` in code, all to forecast its phases. **About 160k weighted.** It should have cost nothing: `phase-owner.md` says to hand off when *a cluster's size plus your context would pass the context threshold*, but nothing tells a driver-session owner what that number is. It also says the prompt names the final phase, so the cap never needed a search.
2. **The map probed causes with full `realize view` output.** P1 calls 24 to 27 and 45 printed each text's meaning view as JSON lines. Even cut to 900 columns, call 26 returned 11k characters. Together they carried about 80k. P2 calls 9 and 13 did the same and carried 25k more. The owner's own *Inefficient* line puts the map at about 100k of context. What the map used was each text's realization and trip verdict, which P1 call 87 got by hand with `grep -E "^==|realized|trip:"`. **Avoidable: about 70k weighted.** The same probes with a brief view should have cost about 30k.
3. **`same-fix-again` reached the P1 owner only through two reprints.** At call 96 the owner loaded `conducting hand-off` piped through `head -40`, which cut the section off. At calls 109 and 110 (244k context) it printed `conducting#same-fix-again` twice, in slices. **About 50k weighted.** The section's tag is `task=hand-off, land-story` only, so the edit-time hook never delivers it on its own. The pack lists it under *Procedure misses*.

No time finding reaches 5 minutes. P1 sat idle for 8.9 minutes while its two leaves ran, then did its own cluster C4 in about 4 minutes. P2's C5 verify that only showed a doc-ratchet rise cost about 2 minutes.

## Sketch

1. **Say the threshold once.** In `scripts/hooks/context-threshold.mjs`, at a phase owner's first PostToolUse call, add a note that fires once per owner and never denies. It gives the owner's threshold, from `PHASE_OWNER_CONTEXT` or from its launch request's `contextThreshold`, as the hook already resolves it. It also says: "the phase cap binds only a phase whose prompt says it is the final one; do not search for either value". Add a test in `context-threshold.test.ts`. Confidence medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /PHASE_OWNER_CONTEXT|phaseCap|contextThreshold/`
2. **A brief view.** Add a `--brief` flag to `npm run realize -- view` in `scripts/realize.ts`. It prints one block per text: the text, its morph gloss, the realization (or its gap with `gapSite`), and the trip verdict with key and detail. It prints no meaning-view JSON. The default output stays as it is. Add one clause to the flag's help: "for a map over many texts; drop it to see the frames". Confidence medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /realize -- view (?![^|;&]*--brief)/`
3. **Deliver `same-fix-again` at the handoff's write.** In `docs/meta/procedures/conducting.md`, extend the section's tag to `<!-- when: task=hand-off, land-story; edits=docs/plans/active/*.md -->`. The edit-time hook then hands it to every owner once, the first time it writes its handoff. Confidence medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /procedure -- conducting#same-fix-again/`

## Open questions

1. **Where the threshold goes (sketch 1).** (a) The hook's first-call note; (b) the runner's launch prompt for a driver-session owner, which is `scripts/lib/runner-launch.ts`, so needs-user; (c) a sentence in `phase-owner.md` that points to the `.request.json`. **Recommendation:** (a). It is the first carrier that can hold the number, and it works for both kinds of launch. Confidence medium.

## Ledger watch

OPT-011: not exercised, the probe matched only `$f` file variables in P1 (calls 51, 66); no call ran to its timeout and no owner lingered after its report
OPT-051: no effect, 2 `diagnose-background` fires, one on each owner's start `verify --baseline` (call 4 in P1 and in P2), which the owners meant to background and read later anyway; no heredoc timeout, no `deny-stdin-read` fire
OPT-065: no effect, `lookup-chain` fired once per owner early (P1 about call 15, P2 about call 12); after it P1 still ran 6 one-lookup chains costing 313k weighted (calls 39-42, 48-50, 56-59, 77-79, 98-100, 109-111), and P2 ran 2 chains costing 93k (21-23, 59-61)
OPT-071: promote, P1's one-lookup chains after its `lookup-chain` fire cost 313k weighted, with 56-59 at 86k and 109-111 at 53k, each 50k or more; the trigger is met
OPT-085: not exercised, P1 ran only 2 leaves (C1, C2) under the leaf cap of 8, and P2 ran none
OPT-101: no effect, before writing the preflight handoff the P1 owner still ran `git log --all -- 'docs/plans/active/*.md'` (call 63, 26k); it then ran `handoff-check` on the draft (call 65), made one fix and passed
OPT-105: no effect, mean ratio 5.40 over 6 spans in 2 phases against 3.25; it is pushed up by two spans with 1k reads (C1's merge 12.4, C7 10.4), and the other four run 0.7 to 6.5; P1 handed off at a cluster boundary (247k) and no cluster was split
OPT-109: helped, fired once in P1 at call 56 and the owner ran `outline --cluster` at call 57, then chose its leaves by call 72; P2 ran `outline --cluster` at call 6, before any code read, with no fire
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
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
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing

## Sizes

None resized. The run overran its first estimate (1) because that estimate left out the map phase across four engines. The map forecast (2) matched the 2 phases run, so the miss was the writer's. No story of `idea-rulings.md` is open. Outside the epic, no open story does trip-residue triage: `gap-classes-context-variants` builds corpus variants, and `gap-classes-realizer-writers` refactors the realizer's writers.
