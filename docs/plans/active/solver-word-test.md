# Solver word test: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 4 done: C1, C2, C6, C4 and C3 are built, and C7 is next.
**Landable cut:** C3: D2, D3, D4 and D7 hold through it.

## Work map

- D1, a build job that removes and swaps words and fails on an unnoticed one: C1 built the walk and C4 the script, and C7 puts it in the build. Open.
- D2, the harmless list as typed data, with tests for an entry that covers nothing and a quote the page lost: C1, filled by C2 and C6. Holds.
- D3, every unnoticed word is harmless, reported or known, and a known line that comes right fails: C3. Holds.
- D4, tests that `zar` for `zal` and `haxal` for `hal` are caught: C1. Holds.
- D5, a test that a prose edit with no example changed does not run the job: C4 wrote the test, on a job of its own, and C7 gives the real job that key. Open.
- D6, `docs/meta/solver.md` says what the job checks: C1 wrote the section and C3 the dropped parts, and C5 adds the job's name and when it runs. Open.
- D7, `npm run sweep -- --diff` shows only parts now reported left out: C3. Holds.
- D8, `npm run build` passes: C5. Open.
- D9, `npm run verify -- --since origin/main` passes: C5. Open.

Clusters:

- C1 (D2, D4): landable. Built.
- C2 (D3): landable. Built.
- C6 (D3): landable. Built.
- C4 (D1, D5): landable. Built: the script and the job key, with no row in the job table yet.
- C3 (D3, D7): landable. Built: the translation reports each part its program does not hold.
- C7 (D1, D5): landable. The job's row and its record, about 15k.
- C5 (D6, D8, D9): landable. The page, the checks and the landing, about 25k.

## Done items that hold

- D2: `src/interpret/word-test.test.ts`, *word test: the lists*, in phases 1 to 4.
- D3: `npm run word-test`, 0 failures in phase 4 (2,681 sentences, 75,476 changes tried).
- D4: `src/interpret/word-test.test.ts`, *catches zar for zal, and haxal for hal*, in phase 1.
- D7: `npm run sweep -- --diff` in phase 4, against the fork `3ad40f517`: only `left` lines of reason `dropped` and their `unused` parts rose. No reading left the program, and no count of the self-answer check moved. C7 and C5 change no engine file, so it needs no rerun unless one of them does.

## Closed files

- `src/forms/word-swaps.ts`
- `src/forms/word-reads.ts`
- `src/interpret/word-test.ts`
- `src/interpret/word-test-lists.ts`
- `src/interpret/word-test-quotes.ts`
- `src/interpret/word-test.test.ts`
- `src/interpret/accounting-walk.ts`
- `src/interpret/translate-dropped.ts`
- `src/interpret/translate-dropped.test.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-types.ts`
- `src/interpret/translate-links.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/translate-margin.ts`
- `src/interpret/translate-members.ts`
- `src/interpret/solve-questions.ts`
- `src/interpret/self-answer.ts`
- `src/agent/permissions/check.ts`
- `src/spec/check-solve.ts`
- `src/grammar/check.ts`
- `src/grammar/expand.ts`
- `src/parse/slot-match.ts`
- `src/parse/mark-context.ts`
- `scripts/page-readers.ts`
- `scripts/word-test.ts`
- `scripts/lib/example-view.ts`
- `scripts/lib/build-job-cache.ts`
- `scripts/lib/build-job-cache.test.ts`
- `docs/meta/test-caches.md`
- `docs/meta/solver-jobs.md`
- `docs/meta/agent-permissions.md`
- `docs/backlog/epics/solver-testing.md`

## Clusters left

1. C7 (D1, D5): `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-reads.json`. The row and the record are under Facts.
2. C5 (D6, D8, D9): `docs/meta/solver.md`, the landing.

## Open files

- `docs/meta/solver.md`: the section `#word-test` names no job; C5 adds the job's name, `npm run word-test`, and what makes it run.

## Facts

**The script.** `npm run word-test` prints each failure and a count, in about 50 s; `-- --limit 0` prints them all. It exits 1 on a failure. It reads the pages through `exampleView(markdown)`, which keeps the code spans, their markers and the fenced blocks.

**The job's row (C7).** `JobCache` has a field `pages?: "examples"`, which keys a job on that view of the grammar pages. The row for `BUILD_JOBS`, beside `round-trip variants`: `{ label: "word test", ...tsx("scripts/word-test.ts"), cache: cached("scripts/word-test.ts", { pages: "examples" }) }`. If the job reads or writes `tmp/cache/lookahead.json`, name it under `caches`, as `round-trip variants` does. Then run `npm run build-job-reads -- --write "word test"` and commit the record. D5's test in `scripts/lib/build-job-cache.test.ts` is on a job of its own, so check that the real row has the same key field.

**Dropped parts (C3).** `droppedParts(tr, reading)` runs once a row has written a reading. Each part the program does not hold is a line of `Translation.left` with reason `dropped`, its words in `unused`, and the reading stays in the program. `leftWhole(line)` (`translate-types.ts`) is true of every other reason. `Translator.wrote` holds the lists and details the rows wrote, and `tr.write(…)` marks one that a row writes by its own path. The word test compares the program's lines, the items of a whole-list denial and the dropped parts, so a sentence with a dropped part is still tried for its other words.

**Other facts**

- The lint `inventory sides` refuses a word's letters in `src/interpret/`: a read of `word.raw` goes in `src/forms/`, as `word-swaps.ts` does.
- `npm run page-readers -- --write` runs after each change of the harmless list.
- Approach check: past forecast: not called for, since phase 4 of a forecast of 4 is within it.

## Decisions settled

- **A note is no report** (autonomous). Only `Translation.left` counts as the translation reporting a part.
- **What a swap changes** (autonomous). One part of a closed word at a time, its role kept.
- **An entry may name the word put in** (autonomous). `to` is added to the story's entry, since one swap of a word may be harmless and another not.
- **Wrong answers not yet in `#known`** (autonomous). Each gets a line in the epic's `#known` table and a mark in `KNOWN_WORDS`, since `solver-wrong-answers` fixes what that table holds.
- **A wrong answer whose part is reported** (autonomous). It keeps its line in `#known` and has no mark, since a mark would cover nothing. The epic names those lines above its table.
- **Where a word goes** (autonomous). Harmless takes a page sentence saying that the claim stays the same. A *yes* to something the page leaves open is a known line. An *unknown* with nothing reported is reported dropped.
- **An open list is not a closed one** (autonomous). `joins.md#join-endings` says that `-l` claims a complete list and `-m` does not, so *yes* to `zal` after `zam` is a known wrong answer, on every set join.
- **The time of a live or remembered claim is a known fault** (autonomous). The page places a LIVE claim in the present and a MEMORY claim in the past, and the program holds no time.
- **The job's key** (autonomous). The job reads the pages through `exampleView`, and the cache keys it on that view in place of the pages' blob hashes. The quote check reads prose, so it runs in `npm test`, not in the job.
- **A dropped part leaves its reading in** (autonomous). Leaving the whole reading out would turn right answers into *unknown*, which D7 forbids. A question with a dropped part is still asked, not `beyond`.
- **A bare list is dropped, though it answers itself** (autonomous). The matcher compares a list whole, so the same sentence asked back is *yes*. No row says anything of a member, so the list is reported.
- **Permissions report a dropped part** (autonomous). A turn with one is under `unread`, after the plainer reasons, and changes no verdict, as a reading left out does.
