# Solver word test: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 2 done: C1 and C2 are built, and C6 is next.
**Landable cut:** C2: D2 and D4 hold through it.

## Work map

- D1, a build job that removes and swaps words and fails on an unnoticed one: C1 built the walk, C4 builds the job. Open.
- D2, the harmless list as typed data, with tests for an entry that covers nothing and a quote the page lost: C1, filled by C2. Holds.
- D3, every unnoticed word is harmless, reported or known, and a known line that comes right fails: C2 is done for the stance words, the pronouns and the removals; C6 and C3 are left. Open.
- D4, tests that `zar` for `zal` and `haxal` for `hal` are caught: C1. Holds.
- D5, a test that a prose edit with no example changed does not run the job: C4. Open.
- D6, `docs/meta/solver.md` says what the job checks: C1 wrote the section, and C5 adds the job's name and when it runs. Open.
- D7, `npm run sweep -- --diff` shows only parts now reported left out: C3. Open.
- D8, `npm run build` passes: C5. Open.
- D9, `npm run verify -- --since origin/main` passes: C5. Open.

Clusters:

- C1 (D2, D4): landable. Built.
- C2 (D3): landable. Built: the stance words, the pronouns and every removal are sorted.
- C6 (D3): landable. Sort the join words, the stand-ins, the restrictors and the hooks, about 100k: 1,675 swaps and one removal.
- C3 (D3, D7): landable. The translator reports the parts it drops, about 100k in slices of the translator: 145 removals and 64 swaps, and what C6 adds.
- C4 (D1, D5): not landable (the job fails until C6 and C3 have settled every unnoticed word).
- C5 (D6, D8, D9): landable. The page, the checks and the landing.

## Done items that hold

- D2: `src/interpret/word-test.test.ts`, *word test: the lists*, in phases 1 and 2.
- D4: `src/interpret/word-test.test.ts`, *catches zar for zal, and haxal for hal*, in phase 1.

## Closed files

- `src/forms/word-swaps.ts`
- `src/forms/word-reads.ts`
- `src/interpret/word-test.ts`
- `src/interpret/word-test-quotes.ts`
- `src/interpret/word-test.test.ts`
- `src/grammar/check.ts`
- `src/grammar/expand.ts`
- `src/parse/slot-match.ts`
- `src/parse/mark-context.ts`
- `scripts/page-readers.ts`

## Clusters left

1. C6 (D3): `src/interpret/word-test-lists.ts` and the table of `solver-testing.md#known`. The kinds: join words in every role, stand-ins, restrictors, hooks, and the removal of `al` in `zazozon varuyol xam al zalazun vehohel.`
2. C3 (D3, D7): `src/interpret/translate.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-types.ts`, `src/interpret/accounting.test.ts`, by slices. The dropped parts are listed under Facts.
3. C4 (D1, D5): new `scripts/word-test.ts`; `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-cache.ts`, `scripts/lib/build-job-cache.test.ts`, `scripts/build-job-reads.ts`, `scripts/lib/build-job-reads.json`, `package.json`, `docs/meta/test-caches.md`.
4. C5 (D6, D8, D9): `docs/meta/solver.md`, the landing.

## Open files

- `src/interpret/word-test-lists.ts`: C6 adds its entries and marks. The `zar` mark (`zal` for `zar` on a subject) covers 54 cases, `zexal` swapped for `zexar` among them, and nobody has checked that those hooked ones are the same fault.
- `docs/backlog/epics/solver-testing.md`: the `#known` table gains a line for each wrong answer C6 finds.
- `docs/meta/solver.md`: the section `#word-test` names no job; C5 adds the job's name and what makes it run.

## Facts

**The walk and the lists**

- `runWordTest(examples: { file, text }[], tables)` returns `{ sentences, tried, parsed, unnoticed }`. An `Unnoticed` holds `file`, `text`, `word`, `change` (`removal` or `swap`), `to` (the word put in, a `LexWord`), `said` and `edited`.
- `wordTestProblems(unnoticed, harmless, known, tables)` returns the failure lines: words nothing covers, harmless entries and known marks that cover nothing. It asks the known marks first.
- `HarmlessWord` is `{ slot, change, to?, why, quotes }`, with `quotes` a list of `{ anchor, quote }`; `KnownWord` is `{ slot, change, to?, statement }`. An entry with a `to` never covers a removal, so a fault of both kinds takes two marks.
- `word-test-lists.ts` has helpers: `members(set, ...jobs)` is a slot of some members of a set, `among(slot)` a swap inside a slot, `between(a, b)` a swap either way, and `known(statement, ...covers)` the marks of one line. `STANCE_JOIN` covers every `/th/` join, so C6 has none of those to sort.
- A slot names a member by its job where the set is keyed by job, the overlay sets, `closed.pronoun` and `parser.DEGREE_WORDS` among them, and by `root` for a join series (`root: "and"`).
- A quote is the page's raw Markdown, with its backticks, its links with their targets and its curly quotes; `*`, `_`, spaces and `{data-form=…}` do not count. Get one with a grep of the page.
- A slot cannot say that a join word has no hook, so an entry on `hal` also matches `huxal`, and it cannot say what stands beside the word.
- `npm run page-readers -- --write` runs after each change of the harmless list, since the pages' read-by blocks list its quotes.
- The examples are `walkAccounting(tables).whole`, kept where `classifyAgebenSpan(text)` is `sentence`. No module does this filter yet, so C4's job has to.
- No page example swaps `hal` for `haxal` unnoticed. D3 asks that each known line which comes right fails, so C4's job has to try the `#known` sentences that no example reaches beside the page examples, or their marks cover nothing.

**The counts:** 2,674 sentences, 75,145 changes tried, 4,923 unnoticed. After C2, 1,885 are open: 146 removals and 1,739 swaps. The walk and the test take about 45 s together.

**The scratch scripts**, not tracked and in this worktree only, run with `npx --no-install tsx --max-old-space-size=8000`:

- `tmp/scratch/cov.ts` prints how many words each entry covers with a sample, and writes the open ones to `tmp/scratch/open.json`.
- `tmp/scratch/c2.ts` writes each unnoticed word with its job labels to `tmp/scratch/c2.json`, and `python3 tmp/scratch/g.py KEYS FILTER N` groups that file.
- `tmp/scratch/prog.ts FILE` prints the program lines, the left parts and the notes of each sentence of a file.

**How C2 sorted a word.** A question is matched against the claim as read, not against the program's text, so a word the program drops can still be told apart by a question. `node scripts/reading.mjs probe` shows which: say one sentence, ask the other, both ways.

**The parts C3 has to report**, each dropped with an empty `left`:

- a number on a noun that is no plain count: a place in a row (`zodozel growal vowurol.`), a label (`gruebal`), *more than one* (`gral`, `gram`, `grar`), countless and hyperbole (`grawal`, `gramowal`, `grabawal`, `grawagel`);
- what stands on a name or a resume: `gaham blazahol`, `gobom bluhunan`, `gohom blowulal`, `gevam`, `gegalom`, `gedam`, `growamol blazozon`, `g#2e0 blazozon`, `g@#2e-1`, `grodon`, `gubulel` on `dodozer`, and `wawum guzemel` on `dahelan`, whose phase word goes;
- an adjective on a noun inside another part: after a hook or an identity word (`om blazozon gelazem`, `oel zahelan gadamul`, `gorel blazozon guzemel`), in a content clause (`darl zazozon gonumul vehohel`), and on a call (`yalazun guzemel.`, `glonumul yalazun.`, `yalon golowon.`);
- the members of a list the program writes as one bare term `ls(..)`: two *and* lists in one clause, a list acting as one (`zazozon zalazun zal dogozelx gragel vayebel.`, `zodozel zogozel zal garolemx.`), a list after a place or likeness word (`hedam bledavol blezahol bal`), nested lists (`gerulol { gamezem gul } gal`), rank and order lists of verbs (`vowurol veruvol vol`, `vaol`), `zaol` and `zol` with a verb, open lists (`zexam`, `zom`), and `zuvayal al zazozon zalazun zal`;
- the landmark of a relation on a universal (`zual gaham blanaham vowurol.`, `zual gobom bluvayal vezuvel.`, `zual gewem blazozon vowurol.`), which is written as the kind `isa(X, aha)`;
- a sentence that writes no claim at all: `zazozon dur vayebel.`, the act in `zodozel vezuvel el blur.`, a lone sake word with no act before it (`thawethum blawan.`, `yalazun thawetham.`), and `doxar bluwen vuzuvem.`, whose `bluwen` goes;
- `blalazun` in `zazozon venumuthel blalazun.` and `wegeron` in `zededel wegeron gabedul.`;
- not found by the walk: with two calls, *you* names no one (`yazozon yalazun zawanx vehohel.`, asked `zazozon vehohel.`: unknown).

**How C3 can report.** `leave()` pushes to `left` and writes nothing of the reading, so it would turn right answers into *unknown* (`zalazun gaham blazahol vowurol.`, asked `zalazun vowurol.`: yes today). D7 asks that no answer changes, so a dropped part needs a line in `left` beside a reading that is still written. What the solver jobs do with a reading that has both is unchecked. The accounting guard (`readingParts`, `accountReading`, `closeReading`) covers frames, links, SHARED details, blanks and lists, and no detail of a term: making each detail a part that a row must use would settle most of the list above at once.

**Other facts**

- The build job cache keys a job on the blob hash of each file its record read, so a job that reads the grammar pages runs again on any prose edit.
- The lint `inventory sides` refuses a word's letters in `src/interpret/`: a read of `word.raw` goes in `src/forms/`, as `word-swaps.ts` does.
- `welazem` before a restrictor (`zazozon vowurol welazem hual.`) falls under the harmless entry for degree words, since a slot cannot see the next word. Asked after `zazozon vowurol hual.`, it is answered *yes*, the fault of the known line `zazozon vowurol hal.`

## Decisions settled

- **A note is no report** (autonomous). Only `Translation.left` counts as the translation reporting a part.
- **What a swap changes** (autonomous). One part of a closed word at a time, its role kept.
- **An entry may name the word put in** (autonomous). `to` is added to the story's entry, since one swap of a word may be harmless and another not.
- **Wrong answers not yet in `#known`** (autonomous). Each gets a line in the epic's `#known` table and a mark in `KNOWN_WORDS`, since `solver-wrong-answers` fixes what that table holds.
- **Where a word goes** (autonomous). Harmless takes a page sentence saying that the claim stays the same. A *yes* to something the page leaves open is a known line. An *unknown* with nothing reported is C3's to report.
- **The time of a live or remembered claim is a known fault** (autonomous). The page places a LIVE claim in the present and a MEMORY claim in the past, and the program holds no time, so a memory answers a question about now.
- **The job's key** (autonomous). The job table states that a job reads only the example sentences of the grammar pages, and the cache keys it on those sentences in place of the pages' blob hashes. The quote check reads prose, so it runs in `npm test`, not in the job.
