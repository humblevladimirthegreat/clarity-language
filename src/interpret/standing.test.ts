import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { anchorTags, grammarHeadings } from "../lint/grammar-anchors.js";
import { FRAME_KEYS, type FrameFamily } from "../parse/scope.js";
import type { Match } from "./ask.js";
import { passThrough } from "./host.js";
import { buildLog } from "./log.js";
import { framePath, readingTree, type FramePath } from "./match.js";
import { commitment, NO_ROW, plain, STANDING, standingOf, standingRow, type Step } from "./standing.js";
import type { Frame, Reading } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = loadDefaultTables();
const index = bareGlossIndex(tables);

/** Each reading of one turn with its frame path, outermost reading first. */
function read(text: string): { reading: Reading; path: FramePath }[] {
  const log = buildLog([{ speaker: "A", at: 0, text }], tables);
  assert.deepEqual(log.rejected, [], text);
  const tree = readingTree(log.readings);
  return [...tree.keys()].map((reading) => ({ reading, path: framePath(reading, tree) }));
}

/** A step as a short label: its mode, its owner kind, `?KEY` for an unclassified frame, or `unsettled`. */
const label = (s: Step): string => (s.kind === "mode" ? s.mode : s.kind === "owner" ? s.owner : s.kind === "unclassified" ? `?${s.frame.key}` : "unsettled");

const rowNamed = (name: string) => {
  const row = STANDING.find((r) => r.name === name);
  assert.ok(row, name);
  return row;
};

describe("standing: the STANDING table", () => {
  it("row names are unique", () => {
    const names = STANDING.map((r) => r.name);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  });

  it("every frame family has a row or is listed in NO_ROW", () => {
    const families = new Set(Object.values(FRAME_KEYS).map((row) => row.family));
    const rowed = new Set<FrameFamily>(STANDING.map((r) => r.family));
    assert.deepEqual([...families].filter((f) => !rowed.has(f) && !(f in NO_ROW)), []);
    for (const f of Object.keys(NO_ROW)) assert.ok(!rowed.has(f as FrameFamily), `${f} has a row and a NO_ROW entry`);
  });

  it("every row's key is a frame key of its family", () => {
    for (const row of STANDING) if (row.key) assert.equal(FRAME_KEYS[row.key]?.family, row.family, `${row.name}: ${row.key}`);
  });

  it("every row cites grammar sections that exist", () => {
    const ids = new Map<string, Set<string>>();
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.name.endsWith(".md")) {
          const text = readFileSync(path, "utf8");
          const found = ids.get(entry.name) ?? new Set<string>();
          for (const { id } of [...grammarHeadings(text), ...anchorTags(text)]) found.add(id);
          ids.set(entry.name, found);
        }
      }
    };
    walk(join(rootDir, "docs", "grammar"));
    for (const row of STANDING) {
      assert.ok(row.anchors.length > 0, row.name);
      for (const anchor of row.anchors) {
        assert.match(anchor, /^[a-z0-9-]+\.md#[a-z0-9-]+$/, row.name);
        const [page, id] = anchor.split("#") as [string, string];
        assert.ok(ids.get(page)?.has(id), `${row.name}: ${anchor} names no section`);
      }
    }
  });
});

describe("standing: one case per row", () => {
  // [row, sentence, reading (0 the outermost, 1 the nested one), steps, the speaker's commitment]
  const CASES: [string, string, number, string[], "yes" | "denial" | "no"][] = [
    ["force.statement", "yal zazozon vowurol.", 0, [], "yes"],
    ["force.question", "yel zazozon vowurol.", 0, ["asked"], "no"],
    ["force.question.content", "yel zazozon vezuyol balazun darl zodozel veruvol.", 1, ["asked"], "no"],
    ["force.bare-question", "yel.", 0, ["asked"], "no"],
    ["force.command", "yol vowurol.", 0, ["directed"], "no"],
    ["force.command", "yul vowurol.", 0, ["directed"], "no"],
    ["force.later", "yol yal vowurol.", 0, ["directed"], "no"],
    ["polarity.negation", "zazozon vowurol vul.", 0, ["denied"], "denial"],
    ["polarity.negation.content", "zazozon vezuyol vul balazun darl zodozel veruvol.", 1, ["unsaid"], "no"],
    ["polarity.standalone", "zazozon vowurol thul.", 0, [], "yes"],
    ["say", "zalazun vowurol hwuvam.", 0, ["ruled"], "no"],
    ["stance.may", "zalazun thomam vudurul.", 0, ["possible"], "no"],
    ["stance.may.content", "zazozon thomam vezuyol balazun darl zodozel veruvol.", 1, ["possible"], "no"],
    ["stance.sourced", "zazozon vowurol thebam blazozon.", 0, ["told"], "no"],
    ["stance.hand-depth", "zalazun thebam blazozon throdol vudurul.", 0, ["told"], "no"],
    ["stance.grounds", "zalazun vabuvul theyom blarl zazozon vozumul.", 1, [], "yes"],
    ["stance.grounds", "zalazun vabuvul thubom blarl zazozon vozumul.", 1, [], "yes"],
    ["stance.grounds", "zalazun vabuvul thanam blarl zazozon vozumul.", 1, [], "yes"],
    ["stance.channel", "zazozon vowurol thebam.", 0, [], "yes"],
    ["holder", "zazozon vowurol thebamalazun.", 0, ["view"], "no"],
    ["hinge.if.outcome", "zazozon vowurol thohem blarl zalazun vezuyol.", 0, ["conditional"], "no"],
    ["hinge.if.condition", "zazozon vowurol thohem blarl zalazun vezuyol.", 1, ["supposed"], "no"],
    ["hinge.only-if-iff.outcome", "zazozon vowurol thebem blarl zalazun vezuyol.", 0, ["conditional"], "no"],
    ["hinge.only-if-iff.condition", "zazozon vowurol thebem blarl zalazun vezuyol.", 1, ["supposed"], "no"],
    ["hinge.only-if-iff.outcome", "zazozon vowurol thewum blarl zalazun vezuyol.", 0, ["conditional"], "no"],
    ["hinge.only-if-iff.condition", "zazozon vowurol thewum blarl zalazun vezuyol.", 1, ["supposed"], "no"],
    ["hinge.because.outcome", "zazozon vudurul thahum blarl zalazun vezuyol.", 0, [], "yes"],
    ["hinge.because.condition", "zazozon vudurul thahum blarl zalazun vezuyol.", 1, [], "yes"],
    ["hinge.only-because.outcome", "zazozon vowurol thebem thahum blarl zalazun vezuvel.", 0, [], "yes"],
    ["hinge.only-because.condition", "zazozon vowurol thebem thahum blarl zalazun vezuvel.", 1, [], "yes"],
    ["hinge.although.outcome", "zazozon vowurol thezem blarl zalazun vezuvel.", 0, [], "yes"],
    ["hinge.although.condition", "zazozon vowurol thezem blarl zalazun vezuvel.", 1, [], "yes"],
    ["hinge.even-if.outcome", "zazozon vowurol thezem thohem blarl zalazun vezuvel.", 0, [], "yes"],
    ["hinge.even-if.condition", "zazozon vowurol thezem thohem blarl zalazun vezuvel.", 1, ["supposed"], "no"],
    ["hinge.so-that.outcome", "zazozon vowurol thovam blarl zalazun vezuvel.", 0, [], "yes"],
    ["hinge.so-that.aim", "zazozon vowurol thovam blarl zalazun vezuvel.", 1, ["aimed"], "no"],
    ["intention.want", "zazozon thalom vowurol.", 0, ["aimed"], "no"],
    ["intention.plan", "zazozon thagom vowurol.", 0, ["aimed"], "no"],
    ["intention.decision", "zuwen thogem vozuyel.", 0, ["aimed"], "no"],
    ["intention.attempt", "zazozon howam varuyol.", 0, ["aimed"], "no"],
    ["ability.fallback", "zazozon hodaxol vowurol.", 0, ["possible"], "no"],
    ["ability.fallback", "zazozon hodaxol dodozel vowurol.", 0, ["possible"], "no"],
    ["ability.verb", "zalazun vovodaxol.", 0, ["possible"], "no"],
    ["ability.verb", "zazozon gozuyexal.", 0, ["possible"], "no"],
    ["ability.verb", "zalazun gwuzaruyoxam.", 0, ["possible"], "no"],
    ["ability.verb", "zazozon wodaxal gozuyel.", 0, ["possible"], "no"],
    ["ability.verb", "zalazun wodaxam gwuzaruyom.", 0, ["possible"], "no"],
    ["phase.already-still", "zazozon hawum vowurol.", 0, [], "yes"],
    ["phase.already-still", "zazozon hawur vowurol.", 0, [], "yes"],
    ["phase.no-longer", "zazozon huvum vowurol.", 0, ["former"], "no"],
    ["phase.not-yet", "zalazun vowurol thelom.", 0, ["denied"], "denial"],
    ["residue.former", "zazozon vozuyel helam.", 0, ["former"], "no"],
    ["residue.residue", "zalazun haram vudurul.", 0, [], "yes"],
    ["notional", "zazozon theyum vowurol.", 0, ["supposed"], "no"],
    ["mirative", "zalazun themem vudurul.", 0, [], "yes"],
    ["contrary.stance", "zazozon vowurol uom thalom.", 0, [], "yes"],
    ["occasion.never", "zalazun hal vowurol.", 0, ["denied"], "denial"],
    ["occasion.always", "zazozon hual vehohel.", 0, [], "yes"],
    ["occasion.other", "zazozon vowurol ham.", 0, ["scoped"], "no"],
    ["occasion.other", "zazozon vowurol wruwul hual.", 0, ["scoped"], "no"],
    ["sake.clause", "zahelan vozuyel thobathel blwuzor.", 0, [], "yes"],
    ["attitude", "thevemem zodozel vowurol.", 0, [], "yes"],
    ["call", "yalazun zazozon vowurol.", 0, [], "yes"],
    ["quote.telling", "zalazun d[abezum#] vezuyol.", 0, [], "yes"],
    ["quote.words", "zalazun d[abezum#] vezuyol.", 1, ["told"], "no"],
    ["binder.new-member", "zalazun dogozel vayebel.", 0, [], "yes"],
    ["binder.new-members", "zazozon dodozelx vayebel.", 0, ["scoped"], "no"],
    ["binder.new-members", "zazozon danalx gragel vayebel.", 0, ["scoped"], "no"],
    ["binder.every-kind", "zual gogozel vowurol.", 0, [], "yes"],
    ["binder.hooked-every", "zexual blezahol vowurol.", 0, [], "yes"],
    ["binder.everything", "zuam vowurol.", 0, ["scoped"], "no"],
    ["binder.everything-closed", "zual vowurol.", 0, [], "yes"],
    ["binder.everything-closed", "zazozon zual vowurol.", 0, [], "yes"],
    ["binder.no-kind", "zul gogozel vowurol.", 0, ["denied"], "denial"],
    ["binder.but", "zazozon thagom zuol bral vavurol.", 0, ["scoped"], "no"],
  ];

  it("each case's row takes a frame on its path, with the case's steps and commitment", () => {
    const got = CASES.map(([name, text, at]) => {
      const row = rowNamed(name);
      const { path } = read(text)[at]!;
      const steps = standingOf(path);
      const place = row.place ?? "own";
      const hit = steps.some((s) => (s.kind === "mode" || s.kind === "owner") && s.row === row) || path.frames.some((pf) => standingRow(pf.frame, pf.reading, place) === row);
      return [hit ? name : `no frame on the path takes ${name}`, text, at, steps.map(label), commitment(steps).value];
    });
    assert.deepEqual(got, CASES);
  });

  it("every row has a case", () => {
    const cased = new Set(CASES.map(([n]) => n));
    assert.deepEqual(STANDING.map((r) => r.name).filter((n) => !cased.has(n)), []);
  });
});

describe("standing: owners, stacks and frames never asserted", () => {
  const ownerStep = (steps: Step[], owner: "told" | "view") => {
    const step = steps.find((s) => s.kind === "owner" && s.owner === owner);
    assert.ok(step && step.kind === "owner", owner);
    return step;
  };

  it("a hand count after a source: the source tells the claim; with no source it stays unclassified", () => {
    const steps = standingOf(read("zalazun thebam blazozon throdol vudurul.")[0]!.path);
    assert.deepEqual(steps.map(label), ["told"]);
    const told = ownerStep(steps, "told");
    assert.equal(told.party?.kind === "thing" && told.party.root, "azozo");
    assert.equal(commitment(steps, { kind: "told", party: told.party }).value, "yes");
    assert.deepEqual(standingOf(read("zalazun throdol vudurul.")[0]!.path).map(label), ["?lexReading:number:stance"]);
  });

  it("a denial inside a report: the speaker is not committed, the source denies", () => {
    const steps = standingOf(read("zazozon vowurol vul thebam blazozon.")[0]!.path);
    assert.deepEqual(steps.map(label), ["told", "denied"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "owner", step: steps[0] });
    const told = ownerStep(steps, "told");
    assert.equal(told.party?.kind === "thing" && told.party.root, "azozo");
    assert.equal(commitment(steps, { kind: "told", frame: told.frame }).value, "denial");
    assert.equal(commitment(steps, { kind: "told", party: told.party }).value, "denial");
    assert.deepEqual(commitment(steps, { kind: "view" }), { value: "no", why: "absent" });
  });

  it("a report inside a view: the speaker hands to the holder, the holder to the source", () => {
    const steps = standingOf(read("zazozon vowurol thebam blazozon thebamalazun.")[0]!.path);
    assert.deepEqual(steps.map(label), ["view", "told"]);
    const view = ownerStep(steps, "view");
    assert.equal(view.party?.kind === "thing" && view.party.root, "alazu");
    assert.equal(commitment(steps).value, "no");
    assert.deepEqual(commitment(steps, { kind: "view", frame: view.frame }), { value: "no", why: "owner", step: steps[1] });
    assert.equal(commitment(steps, { kind: "told" }).value, "yes");
    const denied = standingOf(read("zazozon vowurol vul thebam blazozon thebamalazun.")[0]!.path);
    assert.deepEqual(denied.map(label), ["view", "told", "denied"]);
    assert.equal(commitment(denied, { kind: "told" }).value, "denial");
  });

  it("a denial inside a view: the holder denies", () => {
    const steps = standingOf(read("zazozon vowurol vul thebamalazun.")[0]!.path);
    assert.deepEqual(steps.map(label), ["view", "denied"]);
    assert.equal(commitment(steps).value, "no");
    assert.equal(commitment(steps, { kind: "view" }).value, "denial");
    assert.deepEqual(commitment(steps, { kind: "told" }), { value: "no", why: "absent" });
  });

  it("a mode outside the owner's reach: no for that owner too", () => {
    const steps = standingOf(read("zalazun huvum vowurol hwuvam.")[0]!.path);
    assert.deepEqual(steps.map(label), ["former", "ruled"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "mode", step: steps[0] });
  });

  it("an unsettled pair: the first step, named, and never asserted", () => {
    const { path } = read("zazozon vowurol thul.")[0]!;
    const [a, b] = [path.frames[0]!.frame, path.frames[0]!.frame];
    const steps = standingOf({ ...path, unsettled: [[a, b]] });
    assert.deepEqual(steps.map(label), ["unsettled"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "unsettled", step: steps[0], pair: [a, b] });
    assert.equal(commitment(steps, { kind: "told" }).value, "no");
  });

  it("an unknown word: unclassified, never asserted", () => {
    const steps = standingOf(read("banozel vowurol.")[0]!.path);
    assert.deepEqual(steps.map(label), ["?lexReading:unknown"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "unclassified", step: steps[0] });
  });

  it("a darl content: a denied telling says nothing about it, a plain one passes it on as said", () => {
    const denied = standingOf(read("zazozon vezuyol vul balazun darl zodozel veruvol.")[1]!.path);
    assert.deepEqual(denied.map(label), ["unsaid"]);
    assert.deepEqual(commitment(denied), { value: "no", why: "mode", step: denied[0] });
    const both = standingOf(read("zazozon vezuyol vul balazun darl zodozel veruvol vul.")[1]!.path);
    assert.deepEqual(both.map(label), ["unsaid", "denied"]);
    assert.equal(commitment(both).value, "no");
    assert.deepEqual(standingOf(read("zazozon vezuyol balazun darl zodozel veruvol.")[1]!.path), []);
  });

  it("two denials flip back", () => {
    const steps = standingOf(read("zul gogozel vowurol vul.")[0]!.path);
    assert.deepEqual(steps.map(label), ["denied", "denied"]);
    assert.equal(commitment(steps).value, "yes");
  });
});

describe("standing: plain", () => {
  const match = (path: FramePath, switches: Match["switches"] = []): Match =>
    ({ reading: path.readings[path.readings.length - 1]!, binding: { blanks: [], switches }, path, unsettled: path.unsettled, switches }) as Match;

  it("a match through a switch, or with an unsettled pair, is not plain", () => {
    const { path } = read("zazozon vowurol.")[0]!;
    assert.equal(plain(match(path)), true);
    assert.equal(plain(match(path, ["infer"])), false);
    assert.equal(plain(match(path, ["widen"])), false);
    const pair: [Frame, Frame] = [path.frames[0]?.frame as Frame, path.frames[0]?.frame as Frame];
    assert.equal(plain(match({ ...path, unsettled: [pair] })), false);
  });

  // The loop glosses of run.test.ts (`COMMAND_OK`, `COMMAND_BEYOND`, `QUESTIONS`), each with its own act word left off.
  // The old test: every other frame passes through (`passThrough`). The new: no step but the own act word's. They agree
  // but where `plain` was widened on purpose (`WIDENED`).
  const LOOP: string[] = [
    "y-command | y-command | v-walk",
    "y-command | y-question | v-walk",
    "y-command | v-walk | th-physical-met-for-a-while",
    "y-command | th-revelation | v-walk",
    "y-sleepy | y-command | v-walk",
    "y-command | d-door | v-open",
    "y-Azozon | y-command | v-walk",
    "y-command | v-walk | [contrary-to | th-plan-itinerary]",
    "y-command | v-walk | th-not",
    "y-command | v-walk | h-episode-event-ALLOW-said",
    "y-command | v-walk | th-REPORTED",
    "y-command | v-walk | th-REPORTED-Azozon",
    "y-command | v-walk | [th-if | bl-rain]",
    "y-command | v-walk | th-plan-itinerary",
    "y-command | v-walk | th-WANT-these-days",
    "y-command | h-ATTEMPT-trial | v-walk",
    "y-command | h-ABIL-able | v-walk",
    "y-command | h-still | v-walk",
    "y-command | h-RESIDUE | v-walk",
    "y-command | h-always | v-walk | h-FORMER",
    "y-command | th-NOTIONAL | v-walk",
    "y-command | h-always | v-walk",
    "y-command | [b-everything | g-cat] | v-pay",
    "y-command | d-CITE[flaw]# | v-tell",
    "y-question | z-Alazun | b-Azozon | v-pay | th-not",
    "y-question | z-Alazun | b-Azozon | v-pay | h-episode-event-ALLOW-said",
    "y-question | z-Alazun | b-Azozon | v-pay | th-MAY",
    "y-question | z-Alazun | b-Azozon | v-pay | th-REPORTED-Ahelan",
    "y-question | z-Alazun | b-Azozon | v-pay | [th-if | bl-rain]",
    "y-question | z-Alazun | b-Azozon | v-pay | th-plan-itinerary",
    "y-question | z-Alazun | h-ABIL-able | b-Azozon | v-pay",
    "y-question | z-Alazun | h-still | b-Azozon | v-pay",
    "y-question | h-RESIDUE | z-Alazun | b-Azozon | v-pay",
    "y-question | th-NOTIONAL | z-Alazun | b-Azozon | v-pay",
    "y-question | z-Alazun | b-Azozon | v-pay | [contrary-to | th-plan-itinerary]",
    "y-question | z-Alazun | h-always | b-Azozon | v-pay",
    "y-question | [z-everything | g-cat] | b-Azozon | v-pay",
    "y-question | z-Alazun | d-CITE[flaw]# | v-tell",
    "y-question | y-question | z-Alazun | b-Azozon | v-pay",
    "y-Ahelan | y-question | z-Alazun | b-Azozon | v-pay",
    "y-question | th-hope | z-Alazun | b-Azozon | v-pay",
    "y-sleepy | y-question | z-Alazun | b-Azozon | v-pay",
    "y-question | z-Alazun | b-Azozon | v-pay | th-MIRATIVE",
    "y-question | z-Alazun | b-Azozon | v-pay | th-physical-met-for-a-while",
    "y-question | z-Alazun | d-door | v-open",
  ];
  // [gloss, plain now]: the old test said not plain. A standalone `thul` (answer 8), a closed *every K*, the telling of
  // a quote and MIRATIVE are transparent too.
  const WIDENED = new Map<string, boolean>([
    ["y-command | v-walk | th-not", true],
    ["y-command | [b-everything | g-cat] | v-pay", true],
    ["y-command | d-CITE[flaw]# | v-tell", true],
    ["y-question | z-Alazun | b-Azozon | v-pay | th-not", true],
    ["y-question | [z-everything | g-cat] | b-Azozon | v-pay", true],
    ["y-question | z-Alazun | d-CITE[flaw]# | v-tell", true],
    ["y-question | z-Alazun | b-Azozon | v-pay | th-MIRATIVE", true],
    ["y-command | v-walk | th-REPORTED", true],
    ["y-command | h-still | v-walk", true],
    ["y-command | h-RESIDUE | v-walk", true],
    ["y-command | h-always | v-walk", true],
    ["y-question | z-Alazun | h-still | b-Azozon | v-pay", true],
    ["y-question | h-RESIDUE | z-Alazun | b-Azozon | v-pay", true],
    ["y-question | z-Alazun | h-always | b-Azozon | v-pay", true],
  ]);

  it("agrees with the old pass-through test, but where widened", () => {
    const disagree = LOOP.flatMap((gloss) => {
      const { reading, path } = read(glossToAgeben(gloss, tables, index))[0]!;
      const own = reading.frames.find((f) => f.key === "edge:force");
      const rest = path.frames.map((pf) => pf.frame).filter((f) => f !== own);
      const old = rest.every((f) => passThrough(f, rest) !== undefined);
      const now = standingOf(path).every((s) => (s.kind === "mode" || s.kind === "owner") && s.frame === own);
      return now === (WIDENED.get(gloss) ?? old) ? [] : [`${gloss}: old ${old}; steps ${standingOf(path).map(label).join(", ")}`];
    });
    assert.deepEqual(disagree, []);
  });
});
