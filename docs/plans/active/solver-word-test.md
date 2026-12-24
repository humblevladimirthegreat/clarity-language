# Solver word test: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 done: C1 is built, and C2 is next.
**Landable cut:** C1: D2 and D4 hold through it.

## Work map

- D1, a build job that removes and swaps words and fails on an unnoticed one: C1 built the walk, C4 builds the job. Open.
- D2, the harmless list as typed data, with tests for an entry that covers nothing and a quote the page lost: C1. Holds.
- D3, every unnoticed word is harmless, reported or known, and a known line that comes right fails: C2, C6 and C3. Open.
- D4, tests that `zar` for `zal` and `haxal` for `hal` are caught: C1. Holds.
- D5, a test that a prose edit with no example changed does not run the job: C4. Open.
- D6, `docs/meta/solver.md` says what the job checks: C1 wrote the section, and C5 adds the job's name and when it runs. Open.
- D7, `npm run sweep -- --diff` shows only parts now reported left out: C3. Open.
- D8, `npm run build` passes: C5. Open.
- D9, `npm run verify -- --since origin/main` passes: C5. Open.

Clusters, with a forecast of 4 phases (the story is resized to 4):

- C1 (D2, D4): landable. Built: the walk, the two typed lists, the quote check, the tests and the page section.
- C2 (D3): landable. Sort the stance words, the pronouns and every removal, about 100k. The lists are data that only a scratch run reads until C4.
- C6 (D3): landable. Sort the join words, the restrictors and the hooks, about 100k.
- C3 (D3, D7): landable. The translator reports the parts it drops, about 100k in slices of the translator.
- C4 (D1, D5): not landable (the job fails until C2, C6 and C3 have settled every unnoticed word).
- C5 (D6, D8, D9): landable. The page, the `#known` table, the checks and the landing.

## Done items that hold

- D2: `src/interpret/word-test.test.ts`, *word test: the lists*, in phase 1.
- D4: `src/interpret/word-test.test.ts`, *catches zar for zal, and haxal for hal*, in phase 1.

## Closed files

- `src/forms/word-swaps.ts`
- `src/interpret/word-test.ts`
- `src/interpret/word-test-quotes.ts`
- `src/interpret/word-test.test.ts`
- `src/grammar/check.ts`

## Clusters left

1. C2 (D3): `src/interpret/word-test-lists.ts`. The kinds: stance and overlay words, pronouns, and all 355 removals. Read each cited section by its agent summary.
2. C6 (D3): `src/interpret/word-test-lists.ts`. The kinds: join words in every role, stand-ins, restrictors, hooks.
3. C3 (D3, D7): `src/interpret/translate.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/accounting.test.ts`, by slices. Each case C2 and C6 find that is neither harmless nor a known line.
4. C4 (D1, D5): new `scripts/word-test.ts`; `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-cache.ts`, `scripts/lib/build-job-cache.test.ts`, `scripts/build-job-reads.ts`, `scripts/lib/build-job-reads.json`, `package.json`, `docs/meta/test-caches.md`.
5. C5 (D6, D8, D9): `docs/meta/solver.md`, the `#known` table of `solver-testing.md`, the landing.

## Open files

- `src/interpret/word-test-lists.ts`: `HARMLESS_WORDS` is empty, and `KNOWN_WORDS` holds one mark, `zar` for `zal`. It covers 54 cases, `zexal` swapped for `zexar` among them, and nobody has checked that those hooked ones are the same fault.
- `docs/meta/solver.md`: the section `#word-test` names no job; C5 adds the job's name and what makes it run.

## Facts

- `runWordTest(examples: { file, text }[], tables)` returns `{ sentences, tried, parsed, unnoticed }`. An `Unnoticed` holds `file`, `text`, `word`, `change` (`removal` or `swap`), `to` (the word put in, a `LexWord`), `said` and `edited`.
- `wordTestProblems(unnoticed, harmless, known, tables)` returns the failure lines: words nothing covers, harmless entries and known marks that cover nothing. It asks the known marks first.
- `HarmlessWord` is `{ slot, change, to?, why, quotes }`, with `quotes` a list of `{ anchor, quote }`; `KnownWord` is `{ slot, change, to?, statement }`. `change` is `removal`, `swap` or `both`, and `to` is a `Slot` for the word put in.
- `covers` matches with `slotMatches` and passes no hook job, so an entry's slot cannot name `job`.
- No page example swaps `hal` for `haxal` unnoticed: D4's test uses a sentence of its own, `zazozon vozuyel hal blozulul.` A mark for that `#known` line covered only other swaps (`huxal`, `hoexual`), so it was taken out. D3 asks that each known line which comes right fails, so C4's job has to try the `#known` sentences that no example reaches beside the page examples, or their marks cover nothing.
- A slot cannot say that a join word has no hook, so an entry on `hal` also matches `huxal`: print what each new entry covers (`tmp/scratch/known.ts` does it for the known marks) before keeping it.
- `quoteProblems(entries, readPage)` fails a quote its section lost and one that is part of a sentence; `npm test` runs it over `HARMLESS_WORDS`.
- The examples are `walkAccounting(tables).whole`, kept where `classifyAgebenSpan(text)` is `sentence`. No module does this filter yet: only the scratch script does, so C4's job has to.
- The run of C1's code: 2,674 sentences, 75,145 changes tried, 28,025 still parse, 4,923 unnoticed (355 removals, 4,568 swaps) in 239 kinds. The walk took about 9 s and the test about 19 s. Nothing has been sorted: how many are harmless is not known.
- The largest kinds of swap, by count: a stance evidential for another (2,124), the ending or series of `zal` (241), of `bal` (179) and of `zol` (144), a stand-in `blarl` (113), a subject pronoun such as `zuwen` for `zuwenx` (101), a stand-in `darl` (96), a stance MAY word (92), a stance plan word (90).
- The scratch scripts, not tracked and in this worktree only: `tmp/scratch/run1.ts` writes `tmp/scratch/un.tsv` (change, word, word put in, sentence, changed sentence), and `tmp/scratch/group.ts FILE N` groups that file by kind with N examples each. Run them with `npx --no-install tsx --max-old-space-size=8000`.
- A stance word with a row of its own often goes to `Translation.notes` by design: the channel rows in `src/grammar/knowing/channels.ts`, the mirative in `src/grammar/residue/contrary.ts` and the attitude word in `src/grammar/feelings/more.ts` each say so in `table.program`.
- A place on a described person is dropped with no report: `zazozon gedam bledavol blezahol bal vehohel.` writes only `ehohe(z(azozo))`. No question was asked of it, so whether an answer comes out wrong is open.
- The lint `inventory sides` refuses a word's letters in `src/interpret/`: a read of `word.raw` goes in `src/forms/`, as `word-swaps.ts` does.
- The build job cache keys a job on the blob hash of each file its record read, so a job that reads the grammar pages runs again on any prose edit.
- `solver-testing.md` counts 148 unnoticed removals over 2,228 sentences, from an earlier prototype that was not compared with this walk.

## Decisions settled

- **A note is no report** (autonomous). Only `Translation.left` counts as the translation reporting a part. A linker goes to `notes`, so counting notes would hide the `#known` line `zazozon vehohel. xezem xun zazozor vowurol.`
- **What a swap changes** (autonomous). One part of a closed word at a time, its role kept: the whole member of an act word, a pronoun, an overlay sense or a hook, and of a join word its series, its ending, or its hook put in, changed or taken out.
- **An entry may name the word put in** (autonomous). The story's harmless entry has a slot, a change and a reason; `to` is added, since one swap of a word may be harmless and another not.
- **Wrong answers not yet in `#known`** (autonomous). Each gets a line in the epic's `#known` table and a mark in `KNOWN_WORDS`, since `solver-wrong-answers` fixes what that table holds.
- **The job's key** (autonomous). The job table states that a job reads only the example sentences of the grammar pages, and the cache keys it on those sentences in place of the pages' blob hashes. The quote check reads prose, so it runs in `npm test`, not in the job.
