---
{
  "epic": "agent-ideas.md",
  "after": [
    "forms-trade-retie-gaps-11"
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
  "audit": "auto"
}
---
Settles what a noun, its describing words and a new one of its kind say where a page and an engine differ, and makes both agree.

**Why `xhigh`:** the refused forms change rows with their parser, pages and `unassigned-reserved.md`, and four lines of decision 1 change what the solver concludes.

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
  > | [A new one](../../grammar/beginner/pronouns.md#a-new-one), [everything](../../grammar/beginner/joins.md#everything-ua) (2) | `dw-` can copy any common noun | refuses it after a noun on a pronoun's root: `zazozon duwel vayebel. zalazun dwudel vayebel.` | the parser |
  > | [Role letters](../../grammar/beginner/clause.md#role-letters), [adjectives before the noun](../../grammar/beginner/left-bound-adjectives.md#left-bound-adjectives), [a property](../../grammar/beginner/predication.md#property-is-adj) (4) | a plain `/ɡ/` word right after the verb has no reading | takes one when a noun or a `bl-` word follows: `vowurol gonumul zodozel.` | the parser |
  > | [Can on a role](../../grammar/beginner/can-and-cant.md#can-be-role-ability) (1) | the ability vowel on a role compound works only on `/ɡ/` | takes it on `bl-` too: `zazozon vowurol hewem blwuzagebexal.` | the parser |
  >
  > *The solver and a page differ.* The page says the sensible thing in each, so the solver looks wrong, except where the line says otherwise. If you agree, none of these needs a ruling one by one.
  >
  > | Page | After | the solver says |
  > |---|---|---|
  > | [A new one](../../grammar/beginner/pronouns.md#a-new-one) (2) | `zazozon dodozel gerulol vayebel. zalazun dwudel vayebel.` | that the new dog is red too |
  > | [Person-role `-x`](../../grammar/beginner/plurality.md#person-role-x) (1) | `yazozon. zawanx vehohel.` | that `zazozonx vehohel`, with Azozon's associates |
  > | [Collective adjectives](../../grammar/intermediate/collectives.md#adjectives-g) (1) | `zavonalx garolemx.` | *no* to `zul gavonal garolem.`, as if the pile were one of the boxes |
  > | [Allowed joins by role letter](../../grammar/advanced/join-limits.md#allowed-joins-by-pos) (1) | `zazozon zalazun zal valx.` | *no* to `zazozon vozuyel.`: it reads *do nothing together* as *do nothing* |
- `rulings-pending-claims.md`, *Rulings for the claims that wait*, its open question 3:

  > **Open questions.**
  >
  > 3. **Does a closed list of adjectives rule out other qualities?** [Joins](../../grammar/beginner/joins.md#join-endings) says of every join that closed `-l` leaves out what is not listed, and further down that closed `gal` after a row of adjectives *makes the same claim as the bare row*, which rules out nothing. After `zazozon gelazem guzemel gal.` the solver says *unknown* to `zazozon godozel.`, as the second sentence has it, so one claim of [general claims](../../grammar/intermediate/usually-vs-must.md#general-claims) is `pending`. **Recommendation (medium):** keep what the solver does, and let the first sentence except adjectives: nobody who says *big and sleepy* lists every quality a thing has.
- `rulings-parser-silent-pages.md`, *Rulings for spellings no page speaks of*, its line 5:

  > **Problem.**
  >
  > Each form below has a reading or a refusal that a learner cannot look up. The parser keeps what it does until the user rules, and the page then says so.
  >
  > **Lines.**
  >
  > 5. **A `gl-` adjective before a `bl-` noun.** `zazozon vowurol hewem glelazem blazozon.` is refused (`glNoNoun`). `left-bound-adjectives.md` says that a `gl-` adjective describes the next noun, with no exception, and `clause.md#extra-nouns` that a `bl-` word comes right after its host.
  >    - **Recommendation (medium):** keep the refusal and name the exception on the page: the adjective would stand between the relation and the noun that completes it.
- `describing-word-set-off-before-the-verb.md`, *A describing word set off before the verb*:

  > **Problem.**
  >
  > The reader takes a `/ɡ/` word that a hook or an `/h/` word sets off from the noun before the verb as a second thing said of the subject (`zazozon huzugom guzemel vowurol.`, `zodozel gragel ar grazal vowurol.`). D-33 refuses the same word right after the verb, and no page gives the word before the verb a meaning.
  >
  > **Sketch.**
  >
  > - (a) Refuse it too, with an error that says to write a second sentence (recommended, medium).
  > - (b) State its meaning on `predication.md`.

**Probes at the refill (2026-12-29),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said | Asked | Today | Under the picks |
|------|-------|-------|-----------------|
| `zazozon duwel vayebel. zalazun dwudel vayebel.` | does it parse? | refused (`pointerNewSpecial`) | parses |
| `vowurol gonumul zodozel.` | does it parse? | parses | refused |
| `zazozon huzugom guzemel vowurol.` and `zodozel gragel ar grazal vowurol.` | do they parse? | parse | refused |
| `zazozon vowurol hewem blwuzagebexal.` | does it parse? | parses | refused |
| `zazozon vowurol hewem glelazem blazozon.` | does it parse? | refused (`glNoNoun`) | refused |
| `zazozon dodozel gerulol vayebel. zalazun dwudel vayebel.` | `zalazun dodozel gerulol vayebel.` | *yes* | *unknown* |
| `yazozon. zawanx vehohel.` | `zazozonx vehohel.` | *yes* | *unknown* |
| `zavonalx garolemx.` | `zul gavonal garolem.` | *no* | *unknown* |
| `zazozon zalazun zal valx.` | `zazozon vozuyel.` | *no* | *unknown* |
| `zazozon gelazem guzemel gal.` | `zazozon godozel.` | *unknown* | *unknown* |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The lines where a page already says it.** In each line of this table the options are the same: **(a)** the page stands and the engine follows it, or **(b)** the engine stands and the page says what it does. **Class:** autonomous, Stated by an owner, unless the line says otherwise.

   | Line | Pick | Why |
   |------|------|-----|
   | `dwudel` after a noun on a pronoun's root | (a), high | The page lets `-l` copy any common noun. Under (b) a learner has to know which nouns share a root with a pronoun. |
   | a plain `/ɡ/` word right after the verb | (a), high | `predication.md#property-is-adj` says that it has no reading. Under (b) the same word is right or wrong by what comes after it. |
   | the ability vowel on a `bl-` role compound | (a), medium | An ability is a property of somebody, so it goes on `/ɡ/`. Under (b) a learner gets no meaning for the `bl-` one. |
   | `dwudel` after *a red dog* | (a), high | `pronouns.md#a-new-one`: "`-l` copies only the noun, never the words that described it". |
   | `zawanx` after a call by name | (a), medium | The page has *you and your group*, which need not be the people Azozon's name with `-x` stands for. |
   | `garolemx` of a pile | (a), high | The pile is heavy, and no box need be. |
   | `valx`, *do nothing together* | (a), high | Two who do nothing together may each sing alone. |
2. **A describing word set off before the verb:** `zazozon huzugom guzemel vowurol.`
   - (a) Refuse it, with an error that says to write a second sentence. A learner has one rule on both sides of the verb.
   - (b) `predication.md` gives it a meaning, a second thing said of the subject. A learner then has a form that works before the verb and not after it.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). `D-33` refuses the same word after the verb because the rule could only be for the subject, and the same holds here.
3. **A `gl-` adjective before a `bl-` noun:** `hewem glelazem blazozon`
   - (a) Keep the refusal, and name the exception on `left-bound-adjectives.md`.
   - (b) Allow it: a learner may put the adjective first everywhere, and a relation word no longer has its noun right after it.

   **Class:** autonomous, Pages and tools in line. **Confidence:** medium.
   **Pick:** (a). `clause.md#extra-nouns` has the `bl-` word right after its host, and `hewem blazozon gelazem` says the same.
4. **Whether a closed list of adjectives rules out other qualities:** `zazozon gelazem guzemel gal.`
   - (a) No: `joins.md#join-endings` excepts adjectives from its first sentence.
   - (b) Yes: *big and sleepy* then says that Azozon has no other quality.

   **Class:** autonomous, Pages and tools in line. **Confidence:** medium.
   **Pick:** (a). The same section says that closed `gal` "makes the same claim as the bare row", and nobody lists every quality a thing has.

**The change.** Each pick lands on its row, with the parser or the solver, and the claim's `pending` mark comes off. A form refused from now on gets its error and its line of `unassigned-reserved.md`, which every ruling story edits, a line each. A solver line that turns out to need more than its own row goes to `docs/backlog/follow-ups.md` and under `## Dropped`.

**Files:** `docs/grammar/beginner/pronouns.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/clause.md`, `docs/grammar/beginner/left-bound-adjectives.md`, `docs/grammar/beginner/predication.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/beginner/plurality.md`, `docs/grammar/intermediate/collectives.md`, `docs/grammar/advanced/join-limits.md`, `src/realize/placement.ts`, the rows that hold these claims, and the tests beside them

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
