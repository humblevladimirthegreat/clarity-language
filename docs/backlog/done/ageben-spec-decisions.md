---
{
  "status": "done",
  "epic": "ageben-spec.md",
  "priority": 1,
  "after": [
    "ageben-spec"
  ],
  "related": [],
  "from": "ageben-spec",
  "size": null,
  "defer_until": null,
  "cloud": true
}
---
What is left of `ageben-spec.md` once plan `ageben-spec.md` has landed (the pilot `src/spec/fixtures/lending.spec.ab`, the spec reader, IR, checks, read-back, the `npm run spec` CLI and `docs/meta/ageben-spec.md`): (1) move the proposed decisions the pilot's audit wrote under `## Proposed decisions` in `src/spec/fixtures/lending.findings.md` (each grammar gap, the SHOULD form, the proposed lexicon rows, with options and recommendations) into the epic's **Open decisions** for the user, and report blocked while any is unsettled; parser bugs and reader gaps logged there are fixed per their owning procedure; (2) once settled, one unit per accepted grammar decision (the parser change with its owning grammar page, `unassigned-reserved.md` and `design-decisions.md` as the decision needs) and one unit for the approved lexicon rows (`lexicon.md`, spellings from `npm run convert-word`); (3) rewrite the pilot sentences whose workaround an accepted form or new root replaces, run `npm run spec -- check`, `prompt` and `readback` on the pilot and record the final counts in `lending.findings.md`; (4) add the SHOULD convention and the accepted forms to `docs/meta/ageben-spec.md`; (5) a style tail when grammar prose changed; then the epic is done and deleted.
