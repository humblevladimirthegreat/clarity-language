---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [
    "scoped-test-selection"
  ],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Type-check the site's Vue components: add `vue-tsc` as a dev dependency and run it in place of `tsc` on the `.vitepress` project, in `npm run typecheck` and the build.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`shared-interpretation.md` P1): "no check type-checks `docs/grammar/.vitepress/components/*.vue` (`tsc -p docs/grammar/.vitepress` covers only `.ts`), so A1's `WizardSandbox.vue` edits were checked only by the site build; add `vue-tsc` to `npm run typecheck` or say on the page that Vue files go unchecked."
- 2026-12-07 (`mind-map-view.md` P2): "no job type-checks `.vue` files: the `.vitepress` tsconfig includes only `**/*.ts` and there is no `vue-tsc`, so a component's type errors surface only at build time or not at all."

**State at the refill (2026-12-08):** both stand. `docs/grammar/.vitepress/tsconfig.json` has `"include": ["**/*.ts"]`; `node_modules/.bin/vue-tsc` does not exist; `package.json` line 10 runs `tsc --noEmit -p docs/grammar/.vitepress`, and `scripts/build.mjs` line 129 runs the job `tsc vitepress`. There are 25 components under `docs/grammar/.vitepress/components/`; `scripts/runner-ui` has none.

**The change.** The item's choice goes to `vue-tsc`, since a page note would leave 25 components unchecked; the new dependency is why this story is `review`.

1. `npm install --save-dev vue-tsc` (the version that matches the installed `vue` and `typescript`); commit `package.json` and `package-lock.json`.
2. `docs/grammar/.vitepress/tsconfig.json`: include `**/*.vue` beside `**/*.ts`, and add what `vue-tsc` needs to resolve the components' imports (the aliases are already in `paths`).
3. `package.json` `typecheck` and `scripts/build.mjs` line 129: run `vue-tsc --noEmit -p docs/grammar/.vitepress` in place of `tsc`, keeping the job's label `tsc vitepress`, so a phase baseline keyed by it still compares. If `scripts/lib/changed-scope.ts` runs that job by then (the `scoped-test-selection` story adds it), change its command there too.
4. Fix each type error `vue-tsc` reports in the components, changing no behaviour; when a fix would change behaviour, add a `// @ts-expect-error` with the reason and list it in the report instead.
5. Where `docs/meta/` says what the type check covers (grep `tsc -p docs/grammar/.vitepress` and `typecheck` under `docs/meta/`), say that it covers the Vue components too.

**Files:** `package.json`, `package-lock.json`, `docs/grammar/.vitepress/tsconfig.json`, `scripts/build.mjs`, possibly `scripts/lib/changed-scope.ts`, the components with type errors, the `docs/meta/` page that names the type check.

**Definition of Done:** `npm run typecheck` passes and, with a deliberate type error put in one component (then removed), fails on it; `npm run build` passes; `npm run verify -- --changed` passes.
