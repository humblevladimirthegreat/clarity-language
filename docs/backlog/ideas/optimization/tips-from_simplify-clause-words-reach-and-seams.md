# Tips from the run of simplify-clause-words-reach-and-seams

**Status:** IDEA, 2026-12-11

**Related:** `scripts/hooks/context-threshold.mjs`, `.claude/agents/phase-owner.md`, [optimization-ledger.md](../../../meta/optimization-ledger.md)

The run had one phase, owned by one session (`23683427`): 89 tool calls, 1.48M weighted tokens, $4.04 and 24 minutes. The style-editor subagent cost $0.05. The phase was lean. It had one cause over the threshold, and no time cause reached 5 critical-path minutes. The heavy lock cost 3.8 minutes over 2 runs; the baseline and the full verify were both required.

## Problem

### Tokens

1. **Lookups issued one per turn while the phase owner mapped the work.** The token report flags four chains in the phase owner's transcript. In each, four turns in a row each issued one small exploration call, and no call used an earlier call's result:
   - calls 5 to 8 (29k): a `**Decisions` grep, an anchor grep, a `role-parts.md#reach` grep, `outline --help`
   - calls 22 to 25 (36k): greps and a slice of `scripts/lint-forward-links.ts` to learn whether *See also* links are exempt, then a procedure slice
   - calls 32 to 35 (53k): slices of `viewpoint.md` and `tail-suffixes.md`, a `design-decisions.md` grep, an anchor grep over `src/grammar`
   - calls 38 to 41 (72k): a `judged:` grep, `grammar-rows --help`, a grep for test words, `parse.mjs --help`

   That is about **190k weighted tokens in total**, 13% of the run. The context was 36k to 121k, so each extra turn re-read the whole context. Three of the calls were `--help` lookups for tools whose flags the owner had to learn: `outline`, `grammar-rows` and `parse.mjs`. Batched as one turn of parallel calls, or one chained command per chain, the four chains would have cost about 50k. Nothing in `.claude/agents/phase-owner.md` or in the `own-phase` procedure says to batch independent lookups. The planner had a rule for this (OPT-056), and it was dropped when OPT-057 replaced the planner with phase owners.

## Sketch

1. **A once-per-session nudge on lookup chains, in the phase owner's context hook.** `scripts/hooks/context-threshold.mjs` already reads the tail of the phase owner's transcript after each call. It could also count the turns in a row in which the owner issued exactly one Bash, Read or Grep call and got back under 2k tokens. At the third such turn, it would add this `additionalContext` once per session and log the fire as `lookup-chain`: *"Your last three turns each made one small lookup. Issue lookups that do not depend on each other in one turn, as parallel calls or one chained command. Each extra turn re-reads your whole context."* It never denies. Its test would replay calls 32 to 35 of this run. About 40 lines, plus a test. Confidence **medium**: the nudge comes after the first chain, so it saves at most the later ones (here three of four, about 160k).
   **Tier:** unattended
   **Probe:** `hook lookup-chain`

## Open questions

1. **Hook nudge or agent-file sentence?** The other option is one sentence in `.claude/agents/phase-owner.md` *Choosing your work*: "Issue the map's lookups that do not depend on each other in one turn, as parallel calls or one chained command." A sentence costs nothing to build and acts before the first chain. The nudge only acts after a chain, but it names the chain when it happens, and the carrier order puts a hook before a sentence. **Recommendation:** the nudge, with the sentence left for a later retro that finds the nudge fired and the chains went on (**medium**).

## Ledger watch

OPT-026: not exercised, a `run-queue` run has no runner session; the phase owner made no whole-page procedure read (all its procedure reads were slices)
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-058: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-063: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
