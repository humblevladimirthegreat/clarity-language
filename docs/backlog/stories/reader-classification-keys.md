---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make the reader's classification keys agree with the grammar rows and `docs/meta/interpreter.md`: produce the two keys only stand-in frames test today, give the carried-frame and supposition link keys a `link` class row, and read `har` in a question as a blank.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`shared-interpretation.md` P2): "the grammar rows name keys the reader never produces: `reading:bareQuestion` (`src/grammar/questions/core.ts` line 69; `yel.` reads as `edge:force`) and `overlay:ability:h` (`src/grammar/intention/ability.ts` line 114; `hodaxol` reads as `lexReading:ability`); `standing.test.ts` tests their standing rows with stand-in frames. Make the reader produce them, or drop or retarget the rows."
- 2026-12-07 (`mind-map-view.md` P4, reader): "`classOf("carry:channel" | "carry:holder" | "carry:notional")` and `classOf("link:supposition")` are `undefined`, though `docs/meta/interpreter.md` lines 81 to 82 call them links, so the mind map draws a carried frame only as a badge and never as a cross-link. Reproduce: `npm run -s reading -- 'zazozon thebam vowurol. xalazun zalen vehohel.'`, then print `classOf("carry:holder")?.cls`."
- 2026-12-07 (`mind-map-view.md` P4, reader): "`har` reads as a frame (`frame:occasion`, key `lexReading:restrictor`), not as a blank in the claim as `gar` and `dar` do, so the question shows `[question] [restrictor]` and the answer link falls back to the question clause (`npm run -s reading -- 'yel har zahelan vowurol. hanurul.'`; medium confidence it is a wrong class)."

**State at the refill (2026-12-08):** all three hold. `yel.` reads `frame force edge:force "yel"`; `zazozon hodaxol vowurol.` reads `frame ability lexReading:ability "hodaxol"`; `src/interpret/standing.test.ts` lines 158 to 170 keep the `SYNTHETIC` stand-ins for `force.bare-question` and `ability.fallback` (`src/interpret/standing.ts` lines 125 and 162). `npm run -s class-row -- carry` and `npm run -s class-row -- link:supposition` print *no classification row*; `src/mind-map/links.ts` line 51 skips a link whose `classOf(link.key)?.cls` is not `link`. `yel har zahelan vowurol.` reads `frame occasion lexReading:restrictor "har"`, where `yel gar zahelan vowurol.` reads `pred blank gar`.

**The change.**

1. **Produce the two keys.** Have the reader produce them rather than drop or retarget the rows: each grammar row is its own construction with its own anchor (`questions.md#question`, `can-and-cant.md#ability-fallback`), and retargeting would give two rows one key. Key the force frame of a sentence with no body (`yel.`, `yem.`) `reading:bareQuestion`, and the `oda` word on `/h/` (`hodaxol`, the `overlay.ability` set) `overlay:ability:h`; find where each key is chosen (`src/interpret/read-context.ts`, the class-key switch near line 70, and the force frame's builder). The standing rows give each the same `does` it gets today (`asked`, `possible`), so commitment output stays the same. Then delete `SYNTHETIC` in `src/interpret/standing.test.ts` and add real cases (`yel.`, `zazozon hodaxol vowurol.`) to `CASES`. If a check or a test elsewhere matches `edge:force` or `lexReading:ability` on these sentences, follow it to the new key.
2. **Link rows for carried frames and suppositions.** Add a grammar row (or a form on an existing one) with `reads.class: "link"` for each of `carry:channel` (`src/grammar/knowing/channels.ts`, whose row at line 21 already `takes` it), `carry:holder` (`src/grammar/knowing/holder.ts` line 29), `carry:notional` (`src/grammar/residue/core.ts` line 71) and `link:supposition` (the NOTIONAL row in `src/grammar/residue/core.ts`), with the anchors `docs/meta/interpreter.md` lines 81 and 82 give (`evidentiality.md#carry-forward`, `holder.md#naming-a-holder`, `notional.md#notional-as-if-framing`, `dated-channel.md#counting-from-now`). Check with `npm run -s class-row -- carry`. The mind map then draws these links as cross-links as well as the badge it draws now (the `mind-map-view.md` decision on carried frames keeps the badge); update `src/mind-map/links.test.ts` or `build.test.ts` for the new cross-links.
3. **`har` in a question.** `docs/grammar/beginner/fill-ask-jobs.md` line 22 says the blank for *when* sits in the role that names an occasion (`har`), as `gar` is the blank for *what kind*. After a question act, read `har` as a blank in the clause's occasion place (the place an `/h/` adverb like `hanurul` fills), not as a restrictor frame, so the answer link ties `hanurul` to the blank as it does for `gar` and `dar`. Outside a question `har` stays *sometimes* (`say-tense.md` line 119). If the grammar turns out to allow the restrictor reading in a question too, stop and report it as an open decision rather than choose.

**Files:** `src/interpret/read-context.ts` and the reader files that build the force and ability frames and the `/h/` blank, `src/interpret/standing.test.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/residue/core.ts`, `src/mind-map/links.test.ts` or `src/mind-map/build.test.ts`, and a reader test for each change.

**Definition of Done:** `npm run -s reading -- 'yel.'` shows `reading:bareQuestion`; `npm run -s reading -- 'zazozon hodaxol vowurol.'` shows `overlay:ability:h`; `npm run -s class-row -- carry` lists three `link` rows and `npm run -s class-row -- link:supposition` one; `npm run -s reading -- 'yel har zahelan vowurol. hanurul.'` shows a blank `har` in the claim and the answer link pointing to it; `npm test -- src/interpret/standing.test.ts src/mind-map/links.test.ts src/mind-map/build.test.ts` passes with `SYNTHETIC` gone; `npm run round-trip` shows no new failure; `npm run verify -- --changed` passes.
