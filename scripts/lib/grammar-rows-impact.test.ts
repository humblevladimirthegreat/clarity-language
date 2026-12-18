import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { rowSite } from "../../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../../src/grammar/index.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import { impactReport, ImpactNameError, NOT_SEARCHED, refKind, rowsInView, type ImpactDeps } from "./grammar-rows-impact.ts";

// The rows of one grammar file, topic.ts; the slow deps (find.mjs, page-refs, the witnesses' parses) are stubbed.
const FILE = "topic.ts";
const topic = GRAMMAR_FILES.find((f) => f.file === "src/grammar/topic.ts")!;
const PAGES: Record<string, string> = { "topic.md": "docs/grammar/intermediate/topic.md", "of-relations.md": "docs/grammar/intermediate/of-relations.md" };
const topicMd = readFileSync(join(REPO_ROOT, PAGES["topic.md"]!), "utf8");
const allowed = topic.constructions!.filter((r) => r.status === "allowed");
const used = allowed[0]!.id;
const reacher = GRAMMAR_FILES.flatMap((f) => (f.constructions ?? []).map((row) => ({ f, row }))).find(({ f }) => f !== topic)!;

const deps: ImpactDeps = {
  files: GRAMMAR_FILES,
  pagePath: (page) => PAGES[page],
  readDoc: (path) => readFileSync(join(REPO_ROOT, path), "utf8"),
  exampleHits: (ids) => new Map(ids.map((id) => [id, id === used ? [{ file: PAGES["topic.md"]!, index: topicMd.indexOf("{#topic-pronoun}") + 20 }] : []])),
  witnessIds: (text) => (text === reacher.row.accept.map((a) => (typeof a === "string" ? a : a.text))[0] ? [used] : []),
  refsTo: () => [
    { file: "docs/grammar/intermediate/word-reach.md", id: "topic-pronoun" },
    { file: "docs/grammar/cheat-sheets/pronouns.md", id: "topic-pronoun" },
    { file: "docs/grammar/say-people-places.md", id: "topic-pronoun" },
    { file: "docs/meta/interpreter.md", id: "topic" },
  ],
  engineTables: [{ file: "src/parse/discourse-slots.ts", text: 'const TOPIC = "topic.md#topic-pronoun";' }],
};
const sections = impactReport([FILE], deps);
const section = (n: number) => sections[n - 1]!.lines;

describe("grammar-rows --impact on topic.ts", () => {
  it("selects a file's rows, an id, a prefix, and refuses a NAME that matches no row", () => {
    const ids = rowsInView([FILE], GRAMMAR_FILES).map((r) => r.id);
    assert.deepEqual(ids, topic.constructions!.map((r) => r.id));
    assert.deepEqual(rowsInView([used], GRAMMAR_FILES).map((r) => r.id), [used]);
    assert.ok(rowsInView([`${used.slice(0, 3)}*`], GRAMMAR_FILES).some((r) => r.id === used));
    assert.throws(() => rowsInView(["no.such.row"], GRAMMAR_FILES), ImpactNameError);
  });

  it("prints the nine sections in order", () => {
    assert.equal(sections.length, 9);
    for (const row of topic.constructions!) assert.ok(section(1).some((l) => l.startsWith(`${row.id}  topic.ts  ${row.status}  ${rowSite(row)}`)));
    assert.ok(section(2).includes("topic.md") && section(2).some((l) => l.startsWith("  #topic-pronoun ") && l.includes("[block shows a row in view]")));
    assert.deepEqual(section(3).slice(0, 2), [`${PAGES["topic.md"]}  1`, "  #topic-pronoun  1"]);
    assert.ok(section(3).some((l) => l.startsWith("list them: node scripts/find.mjs --construction '/^(?:")));
    assert.ok(section(3).some((l) => l.startsWith("rewrite them after the change: node scripts/find.mjs --from REV")));
    assert.ok(section(3).at(-1)!.includes(NOT_SEARCHED[0]));
    assert.deepEqual(section(4), allowed.filter((r) => r.id !== used).map((r) => `${r.id}  topic.ts`));
    assert.ok(section(5).some((l) => l.includes(`${reacher.row.id}  via ${used}`)));
    assert.ok(section(6).includes("topic.md#topic-pronoun  grammar page 1, cheat sheet 1, recipe page 1, other 0  (npm run page-refs -- topic.md --id topic-pronoun)"));
    for (const row of topic.constructions!.filter((r) => r.status === "open" || r.status === "closed")) assert.ok(section(7).some((l) => l.startsWith(`${row.id}  ${row.status}`)));
    assert.ok(section(8).includes("npm run grammar-rows -- --check FILE…") && section(8).includes("  topic.ts: every row"));
    assert.ok(section(8).some((l) => l.startsWith("npm run realizer-tables")));
    assert.deepEqual(section(9), ["src/parse/discourse-slots.ts  cites topic.md#topic-pronoun  (hand-written)"]);
  });

  it("sorts a reference by where it sits", () => {
    assert.deepEqual(
      ["docs/grammar/beginner/joins.md", "docs/grammar/cheat-sheets/joins.md", "docs/grammar/english.md", "docs/meta/solver.md"].map(refKind),
      ["grammar page", "cheat sheet", "recipe page", "other"],
    );
  });
});
