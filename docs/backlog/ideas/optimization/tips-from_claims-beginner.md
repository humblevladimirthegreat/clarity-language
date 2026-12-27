# Tips from claims-beginner

**Status:** IDEA, 2026-12-27 (retro of `claims-beginner.md`).
**Related:** [claims](../../../meta/grammar-tables.md#claims), [the readers' files](../../../../scripts/lib/claims-brief.ts), [the rows' script](../../../../scripts/grammar-rows.ts)

One phase, 20 workers, 10 researchers: 17.2M weighted tokens, $55.45, 98 minutes. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check. The story did not run far from its size. Three more stories of the epic do the same work, so each fix below pays again. Savings are estimates.

## Problem

Token findings:

2. **The owner could not hand off between writing and comparing** (medium confidence). It wrote the claims of all 41 pages, then compared and settled them all as C12. A claim nobody has compared fails the gate, so C12 had to finish in the same phase. Calls 96 to 128 ran at 298k to 365k of context, past the 300k threshold for most of them, and cost about 1.1M; about 450k of that is context above 150k. A new phase's start would have taken back part of it, so the net is about 200k. A handoff would also have added a gate, so this saves no time.
3. **Each writing leaf built its own tool to put claims into a grammar file** (medium confidence on the cause, low on the total). All ten did: `put.py` (C2), `gen.mjs` (C3), `c4-insert.mjs` (C4), `gen.py` (C5, C8), `build-claims.py` (C6), `ins.mjs` (C7), `gen-lib.mjs` (C9), `c10-write.mjs` (C10), `c11-put.mjs` (C11). Each finds a sentence's quote, replaces its old claims and keeps page order, and most were then patched through further scripts. About 150k over the ten; one shared command would have cost about 30k.

Time finding:

5. **A second full `verify`, for a word missing from the readers' key** (high confidence). The first (call 177, 296 s) failed only on `scripts/lib/claims-brief.test.ts`: a claim used the reading `greeting`, which `SLOT_KEY` did not explain. The fix took a minute, and the second run (call 191) 424 s, about 7 minutes on the critical path. A scoped check would not have caught it, since it leaves tests that reach `src/grammar/index.ts` to the full run. The first reader's files, written about 50 minutes earlier, came from the same key.

Not findings:

- the grammar and type slices each leaf read (the largest *Shared reads*), since each leaf needed them
- the wait for the eight leaves of the first wave, which was the leaf cap
- the scoped checks of F4 and F8, about 4 minutes each against their brief, since other leaves ran as long beside them
- the 104 phrases added to `NO_GROUP`, whose general change `no-group-by-its-noun.md` holds; no phase came after it

## Sketch

2. **For finding 2:** in `docs/meta/grammar-tables.md`, *Who compares*: when a story claims more pages than one phase holds, write, compare, settle and stamp one set of pages before starting the next, since a claim nobody has compared fails the gate and the phase cannot hand off on it.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes how a phase orders and splits its work, which may be outside the unattended kind of wording on how an agent reads, searches or waits`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims[^\n]*--brief/`
3. **For finding 3:** a mode of `scripts/grammar-rows.ts`, `--add-claims --from FILE`, beside `--add-verdicts`. The file holds `@ page.md#id | first words of the sentence`, then one claim's fields a line, as the drafts of C5 and C8 did. The command finds the full quote, replaces that sentence's claims and keeps page order.
   - **Confidence:** medium
   - **Tier:** `needs-user: probably over 80 lines, and its writer would sit in src/grammar/ beside add-verdicts.ts`
   - **Probe:** `worker: bash /tmp\/scratch\/\S*(?:claims|put|gen|ins|write)\S*\.(?:mjs|py)/`
6. **For finding 5, this case:** `grammar-rows -- --claims --brief` (`scripts/lib/claims-brief.ts`) names each slot field, family or reading of the claims it writes that `SLOT_KEY` or `BODY_KEY` does not explain. The owner then mends the key before a reader uses it, not after the full `verify`.
   - **Confidence:** medium-high
   - **Tier:** `needs-user: a warning in a script's normal output is not among the unattended kinds`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims[^\n]*--brief/`

## Open questions

- **Should `--brief` warn about a missing key entry, or fail?** (a) Warn and write the files. (b) Fail and write nothing. **Recommendation:** (b), since a reader with an incomplete key may judge wrongly, and the fix is one line (medium confidence).
