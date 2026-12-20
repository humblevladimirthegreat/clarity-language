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
   **User decision (2026-12-20):** (b), with the record keyed by the engine-inputs key of the fork commit (as `engine-diff` keys its base record by `treeInputsKey`), not by the commit: the runner rebases between phases, so the fork commit moves at each rebase and a commit key would almost never be found again, while most commits on `main` leave the engine inputs unchanged.
2. **The merger after a rebase that touched the engine.** (a) Rerun `round-trip -- --lower` and `--variants --check` after every such rebase, as the idea sketches; (b) compare the branch's ratchet keys with decision 1's fork-point record, naming each key the record holds as "inherited from main"; (c) neither. (a) adds a slow check to each such merge; (b) adds a comparison only. **Recommended:** (b), medium: with the record saved, the merger needs a comparison, not a second run.
   **User decision (2026-12-20):** none of the three as written: `verify` makes the comparison, not the merger. The run merger starts only when a plain rebase conflicts, so a step in `conducting.md#rebasing-onto-main` would miss most rebases that bring in engine commits; and (b) still needs the branch's keys after the rebase, which the next phase's baseline build already computes in its `round-trip variants` job. `verify` checks the variant ratchet's new keys against decision 1's fork-point record and names each key the record holds as inherited from `main`, so every rebase is covered, with a conflict or without, and no merger step is added.
3. **OPT-104, the gate's failures that `main` has too.** (a) Promote it with the wider probe `report /gate fix/i` and a step that, when the failures are only in files the branch did not change, rebases onto `main` and reruns those files before any fix session; (b) promote it as written; (c) keep it dormant. Its **Harm:** line is a gate that passes a failure the story caused because the same file fails on `main` for another reason; the rerun step narrows that. **Recommended:** (a), medium: two retros show the cost, and the probe as written cannot see the wording runs use.
   **User decision (2026-12-20):** (a), changed: build OPT-104 as its own sketch had it, since it was never applied (the ledger's **Applied:** commit `88b6295bc` holds only the tips file). When the full `npm test` fails, `phaseGate` reruns the failing files once on the branch and drops the failures that pass, then reruns the rest on a detached checkout of `main`, with no rebase of the run branch, and drops each failing test that also fails there, matched by test (the lines of `testFailureLines`), not by file, with no condition on which files the branch changed. The gate logs one fixed line for each failure it drops, and OPT-104's probe matches that line, not a report's wording.
4. **Where the test doc-reads record is kept current.** (a) The run queue's merge step runs `test-doc-reads -- --write` on each changed test with no record (runner machinery); (b) the phase owner's end of phase, a step in `conducting.md`, before the full verify; (c) a check that fails a story whose changed tests lack a record; (b) and (c) go together. `docs/meta/test-caches.md#result-cache` already says "Record each test you add or edit", with no check behind it. **Recommended:** (b) with (c) as its check, medium: the story that changes a test records it where its owner already runs tests, and the runner stays as it is. Recording the 67 files once needs no decision and is step 4 of the change.
   **User decision (2026-12-20):** (b) with (c) as its check, as recommended.
5. **An owner under the driver and its own clusters.** (a) When it starts leaves, it starts its own longer clusters as one more leaf in the same message, within the leaf cap, keeping only work that waits on the leaves' results; (b) every cluster goes to a leaf at the story's effort, and the owner only merges, runs the generators and checks; (c) neither. (b) adds a leaf's start and context per phase and raises the workers a phase runs at once; (a) adds fewer. **Recommended:** (a), medium: it takes most of the measured critical-path minutes with the fewest extra workers, and (b) can follow if later retros still see the owner's cluster on the critical path.
   **User decision (2026-12-20):** (a), with the owner also keeping work that needs its own context (settling a decision, the approach check), not only work that waits on the leaves' results.

**The change.** Written for the user's picks (2026-12-20).

1. **The fork-point record** (decision 1). In `scripts/verify.ts` (the baseline code near line 149), add a way to read the variant ratchet's failing keys at the branch's fork from `main`: look them up in the clone's shared store (`scripts/lib/shared-store.ts`) by the fork commit's engine-inputs key (`treeInputsKey`), else run `npm run round-trip -- --variants --check` once on a detached checkout of the fork commit, under the heavy slot as `engine-diff --diff` computes its base, and file the keys under that key. Model the lookup, the store and its `keep` on `engine-diff`'s base record (`scripts/engine-diff.ts`, `scripts/lib/engine-diff-base.ts`). Tests: a second lookup for another commit with the same inputs key finds the record without a run.
2. **Inherited keys in verify** (decision 2). Where `verify` reports the `round-trip variants` job's new keys (with `--since` and against a phase baseline), it reads decision 1's record for the branch's fork from `main` and lists each new key the record holds apart, as inherited from `main`, so it does not count as the branch's own new error; the keys the record lacks stay new errors. The record is read only when the job has a new key, so a run with none pays nothing. Say so in `conducting.md#quiet-verification` in one sentence (a key verify names as inherited is `main`'s: name it in the report and leave it), and nothing in `conducting.md#rebasing-onto-main`. Tests in `scripts/verify.test.ts` for both kinds of key.
3. **OPT-104** (decision 3). In `phaseGate` (`scripts/lib/run-queue-phases.ts`, line 474), when the full `npm test` fails: rerun the files `testFailureLines` names once on the branch and drop each failing test that passes; rerun the files left on a detached checkout of `main` (no rebase of the run branch) and drop each failing test that also fails there, matched by its failure line, not by its file. Log one fixed line per dropped test (`run-queue: <id>: <test> also fails on main; not the branch's`, or `… passed on a rerun`), and start a fix session only for the failures left. `testIssue` (`scripts/lib/phase-gate.ts`, line 83) names the dropped ones apart. In `docs/meta/optimization-ledger.md`, OPT-104 (from line 4210) gets this story's commit on **Applied:**, its **Change:** as built, its **Probe:** matching the logged line, and status `trial` with `npm run -s optimization-ledger -- --set`, then `--check`. Tests in `scripts/lib/phase-gate.test.ts`: a failure on both sides is dropped, a failure only on the branch is kept, and a second test failing in a file that also fails on `main` is kept.
4. **The doc-reads record** (decision 4). Run `npm run -s test-doc-reads`, then `npm run test-doc-reads -- --write` on every file it lists as `not recorded`, committed alone. Add to `conducting.md`'s end of phase (*The handoff*, step 1) that the owner runs `test-doc-reads -- --write` on each test file the branch changed, and make `npm run verify -- --since main` fail on a changed test file with no current record, naming the `--write` to run (`scripts/verify.ts`). Say so in `docs/meta/test-caches.md#result-cache`.
5. **The driver owner** (decision 5). In the `conducting.md` paragraph at line 77, add one sentence: an owner under the driver that starts leaves starts its own longer clusters as one more leaf in the same message, within the leaf cap, and keeps only the work that waits on the leaves' results or needs its own context (settling a decision, the approach check). Mirror it in one clause of the *Driver worktree* bullet of `.claude/agents/phase-owner.md` (line 79).

**Files:** `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/shared-store.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/phase-gate.ts`, `scripts/lib/phase-gate.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md`, `docs/meta/test-caches.md`, `.claude/agents/phase-owner.md`.

## Definition of Done

- `npm test`
- `npm run -s test-doc-reads` lists no `not recorded` file
- `npm run verify -- --since main` passes, and fails on a scratch branch that adds a test file with no record
- `scripts/lib/phase-gate.test.ts` covers a failure `main` shares (dropped), one only on the branch (kept), and a new failure in a file that also fails on `main` (kept)
- a test shows the fork-point record found again, with no round-trip run, for another commit with the same engine-inputs key
- `npm run -s optimization-ledger -- --check`
- `npm run verify -- --changed`
