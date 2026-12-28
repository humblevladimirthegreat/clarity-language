import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { type Backlog, loadBacklog, type Story } from "./backlog.ts";
import { type AreaWeight, overTagLines, setStoryAreas, undeclaredAreaLines } from "./backlog-areas.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { type MainCheckout } from "./checkouts.ts";
import { replay } from "./git-replay.ts";
import { fixtureFiles, SCENES, stories } from "./git-scenes/backlog-areas.ts";
import { STORIES_DIR } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";

/** Each area's reasons, as `area: reasons`. */
const reasons = (weights: readonly AreaWeight[]): string[] => weights.map((w) => `${w.area}: ${w.reasons}`);

describe("measureAreas, on real git's patches", () => {
  const measured = replay(SCENES, "measure").result;
  /** A case's paths and reasons. */
  const of = (name: string): { paths: string[]; reasons: string[] } => {
    const m = measured[name]!;
    assert.ok(m.ok, JSON.stringify(m));
    return { paths: m.paths, reasons: reasons(m.weights) };
  };

  it("weighs each area by its lines, headings, anchors and export lines, leaving test files and upkeep commits out", () => {
    const table: [string, string[]][] = [
      ["overLimit", ["workflow: major: 41 lines"]],
      ["atLimit", ["workflow: minor: 40 lines, 2 files"]],
      ["upkeep", ["workflow: major: 50 lines"]],
      ["heading", ["workflow: major: 1 heading line"]],
      ["anchor", ["workflow: major: 1 removed anchor"]],
      // A heading-like line in code, and an anchor added, are no change of shape.
      ["noShape", ["workflow: minor: 2 lines, 2 files"]],
      ["exportChanged", ["workflow: major: 1 export line"]],
      ["exportRemoved", ["workflow: major: 1 export line"]],
      ["exportAdded", ["workflow: minor: 1 line, 1 file"]],
      ["testLines", ["workflow: minor: 3 lines, 2 files"]],
      // A removed line that looks like a patch header is a changed line.
      ["patchHeader", ["workflow: minor: 2 lines, 1 file"]],
    ];
    assert.deepEqual(table.map(([name]) => of(name).reasons), table.map(([, want]) => want));
  });

  it("lists an own commit's paths: a rename's new path, counted for both areas, a delete's, and a generated file's, counted toward no criterion", () => {
    const table: [string, string[], string[]][] = [
      ["upkeep", ["runner/src/lib/backlog-x.ts"], ["workflow: major: 50 lines"]],
      ["rename", ["scripts/y.ts"], ["workflow: major: 1 rename", "tooling: major: 1 rename"]],
      ["delete", ["src/interpret/a.md"], ["engine: major: 1 delete"]],
      ["generated", ["src/generated/word-parser.js", "src/grammar/sets.generated.ts"], []],
    ];
    assert.deepEqual(table.map(([name]) => of(name)), table.map(([, paths, want]) => ({ paths, reasons: want })));
  });
});

let root: MainCheckout | null = null;
function cleanup(): void {
  if (root) {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
    root = null;
  }
}

function write(path: string, text: string): void {
  mkdirSync(dirname(join(root!, path)), { recursive: true });
  writeFileSync(join(root!, path), text);
}

/** The fixture backlog in a folder with no repository, its store seeded. */
function checkout(): Backlog {
  root = tempCheckout("backlog-areas-");
  rmSync(join(root, ".git"), { recursive: true });
  for (const [path, text] of Object.entries(fixtureFiles())) write(path, text);
  seedRoot(root, stories());
  return loadBacklog(root, new Date());
}

const storyOf = (b: Backlog, id: string): Story => b.stories.find((s) => s.id === id)!;

describe("areas", () => {
  afterEach(cleanup);
  const { result: alpha } = replay(SCENES, "alpha");

  it("prints a story's touched areas with their weights, its undeclared major areas and its declared minor ones", () => {
    assert.deepEqual(alpha.story, [
      "alpha: declared workflow, engine",
      `  touched  language (1), workflow (1), tooling (1), from merge ${alpha.merge.slice(0, 12)}`,
      "  language major: 1 heading line",
      "  workflow major: 50 lines",
      "  tooling  minor: 2 lines, 1 file",
      "  undeclared major language",
      "  declared minor engine",
    ]);
  });

  it("prints every done story's weights, and counts the stories by touched and by major areas, and with --disagree the areas where the line limit and structure or shape disagree", () => {
    assert.deepEqual(alpha.done, [
      `${"alpha".padEnd(40)} language major, workflow major, tooling minor`,
      "measured 1 done stories (1 with no merge commit left out): no area 0, one 0 (0%), two 0 (0%), three or more 1 (100%)",
      "measured major: no area 0, one 0 (0%), two 1 (100%), three or more 0 (0%)",
    ]);
    assert.deepEqual(alpha.disagree.slice(0, 3), [
      `${"alpha".padEnd(40)} language major: 1 heading line; structure or shape under the size limit (4 lines, 1 file)`,
      `${"alpha".padEnd(40)} workflow major: 50 lines; over the size limit with no structure or shape change`,
      "2 areas where size and structure or shape disagree",
    ]);
  });

  it("notes an undeclared major area, not an undeclared minor touch, and names a declared minor area as a possible over-tag", () => {
    const b = checkout();
    const { weights } = alpha;
    assert.deepEqual(undeclaredAreaLines(b, storyOf(b, "alpha"), weights), ["alpha changed area language in substance, which it did not declare (major: 1 heading line)"]);
    assert.deepEqual(overTagLines(b, storyOf(b, "alpha"), weights), ["alpha declared area engine, which measured minor (minor: not touched): a possible over-tag"]);
    const global = { ...storyOf(b, "alpha"), global: true };
    assert.deepEqual([...undeclaredAreaLines(b, global, weights), ...overTagLines(b, global, weights)], []);
  });
});

describe("areas --set", () => {
  afterEach(cleanup);

  const front = (id: string): Record<string, unknown> => JSON.parse(readFileSync(join(root!, STORIES_DIR, `${id}.md`), "utf8").split("---\n")[1]!);

  it("writes a story's own areas, the file's one key changed, and removes them with an empty list, so its epic's line applies", () => {
    const b = checkout();
    const before = readFileSync(join(root!, STORIES_DIR, "beta.md"), "utf8");
    assert.deepEqual(setStoryAreas(b, "beta", ["engine", "workflow"]), ["beta: areas language → engine, workflow"]);
    const after = readFileSync(join(root!, STORIES_DIR, "beta.md"), "utf8");
    assert.equal(after, before.replace('"areas": [\n    "language"\n  ]', '"areas": [\n    "engine",\n    "workflow"\n  ]'));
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
