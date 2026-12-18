---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
A `lookup` of standing epic `optimization.md`, from the 2026-12-18 refill (scout S2): collect each cited section's examples once per `sectionsOf` result in the `grammar rows` verify job, rather than once per cite. Output never changes.

## The change

`citedExamples` (`src/grammar/teaching.ts:45-56`) calls `sectionExamples` (line 19), which strips comments, runs `exampleBlocks` (`src/lint/free-english.ts`) and collects the code spans, on each cited section's slice, for each cite of a row. `checkGrammarFiles` (`src/grammar/check.ts:92`) calls `citedExamples` through `teachingProblems` (`check.ts:135`, `144`), and for each construction row a second time through `teachingGaps([r], …)` (`check.ts:145`), on the same sections.

1. In `src/grammar/teaching.ts`, add a module-level memo `const EXAMPLES = new WeakMap<object, Map<Section, string[]>>()`, keyed first by the object `sectionsOf(page)` returns (it holds the `markdown` the section offsets index into) and then by the `Section` object from its `anchors` map (`Section` is the type `src/lint/learning-order.ts` exports).
2. In `citedExamples`, replace `sectionExamples(sections.markdown.slice(section.offset, section.end))` with a lookup that makes that same call on a miss and stores it. The memo is built from the page text as sections are first asked for, and dies with the `sectionsOf` cache that owns the objects; nothing edits it by hand. `sectionExamples` stays as it is: it is exported, and its tests call it directly.
3. Every caller only reads `examples` (`standsIn`, line 30, uses `.some`; `adoptableExamples`, line 118, uses `.find`), so sharing the array is safe. Give the returned field a `ReadonlyArray` type so that it stays so.
4. In `src/grammar/teaching.test.ts`, add a test: two `citedExamples` calls on the same `sectionsOf` return equal examples, and a second `sectionsOf` over changed Markdown gives the new examples.

**Files:** `src/grammar/teaching.ts`, `src/grammar/teaching.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-18/S2.md`, `## section-examples-once`. The `grammar rows` job (`scripts/lib/build-jobs.ts:124`) took 6.6 s in the last verify.

- One check run makes 1,751 `citedExamples` calls and 10,312 `sectionExamples` calls over 459 distinct sections, so about 95% of the calls redo a section already done.
- The 10,312 calls as made take 392 ms; a memo by section object takes 14 ms, with the same 607,329 examples.
- Profile of the job: `sectionExamples` 391 ms inclusive, `exampleBlocks` 229 ms.
- Expected saving: about 0.35 s a run.

## Definition of Done

- Before the change, `npx --no-install tsx scripts/grammar-rows.ts --rulings --check --render --prose > tmp/scratch/se-before.txt 2>&1; echo $?` and `npx --no-install tsx scripts/grammar-rows.ts --teaching > tmp/scratch/se-teach-before.txt 2>&1; echo $?` are saved; after it, the same commands give the same exit codes, and `cmp` of each pair prints nothing.
- `npm run engine-diff -- --save --reuse` before the change, and `npm run engine-diff -- --diff` after it, shows no difference.
- `npm test -- src/grammar/teaching.test.ts src/grammar/check.test.ts` passes, with the new test.
