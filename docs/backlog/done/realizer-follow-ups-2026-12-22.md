---
{
  "epic": "follow-ups.md",
  "after": [
    "forms-job-role-letters-close",
    "forms-degree-words"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes six engine follow-ups around the realizer and the forms: hooked joins glossed on lookup, the one-verb list swap, grammar-row stamp messages, degree words after a respelling, and the game's `write` verb.

Parts, in order: Part 1, The gloss inverse: hooked joins on lookup; Part 2, The realizer: a one-verb list; Part 3, Grammar-row stamps; Part 4, Degree-word forms after a respelling; Part 5, The game: the write and pour verbs.

## Part 1: The gloss inverse: hooked joins on lookup

**Group:** Kind `other`, tier `review` (code under `src/`, and an open decision), cloud `true`, after `forms-job-role-letters-close` (it edits `src/parse/gloss-inverse.ts`).

**Items:**

- 2026-12-20 (`forms-drill-follow-ups-2026-12-20`, phase 1): `HookedJoinFills` (`src/parse/gloss-inverse.ts`) glosses the three range-member hooks with no hooked-join label (`oer`, `uar`, `uor`) up front, about 0.25 s of each traded tables object, though they gloss no form under the default inventory; skipping them needs a rule that a hook with no label glosses nothing.
- 2026-12-20 (`forms-drill-follow-ups-2026-12-20`, phase 1): `seriesGlossIndex` (`src/parse/gloss-inverse.ts`) still glosses every hooked join, since its callers in `src/realize/` (`body-stand-in`, `acts`, `terms-stand-in`) walk every key; they could look up the glosses they need, and the series index then fill its hooked joins on lookup as the bare index does.

**State at the refill:** `HookedJoinFills` (`src/parse/gloss-inverse.ts:452`) glosses each hook the grid gives no label (`hookedJoinHookLabel` throws `GlossLabelError`) at once in its constructor, to index it by key (line 467). `seriesGlossIndex` (line 525) builds `buildSeriesGlossIndex` (line 546), which walks `hooked` whole, and its iterator glosses every group. Three realizer callers walk every key: `src/realize/body-stand-in.ts:26`, `src/realize/acts.ts:34` and `src/realize/terms-stand-in.ts:20` (`for (const [gloss, surfaces] of seriesGlossIndex(tables).forms)`); `src/realize/terms-literal.ts:70` passes the index to `glossToAgeben`. The bare index already fills its hooked joins on lookup (`closedParts`, line 585).

**The change.**

1. (Item 29) Read what each of the three walks looks for, and replace each walk with lookups of the glosses it needs (`get` on the index's forms). Then let `seriesGlossIndex` keep `HookedJoinFills` as a part filled on lookup, as `closedParts` does, instead of merging every group in `buildSeriesGlossIndex`.
2. (Item 28) Leave the three unlabeled hooks glossed up front unless step 1 leaves them the main cost: measure the time of a traded tables object's series index before and after step 1 (a `performance.now()` probe in `tmp/scratch/`). Skipping them needs a rule that a hook with no label glosses nothing, which under a traded inventory may not hold.

**Choice for the owner, by the measure of step 2:** skip the unlabeled hooks? (a) Add the rule as a test over the default and a traded inventory, and skip them; (b) keep them up front. **Recommendation:** (b), unless the measure in step 2 shows them as most of what is left, since a traded inventory is where the 0.25 s is spent and where the rule is least sure. Confidence: medium.

**Files:** `src/parse/gloss-inverse.ts`, `src/realize/body-stand-in.ts`, `src/realize/acts.ts`, `src/realize/terms-stand-in.ts`.

## Part 2: The realizer: a one-verb list

**Group:** Kind `other`, tier `review` (a change to output), cloud `true`, after none.

**Items:**

- 2026-12-21 (`engine-follow-ups-2026-12-20`, phase 1, leaf C4): the realizer's object-before-subject swap for a verb list (`src/realize/claim.ts`, about line 368, `claim.verb?.kind === "list" && shared === undefined`) also fires for a list with one verb, so `zazozon danal heham blaral veham vul.` realizes as `danal zazozon heham blaral veham vul.` (trip `ok`); the same limit to `members.length > 1` that `verbListFront` now has would keep the source order.

**State at the refill:** `npm run realize -- view 'zazozon danal heham blaral veham vul.'` writes `danal zazozon heham blaral veham vul.` (`trip: ok slot:newMember`). The swap is `src/realize/claim.ts:369` (`if (claim.verb?.kind === "list" && shared === undefined)`); `verbListFront` at line 454 already asks `claim.verb.members.length > 1`.

**The change.**

1. Add `&& claim.verb.members.length > 1` to the test at `claim.ts:369`, as line 454 has it.
2. Add the text to a realizer test (`src/realize/claim.test.ts`), expecting the source order.

**Files:** `src/realize/claim.ts`, `src/realize/claim.test.ts`.

## Part 3: Grammar-row stamps

**Group:** Kind `other`, tier `review` (code under `src/`), cloud `true`, after none.

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_trait-tables-shared-rows.md` sketch 2): when a grammar-rows block's canonical dump holds the same rows in another order, `src/grammar/stamp.ts:289` prints *no field the block shows differs: a field it leaves out changed*, which sent L1 of `trait-tables-shared-rows` searching for a changed field. Print that the rows are the same in another order (a fold or a move changed their place) in that case. Needs-user reason: "it changes code under `src/`".

**State at the refill:** `stampReport` (`src/grammar/stamp.ts:279`) prints *no field the block shows differs: a field it leaves out changed …* (line 289) whenever `blockChanges` (line 252) finds no lines; `blockChanges` matches rows by their head, so the same rows in another order give none.

**The change.**

1. In `stampReport`, when `blockChanges` gives no lines, compare `old` and `block.lines` as sorted copies; when they are equal, print `  the same rows in another order: a fold or a move changed their place` instead of the line at 289.
2. Add a case to `src/grammar/stamp.test.ts`: a block whose lines are the stamp's in another order prints the new line.

**Files:** `src/grammar/stamp.ts`, `src/grammar/stamp.test.ts`.

## Part 4: Degree-word forms after a respelling

**Group:** Kind `other`, tier `review` (code under `src/`), cloud `true`, after `forms-degree-words` (it edits `src/grammar/forms/degree-words.ts` and decides where a degree word's meaning comes from).

**Items:**

- 2026-12-20 (`rulings-replies-ability-restrictors`, phase 1): `src/grammar/forms/degree-words.ts` spells the six degree words whole, each on a lexicon root (`ameze`, `adowe`, `elaze`, `ohala`, `uhura`, `aburo`); check that a respelling of one of those roots (`convert-word`, `retie-docs`) reaches that form table, else it goes stale.

**State at the refill:** `DEGREE_WORDS_FORMS` (`src/grammar/forms/degree-words.ts:4`) spells each member whole (`welazem`, on the root `elaze`). A word retie (`retie-docs`) rewrites a string literal under `src/` only by its class (`rewritableClass`, `src/retie/source.ts:465`): a one-word literal outside a test is not rewritten, only listed for review (`reviewStale`, line 476, *not retied — name closed roots through src/closed-roots.ts*, line 495). So a respelling of `elaze` leaves `welazem` in the table, listed by the dry run but not changed, and the forms retie skips `src/grammar/forms/` (`FORMS_SOURCE_SKIP`, `scripts/lib/retie-forms.ts:24`).

**The change.**

1. Add a test beside the form tables (`src/forms/tables.test.ts`) that each `parser.DEGREE_WORDS` member's form parses (`tryParseWord`, `src/parse/try-parse.ts`) as a `/w/` word whose root is a row of `data/lexicon-published.csv`, so a respelling that leaves the table stale fails the build. One way: the retie already lists the literal; the test makes that listing binding with no new retie path.

**Files:** `src/forms/tables.test.ts`.

## Part 5: The game: the write and pour verbs

**Group:** Kind `other`, tier `review` (a change to output: the game's English), cloud `true`, after none.

**Items:**

- 2026-12-21 (`forms-job-closed-sets`, phase 3, leaf C5b): the game's `write` verb (`src/game/verbs.ts`, about line 264) reports "writes en the X"; check whether `en` is meant (a language?) or a typo for *on*.

**State at the refill:** `src/game/verbs.ts:264` reports `en ${the(d, d.patient)}`, and line 327 (`pour out`) ` en ${the(d, target)}`. Both read `on` until commit `c97fc2889` (2026-10-23, *phase 3*), whose respelling of the Ageben word `on` to `en` also caught these two English strings; `en` is a typo for *on*. No test or fixture holds the text.

**The change.**

1. Put `on` back at both lines.

**Files:** `src/game/verbs.ts`.

## Definition of Done

- Part 1: `npm test -- src/parse/gloss-inverse.test.ts`
- Part 1: `npm test -- src/forms/series-trade.test.ts`
- Part 1: `npm run engine-diff -- --diff` (no change)
- Part 2: `npm test -- src/realize/claim.test.ts`
- Part 2: `npm run realize -- view 'zazozon danal heham blaral veham vul.'` (realizes `zazozon danal heham blaral veham vul.`)
- Part 2: `npm run engine-diff -- --diff`
- Part 3: `npm test -- src/grammar/stamp.test.ts`
- Part 4: `npm test -- src/forms/tables.test.ts`
- Part 5: `npm test -- src/game/engine.test.ts`
- `npm run verify -- --changed`
