# Tips from the run of agent-permissions-sets

**Status:** IDEA, 2026-12-19

One phase, 84 min, 6.83M weighted ($18.21): the phase owner (afa5216e) and three serial leaves, C2a (a0e862f4), C2b (a18d6e84) and C3 (a347a9f1).

## Problem

Token findings, most costly first:

1. **Leaves' one-lookup chains** (open opportunity `worker-lookup-chains`). The pack flags 13 chains of three to five one-lookup turns in the leaves: C2a 8 chains (calls 10-13, 14-17, 24-26, 28-30, 47-49, 78-80, 90-92, 119-123) 372k, C2b 4 chains (25-27, 33-37, 57-59, 88-90) 166k, C3 1 chain (24-27) 29k. Total 567k weighted. Batched into one turn each, they would have cost about 230k, so about 340k was avoidable. The `lookup-chain` nudge still fires only for phase owners.
2. **AGENTS.md loaded again as nested memory** (open opportunity `worktree-agents-md-reloaded`). The owner's context rose from 40k to 61k at its first Read under the run worktree (call 6), against a 6k result, so about 13k to 15k of AGENTS.md was carried through its 95 API calls: about 125k weighted. Its phase report says AGENTS.md was "loaded twice by hook". The leaves seem to pay it too: C2a went from 14k to 33k by call 4 against about 7k of results, C2b from 14k to 24k by call 4, and C3 from 14k to 35k by call 5. If that is the same file, they add about 300k across their 262 API calls (medium confidence: this is estimated from the context jumps, and no transcript names the file).
3. **The owner read the leaf's code before sizing it.** Calls 16 to 34 read the bodies of C2's files (`solve-say.ts` whole, `translate-body.ts` twice, `universals.ts`, `clauses.ts`, `translate-links.ts`, `docs/meta/solver.md` whole), carried at 131k weighted. `size-before-reading` fired only at its 8th code read (call 44, 03:37). The owner sized at call 49 and handed C2 to two leaves, which read the same files again (*Shared reads*: 318k carry first read by the owner). Some of this reading was needed: the owner settled C2's two review-later solver decisions in preflight. About 60k to 90k was avoidable.
4. **The `expand-rows` golden was left to the full verify.** C2a and C2b changed construction rows in `src/grammar/joins/`. In a unit worktree, `verify --changed` leaves a hub's importers to the phase's full verify (`scripts/verify.ts:415`), so neither leaf ran `src/grammar/expand-rows.test.ts`, and neither ran `grammar-rows --impact`, which names `UPDATE_GOLDEN=1`. The owner's full verify (call 92) failed on it. Calls 93 to 96 found the failure, regenerated the golden, reran `verify --changed` and committed, about 110k weighted at 250k context. In the leaf it would have cost about 10k.
5. **The WordNet index went stale before the owner's scoped check.** The owner changed the folder sense in `data/lexicon-published.csv` (call 61) and ran `verify --changed` (call 63, 3.8 min). The run failed on "is current for the lexicon CSVs". Calls 64 to 66 (67k) traced it to `npm run english-helper-wordnet`, and calls 67 and 68 then reran the test. Running the generator first would have saved about 70k. No path warning names it for an edit in the run worktree: `POST_MERGE_GENERATORS` covers only unit merges.

Time: no cause reached 5 critical-path minutes. C2a, C2b and C3 ran one after another (59 min), but C2b's row shares C2a's files, and C3's D5b test needs C2b's row.

## Sketch

1. **Leaf chains.** Fire `chainDue` in `scripts/hooks/context-threshold.mjs` once per worker transcript, keyed by agent id, as the opportunity's fix size says.
   **Tier:** `opportunity: worker-lookup-chains, about 340k weighted tokens per run with two or more mapping-heavy leaves`
2. **AGENTS.md reloaded.** No new fix. Add this run as a fourth retro, with the evidence that unit-worktree leaves seem to reload it too, which widens the cause beyond phase owners.
   **Tier:** `opportunity: worktree-agents-md-reloaded, about 125k weighted tokens per owner, plus up to about 300k with three leaves`
3. **Fire `size-before-reading` sooner.** Lower `SIZE_READS` in `scripts/hooks/context-threshold.mjs` from 8 to 5, a 37% move. Confidence: low. The owner needed much of what it read to settle decisions, and OPT-109 judged *helped* here.
   **Tier:** `deferred: a later retro finds a phase owner whose size-before-reading fire came after 100k weighted of carry from reads of a leaf's files`
   **Probe:** `hook size-before-reading`
4. **Name the `expand-rows` golden at edit time.** Add an advisory path warning, `grammar-golden`, to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, applying to `src/grammar/` row files (`src/grammar/joins/`, `src/grammar/*.ts`, outside tests and `*.generated.ts`). Its text: "grammar-golden: in a unit worktree `verify --changed` leaves `src/grammar/expand-rows.test.ts` to the phase's full verify. After a row edit you mean, run `UPDATE_GOLDEN=1 timeout 90 npm test -- src/grammar/expand-rows.test.ts`, read its diff and commit the golden with the rows (grammar-tables.md#rows)." Add a test beside the hook's existing warning tests. Confidence: high.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /rows differ from the golden/`
5. **Name the WordNet generator after a lexicon edit.** Add a sentence to the `data-files` warning in `scripts/hooks/procedure-at-edit.mjs`, or add a `lexicon-wordnet` warning for `data/lexicon-(published|compounds|overlays).csv`. Its text: "a change to a lexicon CSV stales `src/generated/english-wordnet.json`: run `npm run english-helper-wordnet` and commit its output before the scoped check." Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `bash /is current for the lexicon CSVs/`

## Open questions

- **Should C2 have been one leaf?** The owner gave rows 88 and 89 to two serial leaves in one worktree. In calls 1 to 41, C2b spent about 500k weighted getting its bearings, much of it in files C2a had just read: `translate.ts`, `translate-body.ts`, `steps.ts`, `clauses.ts`, `universals.ts` and `solver.md`. One leaf would have read them once, but it would have run at about 300k context, since C2a ended at 199k. C2b's brief also depended on the owner's v:contain fix (call 78), which came after C2a. **Recommendation:** leave it as it is, and judge again if a later run splits one cluster's rows across serial leaves with no dependency between them (low confidence).

## Ledger watch

OPT-011: not exercised, its probe matched only two `sed -i` with a set `$f`; no Bash call ran to its timeout and the owner exited right after its report
OPT-025: not exercised, the workers' `verify-last.log` greps looked for PASS/FAIL lines and round-trip keys, never a `no verdict` sentence
OPT-040: no effect, neither C2a nor C2b ran `sweep --save` (correct, since `--diff` needs none); each still read `sweep --help` after its first `--diff` (C2a 105-106, C2b 96-97), and C2b reran `--diff --base HEAD` (98), about 40k each
OPT-046: not exercised, the C2a `verify-last.log` greps (113, 118) were for round-trip ratchet keys, not keys left out of the baseline
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire, and none of about 28 heredoc calls reached its timeout
OPT-065: no effect, `lookup-chain` fired once in P1 near call 11 (03:30), and one-lookup chains after it still cost 256k (calls 17-19, 39-42, 44-46, 48-50, 71-73)
OPT-071: promote, P1's one-lookup chains after its `lookup-chain` fire cost 256k weighted, past the 50k trigger
OPT-085: not exercised, the owner ran one leaf at a time (C2a, C2b, C3)
OPT-094: not exercised, the one `guard-long-read` fire was a nudge on the owner's whole Read of the epic (call 6), not a saved tool output, and no subagent was refused
OPT-109: helped, `size-before-reading` fired at P1's 8th code read (call 44), and the owner ran `outline --cluster` at call 49, with only four small greps between, then chose C2 and C3 as leaves
OPT-113: no effect, P1's scoped check (call 63) ran before the generator a lexicon edit needs and failed on the stale WordNet index (calls 64-68, about 115k); the full verify's failure (92) was the `expand-rows` golden, not a stale block or stamp
OPT-114: helped, 0 Edits refused as changed since read; after its `sed -i` of the handoff (59), the owner read the line (97) before its Edit (98)
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing

## Sizes

- `agent-permissions-readback`: left at 2. Its work is different: it builds an ask clause the realizer writes, three question kinds answered through `ask`, a canonical print and a CLI. The sets run's cost was two solver rows that fit in leaves, so it says little about the readback's size.
