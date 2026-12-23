---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling",
    "learner"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes seven follow-ups in the tools and the site: three measures of the token report, the exports `move-decl` leaves out, the base `engine-diff` picks, and the Inspect page's hydration error and dev-server reload.

Parts, in order: Part 1, Token report measures; Part 2, move-decl exports and the engine-diff base; Part 3, The Inspect page's first render and the dev server's reload.

It is not cloud-safe: Part 3 is proved in Chromium, on the built site and on the dev server.

## Part 1: Token report measures

**Group:** **Kind:** `tooling`. **Tier:** `review`. **Cloud:** safe (each proof is a fixture). **After:** none (`agent-event-log`, todo, names `token-report-story.ts` for a later layer). **Areas:** tooling. **Effort:** `high`.

**Items:**

- 2026-12-22 (retro of `forms-degree-words.md`): a driver launch whose `npm run -s launch-driver -- done` failed writes no launch-log line, so `npm run token-report -- --story <id>` (and its `--retro` pack) lists the phase as `no transcript` at $0.00, though the subagent's transcript sits under the driver session (`forms-degree-words` P2's first owner `ad4b22dd` of session `914a239b`, 105 API calls, 2.3M weighted); find such a subagent by the launch sentence in its transcript's head (`scripts/hooks/launch-of.mjs`) when the launch log has no line for its request.
- 2026-12-23 (retro of `runner-ui-refuses-sessions.md`): the *Cluster growth* section (`scripts/lib/token-report-clusters.ts`) gave C1 a ratio of 53.3 (read 0k, growth 9k), since the owner had read its files in the preflight and edited them through a script in `tmp/scratch/`, which the measure does not see as edits. Leave a span whose files read come to under about 1k tokens out of the mean ratio, and print it as unmeasured, so it does not skew the evidence for `CLUSTER_FACTOR`.
- 2026-12-23 (retro of `wizard-tools.md`): the token report counts a `verify -- --wait` on the session's own running `verify` as lock wait: `phaseLines` in `scripts/lib/token-report-story.ts` sums every row of `tmp/state/shared-holds.jsonl`, and a `scripts/verify.ts --wait` row's `waitedMs` is the length of the run it waited for, so the pack of `wizard-tools` said *shared holds: waited 5.2 min over 2 holds* where the scoped check waited 0. Leave the `--wait` rows out of that sum, or print them apart, with a test.

**State at the refill:**

- Item 13 holds. `npm run token-report -- --story forms-degree-words` prints three P2 owners as `no transcript`. The run line of a launch that ended without the driver's answer keeps its request id as `session` (`forms-degree-words-phase-owner-p2-8a00b1ad`) and has no `driver_session`; `driverHome` (`scripts/lib/token-report-story.ts:223`) looks only for `agent-<session>.jsonl`, so it finds none. The head of `914a239b…/subagents/agent-ad4b22ddabe7102e8.jsonl` holds the sentence with exactly that request id. No transcript names the other two requests (`…-b280785a`, `…-57248579`), so those stay `no transcript`, rightly.
- The lookup exists already for the live log: `agentTranscript` (`scripts/lib/live-log.ts:141`) finds a subagent by `REQUEST_SENTENCE` in its head.
- Item 52 holds. `ratioOf` (`scripts/lib/token-report-clusters.ts:262`) gives a ratio whenever `read > 0`, so a span that read a few hundred tokens counts in the mean of `clusterGrowthLines` (line 269). Only a read of exactly 0 is left out.
- Item 60 holds. `npm run token-report -- --story wizard-tools` prints *shared holds: waited 5.2 min over 2 holds*; its two rows are `scripts/verify.ts --changed` (`waitedMs` 15) and `scripts/verify.ts --wait` (`waitedMs` 313933). `phaseLines` (`scripts/lib/token-report-story.ts:654`) sums every row of `sharedRuns`.

**The change.**

1. Item 13: in `scripts/lib/agent-tree.ts`, beside `findAgent` (line 15), add `findRequestAgent(dirs, request, since)`, the scan `agentTranscript` makes now: each `subagents/agent-<id>.jsonl` under a session folder of `dirs`, written since `since`, whose head (`readHead`) names `request` (`REQUEST_SENTENCE`, both of `scripts/hooks/launch-of.mjs`). It returns the `AgentHome` and the agent id, or null. Have `agentTranscript` call it and keep its own cache, so there is one scan.
2. In `resolveStory` (`scripts/lib/token-report-story.ts:158`), for a session with no file of its own and no `driverHome`, whose run line has `transport` `session`, call `findRequestAgent(dirs, sid, <the line's start>)`. When it finds one, give the session that agent's id, `home`, `file` and `agents`: `storyTranscripts`, `phaseLines` and the steps all join on `StorySession.id`, and a launch that ended well has the agent id there already. First check every join of `run.fullRuns` to `run.sessions` by id (`grep -n "fullRuns" scripts/lib/token-report-*.ts scripts/token-report.mjs`), and join those through the request id where one needs it.
3. Item 13's test, in `scripts/lib/token-report-story.test.ts`: a run line with a request id as `session`, `transport` `session` and no `driver_session`, and a subagent transcript whose first line holds the sentence. The session has its file and a cost and is not in `missing`; a request no transcript names stays in `missing`.
4. Item 52: in `scripts/lib/token-report-clusters.ts`, add `const MIN_READ = 1000` with a comment (under it, the owner read the files before the span or edited them by a script, so the ratio measures nothing). `ratioOf` returns null for `s.read < MIN_READ`. In `clusterGrowthLines`, print `unmeasured (under 1k read)` for a span with `0 < read < MIN_READ`, keep `none (no file read)` for 0, and say so in its doc comment.
5. Item 52's tests, in `scripts/lib/token-report-clusters.test.ts`: raise `scripts/c.ts` in `FILES` (line 14) to 4000 characters, so span C2 of `PHASE` reads 1200 tokens and stays measured, and update the figures that follow from it (reads, ratios and the mean, in both line lists). Add a case whose second span reads 1 to 999 tokens: it prints as unmeasured, and the mean is the first span's alone.
6. Item 60: in `phaseLines`, leave each row whose `command` has the word `--wait` out of `shared` (its wait and its count). Leave them out rather than print them apart: the run waited for has its own minutes in the line's heavy-lock part. Say so in the doc comment.
7. Item 60's test, in `describe("phaseLines")` (`scripts/lib/token-report-story.test.ts:431`): a `scripts/verify.ts --wait` row of 300000 ms beside a `--changed` row of 6000 ms gives *waited 0.1 min over 1 holds*, and the `--wait` row alone gives *no holds*.

**Files:** `scripts/lib/agent-tree.ts`, `scripts/lib/live-log.ts`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`, `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-clusters.test.ts`

## Part 2: move-decl exports and the engine-diff base

**Group:** **Kind:** `tooling`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** tooling, workflow. **Effort:** `high`.

**Items:**

- 2026-12-22 (retro of `runner-follow-ups-2026-12-22.md`): `npm run move-decl -- --method` (`scripts/move-decl.ts`) turns the moved `QueueRun` methods into plain functions in the target module but does not export the ones that only other files call, so phase 1 of `runner-follow-ups-2026-12-22` had to append a temporary `export { stop, checkStop, park, giveUpSlot, skip, gitMain };` to `scripts/lib/run-queue-taken-up.ts` before the move. Have `--method` export each moved function that a file other than the target module uses.
- 2026-12-22 (retro of `forms-job-role-letters-rows.md`): `engine-diff -- --diff` in a phase worktree compares with the checkout's own record even when that record is far behind (`scripts/lib/engine-diff-base.ts`, the `own record` case): it chose base 05303b84, 7357 commits behind HEAD, so the owner ran it again with `--base $(git merge-base HEAD main)`. When the checkout's record is not on the fork from main, take the fork from main, as the help's last fallback does.

**State at the refill:**

- Item 15 holds, reproduced with `planMove` in a temp project: class `Tr` in `src/t.ts` with a method `stop`, and `src/c.ts` already rewritten to `import { stop } from "./u.js"` and `stop(new Tr())`. The move of `Tr.stop` to `src/u.ts`, new or existing, is planned as clean and writes `function stop(tr: Tr)` with no `export`. `planMove` (`scripts/move-decl.ts:748`) exports a moved statement only when TypeScript's refactor did (line 851), which it does for a use in FROM. The callers must be rewritten first, because `methodsToFunctions` (line 628) refuses a method any other file calls through the class.
- Item 24 holds. The choice is in `settleBase` (`scripts/engine-diff.ts:547`), not in `chooseBase`: outside a unit worktree the base commit is `saved.head` whenever the checkout has a record, however old (line 556), and the fork from `main` only with no record (line 558). `--help` (line 477) says the same.

**The change.**

1. Item 15: in `planMove`, under `--method`, collect the names that a project file other than FROM and TO imports from TO: go over `sources` with `importsOf`, as the loop at line 792 does, and resolve each relative specifier with a host whose `fileExists` also says yes for `to`, since a new TO is not on disk. At line 851, also export a moved function whose name in TO is among them (its name there is `method.aliases.get(name) ?? name`). A `*` import counts as every name. Files the move does not write need no other change.
2. Item 15's tests, in `describe("move-decl --method")` (`scripts/move-decl.test.ts:365`): the case above gives `export function stop(tr: Tr): number {` for a new and for an existing `src/u.ts`, and a method no other file imports stays unexported.
3. Item 24: in `scripts/lib/engine-diff-base.ts`, add a pure `heldCommitServes({ held, fork, onMain, isAncestor })`: true on the branch `main`, or when `held` is `fork` or a descendant of it. In `settleBase`, take `saved.head` as the base only when it is true, else `[engineStartCommit(ROOT, head), "the fork from main"]`. A record saved on the branch's own commits still serves, so `--save` before a second engine edit works as now. On `main` the fork is HEAD itself, so without the `main` case a diff there would lose the commits made since the record. `chooseBase` needs no change: an older record whose inputs key is the fork's still serves with no compute.
4. Say the rule in the header of `engine-diff-base.ts` (lines 2 to 6), the doc comment of `settleBase` and the `--diff` help (`scripts/engine-diff.ts:477`).
5. Item 24's test, in `scripts/lib/engine-diff-base.test.ts`: `heldCommitServes` for a record behind the fork (false), on it, after it on the branch, on no shared line (false), and behind HEAD on `main` (true).

**Files:** `scripts/move-decl.ts`, `scripts/move-decl.test.ts`, `scripts/engine-diff.ts`, `scripts/lib/engine-diff-base.ts`, `scripts/lib/engine-diff-base.test.ts`

## Part 3: The Inspect page's first render and the dev server's reload

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** not safe (both proofs need a browser: a built page's console, and the dev site with an empty Vite cache). **After:** none. **Areas:** learner, tooling. **Effort:** `high`.

**Items:**

- 2026-12-22 (`inspect-search-worker`, phase 1): the built Inspect page logs *Hydration completed but contains mismatches.* on about half of its loads (Chromium: 5 of 10 on the story's base commit, 4 of 10 on its branch), and `clause.html`, `lexicon.html` and `purpose.html` logged none in two loads each. Some component `docs/grammar/inspect.md` mounts renders differently in the browser than in the build, depending on timing; which one was not looked into. Find it with a dev-mode or unminified build, which names the node, and make its first render match the built one.
- 2026-12-22 (retro of `inspect-search-worker.md`): the dev site reloads the Inspect page during its first use, which loses a search under way: `docs/grammar/.vitepress/config.ts` has no `optimizeDeps`, so Vite finds `chevrotain`, the `lodash-es` modules and `compromise` only once the page or its search worker imports them, and logs *optimized dependencies changed. reloading* each time. List them in `vite.optimizeDeps.include`, and check on `npm run dev` with an empty Vite cache that a first example search finishes with no reload.

**State at the refill:**

- Item 37 holds, and the cause is found by reading, with a small simulation. `docs/grammar/inspect.md` is the one page that mounts three async components sharing a state: `GlossViewer`, `PassageSearch` and `EnglishHelper` (`defineAsyncComponent`, `docs/grammar/.vitepress/theme/index.ts`) all call `useClassifyTables` (`docs/grammar/.vitepress/composables/useClassifyTables.ts`), whose `status` and `tables` are module-level refs. The build renders each with `status` at `loading`. In the browser each hydrates when its own chunk arrives, and the first to mount sets `status` to `ready` in `onMounted`. When `PassageSearch` or `EnglishHelper` wins that race, `GlossViewer` hydrates with `ready` and renders the view switch, the morph line and `GlossOverlay`, which the built page has as `v-if` comments: a mismatch. When `GlossViewer` wins, only the `disabled` of the search inputs differs, which a production build does not log. That fits about half of the loads, and pages with one such component logging none.
- Item 37, what was run: two async components with this shape, rendered by `vue/server-renderer` and hydrated in `happy-dom` with Vue's production build. Loaded viewer first, no message; loaded search first, *Hydration completed but contains mismatches.* With the fix below, neither order logs. The real page was not opened.
- Item 37, a second effect of the same race: in the order that logs nothing, the simulation kept the built `disabled` on the search input after `ready`, since the component never saw the value change. Check it on the page: the query box may stay disabled when `GlossViewer` hydrates first.
- Item 38 holds: the `vite` block of `docs/grammar/.vitepress/config.ts` (line 61) has no `optimizeDeps`. The engines import `chevrotain`, `compromise` (`src/english-helper/tag.ts`, `src/claritish-editor/`) and nine `lodash-es` modules (`src/parse/allstar/`); the mind map imports `d3-hierarchy` (`docs/grammar/.vitepress/lib/mind-map-layout.ts`).

**The change.**

1. Add `docs/grammar/.vitepress/composables/afterMount.ts` with `afterMount(source, before)`: a computed that gives `before` until the calling component has mounted, then `source.value`. It sets its own `mounted` ref in `onMounted`.
2. In `useClassifyTables`, return `status: afterMount(status, 'loading')`, `tables: afterMount(tables, null)` and `errorMessage: afterMount(errorMessage, '')`, so each component's first render is the built one and its next follows the shared state. The shared refs and the one load stay. No caller writes to the returned refs; type them as read-only.
3. Test it in `docs/grammar/.vitepress/composables/afterMount.test.ts`, with `happy-dom` as `components/selectionToTokens.test.ts` uses it: two async components on one shared ref, rendered by `vue/server-renderer`, hydrated in each order, with no console error and an input that ends enabled. Set the DOM globals before `vue` is loaded, since Vue reads `document` once at import. The composable is its own file because `useClassifyTables` imports CSV files that only Vite resolves.
4. In the `vite` block of `config.ts`, add `optimizeDeps: { include: [...] }` with `chevrotain`, `compromise`, `d3-hierarchy`, and `lodash-es/filter.js`, `flatMap.js`, `flatten.js`, `forEach.js`, `isEmpty.js`, `map.js`, `min.js`, `reduce.js` and `uniqBy.js`, each spelled as the engine imports it (`lodash-es/map.js`), since Vite keys them by that name.

**Files:** `docs/grammar/.vitepress/composables/afterMount.ts`, `docs/grammar/.vitepress/composables/afterMount.test.ts`, `docs/grammar/.vitepress/composables/useClassifyTables.ts`, `docs/grammar/.vitepress/config.ts`

## Definition of Done

- Part 1: `npm test -- scripts/lib/token-report-story.test.ts scripts/lib/token-report-clusters.test.ts scripts/lib/live-stats.test.ts` the three fixtures above; the live log's lookup is unchanged
- Part 2: `npm test -- scripts/move-decl.test.ts scripts/lib/engine-diff-base.test.ts scripts/engine-diff.test.ts` the export cases and the base rule
- Part 3: `npm test -- docs/grammar/.vitepress/composables/afterMount.test.ts`, which fails with `afterMount` made to return `source`
- Part 3: `npm run typecheck`
- Part 3: In Chromium, on the built site (`npm run build`, then `npm run docs:preview`): `inspect.html` loaded 10 times with an empty cache logs no hydration message, and the query box is enabled each time; before the change about half log one
- Part 3: In Chromium, on `npm run dev` after deleting `docs/grammar/.vitepress/cache`: choose **The grammar's examples**, run a search, and it finishes with no page reload; the server logs no *optimized dependencies changed. reloading*. A module it still names joins the list
- `npm run verify -- --changed`
