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

**State at the refill (2026-12-22):** holds. Row 76 is on `src/grammar/relations/same-role.ts:70` (its function `memberClaimsOf`, `src/interpret/translate-members.ts`; its rule `holds(M) :- holds(T), on(Id).`); row 75 is on `src/grammar/hooks/core.ts:347`, its lists from `claimMemberLists` (`src/interpret/steps.ts:95`), which still takes a landmark list only on a verbless claim (`:99`, `target.verb ? undefined : …`). After `zazozon vowurol el blohahal blezahol blal.`, `? zazozon vowurol el blezahol.` answers *unknown*; the verbless `zazozon el blohahal blezahol blal.` answers `? zazozon el blezahol.` *yes*, and the *or* list `blel` stays *unknown* (`node scripts/reading.mjs probe`). After `zazozon abam zahelan theyomalazun vowurol.`, `? zahelan theyomalazun vowurol.` answers *unknown*; with a channel and no holder (`theyom`), `? zahelan vowurol.` answers *yes*. Under a say word (`hwuvul`, `hwuvol`, `hwuzam`) nothing is derived. After `zodozel abam zogozel vowurol.`, `? zogozel vuzuvem.` (existence) already answers *yes*, `yel zar vowurol.` fills both, and `zogozel vowurol vul.` clashes as it does after A; `val` is `v-none`, not existence, and `? zodozel val.` is *unknown* for A too, so it witnesses nothing. What B lacks is an individual: A is written `nm("t:0.0",z)` with `isa(nm("t:0.0",z),odoze)`, B as the kind alone (`owuro(z(ogoze))`), "never as a first mention" (`translate-members.ts:113`); a first mention is `Translator.firstMention` (`src/interpret/translate.ts:362`), which brings its thing in (F4a, `predication.md#existence`). `hooks.md#extra-noun` teaches a landmark list only under a denial (*neither … nor*, `zazozon el blohahal blezahol blul.`, the station); that a plain landmark list holds of each landmark is stated only in `claimMemberLists`'s comment (`src/interpret/steps.ts:91-93`). The route join `blaol` parses on a landmark list.

## Open decisions

1. **A holder holds B's claim too.** After *Alazun thinks Azozon walks ahead of Ahelan*, the solver does not derive that Alazun thinks Ahelan walks. `holder.md#what-belongs-to-the-holder` gives the holder the rest of the clause ("One holder per clause: it covers the clause"), and B is in the clause; `same-role-words.md` has B walk too.
   - (a) Yes, inside a holder's view only: the derived claim is wrapped as its source is (`holds(view(H, M)) :- holds(view(H, T)), on(Id).`); under a say word nothing is derived, as today, since a say word's party is named by role letter (`hwuzam`: the doer, who in M is B) and a ban on *walk ahead of B* forbids the order, not B's walk (B is background, not a list member, `permission-consent.md#say-reach`).
   - (b) No: a derived member claim holds only from the claim's own term, as today.

   **Class:** review later, Meanings.
   **Recommendation (high):** (a): `holder.md` already gives the holder the whole clause, B's part included; the say-word twin would move a consent to B and turn a ban on the order into a ban on B's act.
   **Settled by:** `holder.md#what-belongs-to-the-holder` ("The rest of the clause, before or after the seam word, is the holder's"), or the user's ruling.

   **User decision (2026-12-22):** (a): `holder.md` already gives the holder the whole clause, B's part included; the say-word twin would move a consent to B and turn a ban on the order into a ban on B's act.

2. **B as a new thing.** A same-role word's B that is a new noun is written as its kind alone, with no individual: after `zodozel abam zogozel vowurol.`, A is an individual of kind dog and B is only the kind cat. Existence (`? zogozel vuzuvem.`), the fill question and the clash with a denial already answer as for A; what differs is that two sentences' new Bs of one kind merge into one claim, and B has no individual a later word can resume.
   - (a) A first mention of its own, at a place of its own beside A's, so B is written as an individual with its kind (`isa(nm(…), ogoze)`), as A is.
   - (b) Its kind, as today.

   **Class:** review later, Meanings.
   **Recommendation (low):** (a). `predication.md#existence` has a new `-l` noun bring its thing in, and B is mentioned as any new noun is; no answer probed today changes, so the witness is the program's terms, and the change may need `src/interpret/translate.ts` (see The change, step 2).

   **User decision (2026-12-22):** (a). `predication.md#existence` has a new `-l` noun bring its thing in, and B is mentioned as any new noun is; no answer probed today changes, so the witness is the program's terms, and the change may need `src/interpret/translate.ts` (see The change, step 2).

3. **A verb's place list distributes.** The solver takes a plain landmark list as each landmark only on a verbless claim (`claimMemberLists`); no page teaches a plain landmark list either way, and `hooks.md#extra-noun` teaches only the denied one (*neither … nor*).
   - (a) Yes: *walks at the house and the station* is a walk at each, as for the verbless claim, and `hooks.md` teaches it for both.
   - (b) No: a verb's place list stays one place, read as a route.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a), the set join's plain *and*, which holds of each member as a subject list does; a route already has its own word, the rank join `blaol`, so (b) would give `blal` a second route reading. Either way the row adds an inference, so it is review later by `solver.md#adding-a-row`.

   **User decision (2026-12-22):** (a), the set join's plain *and*, which holds of each member as a subject list does; a route already has its own word, the rank join `blaol`, so (b) would give `blal` a second route reading. Either way the row adds an inference, so it is review later by `solver.md#adding-a-row`.

## The change

Written for the recommended picks; under (b), a decision's step is left out.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **Row 76** (decisions 1 and 2). Add the wrapped rule, `holds(view(H, M)) :- holds(view(H, T)), on(Id).`, to row 76's `solve.rules` (`src/grammar/relations/same-role.ts:66-70`), with its `table` text; no say-word twin, and the text keeps *not written under a say word*. In `memberClaimsOf` (`src/interpret/translate-members.ts`, the comment at line 113), write B as a first mention of its own beside A's place. This story does not edit `src/interpret/translate.ts`, which `rulings-solver-terms` names: when B's first mention needs a change there (`Translator.firstMention`, `newMembers` at line 291), stop and alert, since that change waits on that story. Tests in `src/interpret/translate-members.test.ts`: after `zazozon abam zahelan theyomalazun vowurol.`, `? zahelan theyomalazun vowurol.` answers *yes*; after `zazozon abam zahelan vowurol hwuvul.`, `? zahelan vowurol hwuvul.` stays *unknown*; after `zodozel abam zogozel vowurol.`, the program holds an individual of kind `ogoze` (`isa(nm(…), ogoze)`), and `? zogozel vuzuvem.` still answers *yes*.
3. **Row 75** (decision 3). In `claimMemberLists` (`src/interpret/steps.ts:95-99`), take a landmark list on a verb's place claim too, with the member rule the verbless claim has, `holds(T[X]) :- member(ls(Id, place), X, G), on(Id).`, and bring row 75's text (`src/grammar/hooks/core.ts:347`) in line. Witness: after `zazozon vowurol el blohahal blezahol blal.`, `? zazozon vowurol el blezahol.` answers *yes*, and with `blel` it stays *unknown*. `src/interpret/match.ts:556` and `src/interpret/translate-body.ts:59` call `claimMemberLists` too; their tests run under `npm test`.
4. **Pages.** A sentence and an example where each reading is taught: `docs/grammar/intermediate/same-role-words.md` (decisions 1 and 2; decision 1 may instead be an example on `docs/grammar/intermediate/holder.md#what-belongs-to-the-holder`), `docs/grammar/beginner/hooks.md#extra-noun` (decision 3: a plain landmark list holds of each landmark, with a verb or without, beside the denied list it teaches now), `docs/grammar/beginner/predication.md` (decision 2, existence after a same-role word).
5. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/grammar/relations/same-role.ts`, `src/grammar/hooks/core.ts`, `src/interpret/translate-members.ts`, `src/interpret/translate-members.test.ts`, `src/interpret/steps.ts`, `docs/grammar/intermediate/same-role-words.md`, `docs/grammar/beginner/hooks.md`, `docs/grammar/beginner/predication.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
