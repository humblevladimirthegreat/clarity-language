import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { rowSite } from "../../src/grammar/expand.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import { ImpactTraitError } from "./grammar-rows-impact-cells.ts";
import { impactReport, ImpactNameError, NOT_SEARCHED, refKind, rowsInView, traitReport, type ImpactDeps } from "./grammar-rows-impact.ts";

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
  sources: GRAMMAR_SOURCES,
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
    assert.ok(section(9).includes("cells citing topic.md#topic-pronoun: slot topic (the sections that state it)"));
    assert.ok(section(9).includes("  topicUnbound  anaphor topic unbound (ANAPHORS)  writes rejection, bind  cite topic.md#topic-pronoun"));
    assert.ok(!section(9).some((l) => l.startsWith("family.")), "topic.ts has no family row and its rows read none");
  });

  it("sorts a reference by where it sits", () => {
    assert.deepEqual(
      ["docs/grammar/beginner/joins.md", "docs/grammar/cheat-sheets/joins.md", "docs/grammar/english.md", "docs/meta/solver.md"].map(refKind),
      ["grammar page", "cheat sheet", "recipe page", "other"],
    );
  });
});

describe("grammar-rows --impact on the holder family", () => {
  const cells = impactReport(["family.holder"], deps)[8]!.lines;
  it("lists the cells its traits derive, its box column and its carried slot, each with its cite, and the hand-written fields", () => {
    assert.ok(cells.includes("  order = covers  from order covers  cite holder.md#what-the-holder-covers"));
    assert.ok(cells.includes("  carries = carriedFrame  from layer ground, carry frame  cite holder.md#naming-a-holder"));
    assert.ok(cells.includes("  box grounds × holder = passes via link (the row states it, holder.md#what-the-holder-covers)  from box argument, traveler holder  cite holder.md#what-the-holder-covers"));
    assert.ok(cells.includes("  slot carriedFrame × aside = blocks  from class frame  cite spans.md#asides-th"));
    for (const field of ["wrap", "composesWith"]) assert.ok(cells.includes(`  ${field} = hand-written  from the row  cite (no cite)`));
  });

  it("marks an override as one", () => {
    const notional = impactReport(["family.notional"], deps)[8]!.lines;
    assert.ok(notional.some((l) => l.startsWith("  carries = supposition  from layer ground, carry frame  override, cite notional.md#")));
    assert.ok(notional.some((l) => l.startsWith("  slot supposition × kept = shared  from class frame  override, cite ")));
  });
});

describe("grammar-rows --impact --trait", () => {
  it("prints the cells layer=claim moves on the holder family, and no pair row or override", () => {
    const [moved, overrides, pairs] = traitReport(["family.holder"], "layer=claim", GRAMMAR_FILES);
    const slot = ["newValue", "statementWord", "byTheWay", "next", "goodbye", "kept", "quote", "aside"].map((c) => `slot carriedFrame × ${c}`);
    assert.deepEqual(
      moved!.lines.map((l) => /^family\.holder {2}(.+?): /.exec(l)![1]),
      ["asks", "carries", "inShortReply", ...slot],
    );
    assert.ok(moved!.lines.includes("family.holder  inShortReply: dropped → carried  from layer claim  cite (no cite)"));
    assert.ok(moved!.lines[1]!.endsWith('cite holder.md#naming-a-holder "After a holder, your bare claims go on giving that person\'s view, until a new frame, so you can tell a stretch of the story as they see it."'));
    assert.deepEqual(overrides!.lines, []);
    assert.deepEqual(pairs!.lines, []);
  });

  it("names an override that would disagree, and a cite the change needs", () => {
    const [, overrides] = traitReport(["family.notional"], "carry=thread", GRAMMAR_FILES);
    assert.ok(overrides!.lines[0]!.startsWith("family.notional  carrySlot supposition: the traits no longer derive a carried frame"));
    const [moved] = traitReport(["family.holder"], "layer=remark", GRAMMAR_FILES);
    assert.ok(moved!.lines.some((l) => l.startsWith("family.holder  a cite the change needs: family holder: layer remark derives remark, so the row states `layerCite`")));
  });

  it("refuses a value the trait does not take, a key that is no trait, and no family row in view", () => {
    assert.throws(() => traitReport(["family.holder"], "layer=bogus", GRAMMAR_FILES), ImpactTraitError);
    assert.throws(() => traitReport(["family.holder"], "shape=word", GRAMMAR_FILES), ImpactTraitError);
    assert.throws(() => traitReport([FILE], "layer=claim", GRAMMAR_FILES), ImpactTraitError);
  });
});
