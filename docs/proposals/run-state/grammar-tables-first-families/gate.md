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

### The hooks (after P5, 2026-12-03)

Rows, from `npm run grammar-rows -- --check FILE` (written: `id:` entries in the file; expanded: after set rows become their members). P5 folded the six `-n` rows of `discourse.ts` into one.

| File | Written | Expanded |
|---|---|---|
| `hooks/core.ts` | 15 | 15 |
| `hooks/in-clause.ts` | 17 | 21 |
| `hooks/joined.ts` | 23 | 23 |
| `hooks/discourse.ts` | 15 | 25 |
| **hooks** | **70** | **84** |

Agent spend per launch (`npm run token-report -- --agent ID`; `--agent HK3` also matches HK3b, so the first launch is the difference). Wall time is from the launch's completion notice, where the orchestrator saw one.

| Launch | API calls | Weighted tokens | Wall time |
|---|---|---|---|
| HK1 | 57 | 0.7M | |
| HK2 | 48 | 0.8M | |
| HK3 | 52 | 0.8M | |
| HK3b | 25 | 0.2M | |
| HK4 | 51 | 0.7M | |
| HK4b | 29 | 0.3M | |
| E6 | 30 | 0.3M | 8.6 min |
| E6b | 43 | 0.6M | 12.0 min |
| E7 | 12 | 0.1M | 3.1 min |
| E8 | 0 | 0 | not launched: no hooks solver rule with a `solve` field was left to move |
| **hooks, rows and engines** | **347** | **4.5M** | |

M7c (the joins survey, 35 calls, 0.5M, 4.3 min) belongs to the joins.

### The joins (P6 and P7, 2026-12-03; P8 adds the engines)

| File | Written | Expanded |
|---|---|---|
| `joins/lists.ts` (JN1) | 35 | 44 |
| `joins/clauses.ts` (JN2, plus 2 class rows by the orchestrator) | 11 | 11 |
| `joins/structure.ts` (JN3) | 17 | 17 |
| `joins/universals.ts` (JN4) | 10 | 10 |
| `joins/verbs.ts` (JN5; 26 construction rows and the `polarity` family row) | 27 | 27 |
| `joins/list-verbs.ts` (JN6; a set row over `overlay.listVerb`) | 2 | 11 |
| `joins/relations.ts` (the pilot's, moved by P4) | 27 | 27 |
| **joins** (all files) | **129** | **147** |

All grammar files after P8: 17 files, 342 expanded rows, 0 findings (`grammar-rows --check`).

| Launch | API calls | Weighted tokens | Wall time |
|---|---|---|---|
| JN1 | 55 | 0.9M | 10.7 min |
| JN2 | 50 | 0.7M | 7.9 min |
| JN3 | 55 | 0.8M | 9.1 min |
| JN4 | 49 | 0.7M | 8.4 min |
| JN5 | 50 | 0.8M | 8.9 min |
| JN6 | 31 | 0.3M | 7.4 min |
| L2 (holder.md verdicts, holder.ts) | 25 | 0.2M | 4.5 min |
| E9 (parser: 4 word rows moved, 16 rules kept in code) | 32 | 0.4M | 11.9 min |
| E10 (scope stage and reader: 24 keys from rows) | 22 | 0.3M | 4.8 min |
| E11 | 0 | 0 | not launched: no joins row written in P6 or P7 has a `solve` field (only the pilot's `relations.ts` rows, `noRule`) |
| T1 (stale meta lines; not a family cost) | 44 | 0.4M | 3.6 min |
| T1b (`grammar-tables.md`, guards; not a family cost) | 30 | 0.3M | 3.1 min |

## 3. Differences per teaching H3

After P8: 28 differences (page against engine), from the HK, JN and L2 run-state files; E9 and E10 found none. Each is kept as the engine has it, for the sitting.

| Page § H3 | Differences | File |
|---|---|---|
| discourse-hooks.md#stacked-discourse | 2 | `hk1.md` |
| discourse-hooks.md#discourse-placements | 1 | `hk1.md` |
| hooks.md § Including (`am` / `al`) | 3 | `hk2.md` |
| in-clause-hooks.md#hook-resume | 1 | `hk3.md` |
| ranges.md#ranges | 1 | `hk3.md` |
| hooked-joins.md#hooked-joins-endings | 1 | `hk4.md` |
| joins.md § How many items | 1 | `jn1.md` |
| joins.md § Right-close fence | 1 | `jn1.md` |
| joins.md § Unspecified member (`-r`) | 2 | `jn2.md` |
| joins.md § Clause joins (`/x/`) | 1 | `jn2.md` |
| list-structure.md#respectively | 3 | `jn3.md` |
| rank-joins.md#rank-joins | 2 | `jn3.md` |
| rank-joins.md#invert-u-stacks | 2 | `jn3.md` |
| universals-domains.md#universals-domains-generics | 1 | `jn4.md` |
| universals-domains.md#kind-reference | 2 | `jn4.md` |
| universals-domains.md#bound-tags | 1 | `jn4.md` |
| verb-and-stance-joins.md#vp-clause-forms | 1 | `jn5.md` |
| list-verbs.md#list-verbs | 2 | `jn6.md` |
| holder.md | 0 | `l2.md` |
| **in all** | **28** | |

Per family: hooks 9 (6 H3s), joins 19 (12 H3s), holder 0. join-limits.md *Constraints* and named-phrases.md (`jn4.md`) are logged but not counted: one is judged noise, the other M7b's difference rechecked.
