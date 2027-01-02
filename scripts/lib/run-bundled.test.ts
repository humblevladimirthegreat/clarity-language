// Help never builds (docs/meta/code-layout.md#script-arguments): each bundled CLI's launcher answers `--help` (and
// `-h`, by `asksHelp`) from src/<name>/cli-args.ts while its bundle is stale and the Peggy parser is older than its grammar, and
// writes nothing. Each runs in a copy holding only the launcher, run-bundled.mjs and the spec's own imports, with no
// node_modules, so a launcher that tried to build (esbuild, `npm run generate:word`) or a spec that imported more
// than leaf modules would fail there.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix, relative } from "node:path";
import { after, describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";
// @ts-expect-error: a plain .mjs module with no type declarations
import { asksHelp, buildInPlace } from "./run-bundled.mjs";

interface Launcher {
  /** The `package.json` script name. */
  script: string;
  /** The script's command, as `package.json` holds it. */
  value: string;
  /** The launcher file, from the repo root. */
  file: string;
  /** The `runBundled` name: the CLI lives in src/<name>/. */
  name: string;
}

const scripts = (JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as { scripts: Record<string, string> }).scripts;

/** Every `package.json` script whose launcher calls `runBundled`. */
const launchers: Launcher[] = Object.entries(scripts).flatMap(([script, value]) => {
  const file = /^node (scripts\/[\w-]+\.mjs)$/.exec(value)?.[1];
  if (!file) return [];
  const name = /runBundled\(\s*["']([\w-]+)["']/.exec(readFileSync(join(REPO_ROOT, file), "utf8"))?.[1];
  return name ? [{ script, value, file, name }] : [];
});

/** `file` and every file it imports by a relative path, transitively, each from the repo root. */
function importClosure(file: string): string[] {
  const seen = new Set<string>();
  const visit = (path: string) => {
    if (seen.has(path)) return;
    seen.add(path);
    for (const m of readFileSync(join(REPO_ROOT, path), "utf8").matchAll(/\bfrom\s*["'](\.{1,2}\/[^"']+)["']/g)) {
      const target = posix.join(posix.dirname(path), m[1]!);
      assert.match(target, /\.(ts|mjs)$/, `${path} imports ${m[1]}; a spec may import only the helper and leaf modules by their .ts name`);
      visit(target);
    }
  };
  visit(file);
  return [...seen];
}

/** Every file under `root` with its mtime, so a run that writes or touches anything shows. */
function snapshot(root: string): Map<string, number> {
  const out = new Map<string, number>();
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else out.set(relative(root, path), statSync(path).mtimeMs);
    }
  };
  walk(root);
  return out;
}

const OLD = new Date("2001-01-01T00:00:00Z");
const dirs: string[] = [];

/** A copy of the repo with only what `launcher`'s help needs, its bundle and Peggy parser older than their sources. */
function stageCopy(launcher: Launcher): string {
  const root = mkdtempSync(join(tmpdir(), "run-bundled-"));
  dirs.push(root);
  const put = (path: string, text?: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    if (text === undefined) copyFileSync(join(REPO_ROOT, path), join(root, path));
    else writeFileSync(join(root, path), text);
  };
  put("package.json", '{ "type": "module" }\n');
  put(launcher.file);
  put("scripts/lib/run-bundled.mjs");
  for (const path of importClosure(`src/${launcher.name}/cli-args.ts`)) put(path);
  // A bundle that would exit 9 if it ran, older than every source; a Peggy parser older than its grammar.
  put(`dist/${launcher.name}/cli.bundle.mjs`, "process.exit(9);\n");
  put("src/forms/word.peggy", "start = 'x'\n");
  put("src/generated/word-parser.js", "export {};\n");
  utimesSync(join(root, "dist", launcher.name, "cli.bundle.mjs"), OLD, OLD);
  utimesSync(join(root, "src", "generated", "word-parser.js"), OLD, OLD);
  return root;
}

describe("asksHelp", () => {
  it("is true for --help, --help=json and -h before any `--`, and false after it or without them", () => {
    assert.deepEqual(
      [["--help"], ["-h"], ["x", "--help=json"], ["--", "--help"], ["--helpful"], []].map((argv) => asksHelp(argv)),
      [true, true, true, false, false, false],
    );
  });
});

describe("buildInPlace", () => {
  it("leaves the bundle in place whole until the new one is, and no folder of its own, also when the build fails", () => {
    const outdir = join(mkdtempSync(join(tmpdir(), "build-in-place-")), "dist");
    dirs.push(dirname(outdir));
    const bundle = join(outdir, "cli.bundle.mjs");
    const text = () => readFileSync(bundle, "utf8");
    const build = buildInPlace as (outdir: string, build: (dir: string) => void) => void;
    build(outdir, (dir) => writeFileSync(join(dir, "cli.bundle.mjs"), "first"));
    build(outdir, (mine) => {
      writeFileSync(join(mine, "cli.bundle.mjs"), "sec");
      assert.equal(text(), "first", "a run beside this one reads the old bundle, not half of the new");
      build(outdir, (other) => writeFileSync(join(other, "cli.bundle.mjs"), "another run's"));
      assert.equal(text(), "another run's");
      writeFileSync(join(mine, "cli.bundle.mjs"), "second");
    });
    assert.equal(text(), "second");
    assert.throws(() => build(outdir, () => assert.fail("no build")), /no build/);
    assert.deepEqual([text(), readdirSync(outdir)], ["second", ["cli.bundle.mjs"]]);
  });
});

describe("a bundled CLI's --help never builds", () => {
  after(() => {
    for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
  });

  it("covers the eight bundled CLIs", () => {
    assert.deepEqual(launchers.map((l) => l.script).sort(), ["english-helper", "find", "find-english", "mind-map", "parse", "pegs", "reading", "spec"]);
  });

  for (const launcher of launchers) {
    it(`${launcher.script}: --help prints src/${launcher.name}/cli-args.ts's help and writes nothing`, async () => {
      const { cli } = (await import(join(REPO_ROOT, "src", launcher.name, "cli-args.ts"))) as { cli: { help(usage?: string): string } };
      const root = stageCopy(launcher);
      const before = snapshot(root);
      const env = { ...process.env, INIT_CWD: root, npm_lifecycle_event: launcher.script, npm_lifecycle_script: launcher.value };
      // One spawn a launcher: which flags ask for help is `asksHelp`'s, tested below in process.
      const ran = spawnSync(process.execPath, [launcher.file, "--help"], { cwd: root, env, encoding: "utf8", timeout: 10_000 });
      assert.equal(ran.status, 0, `${launcher.script} --help exited ${ran.status}:\n${ran.stderr}`);
      assert.equal(ran.stdout, cli.help(`npm run ${launcher.script} --`));
      assert.deepEqual(snapshot(root), before, `${launcher.script}'s help wrote or touched a file`);
    });
  }
});
