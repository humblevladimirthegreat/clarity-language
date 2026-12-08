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
