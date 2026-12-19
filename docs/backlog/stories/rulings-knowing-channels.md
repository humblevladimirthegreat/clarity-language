---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user four rulings of the knowing rows (a hand count before its channel, the goodbye that ends a channel's frame, a feeling under a carried NOTIONAL, the holder seam rows' `endings`), then makes each a row change with its page.

**Ideas:**

- `page-rulings-2026-12-18.md`, *Six rulings the pages leave open*, its cases 3 and 4 (case 1 went to `rulings-time-on-stance-words.md`, 5 and 6 to `rulings-placement-and-cites.md`, and case 2 was stale). The idea's opening:

  > Each case below parses, or is refused, by a rule no page states, so a learner who writes it gets a reading or an error the pages do not explain, and the engine work it needs waits on the ruling. Checked on 2026-12-18 with `node scripts/parse.mjs` and `node scripts/reading.mjs`.
  >
  > 3. **A hand count before its channel.** `evidentiality.md#hand-depth` puts `th#N` after the channel (`zazozon thebam throdol vowurol.`), but `zalazun throdol thebam vudurul.` parses, with the count over the channel (`order lexReading:number:th:number > overlay:evidential:th:channel`). The rows of `src/grammar/knowing/channels.ts` back the sentence and leave the order open.
  > 4. **The goodbye of the four enders.** `evidentiality.md:713` lists a goodbye among the things that end a channel's frame, but no witness shows it: a lone `azozon.` in the middle of a text reads as a greeting, and the reader has no way to tell a closing name from an opening one.

- `knowing-rows-rulings.md`, *Two rulings the knowing rows wait on*:

  > **A feeling under a carried NOTIONAL.** No page says whether a feeling word in a later sentence, under a NOTIONAL that only carries, is part of the imagined scene or the speaker's feeling now: `zalazun theyum vudurul. zazozon vowurol thawethumam.` The `feeling` member of the sake family row escapes a carried frame (`escapes: ["carried"]`, `src/grammar/sakes/core.ts`), and `evidentiality.md#carry-forward` says the same of a channel's frame (*the feeling stays yours, outside it*). `notional.md#follow-up-endings-notional` states only the one-clause pair, where the earlier of NOTIONAL and the feeling word covers the later. The reader's `carriedFrame` link (`src/realize/link-carried.ts`) follows the row, so it reads the feeling as the speaker's, with no page behind it.
  >
  > **The holder seam rows' `endings`.** Five rejection rows of `src/grammar/knowing/holder.ts` (`holderSeamW`, `holderSeamSpeaker`, `reserved.holderSeamPointer`, `reserved.holderSeamTag`, `reserved.holderSeamSpeaker`; rejects such as `zalazun theyomwar vudurul.` and `zalazun theyomuwen vudurul.`) put `endings: ["l", "m", "r"]` on a slot beside `parser.HOLDER_HOST_KINDS`. That set reads the holder's own ending (`-n` in `theyomazozon`), not its seam's grade, so the field states something the set does not mean. The parser runs these slots, so dropping the field changes which words each row picks out; `word.xFamily.holder` dropped the same field in `gap-classes-row-checks`, phase 4.

**State at the refill (2026-12-19):** all four hold. `zalazun throdol thebam vudurul.` parses as `z-Alazun | th-2nd-hand | th-REPORTED | v-departure` (`order lexReading:number:th:number > overlay:evidential:th:channel`); the page's order `zazozon thebam throdol vowurol.` parses too. `zazozon vowurol. azozon. zalazun vudurul.` reads the name as `reading.greeting` (`left t:0.1 noRow reading:greeting`); the row's goodbye cite is `src/grammar/knowing/channels.ts:452` ("Whoever says it, a goodbye ends every speaker's frame, yours included."). The carried case reads `link carriedFrame carry:notional "theyum" -> t:0.0`, and the solver leaves the feeling with `left t:0.1 noRow lexReading:sake`. All five holder seam rows still carry `endings: ["l", "m", "r"]`. Page text: no page states the carried case or the host's ending; the channel analogue is `evidentiality.md#carry-forward` (line 690): "An attitude or a feeling about a claim leaves the claim under the frame, and the feeling stays yours, outside it."

**Decisions:**

1. **A hand count before its channel.** (a) Refuse it with a row (*`th#N` goes after the channel*); (b) the page allows both orders with one reading; (c) keep the covering reading and state it. **Recommended:** (a), medium: the page states one order, and the covering reading has no meaning a page gives; a learner who writes the other order learns the rule from the error.
2. **The goodbye witness.** (a) Teach the reader a closing name (a name after the last claim of a turn, or a set closing word) so the goodbye can be witnessed; (b) leave the row's goodbye part unproved and say so in the row's `noTeaching`. **Recommended:** (b), medium, until a page teaches how a goodbye is told from a greeting.
3. **A feeling word in a later sentence under a carried NOTIONAL.** (a) The speaker's feeling now, as under a carried channel (what the rows do); (b) part of the imagined scene, as with NOTIONAL first in one clause. **Recommended:** (a), medium: carrying a frame forward carries the claim's footing, and the channel case already keeps the feeling outside; a learner who wants the feeling imagined can put NOTIONAL in that sentence.
4. **What each holder seam row refuses once `endings` goes.** (a) Every host the set names, whatever its own ending; (b) keep a grade limit, stated as a seam field the slot lacks today. **Recommended:** (a), low, if `engine-diff` shows no accepted sentence turns refused; no page names the host's ending in these rules.

**The change.** Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **Hand count** (decision 1). A rejection row in `src/grammar/knowing/channels.ts` (the `takes` with `lexReading:number:th` at line 21) refusing `th#N` before its channel, with the reject witness `zalazun throdol thebam vudurul.`; one sentence in `docs/grammar/intermediate/evidentiality.md#hand-depth` (summary at line 250) saying the count goes after the channel and nowhere else. Under (b), an accept witness and the page's sentence on both orders.
3. **Goodbye** (decision 2). The `noTeaching` of the row cited at `src/grammar/knowing/channels.ts:452` says the goodbye part has no witness until a page teaches a closing name. Under (a), a reader rule and a section of its own, which would outgrow this story.
4. **Carried feeling** (decision 3). One sentence on `docs/grammar/intermediate/notional.md#follow-up-endings-notional` (lines 97-98), beside the one-clause pair: under a NOTIONAL that only carries, a feeling word is the speaker's feeling now. The sake row's `escapes: ["carried"]` (`src/grammar/sakes/core.ts:20`) and the `carriedFrame` link (`src/realize/link-carried.ts:20-27`) then cite the page. Under (b), both change to keep the feeling inside.
5. **Holder seams** (decision 4). For each of the five rows of `src/grammar/knowing/holder.ts` (`holderSeamW` line 160, `holderSeamSpeaker` 175, `reserved.holderSeamPointer` 248, `reserved.holderSeamTag` 283, `reserved.holderSeamSpeaker` just after 292; reject witnesses at 118-119), add a reject witness for each host the row should refuse with the field gone, drop `endings`, and read `npm run engine-diff -- --diff` for anything else that moves.
6. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/grammar/knowing/channels.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/sakes/core.ts`, `src/realize/link-carried.ts`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/notional.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
