---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 4,
  "after": [],
  "related": [],
  "size": 4,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Tidy the realizer and round-trip code so the variant check passes on `main`, bring the realizer, interpreter and grammar-tables reference pages up to the code, and fix three places where the realizer writes words in an order that changes the reading.

It runs in 3 parts, in this order (1. realizer-round-trip-tidy; 2. meta-doc-realizer-page; 3. realizer-order-occasion-channel). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: realizer-round-trip-tidy

Tidy the realizer and round-trip code (drop a copied `realizeAll`, merge two `besideHost` helpers) and sort the variant ratchet's unsorted rises so `npm run round-trip -- --variants --check` passes on `main` again.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`realizer-reads-rows.md` P1): "`realizeItem` in `scripts/lib/engine-diff-shard.ts` copies the unexported `realizeAll` of `src/round-trip/round-trip.ts`; export it and import it there to drop the copy."
- 2026-12-07 (`realizer-reads-rows.md` P1): "`npm run round-trip -- --variants --check` fails on `main` as it stood at the phase's start: the variant ratchet rose (ok 5690 → 6251; `overlay:evidential:th` 18 → 73, `slot:newMember` 126 → 150, new `slot:listener` 21 and `lexReading:standInNamed` 4) with no change of this plan behind it; sort the rises and lower or accept them (`round-trip -- --variants --lower`)."
- 2026-12-07 (`realizer-reads-rows.md` P3): "`src/realize/terms.ts` and `src/realize/details.ts` each export a `besideHost(id, host, words)` that orders words by a row's `beforeHost` / `afterHost`; one helper in `src/realize/rows.ts` could serve both."

**State at the refill (2026-12-08):**
- `realizeAll` is still private at `src/round-trip/round-trip.ts` line 47; `realizeItem` (`scripts/lib/engine-diff-shard.ts` line 60) still copies it.
- `npm run round-trip -- --variants --check` still fails: ok list 5690 → 6327 (815 new, 178 gone), no listed trip lost, 27 keys rose or are new (among them `overlay:evidential:th` 18 → 73, `slot:newMember` 126 → 150, `shared:scale` 8 → 25, `lexReading:number:th` 9 → 33, `joinSeries:uo` 1 → 13, new `slot:listener` 21 and `lexReading:standInNamed` 4), four keys fell. `src/round-trip/variant-ratchet.json` was last changed 2026-12-02. The trips behind each rise are in `tmp/logs/round-trip-variants-check.log` after a `--check` run.
- `besideHost` is `src/realize/details.ts` line 158 (`(id, host: string, words: readonly string[])`, used at line 193) and `src/realize/terms.ts` line 58 (`(id, host: readonly string[], word: readonly string[])`, used in `terms.ts` line 271 and `terms-list.ts` line 29). The two differ in the host's type.

**The change.**
1. Export `realizeAll` from `src/round-trip/round-trip.ts` and have `realizeItem` call it, deleting the copy; `engine-diff`'s realize record is unchanged.
2. Move one `besideHost` into `src/realize/rows.ts`, taking the host as `readonly string[]` (the details caller wraps its one label), and have `details.ts`, `terms.ts` and `terms-list.ts` import it; delete the other. Use `npm run move-decl` for the move. Output unchanged.
3. Sort the variant ratchet's rises per `docs/meta/realizer.md` *Round trip* (*The ratchet*, the paragraph on risen keys built up unsorted): check out the commit that last changed `src/round-trip/variant-ratchet.json` in a temporary worktree, run `npm run round-trip -- --variants --detail KEY --limit 1000` there and in the main tree for each risen key, and accept each key whose new failures are new variants (coverage) with `npm run round-trip -- --variants --lower --accept KEY … --reason TEXT`. A text that passed then and fails now is a regression: list it in the plan's report as a follow-up rather than fix it here, and accept the key only with a reason naming that regression.

**Files:** `src/round-trip/round-trip.ts`, `scripts/lib/engine-diff-shard.ts`, `src/realize/rows.ts`, `src/realize/details.ts`, `src/realize/terms.ts`, `src/realize/terms-list.ts`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv`.

**Definition of Done:** `npm run round-trip -- --variants --check` exits 0; `npm test -- src/realize` and `npm test -- src/round-trip` pass; `npm run engine-diff -- --diff` shows no change in the `realize` kind; `grep -c 'function besideHost\|const besideHost' src/realize/*.ts` finds one definition; `npm run verify -- --changed` passes.

## Part 2: meta-doc-realizer-page

Make the realizer, interpreter and grammar-tables reference pages agree with the code they describe: five description cells or sentences that lag the code, a *Canonical choices* example that does not parse, and the canonical-choice rows that sit in *Code* where `page-readers` does not read them. No rule or key changes; `review` only because moving the rows makes `page-readers -- --write` refresh the generated read-by blocks of pages under `docs/grammar/`.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 143 says `/ɡ/` and `/w/` asides stay gaps, but the realizer writes them today; line 110 says only an exact cite is written, but approximate cites are written too."
- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 146 gives the key `joinSeries:a` for an asked adverb placed first; the choice is the fill-ask `askedFirst` placement, so the key looks wrong."
- 2026-12-07 (`ageben-spec.md` P1): "`docs/meta/interpreter.md` line 87 says `body:topicMarker` is "a topic set by an `/x/` word", but the code makes it the mention marker before a span topic (`src/interpret/read.ts` 860); an `/x/` topic word rides on a `unit:linker` link with `root` and `ending` (`npm run -s reading -- 'xodozel zalen vowurol.'`)."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`docs/meta/interpreter.md` line ~250 says a channel against `contrary` keeps text order, but the `stance` × `contrary` pair row commutes. Bring the sentence in line with the row."
- 2026-12-06 (`word-rejection-ids.md` P3): "`docs/meta/grammar-tables.md` *Positions and scopes* says two kinds of row are read outside a parse tree's sites; the rows' `wordShape`s, read by the failed-word pass, are a third, and the list does not name them."
- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 114's example, a topic word after a linker (`xavedam xodozel …`), does not parse: the parser takes one `/x/` word per sentence."
- 2026-12-07 (`realizer-reads-rows.md` P4): "`docs/meta/realizer.md` *Code* holds 5 canonical-choice rows (a clause in a role as its stand-in word, a point-back on **-rth**, a grounds link with no word, a carried frame under attitudes, a resume on **-r**) right after the Table/Helper/Key table, where `page-readers` does not read them; they belong in the *Canonical choices* table (moving them changes the read-by blocks, so rerun `page-readers -- --write`)."

**State at the refill (2026-12-08):** the realizer page's lines have moved: the aside row is now line 150 (still "`/ɡ/` and `/w/` asides stay gaps"), the cite row line 117 (still "only an exact cite is written"), the asked-adverb row line 153 (still `joinSeries:a`), and the topic-after-linker row line 121 (*A topic word after any sentence linker and before the body (`xavedam xodozel …`)*, key `unit:linker`); `node scripts/parse.mjs --check-lexicon 'xavedam xodozel zazozon vowurol.'` still fails (*found `xodozel` after `xavedam` … expected EOF*). The *Code* table (from line 239) now has six canonical-choice rows after its six Table/Helper/Key rows: the five the item names and a sixth, *A **-r** resume of a house-cast root with no antecedent as the name's resume* (`anaphor:content`). `interpreter.md` line 87 still reads "a topic set by an `/x/` word". *Positions and scopes* is at `grammar-tables.md` line 171.

**The change.**
1. For each of the first five items, check the claim against the code first (`src/realize/details-aside.ts` and `npm run -s realize -- view '<sentence>'` for asides and cites; `src/realize/` for where the asked-adverb choice files its key, `npm run -s realize -- view` on a sentence with an asked adverb first; `src/interpret/read.ts` near `body:topicMarker` and `npm run -s reading -- 'xodozel zalen vowurol.'`; the `stance` × `contrary` row of `interpreter.md`'s pair table and the sentence near line 250 that contradicts it; the `wordShape` read in the failed-word pass, `wordShapeHit` in `src/parse/word-shape-rows.ts`, called from `src/parse/word.ts`). Then reword the description cell or sentence to say what the code does. Where a check shows the page right and the item wrong, leave the page and say so in the report. Change no key column unless the code files that choice under another key; in that case write the key the code files.
2. Line 121: read the `unit:linker` writer under `src/realize/` (`link-linker.test.ts` shows its cases) to see what it writes for a linker and a topic word. If the code writes the topic word in its own sentence or in place of the linker, reword the row to say that, with an example that parses (check it with `node scripts/parse.mjs --check-lexicon`); if no sentence can hold both, drop the row's claim about a topic word after a linker and keep what the code does. The row states what the code does and adds no rule.
3. Move the six canonical-choice rows out of the *Code* table into the *Canonical choices* table, keeping their text, so the *Code* table holds only its Table/Helper/Key rows.
4. Run `npm run page-readers -- --write` to refresh the read-by blocks the move changes, and commit its output alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).

**Files:** `docs/meta/realizer.md`, `docs/meta/interpreter.md`, `docs/meta/grammar-tables.md`, and the generated read-by blocks `page-readers -- --write` refreshes.

**Definition of Done:** `grep -n 'stay gaps\|only an exact cite is written' docs/meta/realizer.md` and `grep -n 'a topic set by an \`/x/\` word' docs/meta/interpreter.md` print nothing (or the report says why a line stands); `node scripts/parse.mjs --check-lexicon` on line 121's new example prints a gloss, not an error; `grep -n '^| A ' docs/meta/realizer.md` shows no canonical-choice row inside the *Code* section (`npm run -s outline -- docs/meta/realizer.md` gives its range); `npm run page-readers -- --write` leaves no further diff on a second run; `npm run -s lint:anchors` passes; `npm run verify -- --changed` passes.

## Part 3: realizer-order-occasion-channel

Fix three places where the realizer cannot write a sentence the grammar has, or writes its words in an order that changes the reading: a hooked occasion before `hal`, an evidence channel beside an `el` member, and a phase word beside a restrictor.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-02 (`newcomer-rewrite-leftovers.md` P5): "`hal` after an `/h/` word with its `/b/` (`zahelan vozuyel halam blozulul hal.`, more-occasions.md): the parser glosses `h-only-when`, as the reader reads it, but `src/realize/frames-occasion.ts` still says `h-never` (`lexReading:restrictor`, `unit:h`)."
- 2026-12-07 (`who-knows-what.md` P2): "a claim with an `el` phrase does not spell back under an added channel: `zanal thebam blazozon el bubogal.` parses the `el` phrase under `bl-Azozon` (`noSpell`, key `overlay:evidential:th`), and with a hand number between them (`zanal thebam blalazun throdol el bubogal.`) the realizer files `noRule slot:newMember` (`src/realize/frames-stance.ts` 219). So `spellView` declines *The book is in the box* in Alazun's view, the epic's own example. A realizer rule that places the channel before an `el` member would let it spell."
- 2026-12-07 (`bounded-evaluator.md` P1): "the realizer spells `yol huvum vowurol hual.` (`already-still-yet.md#stage-of-change`, a command under *no longer* with a restrictor) as `yol vowurol hual huvum.`, putting `huvum` after the restrictor so that `hual` covers it, and `yol huvum vowurol herulal hal.` fails the same way; `yol huvum vowurol.` round-trips. P1 used that form on the page instead; the realizer's order for a phase word beside a restrictor wants fixing."

**State at the refill (2026-12-08)**, from `npm run -s realize -- view`:
- `zahelan vozuyel halam blozulul hal.` (a `>` block at `docs/grammar/intermediate/more-occasions.md` line 58): the `h-never` half is fixed (`restrictorPieces` now asks `restrictorLeaf` with the occasions, so it writes `h-only-when`), but the trip is now `gap:noRule lexReading:restrictor` *unit:h that is not a plain content word*, raised at `plainWord` (`src/realize/terms.ts` line 234) from `adverb` (line 369) from `restrictorPieces` (`src/realize/frames-occasion.ts` line 47): the occasion `halam blozulul` is a hooked `/h/` word with its `bl-` landmark, and `adverb` takes only a plain content word.
- `zanal thebam blazozon el bubogal.` now parses as `z-book | [th-REPORTED | [bl-Azozon | [at | b-box]]]` and is `gap:noRule slot:newMember` *frame slot:newMember* (raised at `writeFrame`, `src/realize/frames.ts` line 80, from `clauseFrames`, `src/realize/claim.ts` line 172); `zanal thebam blalazun throdol el bubogal.` is still `gap:noRule slot:newMember` *a stance word between two framed nouns*, raised at `stancePlace` (`src/realize/frames-stance.ts` line 219).
- `yol huvum vowurol hual.` is still written `yol vowurol hual huvum.` (`different edge:force`, path `0.order.2.over.family`), and `yol huvum vowurol herulal hal.` as `yol vowurol herulal hal huvum.` the same way.

**The change.**
1. In `restrictorPieces` (`src/realize/frames-occasion.ts` line 34), write an occasion that is a hooked `/h/` word with its landmark as the word and its `bl-` word together (`unit([word, landmarkOf(hosted)])`, as the same function already writes a hooked restrictor), instead of sending it to `adverb`.
2. In `stancePlace` (`src/realize/frames-stance.ts` line 219), place an evidence channel (with or without a hand number) before an `el` member, as `zanal thebam blalazun throdol el bubogal.` writes it, and give the `el` member under a `bl-` channel word a writer for its `slot:newMember` frame so `zanal thebam blazozon el bubogal.` spells. Take the parse as it stands; if the `el` phrase should not sit under `bl-Azozon`, that is a reader question for the planner to report, not to change here.
3. Keep a phase word (`huvum`, the `phasal` frame) before the verb when a restrictor follows the verb, so the restrictor does not come to cover it: find where the phasal frame is placed (`npm run -s outline -- src/realize --exports`; the order is settled with `coversLater`, `src/realize/frames-order.ts`), and write it in its source position when the restrictor is written after the verb.
4. Lower the ratchets for the new `ok` trips (`npm run round-trip -- --lower`, `npm run round-trip -- --variants --lower`).

**Files:** `src/realize/frames-occasion.ts`, `src/realize/frames-stance.ts`, `src/realize/frames-order.ts` (or the phasal frame's writer), their tests under `src/realize/`, `src/round-trip/round-trip-ratchet*`, `src/round-trip/variant-ratchet*`.

**Definition of Done:** `npm run -s realize -- view 'zahelan vozuyel halam blozulul hal.' 'zanal thebam blazozon el bubogal.' 'zanal thebam blalazun throdol el bubogal.' 'yol huvum vowurol hual.' 'yol huvum vowurol herulal hal.'` prints `trip: ok` for each; `npm test -- src/realize` passes with a case for each; `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass after `--lower`; `npm run verify -- --changed` passes.

## Open decisions

1. **The new variant key `lexReading:standInNamed` (4 trips, all `gap:noParse`).** Its trips are new series variants of `stand-in-roles.md` lines 111, 127 and 172 (`daern`, `duern`, `duorn`, `zaern`). The parser glosses the stand-in `daern` and the noun `danumom` alike, as `d-agreement`. The same holds for `duern`/`doduhom` (*decline*) and `duorn`/`dobebum` (*denial*), from `namedContent` in `src/parse/morph-gloss-labels.ts`. So the realizer spells the stand-in as the noun, and the line no longer parses. This breaks `glosses.md#round-trip` (*glosses must never merge two forms*), and `daern` is taught at `stand-in-roles.md:123`. `realizer.md` (*The ratchet*) accepts a new key only when every trip filed under it is `ok`. Until this is settled, `--variants --check` cannot exit 0, and P2's and P3's checks need it at 0.
   - (a) Accept the key now, with a reason that names the 4 `noParse` gaps. This goes against the page's rule for a new key, which weakens the check.
   - (b) Fix the collision as `glosses.md#round-trip` says, in a unit before P2. Either give the stand-in labels their own glosses (for example a `.content` suffix), or reword the three noun senses in the lexicon. Then accept the key under the page's rule, since its other trips are new coverage.
   - (c) Keep the variant corpus from mapping a stand-in's series onto `ae`, `ue` and `uo`. That loses coverage of taught forms.
   - **Recommendation:** (medium) (b), with the stand-in side renamed. It fixes a published gloss that merges two forms, and it touches only closed labels, not the lexicon. Which label the learner sees is the user's choice.

   **User decision (2026-12-08):** accepted: (b), with the stand-in side renamed. Fix the collision in a unit before P2, then accept the key under the page's rule.
