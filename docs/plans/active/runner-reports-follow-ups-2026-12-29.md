# Handoff: runner-reports-follow-ups-2026-12-29

**Status:** IN PROGRESS (2027-01-01, phase 1 done: C1, C2 and C3 are built)

**Landable cut:** C2: D3 and D7 hold through it, with the token report's half of D1 and D2

## Work map

Paths after `runner:` are in the runner's repository, in this story's worktree of it. The runner's worktree is `~/.local/state/story-runner/worktrees/ageben-runner-reports-follow-ups-2026-12-29`.

- D1 (Part 1, each item fixed or dropped): C5, open; what C1, C2 and C3 had is built.
- D2 (Part 1, a test for each fix): C5, open; what C1, C2 and C3 had is built.
- D3 (`npm test -- scripts/lib/cluster-size.test.ts`): C3, holds.
- D4 (Part 2, each item fixed or dropped): C5 and C4, open; C3 built the item on a story's `areas`.
- D5 (Part 2, a test for each fix of code): C5, open; C3's part is built.
- D6 (every verdict of `224c69525` in the runner's ledger): C4, open.
- D7 (`npm test -- scripts/backlog-data.test.ts`): C3, holds.
- D8 (the runner's `npm run check`): C4, open; it passed at C2.
- D9 (`npm test`): C4, open.
- D10 (`npm run verify -- --changed`): C4, open.

Clusters:

- C1 (D1, D2), the report's flags and its cloud record: landable, built.
- C2 (D1, D2), the cluster growth and the file closure: landable, built.
- C3 (D1, D2, D3, D4, D5, D7), this repo's half of the sizes and the areas: landable, built.
- C5 (D1, D2, D4, D5), the runner's half of the sizes, and the backlog's tools: landable.
- C4 (D4, D6, D8, D9, D10), the ledger and the landing: landable.

## Done items that hold

- D3: `npm test -- scripts/lib/cluster-size.test.ts` passes (phase 1).
- D7: `npm test -- scripts/backlog-data.test.ts` passes (phase 1).

## Closed files

- `scripts/lib/cluster-size.ts`
- `scripts/lib/cluster-size.test.ts`
- `scripts/lib/backlog-areas-check.ts`
- `scripts/lib/backlog-areas-check.test.ts`
- `scripts/backlog-data.test.ts`
- `scripts/lib/test-shard-line.ts`
- `scripts/lib/test-shard-line.test.ts`
- `scripts/test.mjs`
- `scripts/outline.ts`
- `.runner/rules/backlog.md`
- `runner:src/lib/token-report-parse.ts`, `runner:src/lib/token-report-parse.test.ts`
- `runner:src/lib/token-report-story.ts`, `runner:src/lib/token-report-story.test.ts`, `runner:src/lib/git-scenes/token-report-story.ts`
- `runner:src/lib/token-report-retro.ts`, `runner:src/lib/token-report-retro.test.ts`
- `runner:src/lib/token-report-clusters.ts`, `runner:src/lib/token-report-clusters.test.ts`, `runner:src/lib/git-scenes/token-report-clusters.ts`
- `runner:src/lib/token-report-closure.ts`, `runner:src/lib/token-report-closure.test.ts`, `runner:src/lib/git-scenes/token-report-closure.ts`
- `runner:src/lib/handoff-check.ts`, `runner:src/lib/handoff-check.test.ts`, `runner:src/lib/handoff-progress.ts`
- `runner:src/lib/ledger-probe.ts`, `runner:src/lib/runner-worktree.ts`, `runner:src/lib/backlog-store-for.ts`
- `runner:src/lib/strip-types.mjs`, `runner:src/hooks/launch.test.ts`, `runner:src/token-report.mjs`
- `runner:src/setup.ts`, `runner:src/lib/runner-setup.ts`, `runner:src/lib/own-install-mark.ts`, `runner:src/lib/own-install-mark.test.ts`, `runner:docs/backlog.md`
- `runner:agents/phase-owner.md`, `runner:docs/conducting.md`

## Clusters left

1. C5, the runner's half of the sizes and the backlog's tools (D1, D2, D4, D5).
   - `runner:src/lib/cluster-size.ts:80` (`clusterMain`), which exits at the first path that is no file, with `runner:src/lib/cluster-size.test.ts`: make the change of C3 there too (**Facts**).
   - `runner:src/lib/backlog-standing.ts:176-181` (`itemKey`): leave out the leading `../` of a link's target. Test in `runner:src/lib/backlog-standing.test.ts`.
   - `runner:src/lib/backlog-doctor.ts:135-155` (`underWay`): it joins the worktree's path to `ctx.root`. `mainRoot(ctx)` (`:309`) gives the main checkout, and `claimRun` (`:319`) uses it already. Its `fix:` lines are relative to the same root. Test in `runner:src/lib/backlog-doctor.test.ts`.
2. C4, the ledger and the landing (D4, D6, D8, D9, D10).
   - `runner:docs/optimization-ledger.md`: 60 verdicts to add, by one script, and `RUN-276` back to `trial`. See **Facts**.
   - Then the runner's `npm run check` in its worktree, `npm run rehearse -- STORY` here, and here the full `verify`.

## Open files

None.

## Facts

- C3's change, for the same one in the runner's copy: `export function clusterReport(args: readonly string[], tokensOf: (s: string) => number): { lines: string[]; wrong: string[] }` holds what `clusterMain` did, with a line in `wrong` for each argument that is no file in place of the exit, and no `lines` when none is a file. `clusterMain` prints both, `wrong` on stderr, and sets `process.exitCode = 1` when `wrong` has a line.
- `npm test` prints each line of a test that starts with `TEST_WARNING` (`warning: test data: `, `scripts/lib/test-shard-line.ts`). `areaWarnings` in `scripts/lib/backlog-areas-check.ts` makes the lines on a story's areas.
- The pin is `529abe9`, which both branches start from. The update that failed on 2026-12-30 is fixed there, so its follow-up is taken out.
- The run worktree has an install of its own, a copy of the runner's worktree as it stood at the last install. After an edit there, `npm run rehearse -- --install` here makes it anew; when that install is broken, `/workspaces/clarity-language/.runner/node_modules/.bin/story-runner rehearse --install` does.
- The merge moves no pin, so what the story changes in this repo has to pass on the version before the change too. `.claude/agents/phase-owner.md` is not written anew here for the same reason: the update does it, and `npm run setup` in this worktree writes and checks the pinned version's.
- No rehearsal has run yet: `npm run rehearse -- STORY` needs a ready story, and at the end of phase 1 `npm run -s backlog -- ready` said that none is. What C1 and C2 changed was tried on the runs the items quote, with `npm run -s token-report -- --story <id> --retro` here and in the main checkout. That report takes 5 to 7 minutes for a story of `follow-ups.md`, before the change too, so give it a Bash timeout of 600000 ms.
- The doctor's fault shows from this worktree: `npm run -s backlog -- doctor` says that the worktrees of the stories under way are missing, and they are there.
- The verdicts: `224c69525` wrote 142 in `docs/meta/optimization-ledger.md`. 82 are still there, and 60 are in neither ledger. Each of the 60 has a `RUN-NNN` of its number in the runner's ledger. The numbers: 026 027 038 051 060 062 065 071 074 075 081 083 084 085 093 094 095 096 097 098 101 103 104 110 111 112 119 121 123 132 150 151 152 196 197 198 206 209 214 242 247 248 250 251 253 259 262 268 269 273 274 276 279 280 285 287 288 289 298 300. `tmp/scratch/lost-verdicts.mts` of this worktree finds them, with the runner's folder as its argument.
- One test file of the runner runs with `npm test -- src/<file>` in its worktree, and a scene is recorded with `npm run record-git -- <module>`. A bare `tsx --test` there fails on paths. Its page lint refuses a path of `src/` in a page, and wants `runner/src/`.
- A scene that holds a second repository inside its root lists that one's `.git` under `ignore`: its recording would hold the committer's name and address.

## Decisions settled

- **How a handoff names a file of the runner's repository** (autonomous): after `runner:`, in the same backticks. The project and the runner both have `docs/`, `package.json` and more, so a path alone does not say whose it is.
- **A span that edited a file larger than a phase's context** (autonomous): it stays out of the mean, and its line names the file. An edit by a script doesn't say which lines it touched, so they can't be counted.
