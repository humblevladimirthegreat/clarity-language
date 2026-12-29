# Effect v4

**Status:** READY, 2026-12-14. User decisions (2026-12-14): adopt Effect v4, which is stable; pilot it on the LLM and Claude CLI callers before any other code; vendor the Effect source as a git subtree for agents to read; lint Effect code with `@effect/tsgo`; run two TypeScripts side by side, 6.0.3 for the tools that call its JavaScript API and native 7 for type checking ([TypeScript versions](#typescript-versions)).

**Related:** [openai-compatible.ts](../../../scripts/lib/models/adapters/openai-compatible.ts), [claude-cli.ts](../../../.runner/node_modules/story-runner/src/lib/models/adapters/claude-cli.ts), [provider.ts](../../../scripts/lib/models/provider.ts), [registry.ts](../../../scripts/lib/models/registry.ts), [fresh-reader.ts](../../../scripts/fresh-reader.ts), [llm-eval.ts](../../../scripts/llm-eval.ts), [english-helper-eval.ts](../../../scripts/english-helper-eval.ts), [usage-window.ts](../../../.runner/node_modules/story-runner/src/usage-window.ts), [lexicon-review-runner.ts](../../../scripts/lib/lexicon-review-runner.ts), [phase5-metaphor-assign.ts](../../../scripts/phase5-metaphor-assign.ts), [agents-md.md](../../meta/agents-md.md), [meta-docs.md](../../meta/meta-docs.md), [code-layout.md](../../meta/code-layout.md), [hygiene-checks.md](../../meta/hygiene-checks.md)

**The runner's code is in its own repository.** The queue runner is the package `story-runner`, installed in `.runner/node_modules/story-runner/`, and this epic's paths into that folder name its files there. A story that changes one changes it in a clone of the runner's repository, pushes, and then moves this repo's pin with `npm run update` ([the runner's edge](../../meta/code-layout.md#runner-edge)).

**Areas:** `tooling`, `workflow`

**Design authority:** *none*. Tooling only: no form or reading changes.

## Problem

The code that calls models handles failure, time and concurrency by hand. The Claude CLI adapter (`.runner/node_modules/story-runner/src/lib/models/adapters/claude-cli.ts`) kills a child process from a `setTimeout`, and `withRetry` in `scripts/lib/models/provider.ts` is a loop with a fixed linear wait. The OpenAI-compatible adapter (`openai-compatible.ts`) throws a plain `Error` for every failure, so a caller cannot tell an HTTP failure from an empty reply or a reply that is not JSON. `llm-eval.ts` builds its own worker pool from `Promise.all`. Interrupting one of these scripts can leave a `claude` child running.

The queue runner and `heavy-lock.mjs` hand-build the same things at a larger scale: concurrent slots, signal forwarding, a SIGTERM-then-SIGKILL grace and retries. They are the main reason to adopt Effect. The model callers are small, self-contained and off the critical path, so they are where the repo learns to write Effect before it touches the runner.

The Effect linter, `@effect/tsgo`, needs native TypeScript 7. The repo is on 5.9: `^5.9.3` came in with the devcontainer and was never moved. TypeScript 7 ships no in-process JavaScript API, and three groups of tools need that API: `@typescript-eslint/parser` (peer range `<6.1.0`), Volar inside `vue-tsc` (`<7`), and 14 of the repo's own scripts that import `typescript`, among them `move-decl`, `deps`, `outline` and `retie`. All three accept 6.0, the last JavaScript-based release.

Models often write Effect wrongly, mixing v3 and v4 APIs or guessing ones that do not exist. Agents write this repo's code, so adopting Effect safely needs two things: the real source to read, and a linter that catches what the type checker misses.

## Goals

- The repo is on TypeScript 6.0.3, and native TypeScript 7 type-checks `src`, `scripts` and `runner-ui`.
- Effect v4 is a dependency, and its source sits in the repo for agents to read.
- An Effect-aware linter checks every Effect module, inside the checks a change already runs.
- One meta page tells an agent how the repo writes Effect, and AGENTS.md routes to it.
- The model callers run on Effect: typed errors, timeouts that end the child process, a retry schedule and bounded concurrency.
- The pilot ends with a written verdict on whether, and how, to move the runner next.

## Non-goals

- The queue runner, `run-story`, `heavy-lock.mjs`, `test.mjs` and `verify.ts`. A later epic, written from the pilot's verdict, takes these on.
- Moving any tool off TypeScript's JavaScript API: typescript-eslint, `vue-tsc` and the repo's own API scripts stay on 6.0.3. Oxlint in place of the sonarjs hygiene run is a hygiene-tooling change, not this epic's.
- Replacing zod. Its schemas stay until the runner moves, and that later epic decides.
- Anything in `src/`, the language engine and the browser bundles: they are pure or browser code, and Effect gives them nothing.
- A paid model run as proof. Every proof runs offline against fakes.

## Design
<a id="design"></a>

### TypeScript versions
<a id="typescript-versions"></a>

Two TypeScripts sit side by side, the way the TypeScript team expects during the move to the native compiler:

- **`typescript` at 6.0.3** is the package that code imports: typescript-eslint, `vue-tsc`, and the repo's scripts that use the compiler API. The move from 5.9 is its own first story, so that whatever changes under 6.0 lands before anything else. The tsconfig files are cleaned up until 6.0 reports no deprecation, with no `ignoreDeprecations`, because the options 6.0 deprecates are the ones 7 removes.
- **Native TypeScript 7**, under the `@typescript/native` alias, run through `effect-tsgo tsc`, type-checks the root project (`src`, `scripts`) and `.runner/node_modules/story-runner/src/runner-ui`. It replaces `tsc` in `npm run typecheck`, in the build's TypeScript jobs (`scripts/lib/build-jobs.ts`) and in verify's changed-scope projects (`scripts/lib/changed-scope.ts`). The docs site stays on `vue-tsc`, on 6.0.3.

A fix TypeScript 7 asks for is made so that 6.0.3 accepts it too, since the API tools still parse the same files with 6.0.3.

### The vendored source
<a id="vendored-source"></a>

The Effect monorepo is added at `repos/effect` as a squashed git subtree, as the Effect blog recommends (*the one weird git trick that makes coding agents more Effect-ive*):

```
git subtree add --prefix=repos/effect https://github.com/Effect-TS/effect.git <ref> --squash
```

- **The ref is the release tag of the installed `effect` version, not `main`.** The source an agent reads then matches the package the code imports. A version bump moves both in one commit: `git subtree pull` at the new tag together with the `package.json` change. The monorepo tags each package release; find the tag with `git ls-remote --tags`.
- **Read-only, never imported.** Nothing under `repos/` is edited, and no code imports from it; code imports `effect` from `node_modules`.
- **`repos/effect/LLMS.md` is read before writing Effect code**, as the blog suggests for v4.
- **Every tool that walks the repo skips `repos/`.** The vendored tree holds its own TypeScript, tests, Markdown and changesets. Each of these must leave it out:
  - `tsconfig.json` and the ESLint ignores;
  - the test globs of `scripts/test.mjs`;
  - jscpd and the other hygiene checks;
  - the Markdown walkers (`src/markdown-files.ts` and the lints, `outline`, `find.mjs`);
  - the area table of `.runner/node_modules/story-runner/src/lib/story-areas.ts`;
  - anything else a sweep for `node_modules` exclusions turns up.

  `.vscode/settings.json` gets the blog's five keys: auto-import exclusion for TS and JS, plus `files.exclude`, `files.watcherExclude` and `search.exclude`, each `repos/**`.

### The linter
<a id="linter"></a>

`@effect/tsgo` wraps native TypeScript (TypeScript-Go) with the Effect language service. It reports Effect diagnostics such as `floatingEffect`, `missingEffectError`, `outdatedApi` (an API removed or renamed in v4), `runEffectInsideEffect` and `globalTimersInEffect`. It runs on the native TypeScript 7 of [TypeScript versions](#typescript-versions), so the type check and the Effect diagnostics are one pass.

- The Effect diagnostics are part of the type check that `npm run typecheck`, the build and `npm run verify` already run, so a change to an Effect module is linted without anyone asking. `npm run lint:effect` runs them alone.
- Its Effect-native rules (`globalFetch`, `asyncFunction`, `nodeBuiltinImport`, …) report on Effect modules only. Code outside the pilot is not Effect, and a finding there is noise. If the plugin cannot be scoped by file within the root project, the plugin goes in a `tsconfig.effect.json` that covers the Effect modules, and `lint:effect` checks that project.
- Setup follows `npx @effect/tsgo setup`, and its choices are written into the meta page.

### The meta page
<a id="meta-page"></a>

`docs/meta/effect.md` owns how the repo writes Effect:

- the vendored source and its rules, adapted from the blog's suggested AGENTS.md block: read-only, never imported, preferred over guesses and web search, `LLMS.md` first;
- updating the subtree and the dependency together;
- the linter and its command;
- which code is Effect (the pilot modules, until a later epic widens it);
- the repo's own conventions as the pilot settles them: one runtime entry per script, services for what tests fake, and tagged errors.

[AGENTS.md policy](../../meta/agents-md.md) keeps teaching out of AGENTS.md, so the blog's block does not go there. AGENTS.md gets one row in its editor-notes table for `effect.md`, and one line under Tools and commands that sends a writer of Effect code to `effect.md` and `lint:effect`.

### The pilot
<a id="pilot"></a>

- **`scripts/lib/models/adapters/openai-compatible.ts`** becomes a service (chat completion, JSON chat completion, embeddings, health check), with a tagged error for each failure that is a plain `Error` now: transport, HTTP status, no choices, empty content, and JSON that still fails after its one re-ask. That re-ask repairs the content, so it stays as it is and does not become a retry schedule.
- **`.runner/node_modules/story-runner/src/lib/models/adapters/claude-cli.ts`**: `claude` and `usageWindows` run the `claude` child as a scoped resource, so an interrupt or a timeout ends the process. The timeouts stay at 300 s and 90 s. Failures are tagged errors: the exit code, an `is_error` result, and no usage windows. `withRetry` (`provider.ts`) becomes one exported schedule that keeps today's behaviour: 3 tries, waiting 5 s × the attempt between them.
- **The callers** (`fresh-reader`, `llm-eval`, `english-helper-eval`, `usage-window`, `lexicon-review` and its runner, `phase5-metaphor-assign`) each run their program once, at the script's entry, on the Node runtime. `llm-eval`'s worker pool becomes a bounded `forEach` whose concurrency comes from `--concurrency`. Flags, output files, printed reports and exit codes stay the same.
- **Tests** provide fake layers in place of the network and the `claude` process, and use the test clock for the timeout and the retry schedule. The repo's test runner stays `node:test`; tests run Effect programs inside it.
- **The verdict.** The pilot ends with an idea under `docs/backlog/ideas/`. It records what the linter caught, where agents went wrong writing Effect, the code before and after, and a recommendation for the next step (process handling and `heavy-lock.mjs`, then the runner's loop and its `Deps` as services).

### Stories

1. `typescript-6`: the move to 6.0.3 in [TypeScript versions](#typescript-versions).
2. `effect-foundation`: native TypeScript 7 for the type check, [the vendored source](#vendored-source), [the linter](#linter), [the meta page](#meta-page), the AGENTS.md row; after `typescript-6`.
3. `effect-llm-clients`: [the pilot](#pilot), after `effect-foundation`.

## Open decisions
<a id="open-decisions"></a>

1. **How tsgo gets native TypeScript 7** (2026-12-14, agent):
   - *(A, recommended)* Add TypeScript 7 beside 5.9, under the `@typescript/native` alias, and give the Effect modules their own `tsconfig.effect.json` that `effect-tsgo tsc -p tsconfig.effect.json` checks. The rest of the repo and `vue-tsc` stay on 5.9 until a separate move. Risk: the program follows imports into non-Effect modules, so the phase owner confirms that findings stay on the pilot files.
   - *(B)* Move the whole repo to TypeScript 7 first, which is its own story and depends on `vue-tsc` and the other TypeScript tools supporting it.
   - *(C)* Skip tsgo for now and use the classic `@effect/language-service` plugin on TypeScript 5.9 in its patch mode. This is cheaper, but it is not the linter the Effect team now points to.

   **User decision (2026-12-14):** run two TypeScripts side by side, 6.0.3 for the tools that call its JavaScript API and native 7 for type checking ([TypeScript versions](#typescript-versions)). The alternatives turned down: moving every tool to TypeScript 7, which typescript-eslint, Volar and the repo's API scripts cannot follow; and the classic `@effect/language-service` plugin on 5.9, which is not the linter the Effect team points to.
