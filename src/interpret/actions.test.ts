import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { grammarHeadings } from "../lint/grammar-anchors.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { grammarFile } from "../repo-paths.js";
import { ACTION_PARTS, readActions, type ActionRecord, type ActionRole } from "./actions.js";
import type { Reading } from "./types.js";

const tables = loadDefaultTables();
const wizard = readActions(readFileSync(new URL("./fixtures/actions-wizard.txt", import.meta.url), "utf8"), tables);
const byName = new Map(wizard.map((record) => [record.name, record]));
const record = (name: string): ActionRecord => byName.get(name)!;
const labels = (items: { entry: { label: string } }[]): string[] => items.map((item) => item.entry.label);
const root = (reading: Reading | undefined): string | undefined =>
  reading?.claim.verb?.kind === "thing" ? reading.claim.verb.root : undefined;
/** A role as `<place>[=<tag>][:<kind>]`: `z=a:anoza`, `hookJob:extraNoun/oe=e:uraha`. */
const roleText = (role: ActionRole): string =>
  `${"role" in role.place ? role.place.role : `${role.place.detail}/${role.place.values["series"]}`}${role.tag ? `=${role.tag}` : ""}${role.kind ? `:${role.kind}` : ""}`;

describe("readActions on the wizard pilot", () => {
  // P1's table: the verb root, the role each call gives, and the labels of its needs, gives and yields.
  const table: [string, string, string[], string[], string[], number][] = [
    ["see", "ayebe", ["z=a:anoza", "d=o"], [], ["see.gives"], 2],
    ["find", "umewe", ["z=a:anoza", "d=o"], ["find.needs-known", "find.needs-magnifier"], ["find.gives-known", "find.gives-seen"], 1],
    ["tell", "ezuyo", ["z=a", "b=e", "d"], [], ["tell.gives"], 1],
    ["pay", "ara", ["z=a", "d:ara", "b=e:anoza"], ["pay.needs-money", "pay.needs-animate"], ["pay.gives"], 1],
    ["carry", "eloba", ["z=a", "d=o"], ["carry.needs-inanimate", "carry.needs-size"], ["carry.gives"], 0],
    ["go", "avobo", ["z=a:anoza", "hookJob:extraNoun/oe=e:uraha"], ["go.needs"], ["go.gives"], 1],
    ["open", "ohe", ["z=a", "d=o"], ["open.needs-able", "open.needs-shut"], ["open.gives"], 1],
    ["eat", "ozeda", ["z=a:anoza", "d=o"], ["eat.needs"], ["eat.gives"], 0],
    ["burn", "avulu", ["z=a", "d=o"], ["burn.needs-able", "burn.needs-inanimate", "burn.needs-unburnt"], ["burn.gives"], 0],
    ["give", "ewa", ["z=a", "d=o", "b=e:eye"], ["give.needs"], ["give.gives"], 1],
  ];

  it("gives one record per described verb, in text order", () => {
    assert.deepEqual(
      wizard.map((r) => r.name),
      table.map(([name]) => name),
    );
  });

  for (const [name, verb, roles, needs, gives, yields] of table)
    it(name, () => {
      const r = record(name);
      assert.equal(r.verb, verb);
      assert.deepEqual(r.roles.map(roleText), roles);
      assert.deepEqual(labels(r.needs), needs);
      assert.deepEqual(labels(r.gives), gives);
      assert.equal(r.yields.length, yields);
      assert.deepEqual(r.gaps, []);
    });

  it("reads a need's condition, and the case it holds in", () => {
    const [known] = record("find").needs;
    assert.equal(root(known!.condition), "ana");
    assert.equal(known!.when?.claim.predicate[0]?.kind, "thing");
    const [money] = record("pay").needs;
    assert.equal(root(money!.condition), "ohuro");
    assert.equal(money!.when, undefined);
  });

  it("reads a result's act, the verb itself", () => {
    for (const give of wizard.flatMap((r) => r.gives)) assert.equal(root(give.act), record(give.entry.name).verb);
    assert.equal(root(record("find").gives[0]!.result), "ana");
  });

  it("reads a yield's blanks", () => {
    assert.deepEqual(
      record("see").yields.map((y) => y.blanks.map((blank) => (blank.kind === "blank" ? blank.word.raw : ""))),
      [["dar"], ["gar"]],
    );
    assert.equal(record("find").yields[0]!.blanks.length, 1);
  });
});

describe("readActions gaps", () => {
  const text = [
    "@ see.call",
    "theyul zanozal zwal dwol vayebel.",
    "",
    "@ see.costs",
    "zwal dwol vayebel.",
    "",
    "@ see.needs",
    "zwal dwol vayebel.",
    "",
    "@ see.gives",
    "zwal dwol vanam thohem blarl zwar dwor vayebel.",
    "",
    "@ see.yields",
    "yel zwal dwol vayebel.",
    "",
    "@ find.needs",
    "zwal dwol vayebel thebem blarl zwar dwor vanam.",
  ].join("\n");
  const records = readActions(text, tables);
  const gaps = (name: string): [string, string | undefined][] =>
    records.find((r) => r.name === name)!.gaps.map((gap) => [gap.part, gap.entry?.label]);

  it("names each part the convention does not cover, and reads none of them", () => {
    assert.deepEqual(gaps("see"), [
      ["costs", "see.costs"],
      ["needs", "see.needs"],
      ["gives", "see.gives"],
      ["yields", "see.yields"],
    ]);
    const see = records.find((r) => r.name === "see")!;
    assert.deepEqual([see.needs.length, see.gives.length, see.yields.length], [0, 0, 0]);
    assert.equal(see.verb, "ayebe");
    // Each line reads; the gap is the shape, not a failed parse.
    assert.ok(see.gaps.every((gap) => gap.entry?.reading && gap.entry.reading.unread.length === 0));
  });

  it("names a verb with no call, and reads its needs", () => {
    assert.deepEqual(gaps("find"), [["call", undefined]]);
    const find = records.find((r) => r.name === "find")!;
    assert.equal(find.verb, undefined);
    assert.equal(find.needs.length, 1);
  });

  it("names a need whose act is not the call's verb", () => {
    const [r] = readActions("@ see.call\ntheyul zwal vayebel.\n\n@ see.needs\nzwal dwol vumewel thebem blarl zwar dwor vanam.\n", tables);
    assert.deepEqual(
      r!.gaps.map((gap) => [gap.part, gap.entry?.label]),
      [["needs", "see.needs"]],
    );
  });
});

describe("action part rows", () => {
  it("cite grammar heading ids", () => {
    const broken: string[] = [];
    for (const row of ACTION_PARTS) {
      assert.ok(row.anchors.length > 0, row.why);
      for (const anchor of row.anchors) {
        const [page, id] = anchor.split("#");
        const path = grammarFile(page!);
        if (!id || !existsSync(path) || !grammarHeadings(readFileSync(path, "utf8")).some((h) => h.id === id)) broken.push(anchor);
      }
    }
    assert.deepEqual(broken, []);
  });
});
