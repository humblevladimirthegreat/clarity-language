---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 15 follow-ups on the claims that hold the grammar pages' sentences, and on the short replies that the reader and the solver lose.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 3: each item there changes a reading, where a mistake gives a wrong meaning that no check sees. The two kinds of work are one story since both change `src/grammar/fill-ask.ts`.

Take Part 1 first: both items make the tools say what is wrong with a claim, and Part 2 writes many.

A claim of Part 2 that finds the page and the parser at odds goes to the user ([settling a difference](../../meta/grammar-tables.md#settling)).

Parts, in order: Part 1, The claims' tools; Part 2, Claims that say less than their sentences; Part 3, Short replies.

## Part 1: The claims' tools

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_rulings-numbers-and-spans.md` sketch 2): the message *speaks of a whole group, and no fill of its claims is of a group* of `sentenceProblems` in `src/grammar/claim-checks.ts` (line 134) does not say which words set it off, here *the same … as* (`SAME_AS`): about 125k weighted tokens and 2 minutes in one phase. Have it quote the phrase, as the function's other messages do, and say what to do: give one claim a group's fill, or reword. In the same change, have `scripts/claims.ts` name the first failing `PAGE#ID` and its problem on its summary line, so that a `tail -1` shows it. Update the tests that quote either line. Needs-user reason: "the message is in `src/`".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_claims-beginner.md` sketch 6): `grammar-rows -- --claims --brief` writes the readers' files without saying that a claim uses a slot field, family or reading that `SLOT_KEY` or `BODY_KEY` in `scripts/lib/claims-brief.ts` does not explain, so the gap shows only as a failing test of the full `verify` about 50 minutes later (about 7 critical-path minutes in one run). Have `--brief` name each missing key entry; the retro recommends that it fails and writes nothing, since a reader with an incomplete key may judge wrongly (medium confidence). Needs-user reason: "a warning in a script's normal output is not among the unattended kinds".

**Files:** `src/grammar/claim-checks.ts`, `scripts/claims.ts`, `scripts/lib/claims-brief.ts`

## Part 2: Claims that say less than their sentences

**Items:**

- 2026-12-30 (`rulings-numbers-and-spans`, phase 1): two sentences of `numeric-derivation.md#longer-part-count` say more than their claims try (`src/grammar/numeric-prefixes.ts`). *On a rank, each comma opens a place within the place before it, as it does on a free rank*: the claims try one comma, that the word parses and that it is no thousandth, and no claim compares the prefix with the free rank or tries two commas. *In a count, the first group has at most three digits, and each group after it has three*: the counts it allows are tried under the sentence before it, not under this one.
- 2026-12-30 (`claims-follow-ups-2026-12-29`, phase 1): what a fresh reader still finds missing in the claims of ten sentences, by its second round. `hooks.md#extra-noun`, *as with any `u` join*: none under `/x/` or on a `gl-` word. `knowing.md#when-unsure`: no hook on another ending after `wohevem`. `usually-vs-must.md#general-claims`, *as on any list*: no list under `/th/`, `/w/` or `/x/`. `clause.md#extra-nouns`: a plain `/b/` word that is no noun is not tried between a host and its `bl-` word, nor a host under `/th/`. `resume-sense.md#how-english-approximates-r`: closed roots under `/ɡ/`, `/h/`, `/th/` and `/w/` are tried in their ordinary reading alone. `scope-islands.md#scope-islands`: no join on a `bl-` word in an island, and no second noun or hook in place of a binder. `for-a-sake.md#attachment-sites`: no `gl-` adjective after the `/w/` sake word. `fill-ask-jobs.md#short-replies`, five of its sentences: a `/w/` reply on a `/ɡ/` or `/h/` word that is no adjective or adverb, a reply under `/d/`, `/b/` or `/v/` and a call that is no name, a `bl-` noun before `vul`, *Only `thelom`* against the plans, wants and decisions, and a `gl-` or `/x/` word after your *no*. `pronouns.md#a-new-one`: *something* under `/d/` and `/b/` before the pointers across roles. `digit-strings.md#plural-labels`: a negative label with digits (`zruemolx`) is refused, which the sentence does not say.
- 2026-12-30 (`claim-forms-by-member`, phase 1): the claims of `pronouns.md#role-pointers`, *A pointer points at a participant, and only `/z/`, `/d/` and `/b/` hold one*, try a pointer in all three roles, and each points at the earlier doer (`part: ["subject"]`, `src/grammar/pronouns/pointers.ts`). None points at an earlier `/d/` or `/b/` participant.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C1): what a fresh reader finds missing in the claims of *So swapping two such words changes what you say* (`word-reach.md#earlier-covers-later`, `src/grammar/word-reach.ts`): the sentence speaks of any two words that both reach the whole clause, and the claims try a new noun beside *always*, *never*, a say word, a plan, a want, a decision, a prescription, *still*, *no longer* and *not yet*, each in one frame. None tries two words neither of which is a noun.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C4): four claims say less than their sentences, as a fresh reader found: person pointers in a reply are tried only on `/z/` (`fill-ask-jobs.md#short-replies`), `thelom` is told apart from no plan, want, decision or `thezem` there, a lone feeling word is tried as being about you only with the urge `a` on `-m` (`how-you-feel.md#feeling-word`), and a `bl-` word after `a` names whose stake it is only with nouns (`how-you-feel.md#urge-landmark`).
- 2026-12-30 (`rulings-hooks-and-places`, C2): the claim on *Everything in `bl-` after the relation word counts as one landmark* (`src/grammar/relations/of-and-locative.ts`, `locative-relations.md#locative-relations`) says less than its sentence: it tries only that a second bare noun is refused, and not that a join or a plural after `hedam` is read as one landmark, which only the claims of the next sentence try.
- 2026-12-31 (`rulings-replies-and-stand-ins`, phase 1): what a fresh reader still finds missing in the claims of four sentences. `dependents.md#dependent-clauses`, *The words before `darl` can go in any order* (`src/grammar/dependents/stand-ins.ts`): no number, person pronoun or adjective is moved. `sentence-linkers.md#sentence-linkers`, *Linkers and topic words come only at the start of a sentence* (`src/grammar/dependents/linkers.ts`): no `-ln` word and no person pronoun under `/x/` stands before one. `stand-in-roles.md#speech-act-verbs`, *except a plain `/b/` word or … a `/y/` or `/x/` word* (`src/grammar/dependents/stand-in-vowels.ts`): no join under `/x/`. `fill-ask-jobs.md#short-replies`, *the reply describes the one `/ɡ/`, `/h/` or `/th/` word* (`src/grammar/fill-ask.ts`): for a `/th/` word other than a channel or a feeling word only that the reply works and not what it says, no number, and no sentence before with two such words.
- 2026-12-31 (`rulings-replies-and-stand-ins`, phase 2): what a fresh reader still finds missing in the claims of `fill-ask-jobs.md#short-replies`, *If the sentence before is itself a denial, your *no* takes that denial away* (`src/grammar/fill-ask.ts`): each kind of denial is tried with one word and one *no* (`yuol tholezem`), and no list of verbs or of `/ɡ/` words that ends in a denial is tried.
- 2027-01-01 (`rulings-replies-and-stand-ins`, phase 2): one sentence of `fill-ask-jobs.md#short-replies` says more than its claims try (`src/grammar/fill-ask.ts`): *A *should* in the reply itself takes its place* tries that the earlier one is gone with `thawethel` and `thuwathel` alone.

**Files:** `src/grammar/numeric-prefixes.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/word-reach.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/fill-ask.ts`

## Part 3: Short replies

**Items:**

- 2027-01-01 (`rulings-replies-and-stand-ins`, phase 2): a short reply that holds `vul` and an `/h/` or `/th/` word is not read as a denial of the sentence before, in either order: after `yel zazozon vowurol.`, both `hanurul vul.` and `vul hanurul.` are read as a list of verbs with nothing in it (`claim verb list vul()`, and `vul hanurul.` drops `hanurul` as unread), and so are `vul thobathel.` and `thobathel vul.` after `yel zazozon vowurol thobathel.` `zalazun vul.` and `vul.` alone are read right (`src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`).
- 2026-12-30 (`reader-reads-every-part`, phase 2): a short reply after a reply of `/w/` words alone loses that reply: after `yel zazozon guzemel. wal.`, the next reply `hanurul.` reads as *Azozon is sleepy at night* with no `wal`, and `wamezem.` as *slightly sleepy*, though `fill-ask-jobs.md#short-replies` says that it "adds its words to the same sentence, as the first reply left it". `sentenceBeforeReply` skips a body of `/w/` words, since its clause is empty (`hasClause`), so the later reply is built on the question.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C4): the reader does not take a feeling word, or `vul` with a `/th/` word, as part of a short reply (`src/interpret/read-reply.ts`): `yel zazozon vowurol. yuol thudathumum.` loses its *no*, and `yel zazozon vowurol. vul thawethem blazozon.` is left out.
- 2026-12-31 (`rulings-replies-and-stand-ins`, phase 1): the solver answers `beyond` to a graded *usually* (`yel zazozon ham vowurol. welazem.`, asked `zazozon welazem ham vowurol.`), where a graded *always* or *never* gets *yes*; the claim on `fill-ask-jobs.md#short-replies` in `src/grammar/fill-ask.ts` lists `ham` as unanswered.

**Files:** `src/interpret/read-reply.ts`, `src/interpret/reply-clause.ts`, `src/grammar/fill-ask.ts`

## Dropped

- Part 3, *the reader does not take a feeling word, or `vul` with a `/th/` word, as part of a short reply*, its first half: `yel zazozon vowurol. yuol thudathumum.` keeps its *no* now. After it, `node scripts/reading.mjs probe` answers *yes* to `zazozon vowurol vul thudathumum.` and *no* to `zazozon vowurol.` (2027-01-02). The second half, `vul thawethem blazozon.`, holds and is built.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test that shows it
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each part of a sentence that an item names as not tried has a claim that tries it
- Part 2: `npm run claims` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fixed item's sentences are a test with the right reading or answer, and a claim that waited on it says so no longer
- Part 3: `npm run claims -- --solver` and `npm run truth-check` pass
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
