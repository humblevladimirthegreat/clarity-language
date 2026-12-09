---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 7,
  "after": [],
  "related": [],
  "size": 4,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make the reader keep the words and groupings it drops today, and make its classification keys agree with the grammar rows and `docs/meta/interpreter.md`.

It runs in 2 parts, in this order (1. reader-dropped-words; 2. reader-classification-keys). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: reader-dropped-words

Make the reader keep four words or groupings it drops today: a degree word before a `/th/` feeling word, the number after a `/ɡ/` unit, `gozowum` as an of-relation, and an open noun list's *open list* badge on the mind map.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-02 (`newcomer-rewrite-leftovers.md` P1): "reader gap: a `/w/` degree word right before a `/th/` feeling word is dropped silently: `wamezem thawethumem.` gives only `frame sake lexReading:sake` with `unread` empty (before a `/w/` feeling word it gives `{degree slot:w wamezem}`)."
- 2026-12-02 (`newcomer-rewrite-leftovers.md` P1): "reader gap: a `/ɡ/` unit plus number (`zodozel gozerom gradol`) reads as two separate adjectives on the head noun, with no measure grouping."
- 2026-12-02 (`newcomer-rewrite-leftovers.md` P2): "`ozowum` is in neither `overlay:of_relation` set, so the reader takes `gozowum` as a plain adjective."
- 2026-12-07 (`mind-map-view.md` P4, reader): "no noun list carries an *open list* frame; an open list shows only as `values.ending: "m"` on the list term (`npm run -s reading -- --json 'zazozon zalazun zam vowurol.'`), so the mind map shows no open-list badge."

**State at the refill (2026-12-08):** all four still hold. `wamezem thawethumem.`, `zazozon wamezem thawethumem vowurol.` and `wohalal thawethumoem.` read only `frame sake lexReading:sake`, the degree word in no detail and not in `unread`. `zazozon dodozel gozerom gradol vayebel.` reads `dodozel {adjective slot:adj gozerom; adjective lexReading:number gradol}`, while the `/b/` unit groups (`zazozon bozerom gradol vowurol.` gives `bozerom {adjective lexReading:number gradol}`). `zazozon dobodel gozowum vayebel.` reads `{adjective slot:adj gozowum}` where `gobom` reads `{relation overlay:of_relation:g gobom}`; `data/lexicon-overlays.csv` lines 197 to 208 hold the six other of-relation roots (`h` and `g` rows each) and no `ozowum` row. `zazozon zalazun zam vowurol.` gives the list term no frame, and `src/mind-map/build.test.ts` line 102 stubs `frame("binder", { ending: "m" })` on it to see the badge.

**The change.**

1. **Degree before a `/th/` feeling word.** `docs/grammar/intermediate/feelings.md` line 216 already teaches it (`wohalal thawethumoem.`, *overwhelmingly*). In the reader, find where a `/th/` sake word becomes its frame (`src/interpret/read-context.ts` line 179 sets its values; the frame is built from there) and where the `/w/` word right before it is passed over, and attach the degree word to the sake frame as a `slot:w` degree detail, the way it attaches to a `/w/` feeling word (`src/interpret/read.ts` line 802 builds that holder for a `/w/` reply). If no place can hold it, put the word in `unread` rather than drop it silently, and report that to the conductor.
2. **Number after a `/ɡ/` unit.** `docs/grammar/intermediate/measures-and-percent.md` (row at line 68, `#measure-phrases`) reads `zodozel gozerom g+2` as *a two-meter dog*: the number counts the unit, as it does after a `/b/` unit. Make the number after a `/ɡ/` unit word (an `-m` stock unit) a detail of that unit, not a second adjective of the head noun, so the reading shows `dodozel {adjective slot:adj gozerom {adjective lexReading:number gradol}}` or the same nesting the `/b/` case gives. Find whether the parser or the reader attaches it (`node scripts/parse.mjs --llm-prompt 'zazozon dodozel gozerom gradol vayebel.'` shows the parse tree) and fix it there.
3. **`gozowum` as an of-relation.** Add one `ozowum,g,🪚,of_relation,<gloss>,…` row to `data/lexicon-overlays.csv` beside the other of-relation rows, `g` only, since `of-relations.md` says `gozowum` is the only one of the seven listed on `/ɡ/` alone, with no form on an event. The gloss is a lexicon choice (say `piece-of`; the page's row says *portion cut from a whole*), and the anchor is `of-relations.md#of-relations`. Load and save the CSV, never splice it. Then retire or reword the noise entry in `src/grammar/relations/of-and-locative.ts` line 150, whose *why* says "`gozowum` is no overlay id", and run `npm run realizer-tables -- --write` if the overlay reaches a realizer table.
4. **Open list badge.** Draw it on the mind map from the list term's own values, not from a new reader frame: the reader keeps a list's last join values in `values` by design (`npm run -s class-row -- joinSeries:a`: "Every list term keeps its last join's values in `values`"), and a new frame key would need a classification row with nothing for it to say. In `src/mind-map/build.ts`, `seriesBadge` (line 115) takes the series only; have the bracket's badges add `open list` when the list's `values.ending` is `m` and it has a series, before `set` / `rank`, and drop the stubbed frame from the test at `src/mind-map/build.test.ts` line 102 so it reads the real list.

**Files:** `src/interpret/read.ts` or `src/interpret/read-context.ts` (step 1), the parser or reader file that attaches the unit's number (step 2), `data/lexicon-overlays.csv`, `src/grammar/relations/of-and-locative.ts` (step 3), `src/mind-map/build.ts`, `src/mind-map/build.test.ts` (step 4), and a reader test per step (`src/interpret/*.test.ts`).

**Definition of Done:** `npm run -s reading -- 'wamezem thawethumem.'` shows `wamezem` in a degree detail of the sake frame; `npm run -s reading -- 'zazozon dodozel gozerom gradol vayebel.'` shows `gradol` under `gozerom`, not beside it; `npm run -s reading -- 'zazozon dobodel gozowum vayebel.'` shows `{relation overlay:of_relation:g gozowum}`; `npm test -- src/mind-map/build.test.ts` passes with the stub gone; the tests that read `data/lexicon-overlays.csv` pass (`grep -rl --include='*.test.ts' 'lexicon-overlays' src scripts`); `npm run round-trip` shows no new failure; `npm run verify -- --changed` passes.

## Part 2: reader-classification-keys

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
