# prose-claims-trial

**Status:** IN PROGRESS, 2026-12-24, phase 1 done.

**Landable cut:** C3: D1, D3, D6, D7, D8, D9 and D10 hold through it

## Work map

The trial's sentences: 161 on 74 stage pages (51 beginner, 92 intermediate, 18 advanced), as `npm run grammar-rows -- --claims` lists them, plus the `e`-join sentence of `sentence-linkers.md#continue-x-overview`.

- D1 (types, literals, type test): C1, holds
- D2 (words job in the build, solver claims in `npm test`, failure print): C2 did the parser's half; C8 for the solver's, open
- D3 (what an edit reruns): C2, holds
- D4 (every word of a sample, outside the build): C2 built `npm run claims -- --every-word`; C7 runs it on real claims, open
- D5 (the job's time): C7, open
- D6 (whole sentences): C1, holds
- D7 (no empty pass): C1, holds
- D8 (named forms, a group for a group): C1, holds
- D9 (a respelling respells the frames): C3, holds
- D10 (`--claims` list): C3, holds
- D11 (every sentence claimed): C4, C5 and C6, open
- D12 (false claims fixed or `pending`): C1 did the mark; C4, C5 and C6 for the claims, open
- D13 (Topic, Sentence linkers, `choiceJoinOpens`): C5, open
- D14 (`grammar-tables.md`, `grammar-docs.md`): C2 wrote `grammar-tables.md#claims`; C7 for the rest, open
- D15 (the idea `prose-claims-everywhere.md`): C7, open
- D16 (`engine-diff -- --diff`): C7, open
- D17 (`npm run build`): C7, open
- D18 (`verify -- --since origin/main`): C7, open

- C1 (D1, D6, D7, D8): landable. Done: the claim type, the words a claim tries, the runner.
- C2 (D3): landable. Done: the build's `claims` job and its cache of passes.
- C3 (D9, D10): landable. Done: the quote check in `grammar-rows -- --check`, the `--claims` list, the respelling test.
- C8 (D2): landable. The claims the solver answers, in `npm test`.
- C4 (D11, D12): landable. The claims of the beginner pages, with the wording of the false ones.
- C5 (D11, D12, D13): landable. The claims of the intermediate pages, Topic, Sentence linkers and the message of `choiceJoinOpens` with them.
- C6 (D11, D12): landable. The claims of the advanced pages.
- C7 (D4, D5, D14, D15, D16, D17, D18): landable. The every-word run, the measured times, the meta docs, the idea, the last checks.

Forecast: 3 phases, the story's size: C8, C4 and part of C5 in the second, the rest in the third.

## Done items that hold

- D1: `src/grammar/claims.test.ts` (*the claim types refuse what no claim can mean*, by `@ts-expect-error` under `tsc`), and `grammar-rows -- --lint`
- D3: `scripts/lib/claims-run.test.ts`
- D6, D7, D8: `src/grammar/claims.test.ts`
- D9: `src/forms/retie.test.ts` (*respells a claim's frames around their gap*)
- D10: `npm run grammar-rows -- --claims`, 161 sentences

## Closed files

- `src/grammar/types.ts`
- `src/grammar/claim-words.ts`
- `src/grammar/claims.test.ts`
- `src/lint/claim-sentences.ts`
- `src/parse/slot-match.ts`
- `scripts/claims.ts`
- `scripts/lib/claims-run.ts`
- `scripts/lib/claims-run.test.ts`
- `scripts/grammar-rows.ts`
- `src/forms/retie.test.ts`

## Clusters left

1. C8 (D2): `src/grammar/claims.ts` (`Engine.follows`, `isSolved`, `runProblem`), a new test beside it that runs `claimsOf(GRAMMAR_SOURCES).filter(isSolved)` with the solver, `src/interpret/ask.ts` (read)
2. C4 (D11, D12): the grammar files whose rows cite the beginner pages, and those pages
3. C5 (D11, D12, D13): the same for the intermediate pages, `src/grammar/topic.ts`, `src/grammar/dependents/linkers.ts`
4. C6 (D11, D12): the same for the advanced pages
5. C7 (D4, D5, D14, D15, D16, D17, D18): `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`, `docs/backlog/ideas/prose-claims-everywhere.md`

## Open files

- `src/grammar/claims.ts`: C8 may need `follows` widened; the `given` branch of `breakOf` calls `engine.follows(given, follows)`, each with its gap filled where it has one.
- `docs/meta/grammar-tables.md`: `#claims` says nothing yet of where the solver's claims run (C8), nor when a sentence is `untestable` beyond the table row (C7).

## Facts

- **Writing a claim.** `claims: [ … ]` in a grammar file, after `prose`: `{ cite: { anchor, quote }, works | refused+by | worksIn+soWorksIn | given+follows, fill: [slot, [slot, slot]], pending? }` or `{ cite, untestable }`. The quote is the sentence as the page writes it, links included; whitespace, `*`, `_` and fragment tags do not count. Then `npm run -s claims` (seconds) and `npm run -s grammar-rows -- --check --lint`.
- **Slots.** Roles are jobs (`subject`, `object`, `extraNoun`, `verb`, `adjective`, `adverb`, `nextDescriber`, `stance`, `joiner`, `act`); endings are `concrete` (`-l`), `abstract` (`-m`), `named` (`-n`), `resume` (`-r`). `roles: ["adjective"]` picks out `gl-` words, numbers, joins and seam words too: narrow it with `notGl`, `reading: ["ordinary"]`, `family: ["content"]` or `endings` when the sentence speaks of less. `{ set: "parser.JOIN_SERIES", roots: […], roles: ["joiner"] }` needs `endings`, or it tries the stand-in words `xern` and `xerth`. `{ kind: "hook" }` finds 40 words.
- **A form counts as held** when a word tried or in a frame is it, is it plus a role letter, or is it plus an ending; `-x` and `x-` match a word's end and start, a lone vowel run or letter any word that holds it (`holds`, `src/grammar/claims.ts`).
- **Known false claims.** *A topic word takes the same adjectives and hooks as any noun*: ordinary adjectives break it (`predicateBeforeNoun`), as does a hook with `blarl` (`shortReplyNoSentence`); it stays `pending` for the user, as the story says. The four `e` joins are refused with `choiceJoinOpens` as the page says, but `xer` breaks its advice to join the clauses in one sentence.
- **Costs measured:** 1 ms a parsed sentence, about 2 s to build the pool of words; every adjective is about 1,500 kinds.
- `slotMatches` gained the slot fields `gl` and `notGl`; no row uses them yet.
- The build's slowest jobs: `test` (157.6 s cold, alone after the others), `round-trip variants` (104.7 s cold).
- Approach check: preflight, a work list of one recipe (a claim per sentence): kept, since the claims are data the story's one general mechanism runs, and trying them one sentence at a time is what the user asked for.

## Decisions settled

- **Where a claim lives** (autonomous, code shape): in the grammar file whose rows cite its page's section.
- **What a pass is keyed by** (autonomous, code shape): the claim, the kinds it tried, and the parser's code, rows (their cites, prose, summaries and claims left out) and closed-word lists. The dictionary counts only by its kinds of word.
- **`pending`** (autonomous, code shape): an optional reason on each kind of claim that runs.
- **The trial's sentences** (autonomous): the story's phrases, matched outside inline code, in a prose sentence with a backticked form.
- **Several slots in a fill** (autonomous): every row of words up to 2,000; past that, each word of a slot beside three words of every other, since hooks with every `bl-` word come to tens of thousands.
- **The test of every word** (autonomous): a mode of the job's script that nothing runs on its own, since every file `npm test` finds runs in the build.
