# Solver word test: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 3 done: C1, C2, C6 and C4 are built, and C3 is next.
**Landable cut:** C4: D2 and D4 hold through it.

## Work map

- D1, a build job that removes and swaps words and fails on an unnoticed one: C1 built the walk and C4 the script, and C7 puts it in the build. Open.
- D2, the harmless list as typed data, with tests for an entry that covers nothing and a quote the page lost: C1, filled by C2 and C6. Holds.
- D3, every unnoticed word is harmless, reported or known, and a known line that comes right fails: C3 is left, with 875 words. Open.
- D4, tests that `zar` for `zal` and `haxal` for `hal` are caught: C1. Holds.
- D5, a test that a prose edit with no example changed does not run the job: C4 wrote the test, on a job of its own, and C7 gives the real job that key. Open.
- D6, `docs/meta/solver.md` says what the job checks: C1 wrote the section, and C5 adds the job's name and when it runs. Open.
- D7, `npm run sweep -- --diff` shows only parts now reported left out: C3. Open.
- D8, `npm run build` passes: C5. Open.
- D9, `npm run verify -- --since origin/main` passes: C5. Open.

Clusters:

- C1 (D2, D4): landable. Built.
- C2 (D3): landable. Built.
- C6 (D3): landable. Built: the join words, the stand-ins, the restrictors and the hooks are sorted.
- C4 (D1, D5): landable. Built: the script and the job key, with no row in the job table yet.
- C3 (D3, D7): landable. The translator reports the parts it drops, about 100k in slices of the translator: 145 removals and 730 swaps.
- C7 (D1, D5): landable. The job's row and its record, about 15k. It goes after C3, since the job fails until C3 has settled every word.
- C5 (D6, D8, D9): landable. The page, the checks and the landing.

## Done items that hold

- D2: `src/interpret/word-test.test.ts`, *word test: the lists*, in phases 1 to 3.
- D4: `src/interpret/word-test.test.ts`, *catches zar for zal, and haxal for hal*, in phase 1.

## Closed files

- `src/forms/word-swaps.ts`
- `src/forms/word-reads.ts`
- `src/interpret/word-test.ts`
- `src/interpret/word-test-quotes.ts`
- `src/interpret/word-test.test.ts`
- `src/interpret/accounting-walk.ts`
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

## Clusters left

1. C3 (D3, D7): `src/interpret/translate.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-types.ts`, `src/interpret/accounting.test.ts`, by slices. The dropped parts are listed under Facts.
2. C7 (D1, D5): `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-reads.json`. The row and the record are under Facts.
3. C5 (D6, D8, D9): `docs/meta/solver.md`, the landing.

## Open files

- `src/interpret/word-test-lists.ts`: C3 takes off a mark or an entry that covers nothing once its words are reported. The script names each one.
- `docs/backlog/epics/solver-testing.md`: the sentence above the `#known` table says that no part is reported left out. After C3 that is no longer so of the lines whose part it reports; say which.
- `docs/meta/solver.md`: the section `#word-test` names no job; C5 adds the job's name, `npm run word-test`, and what makes it run.

## Facts

**The script**

- `npm run word-test` prints each failure and a count, in about 45 s; `-- --limit 0` prints them all. It exits 1 on a failure. Today: 2,681 sentences, 75,476 changes tried, 4,945 unnoticed, 875 failures.
- It tries the statements of `KNOWN_WORDS` beside the page examples, so the mark of a line that no example reaches still covers something.
- It reads the pages through `exampleView(markdown)`, which keeps the code spans, their markers and the fenced blocks. The view gives the same 2,674 example sentences as the whole pages.

**The job's row (C7).** `JobCache` has a field `pages?: "examples"`, which keys a job on that view of the grammar pages. The row for `BUILD_JOBS`, beside `round-trip variants`: `{ label: "word test", ...tsx("scripts/word-test.ts"), cache: cached("scripts/word-test.ts", { pages: "examples" }) }`. If the job reads or writes `tmp/cache/lookahead.json`, name it under `caches`, as `round-trip variants` does. Then run `npm run build-job-reads -- --write "word test"` and commit the record.

**The walk and the lists**

- `wordTestProblems(unnoticed, harmless, known, tables)` returns the failure lines. It asks the known marks first, in the order of the list.
- `Unnoticed` now holds the hook jobs `job` and `toJob`, so a slot's `job` field works in an entry (`{ kind: "hook", job: ["discourse"] }`).
- `HarmlessWord` is `{ slot, change, to?, why, quotes }`, and `KnownWord` is `{ slot, change, to?, statement }`. The helpers are `members`, `among`, `between`, `known` and `list(series, ...endings)`, a join of any role but a stance or an act word.
- A quote is the page's raw Markdown in whole sentences; `*`, `_`, spaces and `{data-form=…}` do not count.
- `npm run page-readers -- --write` runs after each change of the harmless list.
- The marks of C6 are wide in what they cover, since a slot cannot see arity, a nested list or a word beside it. The mark on `-r` (`zar`) and the one on blanks (`derl zar`) also cover hooked joins and joins that the program writes as `ls(..)`.

**How a word is sorted.** Ask the solver both ways with `node scripts/reading.mjs probe`. A *yes* to something the page leaves open is a known line; an *unknown* with nothing reported is C3's to report; a page sentence saying the claim is the same makes the word harmless.

**The parts C3 has to report**, each dropped with an empty `left`. First what C6 found:

- **A join that the program writes as one bare term `ls(n,role)`** (58 sentences): the term holds no series, ending, hook or landmark, so *nothing*, *something* and *nobody at the house* are one term. Among them are `zazozon dal vayebel.`, `zazozon dar vayebel.`, `zazozon val.`, `zayan varx.`, `zexar bledohel vehohel.`, `doxar bluwen vuzuvem.`, `zazozon zexal blohahal vowurol.`, `zazozon zahelan zol voguvol.` and `zazozon vowurol veruvol vol.`
- **The ending of a rank join that compares** (about 42 sentences): `zazozon zalazun zol gamahum.` gives the program of `zom`, `zon` and `zor`. The answers are right (*unknown*), and `zaol` against `zaom` and `zaon` is the same. Report the other endings, so that the `zol` sentence stays whole.
- **A denied list closed by another join than *and* or *exactly one***: `vowurol veruvol val vul.` gives the program of `vol vul`, `vaol vul`, `vul vul` and `vual vul`, and so do `zalazun dedal dehedel dal dul vozedal.`, `zazozon zalazun zal zul vowurol hwuvol.` and `zazozon el blohahal blezahol bal blul.` Report those other joins, not `val vul`.
- **A list of adjectives inside another**: `zazedal gerulol gamezem gul gelazem gal.` is written as three denials, though the page says *big, and neither red nor small*. Its wrong *no* is in `#known`.
- **An island inside a list**: `zodozel gerulol { gamezem gul } gal vowurol.`, `zazozon { zalazun zal } zam vowurol.`

Then what C2 found:

- a number on a noun that is no plain count: a place in a row (`zodozel growal vowurol.`), a label (`gruebal`), *more than one* (`gral`, `gram`, `grar`), countless and hyperbole (`grawal`, `gramowal`, `grabawal`, `grawagel`);
- what stands on a name or a resume: `gaham blazahol`, `gobom bluhunan`, `gohom blowulal`, `gevam`, `gegalom`, `gedam`, `growamol blazozon`, `g#2e0 blazozon`, `g@#2e-1`, `grodon`, `gubulel` on `dodozer`, and `wawum guzemel` on `dahelan`, whose phase word goes;
- an adjective on a noun inside another part: after a hook or an identity word (`om blazozon gelazem`, `oel zahelan gadamul`, `gorel blazozon guzemel`), in a content clause (`darl zazozon gonumul vehohel`), and on a call (`yalazun guzemel.`, `glonumul yalazun.`, `yalon golowon.`);
- the members of a list the program writes as `ls(..)`: two *and* lists in one clause, a list acting as one (`zazozon zalazun zal dogozelx gragel vayebel.`, `zodozel zogozel zal garolemx.`), a list after a place or likeness word (`hedam bledavol blezahol bal`), rank and order lists of verbs, `zaol` and `zol` with a verb, open lists (`zexam`, `zom`), and `zuvayal al zazozon zalazun zal`;
- the landmark of a relation on a universal (`zual gaham blanaham vowurol.`, `zual gobom bluvayal vezuvel.`, `zual gewem blazozon vowurol.`), which is written as the kind `isa(X, aha)`;
- a sentence that writes no claim at all: `zazozon dur vayebel.`, the act in `zodozel vezuvel el blur.`, a lone sake word with no act before it (`thawethum blawan.`, `yalazun thawetham.`), and `doxar bluwen vuzuvem.`, whose `bluwen` goes;
- `blalazun` in `zazozon venumuthel blalazun.` and `wegeron` in `zededel wegeron gabedul.`;
- not found by the walk: with two calls, *you* names no one (`yazozon yalazun zawanx vehohel.`, asked `zazozon vehohel.`: unknown).

**How C3 can report.** `leave()` pushes to `left` and writes nothing of the reading, so it would turn right answers into *unknown* (`zalazun gaham blazahol vowurol.`, asked `zalazun vowurol.`: yes today). D7 asks that no answer changes, so a dropped part needs a line in `left` beside a reading that is still written. What the solver jobs do with a reading that has both is unchecked. The accounting guard (`readingParts`, `accountReading`, `closeReading`) covers frames, links, SHARED details, blanks and lists, and no detail of a term: making each detail a part that a row must use would settle most of the list above at once.

**The scratch scripts**, not tracked and in this worktree only, run with `npx --no-install tsx --max-old-space-size=8000`:

- `tmp/scratch/cov.ts` prints how many words each entry covers with a sample, and writes the open ones to `tmp/scratch/open.json`.
- `tmp/scratch/prog.ts FILE` prints the program lines, the left parts and the notes of each sentence of a file.

**Other facts**

- The lint `inventory sides` refuses a word's letters in `src/interpret/`: a read of `word.raw` goes in `src/forms/`, as `word-swaps.ts` does.
- `welazem` before a restrictor (`zazozon vowurol welazem hual.`) falls under the harmless entry for degree words, since a slot cannot see the next word. Asked after `zazozon vowurol hual.`, it is answered *yes*, the fault of the known line `zazozon vowurol hal.`

## Decisions settled

- **A note is no report** (autonomous). Only `Translation.left` counts as the translation reporting a part.
- **What a swap changes** (autonomous). One part of a closed word at a time, its role kept.
- **An entry may name the word put in** (autonomous). `to` is added to the story's entry, since one swap of a word may be harmless and another not.
- **Wrong answers not yet in `#known`** (autonomous). Each gets a line in the epic's `#known` table and a mark in `KNOWN_WORDS`, since `solver-wrong-answers` fixes what that table holds.
- **A wrong answer whose part C3 reports** (autonomous). It has a line in `#known` and no mark, since a mark would cover nothing once the part is reported: `doxar bluwen vuzuvem.`, `zalazun dedal dehedel dal dul vozedal.` and `zazedal gerulol gamezem gul gelazem gal.` The line `zazozon dal vayebel.` has none either, since the mark of `zazozon zalazun zar vowurol.` covers its swaps.
- **Where a word goes** (autonomous). Harmless takes a page sentence saying that the claim stays the same. A *yes* to something the page leaves open is a known line. An *unknown* with nothing reported is C3's to report.
- **An open list is not a closed one** (autonomous). `joins.md#join-endings` says that `-l` claims a complete list and `-m` does not, so *yes* to `zal` after `zam` is a known wrong answer, on every set join.
- **The time of a live or remembered claim is a known fault** (autonomous). The page places a LIVE claim in the present and a MEMORY claim in the past, and the program holds no time, so a memory answers a question about now.
- **The job's key** (autonomous). The job reads the pages through `exampleView`, and the cache keys it on that view in place of the pages' blob hashes. The quote check reads prose, so it runs in `npm test`, not in the job.
