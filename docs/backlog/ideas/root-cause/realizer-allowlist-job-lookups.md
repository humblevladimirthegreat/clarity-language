# The realizer may import any job lookup by one rule

**Status:** IDEA, 2026-12-22.

**Related:** [`src/realize/meaning.test.ts`](../../../../src/realize/meaning.test.ts) (`REALIZE_IMPORTS`), [realizer.md#meaning-view](../../../meta/realizer.md#meaning-view), [grammar-tables.md#code-table](../../../meta/grammar-tables.md#code-table).

## Problem

The realizer's import allowlist (`REALIZE_IMPORTS` in `src/realize/meaning.test.ts`) names each module it may import. Each story of the `forms-from-rows.md` epic that moves a set to its jobs adds one lookup module under `src/parse/` of the same shape (a `<SET>` object by job, a `<set>Code` from job to code letters, a reverse lookup, an `is<Set>` guard), and the realizer needs it to build a word or a gloss leaf in codes, so each story adds one more entry by hand, with the same comment:

- `src/parse/ending-jobs.ts` (`22bbb1f94`, `forms-fixed-codes`);
- `src/parse/series-jobs.ts` (`ce191116c`, `forms-job-series`);
- `src/parse/set-jobs.ts` (`0a7d4c1c2`, `forms-job-closed-sets`);
- `src/parse/role-jobs.ts` (`forms-job-role-letters-words` C3: `ROLE`, `roleCode`, `roleOfCodeIn`).

Each entry also lists the exported names one by one, so a lookup the realizer starts to use fails the test until the entry grows.

## The general change

Let the allowlist take every `src/parse/*-jobs.ts` module by one rule: a job lookup holds no parse-tree word, so any of its value exports is a view input. The names limit stays for the modules that also export parser internals. The later stories of the epic (`forms-job-role-letters-structure`, `forms-job-role-letters-rows`) then add no entry.
