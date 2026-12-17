# gap-classes-clause-composition: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1 landed; C2 next).

Story `gap-classes-clause-composition.md`, design `engine-gap-classes.md#clause-composition`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | The translator writes a join, a denial or a sequence of clauses as a term over its members' terms; row 64's `cl(T)` holds the sentence's own term, polarity included | C1, C2 | lists done (C1); row 64 open (C2) |
| D2 | `zuwen varn zalazun thul vehohel.` keeps the verb's term and its sentence, with no `unused joinSeries:u:standalone` | C2 | open |
| D3 | The three nested joins are no longer `noRow clauseJoin`, and each answers its own question | C1 | holds |
| D4 | Rows 4, 50, 62 and 64 of the translation table describe the recursive term | C4 | open |
| D5 | `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising | C5 | open |
| D6 | `npm run engine-diff -- --diff` shows only the solver changes these items name | C5 | open |
| D7 | `npm run verify -- --changed` passes | C5 | open (passed after C1) |

## Done items that hold

- D3: phase 1, `src/interpret/translate-clauses.test.ts` (*an or group as an item of `xel`*, *a `xun` list as an item of `xel`*, *a `then` step to an or list with a group as an item*) and `src/interpret/accounting.test.ts`. Each of the three sentences answers its own question *yes* with no change to `src/interpret/solve-questions.ts`, so the old cluster C3 is dropped.

## Closed files

- `src/interpret/translate-links.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/translate-clauses.test.ts`
- `src/interpret/accounting.test.ts`

## Clusters left

1. **C2, a content clause's own term (rows 64 and 74).** Settles D1 (row 64) and D2. About 20k by `outline --cluster`.
   - `src/interpret/translate.ts:225-300` (`term()`: the `pronoun` case's `cl(..)` at 275 and the `clause` case at 283-292), `src/interpret/translate.ts:486-600` (`unrowed`, `readingFrames`, `reading`)
   - `src/interpret/translate-speech-acts.ts` (`ownActOf`, `ownActRow`), `src/interpret/translate-speech-acts.test.ts`
   - `src/interpret/match.ts:330-400` (the `clause` case at 361-363, `deniedMember` at 377)
   - `src/interpret/translate-acts.test.ts:60-72` (pins a `clauseJoin` left; check it still means what it says)
   - What to write, each with a test:
     - A standalone stance join on the content sentence (`zuwen varn zalazun thul vehohel.`, frame `joinSeries:u:standalone` on reading `t:0.0/d`): `tr.use` it and push it to `tr.notes`, as `Translator.reading` does for a top-level reading's `frames.standalone` (`translate.ts:763` and `:788`); `cl(T)` keeps `T`.
     - A denial on the content's verb (`zazozon varn zalazun vehohel vul.`): `cl(neg(T))`, `T` from `tr.substituted(claim, denial, denial.members[0]!, ctx)`; the list and its frames go through `tr.use`. `verbDenial(claim)` in `translate-links.ts` finds that denial and is not exported: export it.
     - `match()` must not fit a plain content sentence to a denied one: in the `clause` case, a nested `claimMatch` that pushed onto `state.listFrames` (through `deniedMember`) is no fit. Check `npm run engine-diff -- --diff` right after this edit, since standing and replies read `match()` too.
     - A joined content sentence (`zazozon varn zalazun vehohel xal zahelan veruvol.`, the content reading's `claim.clauses` a list): its term is the list's group term. `groupItem` in `translate-links.ts` writes one for a `ListNode`; it needs a key (use `str(content.id)`) and an entry point that builds the node with `clauseNode(tr, list, undefined, true)`. A content sentence that has no node stays left `noRow clauseJoin`, never `cl(be)`.
     - Row 74 (`ownActRow`): the speaker's own act claims the sentence's own term, so `zuwen varn zalazun vehohel vul.` claims `neg(T)`; `ownActOf` refuses any list in the content today.
2. **C4, the rows' table text.** Settles D4. Slices only, about 10k.
   - `src/grammar/joins/clauses.ts` (rows 50 and 62: the `table` text and its *Left* list), `src/grammar/joins/lists.ts` (row 4), `src/grammar/dependents/stand-in-vowels.ts` (rows 64 and 74)
   - `npm run solve-rows -- 4 50 62 64 74` prints them; `docs/meta/solver.md` holds no copy of the rows.
3. **C5, the story's checks.** `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the full `verify`. Settles D5, D6 and D7.

## Open files

None.

## Facts

- The start baseline ran with `--harness` on 2026-12-17 (head `81ea9fd88`), so the sweep counts and the engine-diff record are saved. Neither diff has been run yet.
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
- **Row 64 today:** `zazozon varn zalazun vehohel vul.` is written `varn(z(azozo),d(cl(act(ls("t:0.0/d",v),z(alazu)))))`, and `? zazozon varn zalazun vehohel.` after it answers *yes*, since `match()`'s `clause` case compares the nested claims only and `deniedMember` fits a plain verb to a `u` list's item. A joined content sentence is written `cl(be)`. No golden `.lp` under `src/interpret/fixtures/` holds either shape.
- A question is asked as its statement is written (the goal, `src/interpret/solve-questions.ts`), and a term fits by `match()` over claims, not by its text: a group's term is keyed by its own reading and still answers.
- `fits` facts come from `Translator.fitLines`: a slot against each pooled positive term both ways, each denied term (`tr.denied`), and a group's slot only against its own term (`tr.groups`).
- Probe files of phase 1 are under `tmp/scratch/gccc-probe*.txt` (untracked); `gccc-probe4.txt` holds the row 64 cases.

## Decisions settled

- **A nested list's term is `grp(Key, K)`, for every job** (autonomous, *following the grammar*): `engine-gap-classes.md#clause-composition` says nesting adds no predicate, and row 62 already named an *and* group so. No predicate was added in C1.
- **A standalone `thul` on a speech-act verb's sentence is no denial** (autonomous, *stated by an owner*): [standalone stance joins](../../grammar/intermediate/verb-and-stance-joins.md#standalone-stance-joins) says a standalone stance join leaves the claim untouched, and R1-9 uses and notes it on a top-level reading. The content clause does the same, so `cl(T)` keeps `T`. The denial row 64 must keep is the one on the verb (`vul`), written `cl(neg(T))`.
- **A `then` step to or from a denied item is not written** (autonomous, *following the grammar*): row 50 already writes no `then` for `xun`, whose later clause did not happen. It holds for items and groups only: the top-level `xan` step to a clause with `vul` keeps its old `then`, since dropping it moves the golden `solve-links.lp`; that is a follow-up in `follow-ups.md`.
- **What a denied `el` / `em` group says of its items is left unwritten** (autonomous, *combining readings*): the rules written are sound without it, and row 21 (*not exactly one*) is the pattern to follow when a case needs it.
