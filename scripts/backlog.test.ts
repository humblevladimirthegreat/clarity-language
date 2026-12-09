import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, describe, it } from "node:test";
import { mainCheckout } from "./lib/checkouts.ts";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { parseArgs, run } from "./backlog.ts";
import { readStory, type Story, writeStory, writeStoryState } from "./lib/backlog.ts";
import { EPICS_READY_DIR, EPICS_REFINING_DIR, storyFile } from "./lib/plan-paths.ts";
import { writeCloudRecord } from "./lib/run-story-record.ts";
import { LEDGER_PATH } from "./optimization-ledger.ts";

let root = mainCheckout("");

const LEDGER_REL = relative(REPO_ROOT, LEDGER_PATH);

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in epic `e.md` unless `epic: null`; ready by default (todo, priority 1). */
function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id, body: body ?? "The part.\n" };
}

const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n", ...spec });

/** A checkout with epics `e.md` (p1) and `f.md` (p2) in ready/, `r.md` in refining/, and the stories. */
function checkout(stories: Story[]): string {
  root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-cli-")));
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
  return root;
}

const cli = (...argv: string[]) => run(argv, root);

function cleanup(): void {
  if (root) rmSync(root, { recursive: true, force: true });
  root = mainCheckout("");
}

describe("backlog: parseArgs", () => {
  it("reads each command's flags", () => {
    assert.deepEqual(parseArgs(["next", "--explain"]), { command: "next", explain: true, count: null, slots: false, parallel: null });
    assert.deepEqual(parseArgs(["next", "--count", "3", "--slots", "--parallel", "2"]), { command: "next", explain: false, count: 3, slots: true, parallel: 2 });
    assert.deepEqual(parseArgs(["ready", "--epic", "e"]), { command: "ready", epic: "e.md" });
    assert.deepEqual(parseArgs(["graph", "--mermaid"]), { command: "graph", epic: null, mermaid: true });
    assert.deepEqual(parseArgs(["new", "s", "--priority", "1.5", "--after", "a, b", "--part", "The part."]), {
      command: "new",
      id: "s",
      epic: null,
      priority: 1.5,
      after: ["a", "b"],
      part: "The part.",
      kind: null,
      audit: null,
      opportunity: null,
      reload: false,
      cloud: false,
      global: false,
      skipRetro: false,
    });
    assert.deepEqual(parseArgs(["new", "s", "--kind", "move", "--audit", "review", "--opportunity", "k"]), {
      command: "new",
      id: "s",
      epic: null,
      priority: null,
      after: [],
      part: "",
      kind: "move",
      audit: "review",
      opportunity: "k",
      reload: false,
      cloud: false,
      global: false,
      skipRetro: false,
    });
    assert.equal((parseArgs(["new", "s", "--reload"]) as { reload: boolean }).reload, true);
    assert.equal((parseArgs(["new", "s", "--global"]) as { global: boolean }).global, true);
    assert.equal((parseArgs(["new", "s", "--skip-retro"]) as { skipRetro: boolean }).skipRetro, true);
    assert.deepEqual(parseArgs(["refill", "optimization"]), { command: "refill", epic: "optimization.md" });
    assert.deepEqual(parseArgs(["refill", "optimization.md"]), { command: "refill", epic: "optimization.md" });
    assert.throws(() => parseArgs(["refill"]), /`refill` takes one epic name/);
    assert.throws(() => parseArgs(["refill", "e", "--epic", "f"]), /takes no `--epic`/);
  });

  it("refuses an unknown command, a stray flag, a missing value and a bad priority", () => {
    assert.throws(() => parseArgs(["bogus"]), /no command `bogus`/);
    assert.throws(() => parseArgs([]), /no command/);
    assert.throws(() => parseArgs(["next", "--epic", "e"]), /takes no `--epic`/);
    assert.throws(() => parseArgs(["next", "--count", "0"]), /`--count` must be a whole number above 0/);
    for (const n of ["0", "6"]) assert.throws(() => parseArgs(["next", "--slots", "--parallel", n]), { message: `parallel must be 1, 2, 3, 4 or 5, not ${n}` });
    assert.deepEqual(parseArgs(["next", "--slots", "--parallel", "5"]), { command: "next", explain: false, count: null, slots: true, parallel: 5 });
    assert.throws(() => parseArgs(["next", "--parallel", "2"]), /`--parallel` goes with `--slots`/);
    assert.throws(() => parseArgs(["show"]), /takes one story id/);
    assert.throws(() => parseArgs(["new", "s", "--part"]), /`--part` needs a value/);
    assert.throws(() => parseArgs(["new", "s", "--priority", "high"]), /must be a number/);
  });

  it("exits 2 with the usage on a bad command line", () => {
    const { lines, code } = run(["bogus"], "/nonexistent");
    assert.equal(code, 2);
    assert.match(lines.join("\n"), /Usage: npm run backlog -- next/);
  });

  it("prints the header for `--help` or `-h` and exits 0 before any other check", () => {
    for (const argv of [["--help"], ["bogus", "-h"], ["next", "--parallel", "9", "--help"]]) {
      const { lines, code } = run(argv, "/nonexistent");
      assert.equal(code, 0);
      const help = lines.join("\n");
      assert.doesNotMatch(help, /^\/\*\*|^ \*/m);
      for (const flag of ["--explain", "--count N", "--slots", "--parallel N", "--mermaid", "--priority N", "--kind K", "--audit auto|review", "--opportunity KEY", "--reload", "--cloud", "--global", "--skip-retro", "--reverted", "--write"]) {
        assert.ok(help.includes(flag), flag);
      }
      for (const command of ["next", "ready", "show", "graph", "new", "turn-down", "refill", "close-epic", "refine", "follow-ups-prune", "migrate"]) {
        assert.match(help, new RegExp(`^  ${command}\\b`, "m"), command);
      }
    }
  });

  it("exits 1 with the refusal when `refill` names no standing epic", () => {
    try {
      checkout([]);
      assert.deepEqual(cli("refill", "e"), { lines: ["backlog: not a standing epic"], code: 1 });
    } finally {
      cleanup();
    }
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

  it("lists the next stories, each taken counted as merged before the next", () => {
    checkout([story("a", { status: "running" }), story("b"), story("d", { after: ["b"] }), story("g", { epic: "f.md" }), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next", "--count", "4").lines, ["under way: a (e.md, p1)", "1. b (e.md, p1)", "2. d (e.md, p1)", "3. g (f.md, p1)", "4. c (lone, p5)"]);
    assert.deepEqual(cli("next", "--count", "9").lines.slice(-2), ["4. c (lone, p5)", "then no story is ready"]);
    assert.match(cli("next", "--count", "1", "--explain").lines.join("\n"), /^under way: a \(e\.md, p1\)\n1\. b \(e\.md, p1\)\n {4}epic e\.md \(p1\): 2 open/);
  });

  it("shows what each runner slot holds or would start, with the slot checks", () => {
    checkout([story("a", { status: "running" }), story("b"), story("g", { epic: "f.md" }), lone("c", { priority: 5, after: ["g"] })]);
    assert.deepEqual(cli("next", "--slots").lines, ["parallel 1 (default, no settings file)", "slot 1: a (e.md, p1) under way"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2", "--count", "2").lines, [
      "parallel 2 (--parallel)",
      "slot 1: a (e.md, p1) under way",
      "slot 2: g (f.md, p1) next",
      "then:",
      "1. b (e.md, p1)",
      "2. c (lone, p5)",
    ]);
    assert.match(cli("next", "--slots", "--parallel", "2", "--explain").lines.join("\n"), /b +blocked same epic as a/);
    const settings = join(root, "tmp/state/queues/runner.settings.json");
    mkdirSync(join(settings, ".."), { recursive: true });
    writeFileSync(settings, JSON.stringify({ stories: 1, parallel: 2 }));
    assert.equal(cli("next", "--slots").lines[0], "parallel 2 (settings file)");
    cleanup();
    checkout([story("b"), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: b (e.md, p1) next", "slot 2: c (lone, p5) next"]);
    cleanup();
    checkout([story("b"), story("d")]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: b (e.md, p1) next", "slot 2: free: no story passes the slot checks"]);
    cleanup();
    checkout([lone("g", { priority: 1, global: true }), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: c (lone, p5) next", "slot 2: free: no story passes the slot checks"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "1").lines.slice(1), ["slot 1: g (lone, p1) next"]);
    cleanup();
    checkout([story("a", { status: "running" }), story("g", { epic: "f.md", status: "running" }), story("b"), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "3").lines, [
      "parallel 3 (--parallel)",
      "slot 1: a (e.md, p1) under way",
      "slot 2: g (f.md, p1) under way",
      "slot 3: c (lone, p5) next",
    ]);
  });

  it("bug O: passes over a story under way in the cloud in --slots and --count, as plain next does", () => {
    checkout([story("a"), story("g", { epic: "f.md" }), lone("c", { priority: 5 })]);
    writeCloudRecord(root, "a", { session: "s", url: null, fired: "2026-12-07T00:00:00Z", watcher: null });
    assert.deepEqual(cli("next").lines, ["g (f.md, p1)"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: g (f.md, p1) next", "slot 2: c (lone, p5) next"]);
    assert.deepEqual(cli("next", "--count", "3").lines, ["1. g (f.md, p1)", "2. c (lone, p5)", "then no story is ready"]);
  });

  it("bug P: puts a story held at todo off its slot, as the runner does, and counts it for the slot checks", () => {
    checkout([lone("x", { status: "running" }), story("b"), story("h"), lone("c", { priority: 5 })]);
    writeStoryState(root, "h", { held: { by: "x", paths: ["src/a.ts"], why: "footprint", at: "2026-12-07" } });
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: x (lone, p1) under way", "slot 2: c (lone, p5) next", "off slot: h (e.md, p1) held for x"]);
    assert.deepEqual(cli("next", "--count", "1").lines, ["under way: x (lone, p1)", "under way: h (e.md, p1), held off a slot for x", "1. b (e.md, p1)"]);
  });

  it("bug P: counts a story in the cloud for the slot checks, but not a held one against the story it waits for", () => {
    checkout([story("a"), story("b"), lone("c", { priority: 5 })]);
    writeCloudRecord(root, "a", { session: "s", url: null, fired: "2026-12-07T00:00:00Z", watcher: null });
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: c (lone, p5) next", "slot 2: free: no story passes the slot checks"]);
    const held = { by: ["b"], why: "same epic as b", since: "2026-12-07T00:00:00Z", ceiling: null };
    writeCloudRecord(root, "a", { session: null, url: null, fired: null, watcher: null, held });
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: b (e.md, p1) next", "slot 2: c (lone, p5) next"]);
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
    assert.equal(lines.length, 1);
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

  it("writes a story's reload flag only when --reload is given", () => {
    checkout([]);
    assert.equal(cli("new", "r", "--reload").code, 0);
    assert.match(readFileSync(storyFile(root, "r"), "utf8"), /"defer_until": null,\n  "reload": true\n\}/);
    assert.equal(cli("new", "q").code, 0);
    assert.doesNotMatch(readFileSync(storyFile(root, "q"), "utf8"), /reload/);
  });

  it("writes a story's cloud flag only when --cloud is given, after reload", () => {
    checkout([]);
    assert.equal(cli("new", "c", "--cloud").code, 0);
    assert.match(readFileSync(storyFile(root, "c"), "utf8"), /"defer_until": null,\n  "cloud": true\n\}/);
    assert.equal(cli("new", "rc", "--reload", "--cloud").code, 0);
    assert.match(readFileSync(storyFile(root, "rc"), "utf8"), /"reload": true,\n  "cloud": true\n\}/);
    assert.equal(cli("new", "q").code, 0);
    assert.doesNotMatch(readFileSync(storyFile(root, "q"), "utf8"), /cloud/);
  });

  it("writes a story's skipRetro flag only when --skip-retro is given, after global", () => {
    checkout([]);
    assert.equal(cli("new", "k", "--skip-retro").code, 0);
    assert.match(readFileSync(storyFile(root, "k"), "utf8"), /"defer_until": null,\n  "skipRetro": true\n\}/);
    assert.equal(cli("new", "gk", "--global", "--skip-retro").code, 0);
    assert.match(readFileSync(storyFile(root, "gk"), "utf8"), /"global": true,\n  "skipRetro": true\n\}/);
    assert.equal(cli("new", "q").code, 0);
    assert.doesNotMatch(readFileSync(storyFile(root, "q"), "utf8"), /skipRetro/);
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

const STANDING_EPIC = [
  "# s.md",
  "",
  "**Priority:** 4",
  "**Standing:** stories 5",
  "",
  "## Kinds",
  "",
  "| Kind | Tier | Rules |",
  "|------|------|-------|",
  "| `move` | auto | moves only |",
  "| `algorithm` | review | same output |",
  "",
  "## Turned down",
  "<a id=\"turned-down\"></a>",
  "",
  "None yet.",
  "",
  "## Refill",
  "",
  "### Phases",
  "",
].join("\n");

const LEDGER = ["# Optimization ledger", "", "## Opportunities", "", "### slow-scan", "", "- **Cause:** a scan", "- **Status:** queued: t", "", "## Entries", ""].join("\n");

/** The checkout of `checkout(stories)` with standing epic `s.md` and a ledger page with opportunity `slow-scan`. */
function standingCheckout(stories: Story[]): string {
  checkout(stories);
  writeFileSync(join(root, EPICS_READY_DIR, "s.md"), STANDING_EPIC);
  mkdirSync(join(root, LEDGER_REL, ".."), { recursive: true });
  writeFileSync(join(root, LEDGER_REL), LEDGER);
  return root;
}

const epicText = () => readFileSync(join(root, EPICS_READY_DIR, "s.md"), "utf8");
const ledgerText = () => readFileSync(join(root, LEDGER_REL), "utf8");

describe("backlog: standing epics", () => {
  afterEach(cleanup);

  it("passes over a standing epic with nothing ready, and names no refill", () => {
    standingCheckout([]);
    rmSync(join(root, EPICS_READY_DIR, "e.md"));
    assert.deepEqual(cli("next").lines, ["no story is open"]);
    const explained = cli("next", "--explain").lines;
    assert.deepEqual(explained, ["epic s.md (p4, standing): passed over, standing, nothing ready", "no story is ready"]);
  });

  it("runs a written refill story by its priority, ends --count at it, and starts no story beside it", () => {
    const refill = lone("s-refill-2026-12-05", { priority: 0.5, kind: "refill", standing: "s.md" });
    standingCheckout([refill, lone("l", { priority: 2 })]);
    rmSync(join(root, EPICS_READY_DIR, "e.md"));
    assert.deepEqual(cli("next").lines, ["s-refill-2026-12-05 (lone, p0.5)"]);
    assert.deepEqual(cli("next", "--count", "3").lines, ["1. s-refill-2026-12-05 (lone, p0.5)", "the list ends at the refill"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2", "--count", "3").lines, [
      "parallel 2 (--parallel)",
      "slot 1: s-refill-2026-12-05 (lone, p0.5) next",
      "slot 2: free: no story starts beside a refill",
    ]);
  });

  it("lists a standing epic with no priority under --explain when no story is open", () => {
    standingCheckout([]);
    rmSync(join(root, EPICS_READY_DIR, "e.md"));
    writeFileSync(join(root, EPICS_READY_DIR, "s.md"), STANDING_EPIC.replace("**Priority:** 4\n", ""));
    assert.deepEqual(cli("next").lines, ["no story is open"]);
    const explained = cli("next", "--explain");
    assert.equal(explained.code, 0);
    assert.equal(explained.lines[0], "no story is open");
    assert.match(explained.lines.join("\n"), /epic s\.md \(no priority, standing\)/);
  });

  it("writes a story's kind, audit label and opportunity", () => {
    standingCheckout([]);
    assert.equal(cli("new", "m", "--epic", "s", "--kind", "move", "--audit", "auto", "--opportunity", "slow-scan").code, 0);
    const s = readStory(root, "m");
    assert.deepEqual([s.kind, s.audit, s.opportunity, s.priority], ["move", "auto", "slow-scan", null]);
    assert.match(readFileSync(storyFile(root, "m"), "utf8"), /"defer_until": null,\n  "kind": "move",\n  "audit": "auto",\n  "opportunity": "slow-scan"\n\}\n---/);
  });

  it("refuses a kind the epic lacks, auto for a review kind, a bad audit label and a bad key", () => {
    standingCheckout([]);
    assert.match(cli("new", "m", "--epic", "s", "--kind", "zz").lines[0]!, /has no kind `zz` \(kinds: move, algorithm\)/);
    assert.match(cli("new", "m", "--epic", "s", "--kind", "algorithm", "--audit", "auto").lines[0]!, /`algorithm` is `review`/);
    assert.match(cli("new", "m", "--epic", "s", "--audit", "auto").lines[0]!, /needs a kind whose tier is `auto`/);
    assert.match(cli("new", "m", "--audit", "maybe").lines[0]!, /`--audit` must be one of auto, review/);
    assert.match(cli("new", "m", "--opportunity", "Bad Key").lines[0]!, /ledger cause key/);
    assert.equal(existsSync(storyFile(root, "m")), false);
  });
});

describe("backlog: turn-down", () => {
  afterEach(cleanup);

  const standing = (id: string, spec: StorySpec = {}) => story(id, { epic: "s.md", priority: null, kind: "move", audit: "auto", ...spec });

  it("reads its arguments", () => {
    assert.deepEqual(parseArgs(["turn-down", "a", "too big", "--reverted"]), { command: "turn-down", id: "a", reason: "too big", reverted: true });
    assert.throws(() => parseArgs(["turn-down", "a"]), /takes a story id and a reason/);
    assert.throws(() => parseArgs(["turn-down", "a", "r", "--epic", "e"]), /takes no `--epic`/);
  });

  it("deletes a story not started, records it, and dismisses its opportunity", () => {
    standingCheckout([standing("t", { opportunity: "slow-scan" }), standing("u")]);
    writeStoryState(root, "t", { phase: "P1" });
    const { lines, code } = cli("turn-down", "t", "not worth it");
    assert.equal(code, 0, lines.join("\n"));
    assert.equal(existsSync(storyFile(root, "t")), false);
    assert.equal(existsSync(storyFile(root, "t").replace(/\.md$/, ".state.json")), false);
    const text = epicText();
    assert.match(text, /## Turned down\n<a id="turned-down"><\/a>\n\n- \d{4}-\d\d-\d\d, `t`, `move`: not worth it\n\n## Refill/);
    assert.doesNotMatch(text, /None yet/);
    assert.match(ledgerText(), /- \*\*Status:\*\* dismissed/);
    assert.ok(lines.some((l) => l === "set opportunity slow-scan to dismissed"));
    assert.equal(cli("turn-down", "u", "also no").code, 0);
    assert.match(epicText(), /`t`, `move`: not worth it\n- \S+, `u`, `move`: also no\n\n## Refill/);
  });

  it("refuses a story started, one named in after, a lone story, and an unknown id, and writes nothing", () => {
    const stories = [standing("p", { status: "planned" }), standing("r", { status: "running" }), standing("g", { status: "finishing" }), standing("d", { status: "done" })];
    standingCheckout([...stories, standing("a"), standing("b", { after: ["a"] }), standing("c", { after: ["a"] }), lone("l")]);
    const before = [epicText(), ledgerText()];
    for (const [id, status] of [["p", "planned"], ["r", "running"], ["g", "finishing"]] as const)
      assert.deepEqual(cli("turn-down", id, "no"), { lines: [`backlog: story \`${id}\` is ${status}: only a story that has not started is turned down`], code: 2 });
    assert.match(cli("turn-down", "d", "no").lines[0]!, /is done: .*takes `--reverted`/);
    assert.deepEqual(cli("turn-down", "a", "no").lines, ["backlog: story `a` is named in `after` by b, c"]);
    assert.match(cli("turn-down", "l", "no").lines[0]!, /is a lone story/);
    assert.match(cli("turn-down", "zz", "no").lines[0]!, /no story `zz`/);
    for (const id of ["p", "r", "g", "d", "a", "l"]) assert.ok(existsSync(storyFile(root, id)), id);
    assert.deepEqual([epicText(), ledgerText()], before);
  });

  it("refuses an epic with no Turned down section and an opportunity the ledger lacks, and writes nothing", () => {
    standingCheckout([story("a"), standing("o", { opportunity: "no-such-key" })]);
    assert.match(cli("turn-down", "a", "no").lines[0]!, /epic `e\.md` has no `## Turned down` section/);
    const before = epicText();
    assert.match(cli("turn-down", "o", "no").lines[0]!, /no opportunity no-such-key/);
    assert.equal(epicText(), before);
    assert.ok(existsSync(storyFile(root, "a")) && existsSync(storyFile(root, "o")));
  });

  it("with --reverted, keeps a done auto story, records it and sets its kind's tier to review", () => {
    standingCheckout([standing("d", { status: "done", opportunity: "slow-scan" })]);
    const { lines, code } = cli("turn-down", "d", "broke the build", "--reverted");
    assert.equal(code, 0, lines.join("\n"));
    assert.ok(existsSync(storyFile(root, "d")));
    const text = epicText();
    assert.match(text, /- \S+, `d`, `move`, reverted: broke the build\n/);
    assert.match(text, /\| `move` \| review \| moves only \|/);
    assert.match(text, /\| `algorithm` \| review \| same output \|/);
    assert.match(ledgerText(), /- \*\*Status:\*\* dismissed/);
  });

  it("with --reverted, refuses a story not done, one labelled review, and one with no kind", () => {
    standingCheckout([standing("t"), standing("v", { status: "done", audit: "review" }), standing("k", { status: "done", kind: undefined })]);
    const before = epicText();
    assert.match(cli("turn-down", "t", "no", "--reverted").lines[0]!, /is todo, `auto`: `--reverted` records a done `auto` story/);
    assert.match(cli("turn-down", "v", "no", "--reverted").lines[0]!, /is done, `review`: `--reverted`/);
    assert.match(cli("turn-down", "k", "no", "--reverted").lines[0]!, /names no kind/);
    assert.equal(epicText(), before);
  });

  it("deletes a refill not started, with its state file, and writes no Turned down line; a plain story still gets its line", () => {
    standingCheckout([standing("rf", { kind: "refill", priority: 0 }), standing("m")]);
    writeStoryState(root, "rf", { phase: "P1" });
    const before = epicText();
    assert.deepEqual(cli("turn-down", "rf", "not needed"), { lines: ["deleted refill rf"], code: 0 });
    assert.equal(existsSync(storyFile(root, "rf")), false);
    assert.equal(existsSync(storyFile(root, "rf").replace(/\.md$/, ".state.json")), false);
    assert.equal(epicText(), before);
    assert.equal(cli("turn-down", "m", "no").code, 0);
    assert.match(epicText(), /- \S+, `m`, `move`: no\n\n## Refill/);
    assert.doesNotMatch(epicText(), /`rf`/);
  });

  it("refuses a refill that has started, by its status or its takenUp, and writes nothing", () => {
    standingCheckout([standing("rr", { kind: "refill", status: "running" }), standing("rt", { kind: "refill" })]);
    writeStoryState(root, "rt", { takenUp: "2026-12-01T00:00:00Z" });
    const before = epicText();
    for (const id of ["rr", "rt"]) {
      assert.deepEqual(cli("turn-down", id, "no"), { lines: [`backlog: refill ${id} has started`], code: 2 });
      assert.ok(existsSync(storyFile(root, id)), id);
    }
    assert.equal(epicText(), before);
  });
});

describe("backlog: follow-ups-prune", () => {
  afterEach(cleanup);

  const SOURCE = "docs/backlog/follow-ups.md";
  const ITEMS_LINE = "**Items** (`docs/backlog/follow-ups.md`):";
  const SOURCE_LINES = [
    "# Follow-ups",
    "",
    "How to add one:",
    "",
    "- 2026-12-01 (`x.md` P1): fix the dead link in `y.md`",
    "",
    "## Items",
    "",
    "- 2026-12-05 (`a.md` P1): fix the dead link in `y.md`",
    "- 2026-12-05 (`a.md` P2): rename `z` in `w.ts`",
    "- 2026-12-06 (retro of `b.md`): a long item",
    "  continued here",
    "- 2026-12-07 (user): quoted only outside a list",
    "",
  ];

  /** A checkout with standing epic `follow-ups.md` naming {@link SOURCE}, the source file, a done story and a todo one quoting items. */
  function pruneCheckout(): string {
    checkout([
      story("d", { status: "done", body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-05 (\`a.md\` P1): "fix the dead link in \`y.md\`"\n\n**Definition of Done:** it passes.\n` }),
      story("t", {
        body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-06 (retro of \`b.md\`): “a long item continued here”\n\nThen a paragraph.\n\n- 2026-12-07 (user): "quoted only outside a list"\n`,
      }),
    ]);
    writeFileSync(join(root, EPICS_READY_DIR, "follow-ups.md"), `# Follow-ups\n\n**Standing:** stories 40\n**Source:** \`${SOURCE}\`\n\n## Problem\n`);
    writeFileSync(join(root, SOURCE), SOURCE_LINES.join("\n"));
    return root;
  }

  const sourceText = () => readFileSync(join(root, SOURCE), "utf8");

  it("reads its flag", () => {
    assert.deepEqual(parseArgs(["follow-ups-prune", "--write"]), { command: "follow-ups-prune", write: true });
    assert.deepEqual(parseArgs(["follow-ups-prune"]), { command: "follow-ups-prune", write: false });
    assert.throws(() => parseArgs(["follow-ups-prune", "x"]), /takes no argument/);
  });

  it("lists the items a story quotes in an Items list and writes nothing without --write", () => {
    pruneCheckout();
    const out = cli("follow-ups-prune");
    assert.equal(out.code, 0);
    assert.deepEqual(out.lines, ["2026-12-05 (`a.md` P1): quoted by d", "2026-12-06 (retro of `b.md`): quoted by t", `2 item(s) of ${SOURCE} a story already quotes`]);
    assert.equal(sourceText(), SOURCE_LINES.join("\n"));
  });

  it("with --write, removes the quoted items and keeps every other line byte for byte", () => {
    pruneCheckout();
    const out = cli("follow-ups-prune", "--write");
    assert.equal(out.code, 0);
    assert.equal(out.lines.at(-1), "removed 2");
    const kept = SOURCE_LINES.filter((_, i) => ![8, 10, 11].includes(i));
    assert.equal(sourceText(), kept.join("\n"));
    assert.match(sourceText(), /rename `z` in `w\.ts`/, "an item no story quotes stays");
    assert.match(sourceText(), /quoted only outside a list/, "an item quoted outside an Items list stays");
    assert.deepEqual(cli("follow-ups-prune", "--write").lines, [`0 item(s) of ${SOURCE} a story already quotes`, "removed 0"]);
  });

  it("says so and exits 0 when the epic is missing or names no Source file", () => {
    checkout([]);
    assert.deepEqual(cli("follow-ups-prune"), { lines: ["no standing epic `follow-ups.md` in `docs/backlog/epics/ready/`"], code: 0 });
    writeFileSync(join(root, EPICS_READY_DIR, "follow-ups.md"), "# Follow-ups\n\n**Standing:** stories 40\n\n## Problem\n");
    assert.deepEqual(cli("follow-ups-prune"), { lines: ["epic `follow-ups.md` has no **Source:** line"], code: 0 });
  });
});

describe("backlog: migrate", () => {
  afterEach(cleanup);

  it("takes no flag and no argument", () => {
    assert.deepEqual(parseArgs(["migrate"]), { command: "migrate" });
    assert.throws(() => parseArgs(["migrate", "--write"]), /`migrate` takes no `--write`/);
    assert.throws(() => parseArgs(["migrate", "x"]), /takes no argument/);
  });

  it("exits 2 with the usage on `--write`, before it reads the backlog", () => {
    const { lines, code } = run(["migrate", "--write"], "/nonexistent");
    assert.equal(code, 2);
    assert.deepEqual(lines.slice(0, 1), ["backlog: `migrate` takes no `--write`"]);
    assert.match(lines.join("\n"), /npm run backlog -- migrate$/m);
  });

  it("reports a checkout that is no git repository, every priority undated, and exits 0", () => {
    checkout([story("a", { priority: 2 }), story("b", { priority: null, skipRetro: true }), lone("c", { status: "planned", priority: 1.5 })]);
    writeStoryState(root, "c", { phases: ["1", "2"], phase: "1" });
    const out = cli("migrate");
    assert.deepEqual(out.lines, [
      "stories: 3 (todo 2, planned 1)",
      "stories in docs/backlog/stories/: 3",
      "state files read: 1",
      "story priorities: 2 (user 2); stories with none: 1",
      "epic priorities: 3 (user 3)",
      "undated priorities, given the time of this run: 5 (story a, story c, epic e.md, epic f.md, epic r.md)",
      "stories with skipRetro: 1",
      "epics: 3 (with a priority 3; without 0, which get no record)",
      "created, stories: filled 0, missing 3",
      "created, epics with a priority: filled 0, missing 3",
      "records: 3 stories, 3 epics",
      "could not carry over: 0",
      "backlog problems, not counted above: 0",
      "migrate --write would refuse on: 0 cloud record(s), 0 origin/run/* branch(es)",
      "dry run: no database was written and no file changed",
    ]);
    assert.equal(out.code, 0);
  });
});
