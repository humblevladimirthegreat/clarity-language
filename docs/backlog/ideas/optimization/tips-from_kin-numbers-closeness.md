# Tips from kin-numbers-closeness

**Status:** IDEA, 2026-12-24 (retro of `kin-numbers-closeness.md`).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [engine-diff.ts](../../../../scripts/engine-diff.ts), [realizer.md](../../../meta/realizer.md)

Two phases, two phase owners (P1 `f0470fd1`, P2 `acd8659f`) and three subagents: 5.2M weighted, $17.19, 74 min. The story's effort (`xhigh`) fitted: a grammar row change with its parser, reader, solver and pages.

## Problem

Tokens:

1. **An import the realizer may not have was tried twice, allowlisted, then taken back** (P2): **about 200k weighted avoidable** (medium confidence on the cause, low on the amount, since the calls also carried other small fixes).
   - `src/realize/numbers.ts` first imported `kinBody` from `src/parse/kin-number.ts`. The import test failed (call 70), the owner moved the function to `src/forms/number-body.ts`, and the test failed again (call 72).
   - Calls 73 to 77 (210k, at about 360k of context) looked for the allowlist and added `src/forms/number-body.ts` to `REALIZE_IMPORTS`, committed in `d574d4139`.
   - That is a *Weaker checks* decision, which the owner noticed only near the end. Calls 110 to 115 looked into the list's history and put the rank's spelling in the realizer itself (`a39af809d`).
   - `realizer.md` already gives the answer: the realizer keeps its own copy of a rule it may not import, and a test holds the two equal. Read before the first edit, it would have cost about 20k.
2. **Phase 1 read the engine code of a cluster it handed on** (P1, C1; cause key `owner-reads-code-whole-while-mapping`): **about 190k weighted avoidable** (medium confidence).
   - Calls 7, 12, 14, 16 to 20, 26, 27, 31, 32, 34, 36 to 38, 40 and 44 printed function bodies and rows of C1, about 270k of carry. Outlines and the named declarations would have cost about 80k.
   - The map took P1 from 44k to 222k of context, so C1 no longer fitted, and P1 built only C3 and C4.
   - P2 read most of the same ranges again (calls 7 to 36) and made its first edit at 203k of context. It passed the 300k threshold inside the cluster and was compacted at 367k.
3. **The owner built its own comparison because `engine-diff --diff` could not settle the Done item** (P2, calls 97 to 105): **about 165k weighted and 6.5 critical-path minutes avoidable** (high confidence on the cause).
   - D13 asks that only kin texts change. The story also changed page examples, so `--diff` exited 1 with sentences `added` and `removed`. It named the removed ones only by a hashed key, so the owner could not tell whether they held a kin number.
   - The owner read the harness's code, unpacked the base commit into `tmp/scratch/base`, and ran both engines on the union of the two sentence sets (call 103, 5.1 min), then wrote two comparison scripts.
   - One `--diff` that gives the texts, or runs both engines on the same sentences, would have cost about 25k and little time over the run already made.

## Sketch

1. **Say what the realizer may import where its files are edited.** In `scripts/hooks/procedure-at-edit.mjs`, add to the `realizer-tables` warning: a file in `src/realize/` other than `meaning.ts` imports only what `REALIZE_IMPORTS` in `src/realize/meaning.test.ts` names; for a rule it may not import, keep a small copy in `src/realize/` and a test that holds the two equal (`docs/meta/realizer.md`); a new entry in the list is a *Weaker checks* decision. Confidence: high on the text, medium that it arrives before the import is written.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /REALIZE_IMPORTS|import allowlist/` or `edit src/realize/meaning.test.ts`
2. **Map a cluster that a later phase will build without its bodies.** The open opportunity's fix holds: a read hook that answers a long code read before the preflight commit with the file's outline. In this run the reads were `sed -n` slices of several files a call, so the hook must take each file of a command. Confidence: low on the shape.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 190k weighted tokens per run`
3. **Let `engine-diff --diff` settle a story that also changes examples.** A flag in `scripts/engine-diff.ts` and `scripts/lib/engine-diff-base.ts` that runs the base commit's engines on the union of both sentence sets, so no difference is only `added` or `removed`, and prints each differing sentence as text. Confidence: high on the need, medium on the shape; probably more than 80 lines, since the base runs in a snapshot.
   **Tier:** `opportunity: engine-diff-sentence-set-changes, about 165k weighted tokens and 6.5 critical-path minutes per run that changes both engine behavior and page examples`

## Open questions

1. What should `engine-diff --diff` do when the sentence set changed?
   - (a) run both engines on the union of the sentences: settles the item, at the cost of about 5 minutes when no record of the union exists
   - (b) only print the text of each removed sentence in place of its key: small and free at run time, and enough for a Done item that asks which texts changed
   - **Recommendation:** (b) first, then (a) if a later retro finds the comparison built by hand again (medium confidence).

## Ledger watch

OPT-051: not exercised, heredoc calls in both phases and the leaf, no `deny-stdin-read` or `diagnose-background` fire, none ran to its timeout
OPT-065: no effect, 2 `lookup-chain` fires, both in P2; after the first (04:11) later lookups were often paired, but a chain of three single turns still ran at calls 100 to 102 (68k)
OPT-071: helped, the re-armed fire came at P2 call 102 (04:20); no chain of three one-lookup turns followed, and calls 109 to 114 went out in pairs
OPT-080: not exercised, no recall run; the two matched P1 calls (56 and 60) only searched for its flags or named it in text
OPT-085: not exercised, P1 started one `worker` and no other leaf ran beside it
OPT-094: not exercised, the 1 `guard-long-read` fire refused a grammar page, not a saved tool output
OPT-123: not exercised, no owner made 10 one-search turns in a row past 150k; the longest chains were 3 to 4 turns
OPT-130: no effect, 1 fire on the checkpoint-writer's whole read of `generations.md`; its next turn read the page whole with `sed -n 1,372p` (7k tokens, 18k carry)
OPT-141: not exercised, no owner ran `grammar-rows -- --summary-only`; the one `outline -- --prose` call named a meta page
OPT-152: not exercised, the pack has no *Machine stops* section and no wait was left unexplained
OPT-153: not exercised, no foreign-word fence was written and no verify failed on `lint md balance`; 1 `lint-md-balance` run by the checkpoint-writer
OPT-154: helped, on C1 and C2, which added files and edited pages, `--changed --lints` ran first (P2 call 82, 45 s) and caught 9 findings in 3 lint jobs, and passed after the fix (call 88, 39 s)
OPT-161: not exercised, no test failed while recording, and both full verifies passed
OPT-168: no effect, `open follow-up` lines printed in P1 call 24 and P2 call 5 (4 and 5 items); none was about kin numbers and none was settled
OPT-175: helped, P2 added `src/grammar/numbers/generations.ts` and named both test files at once (call 69), but that call crashed on a path that does not exist; the next (call 70) ran `src/grammar/*.test.ts`, `render-reserved.test.ts` among them, before any verify, and the full verify failed on neither test
OPT-177: no effect, 1 fire in each phase; neither owner then read a stage page through `outline -- --prose`, and P1 calls 11, 28 and 29 read pages by `sed -n` (about 40k carry); P2's later reads were to edit
OPT-178: helped, P1 worked on through the baseline, and its `--wait` (call 50) returned in 4 s with the scoped check as the next call (call 51)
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
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
