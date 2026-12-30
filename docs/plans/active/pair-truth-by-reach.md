# A pair's truth from what each word reaches

**Status:** IN PROGRESS, 2026-12-30, phase 1 ended.

**Landable cut:** C1: no Done item holds through it alone; the branch is whole there, with `inside` still by branches.

The story is `pair-truth-by-reach.md`. Its idea holds (checked in phase 1): `inside` in `src/truth-check/pairs.ts` has a branch for each kind of pair, and a pair no branch names falls to the outer rule's truth.

## Work map

- D1 (every idea built or dropped): C2, open
- D2 (`inside` with no branch for a kind of pair, each line of the table quotes its page): C2, open
- D3 (`full-check -- --check truth-check` passes, each changed pair has its page sentence): C2 and C3, open
- D4 (no pair counted before is left out): C2, open
- D5 (`engine-diff -- --diff`): C3, open
- D6 (`round-trip -- --check`): C3, open
- D7 (`npm test`): C3, open
- D8 (`verify -- --changed`): C3, open

Clusters:

- C1: landable. Done: the small world's side, a phrase that covers what is said around it.
- C2 (D1, D2, D3, D4): not landable (the page still describes the old count).
- C3 (D3, D5, D6, D7, D8): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C2 (D1, D2, D3, D4): the table and the count. `src/truth-check/reach.ts` (new: the table), `src/truth-check/pairs.ts` (`inside` from the table), `src/truth-check/world.ts`, `src/truth-check/pairs.test.ts`, `src/truth-check/reach.test.ts` (new: each quote is a whole sentence of its page, as `row-check.ts` holds a rule's `cite`). Start from the draft under `tmp/scratch/tc/` (*Facts*).
2. C3 (D3, D5, D6, D7, D8): the page and the runs. `docs/meta/truth-check.md` (*Pairs of rules*, the bullets *Which word covers which* and *What carries over*), then `npm run full-check -- --check truth-check`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check`, the full `verify`, and the landing.

## Open files

- `src/truth-check/world.ts`: the draft's `around` (what a phrase made of the sentence around a covering phrase carries: its `shut`), if C2 keeps it.
- `src/truth-check/pairs.ts`: `inside` and the helpers only it uses (`chainNotYet`, `DENIES_CLAUSE`, `NOT_YET_PAIR`, `STANCE_CLAUSE`, `SHARED_ACT`, `SHARED_PEOPLE`, `ONE_WORD`, `replaces`, `BECAUSE`, `HINGE`). `putIn`, `phraseOf`, `pointingBack`, `framedAfter`, `oneAfter` and `pairsOf` stay.
- `src/truth-check/pairs.test.ts`: a case for each pair whose truth changes.

## Facts

- **The tools**, all in this worktree's `tmp/scratch/`, run with `npx --no-install tsx`: `save-old.ts FILE` writes what the count says after each of the 14,745 sentences built inside another (`old.json` is the count before the story, 10 s); `node same.mjs FILE` compares such a file with `old.json`. `tc/compare.ts` holds the draft against `old.json`: `tc/groups.txt` has a line for each outer rule, old and new verdicts (`Y`, `N`, `?`, `!` a clash, several in brackets), the solver's answers and the inner rules; `tc/diff.txt` a line for each sentence. The draft's `inside` is `tc/inside.ts`, which `tc/mk2.py` puts into a copy of `pairs.ts`; `tc/world.ts` is its small world. It agrees on 14,285 sentences and differs on 460.
- **The solver's answers are kept** in this worktree's `tmp/cache/truth-check.json` since phase 1 (the whole run took 18 minutes), so a recount takes about a minute while `src/interpret/` and the rows stand; a rebase that changes either asks everything again. `tc/solver.ts` takes the ones C2 needs into `solver.json`, and after `tc/compare.ts`, `node tmp/scratch/tc/judge.mjs` sorts the draft's differences by them: 310 of the 460 give what the solver gives (182 of those had two truths before, `tc/agrees.txt`), 52 still keep two truths (`tc/partly.txt`), 34 are sentences the parser refuses (`tc/refused.txt`), and 64 go against the solver (`tc/against.txt`), nearly all in an outer rule of several sentences or of two words in one clause, which the draft reads wrong (below). Each needs its page sentence all the same: the solver's answer is no reason for a truth.
- **D3 cannot pass on `main` as it is.** The first whole run failed on nine answers, all after one rule alone or one sentence after another, none after a sentence built inside another: eight about `zazozon vowurol hual thawethom.`, one about `vanam derl zar` with `wrawul har`. They are in `docs/backlog/follow-ups.md` (2026-12-30). Correcting the solver here would break D5, so C3 first looks whether `main` has settled them since. If not, that is a decision of class Weaker checks for the user: land with those nine named, or wait for their fix.
- **The phrase** in `world.ts` since C1:

  ```ts
  export type Phrase = { truth: Truth; seats: Seats; hole: "A" | "P"; deniesEach: boolean; denied?: Truth; shut?: Truth; over?: readonly Truth[]; bound?: Bound; made?: true };
  ```

  `over` names, by identity, the parts of the truth around the phrase that it covers: `ground` reads such a part inside the phrase's truth. `shut` is what is said of whoever, or whatever, a closed list around the phrase shuts out (`noneOf(phrase, sort)` in `pairs.ts`: none of the members the phrase names).
- **The rule the draft works by.** Each word has a width: a word that denies a whole clause (`xul`, `vuorn`) 4; a stance, an adverb in text order and an *every* phrase 3; a list, a denial and a chain (*instead*, *before*) 2; an adverb of how or how much 1. The wider word covers the narrower. Of two of one width in two roles, the people's covers the act's; of two adverbs or stances, the earlier covers; of two in one role that are lists or chains, the outer one holds the inner. *Covers* for an inner phrase is `over: [the outer truth]`, or in a text of several clauses each part of it that names the gap. So both ways of building a sentence give one truth, and `settled` goes.
- **What a covered phrase gives**, one property of one word each: a chain gives each of its members where the word that covers it denies the act at the plain time (*instead* only its second, and under *never* too; *before* both, and not under *never*); a denial of people over a denied act is one denial of every pairing; a list as the first item of another gives itself without the rest it shuts out, unless it is one item that stands alone.
- **What the draft still gets wrong.** It gives an outer clause one word, and some have two, one on each role (`{A} abam {B} {P} thelom.`, `{A} el {B} {P} thelom.`, `{A} zal {P} {Q} vam.`, `{A} {B} zam {P} {Q} wubam vam.`): the phrase goes into its own role's word first, and the two together stand under or over the other's. A chain in the second place of a chain still relates to the first phrase, so *instead* there opens the first of the three. A closed list of acts under an adverb after it (`{A} {P} {Q} val haram.`) gives the adverb to each act it names and keeps the rest it shuts out plain, so there `over` is wrong and today's `innerCovers` (a phrase in each member's seat) is right.
- **Page sentences for the table:** `clause.md#which-covers-which` (*A stance word is about the whole claim*; an ordinary adverb takes no part), `word-reach.md#reach-sizes` (operand, clause, onward), `word-reach.md#earlier-covers-later`, `joins.md#negation-u` (a denial reaches only its list; two lists deny every pairing), `joins.md#join-endings` (nobody else does any of them), `joins.md#standalone-phrase`, `list-structure.md#fence-nesting`, `list-structure.md#a-word-for-the-whole-list` and `verb-and-stance-joins.md#vp-clause-forms` (an adverb after the join is shared, so every verb takes it), `hooks.md#instead-el`, `in-clause-hooks.md#parallel-chains`, `same-role-words.md#same-role-words`, `because-and-iff.md#choosing-a-hinge` (the words before a *because* clause cover it), `sentence-linkers.md#sentence-linkers` (`xul`), `stand-in-roles.md#speech-act-verbs` (`vuorn`).
- **Pairs whose truth changed so far:** `zal vowurol val.` and `zal vowurol vozuyel val.`: what nobody does was *yes or unknown* for another act and is *unknown* (`joins.md#standalone-phrase`: `zal` alone adds nothing).

## Decisions settled

- **What a phrase that covers is, in a small world** (autonomous, Code shape): a phrase names the parts of the sentence around it that it covers, and `ground` reads such a part inside the phrase's own truth. So which way a sentence was built stops mattering.
- **A pair whose two truths the old count kept** (autonomous, Following the design): it keeps both unless a page sentence settles which word covers which.
