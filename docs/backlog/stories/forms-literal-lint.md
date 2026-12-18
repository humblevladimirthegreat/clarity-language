---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-by-id"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine",
    "tooling"
  ]
}
---
The lint half of `forms-from-rows.md#by-id`, split from story `forms-by-id` on 2026-12-18 at the phase cap: the spelling-set literals left in engine code become jobs, the form-literal lint joins the build, and the docs state the rule. It shares no cluster with `forms-word-codes` and may run beside it; once the lint is in the build, whichever lands second meets it.

**The lint** (`scripts/lint-form-literals.ts`, from `forms-by-id`): it parses each engine file with `ts.createSourceFile` and lists each string literal that equals a member of a spelling set, three letters and more (`MIN_LENGTH`, set from a measured count: length 3, 49 matches, 0 false; length 2, 389 matches, 22 false; agent decision `forms-by-id-2`). A `// form: <reason>` on the literal's line exempts it; a bare `// form:` is a finding. It does not flag object keys: a table keyed by spelling is found by reading. Flags `--min-length N`, `--counts`; run it with `npx --no-install tsx scripts/lint-form-literals.ts`.

## The work

1. **The 36 findings of 2026-12-18.** `src/parse/classify.ts:67-91` (`RESTRICTOR_CORE`: restrictor spellings, join series plus ending, on `/h/` and `/w/` words, not the discourse hook table) and `:207` (`rth`); `src/parse/types.ts:28` (`Ending`, `rth`) and `:34` (`SpeechMarker`, `rue` `roe` `ruo`); `src/parse/gloss-leaf-number-label.ts:16-20` (`MARKER_SPEECH`); `src/parse/mark-context.ts:127,193,197`; `src/parse/morph-gloss-labels.ts:225` (`rth`), `:441` and `:470` (`digitlessLabel` and its neighbour read `ruo`, `rue` off `stem.marker`; `numberLabel(stem, pos)` has no inventory: its callers are `morph-gloss.ts:571`, which has `tables`, and `morph-gloss-labels.ts:362`); `src/parse/number-body.ts:12,132`; `src/parse/resolve.ts:199-200`; `src/realize/body-stand-in.ts:95,97`; `src/realize/link-stand-in.ts:16`; `src/round-trip/fields.ts:67,108`. The spoken number markers are `parser.SPAN_ENDPOINT_KIND` members (`labelSpoken` `re`, `rankFromEndSpoken` `ruo`, `negativeLabelSpoken` `rue`, `labelRankSpoken` `roe`); `rth` is `parser.WORD_ENDING_CONSTRUCTIONS.standInBack`. A type of spellings (`Ending`, `SpeechMarker`) becomes a type of jobs, or is derived from the generated sets. Look up a form with `formOfJob(tables.inventory, set, job)` (`src/forms/inventory.ts`).
2. **The lint in the build**: `package.json` `lint:form-literals`, `scripts/lib/build-jobs.ts` and `scripts/lib/changed-scope.ts`, as `lint forward links` is; it needs no type checker.
3. **The docs**: [grammar tables](../../meta/grammar-tables.md) gains the by-id rule (engine code names a closed form by its set and job, and reads the inventory its tables carry) and the lint, and `scripts/lint-form-literals.ts` (lines 2 and 133) then cites its new anchor instead of `#inventories`; [what the build checks](../../meta/doc-style.md#what-the-build-checks) names the lint.

## Definition of Done

- `npx --no-install tsx scripts/lint-form-literals.ts` reports no finding.
- `Ending` and `SpeechMarker` in `src/parse/types.ts` hold no spelling written out.
- The build fails a string literal in engine code that equals a member of a spelling set, outside the inventories, generated files and tests, unless its line carries `// form: <reason>`.
- [Grammar tables](../../meta/grammar-tables.md) states the by-id rule and the lint, and the lint's messages cite that section.
- [What the build checks](../../meta/doc-style.md#what-the-build-checks) names the lint.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
