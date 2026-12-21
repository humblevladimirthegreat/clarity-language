/**
 * The `round-trip variants` job's failing keys at the branch's fork from `main` (`git merge-base HEAD main`), which
 * `verify` names as inherited from `main` when the job has a new key. The keys come from the clone's shared store
 * (VARIANT_FORK_STORE) under the fork commit's engine-inputs key (`treeInputsKey` without PLAN_ONLY_PATHS, as
 * `engine-diff` and `sweep --diff` key their bases), so a rebase onto a `main` whose engine inputs did not change finds
 * them again. On a miss they are computed once: this module, run as a script under a heavy slot (`holdHeavyLock`),
 * makes a snapshot of the fork (`<checkout folder>.variants.baseline` under `tmp/worktrees/` of the main checkout), runs
 * `round-trip --variants --check` there, keys its output as the build's job is keyed (`jobKeysUnder`), and writes
 * them for the caller, which files them in the store.
 *
 * The compute holds the store's compute lock (`underFlock` on LOCK_NAME) and looks in the store again first, so
 * checkouts that miss the same key at once compute it once. A caller already under a heavy slot (a full run's own
 * slot) computes in it and takes no compute lock, so no slot holder ever waits on that lock; any other caller's compute
 * takes a slot only, never the checkout lock (a scoped check holds it shared), so it waits on nothing a slot holder
 * holds (`lockPlan`).
 */
import { spawn } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { PLAN_ONLY_PATHS } from "./engine-diff-record.ts";
import type { GitRun } from "./git-run.ts";
import { hasFlock, holdHeavyLock } from "./heavy-lock.mjs";
import { fileSharedRecord, LOCK_NAME, readSharedRecord, sharedStoreDir, STORE_GIT, treeInputsKey, underFlock, VARIANT_FORK_STORE } from "./shared-store.ts";
import { jobKeysUnder, stripAnsi, type ErrorKey } from "./verify.ts";
import { headOf, makeSnapshot, removeSnapshot } from "./verify-snapshot.ts";

/** The build job whose keys the record holds. */
export const VARIANTS_JOB = "round-trip variants";
/** The suffix of the snapshot the keys are computed in; it ends in `.baseline`, so it is no unit worktree. */
export const FORK_SUFFIX = ".variants.baseline";
/** Where the compute's round-trip output goes, in the checkout that asked. */
export const FORK_LOG_REL = "tmp/logs/variant-fork-record.log";
/** The fork commit the compute child runs on; set, the module runs as that child. */
export const FORK_HEAD_ENV = "VARIANT_FORK_HEAD";
/** Where the compute child writes its result for the caller, in the checkout that asked. */
const RESULT_REL = "tmp/state/variant-fork-keys.json";
/** The job's command, as build-jobs.ts runs it. */
const ROUND_TRIP = ["node_modules/.bin/tsx", "scripts/round-trip.ts", "--variants", "--check"];

/** A store record: the job's failing keys, and the commit they were computed on. */
export type VariantForkRecord = { head: string; keys: ErrorKey[] };

/** How the record was found: the store held it, another checkout filed it while this one waited, or this one computed it. */
export type ForkSource = "stored" | "filed meanwhile" | "computed";

/** The keys at the fork, the fork commit, where they came from, and the line that says so. */
export type ForkKeys = { fork: string; keys: ErrorKey[]; source: ForkSource; line: string };

/** A compute that failed, or a fork whose inputs git cannot list: `verify` reports it and counts every key as new. */
export class ForkRecordError extends Error {}

/** What `forkVariantKeys` reaches outside itself; a test swaps the git runner and the compute. */
export type ForkOptions = {
  git?: GitRun;
  /** The job's failing keys at commit `sha`, computed; throws when the compute fails. */
  compute?: (sha: string) => Promise<ErrorKey[]>;
  /** The environment the lock plan reads and the compute child gets. */
  env?: NodeJS.ProcessEnv;
};

/**
 * How a compute holds the machine: `lock`, whether it takes the store's compute lock, and the child's environment.
 * Under a heavy slot already (HEAVY_LOCK_HELD with TEST_SLOT_HELD, as a slot's run has them), the child runs in that
 * slot and no compute lock is taken. Otherwise the child takes a heavy slot only (HEAVY_CHECKOUT_HELD, as if past the
 * checkout lock), never the checkout lock, which a scoped check holds shared; with no `flock` it runs bare.
 */
export function lockPlan(env: NodeJS.ProcessEnv, flock: boolean): { lock: boolean; env: NodeJS.ProcessEnv } {
  if (env["HEAVY_LOCK_HELD"] && env["TEST_SLOT_HELD"]) return { lock: false, env };
  const child: NodeJS.ProcessEnv = { ...env };
  delete child["HEAVY_LOCK_HELD"];
  if (flock) child["HEAVY_CHECKOUT_HELD"] = "1";
  return { lock: true, env: child };
}

/** The fork of HEAD from `main` in the checkout at `root`, or undefined when there is none (no `main`). */
export function forkCommit(root: string, git: GitRun = STORE_GIT): string | undefined {
  const fork = git(root, "merge-base", headOf(root, git), "main");
  // fallback: optional data: a checkout with no `main` (a scratch repo) has no fork, and so no inherited key.
  return fork.ok && fork.out.trim() ? fork.out.trim() : undefined;
}

/**
 * The `round-trip variants` keys at the fork of HEAD from `main`: the store's record for the fork's engine-inputs key,
 * else one computed under the compute lock (looking again first) and filed. Undefined when there is no fork; throws a
 * ForkRecordError when git cannot list the fork's inputs or the compute fails.
 */
export async function forkVariantKeys(root: string, options: ForkOptions = {}): Promise<ForkKeys | undefined> {
  const git = options.git ?? STORE_GIT;
  const fork = forkCommit(root, git);
  if (!fork) return undefined;
  const key = treeInputsKey(root, fork, PLAN_ONLY_PATHS, git);
  if (!key) throw new ForkRecordError(`git cannot list the engine inputs of ${fork.slice(0, 12)}`);
  const plan = lockPlan(options.env ?? process.env, hasFlock());
  const compute = options.compute ?? ((sha: string) => computeKeys(root, sha, plan.env));
  const read = (): VariantForkRecord | undefined => readSharedRecord<VariantForkRecord>(root, VARIANT_FORK_STORE, key, git);
  const found = await (async (): Promise<{ record: VariantForkRecord; source: ForkSource }> => {
    const stored = read();
    if (stored) return { record: stored, source: "stored" };
    const dir = sharedStoreDir(root, VARIANT_FORK_STORE, git);
    const body = async () => {
      const filed = read();
      if (filed) return { record: filed, source: "filed meanwhile" as const };
      const record = { head: fork, keys: await compute(fork) };
      fileSharedRecord(root, VARIANT_FORK_STORE, key, record, git);
      return { record, source: "computed" as const };
    };
    return plan.lock ? underFlock(dir && join(dir, LOCK_NAME), "verify", body) : body();
  })();
  const where = found.source === "computed" ? "computed now" : found.source === "filed meanwhile" ? "computed by another checkout" : `from the clone's store (computed on ${found.record.head.slice(0, 12)})`;
  const line = `${VARIANTS_JOB} at the fork from main (${fork.slice(0, 12)}): ${found.record.keys.length} failing key(s), ${where}`;
  return { fork, keys: found.record.keys, source: found.source, line };
}

/**
 * Computes the keys of commit `sha` for the checkout at `root`: runs this module as a child with `sha` in
 * FORK_HEAD_ENV and the lock plan's environment, which takes its slot and runs the job in a snapshot (`runChild`), and
 * reads the result it wrote. Throws a ForkRecordError when the child fails. SIGTERM and SIGHUP sent here reach it.
 */
async function computeKeys(root: string, sha: string, env: NodeJS.ProcessEnv): Promise<ErrorKey[]> {
  const result = join(root, RESULT_REL);
  rmSync(result, { force: true });
  console.error(`verify: computing the ${VARIANTS_JOB} keys of ${sha.slice(0, 12)} (the fork from main) in a snapshot of it, a few minutes once a heavy slot frees; log ${FORK_LOG_REL}`);
  const command = [process.execPath, ...process.execArgv, fileURLToPath(import.meta.url)];
  const child = spawn(command[0]!, command.slice(1), { cwd: root, env: { ...env, [FORK_HEAD_ENV]: sha }, stdio: ["ignore", process.stderr, "inherit"] });
  // A stop sent to this process alone reaches the compute too; Ctrl-C reaches the whole group already.
  const forward = (signal: NodeJS.Signals) => void child.kill(signal);
  for (const signal of ["SIGTERM", "SIGHUP"] as const) process.on(signal, forward);
  const code = await new Promise<number>((resolve) => {
    child.once("error", () => resolve(127));
    child.once("close", (exit, signal) => resolve(exit ?? (signal ? 128 : 1)));
  });
  for (const signal of ["SIGTERM", "SIGHUP"] as const) process.off(signal, forward);
  const written = existsSync(result) ? (JSON.parse(readFileSync(result, "utf8")) as VariantForkRecord) : undefined;
  rmSync(result, { force: true });
  if (code !== 0 || written?.head !== sha) throw new ForkRecordError(`the ${VARIANTS_JOB} compute of ${sha.slice(0, 12)} exited ${code}${written ? "" : " and wrote no keys"}; see ${FORK_LOG_REL}`);
  return written.keys;
}

/**
 * The compute child, in the checkout at `root`, for commit FORK_HEAD_ENV: takes its heavy slot (`holdHeavyLock`
 * re-runs it under the slot and exits with the run's code), makes the snapshot, runs the job there with its output in
 * FORK_LOG_REL, writes the keys to RESULT_REL, and removes the snapshot. Resolves to 0, or the job's code when it
 * neither passed nor failed its check (a crash, a stop).
 */
async function runChild(root: string, env: NodeJS.ProcessEnv): Promise<number> {
  const sha = env[FORK_HEAD_ENV]!;
  await holdHeavyLock(root, { env });
  const log = join(root, FORK_LOG_REL);
  mkdirSync(dirname(log), { recursive: true });
  const path = makeSnapshot(root, sha, STORE_GIT, FORK_SUFFIX);
  try {
    const out = openSync(log, "w");
    let text = "";
    const code = await new Promise<number>((resolve) => {
      const job = spawn(ROUND_TRIP[0]!, ROUND_TRIP.slice(1), { cwd: path, stdio: ["ignore", "pipe", "pipe"] });
      const take = (chunk: Buffer) => {
        text += chunk.toString();
        writeFileSync(out, chunk);
      };
      job.stdout.on("data", take);
      job.stderr.on("data", take);
      job.once("error", () => resolve(127));
      job.once("close", (exit, signal) => resolve(exit ?? (signal ? 128 : 1)));
    });
    closeSync(out);
    // 1 is the check's failure; any other nonzero code is no verdict, and records nothing.
    if (code !== 0 && code !== 1) return code;
    const lines = stripAnsi(text)
      .split("\n")
      .map((line) => line.replace(/\s+$/, ""));
    const keys = jobKeysUnder({ label: VARIANTS_JOB, ok: code === 0, lines }, path);
    mkdirSync(dirname(join(root, RESULT_REL)), { recursive: true });
    writeFileSync(join(root, RESULT_REL), JSON.stringify({ head: sha, keys } satisfies VariantForkRecord) + "\n");
    return 0;
  } finally {
    removeSnapshot(root, STORE_GIT, FORK_SUFFIX);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href && process.env[FORK_HEAD_ENV]) {
  runChild(process.cwd(), process.env).then(
    (code) => process.exit(code),
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    },
  );
}
