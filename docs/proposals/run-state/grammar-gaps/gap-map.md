# grammar-gaps: gap map (GL4)

Probed on the merged tree (after GL1–GL3), one `reading.mjs probe` file: `tmp/scratch/gl4/probe.txt` (output `probe.out`), plus `probe2.txt`, `g3.log`, `g9.txt`. GL4b ran G5 (`realize -- view`), G6's sort (below) and `deps --importers` on each fix file: an importer a fix must also touch is named in the row as *deps*; `read-reply.ts` (only `read.ts`), `match.ts`'s callers (`ask.ts`, `browser.ts`, `src/game/host.ts`) and the `translate*` helpers' importers only call through.

## Gaps

| Gap | Holds? | Reproduction | Owner | Layer | Files (single) | Grammar or decision | Est. calls |
|---|---|---|---|---|---|---|---|
| G1 | **No (fixed)** | `zodozel vowurol.` then `? zodozer vowurol.` → `yes because t:0.0` (probe and `reading.mjs solve`); `zodozel vowurol. zogozel veruvol. ? zodozer veruvol.` → `unknown` (right) | pronouns.md#resume-r | solver | none | drop from GL5 | 0 |
| G2 | Yes | `zazozon vowurol veruvol val vul.` then `? zazozon vowurol veruvol val vul.` → `unknown`. **New:** the same with `vaem vul` (row 21, *neither*) → `no because t:0.0`, a wrong answer | set-joins.md#exclusivity-and-denying-a-whole-list | solver (`fits` on `i(Id, K)` for the question's own list) | `src/interpret/match.ts`, `src/interpret/solve.ts` (1189 lines), the row-4/21 writer in `src/interpret/translate*.ts` (find with `grep -n notall`); deps: `match.test.ts`, `solve.test.ts` import `match`/`solve` directly (check their pins) | grammar | 15 |
| G3 | Yes | `yel zazozon aor zahelan varuyol.` / `Alazun: yal alazun.` → reply reads `claim verb - \| z alazun`, link `answer "aor"`; compare `yel zar varuyol.` / `yal alazun.` → `claim verb varuyol \| z alazun` | ranges.md:133 (answer as for any blank in the ends' role) | reader | `src/interpret/read-reply.ts` (462 lines) | grammar | 10 |
| G4 | Yes | `zohahal guwatham.` → `left noRow lexReading:sake:g`; `? zohahal guwatham.` → `beyond` | sakes.md (examples :81–126) | solver | new `src/interpret/translate-sake.ts` (do not grow `translate.ts`, 1377 lines), its test, `docs/meta/solver.md` row; deps: `translate.ts` must import it (`translate.test.ts`, `solve-existence.test.ts` call `translate`) | grammar; the term shape (sake, met/unmet, horizon) is the unit's to choose | 15 |
| G5 | Yes | `npm run realize -- view 'thawethumam thahul blarl zuwen vezuyol.'` (say-reasons.md:170) and `'thawethumar thahum blarl zalazun vezuyol.'` (:178): parse gloss matches the page; trip `gap:noRule lexReading:sake`, detail `lexReading:sake: a clause term` (`--all-gaps` files it under the gap's own key `term:clause`). The page is right | say-reasons.md#reason-purpose-guilty (a `/th/` sake word with a `th`/`bl` hinge to a clause); sakes.md#word-shape | realizer: the `/th/` sake word placed as a stance word (`src/realize/frames-stance.ts:90`, `sakeWordGloss` in `frames-sake.ts`) has no rule for its hinge's clause landmark | `src/realize/frames-stance.ts` (230 lines), `src/realize/frames-sake.ts` (102) | grammar | 8 |
| G7 | Yes | `zazozon vanam derl zar vowurol.` → `left unused blank`; as a question → `beyond` | fill-ask-roles.md#blank-in-dependent (summary :90) | solver | row writer in `src/interpret/translate*.ts` (say/know content rows), `docs/meta/solver.md` row | grammar | 12 |
| G8 | Yes | `zazozon vehohel. xun zazozor vowurol.` → `note unit:linker`, `? zazozor vowurol.` → `yes`. **New G8b:** inline `zazozon vehohel xun zazozor vowurol.` → `noRow clauseJoin`, `? zazozor vowurol.` → `unknown` (should be `no`) | clause-sequence.md:50–66 (`xun` between two clauses of one sentence); sentence-linkers.md:20 (only six linker roots + `-m` are linkers) | parser/reader (G8), solver (G8b) | G8: per decision D1; G8b: `src/interpret/translate*.ts` (clause-join row) | **decision D1**; G8b grammar | G8 8 after D1; G8b 10 |
| G9 | Yes (question); statement per D2 | `yel zawan vanam derl drar zazozon vayebel.` → force `ask: fillAsk` (the `zar` version gives `yesNo`); same with `dogozelx grar`. Statement `zalazun vanam derl drar zazozon vayebel.` reads `d number drar`, `grar` with no `of blank` | fill-ask-roles.md#blank-in-dependent; digitless-exponents.md:56 | **parser**: `src/parse/resolve.ts:1037` pushes `isJoinGap` words (which include digitless number blanks) straight to `ctx.gaps`, bypassing `pushGap` (:1005) that sends a `derl` blank to `innerGaps` | `src/parse/resolve.ts` (1498 lines: a one-line change, no growth), maybe `src/interpret/read.ts` for the statement; deps: `src/parse/morph-gloss.ts` imports `isDigitlessNumberBlank` from it (the statement's `d number drar` gloss) | question: grammar; statement: **decision D2** | 8 |
| G10 | Yes | `zazozon welazem gelazem. zalazun welazer gugowul.` glosses `w-←big`; alone, `zalazun welazer gugowul.` glosses `w-←elephant` | resume-sense.md:16 (`/w/`: `welazer` reaches `welazem`) vs :105 (plain `-r` = most recent word with that stem) | **parser binding**, not gloss: `bindContent` in `src/parse/resolve.ts` (~:300) matches the whole stem only, so the more recent `/ɡ/` `gelazem` (same stem `elaze`) wins | `src/parse/resolve.ts` | **decision D3** | 8 |

**File overlap.** G9 and G10 both edit `src/parse/resolve.ts` (GL7 and GL8). Either move G10 into GL7, or GL8 goes to phase 3. `resolve.ts` sits at 1498 lines; a fix that grows it should move `bindContent` and its helpers to a new `src/parse/resolve-anaphor.ts` with `npm run move-decl`.

## Open decisions

**D1. A sentence-initial `xun` (G8).** Class: **blocking** (for G8 only). Problem: `xun` is a clause join (*and then not*) between two clauses of one sentence; no section gives it a reading at the start of a sentence, and the reader reads it as a linker note, so its clause is asserted. Options: (a) the parser rejects a sentence-initial clause join, with a `docs/meta/unassigned-reserved.md` entry; (b) give it a reading across the period (the prior sentence, and then not the next), taught in clause-sequence.md; (c) leave it. **Recommendation:** (a) **(medium)**: the learner meets `xun` only inside one sentence, and a silent assertion of the clause it denies is the worst result.

**D2. A digitless number `-r` inside `derl` under a statement (G9).** Class: **review later**. Problem: digitless-exponents.md:56 makes `drar` under a statement *some amount*; fill-ask-roles.md:90 makes a blank inside `derl` a reported question. Options: (a) inside `derl` it is the reported question's blank (*Alazun knows how much Azozon gives*); (b) it stays *some amount*. **Recommendation:** (a) **(medium)**: `derl` is question-like, and the `zar` case already reads that way; one line in fill-ask-roles.md says so.

**D3. Same-role antecedent against a more recent other-role one (G10).** Class: **review later**. Problem: resume-sense.md:16 has `/w/` `welazer` reach `/w/` `welazem`, but :105 says plain `-r` takes the most recent word with that stem, which here is `/ɡ/` `gelazem`; a `/ɡ/`→`/w/` recast has no stated reading. Options: (a) a same-role word wins over a more recent other-role word; (b) most recent wins, and the gloss shows the recast. **Recommendation:** (a) **(medium)**: it matches the page's own example and what a learner expects from "same role letter, same stem"; one sentence at :105 says so.

## G6: ratchet rises

Method: the ratchet counts a failed trip under every key in its reading's `partKeys` (`ratchetOf`), so the sort uses that, not `--texts` or the first gap. `tmp/scratch/gl4b/dump.ts` dumps every trip at HEAD and at each commit that last set a risen key's stored count (7 commits, worktrees removed); `sort-first.mjs` matches texts by their Ageben string (`sort-first.out`, `.json`). Each commit's own count equals the stored value for every key.
Classes per HEAD trip carrying the key: **new** (text absent at C: new or reworded doc text), **ok at C** (regression), **same** (failed with the key at C). No trip fell in *skipped at C* or *failed under another key at C*.

| Key | stored → now | coverage | regressions | coverage reason (new texts' pages) | regressions' layer/file |
|---|---|---|---|---|---|
| slot:newMember | 130 → 179 | 55 | 3 | hooked-joins, special-values, digit-strings, here-there, joins, left-bound-adjectives, relations, roles, sakes, social-ties, because-and-iff, fill-ask-roles, label-reach, list-structure, longer-chains, of-relations, proper-names, resume-sense, sentence-linkers, stand-in-vowels, tag-pronouns, topic | 2 gloss/realizer: a role compound's root comes back as its noun sense (`sit`→`chair`, `see`→`eye`), say-people-places.md:60, say-tense.md:307; 1 realizer: `src/realize/frames-sake.ts:77` has no rule for a `/ɡ/` sake word with more than its sake frame, how-you-feel.md:226 |
| hookJob:extraNoun | 19 → 24 | 5 | 0 | hooked-joins, here-there, proper-names |  |
| unit:linker | 43 → 73 | 32 | 0 | special-values, joins, evidentiality, more-hinges, resume-sense, sentence-linkers, stand-in-vowels, topic |  |
| overlay:evidential:th | 30 → 38 | 8 | 0 | evidentiality |  |
| anaphor:number | 2 → 3 | 1 | 0 | number-markers |  |
| lexReading:standIn | 96 → 118 | 22 | 0 | causation, dependents, here-there, because-and-iff, fill-ask-roles, more-hinges, stand-in-vowels, topic, word-reach |  |
| overlay:may:th | 8 → 9 | 1 | 0 | because-and-iff |  |
| claim | 116 → 141 | 35 | 0 | hooked-joins, clause-sequence, joins, relations, roles, social-ties, because-and-iff, label-reach, number-markers, resume-sense, sentence-linkers, stand-in-vowels, tag-pronouns, topic, word-reach |  |
| shared:distribute | 7 → 8 | 2 | 0 | list-structure, resume-sense |  |
| edge:force | 24 → 36 | 12 | 0 | clause-sequence, evidentiality, fill-ask-roles, sentence-linkers, topic, word-reach |  |
| joinSeries:ua | 10 → 11 | 3 | 0 | hooked-joins, usually-vs-must, universals-domains |  |
| anaphor:landmark | 1 → 2 | 1 | 0 | hooked-joins |  |
| lexReading:restrictor | 5 → 6 | 2 | 0 | collectives, label-reach |  |
| overlay:clause_hinge:th | 61 → 71 | 10 | 0 | causation, dependents, because-and-iff, more-hinges, stand-in-vowels |  |
| hookJob:span | 7 → 8 | 4 | 0 | open-ranges, ranges |  |
| unit:writingSpan | 18 → 19 | 2 | 0 | here-there, spans |  |
| lexReading:number | 5 → 14 | 9 | 0 | special-values, digit-strings, number-markers |  |
| lexReading:number:th | 3 → 15 | 12 | 0 | special-values, evidentiality |  |
| overlay:likeness:h | 18 → 24 | 6 | 0 | relations, longer-chains, same-role-words, stand-in-vowels |  |
| overlay:clause_hinge:*:while | 3 → 5 | 2 | 0 | digit-strings, longer-chains |  |
| overlay:clause_hinge:h | 4 → 6 | 2 | 0 | more-hinges |  |
| hookJob:genitive | 12 → 15 | 3 | 0 | social-ties |  |
| anaphor:pointer | 5 → 8 | 3 | 0 | tag-pronouns, topic |  |
| reading:greeting | 10 → 11 | 1 | 0 | sentence-linkers |  |
| edge:vocative | 6 → 8 | 2 | 0 | spans, resume-sense |  |
| lexReading:standInBack | 3 → 10 | 7 | 0 | because-and-iff, stand-in-vowels |  |
| unit:h | 12 → 14 | 4 | 0 | longer-chains, more-hinges, proper-names |  |
| anaphor:topic | 11 → 19 | 9 | 0 | topic |  |
| wordFamily:say | 3 → 4 | 1 | 0 | of-relations |  |
| edge:polar | 3 → 4 | 1 | 0 | sentence-linkers |  |
| slot:tag | 7 → 13 | 7 | 0 | tag-pronouns, universals-domains |  |
| anaphor:tag | 6 → 11 | 6 | 0 | tag-pronouns, universals-domains |  |

**Coverage keys** (the rise is all new texts): `hookJob:extraNoun`, `unit:linker`, `overlay:evidential:th`, `anaphor:number`, `lexReading:standIn`, `overlay:may:th`, `claim`, `shared:distribute`, `edge:force`, `joinSeries:ua`, `anaphor:landmark`, `lexReading:restrictor`, `overlay:clause_hinge:th`, `hookJob:span`, `unit:writingSpan`, `lexReading:number`, `lexReading:number:th`, `overlay:likeness:h`, `overlay:clause_hinge:*:while`, `overlay:clause_hinge:h`, `hookJob:genitive`, `anaphor:pointer`, `reading:greeting`, `edge:vocative`, `lexReading:standInBack`, `unit:h`, `anaphor:topic`, `wordFamily:say`, `edge:polar`, `slot:tag`, `anaphor:tag`.

**Keys with regressions:** `slot:newMember` (3; coverage 55, so 130 − 9 gone + 55 + 3 = 179). Both regression kinds appeared after 67e95330: the role-compound pair likely from the 6b-fix commits (68c3c7a2, eee8b20c, in src/parse/morph-gloss.ts), the sake one from the sake reading (G4's area).

**Reason for `--accept`:** Every new trip under these keys is a new or reworded doc text (hooked-joins, sentence-linkers, stand-in-vowels, topic, tag-pronouns, evidentiality, special-values, digit-strings, because-and-iff, more-hinges, longer-chains, social-ties); no trip that passed at the setting commit fails now.
