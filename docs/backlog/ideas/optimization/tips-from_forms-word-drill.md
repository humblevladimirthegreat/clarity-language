# Tips from forms-word-drill

**Status:** IDEA, 2026-12-19, retro of `forms-word-drill.md` (three phases, phase 1 in two launches around the user's decisions; 6.6M weighted tokens, $18.22, 105 minutes of phase time, no subagents)

**Related:** `.claude/agents/phase-owner.md`, `scripts/hooks/guard-long-read.mjs`, `src/forms/drill.ts`, `scripts/forms.ts`

## Problem

### Time findings

2. **Each drill of a single set reran every corpus text while the owner narrowed down its differences (about 6 critical-path minutes).** In P1's second launch, `forms --drill parser.WORD_ENDING_CONSTRUCTIONS` ran at calls 27, 42 and 51, about 3 minutes each (gaps of 3.1 and 3.3 min), with a small edit before each rerun. Each rerun drilled all of the roughly 8,000 texts again, though the owner only needed to know whether the few texts the last run listed still differed. The owner's *Inefficient* line names it. P2's single-set drill at call 31 (1.7 min) had the same shape. If a rerun drilled only the texts the last log listed, each check would take seconds. One whole-set drill at the end, which catches new differences, would bring the total to about 3 minutes.

## Sketch

2. **Rerun only the texts that differed last time.** Add `--retry` to `forms --drill SET…` in `scripts/forms.ts`. It drills the named sets over only the texts that `tmp/logs/forms-drill.log` lists as differing for them (the log from a `--all` run, whose ids such as `realize advanced/as-of.md:223` it already prints). The summary line says the run was a retry, so nobody takes it for a whole-set result. The text filter belongs in `drillSet` in `src/forms/drill.ts`. Confidence: medium. Whether a retry also has to show new differences is an open question.
   **Tier:** needs-user: the change is under `src/`.
   **Probe:** `phase-owner: bash /forms -- --drill [a-z]/` or `worker: bash /forms -- --drill [a-z]/`

## Open questions

- **Sketch 2: should `--retry` also show new differences?** (a) Only the listed texts: fastest, but a fix that breaks another text goes unseen until the whole-set drill. (b) The listed texts plus a sample of the rest: slower, and still not a proof. **Recommendation:** (a), with the summary line saying a whole-set drill is still owed. The whole-set drill is already a step before the handoff. Confidence: medium.
