# simplify-clause-words-attachment: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none yet.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `clause.md#role-letters`: *Attach* column, the no-neighbour principle, the hosting rule | C1 | open |
| D2 | near-misses keep their example and tie to the table (clause's adjectives, `#adjective-detail-w`, `#extra-nouns`; left-bound-adjectives; `predication.md#classification-property`) | C1, C2 | open |
| D3 | `label-seams.md#reach-relative` and role-parts' unstated-party note point back to the hosting rule | C2 | open |
| D4 | D-22 says a `/v/` word with pair reach `the` hosts its party | C4 | open |
| D5 | predication keeps one verbless predicate rule (the last `/ɡ/` word) | C2 | open (already stated; check only) |
| D6 | `label-reach.md#how-firmly-a-kind-holds` lets `hual` sit freely (parser checked, see Facts) | C3 | open |
| D7 | scope statements cite the glossary | C1, C3 | open |
| D8 | no example's parse changes | all | open |
| D9 | `npm run verify -- --changed` passes | all | open |
| D10 | `npm run build` is clean | all | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** `docs/grammar/beginner/clause.md` (`#role-letters` 541-568, and the near-miss lines in `#adjective-detail-w` ~243 and `#extra-nouns` ~537): D1, D2, D7.
2. **C2** `docs/grammar/beginner/left-bound-adjectives.md` (near-miss ~80), `docs/grammar/beginner/predication.md` (`#classification-property` near-miss ~70), `docs/grammar/beginner/label-seams.md` (`#reach-relative` 160-201), `docs/grammar/intermediate/role-parts.md` (unstated-party note ~71): D2, D3, D5.
3. **C3** `docs/grammar/intermediate/label-reach.md` (`#how-firmly-a-kind-holds` 39-95): D6, D7.
4. **C4** `docs/meta/design-decisions.md` (D-22 row, line 30): D4.

## Open files

None yet.

## Facts

- Parser checks (2026-12-11): `zazozon hual godozel.` and `zazozon godozel hual.` give the same reading (restrictor frame, pred `godozel`). `zazozon godozel gul hual.` and `zazozon hual godozel gul.` give the same reading (restrictor over `gul` by rule). `zazozon godozel hual gul.` is a different parse: `gul` no longer joins the kind word (`[z-Azozon | g-dog] | h-always | g-no`), so `gul` must sit right after the kind word.
- Hosting: `zazozon venumuthel blalazun.` parses; `zodozel vewem blazozon.` (relation root on `/v/`, no pair reach), `zazozon vowurol blalazun.`, `zodozel dewem blazozon vayebel.` and `zalazun dwezeduyol blazozon vayebel.` are rejected `blNoHost`. `hewem`, `thewem`, `gewem` host.
- `lint:forward-links` refuses a link from any section of `clause.md` above `#role-letters` down to it, and from every story page to `word-reach.md`. The beginner glossary of the seven traits is `clause.md#which-covers-which` (operand reach: `welazem` on `gonumul`).
- `gl-` is first taught on left-bound-adjectives, `gorel` on `predication.md#identity`, pair reach on label-seams: all after `clause.md`.

## Decisions settled

1. **Near-misses on `clause.md` (autonomous, writing).** Its three near-miss sections sit above `#role-letters`, and a same-page link down is a forward link the lint refuses. The table's paragraph links back to each near-miss instead; left-bound-adjectives and predication, which come later, link to the table.
2. **No `gl-` or `gorel` row on `clause.md` (autonomous, writing).** Both are taught later, and [teach now](../../meta/grammar-docs.md#teach-now-dont-preview-later) bars naming them there. The table lists the letters taught on the page; left-bound-adjectives states that `gl-` binds right and links to the table, so a later flip of `/ɡ/` and `gl-` edits one row and one sentence. `gorel` / `gorem` are `/ɡ/` words, covered by the `/ɡ/` row.
3. **Hosting rule wording (autonomous, pages in line).** A relation root on `/v/` does not host (`zodozel vewem blazozon.` is rejected), so the rule says a word hosts when it names a relation of its own and is not a noun: a relation word on `/ɡ/`, `/h/` or `/th/`, or a word whose pair reach gives it a party; a plain verb's partners are its own nouns. This matches the parser and states no new reading.
4. **`gul` and `hual` (autonomous, pages in line).** The epic's *order follows earlier-covers-later* does not match the parser: `hual` covers `gul` in both orders (`gul` is operand reach on its kind word), and `gul` after `hual` no longer denies the kind. The page says `hual` sits either side of the kind word, `gul` right after it, and both orders say *never*.
5. **Glossary citation (autonomous, writing).** Scope statements cite `clause.md#which-covers-which`, the earliest definition of each trait value, since `word-reach.md` is a forward link from every story page.
