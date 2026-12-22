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
    "language"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user three rulings on two holes in what the parser refuses (a foreign word in a cite beside a `>`, and a counted noun in the `/b/` of RESIDUE, FORMER and other stance words), then makes each ruling a row change with its page.

**Ideas:**

- `cite-wording-beside-gt.md`, *A cite whose wording holds a `>`: how it is written, and a narrower exemption*:

  > An unmarked cite `d[…]` must hold Ageben wording, or the parser refuses it as `citeNotAgeben`. The check exempts any cite in which a refused segment holds a `>`, so that the recipe's `zahelan d[code > 1] vezuyol.` (*Ahelan said "code > 1."*) stays good: an opaque `<…>` payload cannot hold a `>`, so the cite quotes that wording as written.
  >
  > The exemption is wider than its reason: once one segment is a `>`, every other non-Ageben word in the cite passes unmarked too (`d[hello > there]`, `d[see the docs > 1]`). A learner who writes a foreign word beside a `>` gets no error, while the same word without the `>` is refused.

- `residue-former-count-body.md`, *A count in the `/b/` of RESIDUE and FORMER*:

  > RESIDUE `haram` and FORMER `helam` with a count after a noun that is no time unit in their `/b/` now parse with no reading a page teaches: `zazozon danal helam bluberem grazal veham.` glosses `[h-FORMER | [bl-gram | g-five]]`, and `haram` the same (checked 2026-12-21). The old `offsetHost` refused any noun with a signed amount there; its allowlist (`amountOn`, the time units of measures-and-percent.md#stock-units) now refuses only a time measure, so any other measure passes unread.

**State at the refill (2026-12-22):**

- *The cite* still holds. The exemption is `src/parse/enforce.ts:154`, `refused.some((spelling) => spelling.includes(">"))) return;`, with the throw at `:156`; the cite rows are in `src/grammar/spans/core.ts`. `node scripts/parse.mjs` gives `zahelan d[hello > there] vezuyol.` as `z-Ahelan | d-CITE["hello > there"] | v-tell` with no error, while `zahelan d[hello] vezuyol.` is refused ("a cite's words are Ageben unless `#` just inside its closing bracket marks them as cut off or faulty: mark faulty wording `#`, or quote a foreign word in `<…>` — spans.md#y-spans"). Both shapes the options need parse today: `zahelan d[d<code> > d<1>] vezuyol.` and `zahelan d[<code >> 1>] vezuyol.`. One doc example relies on the exemption: `docs/grammar/say-people-places.md:1572`, `zahelan d[code > 1] vezuyol.`, beside the block at `:1298` under the sentence "Opaque `d<…>` closes on the first `>`. If the content *contains* `>`, write it as a cite instead, which closes on the first `]`".
- *The count* still holds, and on more words than the idea names. `offsetHost` is `src/grammar/knowing/core.ts:202-225` (its id at `:214`; its comment says a count after another noun, `thudathum blodozel grazal`, is no offset), with its site at `src/parse/enforce-structure.ts:236`. In the frame `zazozon danal … bluberem grazal veham.`, FORMER `helam` gives `[h-FORMER | [bl-gram | g-five]]`, RESIDUE `haram` the same, and so do MAY `thomam` (`[th-MAY | …]`), the speaker attitude `theguyom` (`[th-hope | …]`) and MIRATIVE `themem` (`[th-MIRATIVE | …]`), none with a reading. A time measure is refused (`zazozon danal helam blugorum grugel veham.`: "an offset from now … goes only on a channel word, PLAN, a stance as-of, or a time hinge with its warrant"). On a sake word the count has a job: `zazozon vowurol thudathum blodozel grazal.` gives `[th-sake-unmet-modifiable | [bl-dog | g-five]]`, five dogs' stake.

## Open decisions

1. **How wording that holds a `>` goes into a cite.** An opaque `<…>` span closes on its first `>`, so the page sends such wording to a cite, and the cite's check lets every foreign word beside a `>` through.
   - (a) An escape inside `<…>`: a doubled `>>` for a literal `>`, so the wording is `d<code >> 1>`, and the cite keeps its rule with no exemption.
   - (b) Narrow the exemption to the bare `>` alone: the foreign words beside it keep their own `<…>` as anywhere in a cite, so the recipe's sentence is `zahelan d[d<code> > d<1>] vezuyol.` and `d[hello > there]` is refused.
   - (c) Leave it as is.

   **Class:** review later, New learning.
   **Recommendation (medium):** (b). A learner keeps one rule for a cite (a foreign word goes in `<…>`) and learns no new spelling, and both forms it needs parse today; (a) adds an escape to learn for one glyph, and (c) leaves a foreign word beside a `>` unmarked with no error.

   **User decision (2026-12-22):** (b). A learner keeps one rule for a cite (a foreign word goes in `<…>`) and learns no new spelling, and both forms it needs parse today; (a) adds an escape to learn for one glyph, and (c) leaves a foreign word beside a `>` unmarked with no error.

2. **What a count in the `/b/` of RESIDUE or FORMER means.**
   - (a) Nothing: refuse it under a rejection that names the counted noun and the `/b/`, as a reservation with status `open`.
   - (b) A reading a page teaches: the amount the residue or the former state held (*formerly five grams' worth*).

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a), since no page uses it and no reading has been asked for; a learner who writes it is told why, and a later reading can open it.

   **User decision (2026-12-22):** (a), since no page uses it and no reading has been asked for; a learner who writes it is told why, and a later reading can open it.

3. **Which other words refuse it.** MAY, a speaker attitude and MIRATIVE take the same count unread, while a sake word's `/b/` names whose stake it is, so a count there has a job.
   - (a) Every `/th/` and `/h/` word whose `/b/` has no job for a counted noun, found word by word from each owning section, as `rulings-time-on-stance-words` did for the offset.
   - (b) RESIDUE and FORMER alone.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a): one rule a learner can state (a stance word's `/b/` takes a counted noun only where its page gives one a job), where (b) leaves the same hole on MAY, the attitudes and MIRATIVE.

   **User decision (2026-12-22):** (a): one rule a learner can state (a stance word's `/b/` takes a counted noun only where its page gives one a job), where (b) leaves the same hole on MAY, the attitudes and MIRATIVE.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The cite** (decision 1). Narrow the exemption at `src/parse/enforce.ts:154` to a refused segment that is the bare `>` alone, so every other refused word in the cite is still `citeNotAgeben`. On the cite row in `src/grammar/spans/core.ts` (the row whose rejection is `citeNotAgeben`), add the reject witness `zahelan d[hello > there] vezuyol.` and the accept witness `zahelan d[d<code> > d<1>] vezuyol.`. In `docs/grammar/say-people-places.md#literal-content`, respell the example at line 1572 and the block at `:1298`, and add to the sentence before it that the other words beside the `>` keep their `<…>`. Under (a), the `>>` escape goes into the opaque span's reader instead, taught on `docs/grammar/beginner/spans.md`, and the exemption is removed.
3. **The count** (decisions 2 and 3). For each `/th/` and `/h/` word that takes a `/b/` (RESIDUE, FORMER, MAY, NOTIONAL, the speaker attitudes, MIRATIVE, the channels, the sake words, the say and phase words), read its owning section's agent summary (`npm run -s outline -- --summaries <page>`) and count its `/b/` uses with `node scripts/find.mjs`; list each word whose page gives a counted noun in its `/b/` a job. Refuse a counted noun in the `/b/` of every other word, in `offsetHost` or a row beside it (`src/grammar/knowing/core.ts:202-225`, its site at `src/parse/enforce-structure.ts:236`), with a message that names the `/b/`, a reject witness per word (`zazozon danal helam bluberem grazal veham.` first) and a reservation row with status `open`, which `grammar-rows --render` writes into `docs/meta/unassigned-reserved.md`. Say on each word's page that its `/b/` takes no count: `docs/grammar/intermediate/residue-and-former.md`, `docs/grammar/beginner/knowing.md` (MAY), `docs/grammar/intermediate/mirative.md`, `docs/grammar/intermediate/feelings.md` (the speaker attitudes), and the page of any other word the survey refuses. Under 2 (b), a reading row and its page sentence instead; under 3 (b), RESIDUE and FORMER only.
4. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/parse/enforce.ts`, `src/grammar/spans/core.ts`, `docs/grammar/say-people-places.md`, `docs/grammar/beginner/spans.md`, `src/grammar/knowing/core.ts`, `src/parse/enforce-structure.ts`, `docs/grammar/intermediate/residue-and-former.md`, `docs/grammar/beginner/knowing.md`, `docs/grammar/intermediate/mirative.md`, `docs/grammar/intermediate/feelings.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
