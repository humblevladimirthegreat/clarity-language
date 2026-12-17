# Differences: C8b (sakes.md, ought-for-a-sake.md)

## ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake: whose stake a prescription serves

- **Quotes:** "Whose sake: no `/b/` → your own, `zazozon vezuyol thawethem.` (would help me); the other person's own good → a `bl-` word right after the sake word …" and "`/b/` = whose sake the act serves, not why they would do it."
- **Rule:** 6 (a reading the page teaches and the engine leaves out).
- **Forms (parse.mjs):** `zazozon vezuyol thawethem blwuzor.` → `z-Azozon | v-tell | [th-relatedness-ought-unasked | bl-←episode-agent.self]`; `zazozon vezuyol thawethem.` → `z-Azozon | v-tell | th-relatedness-ought-unasked`.
- **Engine now:** the reader gives `blwuzor` as the sake frame's `party` (`reading.mjs`: `frame sake lexReading:sake "thawethem" party pronoun blwuzor -> zazozon`), and no party with no `bl-`. The solver leaves prescription `the` unread: `motiveRow` (translation row 58, on `word.reading.sake`) lists "Prescription (`the`) … stay left".
- **Change:** the row: `sake.stance.e` (sakes/stances.ts) gains a `solve` entry (or row 58's program grows a prescription case) writing `holds(ought(sake(T, Who, S, e, E)))`-style facts with `Who` the `bl-` party, else the turn's speaker, as rows 48 and 58 do for `a`, `u`, `o`; the page: none (it already teaches the reading); the engine: the solver gains the prescription reading. Then the two pending entries become cites on `sake.stance.e`. The same rule would settle the pending entries already on `ought-for-a-sake.md` prose and `for-a-sake.md#whose-stake`.
