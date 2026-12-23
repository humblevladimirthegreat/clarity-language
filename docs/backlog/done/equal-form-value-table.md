---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "store-hash"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Names the values that only say how something was written in one table, so that equal readings stop telling two writings of one meaning apart, and the next such value is one line.

**Ideas:**

- `equal-form-values.md`, *Keep how a word was written apart from what it means*:

  > The reader puts values that only say how something was written into the same `values` bag as the values that carry meaning, and `equal.ts` drops them one at a time, each when a round trip failed on it:
  >
  > - a bare citation's `citation` on a term (`delete values["citation"]` in `termBody`, `9d7666a6b`, `engine-follow-ups-2026-12-16` C3: an answer by the blanks it fills, not its form);
  > - a tone mark's `scope` (`toneValues`, `8e74dda55`, `prose-in-step-judge-intermediate-1` C11d: where the frame sits is its reach);
  > - a force frame's `carried` (`actValues`, `rulings-realizer-variants-claims-frames` C3: the act a linker or topic carries is the sentence's own).
  >
  > Each value is form in the sense of [parse or reading](../../meta/interpreter.md#parse-or-reading), and each was found only when a trip that wrote the form another way failed.

**State at the refill (2026-12-23):** holds; no part has landed. In `src/interpret/equal.ts` the three strips are `actValues` (273) and `toneValues` (289), both called at 467, and `delete values["citation"]` (564). A fourth drop is a link's field, not a value: `Canon.link` keeps only `answer.blanks` (531).

The idea offers two shapes, and only the list fits. A separate `form` field that the meaning view leaves out would break the realizer, which reads all three values: `carried` (`src/realize/acts.ts:251`), `citation` (`acts.ts:237`, 266 and 282, `terms.ts:105`) and `scope` (`lists.ts:226`).

**Cases so far**, each found when a round trip failed: `9d7666a6b` (`citation`; 5 files, +23 −4), `8e74dda55` (`scope`; 11 files, +76 −26) and `5f7914d89` (`carried`; 4 files, +35 −7). None since the idea.

**Cases still open.** Of 32 pairs that a page calls the same, compared with `sameReadings`, two come out *different*:

| Pair | The value that differs | The page |
|------|------------------------|----------|
| `zodozel g<rouge> vowurol.` and `gl<rouge> zodozel vowurol.` | `side` (`spanValues`, `src/interpret/read-context.ts:179`) | `spans-as-words.md`, on a pair like it: "Both sentences below describe the dog with the same loan adjective, after the noun and then before it" |
| `zazozon vowurol. xahom zalazun vowurol. xahor zahelan vowurol.` and the same with a second `xahom` | `ending` of the resumed linker (`linkerLink`, `src/interpret/read.ts:747`) | `resume-sense.md`: "An `/x/` resume is the same linker again, so `xezer` after `xezem` *however* is a second *however*" |

**Open stories it would trim:** none. `store-hash` hashes `canonicalReadings`, so a value missed here gives one meaning two hashes there. This story is best landed before it.

## Open decisions

1. **One table, or a strip each time.** Each value that is only form gets a strip of its own, after a round trip has failed on it.
   - (a) One table of form-only values that one function reads, with the two open pairs settled in it. One phase.
   - (b) Carry on: the next value gets a strip in the story whose round trip fails on it, about 1 to 5 lines and the search for the cause.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The knowledge store will tell entries apart by these readings, so a dog described by a loan word before the noun and the same dog with the word after it would be two entries. (b) finds such a pair only when a round trip happens to write it the other way.

   **User decision (2026-12-23):** (a). The knowledge store will tell entries apart by these readings, so a dog described by a loan word before the noun and the same dog with the word after it would be two entries. (b) finds such a pair only when a round trip happens to write it the other way.

## The change

Written for the recommended pick. Under (b), nothing is built.

1. Run `npm run engine-diff -- --save --reuse` first.
2. In `src/interpret/equal.ts`, add one table of form-only values. Each line holds the place (a frame key, a frame family, any term, a detail key, a link kind), the value's name and its page cite. It starts with `edge:tone` / `scope`, family `force` / `carried`, and any term / `citation`; the cites are in the comments of the strips it replaces.
3. Add one function that takes a place and its `values` and returns them without the listed ones. Call it in `Canon.frame` (467), `termBody` (560-564), `Canon.link` and the detail comparison, and delete `actValues` and `toneValues`. This step changes no verdict.
4. Leave the `answer` line at 531 as it is, and name it in the table's comment: it is a link's field, not a value.
5. Add `side` for a span on `/ɡ/`, and `ending` for a resumed linker, each in a commit of its own with its pair in `src/interpret/equal.test.ts`. Check first that `side` on any other span key says nothing about meaning, and list only the keys where it doesn't.
6. In `docs/meta/interpreter.md#equal-readings`, say that a value that is only form is a line of this table.

**Files:** `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `docs/meta/interpreter.md`.

## Definition of Done

- `npm test -- src/interpret/equal.test.ts`, which holds the two pairs above as *same*
- `git grep -nE "actValues|toneValues" -- src` finds nothing
- `npm run engine-diff -- --diff` gives zero differences
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
