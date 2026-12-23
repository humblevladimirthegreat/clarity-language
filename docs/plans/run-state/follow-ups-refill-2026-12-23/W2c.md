# W2c.md: the forms layer, grammar rows and the Inspect page (follow-ups-refill-2026-12-23)

## Groups

### Role names left as letters in the parser

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** every open story that edits the engine, so it is best built alone: its rename touches about 60 files under `src/`. **Areas:** engine, tooling. **Effort:** `high`.

- 2026-12-22 (`forms-job-role-letters-rows`, phase 1, leaf C2): the noun-phrase rule names are now built from the role's job (`subjectCoord`, `objectCoordPart`, ids such as `sentence.unit.subjectCoord`), but the hand-written rule names and unit kinds `gCoord`, `hCoord`, `gCoordPart`, `hCoordPart`, `gJoinClose`, `hJoinClose`, `vJoinClose`, `gPackage` (about 60 files under `src/parse/grammar/`, `src/grammar/`, `src/realize/`) still spell a role letter, with the row ids that name them (`sentence.unit.hCoord`, `sentence.gPackage.*`); a trade does not move them, but the two spellings now sit side by side.

**State at the refill:**

- Item 21 holds: `gCoord` stands in 37 files, `hCoord` 18, `gCoordPart` 13, `hCoordPart` 11, `gJoinClose` 14, `hJoinClose` 8, `vJoinClose` 11, `gPackage` 36 (under `src/`, `scripts/`, `docs/`, `data/`, generated files aside, `docs/plans/` and `docs/backlog/` included). They are declared at `src/parse/sentence-grammar.ts:132-150` and built in `src/parse/grammar/modifier-rules.ts:41-257`, `unit-rules.ts:240-249`, `vp-rules.ts:94-188` and `package-rules.ts:84-149`. The noun twins are already `subjectCoord` and `objectCoord`. Sibling rules carry the letter too (`gCoordLead`, `gSingleClosed`, `gLoneOpen`, `gListItem`, `hSingle`, `hGrounds`, `gJoinCloseRespectively`, …). The names show in row ids on pages (`sentence.vJoinClose.W`, `sentence.turnWord.gPackage`), in `src/grammar/agent-rulings.tsv`, and in `data/job-frequency.csv:176` (`unit:gCoord`).

**The change.**

`docs/meta/grammar-tables.md#code-table` settles the names: the grammar rows, the reader, the solver's atoms and *every id or key name that job*.

1. Rename the rules, CST labels and unit kinds by role job: a leading `g` becomes `adjective`, `h` `adverb`, `v` `verb` (`gCoord` → `adjectiveCoord`, `hCoordPart` → `adverbCoordPart`, `vJoinClose` → `verbJoinClose`, `gPackage` → `adjectivePackage`). Take the siblings with it, so no two spellings sit side by side again: first list every `public g…!`, `h…!` and `v…!` `ParserRule` of `src/parse/sentence-grammar.ts` with every `LABEL:` string of `src/parse/grammar/`, write the map from that list, and check that no new name is already used. Leave `vp…` and `np…` rules and the token names (`JoinZ`, `JoinH`, `.W`, `.H`), which are no part of the item. Apply the map with a script in `tmp/scratch/` that replaces whole identifiers only (`\bname\b`), over `src/`, `scripts/` and `data/job-frequency.csv`; skip `docs/backlog/` and `docs/plans/`, which are history.
2. On the pages, the ids stand in generated grammar-rows blocks, refreshed after the merge. Check with `grep -rlE '\b(g|h|v)(Coord|CoordPart|JoinClose|Package)\b' docs/grammar docs/meta` that none is left outside a block.

**Files:** `src/parse/sentence-grammar.ts`, `src/parse/grammar/unit-rules.ts`, `src/parse/grammar/modifier-rules.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/grammar/vp-rules.ts`, `src/parse/ast-walk.ts`, `src/parse/construction-trace.ts`, `src/parse/types.ts`, `src/parse/gloss-structure.ts`, `src/parse/resolve-pointers.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/verbless.ts`, `src/parse/hook-jobs.ts`, `src/parse/resolve.ts`, `src/parse/sentence-build.ts`, `src/parse/parse.test.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/enforce-count.test.ts`, `src/parse/sentence-parser.test.ts`, `src/parse/construction-registry.test.ts`, `src/parse/slot-match.test.ts`, `src/realize/terms.ts`, `src/realize/terms-thing.ts`, `src/realize/terms-thing.test.ts`, `src/realize/claim.ts`, `src/realize/details-adverb.ts`, `src/realize/details-relation.ts`, `src/realize/acts.ts`, `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/interpret/read.test.ts`, `src/interpret/classes.ts`, `src/interpret/normalize.ts`, `src/interpret/reply-clause.ts`, `src/interpret/reply-record.ts`, `src/interpret/actions.ts`, `src/interpret/standing-orders.ts`, `src/grammar/types.ts`, `src/grammar/fill-ask.ts`, `src/grammar/agent-rulings.tsv`, `src/grammar/fixtures/expand-rows.jsonl`, `src/grammar/joins/lists.ts`, `src/grammar/joins/structure.ts`, `src/grammar/joins/relations.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/relations/core.ts`, `src/grammar/spans/islands.ts`, `src/grammar/feelings/core.ts`, `src/grammar/speech/turns.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/predication/core.ts`, `src/grammar-check/bnf.ts`, `scripts/grammar-check.ts`, `scripts/lib/lexicon-review-subjects.ts`, `scripts/lib/lexicon-review.test.ts`, `data/job-frequency.csv`, `data/lexicon-review/gold.jsonl`, and any file under `src/` that only a sibling rule's name reaches

**Proof:**

- `npm test -- src/parse/construction-registry.test.ts`
- `npm run engine-diff -- --diff`: differences only in construction ids and unit kinds of the map; no reading, gloss or rejection
- `npm run round-trip -- --check`

### Role letters in stored keys and a count key

- **Kind:** `other`. **Tier:** `review` (edits `data/`). **Cloud:** safe. **After:** none. **Areas:** engine, tooling. **Effort:** `medium`.

- 2026-12-22 (`forms-job-role-letters-rows`, phase 1, leaf C2): two internal keys are still built from a role's code letters with `roleCode`: `placeKey` in `src/interpret/actions.ts:150` and the step fingerprint in `src/interpret/standing-orders.ts:173`; and the lexicon review's keys in `scripts/lib/lexicon-review-subjects.ts:124` (`#concrete.v`, held in `data/lexicon-review/gold.jsonl`).
- 2026-12-22 (`forms-job-role-letters-rows`, phase 1, leaf C1): the count key `perLetter` of `COUNT_KEYS` (`src/grammar/types.ts:432`) now counts by role, so its name no longer says what it counts.

**State at the refill:**

- Item 22 holds in part: `roleCode` is gone, but the three keys still hold the letter, now through `memberText("form.roleLetter", …)`: `placeKey` (`src/interpret/actions.ts:154`), `referentsOf` (`src/interpret/standing-orders.ts:174`) and `roleSubjects` (`scripts/lib/lexicon-review-subjects.ts:124`). The first two are made and compared in one process, so no trade breaks them. The third is stored: 34 `role-english` lines of `data/lexicon-review/gold.jsonl` end in a letter (27 `v`, 3 `w`, 3 `h`, 1 `z`), and a committed trade of role letters would lose or cross their labels.
- Item 23 holds: `COUNT_KEYS` is at `src/grammar/types.ts:446`, and `countKey` (`src/parse/enforce-rows.ts:638`) gives `unitWord(unit)?.pos`, the role of a unit's own word, where `perRole` gives the unit's phrase role.

**The change.**

`docs/meta/grammar-tables.md#code-table` settles the names: the grammar rows, the reader, the solver's atoms and *every id or key name that job*.

1. In `src/interpret/actions.ts:154`, make `placeKey` return `place.role` for a role. Its gap text at line 328 (*the calls give the z role two kinds*) shows the key, so keep that text as it is with a `placeText` that spells the role as today.
2. In `src/interpret/standing-orders.ts:174`, write `${n.path}:${role}=${to}`.
3. In `scripts/lib/lexicon-review-subjects.ts:124`, end `key` in the job (`#concrete.verb`); `label` on the next line is what a person reads and keeps the letter. In the same commit, rewrite the 34 `role-english` keys of `data/lexicon-review/gold.jsonl` with a scratch script (`v` → `verb`, `w` → `nextDescriber`, `h` → `adverb`, `z` → `subject`), changing no label.
4. Rename the count key `perLetter` to `perWordRole` in `COUNT_KEYS` and its comment (`src/grammar/types.ts:445`), `countKey` and the doc comment of `enforceCount` (`src/parse/enforce-rows.ts`), the two rows (`src/grammar/joins/lists.ts:737`, `src/grammar/joins/verbs.ts:182`), `src/parse/enforce-count.test.ts` and the fixture. `perWordRole` says what sets it apart from `perRole`: the word's own role, not the phrase's.

**Files:** `src/interpret/actions.ts`, `src/interpret/standing-orders.ts`, `scripts/lib/lexicon-review-subjects.ts`, `scripts/lib/lexicon-review.test.ts`, `data/lexicon-review/gold.jsonl`, `src/grammar/types.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-count.test.ts`, `src/grammar/joins/lists.ts`, `src/grammar/joins/verbs.ts`

**Written by a tool:** the golden `src/grammar/fixtures/expand-rows.jsonl`

**Proof:**

- `npm test -- src/parse/enforce-count.test.ts src/interpret/actions.test.ts src/interpret/standing-orders.test.ts scripts/lib/lexicon-review.test.ts`, with a case in the last that a `role` subject's key ends in its job
- `git diff data/lexicon-review/gold.jsonl` changes 34 lines, each only in `key`
- `npm run engine-diff -- --diff` shows no difference
- `npm run round-trip -- --check`

### Row slots, the three-letter root and verdict lines

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** `forms-no-copied-tables`, `forms-subsets-as-job-lists` (they edit `src/grammar/render.ts` and `src/grammar/check.ts`, which read a slot's root). **Areas:** language, engine, tooling. **Effort:** `high`.

- 2026-12-22 (phase 7 of forms-opaque-codes.md): a three-letter root on **-m** with a stacked hook reads as a hook compound: `zazozon vabamuel.` glosses `v-preparation-traverse`, where D-50 (`design-decisions.md`) and hook-compounds.md#hook-compounds say a three-letter root never fuses, and the row `reserved.hookCompound.threeLetterRoot` rejects its **-l** twin `vanalul`. The word grammar's `splitHookCompound` (`src/forms/word.peggy`) or `parseHookCompoundCite` in `src/forms/hook-compounds.ts` should refuse it, with `vabamuel` added to that row's spellings.
- 2026-12-23 (`summaries-rehome-intermediate-2`, phase 1): `addVerdicts` (`src/grammar/add-verdicts.ts:118`) finds a row by its `id` alone, so a `cite` line for an id that two rows of a file share (`overlay.may.stance` in `src/grammar/knowing/may.ts`, the set row and its `thomam` row) is written to both, and only the higher count (*107 cite(s)* for 106 lines) shows it. Write it to the row that already cites the anchor when just one does, else refuse the line and name the rows.
- 2026-12-23 (`forms-composed-members`, phase 5): seven row slots name a pronoun by its root's letters, not by its job: `root: "ale"` in `src/grammar/topic.ts` (`resolve.topic.bound` and two more), `eye` in `src/grammar/pronouns/resume.ts` (the generic pronoun takes no `-x`), and `["uwe", "awa", "aya"]` in `src/grammar/roles/core.ts` (`roleCompoundStem`) and `src/grammar/predication/reach.ts` (`reserved.labelReachStem`). A lexicon retie respells them, but a pronoun moved to another root in `data/closed-words.csv` leaves them on the old one, with no check that says so: with `topic` and `generic` traded there, `zalenx` parses. Give a slot a value that names the root of a pronoun's job (`pronounRoot`, `src/parse/pronoun-parts.ts`), for `root`, `leftRoots` and `rightRoots`, and use it in the seven.

**State at the refill:**

- Item 48 holds: `node scripts/parse.mjs` glosses `zazozon vabamuel.` as `v-preparation-traverse` and refuses `zazozon vanalul.` with the row's advice. The **-l** twins read as compounds too (`vabaluel` is `v-backpack-traverse`), so the gap is every stacked hook on a three-letter root, not only **-m**. `splitHookCompound` (`src/forms/word.peggy:196-209`) asks for `leftRoot.length < 3` where `parseHookCompoundCite` (`src/forms/hook-compounds.ts:103`) already asks for five letters. With that one test changed in memory, `vabamuel`, `vabaluel`, `vabamaol` and `zanamaomx` are no word, and `vowurolul`, `vowuroluel`, `vowurolaomx`, `vanalul` and `vabamul` read as before. No page, row or data file holds such a word; the one use is the sample `abamuel` in `src/forms/word-shape-fns.ts:131`.
- Item 48, one point the item leaves out: the row `reserved.hookCompound.threeLetterRoot` (`src/grammar/hooks/joined.ts:16`) has `wordShapeMiss`, so it is laid only over a word that parses and misses the lexicon. Once `vabamuel` is no word, that row gives it no advice.
- Item 53 holds: `addVerdicts` (`src/grammar/add-verdicts.ts:55`, the row lookup in `visit`) writes the wanted cites into each object whose id matches. `overlay.may.stance` (`src/grammar/knowing/may.ts:13` and `:44`) is the only id two rows of one file with cites share today.
- Item 66 holds: `root: "ale"` at `src/grammar/topic.ts:19`, `:165` and `:166`; `eye` at `src/grammar/pronouns/resume.ts:329` (`root`) and `:330` (`rightRoots`); `["uwe", "awa", "aya"]` at `src/grammar/roles/core.ts:341` (`rightRoots`) and `src/grammar/predication/reach.ts:345` (`leftRoots`). `leftRoots` at `roles/core.ts:420` names eight content roots, no pronoun, and stays.

**The change.**

1. In `src/forms/word.peggy:205`, replace `leftRoot.length < 3` with `leftRoot.length !== 5`, as D-50 and hook-compounds.md#hook-compounds say (*the left word is always a five-letter root*). Run `npm run generate:word`.
2. In `src/forms/word-shape-fns.ts:131`, replace the sample `abamuel` with `erulamuel`.
3. In `src/grammar/hooks/joined.ts`, after `reserved.hookCompound.threeLetterRoot`, add a row `reserved.hookCompound.threeLetterRootStackedHook`: same `status`, `decision`, `site`, `cite` and `advice`, the same `wordShape` with `jobs` on its `HOOK` part (`on`, `over`, `using`, `by`, `toward`, `inTheDirectionOf`, `outOf`, `outFromAmong`, `through`, `byWayOf`, `against`, `contraryTo`), `noWord: true`, no `wordShapeMiss`, and `reject: ["zazozon vabamuel.", "zazozon vabaluel."]`. A second row, because the first cannot drop `wordShapeMiss` (its shape also lies over real words such as `vanalul`'s five-letter reading) and a word that is no word at all never sees a miss row. No new decision: D-50 already closes the shape. Add the row's line beside D-50's in `docs/meta/unassigned-reserved.md:198`.
4. In `src/grammar/add-verdicts.ts`, before `visit` writes, collect the row objects of each wanted id. With one, write as today. With several, write a cite to the one row that already holds a cite with the same anchor when exactly one does; else throw, naming the file, the id and each row's line, and write nothing. Count each cite once.
5. In `src/grammar/types.ts`, let `Slot.root` and the items of `Slot.leftRoots` and `Slot.rightRoots` also be `{ pronoun: ClosedPronounJob }`. Resolve it with `pronounRoot` (`src/parse/pronoun-parts.ts`) when a slot is read, not when a row is loaded, since `pronounRoot` follows the lexicon being read: in `src/parse/slot-match.ts` at `memberRootJob` (:153), `rootMatches` (:236), :247, :274 and :275. In `src/grammar/render.ts:121`, `:137`, `:138`, `:342` and `:351`, print the pronoun's root, so the page blocks do not change. `src/grammar/check.ts:365-407` and `src/grammar/expand.ts` compare `root` only beside a `set`, which a pronoun slot never has: make the checker fail a slot with both.
6. Use it in the seven slots: `topic` for `ale`, `generic` for `eye`, and `speaker`, `listener`, `youAndMe` for `uwe`, `awa`, `aya`.

**Files:** `src/forms/word.peggy`, `src/forms/word-shape-fns.ts`, `src/forms/word-shape-rows.test.ts`, `src/forms/word.test.ts`, `src/grammar/hooks/joined.ts`, `docs/meta/unassigned-reserved.md`, `src/grammar/add-verdicts.ts`, `src/grammar/add-verdicts.test.ts`, `src/grammar/types.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/topic.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/roles/core.ts`, `src/grammar/predication/reach.ts`

**Written by a tool:** `src/generated/word-parser.js`, the golden `src/grammar/fixtures/expand-rows.jsonl`, the generated rows block of `docs/grammar/advanced/hook-compounds.md`

**Proof:**

- `npm test -- src/forms/word.test.ts` with `vabamuel` and `vabaluel` refused and `vowuroluel` read as a compound; `npm test -- src/forms/word-shape-rows.test.ts` with `wordShapeHit("vabamuel")` giving the new row
- `node scripts/parse.mjs 'zazozon vabamuel.'` prints an error with *A three-letter root takes the free hook as its own word*
- `npm test -- src/grammar/add-verdicts.test.ts` with three cases on a file whose two rows share an id: one row cites the anchor, neither does, both do
- `npm test -- src/parse/slot-match.test.ts` with a test that trades `topic` and `generic` in the closed pronouns and shows that `zalenx` is refused as the generic pronoun is
- `npm run engine-diff -- --diff`: only the new row and its two rejects; no doc example or other witness moves
- `npm run round-trip -- --check`
- `npm run forms -- --drill --compare`: `src/forms/drill-baseline.json` changes in nothing but text counts (the word grammar is a boundary file, so the merge runs it too)

### Spellings the English helper and the game write by hand

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none (`wizard-quest-models`, which edited `src/game/`, is done). **Areas:** engine, learner. **Effort:** `medium`.

- 2026-12-22 (`forms-trade-retie-gaps`, phase 1, leaf C2): under a trade of the `named` ending a name gloss label follows the spelling (`Azozol`), but the English names of the house cast still append a literal `n` (`namedEnglish` in `src/closed-roots.ts:166`, `src/learner-name.ts:23`, `src/interpret/reply.ts:258`), and `src/game/generate.ts:149` calls `leaf("", nameRoot, "n")`; check whether the game's `n` is the code (fine) or a spelling, and whether English prose that names a house-cast person should follow a trade at all.
- 2026-12-22 (`forms-job-role-letters-close`, phase 1, leaf C3): `illustration` in `src/english-helper/llm-prompt.ts:312` tests `s.word.startsWith(s.role + s.form)`, but an adjective's `s.role` may be the IPA `ɡ` while its word starts with `g`, so the prompt's worked example skips adjectives (found by reading, not run).

**State at the refill:**

- Item 11 holds, and splits in two. The game's `n` is a spelling, not a code: `voice.leaf(front, root, ending)` (`src/game/voice.ts:99`) joins the letters into a word and parses it with the tables' word parser. So are the `l` and `r` it is given (`src/game/generate.ts:102-106`, `:109`, `:146`, `:160`). `expandGloss` in `src/game/quests.ts:18` also puts `namedEnglish` into a **gloss**, where a trade of the `named` ending needs the spelled label.
- Item 11, the English: no change. `scripts/lib/retie-forms.test.ts:28` holds that a trade respells the morph line (`z-Azozol`) and leaves the English *Azozon walks.*, so the literal `n` of `namedEnglish` (`src/closed-roots.ts:174`) agrees with the prose the retie leaves. Its callers in `src/learner-name.ts:23`, `src/interpret/reply.ts:297`, `src/interpret/translate-say.ts:398` and `src/game/generate.ts:96` write English.
- Item 27 holds: `node scripts/english-helper.mjs --llm-prompt --examples 0 'red/adj'` suggests `gerulol`, and its *Each word of a sentence* line has no worked example, where `'A red dog.'` shows `zodozel`. `shownRole` (`src/english-helper/detectors.ts:73`) gives the IPA `ɡ`, and `illustration` (`src/english-helper/llm-prompt.ts:309-318`) tests the word against it.

**The change.**

1. In `src/game/voice.ts`, type `leaf`'s third parameter as `Ending` (`src/parse/types.ts`) and spell it with `memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, tables.inventory)`. In `src/game/generate.ts`, pass `ENDING.named`, `ENDING.resume` and `ENDING.concrete` for `"n"`, `"r"` and `"l"`.
2. In `src/game/quests.ts:18`, write the name with `nameLabel` (`src/forms/name-labels.ts`) under the inventory of the tables at hand, or the default one with a `// default inventory:` marker where none reaches it.
3. At `namedEnglish` (`src/closed-roots.ts:173`), say in its doc comment that it is the English name, which a trade of the `named` ending leaves, and that a gloss takes `nameLabel`.
4. Beside `shownRole` in `src/english-helper/detectors.ts:73`, add its inverse `writtenRole(shown)` (`ɡ` → `g`). In `illustration`, take `const letter = writtenRole(s.role)` once, and use it in the test, the slice and the printed `` role letter `g` ``, since the prompt's own list of role letters writes `g`.

**Files:** `src/game/voice.ts`, `src/game/generate.ts`, `src/game/quests.ts`, `src/closed-roots.ts`, `src/english-helper/detectors.ts`, `src/english-helper/llm-prompt.ts`, `src/english-helper/llm-prompt.test.ts`

**Proof:**

- `npm test -- src/english-helper/llm-prompt.test.ts` with a case on `red/adj` whose prompt holds `` `gerulol` = role letter `g` + root `erulo` ``
- `npm test -- src/game/engine.test.ts`, unchanged answers
- `npm run typecheck`, which fails a letter given to `leaf`

### Vowel tags of pointers, abilities, bids and say words

- **Kind:** `grammar`. **Tier:** `review`. **Cloud:** safe. **After:** none; `stance-word-b-jobs` and `permission-tool-word-roots` edit the prose of some of these pages, and a tag clashes with it only on a shared line. It should land before `forms-tree-trade-trial`, which respells fragments by their tags. **Areas:** language. **Effort:** `high` (as `fragment-tags-same-form-pass`, the same reading, ran).

- 2026-12-22 (`fragment-tags-same-form-pass`, phase 1, leaf R7; turned round by `forms-vowel-series-codes`): the stage pages tag the vowel of a role pointer, an ability word and a say word's answer `form.letter.*`, where the word grammar now reads a member of `form.vowelSeries` (`RolePointer.1`, `AbilityCompound.1` and the say words' rows in `src/grammar/shape-rows.ts`), as `docs/grammar/terminology.md:523` and `:927` and `docs/grammar/claritish/can-and-cant.md:32` already tag it. A retie after a respelling of the vowel series would leave those fragments as they are. Find them by reading each `form.letter.openVowel`, `frontVowel`, `backVowel` and `closeVowel` tag in its sentence, and correct them with `npm run forms -- --tag-fragments --apply FILE` (`SPAN#N`). A conversation-length bid's vowel is read by `AbilityCompound.1` too, so check its tags with them.

**State at the refill:**

- Item 33 holds: 375 tags on 27 pages name a vowel of `form.letter`: 45 in a sequence after the compound seam (`` `xa`{data-form=form.wordMark.compoundSeam+form.letter.openVowel} ``) and 330 alone. The 45 are all wrong, since only an ability or a bid puts a vowel right after that seam. The word grammar reads these vowels from `form.vowelSeries` (`SeamVowel.1`, `RolePointer.1`, `AbilityCompound.1`, `src/grammar/shape-rows.ts`).
- Pages, by tags after a seam + alone. **Pointers, abilities, bids and say words, so nearly all wrong:** `beginner/pronouns` 0+57, `intermediate/conversation-length` 1+39, `beginner/can-and-cant` 21+16, `intermediate/permission-consent` 0+35, `intermediate/compound-families` 0+8, `cheat-sheets/why-allowed` 0+8, `intermediate/contrary-to` 0+4, `intermediate/word-reach` 0+4, `cheat-sheets/roles` 0+4, `beginner/intention` 4+0, `intermediate/try` 4+0, `cheat-sheets/knowing-intending` 4+0, `say-amounts` 3+0, `advanced/stance-bars` 2+0, `beginner/review` 2+0, `intermediate/role-parts` 0+1. **Mixed, read each:** `cheat-sheets/vowels` 4+44 (some rows are roots' letters), `beginner/joins` 0+12 (`joins.md:171` and `:411` name a root's tail and are right), `cheat-sheets/word-shape-clause` 0+8, `cheat-sheets/people-pointing` 0+6, `say-people-places` 0+2, `beginner/label-seams` 0+2. **Letters of a root or a code, so expected right:** `beginner/root-tails` 0+61, `advanced/tail-suffixes` 0+11, `intermediate/number-markers` 0+4, `intermediate/phonotactics` 0+3, `cheat-sheets/sounds-spelling` 0+1.
- `npm run forms -- --tag-fragments --worklist` does not list them: it prints 89 other tags on four other pages, which another item covers. Another 36 tags hold a letter's vowel after another letter (`wu`, `ye`) on `beginner/root-tails`, `advanced/tail-suffixes`, `beginner/compounds` and `beginner/review`: they spell a root's tail and are expected right.

**The change.**

1. Print the lines with a scratch script over `docs/grammar/**/*.md` that finds each `` `…`{data-form=…form.letter.(open|front|back|close)Vowel…} ``, with its page, line, span and place on the line among fragments of that span.
2. Read each in its sentence. Where the vowel is a role pointer's, an ability's, a bid's or a say word's answer, the tag is `form.vowelSeries.open`, `.front`, `.back` or `.close` (`openVowel` → `open`, and so on), after its seam in a sequence tag. Where it is a letter of a root, a tail, a code or the alphabet, leave it. A row that lists several families with one vowel (`cheat-sheets/vowels.md:24`) names the series the column stands for.
3. Write the corrections with `npm run forms -- --tag-fragments --apply FILE`, one line per tag (`page:line`, `SPAN#N`, the tag). Never edit a tag by hand.
4. Copy no list of the pages into `src/forms/tags-read.json`: it is about another worklist.

**Files:** the 22 pages above that are not under *expected right*, all under `docs/grammar/`

**Proof:**

- the scratch script of step 1 again: each tag left is one the phase owner can name as a root's, a tail's or a code's letter, and none follows `form.wordMark.compoundSeam`
- `npm run forms -- --tag-fragments`: no untagged fragment, no failed tag
- `git diff --word-diff docs/grammar` changes nothing outside `{data-form=…}`

### The Inspect page's first render and the dev server's reload

- **Kind:** `other`. **Tier:** `review`. **Cloud:** not safe (both proofs need a browser: a built page's console, and the dev site with an empty Vite cache). **After:** none. **Areas:** learner, tooling. **Effort:** `high`.

- 2026-12-22 (`inspect-search-worker`, phase 1): the built Inspect page logs *Hydration completed but contains mismatches.* on about half of its loads (Chromium: 5 of 10 on the story's base commit, 4 of 10 on its branch), and `clause.html`, `lexicon.html` and `purpose.html` logged none in two loads each. Some component `docs/grammar/inspect.md` mounts renders differently in the browser than in the build, depending on timing; which one was not looked into. Find it with a dev-mode or unminified build, which names the node, and make its first render match the built one.
- 2026-12-22 (retro of `inspect-search-worker.md`): the dev site reloads the Inspect page during its first use, which loses a search under way: `docs/grammar/.vitepress/config.ts` has no `optimizeDeps`, so Vite finds `chevrotain`, the `lodash-es` modules and `compromise` only once the page or its search worker imports them, and logs *optimized dependencies changed. reloading* each time. List them in `vite.optimizeDeps.include`, and check on `npm run dev` with an empty Vite cache that a first example search finishes with no reload.

**State at the refill:**

- Item 37 holds, and the cause is found by reading, with a small simulation. `docs/grammar/inspect.md` is the one page that mounts three async components sharing a state: `GlossViewer`, `PassageSearch` and `EnglishHelper` (`defineAsyncComponent`, `docs/grammar/.vitepress/theme/index.ts`) all call `useClassifyTables` (`docs/grammar/.vitepress/composables/useClassifyTables.ts`), whose `status` and `tables` are module-level refs. The build renders each with `status` at `loading`. In the browser each hydrates when its own chunk arrives, and the first to mount sets `status` to `ready` in `onMounted`. When `PassageSearch` or `EnglishHelper` wins that race, `GlossViewer` hydrates with `ready` and renders the view switch, the morph line and `GlossOverlay`, which the built page has as `v-if` comments: a mismatch. When `GlossViewer` wins, only the `disabled` of the search inputs differs, which a production build does not log. That fits about half of the loads, and pages with one such component logging none.
- Item 37, what was run: two async components with this shape, rendered by `vue/server-renderer` and hydrated in `happy-dom` with Vue's production build. Loaded viewer first, no message; loaded search first, *Hydration completed but contains mismatches.* With the fix below, neither order logs. The real page was not opened.
- Item 37, a second effect of the same race: in the order that logs nothing, the simulation kept the built `disabled` on the search input after `ready`, since the component never saw the value change. Check it on the page: the query box may stay disabled when `GlossViewer` hydrates first.
- Item 38 holds: the `vite` block of `docs/grammar/.vitepress/config.ts` (line 61) has no `optimizeDeps`. The engines import `chevrotain`, `compromise` (`src/english-helper/tag.ts`, `src/claritish-editor/`) and nine `lodash-es` modules (`src/parse/allstar/`); the mind map imports `d3-hierarchy` (`docs/grammar/.vitepress/lib/mind-map-layout.ts`).

**The change.**

1. Add `docs/grammar/.vitepress/composables/afterMount.ts` with `afterMount(source, before)`: a computed that gives `before` until the calling component has mounted, then `source.value`. It sets its own `mounted` ref in `onMounted`.
2. In `useClassifyTables`, return `status: afterMount(status, 'loading')`, `tables: afterMount(tables, null)` and `errorMessage: afterMount(errorMessage, '')`, so each component's first render is the built one and its next follows the shared state. The shared refs and the one load stay. No caller writes to the returned refs; type them as read-only.
3. Test it in `docs/grammar/.vitepress/composables/afterMount.test.ts`, with `happy-dom` as `components/selectionToTokens.test.ts` uses it: two async components on one shared ref, rendered by `vue/server-renderer`, hydrated in each order, with no console error and an input that ends enabled. Set the DOM globals before `vue` is loaded, since Vue reads `document` once at import. The composable is its own file because `useClassifyTables` imports CSV files that only Vite resolves.
4. In the `vite` block of `config.ts`, add `optimizeDeps: { include: [...] }` with `chevrotain`, `compromise`, `d3-hierarchy`, and `lodash-es/filter.js`, `flatMap.js`, `flatten.js`, `forEach.js`, `isEmpty.js`, `map.js`, `min.js`, `reduce.js` and `uniqBy.js`, each spelled as the engine imports it (`lodash-es/map.js`), since Vite keys them by that name.

**Files:** `docs/grammar/.vitepress/composables/afterMount.ts`, `docs/grammar/.vitepress/composables/afterMount.test.ts`, `docs/grammar/.vitepress/composables/useClassifyTables.ts`, `docs/grammar/.vitepress/config.ts`

**Proof:**

- `npm test -- docs/grammar/.vitepress/composables/afterMount.test.ts`, which fails with `afterMount` made to return `source`
- `npm run typecheck`
- In Chromium, on the built site (`npm run build`, then `npm run docs:preview`): `inspect.html` loaded 10 times with an empty cache logs no hydration message, and the query box is enabled each time; before the change about half log one
- In Chromium, on `npm run dev` after deleting `docs/grammar/.vitepress/cache`: choose **The grammar's examples**, run a search, and it finishes with no page reload; the server logs no *optimized dependencies changed. reloading*. A module it still names joins the list

## Urgent

None.

## Dropped

- 2026-12-22 (retro of forms-job-role-letters-close.md): under a committed trade of `nextDescriber` and `stance` (`w` and `th`) in `ROLE_LETTER_FORMS` (`src/grammar/forms/role-letter.ts`), the doc example `zazozon vowurol thelazem hual.`, respelled, does not parse, though the other 2467 come back unchanged. A throwaway probe of phase 2 found it, and nobody looked into the cause: a reader that still tests a letter, or a respelling the probe got wrong. Trade the pair as `src/forms/role-trade.test.ts` does and see which.
Does not reproduce. With the pair traded in the form table before anything loads, as `src/forms/role-trade.test.ts` does, and the role letters of `lexicon-published.csv` and `lexicon-overlays.csv` traded too, both readings of the item parse: the doc example is `zazozon vowurol welazem hual.` (`very-and-slightly.md:116`), whose traded spelling is `zazozon vowurol thelazem hual.` (`[th-very | h-always]`, realized back as written), and `zazozon vowurol welazem hual.` under the trade reads as the stance word. So no reader tests a letter there now; whether the probe or code since moved (`forms-opaque-codes`, `bcd50e3a5`) was at fault was not traced.

- 2026-12-22 (`forms-spelling-code-types`, phase 2): nine engine functions take their inventory as a parameter that defaults to `defaultFormInventory()`, so a caller that holds tables and leaves it out reads a traded text by the tree's spellings and still compiles: `segmentUtterance` (`src/forms/tokenize.ts`), `spanFrontAt`, `writingSpanEnd`, `scanWordTokens` and `scanChunks` (`src/forms/span-scan.ts`), `parseWords` (`src/forms/word.ts`), `numberMarkerIdentity` (`src/parse/resolve.ts`), and `bodyMarker` and `bodyMatches` (`src/forms/number-body.ts`). Callers that leave it out where tables may be near: `src/interpret/log.ts:137`, `src/mind-map/map.ts:102`, `src/interpret/coverage.ts:253`, `src/parse/inspect.ts`, `src/parse/peel.ts:18`. The full forms drill shows no reading that differs. Make the parameter required and let each caller name its inventory, with a `// default inventory:` marker where it is the tree's.
Fixed by `forms-opaque-codes`: `a5a5f4e5b` made the inventory a required parameter of `segmentUtterance`, `spanFrontAt`, `writingSpanEnd`, `scanWordTokens`, `scanChunks`, `parseWords`, `bodyMarker` and `bodyMatches`, with a marker at each caller that takes the default, and `numberMarkerIdentity` takes no inventory since `9fd298122`. `docs/meta/grammar-tables.md#code-table` states the rule.

## Ideas

None.

## Clusters

- `src/grammar/shape-rows.ts`: no shared cause: the items only name the file as evidence. Items 2 and 33 are fragment tags on pages, left behind when a tag's set and the shape row's set differ, and the fix is one reading pass each; item 5 asks for a new value term for a row; item 18 is the order of the generators after a worktree merge. None adds a case to a list or a guard in the file.
