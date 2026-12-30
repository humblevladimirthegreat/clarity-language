# A family member told by its word

**Status:** IN PROGRESS (2026-12-30, phase 1: preflight)

**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

The one idea holds: `MemberRow` still has `feeling`, `roots` and `stanceVowel`, each with a copy and a reader of its own.

- D1 the idea is built: C1, open
- D2 one `MemberRow` field, the three gone: C1, open
- D3 `isMember` tells each of the three from its family, tested: C1, open
- D4 `npm run engine-diff -- --diff` shows nothing beyond the tag: C1, open
- D5 `npm run round-trip -- --check`: C1, open
- D6 `npm test`: C1, open
- D7 `npm run verify -- --changed`: C1, open

- C1 (D1, D2, D3, D4, D5, D6, D7): landable. Forecast: one phase, the whole story in one context.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6, D7): `src/grammar/types.ts`, `src/grammar/sakes/core.ts`, `src/grammar/feelings/more.ts`, `src/parse/scope-rows.ts`, `src/parse/scope-profiles.ts`, `src/parse/scope.ts`, `src/parse/carry.ts`, `src/interpret/types.ts`, `src/interpret/read-context.ts`, `src/interpret/standing.ts`, `src/interpret/equal.ts`, `src/interpret/scope-report.ts`, `src/realize/meaning.ts`, `docs/meta/interpreter.md`, and the tests beside them.

## Open files

None.

## Facts

- The three members never share a word: the front vowel takes no feeling tail (`thuwathemol` does not parse), and the attitudes are another family. So one tag on a frame is enough.
- The speaker attitude and the open attitude share the key `slot:stance`; the open one is told by its word, and the other by its key alone.

## Decisions settled

- **The general change, not one member at a time** (autonomous, General fix or case by case; settled by the refill): the member states `word`, a `Slot`.
- **Where the reading-side readers get the tag** (autonomous, Code shape). The story's pick (b) keeps the tag out of what a reading shows, while standing, the equality check and the scope report, which see only a reading's frames, are to read it. So the reader copies it to a field of its own, `wordMember`, apart from `member`: nothing prints it and no comparison reads it, so a reading shows and compares by the tags it has today.

## Decisions for the user

None.
