---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Small fixes in the language engine and the grammar site: a realizer rule for the zero-exponent stance numbers, standing orders on `beyond` turns, the site's hash-redirect watcher, stale comments and doc references under `src/`, the reader's keys and rows for ability, stock units and an asked `har`, with one realizer cover test, two interpreter fail-loudly fixes, a clause island after a sequence join, and four fallbacks narrowed or removed.

It runs in 9 parts, in this order (1. stance-number-zero-exponent; 2. standing-beyond-turns; 3. grammar-hash-redirect; 4. parse-comment-fixes; 5. spec-notes-fixes; 6. reader-keys-and-rows; 7. interpret-fail-loudly; 8. join-island-fixes; 9. narrow-fallbacks). Each part keeps its items, its state at the refill (or, for parts 7–9, at their merge into the story) and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: stance-number-zero-exponent

Give the realizer a rule for the stance numbers `+-0e` and `_-0e` on `/th/`, so that `zodozel thruamowal vowurol.` and `zodozel thruemowal vowurol.` trip.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`realizer-tidy-order.md` P1): `stanceLabel` (`src/realize/frames-number.ts`, line 43) has no rule for a stance number `+-0e` / `_-0e` (`zodozel thruamowal vowurol.`, `zodozel thruemowal vowurol.`, variants of `special-values.md:616`), a `gap:noRule slot:newMember`.

**State at the refill (2026-12-11):** it holds. `npm run -s realize -- view "zodozel thruamowal vowurol." "zodozel thruemowal vowurol."` gives `gap:noRule slot:newMember: a stance number +-0e` (and `_-0e`), at `stanceLabel (frames-number.ts:43)`. The parser glosses the two as `z-dog | th-+--0e | v-walk` and `z-dog | th-_--0e | v-walk`. `npm run -s realize -- spell "z-dog | th-+--0e | v-walk"` already spells `zodozel thruamowal vowurol.`, so only the view-to-gloss step is missing.

**The change.**

1. `src/realize/frames-number.ts`, `STANCE_DIGITLESS` (line 17) labels a digitless stance number *as the glosser labels it*. No page gives `+-0e` or `_-0e` a reading on `/th/`, and the glosser writes the bare body, so add `"+-0e": "+--0e"` and `"_-0e": "_--0e"`, the labels the parser glosses today. A reading the pages do not give is not invented here. Before writing them, check with `node scripts/parse.mjs` that the glosser's labels are exactly `+--0e` and `_--0e`. If the glosser has a general rule for a digitless marker with an exponent (`src/parse/morph-gloss-labels.ts`, the fallback after line 430), make `stanceLabel` (line 39) follow that rule instead of two table entries, so that `+-1e` and the like trip too. Pick whichever matches the glosser for every such body.
2. Add a case to `src/realize/frames-number.test.ts` for each sentence, asserting the gloss and that the trip holds.

**Files:** `src/realize/frames-number.ts`, `src/realize/frames-number.test.ts`.


## Part 2: standing-beyond-turns

Keep a standing order given on a `beyond` turn, and test a place detail whose landmark points back to an earlier step's referent.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`evaluator-wizard-fixes.md` P1): `run.ts` calls `checkStanding` only on turns that are not `parse` or `beyond`, so an order given on a `beyond` turn is never kept on `StandingState.kept` and stops at the log window (only matters with window 0, or when the order's own turn is `beyond`).
- 2026-12-09 (`evaluator-wizard-fixes.md` P2): `src/interpret/evaluate.test.ts` has no case for a place detail whose landmark points back to an earlier step's referent (`linkedReferent`); B1 made it resolve as a role does but left it untested.

**State at the refill (2026-12-11):** both hold. In `src/interpret/run.ts`, the turn function returns early on a `beyond` turn (line 437, `firings: []`) before it calls `checkStanding` (line 440). `src/interpret/evaluate.ts` `placeReferent` (line 264) uses `linkedReferent` (line 221) for a place detail's landmark, and no case in `src/interpret/evaluate.test.ts` covers it.

**The change.**

1. `src/interpret/run.ts`: call `checkStanding` on a `beyond` turn as well, before the early return at line 437, so that an order read on that turn is kept on `StandingState.kept` (`src/interpret/standing-orders.ts`, line 77). Return its firings on the `beyond` result in place of `[]`, as a `refused` turn returns them: a trigger the log meets fires whatever the current turn's own outcome. Also check the `parse` turns the item names. If a `parse` turn reaches no reading, it has no order to keep, so leave it, and say so in the commit. Add a case to `src/interpret/standing-orders.test.ts` or `src/interpret/run.test.ts`, whichever holds the window cases: an order given on a `beyond` turn with `window` 0 still fires on a later turn.
2. `src/interpret/evaluate.test.ts`: add a case under *every, and-lists, other joins, pointing back* (line 179) where a step's place detail has a landmark that points back to an earlier step's referent. The landmark should resolve to that entity, as a role that points back does, and `refer` should not be asked for it again.

**Files:** `src/interpret/run.ts`, `src/interpret/run.test.ts` or `src/interpret/standing-orders.test.ts`, `src/interpret/evaluate.test.ts`.


## Part 3: grammar-hash-redirect

Make the grammar site's hash-redirect watcher fire, by reading `location.hash` on `hashchange` in place of the `route.hash` that VitePress's `Route` lacks.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`cli-lint-fixes.md` P1): the hash-redirect watcher in `docs/grammar/.vitepress/theme/Layout.vue` (line 25, now under a `@ts-expect-error`) watches `route.hash`, which VitePress 1.6.4's `Route` lacks, so it has never fired; read `location.hash` and listen for `hashchange`, then drop the `@ts-expect-error`.

**State at the refill (2026-12-11):** it holds. `docs/grammar/.vitepress/theme/Layout.vue` line 25 holds the `@ts-expect-error` (*VitePress 1.6's Route has no `hash`, so this reads undefined and the redirect never runs*), and line 26 watches `[route.path, route.hash]`. This changes the site's behaviour: old `#anchor` links start to redirect.

**The change.**

1. `docs/grammar/.vitepress/theme/Layout.vue`, the second `watch` (line 24): keep the hash in a `ref` set from `location.hash` (without its `#`) at mount and on each `hashchange` event, then watch `[route.path, hashRef]` with the handler as it stands (`applyHashRedirect`, line 29). Register the listener in `onMounted` and remove it in `onUnmounted`, and guard `typeof location` as the handler does. Then drop the `@ts-expect-error` line.
2. Build the site and, in a browser, open a page by an old anchor that `applyHashRedirect` maps, once on the same page and once to another page. Check that it lands on the new anchor and scrolls there.

**Files:** `docs/grammar/.vitepress/theme/Layout.vue`.


## Part 4: parse-comment-fixes

Make stale or misplaced comments in `src/parse/`, `src/lint/` and `src/mind-map/` agree with the code, and give the citation answer the same `askIndex` as the sameRole answer.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`realizer-tidy-order.md` P1): the comments on `topicLink` (`src/interpret/read.ts`, about line 568) and at `src/parse/grammar/clause-rules.ts` (about line 222) cite `glelel x[udozo]`, which no longer parses; cite `glegol x[odoze] zalen gamezem.` (as `interpreter.md` now does).
- 2026-12-09 (`mind-map-gloss-fixes.md` P1): the header comment of `src/parse/morph-gloss.ts` lists `yol` (an `-l` act word) in the row it notes as `-m` act words; give `yol` its own row or reword the row note.
- 2026-12-09 (`meta-docs-notes.md` P1): the header table of `src/parse/morph-gloss.ts` (lines 1-29) looks stale: its `zeman` / `zehan` / `zohan` rows do not match `glosses.md`'s `zuwen` / `zawan` / `zayan`.
- 2026-12-10 (`code-doc-comments.md` P1): in `src/parse/resolve.ts` (about line 1266) the citation answer sets `askIndex: i - 1`, an utterance index, while the sameRole answer uses `asks.indexOf(ask)`; they agree only while each utterance has one ask record.
- 2026-12-10 (`code-doc-comments.md` P1): in `src/parse/morph-gloss-tables.ts` `MorphGlossContext`, the doc of `fraction` is a trailing comment on the `scale?: boolean;` line; move it to its own line above `fraction`. `pointerFront` there has the same body as `roleFront`.
- 2026-12-10 (`code-doc-comments.md` P1): misplaced comments on private declarations: `src/parse/classify.ts` (about 248) the doc above `hookCompoundLexiconRoots` describes `lexiconContentRoots`; `src/parse/resolve.ts` (about 62) an orphaned doc block ("What a tag names: …") is stacked above `TagBinding`'s; `src/lint/template-trace.ts` the file's description block also documents the private `SLOT_RE` after it.
- 2026-12-10 (`code-doc-comments.md` P1): `src/mind-map/types.ts` field notes are trailing `//` comments, which the outline does not read; make them `/** */` lines above each field.

**State at the refill (2026-12-11):** all hold. `src/interpret/read.ts` `topicLink` (line 601) already cites `glegol`, so only the clause-rules comments are left of the first item. `node scripts/parse.mjs` on `glelel x[udozo].` fails (*a sentence linker or topic word comes only at the start of a sentence*), and `glegol x[odoze] zalen gamezem.` parses. It glosses `zuwen`, `zawan` and `zayan` as `z-speaker`, `z-listener` and `z-interlocutors`. `zeman` and `zohan` are not lexicon words, and `zehan` reads as the name *Ehan*.

**The change.** Every step but 6 changes comments only. Step 6 changes no output today.

1. `src/parse/grammar/clause-rules.ts` lines 226 and 229: replace `glelel x[udozo] …` and `glelel x[udozo].` with `glegol x[odoze] zalen gamezem.`, the example `docs/meta/interpreter.md` uses. Keep each comment's anchor.
2. `src/parse/morph-gloss.ts`, the header table (lines 6-27). Line 11 lists `yol` among the `-m` act words. Move `yol` / `y-command` to a row of its own with the note `-l` act word, and leave `yom` / `yam` / `yem` / `yum` on the `-m` row. On line 26, replace `zeman` / `zehan` / `zohan` with `zuwen` / `zawan` / `zayan`: the parser glosses these, and `glosses.md` lists them.
3. `src/parse/morph-gloss-tables.ts`, `MorphGlossContext` (line 341). The doc of `fraction` trails the `scale?: boolean;` line (357). Move it to its own line above `fraction?: boolean;` (358). `pointerFront` (line 306) has the same body as `roleFront` (line 301), so make its body `return roleFront(reach, part);` and keep its export and doc. Its importers stay as they are.
4. Misplaced private docs:
   - `src/parse/classify.ts` lines 244-251: the doc above `hookCompoundLexiconRoots` describes the inventories, which is `lexiconContentRoots`' subject (line 265). Rewrite it to say what the function returns: a hook compound's left root when `known` is given, and `undefined` with no `known` or no hook compound.
   - `src/parse/resolve.ts` line 70: an orphaned doc block (*What a tag names: …*) sits above `TagBinding`'s own (line 71). `TagBinding` is `{ word, key, pseudonym }`, so merge the two into one doc that names each field, and drop the stale *whether the phrase is a name (-n)* clause unless a field holds it.
   - `src/lint/template-trace.ts` lines 10-20: the description block, *Slots:* list included, sits directly above the private `SLOT_RE` (line 22). Fold it into the file's header block (lines 1-4), and give `SLOT_RE` a one-line doc of its own.
5. `src/mind-map/types.ts`: turn each trailing `//` field note (14 of them, lines 9-40 among them) into a `/** … */` line above its field, with the same words.
6. `src/parse/resolve.ts` line 1292: the citation answer sets `askIndex: i - 1`, an utterance index. The ask record it matched is `ask`, found at line 1281, so set `askIndex: asks.indexOf(ask)`, as the sameRole answer does (line 1308). Then both answers index `asks` and agree even when an utterance has more than one ask record. Check each reader of `askIndex` (`grep -rn askIndex src`) reads it as an index into `asks`.

**Files:** `src/parse/grammar/clause-rules.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-tables.ts`, `src/parse/classify.ts`, `src/parse/resolve.ts`, `src/lint/template-trace.ts`, `src/mind-map/types.ts`.


## Part 5: spec-notes-fixes

Respell the lending library's name in the spec read-back fixtures, and make stale doc references in `src/spec/`, `src/grammar/joins/` and `src/claritish-editor/` agree with the pages they cite.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`parse-solve-spec-fixes.md` P1): `src/spec/fixtures/lending.spec.ab` now names the library `zanalohahan` (root `analohaha`, G1), but `src/spec/fixtures/lending-summary.spec.ab` and the `readback-*.spec.ab` fixtures still spell it `zanaxohahan`, so the lending read-back pilot (`npm run -s spec -- readback src/spec/fixtures/lending.spec.ab src/spec/fixtures/lending-summary.spec.ab`) now pairs sentences that differ by the name alone; respell the summary (and, for consistency, the readback fixtures) and check them with `node scripts/parse.mjs --check-lexicon`.
- 2026-12-09 (`meta-docs-engine-interpreter.md` P1): the `program` strings at `src/grammar/joins/structure.ts` lines 238 and 422 link `interpreter.md#matching` for details of `match()` (a clause-level genitive read as a detail; a ratio fitting its inverse) that the trimmed *Matching* section no longer states; cut the link from the two strings or point it at the code that states them.
- 2026-12-09 (`meta-docs-notes.md` P1): `src/spec/check.ts` lines 3 and 42 and `src/spec/cli.ts` line 51 refer to *the order of the checks table*, which `ageben-spec.md` no longer has; name `CHECKS` instead.
- 2026-12-09 (`meta-docs-notes.md` P1): that a Claritish editor flow choice with no `label` takes the sheet's own English is now stated nowhere; add it to the `FlowSpec` doc comment in `src/claritish-editor/data.ts`.

**State at the refill (2026-12-11):** all hold. `src/spec/fixtures/lending.spec.ab` spells the library `zanalohahan` 15 times. `lending-summary.spec.ab` still spells it `zanaxohahan` (13 times), and so does each `readback-*.spec.ab` fixture (`allowed`, `dropped`, `extra`, `faithful`, `spec`, `twin`, `twin-spec`).

**The change.** Step 1 changes fixture text. (The part's two cites by step or row number moved to `drift-guards.md`, whose lint finds them.) The other steps change only comments and the two `program` strings.

1. **The name.** Replace `zanaxohahan` with `zanalohahan` in `src/spec/fixtures/lending-summary.spec.ab` and in all seven `src/spec/fixtures/readback-*.spec.ab`. The read-back fixtures are respelled too, so that every fixture names the library the same way. Use one `sed` over the named files, since this is a whole-word respelling of a name already in the lexicon. Then check the fixtures' sentences with `node scripts/parse.mjs --check-lexicon`. If `src/spec/readback.test.ts` or `src/spec/cli.test.ts` expects the old spelling in its output, update that expectation with the fixture.
2. **The two `program` strings** in `src/grammar/joins/structure.ts` (lines 238 and 422) link `[matching](interpreter.md#matching)` for details of `match()` that the trimmed section no longer states. Cut the link and its parentheses from both strings, and leave the sentence that states the behaviour. The code that holds it is `match()`, which a phase owner can name in a comment by the string if it wants one. These strings are rendered onto grammar pages, so refresh any grammar-rows block the change stales (`npm run verify -- --changed` names it).
3. `src/spec/check.ts` lines 3 and 42 and `src/spec/cli.ts` line 51 say *the order of the checks table*. `ageben-spec.md` has no such table, so name `CHECKS` instead (*in `CHECKS` order*).
4. `src/claritish-editor/data.ts`, `FlowSpec` (line 46): on the `choices` field (line 58), add a doc line saying that a choice with no `label` takes the sheet's own English. Take the exact rule from `labelRef` (line 250) and the code that calls it.

**Files:** `src/spec/fixtures/lending-summary.spec.ab`, `src/spec/fixtures/readback-*.spec.ab` (7 files), `src/grammar/joins/structure.ts`, `src/spec/check.ts`, `src/spec/cli.ts`, `src/claritish-editor/data.ts`.


## Part 6: reader-keys-and-rows

Key `oda` on `/w/` as its row says, check the ability frame's solver row, read the stock units from one source, draw an asked `har` as one blank node in the mind map, and count a `/w/` restrictor in the realizer's verb-first cover test.

**Items** (`docs/backlog/follow-ups.md`, added 2026-12-11):

- 2026-12-09 (`reader-fixes.md` P2): `oda` on `/w/` before an adjective (`zazozon dogozel wodaxam guzemel vayebel.`) reads `xFamily:ability`, while `src/grammar/intention/ability.ts` names `overlay:ability:w` for it (`overlay.odam.w`); key it `overlay:ability:w` as B3 did for `/h/`, or retarget the row.
- 2026-12-09 (`reader-fixes.md` P2): the ability frame has no solver class row: `sweep` shows `noRow overlay:ability:h` (before, `noRow lexReading:ability`) on the `hodaxol` sentences; give it one.
- 2026-12-09 (`reader-fixes.md` P1): `STOCK_UNIT_ROOTS` in `src/interpret/value.ts` (line 144) lists the twenty stock-unit roots by hand from `measures-and-percent.md#stock-units`; read them from the lexicon or the measure rows (`src/grammar/numbers/measures.ts`) instead, so a new unit root is not missed.
- 2026-12-09 (`reader-fixes.md` P3): the mind map draws a blank asked `har` as `detail har (sometimes) +1` with a nested `har` node, so the answer reads `answer har (also in: vowurol > har)` (`yel har zahelan vowurol. hanurul.`); label it as a blank (*when?*) in one node, as `gar (something)` is.
- 2026-12-08 (`realizer-tidy-order.md` P3): the verb-first cover test in `stancePlace` (`src/realize/frames-stance.ts`) counts only a `lexReading:restrictor` frame under the stance word; a `lexReading:restrictor:w` (replies only) goes to the same `restrictors` position and is not counted, so a phase word beside one in a verb-first reply may still land after it. Find such a reply, check its trip, and count the `:w` key too if it fails.

**State at the refill (2026-12-11):**

- `npm run -s reading -- 'zazozon dogozel wodaxam guzemel vayebel.'` still gives `(ability xFamily:ability "wodaxam")` on the adjective, while `src/grammar/intention/ability.ts` line 130 has a row reading `classKey: "overlay:ability:w"` and line 22 lists the key. `src/parse/scope.ts` line 328 picks `overlay:ability:h` only for `pos === "h"`.
- `npm run -s class-row -- overlay:ability:h overlay:ability:w` finds both keys' class rows (`frame:ability`), and `src/interpret/standing.ts` line 180 has an `ability.fallback` row on `overlay:ability:h`. Whether the solver still leaves `noRow overlay:ability:h` is not checked: `npm run sweep` tells.
- `STOCK_UNIT_ROOTS` is now `src/interpret/value.ts` line 155, used by `isUnitWord` (line 161).
- `node scripts/mind-map.mjs 'yel har zahelan vowurol. hanurul.'` now labels the node `detail har (when) +1`, but still nests a second node under it, and the answer still reads `-> answer har (also in: vowurol > har)`.
- `stancePlace`'s `restrictor` test is `src/realize/frames-stance.ts` line 227, `view.frames[i]?.key === "lexReading:restrictor"`.

**The change.** Run `npm run sweep -- --save` and `npm run engine-diff -- --save --reuse` before the first edit.

1. `oda` on `/w/`: in `src/parse/scope.ts` near line 328, give the `/w/` host overlay `overlay:ability:w` as the `/h/` branch gives `overlay:ability:h`, so the reading matches the row at `src/grammar/intention/ability.ts` line 130. Retarget the row instead only if the scope code has no `/w/` branch to key and the pages read `oda` on `/w/` as the `-x` family. Check the sentence's reading after.
2. The ability frame's solver row: run `npm run sweep` and look for `noRow overlay:ability:h` (and `:w` after step 1). If it is gone, drop this step and say so in the handoff. If it stands, write the row per `docs/meta/solver.md` (*Adding a row*), reading `can-and-cant.md#ability-fallback` for what the frame claims (`npm run solve-rows` lists the table; `standing.ts` line 180 records it as `does: "possible"`). That section gives the row its decision class: autonomous if it adds no predicate and no inference an existing row lacks, review later (its own commit and a *Decided by agent* entry) if it does, and blocking only if the anchor does not state what the frame claims.
3. `STOCK_UNIT_ROOTS`: build the set from the source the measure rows or the lexicon already hold (look for the stock units in `src/grammar/numbers/measures.ts` and in `data/lexicon-published.csv`'s columns). If neither marks a root as a stock unit, keep the list, and add a test in `src/interpret/value.test.ts` that compares it with the stock-unit table of `docs/grammar/intermediate/measures-and-percent.md#stock-units`, so a new unit root on the page fails the test.
4. The asked `har`: in `src/mind-map/`, draw a blank `unit:h` detail (the reader's blank, as `yel gar …` gives) as one node labelled as a blank (*when?*), with no node nested under it, and make the answer's cross-link name that one node. Test in the mind map's tests with the sentence above, beside the `gar (something)` case.
5. `stancePlace`: find a verb-first reply with a phase word beside a `/w/` restrictor (`lexReading:restrictor:w`; `node scripts/find.mjs` over the reply examples of `restrictors.md` and `already-still-yet.md`) and check its trip with `npm run -s realize -- view`. If it fails, count `lexReading:restrictor:w` in the test at line 227 and add the reply as a case in `src/realize/frames-stance.test.ts` (or the file that tests `stancePlace`); if it trips, add the case alone, as the test of what holds.

**Files:** `src/parse/scope.ts` (or `src/grammar/intention/ability.ts`), the solver row's file if step 2 adds one, `src/interpret/value.ts` and its test, `src/mind-map/` (the blank detail's node) and its test, `src/realize/frames-stance.ts` and its test. `trait-tables-carry-slots` and the other `trait-tables` stories edit `src/parse/scope*.ts`; whichever lands second rebases.


## Part 7: interpret-fail-loudly

Read a question's window through `sentencesOf`, and have the probe command exit 1 when a case crashed.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-11 (`fail-loudly-interpret`): `readQuestion` in `src/interpret/log.ts` (about line 262) still filters the window on `e.sentences` and reads `e.sentences!`; read each entry's range through `sentencesOf`, which throws on a turn with none, as the rest of the file now does.
- 2026-12-11 (`fail-loudly-interpret`): `runProbeCase` in `src/interpret/probe.ts` keeps its catch (marked `// fallback:`) so a crashing case is recorded in `ProbeResult.error` and engine-diff's snapshot, but `node scripts/reading.mjs probe` exits 0 when a case has an error; make the probe CLI exit 1 when any case has `error`.

**State at the merge (2026-12-12):** both hold. `readQuestion` filters on `e.sentences` at `src/interpret/log.ts` line 262 and reads `e.sentences!` at lines 265 and 268; `sentencesOf` is at line 119. Line 440 of the same file still reads `e.sentences ? … : []`. `probeCommand` (`src/interpret/cli.ts`, line 504) says in its doc that only an unreadable FILE or a `--case` naming no case exits 1.

**The change.**

1. `src/interpret/log.ts` `readQuestion`: read each entry's range through `sentencesOf`, with no `!`. If an entry with no sentences can legitimately sit in the window (a turn kind that never has any), skip it by that kind, not by the optional field. Treat line 440 the same way if the same holds there. Add a case to `src/interpret/log.test.ts` if no case covers a question asked after such a turn.
2. `src/interpret/cli.ts` `probeCommand`: print every case as now, then exit 1 when any case has `error`. Update the doc comment at line 504. Add a case to `src/interpret/cli.test.ts`. That file is over the test cost budget already (a follow-up item), so reuse an existing fixture or an in-process run and do not spawn a new process.

**Files:** `src/interpret/log.ts`, `src/interpret/log.test.ts`, `src/interpret/cli.ts`, `src/interpret/cli.test.ts`.


## Part 8: join-island-fixes

Let the solver read a clause island after a sequence join, and give the `islandClauseWhole` rejection the island as its detail.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-12 (`simplify-joins-grammar-changes`): the solver leaves an island of clauses after a sequence join unread (`zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.` → `noRow clauseJoin`): `clauseSequence` (src/grammar/joins/clauses.ts) takes only clause members, not a nested clause list.
- 2026-12-12 (`simplify-joins-grammar-changes`): `islandClauseWhole` raises with the bare id as its detail (`enforceUnitsRow`, src/parse/enforce-rows.ts: `COUNT_DETAIL` has no `clause` entry); give it the island's `{ … }` as `island` scope does.

**State at the merge (2026-12-12):** the sentence parses (`z-Azozon | v-sit | x-and-then | SCOPE[z-Alazun | v-walk | x-or-exactly-one | z-Ahelan | v-run]`). The reader gives `clauses list xan(clause t:0.0/m0, list xel(clause …, clause …))`, so the nested list reaches the solver. The `noRow clauseJoin` was not rechecked here: check it with `npm run sweep`. `islandClauseWhole` is raised at `src/parse/enforce-structure.ts` line 493 through `enforceUnitsRow(…, "clause", …)`. `COUNT_DETAIL` (`src/parse/enforce-rows.ts`, line 570) has no `clause` entry, so the detail falls back to the row's rejection id (line 640).

**The change.**

1. Run `npm run sweep -- --save` before the first edit. Then let `clauseSequence` (`src/grammar/joins/clauses.ts`) take a nested clause list as a member, and the solver's translation of it (`src/interpret/translate-links.ts` or `translate.ts`, whichever reads the sequence's members) read the list as one member. The island's own join keeps its reading inside it. Check with `npm run sweep -- --diff`.
2. `src/parse/enforce-rows.ts`: add a `clause` entry to `COUNT_DETAIL` that gives the island's `{ … }`, as the `island` scope's entry does. Add a case to `src/parse/enforce-rows.test.ts` that asserts the detail of an `islandClauseWhole` rejection.

**Files:** `src/grammar/joins/clauses.ts`, `src/interpret/translate-links.ts` or `src/interpret/translate.ts` and its test, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`.


## Part 9: narrow-fallbacks

Make the hook-compound and stem glosses throw on a missing sense, narrow two marked catches, and remove the retie check's dead `unbound` path.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-12 (`fail-loudly-parse`): `hookCompoundGloss` (`src/parse/classify.ts`) glosses a hook compound's left root as the raw root when the lexicon row has no English, and `xPieces` / `contentBody` (`src/parse/morph-gloss-labels.ts`) fall back to the raw stem when it returns no `concrete`; the lint does not flag them. Make them throw as `rootSense` now does.
- 2026-12-12 (`fail-loudly-data-site`): `src/lexicon-place.ts` keeps a catch-all (marked `// fallback:`) around the pronunciation cache load, since `loadPron` in `src/echo-metric.ts` throws a plain `Error` and `PRON` is not exported; export `PRON` or a `pronCacheExists()` so the catch becomes a narrow cache-absent check.
- 2026-12-12 (`fail-loudly-data-site`): `src/game/lint.ts` catches (marked) around a concrete-sense lookup because `src/game/lexicon.ts` has no `has(concrete)`; adding one lets the catch at the sense check go.
- 2026-12-12 (`simplify-reference-binding`): `src/retie/verify.ts` (about line 119) still tests for the rejection id `shortResumeUnbound`, which no row raises; since a name resume with no antecedent now parses, its `unbound` warning path and `hasUnboundResume` are dead, and a resume left on an old root fails as binding drift instead. Remove the dead path, or move its warning to the binding-drift check.

**State at the merge (2026-12-12):** all four hold. `hookCompoundGloss` (`src/parse/classify.ts`, line 369) ends its sense chain in `parts.leftRoot`. `xPieces` and `contentBody` are at `src/parse/morph-gloss-labels.ts` lines 455 and 619. `src/lexicon-place.ts` line 459 has the marked bare `catch`, and `PRON` (`src/echo-metric.ts`, line 12) is private. `src/game/lint.ts` lines 57–61 catch `lex.root(concrete)`, and `GameLexicon` (`src/game/lexicon.ts`) has `row`, `root`, `concrete` and `rootsLabelled`, no `has`. `shortResumeUnbound` occurs nowhere under `src/` but `src/retie/verify.ts` (line 119), with `hasUnboundResume` at line 74.

**The change.**

1. Run `npm run -s engine-diff -- --save` before the first edit. In `hookCompoundGloss`, and where `xPieces` and `contentBody` take a raw root or stem for a missing sense, throw as `rootSense` does. If `engine-diff --diff` then shows a changed gloss or a new crash, a row lacks its English: name the row in the commit and give it a follow-up item rather than a fallback.
2. `src/echo-metric.ts`: export `pronCacheExists()` (or `PRON`). In `src/lexicon-place.ts`, check that the cache exists before `loadPron` and drop the catch and its marker; a cache that exists but does not parse then throws.
3. `src/game/lexicon.ts`: add `has(concrete)` to `GameLexicon`. In `src/game/lint.ts`, replace the catch at lines 57–61 with a check on `has`, keeping the finding's text.
4. `src/retie/verify.ts`: remove the `unbound` path and `hasUnboundResume`. A resume left on an old root already fails as binding drift. Keep the tests in `src/retie/retie-tokens.test.ts` passing, and drop any case that only covered the dead path. The running `fail-loudly-find-realize` also edits `src/retie/`; whichever lands second rebases.
5. Run `npm run lint:fallbacks`; it must pass.

**Files:** `src/parse/classify.ts`, `src/parse/morph-gloss-labels.ts` and their tests, `src/echo-metric.ts`, `src/lexicon-place.ts`, `src/game/lexicon.ts`, `src/game/lint.ts`, `src/retie/verify.ts`, `src/retie/retie-tokens.test.ts`.


## Definition of Done

- Part 1: `npm run -s realize -- view "zodozel thruamowal vowurol." "zodozel thruemowal vowurol."` shows no `gap:` line for either sentence, and each trip holds.
- Part 1: `npm test -- src/realize/frames-number.test.ts` passes with the new cases.
- Part 1: `npm run -s engine-diff -- --diff` shows only these trips gained.
- Part 2: `npm test -- src/interpret/run.test.ts src/interpret/standing-orders.test.ts src/interpret/evaluate.test.ts` passes with the new cases.
- Part 3: `grep -c 'ts-expect-error\|route.hash' docs/grammar/.vitepress/theme/Layout.vue` prints `0`.
- Part 3: `npm run verify -- --changed` passes (its type check reads the theme).
- Part 3: In a browser, an old anchor that `applyHashRedirect` maps redirects to its new place, both on the same page and to another page.
- Part 4: `npm test -- src/parse/resolve.test.ts src/parse/morph-gloss.test.ts` passes.
- Part 4: `grep -c 'udozo' src/parse/grammar/clause-rules.ts` prints `0`.
- Part 4: `grep -cE 'zeman|zohan' src/parse/morph-gloss.ts` prints `0`.
- Part 4: `grep -c ' // ' src/mind-map/types.ts` prints `0`.
- Part 4: `npm run -s engine-diff -- --diff` shows no change in output.
- Part 5: `grep -c zanaxohahan src/spec/fixtures/*.ab | grep -v ':0$'` prints nothing.
- Part 5: `npm run -s spec -- readback src/spec/fixtures/lending.spec.ab src/spec/fixtures/lending-summary.spec.ab` pairs no two sentences that differ by the name alone.
- Part 5: `npm test -- src/spec/readback.test.ts src/spec/check.test.ts src/spec/cli.test.ts src/claritish-editor/data.test.ts` passes.
- Part 5: `grep -c 'interpreter.md#matching' src/grammar/joins/structure.ts` prints `0`.
- Part 6: `npm run -s reading -- 'zazozon dogozel wodaxam guzemel vayebel.'` shows `overlay:ability:w` on the adjective, or the row is retargeted to what it shows.
- Part 6: `npm run sweep -- --diff` shows no move but those the part names, and lists no `noRow overlay:ability:h` or `:w` unless step 2 found the row blocking.
- Part 6: `node scripts/mind-map.mjs 'yel har zahelan vowurol. hanurul.'` draws the asked `har` as one node with no `+1`.
- Part 6: `npm test -- src/interpret/value.test.ts src/mind-map/build.test.ts src/mind-map/map.test.ts src/realize/frames-stance.test.ts` passes, with the new cases above.
- Part 6: `npm run -s engine-diff -- --diff` shows only the moves this part names.
- Part 7: `grep -c 'sentences!' src/interpret/log.ts` prints `0`.
- Part 7: `npm test -- src/interpret/log.test.ts src/interpret/cli.test.ts` passes, with a case where a probe case errors and `probe` exits 1.
- Part 8: `npm run sweep -- --diff` shows no `noRow clauseJoin` for `zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.`, and no move but those the part names.
- Part 8: `npm test -- src/parse/enforce-rows.test.ts` passes, with a case asserting an `islandClauseWhole` detail that shows the island's `{ … }`.
- Part 9: `grep -c 'shortResumeUnbound\|hasUnboundResume' src/retie/verify.ts` prints `0`, and `grep -c 'fallback:' src/lexicon-place.ts` prints `0`.
- Part 9: the concrete-sense check in `src/game/lint.ts` has no `catch`, and `GameLexicon` has `has`.
- Part 9: `npm test -- src/parse/classify.test.ts src/parse/morph-gloss-labels.test.ts src/lexicon-place.test.ts src/echo-metric.test.ts src/retie/retie-tokens.test.ts src/game/objects.test.ts` passes, and `npm run lint:fallbacks` passes.
- Part 9: `npm run -s engine-diff -- --diff` shows no change in output, or each change is a row named in the commit with a follow-up item.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Part 8 step 1, a clause island after a sequence join.** The solver has no reading for any set join between clauses (`xel`, `xam`), not only inside a sequence, so letting a sequence member be an island only moves the `noRow clauseJoin` inside it.
   (a) Add solver rows for the set joins between clauses in this story, from the readings `set-joins.md` and `joins.md` give, then let a sequence take an island.
   (b) Move the item to its own story (clause set-join rows, then islands in a sequence) and drop D24 from this one.
   (c) Drop the item.
   **Recommendation:** (medium) (b). The rows are a feature of their own, with a reading per join to check against the pages, and the rest of this story can land now.

   **User decision (2026-12-12):** (b). The rows are a feature of their own, with a reading per join to check against the pages, and the rest of this story can land now.

2. **Part 6 step 2, the ability frame's solver row.** 5 of the 8 `noRow overlay:ability:h` sentences are verbless (`zazozon hodaxol.`), with no solver encoding, and the rest need new predicates per ability vowel.
   (a) Leave ability out of the solver for now and drop D18's `noRow` clause.
   (b) Wrap the 3 verb sentences in the intention style and leave the bare ones.
   (c) Design one ability row for both keys, including what a verbless claim says, as its own story, and drop D18's `noRow` clause from this one.
   **Recommendation:** (medium) (c). One designed row serves both keys and the 44 built-in ability verbs; (b) would leave half the frame unread.

   **User decision (2026-12-12):** (c). One designed row serves both keys and the 44 built-in ability verbs; (b) would leave half the frame unread.

3. **Part 3 step 2, the browser check.** Headless Chromium cannot start here (`libnspr4.so` missing).
   (a) Install the libraries (`npx playwright install-deps chromium`, needs root) so the next phase runs the scripted check in the handoff's Facts.
   (b) The user opens the three cases in the handoff's Facts in a browser and reports the result.
   (c) Waive the bullet and rely on the type check.
   **Recommendation:** (medium) (a). It keeps the check scripted and repeatable for later theme changes; (b) is as good for this one change.

   **User decision (2026-12-12):** (a). It keeps the check scripted and repeatable for later theme changes; (b) is as good for this one change.
