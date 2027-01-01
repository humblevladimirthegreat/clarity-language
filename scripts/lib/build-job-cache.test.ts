import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, beforeEach, describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { BUILD_JOBS, SEED_PRELOAD, seededJob, splitParts, type BuildJob } from "./build-jobs.ts";
import { exampleView } from "./example-view.ts";
import { openRecording, planJobs, recordedReason, recordOf, RESULTS_FILE, saveResults, SCANS_FILE, type JobRecord, type JobRecords, type JobRun } from "./build-job-cache.ts";
import { blobHash, RESULTS_FILE as TEST_RESULTS_FILE, SCANS_FILE as TEST_SCANS_FILE } from "./test-cache.ts";
import { importSpecifiers } from "./test-imports.ts";
import type { GitRun } from "./git-run.ts";
import { ab } from "../../src/ageben-marks.js";

/** A git that lists every file under the checkout as tracked and clean, as `ls-files -s -z` prints it, tmp/ and dist/ left out. */
const fakeGit: GitRun = (cwd, ...args) => {
  if (args[0] === "status") return { ok: true, out: "" };
  const lines: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const rel = relative(cwd, full);
      if (rel === "tmp" || rel === "dist") continue;
      if (statSync(full).isDirectory()) walk(full);
      else lines.push(`100644 ${blobHash(readFileSync(full))} 0\t${rel}`);
    }
  };
  walk(cwd);
  return { ok: true, out: lines.map((line) => `${line}\0`).join("") };
};

const LINT: BuildJob = { label: "lint words", command: "tsx", args: ["scripts/lint-words.ts"], cache: { entry: "scripts/lint-words.ts" } };
const PUBLISH: BuildJob = {
  label: "publish",
  command: "tsx",
  args: ["scripts/publish.ts"],
  cache: { entry: "scripts/publish.ts", outputs: ["dist/site/"], spawns: { ".venv/bin/python": ["scripts/package.py", "requirements-publish.txt"] } },
};
const JOBS = [LINT, PUBLISH];

describe("the build job cache", () => {
  it("is among the files a story's merge hands back to the main checkout", () => {
    const { worktrees } = JSON.parse(readFileSync(join(REPO_ROOT, ".runner/project.json"), "utf8")) as { worktrees: { handBack: string[] } };
    const kept = [RESULTS_FILE, SCANS_FILE, TEST_RESULTS_FILE, TEST_SCANS_FILE].map((file) => relative(REPO_ROOT, resolve(REPO_ROOT, file)));
    assert.deepEqual(kept.filter((file) => !worktrees.handBack.includes(file)), []);
  });

  const root = mkdtempSync(join(tmpdir(), "build-job-cache-"));
  after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path: string, text: string): void => {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const record = (more: Partial<JobRecord> = {}): JobRecord => ({
    reads: [],
    bundles: [],
    spawns: [],
    trees: [],
    git: false,
    tmp: [],
    net: [],
    ...more,
  });
  /** What each job reads when it runs, as its log would give it. */
  let records: JobRecords = {};
  /** Plans a build of `jobs`, runs each job the plan does not skip (it passes, unless named in `failed`) and saves the outcome: the jobs skipped, and why a pass was not saved. */
  const buildOf = (jobs: readonly BuildJob[], { failed = [], use = true, meanwhile = () => {} }: { failed?: string[]; use?: boolean; meanwhile?: () => void } = {}) => {
    const plan = planJobs(root, use, jobs, fakeGit);
    if ("error" in plan) throw new Error(plan.error);
    meanwhile();
    const runs = new Map(jobs.filter((job) => !plan.skip.has(job.label)).map((job): [string, JobRun] => [job.label, { passed: !failed.includes(job.label), record: records[job.label] }]));
    return { skipped: [...plan.skip].sort(), unsaved: Object.fromEntries(saveResults(root, plan, runs, fakeGit)) };
  };
  const build = (failed: string[] = [], use = true): string[] => buildOf(JOBS, { failed, use }).skipped;
  const reasonOf = (label: string): string | undefined => {
    const plan = planJobs(root, true, JOBS, fakeGit);
    if ("error" in plan) throw new Error(plan.error);
    const key = plan.keys.get(label)!;
    return "reason" in key ? key.reason : undefined;
  };

  beforeEach(() => {
    rmSync(root, { recursive: true, force: true });
    for (const file of ["package-lock.json", "package.json", "tsconfig.json"]) write(file, "{}\n");
    write("scripts/lint-words.ts", 'import { words } from "../src/words.ts";\nimport "./lib/fs-only.ts";\n');
    write("scripts/lib/fs-only.ts", "export {};\n");
    write("src/words.ts", "export const words = 1;\n");
    write("src/unread.ts", "export const unread = 1;\n");
    write("data/words.csv", "word\n");
    write("scripts/publish.ts", "export {};\n");
    write("scripts/package.py", "print(1)\n");
    write("requirements-publish.txt", "genanki==1\n");
    write("dist/site/index.html", "<html>\n");
    records = { [LINT.label]: record({ reads: ["data/words.csv"] }), [PUBLISH.label]: record({ spawns: [".venv/bin/python"] }) };
  });

  it("skips every job on a second build with no change", () => {
    assert.deepEqual(build(), []);
    assert.deepEqual(build(), ["lint words", "publish"]);
  });

  it("saves a part's outcome and keeps the other jobs' stored keys (verify --since)", () => {
    build();
    write("src/words.ts", "export const words = 3;\n");
    assert.deepEqual(buildOf([LINT]), { skipped: [], unsaved: {} });
    assert.deepEqual(build(), ["lint words", "publish"]);
  });

  it("runs a job again when a file it imports changes, and keeps the others skipped", () => {
    build();
    write("src/words.ts", "export const words = 2;\n");
    assert.deepEqual(build(), ["publish"]);
    assert.deepEqual(build(), ["lint words", "publish"]);
    write("src/unread.ts", "export const unread = 2;\n");
    assert.deepEqual(build(), ["lint words", "publish"], "a file no job imports or reads changes no key");
  });

  it("skips a job that seeds when only the lookahead file is new, and runs it when the preload changes", () => {
    const seeded = seededJob({ ...LINT, seeds: true });
    const LOOKAHEAD = "tmp/cache/lookahead.json";
    const skips = (job: BuildJob): boolean => buildOf([job]).skipped.length === 1;
    write(SEED_PRELOAD, "export {};\n");
    for (const [job, skipped] of [[seeded, true], [LINT, false]] as const) {
      write(LOOKAHEAD, "one\n");
      records = { [job.label]: record({ tmp: [LOOKAHEAD] }) };
      skips(job);
      assert.equal(skips(job), true, "nothing changed");
      write(LOOKAHEAD, "two\n");
      assert.equal(skips(job), skipped, job.seeds ? "a job that seeds" : "a job without the field");
    }
    records = { [seeded.label]: record({ tmp: [LOOKAHEAD] }) };
    skips(seeded);
    write(SEED_PRELOAD, "export const changed = 1;\n");
    assert.equal(skips(seeded), false);
  });

  it("runs a job again when a file its record lists changes", () => {
    build();
    write("data/words.csv", "word\nmore\n");
    assert.deepEqual(build(), ["publish"]);
  });

  it("runs a job again when an input listed by hand for a process it starts changes", () => {
    for (const path of ["scripts/package.py", "requirements-publish.txt"]) {
      build();
      write(path, `${readFileSync(join(root, path), "utf8")}changed\n`);
      assert.deepEqual(build(), ["lint words"], path);
    }
  });

  it("keys a job that reads the pages' examples on them alone: an edit to prose skips it, an edit to an example runs it", () => {
    const WORDS = BUILD_JOBS.find((job) => job.label === "word test")!;
    write("scripts/word-test.ts", "export {};\n");
    const PAGE = "docs/grammar/beginner/joins.md";
    const page = (prose: string, example: string) => write(PAGE, ab(`# Joins\n\n<!-- A note on \`zul\`. -->\n\n${prose}\n\n> \`${example}\`\n`, "zul"));
    page("Close the list.", ab("zazozon zalazun zal vowurol."));
    records = { [WORDS.label]: record({ reads: [PAGE, "data/words.csv"] }) };
    const skipped = (): boolean => buildOf([WORDS]).skipped.length === 1;
    assert.equal(skipped(), false);
    page("Close the list with its join.", ab("zazozon zalazun zal vowurol."));
    assert.equal(skipped(), true);
    page("Close the list with its join.", ab("zazozon zalazun zar vowurol."));
    assert.equal(skipped(), false);
    write("data/words.csv", "word\nother\n");
    assert.equal(skipped(), false);
    assert.equal(skipped(), true);
    // The file the job forks is one its entry imports, so its key holds the fork's code.
    assert.ok(importSpecifiers(readFileSync(join(REPO_ROOT, "scripts/word-test.ts"), "utf8")).includes("./lib/word-test-shard.ts"));
  });

  it("keeps a page's marked text alone in its example view: each code span once with its marker, and each fenced block", () => {
    const page = ab("A `zal` b `zal` c `zul`{lint:skip} d.\n\n<!-- `zar` -->\n\n```\nzazozon vowurol.\n```\n\n> `` a`b `` e\n");
    assert.equal(exampleView(page), ab("`zal`\n\n`zul`{lint:skip}\n\n```\nzazozon vowurol.\n```\n\n`` a`b ``\n", "zal", "zul", "zazozon vowurol"));
  });

  it("runs every job when a shared input changes", () => {
    build();
    write("package-lock.json", '{"lockfileVersion":3}\n');
    assert.deepEqual(build(), []);
  });

  it("runs a job with no passing run, and again when its entry or its command line changes", () => {
    assert.equal(reasonOf("lint words"), "no passing run");
    build();
    write("scripts/lint-words.ts", 'import { words } from "../src/words.ts";\nconsole.log(words);\n');
    assert.deepEqual(build(), ["publish"]);
    assert.deepEqual(buildOf([{ ...LINT, args: [...LINT.args, "--new"] }]).skipped, []);
  });

  it("holds each run's record to that run: a file added to a folder it lists, and a module a script it starts imports since, run it again when they change", () => {
    write("docs/a.md", "a\n");
    write("scripts/lint-words.mjs", 'import { spawnSync } from "node:child_process";\nimport { readdirSync, readFileSync } from "node:fs";\nfor (const name of readdirSync("docs")) readFileSync(`docs/${name}`);\nprocess.exit(spawnSync(process.execPath, ["scripts/child.mjs"]).status);\n');
    write("scripts/child.mjs", "export {};\n");
    write("src/helper.mjs", "export const a = 1;\n");
    const job: BuildJob = { label: "lists", command: "node", args: ["scripts/lint-words.mjs"], cache: { entry: "scripts/lint-words.mjs" } };
    /** Whether a build skips the job; when not, it runs the job for real, and saves what the run logged. */
    const skips = (): boolean => {
      const plan = planJobs(root, true, [job], fakeGit);
      if ("error" in plan) throw new Error(plan.error);
      if (plan.skip.has(job.label)) return true;
      const recording = openRecording(root);
      const { status } = spawnSync(process.execPath, [...job.args], { cwd: root, env: { ...process.env, ...recording.env(job) } });
      assert.deepEqual([...saveResults(root, plan, new Map([[job.label, { passed: status === 0, record: recording.record(job) }]]), fakeGit)], []);
      recording.close();
      return false;
    };
    const steps: [change: string, text: string][] = [
      ["docs/b.md", "b\n"], // a new file in the folder it lists
      ["docs/b.md", "b changed\n"],
      ["scripts/child.mjs", 'import "../src/helper.mjs";\n'],
      ["src/helper.mjs", "export const a = 2;\n"],
    ];
    assert.deepEqual([skips(), skips()], [false, true]);
    for (const [path, text] of steps) {
      write(path, text);
      assert.deepEqual([skips(), skips()], [false, true], `${path}: ${text}`);
    }
  });

  it("saves no pass for a job that read a file changed while it ran, or that logged nothing, and says so", () => {
    write("tmp/cache/dict.txt", "a\n");
    records = { [LINT.label]: record({ reads: ["data/words.csv"], tmp: ["tmp/cache/dict.txt"] }) };
    const edit = (path: string) => () => {
      write(path, "changed\n");
      utimesSync(join(root, path), new Date(), new Date(Date.now() + 1000));
    };
    assert.deepEqual(buildOf(JOBS, { meanwhile: edit("data/words.csv") }).unsaved, { "lint words": "data/words.csv, which it reads, changed while it ran", publish: "its run logged nothing it reads" });
    assert.deepEqual(buildOf([LINT], { meanwhile: edit("src/words.ts") }).unsaved, { "lint words": "a file it depends on changed while it ran" });
    assert.deepEqual(buildOf([LINT], { meanwhile: edit("src/unread.ts") }), { skipped: [], unsaved: {} });
    write("data/words.csv", "word\nmore\n");
    assert.deepEqual(buildOf([LINT], { meanwhile: edit("tmp/cache/dict.txt") }).unsaved, { "lint words": "tmp/cache/dict.txt, which it reads, changed while it ran" });
    // Written again with the content the plan hashed, as a file another job copies on every build.
    assert.deepEqual(buildOf([LINT], { meanwhile: edit("tmp/cache/dict.txt") }), { skipped: [], unsaved: {} });
    assert.deepEqual(buildOf([LINT]).skipped, ["lint words"]);
  });

  it("runs a job again when a folder it looked for comes into being", () => {
    records = { [LINT.label]: record({ reads: ["pages"] }) };
    assert.deepEqual([buildOf([LINT]).skipped, buildOf([LINT]).skipped], [[], ["lint words"]]);
    write("pages/one.md", "one\n");
    assert.deepEqual(buildOf([LINT]).skipped, []);
  });

  it("always runs a job whose import scan is blind to part of its closure", () => {
    build();
    write("src/words.ts", "export const words = await import(`./${name}.ts`);\n");
    assert.match(reasonOf("lint words")!, /the import scan cannot see all it loads: src\/words\.ts holds an import\(\)/);
    write("src/words.ts", 'export { gone } from "./gone.ts";\n');
    assert.match(reasonOf("lint words")!, /an import of \.\/gone\.ts, which names no file/);
  });

  it("always runs a job whose output is missing", () => {
    build();
    rmSync(join(root, "dist"), { recursive: true });
    assert.equal(reasonOf("publish"), "its output dist/site/ is missing");
    assert.deepEqual(build(), ["lint words"]);
  });

  it("always runs a job whose last run read git, tmp/ outside the caches, the network, or a page its row denies, or started a process with no inputs listed", () => {
    const cache = { entry: "x" };
    const plain = record();
    assert.equal(recordedReason({ ...plain, git: true }, cache), "it reads git");
    assert.equal(recordedReason({ ...plain, net: ["example.com"] }, cache), "it uses the network (example.com)");
    assert.equal(recordedReason({ ...plain, tmp: ["tmp/state/x.json"] }, cache), "it reads tmp/state/x.json, outside tmp/cache/");
    assert.equal(recordedReason({ ...plain, tmp: ["tmp/cache/dict.txt"] }, cache), undefined);
    assert.match(recordedReason({ ...plain, spawns: ["python3"] }, cache)!, /it starts python3, which the read record cannot follow/);
    assert.equal(recordedReason({ ...plain, spawns: ["esbuild"] }, cache), undefined);
    assert.equal(recordedReason({ ...plain, spawns: ["python3"] }, { entry: "x", spawns: { python3: ["a.py"] } }), undefined);
    assert.match(recordedReason({ ...plain, bundles: ["<stdin>"] }, cache)!, /esbuild bundles text/);
    const page = { ...plain, reads: ["docs/grammar/beginner/joins.md"] };
    assert.equal(recordedReason(page, cache), undefined);
    assert.match(recordedReason(page, { entry: "x", pages: "none" })!, /it reads docs\/grammar\/beginner\/joins\.md, though/);
  });

  it("keys a bundled entry's import closure, and a cache file under tmp/cache/ by its content", () => {
    write("src/entry.ts", 'import "./words.ts";\n');
    write("tmp/cache/dict.txt", "a\n");
    records = { [LINT.label]: record(), [PUBLISH.label]: record({ spawns: [".venv/bin/python"], bundles: ["src/entry.ts"], tmp: ["tmp/cache/dict.txt"] }) };
    build();
    write("src/words.ts", "export const words = 3;\n");
    assert.deepEqual(build(), [], "both jobs reach src/words.ts");
    write("tmp/cache/dict.txt", "b\n");
    assert.deepEqual(build(), ["lint words"]);
  });

  it("keys a listed directory on the names in it, and a directory read whole on every file under it", () => {
    write("docs/a.md", "a\n");
    write("docs/b.md", "b\n");
    write("pages/one.md", "one\n");
    records = { [LINT.label]: record({ reads: ["docs/", "docs/a.md"] }), [PUBLISH.label]: record({ spawns: [".venv/bin/python"], trees: ["pages/"] }) };
    build();
    write("docs/b.md", "b changed\n");
    assert.deepEqual(build(), ["lint words", "publish"], "a file under the listing that the job never read");
    write("docs/a.md", "a changed\n");
    assert.deepEqual(build(), ["publish"], "a file it read");
    write("docs/c.md", "c\n");
    assert.deepEqual(build(), ["publish"], "a new name in the listing");
    write("pages/one.md", "one changed\n");
    assert.deepEqual(build(), ["lint words"], "any file under a tree");
  });

  it("saves no key for a failed job, so the next build runs it", () => {
    build(["publish"]);
    assert.deepEqual(build(), ["lint words"]);
    assert.deepEqual(build(), ["lint words", "publish"]);
  });

  it("with the cache off, skips nothing but still saves the passes", () => {
    assert.deepEqual(build([], false), []);
    assert.deepEqual(build([], false), []);
    assert.deepEqual(build(), ["lint words", "publish"]);
  });
});

describe("splitParts", () => {
  it("splits a job's output by its part lines, each with its own exit code", () => {
    const out = "OK: a\n::part lint a 0\nsrc/x.ts:1: bad\n1 finding\n::part lint b 1\n";
    assert.deepEqual(splitParts(out, ["lint a", "lint b"], 1), [
      { label: "lint a", code: 0, out: "OK: a" },
      { label: "lint b", code: 1, out: "src/x.ts:1: bad\n1 finding" },
    ]);
  });

  it("fails a part the job never closed, with the rest of the output", () => {
    const parts = splitParts("OK: a\n::part lint a 0\nError: crashed\n", ["lint a", "lint b"], 1);
    assert.equal(parts[1]!.code, 1);
    assert.match(parts[1]!.out, /Error: crashed[\s\S]*lint b: the job ended before this check reported/);
    assert.equal(splitParts("", ["lint a"], 0)[0]!.code, 1, "even when the process exited 0");
  });
});

describe("the job table", () => {
  it("lists by hand what Python reads for docs:publish, so a change to either file runs it again", () => {
    const publish = BUILD_JOBS.find((job) => job.label === "docs:publish")!;
    assert.ok("entry" in publish.cache && publish.cache.always === undefined);
    assert.deepEqual(publish.cache.spawns?.[".venv/bin/python"], ["scripts/flashcards-package.py", "requirements-publish.txt"]);
  });

  it("counts neither the data docs:publish makes for its own pages nor the lookahead file as what it reads", () => {
    const publish = BUILD_JOBS.find((job) => job.label === "docs:publish")!;
    assert.ok("entry" in publish.cache);
    const made = recordOf(publish, ["package.json"], ["tmp tmp/out/site-data/wizard.json", "tmp tmp/cache/lookahead.json"])!;
    assert.equal(recordedReason(made, publish.cache), undefined);
    assert.ok(publish.cache.caches?.includes("tmp/cache/lookahead.json"));
  });
});

describe("a job with a shared store", () => {
  const claims = BUILD_JOBS.find(({ label }) => label === "claims")!;
  it("is told the store's folder, and a read of it is no read of git", () => {
    const recording = openRecording(REPO_ROOT);
    try {
      assert.match(recording.env(claims)["CLAIMS_STORE_DIR"]!, /\/claims-passes$/);
      assert.equal(recording.env(BUILD_JOBS.find(({ label }) => label === "eslint")!)["CLAIMS_STORE_DIR"], undefined);
    } finally {
      recording.close();
    }
    const git = (path: string) => recordOf(claims, ["scripts/claims.ts"], [`git ${path}`])!.git;
    assert.deepEqual([".git/claims-passes/ab.json", ".git/HEAD"].map(git), [false, true]);
  });
});
