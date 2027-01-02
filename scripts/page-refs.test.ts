/** Tests of `npm run page-refs` on a meta page: one reference of each kind, and the cites it does not count. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { CodeCiteTargets } from "./lib/meta-docs-code-cites.ts";
import { metaRefs, refLines } from "./page-refs.ts";

const TARGET = ".runner/node_modules/story-runner/docs/cloud-runs.md";
const PAGE = ["# Cloud runs", "", "## The launch", "", "See [the launch](#the-launch).", "", "## The merge lock", ""].join("\n");
const TARGETS: CodeCiteTargets = {
  pages: [
    { file: TARGET, text: PAGE },
    { file: ".runner/node_modules/story-runner/docs/queues.md", text: "# Queues" },
  ],
  namesakes: [],
};

const PAGES = [
  { file: TARGET, text: PAGE },
  { file: ".runner/node_modules/story-runner/docs/queues.md", text: "# Queues\n\nIt holds the [merge lock](cloud-runs.md#the-merge-lock); see `cloud-runs.md`." },
  { file: "docs/meta/meta-docs.md", text: "Read [cloud runs](../../.runner/node_modules/story-runner/docs/cloud-runs.md), not [queues](../../.runner/node_modules/story-runner/docs/queues.md)." },
  { file: "AGENTS.md", text: "| One story in the cloud | [`cloud-runs.md`](.runner/node_modules/story-runner/docs/cloud-runs.md#the-launch) |" },
  { file: ".claude/agents/worker.md", text: "A run in the cloud (.runner/node_modules/story-runner/docs/cloud-runs.md#the-launch)." },
  { file: "docs/backlog/epics/e.md", text: "The watcher (`cloud-runs.md#the-merge-lock`) lands it." },
];
const CODE = [
  { file: "scripts/lib/run-story-deps.ts", text: "// The cloud's deps (.runner/node_modules/story-runner/docs/cloud-runs.md#the-launch).\nconst a = 1;" },
  { file: "scripts/lib/runner-lock.ts", text: "/** The merge lock (`cloud-runs.md#the-merge-lock`). */" },
  { file: "scripts/lib/a.test.ts", text: 'it("lands", () => run("cloud-runs.md#the-launch")); // cloud-runs.md' },
  { file: "scripts/lib/b.ts", text: "// docs/meta/cloud-runs.md, a page that is not this one" },
];

describe("metaRefs", () => {
  const refs = metaRefs(TARGET, PAGES, CODE, TARGETS);
  const rows = refs.map((r) => `${r.file}:${r.line} ${r.how} ${r.id ?? "(page)"}`);
  it("finds a cite in a data file, and takes a page and an id handed to one call as one cite, but not a word that is no id", () => {
    const code = [{ file: "scripts/lib/c.ts", text: `link("${TARGET}", "the-launch");\nlink("${TARGET}", "run");` }];
    const data = [{ file: "src/grammar/agent-rulings.tsv", text: "x\ty\nword\tSee cloud-runs.md#the-merge-lock, not my-cloud-runs.md#the-launch" }];
    assert.deepEqual(metaRefs(TARGET, [], code, TARGETS, data).map((r) => `${r.file}:${r.line} ${r.how} ${r.id ?? "(page)"}`), [
      "scripts/lib/c.ts:1 (code) the-launch",
      "scripts/lib/c.ts:2 (code) (page)",
      "src/grammar/agent-rulings.tsv:2 (data) the-merge-lock",
    ]);
  });
  it("finds a same-page link, a relative link, a link from the root, a bare cite in a page, an agent and an epic, and a cite in code", () => {
    assert.deepEqual(rows, [
      ".claude/agents/worker.md:1 (bare) the-launch",
      ".runner/node_modules/story-runner/docs/cloud-runs.md:5 [the launch] the-launch",
      ".runner/node_modules/story-runner/docs/queues.md:3 [merge lock] the-merge-lock",
      ".runner/node_modules/story-runner/docs/queues.md:3 (bare) (page)",
      "AGENTS.md:1 [`cloud-runs.md`] the-launch",
      "docs/backlog/epics/e.md:1 (bare) the-merge-lock",
      "docs/meta/meta-docs.md:1 [cloud runs] (page)",
      "scripts/lib/a.test.ts:1 (code) (page)",
      "scripts/lib/a.test.ts:1 (data) the-launch",
      "scripts/lib/run-story-deps.ts:1 (code) the-launch",
      "scripts/lib/runner-lock.ts:1 (code) the-merge-lock",
    ]);
  });
  it("groups by id, the page itself first, and keeps one id with --id", () => {
    const all = refLines(refs, TARGET, undefined);
    assert.deepEqual(all.order, ["(page)", "the-launch", "the-merge-lock"]);
    assert.equal(all.summary, `11 reference(s) to ${TARGET} under 3 id(s).`);
    const one = refLines(refs, TARGET, "the-merge-lock");
    assert.deepEqual(one.order, ["the-merge-lock"]);
    assert.equal(one.summary, `3 reference(s) to ${TARGET}#the-merge-lock.`);
  });
});

describe("metaRefs on an epic", () => {
  it("finds a story's bare cite of an epic's section, though the epic is no code-cite target", () => {
    const epic = "docs/backlog/epics/e.md";
    const pages = [
      { file: epic, text: "# E\n\n## Refill {#refill}\n" },
      { file: "docs/backlog/stories/s.md", text: "Part of `e.md`; see `e.md#refill`." },
      { file: "docs/backlog/stories/t.md", text: "See `other-e.md#refill`." },
    ];
    const rows = metaRefs(epic, pages, [], TARGETS).map((r) => `${r.file}:${r.line} ${r.how} ${r.id ?? "(page)"}`);
    assert.deepEqual(rows, ["docs/backlog/stories/s.md:1 (bare) (page)", "docs/backlog/stories/s.md:1 (bare) refill"]);
  });
});
