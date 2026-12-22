# agent-ideas-refill-2026-12-22: what the refill wrote

Read on 2026-12-22 at `2163211bc`: 14 idea files in `docs/backlog/ideas/agent-created/`. The stale check is `R1.md` (solver ideas), `R2.md` (readings) and `R3.md` (forms, glosses, the site). Stories in rank order; every story has kind and audit `review`, so none is `auto`.

## Written

### rulings-solver-terms

- `self-answer-as-the-speaker.md` (its *I* half fixed by `89e2198a6` and `5a0206b5d`; the *you* and *we* half holds)
- `sentence-terms-for-denied-and-joined-clauses.md`
- `special-number-shortfall-in-solver.md`

### rulings-member-claims

- `member-claims-beyond-own-term.md`

### rulings-cites-and-counts

- `cite-wording-beside-gt.md`
- `residue-former-count-body.md`

### rulings-binders-and-rank-glosses

- `hosted-join-binders.md`
- `rank-exponent-gloss-clash.md`

### decisions-hook-form-row

- `hook-form-written-capture.md`

### inspect-search-worker

- `inspect-search-worker.md`

### fragment-tags-same-form-pass

- `fragment-tags-same-form-pass.md`

## Stale

None.

## Root cause

None.

## Left

- `solver-readings-to-rule.md`: cases 1, 2, 4 and 5 hold; case 3 is fixed by `470dee86a` (*a pointer adjective on -r fits the plain adjective of its root*: after `zalazun vowurol. zazozon gowuror.`, `? zazozon gowurol.` answers *yes*). Each case is a row whose dispatch goes in `src/interpret/translate.ts`, which `rulings-solver-terms` names, so it waits for the next refill. Case 1 still holds: `zayam vowurol.` writes `holds(owuro(z(we(0))))`, as `zayan` does; its asked-back probe answers *unknown* only because a question's *we* is the constant, decision 1 of `rulings-solver-terms`.
- `unsaid-part-terms.md`: holds (`dugedel vayebel. zwuzur veruvol.` then `? zayeber veruvol.` answers *yes because t:0.1*); its term goes in `src/interpret/translate.ts`, which `rulings-solver-terms` names.
- `helper-summaries-effect.md`: outside the charter, since the open story `recall-baseline.md` names it.
