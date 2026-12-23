---
{
  "epic": "follow-ups.md",
  "after": [
    "forms-no-copied-tables",
    "forms-subsets-as-job-lists"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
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
Fixes nine follow-ups in the forms layer, where a spelling still stands for a job: stored keys, row slots, a hook compound on a three-letter root, words the English helper and the game write by hand, and the fragment tags of about 25 grammar pages.

Parts, in order: Part 1, Role letters in stored keys; Part 2, Server config in the model registry; Part 3, Row slots, the three-letter root and verdict lines; Part 4, Spellings the English helper and the game write by hand; Part 5, Fragment tags left on four pages; Part 6, Vowel tags of pointers, abilities, bids and say words.

To check in review: the English names of the house cast keep their *n* when a trade respells the `named` ending, as `scripts/lib/retie-forms.test.ts` holds. It is best built before `forms-tree-trade-trial`, which respells fragments by their tags.

## Part 1: Role letters in stored keys

**Group:** **Kind:** `other`. **Tier:** `review` (edits `data/`). **Cloud:** safe. **After:** none. **Areas:** engine, tooling. **Effort:** `medium`.

**Items:**

- 2026-12-22 (`forms-job-role-letters-rows`, phase 1, leaf C2): two internal keys are still built from a role's code letters with `roleCode`: `placeKey` in `src/interpret/actions.ts:150` and the step fingerprint in `src/interpret/standing-orders.ts:173`; and the lexicon review's keys in `scripts/lib/lexicon-review-subjects.ts:124` (`#concrete.v`, held in `data/lexicon-review/gold.jsonl`).

**State at the refill:**

- Item 22 holds in part: `roleCode` is gone, but the three keys still hold the letter, now through `memberText("form.roleLetter", …)`: `placeKey` (`src/interpret/actions.ts:154`), `referentsOf` (`src/interpret/standing-orders.ts:174`) and `roleSubjects` (`scripts/lib/lexicon-review-subjects.ts:124`). The first two are made and compared in one process, so no trade breaks them. The third is stored: 34 `role-english` lines of `data/lexicon-review/gold.jsonl` end in a letter (27 `v`, 3 `w`, 3 `h`, 1 `z`), and a committed trade of role letters would lose or cross their labels.

**The change.**

`docs/meta/grammar-tables.md#code-table` settles the names: the grammar rows, the reader, the solver's atoms and *every id or key name that job*.

1. In `src/interpret/actions.ts:154`, make `placeKey` return `place.role` for a role. Its gap text at line 328 (*the calls give the z role two kinds*) shows the key, so keep that text as it is with a `placeText` that spells the role as today.
2. In `src/interpret/standing-orders.ts:174`, write `${n.path}:${role}=${to}`.
3. In `scripts/lib/lexicon-review-subjects.ts:124`, end `key` in the job (`#concrete.verb`); `label` on the next line is what a person reads and keeps the letter. In the same commit, rewrite the 34 `role-english` keys of `data/lexicon-review/gold.jsonl` with a scratch script (`v` → `verb`, `w` → `nextDescriber`, `h` → `adverb`, `z` → `subject`), changing no label.

**Files:** `src/interpret/actions.ts`, `src/interpret/standing-orders.ts`, `scripts/lib/lexicon-review-subjects.ts`, `scripts/lib/lexicon-review.test.ts`, `data/lexicon-review/gold.jsonl`

## Part 2: Server config in the model registry

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none (`effect-llm-clients`, todo, edits the registry and `phase5-metaphor-assign.ts` later). **Areas:** tooling. **Effort:** `medium`.

**Items:**

- 2026-12-22 (`model-providers`, phase 1): `localServerConfig` (an OpenAI-compatible config of the `local` alias with no model id, for a health check) sits in `scripts/lib/lexicon-review-runner.ts`, and `scripts/phase5-metaphor-assign.ts` imports it from there; give it an alias parameter and move it to `scripts/lib/models/registry.ts` beside `openAiConfigOf`.

**State at the refill:**

- Item 10 holds. `localServerConfig` is at `scripts/lib/lexicon-review-runner.ts:42`. `scripts/lexicon-review.ts` (lines 48 and 253) and `scripts/phase5-metaphor-assign.ts` (lines 35 and 373) import it, and `scripts/lib/lexicon-review.test.ts` tests it (lines 359 and 370). `openAiConfigOf` is at `scripts/lib/models/registry.ts:160`.
- It is no `move` group: the function gains a parameter, so its callers' code changes too.

**The change.**

1. Move the function to `scripts/lib/models/registry.ts`, just after `openAiConfigOf`, as `serverConfigOf(alias: string, opts: RegistryEnv = {}): LlmClientConfig`, with `alias` in place of `DEFAULT_REVIEW_MODEL`. The new name fits because it is no longer about `local` alone. The parameter has no default, since the registry has no alias of its own. Import `invariant` from `../../../src/assert.js`.
2. In `scripts/lexicon-review.ts`, call `serverConfigOf(DEFAULT_REVIEW_MODEL)`, and in `scripts/phase5-metaphor-assign.ts`, `serverConfigOf(MODEL)` (its own constant, line 347); both import it from the registry. Drop the imports `scripts/lib/lexicon-review-runner.ts` no longer uses (`invariant`, `loadModels`).
3. Move the assertion at `scripts/lib/lexicon-review.test.ts:370` to `scripts/lib/models/registry.test.ts`, called with `"local"`, and add that an unknown alias throws.

**Files:** `scripts/lib/models/registry.ts`, `scripts/lib/models/registry.test.ts`, `scripts/lib/lexicon-review-runner.ts`, `scripts/lib/lexicon-review.test.ts`, `scripts/lexicon-review.ts`, `scripts/phase5-metaphor-assign.ts`

## Part 3: Row slots, the three-letter root and verdict lines

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** `forms-no-copied-tables`, `forms-subsets-as-job-lists` (they edit `src/grammar/render.ts` and `src/grammar/check.ts`, which read a slot's root). **Areas:** language, engine, tooling. **Effort:** `high`.

**Items:**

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

## Part 4: Spellings the English helper and the game write by hand

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none (`wizard-quest-models`, which edited `src/game/`, is done). **Areas:** engine, learner. **Effort:** `medium`.

**Items:**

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

## Part 5: Fragment tags left on four pages

**Group:** **Kind:** `grammar`. **Tier:** `review` (edits `docs/grammar/`). **Cloud:** safe. **After:** none (`simplify-joins-adjective-swap` and `simplify-joins-front-joins` will edit grammar pages too, but wait on a user decision with no priority, and a tag changes no rendered text). **Areas:** language. **Effort:** `high` (each tag is read in its sentence).

**Items:**

- 2026-12-22 (`fragment-tags-same-form-pass`, phase 1): 89 old fragment tags are still to be read on four pages that open stories of `agent-ideas.md` were changing: `docs/grammar/intermediate/list-structure.md` (20, held by `rulings-binders-and-rank-glosses`), and `docs/grammar/beginner/clause-sequence.md` (10), `docs/grammar/intermediate/stand-in-vowels.md` (24) and `docs/grammar/advanced/special-values.md` (35), held by `rulings-solver-terms`. Once those stories land, `npm run forms -- --tag-fragments --worklist` prints exactly these tags in their sentences (`pageWorklist` in `src/forms/tag-worklist.ts`): correct the wrong ones with `--apply` (`SPAN#N`), and add the four paths to `src/forms/tags-read.json`.

**State at the refill:**

- Item 32 holds, and both holds are off: `rulings-binders-and-rank-glosses` and `rulings-solver-terms` are done. `npm run -s forms -- --tag-fragments --worklist` prints *89 tags to read on 4 pages*: `docs/grammar/intermediate/list-structure.md` 20, `docs/grammar/beginner/clause-sequence.md` 10, `docs/grammar/intermediate/stand-in-vowels.md` 24, `docs/grammar/advanced/special-values.md` 35, each line in `tmp/logs/forms-tag-worklist.log` with its fragment as `‹SPAN#N tag›` and the second reading beside the page's count. `src/forms/tags-read.json` names none of the four.

**The change.**

1. Run `npm run -s forms -- --tag-fragments --worklist` and read each listed fragment in its sentence in `tmp/logs/forms-tag-worklist.log`. A tag is wrong when the sentence speaks of the other form the list names beside it (a role marker and not a role letter, a stance vowel and not a letter).
2. Write the corrections, one per line, to a file under `tmp/scratch/` in the format `npm run forms -- --help` gives for `--apply`, and run `npm run forms -- --tag-fragments --apply FILE`; it writes nothing when a line fails.
3. Add the four paths to `src/forms/tags-read.json`, in its order.

**Files:** `docs/grammar/intermediate/list-structure.md`, `docs/grammar/beginner/clause-sequence.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/advanced/special-values.md`, `src/forms/tags-read.json`

## Part 6: Vowel tags of pointers, abilities, bids and say words

**Group:** **Kind:** `grammar`. **Tier:** `review`. **Cloud:** safe. **After:** none; `stance-word-b-jobs` and `permission-tool-word-roots` edit the prose of some of these pages, and a tag clashes with it only on a shared line. It should land before `forms-tree-trade-trial`, which respells fragments by their tags. **Areas:** language. **Effort:** `high` (as `fragment-tags-same-form-pass`, the same reading, ran).

**Items:**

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

## Definition of Done

- Part 1: `npm test -- src/interpret/actions.test.ts src/interpret/standing-orders.test.ts scripts/lib/lexicon-review.test.ts`, with a case in the last that a `role` subject's key ends in its job
- Part 1: `git diff data/lexicon-review/gold.jsonl` changes 34 lines, each only in `key`
- Part 1: `npm run engine-diff -- --diff` shows no difference
- Part 1: `npm run round-trip -- --check`
- Part 2: `npm test -- scripts/lib/models/registry.test.ts scripts/lib/lexicon-review.test.ts` the config is the same from its new place
- Part 2: `npm run typecheck` no caller of the old name is left
- Part 3: `npm test -- src/forms/word.test.ts` with `vabamuel` and `vabaluel` refused and `vowuroluel` read as a compound; `npm test -- src/forms/word-shape-rows.test.ts` with `wordShapeHit("vabamuel")` giving the new row
- Part 3: `node scripts/parse.mjs 'zazozon vabamuel.'` prints an error with *A three-letter root takes the free hook as its own word*
- Part 3: `npm test -- src/grammar/add-verdicts.test.ts` with three cases on a file whose two rows share an id: one row cites the anchor, neither does, both do
- Part 3: `npm test -- src/parse/slot-match.test.ts` with a test that trades `topic` and `generic` in the closed pronouns and shows that `zalenx` is refused as the generic pronoun is
- Part 3: `npm run engine-diff -- --diff`: only the new row and its two rejects; no doc example or other witness moves
- Part 3: `npm run round-trip -- --check`
- Part 3: `npm run forms -- --drill --compare`: `src/forms/drill-baseline.json` changes in nothing but text counts (the word grammar is a boundary file, so the merge runs it too)
- Part 4: `npm test -- src/english-helper/llm-prompt.test.ts` with a case on `red/adj` whose prompt holds `` `gerulol` = role letter `g` + root `erulo` ``
- Part 4: `npm test -- src/game/engine.test.ts`, unchanged answers
- Part 4: `npm run typecheck`, which fails a letter given to `leaf`
- Part 5: `npm run -s forms -- --tag-fragments --worklist` prints no tag to read
- Part 5: `npm test -- src/forms/tag-worklist.test.ts src/forms/fragments.test.ts` passes
- Part 5: `npm run build` passes, and `git diff` on the four pages changes tags alone, no rendered text
- Part 6: the scratch script of step 1 again: each tag left is one the phase owner can name as a root's, a tail's or a code's letter, and none follows `form.wordMark.compoundSeam`
- Part 6: `npm run forms -- --tag-fragments`: no untagged fragment, no failed tag
- Part 6: `git diff --word-diff docs/grammar` changes nothing outside `{data-form=…}`
- `npm run verify -- --changed`
