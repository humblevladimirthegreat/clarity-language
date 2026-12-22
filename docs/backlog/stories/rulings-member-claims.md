---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user three rulings on the member claims that rows 75 and 76 derive beyond the plainest case (inside a holder's view, for a same-role word's new B, over a verb's place list), then makes each ruling a row change with its page.

**Ideas:**

- `member-claims-beyond-own-term.md`, *Member claims beyond the claim's own term*:

  > Two rows derive a claim about each member of a list or a same-role word, and each derives it only in the plainest case:
  >
  > - **Row 76** (`src/interpret/translate-members.ts`) writes a derived member claim only from the claim's own term. Inside a holder's view or under a say word nothing is derived (after *Alazun thinks Azozon walks ahead of Ahelan*, whether Alazun thinks Ahelan walks), nor under a universal, beside a rank list or a verb join. A same-role word's B that is a new noun is written as its kind, so after `zodozel abam zogozel vowurol.` the existence question for `zogozel` (predication.md) is not answered.
  > - **Row 75's member lists** (`claimMemberLists`, `src/interpret/steps.ts:90`) take a landmark list only on a verbless place claim (line 94, `target.verb ? undefined : …`): after `zazozon vowurol el blohahal blezahol blal.` the solver answers `zazozon vowurol el blezahol.` *unknown*.

**State at the refill (2026-12-22):** holds. Row 76 is on `src/grammar/relations/same-role.ts:70` (its function `memberClaimsOf`, `src/interpret/translate-members.ts`; its rule `holds(M) :- holds(T), on(Id).`); row 75 is on `src/grammar/hooks/core.ts:347`, its lists from `claimMemberLists` (`src/interpret/steps.ts:95`), which still takes a landmark list only on a verbless claim (`:99`, `target.verb ? undefined : …`). After `zazozon vowurol el blohahal blezahol blal.`, `? zazozon vowurol el blezahol.` answers *unknown*; after `zodozel abam zogozel vowurol.`, `? zogozel val.` answers *unknown* (`node scripts/reading.mjs probe`). B is written as its kind, "never as a first mention" (`translate-members.ts:113`); a first mention is `Translator.firstMention` (`src/interpret/translate.ts:362`), which brings its thing in (F4a, `predication.md#existence`). The holder's-view case was not probed. The agent summaries of `same-role-words.md` and `hooks.md` say nothing of a holder's view or of a verb's place list.

## Open decisions

1. **A holder holds B's claim too.** After *Alazun thinks Azozon walks ahead of Ahelan*, nothing says whether Alazun thinks Ahelan walks; `same-role-words.md` does not say.
   - (a) Yes: the derived claim is wrapped as its source is, inside a holder's view and under a say word (`holds(view(H, M)) :- holds(view(H, T)), on(Id).`).
   - (b) No: a derived member claim holds only from the claim's own term, as today.

   **Class:** review later, Meanings.
   **Recommendation (low):** (a), since what the holder holds is the whole sentence, B's part included; no page states it.
   **Settled by:** a sentence on `holder.md` or `same-role-words.md` saying how far a holder's view reaches into a same-role word's B, or the user's ruling.
2. **B as a new thing.** A same-role word's B that is a new noun is written as its kind, so after `zodozel abam zogozel vowurol.` the existence question for `zogozel` goes unanswered.
   - (a) A first mention of its own, at a place of its own beside A's, so `? zogozel val.` answers *yes*.
   - (b) Its kind, as today.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). `predication.md#existence` has a first mention bring its thing in, and B is mentioned as any new noun is; (b) leaves a learner's *is there a zogozel?* unanswered after a sentence that names one.
3. **A verb's place list distributes.** `hooks.md` states that a landmark list distributes for a verbless claim and a denial only.
   - (a) Yes: *walks at the house and the school* is a walk at each, as for the verbless claim.
   - (b) No: a verb's place list stays one place, read as a route.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a), the verbless claim's rule over a verb's place list too; a route reading would need a word of its own. Either way the row adds an inference, so it is review later by `solver.md#adding-a-row`.

## The change

Written for the recommended picks; under (b), a decision's step is left out.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **Row 76** (decisions 1 and 2). Add the wrapped rule, `holds(view(H, M)) :- holds(view(H, T)), on(Id).`, and its say-word twin to row 76's `solve.rules` (`src/grammar/relations/same-role.ts:66-70`), with its `table` text. In `memberClaimsOf` (`src/interpret/translate-members.ts`, the comment at line 113), write B as a first mention of its own beside A's place. This story does not edit `src/interpret/translate.ts`, which `rulings-solver-terms` names: when B's first mention needs a change there (`Translator.firstMention`, `newMembers` at line 291), stop and alert, since that change waits on that story. Tests in `src/interpret/translate-members.test.ts`: the holder's case, and `? zogozel val.` answering *yes*.
3. **Row 75** (decision 3). In `claimMemberLists` (`src/interpret/steps.ts:95-99`), take a landmark list on a verb's place claim too, with the member rule the verbless claim has, `holds(T[X]) :- member(ls(Id, place), X, G), on(Id).`, and bring row 75's text (`src/grammar/hooks/core.ts:347`) in line. Witness: after `zazozon vowurol el blohahal blezahol blal.`, `? zazozon vowurol el blezahol.` answers *yes*. `src/interpret/match.ts:556` and `src/interpret/translate-body.ts:59` call `claimMemberLists` too; their tests run under `npm test`.
4. **Pages.** A sentence and an example where each reading is taught: `docs/grammar/intermediate/same-role-words.md` (decisions 1 and 2), `docs/grammar/beginner/hooks.md` (decision 3), `docs/grammar/beginner/predication.md` (decision 2, existence after a same-role word).
5. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/grammar/relations/same-role.ts`, `src/grammar/hooks/core.ts`, `src/interpret/translate-members.ts`, `src/interpret/translate-members.test.ts`, `src/interpret/steps.ts`, `docs/grammar/intermediate/same-role-words.md`, `docs/grammar/beginner/hooks.md`, `docs/grammar/beginner/predication.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
