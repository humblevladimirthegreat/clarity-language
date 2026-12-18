# Tips from prose-in-step-judge-advanced

**Status:** IDEA, 2026-12-18, retro of `prose-in-step-judge-advanced.md` (one phase, 13.0M weighted tokens, $37.81, 55 minutes)

**Related:** `src/interpret/cli.ts`, `src/interpret/equal.ts`, `scripts/verify.ts`, `.claude/agents/worker.md`, `scripts/hooks/context-threshold.mjs`

## Problem

### Token findings

1. **Leaves still look things up one small step per turn (`worker-lookup-chains`).** The pack flags 20 worker chains of 3 to 6 turns, about 1.03M weighted in total. About 0.25M of that is the lookups in finding 3, which leaves about 0.8M. Examples:
   - C1 calls 51-53 (67k) and 43-45 (36k)
   - C4 calls 51-54 (67k)
   - C8 calls 30-33 (85k) and 44-46 (52k)
   - C2 calls 41-43 (58k)
   - C5 calls 20-22 (173k, most of it the model's own long turn at call 22)

   The judge brief told the leaves to batch independent lookups and gave them the measured cost of not batching. They chained anyway. Batched, the 0.8M would have cost about 0.3M, so about **0.5M** was avoidable. The `lookup-chain` nudge still fires only in main sessions: it fired once in this run, on the owner, and never on a worker.
2. **Leaves hunted for the verdict of a failed scoped verify.** Every leaf's `verify --changed --allow-generate` failed, as expected, on stale blocks and no-verdict keys. Each leaf then spent 2 to 4 calls at 160k to 190k of context sorting the expected keys from new ones. They did this with greps of `verify-last.log` and `verify -- --last | grep -v -i -E 'no verdict|stamp|stale|…'` filters:
   - C1 calls 65-67: 69k
   - C6 calls 58-60: 56k
   - the triage matched 24 such worker calls across the 8 judging leaves

   The total is about 0.45M weighted. One grouped summary call a leaf would have cost about 0.15M, so about **0.3M** was avoidable. This is the cause behind sketch 1 of `tips-from_prose-in-step-judge-intermediate-2.md` (`verify -- --last --kinds`), which was tiered `unattended` but is not in `scripts/verify.ts` yet.
3. **No command says whether two sentences read alike, so leaves dug into `equal.ts` and wrote probe scripts.** To judge a sentence that calls two forms the same, or to settle a `same` pair, leaves needed `sameReadings`' verdict on two sentences. No CLI prints it:
   - C5 grepped `sameReadings` and `canonicalReadings` and read `equal.ts` slices (calls 29-32 and 50-52, about 133k at 147k to 185k of context).
   - C2 did the same (calls 61-62, 41k).
   - C11a looked for an earlier `tmp/scratch/judge/same-probe.ts` (call 9), then wrote four `tsx` probe scripts over `sameReadings` and `canonicalText` and fixed their imports (calls 11-12, 15-19, 23, 27-28 and 30, about 80k).

   The total is about 0.25M weighted. One `same` call per question would have cost about 0.08M, so about **0.17M** was avoidable. A `same-probe.ts` from an earlier story suggests the same script gets written again in each story.

No time finding reached 5 critical-path minutes:
- The two 19.1- and 14.4-minute owner gaps were the two leaf waves. The second wave needed the first one's `differences.md`.
- Each leaf's scoped verify took about 3.3 minutes, waiting on test slots shared by 8 leaves, and the heavy lock waits came to only 1.4 minutes.
- The owner ran a full `verify` (call 87) before the C11 wave and another (call 113) after it. The first one was early, but it cost about 3 minutes.

## Sketch

1. **The `lookup-chain` nudge for workers**, the opportunity's own fix. `chainDue` in `scripts/hooks/context-threshold.mjs` would fire once per worker transcript, keyed by agent id. A sentence in a brief did not hold in this run. The fix waits on the user's call on the regressed OPT-065.
   **Tier:** opportunity: worker-lookup-chains, about 0.5M weighted tokens per run with eight judging leaves
2. **`verify -- --last --kinds`**, as sketch 1 of `tips-from_prose-in-step-judge-intermediate-2.md` gives it:
   - In `scripts/verify.ts`, group the last run's new keys by job and message, one line per group with its count and a sample key.
   - In `.claude/agents/worker.md` line 27 (*On a FAIL*), name that one call in place of greps over `verify-last.log`.

   Apply it once, from whichever of the two files the applier reaches first. Confidence medium.
   **Tier:** unattended
   **Probe:** `worker: bash /verify-last\.log|verify -- --last \| *grep/`
3. **A `same` command on the reading CLI.** `node scripts/reading.mjs same '<a>' '<b>'` would print `sameReadings`' verdict (`same`, `different`, `unsettled` with its pairs, or the parse error). When the two differ, it would also print `diffCanonical`'s first lines. It goes in `src/interpret/cli.ts` beside `probe` and `log`, with a test. Name it in the *One probe file* bullet of `docs/meta/procedures/conducting.md#probe-in-batches`. Confidence medium.
   **Tier:** needs-user: the command lives under `src/`
   **Probe:** `worker: bash /sameReadings|canonicalReadings|canonicalText/` or `worker: read src/interpret/equal.ts`

## Open questions

- **A `same` command, or a `same` line in the probe file.** `reading.mjs probe` already batches cases. A `= <a> | <b>` case line there would answer many pairs in one run, as the brief's batching rule wants. A separate command is simpler to document. **Recommendation:** the case line in `probe`, so pairs batch with the other probes (low confidence; both serve).

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout; the probe matched `for` loops over pages and leaf worktrees, and the one zsh failure (`set -- $g`) failed at once
OPT-025: not exercised, the 24 matched worker calls sorted expected stale and no-verdict keys out of the verify log (finding 2); none hunted for a `no verdict` sentence
OPT-046: not exercised, no leaf's verify printed an unbaselined note; the matched reads of `verify-last.log` were finding 2's sorting
OPT-051: helped, `diagnose-background` fired 9 times (8 judging leaves, 1 owner) on verifies moved to the background; each agent waited with an `until grep` loop and none reran the check; `deny-stdin-read` never fired
OPT-065: helped, `lookup-chain` fired once on the owner; the pack flags no owner chain after calls 27-29 (41k)
OPT-068: helped, the 8 leaves' wait loops each ended before 170 s (the longest, C6 call 57, about 2.1 min), and none was read as a verdict before the verify line
OPT-071: not exercised, its trigger did not come up: no owner one-lookup chain of 3 or more turns after the fire, let alone 50k
OPT-085: not exercised, the owner started 8 leaves, exactly the leaf cap of 8, in one turn and 3 more after they finished; no launch came while the cap of others ran
OPT-094: not exercised, the one `guard-long-read` fire refused C6's whole read of `singability.md`, a repo page, not a saved tool output; C6 then read it in two slices
OPT-097: not exercised, the 8 judging leaves started in one wave, so no leaf waited for a later one
OPT-101: not exercised, the owner's `git show` of the previous story's `docs/plans/active/` plan was to reuse its brief, not a parked handoff; no `handoff-check` failed
OPT-105: no effect, mean ratio 1.30 over 3 spans in 1 phase (C9 0.5, C10 2.4, C11a 1.0), well under 3.25 as in `gap-classes-member-claims` (1.70); the map forecast 2 phases and the story ran in 1, with `context-threshold` firing 14 times on the owner and no split or handoff
OPT-106: helped, no leaf wrapped `verify` or `engine-diff` in a shell `timeout`; C11a and C11b each ran one `engine-diff -- --diff`, after their last edit
OPT-109: not exercised, `size-before-reading` never fired; the owner ran `outline --cluster` (3 calls) before reading the clusters' bodies on its own
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing

## Sizes

- `grammar-exceptions-audit` (size 2): left alone. It judges sentences as this story did, but its cost is new row fields with their `KINDS` and the engine questions they raise. The judging stories never priced that, so this run's ratio says nothing about it.
- The epic `prose-in-step.md` has no other open story.
