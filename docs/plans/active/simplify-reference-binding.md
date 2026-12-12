# simplify-reference-binding: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). Decided by agent: none yet.

## Work map

| Item | Done item | Cluster | State |
|------|-----------|---------|-------|
| D1 | The key / selector / window / fallback table on `word-reach.md`, a row per mechanism; each reference page states its own row in one sentence | C2 (table, tag-pronouns, sentence-linkers, resume-sense), C1 (pronouns, topic, stand-in-vowels, in-clause-hooks sentences) | open |
| D2 | Decision 1 (a): the role-pointer reset at a topic change goes, with "repeat the topic to clear anchors" | C1 | open |
| D3 | Decision 2 (b): one fallback rule; `darth` / hook `-r` with nothing before them read as the claim / place you both know; a name resume with no antecedent as the person you both know; `resumeUnbound` row and check gone | C1 | open |
| D4 | Decision 3 (a): a goodbye ends whole-stem resume and role pointers; a quote opens its own windows for them | C1 (parser, pages), C2 (carry slots) | open |
| D5 | Each settled decision on its owning page, in the parser, the reader rows and the carry slots | C1, C2 | open |
| D6 | `unassigned-reserved.md` records the `zamananur`-type resumes that become accepted | C1 | open |
| D7 | `npm run -s lint:forward-links` is clean | end | open |
| D8 | `npm run verify -- --changed` passes | end | open |
| D9 | `npm run build` is clean | end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, decisions 1 to 3 in parser, rows and pages** (~57k). Settles D2, D3, D4 (parser and pages), D6, and D1's sentences on pronouns, topic, stand-in-vowels and in-clause-hooks.
   - Parser: `src/parse/resolve.ts` (`resetStretch` at 335-338 and its call in `considerLinker` at ~373; `enterMove` at ~391-410, where a new conversation clears tags but not the resume history or `ctx.anchors`; a cite's resolve starts from nothing at ~1155), `src/parse/enforce-binding.ts` (the `resumeUnbound` call and `isLexiconStemResume`), `src/parse/resolve.test.ts`, `src/parse/invalid-forms.test.ts` (268-269).
   - Rows: `src/grammar/pronouns/resume.ts` (`resumeUnbound` row at ~89-102 and its `noise` entry at ~160; `resolve.content.unbound` at ~66-82 gains a name accept), `src/grammar/pronouns/pointers.ts` (cite at ~228 "Only a topic change ... stops it"), `src/grammar/topic.ts`, `src/grammar/dependents/stand-in-vowels.ts` (`word.reading.standInBack` ~193, `standInBack` ~235), `src/grammar/hooks/in-clause.ts` (hook-resume row ~80-110; solver row 39 says "With no hook before it, the reading stays `unused`"), `src/grammar/ids.generated.ts` (regenerated), the reader `src/interpret/read.ts` (`pointBackLinks` ~988-1075) and the solver where an unbound `darth` / `er` must read as the shared one.
   - Pages: `docs/grammar/beginner/pronouns.md` (#resume-r 43-157, its read-by line 67 `row resumeUnbound`, line 156; #role-pointers 158-288, line 285 "Only a topic change ... stops it"), `docs/grammar/intermediate/topic.md` (#topic-resets 195-232, #topic-dependents, #topic-pronoun's cite case), `docs/grammar/intermediate/stand-in-vowels.md` (#stand-in-back 259-390), `docs/grammar/intermediate/in-clause-hooks.md` (#hook-resume 213-333), `docs/meta/unassigned-reserved.md`.
2. **C2, the binding table and the carry slots** (~30k; a leaf: it shares no file with C1). Settles D1 (table and the three remaining pages' sentences), D4 and D5 in the carry slots.
   - `src/parse/discourse-slots.ts` and its test: new slot rows for whole-stem resume, role pointers and tags (goodbye ends each; a quote blocks each; shared between speakers), cells citing pronouns.md#resume-r, pronouns.md#role-pointers, tag-pronouns.md#naming-with-a-tag.
   - `docs/grammar/intermediate/word-reach.md` carry section (#past-the-period, 283-367): the key / selector / window / fallback table; the role-pointer row's "a topic change" end goes.
   - `docs/grammar/cheat-sheets/word-reach.md` (~100-130): its generated block regenerates from the slot table (`npm run cheat-sheet-blocks -- --write`), and the hand table "Three more pointers carry on too" goes once its rows are generated.
   - One sentence each on `docs/grammar/intermediate/tag-pronouns.md#naming-with-a-tag`, `docs/grammar/intermediate/sentence-linkers.md` (#past-a-period, #sentence-linkers), `docs/grammar/intermediate/resume-sense.md#resume-sense`.
3. **End:** D7, D8, D9.

## Open files

None.

## Facts

- Today's parser (checked 2026-12-11): `zamananur vowurol.` and `zalazun vowurol. zelur vehohel.` are rejected `resumeUnbound`; `zazozon dalazun vayebel. xazozor zalen veruvol. zwuder vehohel.` is rejected `pointerUnbound` (the topic reset); `alazuxan. zazozon dalazun vayebel. yaol alazuxun. zwuder vehohel.` parses (the pointer reaches past the goodbye); `zazozon vezuyol darth.` and `zalazun vehohel er.` parse as first sentences.
- The carry table on word-reach already lists resume, role pointers, tags and sentence-start `xan`, and already states that a goodbye ends every row and a quote begins with nothing carried in.
- `DISCOURSE_SLOTS` (`src/parse/discourse-slots.ts`) has the slots `carriedFrame`, `topic`, `standInBack`, `hookResume`, `supposition`, `sentenceBefore`, `answer`, `listener`, `addressees`; no row for resume, pointers or tags.
- The reader links an unbound `zodozer` as `anaphor:content` with no `to` (row `resolve.content.unbound`, reach `none`).

## Decisions settled

- **Where the table goes** (autonomous, writing): a second table in word-reach's carry section, after the carry table, one row per mechanism with the columns *Key*, *Selector*, *Window*, *Fallback*; it links back only.
- **`unassigned-reserved.md` and the name resumes** (autonomous, pages and tools in line): the page holds no entry for a name resume, since `resumeUnbound` was a ruled rejection and not a reservation row. C1 confirms with `npm run unassigned-rows -- --taken` and adds a note under *Pronouns and plurality* only if the page's own rules call for one.
- **The shared fallback's reading key** (autonomous, following the grammar): an unbound `darth` and `er` keep their link keys (`lexReading:standInBack`, `hookJob:resume`), each with a row of reach `none` stating the fallback, as `resolve.content.unbound` does for `zodozer`.
