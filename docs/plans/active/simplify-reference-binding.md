# simplify-reference-binding: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1. Decided by agent: none.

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

- D2: phase 1 C1 (`src/parse/resolve.test.ts`, topic tests).
- D3: phase 1 C1 (`resumeUnbound` gone; `resolve.content.unbound` accepts `zamananur vowurol.`; `darth` / `er` fallback cited on `word.reading.standInBack` and `hookJob.resume`).
- D6: no entry to record (`npm run unassigned-rows -- --taken "zamananur vowurol."`: no row rejects it).

## Closed files

`src/parse/resolve.ts`, `src/parse/enforce-binding.ts`, `src/parse/resolve.test.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/parse.test.ts`, `src/retie/retie-tokens.test.ts`, `src/grammar/pronouns/{resume,pointers}.ts`, `src/grammar/topic.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/hooks/in-clause.ts`, `docs/grammar/beginner/pronouns.md`, `docs/grammar/intermediate/{topic,stand-in-vowels,in-clause-hooks}.md`, `docs/grammar/cheat-sheets/people-pointing.md`, `docs/grammar/terminology.md`.

## Clusters left

1. **C2 merge**, settles D1, D4 and D5 in the carry slots (leaf done, committed as `23f249a25` on the worktree branch, not merged): `npm run unit-worktree -- merge C2 --generate simplify-reference-binding --trailer "Co-Authored-By: …"` after step 2's fix is in, or merge first and fix the generator failure. Files: `src/parse/discourse-slots.ts`, its test, `docs/meta/interpreter.md`, `docs/grammar/intermediate/{word-reach,tag-pronouns,resume-sense,sentence-linkers}.md`.
2. **C3, after the merge:** `scripts/cheat-sheet-blocks.ts` `SLOT_NAMES` (~line 317) needs `resume: { what: "The most recent word with each stem", readBy: "A resume on \`-r\`" }`, `rolePointer: { what: "The latest sentence with someone in each part", readBy: "A role pointer" }`, `tag: { what: "Who each tag names", readBy: "A tag on \`-r\`" }` (tsc fails without them); then `cheat-sheet-blocks --write`, `page-readers --write`, each committed alone; delete the hand table "Three more pointers carry on too" in `docs/grammar/cheat-sheets/word-reach.md` (~116-122).
3. **C4, the sentence-before readers:** the leaf wrote on `sentence-linkers.md#past-a-period` that a linker, discourse hook, polar word or short reply with no sentence before it is not a sentence, and the binding table's row 9 says *None: not a sentence*; the parser accepts `yaol.` and `xezem zazozon vehohel.` as first sentences (`har.` is rejected). Either soften both to what the parser does, or make it a parser rejection (new rejection: review-later). Recommendation: soften now, note the rejection as a follow-up.
4. **End:** D7, D8 (`verify --changed`, then the full verify), D9.

## Open files

None.

## Facts

- New `SlotId`s (after `topic` in `SLOT_IDS`): `resume` (links `anaphor anaphor:content`), `rolePointer` (`anaphor anaphor:pointer`), `tag` (`anaphor anaphor:tag`, bound tags too); a new value and a goodbye end each (plain `ends`), quote blocks, aside passes, shared.
- A new conversation after a goodbye clears `ctx.antecedents`, `ctx.anchors` and `ctx.turns` in `enterMove`; a cite already resolves on its own, so the quote windows held before.
- `src/retie/verify.ts:119` names a dead rejection id `shortResumeUnbound` (pre-existing; a follow-up).
- A resume left on an old root after a retie now parses and fails as binding drift (`resume … binds nothing, expected …`, blocking), not as a parse rejection.

## Decisions settled

- **Where the table goes** (autonomous, writing): a second table in word-reach's carry section, after the carry table, one row per mechanism with the columns *Key*, *Selector*, *Window*, *Fallback*; it links back only.
- **`unassigned-reserved.md` and the name resumes** (autonomous, pages and tools in line): the page holds no entry for a name resume, since `resumeUnbound` was a ruled rejection and not a reservation row. C1 confirms with `npm run unassigned-rows -- --taken` and adds a note under *Pronouns and plurality* only if the page's own rules call for one.
- **The shared fallback's reading key** (autonomous, following the grammar): an unbound `darth` and `er` keep their link keys (`lexReading:standInBack`, `hookJob:resume`) with no `to`; the fallback is cited on their existing rows, since the parser cannot trace a reach row for a binding the reader makes.
