import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { readText } from "../interpret/read.js";
import { topicStretches } from "../interpret/topic-stretches.js";
import { buildMap } from "./build.js";
import { linkLayer, type LinkLayer } from "./links.js";
import { placeLinks } from "./place.js";
import type { MapNode } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** Every node, shared items on brackets included, depth first. */
function nodes(node: MapNode): MapNode[] {
  return [node, ...node.children.flatMap(nodes), ...node.brackets.flatMap((b) => b.shared.flatMap(nodes))];
}

/** The placed map of a text, with a lookup of its one node of a label and the marker texts. */
function place(text: string) {
  const readings = readText(text, tables);
  const root = placeLinks(buildMap(topicStretches(readings), [], tables), linkLayer(readings));
  const all = nodes(root);
  const byId = (id: string): MapNode => all.find((n) => n.id === id)!;
  const find = (label: string): MapNode => {
    const found = all.filter((n) => n.label === label);
    assert.equal(found.length, 1, `one node "${label}"`);
    return found[0]!;
  };
  const markers = (): string[] =>
    all.flatMap((n) => n.crossLinks.map((l) => `${l.kind} ${n.label} -> ${l.label} [${l.path.map((id) => byId(id).label).join(" / ")}]`));
  return { root, all, find, markers };
}

describe("placeLinks", () => {
  it("words a pronoun as its antecedent in an earlier sentence, with a marker to it", () => {
    const map = place("xodozel zalen vowurol. zodozel zwal dugedel dwol vayebel. zwar vowurol.");
    assert.deepEqual(map.markers(), ["anaphor xodozel -> xodozel [xodozel]", "anaphor zodozel -> zodozel [xodozel / vayebel / zodozel]"]);
    const pronoun = map.all.filter((n) => n.label === "zodozel").find((n) => n.crossLinks.length)!;
    assert.equal(pronoun.role, "z");
    assert.equal(pronoun.crossLinks[0]!.to, map.all.find((n) => n.label === "zodozel" && n !== pronoun)!.id);
  });

  it("points a topic pronoun at the topic node above its own", () => {
    const map = place("xodozel zalen vowurol.");
    const topic = map.root;
    const pronoun = topic.children[0]!.children[0]!;
    assert.equal(pronoun.label, "xodozel");
    assert.deepEqual(pronoun.crossLinks, [{ kind: "anaphor", to: topic.id, label: "xodozel", path: [topic.id] }]);
  });

  it("points a pronoun whose antecedent is a list's join word at the list, worded as the list", () => {
    const map = place("zazozon zahelan zal vowurol. zwuzer vehohel.");
    assert.deepEqual(map.markers(), ["anaphor zazozon zahelan zal -> zazozon zahelan zal [passage / vowurol]"]);
  });

  it("names the list's bracket on a link to a list's join word, and none on a link to a node", () => {
    const map = place("zazozon zahelan zal vowurol. zwuzer vehohel.");
    const first = map.root.children[0]!;
    const link = map.all.flatMap((n) => n.crossLinks)[0]!;
    assert.equal(link.to, first.id);
    assert.equal(link.bracket, 0);
    assert.deepEqual([first.brackets[0]!.join, first.brackets[0]!.from, first.brackets[0]!.to], ["zal", 0, 1]);
    const plain = place("xodozel zalen vowurol. zodozel zwal dugedel dwol vayebel. zwar vowurol.");
    assert.ok(plain.all.flatMap((n) => n.crossLinks).every((l) => !("bracket" in l)));
  });

  it("moves a shared item onto its join's bracket with its badge, drawn once", () => {
    const map = place("zodozel zogozel zal garolemx.");
    const clause = map.root.children[0]!;
    assert.deepEqual(clause.children.map((c) => c.label), ["zodozel", "zogozel"]);
    assert.equal(clause.brackets.length, 1);
    const bracket = clause.brackets[0]!;
    assert.deepEqual([bracket.from, bracket.to, bracket.join], [0, 1, "zal"]);
    assert.deepEqual(bracket.shared.map((s) => s.label), ["garolemx"]);
    assert.ok(bracket.badges.includes("collective"));
    assert.equal(map.all.filter((n) => n.label === "garolemx" && n.kind === "detail").length, 1);
    assert.equal(clause.label, "garolemx"); // the verbless clause is worded by it
    assert.equal(clause.count, 3);
    assert.equal(map.root.count, 4);
    assert.equal(bracket.shared[0]!.depth, 2);
  });

  it("puts pair markers on both lists' members", () => {
    const map = place("zazozon zalazun zal dogozel dodozel wubam dal vayebel.");
    const marks = ["zazozon", "zalazun", "dogozel", "dodozel"].map((label) => map.find(label).pairMarker);
    assert.deepEqual(marks, [1, 2, 1, 2]);
    assert.equal(map.find("vayebel").pairMarker, undefined);
  });

  it("marks each linker on its sentence's clause, pointing at the sentence before", () => {
    const map = place("xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel.");
    assert.deepEqual(map.markers(), [
      "linker veruvol -> vowurol [passage / xazozon / vowurol]",
      "linker vehohel -> veruvol [passage / passage / veruvol]",
    ]);
  });

  it("marks a reply's clause pointing at the blank it fills", () => {
    const map = place("yel zar vowurol. zazozon zahelan zal.");
    assert.deepEqual(map.markers(), ["answer vowurol -> zar [passage / vowurol / zar]"]);
  });

  it("draws no stand-in marker to the clause the stand-in opens, which is its node's own child", () => {
    const map = place("zazozon vehohel thahum blarl zalazun vowurol halam blarl zahelan vezuvel.");
    assert.deepEqual(map.markers(), []);
    assert.equal(map.find("vowurol").role, "b");
    assert.deepEqual(map.find("halam").children.map((c) => c.label), ["vezuvel"]);
  });

  it("points an answer whose blank has no node at the question's clause", () => {
    const map = place("yel heyaham hanurul hor zayan vowurol. hanurul.");
    assert.deepEqual(map.markers(), ["answer vowurol -> vowurol [passage / vowurol]"]);
  });

  it("gives joined verbs a bracket: pair markers on each verb, a shared object on the bracket", () => {
    const pairs = place("zazozon zalazun zal vowurol veruvol wubam val.");
    assert.deepEqual(["vowurol", "veruvol"].map((label) => pairs.find(label).pairMarker), [1, 2]);
    assert.equal(pairs.root.children[0]!.pairMarker, undefined);
    const shared = place("zazozon vugudol vozedal val dabedal.");
    const clause = shared.root.children[0]!;
    assert.deepEqual(clause.brackets.map((b) => [b.join, b.shared.map((s) => s.label)]), [["val", ["dabedal"]]]);
  });

  it("drops a link whose ends have no node, and follows none", () => {
    const readings = readText("zazozon vowurol. zwuzer vehohel.", tables);
    const built = buildMap(topicStretches(readings), [], tables);
    const stray = { kind: "thing" };
    const layer: LinkLayer = {
      links: [
        { kind: "anaphor", from: stray, to: readings[0]!.id },
        { kind: "linker", from: readings[1]!.id, to: "t:9.9" },
        { kind: "linker", from: readings[1]!.id, to: stray },
      ],
      shared: [{ join: stray, items: [stray], badge: "distribute" }],
      pairs: [{ marker: 1, members: [stray] }],
    };
    const before = JSON.stringify(built.root);
    placeLinks(built, layer);
    assert.equal(JSON.stringify(built.root), before);
  });
});
