import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { docTests, isTrackedDoc, looseScripts, normalizeReads, readsCover, recorded, sourceHash, statedReads, type DocReads } from "./doc-reads.ts";
import { EPICS_DIR } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";

describe("normalizeReads", () => {
  it("drops files a listed directory covers, and duplicates", () => {
    const lines = ["docs/grammar/beginner/clause.md", "docs/grammar/", "docs/meta/glosses.md", "docs/meta/glosses.md", "docs/grammar/beginner/"];
    assert.deepEqual(normalizeReads(lines), ["docs/grammar/", "docs/meta/glosses.md"]);
    assert.deepEqual(normalizeReads([...lines, "./"]), ["./"]);
  });
});

describe("the preload", () => {
  it("logs the script of each process and worker a run starts", () => {
    const root = mkdtempSync(join(tmpdir(), "doc-reads-"));
    try {
      writeFileSync(join(root, "main.mjs"), 'import { spawnSync } from "node:child_process";\nimport { Worker } from "node:worker_threads";\nspawnSync(process.execPath, ["child.mjs"], { cwd: import.meta.dirname });\nnew Worker(new URL("./worker.mjs", import.meta.url), { argv: ["child.mjs"] });\n');
      for (const name of ["child.mjs", "worker.mjs"]) writeFileSync(join(root, name), "");
      const [out, scripts] = [join(root, "out.txt"), join(root, "scripts.txt")];
      const preload = fileURLToPath(new URL("./doc-reads-preload.cjs", import.meta.url));
      const run = spawnSync(process.execPath, ["main.mjs"], { cwd: root, encoding: "utf8", env: { ...process.env, DOC_READS_OUT: out, DOC_READS_SCRIPTS: scripts, DOC_READS_ROOT: root, NODE_OPTIONS: `--require ${preload}` } });
      assert.equal(run.status, 0, run.stderr);
      assert.deepEqual(readFileSync(scripts, "utf8").trim().split("\n"), ["main.mjs", "child.mjs", "worker.mjs"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("the preload's events", () => {
  it("name each script of the checkout that Node is started on without the preload, and none that keeps it or lies outside", () => {
    const root = mkdtempSync(join(tmpdir(), "doc-reads-"));
    try {
      writeFileSync(
        join(root, "main.mjs"),
        `import { execFileSync, spawnSync } from "node:child_process";
         const bare = { PATH: process.env.PATH };
         spawnSync(process.execPath, ["kept.mjs"]);
         spawnSync(process.execPath, ["--no-warnings", "lost.mjs", "a.txt"], { env: bare });
         execFileSync("node", ["lib/also-lost.mjs"], { env: { ...process.env, NODE_OPTIONS: "" } });
         spawnSync(process.execPath, ["-e", "0", "/dev/null"], { env: bare });
         spawnSync("true", ["kept.mjs"], { env: bare });`,
      );
      mkdirSync(join(root, "lib"));
      for (const name of ["kept.mjs", "lost.mjs", "lib/also-lost.mjs", "a.txt"]) writeFileSync(join(root, name), "");
      const [out, events] = [join(root, "out.txt"), join(root, "events.txt")];
      const preload = fileURLToPath(new URL("./doc-reads-preload.cjs", import.meta.url));
      const run = spawnSync(process.execPath, ["main.mjs"], { cwd: root, encoding: "utf8", env: { ...process.env, DOC_READS_OUT: out, DOC_READS_EVENTS: events, DOC_READS_ROOT: root, NODE_OPTIONS: `--require ${preload}` } });
      assert.equal(run.status, 0, run.stderr);
      assert.deepEqual(looseScripts(readFileSync(events, "utf8").split("\n")), ["lib/also-lost.mjs", "lost.mjs"]);
      assert.doesNotMatch(readFileSync(out, "utf8"), /lost/, "the look at a script's path is no read of it");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("the preload, for a list git gives", () => {
  /** What a run of `git ls-files` with these pathspecs logs, in a checkout that holds `docs/meta/` and `a.md`; with no PATH, git itself never starts. */
  const logged = (cwd: string, ...specs: string[]): string[] => {
    const root = mkdtempSync(join(tmpdir(), "doc-reads-"));
    try {
      mkdirSync(join(root, "docs", "meta"), { recursive: true });
      writeFileSync(join(root, "a.md"), "");
      const main = join(root, "main.ts");
      writeFileSync(main, `import { readTracked } from ${JSON.stringify(new URL("./git-files.ts", import.meta.url).href)};\nimport { gitRaw } from ${JSON.stringify(new URL("./git-run.ts", import.meta.url).href)};\nreadTracked(${JSON.stringify(join(root, cwd))}, gitRaw, ...${JSON.stringify(specs)});\n`);
      const out = join(root, "out.txt");
      const preload = fileURLToPath(new URL("./doc-reads-preload.cjs", import.meta.url));
      const run = spawnSync(process.execPath, [main], { cwd: root, encoding: "utf8", env: { ...process.env, PATH: "", DOC_READS_OUT: out, DOC_READS_ROOT: root, NODE_OPTIONS: `--require ${preload}` } });
      assert.equal(run.status, 0, run.stderr);
      return readFileSync(out, "utf8").trim().split("\n").filter((path) => path !== "main.ts" && path !== "package.json");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };

  it("logs the folder each pathspec names, a file by its name, and the folder git runs in when there is none", () => {
    assert.deepEqual(logged(".", "a.md", ":(glob)docs/meta/*.md", ":(glob)docs/me*/x.md"), ["a.md", "docs/meta/", "docs/"]);
    assert.deepEqual(logged("docs", "meta"), ["docs/meta/"]);
    assert.deepEqual(logged("docs"), ["docs/"]);
    assert.deepEqual(logged("."), ["./"]);
  });

  it("logs the whole checkout for a pathspec it does not know", () => {
    assert.deepEqual(logged("docs", ":!meta"), ["./"]);
  });
});

describe("statedReads", () => {
  it("takes the paths of each `// reads:` line, and none from a comment that only mentions one", () => {
    assert.deepEqual(statedReads("// reads: docs/meta/ data/x.csv\nconst a = 1;\n// reads: src/\n  // reads: no.md\n/** its // reads: line */\n"), ["docs/meta/", "data/x.csv", "src/"]);
  });
});

describe("readsCover", () => {
  it("matches the file itself or a listed directory above it", () => {
    assert.equal(readsCover(["docs/meta/glosses.md"], "docs/meta/glosses.md"), true);
    assert.equal(readsCover(["docs/grammar/"], "docs/grammar/beginner/new.md"), true);
    assert.equal(readsCover(["docs/grammar/"], "docs/meta/glosses.md"), false);
    assert.equal(readsCover(["./"], "data/closed-words.csv"), true);
  });
});

describe("recorded", () => {
  it("holds only for a tracked entry of the current source hash", () => {
    const map: DocReads = {
      "a.test.ts": { hash: "h1", reads: ["./"], tracked: true },
      "b.test.ts": { hash: "h1", reads: ["docs/grammar/"] },
    };
    assert.equal(recorded(map, "none.test.ts", "h1"), false);
    assert.equal(recorded(map, "b.test.ts", "h1"), false);
    assert.equal(recorded(map, "a.test.ts", "h2"), false);
    assert.equal(recorded(map, "a.test.ts", "h1"), true);
  });
});

describe("isTrackedDoc", () => {
  it("tracks Markdown under docs/ and the two root files, not the site's code", () => {
    assert.equal(isTrackedDoc(`${EPICS_DIR}/x.md`), true);
    assert.equal(isTrackedDoc("AGENTS.md"), true);
    assert.equal(isTrackedDoc("docs/grammar/.vitepress/lib/x.md"), false);
    assert.equal(isTrackedDoc("data/closed-words.csv"), false);
  });
});

describe("docTests", () => {
  const hash = sourceHash("body");
  const map: DocReads = {
    "a.test.ts": { hash, reads: ["docs/grammar/"] },
    "b.test.ts": { hash, reads: ["docs/meta/interpreter.md"] },
    "c.test.ts": { hash, reads: [] },
    "stale.test.ts": { hash: "old", reads: [] },
  };
  const files = ["a.test.ts", "b.test.ts", "c.test.ts", "stale.test.ts", "new.test.ts"];
  const hashOf = () => hash;

  it("selects the tests that read a changed doc, plus the unrecorded ones", () => {
    assert.deepEqual(docTests(map, files, hashOf, ["docs/grammar/beginner/clause.md"]), {
      tests: ["a.test.ts", "new.test.ts", "stale.test.ts"],
      unrecorded: ["new.test.ts", "stale.test.ts"],
    });
    assert.deepEqual(docTests(map, files, hashOf, ["docs/meta/interpreter.md"]).tests, ["b.test.ts", "new.test.ts", "stale.test.ts"]);
  });

  it("selects nothing when nothing changed", () => {
    assert.deepEqual(docTests(map, files, hashOf, []), { tests: [], unrecorded: [] });
  });

  it("selects, for a changed file that is no doc, each tracked entry that read it, a stale one too, and no unrecorded test", () => {
    const tracked: DocReads = {
      "store.test.ts": { hash, reads: [".runner/node_modules/story-runner/src/lib/backlog-store-version.json", "tsconfig.json"], tracked: true },
      "scenes.test.ts": { hash: "old", reads: ["scripts/lib/git-scenes/"], tracked: true },
      "docs-only.test.ts": { hash, reads: [".runner/node_modules/story-runner/src/lib/backlog-store-version.json"] },
    };
    const all = [...Object.keys(tracked), "new.test.ts"];
    const asked: string[] = [];
    const hashing = (test: string) => (asked.push(test), hash);
    assert.deepEqual(docTests(tracked, all, hashing, [".runner/node_modules/story-runner/src/lib/backlog-store-version.json", "scripts/lib/git-scenes/a.ts"]), {
      tests: ["scenes.test.ts", "store.test.ts"],
      unrecorded: [],
    });
    assert.deepEqual([asked, docTests(tracked, all, hashing, ["tsconfig.json", "package.json"]).tests], [[], []], "no hash read for code alone; a file every test reads selects none");
  });
});
