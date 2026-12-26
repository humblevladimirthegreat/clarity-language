---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "simplify-joins-front-joins"
  ],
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
States on the grammar pages who does what in a sentence with a list or with two phrases of one role (*instead*, *before*), and makes the solver, the reader, the gloss and the truth check agree with the pages.

**Why `xhigh`:** decisions 4 and 6 change reach rules across lists, same-role words and hooks, and the owner judges whether decision 4 also settles *never* and a denial.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `genitive-after-shared-ownership.md`, *Whose used by after a list's shared owned by*:

  > **Problem.**
  >
  > An `om` after a list's shared adjective is each item's: `zodozel zogozel zal gamahum om blahelan vowurol.` is *Ahelan's challenging dog and Ahelan's challenging cat walk*. When the shared word is `gegunum` with its own `bl-` word, no page says whose the `om` is, and the tools disagree:
  >
  > | Sentence | Reader | Gloss | Realizer |
  > |----------|--------|-------|----------|
  > | `zodozel gegunum blazozon om blahelan vowurol.` | the dog's | the dog's | comes back |
  > | `zodozel zogozel zal gegunum blazozon om blahelan vowurol.` | Azozon's | the list's | `gap:noSpell` |
  >
  > **Sketch.**
  >
  > The page on a word for the whole list, or the page on `om`, says it in one sentence, and the reader, the gloss and the realizer follow.

- `what-a-closed-list-and-instead-reach.md`, *What a closed list and instead reach in a clause with another list, and two more open points*, its four points on lists, *instead* and *almost* (the points on *everyone* and on *should* are in `rulings-claims-hope-should`):

  > **Problem.**
  >
  > - **What a closed list shuts out beside a second list.** `zazozon zal vowurol vozuyel vam.` says that Azozon, and nobody else, walks and sings. Nobody else does both, or nobody else does either? The solver says that Alazun doesn't walk (*either*). In the first reading he may still do one of the two.
  > - **What *instead* takes back from a list.** `zazozon zalazun zal el zahelan vowurol.` is *Azozon and Alazun, or instead Ahelan, walks*. The solver says that neither of the two walks (each item is replaced). If the list is replaced as a whole, only *the two of them walk* is taken back, and one of them may.
  > - **A joined subject with a joined verb.** `zazozon zalazun zal vowurol vozuyel val.` is *Azozon and Alazun walk and sing*. The solver says that each of them does both. `list-structure.md#respectively` says "Two *and*-lists in one clause do not say who goes with what", and its example is a subject list and an object list. The verb page says "one clause holds several acts by one subject", and `wubam` pairs the two lists when it is there.
  > - **What *almost* and *not yet* deny of two.** (Found in `solver-truth-rest.md`.) `zazozon abam zalazun vowurol hruwul.` is *Azozon, before Alazun, almost walks*. The solver says that neither of the two walks. If *almost* is only about the *before*, both may. `zazozon el zalazun vowurol thelom.` is *Alazun instead of Azozon doesn't walk yet*: the solver says that Alazun doesn't walk, and nothing of Azozon.
  >
  > **Sketch.**
  >
  > - One sentence on the owning page for each point, a `truth` rule that quotes it, and the settled reading alone in `src/truth-check/pairs.ts`. Where the answer is not what the solver says today, its rule changes with the page.

**Probes at the refill (2026-12-26),** with `node scripts/reading.mjs probe`:

| Said | Asked | Answer today | Under the picks |
|------|-------|--------------|-----------------|
| `zazozon zal vowurol vozuyel vam.` | `zalazun vowurol.` | *no* | *no* (1) |
| `zazozon zalazun zal el zahelan vowurol.` | `zazozon vowurol.` | *no* | *no* (2) |
| `zazozon zalazun zal vowurol vozuyel val.` | `zalazun vozuyel.` | *yes* | *yes* (3) |
| `zazozon zalazun zal dogozel dodozel dal vayebel.` | `zazozon dogozel vayebel.` | *unknown* | *unknown* (3) |
| `zazozon abam zalazun vowurol hruwul.` | `zazozon vowurol.` and `zalazun vowurol.` | *no* to both | *no* to both (4) |
| `zazozon abam zalazun vowurol thelom.` | `zazozon vowurol.` and `zalazun vowurol.` | *unknown* to both | *no* to both (4) |
| `zazozon el zalazun vowurol thelom.` | `zalazun vowurol.` | *no* | *no* (5) |
| `zazozon el zalazun vowurol thelom.` | `zazozon vowurol.` | *unknown* | *unknown* (5) |
| `zodozel gegunum blazozon om blahelan vowurol.` | `zodozel om blahelan vowurol.` | *yes* | *yes* (6) |
| `zodozel zogozel zal gegunum blazozon om blahelan vowurol.` | `zogozel om blahelan vowurol.` | *unknown* | *yes* (6) |

The order of the words changes nothing in the two sentences with `abam`: with `hruwul` or `thelom` said first, the answers are the same.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **What a closed list of people shuts out beside a list of acts:** `zazozon zal vowurol vozuyel vam.`
   - (a) Each act: nobody else walks, and nobody else sings.
   - (b) All the acts together: nobody else does both, and Alazun may still do one.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). `verb-and-stance-joins.md#vp-clause-forms` says that "one clause holds several acts by one subject", so the sentence says what two clauses with the same subject say, `zazozon zal vowurol` and `zazozon zal vozuyel`. A learner needs no new rule for it. Under (b), *nobody else* would mean less beside two verbs than beside one. It is the solver's answer today.
2. **What *instead* takes back from a list:** `zazozon zalazun zal el zahelan vowurol.`
   - (a) Each item: neither Azozon nor Alazun walks.
   - (b) The list as a whole: not both of them walk, and one may.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). On the page, the phrase on the left is what you expected and the one on the right "is what really belongs in that role", so nobody on the left is left in it. English *Ahelan walks instead of Azozon and Alazun* says the same. It is the solver's answer today. After a choice (`zel`) nothing changes: whether each of the two is taken back stays *unknown*.
3. **Whether each person does each act:** `zazozon zalazun zal vowurol vozuyel val.`
   - (a) Yes: both walk, and both sing.
   - (b) Open, as with a list of people and a list of things: the sentence doesn't say who does which.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). A verb list is several acts by one subject, and here the subject is the two of them. *Respectively* (`wubam`) is there for the other meaning. The sentence on `list-structure.md#respectively`, "Two *and*-lists in one clause do not say who goes with what", then speaks of two lists of people or things, as its example does. Under (b), *Azozon and Alazun walk and sing* would answer *does Alazun sing?* with *unknown*, which no English speaker expects.
4. **Whom *almost* and *not yet* deny beside *before*:** `zazozon abam zalazun vowurol hruwul.` and the same with `thelom`.
   - (a) Each of the two: neither walks.
   - (b) Only the sentence as a whole: it falls short somewhere, perhaps only in the *before*, and both may walk.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). `same-role-words.md` makes B a second member of A's role, and what the two share is said once. *Almost walks* and *doesn't walk yet* are what they share. (b) leaves a listener with no answer about either person. *Almost* already answers so, and *not yet* doesn't.
5. **Whom *not yet* denies beside *instead*:** `zazozon el zalazun vowurol thelom.`
   - (a) Alazun alone: he doesn't walk yet, and nothing follows about Azozon.
   - (b) Both, as beside *before*.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a), against the idea, which has one rule for both words. *Before* adds a second person who does the same, and *instead* puts one in the other's place. The claim here is *doesn't walk yet*, and *instead* takes it away from Azozon. Under (b) the sentence would say of Azozon just what it says of Alazun, so *instead* would replace nobody. It is the solver's answer today, with *almost* and with a denial (`vul`) too.
6. **Whose `om` is after a list's shared `gegunum` and its `bl-` word:** `zodozel zogozel zal gegunum blazozon om blahelan vowurol.`
   - (a) Every item's: *the dog and the cat that Azozon owns and Ahelan uses*.
   - (b) The `bl-` noun's, the nearest noun: *Azozon, who is in Ahelan's use*. The sentence with one noun then changes too.

   **Class:** review later, Meanings. **Confidence:** high.
   **Pick:** (a). `social-ties.md#genitive` puts `om` after its noun's `/ɡ/` words, and `gegunum blazozon` is one of them. One noun reads so in every tool, and so does a list with a plain shared adjective. (b) gives the reading that the same page calls odd, "because a person is not something someone uses".

**The change.**

- One sentence for each decision on the page that owns it: 1 on `joins.md#join-endings`, 2 and 5 on `hooks.md#instead-el`, 3 on `verb-and-stance-joins.md#vp-clause-forms` with the narrower sentence on `list-structure.md#respectively`, 4 on `same-role-words.md#same-role-words`, 6 on `list-structure.md#a-word-for-the-whole-list` with the example above.
- A `truth` rule on the row of each of 1 to 5 that quotes its sentence, and in `src/truth-check/pairs.ts` the settled reading alone. *Questions of reach* then lists none of these sentences.
- 1, 2, 3 and 5 change no answer of the solver. 4 changes *not yet* beside a same-role word. *Never* (`hal`) and a denial (`vul`) beside *before* are *unknown* too: the owner checks whether the same sentence settles them, and leaves them when their own pages say otherwise.
- 6 changes where `sharedHookJoin` lets a genitive reach the list: past the shared `/ɡ/` word's own `bl-` word too. The gloss puts it there already, and the realizer then writes the sentence back.

**What it does not wait on.** The four `claims-*` stories, `simplify-joins-adjective-swap` and `simplify-joins-front-joins` edit some of the same pages. None has a date: each waits, itself or through another, on a story with no priority.

**Files:** `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/hooks.md`, `docs/grammar/beginner/social-ties.md`, `docs/grammar/intermediate/list-structure.md`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/intermediate/same-role-words.md`, `src/grammar/joins/lists.ts`, `src/grammar/joins/structure.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/relations/same-role.ts`, `src/interpret/translate-closed.ts`, `src/interpret/translate-phrase-hooks.ts`, `src/parse/scope.ts`, `src/realize/lists.ts`, `src/truth-check/pairs.ts`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- Each of the six decisions is stated in a sentence on its page, and that page's grammar row holds the reading
- Each row of the probe table is a test with the answer of its last column
- `npm run truth-check` passes, and lists none of the sentences of decisions 1 to 5 under *questions of reach*
- `npm run realize -- view` on `zodozel zogozel zal gegunum blazozon om blahelan vowurol.` writes the sentence back with no gap
- Each review-later decision has its own commit and its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only sentences with a same-role word beside *not yet* and sentences with a hook after a list's shared `/ɡ/` word and its `bl-` word
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`
