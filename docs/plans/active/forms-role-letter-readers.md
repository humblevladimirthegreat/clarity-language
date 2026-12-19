# forms-role-letter-readers: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

The word parser already reads every role letter as its code (`Pos`, `RolePart`, `SayPart` and the rest are generated from `form.roleLetter`, each alternative returning the job's code, `src/parse/word-blocks.ts`), so a reader that compares `word.pos`, `family.part` or a row slot's `letters` with a code is row-driven already. What is left reads the **written** letters: a table keyed by spelling and looked up by code, a slice of `word.raw` by the code's length, a scanner or a regex that names the letters, and the respeller's word step, which leaves the role-part letters and a span's role letter as written. Measured on `parser.JOIN_BY_POS` (2619 of 8030 texts differ at the start): keying `joinByPos` by code alone brings it to 1574, and trading the respeller's `part` slot with `pos` to 1538 (150 parse, 73 read, 1315 realize), both tried and reverted at preflight.

- D1 (every site that reads a role letter by its letter reads it through the table; the sites listed): C1 for the parser, the interpreter's resolver and the respeller; C2 for the glossers' readers (`gloss-leaf-holder.ts`). Open.
- D2 (every role letter the realizer or a glosser writes inside a word is spelled through the table; the sites listed): C2. Open, waits on decision 1.
- D3 (the drill reports the three sets row-driven, each held-back member named with its row): C3. Open.
- D4 (`src/forms/drill-baseline.json` saved with `--drill --save`, committed alone): C3. Open.
- D5 (`src/parse/word.test.ts` passes with no test changed): every cluster's check. Open.
- D6 (`npm run engine-diff -- --diff` gives zero differences): C3, before the phase's full verify. Open.
- D7 (`npm run verify -- --changed` passes): every cluster's check. Open.

- C1 (D1, D5, D7): landable.
- C2 (D1, D2, D5, D7): landable.
- C3 (D3, D4, D5, D6, D7): landable.

Forecast: 3 phases, as the story's `size` says: phase 1 the map and C1 (~38k by `outline --cluster`), phase 2 C2 (~85k for the glosser files named below, more as its realize groups name builders), phase 3 C3 and the close (two drill runs of about 2 minutes each, `engine-diff`, the full verify). No resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the parse readers and the respeller** (D1, D5, D7). Size ~38k.
   - `src/parse/tokens.ts:458-467`: `joinByPos` keys each join token by its member's spelling in the inventory, but `classifyTokenBranch` (line 553) looks it up by `word.pos`, the code. Key it by code: under the trade this alone moves 1045 texts (`joinlessRun`, `leftFence`, `SentenceParseError`, `blNoHost`, `shortReplyNoSentence`, `joinDetail`).
   - `src/parse/resolve.ts:227-242` (`wholeStem`): cuts `word.pos` (or `gl` / `bl`) off `word.raw` as a code, so a traded word keeps its written letter in its stem and a whole-stem resume finds no antecedent (the 49 to 73 `read` differences, `bodozer -> godozel` lost). Cut the front as the inventory spells it (`spellFront`).
   - `src/parse/span-scan.ts:6, 144-160` (`POS`, `writingSpanEnd`) and `src/parse/tokenize.ts:45, 48, 64, 94, 127` (`ROLE_LETTER`, `segmentUtterance`): a span's role letter and a role letter against an island brace are found by a letter set. Read them from the inventory's `form.roleLetter` (and its hosted mark), the inventory a parameter defaulting to the default one, since `segmentUtterance` and `writingSpanEnd` have callers with no tables (`src/mind-map/map.ts`, `src/tts/plan.ts`, `src/retie/`, `src/interpret/log.ts`, `src/parse/peel.ts`, `src/parse/enforce.ts`, `src/parse/ambiguity.ts`).
   - `src/forms/respell.ts:50-52` (`slotSpelledAs`): the `part` slot (a role pointer's, role compound's or say word's part consonant, `src/forms/parts.ts`) is a role letter, so the `pos` map trades it; without it the respelled text keeps `z` in `gwozeduyol`, which the traded parser reads as another part, and a say word's `v` is no `SayPart` (`WordParseError`, `hwuvom` → `thwuvom`).
   - `src/forms/respell.ts:139-187` (`spanWords`, `textWords`): a cite, aside or mention span's own role letter (`d[` in `d[abezum]`, `th(`) is never respelled, and line 141 names the letters in a regex. Respell the span's front by the `pos` map and find it by the inventory's role letters. This is the last parse group under the trade (`accept` with `b-CITE`, `spanSlot`, `glNoNoun`, `pointerUnbound` after a span).
   - Tests: `src/forms/respell.test.ts` (a part letter and a span front respelled), `src/parse/word-codes.test.ts` or a new test beside `tokens.ts` for a traded `joinByPos`.
2. **C2, the glossers and the realizer: letters inside words** (D1, D2, D5, D7). Waits on decision 1. After C1, `parser.JOIN_BY_POS` has 1315 `realize` differences, nearly all `gap noSpell`: the glosser's index (`src/parse/gloss-inverse.ts`) builds each candidate word with a role letter, a part or a seam written as its code and glosses it under the traded parser, so the gloss the realizer asks for has no form. Groups (count, first text): `slot:newMember` 73 (`zobewom guwathamam.`), `lexReading:sake` 68 (`thudathumum.`), `lexReading:restrictor` 51 (`noRule`), `claim` 42 (`zanaxalazun vezuyol.`), `anaphor:pointer` 33 (`zwuzer`), `wordFamily:say` 27 (`hwuvul`), `xFamily:holder` 27 (`theyomazozon`), `shared:scale` 25, `edge:force` 23, `shared:equative` 11, `joinSeries:ua` / `uo` 17, `slot:dependent` 8 (`noParse`), the `th` overlays (`may`, `evidential`, `notional`, `mirative`) about 20, `slot:tag` 6, `hookJob:zone` 5, and groups of 1 to 3. Files known: `src/parse/gloss-inverse.ts` (`indexSayForms` 289-302, `indexHookedJoinForms` 260-287, `indexRootForms` 315-334, the `POS` list at 30 and the front regexes at 203, 330, 423), `src/parse/gloss-leaf-resume.ts` (`PART_BY_LABEL`), `src/parse/gloss-leaf-holder.ts:23-28` (`form.startsWith("th")`, `form.startsWith("z")`, `holder.slice(1)`: readers by letter of spelled forms), `src/parse/gloss-leaf-lateral.ts:21`, `src/parse/gloss-leaf-ability.ts`, `src/parse/gloss-built.ts`, `src/realize/frames-stance.ts:125` (`word.slice(2)`), `src/realize/words.ts`; the rest from the groups' first texts once C1 lands. Size ~85k for these files.
3. **C3, the drill and the close** (D3, D4, D5, D6, D7). `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` until each is row-driven; `x` stays held back by `parser.LINKER_ENGLISH` (`dropStart`), already named with its row. Then `npm run forms -- --drill --save` (a full drill), committed alone; `npm run engine-diff -- --diff`; the full verify. Files: `src/forms/drill-baseline.json`, and `src/forms/drill-sets.ts` / `src/forms/drill.ts` only if a held-back member needs naming.

## Open files

none.

## Facts

- The code table's `roleLetter` part: `codeSets("roleLetter")` is `["form.roleLetter"]`; `spellRole(pos, inventory)` and `spellFront(front, inventory)` (`src/parse/word-codes.ts:116-129`) write a code as the inventory spells it, `spellFront` taking `""`, a role letter, `gl` or `bl`; `readCode(codeSets("roleLetter"), form, inventory)` reads a written letter back to its code.
- `form.roleLetter` jobs and codes (`src/grammar/forms/role-letter.ts`): subject `z`, object `d`, extraNoun `b`, verb `v`, adjective `g`, nextDescriber `w`, adverb `h`, stance `th`, joiner `x`, act `y`. The hosted and left-bound mark `l` is `form.wordMark.hosted` (`HostedMark`), not a role letter.
- The drill's trade for `parser.JOIN_BY_POS` cycles `z→b`, `b→d`, `d→g`, `g→h`, `h→th`, `th→v`, `v→w`, `w→z`, `x` held back; one run of one set with `--all` takes about 2 minutes and writes `tmp/logs/forms-drill.log`.
- A probe of traded parses: `tmp/scratch/probe-drill.ts SET FILE` (one default text a line) prints each respelled text and its parse or rejection with the throwing frames; `tmp/scratch/groups.py LOG [STAGE] [N]` groups a drill log's differences. Both are scratch, untracked.
- The approach check is decision 1.

## Decisions settled

- **The scanner reads role letters from an inventory parameter that defaults to the default inventory** (autonomous, code shape): `segmentUtterance` and `writingSpanEnd` have callers with no tables, which segment default text; the parse path passes the tables' inventory.
- **The respeller trades the `part` slot by the `pos` map, and a span's front by it too** (autonomous, following the grammar): a part consonant is a role letter (`RolePart`, `SayPart` are `form.roleLetter` members, word-blocks.ts), and a span's role letter is the word's own (spans.md#pos).

## Decisions for the user

1. **Letters inside words: case by case, or one place that spells a built word.** The approach check (`conducting.md#approach-check`) at preflight. C2's work is the recipe `forms-code-table`, `forms-word-drill` and `forms-role-letters` each made once per part: a builder that writes a word from codes calls `spellCode` / `spellFront` for each part a trade can move. Done so far: endings, hooks, pronouns, act words, the front role letter (about 30 builders over 17 files). Left: the role-part letters of say words, pointers and role compounds, the seam `th` of sake, lateral and holder words, the `th` overlays, in `src/parse/gloss-inverse.ts` and about ten `gloss-leaf-*` and `src/realize/` files, about 1315 drill texts in some 30 gap groups. The general change is the root-cause idea `surface-words-spelled-once.md`: the glosser's index builds and glosses every candidate in codes under the default tables, and one step respells each form under the tables' inventory (the respeller's word step, `src/forms/respell.ts`, with a respeller inventory derived from the `FormInventory` by the code table's parts, which no browser-safe function builds today: `mapInventory`, `src/forms/map.ts`, needs a corpus-measured map). Case by case is about one phase (C2) and leaves the next traded part to the same recipe; the general change is a story of about two phases, after which no builder spells a part.
   - (a) carry on case by case: C2 spells each letter at its builder, as the stories before it did.
   - (b) stop for the general change: cut this story at C1 (`npm run backlog -- cut forms-role-letter-readers`), write the general change as a story from `surface-words-spelled-once.md`, and let a new story take C2 and C3 after it.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). C2 is the fourth round of one recipe, and the epic's goal (`forms-from-rows.md#goals`: a spelling move is a data edit) is met only when a new part needs no builder edit; C1 is landable and needed under either answer. (a) stays defensible: it is smaller now, and the general change still needs a browser-safe inventory map that does not exist yet.
