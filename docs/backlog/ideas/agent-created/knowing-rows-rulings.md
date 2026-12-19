# Two rulings the knowing rows wait on

**Status:** IDEA (2026-12-18). Left over from the follow-ups refill `follow-ups-refill-2026-12-17`: two items whose fix needs a reading no page states.

**Related:** [NOTIONAL's follow-up endings](../../../grammar/intermediate/notional.md#follow-up-endings-notional), [carry forward](../../../grammar/intermediate/evidentiality.md#carry-forward), [naming a holder](../../../grammar/intermediate/holder.md#naming-a-holder), [the sake family row](../../../../src/grammar/sakes/core.ts), [the holder rows](../../../../src/grammar/knowing/holder.ts).

## Problem

**A feeling under a carried NOTIONAL.** No page says whether a feeling word in a later sentence, under a NOTIONAL that only carries, is part of the imagined scene or the speaker's feeling now: `zalazun theyum vudurul. zazozon vowurol thawethumam.` The `feeling` member of the sake family row escapes a carried frame (`escapes: ["carried"]`, `src/grammar/sakes/core.ts`), and `evidentiality.md#carry-forward` says the same of a channel's frame (*the feeling stays yours, outside it*). `notional.md#follow-up-endings-notional` states only the one-clause pair, where the earlier of NOTIONAL and the feeling word covers the later. The reader's `carriedFrame` link (`src/realize/link-carried.ts`) follows the row, so it reads the feeling as the speaker's, with no page behind it.

**The holder seam rows' `endings`.** Five rejection rows of `src/grammar/knowing/holder.ts` (`holderSeamW`, `holderSeamSpeaker`, `reserved.holderSeamPointer`, `reserved.holderSeamTag`, `reserved.holderSeamSpeaker`; rejects such as `zalazun theyomwar vudurul.` and `zalazun theyomuwen vudurul.`) put `endings: ["l", "m", "r"]` on a slot beside `parser.HOLDER_HOST_KINDS`. That set reads the holder's own ending (`-n` in `theyomazozon`), not its seam's grade, so the field states something the set does not mean. The parser runs these slots, so dropping the field changes which words each row picks out; `word.xFamily.holder` dropped the same field in `gap-classes-row-checks`, phase 4.

## Sketch

1. State the carried case on `notional.md#follow-up-endings-notional`, beside the one-clause pair, and let the sake row's `escapes` and the `carriedFrame` link follow the page.
2. For each holder seam row, say which host words it should refuse with the field gone, add those as reject witnesses, then drop `endings` and run `npm run engine-diff -- --diff` to show what else moves.

## Open questions

1. **A feeling word in a later sentence under a carried NOTIONAL.** (a) The speaker's feeling now, as under a carried channel (what the rows do); (b) part of the imagined scene, as with NOTIONAL first in one clause. **Recommendation (medium):** (a): carrying a frame forward carries the claim's footing, and the channel case already keeps the feeling outside; a learner who wants the feeling imagined can put NOTIONAL in that sentence.
2. **What each holder seam row refuses once `endings` goes.** (a) Every host the set names, whatever its own ending; (b) keep a grade limit, stated as a seam field the slot lacks today. **Recommendation (low):** (a), if `engine-diff` shows no accepted sentence turns refused; no page names the host's ending in these rules.
