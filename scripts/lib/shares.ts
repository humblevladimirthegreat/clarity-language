/** One run's work split among processes: the items dealt into shares and put back in order, and a share's job done in a fork. */
import { fork, type ChildProcess } from "node:child_process";

/** Node's test-runner flags that take their value as the next argument when written without `=`. */
const TEST_VALUE_FLAGS = new Set([
  "--test-reporter",
  "--test-reporter-destination",
  "--test-name-pattern",
  "--test-skip-pattern",
  "--test-isolation",
  "--test-concurrency",
  "--test-timeout",
  "--test-shard",
  "--test-global-setup",
  "--test-coverage-include",
  "--test-coverage-exclude",
  "--test-coverage-branches",
  "--test-coverage-functions",
  "--test-coverage-lines",
]);

/** The preload of a `--memory` shard, as scripts/test.mjs passes it. */
const MEMORY_PRELOAD = /^--import=.*\/test-memory-preload\.mjs$/;

/**
 * `execArgv` without node's test-runner flags. Inside `npm test` a shard's `execArgv` holds `--test` and its
 * reporters; a child forked with it runs as a test file, prints its own summary into the shard's output and
 * rewrites the shard's times log. A shard of `npm test -- --memory` also preloads test-memory-preload.mjs, whose import
 * of `node:test` takes over how a child ends and would write the shard's log again. The `tsx` loader flags stay.
 */
export function childExecArgv(execArgv: readonly string[] = process.execArgv): string[] {
  const kept: string[] = [];
  for (let i = 0; i < execArgv.length; i++) {
    const arg = execArgv[i]!;
    if (MEMORY_PRELOAD.test(arg)) continue;
    if (!arg.startsWith("--test") && arg !== "--experimental-test-coverage") kept.push(arg);
    else if (TEST_VALUE_FLAGS.has(arg)) i++;
  }
  return kept;
}

/** `items` dealt round robin into `n` shares: item `i` goes to share `i % n`. */
export function dealShares<T>(items: readonly T[], n: number): T[][] {
  const shares: T[][] = Array.from({ length: n }, () => []);
  items.forEach((item, i) => shares[i % n]!.push(item));
  return shares;
}

/** The shares' values put back in serial order: the inverse of `dealShares`. */
export function mergeShares<T>(shares: readonly (readonly T[])[]): T[] {
  const out: T[] = [];
  const total = shares.reduce((sum, share) => sum + share.length, 0);
  for (let i = 0; i < total; i++) out.push(shares[i % shares.length]![Math.floor(i / shares.length)]!);
  return out;
}

/** The forks {@link forkJob} started that have not ended. */
const running = new Set<ChildProcess>();

/**
 * Does `job` in a fork of `entry`, whose first message back is the answer, and ends the fork. A fork that ends before it
 * answers rejects, `what` naming the run in the error, and stops every other fork this process started here: the run has
 * failed, and nobody would read their answers. `entry` listens with `process.on("message")`, so it lives until it is ended.
 *
 * `sent` is called once the whole job has gone out. A caller that then works without a rest waits for it first: a job too
 * long for one write goes out only while this process rests, so the fork would sit without it.
 */
export function forkJob<T>(entry: string, job: unknown, what: string, sent?: () => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const child = fork(entry, [], { execArgv: childExecArgv(), serialization: "advanced" });
    running.add(child);
    const failed = (error: Error): void => {
      running.delete(child);
      reject(error);
      for (const other of running) other.kill();
    };
    child.once("error", failed);
    child.once("exit", (code, signal) => {
      if (running.has(child)) failed(new Error(`${what}: a share's process ended (${code ?? signal}) before it answered`));
    });
    child.once("message", (answer) => {
      running.delete(child);
      resolve(answer as T);
      child.kill();
    });
    child.send(job as object, (error) => (error ? failed(error) : sent?.()));
  });
}
