# prose-claims-trial

**Status:** IN PROGRESS, 2026-12-24, phase 3 done.

**Landable cut:** C6: D1, D2, D3, D4, D6, D7, D8, D9, D10, D11, D12 and D13 hold through it

## Work map

The trial's sentences: 161 on 74 stage pages (51 beginner, 92 intermediate, 18 advanced), as `npm run grammar-rows -- --claims` lists them, plus the `e`-join sentence of `sentence-linkers.md#continue-x-overview` and its advice. Every one has its claims.

- D1 (types, literals, type test): C1, holds
- D2 (words job in the build, solver claims in `npm test`, failure print): C2 and C8, holds
- D3 (what an edit reruns): C2, holds
- D4 (every word of a sample, outside the build): C2 built `npm run claims -- --every-word`, which passed at phase 3's end on its sample of 12 claims (36,106 words, 0 kinds that disagree); C7 runs it again only after a change to `src/grammar/claim-words.ts`, holds
- D5 (the job's time): C7, open
- D6 (whole sentences): C1, holds
- D7 (no empty pass): C1, holds
- D8 (named forms, a group for a group): C1, holds
- D9 (a respelling respells the frames): C3, holds
- D10 (`--claims` list): C3, holds
- D11 (every sentence claimed): C4, C5, C9 and C6, holds
- D12 (false claims fixed or `pending`): C4, C5, C9 and C6, holds
- D13 (Topic, Sentence linkers, `choiceJoinOpens`): C9, holds
- D14 (`grammar-tables.md`, `grammar-docs.md`): `grammar-tables.md#claims` is written but for when a sentence is `untestable`; C7 for the rest, open
- D15 (the idea `prose-claims-everywhere.md`): C7, open
- D16 (`engine-diff -- --diff`): C7, open
- D17 (`npm run build`): C7, open
- D18 (`verify -- --since origin/main`): C7, open

- C1 (D1, D6, D7, D8): landable. Done.
- C2 (D3): landable. Done.
- C3 (D9, D10): landable. Done.
- C8 (D2): landable. Done.
- C4 (D11, D12): landable. Done: the beginner pages.
- C5 (D11, D12): landable. Done: the intermediate pages from `collectives.md` to `more-turn-words.md`.
- C9 (D11, D12, D13): landable. Done: the intermediate pages from `number-markers.md` to `word-reach.md`.
- C6 (D11, D12): landable. Done: the advanced pages.
- C7 (D5, D14, D15, D16, D17, D18): landable. The measured times, the meta docs, the idea, the last checks.

## Done items that hold

- D1, D6, D7, D8: `src/grammar/claims.test.ts`, and `grammar-rows -- --lint`
- D2: `src/grammar/claims-solved.test.ts` for the solver's claims, `scripts/claims.ts` in the build for the rest
- D3: `scripts/lib/claims-run.test.ts`
- D4: `npm run claims -- --every-word`, phase 3
- D9: `src/forms/retie.test.ts` (*respells a claim's frames around their gap*)
- D10: `npm run grammar-rows -- --claims`, 161 sentences
- D11, D12: `npm run grammar-rows -- --claims` (0 with no claim in each band) and `npm run claims` (0 failures, 3 pending)
- D13: the claims on `topic.md#topic` (one `pending`) and `sentence-linkers.md#continue-x-overview` (a `refused` one, and a `works` one on the advice)

## Closed files

- `src/grammar/types.ts`
- `src/grammar/claims.ts`
- `src/grammar/claims.test.ts`
- `src/grammar/claims-solved.test.ts`
- `src/lint/claim-sentences.ts`
- `src/parse/slot-match.ts`
- `scripts/claims.ts`
- `scripts/lib/claims-run.ts`
- `scripts/lib/claims-run.test.ts`
- `scripts/grammar-rows.ts`
- `src/forms/retie.test.ts`
- `docs/grammar/intermediate/sentence-linkers.md`
- `src/grammar/dependents/linkers.ts`
- every other grammar file under `src/grammar/` that holds `claims`

## Clusters left

1. C7 (D5, D14, D15, D16, D17, D18): `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`, `docs/backlog/ideas/prose-claims-everywhere.md`; `src/grammar/claim-words.ts` only when `--every-word` finds two words of one kind that disagree

## Open files

- `docs/meta/grammar-tables.md`: `#claims` says when a sentence is `untestable` only in the table row. `#claims-words` says the pool holds *a written span*, which it no longer does (a span is no word the pool can read, so a frame writes one: `zalazun d[…] varuyol.`), and does not name what it gained: laterals (`hewuhothazozon`), holders (`thebamazozon`), `-x` on closed forms, a number whose exponent has its own digits, and a root a fill names after each number body as a numeric prefix. It could also say that a frame's gap may stand inside a word (`x… zalazun vezuyol.` with citations as the fill, `zayan …x.`), which is how a claim compares one word under two role letters; and that a sentence's written number (`+25%`, `±0eK`) counts as named when a spoken word tried holds it.
- `docs/meta/grammar-docs.md`: to say that prose claims only what the examples or a claim show.

## Facts

- **Count of claims (for D15):** 332 claims on 163 sentences (the 161, and the two of the `e` joins): 178 `works`, 74 `given`, 47 `worksIn`, 8 `refused`, 25 `untestable`. By sentence, a sentence with several kinds counted in each: `works` 111, `given` 45, `worksIn` 31, `refused` 7, `untestable` 25. `npx --no-install tsx tmp/scratch/count.ts` prints them again (this worktree, in no commit).
- **Sentences with nothing but an `untestable` claim:** 5: `word-endings.md#greeting` (who a greeting is said to), `speech-moves.md#act-word-order` (a default order is advice), `pronouns.md#generic-pronoun` (what does not follow), `phonotactics.md#phonotactics-word-shape` (where a syllable starts), `hook-compounds.md#hook-compounds` (how the dictionary prints an entry).
- **Reasons for `untestable`,** which stands beside a tried claim for the part nothing checks: what the sentence says does *not* follow (the most common; the solver could answer it, so the idea may propose a sixth kind); whose a stance or a want is, and which ending is the more settled (no question of the solver asks it); a memory aid; a default order; who is spoken to; how a word is said or printed. The solver also leaves out the sake words.
- **False claims found (for D15), 5:**
  - Wording, fixed: `here-there.md#place-indefinites` named `bar` as *somewhere* where only `el blar` is a sentence.
  - Wording, fixed: `sentence-linkers.md#continue-x-overview` and the message and advice of `choiceJoinOpens` told the reader to join the clauses in one sentence, which `xer` refuses (`clauseJoinSeries`); they now name the joins that do it.
  - `pending`, the parser looks wrong: `joins.md#everything-ua`, a new-one pointer after `duwel` *a microphone* is refused (`pointerNewSpecial`), since the parser looks at the pronoun's root alone.
  - `pending`, the parser may be the side to change: `topic.md#topic`, a topic word takes a hook and no adjective of any kind (`predicateBeforeNoun`), nor a hook with a stand-in clause (`shortReplyNoSentence`). A second claim guards the hooks with an ordinary landmark, which hold.
  - `pending`, the parser looks wrong: `locative-relations.md#locative-relations`, a tag on `-l` is a landmark after a hook (`al blwal`) and none after a relation root (`hegalom blwal`: `blNoHost`, whose message asks for the host that stands there), though the tag on `-r` is one after both.
  - Near miss, left as it is: the page says that the `e` joins *can't start a sentence*, and `xer.` alone is a sentence (*anything*); the claim tries each before a clause, which is what the page means.
- **Solver gaps the drafts met** are in `docs/backlog/follow-ups.md`; where one stood in a sentence's way, the sentence took a claim the parser answers (`works` or `worksIn`), so a `given` claim is worth trying again once they close.
- **What honesty cost:** a first draft often failed for a word group wider than its sentence (a pronoun, a resume, a linker's root), and narrowing the fill was the work. About 40 of phase 3's 110 sentences needed a second draft, and nothing but the author's judgment says whether a narrowed fill is still as wide as the sentence. That is the main risk to weigh in D15's recommendation.
- **Costs measured so far (for D5, D15):** the claims' job with no pass kept took 42 s with all 332 claims (9 s with 85), one run, on a machine that other sessions share. The solver's test shard takes 48 s (8 s with 22 claims). The build's slowest jobs in phase 2: `test` 157.6 s cold, `round-trip variants` 104.7 s cold. C7 measures the job alone, with no pass kept and after a page edit.
- **`npm run claims -- --every-word`** took 37 s with every claim written.
- Approach check: preflight, a work list of one recipe (a claim per sentence): kept, since the claims are data the story's one general mechanism runs, and trying them one sentence at a time is what the user asked for.

## Decisions settled

- **Where a claim lives** (autonomous, code shape): in the grammar file whose rows cite its page's section.
- **What a pass is keyed by** (autonomous, code shape): the claim, the kinds it tried, and the parser's code, rows (their cites, prose, summaries and claims left out) and closed-word lists. The dictionary counts only by its kinds of word.
- **`pending`** (autonomous, code shape): an optional reason on each kind of claim that runs. Where one word of a group breaks a claim, a second claim guards the words that hold.
- **The trial's sentences** (autonomous): the story's phrases, matched outside inline code, in a prose sentence with a backticked form.
- **Several slots in a fill** (autonomous): every row of words up to 2,000; past that, each word of a slot beside three words of every other.
- **The test of every word** (autonomous): a mode of the job's script that nothing runs on its own, since every file `npm test` finds runs in the build.
- **What counts as a word to try** (autonomous, code shape): a retired root in its old role is no word, and a hooked join is tried only where a slot asks for one. A holder keeps its host's letters in its kind.
- **A written number a sentence names** (autonomous, code shape): `formsNamed` is met by a spoken word that holds the number, `±` standing for either sign and a capital for any digits.
