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
import { ab } from "../ageben-marks.js";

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
    const one = build(ab("zazozon vowurol.")).root;
    assert.deepEqual(
      [one.kind, one.label, one.children.map((c) => [c.kind, c.depth, c.label])],
      ["root", "passage", [["clause", 1, ab("vowurol")]]],
    );

    const readings = readText(ab("xodozel zalen vowurol. xazozon zalen vozuyel."), tables);
    const two = buildMap([topicStretch([readings[0]!], "odoze"), topicStretch([readings[1]!], "azozo")], [], tables).root;
    assert.deepEqual(
      [two.kind, two.children.map((c) => [c.kind, c.label, labels(c)])],
      [
        "root",
        [
          ["topic", ab("xodozel"), [ab("vowurol")]],
          ["topic", ab("xazozon"), [ab("vozuyel")]],
        ],
      ],
    );
  });

  it("keeps children in text order", () => {
    const clause = build(ab("dodozel zazozon vayebel.")).root.children[0]!;
    assert.deepEqual(
      [clause.label, clause.gloss, clause.children.map((c) => [c.label, c.role])],
      [
        ab("vayebel"),
        "see",
        [
          [ab("dodozel"), "d"],
          [ab("zazozon"), "z"],
        ],
      ],
    );
  });

  it("records the word indexes of each node's label", () => {
    const root = build(ab("dodozel zazozon vayebel.")).root;
    const clause = root.children[0]!;
    assert.deepEqual([root.words, clause.words, clause.children.map((c) => c.words)], [[], [2], [[0], [1]]]);
  });

  it("puts an although badge on the clause at depth 1 and folds the dependent's content", () => {
    const { root, nodeOf } = build(ab("zazozon vozuyel thezem blarl zalazun vowurol."));
    const clause = root.children[0]!;
    assert.deepEqual(clause.badges, [{ family: "hinge", text: "although", term: "Clause hinge", words: [2] }]);
    assert.deepEqual(
      [clause, ...clause.children].map((c) => [c.kind, c.label, c.depth, c.foldedByDefault, labels(c)]),
      [
        ["clause", ab("vozuyel"), 1, false, [ab("zazozon"), ab("vowurol")]],
        ["role", ab("zazozon"), 2, false, []],
        ["clause", ab("vowurol"), 2, true, [ab("zalazun")]],
      ],
    );
    assert.equal(nodeOf.get("t:0.0/d"), clause.children[1]!.id);
  });

  it("draws an unknown frame as a badge", () => {
    const readings = readText(ab("zazozon vowurol."), tables);
    readings[0]!.frames.push(frame("unknown"));
    const clause = buildMap([stretch(readings)], [], tables).root.children[0]!;
    assert.deepEqual(clause.badges, [{ family: "unknown", text: "frame", words: [0, 1] }]);
  });

  it("marks an unordered pair by its badge indexes", () => {
    const readings = readText(ab("yel zazozon vozuyel thezem blarl zalazun vowurol."), tables);
    const [force, hinge] = readings[0]!.frames;
    readings[0]!.unordered = [[hinge!, force!]];
    const clause = buildMap([stretch(readings)], [], tables).root.children[0]!;
    assert.deepEqual(clause.badges.map((b) => b.family), ["force", "hinge"]);
    assert.deepEqual(clause.unordered, [[1, 0]]);
  });

  it("nests a frame held by another frame in that frame's badge", () => {
    const clause = build(ab("zazozon vowurol uom thagom.")).root.children[0]!;
    assert.deepEqual(
      clause.badges.map((b) => [b.text, b.inner?.map((i) => i.text)]),
      [["contrary to", ["plan"]]],
    );
  });

  it("drops an unordered pair whose frame is nested in another", () => {
    const readings = readText(ab("zazozon vowurol uom thagom."), tables);
    const outer = readings[0]!.frames[0]!;
    readings[0]!.frames.push(frame("unknown"));
    readings[0]!.unordered = [[outer, readings[0]!.frames[1]!], [outer.inner![0]!, readings[0]!.frames[1]!]];
    const clause = buildMap([stretch(readings)], [], tables).root.children[0]!;
    assert.deepEqual(clause.unordered, [[0, 1]]);
  });

  it("draws a list's members as siblings under a join bracket with its badges", () => {
    const readings = readText(ab("zazozon zalazun zam vowurol."), tables);
    const list = readings[0]!.claim.roles.subject as Extract<Term, { kind: "list" }>;
    const { root, bracketOf, nodeOf } = buildMap([stretch(readings)], [], tables);
    const clause = root.children[0]!;
    assert.deepEqual(
      clause.children.map((c) => [c.label, c.role]),
      [
        [ab("zazozon"), "z"],
        [ab("zalazun"), "z"],
      ],
    );
    assert.deepEqual(clause.brackets, [{ from: 0, to: 1, join: ab("zam"), badges: ["open list", "set"], shared: [] }]);
    assert.equal(bracketOf.get(list), clause.brackets[0]);
    assert.equal(nodeOf.get(list.members[1]!), clause.children[1]!.id);

    const denied = build(ab("zazozon zalazun zul vowurol.")).root.children[0]!;
    assert.deepEqual(denied.brackets[0]!.badges, ["not", "set"]);

    const joined = build(ab("zazozon vehohel xun zazozor vowurol."));
    assert.deepEqual(joined.root.children.map((c) => [c.kind, c.depth, labels(c)]), [
      ["clause", 1, [ab("zazozon")]],
      ["clause", 1, [ab("zazozor")]],
    ]);
    assert.deepEqual(joined.root.brackets.map((b) => [b.from, b.to, b.join]), [[0, 1, ab("xun")]]);
    assert.equal(joined.nodeOf.get("t:0.0"), joined.root.id);
  });

  it("glosses a node with the morph line's label for its word in its sentence", () => {
    const text = ab("zodozel zogozel zal om blahelan vowurol.");
    const stretches = [stretch(readText(text, tables))];
    const shared = (contexts?: MorphGlossContext[]) => buildMap(stretches, [], tables, contexts).root.children[0]!.brackets[0]!.shared[0]!;
    assert.equal(shared(morphGlossContexts(text, tables)).gloss, "used-by");
    // With no contexts, the word is glossed alone.
    assert.equal(shared().gloss, "rather.open");
  });

  it("gives a topic node its root's emoji", () => {
    const readings = readText(ab("xodozel zalen vowurol."), tables);
    const { root, nodeOf } = buildMap([topicStretch(readings, "odoze")], [], tables);
    assert.deepEqual([root.kind, root.label, root.emoji, labels(root)], ["topic", ab("xodozel"), "🐕", [ab("vowurol")]]);
    assert.equal(nodeOf.get(readings[0]!.links.find((l) => l.kind === "linker")!.words[0]!), root.id);
    const bare = buildMap([topicStretch(readText(ab("xodozel zalen vowurol."), tables), "odoze")], []).root;
    assert.deepEqual([bare.emoji, bare.gloss], [undefined, ""]);
  });

  it("puts an unparsed leaf at its sentence index", () => {
    const readings = readText(ab("zazozon vowurol."), tables);
    const root = buildMap([stretch(readings)], [{ at: 0, text: "before" }, { at: 1, text: "after" }], tables).root;
    assert.deepEqual(
      root.children.map((c) => [c.kind, c.label, c.gloss]),
      [
        ["unparsed", "before", "doesn't parse"],
        ["clause", ab("vowurol"), "walk"],
        ["unparsed", "after", "doesn't parse"],
      ],
    );
  });

  it("counts the nodes under each node", () => {
    const { root, nodeOf } = build(ab("zazozon dodozel vayebel."));
    assert.deepEqual([root.count, root.children[0]!.count, root.children[0]!.children[0]!.count], [3, 2, 0]);
    assert.equal(nodeOf.get("t:0.0"), root.children[0]!.id);
  });

  it(ab("draws an asked bare har as one detail node that its blank maps to (fill-ask-jobs.md#when)", "har"), () => {
    const readings = readText(ab("yel har zahelan vowurol."), tables);
    const { root, nodeOf } = buildMap([stretch(readings)], [], tables);
    const har = root.children[0]!.children.find((c) => c.label === ab("har"))!;
    assert.deepEqual([har.kind, har.children], ["detail", []]);
    assert.equal(nodeOf.get(readings[0]!.claim.details[0]!.hosted!), har.id);
  });
});

describe("buildMap: carried frames", () => {
  it("draws a stance carried to the next sentence as a badge on that sentence's clause", () => {
    const { root } = build(ab("zalazun theyomazozon vudurul. zazozon vezuvel."));
    assert.deepEqual(
      root.children.map((c) => [c.label, c.badges.map((b) => b.text)]),
      [
        [ab("vudurul"), ["holder", "clues"]],
        [ab("vezuvel"), ["holder", "clues"]],
      ],
    );
  });

  it("keys the badge on the link's kind, whatever its key's class", () => {
    const readings = readText(ab("zazozon vezuvel. zahelan vowurol."), tables);
    const carried = frame("stance");
    readings[1]!.links.push({ kind: "carriedFrame", key: "carry:test", anchor: "", words: [], to: readings[0]!.id, frame: carried });
    const { root } = buildMap([stretch(readings)], [], tables);
    assert.deepEqual(root.children[0]!.badges, []);
    assert.deepEqual(root.children[1]!.badges, [{ family: "stance", text: frameLabel(carried, tables.inventory), term: "Stance", words: [2, 3] }]);
  });
});

describe("buildMap: what a clause box says", () => {
  /** The label and gloss of each clause node below the root, in text order. */
  const boxes = (text: string) => build(text).root.children.map((n) => [n.kind, n.label, n.gloss, n.children.map((c) => c.label)]);

  it("labels a clause with no verb and no quality with its own words", () => {
    assert.deepEqual(boxes(ab("zazozon hodaxol.")), [["clause", ab("zazozon hodaxol"), ab("Azozon ABIL-unable-temporary", "Azozon"), [ab("zazozon")]]]);
    assert.deepEqual(boxes(ab("zodozel al blohahal.")).map(([, label]) => label), [ab("zodozel al blohahal")]);
  });

  it("labels a sentence with no clause with its act word or its topic word", () => {
    assert.deepEqual([ab("yer."), ab("xazozon.")].flatMap((text) => boxes(text).map(([, label]) => label)), [ab("yer"), ab("xazozon")]);
  });
});

/** Every node of a tree, the ones a bracket shares left out. */
const nodesOf = (node: MapNode): MapNode[] => [node, ...node.children.flatMap(nodesOf)];

describe("buildMap: parts a reply can point to", () => {
  const partsOf = (text: string) => nodesOf(build(text).root).flatMap((n) => (n.part ? [{ part: n.part, hinged: !!n.hinged, badges: n.badges.map((b) => [b.text, b.words] as const) }] : []));

  it("gives a clause its own words, without its dependent's, and a badge its frame's", () => {
    assert.deepEqual(partsOf(ab("zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum.")), [
      { part: [0, 1, 2, 3, 4, 5], hinged: false, badges: [["new member", [2]], ["ought", [3]], ["because", [4]]] },
      { part: [6, 7, 8, 9], hinged: true, badges: [["reported", [7]]] },
    ]);
  });

  it("marks a clause that a hinge holds past a period, and none that another word holds", () => {
    assert.deepEqual(partsOf(ab("zohol gugobum thahum blarl. zohor vagowum.")).map((p) => p.hinged), [false, true]);
    assert.deepEqual(partsOf(ab("zazozon vezuyol darl zodozel vodozel.")).map((p) => p.hinged), [false, false]);
  });

  it("names the clause that holds a quote for a clause in it, whose own words have no place in the passage", () => {
    const [outer, inner] = partsOf(ab("zalazun d[zazozon vozuyel] varuyol."));
    assert.ok(outer!.part.length);
    assert.deepEqual(inner!.part, outer!.part);
  });
});
