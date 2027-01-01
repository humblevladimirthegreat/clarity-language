import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { grammarHeadings } from "../lint/grammar-anchors.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { grammarFile } from "../repo-paths.js";
import { ACTION_PARTS, isRules, readActions, stepsOf, tagsIn, waysOf, type ActionRecord, type ActionRole, type HowSteps, type Tagged } from "./actions.js";
import type { Reading } from "./types.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import { rootOf } from "../realize/words.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const wizard = readActions(readFileSync(new URL("./fixtures/actions-wizard.txt", import.meta.url), "utf8"), tables);
const byName = new Map(wizard.map((record) => [record.name, record]));
const record = (name: string): ActionRecord => byName.get(name)!;
const labels = (items: { entry: { label: string } }[]): string[] => items.map((item) => item.entry.label);
const root = (reading: Reading | undefined): string | undefined =>
  reading?.claim.verb?.kind === "thing" ? reading.claim.verb.root : undefined;
/** A role as `<place>[=<tag>][:<kind>]`: `z=a:anoza`, `hookJob:extraNoun/oe=e:uraha`. */
const roleText = (role: ActionRole): string =>
  `${"role" in role.place ? memberText("form.roleLetter", role.place.role) : `${role.place.detail}/${role.place.values["series"]}`}${role.tag ? `=${memberText("form.vowelSeries", role.tag)}` : ""}${role.kind ? `:${role.kind}` : ""}`;

describe("readActions on the wizard's verbs", () => {
  // The verb root, the role each call gives, and the labels of its needs, gives and yields.
  const table: [string, string, string[], string[], string[], number][] = [
    ["see", "ayebe", ["z=a:anoza", "d=o"], ["see.needs-sight"], ["see.gives"], 2],
    ["find", "umewe", ["z=a:anoza", "d=o"], ["find.needs-thing", "find.needs-room", "find.needs-open", "find.needs-known", "find.needs-magnifier"], ["find.gives-known", "find.gives-seen"], 1],
    ["tell", "ezuyo", ["z=a", "b=e:anoza", "d", "d=o"], ["tell.needs-sight", "tell.needs-awake", "tell.needs-talk", "tell.needs-known"], ["tell.gives", "tell.gives-known"], 1],
    ["pay", "ara", ["z=a", "d:ara", "b=e:anoza"], ["pay.needs-sight", "pay.needs-money", "pay.needs-animate"], ["pay.gives"], 1],
    ["carry", "eloba", ["z=a", "d=o"], ["carry.needs-sight", "carry.needs-inanimate", "carry.needs-size", "carry.needs-able", "carry.needs-free"], ["carry.gives"], 0],
    ["go", "avobo", ["z=a:anoza", "hookJob:extraNoun/oe=e:uraha"], ["go.needs-way", "go.needs-open", "go.needs-elsewhere"], ["go.gives"], 1],
    ["open", "ohe", ["z=a", "d=o"], ["open.needs-sight", "open.needs-able", "open.needs-shut"], ["open.gives"], 1],
    ["eat", "ozeda", ["z=a:anoza", "d=o"], ["eat.needs-sight", "eat.needs", "eat.needs-spare"], ["eat.gives"], 0],
    ["burn", "avulu", ["z=a", "d=o"], ["burn.needs-sight", "burn.needs-able", "burn.needs-inanimate", "burn.needs-unburnt"], ["burn.gives"], 0],
    ["give", "ewa", ["z=a", "d=o", "b=e:eye"], ["give.needs", "give.needs-sight", "give.needs-talk", "give.needs-other"], ["give.gives"], 1],
    ["sit", "ehohe", ["z=a:anoza"], [], ["sit.gives"], 0],
    ["walk", "owuro", ["z=a:anoza", "hookJob:extraNoun/oe=e:uraha"], ["walk.needs-way", "walk.needs-open", "walk.needs-elsewhere"], ["walk.gives"], 1],
    ["run", "eruvo", ["z=a:anoza", "hookJob:extraNoun/oe=e:uraha"], ["run.needs-way", "run.needs-open", "run.needs-elsewhere"], ["run.gives"], 1],
    ["write", "aruyo", ["z=a", "d=o"], ["write.needs-sight"], ["write.gives"], 0],
    ["peek", "ebumo", ["z=a:anoza", "d=o"], ["peek.needs-sight"], ["peek.gives"], 1],
    ["sleep", "ezuve", ["z=a:anoza"], [], ["sleep.gives-asleep", "sleep.gives-lying"], 0],
    ["drink", "ududa", ["z=a:anoza", "d=o"], ["drink.needs-sight", "drink.needs"], ["drink.gives"], 0],
    ["pour", "obuvu", ["z=a", "d=o", "b=e"], ["pour.needs-sight", "pour.needs-sight-e", "pour.needs"], ["pour.gives-gone", "pour.gives-out"], 0],
    ["grow", "elo", ["z=a", "d=o"], ["grow.needs-sight", "grow.needs"], ["grow.gives"], 0],
    ["make", "oguyo", ["z=a", "d=o"], ["make.needs"], ["make.gives", "make.gives-here"], 0],
    ["unmake", "erewu", ["z=a", "d=o"], ["unmake.needs-sight", "unmake.needs-mute", "unmake.needs-spare"], ["unmake.gives"], 0],
    ["hold", "ohuro", ["z=a", "d=o"], [], [], 1],
    ["point", "oyo", ["z=a", "d=o"], [], [], 1],
  ];

  it("gives one record per described verb, in text order, with its verb, roles, needs, gives, yields and no gaps", () => {
    assert.deepEqual(
      wizard.filter((r) => !isRules(r)).map((r) => [r.name, r.verb, r.roles.map(roleText), labels(r.needs), labels(r.gives), r.yields.length, r.gaps]),
      table.map((row) => [...row, []]),
    );
  });

  it("reads a need's condition, and the case it holds in", () => {
    const known = record("find").needs.find((n) => n.entry.what === "known");
    assert.equal(root(known!.condition), "ana");
    assert.equal(known!.when?.[0]?.claim.predicate[0]?.kind, "thing");
    const money = record("pay").needs.find((n) => n.entry.what === "money");
    assert.equal(root(money!.condition), "ohuro");
    assert.equal(money!.when, undefined);
    const shut = record("find").needs.find((n) => n.entry.what === "open");
    assert.deepEqual(shut!.when?.map((w) => [tagsIn(w), w.claim.details.length]), [[[VOWEL.back, VOWEL.front], 1], [[VOWEL.front], 0]]);
  });

  it("reads the case a result comes about in", () => {
    const [made, here] = record("make").gives;
    assert.equal(made!.when, undefined);
    assert.deepEqual(here!.when?.map(tagsIn), [[VOWEL.open, VOWEL.front]]);
  });

  it("fills the tags a case leaves open with each thing that it fits", () => {
    const when = record("find").needs.find((n) => n.entry.what === "open")!.when;
    const holds = (clause: Reading, tags: Tagged<string>): boolean => (clause.claim.details.length ? tags[VOWEL.front] !== "bell" : tags[VOWEL.front] === "box");
    assert.deepEqual(waysOf(when, { [VOWEL.back]: "book" }, ["bell", "box", "hall"], holds), [{ [VOWEL.back]: "book", [VOWEL.front]: "box" }]);
    assert.deepEqual(waysOf(undefined, { [VOWEL.back]: "book" }, ["bell"], () => false), [{ [VOWEL.back]: "book" }]);
  });

  it("reads a result's act, the verb itself", () => {
    for (const give of wizard.flatMap((r) => r.gives)) assert.equal(root(give.act), record(give.entry.name).verb);
    assert.equal(root(record("find").gives[0]!.result), "ana");
  });

  it("reads a yield's blanks", () => {
    assert.deepEqual(
      record("see").yields.map((y) => y.blanks.map((blank) => (blank.kind === "blank" ? blank.word.raw : ""))),
      [[ab("dar")], [ab("gar")]],
    );
    assert.equal(record("find").yields[0]!.blanks.length, 1);
  });
});

describe("readActions gaps", () => {
  const text = [
    "@ see.call",
    ab("theyul zanozal zwal dwol vayebel."),
    "",
    "@ see.costs",
    ab("zwal dwol vayebel."),
    "",
    "@ see.needs",
    ab("zwal dwol vayebel."),
    "",
    "@ see.gives",
    ab("zwal dwol vanam thohem blarl zwar dwor vayebel."),
    "",
    "@ see.yields",
    ab("yel zwal dwol vayebel."),
    "",
    "@ find.needs",
    ab("zwal dwol vayebel thebem blarl zwar dwor vanam."),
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
    const [r] = readActions(ab("@ see.call\ntheyul zwal vayebel.\n\n@ see.needs\nzwal dwol vumewel thebem blarl zwar dwor vanam.\n", "theyul zwal vayebel", "zwal dwol vumewel thebem blarl zwar dwor vanam"), tables);
    assert.deepEqual(
      r!.gaps.map((gap) => [gap.part, gap.entry?.label]),
      [["needs", "see.needs"]],
    );
  });
});

/** The one record of a description whose lines are in morph gloss, by label. */
function described(lines: Record<string, string>): ActionRecord {
  const text = Object.entries(lines).map(([label, gloss]) => {
    const spelled = spellGloss(gloss, tables);
    assert.ok("text" in spelled, JSON.stringify(spelled));
    return `@ ${label}\n${spelled.text}\n`;
  });
  const [only, ...rest] = readActions(text.join("\n"), tables);
  assert.equal(rest.length, 0);
  return only!;
}

describe("readActions on a method", () => {
  const HOLD = "z-tag.A | d-tag.O | v-hold | th-CAUSE | [th-if | bl-that-clause]";
  const [CARRY, OPEN, SEE] = ["carry", "open", "see"].map((verb) => `z-←tag.A | d-←tag.O | v-${verb}`) as [string, string, string];
  const by = (steps: string): ActionRecord => described({ "get.how": `${HOLD} | ${steps}` });
  const verbs = new Map(["luggage", "door", "eye", "find-lens"].flatMap((sense) => [[rootOf({ sense }, tables), sense] as const]));
  const drawn = (s: HowSteps): string => (s.kind === "step" ? `${s.prohibition ? "not " : ""}${verbs.get(s.verb) ?? s.verb}` : s.kind === "join" ? `${s.run}(${s.members.map(drawn).join(", ")})` : `${s.sense}(${drawn(s.yes)})`);

  it("groups the steps as each join runs them, and takes one act alone", () => {
    const table: [string, string][] = [
      [CARRY, "luggage"],
      [`[${CARRY} | x-and-then | ${OPEN}]`, "sequence(luggage, door)"],
      [`[${CARRY} | x-and.open | ${OPEN}]`, "anyOrder(luggage, door)"],
      [`[${CARRY} | x-and-then-not | ${OPEN}]`, "thenNot(luggage, not door)"],
      [`[${CARRY} | x-or-else | ${OPEN}]`, "backup(luggage, door)"],
      [`[${CARRY} | x-or-exactly-one | ${OPEN}]`, "backup(luggage, door)"],
      [`[${CARRY} | x-and-then | SCOPE[${OPEN} | x-or-else | ${SEE}]]`, "sequence(luggage, backup(door, eye))"],
      [`[${CARRY} | x-and-then | SCOPE[${OPEN} | x-and.open | ${SEE}] | x-and-then | ${CARRY}]`, "sequence(luggage, anyOrder(door, eye), luggage)"],
      [`[${CARRY} | x-and-then | ${OPEN} | [th-if | bl-that-clause] | z-←tag.O | g-big]`, "sequence(luggage, if(door))"],
    ];
    for (const [steps, tree] of table) {
      const { hows, gaps } = by(steps);
      assert.deepEqual([hows.length, gaps], [1, []], steps);
      assert.equal(drawn(hows[0]!.steps), tree, steps);
    }
  });

  it("gives the result, and each step's roles", () => {
    const { hows } = by(`[z-←tag.A | [d-book | d-tag.U] | v-carry | x-and-then | z-←tag.A | d-←tag.O | v-give | b-tag.E]`);
    assert.equal(root(hows[0]!.result), rootOf({ sense: "hold" }, tables));
    assert.deepEqual(stepsOf(hows[0]!.steps).map((step) => step.roles.map(roleText)), [["z=a", `d=u:${rootOf({ sense: "book" }, tables)}`], ["z=a", "d=o", "b=e"]]);
  });

  it("refuses a cause that is no act, naming the step", () => {
    const table: [string, string][] = [
      ["z-←tag.O | g-big", "step 1: it says what something is"],
      [`[${CARRY} | x-and-then | z-←tag.O | g-big]`, "step 2: it says what something is"],
      [`[${CARRY} | x-and-then | z-←tag.O | [in | bl-folder]]`, "step 2: it says what something is"],
      [`[${CARRY} | x-and-then | z-door | v-exist]`, "step 2: it says that something exists"],
      [`[${CARRY} | x-and-then | ${SEE} | x-and-then | z-←tag.A | d-←tag.O | v-open-able]`, "step 3: it holds something that no run"],
      [`[${CARRY} | x-and-then | z-←tag.A | h-already | d-←tag.O | v-open]`, "step 2: it holds something that no run"],
      [`[${CARRY} | x-and-then | z-←tag.A | th-MAY | d-←tag.O | v-open]`, "step 2: it holds something that no run"],
      [`[${CARRY} | x-and-then | z-←tag.A | d-←tag.O | [v-open | v-not]]`, "step 2: it is no act to do"],
      [`[${CARRY} | x-or.open | ${OPEN}]`, "step 1: its acts are joined by a word that no run follows"],
    ];
    for (const [steps, why] of table) {
      const { hows, gaps } = by(steps);
      assert.deepEqual([hows.length, gaps.length], [0, 1], steps);
      assert.ok(gaps[0]!.why.startsWith(why), `${steps}: ${gaps[0]!.why}`);
    }
    // A result with no cause is no method.
    assert.equal(described({ "get.how": "z-{lion} | d-door | v-hold" }).gaps[0]?.part, "how");
  });

  it("keeps the ways to do one task in their order, beside its call", () => {
    const { hows, calls, gaps, verb } = described({
      "get.how-open": `${HOLD} | ${OPEN}`,
      "get.call": "th-NOTIONAL-rehearse | z-tag.A | [d-book | d-tag.O] | v-hold | b-tag.E",
      "get.how-carry": `${HOLD} | ${CARRY}`,
      "get.how": `${HOLD} | ${SEE}`,
    });
    assert.deepEqual(labels(hows), ["get.how-open", "get.how-carry", "get.how"]);
    assert.deepEqual([calls.length, gaps, verb], [1, [], rootOf({ sense: "hold" }, tables)]);
  });

  it("takes all four tags on a call line", () => {
    const { calls, gaps } = described({ "give.call": "th-NOTIONAL-rehearse | z-tag.A | d-tag.O | [in | [bl-house | b-tag.U]] | v-give | b-tag.E" });
    assert.deepEqual(gaps, []);
    assert.deepEqual(calls[0]!.roles.map((r) => r.tag), ["open", "back", "front", "close"]);
  });
});

describe("readActions on a rule", () => {
  const rule = (line: string, name = "place") => readActions(`@ ${name}.rule-one\n${line}\n`, tables)[0]!;

  it("gives the result and each clause of the state behind it", () => {
    const { rules, gaps } = rule(ab("zwol al blwul thewom thohem blarl zwal dwor vohurol xam zwar al blwur."));
    assert.deepEqual(gaps, []);
    assert.deepEqual(rules[0]!.when.map((w) => [!!w.claim.verb, w.claim.details.length]), [[true, 0], [false, 1]]);
    assert.equal(rules[0]!.result.claim.details.length, 1);
    // A state that is denied is a state too.
    assert.equal(rule(ab("zwal dwol vayebel vul thewom thohem blarl zwor gowobam gul.")).rules.length, 1);
  });

  it("refuses a line with no cause, and a cause that is no list of plain clauses", () => {
    for (const line of [ab("zwal dwol velobal thebem blarl zwar dwor vayebel."), ab("zwol al blwul thewom thohem blarl zwal dwor vohurol xom zwar al blwur.")]) {
      const { rules, gaps } = rule(line);
      assert.deepEqual([rules.length, gaps.map((g) => g.part)], [0, ["rule"]], line);
    }
  });

  it("is no part of an act", () => {
    const [record] = readActions(ab("@ sit.call\ntheyul zwal vehohel.\n\n@ sit.rule\nzwal dwol vayebel vul thewom thohem blarl zwor gohovam.\n", "theyul zwal vehohel", "zwal dwol vayebel vul thewom thohem blarl zwor gohovam"), tables);
    assert.deepEqual(record!.gaps.map((g) => g.part), ["rule"]);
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
