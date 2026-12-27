# A family member told by its word

**Status:** IDEA, 2026-12-26.

**Related:** [`src/grammar/types.ts`](../../../../src/grammar/types.ts) (`MemberRow`, `Slot`), [`src/parse/scope-rows.ts`](../../../../src/parse/scope-rows.ts) (`memberProfile`), [`src/parse/scope-profiles.ts`](../../../../src/parse/scope-profiles.ts) (`openAttitudeRoot`, `pairMember`), [`src/parse/carry.ts`](../../../../src/parse/carry.ts) (`isMember`), [`src/parse/slot-match.ts`](../../../../src/parse/slot-match.ts) (`slotMatches`), [grammar tables](../../../meta/grammar-tables.md).

## Problem

A family row lists the members that some rule tells apart. A member that has its own classification key or tag is found by it. A member that only its word shows has neither, so each one has added a field to `MemberRow`, a line that copies it in `memberProfile`, and a reader that knows how to test it:

- `856423e98` (scope-model U2): `feeling`, a sake word with its horizon moved mid-word (`isFeelingWord` in `carry.ts`);
- `b273d3e2e` (`rulings-claims-hope-should` C1): `roots`, the attitudes about something still open (`openAttitudeRoot`, called from `carry.ts` and `standing.ts`);
- `24fe87a44` (`rulings-claims-hope-should` C4): `stanceVowel`, the prescription among the sake words (`pairMember`, called from `scope.ts`, `equal.ts` and `scope-report.ts`).

A reader sees only the members whose field it was written for: `isMember` tests `keys` and `feeling`, and takes a member told by `roots` or `stanceVowel` for the whole family. None of the member rows that reach it today is told that way, so nothing is misread yet.

## The general change

A member states its word once, as a `Slot` (`word: { stanceVowel: … }`, `{ horizon: true }`, `{ roots: […], notEndings: […] }`), the shape other rows already use, and `slotMatches` tests it. The scope stage picks the member when it builds the frame and writes it on the frame. The pair table, carry, standing, the equality check and the scope report then read that one tag, and `isFeelingWord`, `openAttitudeRoot` and the choice in `pairMember` go. What the act word changes (`remarkUnder`) stays a rule of the pair table.

`npm run engine-diff -- --diff` should show no changed parse, reading or answer beyond the new tag.

## Open questions

1. **Whether readings show the tag.** A tag on the frame is part of what the reader prints for a statement.
   - (a) Every member tag is in the reading.
   - (b) The tag stays in the parse's scope, and the reading keeps the tags it has today.

   **Recommendation (medium):** (b), so that no reading changes for a change that means nothing new.
2. **Which open stories it would trim.** None found on 2026-12-26, by a search of the open stories for `MemberRow`, `membersWhere`, `openAttitude` and the profile files.
