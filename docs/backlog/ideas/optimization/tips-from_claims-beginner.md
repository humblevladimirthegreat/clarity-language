# Tips from claims-beginner

**Status:** IDEA, 2026-12-27 (retro of `claims-beginner.md`).
**Related:** [claims](../../../meta/grammar-tables.md#claims), [the readers' files](../../../../scripts/lib/claims-brief.ts), [the rows' script](../../../../scripts/grammar-rows.ts)

One phase, 20 workers, 10 researchers: 17.2M weighted tokens, $55.45, 98 minutes. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check. The story did not run far from its size. Three more stories of the epic do the same work, so each fix below pays again. Savings are estimates.

## Problem

Token findings:

1. **First claims said less than their sentences, so ten more leaves settled them** (high confidence on the cause, medium on the saving). Seven readers compared 219 sentences and found about 70 that differed, nearly all *the claim says less*. Leaves F1 to F10 settled them for 3.2M weighted tokens (237k to 461k each), much of it each leaf's cold start on the same pages and types. The second reading cost 0.3M more. The brief already said *say all the sentence says*; what the claims missed falls mostly into three kinds:
   - **A group tried in part.** The sentence says *any*, *every*, *only* or *no*, and the claim tries some of the letters, endings, vowels or members (R2 1, 8, 29; R5 12, 14, 15, 28, 42; R6 4, 6).
   - **Only the positive half.** The claim shows what follows, not what *only*, *one of them* or *takes the place of* rules out or leaves open (R1 3, 22; R4 1, 19; R5 44, 46).
   - **A clause passed over.** A reason, a purpose or an aside has neither a claim nor an `untestable` line (R3 5, 23, 46; R4 6).

   Had the writers caught half of these, the run would have saved about 1.4M tokens. Some differences will always need a reader.
2. **The owner could not hand off between writing and comparing** (medium confidence). It wrote the claims of all 41 pages, then compared and settled them all as C12. A claim nobody has compared fails the gate, so C12 had to finish in the same phase. Calls 96 to 128 ran at 298k to 365k of context, past the 300k threshold for most of them, and cost about 1.1M; about 450k of that is context above 150k. A new phase's start would have taken back part of it, so the net is about 200k. A handoff would also have added a gate, so this saves no time.
3. **Each writing leaf built its own tool to put claims into a grammar file** (medium confidence on the cause, low on the total). All ten did: `put.py` (C2), `gen.mjs` (C3), `c4-insert.mjs` (C4), `gen.py` (C5, C8), `build-claims.py` (C6), `ins.mjs` (C7), `gen-lib.mjs` (C9), `c10-write.mjs` (C10), `c11-put.mjs` (C11). Each finds a sentence's quote, replaces its old claims and keeps page order, and most were then patched through further scripts. About 150k over the ten; one shared command would have cost about 30k.
4. **One leaf's chained checks outlasted its prompt cache** (high confidence). F6 waited 5.9 minutes on its last check (call 17), and call 18 wrote its 114k of context again for 135k, where about 15k would do: 120k.

Time finding:

5. **A second full `verify`, for a word missing from the readers' key** (high confidence). The first (call 177, 296 s) failed only on `scripts/lib/claims-brief.test.ts`: a claim used the reading `greeting`, which `SLOT_KEY` did not explain. The fix took a minute, and the second run (call 191) 424 s, about 7 minutes on the critical path. A scoped check would not have caught it, since it leaves tests that reach `src/grammar/index.ts` to the full run. The first reader's files, written about 50 minutes earlier, came from the same key.

Not findings:

- the grammar and type slices each leaf read (the largest *Shared reads*), since each leaf needed them
- the wait for the eight leaves of the first wave, which was the leaf cap
- the scoped checks of F4 and F8, about 4 minutes each against their brief, since other leaves ran as long beside them
- the 104 phrases added to `NO_GROUP`, whose general change `no-group-by-its-noun.md` holds; no phase came after it

## Sketch

1. **For finding 1:** in `docs/meta/grammar-tables.md`, in *Claims* before *Who compares*, have the writer read its claims back against each sentence with three questions. Does each *any*, *every*, *only* or *no* try every letter, ending and member it speaks of? Does a claim show what *only*, *one of* or *in place of* rules out, as well as what follows? Does each remaining clause, a reason or an aside too, have a claim or an `untestable` line?
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims[^\n]*--brief/`
2. **For finding 2:** in the same page's *Who compares*: when a story claims more pages than one phase holds, write, compare, settle and stamp one set of pages before starting the next, since a claim nobody has compared fails the gate and the phase cannot hand off on it.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims[^\n]*--brief/`
3. **For finding 3:** a mode of `scripts/grammar-rows.ts`, `--add-claims --from FILE`, beside `--add-verdicts`. The file holds `@ page.md#id | first words of the sentence`, then one claim's fields a line, as the drafts of C5 and C8 did. The command finds the full quote, replaces that sentence's claims and keeps page order.
   - **Confidence:** medium
   - **Tier:** `needs-user: probably over 80 lines, and its writer would sit in src/grammar/ beside add-verdicts.ts`
   - **Probe:** `worker: bash /tmp\/scratch\/\S*(?:claims|put|gen|ins|write)\S*\.(?:mjs|py)/`
4. **For finding 4:** nothing new yet. OPT-221 and OPT-224 aim at the same cost, and this owner's briefs gave no timeout for the claim checks. A fix would name `claims -- --solver` and `grammar-rows -- --check` among the checks a brief gives 175000 ms.
   - **Confidence:** medium
   - **Tier:** `opportunity: leaf-checks-outlast-prompt-cache, about 120k weighted tokens per run whose leaves chain the claim checks`
5. **For finding 5, the general cause:** the open opportunity's fix, a scoped check that also selects tests that reach a change through other modules.
   - **Confidence:** low on that fix
   - **Tier:** `opportunity: scoped-verify-misses-indirect-tests, about 7 critical-path minutes per run`
6. **For finding 5, this case:** `grammar-rows -- --claims --brief` (`scripts/lib/claims-brief.ts`) names each slot field, family or reading of the claims it writes that `SLOT_KEY` or `BODY_KEY` does not explain. The owner then mends the key before a reader uses it, not after the full `verify`.
   - **Confidence:** medium-high
   - **Tier:** `needs-user: a warning in a script's normal output is not among the unattended kinds`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims[^\n]*--brief/`

## Open questions

- **Should `--brief` warn about a missing key entry, or fail?** (a) Warn and write the files. (b) Fail and write nothing. **Recommendation:** (b), since a reader with an incomplete key may judge wrongly, and the fix is one line (medium confidence).

## Ledger watch

OPT-025: not exercised, F4 and F8 read the verify log for stale exceptions and stamps, not for a `no verdict` sentence
OPT-046: no effect, after a failed scoped check F4 regenerated and restored the exceptions page (call 27) and F8 set its edits aside (call 23) to learn whose the keys were, about 30k together
OPT-051: helped, one `deny-stdin-read` in C9 stopped a `sed` on an unquoted `$F` beside a heredoc, and C9 reran it at once; 14 `diagnose-background` fires
OPT-060: not exercised, the owner only appended to the follow-ups
OPT-065: not exercised, both `lookup-chain` fires were in workers (C10, F5)
OPT-071: not exercised, both `lookup-chain` fires were in workers (C10, F5)
OPT-085: not exercised, the owner kept to the cap of eight, and the memory guard stopped no job
OPT-089: not exercised, no rebase before a merge; the match was a `remove --force`
OPT-094: not exercised, the one `guard-long-read` fire was on a grammar page, not a saved output
OPT-097: no effect, leaves started in cluster order; C11, among the costliest (939k), started last at 10:01 and ended about 6 minutes after C10
OPT-101: not exercised, no parked handoff
OPT-123: not exercised, no run of ten one-search turns by the owner past 150k
OPT-130: helped, C4 was refused the whole of `restrictors.md` (617 lines) and next read one range of 410 lines (call 10), with no whole reread
OPT-152: not exercised, the pack has no *Machine stops* section, and no long wait looked like a stop
OPT-153: not exercised, no foreign-word fence was written
OPT-154: not exercised, no scoped check of the owner's failed on a lint job
OPT-161: not exercised, the full `verify` failed on `claims-brief.test.ts`, which no recording step had run
OPT-195: not exercised, the owner printed 220 sentences to map them to files, not examples to sort
OPT-205: helped, the reader with the word groups (R7) cost 125k against about 200k expected, and one second round followed, in two parts (126k and 142k), then 23k for two sentences
OPT-207: no effect, the owner still piped `grammar-rows -- --check` and went on with `;` (call 140); no long check ran on after a failure
OPT-209: not exercised, trigger not met: the piped test joined to a commit (call 190) had passed
OPT-218: not exercised, one page's summaries, filtered with `grep`
OPT-221: no effect, the briefs named no timeout; F8 waited 5.1 minutes on a scoped check, and F6 wrote its context again for 135k (call 18)
OPT-224: not exercised, no leaf ran `engine-diff`
OPT-228: not exercised, no cluster had a new file, and C12, which passed the threshold, was never sized
OPT-242: not exercised, compacted once (before call 129), and no warning shown earlier was then ignored
OPT-245: not exercised, the owner recorded its changed test unprompted (calls 49 and 145)
OPT-254: not exercised, no cite failed at the render or in a later `verify`
OPT-261: not exercised, trigger not met: `engine-diff` showed 0 differences
OPT-267: not exercised, the one search for an anchor (call 107) printed the section itself
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-263: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
