# Handoff: design-search-dossier

**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (`--build N` builds the top N; searched in process, structural by a `worker` in a unit worktree): C1, open.
- D2 (a structural candidate built and passed is no longer printed *unverified*): C1, open.
- D3 (`--dossier ID` writes one built candidate as an idea file holding each item of `design-search.md#dossier`): C1, open.
- D4 (doc examples respelled, with the exact command): C1, open.
- D5 (simulated learner: a model's draft, the fresh reader on it, the share of witnesses predicted, the draft): C1, open.
- D6 (the dossier ends with the feature criteria unanswered): C1, open.
- D7 (each paid step through the spending guard and only with its flag; no mode's default calls a model): C1, open.
- D8 (`--build` of structural moves refuses no N, and records each build's real cost for the next estimate): C1, open.
- D9 (writes nothing outside `tmp/` and the one idea file, no row, page or engine file on `main`, no priority): C1, open.
- D10 (the procedure page states `--build`, `--dossier`, the guard and its cap, that a real dossier is the user's own run, and what the user does with a dossier): C2, open.
- D11 (`npm run verify -- --changed` passes): C2, open.

- C1 (D1, D2, D3, D4, D5, D6, D7, D8, D9): landable (code and its tests; no rule ties it to the docs).
- C2 (D10, D11): landable.

Forecast: C1 about 100k by `outline --cluster` (32k read, plus the new modules), C2 about 15k; no fixed phase applies (one engine, no grammar rows). One phase, two at most, against `size` 2: no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the build and the dossier (code)**, settles D1, D2, D3, D4, D5, D6, D7, D8, D9. Edits `scripts/design-search.ts` (the `--build[=N]`, `--dossier ID` and `--learner` flags, beside `--structural` and `--over-cap`), `scripts/lib/design-search/audit.ts` (save the run's buildable candidates; the structural list's built marks), `scripts/lib/design-search/audit.test.ts`, `scripts/lib/design-search/structural.ts` (`proposalLine` takes a built mark), `scripts/lib/design-search/structural.test.ts`. New: `scripts/lib/design-search/build-run.ts` and its test (the build store, the searched build, the structural build in a unit worktree, its oracle, the cost record and estimate), `scripts/lib/design-search/dossier.ts` and its test (the idea file), `scripts/lib/design-search/learner.ts` and its test (the simulated learner), with recorded replies beside them. Reads, not edits: `oracle.ts`, `build.ts`, `spending.ts`, `cost.ts`, `moves.ts:388-410`, `scripts/lib/fresh-reader.ts`, `scripts/lib/claude-cli.ts`, `scripts/engine-diff.ts:580-605`, `scripts/lib/engine-diff-record.ts:187-226`.
2. **C2, the docs**, settles D10, D11. `docs/meta/procedures/design-search.md` (a new section on building and writing a dossier), `docs/meta/design-search.md:211-218` (who builds a candidate), `:289-293` (structural moves: no longer *unverified* once built), `:311-330` (spending: the structural build's estimate and its record), a new `## Dossier` section; `AGENTS.md`'s procedure row for `design-search.md` and its engine row. Then the phase's full verify.

## Open files

None.

## Facts

- Existing: `guardSpend(step, estimateUsd, overCap, log)`, `spentLine(step, estimate, spent)`, `priceUsd(model, input, output)`, `SPENDING_CAP_USD = 100`, `OverCapError` (`spending.ts`); `judgeCandidate(candidate, ctx, input, record, { design, budget })`, `oracleLines`, `failures` (`oracle.ts`); `buildCandidate`, `NotBuildableError` (`build.ts`); `recordUnder`, `docExamples`, `roundTripTexts` (`scripts/engine-diff.ts`), `drillContext(formsCorpus())` as `runForms` builds it; `Found.candidate` (`moves.ts`), `ExceptionChange.candidate` when it only respells; `recommendationId(pass, key)`, `AUDIT_SAVE` (`audit.ts`); `claude(cwd, model, system, prompt, schema)` and `CallResult` (`scripts/lib/claude-cli.ts`); the fresh reader's `refusal(env)`, `buildPrompt`, `parseReply`, `scorePrediction`, `recordedCaller` (`scripts/lib/fresh-reader.ts`).
- `engine-diff --diff` writes each difference to the checkout's `tmp/logs/engine-diff.txt` as `differenceLine`: `<kind>: <class> | <text or key K> | <before> -> <after>`.

## Decisions settled

- **Where `--build` takes its candidates** (autonomous, Code shape): from the last audit's saved candidates (`tmp/state/design-search/`), in the ranking's order; a blocked recommendation is never built, and a structural proposal is built only with `--structural`, so the unpaid default never reaches a paid build.
- **A searched build's N** (autonomous, Code shape): `--build` with no N builds the top 3 searched candidates; `--build --structural` with no N is refused, as the story asks.
- **The estimate before any recorded build** (autonomous, Code shape): a stated prior per structural build, used until the first build records its real cost; from then on the mean of the recorded costs times N.
- **The structural oracle** (autonomous, Following the grammar of `design-search.md#oracle`): in the build's worktree, `engine-diff --diff` against its fork's record, each line of its log given the oracle's verdict (a parse `reject to accept` *gained*, `accept to reject` *lost*, the rest *changed*) and passed when the candidate's `declare` names it, plus `engine-diff --forms FILE` when the worker's candidate carries a trade.
- **The simulated learner's flag** (autonomous, Code shape): `--dossier ID` alone calls no model and says the learner did not run; `--learner` runs the paid draft and the fresh reader through the guard, and the fresh reader's own refusal inside a run stands.
- **The share of witnesses predicted** (autonomous, Code shape): the candidate's witnesses are its respelled accept witnesses (the sweep's placements, respelled, and its own `rows.add`); one is predicted when the fresh reader gives it as an accepted sentence.
