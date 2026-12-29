/**
 * `migrate --write` as the backlog CLI and the runner run it: the views it compares before and after the move
 * (`migrationViews`) and the move with those views (`migrateToStore`).
 */
import { join, relative } from "node:path";
import { REPO_ROOT } from "./repo-paths.ts";
import { nextLines, queueLines } from "./backlog-views.ts";
import { LEDGER_PATH } from "../optimization-ledger.ts";
import { type MigrateWriteOptions, type MigrateOutcome, migrateWrite } from "./backlog-migrate.ts";
import { refineReport } from "./backlog-refine.ts";
import { storeFor } from "./backlog-store-for.ts";
import { loadBacklog } from "./backlog.ts";
import { checkoutAt } from "./checkouts.ts";
import { type GitRun, git as realGit } from "./git-run.ts";
import { statusLines } from "./run-queue-status.ts";
import { runnerStatus, runnerLine } from "./runner-status.ts";

/**
 * What `migrate --write` compares before and after: the lines of `next --explain`, `next --count 10`, `refine` and the
 * runner's `--status` for the checkout at `root`, read through its store with `at` as the clock. The status is the
 * backlog's lines and the runner's line without the machine load and the machine's other runners, which other processes write meanwhile. Throws
 * the store's error when a record does not parse. A `git` that is not the real one also runs the status's own git,
 * which with the real one keeps each reader's default.
 */
export function migrationViews(path: string, at: Date, env: NodeJS.ProcessEnv = process.env, git: GitRun = realGit): Record<string, string[]> {
  const root = checkoutAt(path);
  storeFor(root, { git }).all();
  const backlog = loadBacklog(root, new Date());
  const status = runnerStatus(root, env, process.ppid, { backlog, claims: { git }, ...(git === realGit ? {} : { git }) });
  return {
    "next --explain": nextLines(backlog, true),
    "next --count 10": queueLines(backlog, { explain: false, count: 10, slots: false, parallel: null }),
    refine: refineReport(backlog, join(root, relative(REPO_ROOT, LEDGER_PATH)), git),
    "the runner's --status": [...statusLines(backlog, join(root, relative(REPO_ROOT, LEDGER_PATH))), ...runnerLine({ ...status, load: null, otherRunners: [] }, at).split("\n")],
  };
}

/**
 * `migrate --write` on the checkout at `root` (`migrateWrite`), comparing the views of {@link migrationViews}, read with
 * `opts.git` and `opts.env` (this process's when absent).
 */
export function migrateToStore(root: string, opts: Omit<MigrateWriteOptions, "views"> & { views?: MigrateWriteOptions["views"]; env?: NodeJS.ProcessEnv } = {}): MigrateOutcome {
  const { env = process.env, ...rest } = opts;
  return migrateWrite(checkoutAt(root), { views: (checkout, at) => migrationViews(checkout, at, env, rest.git ?? realGit), ...rest });
}
