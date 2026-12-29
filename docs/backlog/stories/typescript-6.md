---
{
  "epic": "effect-v4.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Moves the repo from TypeScript 5.9 to 6.0.3, the first step of `effect-v4.md#typescript-versions`. 6.0.3 is the newest TypeScript that every tool calling its JavaScript API accepts: `@typescript-eslint/parser` (`<6.1.0`), Volar inside `vue-tsc` (`<7`), and the repo's own scripts that import `typescript` (list them with `grep -rlE "from ['\"]typescript['\"]" scripts src`).

## Definition of Done

- `typescript` in `package.json` is `^6.0.3`, and `npm ls typescript` shows the one copy 6.0.3 under every package that uses it.
- `tsconfig.json`, `.runner/node_modules/story-runner/src/runner-ui`'s tsconfig and `docs/grammar/.vitepress`'s tsconfig compile under 6.0.3 with no deprecation diagnostic and no `ignoreDeprecations`, and each option changed is one TypeScript 7 also accepts.
- `npm run typecheck` passes.
- The tests of each script that imports `typescript` pass, with any change 6.0's API asks of them made in this story.
- `npm run build` passes, eslint and `vue-tsc` included.
- `npm run hygiene` runs its sonarjs check with no parser error (its findings block nothing).
