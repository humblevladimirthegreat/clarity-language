---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-unread-sentences-2026-12-28"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 4,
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
Settles what words of evidence, plans, sakes, hinges and viewpoint allow and claim, where a page and an engine differ or no page speaks.

**Why `xhigh`:** the refused forms change rows with their parser, pages and `unassigned-reserved.md`, and five lines of decision 1 change what the solver concludes.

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
  > | [Hand depth](../../grammar/intermediate/evidentiality.md#hand-depth) (2) | `th#N` with LIVE or MEMORY is not used | refuses the pair in the main clause alone: `zazozon vowurol xam zalazun thevum throdol vudurul.` | the parser |
  > | [Imagining a scene](../../grammar/intermediate/notional.md#notional-as-if-framing) (1) | a date goes in `/b/` right after NOTIONAL, and `blrel` is one | refuses `zazozon theyum blrel vowurol.`, and `blrel` after MAY, PLAN and WANT | the parser |
  > | [Landmark's own front](../../grammar/intermediate/viewpoint.md#landmark-facing), [which compound](../../grammar/intermediate/compound-families.md#which-family-is-this) (6) | an arrow root with `th` and `e` always takes a landmark | takes it with none off `/ɡ/` and `/h/`, where no `bl-` word could name one: `zewuhothel vehohel.` | the parser (medium); or the page says that the word stands only on `/ɡ/`, `gl-` and `/h/` |
  >
  > *The solver and a page differ.* The page says the sensible thing in each, so the solver looks wrong, except where the line says otherwise. If you agree, none of these needs a ruling one by one.
  >
  > | Page | After | the solver says |
  > |---|---|---|
  > | [Endings of a plan](../../grammar/beginner/intention.md#endings-how-much-of-the-plan-is-worked-out), [what changes](../../grammar/beginner/review.md#beginner-what-changes) (2) | `zuwen thagor vowurol.` | that the steps are laid out (`thagom`) |
  > | [Result](../../grammar/intermediate/more-hinges.md#result-hinge) (2) | `zazozon welazem gadamul. zazozon gadamul hahom blarl zalazun veruvol.` | that being *so very* tired led to the run; and with `welazem hadurom` before `hahom` it no longer says that the walk did |
  > | [Closed hinges](../../grammar/intermediate/because-and-iff.md#closed-hinges) (4) | `zazozon vowurol herol blarl zalazun vehohel.` | *unknown* to `herom`, *while*, though *only while* says it; the same with `gerol` |
  > | [Whose stake](../../grammar/intermediate/for-a-sake.md#whose-stake) (1) | `zewal gawethal.` | that the sake is Azozon's (`blazozon`) |
  > | [Naming with a tag](../../grammar/intermediate/tag-pronouns.md#naming-with-a-tag) (1) | `zazozon zwal dalazun vayebel. zahelan dwam vayebel.` | that Ahelan sees Azozon, not what Azozon did |
  > | [Reach across scenes](../../grammar/intermediate/role-parts.md#reach) (1) | `zodozel gubulel vowurol. zwozel veruvol.` | that the new dog is the black one |
- `rulings-parser-silent-pages.md`, *Rulings for spellings no page speaks of*, its lines 1, 3:

  > **Problem.**
  >
  > Each form below has a reading or a refusal that a learner cannot look up. The parser keeps what it does until the user rules, and the page then says so.
  >
  > **Lines.**
  >
  > 1. **A sake word of two sake roots.** `zewal guwaxawethal.` parses, glossed `g-competence-x-relatedness-met-lasting`. No page joins two sakes with `x`.
  >    - **Recommendation (medium):** refuse it as open. Two sakes are said with two words or a join, and the gloss gives one stance to both, so a listener can't tell which sake is met.
  > 3. **A gravity word with a reach vowel other than the person's.** `zalazun gabuhothul.` parses, glossed `g-up-th-episode`. `viewpoint.md#gravity` gives a gravity word `th` and a person.
  >    - **Recommendation (low):** refuse it as open, with the arrow words that `rulings-pending-claims.md` asks about, since *up in this episode* names no side of anyone. What would settle it is the ruling on `zewuhothel` there.

**Probes at the refill (2026-12-29),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said | Asked | Today | Under the picks |
|------|-------|-------|-----------------|
| `zazozon vowurol xam zalazun thevum throdol vudurul.` | does it parse? | parses | refused |
| `zazozon theyum blrel vowurol.` | does it parse? | refused (`hostedJob`) | parses |
| `zewuhothel vehohel.` | does it parse? | parses | refused |
| `zalazun gabuhothul.` | does it parse? | parses | refused |
| `zewal guwaxawethal.` | does it parse? | parses | refused |
| `zuwen thagor vowurol.` | `zuwen thagom vowurol.` | *unknown* | *unknown* |
| `zazozon welazem gadamul. zazozon gadamul hahom blarl zalazun veruvol.` | `zazozon welazem gadamul hahom blarl zalazun veruvol.` | *yes* | *unknown* |
| `zazozon vowurol herol blarl zalazun vehohel.` | the same with `herom` | *unknown* | *yes* |
| `zewal gawethal.` | `zewal gawethal blazozon.` | *yes* | *unknown* |
| `zazozon zwal dalazun vayebel. zahelan dwam vayebel.` | `zahelan dazozon vayebel.` | *yes* | *unknown* |
| `zodozel gubulel vowurol. zwozel veruvol.` | `zodozel gubulel veruvol.` | *yes* | *unknown* |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The lines where a page already says it.** In each line of this table the options are the same: **(a)** the page stands and the engine follows it, or **(b)** the engine stands and the page says what it does. **Class:** autonomous, Stated by an owner, unless the line says otherwise.

   | Line | Pick | Why |
   |------|------|-----|
   | `th#N` with LIVE or MEMORY in a later clause | (a), high | What you saw or remember is not second hand, in whichever clause. |
   | `blrel` after NOTIONAL | (a), medium | The page takes a date there, and `blrel` is one. After WANT it stays refused, as `parser-follow-ups-2026-12-28` found under its `## Dropped`; phase 1 reads that line before it touches MAY and PLAN. |
   | an arrow root with `th` and `e`, no landmark | (a), medium | Such a word "always takes a `/b/` landmark, because the landmark is where the facing comes from", so it is refused where no `bl-` word can follow. Under (b) `zewuhothel` is *the west* of nothing. |
   | `thagor` and `thagom` | (a), high | The probe answers *unknown* already. Phase 1 checks whether the claim still waits. |
   | a result of being *so very* tired | (a), medium | The sentence names the tiredness as the cause, not how much of it. With `welazem hadurom` before `hahom` the walk itself is still the cause, so that answer becomes *yes*. |
   | *only while* and *while* | (a), high | *Only while* says *while* and more. The same with `gerol`. |
   | `gawethal` with nobody named | (a), high | Whose sake it is stays unsaid, and the solver must not name Azozon. |
   | `dwam` after `zwal` | (a), high | The tag names what Azozon did, not Azozon. |
   | `zwozel` in a new scene | (a), high | A new dog is not the black one. |
2. **A sake word of two sake roots:** `zewal guwaxawethal.`
   - (a) Refuse it as open. Two sakes are said with two words or a join, each with its own stance.
   - (b) Allow it, and say on `compounds.md` which of the two is met.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). The one ending gives one stance to both, so a listener can't tell which sake is met, and telling them apart is what sakes are for.
3. **A gravity word with a reach vowel other than the person's:** `zalazun gabuhothul.`
   - (a) Refuse it as open. `viewpoint.md` gives a gravity word `th` and a person, and says that arrow roots take no reach vowel but `e`.
   - (b) Keep it with no meaning on a page: a learner can build *up in this episode* and nobody can say what it is.

   **Class:** review later, Meanings. **Confidence:** medium: the idea has low, and names the ruling on `zewuhothel` as what would settle it, which decision 1 makes.
   **Pick:** (a).

**The change.** Each pick lands on its row, with the parser or the solver, and the claim's `pending` mark comes off. A form refused from now on gets its error and its line of `unassigned-reserved.md`, which every ruling story edits, a line each. A solver line that turns out to need more than its own row goes to `docs/backlog/follow-ups.md` and under `## Dropped`.

**Files:** `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/viewpoint.md`, `docs/grammar/intermediate/compound-families.md`, `docs/grammar/intermediate/more-hinges.md`, `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/intermediate/tag-pronouns.md`, `docs/grammar/intermediate/role-parts.md`, `docs/grammar/beginner/intention.md`, `docs/grammar/beginner/review.md`, `docs/grammar/beginner/compounds.md`, the rows that hold these claims, and the tests beside them

## Dropped

- *Endings of a plan*, *what changes* (`zuwen thagor vowurol.` and `thagom`): already fixed. The solver answers *unknown* and no claim waits (`846011a64`). C3 adds the sentence as a test.
- *Whose stake* (`zewal gawethal.` and `blazozon`): already fixed. The solver answers *unknown* and no claim waits (`c5791f08e`). C3 adds the sentence as a test.
- *Reach across scenes* (`zodozel gubulel vowurol. zwozel veruvol.`): already fixed. The solver answers *unknown*, `translate-groups.test.ts` holds the sentence, and no claim waits (`5e6657ca2`).
- *`blrel` after PLAN and WANT*: stays refused. `want-and-decide.md#whose-intention` rules out a number label "right after WANT or PLAN", as `parser-follow-ups-2026-12-28` found for WANT. After MAY it is taken, as after NOTIONAL.
- **A sake word of two sake roots** (decision 2): sent on to `sake-word-of-two-sakes.md`. The audit made it blocking, so it is the user's; no other line waits on it. Its probe line stays as it parses today.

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

**Audit:** moved to review: decision 2, on a sake word of two sakes, turns on a psychological theme (`purpose.md#sakes-gratitude-and-oughts`; its own reason is that telling sakes apart "is what sakes are for"), so by the stricter of two classes it is blocking (`decisions.md#decision-classes`), the user's at any confidence in this epic. Decision 1 also says that whose sake `gawethal` names "stays unsaid", while `for-a-sake.md#whose-stake` says that a sake word with no `/b/` "is about your sake". Its probes reproduce.
