---
{
  "epic": "agent-ideas.md",
  "after": [
    "summaries-flip"
  ],
  "related": [
    "grammar-exceptions-audit",
    "simplify-joins-adjective-swap",
    "simplify-joins-front-joins"
  ],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Has each stance word state on its grammar row what its `/b/` may hold, with one rule that refuses anything else, in place of four rows that each refuse one kind of `/b/`.

It waits on `summaries-flip`, which rewrites the same grammar files. Effort is `xhigh` because it changes grammar rows with their parser and pages, and a word given the wrong jobs would refuse or accept a form with no check to say so.

**Ideas:**

- `stance-word-b-jobs-by-kind.md`, *What a stance word's `/b/` holds, stated by the word*:

  > What may stand in the `/b/` right after a `/th/` or `/h/` stance word is refused one kind of `/b/` at a time, each kind with a row of its own and its own list of words, all run by `enforceOffsetHost`:
  >
  > - a time measure: `offsetHost` (`rulings-knowing-frames` C1), widened to speaker attitudes (`prose-in-step-judge-intermediate-2` C11) and then turned into an allowlist of words (`rulings-time-on-stance-words` C2);
  > - a date: `dateHost`, another allowlist (`rulings-time-on-stance-words` C2);
  > - a counted noun: `countHost`, a list of the words that refuse it (`rulings-cites-and-counts` C2), with `intentionHost` narrowed for WANT and PLAN in the same commit.
  >
  > The next kind is already open. A plain noun or a name right after most of the words `countHost` names parses with no reading a page teaches (checked 2026-12-22): `zazozon danal helam blazozon veham.` glosses `[h-FORMER | bl-Azozon]`, and RESIDUE, NOTIONAL, MIRATIVE, an attitude, MAY, ABIL and *already* do the same. A digit label does too (`blodozel g_5`). So a learner who counts the dogs is told why the sentence fails, and one who names a single dog is not.

**State at the refill (2026-12-22):** holds, and the gap is wider than written. The rows are `offsetHost` (`src/grammar/knowing/core.ts:215`), `dateHost` (310), `countHost` (364) and `intentionHost` (`src/grammar/intention/core.ts:203`), run by `enforceOffsetHost` (`src/parse/enforce-structure.ts:230-235`, called at 270 and 686) and `enforceIntentionHost` (328-330).

- Each of the 12 words `countHost` names (`helam`, `haram`, `thomam`, `thomamazozon`, `theyum`, `themem`, `theguyom`, `th+70`, `havem`, `thelom`, `howam`, `hodaxam`) takes a plain noun, a name, a digit label and a labelled noun: 48 forms of 48 parse. `zazozon danal helam blazozon veham.` glosses `[h-FORMER | bl-Azozon]`. The reader keeps the word and reports nothing unread, so no engine flags it.
- New: WANT and PLAN take a digit label. `zazozon thalom bl_5 vowurol.` glosses `[th-WANT-these-days | bl-_5]`, though both refuse a noun and a name.

**Cases so far:**

- `2690754c3` (`rulings-knowing-frames` C1): `offsetHost`; 14 files, +160 −25
- `92cca7b2e` (`prose-in-step-judge-intermediate-2` C11): widened to speaker attitudes
- `dca9a985d` (`rulings-time-on-stance-words` C2): turned into an allowlist, with `dateHost`; 13 files, +180 −46
- `889622efe` (`rulings-cites-and-counts` C2): `countHost`, and `intentionHost` narrowed; 19 files, +184 −32

**Cases still open:** the 48 forms, and the label on WANT and PLAN.

**Open stories it would trim:** none carries this. `grammar-exceptions-audit` reads the `except` pairs these rows hold (`docs/meta/grammar-exceptions.md`, lines 24-38 and 47-48), which this change removes.

**What each word's `/b/` holds, by the pages:**

| Word | Its `/b/` | Source |
|------|-----------|--------|
| a channel (`thebam`, …) | a source, an offset from now, a date; three take grounds (`blarl`) | `evidentiality.md#source`, `dated-channel.md#counting-from-now` |
| a holder on a channel | an offset, a date, grounds | `holder.md` |
| MAY `thomam`, NOTIONAL `theyum` | a date | `dated-channel.md`, line 238 |
| WANT `thalom` | an offset, a date | `stance-bars.md`, line 178 |
| PLAN `thagom` | a later offset, a date | `dated-channel.md`, line 238 |
| DECISION `thogem`, RESIDUE `haram`, FORMER `helam`, MIRATIVE `themem`, an attitude, `th+70`, `havem`, `hawum`, `huvum`, `thelom`, `howam`, `hodaxam` | nothing | their own pages, which refuse a count, a date or an offset by name |
| a sake word, a say word, a hinge, `heham`, `hanem`, `hewem`, `henam`, `hunom` | whose stake, who says it, the other clause or thing, a price, a person, a model, a snapshot | `for-a-sake.md`, `permission-consent.md`, `because-and-iff.md`, `relations.md`, `as-of.md` |

No page says that a plain noun or a name is refused after a word with no job for it. That is decision 2.

## Open decisions

1. **The general change, or a row for each kind.** Four rows each refuse one kind of `/b/`, by four lists of words.
   - (a) Each stance word, or its family, states the jobs of its `/b/` on its own row, and one rule refuses the rest with a message that names the jobs the word has. About three phases.
   - (b) Carry on: a fifth row for nouns, names and labels, with a fifth list of words. About one phase, and the next kind takes a sixth.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). A learner told *`thomam` takes a date here, and nothing else* can fix any wrong `/b/` from one message; today the message depends on which kind they tried.

   **User decision (2026-12-23):** (a). A learner told *`thomam` takes a date here, and nothing else* can fix any wrong `/b/` from one message; today the message depends on which kind they tried.

2. **A plain noun or a name after a word with no job for it.** `zahelan thomam blalazun vezuvel.` parses today, and `holder.md`'s *Pick one* offers it as the wrong choice: it hangs *Alazun* on *maybe* and means nothing a page teaches.
   - (a) Refuse it, with a sentence on each word's page. *Pick one* 1 on `holder.md` (line 563) becomes a *Fix it*, the only exercise that changes.
   - (b) Leave it parsing with no reading, as now, and list it in `unassigned-reserved.md` as open.

   **Class:** review later, New learning.
   **Recommendation (medium):** (a). A learner who writes it means `thomamalazun` (*maybe, Alazun thinks*), and a silent parse lets the mistake stand. A counted noun there is refused already, so (b) keeps a rule that turns on whether you counted. The cost is one more thing that fails, and the message says why.

   **User decision (2026-12-23):** (a). A learner who writes it means `thomamalazun` (*maybe, Alazun thinks*), and a silent parse lets the mistake stand. A counted noun there is refused already, so (b) keeps a rule that turns on whether you counted. The cost is one more thing that fails, and the message says why.

3. **A digit label after WANT and PLAN.** `thalom bl_5` parses because the row lets any number word through.
   - (a) Refuse it, as a noun and a name are refused there.
   - (b) Leave it.

   **Class:** review later, New learning.
   **Recommendation (medium):** (a). A label names a thing, and `stance-bars.md` says that WANT's `/b/` says *when, not whose*.

   **User decision (2026-12-23):** (a). A label names a thing, and `stance-bars.md` says that WANT's `/b/` says *when, not whose*.

## The change

Written for the recommended picks. Line numbers move with `summaries-flip`; find each row by its id.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The field.** A stance word's row (or its family row) states its `/b/` jobs: none, offset, later offset, date, source, grounds, stake, sayer, partner, price, snapshot. `src/grammar/types.ts` holds the field, `src/grammar/check.ts` fails a stance word with none stated, and `src/grammar/render.ts` prints it. Three hosts have no word of their own and state it on a family row: a speaker attitude (any root on `/th/`), a number word (`th+70`) and a holder.
3. **The rule.** One rule in `src/parse/enforce-rows.ts` reads the field, and one site in `src/parse/enforce-structure.ts` runs it where the two sites run now. First move the four rows onto it with no change in what is accepted: `engine-diff` shows only rejection ids that merge. Today `offsetHost` runs before `countHost` so that a time measure keeps its own reason; the message must still name the kind that was refused. The seven time-unit roots, written out three times now, become one list.
4. **The refusals** (decisions 2 and 3). A plain noun, a name and a digit label are refused after a word with no job for them. `thagom bol hral` on `bars.md` and `comparing.md` is a bar joined by `bol` and still parses.
5. **The pages.** Each word's page says what its `/b/` holds, or that it takes none, where it does not yet. The *Pick one* item becomes a *Fix it*, as item 1 of that section on the same page is. Add the reason to `docs/meta/design-decisions.md`.
6. Run each generator the scoped check's `fix:` line names, each committed alone.

Under 2 (b), steps 2 and 3 still hold and step 4 covers only labels.

**Files:** `src/grammar/knowing/core.ts`, `src/grammar/intention/core.ts`, `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/render.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `src/grammar/fixtures/expand-rows.jsonl`, `docs/grammar/intermediate/holder.md` and the other pages of the table, `docs/meta/design-decisions.md`.

## Definition of Done

- `npm run engine-diff -- --diff` shows, beside the merged rejection ids, only plain nouns, names and digit labels refused for the first time
- `npm run grammar-rows -- --check --render --prose`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
