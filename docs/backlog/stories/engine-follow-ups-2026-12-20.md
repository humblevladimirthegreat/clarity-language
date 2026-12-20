---
{
  "epic": "follow-ups.md",
  "after": [
    "rulings-bare-acts-and-questions",
    "rulings-replies-ability-restrictors",
    "solver-taught-rows",
    "rulings-zone-stance-words"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes engine and grammar follow-ups: complete table-source marks read together on a page, three row cites and comments, the spoken number markers, four realizer gaps, a `/ɡ/` word on a stand-in, the standing row of a closed `zual`, a turn's call taken from another speaker, a dated offset given as a source, clingo's bound entries, a reply's join word in the highlighting, and an older rejection's message in a session run.

Parts, in order: 1, Table-source marks; 2, Grammar rows; 3, Number markers; 4, Realizer; 5, The reader: a /ɡ/ word on a stand-in; 6, The standing table; 7, The log and the parser's calls; 8, Evidence: a dated offset is not a source; 9, The solver's clingo call; 10, Highlighting: a reply's join word draws no fence; 11, The session run.

## Part 1: Table-source marks

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`grammar-follow-ups-2026-12-17`, phase 1): a table-source `complete` mark is checked one table at a time, so `in-clause-hooks.md`, whose two point-back tables (both `closed.pointBackHook`) each hold part of the set, can mark neither complete; the check could read the same-source tables of one page together.

**State at the refill:** still holds. `checkTable` (`src/lint/table-sources.ts:163`) checks a `complete` table's column alone against every member of its sources (lines 183-190), and `main` in `scripts/lint-table-sources.ts:83` calls it once per table. `docs/grammar/intermediate/in-clause-hooks.md` marks its two point-back tables `<!-- table-source: closed.pointBackHook -->` at lines 273 and 344, neither `complete`. A probe (2026-12-20) with both marked `complete`: each alone lacks members (3 and 4 findings), and the two together hold all 7 members of `closed.pointBackHook`.

**The change.**

1. In `src/lint/table-sources.ts`, make the `complete` check read a page's complete tables together: the members a `complete` table must hold are checked against the forms of every table on the same page whose marker names the same sources (sorted, joined) and is also `complete`. A lone complete table checks as now. Way chosen: union only over tables that are each marked `complete`, so a page that marks one table complete and leaves a same-source partial table without the mark keeps today's stricter check, and a reader of either marker sees that the set is split. Do it with a new exported `checkPage(tables: PageTable[], index: SourceIndex): Map<PageTable, string[]>` (or an optional `held?: Set<string>` argument to `checkTable` at line 163, filled by the caller): the per-table form checks (lines 179-182) stay per table; the lacks findings are written once per group, on the group's first table's marker line, naming the group's lines (`complete tables at lines 273, 344 lack …`).
2. In `scripts/lint-table-sources.ts:83`, call the page-level check in place of the per-table loop.
3. In `src/lint/table-sources.test.ts` (the `checkTable` block at line 49, beside "fails a complete table that lacks a member" at line 60), add: two complete same-source tables that together hold the set pass; the same two with a member missing from both fail once, naming both lines; a complete table beside a same-source table not marked complete still fails alone as today.
4. Mark both markers of `docs/grammar/intermediate/in-clause-hooks.md` (lines 273 and 344) `complete`.
5. Teach the rule in `docs/meta/grammar-docs.md:565` (the table-source marker paragraph, after "a `complete` table must also hold every member"): the same-source complete tables of one page are checked together.

**Files:** `src/lint/table-sources.ts`, `src/lint/table-sources.test.ts`, `scripts/lint-table-sources.ts`, `docs/grammar/intermediate/in-clause-hooks.md`, `docs/meta/grammar-docs.md`

## Part 2: Grammar rows

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`grammar-follow-ups-2026-12-17`, phase 1): since the agent-summary splitter ends no sentence inside italics, the `summaries.noise` entries of `src/grammar/questions/core.ts` quoting `*Someone.*).` and the `yul` sentence (about lines 399-400) judge no sentence of their own (the joined sentences are backed); drop them once `realizer-follow-ups-2026-12-17`, which edits that file, has landed.
- 2026-12-18 (`grammar-follow-ups-2026-12-17`, phase 1): `resolve.landmark.bound` (`src/grammar/hooks/joined.ts`) cites the table cell of `hooked-joins.md#hooked-joins` with a `noTeaching` reason; its rule is stated at `#hooked-joins-point-back`, but homing the row there leaves its family with no item in the advanced drill (`lint ageben`'s drill coverage), so a Practice item at `hooked-joins.md#advanced-practice` would let the cite move.
- 2026-12-19 (`agent-ideas-refill-2026-12-19`, phase 1): two comments in `src/grammar/intention/ability.ts` (lines 62 and 237, "see Fields in R4.md", "Fields in R4.md") cite a plan file of `grammar-tables-roles-intention` that no longer exists (`b8b2faa36`); once any file named `R4.md` sits under `docs/plans/`, `lint meta docs` flags them as `cite-backlog`, so a refill's stale-check reports skip the name. Cite `docs/meta/grammar-tables.md`'s section on a row's fields instead, or drop the pointer.

**State at the refill:**

- Item 10: story `realizer-follow-ups-2026-12-17` is done, so the wait is over. The two `summaries.noise` entries still sit at `src/grammar/questions/core.ts:399` (`*Someone.*).`, anchor `questions.md#fill-ask`) and `:400` (the `yul` sentence, anchor `questions.md#polar-particle`). A probe of `summarySentences` (`src/lint/summary-verdicts.ts:13`) over `docs/grammar/beginner/questions.md` shows both quotes only inside longer sentences (the fill-ask summary at line 129 ends `… (\`yel zar vowurol. zar.\` = *Who walks?* *Someone.*).`; the check-back sentence of the summary at line 392 ends `… neither is a polar word.`), so neither entry judges a sentence of its own. `npm run -s grammar-rows -- --summaries questions.md` agrees: 34 sentences, 34 backed, 0 noise.
- Item 12: `resolve.landmark.bound` sits at `src/grammar/hooks/joined.ts:540`; its first cite (line 548) is the `hooked-joins.md#hooked-joins` table cell and its `noTeaching` entry (lines 552-554) gives the reason. The point-back rule is cited at `#hooked-joins-point-back` (lines 549-550). `docs/grammar/advanced/hooked-joins.md` has `### Practice {#advanced-practice}` at line 426, with no point-back item. A family is the rows sharing a home section and, for the parser segments (`resolve` among them), one per home (`constructionFamilies`, `src/lint/drill-coverage.ts:23`).
- Item 48: both comments still cite `R4.md`: `src/grammar/intention/ability.ts:62` ("see Fields in R4.md") and `:237` ("(Fields in R4.md)"). No other `src/` file cites it. `docs/meta/grammar-tables.md`'s `## What a row holds` (`<a id="rows">`, line 8) says where a frame key and its reading come from (line 18).

**The change.**

1. `src/grammar/questions/core.ts`: delete the two `noise` entries at lines 399-400, leaving `noise: []` (line 398) beside `pending: []`, as the file's other empty lists stand.
2. `docs/grammar/advanced/hooked-joins.md`: add one item at the end of `#### English → Ageben {#advanced-english-to-ageben}` under `### Practice {#advanced-practice}` (line 426), numbered after the last item, in the section's shape (the English in italics, the answer and its gloss in `::: details Show answer`). It uses a point-back with two earlier places, so the latest one counts. The candidate parses today: `zagayul vehohel el blahaval. zalazun vehohel el blubaval. zerxual vowurol.`, glossed `z-guard | v-sit | [at | bl-ship] . z-Alazun | v-sit | [at | bl-boat] . z-there-x-everything | v-walk` (*The guard sits at the ship. Alazun sits at the boat. Everyone there walks.*, *there* = the boat). It uses only the setting's review words and `vehohel`, which the row's own witnesses use. Check the item against `docs/meta/procedures/drill-generation.md` before writing it.
3. `src/grammar/hooks/joined.ts`, row `resolve.landmark.bound` (line 540): delete the first cite (line 548, `hooked-joins.md#hooked-joins`) and the `noTeaching` block (lines 552-554), so the row is homed at `#hooked-joins-point-back` and the new Practice item covers its family.
4. `src/grammar/intention/ability.ts`: at line 62 replace "see Fields in R4.md" with "see docs/meta/grammar-tables.md#rows"; at line 237 replace "(Fields in R4.md)" with "(docs/meta/grammar-tables.md#rows)". The section is the one that says where a frame key comes from, which is what the plan's *Fields* held, so a pointer stays.
5. Refresh any grammar-rows block the cite move makes stale (`npm run grammar-rows -- --write`, the phase owner's step).

**Files:** `src/grammar/questions/core.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/intention/ability.ts`, `docs/grammar/advanced/hooked-joins.md`

## Part 3: Number markers

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`forms-word-drill`, phase 2): a parsed number stem always holds the written marker (`WRITTEN_MARKERS`, `word.peggy`), so the spoken compares beside the written ones (`stem.marker === "ra"` in `src/interpret/translate-helpers.ts` and `src/parse/number-body.ts`, `isMinus`, `isRankMarker` and `isCountMarker` in `src/parse/enforce-word.ts`, `marker === "ra"` in `src/parse/morph-gloss.ts`) never hold; they could go, and `NumberMarker` narrow to the written symbols

**State at the refill:** the parsed stem still holds only the written marker: `SpeechNumberStem` in `src/parse/word.peggy` (line 543) maps each spoken marker to its symbol (`{"ruo":"#-", …, "ra":"+", "ru":"-", "ro":"#", "re":"_"}`), and no `src/` code builds a `NumberStem` with a spoken marker. `NumberMarker` is still `WritingMarker | SpeechMarker` (`src/parse/types.ts:39`). The compares the item names no longer appear in `src/interpret/translate-helpers.ts`, but more stand today than it lists:

- `src/parse/enforce-word.ts:483` `isMinus`, `:486` `isRankMarker`, `:494` `isCountMarker`
- `src/parse/number-body.ts:80-81` (`bodySign`) and `:120`
- `src/parse/morph-gloss.ts:237` (`isCountBefore`)
- `src/parse/morph-gloss-labels.ts:376-377`
- `src/parse/construction-trace.ts:62`
- `src/interpret/value.ts:212-213`
- `src/interpret/translate.ts:1062` (`["-", "ru"]`)
- `src/realize/numbers.ts:247`, and `markerSymbol` (line 34) with `SPEECH_MARKER` (line 28), which `writtenStem` (line 42) calls; `src/realize/terms-number.test.ts:90` tests its spoken branch
- `src/tts/numbers.ts:16` `markerToSpeech`, whose spoken arms never hold

`DIGITLESS_MARKERS` (`src/parse/gloss-inverse.ts:635`) spells words rather than comparing a stem's marker, and stays.

**The change.**

1. `src/parse/types.ts:39`: narrow `NumberMarker` to `WritingMarker`. Keep `SpeechMarker` only if something still names it once the type is narrowed (today only `types.ts` does); otherwise delete it.
2. Delete each spoken arm listed above (`|| m === "ru"`, `|| stem.marker === "ra"`, `["-", "ru"]` → `stem.marker === "-"`, and so on), then let `npx tsc --noEmit` show any compare the list missed: against the narrowed type, a compare with a spoken string is a type error.
3. `src/realize/numbers.ts`: with every stem written, `writtenStem` (line 42) is the stem as it is. Delete `markerSymbol`, `SPEECH_MARKER` and `writtenStem`, inline the stem at the callers, and delete the `markerSymbol` test at `src/realize/terms-number.test.ts:90`. The test asserts a spoken branch no input reaches, so this removes a dead path, not a check.
4. `src/tts/numbers.ts:16`: `markerToSpeech` keeps only the written arms.
5. `src/find/query.ts:183` (`markerValues`, `MARKER_TWIN`): keep the twin lookup, which maps a stored written marker to its spoken twin for search; change it only as far as the narrowed type needs.

**Files:** `src/parse/types.ts`, `src/parse/enforce-word.ts`, `src/parse/number-body.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/construction-trace.ts`, `src/interpret/value.ts`, `src/interpret/translate.ts`, `src/realize/numbers.ts`, `src/realize/terms-number.test.ts`, `src/tts/numbers.ts`, `src/find/query.ts` (types only)

## Part 4: Realizer

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`realizer-follow-ups-2026-12-17`, phase 1): the realizer half of a restrictor after a verb list's shared `/h/` word: `zazozon vowurol veruvol val herulal hal.` now reads `frame occasion lexReading:restrictor "hal" occasions "herulal"` but trips `gap:noSpell`, the realizer writing `[v-walk | v-run | v-and | h-rain] | h-rain | h-only-when` for the gloss `z-Azozon | [v-walk | v-run | v-and | h-rain | h-only-when]`. `restrictorPieces` (`src/realize/frames-occasion.ts`) should skip an occasion that is the list's shared detail, the bare restrictor go in a slot of its own (`FrameSlots`, `src/realize/frames.ts`; `src/realize/claim.ts` about line 153), and `withShared` (`src/realize/claim.ts`, about line 373) write that slot's words inside the list's bracket.
- 2026-12-19 (`realizer-follow-ups-2026-12-17`, phase 1): two fraction texts with a range's far end stay realizer gaps: `zodozelx gragel oel grazal grugel vehohel.` (the claim layout puts the fraction predicate after the verb) and `zodozelx gragel oel grazal grabal grugel.` (only the first of two predicates is written as a fraction); `bodyPieces` and `endsBeforeFraction` (`src/realize/claim.ts`, `src/realize/terms-thing.ts`).
- 2026-12-19 (`realizer-follow-ups-2026-12-17`, phase 1): the realizer writes `zazozon el blohahal al blezahol blul.` back as `… blezahol bul.` (`bl-not` becomes `b-not`), yet its trip reports `ok` (the list's join letter in `src/realize`, and the trip's compare in `src/interpret/equal.ts`); already so on `main`.
- 2026-12-19 (`realizer-follow-ups-2026-12-17`, phase 1): `zazozon welazem hadurom vowurol vul hahom blarl zalazun veruvol.` (more-hinges.md) trips `ok` but realizes as `welazem hadurom zazozon vowurol vul hahom blarl zalazun veruvol.`: with a verb list, the body order (`detailsFront`, `src/realize/body-order.ts`) puts the adverbs before the subject.

**State at the refill:** one batched `npm run -s realize -- view` call over the five texts shows each gap still there:

- `zazozon vowurol veruvol val herulal hal.`: `gap:noSpell lexReading:restrictor`, the realizer writing `z-Azozon | [v-walk | v-run | v-and | h-rain] | h-rain | h-only-when` for the parsed `z-Azozon | [v-walk | v-run | v-and | h-rain | h-only-when]`.
- `zodozelx gragel oel grazal grugel vehohel.`: `gap:noSpell slot:newMember`, realized `… | g-five | v-sit | g-minus-three` for the parsed `… | g-five | g-third-of | v-sit`.
- `zodozelx gragel oel grazal grabal grugel.`: `gap:noSpell slot:newMember`, realized `… | g-five | g-one | g-minus-three` for the parsed `… | g-five | g-one | g-third-of`.
- `zazozon el blohahal al blezahol blul.`: trip `ok`, realized `… | b-not]]` → `zazozon el blohahal al blezahol bul.`
- `zazozon welazem hadurom vowurol vul hahom blarl zalazun veruvol.`: trip `ok`, realized `welazem hadurom zazozon vowurol vul …`.

Today's sites: `restrictorPieces` at `src/realize/frames-occasion.ts:54` (called at line 84); `FrameSlots` at `src/realize/frames.ts:18`; `frameSlots` at `src/realize/claim.ts:143`; `withShared` at `src/realize/claim.ts:390`, used for the verb at line 396; `bodyPieces` at `src/realize/claim.ts:237`, which sets `fractionNext` from `endsBeforeFraction` (`src/realize/terms-thing.ts:64`) only for a lone subject with no verb (line 346, used at line 350). For item 31, the adverbs go before the subject through `verbListFront` (`src/realize/claim.ts:442`), on purpose for a list of joined verbs (the comment at lines 440-441, `verb-and-stance-joins.md#vp-clause-forms`: before the subject a word covers every verb). Here the meaning view's verb list holds a single verb (`walk`) and one `u` part whose shared words carry the hinge, so there is no second verb for the front to cover. For item 30, the list words are written by `listGloss` (`src/realize/lists.ts:212`) and `listRoleWord` (`src/realize/terms-list.ts:118`).

**The change.**

1. Item 26: in `restrictorPieces` (`src/realize/frames-occasion.ts:54`), skip an occasion that is the verb list's shared detail. Add a `FrameSlots` field (`src/realize/frames.ts:18`) for the bare restrictor of a verb list's shared detail, fill it in `frameSlots` (`src/realize/claim.ts:143`), and have `withShared` (`src/realize/claim.ts:390`) write that slot's words inside the list's bracket, after the shared adverbs. Done when `zazozon vowurol veruvol val herulal hal.` trips `ok` and spells back as itself.
2. Item 29, a fraction predicate with a verb: in `bodyPieces` (`src/realize/claim.ts:237`), a subject whose predicate is a fraction keeps the predicate right after its phrase, before the verb, as the glosser reads it (`endsBeforeFraction`, measures-and-percent.md#fractions). Widen the `fractionNext` test at line 350 from `lone` to a subject with a predicate, whether or not there is a verb, and place the predicate after the subject's group. Done when `zodozelx gragel oel grazal grugel vehohel.` trips `ok`.
3. Item 29, two predicates: write each predicate after the first as a fraction when the one before it is a plain count (`isCountBefore`, `src/parse/morph-gloss.ts:232`, is the reader's test). Done when `zodozelx gragel oel grazal grabal grugel.` trips `ok`.
4. Item 30: find where `listGloss` / `listRoleWord` give a hosted list's last join its front, and keep `bl-` on it as on the list's other items, so the text spells back with `blul`. Then compare the two spellings' canonical readings (`canonicalText`, `src/interpret/equal.ts:65`). If they differ, `compareCanonical` (line 93) misses the join's front: make it compare the front. If they are equal, the pages read the two the same, the trip's `ok` is right, and `equal.ts` stays as it is.
5. Item 31: limit `verbListFront` (`src/realize/claim.ts:442`) to a verb list that joins two or more verbs, so a list with one verb keeps its adverbs after the subject, as the source writes them. This was chosen over editing `detailsFront` in `src/realize/body-order.ts`, which story `rulings-placement-and-cites` edits and whose order is right for a real verb list. Done when the more-hinges text spells back as itself.
6. Run `npm run round-trip -- --check`, and lower the ratchet (`npm run round-trip -- --lower`) for the keys that fell.

**Files:** `src/realize/frames-occasion.ts`, `src/realize/frames.ts`, `src/realize/claim.ts`, `src/realize/terms-thing.ts`, `src/realize/lists.ts`, `src/realize/terms-list.ts`, `src/interpret/equal.ts` (only if step 4 finds the readings differ), `src/round-trip/round-trip-ratchet.json` and its `-ok.txt`, and tests in `src/realize/frames-occasion.test.ts`, `src/realize/claim.test.ts`, `src/realize/terms-list.test.ts`, `src/realize/body-front.test.ts`

## Part 5: The reader: a /ɡ/ word on a stand-in

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`grammar-follow-ups-2026-12-17`, phase 1): the reader sweep misses the `/ɡ/` word on `darl` in `zazozon vayebel darl gamahum zalazun vowurol.` (`gamahum` missing under `slot:adj`, `src/interpret/sweep.test.ts`'s coverage ratchet), so the sentence stays a plain witness of `word.reading.standIn` (`src/grammar/dependents/stand-ins.ts`) and is not an example on `dependents.md#dependent-clauses`, which says the `/ɡ/` word right after `darl` still describes it; once the reader reads it, the sentence can go on the page as a teaching witness.

**State at the refill:** holds. `node scripts/reading.mjs 'zazozon vayebel darl gamahum zalazun vowurol.'` prints the `d` clause `t:0.0/d` and no `gamahum` anywhere. The word is read and then dropped: the stand-in case of the term reader (`src/interpret/read-terms.ts:315-321`) returns `{ kind: "clause", reading: dependent }`, and `addDetails` (`read-terms.ts:380`) returns early for a `clause` term (line 381), so the `/ɡ/` detail never lands. The clause term type has no `details` (`src/interpret/types.ts:270`). The page says the rule at `docs/grammar/beginner/dependents.md:151` ("a `/ɡ/` word right after `darl` still describes it, as after any noun"). The sentence is a plain accept witness of `word.reading.standIn` (`src/grammar/dependents/stand-ins.ts:51`).

**The change.**
1. Give the clause term the optional details every other term has: `details?: Detail[]` on the `clause` member of `Term` (`src/interpret/types.ts:270`).
2. In `addDetails` (`src/interpret/read-terms.ts:380`), drop `term.kind === "clause"` from the early return on line 381, so a stand-in's `/ɡ/` word lands on its clause term as it would on a noun. Keep the `list` and `quote` exclusions.
3. Run `npx --no-install tsc --noEmit -p .` and fix each consumer that destructures a clause term and now meets `details` (the translator, `src/interpret/equal.ts`, the realizer), carrying the details through as they do for a `thing` term. Where the translator has no row for a detail on a clause, it leaves it `left`, as for any detail with no row; it does not drop it.
4. Make the witness at `src/grammar/dependents/stand-ins.ts:51` `{ text: "zazozon vayebel darl gamahum zalazun vowurol.", teach: true }`, and add the sentence as an example after the paragraph at `docs/grammar/beginner/dependents.md:151`, in the page's example shape (the sentence, its gloss line, and the English, both read off `node scripts/parse.mjs --llm-prompt` on the sentence).
5. Lower `slot:adj` in `src/interpret/coverage-ratchet.json` if `sweep.test.ts` reports it went down. Never raise it.

**Files:** `src/interpret/types.ts`, `src/interpret/read-terms.ts`, the consumers step 3 names, `src/grammar/dependents/stand-ins.ts`, `docs/grammar/beginner/dependents.md`, `src/interpret/coverage-ratchet.json`.

## Part 6: The standing table

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`agent-permissions-sets`, phase 1): `binder.everything` in `src/interpret/standing.ts:209` says a closed `zual` with items "leaves exceptions open: the claim is about a scope", while rows 88 and 89 now read a closed `zual` with items as leaving out exactly the listed items, and bare `zual` falls under that line too; bring the standing row in line with the solver rows, or say why the two differ.

**State at the refill:** holds. `binder.everything` (`src/interpret/standing.ts:209`) takes every `joinSeries:ua` binder that is neither `binder.every-kind` (line 207) nor `binder.hooked-every` (line 208, `hookedClosed` at line 104). It is `scoped`, and its `why` says a `zual` with items "leaves exceptions open". Solver rows 88 (`src/grammar/joins/clauses.ts:92`) and 89 (`src/grammar/joins/universals.ts:21`) read a closed `zual` as every member but its listed items (`X != x` per leftover), and `joins.md#everything-ua` (`docs/grammar/beginner/joins.md:591`) teaches *everything but* that item. The test pins only the open case (`["binder.everything", "zuam vowurol.", 0, ["scoped"], "no"]`, `src/interpret/standing.test.ts:154`).

**The change.** Bring the standing row in line with the solver rows. The other option, saying why the two differ, is wrong: the page and both rows agree that a closed `zual` holds of everything it does not list.
1. Before `binder.everything` (`standing.ts:209`), add `binder.everything-closed`: family `binder`, key `joinSeries:ua`, `when` the frame's hosted list has `series` `ua` and `ending` `l` and neither `binder.every-kind` nor `binder.hooked-every` takes it, `does: "transparent"`, anchors `["joins.md#everything-ua"]`, why "A closed `zual`, bare or with items, holds of everything but the items before it." Test the list the way `hookedClosed` (line 104) does.
2. Narrow `binder.everything` to the open `zuam` (`ending` `m`), with why "An open `zuam` leaves exceptions open: the claim is about a scope."
3. Add two cases after `standing.test.ts:154`: `["binder.everything-closed", "zual vowurol.", 0, [], "yes"]` and `["binder.everything-closed", "zazozon zual vowurol.", 0, [], "yes"]`.

**Files:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`.

## Part 7: The log and the parser's calls

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`agent-permissions-readback`, phase 1): the log gives a turn the call of another speaker's turn before it: after `Ahelan: yazozon zawan d<src/b.ts> varuyol hwuvam.`, the reading of `Policy: zazozon varuyol d<src/a.ts> hwuval.` holds a `call` frame for Azozon and the id `t:1.1`, as if it went on Ahelan's turn (`appendTurn` and `reread` in `src/interpret/log.ts`). Check it against what carries past a period (`sentence-linkers.md`): a call should not carry onto a turn by another speaker. `canonicalText` (`src/agent/permissions/canonical.ts`) drops a call from a line whose record says no *you*, so the text does not show it.

**State at the refill:** holds. Building the log of the two turns (`buildLog` in `src/interpret/log.ts:364`) gives the readings `t:0.0` and `t:0.1`, and both carry a `call` frame. The transcript puts Policy's bare body into Ahelan's utterance, since only a `/y/` word starts an utterance. `clauseScopes` (`src/parse/scope.ts:876`) then hands the utterance's edge frames, the call among them (`edgeFrames`, line 656; `edge:vocative` at line 663), to every body (the loop at line 889). `callsOf` (`log.ts:235`) and `addressed` (line 255) then read Policy's turn as said to Azozon. `sentence-linkers.md#past-a-period` (`docs/grammar/intermediate/sentence-linkers.md:95`) says a call reaches only its own turn. The speakers are known at that point: `resolve` gets `speakers` (`src/parse/resolve.ts:1009`) and passes them to `carriedFrames` (line 1058), which counts one sentence a body (`speakerAt`, `src/parse/carry.ts:167`), but not to `clauseScopes` (line 1056).

**The change.** Fix it where the call is handed out, in the parser's scope stage, so the reader, `callsOf` and `canonicalText` all follow. This covers only the call, as the item asks. The reading ids stay as they are: they name the parse's utterance and body, and the log maps them to turns by `sentences`.
1. Give `clauseScopes` (`scope.ts:876`) an optional `speakers?: readonly string[]` last parameter, and pass `speakers` to it from `resolve.ts:1056`.
2. In the body loop (`scope.ts:889`), count sentences as `carriedFrames` does (one per body, one per bodiless utterance). Leave the `edge:vocative` frames out of the edge a body takes when its speaker differs from the speaker of the utterance's first sentence. With no `speakers`, nothing changes.
3. Add a case beside the D16 tests in `src/interpret/log.test.ts` (line 132): the two turns of the item give Policy's reading no `call` frame, and Policy's entry is not addressed to Azozon by Ahelan's call.

**Files:** `src/parse/scope.ts`, `src/parse/resolve.ts`, `src/interpret/log.test.ts`.

## Part 8: Evidence: a dated offset is not a source

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-20 (`search-core`, phase 1): `evidenceOf` in `src/interpret/evidence.ts` (`entry`, about line 104) gives a dated channel's offset as its `source`: in `zalazun thevum blazurom grubal bazozon varal.` the MEMORY entry's `source` is the `blazurom` term (*a day back*, dated-channel.md), so the structural search labels it *by memory from azurom*. A dated offset is not a source (evidentiality.md#source); `entry` should leave it out of `source`, or give it a field of its own.

**State at the refill:** holds. Over the worked example (`src/search/worked-example.test.ts:25`), sentence 1 is labelled `by memory from azurom`. `entry` (`src/interpret/evidence.ts:104`) sets `out.source = frame.hosted` (line 121) for any hosted term. Here the hosted term is `blazurom grubal`, a `thing` on `azuro` with an `amount` detail of `number` `-1`, marker `-`. `evidentiality.md#source` says a source is who or what you got the claim from. The dated channel page says an offset is a time measure in `/b/` after the channel, signed `-` or `+`. A date label (a `number` term with marker `_`, `channelDate` in `src/interpret/read.ts:256`) is also kept as the channel's hosted term, so it would be labelled a source the same way.

**The change.** Leave the offset out of `source`. Do not give it a field of its own: the date already reaches the claim (`channelDate`) and the carried frame (`offsetOf`, `src/parse/carry.ts:88`), and no consumer asks for it on `Evidence`.
1. In `entry` (`evidence.ts:121`), set `source` only when the hosted term is neither a date label (a `number` term whose stem marker is `_`, the test `channelDate` uses) nor an offset (a term with an `amount` detail whose `marker` is `-` or `+`). Probe a zero offset with `node scripts/reading.mjs` first; if it has no marker, count an `amount` detail on a time unit as the offset too.
2. Say so in the `source` comment of `Evidence` (`evidence.ts:27`), naming `dated-channel.md#counting-from-now`.
3. Add a case to `src/interpret/evidence.test.ts` with `zalazun thevum blazurom grubal bazozon varal.` (MEMORY, no `source`). Assert in `src/search/worked-example.test.ts` that sentence 1's labels are `["by memory"]`.

**Files:** `src/interpret/evidence.ts`, `src/interpret/evidence.test.ts`, `src/search/worked-example.test.ts`.

## Part 9: The solver's clingo call

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`design-search-moves`, phase 2): `solve` in `src/interpret/solve-clingo.ts:75` maps every entry of `Call[0].Witnesses` to a witness, but under a core-guided or hierarchical `--opt-strategy` (`usc`, `bb,hier`) clingo-wasm also prints bound entries (`{ Time, Lower }`) with no `Value`, so `call` throws `w is not iterable` while caching: filter the entries that have a `Value`. No caller passes such a strategy yet.

**State at the refill:** holds. `solve` (`src/interpret/solve-clingo.ts:66`) types each `Call[0].Witnesses` entry as `{ Value: string[]; Costs?: number[] }` (line 71) and maps them all (`found.map((w) => w.Value)`, line 78). `call` (line 54) then copies each witness with `[...w]` (line 61) while caching. Nothing in `src/` or `scripts/` passes `--opt-strategy`.

**The change.**
1. Type the entries as `{ Value?: string[]; Costs?: number[] }` and keep only those with a `Value` (`const found = (result.Call?.[0]?.Witnesses ?? []).filter((w) => w.Value !== undefined)`, line 75), so `witnesses` and `costs` stay aligned.
2. Add a case to `src/interpret/solve.test.ts` that runs `call` on a small `#minimize` program with `["--opt-mode=optN", "--opt-strategy=usc"]`. It returns `ok` with the optimal witness and does not throw. If clingo-wasm under Node prints no bound entry for that program, use `bb,hier` and say so in the test's name.

**Files:** `src/interpret/solve-clingo.ts`, `src/interpret/solve.test.ts`.

## Part 10: Highlighting: a reply's join word draws no fence

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-20 (`highlight-pages`, phase 1): `listFence` in `src/highlight/annotate.ts` draws a verb fence across a period for a reply denial: on `fill-ask-jobs.md`, `zahelan vowurol vul. vul.` gets a depth-1 fence over `vowurol vul. vul` around the depth-0 `vowurol vul`, while `structure-highlighting.md#marks` says a join word standing for a clause draws nothing and no fence crosses a period. The reply's `vul.` should draw no fence of its own; `npm run highlight -- 'zahelan vowurol vul. vul.'` shows it.

**State at the refill:** holds. `npm run highlight -- 'zahelan vowurol vul. vul.'` prints `fence 1-3 "vowurol vul. vul" verb series u closed depth 1` around `fence 1-2 "vowurol vul" … depth 0`. The reply's reading (rebuilt by `src/interpret/read-reply.ts`) holds a verb list whose first member is the earlier sentence's `vowurol`. `listFence` (`src/highlight/annotate.ts:114`) draws a fence from that member to the reply's `vul` (line 129), across the period. `structure-highlighting.md#marks` (`docs/meta/structure-highlighting.md:29`) says no fence crosses a period, and a join word standing for a clause draws nothing. The test pins `xal.` as drawing nothing (`src/highlight/annotate.test.ts:58`).

**The change.** Draw a role or verb fence only within the reading that holds the join. That is the general form of the page's rule, and it needs no knowledge of replies.
1. In `annotate` (`annotate.ts:214`), walk each top reading on its own (`walkOwnText([readingPart(top)], …)` in place of the one walk at line 220), and hand `listFence` the word positions of that reading's own clause (`top.source.clause`, the words under it).
2. In `listFence`, return before the fence at line 129 when `first` is not one of those positions.
3. Add `["zahelan vowurol vul. vul.", [the one depth-0 fence over "vowurol vul"]]` beside line 58 of `annotate.test.ts`, in that table's shape.

**Files:** `src/highlight/annotate.ts`, `src/highlight/annotate.test.ts`.

## Part 11: The session run

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`engine-follow-ups-2026-12-17`, phase 1, leaf C5): `run` (`src/interpret/run.ts`) reports the message of an older rejection when `appendTurn` adds neither a rejection nor an entry for the turn; the new `rejection` and `anchor` fields are taken only from a rejection the turn added, but the message is not.

**State at the refill:** holds. In `run` (`src/interpret/run.ts:399-404`), `broken` (line 403) takes `rejection` and `anchor` only when the turn added a rejection. `error` (line 404) is `last?.error ?? "not logged"`, where `last` is the log's last rejection whether or not this turn added it.

**The change.**
1. At line 402, take `last` only when `log.rejected.length > session.log.rejected.length`, and build `broken` and `error` from that one value. The message then falls to `"not logged"` exactly when the turn added no rejection.
2. Add a case to `src/interpret/run.test.ts`: a session whose log already holds a rejection, then a turn that adds neither a rejection nor an entry (stub `appendTurn`'s outcome through the session's log, or use the empty-entry path the test file already has), gives the error `not logged`, with no `rejection` or `anchor`.

**Files:** `src/interpret/run.ts`, `src/interpret/run.test.ts`.

## Definition of Done

- Part 1: `npm test -- src/lint/table-sources.test.ts`
- Part 1: `npm run lint:table-sources`
- Part 2: `npm run -s grammar-rows -- --summaries questions.md` (0 with no verdict)
- Part 2: `npm run -s grammar-rows -- --prose hooked-joins.md` (0 with no verdict)
- Part 2: `npm run -s lint:ageben -- docs/grammar/advanced/hooked-joins.md` (drill coverage and learning order on the page)
- Part 2: `node scripts/parse.mjs --check-lexicon 'zagayul vehohel el blahaval. zalazun vehohel el blubaval. zerxual vowurol.'`
- Part 2: `npm test -- src/lint/drill-coverage.test.ts`
- Part 2: `npm run engine-diff -- --diff`
- Part 3: `npx tsc --noEmit`
- Part 3: `npm test -- src/parse/number-body.test.ts src/parse/morph-gloss-labels.test.ts src/realize/terms-number.test.ts src/interpret/value.test.ts`
- Part 3: `npm run engine-diff -- --diff` (zero differences)
- Part 4: `npm run -s realize -- view 'zazozon vowurol veruvol val herulal hal.' 'zodozelx gragel oel grazal grugel vehohel.' 'zodozelx gragel oel grazal grabal grugel.' 'zazozon el blohahal al blezahol blul.' 'zazozon welazem hadurom vowurol vul hahom blarl zalazun veruvol.'` (each trips `ok` and spells back as itself)
- Part 4: `npm test -- src/realize/frames-occasion.test.ts src/realize/claim.test.ts src/realize/terms-list.test.ts src/realize/body-front.test.ts src/interpret/equal.test.ts`
- Part 4: `npm run round-trip -- --check`
- Part 4: `npm run engine-diff -- --diff` (only the five texts' realizations change)
- Part 5: `node scripts/reading.mjs 'zazozon vayebel darl gamahum zalazun vowurol.'` shows `gamahum` on the `d` clause term
- Part 5: `npm test -- src/interpret/sweep.test.ts src/interpret/read-clauses.test.ts`
- Part 5: `npm run engine-diff -- --diff`
- Part 6: `npm test -- src/interpret/standing.test.ts`
- Part 6: `npm run engine-diff -- --diff`
- Part 7: `npm test -- src/interpret/log.test.ts src/parse/scope.test.ts`
- Part 7: `npm run engine-diff -- --diff`
- Part 8: `npm test -- src/interpret/evidence.test.ts src/search/worked-example.test.ts`
- Part 9: `npm test -- src/interpret/solve.test.ts`
- Part 10: `npm run highlight -- 'zahelan vowurol vul. vul.'` prints only the depth-0 fence `1-2`
- Part 10: `npm test -- src/highlight/annotate.test.ts src/highlight/passage.test.ts`
- Part 11: `npm test -- src/interpret/run.test.ts`
- `npm run verify -- --changed`
