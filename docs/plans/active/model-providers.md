# model-providers handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (`provider.ts` exports `ModelProvider` and its types): C1, open.
- D2 (`adapters/claude-cli.ts` holds `claude()` and `usageWindows`, implements `ModelProvider`): C1, open.
- D3 (`adapters/openai-compatible.ts` holds `llm-client.ts`, schema path and re-ask): C1, open.
- D4 (`rng` and `shuffle` in a module of their own): C1, open.
- D5 (`models.json` and `registry.ts`, `MODEL_TIER_<TIER>`, refusal): C1, open.
- D6 (a result's `cost`: reported, else price times tokens, else `null`): C1, open.
- D7 (`npm run models`): C1, open.
- D8 (each one-shot caller calls through the registry, defaults to a tier): C2 (evals, `fresh-reader`, `job-frequency`), C3 (design search), C4 (`lexicon-review`, `phase5-metaphor-assign`), open.
- D9 (spending guards refuse a model whose cost would be `null`): C2 (the evals' budgets), C3 (`spending.ts`), open.
- D10 (`git grep` for the old paths prints nothing): C1 (code and paths), C5 (docs), open.
- D11 (`effect-llm-clients` and `effect-v4.md#pilot` name the new modules; its `rng`/`shuffle` item gone): C5, open.
- D12 (tests on a fake provider): C1 (registry, cost, adapter), C2 (`fresh-reader.test.ts`), C3 (design search tests), open.
- D13 (`docs/meta/model-providers.md`, `AGENTS.md` row): C5, open.
- D14 (`npm run verify -- --changed` passes): every cluster, open.

- C1 (D1, D2, D3, D4, D5, D6, D7, D10, D12): landable (importers repointed to the new paths; callers still compile on `claude()` unchanged).
- C2 (D8, D9, D12): landable.
- C3 (D8, D9, D12): landable.
- C4 (D8): landable.
- C5 (D10, D11, D13): landable.

Forecast: C1 about 60k in the owner's context, C2 to C4 as parallel leaves (about 17k, 12k and 11k of files read), C5 about 20k. One phase plus the story's landing; size 2 stands.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the models core** (owner; D1, D2, D3, D4, D5, D6, D7, D10, D12, D14). `git mv scripts/lib/claude-cli.ts scripts/lib/models/adapters/claude-cli.ts`, `git mv scripts/lib/llm-client.ts scripts/lib/models/adapters/openai-compatible.ts`, `git mv scripts/lib/llm-client.test.ts scripts/lib/models/adapters/openai-compatible.test.ts`; `move-decl` `rng,shuffle` to `scripts/lib/seeded-random.ts` and `withRetry` to `scripts/lib/models/provider.ts`; new `scripts/lib/models/provider.ts`, `scripts/lib/models/registry.ts`, `scripts/lib/models/models.json`, `scripts/lib/models/registry.test.ts`, `scripts/models.ts`; `package.json` (`models` script, `metaphor-assign-test` path), `scripts/lib/story-areas.ts:223`; the import path of every importer of the two old modules (path only): `scripts/english-helper-eval.ts`, `scripts/fresh-reader.ts`, `scripts/job-frequency.ts`, `scripts/lexicon-review.ts`, `scripts/llm-eval.ts`, `scripts/phase5-metaphor-assign.ts`, `scripts/usage-window.ts`, `scripts/lib/usage-window-deltas.ts`, `scripts/lib/fresh-reader.ts`, `scripts/lib/fresh-reader.test.ts`, `scripts/lib/lexicon-review-{checks,pairs,runner,store,types}.ts`, `scripts/lib/design-search/{audit.test,estimate.test,estimate,learner.test,learner,spending,structural.test,structural}.ts`.
2. **C2, the evals** (leaf; D8, D9, D12, D14): `scripts/llm-eval.ts`, `scripts/english-helper-eval.ts`, `scripts/fresh-reader.ts`, `scripts/lib/fresh-reader.ts`, `scripts/lib/fresh-reader.test.ts`, `scripts/job-frequency.ts`.
3. **C3, the design search** (leaf; D8, D9, D12, D14): `scripts/lib/design-search/{learner,structural,estimate,spending}.ts` and their tests `{learner,structural,estimate,spending,audit}.test.ts`.
4. **C4, the LM Studio callers** (leaf; D8, D14): `scripts/lexicon-review.ts`, `scripts/lib/lexicon-review-{runner,checks,pairs,store,types}.ts`, `scripts/lib/lexicon-review.test.ts`, `scripts/phase5-metaphor-assign.ts`.
5. **C5, docs** (owner; D10, D11, D13, D14): new `docs/meta/model-providers.md`, `AGENTS.md` (editor-notes row), `docs/backlog/stories/effect-llm-clients.md`, `docs/backlog/epics/effect-v4.md`, `docs/backlog/epics/provider-agnostic.md` (Related line), `.env.example` (`MODEL_TIER_<TIER>`), the generated `scripts/lib/test-doc-reads.json` and `scripts/lib/build-job-reads.json`.

## Open files

none.

## Facts

- The fable model's full id is `claude-fable-5-2` (from recorded transcripts); opus, sonnet and haiku are `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`.
- The main checkout's `.env` is read with `readEnvFile(mainEnvFile())` (`scripts/lib/load-env.ts`, `scripts/lib/unit-cap.ts`).
- The fitted input prices per token are `INPUT_USD_PER_TOKEN` in `scripts/lib/token-report-story.ts` (opus 4, sonnet 2, fable 7.5, haiku 1, per million); `spending.ts` prices by them through `modelFamily`.

## Decisions settled

1. **LM Studio callers default to the alias `local`, not a tier.** Autonomous (Code shape), medium: every tier resolves to a paid Claude model, so a tier default would send a local-model review to a paid model, changing what the tool measures (an epic non-goal) and spending unasked; `local` is an alias on the `lm-studio` provider whose id comes from `LM_STUDIO_MODEL` (then `METAPHOR_ASSIGN_MODEL`), price `0`.
2. **`claude-cli.ts` and `llm-client.ts` move by `git mv`, the leftovers by `move-decl`.** Autonomous (Code shape), high: `code-layout.md#splitting-a-file` step 4 moves a file whose content mostly goes to a new name by `git mv`, so history follows it; `rng` and `shuffle` go to `scripts/lib/seeded-random.ts` and `withRetry` to `provider.ts` by `move-decl`. Bodies are unchanged either way.
3. **`tokens.input` counts cache reads and writes too**, `cacheRead` and `cacheWrite` being its cached parts, as `Tokens.input` does today, so the printed reports stay the same. Autonomous (Code shape), high.
4. **Tiers:** `frontier` → `fable`, `deep` → `opus`, `standard` → `sonnet`, `fast` → `haiku`. Prices per million are the token report's fitted input price, cache read 0.1 of it, cache write 2 of it (the 1 h write a cold `claude -p` makes), output 5 of it. Autonomous (Code shape), medium: the repo states no list price; `claude-cli` reports its own cost, so the price only fills in where a provider reports none.
