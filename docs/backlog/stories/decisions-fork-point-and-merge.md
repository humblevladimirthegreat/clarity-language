---
{
  "epic": "agent-ideas.md",
  "after": [
    "recall-check-back-on",
    "run-background-waits",
    "runner-now-row"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Settles, with the user, how a run learns what `main` already fails at a story's fork point, where the test doc-reads record is kept current, and what an owner under the driver does with its own clusters, then builds the picks.

**Ideas:**

- `baseline-variants-at-fork.md`, *The variant ratchet's result at a story's fork point*:

  > - 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_rulings-realizer-places.md` sketch 2): the baseline that `verify --baseline` saves at a phase's start does not hold the variant ratchet's result at the fork point. A landing owner in `rulings-realizer-places` built a detached worktree at the merge base to tell `main`'s rises from its own, which cost about 210k weighted and 6 critical-path minutes. The fix: `verify --baseline`, or the queue's baseline step, also runs `round-trip --variants --check` on the fork point and saves the keys that fail. Before writing it, check whether a built baseline already runs the build's `round-trip variants` job (`scripts/lib/build-jobs.ts:135`), so that only a reused baseline lacks it. It overlaps OPT-039 (`--since` covers `round-trip --check`, not `--variants`). The retro tiered it "needs-user: adds a check and its minutes to every run's baseline".
  >
  > The check the item asks for, on 2026-12-18: a built baseline does run the job. `verify --baseline` builds with `BUILD_NO_CACHE=1` (`scripts/verify.ts:91`), and the build runs every job of `BUILD_JOBS` but `test` under `--fast` (`scripts/build.mjs:211`), `round-trip variants` among them, so its failing lines are baseline keys. A reused baseline copies a full run's keys, which ran it too. What the phase's baseline lacks is the fork point: it is of the commit the phase started on (`--snapshot`), which from phase 2 on holds the story's own earlier phases, so a rise there is not `main`'s.

- `failures-inherited-from-main.md`, *Telling a failure `main` brought in from the run's own*:

  > A run meets failures that `main` brought in, and reads them as its own:
  >
  > - **The merger's rebase** (`tips-from_rulings-pages-and-data.md` sketch 1). After a rebase brings in commits from `main` that touch `src/realize/`, `src/interpret/` or `src/parse/`, nothing tells the run merger to re-run the round-trip ratchets, so a rise inherited from `main` reads as the story's own. `conducting.md#rebasing-onto-main` (line 344) names the ratchet only as a file a tool writes.
  > - **The runner's gate** (`tips-from_rulings-knowing-frames.md` sketch 1). The gate still starts a fix session for full-`npm test` failures that `main` has too: in `rulings-knowing-frames`, two gate-fix sessions went to such failures, about 485k weighted and 11 critical-path minutes. OPT-104 (`docs/meta/optimization-ledger.md`, line 3822) holds the change that drops such failures, but it is still `deferred`, and its probe `report /gate.{0,60}(from|on) .main/i` missed this run's report ("`main` itself fails this test until the branch merges").
  >
  > Both are one question: where the run learns what `main` already fails, so the merger and the gate judge only the branch's own failures.

- `test-doc-reads-at-merge.md`, *Keep the test doc-reads record current at each merge*:

  > - 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_gap-classes-carry-consumers.md` sketch 1): `scripts/lib/test-doc-reads.json` has no current record for many test files: `npm run -s test-doc-reads` lists 51 `not recorded` files today. Nothing on `main` keeps the record current. The retro tiered it "needs-user: the run queue's merge step is runner machinery".
  >
  > Still so on 2026-12-18: `npm run -s test-doc-reads` prints 53 lines with `not recorded`. A test with no current record runs for any doc change in `verify --changed` (the `--changed` help, `scripts/verify.ts:156`) and always runs in a full `npm test` (the result cache), so each missing record costs every scoped check and every full run. `scripts/lib/test-doc-reads.json` is already in `MERGE_SAFE_PATHS` (`scripts/lib/run-queue-slots.ts:46`), so two runs may both change it.

- `driver-owner-hands-own-clusters.md`, *Under the driver, an owner hands its own clusters to leaves*:

  > A phase owner that runs as a subagent of the driver session blocks on its foreground Agent calls (`conducting.md`, the paragraph at line 77 that begins "An owner that runs as a subagent of the driver session"). It still keeps clusters of its own and works them only after its leaves return, so they run one after another behind the leaves. Three retros found it:
  >
  > - `tips-from_doc-tools-and-hook-fixes.md` sketch 1 and `tips-from_phase-cap-cut.md` sketch 3: the owner's longer clusters waited for the leaves to return.
  > - `tips-from_engine-follow-ups-2026-12-16.md` sketch 2: about 13 critical-path minutes and 0.5M weighted tokens in a run like `engine-follow-ups-2026-12-16`, from the owner working its own cluster itself.
  >
  > The *Driver worktree* bullet of `.claude/agents/phase-owner.md` (line 78) and `conducting.md#running-with-subagents` say only to wait for leaves in the foreground; neither says what the owner does with its own clusters meanwhile.

**State at the refill (2026-12-19):** all four hold. The phase baseline is still of the phase's start commit (`scripts/verify.ts:149` only warns when it is not the unit's fork commit); the `round-trip variants` job is now `scripts/lib/build-jobs.ts:148`. `conducting.md#rebasing-onto-main` still has no ratchet step (line 355). OPT-104 is now `dormant` (`docs/meta/optimization-ledger.md:4168-4182`, probe at 4177), and three later runs logged "probe matched nothing". `npm run -s test-doc-reads` now lists 67 `not recorded` files; `MERGE_SAFE_PATHS` is `scripts/lib/run-queue-slots.ts:48`. The driver paragraph is `conducting.md:77`, the *Driver worktree* lines `.claude/agents/phase-owner.md:73` and `:79`.

**Decisions:**

1. **Where the fork point's ratchet keys come from.** (a) Every phase's baseline computes them: minutes on every run. (b) On demand, computed once on a miss and kept in the clone's shared store, as `engine-diff --diff` and `sweep --diff` keep their base records: the cost falls only on a story that asks. (c) Only the landing phase's. **Recommended:** (b), medium: no run pays for a record it never reads, and the base is shared across the clone.
2. **The merger after a rebase that touched the engine.** (a) Rerun `round-trip -- --lower` and `--variants --check` after every such rebase, as the idea sketches; (b) compare the branch's ratchet keys with decision 1's fork-point record, naming each key the record holds as "inherited from main"; (c) neither. (a) adds a slow check to each such merge; (b) adds a comparison only. **Recommended:** (b), medium: with the record saved, the merger needs a comparison, not a second run.
3. **OPT-104, the gate's failures that `main` has too.** (a) Promote it with the wider probe `report /gate fix/i` and a step that, when the failures are only in files the branch did not change, rebases onto `main` and reruns those files before any fix session; (b) promote it as written; (c) keep it dormant. Its **Harm:** line is a gate that passes a failure the story caused because the same file fails on `main` for another reason; the rerun step narrows that. **Recommended:** (a), medium: two retros show the cost, and the probe as written cannot see the wording runs use.
4. **Where the test doc-reads record is kept current.** (a) The run queue's merge step runs `test-doc-reads -- --write` on each changed test with no record (runner machinery); (b) the phase owner's end of phase, a step in `conducting.md`, before the full verify; (c) a check that fails a story whose changed tests lack a record; (b) and (c) go together. `docs/meta/test-caches.md#result-cache` already says "Record each test you add or edit", with no check behind it. **Recommended:** (b) with (c) as its check, medium: the story that changes a test records it where its owner already runs tests, and the runner stays as it is. Recording the 67 files once needs no decision and is step 4 of the change.
5. **An owner under the driver and its own clusters.** (a) When it starts leaves, it starts its own longer clusters as one more leaf in the same message, within the leaf cap, keeping only work that waits on the leaves' results; (b) every cluster goes to a leaf at the story's effort, and the owner only merges, runs the generators and checks; (c) neither. (b) adds a leaf's start and context per phase and raises the workers a phase runs at once; (a) adds fewer. **Recommended:** (a), medium: it takes most of the measured critical-path minutes with the fewest extra workers, and (b) can follow if later retros still see the owner's cluster on the critical path.

**The change.** Written for the recommended picks.

1. **The fork-point record** (decision 1). In `scripts/verify.ts` (the baseline code near line 149 and `SINCE_BUILD_JOBS` at 455-462), add a way to read the variant ratchet's failing keys at the branch's fork from `main`: look them up in the clone's shared store by the fork commit, else run `npm run round-trip -- --variants --check` on a detached checkout of the fork commit once, outside the heavy slot, and store the keys. Model it on how `engine-diff --diff` finds and caches its base record. For (a), the baseline step computes it every time; for (c), only `--since` does.
2. **The merger's comparison** (decision 2). In `docs/meta/procedures/conducting.md#rebasing-onto-main` (line 355), add the step: after a rebase that brought in commits touching `src/realize/`, `src/interpret/` or `src/parse/`, compare the round-trip ratchet keys with the fork-point record, lower the ratchet for keys `main` fixed, and name each rise the record holds as "inherited from main" in the hand-back line. For (a), the step reruns both round-trip checks instead.
3. **OPT-104** (decision 3). In `scripts/lib/run-queue-phases.ts` (the `phaseGate` call at line 260) and `scripts/lib/phase-gate.ts` (`testIssue`, line 83): when every failing test file is one the branch did not change, rebase onto `main` and rerun those files before starting a fix session, and drop the failures that pass or also fail on `main`. Move OPT-104 in `docs/meta/optimization-ledger.md` (lines 4168-4182) to applied, with the probe `report /gate fix/i`. Tests in `scripts/lib/phase-gate.test.ts`.
4. **The doc-reads record** (decision 4). Run `npm run -s test-doc-reads`, then `npm run test-doc-reads -- --write` on every file it lists as `not recorded`, committed alone. Add to `conducting.md`'s end of phase (*The handoff*, step 1) that the owner runs `test-doc-reads -- --write` on each test file the branch changed, and make `npm run verify -- --since main` fail on a changed test file with no current record, naming the `--write` to run (`scripts/verify.ts`). Say so in `docs/meta/test-caches.md#result-cache`. For (a), the merge step in `scripts/lib/run-queue-phases.ts` runs it instead and `conducting.md` is unchanged.
5. **The driver owner** (decision 5). In the `conducting.md` paragraph at line 77, add one sentence: an owner under the driver that starts leaves starts its own longer clusters as one more leaf in the same message, within the leaf cap, and keeps only the work that waits on the leaves' results. Mirror it in one clause of the *Driver worktree* bullet of `.claude/agents/phase-owner.md` (line 79). For (b), both say every cluster goes to a leaf at the story's effort.

**Files:** `scripts/verify.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/phase-gate.ts`, `scripts/lib/phase-gate.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md`, `docs/meta/test-caches.md`, `.claude/agents/phase-owner.md`.

## Definition of Done

- `npm test`
- `npm run -s test-doc-reads` lists no `not recorded` file
- `npm run verify -- --since main` passes, and fails on a scratch branch that adds a test file with no record
- `npm run verify -- --changed`
