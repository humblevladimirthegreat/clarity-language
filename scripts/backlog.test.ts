import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { parseArgs, run } from "./backlog.ts";
import { readStory, type Story, writeStory, writeStoryState } from "./lib/backlog.ts";
import { BACKLOG_QUEUE_FILE, EPICS_READY_DIR, EPICS_REFINING_DIR, storyFile } from "./lib/plan-paths.ts";

let root = "";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in epic `e.md` unless `epic: null`; ready by default (todo, priority 1, listed by the standing request). */
function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id, body: body ?? "The part.\n" };
}

const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n", ...spec });

/** A checkout with epics `e.md` (p1) and `f.md` (p2) in ready/, `r.md` in refining/, the stories, and one standing request listing them. */
function checkout(stories: Story[]): string {
  root = mkdtempSync(join(tmpdir(), "backlog-cli-"));
  const epics: [string, string][] = [
    [`${EPICS_READY_DIR}/e.md`, "**Priority:** 1\n"],
    [`${EPICS_READY_DIR}/f.md`, "**Priority:** 2\n"],
    [`${EPICS_REFINING_DIR}/r.md`, "**Priority:** 3\n"],
  ];
  for (const [rel, header] of epics) {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), `# ${rel}\n\n${header}\n## Problem\n`);
  }
  for (const s of stories) writeStory(root, s);
  mkdirSync(join(root, BACKLOG_QUEUE_FILE, ".."), { recursive: true });
  writeFileSync(join(root, BACKLOG_QUEUE_FILE), JSON.stringify({ standingRequests: [{ date: "2026-12-05", text: "Run them.", stories: stories.map((s) => s.id) }], phasePrice: 1 }));
  return root;
}

const cli = (...argv: string[]) => run(argv, root);

function cleanup(): void {
  if (root) rmSync(root, { recursive: true, force: true });
  root = "";
}

describe("backlog: parseArgs", () => {
  it("reads each command's flags", () => {
    assert.deepEqual(parseArgs(["next", "--explain"]), { command: "next", explain: true });
    assert.deepEqual(parseArgs(["ready", "--epic", "e"]), { command: "ready", epic: "e.md" });
    assert.deepEqual(parseArgs(["graph", "--mermaid"]), { command: "graph", epic: null, mermaid: true });
    assert.deepEqual(parseArgs(["new", "s", "--priority", "1.5", "--after", "a, b", "--part", "The part."]), {
      command: "new",
      id: "s",
      epic: null,
      priority: 1.5,
      after: ["a", "b"],
      part: "The part.",
    });
    assert.deepEqual(parseArgs(["new", "s"]), { command: "new", id: "s", epic: null, priority: null, after: [], part: "" });
  });

  it("refuses an unknown command, a stray flag, a missing value and a bad priority", () => {
    assert.throws(() => parseArgs(["bogus"]), /no command `bogus`/);
    assert.throws(() => parseArgs([]), /no command/);
    assert.throws(() => parseArgs(["next", "--epic", "e"]), /takes no `--epic`/);
    assert.throws(() => parseArgs(["show"]), /takes one story id/);
    assert.throws(() => parseArgs(["new", "s", "--part"]), /`--part` needs a value/);
    assert.throws(() => parseArgs(["new", "s", "--priority", "high"]), /must be a number/);
  });

  it("exits 2 with the usage on a bad command line", () => {
    const { lines, code } = run(["bogus"], "/nonexistent");
    assert.equal(code, 2);
    assert.match(lines.join("\n"), /Usage: npm run backlog -- next/);
  });
});

describe("backlog: next, ready, show", () => {
  afterEach(cleanup);

  it("names the next story, or why there is none", () => {
    checkout([story("a", { priority: 2 }), story("b", { after: ["a"] }), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next"), { lines: ["a (e.md, p2)"], code: 0 });
    const explained = cli("next", "--explain").lines.join("\n");
    assert.match(explained, /a +ready +p2 +unblocks 1 +<- next/);
    assert.match(explained, /b +blocked after a \(todo\)/);
    cleanup();
    checkout([story("a", { priority: null })]);
    assert.deepEqual(cli("next").lines, ["no story is ready (`next --explain` says why)"]);
    cleanup();
    checkout([]);
    assert.deepEqual(cli("next").lines, ["no story is open"]);
    assert.deepEqual(cli("next", "--explain"), { lines: ["no story is open"], code: 0 });
  });

  it("lists the ready stories, all or in one epic", () => {
    checkout([story("a"), story("b", { after: ["a"] }), story("g", { epic: "f.md" }), lone("c")]);
    assert.deepEqual(cli("ready").lines.map((l) => l.split(/\s+/)[0]), ["a", "g", "c"]);
    assert.deepEqual(cli("ready", "--epic", "f").lines.map((l) => l.split(/\s+/)[0]), ["g"]);
    assert.deepEqual(cli("ready", "--epic", "r").lines, ["no story of r.md is ready"]);
  });

  it("shows one story's fields, blocks, unblocks and state", () => {
    checkout([story("a"), story("b", { after: ["a"], size: 3 })]);
    writeStoryState(root, "b", { phase: "P2", rest: true, phases: ["P1", "P2"], costs: [{ phase: "P1", units: 2, delta: 3 }], stop: { reason: "window", at: "2026-12-05" } });
    const out = cli("show", "b").lines.join("\n");
    assert.match(out, /^b: todo, e\.md, p1, size 3/);
    assert.match(out, /part +The part\./);
    assert.match(out, /blocked +after a \(todo\)/);
    assert.match(out, /phase +P2 \(rest\) of P1, P2/);
    assert.match(out, /stopped +window/);
    assert.match(cli("show", "a").lines.join("\n"), /unblocks b/);
    assert.deepEqual(cli("show", "zz"), { lines: ["backlog: no story `zz`"], code: 2 });
  });
});

describe("backlog: graph", () => {
  afterEach(cleanup);

  it("draws the top level by priority, each epic's stories nested", () => {
    checkout([story("g", { epic: "f.md" }), story("a"), story("b", { after: ["a"], status: "done" }), lone("c", { priority: 1.5 }), lone("d", { priority: null })]);
    const lines = cli("graph").lines;
    assert.deepEqual(
      lines.map((l) => l.trim().split(" ").slice(0, 2).join(" ")),
      ["epic e.md", "├─ a", "└─ b", "story c", "epic f.md", "└─ g", "story d"],
    );
    assert.match(lines[0]!, /\(p1, ready\/\)/);
    assert.match(lines[2]!, /done .*after a/);
    assert.deepEqual(cli("graph", "--epic", "f").lines.length, 2);
  });

  it("writes a Mermaid block with an edge for each after link", () => {
    checkout([story("a"), story("b", { after: ["a"] })]);
    const lines = cli("graph", "--mermaid").lines;
    assert.equal(lines[0], "```mermaid");
    assert.equal(lines.at(-1), "```");
    assert.ok(lines.includes("  s_a --> s_b"));
    assert.ok(lines.some((l) => l.includes('subgraph e0["e.md (p1)"]')));
  });
});

describe("backlog: new", () => {
  afterEach(cleanup);

  it("writes a story in an epic, in the canonical shape", () => {
    checkout([story("a")]);
    const { lines, code } = cli("new", "b", "--epic", "e", "--priority", "1.5", "--after", "a", "--part", "The second part.");
    assert.equal(code, 0);
    assert.match(lines[0]!, /wrote .*b\.md \(e\.md, p1\.5\)/);
    assert.match(lines[1]!, /no standing request lists it/);
    const s = readStory(root, "b");
    assert.deepEqual({ ...s }, { status: "todo", epic: "e.md", priority: 1.5, after: ["a"], related: [], size: null, defer_until: null, id: "b", body: "The second part.\n" });
  });

  it("writes a lone story whose body is the part, with no priority", () => {
    checkout([]);
    assert.equal(cli("new", "c", "--part", "The whole spec.").code, 0);
    const text = readFileSync(storyFile(root, "c"), "utf8");
    assert.match(text, /"epic": null,\n  "priority": null,/);
    assert.ok(text.endsWith("---\nThe whole spec.\n"));
  });

  it("refuses a taken or bad id, an epic not ready, and an unknown after", () => {
    checkout([story("a")]);
    assert.match(cli("new", "a").lines[0]!, /story `a` exists/);
    assert.match(cli("new", "Bad").lines[0]!, /not a story id/);
    assert.match(cli("new", "b", "--epic", "zz").lines[0]!, /no epic `zz\.md`/);
    assert.match(cli("new", "b", "--epic", "r").lines[0]!, /epic `r\.md` is not ready/);
    assert.match(cli("new", "b", "--after", "x").lines[0]!, /names no story: x/);
    assert.equal(existsSync(storyFile(root, "b")), false);
  });

  it("writes a story for an epic with no priority", () => {
    checkout([]);
    writeFileSync(join(root, EPICS_READY_DIR, "n.md"), "# n\n\n## Problem\n");
    assert.equal(cli("new", "b", "--epic", "n.md").code, 0);
    assert.match(cli("next", "--explain").lines.join("\n"), /epic n\.md \(no priority\): 1 open, not ready yet/);
  });
});
