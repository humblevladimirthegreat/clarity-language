---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "learner",
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 6 follow-ups in what a learner sees: the English helper and its kin table, four cheat sheets that break across printed pages, the page an error links to, and an empty box on the mind map.

*Its items are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

It is not cloud-safe, since the print check needs a browser.

Parts, in order: Part 1, The English helper and the kin table; Part 2, Cheat sheets in print; Part 3, An error's link and an empty box.

## Part 1: The English helper and the kin table

**Items:**

- 2026-12-24 (`kin-numbers-closeness`, phase 1): the English helper tags a capitalized *Mom* or *Dad* as a person's name, so it never offers the `zrowuban` row of `say-people-places.md#kin-words` for *Mom walks.* Reported by the leaf that built the rows, not reproduced since.
- 2026-12-24 (`kin-numbers-closeness`, phase 1): the kin table of `say-people-places.md#kin-words` has no row for *son*, *daughter* or *eldest child*, so the English helper gives the first two no row and the third the *eldest* sibling row. Rows such as `zamayol growabal blazozon` and `zohoyol grobal growabal blazozon` would answer them.
- 2026-12-24 (`kin-numbers-closeness`, phase 1): `digitWordPattern` in `src/english-helper/analyze.ts` may serve no doc row now that the kin table holds no digit form; check its callers, and remove it if nothing reaches it.

**Files:** `src/english-helper/analyze.ts`, `say-people-places.md`

## Part 2: Cheat sheets in print

**Items:**

- 2026-12-23 (retro of plan-then-stops.md): `npm run lint:cheat-sheet-print` fails on four sheets, `claritish`, `people-pointing`, `why-allowed` and `word-reach`, with unexpected page breaks; no build or verify runs it. `plan-then-stops` did not cause the `word-reach` one: `docs/grammar/cheat-sheets/word-reach.md` printed 6 pages for an intended 5 before it too, its last sentence alone on the sixth. Rearrange each as `docs/meta/procedures/cheat-sheets.md#print-breaks` says.

**Files:** `docs/grammar/cheat-sheets/word-reach.md`, `claritish`, `people-pointing` and `why-allowed`, the other three sheets the item names

## Part 3: An error's link and an empty box

**Items:**

- 2026-12-23 (`stance-word-b-jobs`, phase 2): the message of `hostedJob` names the word's own jobs, but its section link is the row's first cite whatever the word, so `zazozon danal helam blazozon veham.` sends the learner to `dated-channel.md#counting-from-now` and not to `residue-and-former.md#former-climate`, whose sentence says that FORMER takes nothing there. `ConstructionError` (`src/parse/enforce.ts`) takes its anchor from `REJECTIONS` alone; let `enforceHosted` (`src/parse/enforce-rows.ts`) pass the section of the word's own row, the one its `hosted` jobs come from.
- 2026-12-24 (`argument-page`, phase 1): the mind map draws a clause with no verb and no quality as a box with no word in it (`zazozon hodaxol.`): 232 clause nodes over the stage pages' inline examples. The clause's own words are on the node now (`MapNode.part`), so `Builder.drawReading` in `src/mind-map/build.ts` could label it from them, by a drawing rule in `docs/meta/mind-map.md`. The box can be chosen as a part on the Argument Map page, where an empty one says least.

**Files:** `src/parse/enforce.ts`, `src/parse/enforce-rows.ts`, `src/mind-map/build.ts`, `docs/meta/mind-map.md`

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: a test shows the row the helper offers for each English sentence a fixed item names
- Part 1: `npm run build` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: `npm run lint:cheat-sheet-print` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: a test shows the section link of `zazozon danal helam blazozon veham.` and the label of the box of `zazozon hodaxol.`
- Part 3: `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run verify -- --changed`
