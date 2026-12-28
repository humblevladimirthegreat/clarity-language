/**
 * Records which files each test file reads, for `npm run verify -- --changed` and the result cache of `npm test`
 * (scripts/lib/test-cache.ts).
 *
 * Each test file runs alone, in a process of its own, under scripts/lib/doc-reads-preload.cjs, which logs the files of
 * the checkout it reads, in the test's own process and in the scripts it spawns. Of those, the record keeps the tracked
 * and untracked files and the directories that hold any, less the modules the test's own imports reach, which the
 * cache's key hashes already, with the scripts it starts and the paths its `// reads:` lines state. The result goes to
 * scripts/lib/test-doc-reads.json (scripts/lib/doc-reads.ts). Of what git reads, only the folders a
 * `git ls-files` is asked about are seen. A test that fails is still recorded, and named.
 */
import { spawn } from "node:child_process";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { normalizeReads, pathMark, recorded, sourceHash, statedReads, type DocReads } from "./lib/doc-reads.ts";
import { git } from "./lib/git-run.ts";
import { readTree, scanModule, testCovers, type ModuleScan } from "./lib/test-cache.ts";
import { DROPPED_ENV, TEST_PATTERNS } from "./lib/test-files.ts";
import { fileUnder, readImportGraph } from "./lib/test-imports.ts";

export const DOC_READS_FILE = join(REPO_ROOT, "scripts", "lib", "test-doc-reads.json");
const PRELOAD = join(REPO_ROOT, "scripts", "lib", "doc-reads-preload.cjs");

/** Runs one test file alone: each path it read and each script a process of it ran, as logged, and whether it passed. */
function recordOne(test: string, dir: string): Promise<{ reads: string[]; scripts: string[]; ok: boolean }> {
  const out = join(dir, `${test.replaceAll("/", "__")}.txt`);
  const ran = join(dir, `${test.replaceAll("/", "__")}.scripts.txt`);
  for (const file of [out, ran]) rmSync(file, { force: true });
  const lines = (file: string): string[] => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : []);
  return new Promise((resolve) => {
    const child = spawn(join(REPO_ROOT, "node_modules", ".bin", "tsx"), ["--test", test], {
      cwd: REPO_ROOT,
      stdio: "ignore",
      env: { ...process.env, ...DROPPED_ENV, DOC_READS_OUT: out, DOC_READS_SCRIPTS: ran, DOC_READS_ROOT: REPO_ROOT, NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --require ${PRELOAD}`.trim() },
    });
    child.on("close", (code) => resolve({ reads: lines(out), scripts: [...new Set(lines(ran))].sort(), ok: code === 0 }));
  });
}

/** The paths changed since the fork from `ref`, in commits or in the working tree. */
function changedSince(ref: string): string[] {
  const ask = (...args: string[]): string => {
    const r = git(REPO_ROOT, ...args);
    if (!r.ok) throw new Error(`test-doc-reads: git ${args.join(" ")}: ${r.out}`);
    return r.out.trim();
  };
  return ask("diff", "--name-only", ask("merge-base", ref, "HEAD")).split("\n");
}

const cli = defineCli({
  summary:
    "Record which files each test file reads, for `npm run verify -- --changed` and the result cache of `npm test`, in\n" +
    "scripts/lib/test-doc-reads.json: each test file alone, in a process of its own. Alone it lists the test files with no\n" +
    "current entry (none, one made before the file last changed, or one that records the docs alone).",
  flags: {
    write: { type: "boolean", help: "record the test files named, or every test file when none is named (for 882 files about 8 minutes at 8 jobs and 11 at 4, longer beside other work); every write drops the entries of test files that no longer exist, so naming the changed tests is enough after a test is deleted" },
    since: { type: "string", value: "REF", help: "with --write: record only the test files changed since the fork from REF (`git merge-base REF HEAD`) that have no current entry; with none, nothing is written" },
    jobs: { type: "string", value: "N", default: "3", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "how many test files to record at once; 1 on a machine short of memory" },
  },
  args: [
    {
      name: "FILE",
      optional: true,
      variadic: true,
      check: (value) => existsSync(join(REPO_ROOT, value)) || "a test file, as a path from the repo root",
      help: "with --write: record only these test files (paths from the repo root)",
    },
  ],
  exits: {
    0: "the list printed, or the files recorded (a test that fails is still recorded, and named)",
    2: "--since without --write, or beside a FILE",
  },
});

async function main(): Promise<void> {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const write = flags.write;
  const named = args.FILE;
  if (flags.since !== undefined && (!write || named.length)) cli.refuse("--since goes with --write and no FILE");
  const all = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
  const map: DocReads = existsSync(DOC_READS_FILE) ? (JSON.parse(readFileSync(DOC_READS_FILE, "utf8")) as DocReads) : {};
  const hashOf = (test: string) => sourceHash(readFileSync(join(REPO_ROOT, test), "utf8"));

  if (!write) {
    const stale = all.filter((t) => !recorded(map, t, hashOf(t)));
    console.log(`test-doc-reads: ${all.length - stale.length} of ${all.length} test files recorded`);
    for (const t of stale) console.log(`  not recorded: ${t}`);
    if (stale.length) console.log("  record them: npm run test-doc-reads -- --write FILE…");
    return;
  }

  let todo = named.length ? named : all;
  if (flags.since !== undefined) {
    const changed = new Set(changedSince(flags.since));
    todo = all.filter((t) => changed.has(t) && !recorded(map, t, hashOf(t)));
    if (!todo.length) {
      console.log(`test-doc-reads: every test file changed since ${flags.since} is recorded`);
      return;
    }
  }
  const tree = readTree(REPO_ROOT);
  if ("error" in tree) throw new Error(`test-doc-reads: ${tree.error}`);
  const paths = [...tree.tree.keys()];
  const inCheckout = (read: string) => (read.endsWith("/") ? read === "./" || paths.some((path) => path.startsWith(read)) : tree.tree.has(read));
  const stated = new Map(todo.map((test) => [test, statedReads(readFileSync(join(REPO_ROOT, test), "utf8"))]));
  for (const [test, reads] of stated) for (const read of reads) if (!inCheckout(read)) throw new Error(`test-doc-reads: ${test} states a read of ${read}, which names no file or folder of the checkout (a folder ends in /)`);
  const graph = readImportGraph(todo, REPO_ROOT);
  const closureOf = (test: string): Set<string> => {
    const seen = new Set<string>();
    for (const queue = [test]; queue.length; ) {
      const file = queue.pop()!;
      if (seen.has(file)) continue;
      seen.add(file);
      queue.push(...(graph.get(file) ?? []));
    }
    return seen;
  };
  const dir = tmpPath("scratch", "doc-reads");
  mkdirSync(dir, { recursive: true });
  const failed: string[] = [];
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const test = todo[next++]!;
      const result = await recordOne(test, dir);
      const own = closureOf(test);
      const kept = (read: string): boolean => inCheckout(read) && !own.has(read);
      const reads = normalizeReads([...result.reads, ...stated.get(test)!]).filter(kept);
      const scripts = result.scripts.filter((script) => kept(script) && !reads.includes(script));
      map[test] = { hash: hashOf(test), reads, ...(scripts.length ? { scripts } : {}), tracked: true };
      if (!result.ok) failed.push(test);
    }
  };
  await Promise.all(Array.from({ length: Number(flags.jobs) }, worker));
  const scans = new Map<string, ModuleScan>();
  const scan = (path: string): ModuleScan => {
    let found = scans.get(path);
    if (!found) scans.set(path, (found = scanModule(readFileSync(join(REPO_ROOT, path), "utf8"))));
    return found;
  };
  for (const [test, { named }] of testCovers(new Map(todo.map((test) => [test, map[test]!])), { paths, scan, exists: fileUnder(REPO_ROOT) })) {
    if (named.length) map[test] = { ...map[test]!, unread: named.map(pathMark).join(" ") };
  }
  // Drop tests that no longer exist, and keep the file's order stable.
  const sorted: DocReads = {};
  for (const t of all) if (map[t]) sorted[t] = map[t]!;
  writeFileSync(DOC_READS_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
  const readers = Object.values(sorted).filter((e) => e.reads.length).length;
  console.log(`test-doc-reads: recorded ${todo.length} test file(s); ${readers} of ${Object.keys(sorted).length} read a file they do not import`);
  for (const t of failed.sort()) console.log(`  failed while recording (entry kept): ${t}`);
}

void main();
