# Differences a rule of settling covers

## digit-strings.md#time: a year in one digit group

- **Quote:** "year = one digit group" (agent summary; the prose says "Write a year as one digit group (`2026` is one group).")
- **Rule:** 1, a form rule the engine misses. A year split into groups is not an intuitive form (it is no English habit for years), so the engine changes, not the page.
- **Forms (checked with `parse.mjs`):** `h_#22,7,2026 zazozon vowurol.` parses (`h-_#22,7,2026`); `h_#22,7,2,026 zazozon vowurol.` also parses, as `h-_#22,7,2,026`, and the reader takes it as one date detail.
- **Engine now:** the word grammar accepts any number of digit groups after `_#`; no row limits a date to day, month and year.
- **Change:** row `number.calendar` (src/grammar/numbers/core.ts) gains the reject witness `h_#22,7,2,026 zazozon vowurol.`, under a rejection id the owner picks (no existing row's message fits: a closed reservation row such as `number.reserved.dateFields`, with a `wordShape` of `_#` and four or more groups, and an advice to write the year as one group); the page needs no change, since the sentence already states the rule; the engine (word grammar) rejects a calendar ordinal with more than three groups; `unassigned-reserved.md` gains the spelling.
