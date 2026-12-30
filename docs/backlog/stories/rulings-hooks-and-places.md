---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-unread-sentences-2026-12-28"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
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
Settles what a hook, a joined group and a place say of the things beside them, where a page and an engine differ, and whether an exact form says its looser twin.

**Why `xhigh`:** decisions 2 to 4 are reach rules and solver encodings across hooks, numbers and joins, and the refused forms change rows with their parser, pages and `unassigned-reserved.md`.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `rulings-pending-claims.md`, *Rulings for the claims that wait*, its lines on the pages below:

  > **Problem.**
  >
  > A claim is `pending` when a page's sentence and an engine differ, and the fix would change what the parser accepts or how a form reads. Until the user says which side changes, a learner who does what the page says gets a refusal, or no refusal where the page promises one, and the solver answers some questions against the page.
  >
  > **Sketch.**
  >
  > Each line is settled on its row, and the page, the parser or the solver changes with it. The build then asks for the mark to come off, since a `pending` claim that comes true fails. A number in brackets is how many claims the line holds.
  >
  > *The parser and a page differ*
  >
  > | Page | The page says | What the parser does | Looks wrong |
  > |---|---|---|---|
  > | [Respectively](../../grammar/intermediate/list-structure.md#respectively) (2) | `wohevem`, and no other `/w/` word, goes before a hooked join | has it the other way round on `/h/`: takes `welazem hexam blohahal`, refuses `wohevem hexam blohahal` | the parser |
  > | [Respectively](../../grammar/intermediate/list-structure.md#respectively) (1) | `wubam` goes nowhere else | refuses it, but names no rule: `wubam glal zalazun vowurol.` | the parser's message |
  > | [The kind itself](../../grammar/intermediate/universals-domains.md#kind-reference) (1) | adjectives said of the kind stay singular | takes `-x` on a joined one: `zuan gogozel gerulolx guzemel gal.` | the parser |
  > | [Locative relations](../../grammar/intermediate/locative-relations.md#locative-relations) (1) | a hook and a relation root take their landmark the same way | takes `al blral` and refuses `hegalom blral`, and a tag on `-l` (`blwal`) the same way | the parser |
  > | [Hook compounds](../../grammar/advanced/hook-compounds.md#hook-compounds) (1) | the word on the left is one the dictionary has | takes `zazozon dezahol vowuromul.`, though *walk* has no `vowurom` | the parser |
  >
  > *The solver and a page differ.* The page says the sensible thing in each, so the solver looks wrong, except where the line says otherwise. If you agree, none of these needs a ruling one by one.
  >
  > | Page | After | the solver says |
  > |---|---|---|
  > | [Four hooks](../../grammar/intermediate/in-clause-hooks.md#in-clause) (1) | `zuvayal em zazozon vowurol.` | `el` too: that Azozon alone takes the family's place, where `em` leaves others possible |
  > | [Parallel chains](../../grammar/intermediate/in-clause-hooks.md#parallel-chains) (1) | `zuvayal el zazozon ul zalazun vowurol.` | `zazozon ul zalazun`, so that the last hook goes with B. The page may be the side to change: its rule may not be meant for an A that B replaces |
  > | [Same-role words](../../grammar/intermediate/same-role-words.md#same-role-words) (1) | `zuvayal am zazozon al zalazun vowurol.` | `zazozon al zalazun`, the later hook on B |
  > | [Between, across, around](../../grammar/intermediate/locative-relations.md#locative-relations) (1) | `zalazun vehohel hedam bledavolx.` | that Alazun sits between *a* train |
  > | [Endings and items](../../grammar/advanced/hooked-joins.md#hooked-joins-endings) (1) | `zexor blohahal vezuvel.` | `zor`, so whoever ranks highest at the house ranks highest of all |
- `rulings-pending-claims.md`, *Rulings for the claims that wait*, its open questions 1, 2:

  > **Open questions.**
  >
  > 1. **Does the exact form say its looser twin?** Each pair is on a page, and none says: *at* (`el`) and *near* (`em`), *exactly 1,000 parts* (`dramoxaram`) and *about 1,000* (`dramomxaram`), *5 or more* (`oel`) and *about 5 or more* (`oem`). The solver answers *unknown* to each today. (a) Yes, everywhere: whoever is at the house is near it. (b) Yes for numbers, not for places. (c) No. **Recommendation (medium):** (a), since the pages call `-m` a *looser version* of the same relation, and a learner takes a looser one to hold wherever the exact one does.
  > 2. **Does *any one of those at the house* say *any one*?** After `zexer blohahal vezuvel.` the solver says *yes* to `zer vezuvel.`, and no page settles it. **Recommendation (low):** *unknown*, as for `zexor` and `zor`, since *any one* there is any of a larger group.

**Probes at the refill (2026-12-29),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said | Asked | Today | Under the picks |
|------|-------|-------|-----------------|
| `zazozon vowurol wohevem hexam blohahal.` | does it parse? | refused (`wNoHost`) | parses |
| `zazozon vowurol welazem hexam blohahal.` | does it parse? | parses | refused |
| `wubam glal zalazun vowurol.` | the error | `joinDetail`, which says where `wubam` goes | the same |
| `zuan gogozel gerulolx guzemel gal.` | does it parse? | parses | refused |
| `zalazun hegalom blral vowurol.` | does it parse? | refused (`hostedJob`) | parses |
| `zazozon dezahol vowuromul.` | does it parse? | parses | refused |
| `zuvayal em zazozon vowurol.` | `zuvayal el zazozon vowurol.` | *yes* | *unknown* |
| `zuvayal el zazozon ul zalazun vowurol.` | `zazozon ul zalazun vowurol.` | *yes* | *unknown* |
| `zuvayal am zazozon al zalazun vowurol.` | `zazozon al zalazun vowurol.` | *yes* | *unknown* |
| `zalazun vehohel hedam bledavolx.` | `zalazun vehohel hedam bledavol.` | *yes* | *unknown* |
| `zexor blohahal vezuvel.` | `zor vezuvel.` | *yes* | *unknown* |
| `zazozon el blohahal vowurol.` | `zazozon em blohahal vowurol.` | *unknown* | *yes* |
| `zexer blohahal vezuvel.` | `zer vezuvel.` | *yes* | *unknown* |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The lines where a page already says it.** In each line of this table the options are the same: **(a)** the page stands and the engine follows it, or **(b)** the engine stands and the page says what it does. **Class:** autonomous, Stated by an owner, unless the line says otherwise.

   | Line | Pick | Why |
   |------|------|-----|
   | `wohevem` before a hooked join, and no other `/w/` word | (a), high | Under (b) the form the page teaches is an error, and the one it rules out has no meaning. |
   | the error for `wubam` elsewhere | (a), high | The probe shows an error that says where `wubam` goes. Phase 1 checks whether the claim still waits. |
   | `-x` on an adjective of the kind itself | (a), high | A kind is one thing, so its adjectives stay singular, joined or not. |
   | `hegalom blral`, and a tag on `-l` | (a), medium | The page has a hook and a relation root take their landmark the same way. Under (b) a learner has to know which of two like words takes *later*. |
   | `vowuromul` | (a), medium | The word on the left is one the dictionary has, and `vowurom` is not. |
   | `em` after which `el` is asked | (a), high | `em` leaves others possible. |
   | a later hook after `am` | (a), high | "Each later hook pairs with the chain's first A, not with the B before it." |
   | between a train's cars | (a), high | *Between* takes the plural as two sides, and one train has no between. |
   | `zexor` and `zor` | (a), high | Whoever ranks highest at the house need not rank highest of all. |
2. **A later hook after *instead*:** `zuvayal el zazozon ul zalazun vowurol.`
   - (a) The page's rule has no exception: `ul` goes with the family, the first A.
   - (b) After `el` or `em` the later hook goes with B, since B is who is really meant.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). A learner has one rule for every chain, and *the team, except Alazun, instead of the family* can be said in two sentences. Under (b) the same `ul` would point to another noun by the hook before it.
3. **Whether the exact form says its looser twin** (`el` and `em`, `dramoxaram` and `dramomxaram`, `oel` and `oem`).
   - (a) Yes, everywhere: whoever is at the house is near it, and 5 or more is about 5 or more.
   - (b) For numbers, not for places.
   - (c) No: a learner who said the exact one gets *unknown* to the loose one.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). The pages call `-m` a looser version of the same relation. The other way round nothing follows: *near* never says *at*. After a denial the pair turns round, so *not near* says *not at*. The sentence goes on `locative-relations.md`, and a follow-up of `claims-advanced` that waits on this pick then has its answer.
4. **Whether *any one of those at the house* says *any one*:** `zexer blohahal vezuvel.` *(flagged)*
   - (a) *Unknown*, as for `zexor` and `zor`: *any one* there is any of a larger group.
   - (b) *Yes*, as today: one at the house is one.

   **Class:** review later, Meanings. **Confidence:** low in the idea, medium after a `researcher` (`R1.md` in the run state of `agent-ideas-refill-2026-12-29`).
   **Pick:** (a), for the statement. `restrictors.md` has `her`, taught beside `zer`, as *whichever you pick*, and `hooked-joins.md#hooked-joins` says that the hook names which members count. Under (b) a stated `zer` would say no more than `zar`. The question `yel zer vezuvel.` still gets *yes*, since there `zer` only asks whether anyone does.

**The change.** Each pick lands on its row, with the parser or the solver, and the claim's `pending` mark comes off. A form refused from now on gets its error and its line of `unassigned-reserved.md`, which every ruling story edits, a line each. A solver line that turns out to need more than its own row goes to `docs/backlog/follow-ups.md` and under `## Dropped`.

**Files:** `docs/grammar/intermediate/list-structure.md`, `docs/grammar/intermediate/universals-domains.md`, `docs/grammar/intermediate/locative-relations.md`, `docs/grammar/intermediate/in-clause-hooks.md`, `docs/grammar/intermediate/same-role-words.md`, `docs/grammar/advanced/hook-compounds.md`, `docs/grammar/advanced/hooked-joins.md`, the rows that hold these claims, and the tests beside them

## Dropped

- `wubam` *goes nowhere else* (the parser's message): already fixed. `wubam glal zalazun vowurol.` is refused by `joinDetail`, which says where `wubam` goes, and the row holds the sentence as a reject witness (`d322d26db`).
- *A hook and a relation root take their landmark the same way*, a tag on `-l` (`hegalom blwal`): already fixed. It parses as `al blwal` does (`4df5829f0`); phase 1 adds the claim.
- *A hook and a relation root take their landmark the same way*, an offset (`zalazun hegalom blral vowurol.`): sent on to `offset-after-a-relation-word.md`. It goes against D-10 of `design-decisions.md`, so it is blocking and the user's; no other line waits on it. Its probe line stays refused, and its claim stays pending.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason, line by line for a quoted table or list
- Each sentence of the probe table is a test with the answer of its last column
- No claim of the lines above is `pending`, and `npm run claims` and `npm run claims -- --solver` pass
- Each review-later or flagged decision has its own commit and its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only sentences of the kinds the decisions name
- `npm run sweep -- --diff` shows no right answer lost
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: decision 1 has `zalazun hegalom blral vowurol.` parse, which goes against `D-10` of `design-decisions.md` (`blral` in the `/b/` of any `/th/` or `/h/` word outside its list "is not a sentence", since a bare *later* dates an event without saying how you know it), so that line is of the blocking class (`decisions.md#decision-classes`, *Contradiction*), the user's at any confidence in this epic. Its probes reproduce.
