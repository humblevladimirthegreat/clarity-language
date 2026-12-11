---
{
  "epic": "simplify-hooks-relations.md",
  "after": [
    "simplify-hooks-relations-restate",
    "simplify-clause-words-attachment"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
Landmark marking and hosting, `simplify-hooks-relations.md#landmarks`, as settled in `simplify-hooks-relations.md#od-landmark-marking` and `#od-relation-grid`. Relation grid (decided (b)): locative-relations teaches each relation root beside the hook a learner would guess for it, with no form change, and the one host rule (S10), citing the attachment rule that `simplify-clause-words-attachment` states on `clause.md`. `bl-` for every landmark is decided (option (a)): its first part counts the hook-landmark examples with `node scripts/find.mjs` and probes each collision (`el blar`, `ul blarl`, a hook after a `/y/` call), stopping for the user if one has no clean reading; the later parts respell, reduce `hookJob` to its right-side / left-side questions in `src/parse/hook-jobs.ts`, drop `endsInLandmark` and the recipient branch of `genitiveHost`, and add the rejected plain-`/b/` spelling with its reason.

Pages: every page in the cluster with a hook landmark, plus pages outside it: every grammar page, cheat sheet and data example with a hook + `/b/` landmark or a `wewem` / `wewel` model, `docs/meta/design-decisions.md` (a D-22 exception, the *Hooked joins* bullets), `docs/meta/unassigned-reserved.md`; the meta edits batched at the story's end. Code: `src/parse/hook-jobs.ts`, `src/grammar/hooks/`, `src/grammar/relations/`, the enforce rows that use `endsInLandmark` / `genitiveHost`.

## Definition of Done

- Locative-relations teaches each relation root beside the hook a learner would guess for it, with no form change, and the one host rule (S10), citing the attachment rule on `clause.md`.
- The hook-landmark examples are counted with `node scripts/find.mjs`, and each collision (`el blar`, `ul blarl`, a hook after a `/y/` call) is probed, before any respelling; one with no clean reading goes to the user.
- Every hook landmark is `bl-`, on every grammar page, cheat sheet and data example with a hook + `/b/` landmark or a `wewem` / `wewel` model.
- `hookJob` in `src/parse/hook-jobs.ts` asks only its right-side / left-side questions, and `endsInLandmark` and the recipient branch of `genitiveHost` are gone.
- The plain-`/b/` landmark spelling is rejected, with its reason in `design-decisions.md` (a D-22 exception, the *Hooked joins* bullets) and its line in `unassigned-reserved.md`.
- `npm run round-trip` shows no new failure.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
