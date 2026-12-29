---
{
  "epic": "effect-v4.md",
  "after": [
    "typescript-6"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
Sets up Effect v4 for the pilot: native TypeScript 7 for the type check, the vendored Effect source, the Effect linter, the meta page and the AGENTS.md route (`effect-v4.md#design`).

## Definition of Done

- `effect`, at its latest stable v4 release, is in `dependencies`, and `npm ls effect` shows one copy.
- `repos/effect` is a squashed git subtree at the release tag of that `effect` version, added in a commit of its own (`effect-v4.md#vendored-source`).
- Every tool that walks the repo skips `repos/` (`effect-v4.md#vendored-source`): the output of `npm run build`, `npm test`, `npm run hygiene` and `node scripts/find.mjs` over the docs names no path under `repos/`, and `.runner/node_modules/story-runner/src/lib/story-areas.ts` gives `repos/` no area.
- `.vscode/settings.json` holds the five `repos/**` exclusions of `effect-v4.md#vendored-source`.
- Native TypeScript 7, under the `@typescript/native` alias, and `@effect/tsgo` are dev dependencies, and `effect-tsgo tsc` replaces `tsc` for the root project and `.runner/node_modules/story-runner/src/runner-ui` in `npm run typecheck`, `scripts/lib/build-jobs.ts` and `scripts/lib/changed-scope.ts` (`effect-v4.md#typescript-versions`). Each check passes.
- The Effect language service is configured as `effect-v4.md#linter` says, and `npm run lint:effect` exists. A probe Effect module with a floating Effect fails both the type check and `lint:effect`, and a probe non-Effect module that calls `fetch` and `setTimeout` draws no Effect finding. The probes are removed.
- `docs/meta/effect.md` holds what `effect-v4.md#meta-page` lists, and `npm run lint:meta-docs` passes.
- AGENTS.md has one editor-notes row for `effect.md` and one line under Tools and commands, as `docs/meta/agents-md.md` allows.
- `npm run verify -- --changed` passes.
