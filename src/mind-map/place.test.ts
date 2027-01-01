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
import { ab } from "../ageben-marks.js";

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
  const root = placeLinks(buildMap(topicStretches(readings, tables.inventory), [], tables), linkLayer(readings));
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
    const map = place(ab("xodozel zalen vowurol. zodozel zwal dugedel dwol vayebel. zwar vowurol."));
    assert.deepEqual(map.markers(), [ab("anaphor xodozel -> xodozel [xodozel]", "xodozel"), ab("anaphor zodozel -> zodozel [xodozel / vayebel / zodozel]", "zodozel", "xodozel", "vayebel")]);
    const pronoun = map.all.filter((n) => n.label === ab("zodozel")).find((n) => n.crossLinks.length)!;
    assert.equal(pronoun.role, "z");
    assert.equal(pronoun.crossLinks[0]!.to, map.all.find((n) => n.label === ab("zodozel") && n !== pronoun)!.id);
  });

  it("points a topic pronoun at the topic node above its own", () => {
    const map = place(ab("xodozel zalen vowurol."));
    const topic = map.root;
    const pronoun = topic.children[0]!.children[0]!;
    assert.equal(pronoun.label, ab("xodozel"));
    assert.deepEqual(pronoun.crossLinks, [{ kind: "anaphor", to: topic.id, label: ab("xodozel"), path: [topic.id] }]);
  });

  it("points a pronoun whose antecedent is a list's join word at the list, worded as the list, naming its bracket", () => {
    const map = place(ab("zazozon zahelan zal vowurol. zwuzer vehohel."));
    assert.deepEqual(map.markers(), [ab("anaphor zazozon zahelan zal -> zazozon zahelan zal [passage / vowurol]", "zazozon zahelan zal", "vowurol")]);
    const first = map.root.children[0]!;
    const link = map.all.flatMap((n) => n.crossLinks)[0]!;
    assert.deepEqual([link.to, link.bracket], [first.id, 0]);
    assert.deepEqual([first.brackets[0]!.join, first.brackets[0]!.from, first.brackets[0]!.to], [ab("zal"), 0, 1]);
  });

  it("names no bracket on a link to a node", () => {
    const plain = place(ab("xodozel zalen vowurol. zodozel zwal dugedel dwol vayebel. zwar vowurol."));
    assert.deepEqual(
      plain.all.flatMap((n) => n.crossLinks).map((l) => "bracket" in l),
      [false, false],
    );
  });

  it("moves a shared item onto its join's bracket with its badge, drawn once", () => {
    const map = place(ab("zodozel zogozel zal garolemx."));
    const clause = map.root.children[0]!;
    assert.deepEqual(
      clause.brackets.map((b) => [b.from, b.to, b.join, b.badges, b.shared.map((n) => [n.label, n.depth])]),
      [[0, 1, ab("zal"), ["set", "collective"], [[ab("garolemx"), 2]]]],
    );
    // The verbless clause is worded by it.
    assert.deepEqual(
      [clause.label, clause.children.map((c) => c.label), clause.count, map.root.count],
      [ab("garolemx"), [ab("zodozel"), ab("zogozel")], 3, 4],
    );
    assert.equal(map.all.filter((n) => n.label === ab("garolemx") && n.kind === "detail").length, 1);
  });

  it("puts pair markers on both lists' members", () => {
    const map = place(ab("zazozon zalazun zal dogozel dodozel wubam dal vayebel."));
    const marks = [ab("zazozon"), ab("zalazun"), ab("dogozel"), ab("dodozel")].map((label) => map.find(label).pairMarker);
    assert.deepEqual(marks, [1, 2, 1, 2]);
    assert.equal(map.find(ab("vayebel")).pairMarker, undefined);
  });

  it("marks each linker on its sentence's clause, pointing at the sentence before", () => {
    const map = place(ab("xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel."));
    assert.deepEqual(map.markers(), [
      ab("linker veruvol -> vowurol [passage / xazozon / vowurol]", "veruvol", "vowurol", "xazozon"),
      ab("linker vehohel -> veruvol [passage / passage / veruvol]", "vehohel", "veruvol"),
    ]);
  });

  it("marks a reply's clause pointing at the blank it fills", () => {
    const map = place(ab("yel zar vowurol. zazozon zahelan zal."));
    assert.deepEqual(map.markers(), [ab("answer vowurol -> zar [passage / vowurol / zar]", "vowurol", "zar")]);
  });

  it("draws no stand-in marker to the clause the stand-in opens, which is its node's own child", () => {
    const map = place(ab("zazozon vehohel thahum blarl zalazun vowurol halam blarl zahelan vezuvel."));
    assert.deepEqual(map.markers(), []);
    assert.equal(map.find(ab("vowurol")).role, "b");
    assert.deepEqual(map.find(ab("halam")).children.map((c) => c.label), [ab("vezuvel")]);
  });

  it("points an answer whose blank has no node at the question's clause", () => {
    const map = place(ab("yel heyaham hanurul hor zayan vowurol. hanurul."));
    assert.deepEqual(map.markers(), [ab("answer vowurol -> vowurol [passage / vowurol]", "vowurol")]);
  });

  it("gives joined verbs a bracket: pair markers on each verb, a shared object on the bracket", () => {
    const pairs = place(ab("zazozon zalazun zal vowurol veruvol wubam val."));
    assert.deepEqual([ab("vowurol"), ab("veruvol")].map((label) => pairs.find(label).pairMarker), [1, 2]);
    assert.equal(pairs.root.children[0]!.pairMarker, undefined);
    const shared = place(ab("zazozon vugudol vozedal val dabedal."));
    const clause = shared.root.children[0]!;
    assert.deepEqual(clause.brackets.map((b) => [b.join, b.shared.map((s) => s.label)]), [[ab("val"), [ab("dabedal")]]]);
  });

  it("drops a link whose ends have no node, and follows none", () => {
    const readings = readText(ab("zazozon vowurol. zwuzer vehohel."), tables);
    const built = buildMap(topicStretches(readings, tables.inventory), [], tables);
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
