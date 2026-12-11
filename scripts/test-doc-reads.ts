/**
 * Records which docs each test file reads, for `npm run verify -- --changed`.
 *
 * Run: npm run test-doc-reads                    list the tests with no current entry (none, or one made before the file last changed)
 *      npm run test-doc-reads -- --write         record every test file (about 4 minutes)
 *      npm run test-doc-reads -- --write FILE…   record these test files only
 *      npm run test-doc-reads -- --help          print this comment and exit (also -h)
 *
 * Each test file runs alone under scripts/lib/doc-reads-preload.cjs, which logs the files it reads
 * under docs/ (and AGENTS.md, TODO.md), in the test's own process and in the scripts it spawns. The
 * result goes to scripts/lib/test-doc-reads.json (scripts/lib/doc-reads.ts). A read made through
 * `git` is not seen. A test that fails is still recorded, and named.
 */
import { spawn } from "node:child_process";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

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

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n?|^ \* ?/gm, ""));
    return;
  }
  const write = args.includes("--write");
  const named = args.filter((a) => !a.startsWith("-"));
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
  for (const t of todo) if (!existsSync(join(REPO_ROOT, t))) throw new Error(`no such test file: ${t}`);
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
