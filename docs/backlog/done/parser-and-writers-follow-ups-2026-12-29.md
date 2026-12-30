---
{
  "epic": "follow-ups.md",
  "after": [
    "hook-host-from-the-parse"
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
  "kind": "other",
  "audit": "review"
}
---
Fixes 10 follow-ups in what the parser takes, refuses and glosses, and in three writers of Ageben: the realizer, the plan's end and the English helper.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: each item changes a grammar row with its parser, or leaves one as it is with a reason.

An item whose page does not say which side is right needs the user's ruling: it is sent on, with what was found, and not settled here ([settling a difference](../../meta/grammar-tables.md#settling)).

It waits on `hook-host-from-the-parse`, which changes `src/parse/gloss-structure.ts` and the realizer's hooks. `forms-trade-retie-gaps-12` names `src/english-helper/analyze.ts` too and has no priority yet; the one built second rebases.

Parts, in order: Part 1, The parser and the gloss; Part 2, The realizer; Part 3, Plans; Part 4, The English helper.

## Part 1: The parser and the gloss

**Items:**

- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 1): a new one reached through another pointer escapes `pointerNewSpecial`: `zar vowurol. zwuzer vezuvel. zwuzel vehohel.` parses, where `zar vowurol. zwuzel vezuvel.` is refused (`src/parse/enforce-binding.ts#enforcePointer`).
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 1): two refusals still tell a learner little. `zragexezuyerl` prints `reserved shape numeric.ending` with no rule or advice, since the row has no status and so holds no note (`src/grammar/numeric-prefixes.ts`); and `yel welazem yemem zahelan vowurol.` and `yel glelazem yazozon zahelan vowurol.` have no rejection id, since a describing word stands between the act word and the call.
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 3): `saySpeaker` misses the speaker said again by resume: `zuwen vezuvel. zuwer vowurol hwuvam.` parses, where `zuwen vowurol hwuvam.` is refused, since `isSpeakerParticipant` (`src/parse/enforce-structure.ts`) looks for `uwen` by its `-n` alone. A `-r` needs its antecedent, as `zuwer` after `zuwel` is a microphone.
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 4): a plain `/b/` tag after a lone hosted landmark is read as the recipient (`zohel gorel blohahal bwol vowurol.`), as is one after a hosted list's join (`gedam blodozel blogozel bal bwol`), while after a hook's landmark it names the landmark (`al blohahal bwal`) and `tag-pronouns.md#naming-with-a-tag` says that a tag right after a phrase in the same role names that phrase, and after a list's join the group. Inside a hosted list it names the item (`HostedTag`, `hostedType` in `src/parse/mark-context.ts`).
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 5): after the single landmark of an `/h/` or `/ɡ/` relation word, adjectives closed by a `/ɡ/` join leave the join alone. `zazozon vowurol hewem blodozel gelazem gamahum gal.` glosses `[h-like | [bl-dog | g-big | g-challenge]] | g-none`, and `zagayul gewem blodozel gelazem gamahum gal.` leaves `g-and` a list of one, where a hook's landmark keeps the list whole (`al blodozel gelazem gamahum gal`: `[bl-dog | [g-big | g-challenge | g-and]]`). `landmarkHosted` in `src/parse/grammar/modifier-rules.ts`, `src/parse/gloss-structure.ts`.

**Files:** `src/parse/enforce-binding.ts`, `src/grammar/numeric-prefixes.ts`, `src/parse/enforce-structure.ts`, `src/parse/mark-context.ts`, `src/parse/grammar/modifier-rules.ts`, `src/parse/gloss-structure.ts`

## Part 2: The realizer

**Items:**

- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 3): two readings that the realizer has no rule for. A speech-act verb after a hook, with its sentence (`zalazun vehohel ul varn zazozon vowurol.`): `hookJob:clause: a verb with its own frame or detail` (`verbWord`, `src/realize/terms.ts`). A cite before a lone join (`zazozon d[?azozon] der vezuyol.`): `slot:newMember: frame unit:writingSpan` (`writeFrame`, `src/realize/frames.ts`). No page example holds either.
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 4): the realizer can't write three sentences the parser takes: a tag on an item of a `/ɡ/` word's list (`zohel gedam blurahal bwol blurahal bwel bal.`, *a tag on a term the claim does not write in a role*, since `adjectives` in `src/realize/terms.ts` passes no `ListStyle` to `landmarkOf`), an island among the verbs of a list after an item's words (`zazozon vowurol dahelan { hogugem vayebel } val.`, `noSpell`), and an island with a binder in a noun list (`{ hogugem zazozon } zalazun zal vowurol.`, `noRule`).

**Files:** `src/realize/terms.ts`, `src/realize/frames.ts`

## Part 3: Plans

**Items:**

- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 1): the words that a plan's end shows for a step leave out a hook: a place shared from the first verb shows without its `el` (`blurahal deboral velobal`), and the `/if` step of a command with `thohem blarl` has `yol`, `thohem` and the whole condition but no `blarl`. `wordsOf` and `commandStates` in `src/plan/machine.ts`.
- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 1): `searchForked` in `src/plan/unknowns.ts` starts a new search for each limit from 1 to 7 and then the full one; going on from the last limit would save about a quarter of a slow no-plan answer (25 s with the policy `hwuvol danal varuyol thohem blarl zezuyon dar vewal.`).

**Files:** `src/plan/machine.ts`, `src/plan/unknowns.ts`

## Part 4: The English helper

**Items:**

- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 1): the English helper reads neither *fifty-five percent* nor *five percentage points* as one amount, and offers a plain count for the second; from the code, *twenty five or more* would respell the row with *five* alone (`numberCuePhrase` in `src/english-helper/analyze.ts`, `src/english-helper/tag.ts`).

**Files:** `src/english-helper/analyze.ts`, `src/english-helper/tag.ts`

## Dropped

- *After the single landmark of an `/h/` or `/ɡ/` relation word, adjectives closed by a `/ɡ/` join leave the join alone*: the `/ɡ/` half is sent on to `joined-adjectives-after-a-relation-word.md`, for the user's ruling. *Complex chaining* gives the adjectives to the landmark, *respectively* makes the same adjective the list's next item, and no page says what a plain `gal` closes there; `gul` after such a row now denies the whole label. The `/h/` half is fixed here.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences are tests or claims, a newly refused spelling is in `docs/meta/unassigned-reserved.md`, and each refusal of a fixed item has a rejection id whose message names its cause
- Part 1: `npm run claims` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences are tests that the realizer writes back
- Part 2: `npm run round-trip -- --check` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: the words shown for each step the first item names hold its hook, and the search gives the same answers in less time, both times stated
- Part 3: `npm test -- src/plan/machine.test.ts src/plan/unknowns.test.ts` passes
- Part 4: every item is fixed, or listed under `## Dropped` with its reason
- Part 4: each English phrase the item names is a test
- Part 4: `npm test -- src/english-helper/analyze.test.ts` passes
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
