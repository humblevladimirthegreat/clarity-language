# Differences

## span-nesting.md#close-forms-complete-editorial-close-all: the order of `#` and `|`

- **Quote:** "Both: `#` first, then `|` (`d[…#|]`)." (summary; the prose: "To use both marks, write `#` first, then `|`")
- **Rule:** 1, a form rule the engine misses.
- **Forms** (checked with `parse.mjs`):
  - `zazozon d[abezum#|] vezuyol.` → `z-Azozon | d-CITE[flaw]#| | v-tell` (the taught form; a `closedSpanBracket` accept witness).
  - `zazozon d[abezum|#] vezuyol.` → `z-Azozon | d-CITE["abezum|#"] | v-tell`: the cite's inside reads as unread wording, neither mark is read.
  - `zazozon d[ azozon th(hugowul |#] vezuyol.` → `z-Azozon | d-CITE["azozon th(hugowul |#"] | v-tell`: the whole inside, the aside included, goes unread.
  - The same fallback reads `zazozon d[abezum##] vezuyol.` and `zazozon d[abezum#|#] vezuyol.` as unread cites, and `zazozon d[abe|zum] vezuyol.` too.
- **What the engine does now:** a cite whose inside fails to parse is kept as unread wording, so a close mark in the wrong order is no error and changes the reading silently.
- **Fixtures and tests:** `node scripts/find.mjs src docs/grammar --word 'raw=.*\|#.*' --count` finds 0 examples; no fixture or test writes `|#`. The close-all forms are tested in `src/parse/morph-gloss.test.ts` (lines 173-176) and `src/parse/invalid-forms.test.ts` (line 504); `closedSpanBracket` (spans/core.ts) holds the close-mark witnesses.
- **Change, engine side (recommended, medium confidence):** `zazozon d[abezum|#] vezuyol.` becomes a reject witness of `closedSpanBracket`, and the span lexer rejects `|` followed by `#` just inside a closing bracket. Since `closedSpanBracket`'s message is about a closer with no open span, which would mislead here, rule 4 allows a new rejection id (such as `closeMarkOrder`, "`#` goes before `|`: write `d[…#|]`") with its message; the page needs no change. The page side (allow both orders) would need the lexer to read `|#` as both marks as well; it adds a second spelling of a written-only mark, and `|#` does not read naturally now, so it is not recommended.
- **Wider question for the owner (open):** the unread-cite fallback also accepts `##`, `#|#` and a `|` inside a word, so other malformed close marks pass silently too; whether a cite's inside may fail to parse at all is a decision beyond this sentence.
