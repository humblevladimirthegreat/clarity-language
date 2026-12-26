---
{
  "epic": "follow-ups.md",
  "after": [
    "prose-claims-trial",
    "page-parser-differences",
    "shared-adjective-then-genitive"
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
  "kind": "other",
  "audit": "review"
}
---
Fixes 7 follow-ups in the parser and its glosses: a crash, words lost or put with the wrong neighbour in a gloss, errors that name the wrong cause, and slips in pages and records.

*Its items are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 2: which neighbour a word belongs to is a reach rule that several families share.

It waits on three stories. `prose-claims-trial` edits `src/grammar/types.ts` and `src/grammar/clause/core.ts`, `page-parser-differences` edits `docs/meta/unassigned-reserved.md` and settles near neighbours of the forms in Part 3, and an item of Part 2 asks to be done with `shared-adjective-then-genitive`.

Most of its items come from the audit of unassigned forms, whose reports are in `docs/backlog/ideas/unassigned-audit/`.

Parts, in order: Part 1, Glosses; Part 2, Which neighbour a word belongs to; Part 3, Messages, pages and records.

## Part 1: Glosses

**Items:**

- 2026-12-24 (user, the audit of unassigned forms): `node scripts/parse.mjs "zar oel zahelan vowurol."` throws `GlossLabelError: no hook gloss label for "oel"`, and so does `zazozon vowurol oel al blohahal.` The parser accepts both, so the gloss needs a label for every hook the parser takes, or the row refuses the hook there. A test should gloss each hook the parser accepts.
- 2026-12-24 (user, the audit of unassigned forms): glosses that lose or change part of a word, each printed by `node scripts/parse.mjs`: `zazozon vozuyexal. zalazun vozuyexarl.` gives `v-sing-able`, without the point-back arrow and the stand-in, where `vozuyexar` keeps its arrow; `zalazun gonumuthul. zalazun gonumuthur.` and `zazozon dodozexohahar vayebel.` give no arrow either; `yazozoxalazuxon.` (`y-Azozon-minutes`) and `zazozon vezuvexowuroxol.` drop the second root; `zalazun hewethum blazozon vowurol.` gives `h-reflection`, where `hewem` is *like*, and `zazozon gorethul blalazun.` gives `g-coin`; `zadurum gahul bludurum.` gives `g-wall`, where `gahul` there is *fault*; `azozoxalazun.` gives `grace-x-courage`, not the name; `zazozon gagamaxolamathul.` prints its first `x` as `th`.

**Files:** none named; each item gives its sentences

## Part 2: Which neighbour a word belongs to

**Items:**

- 2026-12-24 (`summaries-templates`, phase 2): the three bar rows of `src/grammar/sakes/bars.ts` (`sentence.subjectCoordPart.bar`, `sentence.objectCoordPart.bar`, `sentence.extraNounCoordPart.bar`) state `at: ["beforeJoin"]`, which `POSITIONS` (`src/grammar/types.ts`) defines as the last unit of a clause that a clause join follows, but a bar stands right before a phrase's rank join (`zanal em bluwen thagom zol garolem.`). They reject nothing, so no check runs their `at`. Check whether the position is `listLast`, and correct the rows or the definition.
- 2026-12-24 (`knowledge-realizer-follow-ups-2026-12-24`, phase 1): a genitive after a second `/ɡ/` word on a join with no items is still read as the claim's: `zuan godozel gelazem om blazozon vowurol.` and `zual godozel gelazem om blazozon vowurol.` end in the `noRule` gap *claim detail hookJob:genitive*, and the gloss puts `om` in the adjective's bracket (`[g-big | [used-by | bl-Azozon]]`). `shared-adjective-then-genitive.md` settles the same question for a list with items; do the two together if it is still open.
- 2026-12-24 (user, the audit of unassigned forms): words grouped with the wrong neighbour, which joins.md#right-close decides: `zahelan vanam derl dar zazozon vayebel.` puts `dar` in one list with the stand-in `derl` (`darl` and `dorl` alike), not as the object of the next clause; `zalazun hedam bledavol gelazem blezahol bal vehohel.` hangs `blezahol` on `gelazem`, not in the list with `bledavol`; and in `zahelan vudurul wuhuram thahum blerulal.` the reader leaves `wuhuram` unplaced, though the gloss puts it on `thahum`.

**Files:** `src/grammar/sakes/bars.ts`, `src/grammar/types.ts`

## Part 3: Messages, pages and records

**Items:**

- 2026-12-24 (user, the audit of unassigned forms): error messages that name the wrong cause: `zeyelx zwanx vowurol.` is refused with `joinlessRun`, though `zwanx` is a tag and not a second noun; `zalazun theyomazozoln vudurul.` with `nameInstanceSlot`, though its `-ln` sits on the holder; `thudatham zoel.` with `feelingNounNoVerb`; and the message of `pointerNewSpecial` says a topic pronoun is refused, while `xodozel zalen vowurol. zwuzel veruvol.` parses.
- 2026-12-24 (user, the audit of unassigned forms): slips in pages and records: the English of `zazozon { hogugem zodozel gerulol } vayebel.` on `scope-islands.md` makes the dog what Azozon sees, which needs `/d/`; the message and advice of `blListItem` (`src/grammar/clause/core.ts`) use `hazam`, whose root is not in the lexicon; STC-154 of `syntax-test-corpus.md` is marked covered with `yohoyolx`, which the parser refuses; `zwarn` is refused and has no entry in `unassigned-reserved.md`; that page's *Say words* names its source `feelings.md` and links to `permission-consent`; the reject example of `reserved.tagPairPlural` uses `zwaemx`, whose E nothing assigns.

**Files:** `docs/grammar/intermediate/scope-islands.md`, `src/grammar/clause/core.ts`, `docs/meta/syntax-test-corpus.md`, `docs/meta/unassigned-reserved.md`

## Dropped

- Part 1, *glosses that lose or change part of a word*, its case `zalazun vozuyexarl.`: already fixed. The parser refuses `vozuyexarl` (`-rl` pins one sense of a word with two, and this word has one), a reject example of the pin row in `src/grammar/endings.ts`; `vozuyexar` keeps its arrow. The item's other cases go on.
- Part 1, the same item, its case `zadurum gahul bludurum.`: `gahul` is no fault word yet. The hinge on `/ɡ/` is taught on `-m` alone (`because-and-iff.md#choosing-a-hinge`), the overlay data has no `/ɡ/` row for *fault*, and the reader takes the word as the adjective *wall*, as the gloss does. `gahul` and `gahur` are on the list of untaught forms that waits for the user's own pass (`00-summary.md` of the audit; user decision of 2026-12-24 in `page-parser-differences.md`: forms that parse and that no page teaches stay as they are until then).
- Part 1, the same item, its case `azozoxalazun.`: the gloss follows a stated rule. `glosses.md` (*A complex citation still gets a gloss*) has a name built with `x` show its pieces when it stands alone, as `aloxolowon` gives `wish-x-guidance`, so `azozoxalazun` gives `grace-x-courage`. In a sentence it is the name: `zazozoxalazun` gives `z-Azozon-x-Alazun`.
- Part 2, *words grouped with the wrong neighbour*, its case `zahelan vanam derl dar zazozon vayebel.`: the page settles it the way the parser has it. `joins.md#right-close`: a join takes every item of its role back to the last fence, and `derl` is a `/d/` item, so `dar` closes a list of one, as in `dodozel dar`. The gloss and the reader agree. A period after the stand-in gives the other sentence: `zahelan vanam derl. dar zazozon vayebel.` The item's other two cases go on.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences are a gloss test
- Part 1: a test glosses each hook the parser accepts
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences are a test of the grouping, in the gloss and in the reading
- Part 2: `npm run round-trip -- --check` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: a test shows the error each fixed sentence gives
- Part 3: `npm run engine-diff -- --diff` changes only what a fixed item of any part names
- Part 3: `npm run build` and `npm test` pass
- `npm run verify -- --changed`
