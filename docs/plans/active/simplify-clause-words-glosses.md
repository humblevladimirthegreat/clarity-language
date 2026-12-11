# Handoff: simplify-clause-words-glosses

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none.

Story `simplify-clause-words-glosses.md`, epic `simplify-clause-words.md#glosses`. The principles it glosses have landed: the size series on `label-seams.md#size-series`, `u` = undo or none on `phonology.md#opposite-vowels`, the order series on `phonology.md#vowel-pitch`, the stack rule on `joins.md#join-series`; the four ending traits on `knowing.md#ending-traits`, the content scale on `word-endings.md#named-n-beginner`, A's exceptions on `cheat-sheets/consonants.md#ending-exceptions`.

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | vowel series glossed (label-seams, roles `u` / `o`, conversation-length bid, root's middle vowel), u-first inversion and pointer vowels named as exceptions | C1 | open |
| D2 | ending tables glossed (label-reach identity endings, singability voice and certainty, proper-names `-n` / `-ln`, root-tails tail consonants, word-endings outside A's section) with A's exceptions | C1 (root-tails), C2 | open |
| D3 | no ending or vowel table on these pages without a cite of the A or B principle | C1, C2 | open |
| D4 | `proper-names.md#countries-traditions` frames country endings as a lexicon class under the content scale | C2 | open |
| D5 | light-touch pages change only by a gloss or link | C3 | open |
| D6 | `cheat-sheets/consonants.md`, `cheat-sheets/vowels.md` gain this cluster's rows only | C4 | open |
| D7 | no example's parse changes | all (no form edited) | open |
| D8 | `npm run verify -- --changed` passes | end | open |
| D9 | `npm run build` is clean | end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, vowel glosses** (D1, D2 for root-tails, D3): `docs/grammar/beginner/label-seams.md` (#reach-vowels, #reach-stacks), `docs/grammar/beginner/roles.md` (#one-time-or-a-practice, See also), `docs/grammar/intermediate/conversation-length.md` (#conversation-length), `docs/grammar/beginner/root-tails.md` (#root-tails). ~19k.
2. **C2, ending glosses** (D2, D3, D4): `docs/grammar/intermediate/label-reach.md` (#identity-endings), `docs/grammar/advanced/singability.md` (#voice-and-certainty), `docs/grammar/intermediate/proper-names.md` (#proper-name--n, #name-instance--ln, #countries-traditions), `docs/grammar/beginner/word-endings.md` (#citation-forms only). ~12k.
3. **C3, light touches** (D5): `docs/grammar/beginner/phonology.md` (outside #vowels), `docs/grammar/intermediate/phonotactics.md`, `docs/grammar/intermediate/letter-names.md`, `docs/grammar/intermediate/longer-chains.md`, `docs/grammar/beginner/no-subject.md`, `docs/grammar/intermediate/place-name-roots.md`. Grep shows each already links its vowel or ending restatement to the owner, or restates none; edit only if C1/C2 wording makes one stale.
4. **C4, cheat sheets** (D6): `docs/grammar/cheat-sheets/consonants.md`, `docs/grammar/cheat-sheets/vowels.md`. ~4k.

## Open files

None.

## Facts

- Reading order: phonology < word-endings < clause < no-subject < root-tails < knowing < joins < roles < label-seams < can-and-cant < phonotactics < letter-names < proper-names < place-name-roots < conversation-length < longer-chains < label-reach < singability. A stage page links forward only from its See also.
- Not this story: the hostless `gorem`, the S9 pointer wording on role-parts and the S5 bid-to-ability cross-link (story `simplify-clause-words-grammar`); the word-edge table, phonotactics `th` line and the country repeat on root-tails and place-name-roots (story `simplify-page-fixes`).

## Decisions settled

None yet.
