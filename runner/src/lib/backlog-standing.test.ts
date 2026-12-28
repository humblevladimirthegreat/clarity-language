import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import { type Backlog, explainNext, loadBacklog, next, type Story, type StoryState } from "./backlog.ts";
import { type StoryFile, storyFileText, writeStoryFile } from "./backlog-files.ts";
import {
  clusterItems,
  epicKinds,
  itemClusters,
  epicStanding,
  lastRefill,
  openRefill,
  pruneQuotedItems,
  refillEffort,
  refillFileFront,
  refillId,
  refillRefusal,
  refillStoriesOf,
  setsPriorityByRule,
  urgentItems,
  urgentSummary,
  urgentTagProblems,
  urgentWords,
} from "./backlog-standing.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";

let root: MainCheckout;

function cleanup(): void {
  if (root) forgetStore(root);
  if (root) rmSync(root, { recursive: true, force: true });
}

const STANDING = "**Standing:** stories 5";

const REFILL = [
  "## Refill",
  "",
  "### Phases",
  "",
  "- **P1, the scouts and the writer.** Units: R1, R2.",
  "",
  "### Units",
  "",
  "**R1 Scout.** Agent `scout`, `model: sonnet`, effort `high`.",
  "(1) Search the charter's ground for story `{story}`.",
  "**May edit:** `tmp/scratch/{story}.md`.",
  "",
  "**R2 Writer.** Agent `worker`, `model: opus`, effort `high`.",
  "(1) Write the stories the scout found.",
  "**May edit:** `docs/backlog/stories/`.",
  "",
  "### Rule digest",
  "",
  "> - Write at most the **Standing:** line's stories.",
  ">",
  "> *Reserved:* `AGENTS.md`.",
  "",
  "### Checks",
  "",
  "`npm run backlog -- validate`.",
  "",
  "### Commits",
  "",
  "One commit per unit.",
  "",
  "### Definition of Done",
  "",
  "- The stories are written.",
  "",
].join("\n");

/** The text of standing epic `name` with **Status:** keyword `status`, with `header` lines after its **Status:** line. */
function epicText(name: string, header: string, status = "READY"): string {
  return [
    `# ${name}`,
    "",
    `**Status:** ${status}, 2026-12-01.`,
    header,
    "**Design authority:** none",
    "",
    "## Charter",
    "",
    "Make the tools faster.",
    "",
    "## Kinds",
    "",
    "| Kind | Tier | Rules |",
    "|------|------|-------|",
    "| `dead-code` | auto | No output changes. |",
    "| test-speed | review | Same tests, same verdicts. |",
    "",
    "## Turned down",
    "",
    "None yet.",
    "",
    REFILL,
  ].join("\n");
}

/** A refill story as the backlog reads one just written: `refillFileFront`, `todo`, with no priority. */
function refillStory(epic: string): Omit<Story, "id" | "body"> {
  return { ...refillFileFront(epic), status: "todo", priority: null };
}

function story(id: string, spec: Partial<Story> = {}): Story {
  return { status: "todo", epic: "opt.md", priority: 1, after: [], related: [], size: 1, defer_until: null, id: storyId(id), body: "The part.\n\n## Definition of Done\n\n- The part is done.\n", ...spec };
}

/** What the store of `root` is seeded from: the stories put so far, the refills' states, and `opt.md`'s priority. */
let seeded = new Map<string, Story>();
let states: Record<string, StoryState> = {};
let epics: Record<string, number | null> = {};

/** Writes story `s`'s file in the folder its status belongs in, and seeds the store with it. */
function put(s: Story): void {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, ...front } = s;
  // A story's optional keys may be undefined, which a file's may not; the writer leaves those out.
  const file = { ...front, done: status === "done" } as StoryFile;
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${s.id}.md`), { force: true });
  if (file.done) {
    mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
    writeFileSync(join(root, DONE_STORIES_DIR, `${s.id}.md`), storyFileText(file));
  } else writeStoryFile(root, file);
  seeded.set(s.id, s);
  seedRoot(root, [...seeded.values()], states, epics);
}

/** A checkout with standing epic `opt.md` (priority `priority`, or none), `stories`, and each refill outcome of `refills`. */
function checkout(stories: Story[], priority: number | null = 9, refills: Record<string, { at: string; written: number; auto: number }> = {}): Backlog {
  cleanup();
  root = tempCheckout("backlog-standing-");
  mkdirSync(join(root, EPICS_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_DIR, "opt.md"), epicText("opt.md", STANDING));
  seeded = new Map();
  states = Object.fromEntries(Object.entries(refills).map(([id, refill]) => [id, { refill }]));
  epics = { "opt.md": priority };
  // Every story is in the store before the first seed, which refuses a state for a story it does not list.
  for (const s of stories) seeded.set(s.id, s);
  seedRoot(root, stories, states, epics);
  for (const s of stories) put(s);
  const backlog = loadBacklog(root, new Date());
  backlog.today = "2026-12-05";
  return backlog;
}

/** A done refill story of the old shape, its `epic` naming the standing epic. */
const refill = (id: string): Story => story(id, { kind: "refill", status: "done" });
const reason = (b: Backlog): string | undefined => next(b).passedOver.find((i) => i.name === "opt.md")?.standing?.reason;

describe("backlog-standing: the epic", () => {
  afterEach(cleanup);

  it("reads the Standing line and the Kinds table", () => {
    const text = epicText("opt.md", STANDING);
    assert.deepEqual(epicStanding(text), { stories: 5 });
    assert.deepEqual(epicStanding(epicText("opt.md", "**Standing:** stories 5\n**Source:** `docs/a.md`\n**Passes:** `docs/p.json`")), { stories: 5, source: "docs/a.md", passes: "docs/p.json" });
    assert.equal(epicStanding(epicText("opt.md", "**Priority:** 1")), null);
    const example = "# Epic\n\n**Priority:** 1\n\n## The standing line\n\n```\n**Standing:** stories 5\n```\n";
    assert.equal(epicStanding(example), null, "a Standing line under a heading or in a code block is an example");
    assert.equal(epicStanding(epicText("opt.md", "**Standing:** stories 5, back-off 7")), null, "a Standing line with a back-off does not parse");
    assert.deepEqual(epicKinds(text), [
      { kind: "dead-code", tier: "auto", rules: "No output changes." },
      { kind: "test-speed", tier: "review", rules: "Same tests, same verdicts." },
    ]);
  });

  it("builds the refill story's id", () => {
    assert.deepEqual(
      [refillId("opt.md", "2026-12-05"), refillId("opt", "2026-12-05", ["opt-refill-2026-12-05", "opt-refill-2026-12-05-2"])],
      ["opt-refill-2026-12-05", "opt-refill-2026-12-05-3"],
    );
    assert.equal(refillId("follow-ups.md", "2026-12-15", ["follow-ups-refill-2026-12-15"], "urgent"), "follow-ups-urgent-refill-2026-12-15");
  });
});

describe("backlog-standing: next passes a standing epic over", () => {
  afterEach(cleanup);

  it("passes over an empty standing epic with a priority, names no refill, and writes nothing", () => {
    const b = checkout([]);
    const n = next(b);
    assert.equal(n.story, null);
    assert.equal(reason(b), "standing, nothing ready");
    assert.equal(explainNext(n), ["epic opt.md (p9, standing): passed over, standing, nothing ready", "no story is ready"].join("\n"));
    assert.deepEqual(loadBacklog(root, new Date()).stories, []);
  });

  it("runs a ready story of a standing epic", () => {
    const b = checkout([story("a")]);
    assert.deepEqual([next(b).story?.id, reason(b)], ["a", undefined]);
  });

  it("passes over a standing epic with open stories but none ready, one awaiting review or one blocked", () => {
    const pile = [story("a", { priority: null }), story("b", { priority: null, after: ["a"] }), story("c", { priority: null })];
    const b = checkout(pile);
    assert.equal(next(b).story, null);
    assert.equal(next(b).passedOver[0]?.standing?.awaiting, 2);
    assert.equal(explainNext(next(b)).split("\n")[0], "epic opt.md (p9, standing): passed over, standing, nothing ready");
    const blocked = checkout([story("a", { after: ["elsewhere"] }), story("elsewhere", { epic: null, priority: null })]);
    assert.equal(reason(blocked), "standing, nothing ready");
  });

  it("runs a written refill story with a priority while its epic sorts first", () => {
    const written = story("opt-refill-2026-12-05", { ...refillStory("opt"), priority: 2, body: "Refill opt.md.\n\n**Design authority:** none\n" });
    const b = checkout([written], 1);
    const n = next(b);
    assert.deepEqual([n.story?.id, n.item?.kind, reason(b)], ["opt-refill-2026-12-05", "story", "standing, nothing ready"]);
    assert.doesNotMatch(explainNext(n), /refill {2}<- next/);
  });

  it("lists a standing epic with no priority under no priority", () => {
    const b = checkout([], null);
    const n = next(b);
    assert.equal(n.story, null);
    assert.deepEqual(
      n.noPriority.map((i) => i.name),
      ["opt.md"],
    );
    assert.equal(explainNext(n), ["no story is ready", "epic opt.md (no priority, standing): 0 open, not ready yet"].join("\n"));
  });

  it("refuses a new refill in order: not a standing epic, an open refill, no follow-up items", () => {
    const source = "docs/backlog/follow-ups.md";
    checkout([]);
    writeFileSync(join(root, EPICS_DIR, "plain.md"), epicText("plain.md", "**Depends on:** none"));
    writeFileSync(join(root, EPICS_DIR, "early.md"), epicText("early.md", STANDING, "REFINING"));
    const load = (): Backlog => loadBacklog(root, new Date());
    for (const epic of ["missing.md", "plain.md", "early.md"]) assert.equal(refillRefusal(load(), epic), "not a standing epic", epic);
    assert.equal(refillRefusal(load(), "opt"), null);
    writeFileSync(join(root, EPICS_DIR, "opt.md"), epicText("opt.md", `${STANDING}\n**Source:** \`${source}\``));
    assert.equal(refillRefusal(load(), "opt.md"), "no follow-up items", "a missing Source file holds no items");
    put(story("opt-refill-2026-12-05", refillStory("opt.md")));
    assert.equal(refillRefusal(load(), "opt.md"), "open refill opt-refill-2026-12-05", "an open refill is named before the empty Source");
    writeFileSync(join(root, source), "# Follow-ups\n\n## Items\n\n- 2026-12-05 (`x.md` P1): fix the dead link in `y.md`\n");
    assert.equal(refillRefusal(load(), "opt.md"), "open refill opt-refill-2026-12-05");
    put(story("opt-refill-2026-12-05", { ...refillStory("opt.md"), status: "done" }));
    assert.equal(refillRefusal(load(), "opt.md"), null);
  });

  it("refuses an urgent refill with no tagged item or an open urgent refill, never for an open full refill", () => {
    const source = "docs/backlog/follow-ups.md";
    checkout([]);
    const load = (): Backlog => loadBacklog(root, new Date());
    assert.equal(refillRefusal(load(), "opt.md", "urgent"), "no urgent items", "a standing epic with no Source line has none");
    writeFileSync(join(root, EPICS_DIR, "opt.md"), epicText("opt.md", `${STANDING}\n**Source:** \`${source}\``));
    writeFileSync(join(root, source), "# Follow-ups\n\n## Items\n\n- 2026-12-05 (`x.md` P1): fix the dead link in `y.md`\n");
    assert.equal(refillRefusal(load(), "opt.md", "urgent"), "no urgent items");
    put(story("opt-refill-2026-12-05", refillStory("opt.md")));
    writeFileSync(join(root, source), "# Follow-ups\n\n## Items\n\n- 2026-12-05 (`x.md` P1): **urgent:** a check fails on main. Fix `y.md`.\n");
    assert.equal(refillRefusal(load(), "opt.md", "urgent"), null, "an open full refill does not refuse an urgent one");
    put(story("opt-urgent-refill-2026-12-06", { ...refillFileFront("opt.md", null, "high", "urgent"), status: "todo", priority: null }));
    assert.equal(refillRefusal(load(), "opt.md", "urgent"), "open refill opt-urgent-refill-2026-12-06");
    assert.equal(refillRefusal(load(), "opt.md"), "open refill opt-refill-2026-12-05", "each scope finds its own open refill");
    assert.equal(openRefill(load(), "opt.md", "urgent")?.id, "opt-urgent-refill-2026-12-06");
  });

  it("reads each tagged item's date and reason, and sums them as a count and the oldest's age", () => {
    const source = "docs/backlog/follow-ups.md";
    checkout([]);
    writeFileSync(join(root, EPICS_DIR, "opt.md"), epicText("opt.md", `${STANDING}\n**Source:** \`${source}\``));
    assert.deepEqual(urgentItems(root, source), [], "a missing Source file has none");
    const items = [
      "- 2026-12-10 (`a.md` P1): **urgent:** a check fails on `main`. `x --check` exits 1.",
      "- 2026-12-12 (user): fix the dead link in `y.md`.",
      "- 2026-12-08 (retro): **urgent:** it hides a failure.",
      "  It reads no session.",
    ];
    writeFileSync(join(root, source), `# Follow-ups\n\n## Items\n\n${items.join("\n")}\n\n## Other\n\n- 2026-12-01 (x): **urgent:** not an item.\n`);
    assert.deepEqual(urgentItems(root, source), [{ date: "2026-12-10", reason: "a check fails on `main`" }, { date: "2026-12-08", reason: "it hides a failure" }]);
    const u = urgentSummary({ ...loadBacklog(root, new Date()), today: "2026-12-15" }, "opt");
    assert.deepEqual(u, { count: 2, oldest: "2026-12-08", days: 7 });
    assert.equal(urgentWords(u!), "2 urgent, oldest 7 days");
    assert.equal(urgentWords({ count: 1, oldest: "2026-12-14", days: 1 }), "1 urgent, oldest 1 day");
    writeFileSync(join(root, source), `# Follow-ups\n\n## Items\n\n${items[1]}\n`);
    assert.equal(urgentSummary(loadBacklog(root, new Date()), "opt"), null, "no tagged item");
  });

  it("lists every item whose head names urgent in another shape than the tag", () => {
    const items = [
      "- 2026-12-01 (a): **urgent:** a check fails on main. Fix it.",
      "- 2026-12-02 (b): urgent: a check fails on main.",
      "- 2026-12-03 (c): **Urgent** a check fails.",
      "- 2026-12-04 (d): **urgent:**. Nothing.",
      "- 2026-12-05 (e): fix it. **urgent:** a check fails.",
      "- 2026-12-06 (user, urgent): fix it.",
      "- 2026-12-07 (`follow-ups-urgent-refill-2026-12-06`, checker): fix the urgent-looking id.",
      "- someday (f): **urgent:** it blocks other work.",
    ];
    const problems = urgentTagProblems(`# Follow-ups\n\n## Items\n\n${items.join("\n")}\n`, "f.md");
    const shape = "names `urgent` in another shape than the tag `**urgent:** <reason>.` right after its `(<where>): ` head";
    assert.deepEqual(problems, [
      `\`f.md\` item 2 (2026-12-02): ${shape}`,
      `\`f.md\` item 3 (2026-12-03): ${shape}`,
      `\`f.md\` item 4 (2026-12-04): ${shape}`,
      `\`f.md\` item 5 (2026-12-05): ${shape}`,
      `\`f.md\` item 6 (2026-12-06): ${shape}`,
      "`f.md` item 8 (someday): a tagged item's date is not an ISO date",
    ]);
  });

  it("finds the open refill by its standing field, and skips a done one", () => {
    const b = checkout([story("opt-refill-2026-12-01", { ...refillStory("opt"), status: "done" }), story("opt-refill-2026-12-05", refillStory("opt")), story("a")]);
    assert.equal(openRefill(b, "opt")?.id, "opt-refill-2026-12-05");
    assert.deepEqual(
      refillStoriesOf(b, "opt.md").map((s) => s.id),
      ["opt-refill-2026-12-01", "opt-refill-2026-12-05"],
    );
    assert.equal(openRefill(checkout([story("opt-refill-2026-12-01", { ...refillStory("opt"), status: "done" })]), "opt"), null);
  });

  it("reads the last refill's outcome from the newest done refill, old epic field or new standing field", () => {
    const states = { "opt-refill-2026-11-20": { at: "2026-11-20", written: 3, auto: 1 }, "opt-refill-2026-12-02": { at: "2026-12-02", written: 0, auto: 0 } };
    const old = refill("opt-refill-2026-11-20");
    const recent = story("opt-refill-2026-12-02", { ...refillStory("opt"), status: "done" });
    assert.deepEqual(lastRefill(checkout([recent, old], 9, states), "opt"), { id: "opt-refill-2026-12-02", at: "2026-12-02", written: 0, auto: 0 });
    const older = { ...states, "opt-refill-2026-12-02": { at: "2026-11-01", written: 0, auto: 0 } };
    assert.deepEqual(lastRefill(checkout([recent, old], 9, older), "opt"), { id: "opt-refill-2026-11-20", at: "2026-11-20", written: 3, auto: 1 });
    assert.equal(lastRefill(checkout([]), "opt"), null);
  });

  it("builds the writer's refill front matter", () => {
    assert.deepEqual(refillFileFront("opt", 2), { epic: null, standing: "opt.md", after: [], related: [], effort: "high", size: 2, defer_until: null, cloud: false, kind: "refill" }, "the file's front has no status and no priority");
    assert.equal(refillFileFront("opt", null, "high", "urgent").scope, "urgent");
  });

  it("reads the refill owner's effort from the **Effort:** line of ## Refill, high with none, and throws on a word that is no effort", () => {
    const epicText = (refill: string): string => `# opt.md\n\n**Effort:** max\n\n## Refill\n\nThe refill.\n${refill}\n## Kinds\n\n**Effort:** low\n`;
    assert.deepEqual(
      [refillEffort(epicText("**Effort:** `medium`\n")), refillEffort(epicText("")), refillEffort("# opt.md\n")],
      ["medium", "high", "high"],
    );
    assert.throws(() => refillEffort(epicText("**Effort:** hard\n")), /^Error: the \*\*Effort:\*\* line of `## Refill` names `hard`, no effort/);
  });
});

describe("backlog-standing: clusters of follow-up items", () => {
  /** A **Source:** file's text whose `## Items` holds `items`, each `- <date> (<where>): <text>`. */
  const source = (...items: string[]): string => ["# Follow-ups", "", "## Items", "", ...items.map((t, i) => `- 2026-12-1${i} (story P${i + 1}): ${t}`), ""].join("\n");
  const reply = (fn: string) => `extend \`${fn}\` in \`src/agent/read-reply.ts:40\` for one more frame, beside \`spliceReply\``;

  it("makes one cluster of three items naming one source file, with their shared names, and none of two or of a docs path", () => {
    const python = (n: string) => `- 2026-12-01 (x): ${n} in \`tools/count.py:3\` and \`data/words.csv\` is off.`;
    assert.deepEqual(itemClusters(clusterItems(source(python("a"), python("b"), python("c")), [])).map((c) => c.file), ["tools/count.py"], "in any language");
    const three = itemClusters(clusterItems(source(reply("a"), reply("b"), reply("c")), []));
    assert.deepEqual(three, [
      {
        file: "src/agent/read-reply.ts",
        shared: ["spliceReply"],
        items: ["item 1, 2026-12-10 (story P1)", "item 2, 2026-12-11 (story P2)", "item 3, 2026-12-12 (story P3)"],
      },
    ]);
    assert.deepEqual(itemClusters(clusterItems(source(reply("a"), reply("b")), [])), []);
    const docs = (n: number) => `reword \`docs/guide/clause.md#x\` again (${n})`;
    assert.deepEqual(itemClusters(clusterItems(source(docs(1), docs(2), docs(3)), [])), []);
  });

  it("adds the items the stories quote, and counts once an item under ## Items that a story also quotes", () => {
    const body = (...items: string[]) => ["The part.", "", "**Items**", "", ...items.map((t) => `- 2026-12-01 (user): ${t}`), "", "## Definition of Done", ""].join("\n");
    const items = clusterItems(source(reply("a"), reply("b")), [{ id: "s1", body: body(reply("b")) }, { id: "s2", body: body(reply("b")) }]);
    assert.deepEqual(itemClusters(items), []);
    assert.equal(items[1]!.label, "item 2, 2026-12-11 (story P2), quoted by s1");
    const more = itemClusters(clusterItems(source(reply("a"), reply("b")), [{ id: "s1", body: body(reply("b"), reply("c")) }]));
    assert.deepEqual(more[0]!.items, ["item 1, 2026-12-10 (story P1)", "item 2, 2026-12-11 (story P2), quoted by s1", "story s1"]);
  });

  it("reads a list led by **Items:** as one led by **Items**, and prunes its item from ## Items", () => {
    const quoted = "fix the dead link in `y.md`";
    const body = ["The part.", "", "**Items:**", "", `- 2026-12-01 (user): ${quoted}`, "", "## Definition of Done", ""].join("\n");
    const more = itemClusters(clusterItems(source(reply("a"), reply("b")), [{ id: "s1", body: body.replace(quoted, reply("c")) }]));
    assert.deepEqual(more[0]?.items, ["item 1, 2026-12-10 (story P1)", "item 2, 2026-12-11 (story P2)", "story s1"]);
    try {
      checkout([story("s1", { body })]);
      const file = "docs/backlog/follow-ups.md";
      writeFileSync(join(root, file), ["# Follow-ups", "", "## Items", "", `- 2026-12-01 (user): ${quoted}`, "- 2026-12-02 (user): another item", ""].join("\n"));
      const pruned = pruneQuotedItems(root, file);
      assert.deepEqual(pruned.quoted.map((q) => q.story), ["s1"]);
      assert.equal(pruned.text, ["# Follow-ups", "", "## Items", "", "- 2026-12-02 (user): another item", ""].join("\n"));
    } finally {
      cleanup();
    }
  });

  it("finds the clusters of the follow-ups file of 2026-12-17, before commit 5bf173358", () => {
    // A copy of `git show 5bf173358^:docs/backlog/follow-ups.md`, where two source files were each named by four items.
    const text = readFileSync(new URL("./backlog-clusters-fixture.txt", import.meta.url), "utf8");
    const files = itemClusters(clusterItems(text, [])).map((c) => [c.file, c.items.length]);
    assert.deepEqual(files, [
      ["src/agent/read-reply.ts", 4],
      ["src/agent/translate.ts", 4],
    ]);
  });
});

describe("backlog-standing: commits that set a priority by rule", () => {
  it("knows the audit and carryover commits and no other, a refill commit included", () => {
    assert.deepEqual(
      [
        "refill optimization-refill-2026-12-05: written for optimization.md",
        "audit ledger-foo: passed, priority 0",
        "story-a: planned: 2 phase(s), carryover story written as story-a-rest",
        "story-b: set priority 3",
      ].map(setsPriorityByRule),
      [false, true, true, false],
    );
  });
});
