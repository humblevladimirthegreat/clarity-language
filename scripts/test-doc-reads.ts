/**
 * Records which docs each test file reads, for `npm run verify -- --changed`.
 *
 * Each test file runs alone under scripts/lib/doc-reads-preload.cjs, which logs the files it reads
 * under docs/ (and AGENTS.md, TODO.md), in the test's own process and in the scripts it spawns. The
 * result goes to scripts/lib/test-doc-reads.json (scripts/lib/doc-reads.ts). A read made through
 * `git` is not seen. A test that fails is still recorded, and named.
 */
import { spawn } from "node:child_process";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { normalizeReads, sourceHash, type DocReads } from "./lib/doc-reads.ts";
import { TEST_PATTERNS } from "./lib/test-files.ts";

export const DOC_READS_FILE = join(REPO_ROOT, "scripts", "lib", "test-doc-reads.json");
const PRELOAD = join(REPO_ROOT, "scripts", "lib", "doc-reads-preload.cjs");
const JOBS = 3;

function recordOne(test: string, dir: string): Promise<{ test: string; reads: string[]; ok: boolean }> {
  const out = join(dir, `${test.replaceAll("/", "__")}.txt`);
  rmSync(out, { force: true });
  return new Promise((resolve) => {
    const child = spawn(join(REPO_ROOT, "node_modules", ".bin", "tsx"), ["--test", test], {
      cwd: REPO_ROOT,
      stdio: "ignore",
      env: { ...process.env, DOC_READS_OUT: out, DOC_READS_ROOT: REPO_ROOT, NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --require ${PRELOAD}`.trim() },
    });
    child.on("close", (code) => {
      const lines = existsSync(out) ? readFileSync(out, "utf8").split("\n") : [];
      resolve({ test, reads: normalizeReads(lines), ok: code === 0 });
    });
  });
}

const cli = defineCli({
  summary:
    "Record which docs each test file reads, for `npm run verify -- --changed`, in scripts/lib/test-doc-reads.json.\n" +
    "Alone it lists the test files with no current entry (none, or one made before the file last changed).",
  flags: {
    write: { type: "boolean", help: "record the test files named, or every test file when none is named (about 4 minutes)" },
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
  exits: { 0: "the list printed, or the files recorded (a test that fails is still recorded, and named)" },
});

async function main(): Promise<void> {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const write = flags.write;
  const named = args.FILE;
  const all = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
  const map: DocReads = existsSync(DOC_READS_FILE) ? (JSON.parse(readFileSync(DOC_READS_FILE, "utf8")) as DocReads) : {};
  const hashOf = (test: string) => sourceHash(readFileSync(join(REPO_ROOT, test), "utf8"));

  if (!write) {
    const stale = all.filter((t) => map[t]?.hash !== hashOf(t));
    console.log(`test-doc-reads: ${all.length - stale.length} of ${all.length} test files recorded`);
    for (const t of stale) console.log(`  not recorded: ${t}`);
    if (stale.length) console.log("  record them: npm run test-doc-reads -- --write FILE…");
    return;
  }

  const todo = named.length ? named : all;
  const dir = tmpPath("scratch", "doc-reads");
  mkdirSync(dir, { recursive: true });
  const failed: string[] = [];
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const test = todo[next++]!;
      const result = await recordOne(test, dir);
      map[test] = { hash: hashOf(test), reads: result.reads };
      if (!result.ok) failed.push(test);
    }
  };
  await Promise.all(Array.from({ length: JOBS }, worker));
  // Drop tests that no longer exist, and keep the file's order stable.
  const sorted: DocReads = {};
  for (const t of all) if (map[t]) sorted[t] = map[t]!;
  writeFileSync(DOC_READS_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
  const readers = Object.values(sorted).filter((e) => e.reads.length).length;
  console.log(`test-doc-reads: recorded ${todo.length} test file(s); ${readers} of ${Object.keys(sorted).length} read a doc`);
  for (const t of failed.sort()) console.log(`  failed while recording (entry kept): ${t}`);
}

void main();
