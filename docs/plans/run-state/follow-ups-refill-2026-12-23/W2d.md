# W2d: sentences the solver has no row for or reads wrongly (follow-ups-refill-2026-12-23)

## Groups

### The solver: sets and lists in one clause, and a denied landmark

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** `solver-universal-set-step` (it rewrites the premises of a closed `zual` in `steps.ts`, `translate-body.ts`, `translate.ts` and `translate-steps.ts`), `permission-tool-word-roots` (it edits the permissions check), and the story that takes W2a's *The gate and the queries of the generic UI* (it edits `check.ts` and `agent-permissions.md`). **Areas:** engine. **Effort:** `high`.

- 2026-12-22 (`generic-ui-gate`, phase 1): under a say word, a clause with two joined lists or sets that no *respectively* pairs gives no member its say (`zazozon dual gavonal vobohal balazun bahelan bal hwovul.`, *Azozon may send no file to Alazun or Ahelan*, does not hold on a send to Alazun), though `permission-consent.md#say-reach` says the say word applies to each member of a list or an every, a ban included. `claimMemberLists` (`src/interpret/steps.ts`) distributes one list or a paired group, and `memberRules` (`src/interpret/translate-body.ts`) none under a universal. The permissions check reports such a turn under `unread` (`missedBy`, `src/agent/permissions/check.ts`); write the row for a say word, then drop that report. A plain statement has the same gap: decide from `list-structure.md` whether two unpaired lists claim every pair.
- 2026-12-22 (`generic-ui-gate`, phase 1): two say sentences a grant that names roles would use have no row and stay `beyond`: two universals in one clause (`zazozon dual gavonal vobohal bual geyel hwovul.`, any file to any person, `join.everythingBut` `noRow`) and a set grant under a condition (`zazozon dual gavonal vobohal balazun hwovul thohem blerulal.`, `frameCombination`).
- 2026-12-22 (`rulings-member-claims`, phase 1): with a verb, `blul` on a hook's landmark is not read as a denial: after `zazozon vowurol el blohahal blezahol blul.` (*walks at neither the house nor the station*) the solver answers `? zazozon vowurol el blezahol.` *yes*, though `hooks.md#extra-noun` says `blul` denies the place. `deniableTerms` (`src/interpret/translate-helpers.ts`) takes the landmark list only of a verbless claim (row 75), and `verbPlaceList` (`src/interpret/steps.ts`) takes only an *and* list, so the `u` list stays an undenied term that a question's landmark fits.

**State at the refill:** each line is a `reading.mjs probe` or a `checkPermission` run. The whole change was tried on a scratch copy of `src/`: it gave the answers below, and of the `solve*`, `translate*`, `view*`, `match*`, `steps`, `ask`, `src/agent/permissions/` and `src/generic-ui/` tests only the one that step 5 rewrites failed.

- Item 25 holds. With `z<src/a.ts> gavonal.` in the log, `zazozon dual gavonal vobohal balazun hwovul.` reaches `? zazozon d<src/a.ts> vobohal balazun hwovul.` (*yes*), and with `balazun bahelan bal` it does not (*unknown*). The plain statement has the same gap, and so has a list on the subject (`zazozon zalazun zal dual gavonal vayebel.`). A question with a first mention (`davonal`) proves nothing here, since nothing puts it in the kind. Cause: `claimMemberLists` (`src/interpret/steps.ts:111`) counts the set as a second list, and `memberRules` (`src/interpret/translate-body.ts:302`) skips every universal.
- Item 26 holds for two sets, under a say word and plain: `readingFrames` (`src/interpret/translate.ts:633`) keeps one universal, and the second is a frame with no row.
- Item 26 holds for a set under a condition, but **the item's sentence is not the one a conditional ban needs**. In `… hwovul thohem blerulal.` the say word comes first, so it covers the *if*: it "says nothing about a part of it alone" (`permission-consent.md#say-words`), and the solver keeps it as data (`sayData`, `src/interpret/translate-say.ts`). *If it rains, Azozon may not* is `zazozon dual gavonal vobohal balazun thohem blerulal hwovul.` With one payload in place of the set, that order answers *yes* once `zerulal vuzuvem.` is said; with the set it is `frameCombination`, from `heldWrap` (`src/interpret/translate.ts:817-818`).
- Item 30 holds, and is wider than the item: with a verb, every `u`-family join on a hook's landmark is ignored. After `zazozon vowurol el blohahal blul.` (and `blur`, and `ol blalazun blul`) the denied place is answered *yes*, and so it is under a universal, a met condition and a say word. `zazozon vowurol el blohahal.` beside it is no clash. The same place without a verb is right.

**Settled from the pages:**

- **A set beside one *and* list holds for each member of both**, in a plain statement too. *Every file goes to Alazun and Ahelan* says of each file what a one-list sentence says (`joins.md#everything-ua`: every member of that kind; rows 8 and 11 one after the other), and `#say-reach` says it for a say word.
- **Two *and* lists with no `wubam` stay as they are**, plain or under a say word. `list-structure.md#respectively`: they "do not say who goes with what". So no pair is claimed, the answer stays *unknown*, and the permissions check keeps its report for them.
- **Two sets hold for every pair.** Order changes nothing between two *every* phrases.
- **A set under a say word that covers an *if*** gets no row. It would change no answer about an act, and the check would stop reporting a ban it cannot use.
- **`blul` on a landmark with a verb** (`hooks.md#extra-noun`: with two landmarks "you deny both, as with any `u` join"; `joins.md#negation-u`). After `zazozon vowurol el blohahal blezahol blul.`: `? … el blohahal.` and `? … el blezahol.` are *no*, the sentence itself asked back is *yes*, another place is *unknown*, and `? zazozon vowurol.` is *unknown*, as `? zazozon vayebel.` is after `zazozon dodozel dul vayebel.` today.

**The change.**

1. (Item 30) In `deniableTerms` (`src/interpret/translate-helpers.ts:338`), take the first place detail's landmark on a claim with a verb too, when the detail's key is `hookJob:extraNoun`; a locative relation (`hedam` *between*) stays out. `deniedLists` and `positive` (`src/interpret/solve-questions.ts:177`) need no edit. In `claimMemberLists`, a landmark list that carries a denial frame counts as a list beside the role's own, so that `zazozon zalazun zal vowurol el blohahal blul.` is read whole, as with a denied object; without this the reading is left `unused joinSeries:and`.
2. (Item 25) Give `claimMemberLists` a third parameter, the sets to leave out of the count (default none). Only `memberRules` and step 5 pass it. **Do not leave sets out by default:** `match.ts`, `orGate` and `readingParts` call it too, and a set with a list under *if*, *because* or MAY, which is read whole today, was then left out.
3. (Item 25) In `memberRules`, for a closed `zual` with no denial, rank, hinge, MAY or gate, and no wrap but a say word, call `Translator.members` (`src/interpret/translate.ts:1294`) with those lists and the set's own premises (`body` from `universalBody`). There, the premises come first in each rule, the members' variables get names of their own (`X` is the set's), and each member's ground claim goes to `templates` instead of `poolClaim`, with the set, its leftovers, and the sign `headRules` uses (−1 for a ban). `zul` + kind and `zuam` stay out: *no file to Alazun and Ahelan* does not say *none to Alazun*. A list paired by `wubam` and a verb's landmark list beside a set then work too.
4. (Item 26)
   - **Two sets.** Keep a second closed `zual` in `readingFrames` (a field of `Frames`, `src/interpret/translate-types.ts:198`). In `universalBody`, give it its own variable, premise and leftovers, and write it as its own `every(..)` in the whole term under a say word. Take a kind (row 8) and no kind (row 88, with a second local kind variable); any other set, and a second set beside a denial, a hinge, MAY or a view, stays `noRow`. In `templateClaims` (`src/interpret/translate-facts.ts:19`), pool only the pairs whose members the log puts in their kinds (`isa(M, K)` in `tr.terms`), as `everyHingeMembers` does, since every pair of individuals would be a square of the log.
   - **A condition over a set's say word.** In `heldWrap`, drop `!frames.universal` from `hingeOverSay` and let `sayUniversal` stand with it. In `universalBody`, do not write the whole term `T[every(K)]` when there is a hinge: it has no condition, so it would state the ban outright. `hinge` already runs per member.
5. (Item 25, the permissions check; a step of its own, since other stories edit these files) In `missedBy` (`src/agent/permissions/check.ts:181`), count the lists that are no set against `claimMemberLists` with the sets left out, so that only two *and* lists with no `wubam` are reported; fix its comment. In `command.test.ts:98`, the test that expects the report now expects `deny forbidden` with nothing unread, and `zazozon danal davonal dal vobohal balazun bahelan bal hwovul.` keeps the report. Bring `docs/meta/agent-permissions.md#turns-it-cannot-read` in line, its example too.
6. Rows and pages: `src/grammar/hooks/core.ts` (row 75: its `keys`, title and program say *verbless*, and the comment at 343); `src/grammar/joins/lists.ts` (row 11: "a universal" leaves the frames that keep a list whole, and a set beside a list is added); `src/grammar/joins/clauses.ts` (rows 8 and 88: a second set, and a condition over the say word); `docs/meta/solver.md`, *Holders and say words* row 5 (*A hinge over a say word*: per member of a set). The table in `solver.md` is generated.
7. Tests, with the answers above: `solve-places.test.ts` (one and two landmarks, `blur`, `ol`, *not both*, a clash, under a universal and a say word, a joined subject); `translate-universals.test.ts` or `solve-rounds.test.ts` (a set with a list on `/b/`, on `/z/` and on a landmark, with a leftover; two sets, and a person who is not in the second; two *and* lists still *unknown*; a set and a list under *if* still read whole); `command.test.ts` (a ban and a grant to two people, any file to any person, the ban if it rains with the rain said and not said).

**Files:** `src/interpret/steps.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-types.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate.ts`, `src/interpret/solve-places.test.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/translate-universals.test.ts`, `src/agent/permissions/check.ts`, `src/agent/permissions/command.test.ts`, `src/grammar/hooks/core.ts`, `src/grammar/joins/lists.ts`, `src/grammar/joins/clauses.ts`, `docs/meta/solver.md`, `docs/meta/agent-permissions.md`, `scripts/lib/test-doc-reads.json` (written by the tool)

**Proof:**

- `npm test -- src/interpret/solve-places.test.ts`: the denied landmarks
- `npm test -- src/interpret/translate-universals.test.ts src/interpret/solve-rounds.test.ts src/interpret/steps.test.ts`: sets and lists, and the lists that stay whole
- `npm test -- src/agent/permissions/command.test.ts`: the verdicts and what is still reported
- `npm run engine-diff -- --diff`: only sentences with a `u`-family join on a verb's landmark, a closed `zual` beside a list or a second `zual`, and a condition over a set's say word
- `npm run round-trip -- --check`: no change

## Urgent

None.

## Dropped

None.

## Ideas

### stacked-rule-in-the-gate.md

- 2026-12-22 (`generic-ui-host`, phase 1): the permissions check leaves a say word under a command or prohibition act word unread (`yul yal zazozon d<x> vobohal hwovul.`, `token.force` `noRow`), so a norm that forbids an act does not hold on it, though the same sentence without `yul yal` does. Decide from `more-turn-words.md#stacked-acts` and `permission-consent.md#say-words` whether a stacked `yul yal` or `yol yal` leaves its say word stated, and write the row; until then `CallMade.unreadRules` (`src/generic-ui/host.ts`) names each such rule.

## Clusters

None.
