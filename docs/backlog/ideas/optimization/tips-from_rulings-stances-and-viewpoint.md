# Tips from the run of `rulings-stances-and-viewpoint.md`

**Status:** IDEA, 2027-01-01 (retro of `rulings-stances-and-viewpoint.md`).

Two phases, four short readers: 4.9M weighted tokens, $14.42, 65 minutes of phases. P1 is `a99189de`, P2 is `a3553827`. Savings are estimates; costs are weighted tokens.

## Problem

Token findings:

3. **A solver change built on a path that other hinges share, then taken back** (medium confidence).
   - P2, for `herol blarl.` before a period: calls 53 to 56 (140k) read and changed the marks of stand-ins. The next probe turned a *yes* for `herom blarl.` into *unknown*, and call 57 reverted it and took another path.
   - One probe of the neighbouring questions against a one-line trial would have cost about 40k: about 100k avoidable.

Not findings:

- **P2 past the 300k threshold** (calls 65 to 92, at 307k to 359k, until a compaction): the files the handoff lists for C3 come to about 68k, which the sizing tool puts at about 221k of context, so the cluster looked as if it fit. The phase read 119k, `solve-questions.ts` and the tag code of `src/parse/resolve.ts` among what the map had missed. The warning came inside the cluster, which the owner then finished, as the rule says.

## Sketch

3. **For finding 3:** the `reading-probe` warning in `scripts/hooks/edit-advice.mjs` also says: before a change on a path that several words share, put their questions in the probe file, try the smallest edit, and run it before the rest of the change is written. Confidence: low.
   - **Tier:** deferred: a later retro finds another owner that reverted a solver or parser change because a neighbouring form's answer changed
   - **Probe:** `phase-owner: report /revert/i`
