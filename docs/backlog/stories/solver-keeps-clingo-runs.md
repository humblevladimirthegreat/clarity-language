---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ],
  "kind": "ledger",
  "audit": "review",
  "opportunity": "solver-change-asks-every-question"
}
---
A story of standing epic `optimization.md` (kind `ledger`, audit `review`), from the 2026-12-26 refill (scout S3; ledger opportunity `solver-change-asks-every-question`): `npm run solver-laws` keeps Clingo's raw results on disk, keyed by the program, so a change to the solver runs Clingo again only for the programs that it changes. What the laws find, and what the command prints, stays the same.

Effort is `xhigh` because a record that answers for a changed program would hide a broken law, and no other check would show it.

## The change

`solverKey` (`scripts/lib/truth-check-run.ts:27`) hashes all the code that the solver's answers are built from, so any edit to the solver empties the kept answers. That key stays. This adds a second record below it, of single Clingo calls. The ledger sketches a key per *answer*, which would have to name the code that reads the models. A record per *call* is safer, since that code always runs.

1. **The place.** In `src/interpret/solve-clingo.ts`, `call` (line 61) looks in the map `solved`, then runs `solve`. Between the two, add a store that the caller may set, as `keepSolved` sets the map's size: a `get` and a `set` by key. With none set nothing changes. Keep only `ok` results, as the map does, and hand out copies, as it does. The file is in the browser bundle, so it imports no `node:*`: the store comes in from the script.
2. **The key** is a hash of `call`'s present key (models, arguments and program) and the installed `clingo-wasm` version.
3. **The forks** do the asking (`answerShare` and the message handler, `scripts/lib/truth-check-shard.ts:36` and `:100`). Each sets the store before it asks, and sends back the calls it used with its replies. With `--jobs 1` the parent asks, so `scripts/solver-laws.ts` sets the store itself.
4. **The record** must outlive a run worktree, or a story's first run finds nothing: file it in the clone's shared store (`readSharedRecord` and `fileSharedRecord`, `scripts/lib/shared-store.ts:42` and `:56`). A full run replaces the record with the calls it used, so it does not grow. A run with `--sentences` or `--law` reads it and writes nothing.
5. **Its size.** Scaled up from a sample, a full laws run holds about 118 MB of JSON, 7 MB gzipped. File it gzipped, split by the statement each call was made for. The parent reads it and gives each fork only its own statements' calls. `fileSharedRecord` writes plain JSON, so it needs a gzip variant or a string field.
6. **`--no-cache`** skips this record too, and still writes it. Pass it in `solverLaws` (`scripts/lib/full-check-output.ts:127`), so that `npm run full-check` still runs Clingo on everything.
7. The kept answers and the printed counts (`N asked and M kept`) stay as they are: they count questions, not Clingo calls.
8. Leave the truth check alone. Its everyday run draws other questions after each solver change (`drawOf`), so it would gain less. Measure it on two solver commits and put the figures in the report.

**For the review:** this comes close to *removing or weakening a check*. The laws would take a stored Clingo result in place of a new run, though they still ask every question and read every model with the current code. Step 6 keeps one check that uses no record.

**Files:** `src/interpret/solve-clingo.ts` and its test, `scripts/lib/truth-check-shard.ts`, `scripts/solver-laws.ts`, `scripts/lib/shared-store.ts`, `scripts/lib/full-check-output.ts`, a new module and test under `scripts/lib/` for the record, `docs/meta/solver.md` (*When to run it*, *The laws*).

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-25/S3.md`, `## solver-keeps-clingo-runs`.

- The ledger (`docs/meta/optimization-ledger.md`): 6 to 15 critical-path minutes per run that changes the solver, 5 retros, about 56 minutes in all.
- Each of the 7 full laws runs of 2026-12-26 asked about 127,700 questions and kept none. They took 276 to 402 s, 341 s on average.
- 1,537 questions of the laws, every 72nd statement, were asked before and after each of 9 solver commits. Of the Clingo calls, 92.0 to 100.0% had the same program, model count and arguments on both sides. From one of these commits to the next, with the commits between, it was 89.7 to 99.8%. No question with the same programs got another reply.
- Clingo takes 62 to 69% of the asking time in one process. Reading the log and building the program is the rest, and still runs.
- **Gain (estimate):** about 2.5 of the 5.7 minutes of a full laws run. The sample ran in one process, and the real run uses 9.

## Definition of Done

- With a change to the solver that alters some programs, made for the proof and undone after, `npm run solver-laws -- --jobs 9` with the record and again with `--no-cache` give the same `tmp/logs/solver-laws.txt`, the same `tmp/cache/solver-laws.json` and the same printed counts, apart from the seconds.
- The commit message names the times of that pair. When the record saves under a minute, the story lands no code and reports the figures.
- `npm test -- src/interpret/solve-clingo.test.ts` passes, with new cases: a stored call is not run again; one with another program, model count, argument or version is; a failed call is not stored; a caller that changes a result does not change the record.
- The new module's test shows that a full run replaces the record, a run on some sentences leaves it, and a record that does not parse counts as none.
- `npm run solver-laws -- --help` and `docs/meta/solver.md` say what is kept, and that `full-check` uses none of it.
- `npm run engine-diff -- --diff` reports no difference, and `npm run round-trip -- --check` no change.
- `npm run verify` passes.
