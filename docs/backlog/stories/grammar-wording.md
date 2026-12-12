---
{
  "epic": "follow-ups.md",
  "after": [
    "simplify-hooks-relations-readings"
  ],
  "related": [
    "simplify-speech-spans-fold-manner",
    "simplify-speech-spans-turn-words",
    "simplify-knowing-grade-glosses",
    "simplify-knowing-grammar-changes",
    "simplify-clause-words-glosses",
    "simplify-hooks-relations-restate",
    "simplify-numbers-magnitude-and-spelling",
    "trait-tables-boxes"
  ],
  "size": 6,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Settle the grammar-page wording recent plans left loose: shorthand sentences and labels, the term passages that predate the ending traits and vowel series, the command wording the bounded evaluator left, the scope wording the scope-traits plans left, and where `wuhuram` is first taught, a recipe row and one restated join rule.

It runs in 5 parts, in this order (1. grammar-page-wording; 2. grammar-terms-series; 3. grammar-commands-restrictors; 4. grammar-scope-wording; 5. degree-and-join-wording). Each part keeps its items and its change; the story's Definition of Done lists every part's checks.

## Part 1: grammar-page-wording

Reword six grammar-page sentences and labels that read as shorthand or hint at a rule the pages do not have, changing each `src/grammar/` noise quote with the sentence it quotes.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`simplify-page-fixes.md` P1): "`docs/grammar/advanced/join-limits.md` line 247 still says "The first two rows are the joins with no minimum.", which hints that other joins have a minimum, against `joins.md#standalone-phrase`; the sentence is quoted word for word as a noise entry in `src/grammar/joins/universals.ts` 324, so reword the page and that quote together."
- 2026-12-07 (`simplify-page-fixes.md` P1): "`docs/grammar/intermediate/place-name-roots.md` (summary and line 22) gives *Japanese* as `azabanam`, while `proper-names.md` gives `gazabanam`; bring the two pages to one presentation (the role letter shown or not)."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/tone-marks.md` lines 276 (**Compare with:**, quoted as a noise verdict in `src/grammar/speech/tone.ts` line 251) and 377 (a Practice answer) say "`?` only sounds unsure", while the summary and the talking sheet now say `?` only raises the voice; both are about a claim, so they hold, but could match the new wording."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/proper-names.md` line 311 says "through [`gl-`](/left-bound-adjectives)", unglossed shorthand; suggested "as a `gl-` adjective before the given name". The sentence is quoted as a noise entry in `src/grammar/endings.ts`, which must change with it."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/phonotactics.md`'s table of word edges has a row whose Use cell says "stance seam" but covers three seam families, and labels with no gloss ("hook prefix's `-m` zone", "approximate numeric prefix", "hooked join", "point-back", "resume pinned to one sense", "facing person"); `phonology.md#word-edges` says "ordinary word" with no gloss."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/polar-inventory.md` line 40 says "A claim takes `o`, not `a`" without saying why a learner would expect `a` (the near miss is unstated)."

**State at the refill (2026-12-08):** every item still holds. The page lines have moved since the items were written: join-limits line 238 (quoted in `src/grammar/joins/universals.ts` line 325); place-name-roots summary line 16 and line 22 (`azabanam`, `azabanal`), against proper-names line 188 (`gazabanam`, `dazabanal`); tone-marks lines 279 and 380 (quoted in `src/grammar/speech/tone.ts` lines 251 and 255); proper-names line 311 (quoted in `src/grammar/endings.ts` line 347); phonotactics lines 29, 58 and 60 to 62, and phonology `### Word edges` lines 102 to 108; polar-inventory line 40 (not quoted in `src/grammar/`).

**The change.**

1. `docs/grammar/advanced/join-limits.md` line 238 (`#rare-arities-and-edge-readings`): reword "The first two rows are the joins with no minimum." so it no longer suggests other joins have a minimum (every join stands with any count of items, per `joins.md#standalone-phrase`): say instead what sets those two rows apart (a `u`-only join denies; an `-r` join stands for an unnamed member). Change the noise entry's `quote` in `src/grammar/joins/universals.ts` line 325 to the new sentence word for word.
2. `docs/grammar/intermediate/place-name-roots.md` summary (line 16) and line 22: give the endings in the form `proper-names.md#countries-traditions` uses, since that section owns them and line 22 links there: `azabanan` *Japan*, `gazabanam` *Japanese*, `dazabanal` *a Japanese flag*, each with the role letter the example sentences use. The summary's `gavranzam` already shows the letter. Leave proper-names as it is. Check that the new forms parse.
3. `docs/grammar/intermediate/tone-marks.md` line 279 (**Compare with:**) and line 380 (Practice answer): replace "`?` only sounds unsure" with the summary's wording, "`?` only raises the voice", keeping the rest of each sentence; since both are about a claim, keep "in an unsure voice" where the sentence goes on to describe the claim. Change the two noise quotes in `src/grammar/speech/tone.ts` lines 251 and 255 with them. Also bring `docs/grammar/cheat-sheets/talking.md` line 231 (link text *only sounds unsure*) to the same wording, since line 100 of that sheet already says *only raises your voice*.
4. `docs/grammar/intermediate/proper-names.md` line 311: replace "through [`gl-`](/left-bound-adjectives)" with the suggested "as a [`gl-` adjective](/left-bound-adjectives) before the given name", keeping the link, and change the noise quote in `src/grammar/endings.ts` line 347 with it.
5. `docs/grammar/intermediate/phonotactics.md` table of word edges: the line 29 row's Use cell "stance seam" names one of three `th` families (stance vowel after a sake, reach vowel after another root, facing person after a direction root; line 49 lists them); name the row for all three (for example *`th` seam*) and gloss *facing person* (the person a viewpoint lateral faces). Gloss the bare labels in rows 58 and 60 to 62 the way line 29's cell does, each in a short clause or a link to its owning section: *resume pinned to one sense* (`/pronouns`), *hook prefix's `-m` zone* (`/hook-compounds`), *approximate numeric prefix* (`/numeric-derivation`), *hooked join* and *point-back* (`/joins`). Check each target with `npm run -s lint:forward-links -- --from phonotactics.md --to PAGE#ID` before writing it. In `docs/grammar/beginner/phonology.md` `### Word edges` (lines 102 to 108), gloss *ordinary word* at its first use (a content word with no seam, prefix or kept cluster inside it), summary included.
6. `docs/grammar/intermediate/polar-inventory.md` line 40: state the near miss before the rule: a learner who wants *yes* reads the family vowel `a` (*add*) and may double it as `yaal`, which is not a word (`node scripts/parse.mjs --check-lexicon 'yaal.'` gives an error); `yaol` takes `o` for the claim.

Run `npm run -s grammar-rows -- --prose` on each edited grammar page and fix any noise entry it reports as no longer matching.

**Files:** `docs/grammar/advanced/join-limits.md`, `docs/grammar/intermediate/place-name-roots.md`, `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/cheat-sheets/talking.md`, `docs/grammar/intermediate/proper-names.md`, `docs/grammar/intermediate/phonotactics.md`, `docs/grammar/beginner/phonology.md`, `docs/grammar/intermediate/polar-inventory.md`, `src/grammar/joins/universals.ts`, `src/grammar/speech/tone.ts`, `src/grammar/endings.ts`.

## Part 2: grammar-terms-series

Bring three grammar-term passages up to date with the ending traits and the named vowel series: one want-and-decide sentence that overstates the open ending, the number grid's role names, and the terminology entries that predate the size, join and order series.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`ending-grades-principle.md` P2): "[want-and-decide § endings and changeability](../../grammar/intermediate/want-and-decide.md#endings-changeability) says `-m` leaves the value unstated "as it does on every stance word", while [knowing § when unsure](../../grammar/beginner/knowing.md#when-unsure) says "A plain `-m` still claims its own reading" (`thomam`). Check that the two sentences agree with the open trait on [knowing § ending traits](../../grammar/beginner/knowing.md#ending-traits), and reword the one that lags."
- 2026-12-07 (`simplify-numbers-grid.md` P1): "the role × marker grid on [number-roles](../../grammar/intermediate/number-roles.md#role-marker-grid) and the numbers cheat sheet name `/y/` *a cheer* and `/x/` *a list point*, while the role sections say *shout* and *list label*; pick one name for each role."
- 2026-12-08 (`vowel-series-principle.md` P1): "`terminology.md` `### Join series`, `### Vowel series` (*other series hang on size or order, or on join*) and `### Scale` predate the size, join and order series; point them at `/label-seams#size-series` and `/joins#join-series` and drop *hang on*."

**State at the refill (2026-12-08):** all three hold. `want-and-decide.md` line 199 still says `-m` leaves how final the decision is unstated "as it does on every stance word", and the sentence is quoted in `src/grammar/intention/core.ts` line 223; `knowing.md` line 196 ("A plain `-m` still claims its own reading") agrees with `#ending-traits` (line 216: open `-m` is *loose: the middle, approximate*), so want-and-decide is the one that lags. Neither related story settles it: `simplify-knowing-grade-glosses` turns that page's ending table into gloss rows and links its *when unsure* sentences, and `simplify-knowing-grammar-changes` reorders the intention stack; neither rewords this clause. `number-roles.md` lines 30 and 31 and `cheat-sheets/numbers.md` lines 185 and 186 still say *a cheer* and *a list point*. `terminology.md` `### Join series` (line 619) links `/joins#join-type-vowel-series` only, `### Scale` (line 953) says "Series hang on a scale", and `### Vowel series` (line 1145) says "other series hang on size or order, or on join"; neither phrase is quoted in `src/grammar/`.

**The change.**

1. `docs/grammar/intermediate/want-and-decide.md` line 199 (`#endings-changeability`): drop "as it does on every stance word". The table's own gloss for `thogem` (*how final unstated*, line 182) stays, since that is DECISION's own reading and `knowing.md#when-unsure` allows a set to name its own everyday member; say instead that `-m` is the one to use when you don't know whether the decision is final, keeping the [when unsure](/knowing#when-unsure) link. Leave `knowing.md` as it is. Change the noise quote in `src/grammar/intention/core.ts` line 223 to the new sentence word for word. No reading changes.
2. `docs/grammar/intermediate/number-roles.md` lines 30 and 31 (`#role-marker-grid`) and `docs/grammar/cheat-sheets/numbers.md` lines 185 and 186: rename the row labels `/y/` *a cheer* to *a shout* and `/x/` *a list point* to *a list label*, the names the role sections use in their headings (`### A number as a shout`, `### A number as a list label`) and in line 19. Leave cell text such as *a place cheer* and the uses on `special-values.md` and `numeric-derivation.md`, which name a kind of shout, not the role.
3. `docs/grammar/terminology.md`: in `### Join series` (line 619) add a link to `/joins#join-series` beside the existing one; in `### Vowel series` (line 1145) replace "other series hang on size or order, or on join" with a sentence that names the size series (`/label-seams#size-series`), the order series (no anchor of its own; name it in words) and the join series (`/joins#join-series`) as the maps the other series take their cells from; in `### Scale` (line 953) reword "Series hang on a scale; sibling scales do not hang on each other" with the same verb, so *hang on* is gone from the page.

Run `npm run -s grammar-rows -- --prose want-and-decide.md number-roles.md terminology.md` after the edits and fix any noise entry it reports.

**Files:** `docs/grammar/intermediate/want-and-decide.md`, `src/grammar/intention/core.ts`, `docs/grammar/intermediate/number-roles.md`, `docs/grammar/cheat-sheets/numbers.md`, `docs/grammar/terminology.md`.

## Part 3: grammar-commands-restrictors

Finish the command wording the bounded evaluator left on the grammar pages: agent summaries that name the command readings, how the two ways to end a standing order differ, when to pick *only if* over *if* on a command, and a plain word for what makes an `/h/` word an occasion.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`bounded-evaluator.md` P4): "the Agent summary comments of `causation.md` `#if` and `#only-if`, `clause-sequence.md` `#clause-sequence`, and `joins.md` `#and-lists-a`, `#everything-ua` and `#clause-joins` do not name the command readings P1 added to those sections."
- 2026-12-07 (`bounded-evaluator.md` P4): "`already-still-yet.md#stage-of-change` and `restrictors.md#always-hual` teach two ways to end a standing order (`yul vowurol.`, `yol huvum vowurol.`) without saying that the prohibition also forbids the act from then on while *no longer* only ends the order (`interpreter.md`, *Standing orders*); `causation.md#only-if` does not say when to pick `thebem blarl` over `thohem blarl` on a command."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`restrictors.md#only-when-never-hal` reads circularly (*they'd be its occasions, because a restrictor's list is the whole run of occasion words on `/h/` right before it*); the page needs a plain word for *content word* (now only in its agent summary) to say what makes an `/h/` word an occasion."

**State at the refill (2026-12-08):** the first item holds only in part. The summaries of `causation.md#if` (`docs/grammar/beginner/causation.md` line 21; it names *command + if limits the instruction to that case*) and `clause-sequence.md#clause-sequence` (*an act word on `/y/` goes before the first clause only*, `yol vehohel xan vowurol.`) already name their command readings; `causation.md#only-if` (line 134; the body at section line 48 says *On a command, `thebem blarl` reads as `thohem blarl` does*) and `joins.md#clause-joins` (the body says *a command asks for each clause in it*, `yol vehohel xam vowurol.`) do not. In `joins.md#and-lists-a` and `#everything-ua` no command reading shows in the sections' own text before their first subheading; check their subsections. The second item holds: `already-still-yet.md` line 149 and `restrictors.md` line 147 (and line 365, under *Listed occasions*) each give one way to end the order, and `docs/meta/interpreter.md` *Standing orders* (line 744; *Withdrawn*, about line 766) says `yul vowurol.` runs as any prohibition does while `yol huvum vowurol.` is `ok`, logged, nothing run. The third holds: `restrictors.md` line 80 still reads as quoted, and *content word* is only in the summary at line 31.

**The change.**

1. Add the command reading to the agent summary of `causation.md#only-if` (a command + `thebem blarl` checks the condition once, as `thohem blarl` does) and `joins.md#clause-joins` (a command asks for each clause; the join says how, `xam` in order). For `joins.md#and-lists-a` and `#everything-ua`, find the command reading P1 added (`git log -S 'yol' -- docs/grammar/beginner/joins.md`); if the section or a subsection teaches one, name it in the summary that covers it; if none is there now, leave the summary.
2. In `already-still-yet.md` (line 149) and `restrictors.md` (line 147, and the note at line 365), say both ways and how they differ, in one sentence each page: `yul vowurol.` ends the order and forbids walking from then on; `yol huvum vowurol.` only ends the order, leaving walking allowed. Link the other page's way rather than teach it twice.
3. In `causation.md#only-if` (section line 48), say when to pick `thebem blarl` on a command: since it reads as `thohem blarl` does on a command, say that the two give the same instruction there and either may be used, or name the difference if `interpreter.md` or the rows give one (check `src/grammar/` rows citing `causation.md#only-if` and the `COMPOSES` rows before writing; this is a statement of the current reading, not a new one).
4. In `restrictors.md` line 80, replace the circular clause with what makes an `/h/` word an occasion, in a plain word for *content word* (for example *a word from the lexicon rather than a grammar word*, as `docs/grammar/terminology.md` line 341 frames *content word*; or link the term there if the page's stage allows the link, checked with `npm run -s lint:forward-links -- --from restrictors.md --to terminology.md`). Put the same word into the summary at line 31 if it differs.
5. If a reworded sentence is quoted by a row (`grep -rn` the old sentence under `src/grammar/`, for example `src/grammar/restrictors/core.ts`), change the quote in the same edit. Run `npm run -s grammar-rows -- --prose causation.md joins.md already-still-yet.md restrictors.md` after the edits and fix any line that does not say `0 with no verdict`.

**Files:** `docs/grammar/beginner/causation.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/beginner/restrictors.md`, and the `src/grammar/` row file of any quoted sentence (likely `src/grammar/restrictors/core.ts`). `simplify-hooks-relations-restate` edits `restrictors.md` too; whichever lands second rebases.

## Part 4: grammar-scope-wording

Settle the scope wording the scope-traits plans left loose: the `blarth` hinge's place in the order, *contrary to* on the cheat sheet's text-order row, three row-quoted sentences, the more-turn-words lead and word-reach summaries, the from-the-end exponent sentence, and a style pass on the as-of sections.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`scope-traits-glossary.md` P1, R3): "[stand-in-vowels § pointing back](../../grammar/intermediate/stand-in-vowels.md#stand-in-back) now says a hinge with `blarth` "counts as first: put it at the front, and it covers the words after it". No probe tool shows scope order, so the worker could not confirm how the engine orders a `blarth` hinge written last; check it with `reading.mjs` and tighten the sentence if it orders by place."
- 2026-12-08 (`scope-traits-glossary.md` P3, CS): "the generated scope-profiles block on the word-reach cheat sheet still lists *contrary to* with its stance on the text-order row, while [word-reach](../../grammar/intermediate/word-reach.md#reach-sizes) gives it *operand* reach; fix the block's source data so the row matches."
- 2026-12-08 (`scope-traits-glossary.md` P3, S9): "three sentences a row quotes were left unstyled: `contrary-to.md` line 83 (*is a frame of its own*, with *frame* unglossed on that page), `verb-and-stance-joins.md` line 269 (*and nothing more*, denying a reading no one makes), `word-reach.md` line 179 (*A dependent only fills a role…*, clipped). Reword each together with its row's quote."
- 2026-12-08 (`scope-traits-glossary.md` P3, S9): "the lead of [more-turn-words](../../grammar/intermediate/more-turn-words.md) changed in this plan but was outside the style tail's pages; give it a style pass. Agent-summary comments on word-reach still say *the smaller reach wins*."
- 2026-12-08 (`simplify-numbers-trait-lines.md` P1): "`stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo` line 46 says a from-the-end number takes no exponent (a `pending` verdict in `roles.ts`), while line 63 says no *digitless* exponent and `generations.md` teaches `g#-1e2`; narrow line 46 to the digitless exponent and update its quote."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`as-of.md` `#as-of` and `#stance-as-of` changed in F1 (the as-of pair before `hual` now keeps whose-now) but were not on the style tail's list; give them a style pass."

(The links in the quotes are the items' own, with their paths made relative to this file.)

**Order:** the story waits for `simplify-hooks-relations-readings`, which changes as-of's readings and its `#as-of` section; the as-of style pass (step 6) reads the page after that change, so the whole story is ordered after it.

**State at the refill (2026-12-08):** every item holds. `docs/grammar/intermediate/stand-in-vowels.md` line 368 and its agent summary (line 251) still say a `blarth` hinge "counts as first: put it at the front"; no row quotes the sentence. The cheat sheet's `scope-profiles` block (`docs/grammar/cheat-sheets/word-reach.md` line 41) lists *contrary to* with its stance on the text-order row because `profileRows` (`scripts/cheat-sheet-blocks.ts` line 258) takes every profile with `order === "text"`, and the `contrary` family row (`src/grammar/residue/contrary.ts` line 140) has `order: "text"` (its `textCites` order it against `ability`, `phase`, `residue` and `occasion`) while its `traits` say `reach: "operand", order: "none"` (line 141). The three sentences are now at `contrary-to.md` line 86, `verb-and-stance-joins.md` line 260 and `word-reach.md` line 179, quoted in `src/grammar/residue/contrary.ts` line 149 (the `operand` cite), `src/grammar/joins/verbs.ts` line 253 (a cite) and `src/grammar/word-reach.ts` line 23 (a noise entry). `word-reach.md` has one agent summary with *the smaller reach wins*. `stacked-markers.md` line 46 ends *so the number takes no exponent*, quoted by the `pending` verdict in `src/grammar/numbers/roles.ts` line 342, whose `why` already says only a digitless exponent is rejected.

**The change.**

1. `blarth` hinge (`docs/grammar/intermediate/stand-in-vowels.md` line 368 and the agent summary at line 251): probe a `blarth` hinge written first and written last against a whole-claim word in one batch (`node scripts/reading.mjs probe`, with `zalazun vezuyol. thahum blarth thagom zazozon vowurol.`, `zalazun vezuyol. thagom zazozon vowurol thahum blarth.` and their two readings, *the reason is for the plan* and *the reason is part of the plan*), or read the ordering in `src/parse/scope.ts` where a hinge takes its place from its linked sentence. If the hinge counts as first wherever it is written, reword *put it at the front* so it does not suggest the place matters; if it orders by place, say that the hinge covers what follows it. Use `node scripts/parse.mjs --llm-prompt` on the two sentences to word the readings.
2. *Contrary to* on the cheat sheet: the engine keeps text order for `contrary` against the four families its `textCites` name, so the row data stays and the block changes. In `profileRows` (`scripts/cheat-sheet-blocks.ts` line 258), leave out of the text-order row a family whose row traits say `order: "none"` (or `reach: "operand"`), and give it a row of its own that says what holds: its order against the families its `textCites` name (the earlier covers the later), and none against a stance elsewhere in the clause (the row's `operand`, which `familyRules` can read). Check `scripts/cheat-sheet-blocks.test.ts` (if present) and add a case. Whether `contrary`'s `order: "text"` and its traits' `order: "none"` should agree is for `trait-tables-boxes`, which derives `order` from traits; do not change the row's `order` here.
3. The three sentences: reword each per `docs/meta/doc-style.md`, and change the quote that cites it in the same edit: `contrary-to.md` line 86 (gloss or replace *frame*: say the other stance still applies to the claim on its own) with the `operand.cite.quote` in `src/grammar/residue/contrary.ts` line 149; `verb-and-stance-joins.md` line 260 (drop *and nothing more*; say what the join is about and that it takes no part in the order) with the cite in `src/grammar/joins/verbs.ts` line 253; `word-reach.md` line 179 (join the clipped sentence to the one that explains it) with the noise entry in `src/grammar/word-reach.ts` line 23.
4. `docs/grammar/intermediate/more-turn-words.md`: a style pass on the lead (line 22 onward) per `docs/meta/doc-style.md`. In `docs/grammar/intermediate/word-reach.md`, change *the smaller reach wins* in the agent summary to what the page teaches (the smaller reach applies to its word, as `clause.md` line 344 says).
5. `docs/grammar/advanced/stacked-markers.md` line 46: end the sentence with *so the number takes no digitless exponent* (as line 63 says, and as `generations.md` teaches `g#-1e2`), and change the `pending` quote in `src/grammar/numbers/roles.ts` line 342 to the new sentence; since the page then agrees with the engine, turn the `pending` entry into whatever the row's accepted state is (an `accept` of `zanal g#-2e3 vuzuvem.` on the row, or drop the entry), per `docs/meta/grammar-tables.md`. `simplify-numbers-magnitude-and-spelling` edits the same page (the `#_` shorthand); whichever lands second rebases.
6. `docs/grammar/advanced/as-of.md` `#as-of` (line 19) and `#stance-as-of` (line 369): a style pass per `docs/meta/doc-style.md`, on the page as `simplify-hooks-relations-readings` left it; change any row quote of a reworded sentence (`grep -rn` it under `src/grammar/`).
7. After each prose edit run `npm run -s grammar-rows -- --prose <pages>` and fix every line that does not say `0 with no verdict`.

**Files:** `docs/grammar/intermediate/stand-in-vowels.md`, `scripts/cheat-sheet-blocks.ts` (and its test), `docs/grammar/cheat-sheets/word-reach.md` (its block regenerates), `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/intermediate/word-reach.md`, `docs/grammar/intermediate/more-turn-words.md`, `docs/grammar/advanced/stacked-markers.md`, `docs/grammar/advanced/as-of.md`, `src/grammar/residue/contrary.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/word-reach.ts`, `src/grammar/numbers/roles.ts`, and the row file of any as-of sentence a row quotes.

## Part 5: degree-and-join-wording

Settle where `wuhuram` is first taught, check the `wubugem` row on the recipe page, and link the joins box from `hooked-joins.md` instead of restating *unsure → `-m`*.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-12 (`simplify-hooks-relations-readings`): `relations.md` (reading path 13) now teaches `wuhuram` in *exactly like* and adds it to its word bank, while `very-and-slightly.md` (path 15) teaches the six degree words; check that the two pages agree on where `wuhuram` is first taught.
- 2026-12-12 (`simplify-hooks-relations-readings`): `docs/grammar/english.md` L213 cites `wubugem` *precisely* beside the likeness row, which is not one of the six degree words of very-and-slightly#grading-a-quality; check it.
- 2026-12-11 (`simplify-joins-endings-arity`): `advanced/hooked-joins.md` line 180 still restates *unsure → `-m`* with a link to `/knowing#when-unsure`; outside that story's page list, it could link the joins box (`/joins#join-endings`) like the other join pages.

**State at the merge (2026-12-12):** all three hold.

- Both checkpoints list `wuhuram` under `introduces`: `beginner/relations.md` (path 13, line 8) and `beginner/very-and-slightly.md` (path 15, line 8). In `reading-order.json`, `/very-and-slightly` comes before `/relations`. `relations.md#exactly-like` (line 209) links `wuhuram` to `very-and-slightly.md#grading-a-quality`, and its **New words** table (line 369) does not list it.
- `english.md` line 213 is the only grammar page with `wubugem`, which `node scripts/parse.mjs` glosses `w-precision`, a root on `/w/`, not one of the six degree words.
- `hooked-joins.md` line 180 and its agent summary (line 152) both say *unsure there are no exceptions → `-m`* with the `knowing.md#when-unsure` link.

**The change.**

1. `wuhuram`: the page that comes first in the reading order (`very-and-slightly.md`) introduces it. Take it out of `relations.md`'s checkpoint `introduces` and name it in that checkpoint's `notes` as recycled, unless the checkpoint path order says otherwise (`npm run -s procedure -- drill-generation` says which order governs). If its Practice items then use a word neither page introduces, follow that procedure.
2. `english.md` line 213: keep `wubugem` only if *precisely* is a reading a grammar page gives a `/w/` root before a likeness word; otherwise drop it from the row, leaving `wuhuram` and `wamezem`.
3. `hooked-joins.md` line 180 and its agent summary: link [endings on a join](/joins#join-endings) for the closed / open choice, as `universals-domains.md` line 181 and `join-limits.md` do, in place of restating the rule with the `/knowing#when-unsure` link. Change any `src/grammar/` quote of the reworded sentence with it.

**Files:** `docs/grammar/beginner/relations.md`, `docs/grammar/english.md`, `docs/grammar/advanced/hooked-joins.md`, and any `src/grammar/` row file that quotes a changed sentence.


## Definition of Done

Part 1:

- `join-limits.md#rare-arities-and-edge-readings` says what sets its first two rows apart instead of "the joins with no minimum", and the noise quote in `src/grammar/joins/universals.ts` matches the new sentence.
- `place-name-roots.md`'s summary and line 22 give `azabanan`, `gazabanam` and `dazabanal` in `proper-names.md#countries-traditions`'s form, and `node scripts/parse.mjs --check-lexicon 'zazozon gazabanam.' 'zazozon dazabanal vayebel.'` glosses both.
- `grep -rn "only sounds unsure\|joins with no minimum" docs/grammar src/grammar` prints nothing.
- `proper-names.md` line 311 reads "as a [`gl-` adjective](/left-bound-adjectives) before the given name", with its noise quote in `src/grammar/endings.ts` changed with it.
- `phonotactics.md`'s word-edge table names the `th` seam row for all three families, glosses *facing person*, and glosses the bare labels of its other rows; `phonology.md#word-edges` glosses *ordinary word* at its first use, summary included.
- `polar-inventory.md` line 40 states the near miss (`yaal`) before the rule, and `node scripts/parse.mjs --check-lexicon 'yaal.'` rejects `yaal`.
- `npm run -s grammar-rows -- --prose join-limits.md place-name-roots.md tone-marks.md proper-names.md phonotactics.md phonology.md polar-inventory.md` reports `0 with no verdict` on each page and no stale noise entry.
- `npm run -s lint:forward-links` passes.

Part 2:

- `grep -n "every stance word" docs/grammar/intermediate/want-and-decide.md src/grammar/intention/core.ts` prints nothing, and `#endings-changeability` says `-m` is the one to use when you don't know whether the decision is final, keeping the [when unsure](/knowing#when-unsure) link.
- `grep -n "a cheer\|a list point" docs/grammar/intermediate/number-roles.md docs/grammar/cheat-sheets/numbers.md` prints nothing.
- `terminology.md` `### Join series` links `/joins#join-series`, and `### Vowel series` names the size, order and join series as the maps the other series take their cells from.
- `grep -n "hang on" docs/grammar/terminology.md` prints nothing.
- `npm run -s grammar-rows -- --prose want-and-decide.md number-roles.md terminology.md` reports `0 with no verdict` and no stale noise entry.

Part 3:

- The agent summaries of `causation.md#only-if` and `joins.md#clause-joins` name their command readings, and those of `joins.md#and-lists-a` and `#everything-ua` name one where their sections teach it.
- `already-still-yet.md` and `restrictors.md` each say both ways to end a standing order and how they differ, linking the other page's way.
- `causation.md#only-if` says when to pick `thebem blarl` over `thohem blarl` on a command, stating the current reading.
- `restrictors.md`'s *only when / never* section says what makes an `/h/` word an occasion in a plain word, with no circular clause, and its summary uses the same word.
- `npm run -s grammar-rows -- --prose causation.md joins.md already-still-yet.md restrictors.md` says `0 with no verdict` for each, and `npm run -s grammar-rows -- --check` passes.
- `node scripts/parse.mjs --check-lexicon 'yul vowurol.' 'yol huvum vowurol.' 'yol vowurol thebem blarl zalazun vehohel.'` glosses each with no error.

Part 4:

- `stand-in-vowels.md#stand-in-back` and its agent summary say where a `blarth` hinge counts as the probe or `src/parse/scope.ts` shows it.
- `grep -n "contrary" docs/grammar/cheat-sheets/word-reach.md` no longer shows *contrary to* on the text-order row after the block refresh, and `scripts/cheat-sheet-blocks.test.ts` (if present) has a case for it.
- The three row-quoted sentences on `contrary-to.md`, `verb-and-stance-joins.md` and `word-reach.md` are reworded per `doc-style.md`, each with the quote that cites it.
- The lead of `more-turn-words.md` has had a style pass.
- `grep -c "smaller reach wins" docs/grammar/intermediate/word-reach.md` prints 0.
- `stacked-markers.md` line 46 says the number takes no digitless exponent, and the `pending` entry in `src/grammar/numbers/roles.ts` is turned into the row's accepted state or dropped.
- `as-of.md` `#as-of` and `#stance-as-of` have had a style pass, with any row quote of a reworded sentence changed.
- `npm run -s grammar-rows -- --prose stand-in-vowels.md contrary-to.md verb-and-stance-joins.md word-reach.md more-turn-words.md stacked-markers.md as-of.md` says `0 with no verdict` for each, and `npm run -s grammar-rows -- --check` passes.

Part 5:

- `wuhuram` is in the `introduces` of exactly one checkpoint, the one whose page comes first in the reading order.
- `grep -n wubugem docs/grammar/english.md` prints nothing, or a grammar page gives *precisely* for it before a likeness word and the row links that page.
- `grep -n 'when-unsure' docs/grammar/advanced/hooked-joins.md` prints nothing, and line 180 and the agent summary link `/joins#join-endings`.
- `npm run -s grammar-rows -- --prose relations.md hooked-joins.md` says `0 with no verdict` for each.

Every part:

- `npm run verify -- --changed` passes.
- `npm run build` passes.
