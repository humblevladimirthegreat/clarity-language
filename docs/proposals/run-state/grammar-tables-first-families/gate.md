# Gate numbers for the sitting

Written by the orchestrators of `grammar-tables-first-families.md`, one number as each is known.

## 1. Rulings that are a table diff alone (after P3, from E5)

The table of `p5-gate.md` § 4 (run-state of `executable-grammar-tables.md`) holds **eight** rulings. Two were a row diff alone already at P5 (calls before or after the hook; NOTIONAL takes no holder host). Of the six that needed engine lines, after E5 (2026-12-03):

| # | Ruling | Row diff alone now? | Engine lines that remain, and why |
|---|---|---|---|
| 1 | `-n` hooks rejected | yes | Only the shared sites: `enforce-structure.ts` left edge and opening hooks, and which clause comes after a linker or a join |
| 2 | `hookBeforeJoin` | yes | The site that hands over a clause's last unit only when it is a hook; the row carries `job: ["clause"]` |
| 3 | A hook after a linker is a discourse hook | no | `hook-jobs.ts:173`, `:186`: `assignHookJobs` gives the job and reads no row. Becomes a row diff with E6 (the hook-job decision on the Status line) |
| 4 | A second hook after a join | no | `hook-jobs.ts:174`, the same; it would be `atOnly.afterJoin.run` |
| 5 | `holderHost` | never | The predicate `isNonHostSeam` (`classify.ts`), a lexicon lookup inside the word |
| 6 | `holderTwice` | yes | The site `clauseScopeWords` (the clause's `/h/` unit words) and the `seam: "x"` reader in `slotMatches` |

**Number 1: 5 of 8 are a table diff alone** (3 of the 6 that needed engine lines), 2 more once `hook-jobs.ts` reads the rows (P5, E6), 1 never.

## 2. Rows and agent time per family

After P5 (hooks) and P8 (joins).

## 3. Differences per teaching H3

After P8.
