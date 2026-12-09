# Backlog store, core: the SQLite store, its records and commands, the snapshot and the migration's dry run, with nothing using it

**Status:** READY, 2026-12-09, planned by the run queue. **Phase 1 done 2026-12-09** (units R1, S1, G1, M1, the tail W1, and one continuation, M1-B): the records and commands, the store module, the snapshot module and the legacy reader are merged, with the wiring test; what they export is under the [contract](#contract). Phase 2 is next, from its start. Checks at the end of phase 1: `lint:meta-docs` OK; the full verify passed with 0 new errors, but its build stops at the missing `node_modules/.bin/vue-tsc` before the tests (the one baseline error), so a full `npm test` ran after it and passed, 7,242 tests. S1's probe wrote a database from two processes under the git folder and removed it; the folder holds no `backlog` entry. Settled 2026-12-09, all autonomous (*code shape*), each at its recommendation: the engine takes its rules as a value; one command is one transaction and one event; the record nests the lifecycle; an epic's record also holds `created`; a migrated epic priority gets its writer by the same test on the last commit that changed its **Priority:** line (all 15 epics of the live backlog were dated); `gitInput` joins `run-queue-procs.ts` and a refused push is told apart in the snapshot module; the store is at `backlog/store.db` under the git folder, the fallback not taken. Also settled 2026-12-09 (autonomous, *code shape*): the *taken up* command carries its own `at`, the runner's order stamp, where every other time comes from the context; `createStore` and `memoryStore` refuse a dump of another version, so `restore` of an older snapshot in `backlog-store-switch` needs a path through `upgradeStore`; `readLegacy` reads a folder with no git repository or no commit instead of throwing (M1-B, since M2's test runs `migrate` in one); a migrated priority with no time takes the migration's own. *Decided by agent:* none.

**Epic:** `backlog-store.md`, Part 1, the store, its first story (story `backlog-store-core.md`, all of it)

**Related:** [backlog.md](../../meta/procedures/backlog.md), [queues.md](../../meta/procedures/queues.md), [code-layout.md](../../meta/code-layout.md), `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-store.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-standing.ts`, `scripts/backlog.ts`.

**Depends on:** none.

## Implementation plan

The design is `backlog-store.md#part-1-the-store`; this story is the first of its two stories (`backlog-store.md#two-stories`) and its proofs are the list *Of `backlog-store-core`* under `backlog-store.md#proof`. Line numbers were checked against the tree on 2026-12-09.

What the survey found:

- **The live backlog parses.** A probe ran `loadRun` (`run-queue-life.ts` line 197) over all 144 stories of this worktree (99 done, 44 todo, 1 running; 97 state files): every one loads. Status and priority are in the frontmatter, never in the state file. 13 of the 15 epics in `docs/backlog/epics/ready/` have a **Priority:** line; `units.md` and `recall-check-in-runs.md` have none. No cloud record and no `origin/run/*` branch exists. In phase 1, `readLegacy` read the live backlog in 10.7 s: 144 stories and 15 epics, no undated priority, no unparsed story, no run problem, no blocker; story priorities by writer were agent 80, user 33, auditor 13, ui 9, runner-carryover 1, none 8.
- **Git.** `git`, `gitRaw`, `gitInput`, `GitResult` and `GitRun` are in `scripts/lib/run-queue-procs.ts` (about lines 307-376). Tests with a bare remote: `scripts/lib/run-story-deps.test.ts` line 71; the temp repo setup with `core.hooksPath /dev/null`: `scripts/lib/backlog-refill.test.ts` lines 28-42.
- **Checks the new files meet.** A `scripts/lib/*.test.ts` joins `npm test` by glob. Nothing flags a module only its tests import. `@types/node` 26.6.11 has `sqlite.d.ts`, and `node:sqlite` loads on Node 24.21 with no warning. zod is 4.6.7, imported as `import { z } from "zod"`. `lint:unused-results` flags a dropped `GitResult`. `beforeEach` sits inside a `describe`. `.claude/settings.json` has no sandbox key and no hook checks a write path. `scripts/backlog.ts` (614 lines) dispatches on `args.command` in `run(argv, root)` (line 567), with `USAGE` at line 77 and the header comment at lines 1-43.
- **From the story before this one** (`meta-docs-task-resolver`): `node_modules/.bin/vue-tsc` is missing in a run worktree, so the full verify's build stops before its tests and each phase runs a full `npm test` after it. Its conductor had to record the new tests in `scripts/lib/test-doc-reads.json` after each merge, and a `code-cites` finding of `lint:meta-docs` showed only after the merge. Planning took 9 minutes and each phase 12 to 18, for 2 points of the 7-day window in all.
- **From phase 1.** `vue-tsc` is still missing: the full verify prints `PASS` after 3 seconds with one baseline error still open and no test run, so the full `npm test` is the phase's real test run. In its output, shard 2's line reads `1/1 passed` whatever ran: `scripts/engine-diff.test.ts` runs child test runs whose summaries come first in the shard's output. The shard's own count is the last `ℹ tests` line of its part of `tmp/logs/test-last.log`. A unit's worker took 6 to 9 minutes.

Phase 1 wrote the four parts: the records and commands, the store engine, the snapshot, and the reader of today's files. Phase 2 needs all of them: the contract test, the two-process test with the scan test, and `migrate`.

Not in this story: `migrate --write` and `migrate` as the upgrade by hand, the `priority`, `skip-retro`, `show`, `backup`, `restore` and `state-log` commands, the no-store messages, and the procedure pages. They are `backlog-store-switch`'s (`backlog-store.md#two-stories`), and no flag or page names them here.

At the end of each phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### Contract

The shapes phase 1 built to, all landed as written here, and under [what phase 1 landed](#what-phase-1-landed) each export with its signature. A name here may change only in the unit that holds its file, which then reports it under **interfaces**.

```ts
// Declared in scripts/lib/backlog-store.ts (S1). R1 and G1 match these by shape and import nothing from that file.
export type Subject = { kind: "story" | "epic"; id: string }; // a story's id; an epic's file name, with `.md`
export type Records<S, E> = { stories: Record<string, S>; epics: Record<string, E> };
export type Applied<S, E> = { ok: true; records: Records<S, E>; subject: Subject } | { ok: false; refusal: string };
export type StoreRules<S, E, C> = {
  story(id: string, value: unknown): S; // parses one stored record; throws an Error holding zod's issues
  epic(file: string, value: unknown): E;
  apply(records: Records<S, E>, command: C, ctx: { by: string; at: string }): Applied<S, E>; // pure
};
export type StoreEvent<C = unknown> = { seq: number; at: string; by: string; subject: Subject; command: C };
export type StoreDump = { version: number; stories: Record<string, unknown>; epics: Record<string, unknown>; events: StoreEvent[] };
export interface Store<S, E, C> {
  story(id: string): S | null;
  epic(file: string): E | null;
  all(): Records<S, E>;
  apply(command: C, by: string): { ok: true; event: StoreEvent<C> } | { ok: false; refusal: string };
  events(of?: Subject): StoreEvent<C>[];
  dump(): StoreDump;
  close(): void;
}
```

- **The engine** (S1, `scripts/lib/backlog-store.ts`) exports those types and `storePath(cwd)`, `openStore(file, rules, opts?)`, `createStore(file, rules, dump, opts?)`, `memoryStore(rules, dump, opts?)` (`dump` may be `null`), `storeVersion(file)`, `upgradeStore(file, opts?)`, `STORE_VERSION`, and the errors `StoreMissingError`, `StoreVersionError` (with both versions) and `StoreRecordError` (with the record's `Subject`). `opts` holds the clock, `now: () => Date`. It knows nothing of stories: records are JSON it hands to `rules`.
- **One command, one transaction, one event.** `apply` reads every record, calls `rules.apply`, writes the records that changed (a key gone from `records` is deleted) and adds one event row, all inside one `BEGIN IMMEDIATE`. A refusal or a throw writes nothing.
- **The rules** (R1) are the constant `backlogRules` of `scripts/lib/backlog-commands.ts`, an object of that `StoreRules` shape over `StoryRecord`, `EpicRecord` and `Command`. The backlog-wide check is inside its `apply`. `by` is one of `user`, `ui`, `agent`, `runner`, `runner-carryover`, `auditor`, `watcher`.
- **The snapshot** (G1, `scripts/lib/backlog-snapshot.ts`) takes and returns a value of the `StoreDump` shape and files as `Map<string, string>` (path in the tree to text). It imports no store module. Its tree is `version.json`, `stories/<id>.json`, `epics/<file>.json` and `events/<YYYY-MM>.json`, the month taken from each event's `at`. JSON is written with sorted keys, two spaces and a final newline, so equal dumps give equal trees. Its ref is `refs/backlog/state`.
- **Today's files** (M1, `scripts/lib/backlog-legacy.ts`) come back as plain values with no record type: `readLegacy(root)` returns each story's `loadRun` result, its priority as `{ value, by, at }` or `null`, its `skipRetro` and its `created`, each epic's priority and `created`, and what `migrate --write` would refuse on. Times are ISO strings.
- **The real store is never touched.** A unit worktree shares the clone's git folder, so `storePath` in a test would name the user's real store. Every test and probe opens a database in a `mkdtempSync` folder or in memory.

#### What phase 1 landed
<a id="what-phase-1-landed"></a>

No name or shape of the contract changed. Call these exports; do not search `scripts/` for them.

- **`scripts/lib/backlog-store.ts`** (the types above, and):
  - `STORE_VERSION: number` (1, from `scripts/lib/backlog-store-version.json`); `storePath(cwd: string): string`, which is `backlog/store.db` under the folder `git rev-parse --git-common-dir` prints (the probe passed, so no fallback)
  - `openStore<S,E,C>(file: string, rules: StoreRules<S,E,C>, opts?: StoreOptions): Store<S,E,C>`; `createStore<S,E,C>(file, rules, dump: StoreDump, opts?): Store<S,E,C>`; `memoryStore<S,E,C>(rules, dump: StoreDump | null, opts?): Store<S,E,C>`
  - `storeVersion(file: string): number`; `upgradeStore(file: string, opts?: UpgradeOptions): { from: number; to: number }`
  - `type StoreOptions = { now?: () => Date; version?: number }` and `type UpgradeOptions = { steps?: UpgradeSteps; version?: number }`: `version` is the version the code speaks, a test hook, so a test writes a store at another version with it
  - `type UpgradeSteps = Readonly<Record<number, (store: StoreUpgrade) => void>>` (step `n` goes from version `n` to `n + 1`); `type StoreUpgrade = { records(): { stories: Record<string, unknown>; epics: Record<string, unknown> }; put(subject: Subject, value: unknown): void; remove(subject: Subject): void; sql(text: string): void }`
  - `class StoreMissingError` (`.file`), `class StoreVersionError` (`.stored`, `.expected`), `class StoreRecordError` (`.subject`, `.cause`)
  - What it does: `createStore` makes the parent folder, creates the file exclusively, removes it if the fill fails, and returns the store open. `createStore` and `memoryStore` throw `StoreVersionError` when `dump.version` is not the code's version, and check the dump's events for shape and a unique `seq` first. An existing file is opened so that no file is ever created. The busy timeout is 5000 ms. An event's `seq` is `max(seq) + 1` inside the transaction, so an empty store's first event is 1. In `apply`, a record counts as changed when its JSON differs, and each changed record is parsed by `rules` before it is written: a refused one throws `StoreRecordError` and rolls the command back. The module imports `git` from `scripts/lib/run-queue-procs.ts`. Its test file does not import `node:sqlite`.
- **`scripts/lib/backlog-record.ts`:** `WHOS`, `type Who`, `whoSchema`; `priorityValueSchema`, `prioritySchema` (`{ value, by, at }`, `at` a string), `type Priority`; `storyRecordSchema` and `type StoryRecord` (`{ life, priority: Priority | null, skipRetro: boolean, created: string | null, staged: Record<string, Priority> }`, `staged` keyed by story id, a missing key read as `{}`); `epicRecordSchema` and `type EpicRecord` (`{ priority: Priority | null, created: string | null }`); `parseStory(id: string, value: unknown): StoryRecord` and `parseEpic(file: string, value: unknown): EpicRecord`, which throw `Error("story <id>: path: message; …")` or `Error("epic <file>: …")`; `newStoryRecord(at: string): StoryRecord`, `newEpicRecord(at: string): EpicRecord`. `parseStory` also refuses a story that stages its own id or holds for itself, and a done story that stages anything.
- **`scripts/lib/backlog-commands.ts`:** `commandSchema`, `type Command`, `COMMAND_KINDS: readonly Command["kind"][]`, `subjectOf(command: Command): BacklogSubject`, the types `BacklogSubject`, `BacklogRecords` and `BacklogApplied` (the contract's `Subject`, `Records` and `Applied` over the two record types, under local names), `applyCommand(records: BacklogRecords, command: Command, ctx: { by: string; at: string }): BacklogApplied`, and `backlogRules = { story: parseStory, epic: parseEpic, apply: applyCommand }`. A refusal reads `story <id>: <kind> refused: <why>` (or `epic <file>: …`); a value that is not a command, `story <id>: not a command: path: message`; a `ctx.at` that is not an ISO datetime is refused too. The commands, each with `kind` and these fields (`id` is the story's id):

  | `kind` | fields |
  |---|---|
  | `planned` | `id, phases: string[], small: boolean, carryover?: string` |
  | `plan-trimmed` | `id` |
  | `run-started` | `id` |
  | `phase-started` | `id, session?: string` |
  | `phase-ended` | `id, spent: StepCost, cost?: PhaseCost, finished?: string, next: string \| null` |
  | `phase-skipped` | `id, finished: string, next: string \| null` |
  | `finishing` | `id` |
  | `merge-step` | `id, step: MergeStep` |
  | `done` | `id` |
  | `spend-recorded` | `id, spent: StepCost` |
  | `session-added` | `id, session: string` |
  | `refill-recorded` | `id, written: number, auto: number` |
  | `held` | `id, for: string, paths: string[], why: "footprint" \| "overlaps" \| "drift"` |
  | `hold-lifted` | `id` |
  | `stopped` | `id, reason: string, parked?: boolean` |
  | `stop-cleared` | `id` |
  | `taken-up` | `id, at: string` (an ISO datetime, the runner's order stamp; a story that has one keeps it) |
  | `cloud-log-added` | `id, lines: string[], max: number` (at least one line; `max` a positive integer) |
  | `priority-set` | `subject: { kind, id }, value: number \| null` |
  | `priority-staged` | `id, story: string, value: number \| null` (`id` is the story holding the file) |
  | `skip-retro-set` | `id, on: boolean` |
  | `removed` | `subject: { kind, id }` |

  On `phase-ended` and `phase-skipped`, a string `next` starts that phase fresh and `null` leaves the phase as it is. `done` gives each staged id its priority, on its record or on a new one, with the staged `by` and `at`. `priority-set` on an epic with no record makes one with `created` from `ctx.at`; `removed` on a subject with no record is `ok` and changes nothing. `scripts/lib/backlog-commands.test.ts` holds the lifecycle walk B1's contract suite repeats.
- **`scripts/lib/backlog-snapshot.ts`** (and `gitInput(cwd: string, input: string, ...args: string[]): GitResult` in `scripts/lib/run-queue-procs.ts`):
  - `SNAPSHOT_REF = "refs/backlog/state"`; `type SnapshotEvent` and `type SnapshotDump`, the shapes of `StoreEvent` and `StoreDump` under local names, each assignable to the other with no cast
  - `dumpToFiles(dump: SnapshotDump): Map<string, string>`; `filesToDump(files: ReadonlyMap<string, string>): SnapshotDump`
  - `commitSnapshot(repo: string, files: ReadonlyMap<string, string>, message: string, git?: SnapshotGit): SnapshotCommit`, with `type SnapshotCommit = { ok: true; commit: string; made: boolean } | { ok: false; out: string }` (`made` is false for an unchanged tree)
  - `pushSnapshot(repo: string, git?: SnapshotGit): { ok: true } | SnapshotFailure`; `fetchSnapshot(repo: string, git?: SnapshotGit): { ok: true; found: boolean } | SnapshotFailure`; `readSnapshot(repo: string, git?: SnapshotGit): Map<string, string> | null`
  - `type SnapshotFailure = { ok: false; reason: "not-fast-forward" | "other"; out: string }`; `type SnapshotGit = { run: GitRun; input: (cwd: string, input: string, ...args: string[]) => GitResult }`
  - What it does: `version.json` holds `{ "version": N }`; an epic's file is `epics/<name>.md.json`. `filesToDump` sorts events by `seq` and throws on a missing `version.json`, a file that is not JSON, or a path outside the four places; `dumpToFiles` throws on an event whose `at` does not start `YYYY-MM-`. `fetchSnapshot` is never forced, so a clone whose ref is ahead of or apart from `origin`'s gets `not-fast-forward` and keeps its ref. `readSnapshot` throws on a git failure.
- **`scripts/lib/backlog-legacy.ts`:** `readLegacy(root: string): Legacy`, with
  - `type Legacy = { stories: LegacyStory[]; epics: LegacyEpic[]; unparsed: string[]; problems: string[]; undated: LegacySubject[]; blocking: { cloud: string[]; branches: string[] } }`
  - `type LegacyStory = { id: string; folder: string; run: RunResult; priority: LegacyPriority | null; skipRetro: boolean; created: string | null }`; `type LegacyEpic = { file: string; folder: string; priority: LegacyPriority | null; created: string | null }`
  - `type LegacyPriority = { value: number; by: LegacyBy; at: string | null }`; `type LegacyBy = "user" | "ui" | "agent" | "runner-carryover" | "auditor"`; `type LegacySubject = { kind: "story" | "epic"; id: string }`
  - What it does: a priority's `at` is `null` only when its file has no commit, where `created` is `null` too, and it is then in `undated`. In a folder with no git repository, or a repository with no commit, nothing throws: every priority is `{ value, by: "user", at: null }` and in `undated`, and every `created` is `null`. Since a record's priority needs a string `at`, the migration takes a clock and gives such a priority the migration's own time, and still counts it as undated. An epic file in both epic folders is listed once, from `ready/`, with a line in `problems`. `ui` is a commit that is no agent's and whose subject ends `: priority <value> (runner UI)`.
- **`scripts/lib/backlog-legacy-fixture.ts`:** `legacyFixture(): LegacyFixture`, whose caller removes `root`, with `type LegacyFixture = { root: string; stories: Record<string, FixtureStory>; epics: Record<string, { folder: string; priority: FixturePriority | null; created: string }>; misfit: { id: string; file: string }; blocking: { cloud: string[]; branches: string[] } }`, `type FixtureStory = { folder: string; status: string; priority: FixturePriority | null; skipRetro: boolean; created: string }` and `type FixturePriority = { value: number; by: string; at: string }`. Its commits are a day apart, at `2026-01-<day>T10:00:00.000Z`.
- **`scripts/lib/backlog-store-wiring.test.ts`** shows the three modules used together: a `memoryStore(backlogRules, null, { now })`, commands applied, and `dump()` through `dumpToFiles` and `filesToDump` into a second store.

### Phases

- **Phase 2, the proofs and `migrate`.** Units: B1, B2, M2. Then the steps in [after phase 2](#after-phase-2).
  - Ownership: B1 holds the contract suite, its test, the snapshot round-trip test and, for a defect its cases show, R1's two modules; B2 holds the child script, the two-process test, the scan test and, for a defect, the store module; M2 holds `backlog-migrate.ts`, its test, and `scripts/backlog.ts` with its test. No file sits on two lists. Each unit reads only what phase 1 merged; the scan test names the other units' files by path and needs none of them to exist.

### Units

**B1 The contract test, and a snapshot of a real store** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/code-layout.md` (*Test hooks*); the [contract](#contract).
(1) The contract suite, per the first two proofs of *Of `backlog-store-core`* under `backlog-store.md#proof`. `scripts/lib/backlog-store-contract.ts` exports one function that takes an implementation's name and a function making a fresh `Store` over `backlogRules`, and registers the cases with `node:test`, so the branch-file store of the epic's Part 2 can run the same cases. `scripts/lib/backlog-store-contract.test.ts` runs it on a database file in a `mkdtempSync` folder and in memory. Cases, all through real commands: the lifecycle walk of R1's test lands, one event per command, and one phase adds exactly two events; a refused command (a wrong status) leaves `all()` and the event count as they were; a command that breaks a backlog-wide rule (a loop of holds, a shared `takenUp`) is refused; a priority set by each of the seven writers is read back with its `by`, on a story and on an epic, and its event names the writer; a story with no record gets one at its first write; `events(of)` returns one story's commands in order. For the file store only: a database created with lenient rules that holds a `planned` story with no `phases` is refused by `openStore(file, backlogRules)` or by its first read, and the error names the story.
(2) The snapshot round trip, `scripts/lib/backlog-store-snapshot.test.ts`, per the fourth proof: in a temp repo with a bare remote, a file store with several stories, an epic and events in it is dumped, committed with `commitSnapshot` and pushed; a second clone fetches, reads, and `createStore` builds a database from it whose `all()` and `events()` are deep-equal to the first's; one more command, a second snapshot, and the push is a fast-forward. Run `npm test -- scripts/lib/backlog-store-contract.test.ts scripts/lib/backlog-store-snapshot.test.ts`. A defect these cases show in R1's modules you fix there, with its test; one in the store or the snapshot module you report under **left** with the failing case.
**May edit:** `scripts/lib/backlog-store-contract.ts`, `scripts/lib/backlog-store-contract.test.ts`, `scripts/lib/backlog-store-snapshot.test.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/backlog-commands.test.ts`, `scripts/lib/backlog-record.ts`, `scripts/lib/backlog-record.test.ts`.

**B2 Two processes, and the scan test** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/code-layout.md` (*Test hooks*); the [contract](#contract).
(1) Two writers, per the first proof of *Of `backlog-store-core`* under `backlog-store.md#proof`. `scripts/lib/backlog-store-child.ts` is a script the test runs as a child: it opens the database file its arguments name with `openStore(file, backlogRules)`, waits for a go line on stdin, applies the commands its arguments describe, and prints one line per result. `scripts/lib/backlog-store-procs.test.ts` creates a store in a `mkdtempSync` folder, starts two children with `spawn(process.execPath, ["--import", "tsx", …])` (as `spawnHeld` does, `scripts/lib/heavy-lock.test.ts` lines 70-100: wait on output lines, never on a fixed sleep; kill what is left in an `after`), and checks: each child applying twenty commands to stories of its own, all forty land, with forty events whose `seq` values are distinct and unbroken; with one child holding story `a` for `b` and the other holding `b` for `a`, exactly one is refused, whichever it is, and the store holds no loop; the same for a shared `takenUp`. Run the test five times in a row before reporting, and report its time. A defect it shows in the store module (a busy error, a lost write) you fix there, with a case in `scripts/lib/backlog-store.test.ts`.
(2) The scan test, `scripts/lib/backlog-store-scan.test.ts`, per the sixth proof: walk `scripts/` recursively over `.ts` and `.mjs` files (skip `node_modules`; `src/interpret/standing.test.ts` lines 59-70 show a walk, `importsOf` in `src/realize/meaning.test.ts` line 122 an import parser) and fail, listing each file, when `node:sqlite` is imported or required anywhere but `scripts/lib/backlog-store.ts`, and when `backlog-store.ts` is imported by a file that is not the store's own test code or the migration: allowed are the files beside it whose name starts with *backlog-store-* (the contract suite, the child script and the store's other tests), `scripts/lib/backlog-store.test.ts`, and `scripts/lib/backlog-migrate.ts` with `scripts/lib/backlog-migrate.test.ts`. Add one case that feeds the checker a made-up file list and expects each of the two findings. Run `npm test -- scripts/lib/backlog-store-procs.test.ts scripts/lib/backlog-store-scan.test.ts`.
**May edit:** `scripts/lib/backlog-store-child.ts`, `scripts/lib/backlog-store-procs.test.ts`, `scripts/lib/backlog-store-scan.test.ts`, `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store.test.ts`.

**M2 `npm run backlog -- migrate`, the dry run** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/code-layout.md` (*Script output*, *Test hooks*); the [contract](#contract).
(1) `scripts/lib/backlog-migrate.ts`, per `backlog-store.md#migration` without `--write`: a function that takes a root, calls `readLegacy` (`scripts/lib/backlog-legacy.ts`), turns each story and epic into a record (the life `loadRun` gave, the priority with its `by` and `at`, `skipRetro`, `created`), parses each with `backlogRules`, builds the store with `memoryStore(backlogRules, dump)` and never a file, and returns the store, the report's lines and an exit code. An epic with no priority gets no record; a story always gets one. The report, short and one fact per line: stories by status and by folder; state files read; priorities by writer, and those undated; stories with `skipRetro`; epics with and without a priority; `created` filled and missing; each value it could not carry over, as `file: issue` (a story `loadRun` refused, a record the rules refused, an unparsed file); what `migrate --write` would refuse on (cloud records, `origin/run/*` branches); and a last line saying that no database was written and no file changed. The exit code is 1 when a value could not be carried over, else 0. Test in `scripts/lib/backlog-migrate.test.ts` on the fixture of `scripts/lib/backlog-legacy-fixture.ts`: the store holds every value the fixture names (status, phases and `spent` of the state files, each priority with its `by`, `skipRetro`, `created`, the epic's priority), the epic without a line has no record, a story whose state file does not fit its status is listed and makes the code 1, and after the run `git status --porcelain` is empty and no file under the root has changed (compare a listing of paths, sizes and mtimes).
(2) The command, in `scripts/backlog.ts`: `migrate` in the header comment (lines 1-43), `USAGE` (line 77), `BacklogArgs` (line 88), `parseArgs` (line 119) and the switch of `run` (line 567), printing the report and returning its code. It takes no flag in this story: `--write` is an unknown flag, exit 2. In `scripts/backlog.test.ts` add a case for `migrate` on its temp checkout (no git repo: every priority is undated, and the command still exits 0) and one for `migrate --write` exiting 2. Then run `npm run -s backlog -- migrate` in your worktree, on the live backlog, with `git status --porcelain` before and after, and put its output in your report. Run `npm test -- scripts/lib/backlog-migrate.test.ts scripts/backlog.test.ts`.
**May edit:** `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-migrate.test.ts`, `scripts/backlog.ts`, `scripts/backlog.test.ts`.

### After phase 2

1. Merge the wave. A unit that reported a defect under **left** in a module another unit held gets one continuation, briefed with the failing case.
2. `npm run test-doc-reads -- --write` with the phase's new and changed test files, and `npm run -s lint:meta-docs` prints `OK`.
3. The story's proofs, each named in the phase report: `npm test -- scripts/lib/backlog-store.test.ts scripts/lib/backlog-store-contract.test.ts scripts/lib/backlog-store-procs.test.ts scripts/lib/backlog-store-snapshot.test.ts scripts/lib/backlog-snapshot.test.ts scripts/lib/backlog-store-scan.test.ts scripts/lib/backlog-migrate.test.ts scripts/lib/backlog-commands.test.ts scripts/lib/backlog-record.test.ts scripts/backlog.test.ts` passes; then, on the live backlog, `git status --porcelain` saved, `npm run -s backlog -- migrate`, `git status --porcelain` again equal, and no `backlog` entry in the folder `git rev-parse --git-common-dir` prints. Put the command's output in the phase report: `backlog-store-switch` starts from its counts.
4. One full `npm run verify -- --allow-generate` against the phase's baseline, with no `npm test` before it: the final check, and the proof *`npm run verify -- --changed` passes*. If `vue-tsc` is still missing, run a full `npm test` as well and report the build as blocked by it. After the full `npm test`, run `npm run test-times -- --write` and commit `scripts/lib/test-times.tsv` when it gained a row for a new test file.
5. Land the plan: its clause on the Status line of `backlog-store.md`, with each *Decided by agent* entry.

### Rule digest (pasted into every brief)

> - The design is `backlog-store.md`, Part 1, and this story is its first: the store built and tested, with nothing using it. Change no behaviour. No loop, CLI or runner UI code reads or writes the store, and the story files, the state files and their readers and writers stay as they are; the one new command is `migrate`, which writes nothing.
> - Keep to the plan's contract: the shapes, the file names, who imports what. `node:sqlite` and SQL appear only in `scripts/lib/backlog-store.ts`. The snapshot module and the legacy reader import no store module.
> - Never open, create or delete the real store, `backlog/store.db` under the folder `git rev-parse --git-common-dir` prints: your worktree shares that folder with the user's clone. Tests and probes use a `mkdtempSync` folder or an in-memory database, and remove what they make.
> - Reuse, do not rewrite: the transitions, `lifeSchema` and `backlogProblems` (`scripts/lib/run-queue-life.ts`), `git` and `GitResult` (`scripts/lib/run-queue-procs.ts`), `loadBacklog`, `epicPriority` and `firstCommit` (`scripts/lib/backlog.ts`), `aiCommit` (`scripts/lib/backlog-refine.ts`), `setsPriorityByRule` (`scripts/lib/backlog-standing.ts`). Add no dependency: `node:sqlite` and `zod` (`import { z } from "zod"`) are there.
> - Read every `GitResult`: `npm run -s lint:unused-results` fails on a dropped one. A discard on purpose is `void git(…)` with a comment on the line above.
> - Comments say what the code does in their own words. Cite no epic, story or plan from code, and a meta page only by a page and an id that exist: `npm run -s lint:meta-docs` checks cites in code.
> - Tests: `node:test` with `node:assert/strict`; `beforeEach` and `afterEach` only inside a `describe`; a temp git repo sets `user.name`, `user.email`, `commit.gpgsign false` and `core.hooksPath /dev/null`; a child process is waited on by its output, never by a sleep. Do not edit `scripts/lib/test-doc-reads.json`: the conductor records the new tests after the merge.
> - A source file stays under 1,500 lines, and near 800 where it can. JSON under `scripts/lib/` is read with `readFileSync`, not imported.
> - Workers never edit `AGENTS.md` or a file under `.claude/`: report each change there as exact old and new text.
> - Never run `git stash`: every checkout and worktree shares the stash stack. To set changes aside, copy the files under `tmp/scratch/`.
> - Read slices: `npm run -s outline -- <file>` first (on a `.ts` file it lists declarations), then the line ranges your item names. Grep with `-l` or `-c` first. Never paste build output into your context.
> - Scripts and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`); a `.ts` file that imports `src/` or `scripts/` runs with `npx --no-install tsx` and relative imports. No prettier: match the code around you by hand.
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds (a line number that moved is not one: find the text); skipping would leave the tree broken; or enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 200 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (every export added or changed, with its signature), **contract** (each name or shape you changed from the plan's contract, old and new, or none), **decisions** (each choice the items left to you, one line), **conductor edits** (exact old and new text, or none), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `docs/` and `data/`, `scripts/run-queue.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/`, `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-store.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/test-doc-reads.json`, `scripts/lib/test-times.tsv`, `package.json`, and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline --reuse`, then `npm run unit-worktree -- add` with the wave's units.
- **Each unit:** `npm run verify -- --changed` and `npm test -- FILE` for each test file its items name, before its commit.
- **After the merge:** the steps in [after phase 2](#after-phase-2). The full verify of phase 2 is the final check. No engine item, so no `engine-diff`; no doc example, so no round trip; no grammar prose, so no style tail.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. Phase 2: three unit commits, the test records (with the times file when it changed), and the landing (the plan and its run state removed, the epic's Status line). Messages start `backlog-store-core B1:` and so on (`backlog-store-core phase 2:` for the conductor's own), then the co-author line.

## Open decisions

- **Autonomous: what the scan test allows** (B2; *code shape*). The epic's proof allows the store module to its tests and `migrate`. The contract suite and the child script are files of those tests, not test files by name. **Recommendation:** (high) allow the files beside the store module whose name starts with *backlog-store-*, the store's own test, and the two migrate files, and nothing else; the snapshot module and the legacy reader stay outside the list, so they cannot import the store.
