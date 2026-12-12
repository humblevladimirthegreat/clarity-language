import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { morphGlossContexts } from "../parse/morph-gloss.js";
import type { MorphGlossContext } from "../parse/morph-gloss-tables.js";
import { frameLabel } from "../interpret/labels.js";
import { readText } from "../interpret/read.js";
import type { Frame, Reading, Term } from "../interpret/types.js";
import { buildMap } from "./build.js";
import type { MapNode, MapStretch } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** One stretch with no topic over the text's readings. */
function stretch(readings: Reading[]): MapStretch {
  return { topic: null, readings, pronouns: [] };
}

/** A stretch whose topic is set by its first reading's `/x/` word. */
function topicStretch(readings: Reading[], root: string): MapStretch {
  const link = readings[0]!.links.find((l) => l.kind === "linker")!;
  return { topic: { link, root }, readings, pronouns: [] };
}

function build(text: string) {
  return buildMap([stretch(readText(text, tables))], [], tables);
}

const labels = (node: MapNode): string[] => node.children.map((c) => c.label);

/** A hand-made frame of the family, for shapes no doc example reads to. */
function frame(family: Frame["family"], values: Record<string, string> = {}): Frame {
  return { family, construction: `test:${family}`, key: `test:${family}`, anchor: "", words: [], values };
}

describe("buildMap", () => {
  it("merges a level with one child into its parent", () => {
    const one = build("zazozon vowurol.").root;
    assert.equal(one.kind, "root");
    assert.equal(one.label, "passage");
    assert.deepEqual(labels(one), ["vowurol"]);
    assert.equal(one.children[0]!.kind, "clause");
    assert.equal(one.children[0]!.depth, 1);

    const readings = readText("xodozel zalen vowurol. xazozon zalen vozuyel.", tables);
    const two = buildMap([topicStretch([readings[0]!], "odoze"), topicStretch([readings[1]!], "azozo")], [], tables).root;
    assert.equal(two.kind, "root");
    assert.deepEqual(labels(two), ["xodozel", "xazozon"]);
    assert.deepEqual(two.children.map((c) => c.kind), ["topic", "topic"]);
    assert.deepEqual(two.children.map((c) => labels(c)), [["vowurol"], ["vozuyel"]]);
  });

  it("keeps children in text order", () => {
    const clause = build("dodozel zazozon vayebel.").root.children[0]!;
    assert.deepEqual(labels(clause), ["dodozel", "zazozon"]);
    assert.deepEqual(clause.children.map((c) => c.role), ["d", "z"]);
    assert.equal(clause.label, "vayebel");
    assert.equal(clause.gloss, "see");
  });

  it("records the word indexes of each node's label", () => {
    const root = build("dodozel zazozon vayebel.").root;
    const clause = root.children[0]!;
    assert.deepEqual(root.words, []);
    assert.deepEqual(clause.words, [2]);
    assert.deepEqual(clause.children.map((c) => c.words), [[0], [1]]);
  });

  it("puts an although badge on the clause at depth 1 and folds the dependent's content", () => {
    const { root, nodeOf } = build("zazozon vozuyel thezem blarl zalazun vowurol.");
    const clause = root.children[0]!;
    assert.equal(clause.depth, 1);
    assert.deepEqual(clause.badges, [{ family: "hinge", text: "although", term: "Clause hinge" }]);
    assert.deepEqual(labels(clause), ["zazozon", "vowurol"]);
    const dependent = clause.children[1]!;
    assert.equal(dependent.kind, "clause");
    assert.equal(dependent.depth, 2);
    assert.equal(dependent.foldedByDefault, true);
    assert.deepEqual(labels(dependent), ["zalazun"]);
    assert.equal(clause.foldedByDefault, false);
    assert.equal(nodeOf.get("t:0.0/d"), dependent.id);
  });

  it("draws an unknown frame as a badge", () => {
    const readings = readText("zazozon vowurol.", tables);
    readings[0]!.frames.push(frame("unknown"));
    const clause = buildMap([stretch(readings)], [], tables).root.children[0]!;
    assert.deepEqual(clause.badges, [{ family: "unknown", text: "frame" }]);
  });

  it("marks an unordered pair by its badge indexes", () => {
    const readings = readText("yel zazozon vozuyel thezem blarl zalazun vowurol.", tables);
    const [force, hinge] = readings[0]!.frames;
    readings[0]!.unordered = [[hinge!, force!]];
    const clause = buildMap([stretch(readings)], [], tables).root.children[0]!;
    assert.deepEqual(clause.badges.map((b) => b.family), ["force", "hinge"]);
    assert.deepEqual(clause.unordered, [[1, 0]]);
  });

  it("nests a frame held by another frame in that frame's badge", () => {
    const clause = build("zazozon vowurol uom thagom.").root.children[0]!;
    assert.deepEqual(
      clause.badges.map((b) => [b.text, b.inner?.map((i) => i.text)]),
      [["contrary to", ["plan"]]],
    );
  });

  it("drops an unordered pair whose frame is nested in another", () => {
    const readings = readText("zazozon vowurol uom thagom.", tables);
    const outer = readings[0]!.frames[0]!;
    readings[0]!.frames.push(frame("unknown"));
    readings[0]!.unordered = [[outer, readings[0]!.frames[1]!], [outer.inner![0]!, readings[0]!.frames[1]!]];
    const clause = buildMap([stretch(readings)], [], tables).root.children[0]!;
    assert.deepEqual(clause.unordered, [[0, 1]]);
  });

  it("draws a list's members as siblings under a join bracket with its badges", () => {
    const readings = readText("zazozon zalazun zam vowurol.", tables);
    const list = readings[0]!.claim.roles.z as Extract<Term, { kind: "list" }>;
    const { root, bracketOf, nodeOf } = buildMap([stretch(readings)], [], tables);
    const clause = root.children[0]!;
    assert.deepEqual(labels(clause), ["zazozon", "zalazun"]);
    assert.deepEqual(clause.children.map((c) => c.role), ["z", "z"]);
    assert.deepEqual(clause.brackets, [{ from: 0, to: 1, join: "zam", badges: ["open list", "set"], shared: [] }]);
    assert.equal(bracketOf.get(list), clause.brackets[0]);
    assert.equal(nodeOf.get(list.members[1]!), clause.children[1]!.id);

    const denied = build("zazozon zalazun zul vowurol.").root.children[0]!;
    assert.deepEqual(denied.brackets[0]!.badges, ["not", "set"]);

    const joined = build("zazozon vehohel xun zazozor vowurol.");
    assert.deepEqual(joined.root.children.map((c) => [c.kind, c.depth, labels(c)]), [
      ["clause", 1, ["zazozon"]],
      ["clause", 1, ["zazozor"]],
    ]);
    assert.deepEqual(joined.root.brackets.map((b) => [b.from, b.to, b.join]), [[0, 1, "xun"]]);
    assert.equal(joined.nodeOf.get("t:0.0"), joined.root.id);
  });

  it("glosses a node with the morph line's label for its word in its sentence", () => {
    const text = "zodozel zogozel zal om blahelan vowurol.";
    const stretches = [stretch(readText(text, tables))];
    const shared = (contexts?: MorphGlossContext[]) => buildMap(stretches, [], tables, contexts).root.children[0]!.brackets[0]!.shared[0]!;
    assert.equal(shared(morphGlossContexts(text, tables)).gloss, "used-by");
    // With no contexts, the word is glossed alone.
    assert.equal(shared().gloss, "rather.open");
  });

  it("gives a topic node its root's emoji", () => {
    const readings = readText("xodozel zalen vowurol.", tables);
    const { root, nodeOf } = buildMap([topicStretch(readings, "odoze")], [], tables);
    assert.equal(root.kind, "topic");
    assert.equal(root.label, "xodozel");
    assert.equal(root.emoji, tables.published.get("odoze")!.emoji);
    assert.ok(root.emoji);
    assert.deepEqual(labels(root), ["vowurol"]);
    assert.equal(nodeOf.get(readings[0]!.links.find((l) => l.kind === "linker")!.words[0]!), root.id);
    const bare = buildMap([topicStretch(readText("xodozel zalen vowurol.", tables), "odoze")], []).root;
    assert.equal(bare.emoji, undefined);
    assert.equal(bare.gloss, "");
  });

  it("puts an unparsed leaf between two sentences of one utterance", () => {
    const readings = readText("zazozon vowurol. zodozel veruvol.", tables);
    const root = buildMap([stretch(readings)], [{ at: 1, text: "between" }], tables).root;
    assert.deepEqual(root.children.map((c) => c.kind), ["clause", "unparsed", "clause"]);
    assert.equal(root.children[1]!.label, "between");
  });

  it("puts an unparsed leaf at its sentence index", () => {
    const readings = readText("zazozon vowurol.", tables);
    const root = buildMap([stretch(readings)], [{ at: 0, text: "before" }, { at: 1, text: "after" }], tables).root;
    assert.deepEqual(labels(root), ["before", "vowurol", "after"]);
    assert.deepEqual(root.children.map((c) => c.kind), ["unparsed", "clause", "unparsed"]);
    assert.equal(root.children[0]!.gloss, "doesn't parse");
  });

  it("counts the nodes under each node", () => {
    const { root, nodeOf } = build("zazozon dodozel vayebel.");
    assert.equal(root.count, 3);
    assert.equal(root.children[0]!.count, 2);
    assert.equal(root.children[0]!.children[0]!.count, 0);
    assert.equal(nodeOf.get("t:0.0"), root.children[0]!.id);
  });

  it("draws an asked bare har as one detail node that its blank maps to (fill-ask-jobs.md#when)", () => {
    const readings = readText("yel har zahelan vowurol.", tables);
    const { root, nodeOf } = buildMap([stretch(readings)], [], tables);
    const har = root.children[0]!.children.find((c) => c.label === "har")!;
    assert.equal(har.kind, "detail");
    assert.deepEqual(har.children, []);
    const blank = readings[0]!.claim.details[0]!.hosted;
    assert.equal(blank?.kind, "blank");
    assert.equal(nodeOf.get(blank!), har.id);
  });
});

describe("buildMap: carried frames", () => {
  it("draws a stance carried to the next sentence as a badge on that sentence's clause", () => {
    const { root } = build("zalazun theyomazozon vudurul. zazozon vezuvel.");
    assert.deepEqual(
      root.children.map((c) => [c.label, c.badges.map((b) => b.text)]),
      [
        ["vudurul", ["holder", "clues"]],
        ["vezuvel", ["holder", "clues"]],
      ],
    );
  });

  it("keys the badge on the link's kind, whatever its key's class", () => {
    const readings = readText("zazozon vezuvel. zahelan vowurol.", tables);
    const carried = frame("stance");
    readings[1]!.links.push({ kind: "carriedFrame", key: "carry:test", anchor: "", words: [], to: readings[0]!.id, frame: carried });
    const { root } = buildMap([stretch(readings)], [], tables);
    assert.deepEqual(root.children[0]!.badges, []);
    assert.deepEqual(root.children[1]!.badges, [{ family: "stance", text: frameLabel(carried), term: "Stance" }]);
  });
});
