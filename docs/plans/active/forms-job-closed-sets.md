**Status:** IN PROGRESS, 2026-12-21, phase 2 done (C2 the act words and job-keyed rows, C3 the overlay senses).
**Landable cut:** C3: no Done item holds through it yet (the act and overlay sets are read by job; the pronouns and hooks still by letters).

The closed-word, overlay-sense, pronoun and hook sets read by job, as `forms-fixed-codes` did for the endings and `forms-job-series` for the series. Each group of sets is held by a different field, so each is its own flip: the act words (done in C2), the overlay senses (done in C3, but for the stem roots of C3b), the pronoun roots (a pronoun's code root), and the hooks (`family.form` of a hook word, `family.hook` of a join, `x` or hook-compound word). The hooks go in two stages: stage A names each test through lookups whose values are still the letters, so it changes nothing, then the flip changes what a hook word holds.

## Work map

- D1 (no engine code, row, reader or data file reads a member of these sets by its letters; typed fields; a trade moves no reading, row key or class key): C1 (the lookups, done), C2 (act words, done), C3 (overlay senses, done), C3b (overlay stem roots), C4 (pronouns), C5 (hooks stage A), C6 (hook flip), C7 (hook test expectations), C10 (docs). Open.
- D2 (a test commits a trade of two members of each set in memory and holds the doc examples' readings): C8. Open.
- D3 (messages, morph glosses and flows cues spell a member with the tree's spelling): C4, C6 (their spelling sites), C9 (messages, glosses, cues). Open.
- D4 (`engine-diff -- --diff` reports no reading changed on the untraded tree): every flip (C2, C3, C4, C6), checked at C7 and at the close; 0 differences after C3. Open.

- C1 (D1): landable (done in phase 1).
- C2 (D1, D4): landable (done in phase 2).
- C3 (D1, D4): landable (done in phase 2).
- C3b (D1): landable (four host slots, with their rows' tests).
- C4 (D1, D3, D4): landable (the pronoun flip with its tests).
- C5 (D1): landable (stage A, neutral).
- C6 (D1, D3, D4): not landable (the hook flip without its test expectations, C7).
- C7 (D1, D4): landable (the hook flip with its tests).
- C8 (D2): landable.
- C9 (D3): landable.
- C10 (D1, D4): landable.

## Done items that hold

none yet (C1 to C3 lay the lookups and flip the act and overlay sets; D4 held at 0 differences after C3, phase 2).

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

## Clusters left

1. **C3b, the overlay stem roots** (owner): four host slots name an `overlay.clauseHinge` member by its stem's letters and a list of endings, `{ set: "overlay.clauseHinge", root: "ena", endings: ["abstract", "concrete"] }`: `src/grammar/relations/as-of.ts` 323, 351, 409, 435 (`ena`, `uno`), `src/grammar/dependents/stand-in-vowels.ts` 222-223 (`ova`, `ohe`), and the fixtures `src/parse/enforce-rows.test.ts` 532, 549 (`ena`). `rootIsMember` (`src/parse/slot-match.ts`, near 177) finds no member `ena`, so the slot reads `slotRoot(word)`: the classified word's code stem (`overlayCodeShape` gives an overlay word its job's default code), right under a trade but held as letters. Name the members by job instead (a `roots` list of jobs read as members, or one host entry per member), then `grammar-rows -- --render --write`, the stamps, `grammar-exceptions -- --write` (these are `except` hosts) and the expand-rows golden.
2. **C4, the pronouns** (owner or one leaf): `closed.pronoun`. A classified pronoun gains its job, and `pronounCodeOf` / `withPronounCode` (`src/parse/classify.ts` 776-801, now a few lines lower) take the root, ending and plural its job names, not those cut from its code's letters (the follow-up of 2026-12-21 in `docs/backlog/follow-ups.md`, line 56, pronoun half). Add `"closed.pronoun"` to `KEYED_BY_JOB` (`src/grammar/expand.ts` 29) when a row names a pronoun member. Readers that test a pronoun root by letters (`"uwe"`, `"awa"`, `"aya"`, `"eye"`, `"ale"`) or a pronoun form test the job: `src/closed-roots.ts`, `src/grammar/topic.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/plurality.ts`, `src/grammar/speech/turns.ts`, `src/grammar/types.ts`, `src/grammar/roles/core.ts`, `src/grammar/predication/reach.ts`, `src/game/host.ts`, `src/game/verbs.ts`, `src/realize/terms-pronoun.ts`, `src/english-helper/tag.ts`, `src/retie/source.ts`, and the rest of a grep of those literals; ~30k without the `PRONOUN`-named constants a wide grep also finds.
3. **C5, hooks stage A** (two leaves). Every test, record key, set member or switch case on a hook's letters (a hook word's `family.form`, a join's, `x` word's or hook compound's `hook`, `stemHook.hook`, a hook unit's form, a hook literal) names the member as the lookup of the set the site reads (decision 1); where letters are used as letters (a vowel slice, a gloss, a message) it goes through the lookup's code or spelling function. Values stay the letters, so nothing changes. C5a `src/parse/` (~75k): `enforce-structure.ts`, `inspect.ts`, `hook-jobs.ts`, `resolve.ts`, `construction-trace.ts`, `slot-match.ts`, `sentence-build.ts`, `scope.ts`, `morph-gloss.ts`, `verbless.ts`, `enforce-word.ts`, `morph-gloss-labels.ts`, `gloss-structure.ts`, `classify.ts` (not `hookShape`, C6's), `verb-items.ts`, `resolve-pointers.ts`, `mark-context.ts`, `enforce.ts`, `tokens.ts`, `series.ts`, `sentence-grammar.ts`, `hook-compounds.ts`, `grammar/vp-rules.ts`, `gloss-inverse.ts`, `enforce-rows.ts`, `ast-walk.ts`. C5b the rest (~77k): `src/interpret/translate-links.ts`, `read-context.ts`, `reply-clause.ts`, `read-terms.ts`, `read.ts`, `value.ts`, `types.ts`, `translate-helpers.ts`, `reply.ts`, `read-reply.ts`; `src/realize/terms.ts`, `meaning.ts`, `terms-pronoun.ts`, `lists.ts`, `clause-join.ts`; `src/game/host.ts`, `verbs.ts`, `generate.ts`; `src/round-trip/fields.ts`; `src/tts/plan.ts`; `src/find/rewrite.ts`, `query.ts`; `src/english-helper/detectors.ts`, `tag.ts`, `analyze.ts`; `src/lint/word-order.ts`, `template-trace.ts`, `word-bank-docs.ts`; `src/forms/parts.ts`, `respell.ts`; `src/grammar/hooks/core.ts`, `discourse.ts`, `in-clause.ts`, `shape-rows.ts`, `check-slots.ts` (code only; the rows' `root` letters and ids stay for C6's scripts); `src/flashcards-letters.ts`, `src/retie/source.ts`, `src/place-root.ts`. C5a and C5b share no file once C3b and C4 have closed theirs.
4. **C6, the hook flip** (owner): what a hook word holds (decision 1); `src/parse/types.ts` (`family.form`, `family.hook`, `stemHook`, `hookCompound`, `LexWord.hookCompound`; the lines moved about 12 down in C3); `hookShape` (`src/parse/classify.ts`, and the follow-up's hook half: its ending is its job's in each set); the word grammar's hook parts (`src/parse/word.peggy`, its generated blocks, `src/grammar/shape-rows.ts`); `hookCodeKeyed` and `hookedJoinHookSpellings` (`src/parse/word-codes.ts` 192-224); `src/parse/hook-jobs.ts`; the hook sets into `KEYED_BY_JOB` (`src/grammar/expand.ts` 29); every row's `root` of a hook set, `memberEntries` and `toByMember` keys (`src/grammar/hooks/discourse.ts` 409), and the ids `hook.<form>` (`src/grammar/hooks/core.ts`, `discourse.ts`, `in-clause.ts`, `src/game/quests.ts`) by one script (decision 3), as `tmp/scratch/c3-respell.py` and `c3-members.py` did for the overlays (ids, single-line slot objects, folded-group keys); solver atoms and row `program` text that hold a hook's letters. Then `grammar-sets`, `grammar-rows -- --render --write` with each page's stamps (see **Facts**), `grammar-exceptions -- --write`, `page-readers --write`.
5. **C7, the hook test expectations** (owner, or leaves by folder once C6 compiles): the ids and literals in tests (`src/grammar/expand.test.ts`, `src/interpret/classes.test.ts`, `src/interpret/read-rows.test.ts`, `src/lint/ageben-docs.test.ts`, and the test files of C5's sources), the expand-rows golden (`UPDATE_GOLDEN=1`), solver goldens; a regex literal escapes its dots (`/overlay\.owar\.h/` missed C3's script). Then `npm run engine-diff -- --diff` (D4).
6. **C8, the trade test** (D2): `src/forms/closed-trade.test.ts` (new) on the model of `src/forms/series-trade.test.ts`: two members of each set traded in its form table before any reader loads (`closed.turn`, `closed.stance`, `closed.polar`, an overlay set, `closed.pronoun`, `closed.discourseHook`, `closed.pointBackHook`, `parser.HOOK_EXTRA_NOUN`, `parser.RANGE_MEMBER_CONSTRUCTIONS`), the doc examples using them read as untraded. The overlay sets' table is `src/grammar/data-forms.generated.ts`, from `data/lexicon-overlays.csv`, so the trade edits that table in memory.
7. **C9, what a learner sees** (D3): parser messages (`src/parse/word.peggy` and the parser) and morph glosses (`src/parse/morph-gloss-labels.ts`, `morph-gloss-tables.ts`) that show a member, and the cues of `data/claritish-flows.json` / `data/claritish-triggers.csv` that hold a member by spelling (to grep and note).
8. **C10, the docs and the close** (D1, D4): `docs/meta/grammar-tables.md#code-table` (lines 170-183) and the head comment of `src/parse/code-table.ts` say these sets are read by job, with the lookups and the trade test; `engine-diff -- --diff`; the story's close.

## Open files

- `src/grammar/expand.ts`: `KEYED_BY_JOB` (29-36) gains `closed.pronoun` (C4) and the hook sets (C6); nothing else left.
- `src/parse/slot-match.ts`: C3b's member roots (`rootIsMember` near 177, `memberRoot` 150); C5a's hook sites (`hookCode` 60, `joinSeam` near 185).
- `src/interpret/read-context.ts`: C5b's hook sites (`values["series"]` near 203). `wordValues` (near 185) no longer reads its `tables` parameter, which its 17 callers pass; drop it in C5b or leave it.
- `src/parse/classify.ts`, `src/parse/types.ts`, `src/parse/construction-trace.ts`, `src/retie/source.ts`, `src/grammar/hooks/discourse.ts`, `src/grammar/expand.test.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/parse/enforce-rows.test.ts`: their remaining edits are the clusters' above.

## Facts

- Forecast: 5 phases (resized from 3 in phase 1), unchanged. Phase 3: C3b, C4 and C5 (two leaves). Phase 4: C6 and C7. Phase 5: C8 to C10 and the close.
- `src/grammar/expand.ts`: `KEYED_BY_JOB` (the act sets, every `overlay.*` set of `JOB_SETS`, `parser.LIVE_CHANNELS`, `parser.MEMORY_CHANNELS`) and `isKeyedByJob(set): set is JobSet`; `memberKey(set, member)` gives `memberOfCode(set, member)` for those. A folded group's (`members`) key is the member's key, its witnesses filled with `memberCode(set, job)`. A set row's own id is not counted as a written row, so a member may take it (`overlay.mirative.th`, the member whose job is its set's name).
- `src/parse/slot-match.ts`: for a keyed set a slot's `root` is a job: `rootIsMember` tests `isMemberJob`, `memberRoot` spells it with `formOfJob` in the tables' inventory (else the default). `check.ts` and `render.ts` compare a `memberEntries`, `members` or `memberEnglish` key with `memberKey`; render shows `root <job>`, as for a series.
- Overlays: `LexOverlay.job: OverlayJob` (`src/parse/types.ts`: `OverlaySet = Extract<JobSet, \`overlay.${string}\`>`, `OverlayJob = MemberJob<OverlaySet>`), set in `overlayFromRow` by `memberJob(overlaySetOf(kind), row.job)`; `OverlayRow.job` is required and `parseOverlayCsv` throws on a row with none. A construction id is `overlay.<job>.<pos>` (`overlayConstructionId({ job, pos })`, `src/parse/construction-trace.ts`; `OverlayEntrySource.job` in the registry; `OverlayRef.job` in `src/interpret/classes.ts`); jobs are unique per PoS across the 251 rows and no job is a sense form. Retie (`src/retie/source.ts`, `src/forms/retie.ts`) leaves an overlay id as it is. A join relation's `values.job` is `word.overlay.job` (`read-context.ts`), with or without tables.
- The slot readers' `sense` part (`overlayForm`, slot-match.ts) still compares the word's `senseForm` with the member's spelling in the tables' inventory, spelling against spelling; C8's trade test shows whether that holds.
- Section stamps: `grammar-rows -- --render` over many pages at once lists only the first page's stale stamps; run it page by page (`for p in …; do npm run -s grammar-rows -- --render $p 2>&1 | grep 'the rows changed'; done`) and confirm the list in one `--confirm` call. A row edit also needs `grammar-exceptions -- --write` when it touches an `except` (the scoped verify does not run it).
- engine-diff `--diff` after C3: 0 differences (base the fork from `main`).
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
