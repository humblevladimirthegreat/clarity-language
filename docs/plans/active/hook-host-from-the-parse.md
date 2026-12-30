# Handoff: the noun a hook describes, from the parse

**Status:** IN PROGRESS, 2026-12-30, phase 2 done (the record, the reader, the gloss, the realizer and their tests).
**Landable cut:** C2: D1, D2, D3 and D6 hold through it.

**Files:** `src/grammar/relations/core.ts`, `src/grammar/joins/structure.ts`, `docs/grammar/beginner/social-ties.md`, `docs/backlog/agent-decisions.tsv`

## Work map

- D1 (every idea is built or dropped): C1, C2. Done.
- D2 (the hook unit says what the hook describes; the reader, the gloss and the realizer read it; `sharedHookJoin` is gone): C1, C2. Done.
- D3 (each of the three sentences is a test: reading, gloss, and `zazozon vayebel dogozel om blahelan.` follows from the third): C1, C2. Done.
- D4 (decision 2 on `social-ties.md#genitive`, in its own commit with its ledger line): C3. Open.
- D5 (`engine-diff -- --diff` changes only the sentences named): C3. 0 differences after C2; run it again after the row and the page change.
- D6 (`round-trip -- --check`): C2, again in C3. Holds after C2 (ok 2523).
- D7 (`npm run build`): C3. Open.
- D8 (`npm test`): C3. Open.
- D9 (`verify -- --changed`): C3. Open.

- C1 (D1, D2, D3): landable. Done.
- C2 (D2, D3, D6): landable. Done.
- C3 (D4, D5, D6, D7, D8, D9): landable. Decision 2 on its page with its row, the row notes, the final checks, the landing.

## Done items that hold

- D1: the one idea is built (commit `hook-host-from-the-parse C1, C2: …`).
- D2: `src/parse/hook-host.ts` writes `describes`; `src/parse/hook-host.test.ts`.
- D3: `src/parse/hook-host.test.ts` (the record), `src/interpret/read-values.test.ts` (the reading), `src/parse/morph-gloss.test.ts` (the gloss), `src/realize/variants-genitive.test.ts` (the realizer), `src/interpret/solve-taught-sentences.test.ts` (what follows).
- D6: `npm run round-trip -- --check` after C2: ok 2523, the ratchet holds.

The full `verify` passed on C1 and C2 (0 new).

## Closed files

`src/parse/hook-host.ts`, `src/parse/hook-host.test.ts`, `src/parse/hook-jobs.ts`, `src/parse/types.ts`, `src/parse/scope.ts`, `src/parse/ast-walk.ts`, `src/parse/gloss-structure.ts`, `src/parse/morph-gloss.test.ts`, `src/interpret/read-units.ts`, `src/interpret/read-terms.ts`, `src/interpret/reply-clause.ts`, `src/interpret/read-values.test.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/solve-taught-sentences.test.ts`, `src/realize/terms.ts`, `src/realize/variants-genitive.test.ts`

## Clusters left

1. C3 (D4, D5, D6, D7, D8, D9), about 15k by `outline --cluster`: `docs/grammar/beginner/social-ties.md:32-174` (`#genitive`), `src/grammar/relations/core.ts:360-425` (row `hookJob.genitive`; the row `genitiveHost` right after it cites the sentence on the nearest noun), `src/grammar/joins/structure.ts:268` and `:278`, then `docs/backlog/agent-decisions.tsv`. In this order:
   - The decision's own commit: the sentence and its example on the page, the row's `cite`, `agentText` and `accept`, the page's stamp and agent summary (`npm run grammar-rows -- --render --write`, then `--confirm social-ties.md#genitive`), and the ledger line. Its subject: `hook-host-from-the-parse: decide whose an om after a list's scale is (agent, medium)`.
   - The class note of `shared:distribute` (`structure.ts:268`) still says that an `om` is SHARED only "after the SHARED adjective, past the `bl-` word it hosts too". It is now past every word after the join. The note at `:278` names `gegunum blahelan` and `om blahelan` and stays true.
   - `engine-diff -- --diff`, `round-trip -- --check`, `npm run build`, `npm test` and the full `verify`, then the landing commit.

## Open files

None.

## Facts

- **The record.** `describes?: { kind: "noun" | "list"; at: number }` on the hook unit (`types.ts`), `at` the word position of the noun's head or the list's join word; absent when the pair is the clause's. `markHookHosts(units: readonly Unit[], topic?: BodyClause): void` and `markClauseHookHosts(clause: Clause): void` in `hook-host.ts` write it; `assignHookJobs` calls the first, a reply's rebuilt clause the second. `clauseUnitLists(clause: Clause): Unit[][]` in `ast-walk.ts` gives every unit list under a clause.
- **The reader** places a hook by it in `placeHook` (`read-units.ts`); **the gloss** in `keepPairs` and `Cursor.pairOn` (`gloss-structure.ts`). **The realizer** reads the reading, not the parse, so it needed one change: an `om` after a tag (`lastGenitive`, `terms.ts`).
- **No page example changed.** No example in `docs/grammar/` holds one of the changed shapes, so `engine-diff -- --diff` gives 0 differences. C3's new example enters the corpus, so expect that sentence in it.
- **Beside the three sentences** the reading or the gloss of these changed too, for the same cause, each held by a test: an `om` after a tag (`zodozel zwal om blahelan`), after a word on an `/h/` word's landmark (`hewem blalazun gelazem om blahelan`), after the kind on a hooked join (`zexual blohahal godozel om blazozon`), and the bracket of `zexual blohahal om blazozon`.
- **Two more fixes in the reader:** a hook's landmark in a verb list's shared words no longer gets a `verbShared` link, and a *whose* reply (`om blahelan.`) finds an `om` there.
- **The solver:** `zodozel zogozel zol hagamum om blahelan vowurol.` still leaves `unused shared:scale`, as with a `/ɡ/` scale over a verb; no Done item asks for more. The factor sentence leaves nothing.
- **The page of decision 2.** `social-ties.md` is a beginner page: an `/h/` scale (`sentence.sharedAfterJoin.hUnitRule`) and a factor are taught later, and a link to `list-structure.md` is a forward link, which the lint refuses. `zodozel zogozel zol garolem om blahelan.` (*Ahelan's dog is heavier than Ahelan's cat*) passes `parse.mjs --at social-ties.md#genitive`. So the sentence says that after a list's join word `om` belongs to every item, past any word there that the whole list shares, with that example; the `/h/` and factor sentences go in the row's `accept`, which already holds `zodozel zogozel zal om blahelan vowurol.`.
- **The ledger line** has 13 tab-separated cells: id (`hook-host-from-the-parse-1`), date, story, epic (`agent-ideas.md`), class (`review-later`), topic, decision with its reason and what was rejected, confidence (`medium`), marks (`-`), commits by subject, then `-` three times.
- **Style.** A few sentences and no new section: check them against `doc-style.md#checklist`, with no `style-editor`.

## Decisions settled

- The general change, not one kind of word at a time (the story's decision 1).
- `om` after a list's join word is every item's, whatever the letter of the words between (the story's decision 2, medium): built in C1; C3 states it, with its ledger line.
- The record is a word position, as `closes` is (autonomous, Code shape): the tree walks find words by shape and would meet a word twice.
- `om` right after the landmark of a hooked join is the landmark's (autonomous, Stated by an owner): the landmark is the nearest noun (`social-ties.md#genitive`).
- `om` after a tag is on the noun or list the tag names (autonomous, Following the design): the tag is one more word on that noun, and the noun is still the nearest one.
