# Tips from the run of rulings-member-claims

**Status:** IDEA, 2026-12-22

One phase, no subagents: $4.54, 1.49M weighted tokens, 42 minutes, all of it on the critical path. Three fixes are applied (OPT-133 to OPT-135 in the optimization ledger); one sketch is left. Calls are those of `0db501f8`.

## Problem

1. **A scoped verify right before the full one** (P1, call 52): 207 s. C2, the last cluster, passed it, and the full `verify` followed (call 56) with only commits, `engine-diff`, `sweep`, `round-trip` and a follow-up between. `conducting.md#quiet-verification` gives such a cluster no scoped verify. `.claude/agents/phase-owner.md` (*Check a cluster scoped*) asks for one with no exception, and the story's Definition of Done lists one.

## Sketch

1. **Give the phase-owner file the exception the procedure has** (`.claude/agents/phase-owner.md`, *Check a cluster scoped*). Add one clause: a cluster whose next check is the full `verify` takes no `verify --changed`, only its `npm test -- FILE`, also when the Definition of Done lists `verify -- --changed`, since the full run covers it. The user already applied this rule to `conducting.md#quiet-verification` (OPT-113, kept), so no check is newly skipped. Confidence: medium.
   - **Tier:** `needs-user: it skips a check. It lets an owner leave out a proof command the story's Definition of Done lists, while standing-epics.md says the owner runs those before DONE, and conducting.md#quiet-verification (OPT-113) says nothing of a listed one`
   - **Probe:** `phase-owner: bash /verify -- --changed/`
