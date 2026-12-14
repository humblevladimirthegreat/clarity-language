# A span as a `bl-` word's body

**Status:** IDEA, 2026-12-08.  
**Related:** grammar pages [clause](/clause) (extra nouns), [spans](/spans), [predication](/predication) (identity); `src/parse/mark-context.ts` (`hostedType`), `src/parse/tokens.ts` (`WritingSpanB`), `src/parse/enforce-word.ts` (`enforceLocks`), `src/grammar/clause/core.ts` (`blNoHost`, `blAfterRole`, `blListItem`).

Not design authority. Settled as a direction by the user on 2026-12-08, not yet designed.

## Problem

`zanaxageran gorel bl<loans>.`, `zanaxageran hewem bl<loans>.` and `zazozon gorel bl@<Sam>.` all fail with `blNoHost` (*a bl- word … needs one there*), though a `/ɡ/` or `/h/` host stands right before each. `hostedType` retypes only a `B` or `JoinB` token as hosted. A span after `bl-` is tokenized as `WritingSpanB`, so it is never attached, and `enforceLocks` throws. A plain `/b/` takes a span (`zazozon vowurol b@<Sam>.` parses, and `spans.md` lists a foreign-name `/b/`), so the same span as a second label comes naturally.

## Sketch

Accept a span as a `bl-` body: `hostedType` takes `WritingSpanB`. `gorel bl@<Sam>` names a second label, here a foreign name, and `bl<…>` cites one. The owning sections (`clause.md#extra-nouns`, `spans.md`, `predication.md#identity`) teach it with a grammar row, and the parser change lands with that edit. No cost has been stated for banning it, so the form is allowed.

## Open questions

- Which sections teach it, and which example sentences carry it.
- Whether a mention span (`<…>`) and a foreign-name span (`@<…>`) read alike after `bl-`.
