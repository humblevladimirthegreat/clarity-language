import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { MODEL_CHOICES } from "./agent-words.ts";
import type { BacklogRecords } from "./backlog-commands.ts";
import { type BacklogFiles, joinBacklog, LEGACY_KEYS, loadFiles, parseStoryFile, type StoryFile, storyFileSchema, storyFileText, validateFiles, writeStoryFile } from "./backlog-files.ts";
import { newEpicRecord, newStoryRecord } from "./backlog-record.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, phaseName, epicFile, storyId } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { checkoutAt, type MainCheckout } from "./checkouts.ts";

let root: MainCheckout;

type FileSpec = Partial<Omit<StoryFile, "id">>;

/** A story file in epic `e.md` unless `epic: null`, at effort `high` and not cloud-safe unless `spec` says otherwise. */
function file(id: string, spec: FileSpec = {}): StoryFile {
  return { epic: "e.md", after: [], related: [], effort: "high", size: 1, defer_until: null, cloud: false, body: "The part.\n", done: false, ...spec, id: storyId(id) };
}

/** Epic `name`'s file with **Status:** keyword `status`, in the one epic folder unless `folder` names an old one. */
function epic(name: string, header = "", status = "READY", folder: string = EPICS_DIR): [string, string] {
  return [`${folder}/${name}`, `# ${name}\n\n**Status:** ${status}\n${header}\n**Areas:** \`tooling\`\n\n## Problem\n`];
}

/** Writes `text` at `rel` under the temp checkout. */
function put(rel: string, text: string): void {
  mkdirSync(join(root, rel, ".."), { recursive: true });
  writeFileSync(join(root, rel), text);
}

/** Story `id`'s file with frontmatter `front`, as a person or an old writer left it; in `done/` when `done`. */
function putStory(id: string, front: Record<string, unknown>, done = false): void {
  put(`${done ? DONE_STORIES_DIR : STORIES_DIR}/${id}.md`, `---\n${JSON.stringify(front, null, 2)}\n---\nThe part.\n`);
}

/** A temp checkout, not a git repository, with `stories` written by `writeStoryFile` (a done one moved to `done/` by hand) and `files`. */
function checkout(stories: StoryFile[], files: [string, string][] = [epic("e.md")]): BacklogFiles {
  root = tempCheckout("backlog-files-");
  for (const [rel, text] of files) put(rel, text);
  for (const s of stories) {
    if (s.done) put(`${DONE_STORIES_DIR}/${s.id}.md`, storyFileText(s));
    else writeStoryFile(root, s);
  }
  return loadFiles(root, new Date());
}

function cleanup(): void {
  if (root) rmSync(root, { recursive: true, force: true });
}

const NO_RECORDS: BacklogRecords = { stories: {}, epics: {}, settings: {} };

describe("backlog files: a story file", () => {
  afterEach(cleanup);

  /** Every key of the schema, each with a value that is not its default. */
  const full: StoryFile = {
    epic: "e.md",
    after: ["b"],
    related: ["c"],
    supersedes: ["d"],
    from: "b",
    capSplit: true,
    effort: "medium",
    model: "fable",
    size: 2,
    defer_until: "2027-01-31",
    reload: true,
    cloud: false,
    global: true,
    areas: ["workflow", "tooling"],
    kind: "fix",
    standing: "opt.md",
    scope: "urgent",
    audit: "review",
    opportunity: "slow-verify",
    id: storyId("a"),
    body: "The part.\n\nMore of it.\n",
    done: false,
  };

  it("round-trips each key that stays, in one order", () => {
    assert.deepEqual(Object.keys(storyFileSchema.shape).sort(), Object.keys(full).filter((k) => !["id", "body", "done"].includes(k)).sort());
    root = tempCheckout("backlog-files-");
    const path = writeStoryFile(root, full);
    assert.equal(path, join(root, STORIES_DIR, "a.md"));
    const text = readFileSync(path, "utf8");
    assert.deepEqual(Object.keys(JSON.parse(text.slice(4, text.indexOf("\n---\n", 3))) as object), Object.keys(storyFileSchema.shape));
    const files = loadFiles(root, new Date());
    assert.deepEqual([files.stories, files.problems, files.legacy], [[full], [], []]);
    assert.equal(storyFileText(files.stories[0]!), text);
  });

  it("reads a left-out link list as empty, a left-out size and date as null, and leaves a flag that is not set out", () => {
    root = tempCheckout("backlog-files-");
    putStory("a", { epic: null });
    const [a] = loadFiles(root, new Date()).stories;
    assert.deepEqual(a, { epic: null, after: [], related: [], size: null, defer_until: null, id: "a", body: "The part.\n", done: false });
    assert.equal(storyFileText(a!), `---\n${JSON.stringify({ epic: null, after: [], related: [], size: null, defer_until: null }, null, 2)}\n---\nThe part.\n`);
  });

  it("writes only the keys that stay, into stories/, and refuses a done story and a bad value", () => {
    root = tempCheckout("backlog-files-");
    const joined = { ...file("a"), status: "running", priority: 2, skipRetro: true, created: "2026-01-01T00:00:00.000Z" } as StoryFile;
    const text = readFileSync(writeStoryFile(root, joined), "utf8");
    assert.equal(text, `---\n${JSON.stringify({ epic: "e.md", after: [], related: [], effort: "high", size: 1, defer_until: null, cloud: false }, null, 2)}\n---\nThe part.\n`);
    assert.throws(() => writeStoryFile(root, file("b", { done: true })), /^Error: story `b`: a done story's file is in `docs\/backlog\/done\/`/);
    assert.throws(() => writeStoryFile(root, file("c", { defer_until: "soon" })), /^Error: story `c`: `defer_until` must be an ISO date or null$/);
    assert.deepEqual(loadFiles(root, new Date()).stories.map((s) => s.id), ["a"]);
  });

  it("reports an unknown key as a problem, and the file as unparsed", () => {
    root = tempCheckout("backlog-files-");
    putStory("a", { epic: null, owner: "me", sise: 2 });
    putStory("b", { epic: null });
    const files = loadFiles(root, new Date());
    assert.deepEqual([files.problems, files.unparsed, files.stories.map((s) => s.id)], [["story `a`: `owner` is not a key of a story file; `sise` is not a key of a story file"], ["a"], ["b"]]);
  });

  it("names each value the schema refuses", () => {
    const problem = (front: Record<string, unknown>): string => {
      try {
        parseStoryFile(storyId("a"), `---\n${JSON.stringify(front)}\n---\n`, false);
      } catch (e) {
        return (e as Error).message;
      }
      return "";
    };
    const modelProblem = `\`model\` must be one of ${MODEL_CHOICES.join(", ")}, one word with no \`/\`, or left out`;
    const cases: [Record<string, unknown>, string][] = [
      [{}, "`epic` must be an epic's file name or null"],
      [{ epic: " " }, "`epic` must be an epic's file name or null"],
      [{ epic: null, after: "b" }, "`after` must be a list of story ids"],
      [{ epic: null, related: [1, 2] }, "`related` must be a list of story ids"],
      [{ epic: null, supersedes: "b" }, "`supersedes` must be a list of story ids"],
      [{ epic: null, from: 3 }, "`from` must be a story id or null"],
      [{ epic: null, size: -1 }, "`size` must be a number of units or null"],
      [{ epic: null, effort: "extreme" }, "`effort` must be one of low, medium, high, xhigh, max"],
      [{ epic: null, effort: null }, "`effort` must be one of low, medium, high, xhigh, max"],
      [{ epic: null, model: "opus/high" }, modelProblem],
      [{ epic: null, model: "opus/4" }, modelProblem],
      [{ epic: null, model: "gpt5" }, modelProblem],
      [{ epic: null, model: "" }, modelProblem],
      [{ epic: null, model: null }, modelProblem],
      [{ epic: null, defer_until: "2027-1-1" }, "`defer_until` must be an ISO date or null"],
      [{ epic: null, reload: "yes" }, "`reload` must be true or false, or left out"],
      [{ epic: null, cloud: 1 }, "`cloud` must be true or false"],
      [{ epic: null, global: null }, "`global` must be true or false, or left out"],
      [{ epic: null, areas: ["grammar"] }, "`areas` must be a list of area names (language, engine, learner, workflow, tooling), or left out"],
      [{ epic: null, areas: "tooling" }, "`areas` must be a list of area names (language, engine, learner, workflow, tooling), or left out"],
      [{ epic: null, parked: true }, "`parked` is not a key of a story file"],
      [{ epic: null, kind: "" }, "`kind` must be a kind's name, or left out"],
      [{ epic: null, standing: "opt" }, "standing must be an epic file name"],
      [{ epic: null, audit: "never" }, "`audit` must be one of auto, review, or left out"],
      [{ epic: null, opportunity: "Slow Verify" }, "`opportunity` must be a ledger cause key, or left out"],
      [{ epic: 1, size: "big" }, "`epic` must be an epic's file name or null; `size` must be a number of units or null"],
    ];
    for (const [front, message] of cases) assert.equal(problem(front), message, JSON.stringify(front));
    assert.equal(problem({ epic: null, from: null }), "");
    for (const model of ["deep", "fast", "opus", "fable"]) assert.equal(problem({ epic: null, model }), "", model);
  });

  it("loads an old-format file, reading past its status, priority and skipRetro, and lists it", () => {
    root = tempCheckout("backlog-files-");
    putStory("old", { status: "running", epic: "e.md", priority: 1.5, after: [], related: [], effort: "high", size: 2, defer_until: null, cloud: false, skipRetro: true, kind: "fix" });
    putStory("odd", { status: "no such status", epic: null, priority: "high", effort: "high", cloud: false, areas: ["tooling"] });
    putStory("gone", { status: "done", epic: "e.md", priority: null }, true);
    putStory("new", { epic: "e.md", effort: "medium", cloud: false });
    put(...epic("e.md", "**Priority:** 2\n", "READY"));
    put(...epic("unnamed.md", "**Priority:** 3 for now\n", "REFINING"));
    put(...epic("plain.md"));
    const files = loadFiles(root, new Date());
    assert.deepEqual(files.problems, []);
    assert.deepEqual(files.stories.map((s) => [s.id, s.done]), [["gone", true], ["new", false], ["odd", false], ["old", false]]);
    const old = files.stories.find((s) => s.id === "old")!;
    assert.deepEqual(old, { epic: "e.md", after: [], related: [], effort: "high", size: 2, defer_until: null, cloud: false, kind: "fix", id: "old", body: "The part.\n", done: false });
    for (const key of LEGACY_KEYS) assert.equal(Object.hasOwn(old, key), false, key);
    assert.deepEqual(files.legacy, [
      `${STORIES_DIR}/odd.md`,
      `${STORIES_DIR}/old.md`,
      `${DONE_STORIES_DIR}/gone.md`,
      `${EPICS_DIR}/e.md`,
      `${EPICS_DIR}/unnamed.md`,
    ]);
    assert.deepEqual(validateFiles(files), []);
  });

  it("reads the epics the stories name and each standing epic, with no priority", () => {
    const files = checkout(
      [file("a"), file("b", { epic: "ref" }), file("c", { epic: "landed.md", done: true })],
      [epic("e.md", "**Priority:** 2\n**Depends on:** `ref.md`\n"), epic("ref.md", "", "REFINING"), epic("opt.md", "**Standing:** stories 5\n"), epic("unnamed.md")],
    );
    assert.deepEqual([...files.epics.keys()], ["e.md", "ref.md", "landed.md", "opt.md"]);
    assert.deepEqual(files.epics.get(epicFile("e.md")), { name: "e.md", found: true, status: "READY", dependsOn: ["ref.md"], standing: null, areas: ["tooling"], parallel: null });
    assert.deepEqual(files.epics.get(epicFile("ref.md")), { name: "ref.md", found: true, status: "REFINING", dependsOn: [], standing: null, areas: ["tooling"], parallel: null });
    assert.deepEqual(files.epics.get(epicFile("landed.md")), { name: "landed.md", found: false, status: null, dependsOn: [], standing: null, areas: null, parallel: null });
    assert.equal(files.epics.get(epicFile("opt.md"))?.standing?.stories, 5);
    assert.match(files.today, /^\d{4}-\d{2}-\d{2}$/);
  });

  it("reads a missing stories folder as no story, and a file that is no story file as a problem", () => {
    root = tempCheckout("backlog-files-");
    assert.deepEqual(loadFiles(root, new Date()), { root, stories: [], epics: new Map(), problems: [], unparsed: [], today: loadFiles(root, new Date()).today, legacy: [] });
    put(`${STORIES_DIR}/a.md`, "No frontmatter.\n");
    assert.deepEqual(loadFiles(root, new Date()).problems, ["story `a`: does not open with a `---` line"]);
  });
});

describe("backlog files: the join", () => {
  afterEach(cleanup);

  it("joins a file with no record as todo with no priority", () => {
    const files = checkout([file("a", { kind: "fix" })]);
    const b = joinBacklog(files, NO_RECORDS);
    assert.deepEqual(b.stories, [{ status: "todo", epic: "e.md", priority: null, after: [], related: [], effort: "high", size: 1, defer_until: null, cloud: false, kind: "fix", created: null, id: "a", body: "The part.\n" }]);
    assert.deepEqual(b.epics.get(epicFile("e.md")), { name: "e.md", found: true, status: "READY", priority: null, dependsOn: [], standing: null, areas: ["tooling"], parallel: null, created: null });
    assert.deepEqual([b.root, b.problems, b.unparsed, b.today], [root, [], [], files.today]);
  });

  it("reads status, priority, skipRetro and created from the record, and an epic's priority from its record", () => {
    const at = "2026-03-01T00:00:00.000Z";
    const files = checkout([file("a"), file("b"), file("c", { done: true })]);
    const records: BacklogRecords = {
      stories: {
        [storyId("a")]: { ...newStoryRecord(at), life: { status: "planned", phases: [phaseName("1")], phase: phaseName("1") }, priority: { value: 1.5, by: "user", at }, skipRetro: true },
        [storyId("b")]: { ...newStoryRecord(at), created: null },
        [storyId("gone")]: newStoryRecord(at),
      },
      epics: { [epicFile("e.md")]: { ...newEpicRecord(at), priority: { value: 2, by: "ui", at } } },
      settings: {},
    };
    const b = joinBacklog(files, records);
    const brief = b.stories.map((s) => [s.id, s.status, s.priority, s.skipRetro, s.created]);
    assert.deepEqual(brief, [["a", "planned", 1.5, true, at], ["b", "todo", null, undefined, null], ["c", "todo", null, undefined, null]]);
    assert.equal(Object.hasOwn(b.stories[1]!, "skipRetro"), false);
    assert.equal(Object.hasOwn(b.stories[0]!, "done"), false);
    assert.deepEqual([b.epics.get(epicFile("e.md"))?.priority, b.epics.get(epicFile("e.md"))?.created], [2, at]);
  });

  it("carries the files' problems and unparsed ids over", () => {
    checkout([file("a")]);
    putStory("bad", { epic: null, owner: "me" });
    const b = joinBacklog(loadFiles(root, new Date()), NO_RECORDS);
    assert.deepEqual([b.problems, b.unparsed, b.stories.map((s) => s.id)], [["story `bad`: `owner` is not a key of a story file"], ["bad"], ["a"]]);
  });
});

describe("backlog files: validateFiles", () => {
  afterEach(cleanup);

  it("passes on the repo's own backlog, with no store and no git", () => {
    assert.deepEqual(validateFiles(loadFiles(checkoutAt(REPO_ROOT), new Date())), []);
  });

  it("reports ids that are no plan file name or not unique, a frontmatter id that is not the file name, and links to no story", () => {
    // A file name `storyId` refuses is written by hand, since `file` makes a `StoryId`.
    const files = checkout([file("a", { after: ["nope"], related: ["b"], supersedes: ["gone"], from: "lost" }), file("b")], [epic("e.md"), [`${STORIES_DIR}/Bad Id.md`, `---\n${JSON.stringify({ epic: null })}\n---\nThe part.\n`]]);
    putStory("c", { id: "other", epic: null, effort: "high", cloud: false, areas: ["tooling"] });
    putStory("d", { id: "d", epic: null, effort: "high", cloud: false, areas: ["tooling"] });
    putStory("broken", { epic: 3 });
    putStory("e", { epic: null, after: ["broken"], effort: "high", cloud: false, areas: ["tooling"] });
    assert.deepEqual(validateFiles(files), ["story `Bad Id`: the id is not a plan file name (lowercase letters, digits, `-` and `_`)", "story `a`: `after` names `nope`, no story", "story `a`: `supersedes` names `gone`, no story", "story `a`: `from` names `lost`, no story"]);
    assert.deepEqual(validateFiles(loadFiles(root, new Date())), [
      "story `broken`: `epic` must be an epic's file name or null",
      "story `Bad Id`: the id is not a plan file name (lowercase letters, digits, `-` and `_`)",
      "story `a`: `after` names `nope`, no story",
      "story `a`: `supersedes` names `gone`, no story",
      "story `a`: `from` names `lost`, no story",
      "story `c`: frontmatter `id` `other` does not match the file name",
    ]);
  });

  it("takes done from the folder: an open story's epic must be in an epic folder, a done one's need not", () => {
    const files = checkout([file("a", { epic: "landed.md" }), file("b", { epic: "landed.md", done: true }), file("c", { epic: "ref.md" })], [epic("ref.md", "", "REFINING")]);
    assert.deepEqual(validateFiles(files), ["story `a`: epic `landed.md` is in no epic folder"]);
  });

  it("reports an open story whose epic has no Status keyword, and not a done one", () => {
    const bare: [string, string] = [`${EPICS_DIR}/bare.md`, "# bare.md\n\n**Priority:** 1\n\n## Problem\n"];
    const files = checkout([file("a", { epic: "bare.md" }), file("b", { epic: "bare.md", done: true })], [bare]);
    assert.deepEqual(validateFiles(files), ["story `a`: epic `bare.md` has no **Status:** keyword (READY or REFINING)"]);
  });

  it("reads a story whose file is gone as having no frontmatter id, and throws naming a file that no longer parses", () => {
    const files = checkout([file("a"), file("b")]);
    rmSync(join(root, STORIES_DIR, "b.md"));
    assert.deepEqual(validateFiles(files), []);
    put(`${STORIES_DIR}/a.md`, "no frontmatter\n");
    assert.throws(() => validateFiles(files), (e: unknown) => e instanceof Error && e.message.includes(join(STORIES_DIR, "a.md")) && e.message.includes("does not open with a `---` line"));
  });

  it("reports a story in both folders, and no story for the folder it sits in", () => {
    const files = checkout([file("a"), file("b", { done: true })]);
    put(`${DONE_STORIES_DIR}/a.md`, storyFileText(file("a")));
    assert.deepEqual(validateFiles(files), []);
    assert.deepEqual(validateFiles(loadFiles(root, new Date())), ["story `a`: a file in both `docs/backlog/stories/` and `docs/backlog/done/`"]);
  });

  it("reports an open story with no areas of its own or its epic's, and an epic's unknown area, and passes a done one with none", () => {
    const plain: [string, string] = [`${EPICS_DIR}/plain.md`, "# plain.md\n\n**Status:** READY\n\n## Problem\n"];
    const odd: [string, string] = [`${EPICS_DIR}/odd.md`, "# odd.md\n\n**Status:** READY\n\n**Areas:** `grammar`, `engine`\n\n## Problem\n"];
    const files = checkout(
      [
        file("a", { epic: null }),
        file("b", { epic: null, areas: ["engine"] }),
        file("c", { epic: "plain.md" }),
        file("d", { epic: "plain.md", areas: ["language"] }),
        file("e"),
        file("f", { epic: null, done: true }),
        file("g", { epic: "odd.md" }),
      ],
      [epic("e.md"), plain, odd],
    );
    assert.deepEqual(validateFiles(files), [
      "story `a`: no `areas`, its own or its epic's **Areas:** line (`backlog.md#frontmatter-fields`)",
      "story `c`: no `areas`, its own or its epic's **Areas:** line (`backlog.md#frontmatter-fields`)",
      "epic `odd.md`: **Areas:** names `grammar`, no area (language, engine, learner, workflow, tooling)",
    ]);
  });

  it("reports an open story with no effort, and passes a done one with none", () => {
    const { effort: _a, ...a } = file("a");
    const { effort: _b, ...b } = file("b", { done: true });
    assert.deepEqual(validateFiles(checkout([a, b, file("c", { effort: "medium" })])), [
      "story `a`: no `effort`, one of low, medium, high, xhigh, max (`backlog.md#frontmatter-fields`, `planning.md#choosing-effort`)",
    ]);
  });

  it("reports an open story whose cloud is neither true nor false, and passes a done one with none", () => {
    const { cloud: _a, ...a } = file("a");
    const { cloud: _b, ...b } = file("b", { done: true });
    assert.deepEqual(validateFiles(checkout([a, b, file("c", { cloud: true }), file("d")])), [
      "story `a`: no `cloud`, true when it is safe to run in the cloud and false when it is not (`backlog.md#frontmatter-fields`)",
    ]);
  });

  it("reads an epic's **Parallel:** line, and reports a word other than yes", () => {
    const par: [string, string] = [`${EPICS_DIR}/par.md`, "# par.md\n\n**Status:** READY\n**Parallel:** yes\n**Areas:** `tooling`\n\n## Problem\n"];
    const odd: [string, string] = [`${EPICS_DIR}/odd.md`, "# odd.md\n\n**Status:** READY\n**Parallel:** true\n**Areas:** `tooling`\n\n## Problem\n"];
    const files = checkout([file("a", { epic: "par.md" }), file("b", { epic: "odd.md" }), file("c")], [epic("e.md"), par, odd]);
    assert.deepEqual([files.epics.get(epicFile("par.md"))?.parallel, files.epics.get(epicFile("e.md"))?.parallel], ["yes", null]);
    assert.deepEqual(validateFiles(files), ["epic `odd.md`: **Parallel:** says `true`; write `yes`, or leave the line out (`planning.md#what-an-epic-holds`)"]);
  });

  it("reports a cycle of after links", () => {
    const files = checkout([file("a", { after: ["c"] }), file("b", { after: ["a"] }), file("c", { after: ["b"] }), file("d", { after: ["a"] })]);
    assert.deepEqual(validateFiles(files), ["story `a`: `after` links form a cycle: a -> c -> b -> a"]);
  });

  const opt = epic("opt.md", "**Standing:** stories 5\n");
  const refill = (id: string, spec: FileSpec = {}): StoryFile => file(id, { epic: null, kind: "refill", standing: "opt.md", ...spec });

  it("passes a well-formed refill story, and a done one whatever it names", () => {
    const files = checkout([refill("r"), refill("old", { done: true, epic: "opt.md" }), refill("older", { done: true, epic: "gone.md", standing: "gone.md" })], [opt]);
    assert.deepEqual(validateFiles(files), []);
  });

  it("reports the refill rules on open stories", () => {
    const refining = epic("ref.md", "**Standing:** stories 5\n", "REFINING");
    const { standing: _standing, ...bare } = refill("s");
    const files = checkout([refill("r", { epic: "opt.md" }), bare, refill("t", { standing: "ref.md" }), refill("u", { standing: "none.md" }), file("v", { epic: null, standing: "opt.md", areas: ["tooling"] }), refill("w")], [opt, refining]);
    assert.deepEqual(validateFiles(files), [
      "story `r`: a refill story has no epic",
      "story `s`: a refill story names its standing epic",
      "story `t`: standing names no standing epic that is READY",
      "story `u`: standing names no standing epic that is READY",
      "story `v`: only a refill story has standing",
      "story `r`: standing epic `opt.md` has more than one refill story not done: `r`, `w`",
    ]);
  });

  it("allows one open refill of each scope, and refuses scope on any story but a refill", () => {
    const urgent = (id: string, spec: FileSpec = {}): StoryFile => refill(id, { scope: "urgent", ...spec });
    assert.deepEqual(validateFiles(checkout([refill("r"), urgent("u"), urgent("old", { done: true })], [opt])), []);
    const files = checkout([refill("r"), urgent("u"), urgent("x"), file("a", { scope: "urgent" }), file("b", { done: true, scope: "urgent" })], [opt, epic("e.md")]);
    assert.deepEqual(validateFiles(files), [
      "story `a`: only a refill story has scope",
      "story `b`: only a refill story has scope",
      "story `u`: standing epic `opt.md` has more than one urgent refill story not done: `u`, `x`",
    ]);
  });
});
