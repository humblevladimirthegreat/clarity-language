---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "solver-reads-taught-words"
  ],
  "effort": "xhigh",
  "size": 6,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "feature",
  "audit": "review"
}
---
Has the solver answer the questions that a grammar page settles and that it leaves at *unknown*, though it reads every word of them.

**Why `xhigh`:** it is solver encoding, a rule at a time, and a rule too wide gives a learner a wrong answer.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `solver-answers-what-pages-settle.md`, *The solver answers what the pages settle*:

  > **Problem.**
  >
  > Here the solver reads every word of the sentence and still answers *unknown* to a question that a page settles. It is a safe answer, but a learner who tries the page's own point is told that nothing follows. The stories of the epic `prose-claims.md` found these while they wrote the claims, a page band at a time.
  >
  > The items, as they were found, each to be probed again before it is taken:
  >
  > - 2026-12-27 (`claims-beginner`, phase 1): the solver answers *unknown* to questions that Beginner pages settle. MAY asked back after itself (`zazozon vowurol thomam.`, `thomal` too). A dog of a kind on `-r` (`zodozer vowurol.` for `zodozel vowurol.`), and a new one with a word of its own (`zalazun dwudel gubulel vayebel.` for `zalazun dodozel gubulel vayebel.`). The words of a call used later (`yraban. zawan vowurol.` for `zraban vowurol.`; `yalazun guzemel. zawan vowurol.` for `zalazun guzemel.`). A blank answered by a call or a name (`yel zar vowurol. azozon.`, and `gar`, `dar`, `bar`, `har`). An occasion and its exception (`zahelan vozuyel herulal hal.` for the same with `hanurul`, and `hual` with `h_9`). A role compound whose reach differs (`zazozon vuvuvul.` for `zazozon gwuzuvuvul.`, `zwuzeduyor` for `zwuzeduyol`, `zazozon vozuyexol.` for `zazozon vozuyexal vul.`). A plural name with a `/ɡ/` word beside a verb (`zazozon gagebenx dalazun vayebel.` for `zazozon gagebenx.`). A verb alone after *no* (`yel zazozon vowurol. yuol vehohel.` for `zazozon vehohel.`). A word graded inside a sentence with a verb (`zazozon wamezem gonumul vowurol.` for `zazozon gonumul.`). Probe each again before it is taken: `node scripts/reading.mjs probe FILE`.
  > - 2026-12-27 (`claims-intermediate-first`, phase 1): the solver answers *unknown* where an Intermediate page settles it, **lists and kinds**. A property of a list with no verb (`zodozel zogozel zal garolem.` for `zodozel garolem.`), a shared adjective on a list with a name or on `zam`, `zan` or `zar`, one with `-x`, and one with `om` after it (`list-structure.md`; the trial's item on shared adjectives is the same gap). `zoel` for `zoem`. *Each other* among things named by their kind, `awanx` after two calls, and `zanalx gerulol.` for `zual ganal gerulol.` (`collectives.md`). The kind after `zuel` and after `blual`, a kind of two parts after `zual` or `zul`, `zul` after a kind (`zual gogozel zul vezuvel.` against `zual gogozel vezuvel.`), *exists* from *every* to one member, and a bound tag in a sentence that is the subject (`universals-domains.md`). What `ven` rules out (`list-verbs.md`), and `guan blal` (`join-relations.md`). Probe each again before it is taken: `node scripts/reading.mjs probe FILE`.
  > - 2026-12-27 (`claims-intermediate-first`, phase 1): the solver answers *unknown* where an Intermediate page settles it, **what points back**. A resume on `/w/` (`welazer`); a pinned resume for a thing of its sense (`zodozerm` for `zodozem`); a `-rth` stand-in or a resume with nothing before it, even asked back; `zwalx` as more than one (`zwar veruvol.` for `zwarx`), and a tag on a plural noun as all of them; a tag on a list with `zel` or `zol`; two members put back into one list before an adjective; `xahor` as the linker `xahom` again; a verb or an object on `-nx` said twice (`zalazun vagebenx.`, `zazozon vugudol dagebenx vozedal val.`); whose a named landmark is (`om blalen`); `zodozer` after a common noun as the call; and a report against a longer one (`darl` with two clauses for `darm`). `resume-sense.md`, `tag-pronouns.md`, `topic.md`, `stand-in-vowels.md`.
  > - 2026-12-27 (`claims-intermediate-first`, phase 1): the solver answers *unknown* where an Intermediate page settles it, **conditions, results and labels**. A condition or a reason that is a name (`thohel blageben`, `gahum blugalal` on a name), a noun condition that does not hold (`thohel blerulal` with no rain), a condition on a noun that has a verb, a result that is a name (`hahom blalazun`), and the noun after `thezem` or `hahom` as a full clause (`because-and-iff.md`, `more-hinges.md`). Identity carried over (`zalazun gorel blazozon.`), and a relation word after its `bl-` word (`label-reach.md`). A stance word beside a list of verbs (`verb-and-stance-joins.md`). A say word beside `om blawan` or on the listener's own say (`permission-consent.md`). A share as the act (`dwam` for `dabuvul`). An offer taken up or turned down (`yom … yael.`), for which it has no answer to give (`polar-inventory.md`).
  > - 2026-12-27 (`claims-advanced`, phase 2): the solver answers *unknown* where an Advanced page settles it. A number with digits does not give the digitless one of its marker (`druodol` for `druol`, `gradol` for `gral`), nor the last place the 1st from the end (`v#-1`, `v#e`), nor a kin noun the person with that number (`zrowubal`, `zeyel growubal`), nor a `/z/` number a range it lies in (`zrazal` for `zrazal oem zrawal`), nor the code 1 a coded thing (`drebaxubewal` for `drexubewal`). `wruwul hual` *almost always*, `wruwul hal`, `wrawul har` and `hal` rule each other out in the page's English, and it leaves each open (`special-values.md`). A verb that moves away does not say that it didn't leave (`vowurolum`, `vowurolul`, `review-advanced.md#advanced-what-changes`). A closed list under `/b/` leaves another person open (`balazun bael`), where `zael`, `dael` and `bal` rule one out. MAY with an adjective does not give the sentence without it (`thomam dahobal gerulol`), where every other stance word does. `zuwen vorn zalazun vuguyol.` gives no instruction. Probe each again before it is taken: `node scripts/reading.mjs probe FILE`.

  > **Sketch.**
  >
  > Take the cases one kind at a time, and look in each for the one step that is missing:
  >
  > - a word asked in another form of itself (a resume for its first mention, one ending for another, a number with digits for the digitless one);
  > - a member and its list, or a kind and a thing of that kind;
  > - a condition, a reason or a result that is a name or a noun;
  > - a short reply, a call or an offer that carries the sentence before it;
  > - two words that rule each other out in a page's English.
  >
  > Each step is a rule with a truth pair, so the truth check holds it, and the claim that waited on it then asks the solver.

**The change.** As the Sketch has it, a kind a cluster, each a landable end: the missing step as a rule with its truth, then the claims that waited on it. Six phases: one to probe every case again, and about one for each of the five items. The short replies to a plan or a *should* are `rulings-replies-sakes-and-offsets`, and the words the solver does not read are `solver-reads-taught-words`; both work in the solver, so give the three priorities apart.

**Files:** `src/interpret/solve.ts`, the solver rows and the claims in `src/grammar/` of the words that each case names, and the tests beside them

## Open decisions

1. **Which of these the solver should give.** Some rest on what a word suggests and not on what it says: `wruwul hual` (*almost always*) suggests that it isn't *always*.
   - (a) Only what the page states. Where the page only suggests it, *unknown* stays, and the claim says why.
   - (b) What the page suggests too, so that *almost always* denies *always*.

   **Class:** review later, Meanings.
   **Recommendation (high):** (a). Under (b) the solver tells a learner that a speaker said what they only hinted at, which the pages keep apart.
2. **What comes first.**
   - (a) The Beginner item, then the replies and calls, then lists, what points back, conditions, and the Advanced item.
   - (b) The kinds with the most cases first.

   **Class:** autonomous, Following the design.
   **Recommendation (medium):** (a). A learner meets those first and in every conversation, and the story can be cut after any kind.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason, case by case.
- Decisions 1 and 2 of this story's **Open decisions** are built as their User decisions say.
- Each case built has a rule with a `truth`, and its question gets the answer that its page gives.
- Each claim that waited on a case built asks the solver, and `npm run claims` passes.
- `npm run truth-check` lists no wrong answer that it did not list before.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` changes only answers that a case names.
- `npm run round-trip -- --check` and `npm test` pass.
- `npm run verify -- --changed` passes.
