import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { type Backlog, loadBacklog, type Story } from "./backlog.ts";
import { doneAreasLines, measureAreas, OWN_LOG_ARGS, overTagLines, setStoryAreas, storyAreasLines, undeclaredAreaLines } from "./backlog-areas.ts";
import { storyFileText, storyFileSchema, type StoryFile } from "./backlog-files.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "./checkouts.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { testRepo } from "./test-repo.ts";
import { git } from "./git-run.ts";
import { gitCalls, mockGit } from "./git-mock.ts";

/** One commit of a `git log -p -U0 --format=%x1e%s`, as `readOwnChanges` reads it. */
const commit = (subject: string, ...diffs: string[]): string => `\x1e${subject}\n\n${diffs.join("")}`;
/** A file's modification, with its `+` and `-` lines. */
const modified = (path: string, lines: string[]): string => `diff --git a/${path} b/${path}\nindex 1111111..2222222 100644\n--- a/${path}\n+++ b/${path}\n@@ -1 +1 @@\n${lines.join("\n")}\n`;
/** `n` added lines. */
const added = (n: number): string[] => Array.from({ length: n }, (_, i) => `+const x${i} = ${i};`);
/** Each area's reasons, as `area: reasons`. */
const reasons = (log: string): string[] => measureAreas(log).weights.map((w) => `${w.area}: ${w.reasons}`);

describe("measureAreas", () => {
  it("measures an area major over the line limit, and minor at it", () => {
    assert.deepEqual(reasons(commit("a C1: x", modified("scripts/lib/backlog-x.ts", added(41)))), ["workflow: major: 41 lines"]);
    assert.deepEqual(reasons(commit("a C1: x", modified("scripts/lib/backlog-x.ts", added(30)), modified("scripts/lib/run-queue-x.ts", added(10)))), ["workflow: minor: 40 lines, 2 files"]);
  });

  it("adds the lines of every own commit, and leaves the upkeep commits out", () => {
    const log = commit("a C1: x", modified("scripts/lib/backlog-x.ts", added(25))) + commit("a C2: y", modified("scripts/lib/backlog-x.ts", added(25))) + commit("optimization OPT-1: tip", modified(".claude/agents/worker.md", added(90)));
    const m = measureAreas(log);
    assert.deepEqual(m.paths, ["scripts/lib/backlog-x.ts"]);
    assert.deepEqual(reasons(log), ["workflow: major: 50 lines"]);
  });

  it("counts a rename for both paths' areas, and lists its new path", () => {
    const rename = "diff --git a/docs/meta/procedures/x.md b/scripts/y.ts\nsimilarity index 100%\nrename from docs/meta/procedures/x.md\nrename to scripts/y.ts\n";
    const m = measureAreas(commit("a C1: move", rename));
    assert.deepEqual(m.paths, ["scripts/y.ts"]);
    assert.deepEqual(reasons(commit("a C1: move", rename)), ["workflow: major: 1 rename", "tooling: major: 1 rename"]);
  });

  it("counts a delete, and lists its path", () => {
    const del = "diff --git a/src/interpret/a.md b/src/interpret/a.md\ndeleted file mode 100644\nindex 1111111..0000000\n--- a/src/interpret/a.md\n+++ /dev/null\n@@ -1 +0,0 @@\n-text\n";
    const m = measureAreas(commit("a C1: drop", del));
    assert.deepEqual(m.paths, ["src/interpret/a.md"]);
    assert.deepEqual(reasons(commit("a C1: drop", del)), ["engine: major: 1 delete"]);
  });

  it("counts a Markdown heading line added or removed, and an <a id> line removed", () => {
    assert.deepEqual(reasons(commit("a C1: x", modified("docs/meta/procedures/x.md", ["+## New", "+", "+Text."]))), ["workflow: major: 1 heading line"]);
    assert.deepEqual(reasons(commit("a C1: x", modified("docs/meta/procedures/x.md", ["-<a id=\"old\"></a>", "+<a id=\"new\"></a>"]))), ["workflow: major: 1 removed anchor"]);
    // A heading-like line in code, and an anchor added, are no change of shape.
    assert.deepEqual(reasons(commit("a C1: x", modified("scripts/lib/backlog-x.ts", ["+## not a heading"]), modified("docs/meta/procedures/x.md", ["+<a id=\"new\"></a>"]))), ["workflow: minor: 2 lines, 2 files"]);
  });

  it("counts an export line removed or changed in .ts and .mjs, but not one added", () => {
    assert.deepEqual(reasons(commit("a C1: x", modified("scripts/lib/backlog-x.ts", ["-export function f(a: string) {", "+export function f(a: string, b = 1) {"]))), ["workflow: major: 1 export line"]);
    assert.deepEqual(reasons(commit("a C1: x", modified("scripts/hooks/h.mjs", ["-export const gone = 1;"]))), ["workflow: major: 1 export line"]);
    assert.deepEqual(reasons(commit("a C1: x", modified("scripts/lib/backlog-x.ts", ["+export const added = 1;"]))), ["workflow: minor: 1 line, 1 file"]);
  });

  it("counts a generated file toward no criterion, but lists its path", () => {
    const log = commit("a C1: regenerate", modified("src/generated/word-parser.js", ["-export const a = 1;", ...added(90)]), modified("src/grammar/sets.generated.ts", added(90)));
    const m = measureAreas(log);
    assert.deepEqual(m.paths, ["src/generated/word-parser.js", "src/grammar/sets.generated.ts"]);
    assert.deepEqual(m.weights, []);
  });

  it("counts a test file's lines toward no limit", () => {
    assert.deepEqual(reasons(commit("a C1: tests", modified("scripts/lib/backlog-x.test.ts", added(200)), modified("scripts/lib/backlog-x.ts", added(3)))), ["workflow: minor: 3 lines, 2 files"]);
  });

  it("reads a removed line that looks like a patch header as a changed line", () => {
    assert.deepEqual(reasons(commit("a C1: x", modified("docs/meta/procedures/x.md", ["--- a/quoted", "+++ b/quoted"]))), ["workflow: minor: 2 lines, 1 file"]);
  });
});

/** A story of the fixture backlog: todo in epic `e.md` unless the spec says otherwise. */
function story(id: string, spec: Partial<Omit<Story, "id">> = {}): Story {
  return { status: "todo", epic: "e.md", priority: null, after: [], related: [], size: 1, defer_until: null, body: "The part.\n", ...spec, id: storyId(id) };
}

/** What of `s` its file holds. */
function fileOf(s: Story): StoryFile {
  const { status, priority: _p, skipRetro: _s, created: _c, id, body, ...front } = s;
  const set = Object.fromEntries(Object.entries(front).filter(([, value]) => value !== undefined));
  return { ...storyFileSchema.parse(set), id, body, done: status === "done" };
}

let root: MainCheckout | null = null;
function cleanup(): void {
  if (root) {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
    root = null;
  }
}

/** Runs git in `cwd` and asserts it succeeds; its output, trimmed. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.equal(r.ok, true, r.out);
  return r.out;
}

function write(path: string, text: string): void {
  mkdirSync(dirname(join(root!, path)), { recursive: true });
  writeFileSync(join(root!, path), text);
}

/** The fixture's stories: done `alpha` (areas `workflow`, `engine`), todo `beta` (in `e.md`, its own areas), `gamma` (lone) and `nu` (in `n.md`), and done `delta`. */
function stories(): Story[] {
  return [
    story("alpha", { status: "done", epic: null, areas: ["workflow", "engine"] }),
    story("beta", { areas: ["language"] }),
    story("gamma", { epic: null, areas: ["tooling"] }),
    story("nu", { epic: "n.md", areas: ["engine"] }),
    story("delta", { status: "done" }),
  ];
}

/** The fixture backlog's files, by path: epic `e.md` (**Areas:** `tooling`), epic `n.md` (no **Areas:** line), the files `alpha` touches, and the stories' files. */
function fixtureFiles(): Record<string, string> {
  return {
    [join(EPICS_DIR, "e.md")]: "# E\n\n**Status:** READY\n\n**Areas:** `tooling`\n",
    [join(EPICS_DIR, "n.md")]: "# N\n\n**Status:** READY\n",
    "docs/grammar/clause.md": "# Clause\n\nText.\n",
    "scripts/tool.ts": "export const a = 1;\nconst b = 2;\n",
    ".claude/agents/worker.md": "# Worker\n",
    ...Object.fromEntries(stories().map((s) => [join(s.status === "done" ? DONE_STORIES_DIR : STORIES_DIR, `${s.id}.md`), storyFileText(fileOf(s))])),
  };
}

/** The fixture backlog in `at`, with no repository unless `at` is one, and its store seeded. */
function checkout(at?: MainCheckout): Backlog {
  if (at) root = at;
  else {
    root = tempCheckout("backlog-areas-");
    rmSync(join(root, ".git"), { recursive: true });
  }
  for (const [path, text] of Object.entries(fixtureFiles())) write(path, text);
  seedRoot(root, stories());
  return loadBacklog(root, new Date());
}

/**
 * `checkout()` in a git repo whose `main` holds the merge of `alpha`: its own commits add a heading to a grammar page, 50
 * lines to a workflow script and change 2 lines of a tooling script; its optimize commit, left out, rewrites an agent
 * file. The one real repository of this file, for the wiring of `storyAreasLines`; the store's `tmp/` is ignored.
 */
function repo(): Backlog {
  const b = checkout(mainCheckout(testRepo({ files: { ...fixtureFiles(), ".gitignore": "tmp/\n" }, prefix: "backlog-areas-" })));
  const r = root!;
  must(r, "checkout", "-q", "-b", "run/alpha");
  write("docs/grammar/clause.md", "# Clause\n\nText.\n\n## New\n\nMore.\n");
  write("scripts/lib/backlog-x.ts", Array.from({ length: 50 }, (_, i) => `const x${i} = ${i};\n`).join(""));
  must(r, "add", "-A");
  must(r, "commit", "-q", "-m", "alpha C1: the work");
  write("scripts/tool.ts", "export const a = 1;\nconst b = 3;\n");
  must(r, "commit", "-q", "-am", "alpha C2: a fix");
  write(".claude/agents/worker.md", "# Worker\n\n" + "line\n".repeat(60));
  must(r, "commit", "-q", "-am", "optimization OPT-1: a tip");
  must(r, "checkout", "-q", "main");
  must(r, "merge", "-q", "--no-ff", "-m", "alpha: merge run/alpha", "run/alpha");
  return b;
}

/** `alpha`'s merge commit in the mocked git. */
const MERGE = "a".repeat(40);

/** The patch of `alpha`'s own commits as `repo()` makes them, for the mocked git (`OWN_LOG_ARGS`). */
const ALPHA_LOG =
  commit("optimization OPT-1: a tip", modified(".claude/agents/worker.md", added(60))) +
  commit("alpha C2: a fix", modified("scripts/tool.ts", ["-const b = 2;", "+const b = 3;"])) +
  commit("alpha C1: the work", modified("docs/grammar/clause.md", ["+", "+## New", "+", "+More."]), modified("scripts/lib/backlog-x.ts", added(50)));

/** A git that answers `main`'s merges with `alpha`'s, and `alpha`'s own commits with `ALPHA_LOG`. */
const alphaGit = () => mockGit({ "log main --first-parent --merges": `${MERGE} alpha: merge run/alpha\n`, "-c core.quotePath=false log": ALPHA_LOG });

const storyOf = (b: Backlog, id: string): Story => b.stories.find((s) => s.id === id)!;

describe("areas", () => {
  afterEach(cleanup);

  it("prints a story's touched areas with their weights, its undeclared major areas and its declared minor ones", () => {
    const b = repo();
    const merge = must(root!, "rev-parse", "main").slice(0, 12);
    assert.deepEqual(storyAreasLines(root!, b, "alpha"), [
      "alpha: declared workflow, engine",
      `  touched  language (1), workflow (1), tooling (1), from merge ${merge}`,
      "  language major: 1 heading line",
      "  workflow major: 50 lines",
      "  tooling  minor: 2 lines, 1 file",
      "  undeclared major language",
      "  declared minor engine",
    ]);
  });

  it("prints every done story's weights, and counts the stories by touched and by major areas", () => {
    const b = checkout();
    const run = alphaGit();
    assert.deepEqual(doneAreasLines(root!, b, false, run), [
      `${"alpha".padEnd(40)} language major, workflow major, tooling minor`,
      "measured 1 done stories (1 with no merge commit left out): no area 0, one 0 (0%), two 0 (0%), three or more 1 (100%)",
      "measured major: no area 0, one 0 (0%), two 1 (100%), three or more 0 (0%)",
    ]);
    // One log of main's merges, and one of the merge's own commits; none for `delta`, which has no merge.
    assert.deepEqual(gitCalls(run), ["log main --first-parent --merges --format=%H %s", `${OWN_LOG_ARGS.join(" ")} ${MERGE}^1..${MERGE}^2`]);
  });

  it("lists with --disagree the areas where the line limit and structure or shape disagree", () => {
    const b = checkout();
    assert.deepEqual(doneAreasLines(root!, b, true, alphaGit()).slice(0, 3), [
      `${"alpha".padEnd(40)} language major: 1 heading line; structure or shape under the size limit (4 lines, 1 file)`,
      `${"alpha".padEnd(40)} workflow major: 50 lines; over the size limit with no structure or shape change`,
      "2 areas where size and structure or shape disagree",
    ]);
  });

  it("notes an undeclared major area, not an undeclared minor touch, and names a declared minor area as a possible over-tag", () => {
    const b = checkout();
    const { weights } = measureAreas(ALPHA_LOG);
    assert.deepEqual(undeclaredAreaLines(b, storyOf(b, "alpha"), weights), ["alpha changed area language in substance, which it did not declare (major: 1 heading line)"]);
    assert.deepEqual(overTagLines(b, storyOf(b, "alpha"), weights), ["alpha declared area engine, which measured minor (minor: not touched): a possible over-tag"]);
    const global = { ...storyOf(b, "alpha"), global: true };
    assert.deepEqual([...undeclaredAreaLines(b, global, weights), ...overTagLines(b, global, weights)], []);
  });
});

describe("areas --set", () => {
  afterEach(cleanup);

  const front = (id: string): Record<string, unknown> => JSON.parse(readFileSync(join(root!, STORIES_DIR, `${id}.md`), "utf8").split("---\n")[1]!);

  it("writes a story's own areas, the file's one key changed", () => {
    const b = checkout();
    const before = readFileSync(join(root!, STORIES_DIR, "beta.md"), "utf8");
    assert.deepEqual(setStoryAreas(b, "beta", ["engine", "workflow"]), ["beta: areas language → engine, workflow"]);
    const after = readFileSync(join(root!, STORIES_DIR, "beta.md"), "utf8");
    assert.equal(after, before.replace('"areas": [\n    "language"\n  ]', '"areas": [\n    "engine",\n    "workflow"\n  ]'));
  });

  it("removes a story's own areas with an empty list, so its epic's line applies", () => {
    const b = checkout();
    assert.deepEqual(setStoryAreas(b, "beta", []), ["beta: areas language → none of its own (its epic's tooling)"]);
    assert.equal(front("beta")["areas"], undefined);
    assert.deepEqual(loadBacklog(root!, new Date()).stories.find((s) => s.id === "beta")!.areas, undefined);
  });

  it("refuses a done story, an empty list with no epic line to fall back on, and a story not found", () => {
    const b = checkout();
    assert.throws(() => setStoryAreas(b, "delta", ["engine"]), /story `delta` is done: its areas are not rewritten/);
    assert.throws(() => setStoryAreas(b, "gamma", []), /story `gamma` keeps its own areas: it has no epic to fall back on/);
    assert.throws(() => setStoryAreas(b, "nu", []), /story `nu` keeps its own areas: epic `n.md` has no \*\*Areas:\*\* line to fall back on/);
    assert.throws(() => setStoryAreas(b, "nope", ["engine"]), /no story `nope`/);
    assert.deepEqual(front("gamma")["areas"], ["tooling"]);
  });
});
