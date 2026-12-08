---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "runner-story-stage"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Tidy the runner UI and its tests: one `RUN_QUEUE_CHILD` constant, the API's body keys and log parameters written in the server's header, a Start that says when the main checkout's `node_modules` is out of step, no unused CSS rule, and the runner's bug tests named by their bug letter.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`runner-ui.md` P2): "`RUN_QUEUE_CHILD` is defined twice, privately in `scripts/run-queue.ts` 1155 and as a local copy in `scripts/lib/runner-launch.ts`; export it from `scripts/lib/runner-lock.ts` beside `QUEUE_RELOAD_ENV` and import it in both."
- 2026-12-06 (retro of `runner-ui.md`): "the runner UI's API is described only by the summary at the top of `scripts/runner-ui.ts` (lines 6 to 9), since the plan's *The API* section went with the plan (P3). The summary names the routes and the `{ ok, message }` answer, but not each control's body keys (`when` for a stop, the run keys for the settings) or the `name` and `from` parameters of `/api/log`, which only the handlers show (lines 58 to 105); write them in that header."
- 2026-12-08 (retro of `runner-hardening-core.md`): "the runner's bug tests (bugs A to Q of `runner-hardening.md`, in `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and the `scripts/lib/run-queue-*.test.ts` files) do not carry their bug's letter in their names, so F3's last worker needed four greps (calls 23 to 26) to check that none was deleted. Put the letter in each test's name (`bug E: …`)."
- 2026-12-08 (`runner-dependency-sync.md` P2): "the runner UI's **Start** and **Resume** (`scripts/lib/runner-launch.ts`) check `launchRefusal` before spawning, but the launch's `npm ci` refusal (`launchSync` in `scripts/run-queue.ts`'s launcher block) comes after the spawn, so the UI says *started, pid N* and the refusal shows only in `tmp/logs/queue/runner.log`. Have `runner-launch.ts` say when `lockDrift(root)` finds the main checkout out of step, so the user knows to look at the log."
- 2026-12-08 (`runner-one-stop.md` P2): "the `.group-label` rule in `scripts/runner-ui/style.css` (line 356) is unused now that the runner UI's stop buttons have no *Stop:* group label; remove it."

**State at the refill (2026-12-08):** `QUEUE_CHILD_ENV = "RUN_QUEUE_CHILD"` is defined in `scripts/run-queue.ts` (line 1312) and `scripts/lib/runner-launch.ts` (line 13). The header of `scripts/runner-ui.ts` (lines 1 to 22) now names the `stop` body's `when`, `reload`'s `on`, and `cloud`'s and `cancel`'s `id` / `again`, but still not the `settings` body's keys (the run keys and `skipRetro`, and the standing `parallel`, handled from about line 155), `priority`'s body (`priority`, about line 177, and the key naming the story or epic), or `/api/log`'s `name` and `from` query parameters (line 239). No test name in the runner's test files carries a bug letter (`grep -rn "bug [A-Q]:" scripts --include='*.test.ts'` finds none); the bugs are lettered in `runner-hardening.md` (in `docs/backlog/done/`, `**A. …**` to `**Q. …**`). `launchRunner` (`scripts/lib/runner-launch.ts` line 28) never calls `lockDrift` (`scripts/lib/node-modules-sync.ts` line 52). `.group-label` (`scripts/runner-ui/style.css` line 356) is used by no `.ts` file under `scripts/`.

**The change.**

1. Export `QUEUE_CHILD_ENV` (value `"RUN_QUEUE_CHILD"`) from `scripts/lib/runner-lock.ts` beside `QUEUE_RELOAD_ENV` (line 49), and import it in `scripts/run-queue.ts` and `scripts/lib/runner-launch.ts` in place of their copies.
2. In the header of `scripts/runner-ui.ts`, add the `settings` body's keys (each run key and `skipRetro`, `parallel`, and what a missing key means), the `priority` body (`{ id, priority }` or the keys the handler reads, `null` clearing it), and `/api/log?name=NAME&from=BYTE` (a name `/api/logs` gives; `from` defaults to 0; a 404 for an unknown name), each read from the handler as it stands. Comment only.
3. In `launchRunner`, after the spawn succeeds, call `lockDrift(root)`; when it reports `stale`, append to the message `; the main checkout's node_modules is out of step with package-lock.json, so the launch runs npm ci first and stops if it fails: see <log>`. Add a case to `scripts/lib/runner-launch.test.ts` with a stale lock (a fake or a temp checkout whose lockfile differs) that shows the note, and one in step that does not.
4. Delete the `.group-label` rule from `scripts/runner-ui/style.css` after `grep -rn "group-label" scripts/` confirms nothing else names it.
5. For each bug A to Q of `runner-hardening.md` (read its lettered paragraphs with `git show main:docs/backlog/done/runner-hardening.md`), find its test or tests in `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and `scripts/lib/run-queue-*.test.ts` (the commits `git log --grep='runner-hardening'` name them) and prefix each name with `bug <letter>: `. A bug with no test is listed in the phase report, not given one here. Names only: no test body changes.

**Files:** `scripts/lib/runner-lock.ts`, `scripts/run-queue.ts`, `scripts/lib/runner-launch.ts`, `scripts/lib/runner-launch.test.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/style.css`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-*.test.ts` (names only).

**Definition of Done:** `grep -rn '"RUN_QUEUE_CHILD"' scripts --include='*.ts'` finds the one definition in `scripts/lib/runner-lock.ts`; `grep -rn "group-label" scripts/` finds nothing; `grep -rhoE "bug [A-Q]:" scripts --include='*.test.ts' | sort -u` lists every letter that has a test; `npm test -- scripts/lib/runner-launch.test.ts scripts/runner-ui.test.ts scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts` passes; `npm run verify -- --changed` passes.
