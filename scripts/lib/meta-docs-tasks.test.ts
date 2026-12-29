import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { pageLoads, parsePage, runProcedure } from "../../.runner/node_modules/story-runner/src/exports/procedures.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/meta-docs-tasks.ts";
import { recordFor } from "./meta-docs-shape.ts";
import {
  CORE_KEY,
  loadTaskSizeRecords,
  type ProcedureOutcome,
  procedureCalls,
  recordTaskSizes,
  tagShape,
  tagTargets,
  taggedPages,
  TASK_SIZES_FILE,
  taskCostLines,
  taskNames,
  taskSize,
  type TaskSizeRecords,
} from "./meta-docs-tasks.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

const FILE = "docs/meta/procedures/x.md";
const page = (text: string, file = FILE): MetaPage => ({ file, text });

const TABLE = ["| Task | When |", "|------|------|", "| `write-story` | You write a story. |", "| `set-priority` | You set a story's priority. |"];
const STORY_TAG = "<!-- when: task=write-story; edits=docs/backlog/stories/**; runs=backlog -->";
const PRIORITY_TAG = "<!-- when: task=set-priority -->";

/** A tagged page: a lead with the task table, a core section, and one section per task, the second with an `<a id>` line. */
function tagged(change: { table?: string[]; storyTag?: string; priorityTag?: string; more?: string[] } = {}): string {
  return [
    "# Backlog",
    "",
    "The lead, which every task loads.",
    "",
    ...(change.table ?? TABLE),
    "",
    "## Steps",
    "",
    "The steps every reader of the page takes.",
    "",
    "## Writing a story",
    change.storyTag ?? STORY_TAG,
    "",
    "How a story is written. ".repeat(20),
    "",
    "## Priorities",
    '<a id="priorities"></a>',
    change.priorityTag ?? PRIORITY_TAG,
    "",
    "How a priority is set. ".repeat(10),
    ...(change.more ?? []),
    "",
  ].join("\n");
}

const PLAIN = "# Plain\n\nNo tag here; `<!-- when: task=x -->` in a code span is none.\n\n## One\n\nWords.\n";
const SCRIPTS = ["backlog", "test"];
const TRACKED = ["AGENTS.md", "docs/backlog/stories/a.md", "scripts/outline.ts"];
const lineOf = (text: string, needle: string): number => text.split("\n").findIndex((line) => line.includes(needle)) + 1;
const brief = (findings: readonly MetaFinding[]) => findings.map((f) => [f.line, f.rule, f.span]);

/** The records `--record` gives the pages, from none. */
const recordsOf = (pages: readonly MetaPage[]): TaskSizeRecords => recordTaskSizes(pages, { pages: {} }).records;

describe("a passing page", () => {
  const pages = [page(tagged()), page(PLAIN, "docs/meta/plain.md")];

  it("gives no finding to any rule once its sizes are recorded", () => {
    assert.deepEqual(taggedPages(pages).map((p) => p.file), [FILE]);
    assert.deepEqual(taskNames(pages), []);
    assert.deepEqual(tagTargets(pages, SCRIPTS, TRACKED), []);
    assert.deepEqual(tagShape(pages), []);
    assert.deepEqual(taskSize(pages, recordsOf(pages).pages), []);
  });
  it("gives none to a page with no tag and no task table, with no record", () => {
    const plain = [page(PLAIN, "docs/meta/plain.md")];
    for (const found of [taskNames(plain), tagTargets(plain, [], []), tagShape(plain), taskSize(plain, {})]) assert.deepEqual(found, []);
  });
});

describe("task-names", () => {
  it("finds a task value the task table does not declare", () => {
    const text = tagged({ storyTag: "<!-- when: task=write-story, split-story -->" });
    const found = taskNames([page(text)]);
    assert.deepEqual(brief(found), [[lineOf(text, "split-story"), "task-names", "split-story"]]);
    assert.equal(found[0]!.file, FILE);
    assert.match(found[0]!.note!, /declares no task "split-story"; it declares write-story, set-priority/);
  });
  it("finds a declared task no section carries", () => {
    const text = tagged({ table: [...TABLE, "| `close-story` | You close a story. |"] });
    const found = taskNames([page(text)]);
    assert.deepEqual(brief(found), [[lineOf(text, "close-story"), "task-names", "close-story"]]);
    assert.match(found[0]!.note!, /no section's tag names it/);
  });
  it("counts a tag's own values only: a subsection carries its parent's task and declares none", () => {
    const text = tagged({ more: ["", "### Ties", "", "Under Priorities, so set-priority loads it."] });
    assert.deepEqual(taskNames([page(text)]), []);
  });
  it("finds a page with a tag line and no task table, once, on its first tag line", () => {
    const text = tagged({ table: ["No table here."] });
    const found = taskNames([page(text)]);
    assert.deepEqual(brief(found), [[lineOf(text, "when: task=write-story"), "task-names", STORY_TAG]]);
    assert.match(found[0]!.note!, /no task table/);
  });
  it("finds a name that is not lower case with hyphens, or not in backticks", () => {
    const table = [TABLE[0]!, TABLE[1]!, "| `Write_Story` | You write a story. |", "| set-priority | You set a story's priority. |"];
    const text = tagged({ table, storyTag: "<!-- when: task=Write_Story -->" });
    const found = taskNames([page(text)]);
    assert.deepEqual(brief(found), [
      [lineOf(text, "`Write_Story`"), "task-names", "Write_Story"],
      [lineOf(text, "| set-priority"), "task-names", "set-priority"],
    ]);
    for (const finding of found) assert.match(finding.note!, /lower case with hyphens, in backticks/);
  });
});

describe("tag-targets", () => {
  it("finds a runs value that is no script of package.json", () => {
    const text = tagged({ storyTag: "<!-- when: task=write-story; runs=backlog, gone-script -->" });
    const found = tagTargets([page(text)], SCRIPTS, TRACKED);
    assert.deepEqual(brief(found), [[lineOf(text, "gone-script"), "tag-targets", "runs=gone-script"]]);
    assert.equal(found[0]!.note, 'package.json has no script "gone-script"');
  });
  it("finds an edits glob that matches no tracked file", () => {
    const text = tagged({ storyTag: "<!-- when: task=write-story; edits=docs/backlog/stories/**, docs/gone/** -->" });
    const found = tagTargets([page(text)], SCRIPTS, TRACKED);
    assert.deepEqual(brief(found), [[lineOf(text, "docs/gone"), "tag-targets", "edits=docs/gone/**"]]);
    assert.match(found[0]!.note!, /matches no tracked file/);
  });
  it("matches a glob as path.matchesGlob does: a file by its path, and `*` within one folder", () => {
    const one = (glob: string) => tagTargets([page(tagged({ storyTag: `<!-- when: task=write-story; edits=${glob} -->` }))], SCRIPTS, TRACKED).length;
    assert.equal(one("AGENTS.md"), 0);
    assert.equal(one("scripts/*.ts"), 0);
    assert.equal(one("docs/*.md"), 1);
    assert.equal(one("docs/**/*.md"), 0);
  });
});

describe("tag-shape", () => {
  it("finds a tag that is not directly under a heading", () => {
    const text = tagged({ storyTag: `\n${STORY_TAG}` });
    const found = tagShape([page(text)]);
    assert.deepEqual(brief(found), [[lineOf(text, "when: task=write-story"), "tag-shape", STORY_TAG]]);
    assert.match(found[0]!.note!, /directly under a heading/);
  });
  it("finds a tag that shares its line, and one under the page's title", () => {
    const text = `# Title\n${PRIORITY_TAG}\n\n${TABLE.join("\n")}\n\n## One\n\nWords, then ${PRIORITY_TAG} in the line.\n`;
    assert.deepEqual(
      tagShape([page(text)]).map((f) => f.line),
      [2, lineOf(text, "Words, then")],
    );
  });
  it("finds an unknown key, a repeated key and an empty value, one finding each, with the parse's message", () => {
    const text = tagged({ storyTag: "<!-- when: task=write-story; files=x; task=set-priority; runs= -->" });
    const found = tagShape([page(text)]);
    const problems = parsePage(FILE, text).problems;
    assert.deepEqual(problems.map((p) => p.kind), ["key", "repeat", "empty"]);
    assert.deepEqual(found.map((f) => [f.line, f.note]), problems.map((p) => [p.line, p.message]));
    assert.ok(found.every((f) => f.rule === "tag-shape" && f.span.startsWith("<!-- when:")));
  });
});

describe("task-size", () => {
  const text = tagged();
  const pages = [page(text)];
  const loads = pageLoads(parsePage(FILE, text));
  const sound = recordsOf(pages).pages;
  const over = (key: string): TaskSizeRecords["pages"] => ({ [FILE]: { ...sound[FILE], [key]: 10 } });

  it("records the core and each task's load, each at recordFor its size", () => {
    assert.deepEqual(sound, {
      [FILE]: { [CORE_KEY]: recordFor(loads.core), "set-priority": recordFor(loads.tasks[1]!.tokens), "write-story": recordFor(loads.tasks[0]!.tokens) },
    });
    assert.ok(loads.core < loads.tasks[1]!.tokens && loads.tasks[1]!.tokens < loads.tasks[0]!.tokens);
  });
  it("finds a core over its record, on line 1", () => {
    const found = taskSize(pages, over(CORE_KEY));
    assert.deepEqual(brief(found), [[1, "task-size", "(core)"]]);
    assert.equal(found[0]!.note, `${loads.core} tokens, past its record of 10 in ${TASK_SIZES_FILE}`);
  });
  it("finds a task's load over its record, on the task's row", () => {
    const found = taskSize(pages, over("write-story"));
    assert.deepEqual(brief(found), [[lineOf(text, "| `write-story`"), "task-size", "write-story"]]);
    assert.equal(found[0]!.note, `${loads.tasks[0]!.tokens} tokens, past its record of 10 in ${TASK_SIZES_FILE}`);
  });
  it("passes a size at its record, and fails one token past it", () => {
    assert.deepEqual(taskSize(pages, { [FILE]: { ...sound[FILE], [CORE_KEY]: loads.core } }), []);
    assert.equal(taskSize(pages, { [FILE]: { ...sound[FILE], [CORE_KEY]: loads.core - 1 } }).length, 1);
  });
  it("finds a core and a task with no record, and its note names --record", () => {
    const found = taskSize(pages, {});
    assert.deepEqual(found.map((f) => f.span), ["(core)", "write-story", "set-priority"]);
    assert.equal(found[0]!.note, `${loads.core} tokens, and ${TASK_SIZES_FILE} holds no record for it: set it with --record ${FILE}`);
    const { "write-story": _, ...rest } = sound[FILE]!;
    assert.deepEqual(brief(taskSize(pages, { [FILE]: rest })), [[lineOf(text, "| `write-story`"), "task-size", "write-story"]]);
  });
  it("finds a record for a task that is gone", () => {
    const found = taskSize(pages, { [FILE]: { ...sound[FILE], "close-story": 400 } });
    assert.deepEqual(brief(found), [[1, "task-size", "close-story"]]);
    assert.match(found[0]!.note!, /recorded at 400 in .*, but the task table does not declare it/);
  });
  it("finds a record for a page that is gone, and for one that is no longer tagged", () => {
    const plain = page(PLAIN, "docs/meta/plain.md");
    const found = taskSize([...pages, plain], { ...sound, "docs/meta/gone.md": { [CORE_KEY]: 100 }, "docs/meta/plain.md": { [CORE_KEY]: 100 } });
    assert.deepEqual(
      found.map((f) => [f.file, f.line, f.span, f.note]),
      [
        ["docs/meta/gone.md", 1, "docs/meta/gone.md", `recorded in ${TASK_SIZES_FILE}, but the lint does not scan it`],
        ["docs/meta/plain.md", 1, "docs/meta/plain.md", `recorded in ${TASK_SIZES_FILE}, but the page is not tagged`],
      ],
    );
  });
});

describe("recordTaskSizes", () => {
  const text = tagged();
  const pages = [page(text), page(tagged(), "docs/meta/y.md"), page(PLAIN, "docs/meta/plain.md")];
  const loads = pageLoads(parsePage(FILE, text));
  const [story, priority] = loads.tasks.map((task) => recordFor(task.tokens)) as [number, number];
  const core = recordFor(loads.core);

  it("adds the records of every tagged page when none is named, with sorted keys", () => {
    const { records, changes } = recordTaskSizes(pages, { pages: {} });
    assert.deepEqual(Object.keys(records.pages), ["docs/meta/procedures/x.md", "docs/meta/y.md"]);
    assert.deepEqual(Object.keys(records.pages[FILE]!), ["(core)", "set-priority", "write-story"]);
    assert.deepEqual(records.pages[FILE], { "(core)": core, "set-priority": priority, "write-story": story });
    assert.deepEqual(changes.slice(0, 3), [`${FILE}: tasks (core) none → ${core}`, `${FILE}: tasks write-story none → ${story}`, `${FILE}: tasks set-priority none → ${priority}`]);
    assert.equal(changes.length, 6);
    assert.deepEqual(taskSize(pages, records.pages), []);
  });
  it("raises a record that the size passed, lowers one above it, and changes nothing twice", () => {
    const { records, changes } = recordTaskSizes([pages[0]!], { pages: { [FILE]: { "(core)": 10, "set-priority": priority, "write-story": 9000 } } });
    assert.deepEqual(records.pages[FILE], { "(core)": core, "set-priority": priority, "write-story": story });
    assert.deepEqual(changes, [`${FILE}: tasks (core) 10 → ${core}`, `${FILE}: tasks write-story 9000 → ${story}`]);
    assert.deepEqual(recordTaskSizes([pages[0]!], records), { records, changes: [] });
  });
  it("sets the records of the named pages only, and gives a named page with no tag none", () => {
    const before = { pages: { "docs/meta/y.md": { "(core)": 10, "set-priority": 10, "write-story": 10 } } };
    const { records, changes } = recordTaskSizes(pages, before, [FILE, "docs/meta/plain.md", "docs/meta/gone.md"]);
    assert.deepEqual(records.pages["docs/meta/y.md"], before.pages["docs/meta/y.md"]);
    assert.deepEqual(records.pages[FILE], { "(core)": core, "set-priority": priority, "write-story": story });
    assert.deepEqual(Object.keys(records.pages), [FILE, "docs/meta/y.md"]);
    assert.equal(changes.length, 3);
  });
  it("drops the records of a page that is gone or no longer tagged, and of a task that is gone, on every page", () => {
    const before: TaskSizeRecords = {
      pages: {
        "docs/meta/gone.md": { "(core)": 100 },
        "docs/meta/plain.md": { "(core)": 100, old: 200 },
        "docs/meta/y.md": { "(core)": core, "close-story": 400, "set-priority": priority, "write-story": story },
      },
    };
    const { records, changes } = recordTaskSizes(pages, before, [FILE]);
    assert.deepEqual(Object.keys(records.pages), [FILE, "docs/meta/y.md"]);
    assert.deepEqual(records.pages["docs/meta/y.md"], { "(core)": core, "set-priority": priority, "write-story": story });
    assert.deepEqual(changes.filter((line) => line.includes("dropped")), [
      "docs/meta/gone.md: tasks dropped, not a tagged page",
      "docs/meta/plain.md: tasks dropped, not a tagged page",
      "docs/meta/y.md: tasks close-story 400 dropped, not a declared task",
    ]);
    assert.deepEqual(before.pages["docs/meta/y.md"]!["close-story"], 400);
  });
});

describe("the task records file", () => {
  it("loads the pages of the file under the root, and none from a file without the key", () => {
    const root = mkdtempSync(join(tmpdir(), "meta-docs-tasks-"));
    try {
      mkdirSync(dirname(join(root, TASK_SIZES_FILE)), { recursive: true });
      writeFileSync(join(root, TASK_SIZES_FILE), JSON.stringify({ pages: { [FILE]: { "(core)": 100 } } }));
      assert.deepEqual(loadTaskSizeRecords(root), { pages: { [FILE]: { "(core)": 100 } } });
      writeFileSync(join(root, TASK_SIZES_FILE), "{}");
      assert.deepEqual(loadTaskSizeRecords(root), { pages: {} });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  it("is in the repo, with its pages sorted and a core on each", () => {
    const records = loadTaskSizeRecords(REPO_ROOT);
    assert.deepEqual(Object.keys(records), ["pages"]);
    assert.deepEqual(Object.keys(records.pages), Object.keys(records.pages).sort());
    for (const record of Object.values(records.pages)) assert.ok(Object.hasOwn(record, CORE_KEY));
  });
  it("lists the files from the repo root, untracked ones included and ignored ones left out, with forward slashes, and throws git's refusal outside a repo", () => {
    assert.deepEqual(replay(SCENES, "tracked").result, ["untracked.md", ".gitignore", "AGENTS.md", "dir/b c.ts"]);
    const { result, root } = replay(SCENES, "noRepo");
    assert.equal(result, `git ls-files failed in ${root} (other): fatal: not a git repository (or any of the parent directories): .git`);
  });
});

describe("the cost table", () => {
  it("prints each tagged page's size and core, each task's load with its share, and the count", () => {
    const text = tagged();
    const loads = pageLoads(parsePage(FILE, text));
    const share = (tokens: number) => `${Math.round((100 * tokens) / loads.page)}%`;
    const [story, priority] = loads.tasks.map((task) => task.tokens) as [number, number];
    assert.deepEqual(taskCostLines([page(PLAIN, "docs/meta/plain.md"), page(text)]), [
      `${FILE}: ~${loads.page}t, core ~${loads.core}t (${share(loads.core)}), 2 task(s)`,
      `  write-story   ~${story}t  ${share(story)}`,
      `  set-priority  ${`~${priority}t`.padStart(`~${story}t`.length)}  ${share(priority)}`,
      "1 tagged page(s)",
    ]);
  });
  it("keeps the named pages, and counts none when no page is tagged", () => {
    const pages = [page(tagged()), page(tagged(), "docs/meta/y.md")];
    assert.equal(taskCostLines(pages).at(-1), "2 tagged page(s)");
    assert.equal(taskCostLines(pages, ["docs/meta/y.md"])[0]!.split(":")[0], "docs/meta/y.md");
    assert.equal(taskCostLines(pages, ["docs/meta/y.md"]).at(-1), "1 tagged page(s)");
    assert.deepEqual(taskCostLines([page(PLAIN)]), ["0 tagged page(s)"]);
  });
});

describe("procedure-calls", () => {
  // The resolver is the command's own, over a folder that holds one tagged page and one plain page.
  const root = mkdtempSync(join(tmpdir(), "meta-docs-calls-"));
  after(() => rmSync(root, { recursive: true, force: true }));
  for (const [name, body] of [[FILE, tagged()], ["docs/meta/plain.md", PLAIN]] as const) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), body);
  }
  const resolve = (args: readonly string[]) => runProcedure(args, root);
  const CALL = "npm run -s procedure --";
  const AGENT = ".claude/agents/worker.md";
  /** A definition's reading list: one call per line, each in a code span. */
  const reading = (...calls: string[]): MetaPage => page(["# Worker", "", "Read first:", "", ...calls.map((call) => `- \`${call}\`.`), ""].join("\n"), AGENT);
  const found = (...calls: string[]) => procedureCalls([reading(...calls)], resolve);

  it("passes a call of each kind: a page, a page and its tasks, ids, and a page by its path", () => {
    assert.deepEqual(found(`${CALL} x`, `${CALL} x write-story set-priority`, `${CALL} x#priorities`, `${CALL} plain`, `${CALL} ${FILE} write-story`, `npm run procedure -- x`), []);
  });
  it("finds a call that names no page, with the file, the line, the call and the resolver's error", () => {
    const result = found(`${CALL} x`, `${CALL} nope write-story`);
    assert.deepEqual(result.map(({ note, ...rest }) => rest), [{ file: AGENT, line: 6, rule: "procedure-calls", span: `${CALL} nope write-story` }]);
    assert.match(result[0]!.note!, /^No page nope \(.*\); the pages are plain, x$/);
  });
  it("finds a task the page's task table does not declare", () => {
    const result = found(`${CALL} x write-story close-story`);
    assert.deepEqual(brief(result), [[5, "procedure-calls", `${CALL} x write-story close-story`]]);
    assert.match(result[0]!.note!, /x\.md: unknown task close-story; /);
  });
  it("finds an id that is on no section of its page", () => {
    const result = found(`${CALL} x#priorities x#gone`);
    assert.deepEqual(brief(result), [[5, "procedure-calls", `${CALL} x#priorities x#gone`]]);
    assert.match(result[0]!.note!, /x\.md: no section #gone; its sections are .*#priorities/);
  });
  it("skips a call with a placeholder or a flag, and a mention of the command with no argument", () => {
    const skipped = [`${CALL} NAME`, `${CALL} nope TASK…`, `${CALL} <page>`, `${CALL} nope <task>`, `${CALL} nope#ID`, `${CALL} nope …`, `${CALL} --edits docs/gone.md --runs gone`, `${CALL} nope --help`, `${CALL}`, "npm run -s procedure", "npm run -s procedure --help"];
    assert.deepEqual(found(...skipped), []);
  });
  it("reads a fenced line and each command of a chain, and no call in prose outside code", () => {
    const text = ["# Notes", "", `Prose: ${CALL} nope is no call here.`, "", "```", `${CALL} x close-story | tail -5`, `${CALL} x && ${CALL} plain#gone # a comment`, "```", ""].join("\n");
    const result = procedureCalls([page(text, "docs/meta/notes.md")], resolve);
    assert.deepEqual(brief(result), [[6, "procedure-calls", `${CALL} x close-story`], [7, "procedure-calls", `${CALL} plain#gone`]]);
  });
  it("ends a call's arguments at the backtick or the quote that closes it on a fenced line", () => {
    const text = ["```", `read one with \`${CALL} x#priorities\` or "${CALL} plain"`, "```", ""].join("\n");
    assert.deepEqual(procedureCalls([page(text)], resolve), []);
  });
  it("trims the prose punctuation after an argument on a fenced line", () => {
    const text = ["```", `${CALL} x write-story,`, `${CALL} x#priorities.`, `${CALL} x set-priority);`, `${CALL} x close-story:`, "```", ""].join("\n");
    assert.deepEqual(brief(procedureCalls([page(text)], resolve)), [[5, "procedure-calls", `${CALL} x close-story`]]);
  });
  it("resolves a call once however many pages hold it, and finds it on each", () => {
    const asked: string[] = [];
    const fake = (args: readonly string[]): ProcedureOutcome => {
      asked.push(args.join(" "));
      return args[0] === "gone" ? { code: 2, errors: ["a tag problem", "no such page"] } : { code: 0, errors: ["a tag problem"] };
    };
    const pages = [reading(`${CALL} gone`, `${CALL} x`), page(`Run \`${CALL} gone\` and \`${CALL} x\`.\n`, "docs/meta/y.md")];
    const result = procedureCalls(pages, fake);
    assert.deepEqual(asked, ["gone", "x"]);
    assert.deepEqual(result.map((f) => [f.file, f.line, f.note]), [[AGENT, 5, "no such page"], ["docs/meta/y.md", 1, "no such page"]]);
  });
  it("gives the first error line of a call that is no call, and the exit code when there is none", () => {
    const result = found(`${CALL} x#priorities plain`);
    assert.equal(result[0]!.note, "plain: write PAGE#ID for each section");
    assert.equal(procedureCalls([reading(`${CALL} x`)], () => ({ code: 3, errors: [] }))[0]!.note, "exit code 3");
  });
});

describe("the lints on a project's rules page", () => {
  it("takes its tasks from the general page, and passes a sound pair", () => {
    const general = page("# X\n\n| Task | When |\n|------|------|\n| `sort` | You sort. |\n\n## Sorting\n<a id=\"sorting\"></a>\n<!-- when: task=sort -->\n\nHow.\n", ".runner/node_modules/story-runner/docs/x.md");
    const rules = page("# X: this project\n\n## Our sorting\n<!-- when: adds=sorting -->\n\nHere.\n", ".runner/rules/x.md");
    assert.deepEqual(taskNames([general, rules]), []);
    assert.deepEqual(tagTargets([general, rules], [], []), []);
  });
});
