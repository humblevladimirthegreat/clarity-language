# gap-classes-clause-composition: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2 done (C1 and C2 landed; C4 next).

Story `gap-classes-clause-composition.md`, design `engine-gap-classes.md#clause-composition`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | The translator writes a join, a denial or a sequence of clauses as a term over its members' terms; row 64's `cl(T)` holds the sentence's own term, polarity included | C1, C2 | holds |
| D2 | `zuwen varn zalazun thul vehohel.` keeps the verb's term and its sentence, with no `unused joinSeries:u:standalone` | C2 | holds |
| D3 | The three nested joins are no longer `noRow clauseJoin`, and each answers its own question | C1 | holds |
| D4 | Rows 4, 50, 62 and 64 of the translation table describe the recursive term | C4 | open |
| D5 | `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising | C5 | open (*no change since the save* after C2) |
| D6 | `npm run engine-diff -- --diff` shows only the solver changes these items name | C5 | open (*0 differences* after C2) |
| D7 | `npm run verify -- --changed` passes | C5 | open (passed after C2, as did the full `verify`) |

## Done items that hold

- D1: phase 1 for the lists (`src/interpret/translate-clauses.test.ts`), phase 2 for row 64 (`src/interpret/translate-speech-acts.test.ts`, *a sentence after a speech-act verb is its own term*).
- D2: phase 2, `src/interpret/translate-speech-acts.test.ts` (*a standalone stance join leaves the sentence's term untouched, and is a note on the sentence*): `left` is empty, the verb's term is `varn(z(sp("a")),d(cl(ehohe(z(alazu)))))`, and row 74 claims `ehohe(z(alazu))`.
- D3: phase 1, `src/interpret/translate-clauses.test.ts` (*an or group as an item of `xel`*, *a `xun` list as an item of `xel`*, *a `then` step to an or list with a group as an item*) and `src/interpret/accounting.test.ts`.

## Closed files

- `src/interpret/translate-links.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/translate-clauses.test.ts`
- `src/interpret/accounting.test.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-speech-acts.ts`
- `src/interpret/translate-speech-acts.test.ts`
- `src/interpret/match.ts`
- `src/interpret/translate-acts.test.ts` (not edited: its `clauseJoin` left is the tone frame's, and still passes)

## Clusters left

1. **C4, the rows' table text.** Settles D4. Slices only, about 10k.
   - `src/grammar/joins/clauses.ts` (rows 50 and 62: the `table` text and its *Left* list), `src/grammar/joins/lists.ts` (row 4), `src/grammar/dependents/stand-in-vowels.ts` (rows 64 and 74)
   - `npm run solve-rows -- 4 50 62 64 74` prints them; `docs/meta/solver.md` holds no copy of the rows.
   - Row 64's text still says the sentence is `cl(T)` from its claim, and row 74's that *a sentence after the verb with a frame, a denial or a list of its own* stays row 64's alone: both are now wrong, and **Facts** has what to say instead. Row 64's `solve` cell names `fn Translator.claim`; the term is now `sentenceTerm` (`src/interpret/translate-speech-acts.ts`).
2. **C5, the story's checks.** `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the full `verify`. Settles D5, D6 and D7.

## Open files

None.

## Facts

- The start baseline of each phase ran with `--harness`, so the sweep counts and the engine-diff record (of the fork from `main`, `0567272a`) are saved. After C2, `npm run sweep -- --diff` printed *no change since the save* and `npm run engine-diff -- --diff` *0 differences*: no doc example holds a sentence C1 or C2 changed.
- **Row 62 as C1 left it** (`src/interpret/translate-links.ts`), for C4's text:
  - `ClauseNode` is a clause (`denial?: ListTerm`, set only on a clause that is an item) or a `ListNode` (`list`, `job`: `and`, `seq`, `thenNot`, `or`, `deny`).
  - `itemOf(tr, node, key, k, ctx, keys): Item` gives member `k` of the list keyed `key` as `{ text, slot, sign }`: a clause is its claim with slot `i(Key, K)`, pooled; a clause with a denial on its verb (`vul`, or `xun` before it) is the claim without it and `sign: -1`; a list is `groupItem`.
  - `groupItem` gives a list of any job the term `grp(Key, K)`; its own items are keyed by that term (`i(grp(Key,K),J)`, and `grp(grp(Key,K),J)` for a group inside it).
  - An *and* list, a sequence, a `xun` list and a denial are one conjunction (`conjuncts`): lists among them that are no *or* list are flattened, and a denial's members are negated. `holds(M) :- holds(G)` per item (a denied item's head is `neg(M)`), `holds(G)` from every item as said and each `then` step, `holds(neg(G))` from one item the other way, and of a denied group with no step every item but one as said turns the last.
  - An *or* list as a group is row 8 under `holds(G)` (`orBounds(tr, list, items, ctx, key, under)`; `some(G)` and `noneof(G)` are keyed by the group's term). `holds(G)` from one item (`ael`, `aem`), or one item with every other denied (`el`, `em`), and for `em` from every item denied; `holds(neg(G))` from every item denied (not `em`) or from two held (`el`, `em`); a denied `ael` / `aem` group denies each item.
  - A sequence inside a group steps between clauses only (`plainSteps`); with an *or* list, a denial or a `xun` list as a step it is still `noRow clauseJoin`. A `xun` list's members are clauses.
  - `ends()` always returns a list: a denial and the last side of a `xun` list name no event, an item that is a denied clause none, and a group that is an item of an *or* list gives its own ends under `holds(G)` (`End.body`). A top-level sequence with a denial as a step is now written, with no `then` to it.
  - `held(items, k, w, n)` and `denied(items, j, w, n)` in `translate-helpers.ts` read `sign`: a denied item is held by its denial.
- **Left after C1**, for row 62's *Left* list: an item with a first mention, a link or a list other than the verb's denial; a sequence in a group with a step that is not a clause; `xen` and the rank joins with clause items; what a denied `el` / `em` group says of its items.
- Programs C1 wrote, for the rows' examples: `zazozon vowurol xel { zalazun veruvol xael zahelan vezuvel }.` gives `{ holds(eruvo(z(alazu))) } :- holds(grp(Id,2)), on(Id).` and `clash(noneof(grp(Id,2))) :- holds(grp(Id,2)), not some(grp(Id,2)), on(Id).`; `zazozon vehohel xun zalazun vowurol xel zahelan veruvol.` gives `holds(neg(owuro(z(alazu)))) :- holds(grp(Id,1)), on(Id).`; `zazozon vehohel xan { zalazun veruvol xal zahelan vezuvel xel zazozon vowurol }.` gives `holds(then(ehohe(z(azozo)),eruvo(z(alazu)))) :- holds(grp(Id,1)), on(Id).` and `holds(then(ehohe(z(azozo)),R3)) :- fits(i(Id,2),R3), holds(R3), on(Id).`
- **Rows 64 and 74 as C2 left them** (`src/interpret/translate-speech-acts.ts`; its head comment says the same in full), for C4's text:
  - `sentenceTerm(tr, content, ctx): SentenceTerm` gives a sentence that is another's term (after a speech-act verb, a stand-in's dependent, an `-rn` noun's clause: the `clause` case of `Translator.term`) as `{ text, sign, claim? }`, and `saidTerm(t, sign = 1)` writes it, so the content is `cl(T)` or `cl(neg(T))`.
  - A plain clause is its claim. A clause with a denial on its verb (`verbDenial`, now exported from `translate-links.ts`: `vul` after it, the verb the denial's one item and the clause's one list) is the claim without it, `sign: -1`: `zazozon varn zalazun vehohel vul.` is `varn(z(azozo),d(cl(neg(ehohe(z(alazu))))))`. A denial on a role is still a list constant, `ls(Id, Place)`.
  - A joined sentence (the content's `claim.clauses`) is the group term `grp(Id, K)` from `sentenceGroup(tr, content, ctx)` (`translate-links.ts`): `Id` the reading that files it and `K` the sentence's place under it as a string, the content's id after its first `/` (`zazozon varn zalazun vehohel xal zahelan veruvol.`: `varn(z(azozo),d(cl(grp("t:0.0","d"))))`). Its clauses are plain, as a group's are (`clauseNode(tr, list, undefined, true)`), and the group's rules are written once under the outer reading's `on(Id)`, with no choice, gate or variable of the rule around the sentence: `holds(ehohe(z(alazu))) :- holds(grp("t:0.0","d")), on("t:0.0").`, `holds(grp("t:0.0","d")) :- fits(i(grp("t:0.0","d"),1),P1), holds(P1), fits(i(grp("t:0.0","d"),2),P2), holds(P2), on("t:0.0").`, and for `xan` `holds(then(ehohe(z(alazu)),eruvo(z(ahela)))) :- holds(grp("t:0.0","d")), on("t:0.0").` A reported group claims nothing: its rules have the group in their body.
  - A joined sentence that is no such group (a first mention, a link or a list other than the verb's denial in a clause; `xen` and the rank joins) throws `NoRow`, which `Translator.reading` catches: the reading is left `noRow clauseJoin`, never written `cl(be)`.
  - A standalone stance join on the sentence (`zuwen varn zalazun thul vehohel.`) is used and leaves the term as it is; `closeReading` notes it on the sentence (`t:0.0/d joinSeries:u:standalone`).
  - `match()`'s `clause` case refuses a fit that went into a denied list of the target sentence (`deniedMember` pushed onto `state.listFrames`), so after `zazozon varn zalazun vehohel vul.` the question `yel zazozon varn zalazun vehohel.` is *unknown*, and the other way round too.
  - Row 74 (`ownActOf`, `ownActRow`) claims the sentence by that term. `varn` and `vaorn` claim a denied sentence's denial (`zuwen varn zalazun vehohel vul.`: `holds(neg(ehohe(z(alazu)))) :- on("t:0.0").`, which clashes with `zalazun vehohel.`), and a joined one's group (`holds(grp("t:0.0","d")) :- on("t:0.0").`, so each clause is asked *yes*); `vuorn` claims the group's denial, and of a denied sentence the claim itself (`zuwen vuorn zalazun vehohel vul.`: `holds(ehohe(z(alazu)))`). The sentence may hold a first mention's frame and a standalone stance join, and no list but its verb's denial or the join between its clauses; any other stays row 64's alone.
  - **Left after C2**, for the rows' *Left* text: an *or* sentence your own act claims is asked only through its clauses (`zuwen varn zalazun vehohel xel zahelan veruvol.` then `yel zalazun vehohel xel zahelan veruvol.` is *unknown*); a stand-in pointing back at a joined sentence is still its claim alone. Both are in `follow-ups.md`.
- A question is asked as its statement is written (the goal, `src/interpret/solve-questions.ts`), and a term fits by `match()` over claims, not by its text. A rule of the goal is held by a reading that states the same line but for the reading's quoted id (`ruleHits`), which is why a sentence group is keyed by `Id` and a place, never by the content's own id.

## Decisions settled

- **A nested list's term is `grp(Key, K)`, for every job** (autonomous, *following the grammar*): `engine-gap-classes.md#clause-composition` says nesting adds no predicate, and row 62 already named an *and* group so. No predicate was added in C1.
- **A standalone `thul` on a speech-act verb's sentence is no denial** (autonomous, *stated by an owner*): [standalone stance joins](../../grammar/intermediate/verb-and-stance-joins.md#standalone-stance-joins) says a standalone stance join leaves the claim untouched, and R1-9 uses and notes it on a top-level reading. The content clause does the same, so `cl(T)` keeps `T`. The denial row 64 must keep is the one on the verb (`vul`), written `cl(neg(T))`.
- **A `then` step to or from a denied item is not written** (autonomous, *following the grammar*): row 50 already writes no `then` for `xun`, whose later clause did not happen. It holds for items and groups only: the top-level `xan` step to a clause with `vul` keeps its old `then`, since dropping it moves the golden `solve-links.lp`; that is a follow-up in `follow-ups.md`.
- **What a denied `el` / `em` group says of its items is left unwritten** (autonomous, *combining readings*): the rules written are sound without it, and row 21 (*not exactly one*) is the pattern to follow when a case needs it.
- **A sentence group is `grp(Id, K)` with `K` its place as a string** (autonomous, *code shape*): phase 1 suggested the content's own id as the key, but a question's content keeps its id while the question's is prefixed, so `ruleHits` would never find the group's rules stated. `Id` and a place give the same lines but for the id, and a string `K` never meets an item's number. No predicate was added.
- **A group's rules are written outside the rule around the sentence** (autonomous, *code shape*): they say what the term means, so they take no choice, gate or variable from a MAY, a hinge or a member list around the verb; a pronoun in the sentence that resumes a list around it is written as the list, not as each member.
- **A sentence with no row leaves its reading by an exception** (autonomous, *code shape*): `Translator.term` returns a string and many rows reach it, so `sentenceTerm` throws `NoRow` and `Translator.reading` catches only that class. Each row files its lines last, so nothing of the reading is written.
- **Your own act claims a joined sentence as its group** (autonomous, *following the grammar*): [speech-act verbs](../../grammar/advanced/stand-in-roles.md#speech-act-verbs) says the act claims its sentence, and the group's rules give each clause. Your own denial of a denied sentence claims the sentence, as `unsaid` writes a denied item's denial in row 62.
