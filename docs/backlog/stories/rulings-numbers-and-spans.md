---
{
  "epic": "agent-ideas.md",
  "after": [],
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
Settles which numbers and which closing marks in a span are words, where a page and the parser differ or no page speaks.

**Why `xhigh`:** decisions 1 and 4 refuse number forms the parser takes today, each a row change with its parser, page and `unassigned-reserved.md` edits.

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
  > | [A longer count of parts](../../grammar/advanced/numeric-derivation.md#longer-part-count) (2) | a body of a thousand or more is said in groups, each after the first with three digits | takes a rank with groups of any length (`drobathegexobewom`) and one run with no `the` (`dragemomomoxobewom`), as free numbers have | the page: *may be said in groups*, and a thousandth draft is `zrobamomomoxobewom` |
  > | [The umpteenth place](../../grammar/advanced/special-values.md#the-umpteenth-place-toward-the-end-or-the-start) (2) | a number with a digitless exponent takes no percent | takes it: `zogozelx grabayowal vuzuvem.`, `grabayuwul` | the parser |
  > | [The wiped rank](../../grammar/advanced/special-values.md#ordinal-rank-annihilated-0e) (1) | `xromowal` is the one such word under `/x/` | takes `xromowul zazozon vayebel.`, which no page reads | the parser |
  > | [From the end](../../grammar/advanced/stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo) (1) | `#-` takes no digitless exponent | takes one after any digit but 0 and 1: `zanal gruogewal vuzuvem.` | the parser; `numeric-prefix-bodies.md` asks the same |
  > | [Editorial close and close-all](../../grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all) (1) | `\|` closes every span still open | doesn't let it close an open `<…>`: `zazozon d[zalazun varuyol d<README \|] vezuyol.` | either: `<…>` keeps its text as spelled, so the page may say *every cite and aside* |
  > | [Editorial close and close-all](../../grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all) (1) | a mark goes just inside the bracket | refuses one right after an inner bracket, and takes it after a space: `zazozon d[azozon th(hugowul)\|] vezuyol.` | the parser |
  >
  > *The solver and a page differ.* The page says the sensible thing in each, so the solver looks wrong, except where the line says otherwise. If you agree, none of these needs a ruling one by one.
  >
  > | Page | After | the solver says |
  > |---|---|---|
  > | [Opaque and loan words](../../grammar/beginner/spans.md#loans), [a span's role](../../grammar/beginner/spans.md#pos) (2) | `zazozon d<koala> vayebel.` | that `d@<koala>`, a foreign name, is the same |
- `rulings-parser-silent-pages.md`, *Rulings for spellings no page speaks of*, its lines 2, 4, 6:

  > **Problem.**
  >
  > Each form below has a reading or a refusal that a learner cannot look up. The parser keeps what it does until the user rules, and the page then says so.
  >
  > **Lines.**
  >
  > 2. **A number that starts at its point.** `zalazun g+.5%.` and `grayezayol` parse as *.5%*. No page shows a number with no digit before the point.
  >    - **Recommendation (medium):** allow it and say so in one line of `digitless-exponents.md`: English writes *.5* the same way, and it can't be taken for another number.
  > 4. **An exponent with a zero in front.** `zrawamogexezuyol` and `zalazun grawamogel.` parse as `e03`. `numeric-derivation.md#thousands-of-a-kind` has an exponent of 1 or more, which 03 is.
  >    - **Recommendation (medium):** refuse the zero in front, on a free number and in a prefix alike: it is a second spelling of `e3` that says nothing more.
  > 6. **The marks `#` and `|` beside `<…>` and an island.** `d<README#>` takes `#` as spelling, where it is the close mark in other spans; and `|` closes an open island too (`d[ zalazun {vowurol |]`), where `span-nesting.md` speaks of spans alone.
  >    - **Recommendation (medium):** settle it with the `|` line of `rulings-pending-claims.md`: `<…>` keeps its text as spelled, `#` and `|` included, and *every span* on the page gains *and any island in them*.

**Probes at the refill (2026-12-29),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said | Asked | Today | Under the picks |
|------|-------|-------|-----------------|
| `drobathegexobewom`, `dragemomomoxobewom` | do they parse? | parse | parse |
| `zogozelx grabayowal vuzuvem.` and with `grabayuwul` | do they parse? | parse | refused |
| `xromowul zazozon vayebel.` | does it parse? | parses | refused |
| `zanal gruogewal vuzuvem.` | does it parse? | parses | refused, as `gruobawal` is |
| `zazozon d[zalazun varuyol d<README \|] vezuyol.` | does it parse? | refused | refused |
| `zazozon d[azozon th(hugowul)\|] vezuyol.` | does it parse? | refused (`closeMarkStray`) | parses |
| `zazozon d<README#> vayebel.` | does it parse? | parses, `#` as spelling | the same |
| `zazozon d[ zalazun {vowurol \|] vezuyol.` | does it parse? | parses, the island closed | the same |
| `zalazun g+.5%.` and `zalazun grayezayol.` | do they parse? | parse | parse |
| `zrawamogexezuyol vowurol.` and `zalazun grawamogel.` | do they parse? | parse | refused |
| `zazozon d<koala> vayebel.` | `zazozon d@<koala> vayebel.` | *yes* | *unknown* |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The lines where a page already says it.** In each line of this table the options are the same: **(a)** the page stands and the engine follows it, or **(b)** the engine stands and the page says what it does. **Class:** autonomous, Stated by an owner, unless the line says otherwise.

   | Line | Pick | Why |
   |------|------|-----|
   | a body of a thousand or more before `x` | (b), medium | *May be said in groups*, as a free number may, and a thousandth draft is `zrobamomomoxobewom`. Under (a) a learner has one rule for a number and another for the same number before `x`. |
   | a percent on a digitless exponent | (a), medium | A percent of an umpteenth has no meaning a learner could guess. |
   | `xromowul` | (a), high | The page names `xromowal` as the one such word under `/x/`, and reads no other. |
   | a digitless exponent on `#-` | (a), high | `stacked-markers.md` says that `#-` counts back at one level, "so it takes no digitless exponent". `gruobawal` is refused already. The user's idea `numeric-prefix-bodies.md` asks the same as its point 3. |
   | a mark right after an inner bracket | (a), high | A mark goes just inside the bracket, and a space before it is no part of the rule. |
   | a loan word and a foreign name | (a), high | `@` makes it a name, and a koala is not somebody called *koala*. |
2. **What `|` and `#` do beside `<…>` and an island.**
   - (a) `<…>` keeps its text as spelled, `#` and `|` included, and the page says that `|` closes *every cite and aside, and any island in them*.
   - (b) The marks work in `<…>` too: a learner can then not write a file name or a formula that holds one.

   **Class:** autonomous, Pages and tools in line. **Confidence:** medium.
   **Pick:** (a).
3. **A number that starts at its point:** `zalazun g+.5%.`
   - (a) Allow it, and say so in one line of `digitless-exponents.md`.
   - (b) Refuse it: a learner writes `+0.5%`.

   **Class:** review later, New learning. **Confidence:** medium.
   **Pick:** (a). English writes *.5* too, and it can't be taken for another number.
4. **An exponent with a zero in front:** `zalazun grawamogel.`
   - (a) Refuse the zero, on a free number and before `x` alike.
   - (b) Allow it as a second spelling of `e3`.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). Nobody would say it unprompted, and a listener who hears the zero looks for what it adds. It adds nothing.

**The change.** Each pick lands on its row, with the parser or the solver, and the claim's `pending` mark comes off. A form refused from now on gets its error and its line of `unassigned-reserved.md`, which every ruling story edits, a line each. A solver line that turns out to need more than its own row goes to `docs/backlog/follow-ups.md` and under `## Dropped`.

**Files:** `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/advanced/special-values.md`, `docs/grammar/advanced/stacked-markers.md`, `docs/grammar/intermediate/digitless-exponents.md`, `docs/grammar/advanced/span-nesting.md`, `docs/grammar/beginner/spans.md`, the rows that hold these claims, and the tests beside them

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
