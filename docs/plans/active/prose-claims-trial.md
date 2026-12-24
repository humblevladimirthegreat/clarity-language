# prose-claims-trial

**Status:** IN PROGRESS, 2026-12-24, phase 2 done.

**Landable cut:** C4: D1, D2, D3, D6, D7, D8, D9 and D10 hold through it

## Work map

The trial's sentences: 161 on 74 stage pages (51 beginner, 92 intermediate, 18 advanced), as `npm run grammar-rows -- --claims` lists them, plus the `e`-join sentence of `sentence-linkers.md#continue-x-overview`. The 51 beginner ones have their claims.

- D1 (types, literals, type test): C1, holds
- D2 (words job in the build, solver claims in `npm test`, failure print): C2 and C8, holds
- D3 (what an edit reruns): C2, holds
- D4 (every word of a sample, outside the build): C2 built `npm run claims -- --every-word`, and it passes on the beginner claims; C7 runs it on all, open
- D5 (the job's time): C7, open
- D6 (whole sentences): C1, holds
- D7 (no empty pass): C1, holds
- D8 (named forms, a group for a group): C1, holds
- D9 (a respelling respells the frames): C3, holds
- D10 (`--claims` list): C3, holds
- D11 (every sentence claimed): C4 did the beginner pages; C5, C9 and C6, open
- D12 (false claims fixed or `pending`): the same, open
- D13 (Topic, Sentence linkers, `choiceJoinOpens`): C9, open
- D14 (`grammar-tables.md`, `grammar-docs.md`): `grammar-tables.md#claims` is written but for when a sentence is `untestable`; C7 for the rest, open
- D15 (the idea `prose-claims-everywhere.md`): C7, open
- D16 (`engine-diff -- --diff`): C7, open
- D17 (`npm run build`): C7, open
- D18 (`verify -- --since origin/main`): C7, open

- C1 (D1, D6, D7, D8): landable. Done.
- C2 (D3): landable. Done.
- C3 (D9, D10): landable. Done.
- C8 (D2): landable. Done: `src/grammar/claims-solved.test.ts`.
- C4 (D11, D12): landable. Done: the beginner pages.
- C5 (D11, D12): landable. The intermediate pages from `collectives.md` to `more-turn-words.md`, by name, about 47 sentences.
- C9 (D11, D12, D13): landable. The intermediate pages from `number-markers.md` to `word-reach.md`, about 46 sentences, Topic and Sentence linkers among them, and the message of `choiceJoinOpens`.
- C6 (D11, D12): landable. The 18 sentences of the advanced pages.
- C7 (D4, D5, D14, D15, D16, D17, D18): landable. The every-word run, the measured times, the meta docs, the idea, the last checks.

## Done items that hold

- D1, D6, D7, D8: `src/grammar/claims.test.ts`, and `grammar-rows -- --lint`
- D2: `src/grammar/claims-solved.test.ts` for the solver's claims, `scripts/claims.ts` in the build for the rest
- D3: `scripts/lib/claims-run.test.ts`
- D9: `src/forms/retie.test.ts` (*respells a claim's frames around their gap*)
- D10: `npm run grammar-rows -- --claims`, 161 sentences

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

## Clusters left

1. C5 (D11, D12): the grammar files whose rows cite the pages from `collectives.md` to `more-turn-words.md`, and those pages where a claim is false
2. C9 (D11, D12, D13): the same for `number-markers.md` to `word-reach.md`; `src/grammar/topic.ts`, `src/grammar/dependents/linkers.ts`
3. C6 (D11, D12): the same for the advanced pages
4. C7 (D4, D5, D14, D15, D16, D17, D18): `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`, `docs/backlog/ideas/prose-claims-everywhere.md`

## Open files

- `src/grammar/claim-words.ts`: only for a shape of word that a claim needs and the pool lacks. `rootSpellings` spells a root's shapes, `spellings` the rest; a holder (`thabelazawan`), a numeric prefix, a lateral and a role pointer (`zwuzer`) are in no fill yet, only in frames.
- `docs/meta/grammar-tables.md`: `#claims` says when a sentence is `untestable` only in the table row (C7).

## Facts

- **Writing a claim.** `claims: [ … ]` in a grammar file, after `prose`: `{ cite: { anchor, quote }, works | refused+by | worksIn+soWorksIn | given+follows, fill: [slot, [slot, slot]], pending? }` or `{ cite, untestable }`. The quote is the sentence as the page writes it, links included.
- **The drafting tools**, in this worktree's `tmp/scratch/` (in no commit): `npx --no-install tsx tmp/scratch/trial-context.ts BAND [FROM] [TO]` prints each sentence of a band with its paragraph, its example, and the grammar files that cite its section. `draft-lib.ts` tries a list of drafts on the parser and the solver before they go in a file: `draft-beginner.ts` shows the shape (`at: "page.md#id :: first words of the sentence"`, `file`, `claims`), takes words of an anchor to pick drafts and `-v` for every break, and `--write` puts the claims in the grammar files once no draft fails. `jobs.ts SET…` prints a set's members by job, `kind.ts WORD…` how a word reads alone.
- **After a cluster:** `npm run -s claims`, the test `src/grammar/claims-solved.test.ts`, `npm run -s claims -- --every-word` when the pool changed, `npm run -s grammar-rows -- --check --lint --render --prose`, `npm run page-readers -- --write` (it counts the cites, so each page with a new claim changes; commit it alone), `npm run test-doc-reads -- --write` on the tests edited.
- **Slots.** Roles are jobs (`subject`, `object`, `extraNoun`, `verb`, `adjective`, `adverb`, `nextDescriber`, `stance`, `joiner`, `act`); `roles: []` is a citation. Endings are `concrete` (`-l`), `abstract` (`-m`), `named` (`-n`), `resume` (`-r`). Vowels are `open` (`a`), `front` (`e`), `back` (`o`), `close` (`u`), and `openFront` and the like for a pair. *Any noun* is `family: ["content"], reading: ["ordinary"], plural: false, notSet: "closed.pronoun"`, with `notBl` or `bl` on `/b/` and `notGl` on `/ɡ/`. Leave out `plural: false` and the `-x` words come in, most of them refused.
- **Words by kind.** An ability word is `reading: ["ability"]`, a restrictor `{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["adverb"] }` (`hual`; `parser.TIME_JOINS` finds nothing), a role compound `part: ["subject"], rightRoots: ["eduyo"]`, a reach word `stanceVowel: […]` with `reading: ["ordinary"]`, a feeling word `reading: ["sake"], horizon: true`, a stacked hook `kind: "hook", vowels: ["openFront", …]`. A degree word is an ordinary root (`uhura`), since no slot reads `parser.DEGREE_WORDS`. A hooked join comes only with `seam` or `vowels`.
- **Which kind of claim.** `worksIn` when the group holds words that no sentence of the kind takes; `given` when the sentence says what a text means, once each way for *means the same*. The solver leaves out sakes, `goyom` and a reply to a blank on `/b/`, so those take `works`.
- **`untestable`** also stands beside a tried claim, for the part of a sentence that nothing checks. Its reasons so far: what the sentence says does *not* follow (6 sentences: a claim says only what does; the solver could answer it, so C7's idea may propose a sixth kind), a memory aid, a default order, who a greeting is said to, what is odd to say.
- **Count so far (for D15):** 51 beginner sentences, 85 claims, 11 of them `untestable`; 3 sentences have nothing but an `untestable` claim (`pronouns.md#generic-pronoun`, `speech-moves.md#act-word-order`, `word-endings.md#greeting`).
- **False claims found (for D15):**
  - `here-there.md#place-indefinites` named `bar` as *somewhere* where only `el blar` is a sentence: the wording is fixed.
  - `joins.md#everything-ua`: a new-one pointer after `duwel` *a microphone* is refused (`pointerNewSpecial`), since the parser looks at the pronoun's root alone: `pending`, the parser looks wrong.
  - Still to come (C9): *A topic word takes the same adjectives and hooks as any noun*: ordinary adjectives break it (`predicateBeforeNoun`), as does a hook with `blarl` (`shortReplyNoSentence`); it stays `pending` for the user, as the story says. The four `e` joins are refused with `choiceJoinOpens` as the page says, but `xer` breaks its advice to join the clauses in one sentence.
- **Costs measured:** the claims' job takes 9 s with no pass kept and 4.4 s with every pass kept, most of it the pool of words; the solver's test 8 s; `--every-word` 62 s. The build's slowest jobs: `test` (157.6 s cold, alone after the others), `round-trip variants` (104.7 s cold).
- Approach check: preflight, a work list of one recipe (a claim per sentence): kept, since the claims are data the story's one general mechanism runs, and trying them one sentence at a time is what the user asked for.

## Decisions settled

- **Where a claim lives** (autonomous, code shape): in the grammar file whose rows cite its page's section.
- **What a pass is keyed by** (autonomous, code shape): the claim, the kinds it tried, and the parser's code, rows (their cites, prose, summaries and claims left out) and closed-word lists. The dictionary counts only by its kinds of word.
- **`pending`** (autonomous, code shape): an optional reason on each kind of claim that runs. Where one word of a group breaks a claim, a second claim guards the words that hold.
- **The trial's sentences** (autonomous): the story's phrases, matched outside inline code, in a prose sentence with a backticked form.
- **Several slots in a fill** (autonomous): every row of words up to 2,000; past that, each word of a slot beside three words of every other.
- **The test of every word** (autonomous): a mode of the job's script that nothing runs on its own, since every file `npm test` finds runs in the build.
- **What counts as a word to try** (autonomous, code shape): a retired root in its old role is no word, and a hooked join is tried only where a slot asks for one.
