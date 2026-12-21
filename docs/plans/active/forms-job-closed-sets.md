**Status:** IN PROGRESS, 2026-12-21, phase 3 done (C3b the overlay stem roots, C4 the pronouns, C5 hooks stage A).
**Landable cut:** C5: no Done item holds through it yet (the act, overlay and pronoun sets are read by job; the hooks still by letters until C6 and C7).

The closed-word, overlay-sense, pronoun and hook sets read by job, as `forms-fixed-codes` did for the endings and `forms-job-series` for the series. Each group of sets is held by a different field, so each is its own flip: the act words (C2), the overlay senses (C3, C3b), the pronouns (C4), all done, and the hooks (`family.form` of a hook word, `family.hook` of a join, `x` or hook-compound word), whose stage A (C5) is done and whose flip (C6, C7) is next.

## Work map

- D1 (no engine code, row, reader or data file reads a member of these sets by its letters; typed fields; a trade moves no reading, row key or class key): C1, C2, C3, C3b, C4, C5 (done), C6 (hook flip), C7 (hook test expectations), C10 (docs). Open.
- D2 (a test commits a trade of two members of each set in memory and holds the doc examples' readings): C8. Open.
- D3 (messages, morph glosses and flows cues spell a member with the tree's spelling): C4 (done: the reply's *I*, the helper's holder nouns), C6 (its spelling sites), C9 (messages, glosses, cues). Open.
- D4 (`engine-diff -- --diff` reports no reading changed on the untraded tree): every flip, checked at C7 and at the close; 0 differences after C5 (phase 3). Open.

- C1 (D1): landable (done in phase 1).
- C2 (D1, D4): landable (done in phase 2).
- C3 (D1, D4): landable (done in phase 2).
- C3b (D1): landable (done in phase 3).
- C4 (D1, D3, D4): landable (done in phase 3).
- C5 (D1): landable (done in phase 3, neutral).
- C6 (D1, D3, D4): not landable (the hook flip without its test expectations, C7).
- C7 (D1, D4): landable (the hook flip with its tests).
- C8 (D2): landable.
- C9 (D3): landable.
- C10 (D1, D4): landable.

## Done items that hold

none yet (C1 to C5 flip the act, overlay and pronoun sets and name the hooks through lookups; D4 held at 0 differences after C5, phase 3).

## Closed files

- `src/parse/set-jobs.ts`
- `src/parse/set-jobs.test.ts`
- `src/grammar/registry.ts`
- `src/grammar/registry.test.ts`
- `src/grammar/check.ts`
- `src/grammar/check.test.ts`
- `src/grammar/check-slots.test.ts`
- `src/grammar/render.ts`
- `src/grammar/render.test.ts`
- `src/grammar/add-verdicts.test.ts`
- `src/grammar/mark-teaching.test.ts`
- `src/interpret/classes.ts`
- `src/interpret/read.test.ts`
- `src/lexicon-search.ts`
- `src/forms/retie.ts`
- `src/retie/retie-tokens.test.ts`
- `src/realize/rows.test.ts`
- `src/parse/cli-report.test.ts`
- `src/parse/ambiguity.test.ts`
- `src/grammar/causation/because.ts`
- `src/grammar/causation/core.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/dependents/hinges.ts`
- `src/grammar/intention/ability.ts`
- `src/grammar/intention/core.ts`
- `src/grammar/joins/list-verbs.ts`
- `src/grammar/joins/relations.ts`
- `src/grammar/joins/structure.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/knowing/core.ts`
- `src/grammar/knowing/may.ts`
- `src/grammar/knowing/moods.ts`
- `src/grammar/predication/core.ts`
- `src/grammar/relations/core.ts`
- `src/grammar/relations/of-and-locative.ts`
- `src/grammar/relations/same-role.ts`
- `src/grammar/residue/contrary.ts`
- `src/grammar/residue/core.ts`
- `src/grammar/residue/phase.ts`
- `src/grammar/sakes/core.ts`
- `src/grammar/spans/words.ts`
- `src/grammar/topic.ts`
- `src/grammar/relations/as-of.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/parse/enforce-rows.test.ts`
- `src/parse/pronoun-parts.ts`
- `src/parse/slot-match.test.ts`
- `src/grammar/plurality.ts`
- `src/grammar/pronouns/resume.ts`
- `src/grammar/speech/turns.ts`
- `src/interpret/reply.ts`
- `src/interpret/value.ts`
- `src/english-helper/analyze.ts`
- `src/english-helper/detectors.ts`
- `src/game/generate.ts`
- `src/game/host.ts`
- `src/game/verbs.ts`
- `src/lint/template-trace.ts`

## Clusters left

1. **C6, the hook flip** (owner): what a hook word holds (decision 1); `src/parse/types.ts` (`family.form`, `family.hook`, `stemHook`, `hookCompound`, `LexWord.hookCompound`); `hookShape` (`src/parse/classify.ts`, and the follow-up's hook half: its ending is its job's in each set, as `pronoun-parts.ts` does for the pronouns); the word grammar's hook parts (`src/parse/word.peggy`, its generated blocks, `src/grammar/shape-rows.ts`); `hookCodeKeyed` and `hookedJoinHookSpellings` (`src/parse/word-codes.ts` 192-224); `src/parse/hook-jobs.ts` (C5a's `extraNounMember`, `FROM_TO_ENDS`, `FROM_TO_STARTS` read a hook's member with `memberOfCodeIn("parser.HOOK_EXTRA_NOUN", family.form)`: read the new field instead); the hook sets into `KEYED_BY_JOB` (`src/grammar/expand.ts` 29); every row's `root` of a hook set, `memberEntries` and `toByMember` keys (`src/grammar/hooks/discourse.ts` 409), and the ids `hook.<form>` (`src/grammar/hooks/core.ts`, `discourse.ts`, `in-clause.ts`, `src/game/quests.ts`) and `rangeMember.<form>` (`src/parse/construction-trace.ts` 134, 166, 180-181, 628-629) by one script (decision 3), as `tmp/scratch/c3-respell.py` and `c3-members.py` did for the overlays; the letters type `ExtraNounHook = ParserExtraNounHooksMember` (`src/parse/hook-compounds.ts` 18) and its cast (`src/parse/morph-gloss-labels.ts` 579); the slices of a hook's letters C5 left (`src/flashcards-letters.ts` near 258, `src/interpret/read-context.ts` 204); what `src/parse/inspect.ts` 298-454 shows of a hook; solver atoms and row `program` text that hold a hook's letters. Then `grammar-sets`, `grammar-rows -- --render --write` with each page's stamps (see **Facts**), `grammar-exceptions -- --write`, `page-readers --write`.
2. **C7, the hook test expectations** (owner, or leaves by folder once C6 compiles): the ids and literals in tests (`src/grammar/expand.test.ts`, `src/interpret/classes.test.ts`, `src/interpret/read-rows.test.ts`, `src/lint/ageben-docs.test.ts`, and the test files of C6's sources), the expand-rows golden (`UPDATE_GOLDEN=1`), solver goldens; a regex literal escapes its dots (`/overlay\.owar\.h/` missed C3's script). Then `npm run engine-diff -- --diff` (D4).
3. **C8, the trade test** (D2): `src/forms/closed-trade.test.ts` (new) on the model of `src/forms/series-trade.test.ts`: two members of each set traded in its form table before any reader loads (`closed.turn`, `closed.stance`, `closed.polar`, an overlay set, `closed.pronoun`, `closed.discourseHook`, `closed.pointBackHook`, `parser.HOOK_EXTRA_NOUN`, `parser.RANGE_MEMBER_CONSTRUCTIONS`), the doc examples using them read as untraded. The overlay sets' table is `src/grammar/data-forms.generated.ts`, from `data/lexicon-overlays.csv`, so the trade edits that table in memory.
4. **C9, what a learner sees** (D3): parser messages (`src/parse/word.peggy` and the parser) and morph glosses (`src/parse/morph-gloss-labels.ts`, `morph-gloss-tables.ts`) that show a member, and the cues of `data/claritish-flows.json` / `data/claritish-triggers.csv` that hold a member by spelling (to grep and note).
5. **C10, the docs and the close** (D1, D4): `docs/meta/grammar-tables.md#code-table` (lines 170-183) and the head comment of `src/parse/code-table.ts` say these sets are read by job, with the lookups, `pronoun-parts.ts` and the trade test; `engine-diff -- --diff`; the story's close.

## Open files

- `src/grammar/expand.ts`: `KEYED_BY_JOB` (29-37) gains the hook sets (C6); nothing else left.
- `src/parse/slot-match.ts`: C6's hook readers (`hookCode` 60, `joinSeam` near 185, `slotRoot` 211 `family.form.slice(0, -1)`), once a hook word holds its members.
- `src/interpret/read-context.ts`: the hook slice at 204 (C6). `wordValues` (near 185) no longer reads its `tables` parameter, which its 17 callers pass; drop it or leave it.
- `src/flashcards-letters.ts`: the hook slice near 258 (C6).
- `src/parse/classify.ts` (`hookShape`), `src/parse/types.ts`, `src/parse/hook-jobs.ts`, `src/parse/construction-trace.ts`, `src/parse/hook-compounds.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/inspect.ts`, `src/retie/source.ts`, `src/grammar/hooks/discourse.ts`, `src/grammar/expand.test.ts`: their remaining edits are the clusters' above.

## Facts

- Forecast: 5 phases (resized from 3 in phase 1), unchanged. Phase 4: C6 and C7. Phase 5: C8 to C10 and the close.
- C5 found few letter sites (one in `src/parse/`, about 18 outside): most hook readers already read a hook by job through `jobOfFormIn` / `formSet`, or only slice vowels and test endings through `endingCode`. C5b's lookups: `RANGE_KEEPS` (`src/interpret/value.ts`, range ends by member), `placeHook(member)` and `HOOK_ENGLISH` by member (`src/game/generate.ts`), `SEAM_HOOK` / `TIME_SEAM_HOOK` by member (`src/english-helper/detectors.ts`, `parser.HOOK_EXTRA_NOUN` and `parser.TIME_HOOKS`), `hookVowels` (`src/flashcards-letters.ts`, `closed.discourseHook` and `closed.pointBackHook`), the template `HOOK` fillers (`src/lint/template-trace.ts`, `closed.discourseHook`). These still read `memberCode(...)` against the word's letters, so after the flip they compare a member's code with what the word then holds. Left as letters on purpose: `HOOK_VOWELS` (`src/parse/gloss-inverse.ts` 659, every vowel and ending code for the gloss index, not members) and `HOOK_FORM` (`src/english-helper/analyze.ts` 734, a shape regex over doc text).
- Pronouns (C4): `MorphWord.pronoun?: MemberJob<"closed.pronoun">` (`src/parse/types.ts`), set by `pronounShape` (`src/parse/classify.ts`) on every pronoun word, which takes `pronounParts(job)` (`src/parse/pronoun-parts.ts`: `{ root, ending, plural }`, the root named by its closed root, `CLOSED.microphone` etc.); `pronounRoot(job)` gives the root alone. A holder or lateral with a pronoun anchor (`anchorPronounShape`) takes the parts but holds no `pronoun`. `isSoftWe` tests `word.pronoun === "softWe"`. The slot reader's `rootEnding` part gives `formOfJob(inventory, "closed.pronoun", word.pronoun)`. `closed.pronoun` is in `KEYED_BY_JOB`: its rows name `speaker`, `listener`, `youAll`, `softWe`; member row ids are `<set row>.<job>`. Readers of a pronoun's root through `CLOSED.<name>` (`read.ts`, `read-terms.ts`, `resolve.ts`, `enforce-word.ts`, …) stay: a root is shared by several members and by words no member is (`aler`, `eyenx`, the plural topic `alenx`), and the closed root is the published root, which retie keeps. So the topic rows (`src/grammar/topic.ts`) keep `root: "ale", endings: ["named"]`, and the rows `roleCompoundStem` / `reserved.labelReachStem` keep their `rightRoots` / `leftRoots`.
- Slots (C3b): in a set keyed by job a slot's `roots` list is member jobs too (`rootMatches`, `src/parse/slot-match.ts`): the as-of rows name `asOfLedger`, `asOfBookmark`, their `…Resume` members, the stand-in exceptions `soThat`, `soThatOnly`, `if`.
- `src/grammar/expand.ts`: `KEYED_BY_JOB` (the act sets, every `overlay.*` set of `JOB_SETS`, `parser.LIVE_CHANNELS`, `parser.MEMORY_CHANNELS`) and `isKeyedByJob(set): set is JobSet`; `memberKey(set, member)` gives `memberOfCode(set, member)` for those. A folded group's (`members`) key is the member's key, its witnesses filled with `memberCode(set, job)`. A set row's own id is not counted as a written row, so a member may take it (`overlay.mirative.th`, the member whose job is its set's name).
- `src/parse/slot-match.ts`: for a keyed set a slot's `root` is a job: `rootIsMember` tests `isMemberJob`, `memberRoot` spells it with `formOfJob` in the tables' inventory (else the default). `check.ts` and `render.ts` compare a `memberEntries`, `members` or `memberEnglish` key with `memberKey`; render shows `root <job>`, as for a series.
- Overlays: `LexOverlay.job: OverlayJob` (`src/parse/types.ts`: `OverlaySet = Extract<JobSet, \`overlay.${string}\`>`, `OverlayJob = MemberJob<OverlaySet>`), set in `overlayFromRow` by `memberJob(overlaySetOf(kind), row.job)`; `OverlayRow.job` is required and `parseOverlayCsv` throws on a row with none. A construction id is `overlay.<job>.<pos>` (`overlayConstructionId({ job, pos })`, `src/parse/construction-trace.ts`; `OverlayEntrySource.job` in the registry; `OverlayRef.job` in `src/interpret/classes.ts`); jobs are unique per PoS across the 251 rows and no job is a sense form. Retie (`src/retie/source.ts`, `src/forms/retie.ts`) leaves an overlay id as it is. A join relation's `values.job` is `word.overlay.job` (`read-context.ts`), with or without tables.
- The slot readers' `sense` part (`overlayForm`, slot-match.ts) still compares the word's `senseForm` with the member's spelling in the tables' inventory, spelling against spelling; C8's trade test shows whether that holds.
- Section stamps: `grammar-rows -- --render` over many pages at once lists only the first page's stale stamps; run it page by page (`for p in …; do npm run -s grammar-rows -- --render $p 2>&1 | grep 'the rows changed'; done`) and confirm the list in one `--confirm` call. A row edit also needs `grammar-exceptions -- --write` when it touches an `except` (the scoped verify does not run it).
- engine-diff `--diff` after C5: 0 differences (base the fork from `main`, this checkout's record).
- C1's lookups (`src/parse/set-jobs.ts`, closed): `MemberJobs`, `JobSet`, `MemberJob<S>`, `JOB_SETS`, `memberJobs(set)`, `isMemberJob(set, value)`, `memberJob(set, value)` (throws), `memberCode(set, job)`, `memberOfCodeIn(set, code)`, `memberOfCode(set, code)` (throws), `memberOfSpelling(set, form, inventory)`, `memberSpelling(set, job, inventory)`; no job map object, a job literal is checked by the union.
- `REALIZE_IMPORTS` (`src/realize/meaning.test.ts`) lets the realizer import `isMemberJob`, `memberCode`, `memberOfCode` and the type `MemberJob` from `src/parse/set-jobs.ts`; a later cluster adds names under decision 5.
- The sets and jobs (`CODE_TABLE`, `src/parse/code-table.ts` 90-118; `src/grammar/sets.generated.ts`): `closed.pronoun` (`allOfUs generic listener meAndMine softWe speaker topic youAll youAndMe`, spelled `alen awan awanx ayam ayan ayanx eyen uwen uwenx`), `closed.discourseHook` (16 jobs), `closed.pointBackHook` (`forThat fromThere inThere onIt there throughThere withIt`), `parser.HOOK_EXTRA_NOUN` (29 jobs; `parser.POINT_BACK_HOOKS`, `parser.TIME_HOOKS`, `parser.EXTRA_NOUN_HOOKS` are `same:` it), `parser.RANGE_MEMBER_CONSTRUCTIONS` (`againstThere outOfThere throughThere towardThere withIt`). Within a part no job is spelled two ways, but 16 hook spellings are members of two sets (`al` is `closed.discourseHook` `add` and `parser.HOOK_EXTRA_NOUN` `in`), and `readCode` gives a hook the code of the first set holding it: decision 1.
- Prior lookups to follow: `src/parse/ending-jobs.ts`, `src/parse/series-jobs.ts`, `src/parse/series-parts.ts`, `src/parse/word-codes.ts` (`readCode`, `codeJob`, `codeMember`, `spellCode`, `wholeWordParts`, `hookCodeKeyed`), the trade tests `src/forms/ending-trade.test.ts` and `src/forms/series-trade.test.ts`.
- "Hook job" already names a hook's role by position (`hookJob`, `HookJob`, `src/parse/hook-jobs.ts`): the new names say *member* (`hookMember`, `HookMembers`), never *hook job*.
- Approach check: the four groups as cases of one recipe: kept, the user's decision 1 (b) of `forms-fixed-codes.md#open-decisions` builds jobs set by set in the epic's stories; the pieces that would repeat per case are one generic module, C1, and what is left per group is its own readers and its own field, which no general change removes.

## Decisions settled

1. **What a hook word holds** (Review later, high; its commit and ledger line land with C6, or C5 if its leaves need the shape first). A hook word holds its member in each hook set its spelling is in, by job (`{ discourseHook?: ClosedDiscourseHookJob, pointBackHook?: …, extraNoun?: ParserHookExtraNounJob, range?: … }`, the `same:` sets reading `extraNoun`), and its ending per member, from that job's spelling, not one code: a reader asks for the set its position reads. One code per word, as now, is the first set's, so a trade of one hook set alone would move another set's readings, which D1 rules out.
2. **One generic lookup** (Autonomous, Code shape; built in C1). `src/parse/set-jobs.ts` serves every set of the story by one set of functions typed by the set's generated `…Job` union; `ending-jobs.ts` and `series-jobs.ts` stay as they are.
3. **Ids and keys that hold a member take its job** (Review later, high; landed in phase 2, ledger line `forms-job-closed-sets-2`, commit *forms-job-closed-sets: decide the ids and keys of a closed-set member by job (agent, high)*). Row ids, idKeys, slot roots and member keys name the member's job (`overlay.soThat.th`, `hook.add`), as `forms-fixed-codes-2` and `forms-job-series-2` did; C4 and C6 carry it out for the pronouns and hooks under the same line.
4. **Stage A only for the hooks** (Autonomous, Code shape). The act words already read by parts, and the overlay and pronoun readers are few enough for one flip each; the hooks' ~290 sites go through stage A by two leaves first.
5. **The realizer may import the new lookups** (Blocking, Weaker checks, high; accepted, flagged; ledger line `forms-job-closed-sets-1`, landed in phase 1).
6. **The directive act words stay read by spelling** (Autonomous, Code shape; phase 2, C2). `parser.DIRECTIVE_ACTS` (`same:` members of `closed.turn` and `closed.stance`) is read as `word.raw` against the inventory's spellings (`formSet`, `enforce-structure.ts` `directiveActs`; slot-match `SET_PARTS`): a trade moves its `same:` members with the act sets in one inventory, so it reads right, and a job read would only re-derive the same set.
7. **A pronoun's root readers stay on the closed root** (Autonomous, Code shape; phase 3, C4). A reader that tests a pronoun's root through `CLOSED.<name>` reads the published root, not the form table's letters, and a root is shared by members and by words no member is (`aler`, `alenx`); `pronounShape` gives every pronoun its job's parts under any inventory, so those readers read right under a trade, and a member test reads `word.pronoun`.
