---
{
  "epic": "follow-ups.md",
  "after": [
    "rulings-nouns-and-describing-words"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Has the claims of about 30 sections say all that their sentence says, or name what they leave out: 6 follow-ups, most of them lists of what a fresh reader found missing.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

Nothing in the items says what each section's claims lack, except where an item names it. Phase 1 compares each listed section's claims with their sentence again ([claims](../../meta/grammar-tables.md#claims)), and the map takes only what is still missing.

A claim that comes out false shows a page and an engine that differ. It is marked `pending` and sent on for the user's ruling, not settled here ([settling a difference](../../meta/grammar-tables.md#settling)).

It waits on `rulings-nouns-and-describing-words`, which changes claims of two of the same sections (`pronouns.md#a-new-one` and `clause.md#extra-nouns`). The other `rulings-*` stories touch some of them too and have no priority yet, or name other sections; the one built second rebases.

**Items:**

- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 2): what a fresh reader still finds missing in the claims of five sentences and one word group. `usually-vs-must.md#general-claims`, *as on any list*: no list under `/h/` on `-m` (`ham`). `stand-in-roles.md#speech-act-verbs`, *Only a stand-in takes it*: no claim says what a stand-in on `-rn` does under `/z/`, `/b/` and `bl-`, where the parser takes `thahum blarn`, though the page moves the fixed words to `/z/`, `/d/` and `/b/` alone. `pronouns.md#generic-pronoun`: nothing on *because it already means people at large*, and the parser refuses a code (`zeyen grel vowurol.`, `genericNumber`), though the page names only a number that *counts or ranks*. `word-reach.md#reach-sizes`: a `u` list join is tried under `/z/`, `/d/` and `/b/` alone. The group `closedRoot` (`src/grammar/word-groups.ts`) leaves out the topic pronoun (`alen`) and the sake roots, with no reason given.
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 1): a fresh reader finds that the claims say less than their sentence in 14 sections: `list-structure.md#a-word-for-the-whole-list`, `hooks.md#extra-noun`, `knowing.md#when-unsure`, `clause.md#extra-nouns`, `dependents.md#hinges`, `stand-in-roles.md#speech-act-verbs`, `pronouns.md#a-new-one`, `questions.md#question`, `spans-as-words.md#one-of-a-title`, `fill-ask-jobs.md#short-replies`, `digit-strings.md#plural-labels`, `relations.md#likeness`, `as-of.md#stance-as-of` and `same-role-words.md#same-role-like`; and that one claim of `scope-islands.md#scope-islands` refuses every verb where the sentence speaks of `/h/` words alone.
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 4): a fresh reader finds that the claims say less than their sentence in these sections, whose claims now try tags too: `hooks.md#extra-noun`, `in-clause-hooks.md#hook-resume`, `hooked-joins.md#hooked-joins-point-back`, `holder.md#naming-a-holder`, `notional.md#notional-as-if-framing`, `already-still-yet.md#stage-of-change`, `clause.md#extra-nouns`, `comparative-arity.md#factor`, `as-of.md#as-of`, `want-and-decide.md#decision-revisability` and `how-you-feel.md#urge-landmark`; and that claims of `as-of.md#as-of` and `as-of.md#stance-as-of` try every landmark where the sentence speaks of a moment or an amount of time.
- 2026-12-29 (`solver-wrong-answers-follow-ups-2026-12-28`, phase 4): the claims on `topic.md#topic`'s *A topic word takes the same adjectives as any noun* in `src/grammar/topic.ts` say less than the sentence: every adjective is tried after `xodozel` alone, and every noun with `gadamul` alone, so no adjective but `gadamul` is tried on another noun.
- 2026-12-29 (`forms-trade-retie-gaps-11`, phase 1): the claims on `hooked-joins.md#hooked-joins-hooks`'s *A free hook on `-m`, except `om` *used by*, is a looser version of its `-l` relation* in `src/grammar/hooks/joined.ts` say less than the sentence: only `em` and `uom` are claimed to leave their `-l` relation open. A probe found it so for `am`, `um`, `aem`, `uem`, `oem` and `aom` too (`zazozon vuzuvem am blohahal.`, asked with `al`), so a claim for each holds.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, phase 2): the claims of `for-a-sake.md#attachment-sites` on *any other adjective* try the ordinary adjectives alone: the group `adjective` (`src/grammar/word-groups.ts`) leaves out each fixed word written as an adjective, and no note under the sentence names those words as not tried.

**Files:** `src/grammar/word-groups.ts`, `src/grammar/topic.ts`, `src/grammar/hooks/joined.ts`, the other files of `src/grammar/` that hold the claims of the sections the items name

## Dropped

- *what a fresh reader still finds missing in the claims of five sentences and one word group*, in part: `stand-in-roles.md#speech-act-verbs` and `word-reach.md#reach-sizes` are already fixed (a fresh reader finds the claims of *Only a stand-in takes it* and of the reach sizes the same as their sentences). The code the parser refuses on the generic pronoun is sent on to `plain-b-stage-words-topic-gl-codes.md`, as a page and a parser that differ.
- *a fresh reader finds that the claims say less than their sentence in 14 sections*, in part: `list-structure.md#a-word-for-the-whole-list`, `dependents.md#hinges` and `same-role-words.md#same-role-like` are already fixed (a fresh reader finds the claims of each the same as its sentences).
- *a fresh reader finds that the claims say less than their sentence in these sections, whose claims now try tags too*, in part: `hooked-joins.md#hooked-joins-point-back`, `holder.md#naming-a-holder`, `notional.md#notional-as-if-framing`, `comparative-arity.md#factor`, `want-and-decide.md#decision-revisability` and `how-you-feel.md#urge-landmark` are already fixed, by the same reading.
- *claims of `as-of.md#as-of` and `as-of.md#stance-as-of` try every landmark where the sentence speaks of a moment or an amount of time*: dropped. No word class tells a moment from another landmark, and the parser takes every one, so a claim on every landmark holds for each moment too. A fresh reader finds these claims the same as their sentences.
- Two claims come out false and are marked `pending`, for the user's ruling: a plain `/b/` noun right after a stage word (`already-still-yet.md#stage-of-change`), and a `gl-` adjective before a topic word (`topic.md#topic`). Both are sent on to `plain-b-stage-words-topic-gl-codes.md`.
- What the second round of the fresh reader still finds missing: sent on to the end of `## Items` in `docs/backlog/follow-ups.md`, by sentence, since a third reader always finds one more kind of word ([stamps](../../meta/grammar-tables.md#claims-stamps)). What the solver can't answer yet is the item before it.

## Definition of Done

- every item is fixed, or listed under `## Dropped` with its reason
- each section the items list has claims that try every kind of word its sentence speaks of, or a note that names what is not tried and why
- a fresh reader finds nothing missing in the sections changed, or what it finds is under `## Dropped` with its reason
- `npm run claims` and `npm run claims -- --solver` pass
- `npm run engine-diff -- --diff` shows no changed parse, reading or answer
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
