# Tips from the run of rulings-realizer-unread-forms

**Status:** IDEA, 2026-12-17.

The run used three phases, $14.04, 3.7M weighted tokens and 61 min (P1 25, P2 20, P3 16). One cause reaches 50k weighted tokens: the story's recommendations rested on premises nobody probed when it was written. No time cause reaches 5 critical-path minutes. The waits on the heavy lock add up to 3.3 min (P2 0.8, P3 2.5). P1's three verify runs (calls 53, 57, 59, about 8 min) cost about 2 min more than one `--changed` run before the commit would have. The owner waited 3.8 min on its researcher (call 28). The one-lookup chains after the `lookup-chain` fire (P2 119k, P3 68k) meet OPT-071's trigger, so they appear under *Ledger watch* and not as a finding.

## Problem

1. **A story whose recommendations rest on unchecked premises sends its first phase owner to re-map in its own context.** In P1 (`ae9f11a3`, at `fable`/`high`), calls 1-37 took the owner's context from 22k to 151k before its first edit. That is about 740k weighted tokens in the owner, plus the researcher's $0.70 (call 28, item 3). As a result, the phase fit only C1 (item 3) and handed off at 188k. P1's report says that most of that context went to the story's stale trip counts and premises. Two of the three recommendations had premises that a probe showed false:
   - Item 1 recommended a ruling, but `questions.md#fill-ask` already reads a join `-r` in a statement as *someone*.
   - Item 2 recommended `precedent` (reject), but `pronouns.md#resume-r` already allows `resolve.content.unbound`.

   Both became `rule-covers` with realizer work the story never planned (C2 and C3, all of P2). A size-1 story ran three phases. Separately, item 3's first rejection was written for bodiless pairs too, and it was narrowed only after `find.mjs --from HEAD` showed 66 broken doc examples (calls 44-46), because the story gave no breakage count for the pair form.

   With premises checked when the story was written (one grep of the cited section, or one `parse.mjs --rejections` call per item), mapping would have cost roughly 350k. That saves about 390k weighted tokens and probably one phase: P3 cost 591k and 16 min, mostly for C4 and landing checks that would have fit in P2.

## Sketch

1. **Check each recommendation's premise when the story is written.** In `docs/backlog/epics/idea-rulings.md#how-a-ruling-lands`, add one bullet that a story writer follows for each item it recommends:
   - Quote the page sentence or row that does or does not read the form, found with `grep` or `npm run -s grammar-rows -- --check` on the cited section.
   - Give the `find.mjs --count` breakage for each spelling the recommendation would reject, the pair form included.

   If a premise is false, the item's recommendation changes before the story is ready, not in its first phase. Since the epic is under `docs/backlog/`, the user decides. Confidence medium: the false premises were findable with one grep each, but the real saving depends on how many refills write recommendations.
   **Tier:** needs-user: an edit to an epic's ruling rules under `docs/backlog/`
   **Probe:** `report /premise[^.]*false|stale (trip counts|premises)/i`

## Open questions

1. Should the check go in the epic (only `idea-rulings.md` stories) or in `docs/meta/procedures/planning.md#definition-of-ready` (every story that carries a recommendation)? **Recommendation:** the epic first, since its ruling items are where recommendations hinge on what a page reads. Move it to the Definition of Ready only if a later retro finds the same cause in another epic. Confidence medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and no gap separated a phase's final report from its exit; the probe matched only `for f in` loops and heredoc edit scripts
OPT-051: no effect, diagnose-background fired 3 times, once a phase, each on the start baseline `verify --baseline` the owner moves to the background on purpose (P1, P2, P3 call 4 or 5); each owner went on without polling or killing it; 0 deny-stdin-read fires, no heredoc call ran to a timeout
OPT-065: no effect, lookup-chain fired once on each owner (P1 near call 29, P2 near call 12, P3 near call 18). P1 batched its lookups afterwards (calls 29-33 each chain several commands), but P2 still ran one-lookup chains of 3+ turns (calls 16-19 33k, 31-33 45k, 61-63 41k) and so did P3 (calls 25-28 42k, 41-43 26k)
OPT-071: promote, trigger met: after its lookup-chain fire, P2 ran one-lookup chains of 3+ turns costing about 119k weighted (calls 16-19, 31-33, 61-63), and P3 ran chains costing 68k (calls 25-28, 41-43)
OPT-092: not exercised, every `verify -- --changed` (P1 call 57, P2 calls 52 and 74, P3 calls 33 and 39) ran with uncommitted changes, before its commit
OPT-105: helped, cluster growth mean ratio 3.37 over 4 spans in 3 phases beside 3.25 (P1 C1 0.7, P2 C2 2.2, P2 C3 2.5, P3 C4 8.1 on a 1k read); P2 fit C2 and C3 in one context and no owner split or handed off a cluster sized as fitting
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
