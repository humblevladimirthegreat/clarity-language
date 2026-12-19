# forms-role-letter-readers: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 done; decision 1 answered (b), the story cut (`backlog cut`), so its next phase is the cut's final phase.
**Landable cut:** C1: D1's parse, resolver and respeller sites hold through it, with D5, D6 and D7 (`engine-diff --diff` 0 differences, the full verify passing, after C1's commit).

## Work map

The word parser reads every role letter as its code (`Pos`, `RolePart`, `SayPart` and the rest are generated from `form.roleLetter`, each alternative returning the job's code, `src/parse/word-blocks.ts`), so a reader that compares `word.pos`, `family.part` or a row slot's `letters` with a code is row-driven already. The readers left were those that read the **written** letters; C1 moved them. What is left is the glosser writing letters inside words.

- D1 (every site that reads a role letter by its letter reads it through the table; the sites listed): C1 done for the parser, the resolver and the respeller (sites under **Facts**); C2 for the glossers' readers (`gloss-leaf-holder.ts`, `gloss-inverse.ts:77`). Open.
- D2 (every role letter the realizer or a glosser writes inside a word is spelled through the table; the sites listed): C2. Open, waits on decision 1.
- D3 (the drill reports the three sets row-driven, each held-back member named with its row): C3. Open.
- D4 (`src/forms/drill-baseline.json` saved with `--drill --save`, committed alone): C3. Open.
- D5 (`src/parse/word.test.ts` passes with no test changed): holds after C1; each later cluster's check keeps it.
- D6 (`npm run engine-diff -- --diff` gives zero differences): holds after C1; C3 runs it again.
- D7 (`npm run verify -- --changed` passes): holds after C1; each later cluster's check keeps it.

- C1 (D1, D5, D6, D7): landable.
- C2 (D1, D2, D5, D7): landable.
- C3 (D3, D4, D5, D6, D7): landable.

Forecast: 3 phases, as the story's `size` says: phase 1 the map and C1 (done), phase 2 C2 (~85k for the glosser files named below, more as its realize groups name builders), phase 3 C3 and the close. No resize. Decision 1 was answered (b): this story lands at C1, and C2 and C3 go to the cut's rest story.

## Done items that hold

- D5: `src/parse/word.test.ts` passes unchanged (phase 1's `verify --changed` and full verify).
- D6: `npm run engine-diff -- --diff` gives 0 differences after C1 (phase 1).
- D7: `npm run verify -- --changed` passes after C1 (phase 1).

## Closed files

- `src/parse/tokens.ts`
- `src/parse/resolve.ts`
- `src/parse/span-scan.ts`
- `src/parse/tokenize.ts`
- `src/parse/word.ts`
- `src/parse/enforce.ts`
- `src/parse/parse-core.ts`
- `src/parse/ambiguity.ts`
- `src/parse/morph-gloss.ts`
- `src/interpret/read-terms.ts`
- `src/forms/respell.ts`
- `src/forms/respell.test.ts`
- `src/parse/role-letter-readers.test.ts`

## Clusters left

The next phase is the cut's final phase (`conducting.md#cap-cut`): it starts neither cluster below, lands the branch at C1, and writes C2 and C3, with these files and the **Facts**, into the rest story, whose `after` names `forms-words-spelled-once` (decision 1 (b)). That story, the general change, was written in phase 1's rest; under it C2's per-builder recipe is replaced by one spelling step, so the rest story's D2 site list shrinks to what the one step leaves.

1. **C2, the glossers: letters inside words** (D1, D2, D5, D7). Waits on decision 1. After C1, the drill's differences are all `realize`: `parser.JOIN_BY_POS` 1351 of 8034, `parser.STACKED_JOIN_R_POS` 876 of 7973, `parser.WORD_PLURAL_CONSTRUCTIONS` 1691 of 8144, nearly all `gap noSpell`. The glosser's index (`src/parse/gloss-inverse.ts`) builds each candidate word with a part, a seam or an inner role letter written as its code and glosses it under the traded parser, so the gloss the realizer asks for has no form. Groups on `parser.JOIN_BY_POS` before C1's span fixes (count, first text): `slot:newMember` 73 (`zobewom guwathamam.`), `lexReading:sake` 68 (`thudathumum.`), `lexReading:restrictor` 51 (`noRule`, `zazozon hual vozuyel helam henam bl_#22,7.`), `claim` 42 (`zanaxalazun vezuyol.`), `anaphor:pointer` 33 (`zwuzer`), `wordFamily:say` 27 (`hwuvul`), `xFamily:holder` 27 (`theyomazozon`), `shared:scale` 25, `edge:force` 23, `shared:equative` 11, `joinSeries:ua` / `uo` 17, `slot:dependent` 8 (`noParse`), the `th` overlays (`may`, `evidential`, `notional`, `mirative`) about 20, `slot:tag` 6, `hookJob:zone` 5, and groups of 1 to 3. Files:
   - `src/parse/gloss-inverse.ts`: `indexSayForms` 289-302, `indexHookedJoinForms` 260-287, `indexRootForms` 315-334, the `POS` list at 30, and line 77 (`parseWords(surface, tables.wordParser)`: pass `tables.inventory` as the third argument, so a span's front is found as the inventory spells it).
   - `src/parse/gloss-leaf-resume.ts` (`PART_BY_LABEL`), `src/parse/gloss-leaf-holder.ts:23-28` (`form.startsWith("th")`, `form.startsWith("z")`, `holder.slice(1)`: readers by letter of spelled forms), `src/parse/gloss-leaf-lateral.ts:21`, `src/parse/gloss-leaf-ability.ts`, `src/parse/gloss-built.ts`, `src/realize/frames-stance.ts:125` (`word.slice(2)`), `src/realize/words.ts`; the rest from the groups' first texts (`npm run forms -- --drill parser.JOIN_BY_POS --all`, then group `tmp/logs/forms-drill.log` by its `got:` lines).
   - `src/forms/drill.test.ts:229-238` uses `zazozon vowurol. zwuzer vehohel.` as a text that differs four times (a pointer's part written as its code); once C2 spells it, pick another text that still differs, or none when every set is row-driven.
   - Size ~85k for the files named.
2. **C3, the drill and the close** (D3, D4, D5, D6, D7). `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` until each is row-driven; `x` stays held back by `parser.LINKER_ENGLISH` (`dropStart`), already named with its row. Then `npm run forms -- --drill --save` (a full drill), committed alone; `npm run engine-diff -- --diff`; the full verify. Files: `src/forms/drill-baseline.json`, and `src/forms/drill.ts`, `src/forms/drill-sets.ts` only if a held-back member needs naming.

## Open files

none.

## Facts

- **The D1 sites C1 moved:** `joinByPos` (`src/parse/tokens.ts`) keys each join token by the letter's code (`readCode(codeSets("roleLetter"), form, inventory)`); `wholeStem` (`src/parse/resolve.ts`) cuts `spellFront(gl | bl | pos, inventory)` off `word.raw`; `writingSpanEnd`, `scanWordTokens`, `scanChunks` (`src/parse/span-scan.ts`) find a span's front among the inventory's role letters and `gl` / `bl` (`spanFronts`, read from `form.roleLetter` and `form.wordMark.hosted`); `segmentUtterance` (`src/parse/tokenize.ts`) finds a lone role letter against a brace the same way (`loneRoleLetters`); the respeller (`src/forms/respell.ts`) trades the `part` slot by the `pos` map (`slotSpelledAs`) and respells each cite or aside span's front (`textWords(text, fronts)`, `spellSpanFront`, used by `respellText` only, so `respelledWords` and the drill's `forward` see no fronts); the drill's `wordTrade` (`src/forms/drill.ts`) maps each span whole, nested ones too, to its respelling.
- **New signatures:** `writingSpanEnd(text, start, inventory = defaultFormInventory())`, `spanFrontAt(text, i, inventory = defaultFormInventory()): string | undefined`, `scanWordTokens(text, inventory = …)`, `scanChunks(text, inventory = …)`, `segmentUtterance(text, inventory = …)`, `parseWords(input, parser = DEFAULT_WORD_PARSER, inventory = …)` (`src/parse/word.ts`), `enforceSpanClosers(text, inventory)`, `enforceIslandEdges(text, inventory)`, `textWords(text, fronts?: TextWord[])`. Callers with no tables (`src/mind-map/map.ts`, `src/tts/plan.ts`, `src/retie/`, `src/interpret/log.ts`, `src/parse/peel.ts`, `src/parse/inspect.ts`) segment default text and pass none.
- The code table's `roleLetter` part: `codeSets("roleLetter")` is `["form.roleLetter"]`; `spellRole(pos, inventory)` and `spellFront(front, inventory)` (`src/parse/word-codes.ts:116-129`) write a code as the inventory spells it, `spellFront` taking `""`, a role letter, `gl` or `bl`; `readCode(codeSets("roleLetter"), form, inventory)` reads a written letter back to its code.
- `form.roleLetter` jobs and codes (`src/grammar/forms/role-letter.ts`): subject `z`, object `d`, extraNoun `b`, verb `v`, adjective `g`, nextDescriber `w`, adverb `h`, stance `th`, joiner `x`, act `y`. The hosted and left-bound mark `l` is `form.wordMark.hosted` (`HostedMark`), not a role letter.
- The drill's trade for `parser.JOIN_BY_POS` cycles `z→b`, `b→d`, `d→g`, `g→h`, `h→th`, `th→v`, `v→w`, `w→z`, `x` held back; one run of one set with `--all` takes about 2 minutes and writes `tmp/logs/forms-drill.log`. A test of a traded role letter: `movedFormInventory(defaultFormInventory(), "form.roleLetter", new Map([["z", "g"], ["g", "z"]]), name)` with `wordParserFor(traded)` (`src/parse/role-letter-readers.test.ts`).

## Decisions settled

- **Decision 1, letters inside words** (the user's, 2026-12-19, Scope): (b). The story lands at C1; `forms-words-spelled-once` (epic `forms-from-rows.md`, after this story, size 2, no priority) builds the general change from the root-cause idea `surface-words-spelled-once.md`, which it replaces (deleted); the rest story takes C2 and C3 after it. Phase 1's rest ran `npm run backlog -- cut forms-role-letter-readers`.

- **The scanner reads role letters from an inventory parameter that defaults to the default inventory** (autonomous, code shape): `segmentUtterance` and `writingSpanEnd` have callers with no tables, which segment default text; the parse path passes the tables' inventory.
- **The respeller trades the `part` slot by the `pos` map, and a span's front by it too** (autonomous, following the grammar): a part consonant is a role letter (`RolePart`, `SayPart` are `form.roleLetter` members, word-blocks.ts), and a span's role letter is the word's own (spans.md#pos).
